import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMediaAPI } from '../lib/media.mjs';

const api = createMediaAPI();

test('GET /api/vixen/health returns 200 with indexed statistics', async () => {
  const req = new Request('https://flare.example/api/vixen/health');
  const res = await api(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.ok(data.total_indexed_previews > 4000);
  assert.ok(data.channels.includes('blacked'));
  assert.ok(data.channels.includes('vixen'));
});

test('OPTIONS returns 204 with CORS headers', async () => {
  const req = new Request('https://flare.example/api/previews/resolve', { method: 'OPTIONS' });
  const res = await api(req);
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), '*');
});

test('POST /api/previews/resolve resolves known IDs to permanent previews and thumbnails', async () => {
  const req = new Request('https://flare.example/api/previews/resolve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      channel: 'blacked',
      video_ids: ['100018', '107911', 'nonexistent_999999']
    })
  });
  const res = await api(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.channel, 'blacked');

  const p1 = data.previews['100018'];
  assert.ok(p1);
  assert.equal(p1.status, 'available');
  assert.ok(p1.url.includes('vixenplus-preview.pages.dev'));
  assert.ok(p1.thumbnail.includes('cdn.blacked.com'));

  const p2 = data.previews['107911'];
  assert.ok(p2);
  assert.equal(p2.status, 'available');
  assert.ok(p2.url.includes('vixenplus-preview.pages.dev'));

  const p3 = data.previews['nonexistent_999999'];
  assert.ok(p3);
  assert.equal(p3.status, 'unavailable');
});

test('GET /api/vixen/scene returns single scene metadata', async () => {
  const req = new Request('https://flare.example/api/vixen/scene?id=100018');
  const res = await api(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.scene.id, '100018');
  assert.ok(data.scene.preview_url);
  assert.ok(data.scene.thumbnail_url);
});

test('GET /api/vixen/scenes returns channel scenes', async () => {
  const req = new Request('https://flare.example/api/vixen/scenes?channel=blacked');
  const res = await api(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.channel, 'blacked');
  assert.ok(data.results.length > 0);
});
