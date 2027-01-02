import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SFW_DIR = path.join(ROOT, 'sfw');
const NSFW_DIR = path.join(ROOT, 'nsfw');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFileRel(relPath, destRoot) {
  const src = path.join(ROOT, relPath);
  const dst = path.join(destRoot, relPath);
  ensureDir(path.dirname(dst));
  fs.copyFileSync(src, dst);
}

function copyDirRel(relDir, destRoot) {
  const src = path.join(ROOT, relDir);
  const dst = path.join(destRoot, relDir);
  if (!fs.existsSync(src)) return;
  fs.cpSync(src, dst, { recursive: true, force: true });
}

function removeIfExists(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

/**
 * Rewrite relative/absolute `src/<prefix>/...` asset references to `/api/src/<prefix>/...`
 */
function rewriteSrcUrls(text, prefixes) {
  let out = text;
  for (const prefix of prefixes) {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Handles: "src/steam/...", 'src/steam/...', `src/steam/...`, "./src/steam/...", "/src/steam/..."
    const re = new RegExp(`(?<=["'\`(])(?:\\./|/)?src/${escaped}/`, 'g');
    out = out.replace(re, `/api/src/${prefix}/`);
  }
  return out;
}

/**
 * Split a CSS selector list on top-level commas (ignoring parens and strings).
 */
function splitSelectors(selectorText) {
  const out = [];
  let cur = '';
  let depth = 0;
  let quote = null;
  for (let i = 0; i < selectorText.length; i++) {
    const ch = selectorText[i];
    if (quote) {
      cur += ch;
      if (ch === '\\') {
        cur += selectorText[++i] || '';
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Brace-aware CSS filter that strips any selector referencing NSFW/vixen classes
 * while preserving shared SFW selectors and nested @media/@supports blocks.
 */
function stripNsfwCss(css) {
  const isNsfwSelector = (sel) => /vixen|blacked|deeper|milfy|slayed|tushy|wifey|brazzers/i.test(sel);

  function processBlock(input) {
    let result = '';
    let i = 0;
    const len = input.length;

    while (i < len) {
      // Preserve whitespace
      while (i < len && /\s/.test(input[i])) {
        result += input[i++];
      }
      if (i >= len) break;

      // Preserve comments
      if (input[i] === '/' && input[i + 1] === '*') {
        const end = input.indexOf('*/', i + 2);
        if (end === -1) {
          result += input.slice(i);
          break;
        }
        const comment = input.slice(i, end + 2);
        if (!/vixen|blacked|deeper|milfy|slayed|tushy|wifey|brazzers/i.test(comment)) {
          result += comment;
        }
        i = end + 2;
        continue;
      }

      // Read header up to next top-level `{` or `;`
      let headerStart = i;
      let quote = null;
      let parenDepth = 0;
      let braceIdx = -1;
      let semiIdx = -1;

      while (i < len) {
        const ch = input[i];
        if (quote) {
          if (ch === '\\') i++;
          else if (ch === quote) quote = null;
          i++;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          i++;
          continue;
        }
        if (ch === '/' && input[i + 1] === '*') {
          const end = input.indexOf('*/', i + 2);
          i = end === -1 ? len : end + 2;
          continue;
        }
        if (ch === '(') parenDepth++;
        else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
        else if (ch === '{' && parenDepth === 0) {
          braceIdx = i;
          break;
        } else if (ch === ';' && parenDepth === 0) {
          semiIdx = i;
          break;
        }
        i++;
      }

      if (semiIdx !== -1) {
        const stmt = input.slice(headerStart, semiIdx + 1);
        if (!isNsfwSelector(stmt)) result += stmt;
        i = semiIdx + 1;
        continue;
      }

      if (braceIdx === -1) {
        const tail = input.slice(headerStart);
        if (!isNsfwSelector(tail)) result += tail;
        break;
      }

      const prelude = input.slice(headerStart, braceIdx).trim();

      // Find matching closing brace
      let depth = 1;
      let j = braceIdx + 1;
      quote = null;
      while (j < len && depth > 0) {
        const ch = input[j];
        if (quote) {
          if (ch === '\\') j++;
          else if (ch === quote) quote = null;
          j++;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          j++;
          continue;
        }
        if (ch === '/' && input[j + 1] === '*') {
          const end = input.indexOf('*/', j + 2);
          j = end === -1 ? len : end + 2;
          continue;
        }
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        j++;
      }

      const inner = input.slice(braceIdx + 1, j - 1);
      i = j;

      if (/^@(?:media|supports|layer|container|scope|document)\b/i.test(prelude)) {
        const filteredInner = processBlock(inner);
        if (filteredInner.trim()) {
          result += `${prelude} {${filteredInner}}\n`;
        }
      } else if (/^@keyframes\b/i.test(prelude) || /^@-webkit-keyframes\b/i.test(prelude)) {
        if (!isNsfwSelector(prelude)) {
          result += `${prelude} {${inner}}\n`;
        }
      } else if (/^@/i.test(prelude)) {
        result += `${prelude} {${inner}}\n`;
      } else {
        const selectors = splitSelectors(prelude).filter((s) => !isNsfwSelector(s));
        if (selectors.length > 0) {
          result += `${selectors.join(',\n')} {${inner}}\n`;
        }
      }
    }

    return result;
  }

  // Collapse excessive blank lines
  return processBlock(css).replace(/\n{3,}/g, '\n\n');
}

function stripSfwHtml(html) {
  return html
    .replace(/\s*<script[^>]*src=["'][^"']*vixen_plus\/[^"']*["'][^>]*><\/script>/gi, '')
    .replace(/\s*<script[^>]*src=["'][^"']*brazzers_meta\.js[^"']*["'][^>]*><\/script>/gi, '')
    .replace(/\s*<script[^>]*src=["'][^"']*vn-preview-client\.js[^"']*["'][^>]*><\/script>/gi, '')
    .replace(/\s*<script>[\s\S]*?GV_VIXEN_PLAYLISTS[\s\S]*?<\/script>/gi, '');
}

function rewriteNsfwHtml(html) {
  return html.replace(
    /src=(["'])(?:\.\/|\/)?src\/vixen_plus\//gi,
    'src=$1/api/src/vixen_plus/'
  );
}

function stripSfwDataJs(dataJs) {
  const idx = dataJs.indexOf('window.GV_PRIVATE_GAMES');
  if (idx === -1) throw new Error('Could not find window.GV_PRIVATE_GAMES in data.js');
  const sfwOnly = dataJs.slice(0, idx).trimEnd() + '\n';
  return rewriteSrcUrls(sfwOnly, ['steam', 'requiem']);
}

function transformNsfwDataJs(dataJs) {
  return rewriteSrcUrls(dataJs, ['steam', 'requiem', 'vixen_plus', 'renpy']);
}

function findLineRange(lines, startMarker, endMarker, inclusiveEnd = true) {
  const startIdx = lines.findIndex((l) => l.includes(startMarker));
  if (startIdx === -1) {
    throw new Error(`Could not find start anchor in app.js: "${startMarker}"`);
  }
  let endIdx = -1;
  for (let i = startIdx; i < lines.length; i++) {
    if (lines[i].includes(endMarker)) {
      endIdx = inclusiveEnd ? i : i - 1;
      break;
    }
  }
  if (endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Could not find end anchor "${endMarker}" after "${startMarker}" in app.js`);
  }
  return [startIdx, endIdx];
}

function replaceBlock(text, pattern, replacement, label) {
  if (typeof pattern === 'string') {
    if (!text.includes(pattern)) {
      throw new Error(`Could not match SFW strip pattern in app.js: ${label}`);
    }
    return text.replace(pattern, replacement);
  }
  if (!pattern.test(text)) {
    throw new Error(`Could not match SFW strip pattern in app.js: ${label}`);
  }
  return text.replace(pattern, replacement);
}

function stripSfwAppJs(appJs) {
  let out = appJs.replace(/\r\n/g, '\n');

  // 1. Replace checkLoadedThumbs body cleanly
  out = replaceBlock(
    out,
    /  function checkLoadedThumbs\([^\n]*\)\s*\{[\s\S]*?\n  \}/,
    '  function checkLoadedThumbs() {}',
    'checkLoadedThumbs'
  );

  // 2. Drop Vixen-only auth helpers (isVixenUnlocked, ensureVixenUnlocked, lockVixenVault)
  out = replaceBlock(
    out,
    /\n  function isVixenUnlocked\(\)\s*\{[\s\S]*?\n  function lockCoursesVault\(/,
    '\n  function lockCoursesVault(',
    'isVixenUnlocked/ensureVixenUnlocked'
  );
  out = replaceBlock(
    out,
    /\n  function lockVixenVault\(\)\s*\{[\s\S]*?\n  \}/,
    '',
    'lockVixenVault'
  );

  // 3. Simplify renderCoursesLockGate for SFW Academic Vault only
  out = replaceBlock(
    out,
    /  function renderCoursesLockGate\(targetPage\)\s*\{[\s\S]*?const subHeading = isVixen \? 'to continue to Vault' : 'to continue to Academic Vault';/,
    `  function renderCoursesLockGate() {\n    if (location.pathname !== '/courses' && !location.pathname.startsWith('/course/')) {\n      history.replaceState(null, '', '/courses');\n    }\n    const defaultHint = 'ggeznoobs';\n    const subHeading = 'to continue to Academic Vault';`,
    'renderCoursesLockGate'
  );

  // 4. Drop Vixen passcode branch inside renderCoursesLockGate form submit handler
  out = replaceBlock(
    out,
    /\n        \/\/ Check for hidden Vixen Plus passcode[\s\S]*?return;\n        \}\n/,
    '\n',
    'vixenpasscode branch'
  );

  // 5. Drop entire Vixen Plus vault, loader & scene pages section up to pageCourseDetail
  out = replaceBlock(
    out,
    /\n  \/\* =+\n     VIXEN PLUS HIDDEN NETWORK VAULT & SCENES\n     =+ \*\/[\s\S]*?(?=\n  async function pageCourseDetail\(slug\))/,
    '',
    'Vixen Plus vault & scene pages section'
  );

  // 6. Drop /course/vixen normalization inside normalizePath
  out = replaceBlock(
    out,
    /\n    if \(path === '\/course\/vixen'\) \{[\s\S]*?return '\/courses\/vixen-plus\/' \+ path\.slice\('\/course\/vixen\/'\.length\);\n    \}/,
    '',
    '/course/vixen normalization'
  );

  // 7. Drop /courses/vixen-plus and /course/vixen routes
  out = replaceBlock(
    out,
    /\n    \[\/\^\\\/courses\\\/vixen-plus\\\/\?\$\/, pageVixenVault\],[\s\S]*?(?=\n    \[\/\^\\\/course\\\/\(\.\+\?\)\\\/\?\$\/, pageCourseDetail\])/,
    '',
    'vixen-plus routes'
  );

  // 8. Drop _currentVixenAutoplayUnbind / VixenAutoplay cleanup inside render()
  out = replaceBlock(
    out,
    /\n    if \(window\._currentVixenAutoplayUnbind\) \{[\s\S]*?window\.VixenAutoplay\.cancelCountdown\(\);\n    \}/,
    '',
    'VixenAutoplay cleanup in render()'
  );

  // 9. Simplify active nav highlighting for /courses
  out = replaceBlock(
    out,
    "      } else if (href === '/courses/vixen-plus' || href === '/courses') {",
    "      } else if (href === '/courses') {",
    'courses nav active check'
  );

  // 10. Drop .vixen-model-link click handler
  out = replaceBlock(
    out,
    /\n    const modelLink = e\.target\.closest\('\.vixen-model-link'\);[\s\S]*?return;\n    \}\n/,
    '\n',
    '.vixen-model-link click handler'
  );

  // 11. Drop unlockVault, showSecretPrompt, and Ctrl+Shift+U shortcut
  out = replaceBlock(
    out,
    /\n  \/\* ---------- vault decryption ---------- \*\/[\s\S]*?(?=\n  \/\* Konami)/,
    '\n',
    'vault decryption & secret prompt'
  );

  // 12. Drop vixen theatre toggles in postMessage listener
  out = replaceBlock(
    out,
    /\n    const vixenScene = document\.querySelector\("\.vixen-scene-main"\);[\s\S]*?vixenWrap\.classList\.toggle\("theatre-mode-active", active\);\n    \}\n/,
    '\n',
    'vixen theatre toggles'
  );
  out = replaceBlock(
    out,
    /\n    if \(typeof window\._syncVixenRecomHeight === "function"\) \{\n      window\._syncVixenRecomHeight\(\);\n    \}\n/,
    '\n',
    '_syncVixenRecomHeight'
  );

  // 13. Clean remaining #vixenPlayerIframe & .vixen-model-link selectors
  out = replaceBlock(
    out,
    "  const ids = ['#vixenPlayerIframe', '#courseIframe', '#streamPlayerIframe', '.course-player-frame'];",
    "  const ids = ['#courseIframe', '#streamPlayerIframe', '.course-player-frame'];",
    '#vixenPlayerIframe selector'
  );
  out = replaceBlock(
    out,
    `  if (e.target && e.target.closest && e.target.closest('a, button, input, textarea, select, .vixen-model-link, [role="button"], label')) {`,
    `  if (e.target && e.target.closest && e.target.closest('a, button, input, textarea, select, [role="button"], label')) {`,
    '.vixen-model-link focus restore'
  );

  // Reference check to silence unused helper lint warnings if any
  void findLineRange;

  return rewriteSrcUrls(out, ['steam', 'requiem']);
}

function transformNsfwAppJs(appJs) {
  let out = appJs;

  // Inject srcAssetUrl helper right after `const esc = ...` or `function esc(`
  const helper = `
  function srcAssetUrl(val) {
    if (!val || typeof val !== 'string') return val || '';
    const trimmed = val.trim();
    if (/^(?:https?:|data:|blob:|\\/api\\/src\\/)/i.test(trimmed)) return trimmed;
    const stripped = trimmed.replace(/^\\.?\\//, '');
    if (stripped.startsWith('src/')) {
      return '/api/src/' + stripped.slice(4);
    }
    return trimmed;
  }

  function normalizeGameAssets(g) {
    if (!g || typeof g !== 'object') return g;
    if (g.coverImage) g.coverImage = srcAssetUrl(g.coverImage);
    if (g.bannerImage) g.bannerImage = srcAssetUrl(g.bannerImage);
    if (g.media && typeof g.media === 'object') {
      if (g.media.video) g.media.video = srcAssetUrl(g.media.video);
      if (Array.isArray(g.media.images)) {
        g.media.images = g.media.images.map(img => srcAssetUrl(img));
      }
      if (Array.isArray(g.media.wallpapers)) {
        g.media.wallpapers = g.media.wallpapers.map(wp => srcAssetUrl(wp));
      }
    }
    if (Array.isArray(g.saves)) {
      g.saves.forEach(s => {
        if (s && s.path) s.path = srcAssetUrl(s.path);
      });
    }
    return g;
  }

  if (Array.isArray(window.GV_GAMES)) {
    window.GV_GAMES.forEach(normalizeGameAssets);
  }

  // Normalize remote vixen_data.js channel asset paths so external scripts (e.g. vixen-autoplay.js) also route via /api/src/
  if (window.GV_VIXEN_CHANNELS && typeof window.GV_VIXEN_CHANNELS === 'object') {
    Object.values(window.GV_VIXEN_CHANNELS).forEach((ch) => {
      if (!ch || typeof ch !== 'object') return;
      if (ch.pfp) ch.pfp = srcAssetUrl(ch.pfp);
      if (ch.svg) ch.svg = srcAssetUrl(ch.svg);
      if (ch.thumb) ch.thumb = srcAssetUrl(ch.thumb);
    });
  }
`;
  const escAnchor = "const app = document.getElementById('app');";
  if (!out.includes(escAnchor)) {
    throw new Error('Could not find injection anchor in app.js for NSFW srcAssetUrl helper');
  }
  out = out.replace(escAnchor, `${escAnchor}\n${helper}`);

  // Route dynamic src/vixen_plus values through srcAssetUrl()
  out = out
    .replace(
      "fetch('/src/vixen_plus/info/uploaded_pfp_links.json')",
      "fetch('/api/src/vixen_plus/info/uploaded_pfp_links.json')"
    )
    .replace(
      "const thumbUrl = scene.th || ch.thumb || ch.svg || '';",
      "const thumbUrl = srcAssetUrl(scene.th || ch.thumb || ch.svg || '');"
    )
    .replace(
      "const channelPfp = ch.pfp || ch.thumb || ch.svg || '';",
      "const channelPfp = srcAssetUrl(ch.pfp || ch.thumb || ch.svg || '');"
    )
    .replace(
      "esc(ch.svg || 'src/vixen_plus/images/001.jpeg')",
      "esc(srcAssetUrl(ch.svg || 'src/vixen_plus/images/001.jpeg'))"
    )
    .replace(
      'src="src/vixen_plus/logos/Vixen Plus.png"',
      'src="/api/src/vixen_plus/logos/Vixen%20Plus.png"'
    )
    .replace(
      "const channelThumb = ch.thumb || `src/vixen_plus/images/${ch.id}.jpg`;",
      "const channelThumb = srcAssetUrl(ch.thumb || `src/vixen_plus/images/${ch.id}.jpg`);"
    )
    .replace(
      "const bannerSvg = channel.svg || `src/vixen_plus/svg/${channel.id.toUpperCase()} LOGO WHITE.svg`;",
      "const bannerSvg = srcAssetUrl(channel.svg || `src/vixen_plus/svg/${channel.id.toUpperCase()} LOGO WHITE.svg`);"
    )
    .replace(
      "const officialPoster = scene.th || channel.svg || '';",
      "const officialPoster = srcAssetUrl(scene.th || channel.svg || '');"
    )
    .replace(
      "const chSvg = chObj.svg || channel.svg || 'src/vixen_plus/images/001.jpeg';",
      "const chSvg = srcAssetUrl(chObj.svg || channel.svg || 'src/vixen_plus/images/001.jpeg');"
    )
    .replace(
      'src="${esc(s.th)}"',
      'src="${esc(srcAssetUrl(s.th))}"'
    )
    .replace(
      'src="${esc(pfp)}"',
      'src="${esc(srcAssetUrl(pfp))}"'
    );

  // Catch any remaining literal src/ references (steam, requiem, vixen_plus, renpy)
  return rewriteSrcUrls(out, ['steam', 'requiem', 'vixen_plus', 'renpy']);
}

function cleanSfwAetherConfig(txt) {
  return txt
    .replace(/const isVixenPlus =[\s\S]*?\);\s*\n/, "  const isMediaCollection = params.get('collection') === '1' || params.get('collection') === 'true' || params.get('scene') === '1';\n\n")
    .replaceAll('gv_vixen_autoplay', 'gv_player_autoplay')
    .replaceAll('isVixenPlus', 'isMediaCollection')
    .replace('// Volume configuration: Default to 30% (0.3) for all Vixen Plus channel scenes', '// Volume configuration: Default to 30% (0.3) for collection playback');
}

function cleanSfwAetherPlayer(txt) {
  return txt
    .replaceAll('gv_vixen_autoplay', 'gv_player_autoplay')
    .replaceAll('vixen-autoplay-change', 'player-autoplay-change')
    .replaceAll('vixen-play-next', 'player-play-next')
    .replaceAll('vixen-video-ended', 'player-video-ended')
    .replaceAll('get-vixen-autoplay', 'get-player-autoplay')
    .replaceAll('vixen-autoplay-state', 'player-autoplay-state')
    .replaceAll('set-vixen-autoplay', 'set-player-autoplay')
    .replaceAll('config.isVixenPlus', 'config.isMediaCollection');
}

function buildSfw() {
  console.log('[build] Building SFW site -> /sfw');
  // Preserve config & proxy files we authored directly in /sfw
  const keepFiles = ['wrangler.toml', '_routes.json', '_redirects', '_headers', 'functions/api/src/[[path]].js'];
  const saved = new Map();
  for (const rel of keepFiles) {
    const p = path.join(SFW_DIR, rel);
    if (fs.existsSync(p)) saved.set(rel, fs.readFileSync(p));
  }

  removeIfExists(SFW_DIR);
  ensureDir(SFW_DIR);

  // Restore authored config files
  for (const [rel, buf] of saved.entries()) {
    const p = path.join(SFW_DIR, rel);
    ensureDir(path.dirname(p));
    fs.writeFileSync(p, buf);
  }

  // Copy shared static files
  for (const f of ['404.html', 'art.js', 'courses.js', 'favicon.svg', 'scene.js', 'streams.js']) {
    copyFileRel(f, SFW_DIR);
  }

  // Copy normal game torrents and aether-player
  copyDirRel('torrents', SFW_DIR);
  copyDirRel('aether-player', SFW_DIR);

  // Clean aether-player SFW files
  const cfgPath = path.join(SFW_DIR, 'aether-player', 'config.js');
  fs.writeFileSync(cfgPath, cleanSfwAetherConfig(fs.readFileSync(cfgPath, 'utf8')));
  const plyPath = path.join(SFW_DIR, 'aether-player', 'player.js');
  fs.writeFileSync(plyPath, cleanSfwAetherPlayer(fs.readFileSync(plyPath, 'utf8')));

  // Copy ONLY the live TV stream proxy function into SFW
  copyFileRel('functions/api/stream.js', SFW_DIR);

  // Generate clean SFW HTML entry & sub-route pages (NO courses/vixen-plus!)
  const sfwHtmlRoutes = ['index.html', '404.html', 'about/index.html', 'library/index.html', 'saves/index.html', 'streams/index.html', 'courses/index.html'];
  for (const rel of sfwHtmlRoutes) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const dst = path.join(SFW_DIR, rel);
    ensureDir(path.dirname(dst));
    fs.writeFileSync(dst, stripSfwHtml(html));
  }

  // Generate SFW data.js (no GV_PRIVATE_GAMES, steam/requiem routed via /api/src)
  const rawData = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
  fs.writeFileSync(path.join(SFW_DIR, 'data.js'), stripSfwDataJs(rawData));

  // Generate SFW app.js (no secret games, no Vixen Plus, no vault prompt)
  const rawApp = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  fs.writeFileSync(path.join(SFW_DIR, 'app.js'), stripSfwAppJs(rawApp));

  // Generate SFW styles.css (strip vixen selectors, route requiem assets via /api/src)
  const rawCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const sfwCss = rewriteSrcUrls(stripNsfwCss(rawCss), ['steam', 'requiem']);
  fs.writeFileSync(path.join(SFW_DIR, 'styles.css'), sfwCss);
}

function buildNsfw() {
  console.log('[build] Building NSFW site -> /nsfw');
  const keepFiles = ['wrangler.toml', '_routes.json', '_redirects', '_headers', 'functions/api/src/[[path]].js'];
  const saved = new Map();
  for (const rel of keepFiles) {
    const p = path.join(NSFW_DIR, rel);
    if (fs.existsSync(p)) saved.set(rel, fs.readFileSync(p));
  }

  removeIfExists(NSFW_DIR);
  ensureDir(NSFW_DIR);

  for (const [rel, buf] of saved.entries()) {
    const p = path.join(NSFW_DIR, rel);
    ensureDir(path.dirname(p));
    fs.writeFileSync(p, buf);
  }

  // Copy all shared & NSFW files
  for (const f of ['404.html', 'art.js', 'courses.js', 'favicon.svg', 'performers.json', 'scene.js', 'streams.js', 'vn-preview-client.js']) {
    copyFileRel(f, NSFW_DIR);
  }

  copyDirRel('torrents', NSFW_DIR);
  copyDirRel('aether-player', NSFW_DIR);
  copyDirRel('lib', NSFW_DIR);
  copyDirRel('functions/api', NSFW_DIR);
  // Restore our authored [[path]].js proxy (in case cpSync doesn't touch it — safe either way)
  const proxyBuf = saved.get('functions/api/src/[[path]].js');
  if (proxyBuf) {
    const dst = path.join(NSFW_DIR, 'functions/api/src/[[path]].js');
    ensureDir(path.dirname(dst));
    fs.writeFileSync(dst, proxyBuf);
  }

  // Copy all route HTML directories including courses/vixen-plus/*
  for (const d of ['about', 'library', 'saves', 'streams', 'courses']) {
    copyDirRel(d, NSFW_DIR);
  }

  // Rewrite all HTML files to load src/vixen_plus scripts via /api/src/vixen_plus/
  function rewriteHtmlDir(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'aether-player') continue;
        rewriteHtmlDir(full);
      } else if (entry.name.endsWith('.html')) {
        fs.writeFileSync(full, rewriteNsfwHtml(fs.readFileSync(full, 'utf8')));
      }
    }
  }
  const rootIdx = path.join(ROOT, 'index.html');
  fs.writeFileSync(path.join(NSFW_DIR, 'index.html'), rewriteNsfwHtml(fs.readFileSync(rootIdx, 'utf8')));
  rewriteHtmlDir(NSFW_DIR);

  // Transform data.js, app.js, styles.css to route ALL src/* assets through /api/src/*
  const rawData = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
  fs.writeFileSync(path.join(NSFW_DIR, 'data.js'), transformNsfwDataJs(rawData));

  const rawApp = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  fs.writeFileSync(path.join(NSFW_DIR, 'app.js'), transformNsfwAppJs(rawApp));

  const rawCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  fs.writeFileSync(path.join(NSFW_DIR, 'styles.css'), rewriteSrcUrls(rawCss, ['steam', 'requiem', 'vixen_plus', 'renpy']));
}

buildSfw();
buildNsfw();
console.log('[build] Done! Both /sfw and /nsfw are ready.');
