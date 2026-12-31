export async function onRequest(context) {
  const url = new URL(context.request.url);
  const numId = url.searchParams.get('id');
  const redirect = url.searchParams.get('redirect') === '1' || url.searchParams.get('redirect') === 'true';

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (context.request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (!numId) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing channel id parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const cache = globalThis.caches?.default;
  const cacheKey = new Request(new URL(`/__vn_stream_token_cache/${encodeURIComponent(numId)}`, context.request.url));

  if (cache) {
    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      if (redirect) {
        const cachedData = await cachedResponse.json();
        return Response.redirect(cachedData.embedUrl, 302);
      }
      return cachedResponse;
    }
  }

  try {
    const resp = await fetch(`https://ntv.cx/channel/phoenix/${numId}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Referer': 'https://ntv.cx/channels'
      }
    });

    if (!resp.ok) {
      return new Response(JSON.stringify({ ok: false, error: `Upstream error: ${resp.status}` }), {
        status: resp.status,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const html = await resp.text();
    const idx = html.indexOf('data-page="app"');
    if (idx === -1) {
      return new Response(JSON.stringify({ ok: false, error: 'Channel data not found on upstream' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const jsonStart = html.indexOf('>', idx) + 1;
    const jsonEnd = html.indexOf('</script>', jsonStart);
    const appData = JSON.parse(html.slice(jsonStart, jsonEnd));

    if (!appData?.props?.embedUrl) {
      return new Response(JSON.stringify({ ok: false, error: 'No embedUrl in channel data' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const embedUrl = 'https://ntv.cx' + appData.props.embedUrl;
    const result = {
      ok: true,
      numId,
      name: appData.props.channelName || '',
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
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
}
