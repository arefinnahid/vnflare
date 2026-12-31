/**
 * VN Flare — Vixen Plus High-Performance Media & Preview API
 * Zero-dependency Cloudflare Pages API powered by pre-indexed static asset registry.
 * Eliminates flaky on-the-fly HTML scraping and publisher Cloudflare blocks.
 */
import { PREVIEWS, CHANNELS } from './previews_catalog.mjs';

const PERMANENT_EXPIRY = '2099-01-01T00:00:00.000Z';

function corsHeaders() {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

export function createMediaAPI() {
  return async function handle(request, context = {}) {
    const headers = corsHeaders();
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    const reply = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers });

    try {
      const url = new URL(request.url);
      const pathname = url.pathname.replace(/\/+$/, '');

      // Health check
      if (pathname === '/api/vixen/health') {
        return reply({
          status: 'ok',
          runtime: 'cloudflare-pages-static-vault',
          total_indexed_previews: Object.keys(PREVIEWS).length,
          channels: Object.keys(CHANNELS),
          timestamp: new Date().toISOString()
        });
      }

      // Preview Resolution endpoint
      if (pathname === '/api/previews/resolve') {
        let body = {};
        if (request.method === 'POST') {
          try {
            body = await request.json();
          } catch {
            return reply({ error: 'Invalid JSON request body', code: 'invalid_json' }, 400);
          }
        } else {
          body = Object.fromEntries(url.searchParams);
        }

        const channel = String(body.channel || 'vixen').toLowerCase();
        const ids = Array.isArray(body.video_ids) ? body.video_ids : (body.id ? [body.id] : []);

        const previews = {};
        for (const rawId of ids) {
          const id = String(rawId || '').trim();
          if (!id) continue;

          const record = PREVIEWS[id];
          if (record && record[0]) {
            previews[id] = {
              url: record[0],
              thumbnail: record[1] || null,
              slug: record[2] || null,
              channel: record[3] || channel,
              status: 'available',
              validUntil: PERMANENT_EXPIRY,
              expiresAt: PERMANENT_EXPIRY,
              orientation: 'landscape',
              type: 'video/mp4'
            };
          } else if (record && record[1]) {
            previews[id] = {
              url: null,
              thumbnail: record[1],
              slug: record[2] || null,
              channel: record[3] || channel,
              status: 'unavailable',
              reason: 'preview_missing',
              message: 'Thumbnail available; preview video clip not available.'
            };
          } else {
            previews[id] = {
              url: null,
              thumbnail: null,
              status: 'unavailable',
              reason: 'not_found',
              message: `Scene ID ${id} not found in catalog.`
            };
          }
        }

        return reply({
          channel,
          previews,
          resolved_count: Object.keys(previews).length,
          source: 'static_vault'
        });
      }

      // Single scene metadata
      if (pathname === '/api/vixen/scene') {
        const id = url.searchParams.get('id') || '';
        const record = PREVIEWS[id];
        if (!record) {
          return reply({ error: 'Scene not found', code: 'not_found' }, 404);
        }
        return reply({
          scene: {
            id,
            preview_url: record[0] || null,
            thumbnail_url: record[1] || null,
            slug: record[2] || null,
            channel: record[3] || null
          }
        });
      }

      // Scenes listing
      if (['/api/vixen', '/api/vixen/scenes', '/api/vixen/videos'].includes(pathname)) {
        const channel = (url.searchParams.get('channel') || '').toLowerCase();
        const results = [];
        for (const [id, rec] of Object.entries(PREVIEWS)) {
          if (!channel || rec[3] === channel) {
            results.push({
              id,
              preview_url: rec[0],
              thumbnail_url: rec[1],
              slug: rec[2],
              channel: rec[3]
            });
          }
        }
        return reply({
          channel: channel || 'all',
          total: results.length,
          results: results.slice(0, 100)
        });
      }

      return reply({ error: 'Endpoint not found', code: 'not_found' }, 404);
    } catch (err) {
      return reply({
        error: err.message || 'Internal resolver error',
        code: 'internal_error'
      }, 500);
    }
  };
}

export { CHANNELS };
