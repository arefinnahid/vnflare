import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SCENES_CSV = path.join(ROOT, 'public/assets/aistudio/brazzers_scenes_ac0570ba.csv');
const PERFORMERS_CSV = path.join(ROOT, 'public/assets/aistudio/brazzers_performers_8ef13807.csv');
const OUT_DIR = path.join(ROOT, 'courses/vixen-plus/brazzers');

function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (clean[i + 1] === '\n') i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const headers = rows[0].map((h) => h.trim());
  return rows
    .slice(1)
    .filter((r) => r.length > 1 || (r[0] && r[0].trim() !== ''))
    .map((r) => {
      const obj = {};
      for (let i = 0; i < headers.length; i++) {
        obj[headers[i]] = (r[i] ?? '').trim();
      }
      return obj;
    });
}

function toApiSrcUrl(rawUrl) {
  const u = String(rawUrl || '').trim();
  if (!u) return '';
  const prefix = 'https://vnflare-src.pages.dev/';
  if (u.startsWith(prefix)) {
    return '/api/src/' + u.slice(prefix.length);
  }
  if (u.startsWith('/api/src/')) return u;
  throw new Error(`Unexpected deployed URL (not vnflare-src): ${u}`);
}

function splitPipeList(val) {
  return String(val || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function deriveSceneSlug(row) {
  const official = String(row.official_url || '').trim();
  const tail = official.split('/').filter(Boolean).pop();
  if (tail && tail !== row.scene_id) {
    return slugify(tail) || slugify(row.title) || String(row.scene_id);
  }
  return slugify(row.title) || String(row.scene_id);
}

function toPlaylistSceneRef(s) {
  return {
    video_id: s.id,
    title: s.t,
    date: s.d,
    duration: s.dur || '',
    channel: 'brazzers',
    thumbnail: s.th,
    slug: s.slug,
    performers: s.p,
  };
}

function extractEpisodeNum(title) {
  const m = String(title || '').match(/(?:ep\.?|episode|part|#)\s*(\d+)\s*$/i);
  return m ? parseInt(m[1], 10) : 0;
}

const rawScenes = parseCsv(fs.readFileSync(SCENES_CSV, 'utf8'));
const rawPerformers = parseCsv(fs.readFileSync(PERFORMERS_CSV, 'utf8'));

const scenes = rawScenes.map((row) => {
  const streamUrls = splitPipeList(row.av_stream_urls);
  if (!streamUrls.length) {
    throw new Error(`Missing HLS stream URL for scene ${row.scene_id}`);
  }
  const thumbs = splitPipeList(row.deployed_thumbnail_urls).map(toApiSrcUrl);
  const previews = splitPipeList(row.deployed_preview_urls).map(toApiSrcUrl);
  const castList = splitPipeList(row.cast);
  const collections = splitPipeList(row.collections);

  const sceneObj = {
    id: String(row.scene_id).trim(),
    c: 'brazzers',
    t: row.title,
    slug: deriveSceneSlug(row),
    d: row.date,
    p: castList.join(', '),
    tr: '',
    hls: streamUrls[0],
    th: thumbs[0] || '',
    dur: '',
    pv: previews[0] || '',
    link: row.official_url,
    ph: thumbs,
    tg: [...new Set(['brazzers', ...collections.map((c) => c.toLowerCase())].filter(Boolean))],
  };

  if (streamUrls.length > 1) {
    sceneObj.alts = streamUrls.slice(1);
  }
  return sceneObj;
});

// Sort scenes newest first by date, then scene_id descending
scenes.sort((a, b) => {
  if (a.d !== b.d) return b.d.localeCompare(a.d);
  return Number(b.id) - Number(a.id);
});

// Build multi-part series playlists (with scene playlist mapping)
const seriesGroups = new Map();
for (const s of scenes) {
  const m = s.t.match(
    /^(.*?)(?:\s*:\s*S\d+\s*-\s*Ep\.\s*\d+|\s*-\s*Part\s*\d+|\s+Part\s+\d+|\s*-\s*Ep\.\s*\d+|\s*#\d+|\s+Episode\s+\d+)$/i
  );
  if (m) {
    const seriesTitle = m[1].trim().replace(/[:\-–\s]+$/, '').trim();
    if (seriesTitle) {
      if (!seriesGroups.has(seriesTitle)) seriesGroups.set(seriesTitle, []);
      seriesGroups.get(seriesTitle).push(s);
    }
  }
}

const brazzersPlaylists = [];
const brazzersScenePlaylistMap = {};

for (const [title, items] of seriesGroups.entries()) {
  if (items.length < 2) continue;
  const sorted = [...items].sort((a, b) => {
    const epA = extractEpisodeNum(a.t);
    const epB = extractEpisodeNum(b.t);
    if (epA !== epB) return epA - epB;
    return a.d.localeCompare(b.d);
  });
  const slug = `brazzers-${slugify(title)}`;
  const latestDate = sorted.reduce((max, s) => (s.d > max ? s.d : max), '');
  const latestThumb = [...sorted].sort((a, b) => b.d.localeCompare(a.d))[0]?.th || sorted[0]?.th || '';
  brazzersPlaylists.push({
    title,
    slug,
    channels: ['brazzers'],
    scene_count: sorted.length,
    thumbnail: latestThumb,
    latest_date: latestDate,
    scene_ids: sorted.map((s) => s.id),
    scenes: sorted.map(toPlaylistSceneRef),
  });
  for (const s of sorted) {
    brazzersScenePlaylistMap[s.id] = slug;
  }
}

// Add curated Brazzers collection playlists (ZZ Series, Hot And Mean, Big Wet Butts)
// Note: intentionally NOT adding all 407 "Brazzers Exxtra" scenes into a single mega-playlist,
// and NOT overwriting multi-part series entries in brazzersScenePlaylistMap.
const collectionGroups = new Map();
for (const row of rawScenes) {
  const cols = splitPipeList(row.collections);
  const sceneObj = scenes.find((s) => s.id === String(row.scene_id).trim());
  if (!sceneObj) continue;
  for (const col of cols) {
    if (!col || col.toLowerCase() === 'brazzers exxtra') continue;
    if (!collectionGroups.has(col)) collectionGroups.set(col, []);
    collectionGroups.get(col).push(sceneObj);
  }
}

for (const [colName, items] of collectionGroups.entries()) {
  if (items.length < 2) continue;
  const sorted = [...items].sort((a, b) => b.d.localeCompare(a.d));
  const slug = `brazzers-collection-${slugify(colName)}`;
  const latestDate = sorted[0]?.d || '';
  const latestThumb = sorted[0]?.th || '';
  brazzersPlaylists.push({
    title: colName,
    slug,
    channels: ['brazzers'],
    scene_count: sorted.length,
    thumbnail: latestThumb,
    latest_date: latestDate,
    scene_ids: sorted.map((s) => s.id),
    scenes: sorted.map(toPlaylistSceneRef),
  });
}

// Sort Brazzers playlists alphabetically so series + collections look tidy
brazzersPlaylists.sort((a, b) => a.title.localeCompare(b.title));

// Build performer PFP table
const performerEntries = rawPerformers
  .map((p) => ({
    name: p.name,
    url: toApiSrcUrl(p.deployed_pfp_url),
  }))
  .filter((p) => p.name && p.url)
  .sort((a, b) => a.name.localeCompare(b.name));

fs.mkdirSync(OUT_DIR, { recursive: true });

const scenesFile = `/* VN Flare - Brazzers Channel Scenes (${scenes.length} scenes) */
(function(window) {
  'use strict';
  window.GV_VIXEN_SCENES = window.GV_VIXEN_SCENES || {};
  window.GV_VIXEN_SCENES["brazzers"] = ${JSON.stringify(scenes)};
})(typeof window !== 'undefined' ? window : this);
`;

const channelMeta = {
  id: 'brazzers',
  name: 'Brazzers',
  domain: 'www.brazzers.com',
  pfp: '/courses/vixen-plus/brazzers/brazzers-pfp.svg',
  svg: '/courses/vixen-plus/brazzers/Brazzers.svg',
  color: '#fbcb29',
  tagline: 'Blockbuster Parodies, Stars & Flagship Originals',
  count: scenes.length,
  thumb: '/courses/vixen-plus/brazzers/brazzers-thumb.svg',
};

const metaFile = `/* VN Flare - Brazzers Channel Metadata, Playlists & Performer PFPs */
(function(window) {
  'use strict';
  var BRAZZERS_CHANNEL = ${JSON.stringify(channelMeta)};
  var BRAZZERS_PLAYLISTS = ${JSON.stringify(brazzersPlaylists)};
  var BRAZZERS_SCENE_PLAYLIST_MAP = ${JSON.stringify(brazzersScenePlaylistMap)};
  var BRAZZERS_PERFORMER_PFPS = ${JSON.stringify(performerEntries)};

  window.GV_APPLY_BRAZZERS_META = function applyBrazzersMeta() {
    window.GV_VIXEN_CHANNELS = window.GV_VIXEN_CHANNELS || {};
    window.GV_VIXEN_CHANNELS.brazzers = Object.assign({}, BRAZZERS_CHANNEL);

    window.GV_VIXEN_PLAYLISTS = Array.isArray(window.GV_VIXEN_PLAYLISTS) ? window.GV_VIXEN_PLAYLISTS : [];
    var existingSlugs = new Set(window.GV_VIXEN_PLAYLISTS.map(function(pl) { return pl && pl.slug; }));
    for (var i = 0; i < BRAZZERS_PLAYLISTS.length; i++) {
      var pl = BRAZZERS_PLAYLISTS[i];
      if (!existingSlugs.has(pl.slug)) {
        window.GV_VIXEN_PLAYLISTS.push(pl);
        existingSlugs.add(pl.slug);
      }
    }

    window.GV_VIXEN_SCENE_PLAYLIST_MAP = window.GV_VIXEN_SCENE_PLAYLIST_MAP || {};
    var mapKeys = Object.keys(BRAZZERS_SCENE_PLAYLIST_MAP);
    for (var m = 0; m < mapKeys.length; m++) {
      var sid = mapKeys[m];
      if (!window.GV_VIXEN_SCENE_PLAYLIST_MAP[sid]) {
        window.GV_VIXEN_SCENE_PLAYLIST_MAP[sid] = BRAZZERS_SCENE_PLAYLIST_MAP[sid];
      }
    }

    window.GV_VIXEN_PFPS = window.GV_VIXEN_PFPS || {};
    var pfps = window.GV_VIXEN_PFPS;
    for (var j = 0; j < BRAZZERS_PERFORMER_PFPS.length; j++) {
      var entry = BRAZZERS_PERFORMER_PFPS[j];
      var raw = entry.name.trim().toLowerCase();
      var withoutApos = raw.replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      var slug = raw.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      var compact = raw.replace(/[^a-z0-9]/g, '');
      var keys = [raw, withoutApos, slug, compact];
      for (var k = 0; k < keys.length; k++) {
        if (keys[k] && !pfps[keys[k]]) {
          pfps[keys[k]] = entry.url;
        }
      }
    }
  };

  window.GV_APPLY_BRAZZERS_META();
})(typeof window !== 'undefined' ? window : this);
`;

fs.writeFileSync(path.join(OUT_DIR, 'scenes.brazzers.js'), scenesFile, 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'brazzers_meta.js'), metaFile, 'utf8');

console.log(
  `[brazzers] Generated ${scenes.length} scenes, ${brazzersPlaylists.length} playlists (${Object.keys(brazzersScenePlaylistMap).length} series scene links), ${performerEntries.length} performer PFPs.`
);
