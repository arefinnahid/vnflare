import express from 'express';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_MODE = (process.env.SITE_MODE || 'sfw').toLowerCase() === 'nsfw' ? 'nsfw' : 'sfw';
const SITE_DIR = path.join(__dirname, SITE_MODE);
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const DEFAULT_SRC_ORIGIN = 'https://vnflare-src.pages.dev';

function resolveSrcOrigin(raw) {
  const candidate = String(raw || '').trim();
  if (!candidate) return DEFAULT_SRC_ORIGIN;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return candidate.replace(/\/+$/, '');
    }
  } catch {
    // Ignore non-URL runtime placeholders (e.g. numeric IDs injected by preview hosts)
  }
  return DEFAULT_SRC_ORIGIN;
}

const rawOriginEnv = process.env.VNFLARE_SRC_ORIGIN;
const resolvedOrigin = resolveSrcOrigin(rawOriginEnv);
const env = {
  VNFLARE_SRC_ORIGIN: resolvedOrigin,
  VNFLARE_SRC_TOKEN:
    resolvedOrigin === DEFAULT_SRC_ORIGIN && rawOriginEnv && rawOriginEnv !== DEFAULT_SRC_ORIGIN
      ? ''
      : process.env.VNFLARE_SRC_TOKEN || '',
};

const { onRequest: streamHandler } = await import(
  pathToFileURL(path.join(SITE_DIR, 'functions', 'api', 'stream.js')).href
);
const { onRequest: srcProxyHandler } = await import(
  pathToFileURL(path.join(SITE_DIR, 'functions', 'api', 'src', '[[path]].js')).href
);

let mediaApi = null;
if (SITE_MODE === 'nsfw') {
  const { createMediaAPI } = await import(
    pathToFileURL(path.join(SITE_DIR, 'lib', 'media.mjs')).href
  );
  mediaApi = createMediaAPI();
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net 'unsafe-inline' 'unsafe-eval' blob:",
  "worker-src 'self' blob:",
  "child-src 'self' blob: https:",
  "frame-src 'self' blob: https:",
  "style-src 'self' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://fonts.googleapis.com 'unsafe-inline'",
  "font-src 'self' https://cdn.jsdelivr.net https://fonts.gstatic.com",
  "img-src 'self' data: https: blob:",
  "media-src 'self' https: blob:",
  "connect-src 'self' https: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Content-Security-Policy', CSP_HEADER);
  if (req.secure || req.get('x-forwarded-proto') === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Lightweight in-memory sliding-window rate limiter for dynamic API endpoints
const rateBuckets = new Map();
function checkRateLimit(bucketKey, maxRequests, windowMs) {
  const now = Date.now();
  const entry = rateBuckets.get(bucketKey);
  if (!entry || now - entry.start >= windowMs) {
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) {
        if (now - v.start >= windowMs) rateBuckets.delete(k);
      }
    }
    rateBuckets.set(bucketKey, { start: now, count: 1 });
    return { allowed: true, retryAfter: 0 };
  }
  entry.count += 1;
  if (entry.count > maxRequests) {
    const retryAfter = Math.max(1, Math.ceil((windowMs - (now - entry.start)) / 1000));
    return { allowed: false, retryAfter };
  }
  return { allowed: true, retryAfter: 0 };
}

// Keep raw body bytes for API routes so Web Request parsing behaves identically
app.use('/api', express.raw({ type: '*/*', limit: '64kb' }));

async function toWebRequest(req, signal) {
  const host = req.get('host') || `127.0.0.1:${PORT}`;
  const protocol = req.protocol || 'http';
  const fullUrl = new URL(req.originalUrl, `${protocol}://${host}`);

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else {
      headers.set(key, String(value));
    }
  }

  const init = {
    method: req.method,
    headers,
    signal,
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    if (Buffer.isBuffer(req.body) && req.body.length > 0) {
      init.body = req.body;
    }
  }

  return new Request(fullUrl.toString(), init);
}

async function sendWebResponse(res, webRes) {
  res.status(webRes.status);
  webRes.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'transfer-encoding') return;
    res.setHeader(key, value);
  });

  if (webRes.body === null || webRes.status === 204 || webRes.status === 304) {
    if (webRes.body) webRes.body.cancel().catch(() => {});
    return res.end();
  }

  // Stream the body like Cloudflare Pages does, so large media does not wait
  // for the whole upstream file before the first byte reaches the browser.
  const stream = Readable.fromWeb(webRes.body);
  await new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      res.removeListener('close', onClose);
      res.removeListener('finish', done);
      stream.removeListener('error', onError);
      resolve();
    };
    const onError = () => {
      if (!res.headersSent) res.status(502);
      if (!res.writableEnded) res.end();
      done();
    };
    const onClose = () => {
      if (!res.writableEnded && !stream.destroyed) {
        stream.destroy();
      }
      done();
    };
    stream.once('error', onError);
    res.once('close', onClose);
    res.once('finish', done);
    stream.pipe(res);
  });
}

// Mount Cloudflare Pages Functions API routes for the active site mode
app.use('/api', async (req, res) => {
  const ac = new AbortController();
  const abortOnDisconnect = () => {
    if (!res.writableEnded) ac.abort();
  };
  res.once('close', abortOnDisconnect);
  try {
    const webReq = await toWebRequest(req, ac.signal);
    const pathname = new URL(webReq.url).pathname.replace(/\/+$/, '');
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';

    if (pathname === '/api/stream' || pathname.startsWith('/api/stream/')) {
      const rl = checkRateLimit(`stream:${clientIp}`, 60, 60_000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ error: 'Too many requests' });
      }
    } else if (pathname === '/api/previews/resolve') {
      const rl = checkRateLimit(`resolve:${clientIp}`, 120, 60_000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfter));
        return res.status(429).json({ error: 'Too many requests' });
      }
    }

    const context = {
      request: webReq,
      env,
      waitUntil: (promise) => {
        Promise.resolve(promise).catch(() => {});
      },
    };

    let webRes;
    if (pathname === '/api/stream' || pathname.startsWith('/api/stream/')) {
      webRes = await streamHandler(context);
    } else if (pathname.startsWith('/api/src/')) {
      const rest = pathname.slice('/api/src/'.length);
      context.params = { path: rest.split('/').filter(Boolean) };
      webRes = await srcProxyHandler(context);
    } else if (mediaApi) {
      webRes = await mediaApi(webReq, context);
    } else {
      webRes = new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' },
      });
    }

    await sendWebResponse(res, webRes);
  } catch (err) {
    if (ac.signal.aborted) return;
    console.error('[API error]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  } finally {
    res.removeListener('close', abortOnDisconnect);
  }
});

// Prevent exposing Cloudflare config/function files directly as static text
const BLOCKED_PREFIXES = ['/functions/', '/lib/'];
const BLOCKED_FILES = new Set(['/wrangler.toml', '/_routes.json', '/_redirects', '/_headers']);
app.use((req, res, next) => {
  if (BLOCKED_FILES.has(req.path) || BLOCKED_PREFIXES.some((p) => req.path.startsWith(p))) {
    return res.status(404).type('text/plain').send('Not Found');
  }
  next();
});

// Serve static assets from the active isolated deployment directory
app.use(express.static(SITE_DIR, { dotfiles: 'ignore', index: 'index.html' }));

// SPA History API fallback for extensionless client-side routes
app.use((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(404).json({ error: 'Not found' });
  }
  if (path.extname(req.path)) {
    return res.status(404).sendFile(path.join(SITE_DIR, '404.html'));
  }
  return res.sendFile(path.join(SITE_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`VN Flare (${SITE_MODE.toUpperCase()}) listening at http://${HOST}:${PORT}`);
});
