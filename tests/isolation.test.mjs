import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { onRequest as sfwSrcProxy } from '../sfw/functions/api/src/[[path]].js';
import { onRequest as nsfwSrcProxy } from '../nsfw/functions/api/src/[[path]].js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SFW = path.join(ROOT, 'sfw');
const NSFW = path.join(ROOT, 'nsfw');

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full));
    else results.push(full);
  }
  return results;
}

test('SFW directory excludes all NSFW files and directories', () => {
  const forbiddenPaths = [
    'courses/vixen-plus',
    'performers.json',
    'vn-preview-client.js',
    'lib',
    'functions/api/vixen.js',
    'functions/api/vixen',
    'functions/api/previews',
  ];
  for (const rel of forbiddenPaths) {
    assert.equal(fs.existsSync(path.join(SFW, rel)), false, `Forbidden path exists in sfw/: ${rel}`);
  }
});

test('SFW client code and configs contain zero NSFW/vault/upstream references', () => {
  const forbidden = [
    /vixenplus/i,
    /vixen-plus/i,
    /vixen_plus/i,
    /vixen-scene/i,
    /vixen-model/i,
    /vixen-recom/i,
    /vixen-vault/i,
    /vixen-channel/i,
    /GV_VIXEN/,
    /GV_PRIVATE_GAMES/,
    /\bblacked\b/i,
    /\bdeeper\b/i,
    /\bmilfy\b/i,
    /\bslayed\b/i,
    /\btushy\b/i,
    /\bwifey\b/i,
    /\bbrazzers\b/i,
    /vn-preview-client/i,
    /\bVNPreview\b/,
    /\bunlockVault\b/,
    /\bshowSecretPrompt\b/,
    /previews_catalog/i,
    /\/api\/previews/i,
    /\/api\/vixen/i,
    /vnflare-src\.pages\.dev/i,
    /gv_vixen_autoplay/i,
    /isVixenPlus/,
    /vixen-autoplay/i,
    /vixen-play-next/i,
    /vixen-video-ended/i,
  ];

  const textExts = new Set(['.html', '.js', '.mjs', '.css', '.json', '.toml']);
  for (const file of walkFiles(SFW)) {
    const rel = path.relative(SFW, file).replace(/\\/g, '/');
    if (rel === 'wrangler.toml') continue; // server-side CF env var only
    if (!textExts.has(path.extname(file))) continue;
    if (rel.startsWith('aether-player/source-evidence/')) continue;

    const content = fs.readFileSync(file, 'utf8');
    for (const re of forbidden) {
      assert.equal(re.test(content), false, `Forbidden pattern ${re} leaked into sfw/${rel}`);
    }
  }
});

test('SFW CSS braces remain balanced after stripping NSFW rules', () => {
  const css = fs.readFileSync(path.join(SFW, 'styles.css'), 'utf8');
  let depth = 0;
  let quote = null;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    assert.ok(depth >= 0, 'Negative brace depth in sfw/styles.css');
  }
  assert.equal(depth, 0, `Unbalanced braces in sfw/styles.css (depth=${depth})`);
});

test('NSFW client files do not expose raw vnflare-src.pages.dev origin', () => {
  const files = ['index.html', 'app.js', 'data.js', 'styles.css'];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(NSFW, rel), 'utf8');
    assert.equal(
      /vnflare-src\.pages\.dev/i.test(content),
      false,
      `Raw upstream origin exposed in nsfw/${rel}`
    );
  }
});

test('SFW src proxy blocks NSFW prefixes, path traversal, and cross-site requests', async () => {
  const r1 = await sfwSrcProxy({
    request: new Request('https://vn-flare.pages.dev/api/src/vixen_plus/vixen_data.js'),
    params: { path: ['vixen_plus', 'vixen_data.js'] },
    env: {},
  });
  assert.equal(r1.status, 404);

  const r2 = await sfwSrcProxy({
    request: new Request('https://vn-flare.pages.dev/api/src/steam/../vixen_plus/vixen_data.js'),
    params: { path: ['steam', '..', 'vixen_plus', 'vixen_data.js'] },
    env: {},
  });
  assert.equal(r2.status, 404);

  const r3 = await sfwSrcProxy({
    request: new Request('https://vn-flare.pages.dev/api/src/steam/gta_v.jpg', {
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    }),
    params: { path: ['steam', 'gta_v.jpg'] },
    env: {},
  });
  assert.equal(r3.status, 403);

  const r4 = await sfwSrcProxy({
    request: new Request('https://vn-flare.pages.dev/api/src/renpy/desert_stalker/cover.jpg'),
    params: { path: ['renpy', 'desert_stalker', 'cover.jpg'] },
    env: {},
  });
  assert.equal(r4.status, 404);

  const r5 = await sfwSrcProxy({
    request: new Request('https://vn-flare.pages.dev/api/src/Brazzers/scenes/2026-12-29_When-Porn-Talks-Back/thumbnails/poster_01.jpg'),
    params: { path: ['Brazzers', 'scenes', '2026-12-29_When-Porn-Talks-Back', 'thumbnails', 'poster_01.jpg'] },
    env: {},
  });
  assert.equal(r5.status, 404);
});

test('NSFW src proxy blocks path traversal and cross-site requests', async () => {
  const r1 = await nsfwSrcProxy({
    request: new Request('https://vn-flare-nsfw.pages.dev/api/src/vixen_plus/../../secret'),
    params: { path: ['vixen_plus', '..', '..', 'secret'] },
    env: {},
  });
  assert.equal(r1.status, 404);

  const r1b = await nsfwSrcProxy({
    request: new Request('https://vn-flare-nsfw.pages.dev/api/src/renpy/../../secret'),
    params: { path: ['renpy', '..', '..', 'secret'] },
    env: {},
  });
  assert.equal(r1b.status, 404);

  const r1c = await nsfwSrcProxy({
    request: new Request('https://vn-flare-nsfw.pages.dev/api/src/Brazzers/../../secret'),
    params: { path: ['Brazzers', '..', '..', 'secret'] },
    env: {},
  });
  assert.equal(r1c.status, 404);

  const r2 = await nsfwSrcProxy({
    request: new Request('https://vn-flare-nsfw.pages.dev/api/src/vixen_plus/vixen_data.js', {
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    }),
    params: { path: ['vixen_plus', 'vixen_data.js'] },
    env: {},
  });
  assert.equal(r2.status, 403);
});

test('NSFW HTML entry points omit vixen_data.js and load split Vixen/Brazzers scripts', () => {
  const htmlPaths = [
    path.join(NSFW, 'index.html'),
    path.join(NSFW, 'courses/vixen-plus/index.html'),
    path.join(NSFW, 'courses/vixen-plus/vixen/index.html'),
    path.join(NSFW, 'courses/vixen-plus/brazzers/index.html'),
  ];
  for (const p of htmlPaths) {
    const html = fs.readFileSync(p, 'utf8');
    assert.equal(/vixen_data\.js/i.test(html), false, `Legacy monolithic vixen_data.js still in ${p}`);
    assert.equal(html.includes('/api/src/vixen_plus/vixen_data/channels.js'), true, `Missing channels.js in ${p}`);
    assert.equal(html.includes('/api/src/vixen_plus/vixen_data/playlists.js'), true, `Missing playlists.js in ${p}`);
    assert.equal(html.includes('/courses/vixen-plus/brazzers/brazzers_meta.js'), true, `Missing brazzers_meta.js in ${p}`);
  }
});

test('Brazzers split data preserves expected schema, counts, and proxied URLs', () => {
  const metaCode = fs.readFileSync(path.join(NSFW, 'courses/vixen-plus/brazzers/brazzers_meta.js'), 'utf8');
  const scenesCode = fs.readFileSync(path.join(NSFW, 'courses/vixen-plus/brazzers/scenes.brazzers.js'), 'utf8');
  assert.equal(/vnflare-src\.pages\.dev/i.test(metaCode), false, 'Raw upstream origin exposed in brazzers_meta.js');
  assert.equal(/vnflare-src\.pages\.dev/i.test(scenesCode), false, 'Raw upstream origin exposed in scenes.brazzers.js');

  const ctx = { window: {}, Set, Object, Array };
  ctx.window = ctx;
  vm.runInNewContext(metaCode, ctx);
  vm.runInNewContext(scenesCode, ctx);

  assert.equal(ctx.GV_VIXEN_CHANNELS.brazzers.id, 'brazzers');
  assert.equal(ctx.GV_VIXEN_CHANNELS.brazzers.count, 440);
  assert.equal(ctx.GV_VIXEN_SCENES.brazzers.length, 440);
  assert.ok(ctx.GV_VIXEN_PLAYLISTS.length >= 10);
  assert.ok(Object.keys(ctx.GV_VIXEN_PFPS).length >= 396);

  for (const s of ctx.GV_VIXEN_SCENES.brazzers) {
    assert.equal(s.c, 'brazzers');
    assert.ok(s.id && s.t && s.hls);
    assert.ok(s.th.startsWith('/api/src/Brazzers/'), `Bad thumb URL for ${s.id}: ${s.th}`);
    assert.ok(s.pv.startsWith('/api/src/Brazzers/'), `Bad preview URL for ${s.id}: ${s.pv}`);
    assert.equal(s.ph.length, 6, `Expected 6 posters for ${s.id}`);
  }
});

test('Generated JS files in both SFW and NSFW pass Node syntax checks', () => {
  const targets = [
    path.join(SFW, 'app.js'),
    path.join(SFW, 'data.js'),
    path.join(SFW, 'aether-player/config.js'),
    path.join(SFW, 'aether-player/player.js'),
    path.join(NSFW, 'app.js'),
    path.join(NSFW, 'data.js'),
    path.join(NSFW, 'courses/vixen-plus/brazzers/brazzers_meta.js'),
    path.join(NSFW, 'courses/vixen-plus/brazzers/scenes.brazzers.js'),
    path.join(NSFW, 'aether-player/config.js'),
    path.join(NSFW, 'aether-player/player.js'),
  ];
  for (const file of targets) {
    execFileSync(process.execPath, ['--check', file]);
  }
});
