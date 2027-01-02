/**
 * VN Flare — Vixen Plus High-Performance Media & Preview API
 * Zero-dependency Cloudflare Pages API powered by pre-indexed static asset registry.
 * Eliminates flaky on-the-fly HTML scraping and publisher Cloudflare blocks.
 */
import { PREVIEWS, CHANNELS } from './previews_catalog.mjs';

const PERMANENT_EXPIRY = '2099-01-01T00:00:00.000Z';
const MAX_BATCH_IDS = 100;
const MAX_ID_LENGTH = 64;
const CHANNEL_RE = /^[a-z0-9_-]{0,40}$/;

function corsHeaders(isError = false) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': isError ? 'no-store' : 'public, max-age=3600, stale-while-revalidate=86400',
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

export function createMediaAPI() {
  return async function handle(request, context = {}) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(false) });
    }

    const reply = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers: corsHeaders(status >= 400) });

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
            const parsed = await request.json();
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
              return reply({ error: 'Invalid JSON request body', code: 'invalid_json' }, 400);
            }
            body = parsed;
          } catch {
            return reply({ error: 'Invalid JSON request body', code: 'invalid_json' }, 400);
          }
        } else {
          body = Object.fromEntries(url.searchParams);
        }

        const channel = String(body.channel || 'vixen').trim().toLowerCase();
        if (!CHANNEL_RE.test(channel)) {
          return reply({ error: 'Invalid channel parameter', code: 'invalid_channel' }, 400);
        }

        const ids = Array.isArray(body.video_ids) ? body.video_ids : (body.id ? [body.id] : []);
        if (ids.length > MAX_BATCH_IDS) {
          return reply({ error: `Too many video IDs (max ${MAX_BATCH_IDS})`, code: 'batch_too_large' }, 400);
        }

        const previews = Object.create(null);
        for (const rawId of ids) {
          const id = String(rawId || '').trim();
          if (!id || id.length > MAX_ID_LENGTH) continue;

          const record = Object.hasOwn(PREVIEWS, id) ? PREVIEWS[id] : undefined;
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
              message: 'Scene not found in catalog.'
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
        const id = (url.searchParams.get('id') || '').trim();
        if (!id || id.length > MAX_ID_LENGTH) {
          return reply({ error: 'Scene not found', code: 'not_found' }, 404);
        }
        const record = Object.hasOwn(PREVIEWS, id) ? PREVIEWS[id] : undefined;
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
        const channel = (url.searchParams.get('channel') || '').trim().toLowerCase();
        if (!CHANNEL_RE.test(channel)) {
          return reply({ error: 'Invalid channel parameter', code: 'invalid_channel' }, 400);
        }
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
    } catch {
      return reply({
        error: 'Internal resolver error',
        code: 'internal_error'
      }, 500);
    }
  };
}

export { CHANNELS };
