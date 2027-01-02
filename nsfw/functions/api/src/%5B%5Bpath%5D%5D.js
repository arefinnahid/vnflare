const ALLOWED_PREFIXES = ['steam/', 'requiem/', 'vixen_plus/', 'renpy/'];

function sanitizeAssetPath(rawPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  if (!decoded || decoded.includes('\0') || decoded.includes('\\')) return null;

  const clean = decoded.replace(/^\/+/, '');
  const segments = clean.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) return null;

  const normalized = segments.join('/');
  if (!ALLOWED_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
    return null;
  }

  return segments.map((seg) => encodeURIComponent(seg)).join('/');
}

async function fetchUpstream(origin, encodedPath, request, env) {
  const headers = new Headers();
  const range = request.headers.get('range');
  if (range) headers.set('Range', range);
  const accept = request.headers.get('accept');
  if (accept) headers.set('Accept', accept);
  if (env?.VNFLARE_SRC_TOKEN) {
    headers.set('X-VN-Src-Token', env.VNFLARE_SRC_TOKEN);
  }

  return fetch(`${origin}/${encodedPath}`, { method: request.method, headers });
}

export async function onRequest(context) {
  const { request, params, env } = context;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const secFetchSite = (request.headers.get('sec-fetch-site') || '').toLowerCase();
  if (secFetchSite === 'cross-site') {
    return new Response('Forbidden', { status: 403 });
  }

  const rawParts = params?.path;
  const rawPath = Array.isArray(rawParts) ? rawParts.join('/') : String(rawParts || '');
  const encodedPath = sanitizeAssetPath(rawPath);
  if (!encodedPath) {
    return new Response('Not Found', { status: 404 });
  }

  const rawOrigin = String(env?.VNFLARE_SRC_ORIGIN || '').trim();
  if (!rawOrigin) {
    return new Response('Asset origin not configured', { status: 503 });
  }
  const origin = rawOrigin.replace(/\/+$/, '');

  try {
    const upstream = await fetchUpstream(origin, encodedPath, request, env);
    if (!upstream.ok && upstream.status !== 206) {
      return new Response('Not Found', { status: upstream.status === 404 ? 404 : 502 });
    }

    const outHeaders = new Headers();
    const hasEncoding = Boolean(upstream.headers.get('content-encoding'));
    const copyHeaders = hasEncoding
      ? ['content-type', 'content-range', 'accept-ranges', 'etag', 'last-modified']
      : ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified'];
    for (const h of copyHeaders) {
      const val = upstream.headers.get(h);
      if (val) outHeaders.set(h, val);
    }
    outHeaders.set('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    outHeaders.set('X-Content-Type-Options', 'nosniff');

    return new Response(request.method === 'HEAD' ? null : upstream.body, {
      status: upstream.status,
      headers: outHeaders,
    });
  } catch {
    return new Response('Upstream unavailable', { status: 502 });
  }
}
