import { createMediaAPI } from './media.mjs';

const handle = createMediaAPI();

export async function onRequest(context) {
  const cache = globalThis.caches?.default;
  const key = channel => new Request(new URL(`/__vn_preview_cache_v1/${encodeURIComponent(String(channel))}`, context.request.url));
  const store = cache ? {
    async get(channel) { const hit = await cache.match(key(channel)); return hit ? hit.json() : null; },
    async put(channel, value) {
      await cache.put(key(channel), new Response(JSON.stringify(value), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600' }
      }));
    }
  } : undefined;
  return handle(context.request, { store, waitUntil: promise => context.waitUntil(promise) });
}
