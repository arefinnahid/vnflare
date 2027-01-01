import express from 'express';
import path from 'node:path';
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

// Keep raw body bytes for API routes so Web Request parsing behaves identically
app.use('/api', express.raw({ type: '*/*', limit: '2mb' }));

async function toWebRequest(req) {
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
    return res.end();
  }

  // Stream the body like Cloudflare Pages does, so large media does not wait
  // for the whole upstream file before the first byte reaches the browser.
  const { Readable } = await import('node:stream');
  const stream = Readable.fromWeb(webRes.body);
  await new Promise((resolve) => {
    stream.on('error', () => { if (!res.headersSent) res.status(502); res.end(); resolve(); });
    res.on('close', resolve);
    res.on('finish', resolve);
    stream.pipe(res);
  });
}

// Mount Cloudflare Pages Functions API routes for the active site mode
app.use('/api', async (req, res) => {
  try {
    const webReq = await toWebRequest(req);
    const pathname = new URL(webReq.url).pathname.replace(/\/+$/, '');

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
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await sendWebResponse(res, webRes);
  } catch (err) {
    console.error('[API error]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: err?.message || 'Internal server error' });
    }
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
    return res.status(404).type('text/plain').send('Not Found');
  }
  return res.sendFile(path.join(SITE_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`VN Flare (${SITE_MODE.toUpperCase()}) listening at http://${HOST}:${PORT}`);
});
