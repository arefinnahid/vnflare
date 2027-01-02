const ALLOWED_ORIGIN_HOST = 'ntv.cx';
const CHANNEL_ID_RE = /^\d{1,12}$/;
const MAX_HTML_BYTES = 2 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 10_000;

function sanitizeEmbedUrl(rawEmbedPath) {
  if (typeof rawEmbedPath !== 'string' || !rawEmbedPath.startsWith('/') || rawEmbedPath.startsWith('//')) {
    return null;
  }
  try {
    const parsed = new URL(rawEmbedPath, `https://${ALLOWED_ORIGIN_HOST}`);
    if (parsed.protocol !== 'https:' || parsed.hostname !== ALLOWED_ORIGIN_HOST) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function buildCorsHeaders(requestUrl) {
  return {
    'Access-Control-Allow-Origin': requestUrl.origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
  };
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const numId = (url.searchParams.get('id') || '').trim();
  const redirect = url.searchParams.get('redirect') === '1' || url.searchParams.get('redirect') === 'true';

  const corsHeaders = buildCorsHeaders(url);

  if (context.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
    });
  }

  if (!numId) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing channel id parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
    });
  }

  if (!CHANNEL_ID_RE.test(numId)) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid channel id format' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
    });
  }

  const cache = globalThis.caches?.default;
  const cacheKey = new Request(new URL(`/__vn_stream_token_cache/${encodeURIComponent(numId)}`, context.request.url));

  if (cache) {
    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      if (redirect) {
        try {
          const cachedData = await cachedResponse.json();
          const parsedCached = new URL(String(cachedData?.embedUrl || ''));
          if (parsedCached.protocol === 'https:' && parsedCached.hostname === ALLOWED_ORIGIN_HOST) {
            return Response.redirect(parsedCached.toString(), 302);
          }
        } catch {
          // Fall through to refresh cache if cached entry is malformed
        }
      } else {
        return cachedResponse;
      }
    }
  }

  try {
    const timeoutSignal = typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(FETCH_TIMEOUT_MS) : undefined;
    const signal = timeoutSignal && context.request.signal && typeof AbortSignal.any === 'function'
      ? AbortSignal.any([context.request.signal, timeoutSignal])
      : (timeoutSignal || context.request.signal);

    const resp = await fetch(`https://${ALLOWED_ORIGIN_HOST}/channel/phoenix/${encodeURIComponent(numId)}`, {
      redirect: 'manual',
      signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Referer': `https://${ALLOWED_ORIGIN_HOST}/channels`
      }
    });

    if (resp.status >= 300 && resp.status < 400) {
      resp.body?.cancel?.().catch(() => {});
      return new Response(JSON.stringify({ ok: false, error: 'Unexpected upstream redirect' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
      });
    }
    if (!resp.ok) {
      resp.body?.cancel?.().catch(() => {});
      return new Response(JSON.stringify({ ok: false, error: `Upstream error: ${resp.status}` }), {
        status: resp.status >= 400 && resp.status < 600 ? resp.status : 502,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
      });
    }

    const contentLength = Number(resp.headers.get('content-length') || 0);
    if (contentLength > MAX_HTML_BYTES) {
      resp.body?.cancel?.().catch(() => {});
      return new Response(JSON.stringify({ ok: false, error: 'Upstream response too large' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
      });
    }

    const html = await resp.text();
    if (html.length > MAX_HTML_BYTES) {
      return new Response(JSON.stringify({ ok: false, error: 'Upstream response too large' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
      });
    }

    const idx = html.indexOf('data-page="app"');
    if (idx === -1) {
      return new Response(JSON.stringify({ ok: false, error: 'Channel data not found on upstream' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
      });
    }

    const tagClose = html.indexOf('>', idx);
    const jsonStart = tagClose !== -1 ? tagClose + 1 : -1;
    const jsonEnd = jsonStart !== -1 ? html.indexOf('</script>', jsonStart) : -1;
    if (jsonStart === -1 || jsonEnd <= jsonStart) {
      return new Response(JSON.stringify({ ok: false, error: 'Malformed upstream channel payload' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
      });
    }

    const appData = JSON.parse(html.slice(jsonStart, jsonEnd));
    const embedUrl = sanitizeEmbedUrl(appData?.props?.embedUrl);
    if (!embedUrl) {
      return new Response(JSON.stringify({ ok: false, error: 'No valid embedUrl in channel data' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
      });
    }

    const result = {
      ok: true,
      numId,
      name: typeof appData.props.channelName === 'string' ? appData.props.channelName : '',
      embedUrl
    };

    const response = new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=3600',
        ...corsHeaders
      }
    });

    if (cache && context.waitUntil) {
      context.waitUntil(cache.put(cacheKey, response.clone()));
    }

    if (redirect) {
      return Response.redirect(embedUrl, 302);
    }

    return response;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Failed to resolve stream channel' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders }
    });
  }
}
