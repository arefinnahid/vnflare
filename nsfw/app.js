/* ===========================================================
   VN Flare — router, pages, interactions
   =========================================================== */
(() => {
  const GAMES = window.GV_GAMES, PROFILE = window.GV_PROFILE, STATUS = window.GV_STATUS;
  const app = document.getElementById('app');

  function srcAssetUrl(val) {
    if (!val || typeof val !== 'string') return val || '';
    const trimmed = val.trim();
    if (/^(?:https?:|data:|blob:|\/api\/src\/)/i.test(trimmed)) return trimmed;
    const stripped = trimmed.replace(/^\.?\//, '');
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

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeHref = (raw, allowMagnet = false) => {
    const val = String(raw || '').trim();
    if (!val || /[\u0000-\u001f\u007f]/.test(val)) return '#';
    if (val.startsWith('//')) return '#';
    if (val.startsWith('/') || val.startsWith('./') || val.startsWith('../')) return val;
    try {
      const parsed = new URL(val, window.location.origin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
      if (allowMagnet && parsed.protocol === 'magnet:') return val;
    } catch {}
    return '#';
  };
  const msgTargetOrigin = () => (window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
  const bySlug = s => GAMES.find(g => g.slug === s);
  // Mirrors scene.js's getAccent() exactly, so the mobile backdrop's hero
  // glow uses the same color the desktop 3D scene puts under the hero card.
  const ACCENT_PALETTE = ['#c9a44c', '#7c5cff', '#00e6a7', '#ff6b4a', '#4a9eff', '#e64aff', '#ff9f43', '#42d6c9', '#d94a7b', '#8bc34a', '#6c7ae0', '#e0c846'];
  function heroAccent(game) {
    if (!game) return ACCENT_PALETTE[1];
    const n = parseInt(game.accentColor.slice(1), 16);
    const lr = n >> 16 & 255, lg = n >> 8 & 255, lb = n & 255;
    const lum = (lr * 299 + lg * 587 + lb * 114) / 1000;
    if (lum > 200) {
      let h = 2166136261;
      for (let i = 0; i < game.slug.length; i++) { h ^= game.slug.charCodeAt(i); h = Math.imul(h, 16777619); }
      return ACCENT_PALETTE[(h >>> 0) % ACCENT_PALETTE.length];
    }
    return game.accentColor;
  }
  document.documentElement.style.setProperty('--hero-accent', heroAccent(GAMES && GAMES[0]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) document.body.classList.add('rm');
  const kb = n => n > 1024 ? (n / 1024).toFixed(1) + ' MB' : n + ' KB';
  const dt = s => s ? new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  /* ---------- runtime state (user uploads persist via the host bridge) ---------- */
  const state = { uploads: [], scene: null, sub: [] };
  // Below this width the WebGL flythrough is disabled in favor of static 2D
  // cards (see mountHeroScene). Keep in sync with scene.js's mobile() check.
  const HERO_BP = 1024;
  const isMobileViewport = () => window.innerWidth < HERO_BP;
  const bridge = () => (window.tasklet && typeof window.tasklet.sqlExec === 'function') ? window.tasklet : null;
  async function initStore() {
    const b = bridge(); if (!b) return;
    try {
      await b.sqlExec(`CREATE TABLE IF NOT EXISTS gv_uploads (id TEXT PRIMARY KEY, game TEXT, label TEXT,
        file TEXT, sizeKB INTEGER, platform TEXT, uploadedAt TEXT, notes TEXT)`);
      const rows = await b.sqlQuery('SELECT * FROM gv_uploads ORDER BY uploadedAt DESC');
      state.uploads = (rows || []).map(r => ({ ...r, versions: [{ v: 'v1', date: r.uploadedAt, note: 'Uploaded via vault' }], installGuide: 'Uploaded by you — see notes.' }));
    } catch (e) { console.error('VN Flare store init failed', e); }
  }
  async function persistUpload(u) {
    const b = bridge(); if (!b) return;
    const q = v => `'${String(v == null ? '' : v).replaceAll("'", "''")}'`;
    try {
      await b.sqlExec(`INSERT OR REPLACE INTO gv_uploads (id,game,label,file,sizeKB,platform,uploadedAt,notes)
        VALUES (${q(u.id)},${q(u.game)},${q(u.label)},${q(u.file)},${Number(u.sizeKB) || 0},${q(u.platform)},${q(u.uploadedAt)},${q(u.notes)})`);
    } catch (e) { console.error('VN Flare save persist failed', e); }
  }

  function allSaves() {
    const list = [];
    GAMES.forEach(g => (g.saves || []).forEach(s => list.push({ ...s, game: g.slug })));
    state.uploads.forEach(u => list.push(u));
    return list;
  }

  /* ---------- audio (removed) ---------- */
  const audio = {
    toggle() { return false; },
    blip() { }
  };

  /* ---------- chrome: cursor, reveal, toast, wipe ---------- */


  let io;
  // Global smooth dissolve handler for all card thumbnails
  document.addEventListener('load', (e) => {
    if (e.target && e.target.tagName === 'IMG') {
      e.target.classList.add('is-loaded');
    }
  }, true);
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.dataset || !img.dataset.fallbackClass) return;
    const el = document.createElement(img.dataset.fallbackTag === 'div' ? 'div' : 'span');
    el.className = img.dataset.fallbackClass;
    el.textContent = img.dataset.fallbackInitial || 'P';
    img.replaceWith(el);
  }, true);

  function checkLoadedThumbs(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.vixen-scene-thumb, .vixen-channel-thumb, .vixen-recom-img, .vixen-upnext-thumb img, .vixen-channel-art img').forEach(img => {
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add('is-loaded');
      }
    });
  }

  function observeReveals(root) {
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv', root).forEach(n => io.observe(n));
    setTimeout(() => checkLoadedThumbs(root), 20);
  }
  let toastT;
  function toast(msg, icon) {
    const t = $('#toast'); t.innerHTML = (icon || '') + ' <span>' + esc(msg) + '</span>';
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  function wipe(color, done) {
    const w = $('#wipe'), lg = $('#wipe .logo');
    if (document.body.classList.contains('rm')) { done(); return; }
    w.style.background = 'var(--surface)';
    w.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
    lg.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 640, easing: 'ease-out' });
    setTimeout(() => {
      done();
      w.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
      setTimeout(() => { w.style.transform = 'translateY(100%)'; w.getAnimations().forEach(a => a.cancel()); }, 500);
    }, 400);
  }

  /* ---------- little builders ---------- */
  function coverImg(g, w) {
    const cv = document.createElement('canvas');
    const W = w || 400;
    const H = Math.round(W * 4 / 3);
    cv.width = W; cv.height = H;
    cv.style.transition = 'opacity 0.4s var(--ease-out)';
    cv.style.opacity = '0';
    const ctx = cv.getContext('2d');
    const cr = W * .06;

    // Rounded clip + black base
    ctx.beginPath();
    ctx.moveTo(cr, 0); ctx.lineTo(W - cr, 0);
    ctx.quadraticCurveTo(W, 0, W, cr); ctx.lineTo(W, H - cr);
    ctx.quadraticCurveTo(W, H, W - cr, H); ctx.lineTo(cr, H);
    ctx.quadraticCurveTo(0, H, 0, H - cr); ctx.lineTo(0, cr);
    ctx.quadraticCurveTo(0, 0, cr, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#0a0a0f'; ctx.fillRect(0, 0, W, H);

    if (g.coverImage) {
      const img = new Image();
      const onDone = () => {
        const iA = img.width / img.height, cA = W / H;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (iA > cA) { sw = img.height * cA; sx = (img.width - sw) / 2; }
        else { sh = img.width / cA; sy = (img.height - sh) / 2; }
        ctx.clearRect(0, 0, W, H); ctx.save();
        ctx.beginPath();
        ctx.moveTo(cr, 0); ctx.lineTo(W - cr, 0);
        ctx.quadraticCurveTo(W, 0, W, cr); ctx.lineTo(W, H - cr);
        ctx.quadraticCurveTo(W, H, W - cr, H); ctx.lineTo(cr, H);
        ctx.quadraticCurveTo(0, H, 0, H - cr); ctx.lineTo(0, cr);
        ctx.quadraticCurveTo(0, 0, cr, 0); ctx.closePath(); ctx.clip();
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
        // Subtle bottom fade
        const ef = W * .05;
        const bG = ctx.createLinearGradient(0, H - ef * 3, 0, H);
        bG.addColorStop(0, 'rgba(4,4,10,0)'); bG.addColorStop(1, 'rgba(4,4,10,.6)');
        ctx.fillStyle = bG; ctx.fillRect(0, H - ef * 3, W, ef * 3);
        ctx.restore();
        cv.style.opacity = '1';
      };
      img.onload = onDone;
      img.src = g.coverImage;
      if (img.complete) onDone();
    } else {
      window.GVArt.drawCover(cv, g, W);
      cv.style.opacity = '1';
    }
    return cv;
  }
  function statusBadge(g) {
    const s = STATUS[g.status];
    return `<span class="badge" data-s="${g.status}"><i class="dot"></i>${s.label}</span>`;
  }
  function platformIcon(p) {
    const sz = 16;
    if (p === 'PC') return `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/></svg>`;
    if (/PS|Xbox|Switch/i.test(p)) return `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>`;
  }
  function shortVersion(v) {
    if (!v) return '';
    const s = String(v).trim();
    const buildLong = s.match(/^Build\s*(\d{5,})/i);
    if (buildLong) return 'b' + buildLong[1];
    const vMatch = s.match(/^(v?[\d\.]+)/i);
    if (vMatch && vMatch[1] && vMatch[1].length <= 11) return vMatch[1];
    if (s.length <= 11) return s;
    const m = s.match(/^(v?[\d\.]+|Build\s*[\d\.]+)/i);
    if (m && m[1]) {
      if (m[1].length <= 11) return m[1];
      return m[1].replace(/^Build\s*/i, 'b');
    }
    const firstWord = s.split(/[\s\/+]+/)[0];
    if (firstWord && firstWord.length <= 11) return firstWord;
    return s.slice(0, 10) + '…';
  }
  function card(g) {
    const a = document.createElement('a');
    a.className = 'gcard rv'; a.href = '/game/' + g.slug;
    a.style.setProperty('--c', g.accentColor);
    a.innerHTML = `<div class="art"><div class="shine"></div>
      ${g.rating ? `<span class="rt" style="color:${esc(g.accentColor)}">${g.rating.toFixed(1)}</span>` : ''}
      <span class="stbar" style="background:${esc(STATUS[g.status].color)}"></span></div>
      <div class="meta">
        <div class="t-row">
          <div class="t" title="${esc(g.title)}">${esc(g.title)}</div>
          ${g.version ? `<span class="g-version-badge" title="${esc(g.version)}"><span>${esc(shortVersion(g.version))}</span></span>` : ''}
        </div>
        <div class="s"><span>${esc(g.platforms.join(' · '))}</span><span>·</span><span>${g.hoursPlayed}h</span></div>
      </div>`;
    $('.art', a).prepend(coverImg(g, 400));
    tilt(a);
    return a;
  }
  function tilt(node, max) {
    // Disabled
  }
  function magnetic(btn) {
    // Disabled
  }
  function countUp(node, to, suffix, dur) {
    if (document.body.classList.contains('rm')) { node.textContent = to + (suffix || ''); return; }
    const t0 = performance.now(), d = dur || 1500;
    (function step(t) {
      const k = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - k, 4);
      node.textContent = (to % 1 ? (to * e).toFixed(1) : Math.round(to * e).toLocaleString()) + (suffix || '');
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  function md(t) {
    return t.split('\n\n').map(p => {
      p = esc(p.trim());
      p = p.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
      if (p.startsWith('&gt;')) return `<blockquote>${p.replace(/^&gt;\s?/, '')}</blockquote>`;
      return `<p>${p.replace(/\n/g, '<br>')}</p>`;
    }).join('');
  }
  function triggerDirectDownload(url, filename) {
    const cleanUrl = safeHref(url);
    if (!cleanUrl || cleanUrl === '#') return;
    url = cleanUrl;
    // For Pixeldrain URLs, browsers send Sec-Fetch-Site: cross-site which triggers Pixeldrain's
    // hotlink protection. Copy direct link to clipboard so user can paste into address bar.
    if (url.includes('pixeldrain')) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => { });
      }
      toast('Direct link copied! Paste into address bar to download', '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>');
      return;
    }
    const a = document.createElement('a');
    a.href = url;
    if (filename) a.download = filename;
    a.target = '_blank';
    a.rel = 'noreferrer noopener';
    a.referrerPolicy = 'no-referrer';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 400);
  }


  function openWallpaperLightbox(list, startIndex, gameTitle, itemLabel = 'Wallpaper') {
    if (!list || !list.length) return;
    let currentIdx = (startIndex >= 0 && startIndex < list.length) ? startIndex : 0;
    const lb = $('#lightbox');
    lb.innerHTML = '';

    const modal = document.createElement('div');
    modal.className = 'wp-lb-modal';
    modal.innerHTML = `
      <div class="lb-close" style="position:absolute;top:-16px;right:-16px;cursor:pointer;color:#111;padding:6px;background:rgba(210,210,210,0.9);border-radius:50%;z-index:20;display:flex;align-items:center;justify-content:center;transition:background 0.2s;box-shadow:0 4px 12px rgba(0,0,0,0.5);" onmouseover="this.style.background='rgba(255,255,255,1)'" onmouseout="this.style.background='rgba(210,210,210,0.9)'">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </div>
      <div class="wp-lb-img-wrap">
        <button class="wp-lb-nav-btn wp-lb-prev" title="Previous ${esc(itemLabel)} (Left Arrow)">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <img class="wp-lb-img" src="${esc(list[currentIdx])}" alt="${esc(gameTitle)} ${esc(itemLabel.toLowerCase())}" />
        <button class="wp-lb-nav-btn wp-lb-next" title="Next ${esc(itemLabel)} (Right Arrow)">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
      <div class="wp-lb-toolbar">
        <span class="wp-lb-counter">${esc(itemLabel)} <span id="wp-lb-cur">${currentIdx + 1}</span> of ${list.length}</span>
        <div class="wp-lb-actions">
          <button class="btn" id="wp-lb-dl" style="padding:7px 16px;font-size:12.5px;display:inline-flex;align-items:center;gap:7px;background:#ffffff;color:#000000;border:none;border-radius:999px;font-weight:650;box-shadow:0 2px 8px rgba(0,0,0,0.35);cursor:pointer;">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"></path></svg>
            <span>Download Original</span>
          </button>
        </div>
      </div>
    `;

    modal.addEventListener('click', e => e.stopPropagation());
    lb.appendChild(modal);
    lb.classList.add('on');

    const lbImg = modal.querySelector('.wp-lb-img');
    const curSpan = modal.querySelector('#wp-lb-cur');
    const dlBtn = modal.querySelector('#wp-lb-dl');
    const prevBtn = modal.querySelector('.wp-lb-prev');
    const nextBtn = modal.querySelector('.wp-lb-next');
    const closeBtn = modal.querySelector('.lb-close');

    function updateImage(newIdx) {
      currentIdx = (newIdx + list.length) % list.length;
      lbImg.style.opacity = '0';
      lbImg.style.transform = 'scale(0.97)';
      setTimeout(() => {
        lbImg.src = list[currentIdx];
        curSpan.textContent = currentIdx + 1;
        lbImg.onload = () => {
          lbImg.style.opacity = '1';
          lbImg.style.transform = 'scale(1)';
        };
        if (lbImg.complete) {
          lbImg.style.opacity = '1';
          lbImg.style.transform = 'scale(1)';
        }
      }, 80);
    }

    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); updateImage(currentIdx - 1); });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); updateImage(currentIdx + 1); });
    closeBtn.addEventListener('click', (e) => { e.stopPropagation(); lb.classList.remove('on'); });

    dlBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const currentSrc = list[currentIdx];
      triggerDirectDownload(currentSrc, currentSrc.split('/').pop());
      toast(`Downloaded ${itemLabel.toLowerCase()} #${currentIdx + 1}`, '');
    });

    const keyHandler = (e) => {
      if (!lb.classList.contains('on')) {
        window.removeEventListener('keydown', keyHandler);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateImage(currentIdx - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateImage(currentIdx + 1);
      } else if (e.key === 'Escape') {
        lb.classList.remove('on');
        window.removeEventListener('keydown', keyHandler);
      }
    };
    window.addEventListener('keydown', keyHandler);
  }

  function downloadSave(s, btn) {
    btn.classList.add('go');
    if (s.path) {
      triggerDirectDownload(s.path, s.file || s.path.split('/').pop());
      toast('Downloaded ' + (s.file || s.label), '');
      setTimeout(() => btn.classList.remove('go'), 950);
      return;
    }
    const bytes = Math.min((s.sizeKB || 32) * 1024, 1024 * 1024);
    const buf = new Uint8Array(bytes);
    const header = new TextEncoder().encode(`VN Flare-ARCHIVE\u0000${s.id}\u0000${s.label}\u0000${s.notes || ''}\u0000`);
    buf.set(header.slice(0, bytes));
    for (let i = header.length; i < bytes; i += 7) buf[i] = (i * 31 + 17) & 255;
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/octet-stream' }));
    const a = document.createElement('a'); a.href = url; a.download = s.file; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    audio.blip(1320); toast('Downloaded ' + s.file, '');
    setTimeout(() => btn.classList.remove('go'), 950);
  }

  /* =====================================================
     PAGE: HOME
     ===================================================== */
  function pageHome() {
    if (state.homeCleanup) { state.homeCleanup(); state.homeCleanup = null; }
    const totalGames = GAMES.length;
    const totalHours = GAMES.reduce((a, g) => a + g.hoursPlayed, 0);
    const done = GAMES.filter(g => g.status === 'completed').length;
    const headline = ['Every game.', 'Every save.', 'One vault.'];

    const sections = [
      { eyebrow: 'The collection', title: totalGames + ' worlds catalogued', desc: 'Every title that ever held your attention, from hundred-hour epics to the ones you dropped after twenty minutes. Nothing is forgotten here.' },
      { eyebrow: 'Time invested', title: totalHours.toLocaleString() + ' hours logged', desc: 'Late nights, marathon weekends, stolen lunch breaks. Every hour is timestamped and preserved in the archive.' },
      { eyebrow: 'Completion', title: done + ' journeys finished', desc: 'Credits rolled, stories completed, final bosses defeated. Each one a small victory worth remembering.' },
      { eyebrow: 'Save files', title: 'Every save, versioned', desc: 'A complete archive of save data, cloud-synced and version-controlled. Proof you were actually there.' },
      { eyebrow: 'The vault', title: 'One place for everything', desc: 'Not a backlog tracker. Not a wishlist. A living museum of a gaming life, built to last.' }
    ];

    const flyCardIdx = [[1], [8], [7], [6], [9]];
    const TOTAL_STAGES = sections.length + 1; // 0 = Hero, 1..5 = Sections
    let currentStage = 0;
    let isTransitioning = false;
    let lockStartTime = 0;
    let lastWheelTime = 0;
    let wheelIdleTimer = null;
    let forceUnlockTimer = null;
    const TRANSITION_LOCK_MS = 650;   // Matches 520ms CSS transition + settle margin
    const QUIET_PERIOD_MS = 280;      // Requires 280ms of wheel silence before accepting next scroll
    const MAX_LOCK_TIMEOUT_MS = 1600; // Fail-safe limit so scrolling never gets stuck

    function unlock() {
      isTransitioning = false;
      if (wheelIdleTimer) { clearTimeout(wheelIdleTimer); wheelIdleTimer = null; }
      if (forceUnlockTimer) { clearTimeout(forceUnlockTimer); forceUnlockTimer = null; }
    }

    function scheduleQuietUnlock() {
      clearTimeout(wheelIdleTimer);
      wheelIdleTimer = setTimeout(() => {
        const now = performance.now();
        const elapsed = now - lockStartTime;
        const silentFor = now - lastWheelTime;

        if (elapsed >= TRANSITION_LOCK_MS && silentFor >= QUIET_PERIOD_MS) {
          unlock();
        } else {
          const waitMore = Math.max(TRANSITION_LOCK_MS - elapsed, QUIET_PERIOD_MS - silentFor, 60);
          wheelIdleTimer = setTimeout(scheduleQuietUnlock, waitMore);
        }
      }, QUIET_PERIOD_MS);
    }

    // Alternating Stage Layout:
    // Stage 0: Text LEFT  -> Card RIGHT (in scene.js)
    // Stage 1: Text RIGHT -> Card LEFT  (in scene.js)
    // Stage 2: Text LEFT  -> Card RIGHT (in scene.js)
    // Stage 3: Text RIGHT -> Card LEFT  (in scene.js)
    // Stage 4: Text LEFT  -> Card RIGHT (in scene.js)
    // Stage 5: Text RIGHT -> Card LEFT  (in scene.js)
    app.innerHTML = `
      <div class="home-viewport" id="homeViewport">
        <!-- Stage 0: Hero (Aligned Left, exactly matching Stages 2 & 4) -->
        <section class="home-stage align-left active" data-stage="0">
          <div class="hero__visual" aria-hidden="true"><div class="mobile-cards"></div></div>
          <div class="fly-inner">
            <h1 id="hl" class="fly-title">${headline.map((l, i) => `<span class="ln">${l.split('').map(c =>
      `<span class="ch">${c === ' ' ? '&nbsp;' : (i === 2 ? '<em>' + esc(c) + '</em>' : esc(c))}</span>`).join('')}</span>`).join('')}</h1>
            <p class="fly-desc">A living museum of a gaming life — every title played, every hour logged, and a versioned archive of the save files that prove I was actually there.</p>
            <div class="fly-cta" style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
              <a class="btn primary" href="/library">Enter the library</a>
              <a class="btn" href="/saves">Save vault</a>
            </div>
          </div>
          <div class="scroll-ind" id="heroScrollInd"><div class="bar"></div><span>Scroll to fly</span></div>
        </section>

        <!-- Stages 1 to 5: Fly Sections (Alternating right, left, right, left, right) -->
        ${sections.map((s, i) => `
          <section class="home-stage ${i % 2 === 0 ? 'align-right' : 'align-left'}" data-stage="${i + 1}">
            <div class="fly-visual" aria-hidden="true"><div class="mobile-cards"></div></div>
            <div class="fly-inner">
              <div class="fly-eyebrow">${esc(s.eyebrow)}</div>
              <h2 class="fly-title">${esc(s.title)}</h2>
              <p class="fly-desc">${esc(s.desc)}</p>
              ${i === sections.length - 1 ? `
                <div class="fly-cta" style="margin-top:24px;">
                  <a class="btn primary" href="/library" style="display:inline-flex;align-items:center;gap:8px;">
                    <span>Enter the Library</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                  </a>
                </div>
              ` : ''}
            </div>
          </section>`).join('')}

        <!-- Stage Navigation Dots -->
        <nav class="home-stage-nav" aria-label="Sections">
          <button class="stage-nav-dot active" data-goto="0" title="Home Hero"><span></span></button>
          ${sections.map((s, i) => `
            <button class="stage-nav-dot" data-goto="${i + 1}" title="${esc(s.eyebrow)}"><span></span></button>
          `).join('')}
        </nav>
      </div>`;

    // Mobile 2D card fallback
    const heroCardWrap = $('.hero__visual .mobile-cards');
    if (heroCardWrap) {
      [GAMES[0]].filter(Boolean).forEach(g => heroCardWrap.appendChild(coverImg(g, 300)));
    }
    $$('.home-stage[data-stage]').forEach(sec => {
      const idx = parseInt(sec.dataset.stage, 10);
      if (idx > 0) {
        const wrap = $('.fly-visual .mobile-cards', sec);
        if (wrap) {
          (flyCardIdx[idx - 1] || []).forEach(gi => {
            const g = GAMES[gi];
            if (g) wrap.appendChild(coverImg(g, 300));
          });
        }
      }
    });

    // Headline stagger
    const chars = $$('#hl .ch');
    if (document.body.classList.contains('rm')) {
      chars.forEach(c => { c.style.transform = 'none'; c.style.opacity = 1; });
    } else {
      chars.forEach((c, i) => c.animate(
        [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: 900, delay: 180 + i * 22, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
      ));
    }

    // Stage transition handler
    function goToStage(nextStage, dir) {
      if (nextStage < 0 || nextStage >= TOTAL_STAGES || nextStage === currentStage) return;
      const direction = dir || (nextStage > currentStage ? 1 : -1);

      const stages = $$('.home-stage');
      const dots = $$('.stage-nav-dot');

      stages.forEach(s => {
        const sIdx = parseInt(s.dataset.stage, 10);
        if (sIdx === currentStage) {
          s.classList.remove('active');
          s.classList.toggle('exit-up', direction > 0);
          s.classList.toggle('exit-down', direction < 0);
        } else if (sIdx === nextStage) {
          s.classList.remove('exit-up', 'exit-down');
          s.classList.add('active');
        } else {
          s.classList.remove('active', 'exit-up', 'exit-down');
        }
      });

      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === nextStage);
      });

      currentStage = nextStage;

      // Update 3D WebGL Camera target in scene.js
      if (state.scene && typeof state.scene.setStage === 'function') {
        state.scene.setStage(currentStage);
      }
    }

    const hasWebGLHero = Boolean(window.GVScene && window.GVScene.available && !document.body.classList.contains('rm'));
    const useSteppedStage = () => hasWebGLHero || window.innerWidth >= 1024;

    // Robust, responsive scroll & touchpad stepper (strictly 1 swipe = 1 stage)
    function handleWheel(e) {
      if (document.querySelector('#lightbox.on, .wp-lb-modal')) return;

      if (useSteppedStage()) {
        e.preventDefault();
      } else {
        return; // Allow native mobile scrolling only in reduced-motion / no-WebGL fallback
      }

      const now = performance.now();
      const absY = Math.abs(e.deltaY);
      const absX = Math.abs(e.deltaX);

      // Filter micro trackpad noise & horizontal dominance
      if (absY < absX || absY < 20) return;

      lastWheelTime = now;

      // If already transitioning, absorb trailing trackpad/mouse inertia and reset quiet timer
      if (isTransitioning) {
        scheduleQuietUnlock();
        return;
      }

      const dir = e.deltaY > 0 ? 1 : -1;
      const targetStage = currentStage + dir;

      if (targetStage >= 0 && targetStage < TOTAL_STAGES) {
        isTransitioning = true;
        lockStartTime = now;
        goToStage(targetStage, dir);

        // Fail-safe max unlock
        clearTimeout(forceUnlockTimer);
        forceUnlockTimer = setTimeout(unlock, MAX_LOCK_TIMEOUT_MS);

        scheduleQuietUnlock();
      }
    }

    // Touch Swipe handling on Phones, Tablets & Touch Desktops
    let touchStartY = 0;
    let touchStartX = 0;
    let touchIgnored = false;

    function handleTouchStart(e) {
      if (!useSteppedStage() || !e.touches || !e.touches[0]) return;
      if (e.target && e.target.closest && e.target.closest('a, button')) {
        touchIgnored = true;
        return;
      }
      touchIgnored = false;
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    }

    function handleTouchEnd(e) {
      if (!useSteppedStage() || touchIgnored || !e.changedTouches || !e.changedTouches[0]) return;
      if (isTransitioning) return;

      const dy = touchStartY - e.changedTouches[0].clientY;
      const dx = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 32) {
        const dir = dy > 0 ? 1 : -1;
        const targetStage = currentStage + dir;
        if (targetStage >= 0 && targetStage < TOTAL_STAGES) {
          isTransitioning = true;
          lockStartTime = performance.now();
          goToStage(targetStage, dir);
          clearTimeout(forceUnlockTimer);
          forceUnlockTimer = setTimeout(unlock, TRANSITION_LOCK_MS);
        }
      }
    }

    // Keyboard navigation
    function handleKeyDown(e) {
      if (!useSteppedStage() || isTransitioning) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        if (currentStage < TOTAL_STAGES - 1) {
          isTransitioning = true;
          lockStartTime = performance.now();
          goToStage(currentStage + 1, 1);
          clearTimeout(forceUnlockTimer);
          forceUnlockTimer = setTimeout(unlock, TRANSITION_LOCK_MS);
        }
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        if (currentStage > 0) {
          isTransitioning = true;
          lockStartTime = performance.now();
          goToStage(currentStage - 1, -1);
          clearTimeout(forceUnlockTimer);
          forceUnlockTimer = setTimeout(unlock, TRANSITION_LOCK_MS);
        }
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    // Stage Nav Dots click
    $$('.stage-nav-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const target = parseInt(dot.dataset.goto, 10);
        if (!isNaN(target) && target !== currentStage && !isTransitioning) {
          isTransitioning = true;
          lockStartTime = performance.now();
          goToStage(target);
          clearTimeout(forceUnlockTimer);
          forceUnlockTimer = setTimeout(unlock, TRANSITION_LOCK_MS);
        }
      });
    });

    // "Scroll to fly" indicator click
    const scrollInd = $('#heroScrollInd');
    if (scrollInd) {
      scrollInd.style.cursor = 'pointer';
      scrollInd.addEventListener('click', () => {
        if (!isTransitioning) {
          isTransitioning = true;
          lockStartTime = performance.now();
          goToStage(1, 1);
          clearTimeout(forceUnlockTimer);
          forceUnlockTimer = setTimeout(unlock, TRANSITION_LOCK_MS);
        }
      });
    }

    // Register cleanup for route changes
    if (state.homeCleanup) { state.homeCleanup(); state.homeCleanup = null; }

    // Mobile touch parallax — cards and text shift subtly when dragging
    let mobileParallaxRAF = null;
    let mParX = 0, mParY = 0, mParTX = 0, mParTY = 0;
    function handleMobileParallaxMove(e) {
      if (window.innerWidth >= 1024) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      mParTX = (touch.clientX / window.innerWidth - 0.5) * 2;
      mParTY = (touch.clientY / window.innerHeight - 0.5) * 2;
    }
    function handleMobileParallaxEnd() {
      mParTX = 0; mParTY = 0;
    }
    function mobileParallaxLoop() {
      mobileParallaxRAF = requestAnimationFrame(mobileParallaxLoop);
      mParX += (mParTX - mParX) * 0.08;
      mParY += (mParTY - mParY) * 0.08;
      if (Math.abs(mParX) < 0.001 && Math.abs(mParY) < 0.001) return;
      const cards = $$('.home-stage .mobile-cards');
      const texts = $$('.home-stage .fly-inner');
      cards.forEach(c => {
        c.style.transform = `translate(${mParX * 8}px, ${mParY * 5}px)`;
      });
      texts.forEach(t => {
        t.style.transform = `translate(${mParX * -3}px, ${mParY * -2}px)`;
      });
    }
    if (window.innerWidth < 1024 && !hasWebGLHero) {
      window.addEventListener('touchmove', handleMobileParallaxMove, { passive: true });
      window.addEventListener('touchend', handleMobileParallaxEnd, { passive: true });
      mobileParallaxLoop();
    }

    state.homeCleanup = () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchmove', handleMobileParallaxMove);
      window.removeEventListener('touchend', handleMobileParallaxEnd);
      if (mobileParallaxRAF) cancelAnimationFrame(mobileParallaxRAF);
      unlock();
    };

    function syncNarrowStageLayouts() {
      const stages = $$('.home-stage[data-stage]');
      if (!hasWebGLHero || window.innerWidth >= 1024) {
        stages.forEach(s => {
          const inner = s.querySelector('.fly-inner');
          if (inner) inner.style.marginTop = '';
        });
        if (state.scene && typeof state.scene.setNarrowCardLayout === 'function') {
          state.scene.setNarrowCardLayout(null);
        }
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      const isPhone = w <= 760;
      const topSafe = isPhone ? 68 : 80;
      const bottomSafe = isPhone ? 90 : 54;
      const availH = Math.max(300, h - topSafe - bottomSafe);
      const gap = isPhone ? (h < 740 ? 22 : 28) : 32;
      const maxCardHCap = h * (isPhone ? (h < 740 ? 0.34 : 0.36) : 0.38);
      const maxCardW = w * (isPhone ? 0.52 : 0.44);
      const cardRatio = 4.6 / 3.4;

      const layouts = {};
      stages.forEach(s => {
        const idx = parseInt(s.dataset.stage, 10);
        const inner = s.querySelector('.fly-inner');
        const textH = inner ? Math.max(96, inner.offsetHeight) : 160;
        const maxCardH = Math.min(availH - textH - gap, maxCardHCap);
        const cardH = Math.max(148, Math.min(maxCardH, maxCardW * cardRatio));
        const groupH = cardH + gap + textH;
        const groupTop = topSafe + Math.max(0, (availH - groupH) / 2);
        const cardCenterY = groupTop + cardH / 2;
        const textTop = groupTop + cardH + gap;

        if (inner) inner.style.marginTop = `${Math.round(textTop)}px`;
        layouts[idx] = {
          centerFracY: cardCenterY / h,
          heightFrac: cardH / h
        };
      });

      if (state.scene && typeof state.scene.setNarrowCardLayout === 'function') {
        state.scene.setNarrowCardLayout(layouts);
      }
    }

    let layoutResizeTimer = null;
    function handleLayoutResize() {
      clearTimeout(layoutResizeTimer);
      layoutResizeTimer = setTimeout(syncNarrowStageLayouts, 80);
    }
    window.addEventListener('resize', handleLayoutResize);

    const prevLayoutCleanup = state.homeCleanup;
    state.homeCleanup = () => {
      window.removeEventListener('resize', handleLayoutResize);
      clearTimeout(layoutResizeTimer);
      if (prevLayoutCleanup) prevLayoutCleanup();
    };

    $$('.btn').forEach(magnetic);
    mountHeroScene();

    // Ensure 3D scene starts at Stage 0 and every narrow stage has exact card-to-text spacing
    if (state.scene && typeof state.scene.setStage === 'function') {
      state.scene.setStage(0);
    }
    syncNarrowStageLayouts();
    requestAnimationFrame(syncNarrowStageLayouts);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if ($('#homeViewport')) syncNarrowStageLayouts();
      });
    }

    // Mobile scroll-reveal animations only for static no-WebGL / reduced-motion fallback
    if (window.innerWidth < 1024 && !hasWebGLHero) {
      // Mark all stages pending first, then reveal as they scroll in
      $$('.home-stage').forEach((s, i) => {
        const visual = s.querySelector('.fly-visual, .hero__visual');
        const inner = s.querySelector('.fly-inner');
        if (i === 0) {
          // First stage visible immediately
          if (visual) visual.classList.add('m-reveal');
          if (inner) inner.classList.add('m-reveal');
        } else {
          // Other stages start hidden
          if (visual) visual.classList.add('m-pending');
          if (inner) inner.classList.add('m-pending');
        }
      });

      const revealObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const stage = e.target;
            const visual = stage.querySelector('.fly-visual, .hero__visual');
            const inner = stage.querySelector('.fly-inner');
            if (visual) {
              visual.classList.remove('m-pending');
              visual.classList.add('m-reveal');
            }
            if (inner) {
              inner.classList.remove('m-pending');
              inner.classList.add('m-reveal');
            }
            revealObs.unobserve(stage);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

      $$('.home-stage').forEach((s, i) => {
        if (i > 0) revealObs.observe(s);
      });

      // Store observer ref for cleanup
      const prevCleanup = state.homeCleanup;
      state.homeCleanup = () => {
        revealObs.disconnect();
        if (prevCleanup) prevCleanup();
      };
    }
  }

  /* ---------- Mobile atmosphere — canvas-driven starfield + dust ----------
     Replaces the static CSS star dots with a living, breathing starfield
     that matches the desktop WebGL scene's createAtmosphere / dust system.
     Stars twinkle (per-star phase + brightness oscillation), dust motes
     float upward with wind sway, and a warm↔cool color overlay breathes.
     Runs at half-rate (~30fps) to stay battery-friendly on phones. */
  /* ---------- Mobile atmosphere — canvas-driven soft starfield + dust ----------
     Pure dark background with soft, faded glowing particles. Zero hard edges.
     Uses pre-rendered Gaussian soft radial sprites to match desktop Three.js. */
  function mobileAtmosphere() {
    if (reduced) return null;
    const cv = document.createElement('canvas');
    cv.id = 'mobile-atmo';
    cv.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;width:100%;height:100%';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');

    let W, H, dpr;
    function resize() {
      dpr = Math.min(window.devicePixelRatio, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    // Pre-render soft feathered circular glow sprite (zero hard edges)
    const softSprite = document.createElement('canvas');
    softSprite.width = softSprite.height = 64;
    const sCtx = softSprite.getContext('2d');
    const sg = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    sg.addColorStop(0.2, 'rgba(255, 255, 255, 0.6)');
    sg.addColorStop(0.5, 'rgba(255, 255, 255, 0.18)');
    sg.addColorStop(0.8, 'rgba(255, 255, 255, 0.03)');
    sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sCtx.fillStyle = sg;
    sCtx.fillRect(0, 0, 64, 64);

    // Soft palette: predominantly pure white / soft silvery star white
    const STAR_PALETTE = [
      'rgba(255, 255, 255, ',
      'rgba(235, 240, 255, ',
      'rgba(220, 235, 255, ',
      'rgba(255, 248, 230, '
    ];

    // Substantially reduced density for clean, elegant dark look (like desktop)
    const STAR_COUNT = Math.min(Math.round(W * H / 14000), 55);
    const stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.6 + Math.random() * 2.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.8,
        baseA: 0.15 + Math.random() * 0.35,
        prefix: STAR_PALETTE[Math.floor(Math.random() * STAR_PALETTE.length)]
      });
    }

    // Gentle, subtle drifting motes
    const DUST_COUNT = Math.min(Math.round(W * H / 32000), 18);
    const dust = [];
    for (let i = 0; i < DUST_COUNT; i++) {
      dust.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 2.0 + Math.random() * 3.2,
        phase: Math.random() * Math.PI * 2,
        vy: -0.06 - Math.random() * 0.12,
        baseA: 0.06 + Math.random() * 0.14
      });
    }

    let raf, frame = 0;
    function draw(t) {
      raf = requestAnimationFrame(draw);
      // Half-rate rendering for battery
      if (++frame & 1) return;

      const ts = t * 0.001;
      // Pure dark background: clear transparent over body's pure black #000000 (no violet/warm gradients)
      ctx.clearRect(0, 0, W, H);

      // Draw soft faded stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = Math.sin(ts * s.speed + s.phase);
        const a = s.baseA * (0.6 + twinkle * 0.4);
        if (a < 0.03) continue;

        ctx.globalAlpha = a;
        ctx.drawImage(softSprite, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
      }

      // Draw gentle drifting dust motes
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.y += d.vy;
        d.x += Math.sin(ts * 0.2 + d.phase) * 0.1;
        if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
        if (d.x < -10) d.x = W + 10;
        if (d.x > W + 10) d.x = -10;

        const pulse = 0.7 + Math.sin(ts * 0.3 + d.phase) * 0.3;
        const a = d.baseA * pulse;
        if (a < 0.02) continue;

        ctx.globalAlpha = a;
        ctx.drawImage(softSprite, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
      }

      ctx.globalAlpha = 1.0;
    }
    raf = requestAnimationFrame(draw);

    return {
      dispose() {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        cv.remove();
      }
    };
  }

  function mountHeroScene() {
    const cv = $('#hero-canvas');
    const viewport = $('#homeViewport');
    const canUse3D = Boolean(window.GVScene && window.GVScene.available && !document.body.classList.contains('rm'));

    if (!canUse3D) {
      // Fallback to 2D atmosphere + static cards only when WebGL is unavailable or reduced motion is enabled
      cv.style.display = 'none';
      document.body.classList.remove('is-home-3d');
      if (viewport) {
        viewport.classList.remove('has-3d-hero');
        viewport.classList.add('no-3d-hero');
      }
      if (!state.mobileAtmo) state.mobileAtmo = mobileAtmosphere();
      heroBP = true;
      return;
    }

    if (state.mobileAtmo) { state.mobileAtmo.dispose(); state.mobileAtmo = null; }
    cv.style.display = 'block';
    document.body.classList.add('is-home-3d');
    if (viewport) {
      viewport.classList.add('has-3d-hero');
      viewport.classList.remove('no-3d-hero');
    }
    state.scene = window.GVScene.hero(cv, GAMES);
    heroBP = false;
  }
  function unmountScenes() {
    if (state.homeCleanup) { state.homeCleanup(); state.homeCleanup = null; }
    if (state.scene) { state.scene.dispose(); state.scene = null; }
    if (state.mobileAtmo) { state.mobileAtmo.dispose(); state.mobileAtmo = null; }
    state.sub.forEach(s => s && s.dispose && s.dispose()); state.sub = [];
    $('#hero-canvas').style.display = 'none';
    document.body.classList.remove('is-home-3d');
    heroBP = null;
  }
  // Live 3D hero adapts seamlessly in scene.js resize() across all breakpoints
  let heroBP = null, heroResizeT = null;
  addEventListener('resize', () => {
    clearTimeout(heroResizeT);
    heroResizeT = setTimeout(() => {
      if (heroBP === null || !$('.hero__visual')) return;
      const nowFallback = !(window.GVScene && window.GVScene.available && !document.body.classList.contains('rm'));
      if (nowFallback === heroBP) return;
      if (state.scene) { state.scene.dispose(); state.scene = null; }
      mountHeroScene();
    }, 150);
  });

  /* =====================================================
     PAGE: LIBRARY
     ===================================================== */
  const lib = { q: '', platforms: [], genres: [], status: 'all', sort: 'rating' };
  function fuzzy(q, s) {
    q = q.toLowerCase(); s = s.toLowerCase();
    if (!q) return true; let i = 0;
    for (const c of s) if (c === q[i]) i++;
    return i === q.length;
  }
  function pageLibrary() {
    const platforms = [...new Set(GAMES.flatMap(g => g.platforms).map(p => String(p).trim()).filter(Boolean))];
    const genreMap = new Map();
    GAMES.flatMap(g => g.genres).forEach(raw => {
      const val = String(raw || '').trim();
      if (!val) return;
      const key = val.toLowerCase();
      const prev = genreMap.get(key);
      // Prefer capitalized form (e.g. "Open World" over "Open world")
      if (!prev || (val.match(/\b[A-Z]/g) || []).length > (prev.match(/\b[A-Z]/g) || []).length) {
        genreMap.set(key, val);
      }
    });
    const genres = [...genreMap.values()];
    lib.genres = lib.genres.filter(g => genreMap.has(g.toLowerCase())).map(g => g.toLowerCase());
    lib.platforms = lib.platforms.filter(p => platforms.includes(p));

    const sortOptions = [
      { v: 'rating', label: 'My rating' },
      { v: 'hours', label: 'Playtime' },
      { v: 'finished', label: 'Date finished' },
      { v: 'alpha', label: 'A → Z' },
      { v: 'year', label: 'Release year' }
    ];
    const renderChips = (kind, items, activeList, extraClass = '') =>
      ['all', ...items].map(p => {
        const key = kind === 'genre' ? p.toLowerCase() : p;
        const isActive = p === 'all' ? activeList.length === 0 : activeList.includes(key);
        return `<button type="button" class="chip f-${kind} ${extraClass} ${isActive ? 'on' : ''}" data-v="${esc(key)}" aria-pressed="${isActive ? 'true' : 'false'}">${p === 'all' ? 'All' : esc(p)}</button>`;
      }).join('');

    app.innerHTML = `
      <section class="section wrap lib-section" style="padding-top:112px">
        <div class="eyebrow rv">${GAMES.length} titles · ${GAMES.reduce((a, g) => a + g.hoursPlayed, 0)} hours</div>
        <h1 class="rv" data-d="1" style="font-size:clamp(34px,6vw,74px)">The Library</h1>
        <div class="toolbar lib-toolbar rv" data-d="2">
          <label class="search">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--on-surface-variant);flex-shrink:0"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>
            <input id="q" type="search" placeholder="Fuzzy search titles, genres, platforms…" autocomplete="off">
          </label>
          <div class="lib-actions">
            <div class="nav-item" id="sort-dropdown">
              <button type="button" class="dropdown-trigger" id="sort-btn" aria-expanded="false">
                <span id="sort-label"><span class="sort-prefix">Sort: </span>My rating</span>
                <svg class="dropdown-icon" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div class="dropdown-panel" id="sort-panel">
                ${sortOptions.map(o => `<a href="#" class="dropdown-item" style="display:block" data-v="${o.v}"><span class="sort-prefix">Sort: </span>${o.label}</a>`).join('')}
              </div>
            </div>
            <button type="button" class="btn lib-filter-btn" id="filterToggle" aria-expanded="false" aria-controls="lib-sheet">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>
              <span>Filters</span>
              <span class="lib-filter-count" id="filterCount" hidden>0</span>
            </button>
          </div>
        </div>
        <div class="filters lib-filters rv" data-d="3">
          <div class="frow">
            <span class="lbl">Platform</span>
            <div class="frow-scroll" role="group" aria-label="Filter by platform">${renderChips('platform', platforms, lib.platforms)}</div>
          </div>
          <div class="frow">
            <span class="lbl">Genre</span>
            <div class="frow-scroll" role="group" aria-label="Filter by genre">${renderChips('genre', genres, lib.genres)}</div>
          </div>
        </div>
        <div class="lib-sheet-backdrop" id="lib-sheet-backdrop" aria-hidden="true">
          <div class="lib-sheet" id="lib-sheet" role="dialog" aria-modal="true" aria-label="Filter library">
            <div class="lib-sheet-handle" aria-hidden="true"></div>
            <div class="lib-sheet-head">
              <h2>Filters</h2>
              <div class="lib-sheet-head-actions">
                <button type="button" class="lib-sheet-reset" id="filterReset">Reset</button>
                <button type="button" class="lib-sheet-close" id="filterClose" aria-label="Close filters">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>
            <div class="lib-sheet-body">
              <div class="lib-sheet-group">
                <div class="lib-sheet-label">Platform</div>
                <div class="lib-sheet-chips">${renderChips('platform', platforms, lib.platforms, 'is-sheet')}</div>
              </div>
              <div class="lib-sheet-group">
                <div class="lib-sheet-label">Genre <span class="lib-sheet-meta">${genres.length}</span></div>
                <div class="lib-sheet-chips">${renderChips('genre', genres, lib.genres, 'is-sheet')}</div>
              </div>
            </div>
            <div class="lib-sheet-foot">
              <button type="button" class="lib-sheet-apply" id="filterApply">Show ${GAMES.length} games</button>
            </div>
          </div>
        </div>
        <div class="grid" id="grid"></div>
        <div class="empty" id="empty" style="display:none">No games match those filters. The vault is judging you.</div>
      </section>`;

    $('#q').value = lib.q;
    $('#q').addEventListener('input', e => { lib.q = e.target.value; render(); });

    // Custom Dropdown Logic
    const sortBtn = $('#sort-btn'), sortPanel = $('#sort-panel'), sortLabel = $('#sort-label');
    const sortItems = $$('.dropdown-item', sortPanel);
    const setSortText = val => {
      const opt = sortOptions.find(o => o.v === val) || sortOptions[0];
      sortLabel.innerHTML = `<span class="sort-prefix">Sort: </span>${esc(opt.label)}`;
    };
    setSortText(lib.sort);

    sortBtn.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = sortPanel.classList.toggle('is-open');
      sortBtn.setAttribute('aria-expanded', isOpen);
    });
    const onDocClick = () => {
      if (!document.body.contains(sortPanel)) {
        document.removeEventListener('click', onDocClick);
        if (sheetBackdrop && sheetBackdrop.parentNode) sheetBackdrop.remove();
        document.body.classList.remove('lib-sheet-open');
        return;
      }
      sortPanel.classList.remove('is-open');
      sortBtn.setAttribute('aria-expanded', false);
    };
    document.addEventListener('click', onDocClick);
    sortItems.forEach(item => {
      item.addEventListener('click', e => {
        e.preventDefault();
        lib.sort = item.dataset.v;
        setSortText(lib.sort);
        sortPanel.classList.remove('is-open');
        sortBtn.setAttribute('aria-expanded', false);
        render();
      });
    });

    // Bottom sheet controls (mobile) — mount on document.body to escape <main> stacking context
    const oldSheet = document.body.querySelector(':scope > #lib-sheet-backdrop');
    if (oldSheet) oldSheet.remove();
    const sheetBackdrop = $('#lib-sheet-backdrop');
    if (sheetBackdrop) document.body.appendChild(sheetBackdrop);
    const sheet = $('#lib-sheet');
    const filterToggle = $('#filterToggle');
    const filterCount = $('#filterCount');
    const filterReset = $('#filterReset');
    const filterClose = $('#filterClose');
    const filterApply = $('#filterApply');

    const syncFilterUI = () => {
      [['platform', lib.platforms], ['genre', lib.genres]].forEach(([k, activeList]) => {
        $$('.f-' + k).forEach(x => {
          const isOn = x.dataset.v === 'all' ? activeList.length === 0 : activeList.includes(x.dataset.v);
          x.classList.toggle('on', isOn);
          x.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        });
      });
      const count = lib.platforms.length + lib.genres.length;
      if (filterCount) {
        filterCount.textContent = String(count);
        filterCount.hidden = count === 0;
      }
      if (filterToggle) filterToggle.classList.toggle('has-active', count > 0);
      if (filterReset) filterReset.disabled = count === 0;
    };

    const setSheetOpen = open => {
      if (!sheetBackdrop || !sheet) return;
      sheetBackdrop.classList.toggle('is-open', open);
      sheetBackdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (filterToggle) filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('lib-sheet-open', open);
      if (open) {
        const activeInSheet = $('.lib-sheet-chips .chip.on', sheet);
        if (activeInSheet) activeInSheet.scrollIntoView({ block: 'nearest' });
      }
    };

    if (filterToggle) filterToggle.addEventListener('click', () => { audio.blip(560); setSheetOpen(true); });
    if (filterClose) filterClose.addEventListener('click', () => setSheetOpen(false));
    if (filterApply) filterApply.addEventListener('click', () => { audio.blip(660); setSheetOpen(false); });
    if (sheetBackdrop) sheetBackdrop.addEventListener('click', e => {
      if (e.target === sheetBackdrop) setSheetOpen(false);
    });
    if (filterReset) filterReset.addEventListener('click', () => {
      lib.platforms = [];
      lib.genres = [];
      syncFilterUI();
      audio.blip(480);
      render();
    });
    const onSheetKey = e => {
      if (!document.body.contains(sortPanel)) {
        document.removeEventListener('keydown', onSheetKey);
        if (sheetBackdrop && sheetBackdrop.parentNode) sheetBackdrop.remove();
        document.body.classList.remove('lib-sheet-open');
        return;
      }
      if (e.key === 'Escape' && sheetBackdrop.classList.contains('is-open')) setSheetOpen(false);
    };
    document.addEventListener('keydown', onSheetKey);

    [['platform', 'platforms'], ['genre', 'genres']].forEach(([k, field]) => $$('.f-' + k).forEach(b => b.addEventListener('click', () => {
      const val = b.dataset.v;
      if (val === 'all') {
        lib[field] = [];
      } else {
        const idx = lib[field].indexOf(val);
        if (idx >= 0) lib[field].splice(idx, 1);
        else lib[field].push(val);
      }
      syncFilterUI();
      audio.blip(660);
      render();
    })));
    const onRouteLeave = () => {
      if (!document.body.contains(sortPanel)) {
        if (sheetBackdrop && sheetBackdrop.parentNode) sheetBackdrop.remove();
        document.body.classList.remove('lib-sheet-open');
        window.removeEventListener('popstate', onRouteLeave);
      }
    };
    window.addEventListener('popstate', onRouteLeave);
    syncFilterUI();
    render();

    function filtered() {
      let out = GAMES.filter(g =>
        (lib.status === 'all' || g.status === lib.status) &&
        (!lib.platforms.length || lib.platforms.some(p => g.platforms.includes(p))) &&
        (!lib.genres.length || lib.genres.every(tag => g.genres.some(x => x.toLowerCase() === tag))) &&
        (!lib.q || fuzzy(lib.q, g.title) || (g.genres + ' ' + g.platforms + ' ' + (g.version || '')).toLowerCase().includes(lib.q.toLowerCase())));
      const s = lib.sort;
      out.sort((a, b) =>
        s === 'hours' ? b.hoursPlayed - a.hoursPlayed :
          s === 'alpha' ? a.title.localeCompare(b.title) :
            s === 'year' ? b.releaseYear - a.releaseYear :
              s === 'finished' ? String(b.finishedAt || '0').localeCompare(String(a.finishedAt || '0')) :
                (b.rating || 0) - (a.rating || 0));
      return out;
    }
    function render() {
      const list = filtered(), grid = $('#grid');
      if (filterApply) filterApply.textContent = list.length === 1 ? 'Show 1 game' : `Show ${list.length} games`;
      $('#empty').style.display = list.length ? 'none' : 'block';
      grid.style.display = '';
      grid.innerHTML = '';
      list.forEach((g, i) => { const c = card(g); c.dataset.d = String(i % 5); grid.appendChild(c); });
      observeReveals(grid);
    }
  }

  /* =====================================================
     STEAM PREVIEW IMAGE ENGINE (Requiem Post-Production Style)
     ===================================================== */
  function ensureSteamPreviewStyles() {
    if (document.getElementById('steam-preview-engine-styles')) return;
    const st = document.createElement('style');
    st.id = 'steam-preview-engine-styles';
    st.textContent = `
.media-preview-container {
  opacity: 1 !important;
  transform: none !important;
  width: 100% !important;
  position: relative !important;
  background: transparent !important;
}
.steam-preview-engine {
  width: 100%;
  max-width: 1050px;
  margin: 0 auto;
  position: relative;
  background: transparent !important;
  color: #fff;
  user-select: none;
}
.steam-photo-showcase {
  width: 100%;
  position: relative;
  margin-bottom: 36px;
}
.steam-photo-nav {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-end !important;
  gap: 16px !important;
  margin-top: 10px !important;
  margin-bottom: 34px !important;
  padding: 0 4px !important;
  font-family: 'Special Elite', cursive, monospace !important;
}
.steam-photo-nav-label {
  font-size: 15px;
  letter-spacing: 0.14em;
  color: #eaeae2;
  opacity: 0.9;
  font-family: 'Special Elite', cursive, monospace;
}
.steam-photo-pagination-viewport {
  position: relative !important;
  overflow: hidden !important;
  display: flex !important;
  align-items: center !important;
  transition: width 0.4s cubic-bezier(0.23, 1, 0.32, 1) !important;
}
.steam-photo-pagination-track {
  display: flex !important;
  align-items: center !important;
  transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1) !important;
  will-change: transform !important;
}
.steam-pag-group {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  flex-shrink: 0 !important;
  padding: 0 4px !important;
  opacity: 0.3 !important;
  transition: opacity 0.35s ease !important;
}
.steam-pag-group.active {
  opacity: 1 !important;
}
.steam-pag-btn {
  position: relative !important;
  width: 34px !important;
  height: 34px !important;
  border-radius: 50% !important;
  background: transparent !important;
  border: none !important;
  color: #eaeae2 !important;
  font-family: 'Special Elite', cursive, monospace !important;
  font-size: 14px !important;
  display: grid !important;
  place-items: center !important;
  cursor: pointer !important;
  padding: 0 !important;
  transition: color 0.3s ease !important;
}
.steam-pag-btn:hover,
.steam-pag-btn.active {
  color: #ffffff !important;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.8) !important;
}
.steam-pag-svg {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  transform: rotate(-90deg) !important;
  pointer-events: none !important;
}
.steam-pag-circle {
  fill: none;
  stroke: #eaeae2;
  stroke-width: 1.6;
}
.steam-pag-circle-bg {
  opacity: 0.25;
}
.steam-pag-circle-timer {
  stroke: #ffffff;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.steam-pag-btn.active .steam-pag-circle-timer {
  opacity: 1;
}
.steam-pag-sep {
  display: inline-block;
  width: 8px;
  height: 1px;
  background: rgba(234, 234, 226, 0.4);
}
.steam-photo-deck {
  position: relative !important;
  width: 100% !important;
  max-width: 960px !important;
  margin: 0 auto !important;
  aspect-ratio: 16 / 9 !important;
  isolation: isolate !important;
}
.steam-photo-card {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  transition: transform 0.65s cubic-bezier(0.23, 1, 0.32, 1), opacity 0.5s cubic-bezier(0.23, 1, 0.32, 1) !important;
  will-change: transform, opacity !important;
  cursor: pointer !important;
}
.steam-photo-inner {
  position: relative !important;
  width: 100% !important;
  height: 100% !important;
  padding: 6px !important;
  background: #ffffff !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.95) !important;
  box-sizing: border-box !important;
  border-radius: 2px !important;
}
.steam-photo-img-wrap {
  position: relative !important;
  width: 100% !important;
  height: 100% !important;
  overflow: hidden !important;
  background: #07070b !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.steam-photo-blur-bg {
  position: absolute !important;
  inset: -24px !important;
  width: calc(100% + 48px) !important;
  height: calc(100% + 48px) !important;
  object-fit: cover !important;
  filter: blur(28px) brightness(0.36) saturate(1.35) !important;
  opacity: 0.85 !important;
  pointer-events: none !important;
  user-select: none !important;
  transform: scale(1.12) !important;
  z-index: 1 !important;
}
.steam-photo-main-img,
.steam-photo-img-wrap > img:not(.steam-photo-blur-bg) {
  position: relative !important;
  z-index: 2 !important;
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  max-height: 100% !important;
  object-fit: contain !important;
  display: block !important;
  pointer-events: none !important;
  margin: 0 auto !important;
  filter: drop-shadow(0 6px 20px rgba(0, 0, 0, 0.7)) !important;
}
.steam-photo-expand-btn {
  position: absolute !important;
  top: 12px !important;
  right: 12px !important;
  width: 34px !important;
  height: 34px !important;
  border-radius: 50% !important;
  background: rgba(12, 12, 18, 0.78) !important;
  border: 1px solid rgba(255, 255, 255, 0.35) !important;
  color: #ffffff !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  cursor: pointer !important;
  z-index: 8 !important;
  opacity: 0 !important;
  transform: scale(0.9) !important;
  transition: all 0.25s cubic-bezier(0.23, 1, 0.32, 1) !important;
  backdrop-filter: blur(8px) !important;
  -webkit-backdrop-filter: blur(8px) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5) !important;
}
.steam-photo-card.active:hover .steam-photo-expand-btn {
  opacity: 1 !important;
  transform: scale(1) !important;
}
.steam-photo-expand-btn:hover {
  background: #ffffff !important;
  color: #000000 !important;
  border-color: #ffffff !important;
  box-shadow: 0 0 16px rgba(255, 255, 255, 0.8) !important;
  transform: scale(1.08) !important;
}
.steam-photo-paper-bg {
  position: absolute !important;
  inset: 0 !important;
  background-image: url('/api/src/requiem/requiem/assets/images/common/parts/bg_photo.webp') !important;
  background-size: cover !important;
  opacity: 0.25 !important;
  mix-blend-mode: multiply !important;
  pointer-events: none !important;
  z-index: 3 !important;
}
.steam-photo-card.active {
  transform: translate(0, 0) scale(1) rotate(0deg) !important;
  opacity: 1 !important;
  z-index: 5 !important;
  pointer-events: auto !important;
  display: block !important;
}
.steam-photo-card.next1 {
  transform: translate(5.6%, -6.4%) scale(0.90) rotate(1.2deg) !important;
  opacity: 0.85 !important;
  z-index: 4 !important;
  pointer-events: auto !important;
  display: block !important;
}
.steam-photo-card.next2 {
  transform: translate(11.2%, -12.8%) scale(0.81) rotate(2.4deg) !important;
  opacity: 0.52 !important;
  z-index: 3 !important;
  pointer-events: auto !important;
  display: block !important;
}
.steam-photo-card.prev1 {
  transform: translate(-6.8%, 7.5%) scale(1.05) rotate(-1.5deg) !important;
  opacity: 0 !important;
  z-index: 6 !important;
  pointer-events: none !important;
  display: block !important;
}
.steam-photo-card.hidden {
  transform: translate(14%, -16%) scale(0.72) rotate(3deg) !important;
  opacity: 0 !important;
  z-index: 1 !important;
  pointer-events: none !important;
  display: none !important;
}
.steam-thumbs-section {
  width: 100% !important;
  max-width: 1080px !important;
  margin: 36px auto 0 auto !important;
  overflow: visible !important;
}
.steam-previews-heading {
  margin-bottom: 16px !important;
  padding: 0 4px !important;
}
.steam-previews-title {
  font-family: 'Special Elite', cursive, monospace !important;
  font-size: clamp(24px, 3.2vw, 42px) !important;
  color: #ffffff !important;
  letter-spacing: 0.05em !important;
  margin: 0 !important;
  line-height: 1.15 !important;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.9) !important;
}
.steam-thumbs-strip-wrap {
  display: flex !important;
  align-items: center !important;
  gap: 14px !important;
  width: 100% !important;
  padding: 0 24px !important;
  box-sizing: border-box !important;
  overflow: visible !important;
}
.steam-thumb-arrow {
  display: grid !important;
  background: transparent !important;
  border: none !important;
  padding: 4px 6px !important;
  cursor: pointer !important;
  place-items: center !important;
  flex-shrink: 0 !important;
  transition: opacity 0.4s cubic-bezier(0.23, 1, 0.32, 1) !important;
  outline: none !important;
  overflow: visible !important;
}
.steam-thumb-arrow.disabled {
  opacity: 0.35 !important;
  cursor: default !important;
  pointer-events: none !important;
}
.steam-thumb-arrow .img_wrap {
  display: grid !important;
  width: 58px !important;
  padding: 8px 0 !important;
  overflow: visible !important;
  transition: filter 0.4s cubic-bezier(0.23, 1, 0.32, 1), transform 0.4s cubic-bezier(0.23, 1, 0.32, 1) !important;
}
.steam-thumb-arrow .img_wrap img {
  width: 100% !important;
  height: auto !important;
  display: block !important;
  pointer-events: none !important;
}
.steam-thumb-next .img_wrap {
  transform: rotate(180deg) !important;
  transform-origin: center center !important;
}
@media (any-hover: hover) {
  .steam-thumb-arrow:hover:not(.disabled) .img_wrap {
    filter: drop-shadow(0 0 6px #ffffff) drop-shadow(0 0 12px rgba(255, 255, 255, 0.6)) !important;
  }
  .steam-thumb-prev:hover:not(.disabled) .img_wrap {
    transform: translateX(-4px) scale(1.05) !important;
  }
  .steam-thumb-next:hover:not(.disabled) .img_wrap {
    transform: rotate(180deg) translateX(-4px) scale(1.05) !important;
  }
}
.steam-thumb-prev:active .img_wrap {
  transform: translateX(-2px) scale(0.96) !important;
}
.steam-thumb-next:active .img_wrap {
  transform: rotate(180deg) translateX(-2px) scale(0.96) !important;
}
.steam-thumbs-scroller {
  flex: 1 !important;
  display: flex !important;
  gap: 12px !important;
  overflow-x: auto !important;
  scroll-behavior: smooth !important;
  padding: 8px 4px !important;
  scrollbar-width: none !important;
}
.steam-thumbs-scroller::-webkit-scrollbar {
  display: none !important;
}
.steam-thumb-btn {
  flex-shrink: 0 !important;
  width: 160px !important;
  aspect-ratio: 16 / 9 !important;
  border-radius: 4px !important;
  overflow: hidden !important;
  background: #111 !important;
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  padding: 0 !important;
  cursor: pointer !important;
  filter: grayscale(1) brightness(0.5) !important;
  opacity: 0.7 !important;
  transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1) !important;
}
.steam-thumb-btn:hover {
  filter: grayscale(0) brightness(1) !important;
  opacity: 1 !important;
  border-color: rgba(255, 255, 255, 0.5) !important;
  transform: translateY(-2px) !important;
}
.steam-thumb-btn.is-active {
  filter: grayscale(0) brightness(1) !important;
  opacity: 1 !important;
  border: 2px solid #ffffff !important;
  box-shadow: 0 0 16px rgba(255, 255, 255, 0.45) !important;
  transform: translateY(-2px) !important;
}
.steam-thumb-btn img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  object-position: center 20% !important;
  display: block !important;
}
@media screen and (max-width: 767.9px) {
  .steam-preview-engine {
    width: 100% !important;
    padding: 0 8px !important;
    box-sizing: border-box !important;
  }
  .steam-photo-showcase {
    margin-bottom: 24px !important;
  }
  .steam-photo-deck {
    width: 96% !important;
    max-width: 100% !important;
  }
  .steam-photo-nav {
    padding: 0 4px !important;
    margin-top: 6px !important;
    margin-bottom: 24px !important;
    justify-content: space-between !important;
  }
  .steam-photo-pagination-viewport {
    max-width: calc(100% - 85px) !important;
  }
  .steam-previews-title {
    font-size: clamp(20px, 5.5vw, 30px) !important;
  }
  .steam-thumbs-section {
    margin-top: 24px !important;
  }
  .steam-thumbs-strip-wrap {
    display: block !important;
  }
  .steam-thumb-arrow {
    display: none !important;
  }
  .steam-thumbs-scroller {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 8px !important;
    padding: 0 !important;
    overflow-x: visible !important;
  }
  .steam-thumb-btn {
    width: 100% !important;
    aspect-ratio: 16 / 9 !important;
  }
}
`;
    document.head.appendChild(st);
  }

  function mountSteamPreviewEngine(container, images, title, isWallpapers) {
    if (!container || !images || !images.length) return;
    ensureSteamPreviewStyles();
    container.innerHTML = '';

    const total = images.length;
    const pageSize = 5;
    const numPages = Math.ceil(total / pageSize);
    let current = 0;
    let activeGroup = 0;
    let timerProgress = 0;
    let isHovered = false;
    let isOnScreen = false;
    let intervalTimer = null;
    const DURATION = 5000;
    const TICK = 50;

    const engineEl = document.createElement('div');
    engineEl.className = 'steam-preview-engine';

    // Section 2: Photo Slider Showcase (Top)
    const showcaseEl = document.createElement('div');
    showcaseEl.className = 'steam-photo-showcase';

    const navEl = document.createElement('div');
    navEl.className = 'steam-photo-nav';

    let groupsHtml = '';
    for (let p = 0; p < numPages; p++) {
      const start = p * pageSize;
      const end = Math.min(start + pageSize, total);
      const btns = [];
      for (let i = start; i < end; i++) {
        btns.push(`
          <button type="button" class="steam-pag-btn ${i === 0 ? 'active' : ''}" data-idx="${i}">
            ${i + 1}
            <svg class="steam-pag-svg" viewBox="0 0 33 33">
              <circle class="steam-pag-circle steam-pag-circle-bg" cx="50%" cy="50%" r="15.9154"></circle>
              <circle class="steam-pag-circle steam-pag-circle-timer" cx="50%" cy="50%" r="15.9154" stroke-dashoffset="100"></circle>
            </svg>
          </button>
          ${i < end - 1 ? '<span class="steam-pag-sep"></span>' : ''}
        `);
      }
      groupsHtml += `
        <div class="steam-pag-group ${p === 0 ? 'active' : ''}" data-group="${p}">
          ${btns.join('')}
        </div>
      `;
    }

    navEl.innerHTML = `
      <span class="steam-photo-nav-label">IMAGES</span>
      <div class="steam-photo-pagination-viewport">
        <div class="steam-photo-pagination-track">
          ${groupsHtml}
        </div>
      </div>
    `;
    showcaseEl.appendChild(navEl);

    const deckEl = document.createElement('div');
    deckEl.className = 'steam-photo-deck';
    images.forEach((src, i) => {
      const card = document.createElement('div');
      card.className = `steam-photo-card card-${i}`;
      card.dataset.index = i;
      card.innerHTML = `
        <div class="steam-photo-inner">
          <div class="steam-photo-img-wrap">
            <img class="steam-photo-blur-bg" src="${esc(src)}" alt="" aria-hidden="true" loading="lazy" />
            <img class="steam-photo-main-img" src="${esc(src)}" alt="${esc(title)} photo ${i + 1}" loading="${i < 3 ? 'eager' : 'lazy'}" />
          </div>
          <button type="button" class="steam-photo-expand-btn" title="View Fullscreen" aria-label="View Fullscreen">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
            </svg>
          </button>
          <div class="steam-photo-paper-bg"></div>
        </div>
      `;
      deckEl.appendChild(card);
    });
    showcaseEl.appendChild(deckEl);
    engineEl.appendChild(showcaseEl);

    // Section 1: Previews Title & Thumbnail Strip (Bottom)
    const thumbsSecEl = document.createElement('div');
    thumbsSecEl.className = 'steam-thumbs-section';
    thumbsSecEl.innerHTML = `
      <div class="steam-previews-heading">
        <h3 class="steam-previews-title">${isWallpapers ? 'Wallpapers' : 'Previews'}</h3>
      </div>
      <div class="steam-thumbs-strip-wrap">
        <button type="button" class="steam-thumb-arrow steam-thumb-prev" aria-label="Previous">
          <span class="img_wrap">
            <img src="/api/src/requiem/requiem/assets/images/common/icon/icon_arrow.webp" width="69" height="16" alt="Previous" loading="lazy" />
          </span>
        </button>
        <div class="steam-thumbs-scroller">
          ${images.map((src, i) => `
            <button type="button" class="steam-thumb-btn ${i === 0 ? 'is-active' : ''}" data-idx="${i}">
              <img src="${esc(src)}" alt="Thumbnail ${i + 1}" loading="lazy" />
            </button>
          `).join('')}
        </div>
        <button type="button" class="steam-thumb-arrow steam-thumb-next" aria-label="Next">
          <span class="img_wrap">
            <img src="/api/src/requiem/requiem/assets/images/common/icon/icon_arrow.webp" width="69" height="16" alt="Next" loading="lazy" />
          </span>
        </button>
      </div>
    `;
    engineEl.appendChild(thumbsSecEl);
    container.appendChild(engineEl);

    // Refs
    const cards = Array.from(deckEl.querySelectorAll('.steam-photo-card'));
    const pagViewport = navEl.querySelector('.steam-photo-pagination-viewport');
    const pagTrack = navEl.querySelector('.steam-photo-pagination-track');
    const pagGroups = Array.from(navEl.querySelectorAll('.steam-pag-group'));
    const pagBtns = Array.from(navEl.querySelectorAll('.steam-pag-btn'));
    const thumbBtns = Array.from(thumbsSecEl.querySelectorAll('.steam-thumb-btn'));
    const scroller = thumbsSecEl.querySelector('.steam-thumbs-scroller');

    function updateCards() {
      cards.forEach((card, i) => {
        card.classList.remove('active', 'next1', 'next2', 'prev1', 'hidden');
        const diff = (i - current + total) % total;
        if (diff === 0) card.classList.add('active');
        else if (diff === 1) card.classList.add('next1');
        else if (diff === 2) card.classList.add('next2');
        else if (diff === total - 1) card.classList.add('prev1');
        else card.classList.add('hidden');
      });

      // Smoothly slide 5-number pagination group if needed
      const targetGroup = Math.floor(current / pageSize);
      if (targetGroup !== activeGroup || !pagViewport.style.width) {
        activeGroup = targetGroup;
        pagGroups.forEach((g, gIdx) => {
          g.classList.toggle('active', gIdx === activeGroup);
        });
        const activeGroupEl = pagGroups[activeGroup];
        if (activeGroupEl) {
          pagTrack.style.transform = `translateX(-${activeGroupEl.offsetLeft}px)`;
          pagViewport.style.width = `${activeGroupEl.offsetWidth}px`;
        }
      }

      pagBtns.forEach((btn, i) => {
        btn.classList.toggle('active', i === current);
        const timerCircle = btn.querySelector('.steam-pag-circle-timer');
        if (timerCircle) {
          timerCircle.style.strokeDashoffset = i === current ? (100 - (100 * timerProgress)).toFixed(1) : '100';
        }
      });

      thumbBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === current);
      });

      const activeThumb = thumbBtns[current];
      if (activeThumb && scroller) {
        const left = activeThumb.offsetLeft - (scroller.clientWidth / 2) + (activeThumb.clientWidth / 2);
        scroller.scrollTo({ left, behavior: 'smooth' });
      }
    }

    function goTo(idx) {
      current = (idx + total) % total;
      timerProgress = 0;
      updateCards();
      if (isOnScreen && !isHovered && !document.hidden) {
        startLoop();
      }
    }

    pagBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        goTo(parseInt(btn.dataset.idx, 10));
      });
    });

    thumbBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        goTo(parseInt(btn.dataset.idx, 10));
      });
    });

    deckEl.addEventListener('click', (e) => {
      const expandBtn = e.target.closest('.steam-photo-expand-btn');
      if (expandBtn) {
        e.stopPropagation();
        openWallpaperLightbox(images, current, title, isWallpapers ? 'Wallpaper' : 'Photo');
        return;
      }
      const card = e.target.closest('.steam-photo-card');
      if (!card) return;
      const clickedIdx = parseInt(card.dataset.index, 10);
      if (clickedIdx === current) {
        goTo(current + 1);
      } else {
        goTo(clickedIdx);
      }
    });

    const prevBtn = thumbsSecEl.querySelector('.steam-thumb-prev');
    const nextBtn = thumbsSecEl.querySelector('.steam-thumb-next');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); goTo(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); goTo(current + 1); });

    function startLoop() {
      if (intervalTimer) clearInterval(intervalTimer);
      if (!isOnScreen || isHovered || document.hidden) return;
      intervalTimer = setInterval(() => {
        if (isHovered || !isOnScreen || document.hidden) return;
        timerProgress += (TICK / DURATION);
        if (timerProgress >= 1) {
          timerProgress = 0;
          current = (current + 1) % total;
          updateCards();
        } else {
          const activeBtn = pagBtns[current];
          if (activeBtn) {
            const timerCircle = activeBtn.querySelector('.steam-pag-circle-timer');
            if (timerCircle) timerCircle.style.strokeDashoffset = (100 - (100 * timerProgress)).toFixed(1);
          }
        }
      }, TICK);
    }

    function pauseLoop() {
      if (intervalTimer) {
        clearInterval(intervalTimer);
        intervalTimer = null;
      }
    }

    engineEl.addEventListener('mouseenter', () => {
      isHovered = true;
      pauseLoop();
    });
    engineEl.addEventListener('mouseleave', () => {
      isHovered = false;
      if (isOnScreen && !document.hidden) startLoop();
    });

    let touchStartX = 0;
    let touchStartY = 0;
    deckEl.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    deckEl.addEventListener('touchend', (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      const deltaY = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) goTo(current + 1);
        else goTo(current - 1);
      }
    }, { passive: true });

    updateCards();
    requestAnimationFrame(() => {
      const g0 = pagGroups[0];
      if (g0 && pagViewport) {
        pagViewport.style.width = `${g0.offsetWidth}px`;
      }
    });

    // Start/play when in viewport; pause when offscreen or tab hidden
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !document.hidden) {
          isOnScreen = true;
          startLoop();
        } else {
          isOnScreen = false;
          pauseLoop();
        }
      });
    }, { threshold: 0.12 });
    visibilityObserver.observe(engineEl);

    const onVisChange = () => {
      if (document.hidden) {
        pauseLoop();
      } else if (isOnScreen && !isHovered) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
  }

  /* =====================================================
     PAGE: GAME DETAIL
     ===================================================== */
  function pageGame(slug) {
    if (window._currentBannerPlayer) {
      try { window._currentBannerPlayer.destroy(); } catch (e) { }
      window._currentBannerPlayer = null;
    }
    if (window._currentBannerObserver) {
      try { window._currentBannerObserver.disconnect(); } catch (e) { }
      window._currentBannerObserver = null;
    }
    const g = bySlug(slug); if (!g) return pageLibrary();
    document.documentElement.style.setProperty('--game', g.accentColor);
    const idx = GAMES.indexOf(g), prev = GAMES[(idx - 1 + GAMES.length) % GAMES.length], next = GAMES[(idx + 1) % GAMES.length];
    const saves = (g.saves || []).concat(state.uploads.filter(u => u.game === g.slug));
    const related = GAMES.filter(x => x !== g && x.genres.some(t => g.genres.includes(t))).slice(0, 6);
    const rel = related.length ? related : GAMES.filter(x => x !== g).slice(0, 6);

    app.innerHTML = `
      <section class="g-hero">
        ${g.bannerImage ? `
          <div class="g-hero-banner">
            ${(/\.(mp4|webm|mov|mpd|m3u8)(\?.*)?$/i.test(g.bannerImage)) ? `
              <video class="g-banner-img" ${(/\.(mpd|m3u8)(\?.*)?$/i.test(g.bannerImage)) ? '' : `src="${esc(g.bannerImage)}"`} data-src="${esc(g.bannerImage)}" muted loop playsinline></video>
            ` : `
              <img class="g-banner-img" src="${esc(g.bannerImage)}" alt="" loading="eager" decoding="async" />
            `}
          </div>
        ` : ''}
        <div class="lightA"></div><div class="lightB"></div>
        <div class="wrap" style="width:100%">
          <div class="g-hero-in">
            <div class="cover3d rv"><div class="inner"></div></div>
            <div>
              <div class="eyebrow rv" data-d="1">${esc(g.genres.join(' · '))} · ${g.releaseYear}</div>
              <h1 class="g-title rv" data-d="1"><span class="g-title-text">${esc(g.title)}</span>${g.version ? ` <span class="g-title-version"><span class="g-title-version-text">${esc(g.version)}</span></span>` : ''}</h1>
              <p class="g-tag rv" data-d="2">${esc(g.tagline)}</p>
              <div class="g-meta rv" data-d="3">
                ${statusBadge(g)}
                ${g.platforms.map(p => `<span class="chip">${esc(p)}</span>`).join('')}
                ${g.awards.map(a => `<span class="chip" style="border-color:${esc(g.accentColor)};color:${esc(g.accentColor)}">${esc(a)}</span>`).join('')}
              </div>
              ${(g.downloadUrl || g.magnet || g.torrent || (g.downloads && g.downloads.length)) ? `
                <div class="g-actions rv" data-d="4">
                  ${(g.downloads && g.downloads.length) ? g.downloads.map((d, i) => `
                    <a class="btn ${i === 0 ? 'primary ' : ''}g-download-btn" href="${esc(safeHref(d.url))}" data-slug="${esc(g.slug)}" target="_blank" rel="noreferrer noopener" referrerpolicy="no-referrer" title="${esc(d.label || 'Download')}">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-download"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                      <span>${esc(d.label || 'Download')}</span>
                    </a>
                  `).join('') : (g.downloadUrl ? `
                    <a class="btn primary g-download-btn" href="${esc(safeHref(g.downloadUrl))}" data-slug="${esc(g.slug)}" target="_blank" rel="noreferrer noopener" referrerpolicy="no-referrer" title="Download / Official Installer">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-download"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                      <span>Download</span>
                    </a>
                  ` : '')}
                  ${g.magnet ? `
                    <a class="btn ${g.downloadUrl ? '' : 'primary'} g-magnet-btn" href="${esc(safeHref(g.magnet, true))}" data-magnet="${esc(safeHref(g.magnet, true))}" title="Open Magnet in torrent client">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-magnet"><path d="m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.36-6.36a2.14 2.14 0 0 0-3-3L6 15"/><path d="m5 8 4 4"/><path d="m12 15 4 4"/></svg>
                      <span>Magnet</span>
                    </a>
                  ` : ''}
                  ${g.torrent ? `
                    <a class="btn g-torrent-btn" href="${esc(safeHref(g.torrent))}" download title="Download .torrent file directly">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-download"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                      <span>Torrent</span>
                    </a>
                  ` : ''}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      </section>

      <section class="section wrap" style="padding-top:10px">
        <div class="eyebrow rv">My stats</div>
        <div class="cols" style="margin-top:18px">
          <div class="kv rv"><div class="k">Playtime</div><div class="v">${g.hoursPlayed}<span style="font-size:15px;color:var(--text-muted)"> hrs</span></div></div>
          <div class="kv rv" data-d="1"><div class="k">My rating</div><div class="v">${g.rating ? g.rating.toFixed(1) : '—'}<span style="font-size:15px;color:var(--text-muted)">${g.rating ? ' / 10' : ''}</span></div>
            <div class="meter"><i data-w="${(g.rating || 0) * 10}"></i></div></div>
          <div class="kv rv" data-d="2"><div class="k">Started</div><div class="v" style="font-size:18px">${dt(g.startedAt)}</div></div>
          <div class="kv rv" data-d="3"><div class="k">Finished</div><div class="v" style="font-size:18px">${g.finishedAt ? dt(g.finishedAt) : (g.status === 'backlog' ? 'Not started' : 'In progress')}</div></div>
        </div>
      </section>

      ${(g.specs && (g.specs.minimum || g.specs.recommended) && !((g.genres || []).includes("Visual Novel"))) ? `
      <section class="section wrap specs-section" style="padding-top:0">
        <div class="eyebrow rv">System Requirements</div>
        <div class="specs-heading-row rv" data-d="1">
          <h2 style="font-size:clamp(22px,3.2vw,36px);margin:4px 0 0">Specs & Performance</h2>
          ${g.installSize ? `
            <div class="specs-size-badge">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>
              <span>Install Size: <span class="g-size-val">${esc(g.installSize)}</span></span>
            </div>
          ` : ''}
        </div>
        ${g.specs ? `
        <div class="specs-grid rv" data-d="2">
          ${g.specs.minimum ? `
          <div class="spec-card">
            <div class="spec-tier-header">
              <span class="spec-tier-badge min">Minimum</span>
              <span class="spec-tier-fps">720p · 30 FPS</span>
            </div>
            <div class="spec-list">
              <div class="spec-item"><span class="spec-k">OS</span><span class="spec-v">${esc(g.specs.minimum.os || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Processor</span><span class="spec-v">${esc(g.specs.minimum.cpu || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Graphics</span><span class="spec-v">${esc(g.specs.minimum.gpu || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Memory</span><span class="spec-v">${esc(g.specs.minimum.ram || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Storage</span><span class="spec-v">${esc(g.specs.minimum.storage || '—')}</span></div>
            </div>
          </div>` : ''}
          ${g.specs.recommended ? `
          <div class="spec-card rec">
            <div class="spec-tier-header">
              <span class="spec-tier-badge rec">Recommended</span>
              <span class="spec-tier-fps">1080p–1440p · 60 FPS</span>
            </div>
            <div class="spec-list">
              <div class="spec-item"><span class="spec-k">OS</span><span class="spec-v">${esc(g.specs.recommended.os || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Processor</span><span class="spec-v">${esc(g.specs.recommended.cpu || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Graphics</span><span class="spec-v">${esc(g.specs.recommended.gpu || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Memory</span><span class="spec-v">${esc(g.specs.recommended.ram || '—')}</span></div>
              <div class="spec-item"><span class="spec-k">Storage</span><span class="spec-v">${esc(g.specs.recommended.storage || '—')}</span></div>
            </div>
          </div>` : ''}
        </div>` : ''}
      </section>` : ''}

      ${g.media ? `<section class="section wrap media-gallery" style="padding-top:0">
        ${g.media.video ? `<div class="media-video rv" id="media-player-container">
          <iframe src="./aether-player/player.html?src=${encodeURIComponent(g.media.video)}&autoplay=false&preview=1" style="width:100%;height:100%;border:none;background:#000;display:block;" allow="fullscreen; autoplay; encrypted-media"></iframe>
        </div>` : ''}
        ${g.media.images && g.media.images.length ? `
        <div class="media-preview-container" id="media-previews" style="margin-top:${g.media.video ? '28px' : '0'};width:100%;"></div>` : ''}
      </section>` : ''}

      <section class="section wrap" style="padding-top:0">
        <div class="eyebrow rv">My review</div>
        <h2 class="rv" data-d="1" style="font-size:clamp(24px,3.4vw,40px);margin-bottom:22px">Write-up</h2>
        <div class="prose rv" data-d="2">${md(g.review)}</div>
      </section>

      <section class="section wrap" style="padding-top:0">
        <div class="eyebrow rv">Save files</div>
        <h2 class="rv" data-d="1" style="font-size:clamp(24px,3.4vw,40px)">The archive</h2>
        <p class="lead rv" data-d="2" style="margin-top:12px">Versioned, annotated, and downloadable. Because a save file is a photograph.</p>
        <div class="saves-grid" id="saves">${saves.length ? '' : '<div class="empty">No saves archived for this one yet.</div>'}</div>
      </section>

      <section class="section wrap" style="padding-top:0">
        <div class="eyebrow rv">Related</div>
        <h2 class="rv" data-d="1" style="font-size:clamp(24px,3.4vw,40px);margin-bottom:18px">If you liked this</h2>
        <div class="strip" id="strip"></div>
        <div class="g-nav">
          <a class="btn" href="/game/${prev.slug}">← ${esc(prev.title)}</a>
          <a class="btn" href="/game/${next.slug}">${esc(next.title)} →</a>
        </div>
      </section>

      ${(g.media && g.media.wallpapers && g.media.wallpapers.length) ? `
      <section class="section wrap wp-section-wrap" id="wallpapers-section" style="padding-top:0">
        <div class="media-preview-container" id="wallpapers-previews" style="width:100%;"></div>
      </section>` : ''}
    `;

    // Decode & dissolve banner smoothly once 100% loaded
    if (g.bannerImage) {
      const bImg = $('.g-banner-img');
      if (bImg) {
        if (bImg.tagName === 'VIDEO') {
          let bannerVisible = false;
          if (window._currentBannerObserver) {
            try { window._currentBannerObserver.disconnect(); } catch (e) { }
            window._currentBannerObserver = null;
          }
          const bannerObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              bannerVisible = entry.isIntersecting;
              if (entry.isIntersecting && !document.hidden) {
                bImg.play().catch(() => { });
              } else {
                bImg.pause();
              }
            });
          }, { threshold: 0.05 });
          bannerObserver.observe(bImg);
          window._currentBannerObserver = bannerObserver;

          const onBannerVisChange = () => {
            if (document.hidden) {
              bImg.pause();
            } else if (bannerVisible) {
              bImg.play().catch(() => { });
            }
          };
          document.addEventListener('visibilitychange', onBannerVisChange);

          const isDashOrHls = /\.(mpd|m3u8)(\?.*)?$/i.test(g.bannerImage);
          if (isDashOrHls && window.shaka && window.shaka.Player) {
            try {
              shaka.polyfill.installAll();
              if (window._currentBannerPlayer) {
                try { window._currentBannerPlayer.destroy(); } catch (e) { }
                window._currentBannerPlayer = null;
              }
              const player = new shaka.Player(bImg);
              window._currentBannerPlayer = player;
              player.configure({
                streaming: {
                  bufferingGoal: 8,
                  rebufferingGoal: 2
                }
              });
              player.load(g.bannerImage).then(() => {
                if (bannerVisible && !document.hidden) {
                  bImg.play().catch(() => { });
                }
                requestAnimationFrame(() => bImg.classList.add('loaded'));
              }).catch(err => {
                console.warn('Banner dash load error', err);
              });
            } catch (err) {
              console.warn('Shaka init error for banner', err);
            }
          } else {
            const reveal = () => {
              requestAnimationFrame(() => bImg.classList.add('loaded'));
              if (bannerVisible && !document.hidden) {
                bImg.play().catch(() => { });
              }
            };
            bImg.oncanplay = reveal;
            if (bImg.readyState >= 2) reveal();
          }
        } else {
          const reveal = () => {
            requestAnimationFrame(() => bImg.classList.add('loaded'));
          };
          if (typeof bImg.decode === 'function') {
            bImg.decode().then(reveal).catch(reveal);
          } else {
            bImg.onload = reveal;
            if (bImg.complete) reveal();
          }
        }
      }
    }

    // 2.5D parallax cover
    const inner = $('.cover3d .inner');
    inner.appendChild(coverImg(g, 520));
    const fl = document.createElement('div'); fl.className = 'floor';
    const fc = coverImg(g, 260); fl.appendChild(fc); fl.style.background = 'none';
    $('.cover3d').appendChild(fl); fc.style.width = '100%'; fc.style.display = 'block'; fc.style.borderRadius = '14px';
    const c3 = $('.cover3d');
    c3.addEventListener('pointermove', e => {
      const r = c3.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      inner.style.transform = `rotateY(${px * 22}deg) rotateX(${-py * 16}deg) translateZ(20px)`;
    });
    c3.addEventListener('pointerleave', () => inner.style.transform = '');

    // saves
    const sv = $('#saves');
    saves.forEach(s => {
      const el = document.createElement('div');
      el.className = 'save-card rv';
      el.innerHTML = `
        <div class="save-head">
          <div class="save-ic"></div>
          <div><div class="save-t">${esc(s.label)}</div>
            <div class="save-f mono">${esc(s.file)} · ${kb(s.sizeKB)} · ${esc(s.platform)} · ${dt(s.uploadedAt)}</div></div>
          <div class="save-actions">
            <button class="btn primary dl"><span class="fill"></span><span>Download</span></button>
          </div>
        </div>
        ${s.notes ? `<div class="save-note">${esc(s.notes)}</div>` : ''}
        <details class="disc"><summary>How to install on ${esc(s.platform)}</summary>
          <div class="body"><code>${esc(s.installGuide)}</code>
          <p style="margin-top:10px">Back up your existing save first. Always. I am asking nicely.</p></div></details>
        <details class="disc"><summary>Version history (${(s.versions || []).length})</summary>
          <div class="body"><div class="vhist">${(s.versions || []).map(v =>
        `<div class="vrow"><span class="vtag">${esc(v.v)}</span><span>${esc(v.note)}</span>
             <span style="margin-left:auto;color:var(--text-muted);font-size:12px">${dt(v.date)}</span></div>`).join('')}</div></div></details>`;
      $('.dl', el).addEventListener('click', ev => downloadSave(s, ev.currentTarget));
      sv.appendChild(el);
    });

    // Mount native Steam Previews Engine
    const prevContainer = $('#media-previews');
    if (prevContainer && g.media && g.media.images && g.media.images.length) {
      mountSteamPreviewEngine(prevContainer, g.media.images, g.title, false);
    }

    // Mount native Wallpapers Engine
    const wpContainer = $('#wallpapers-previews');
    if (wpContainer && g.media && g.media.wallpapers && g.media.wallpapers.length) {
      mountSteamPreviewEngine(wpContainer, g.media.wallpapers, g.title, true);
    }

    // Media gallery: Shaka Player + image lightbox
    if (g.media) {
      // Video is now handled via iframe (aether-player/player.html)


      // Image lightbox
      $$('.media-img').forEach(el => {
        el.addEventListener('click', () => {
          const lb = $('#lightbox');
          lb.innerHTML = '';
          const wrap = document.createElement('div');
          wrap.style.position = 'relative';
          wrap.style.display = 'inline-block';
          wrap.innerHTML = `
            <div class="lb-close" style="position:absolute;top:-16px;right:-16px;cursor:pointer;color:#111;padding:6px;background:rgba(210,210,210,0.9);border-radius:50%;z-index:2;display:flex;align-items:center;justify-content:center;transition:background 0.2s;box-shadow:0 4px 12px rgba(0,0,0,0.5);" onmouseover="this.style.background='rgba(255,255,255,1)'" onmouseout="this.style.background='rgba(210,210,210,0.9)'">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </div>
          `;
          const img = document.createElement('img');
          img.alt = el.querySelector('img').alt;
          img.style.opacity = '0';
          img.style.transition = 'opacity 0.4s cubic-bezier(0.2,0,0,1), transform 0.3s cubic-bezier(0.2,0,0,1)';
          img.style.transform = 'scale(0.94)';
          const showImg = () => {
            img.style.opacity = '1';
            img.style.transform = 'scale(1)';
          };
          img.onload = showImg;
          img.src = el.dataset.src;
          if (img.complete) showImg();
          wrap.appendChild(img);
          lb.appendChild(wrap);
          lb.classList.add('on');
        });
      });

      // Image carousel scroll
      const mWrap = $('.media-carousel-wrap');
      if (mWrap) {
        const scroller = $('#media-images');
        $('.prev', mWrap).addEventListener('click', () => scroller.scrollBy({ left: -scroller.clientWidth * 0.7, behavior: 'smooth' }));
        $('.next', mWrap).addEventListener('click', () => scroller.scrollBy({ left: scroller.clientWidth * 0.7, behavior: 'smooth' }));
      }
    }

    const strip = $('#strip');
    rel.forEach(x => strip.appendChild(card(x)));

    setTimeout(() => { const m = $('.meter i'); if (m) m.style.width = m.dataset.w + '%'; }, 420);
    const magBtn = $('.g-magnet-btn');
    if (magBtn) {
      magBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(magBtn.dataset.magnet || magBtn.href).catch(() => { });
        }
        toast('Magnet link opened & copied to clipboard');
      });
    }

    // Download button handler (clean direct download or new-tab opening without referrers)
    $$('.g-download-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const url = btn.getAttribute('href');
        if (!url || url === '#' || url.startsWith('javascript:')) return;
        if (url.includes('pixeldrain')) {
          e.preventDefault();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).catch(() => { });
          }
          toast('Direct link copied! Paste into address bar to download', '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>');
          return;
        }
        if (url.endsWith('.zip') || url.endsWith('.rar')) {
          e.preventDefault();
          toast('Starting download...', '');
          triggerDirectDownload(url, (g.slug || 'download') + '.zip');
        } else {
          toast('Opening download link...', '');
        }
      });
    });

    // Wallpapers Section Logic (Box-Type with Multi-Page Pagination & Lightbox)
    const wallpapers = (g.media && g.media.wallpapers) || [];
    if (wallpapers.length && $('#wallpapers-box')) {
      const wpGrid = $('#wp-grid');
      const wpPagTop = $('#wp-pagination-top');
      const wpPagBottom = $('#wp-pagination-bottom');
      const wpBox = $('#wallpapers-box');

      const WP_PAGE_SIZE = 24;
      const totalPages = Math.ceil(wallpapers.length / WP_PAGE_SIZE);
      let currentPage = 1;

      function createWpCard(src, idx) {
        const card = document.createElement('div');
        card.className = 'wp-card';
        card.dataset.index = idx;
        const fname = src.split('/').pop().replace(/\.[^/.]+$/, "");

        card.innerHTML = `
          <img class="wp-thumb" alt="${esc(g.title)} wallpaper ${idx + 1}" loading="lazy" decoding="async" />
          <div class="wp-overlay">
            <span class="wp-num">#${idx + 1} · ${esc(fname)}</span>
            <button class="wp-btn-dl" title="Download Wallpaper" data-src="${esc(src)}">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"></path></svg>
            </button>
          </div>
        `;

        const img = card.querySelector('.wp-thumb');
        img.onload = () => img.classList.add('loaded');
        img.src = src;
        if (img.complete) img.classList.add('loaded');

        const dl = card.querySelector('.wp-btn-dl');
        dl.addEventListener('click', (e) => {
          e.stopPropagation();
          triggerDirectDownload(src, src.split('/').pop());
          toast(`Downloading wallpaper #${idx + 1}`, '');
        });

        card.addEventListener('click', () => {
          openWallpaperLightbox(wallpapers, idx, g.title);
        });

        return card;
      }

      function buildPaginationButtons(container, isBottom) {
        if (!container) return;
        container.innerHTML = '';
        if (totalPages <= 1) {
          container.style.display = 'none';
          return;
        }
        container.style.display = 'flex';

        // Prev button
        const prevBtn = document.createElement('button');
        prevBtn.className = 'wp-page-nav-btn' + (currentPage === 1 ? ' disabled' : '');
        prevBtn.title = 'Previous Page';
        prevBtn.disabled = currentPage === 1;
        prevBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg> <span>Prev</span>`;
        prevBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (currentPage > 1) goToPage(currentPage - 1, isBottom);
        });
        container.appendChild(prevBtn);

        // Page numbers
        const pageNumbers = [];
        if (totalPages <= 7) {
          for (let p = 1; p <= totalPages; p++) pageNumbers.push(p);
        } else {
          pageNumbers.push(1);
          if (currentPage > 3) pageNumbers.push('...');
          const start = Math.max(2, currentPage - 1);
          const end = Math.min(totalPages - 1, currentPage + 1);
          for (let p = start; p <= end; p++) {
            if (!pageNumbers.includes(p)) pageNumbers.push(p);
          }
          if (currentPage < totalPages - 2) pageNumbers.push('...');
          if (!pageNumbers.includes(totalPages)) pageNumbers.push(totalPages);
        }

        pageNumbers.forEach(p => {
          if (p === '...') {
            const dots = document.createElement('span');
            dots.className = 'wp-page-ellipsis';
            dots.textContent = '...';
            container.appendChild(dots);
          } else {
            const pBtn = document.createElement('button');
            pBtn.className = 'wp-page-num' + (p === currentPage ? ' active' : '');
            pBtn.textContent = p;
            pBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              if (p !== currentPage) goToPage(p, isBottom);
            });
            container.appendChild(pBtn);
          }
        });

        // Next button
        const nextBtn = document.createElement('button');
        nextBtn.className = 'wp-page-nav-btn' + (currentPage === totalPages ? ' disabled' : '');
        nextBtn.title = 'Next Page';
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.innerHTML = `<span>Next</span> <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
        nextBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (currentPage < totalPages) goToPage(currentPage + 1, isBottom);
        });
        container.appendChild(nextBtn);
      }

      function goToPage(page, shouldScroll) {
        currentPage = Math.max(1, Math.min(page, totalPages));
        renderCurrentPage();
        if (shouldScroll && wpBox) {
          wpBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }

      function renderCurrentPage() {
        if (!wpGrid) return;
        wpGrid.classList.remove('wp-page-fade-in');
        void wpGrid.offsetWidth;
        wpGrid.classList.add('wp-page-fade-in');

        wpGrid.innerHTML = '';
        const startIndex = (currentPage - 1) * WP_PAGE_SIZE;
        const endIndex = Math.min(startIndex + WP_PAGE_SIZE, wallpapers.length);

        const fragment = document.createDocumentFragment();
        for (let i = startIndex; i < endIndex; i++) {
          fragment.appendChild(createWpCard(wallpapers[i], i));
        }
        wpGrid.appendChild(fragment);

        buildPaginationButtons(wpPagTop, false);
        buildPaginationButtons(wpPagBottom, true);
      }

      renderCurrentPage();
    }

    $$('.btn').forEach(magnetic);
  }

  /* =====================================================
     PAGE: SAVE VAULT
     ===================================================== */
  const vault = { q: '', game: 'all', platform: 'all' };
  function pageSaves() {
    const platforms = [...new Set(allSaves().map(s => s.platform))];
    app.innerHTML = `
      <section class="section wrap" style="padding-top:112px">
        <div class="eyebrow rv">${allSaves().length} files · ${(allSaves().reduce((a, s) => a + (+s.sizeKB || 0), 0) / 1024).toFixed(1)} MB archived</div>
        <h1 class="rv" data-d="1" style="font-size:clamp(34px,6vw,74px)">Save Vault</h1>
        <p class="lead rv" data-d="2" style="margin-top:14px">Every save file across every game, versioned and annotated.</p>
        <div class="toolbar rv" data-d="3">
          <label class="search">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--on-surface-variant)"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>
            <input id="vq" type="search" placeholder="Search saves, notes, filenames…">
          </label>
          <div class="nav-item" id="vplat-dropdown">
            <button class="dropdown-trigger" id="vplat-btn" aria-expanded="false">
              <span id="vplat-label">All platforms</span>
              <svg class="dropdown-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-left:6px"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <div class="dropdown-panel" id="vplat-panel">
              <a href="#" class="dropdown-item" style="display:block" data-v="all">All platforms</a>
              ${platforms.map(p => `<a href="#" class="dropdown-item" style="display:block" data-v="${esc(p)}">${esc(p)}</a>`).join('')}
            </div>
          </div>
        </div>
        <table class="stable"><thead><tr>
          <th>Game</th><th>Save</th><th>Platform</th><th>Size</th><th>Archived</th><th></th>
        </tr></thead><tbody id="vbody"></tbody></table>
        <div class="empty" id="vempty" style="display:none">Nothing matches. Try fewer opinions.</div>
      </section>`;

    const body = $('#vbody');
    function render() {
      const list = allSaves().filter(s => {
        const g = bySlug(s.game) || { title: '' };
        const hay = (s.label + ' ' + s.file + ' ' + (s.notes || '') + ' ' + g.title).toLowerCase();
        return (vault.platform === 'all' || s.platform === vault.platform)
          && (!vault.q || hay.includes(vault.q.toLowerCase()));
      });
      $('#vempty').style.display = list.length ? 'none' : 'block';
      body.innerHTML = '';
      list.forEach((s, i) => {
        const g = bySlug(s.game) || GAMES[0];
        const tr = document.createElement('tr');
        tr.className = 'rv'; tr.dataset.d = String(i % 5);
        tr.innerHTML = `
          <td><a style="display:flex;gap:11px;align-items:center" href="/game/${g.slug}">
            <span class="thumb-mini"></span><span>${esc(g.title)}</span></a></td>
          <td><div style="font-weight:600">${esc(s.label)}</div>
              <div class="mono" style="color:var(--text-muted);font-size:12px;margin-top:3px">${esc(s.file)}</div></td>
          <td><span class="plat-icon" title="${esc(s.platform)}">${platformIcon(s.platform)}</span></td>
          <td class="mono">${kb(s.sizeKB)}</td>
          <td style="color:var(--text-muted)">${dt(s.uploadedAt)}</td>
          <td><button class="icon-btn dl" title="Download"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17V3"/><path d="m6 11 6 6 6-6"/><path d="M19 21H5"/></svg></button></td>`;
        $('.thumb-mini', tr).appendChild(coverImg(g, 120));
        $('.dl', tr).addEventListener('click', e => downloadSave(s, e.currentTarget));
        body.appendChild(tr);
      });
      observeReveals(body);
    }
    $('#vq').addEventListener('input', e => { vault.q = e.target.value; render(); });

    // Custom Dropdown Logic: Platforms
    const vplatBtn = $('#vplat-btn'), vplatPanel = $('#vplat-panel'), vplatLabel = $('#vplat-label');
    const vplatItems = $$('.dropdown-item', vplatPanel);
    const activePlat = [...vplatItems].find(i => i.dataset.v === vault.platform);
    if (activePlat) vplatLabel.textContent = activePlat.textContent;

    vplatBtn.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = vplatPanel.classList.toggle('is-open');
      vplatBtn.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', () => {
      vplatPanel.classList.remove('is-open'); vplatBtn.setAttribute('aria-expanded', false);
    });

    vplatItems.forEach(item => {
      item.addEventListener('click', e => {
        e.preventDefault();
        vault.platform = item.dataset.v;
        vplatLabel.textContent = item.textContent;
        render();
      });
    });

    render();

    $$('.btn').forEach(magnetic);
  }

  /* =====================================================
     PAGE: ABOUT
     ===================================================== */
  function pageAbout() {
    app.innerHTML = `
      <section class="section wrap" style="padding-top:112px">
        <div class="eyebrow rv">About</div>
        <h1 class="rv" data-d="1" style="font-size:clamp(34px,6vw,74px)">The curator</h1>
        <p class="lead rv" data-d="2" style="margin-top:20px;font-size:18px">${esc(PROFILE.bio)}</p>
        <div class="g-meta rv" data-d="3" style="margin-top:22px">
          ${PROFILE.favouriteGenres.map(g => `<span class="chip on">${esc(g)}</span>`).join('')}
        </div>
        <div class="prose rv" data-d="3" style="margin-top:30px"><blockquote>${esc(PROFILE.philosophy)}</blockquote></div>
      </section>

      <section class="section wrap" style="padding-top:0">
        <div class="eyebrow rv">Gaming timeline</div>
        <h2 class="rv" data-d="1" style="font-size:clamp(24px,3.4vw,40px)">First console → now</h2>
        <div class="vtl">${PROFILE.timeline.map((t, i) =>
      `<div class="it rv" data-d="${i % 4}"><div class="yr">${esc(t.year)}</div><div class="lb">${esc(t.label)}</div>
            <div class="nt">${esc(t.note)}</div></div>`).join('')}</div>
      </section>

      <section class="section wrap" style="padding-top:0">
        <div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(290px,1fr))">
          <div class="chart-card rv"><h3 style="font-size:19px;margin-bottom:12px">Current rig</h3>
            ${PROFILE.rig.map(([k, v]) => `<div class="spec"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
          <div class="chart-card rv" data-d="1"><h3 style="font-size:19px;margin-bottom:12px">Find me</h3>
            ${PROFILE.socials.map(([k, v]) => `<div class="spec"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}
            <p style="color:var(--text-muted);font-size:13px;margin-top:16px;line-height:1.6">
              Psst — try the Konami code anywhere on the site. ↑↑↓↓←→←→BA</p></div>
        </div>
      </section>`;
  }

  /* =====================================================
     PAGE: STREAMS (VN Flare Integrated Stream Deck)
     ===================================================== */
  const STREAM_CHANNELS = (typeof window !== 'undefined' && Array.isArray(window.STREAM_CHANNELS))
    ? window.STREAM_CHANNELS
    : [];

  const LOGO_BASE = 'https://cdn.jsdelivr.net/gh/arefinnahid/playlist-assets@main/';
  const FALLBACK_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-image preview-icon"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;

  function pageStreams() {
    let currentChannel = null;
    let activeGroup = "All";
    let filterQuery = "";
    let isTheatre = false;

    app.innerHTML = `
      <div class="streams-page">
        <div class="streams-main" id="streamsMain">
          <!-- Left: Player Column -->
          <div class="streams-player-col">
            <div class="streams-player-wrap">
              <iframe id="streamsIframe" class="streams-player-frame" allowfullscreen allow="autoplay *; encrypted-media *; picture-in-picture *; fullscreen *"></iframe>
            </div>

            <!-- Active Channel Dock Row -->
            <div class="streams-server-switcher" id="streamsServerSwitcher">
              <div class="streams-dock-bar">
                <div class="streams-dock-info">
                  <span class="streams-dock-dot"></span>
                  <span class="streams-dock-name" id="streamsActiveName">Select a channel</span>
                  <span class="streams-dock-badge" id="streamsActiveGroup">Live</span>
                </div>
                <div class="streams-dock-actions">
                  <button class="streams-dock-btn" id="streamsReloadBtn" title="Reload Stream">
                    <svg viewBox="0 0 24 24"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
                    <span>Reload</span>
                  </button>
                  <a class="streams-dock-btn" id="streamsPopoutBtn" target="_blank" rel="noopener noreferrer" title="Open Stream in Popout Window" aria-disabled="true">
                    <svg viewBox="0 0 24 24"><path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>
                    <span>Popout</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Channel Shelf -->
          <div class="streams-shelf" id="streamsShelf">
            <div class="streams-sh-head">
              <div class="streams-sh-title-wrap">
                <span class="streams-sh-title">Channels</span>
                <span class="streams-sh-count" id="streamsCount">0</span>
              </div>
            </div>

            <div class="yt-search-container" style="margin-bottom: 12px;">
              <div class="yt-search-box" style="height: 38px; border-radius: 9999px;">
                <svg class="yt-search-icon" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <input type="text" id="streamsSearchInput" class="yt-search-input" placeholder="Search channels..." spellcheck="false" autocomplete="off" />
                <button type="button" class="yt-search-clear" id="streamsSearchClear" aria-label="Clear search" title="Clear">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>

            <div class="streams-sh-filters" id="streamsFilters"></div>

            <div class="streams-sh-grid">
              <div class="streams-sh-grid-inner" id="streamsGrid"></div>
            </div>
          </div>
        </div>
      </div>`;

    const iframe = $('#streamsIframe');
    const mainWrap = $('#streamsMain');
    const searchInput = $('#streamsSearchInput');
    const searchClear = $('#streamsSearchClear');
    const filterTabs = $('#streamsFilters');
    if (filterTabs) {
      filterTabs.addEventListener("wheel", (e) => {
        if (e.deltaY !== 0) {
          e.preventDefault();
          filterTabs.scrollLeft += e.deltaY;
        }
      }, { passive: false });
    }
    const cardsGrid = $('#streamsGrid');
    const countBadge = $('#streamsCount');

    function toggleTheatre(force) {
      const nextState = typeof force === "boolean" ? force : !isTheatre;
      if (isTheatre === nextState && typeof force === "boolean") return;
      isTheatre = nextState;
      if (mainWrap) mainWrap.classList.toggle("theatre", isTheatre);
      document.body.classList.toggle("theatre-mode-active", isTheatre);
      if (isTheatre) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setTimeout(() => {
          const grid = document.querySelector('.streams-sh-grid');
          const playing = document.querySelector('.streams-sq-card.playing');
          if (grid && playing) {
            grid.scrollTo({ top: Math.max(0, playing.offsetTop - grid.offsetTop - 20), behavior: 'smooth' });
          }
        }, 150);
      }
    }

    const messageHandler = (e) => {
      if (e.origin !== window.location.origin && e.origin !== 'https://ntv.cx') return;
      if (e.data && (e.data.type === "theatre-mode" || e.data.type === "toggle-theatre" || e.data.type === "theatre-change")) {
        const val = typeof e.data.active === "boolean" ? e.data.active :
          (typeof e.data.isTheatre === "boolean" ? e.data.isTheatre :
            (typeof e.data.enabled === "boolean" ? e.data.enabled : undefined));
        toggleTheatre(val);
      }
    };
    window.addEventListener("message", messageHandler);

    let currentSelectSeq = 0;

    function resolveStreamUrl(rawUrl, ch) {
      let streamUrl = rawUrl || (ch && ch.src) || '';
      if (streamUrl && (streamUrl.includes('.m3u8') || streamUrl.includes('.mpd') || (ch && ch.useAetherPlayer) || (!streamUrl.includes('/embed') && !streamUrl.includes('ntv.cx')))) {
        streamUrl = `./aether-player/player.html?src=${encodeURIComponent(streamUrl)}&title=${encodeURIComponent((ch && ch.name) || '')}&autoplay=true&live=true`;
      }
      if (streamUrl) {
        try {
          streamUrl = new URL(streamUrl, window.location.href).href;
        } catch (e) { }
      }
      return streamUrl;
    }

    function syncPopoutLink(url) {
      const btn = $('#streamsPopoutBtn');
      if (!btn) return;
      if (url) {
        btn.setAttribute('href', url);
        btn.removeAttribute('aria-disabled');
      } else {
        btn.removeAttribute('href');
        btn.setAttribute('aria-disabled', 'true');
      }
    }

    async function selectChannel(ch) {
      if (!ch) return;
      currentChannel = ch;
      const thisSeq = ++currentSelectSeq;

      if (window.innerWidth < 1024) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      const activeName = $('#streamsActiveName');
      if (activeName) activeName.textContent = ch.name;
      const activeGroup = $('#streamsActiveGroup');
      if (activeGroup) {
        activeGroup.textContent = ch.group;
        activeGroup.setAttribute('data-group', ch.group);
      }

      $$('.streams-sq-card').forEach(c => {
        c.classList.toggle('playing', c.dataset.id === ch.id);
      });

      function setPlayerSrc(rawUrl) {
        const streamUrl = resolveStreamUrl(rawUrl, ch);
        syncPopoutLink(streamUrl);
        if (!iframe) return;
        if (iframe.src !== streamUrl) {
          iframe.src = streamUrl;
        }
      }

      // 1. Immediately play using current known embedUrl (instant playback, no lag)
      setPlayerSrc(ch.embedUrl);

      // 2. Automatically query /api/stream to refresh live token on every visit (CF Pages + Local)
      if (ch.numId) {
        try {
          const res = await fetch(`/api/stream?id=${encodeURIComponent(ch.numId)}`);
          if (thisSeq !== currentSelectSeq) return; // Channel changed while fetching
          if (res.ok) {
            const data = await res.json();
            if (data && data.embedUrl && data.embedUrl !== ch.embedUrl) {
              ch.embedUrl = data.embedUrl;
              setPlayerSrc(data.embedUrl);
            }
          }
        } catch (e) {
          // If offline or network issue, fallback embedUrl remains active
        }
      }
    }

    const reloadBtn = $('#streamsReloadBtn');
    if (reloadBtn) {
      reloadBtn.addEventListener('click', async () => {
        if (iframe && currentChannel) {
          reloadBtn.classList.add('loading');
          if (currentChannel.numId) {
            try {
              const res = await fetch(`/api/stream?id=${encodeURIComponent(currentChannel.numId)}`);
              if (res.ok) {
                const data = await res.json();
                if (data && data.embedUrl) {
                  currentChannel.embedUrl = data.embedUrl;
                }
              }
            } catch (e) { }
          }
          const streamUrl = resolveStreamUrl(currentChannel.embedUrl, currentChannel);
          syncPopoutLink(streamUrl);
          iframe.src = 'about:blank';
          setTimeout(() => {
            iframe.src = streamUrl;
            reloadBtn.classList.remove('loading');
          }, 60);
        }
      });
    }

    const popoutBtn = $('#streamsPopoutBtn');
    if (popoutBtn) {
      popoutBtn.addEventListener('click', (e) => {
        if (!currentChannel) {
          e.preventDefault();
          return;
        }
        const streamUrl = resolveStreamUrl(currentChannel.embedUrl, currentChannel);
        if (!streamUrl) {
          e.preventDefault();
          return;
        }
        popoutBtn.setAttribute('href', streamUrl);
        popoutBtn.removeAttribute('aria-disabled');
      });
    }

    function renderTabs() {
      if (!filterTabs) return;
      const groupMap = {};
      STREAM_CHANNELS.forEach(c => groupMap[c.group] = true);
      const preferred = ["All", "Sports", "Movies", "Entertainment", "News", "Kids", "Documentary"];
      const remaining = Object.keys(groupMap).filter(g => !preferred.includes(g)).sort();
      const groups = [...preferred.filter(g => g === "All" || groupMap[g]), ...remaining];
      filterTabs.innerHTML = "";
      groups.forEach(g => {
        const b = document.createElement("button");
        b.className = "streams-fpill" + (g === activeGroup ? " active" : "");
        b.textContent = g;
        b.addEventListener("click", () => {
          activeGroup = g;
          renderTabs();
          renderCards();
        });
        filterTabs.appendChild(b);
      });
    }

    const CHUNK_SIZE = 36;
    let currentFilteredList = [];
    let renderedCount = 0;
    let sentinelObserver = null;

    function renderNextBatch() {
      if (!cardsGrid || renderedCount >= currentFilteredList.length) return;

      const batch = currentFilteredList.slice(renderedCount, renderedCount + CHUNK_SIZE);
      const fragment = document.createDocumentFragment();

      const oldSentinel = cardsGrid.querySelector(".streams-grid-sentinel");
      if (oldSentinel) {
        if (sentinelObserver) sentinelObserver.unobserve(oldSentinel);
        oldSentinel.remove();
      }

      batch.forEach((ch, idx) => {
        const card = document.createElement("div");
        card.className = "streams-sq-card" + (currentChannel && currentChannel.id === ch.id ? " playing" : "");
        card.dataset.id = ch.id;

        // Logo
        const logoWrap = document.createElement("div");
        logoWrap.className = "streams-sq-logo";
        if (ch.logo) {
          const img = document.createElement("img");
          img.alt = ch.name;
          img.decoding = "async";
          img.loading = "lazy";
          const fullLogoUrl = ch.logo.startsWith("http") ? ch.logo : (LOGO_BASE + ch.logo);
          img.src = fullLogoUrl;
          img.onerror = function () {
            if (!this.dataset.fallbackTried && !ch.logo.startsWith("http")) {
              this.dataset.fallbackTried = "1";
              this.src = "https://raw.githubusercontent.com/arefinnahid/playlist-assets/refs/heads/main/" + ch.logo;
              return;
            }
            this.onerror = null;
            this.style.display = "none";
            logoWrap.innerHTML = FALLBACK_LOGO_SVG;
          };
          logoWrap.appendChild(img);
        } else {
          logoWrap.innerHTML = FALLBACK_LOGO_SVG;
        }
        card.appendChild(logoWrap);

        const nameDiv = document.createElement("div");
        nameDiv.className = "streams-sq-name";
        nameDiv.textContent = ch.name;
        card.appendChild(nameDiv);

        const groupDiv = document.createElement("div");
        groupDiv.className = "streams-sq-group";
        groupDiv.textContent = ch.group;
        card.appendChild(groupDiv);

        card.addEventListener("click", () => selectChannel(ch));
        fragment.appendChild(card);
      });

      cardsGrid.appendChild(fragment);
      renderedCount += batch.length;

      if (renderedCount < currentFilteredList.length) {
        const sentinel = document.createElement("div");
        sentinel.className = "streams-grid-sentinel";
        cardsGrid.appendChild(sentinel);

        if (!sentinelObserver && window.IntersectionObserver) {
          sentinelObserver = new IntersectionObserver((entries) => {
            if (entries[0] && entries[0].isIntersecting) {
              renderNextBatch();
            }
          }, { rootMargin: "400px 0px" });
        }
        if (sentinelObserver) {
          sentinelObserver.observe(sentinel);
        }
      }
    }

    function renderCards() {
      if (!cardsGrid) return;
      let list = STREAM_CHANNELS.slice();
      if (activeGroup !== "All") list = list.filter(c => c.group === activeGroup);
      if (filterQuery) {
        const q = filterQuery.toLowerCase();
        list = list.filter(c => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
      }
      list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

      currentFilteredList = list;
      renderedCount = 0;

      if (sentinelObserver) {
        sentinelObserver.disconnect();
      }

      if (countBadge) countBadge.textContent = list.length;
      cardsGrid.innerHTML = "";

      if (list.length === 0) {
        cardsGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px;color:var(--on-surface-faint);font-size:12px;">No channels found</div>';
        return;
      }

      renderNextBatch();
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        filterQuery = e.target.value.trim();
        if (searchClear) searchClear.classList.toggle("visible", filterQuery.length > 0);
        renderCards();
      });
    }
    if (searchClear) {
      searchClear.addEventListener("click", () => {
        if (searchInput) searchInput.value = "";
        filterQuery = "";
        searchClear.classList.remove("visible");
        renderCards();
      });
    }

    renderTabs();
    renderCards();
    selectChannel(STREAM_CHANNELS[0]);

    window.GV_refreshStreams = () => {
      renderTabs();
      renderCards();
    };
  }

  /* =====================================================
     ACADEMIC COURSES VAULT (AES-256-GCM + PBKDF2)
     ===================================================== */
  window.GV_UNLOCKED_COURSES = null;

  async function unlockCourses(password) {
    const enc = window.GV_ENCRYPTED_COURSES;
    if (!enc) {
      toast('Courses vault payload not found', '');
      return false;
    }
    try {
      const salt = Uint8Array.from(atob(enc.salt), c => c.charCodeAt(0));
      const iv = Uint8Array.from(atob(enc.iv), c => c.charCodeAt(0));
      const payloadBuf = Uint8Array.from(atob(enc.payload), c => c.charCodeAt(0));

      const pwKey = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(password),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
      );
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
        pwKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt']
      );

      const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, payloadBuf);
      const json = new TextDecoder().decode(decrypted);
      const data = JSON.parse(json);
      window.GV_UNLOCKED_COURSES = data;
      sessionStorage.setItem('vnflare_courses_auth', password);
      return true;
    } catch (e) {
      return false;
    }
  }

  function isVixenUnlocked() {
    return sessionStorage.getItem('vnflare_vixen_auth') === 'vixenplus';
  }

  function ensureVixenUnlocked() {
    if (isVixenUnlocked()) return true;
    renderCoursesLockGate('vixen');
    return false;
  }

  function lockCoursesVault() {
    window.GV_UNLOCKED_COURSES = null;
    sessionStorage.removeItem('vnflare_courses_auth');
    toast('Academic Vault Locked', '');
    history.replaceState(null, '', '/courses');
    renderCoursesLockGate('courses');
  }

  function lockVixenVault() {
    sessionStorage.removeItem('vnflare_vixen_auth');
    toast('Vixen Vault Locked', '');
    history.replaceState(null, '', '/courses');
    renderCoursesLockGate('courses');
  }

  async function ensureCoursesUnlocked(targetPage) {
    if (window.GV_UNLOCKED_COURSES) return true;
    const cachedPw = sessionStorage.getItem('vnflare_courses_auth');
    if (cachedPw) {
      const ok = await unlockCourses(cachedPw);
      if (ok) return true;
    }
    renderCoursesLockGate(targetPage || 'courses');
    return false;
  }

  function renderCoursesLockGate(targetPage) {
    const isVixen = targetPage === 'vixen';
    if (isVixen) {
      if (location.pathname !== '/courses/vixen-plus' && !location.pathname.startsWith('/courses/vixen-plus')) {
        history.replaceState(null, '', '/courses/vixen-plus');
      }
    } else {
      if (location.pathname !== '/courses' && !location.pathname.startsWith('/course/')) {
        history.replaceState(null, '', '/courses');
      }
    }

    const defaultHint = isVixen ? 'vixenplus' : 'ggeznoobs';
    const subHeading = isVixen ? 'to continue to Vault' : 'to continue to Academic Vault';

    app.innerHTML = `
      <section class="gauth-viewport">
        <div class="gauth-card-wrap rv in">
          <div class="gauth-card">
            <!-- Left Column: Animated Bot Logo & Heading -->
            <div class="gauth-col-left">
              <div class="gauth-logo-box">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bot brand-bot-icon">
                  <path d="M12 8V4H8"/>
                  <rect width="16" height="12" x="4" y="8" rx="2"/>
                  <path d="M2 14h2"/>
                  <path d="M20 14h2"/>
                  <path class="bot-eye" d="M15 13v2"/>
                  <path class="bot-eye" d="M9 13v2"/>
                </svg>
              </div>
              <h1 class="gauth-heading">Use your password</h1>
              <p class="gauth-subheading">${esc(subHeading)}</p>
            </div>

            <!-- Right Column: Outlined Input & Google Actions -->
            <div class="gauth-col-right">
              <form class="gauth-form" id="coursesAuthForm" onsubmit="return false;">
                <div class="gauth-fields-group">
                  <div class="gauth-input-wrapper">
                    <input type="password" id="coursesAuthInput" class="gauth-input" placeholder="Enter password" autocomplete="current-password" spellcheck="false" />
                    <button type="button" class="gauth-toggle-pwd" id="coursesTogglePwd" aria-label="Toggle password visibility">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                  </div>

                  <div class="gauth-error-msg" id="coursesAuthErr">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-alert-circle"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                    <span>Wrong password. Try again or check credentials.</span>
                  </div>

                  <div class="gauth-link-row">
                    <button type="button" class="gauth-text-link" id="coursesForgotBtn">Forgot password?</button>
                  </div>

                  <div class="gauth-hint-reveal" id="coursesHintReveal" aria-hidden="true">
                    <button type="button" class="gauth-hint-pill" id="coursesHintPill" title="Click to use password">
                      <span class="gauth-hint-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-key"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
                      </span>
                      <span class="gauth-hint-label">Passcode:</span>
                      <code class="gauth-hint-code">${esc(defaultHint)}</code>
                      <span class="gauth-hint-action" id="coursesHintAction">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                        <span class="gauth-action-label">Use</span>
                      </span>
                    </button>
                  </div>

                  <div class="gauth-hint-box" id="coursesHintBox">
                    Not your device? Access will be cleared when your session ends.
                  </div>
                </div>

                <div class="gauth-actions-row">
                  <button type="button" class="gauth-btn-cancel" id="coursesCancelBtn">Cancel</button>
                  <button type="submit" class="gauth-btn-enter" id="coursesAuthBtn">Enter</button>
                </div>
              </form>
            </div>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="gauth-footer-bar">
            <button type="button" class="gauth-lang-pill">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
              <span>English (United States)</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down"><path d="m6 9 6 6 6-6"/></svg>
            </button>

            <div class="gauth-footer-links">
              <a href="/about">Help</a>
              <a href="/about">Privacy</a>
              <a href="/about">Terms</a>
            </div>
          </div>
        </div>
      </section>
    `;

    const form = $('#coursesAuthForm');
    const input = $('#coursesAuthInput');
    const err = $('#coursesAuthErr');
    const btn = $('#coursesAuthBtn');
    const cancelBtn = $('#coursesCancelBtn');
    const togglePwd = $('#coursesTogglePwd');
    const forgotBtn = $('#coursesForgotBtn');
    const hintReveal = $('#coursesHintReveal');
    const hintPill = $('#coursesHintPill');

    if (input) {
      setTimeout(() => input.focus(), 80);
    }

    if (togglePwd && input) {
      togglePwd.addEventListener('click', () => {
        const isPwd = input.type === 'password';
        input.type = isPwd ? 'text' : 'password';
        togglePwd.innerHTML = isPwd
          ? `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye-off"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`
          : `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
      });
    }

    if (forgotBtn && hintReveal) {
      forgotBtn.addEventListener('click', () => {
        const isOpen = hintReveal.classList.toggle('is-open');
        hintReveal.setAttribute('aria-hidden', !isOpen);
      });
    }

    if (hintPill && input) {
      hintPill.addEventListener('click', () => {
        input.value = defaultHint;
        input.focus();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(defaultHint).catch(() => { });
        }
        const actionEl = $('#coursesHintAction');
        if (actionEl) {
          actionEl.classList.add('copied');
          actionEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check"><polyline points="20 6 9 17 4 12"/></svg><span class="gauth-action-label">Filled</span>`;
          setTimeout(() => {
            actionEl.classList.remove('copied');
            actionEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg><span class="gauth-action-label">Use</span>`;
          }, 1500);
        }
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        window.location.hash = '#/';
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pw = (input.value || '').trim();
        if (!pw) return;
        btn.disabled = true;
        btn.style.opacity = '0.7';
        btn.textContent = '…';
        err.classList.remove('show');
        input.classList.remove('has-error');

        // Check for hidden Vixen Plus passcode
        if (pw.toLowerCase() === 'vixenplus') {
          sessionStorage.setItem('vnflare_vixen_auth', 'vixenplus');
          toast('Vixen Plus Vault Unlocked', '');
          history.pushState(null, '', '/courses/vixen-plus');
          pageVixenVault();
          return;
        }

        const success = await unlockCourses(pw);
        if (success) {
          toast('Academic Courses Vault Decrypted', '');
          if (location.pathname !== '/courses') {
            history.pushState(null, '', '/courses');
          }
          pageCourses();
        } else {
          btn.disabled = false;
          btn.style.opacity = '1';
          btn.textContent = 'Enter';
          input.classList.add('has-error');
          err.classList.add('show');
          input.focus();
          input.select();
        }
      });
    }
  }

  async function pageCourses() {
    const isUnlocked = await ensureCoursesUnlocked('courses');
    if (!isUnlocked) return;

    const courses = window.GV_UNLOCKED_COURSES || [];
    let totalLecs = 0;
    courses.forEach(c => {
      totalLecs += (c.totalLectures || (c.lectures || []).length);
    });

    app.innerHTML = `
      <section class="section wrap" style="padding-top:112px;min-height:85vh">
        <div class="eyebrow rv">${courses.length} course · ${totalLecs} lectures · RMH</div>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:28px">
          <div>
            <h1 class="rv" data-d="1" style="font-size:clamp(32px,5.5vw,64px);line-height:1.1;margin:0 0 8px">Academic Courses</h1>
            <p class="lead rv" data-d="2" style="margin:0;color:var(--on-surface-variant);max-width:680px">
              High-definition masterclasses and syllabus lecture streams hosted on Cloudflare.
            </p>
          </div>
          <button class="btn rv" data-d="2" id="coursesLockBtn" style="padding:9px 16px;font-size:13px;display:flex;align-items:center;gap:7px" title="Lock vault">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span>Lock Vault</span>
          </button>
        </div>

        <div class="courses-grid" id="coursesGrid">
          ${courses.map((course, idx) => {
      const lectureCount = course.totalLectures || (course.lectures || []).length;
      return `
              <a class="yt-course-card rv" data-d="${idx}" href="/course/${esc(course.slug)}">
                <div class="yt-course-thumb-stack-wrap">
                  <div class="yt-course-stack-2" aria-hidden="true"></div>
                  <div class="yt-course-stack-1" aria-hidden="true"></div>
                  <div class="yt-course-thumb-box">
                    <img src="${esc(course.thumbnail)}" alt="${esc(course.title)}" class="yt-course-thumb-img" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" />
                    <div class="yt-course-overlay-panel edu-badge">
                      <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24" focusable="false" aria-hidden="true" style="pointer-events: none; display: inherit; width: 14px; height: 14px;">
                        <path d="M11.485 2.143 1.486 8.148a1 1 0 000 1.715l10 5.994a1 1 0 001.028 0L21 10.77V18a1 1 0 002 0V9a1 1 0 00-.485-.852l-10-6.005a1 1 0 00-1.03 0ZM19 16.926V14.3l-5.458 3.27a3 3 0 01-3.084 0L5 14.3v2.625a2 2 0 00.992 1.73l5.504 3.21a1 1 0 001.008 0l5.504-3.212A2 2 0 0019 16.926Z"></path>
                      </svg>
                      <span class="yt-course-lessons-text">${lectureCount} lessons</span>
                    </div>
                  </div>
                </div>
                <div class="yt-course-card-meta">
                  <div class="yt-course-card-title-row">
                    <h3 class="yt-course-card-title" title="${esc(course.title)}">${esc(course.title)}</h3>
                  </div>
                  <div class="yt-course-card-sub">View full course</div>
                </div>
              </a>
            `;
    }).join('')}
        </div>
      </section>
    `;

    const lockBtn = $('#coursesLockBtn');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => lockCoursesVault());
    }

    observeReveals(app);
  }

  /* =====================================================
     UNIFIED PLAYLIST PANEL COMPONENT (SFW SHARED ASSET)
     ===================================================== */
  function getPlaylistPref(key, fallbackKey) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) return val === 'true';
      if (fallbackKey) return localStorage.getItem(fallbackKey) === 'true';
    } catch (e) {}
    return false;
  }

  function setPlaylistPref(key, val, syncKey) {
    try {
      localStorage.setItem(key, String(val));
      if (syncKey) localStorage.setItem(syncKey, String(val));
    } catch (e) {}
  }

  function getNextPlaylistIndex(currentIndex, total, { loop = false, shuffle = false } = {}) {
    if (!total || total <= 1) {
      return loop && total === 1 ? 0 : -1;
    }
    if (shuffle) {
      const pool = [];
      for (let i = 0; i < total; i++) {
        if (i !== currentIndex) pool.push(i);
      }
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : -1;
    }
    const nextIdx = currentIndex + 1;
    if (nextIdx >= total) {
      return loop ? 0 : -1;
    }
    return nextIdx;
  }

  function renderPlaylistPanelHtml({
    title = '',
    byline = '',
    currentIndex = 0,
    items = [],
    loopKey = 'gv_playlist_loop',
    shuffleKey = 'gv_playlist_shuffle',
    fallbackLoopKey = '',
    fallbackShuffleKey = '',
  }) {
    const safeIdx = currentIndex >= 0 && currentIndex < items.length ? currentIndex : 0;
    const isLoop = getPlaylistPref(loopKey, fallbackLoopKey);
    const isShuffle = getPlaylistPref(shuffleKey, fallbackShuffleKey);

    const itemsHtml = items.map((item, idx) => {
      const isCurrent = idx === safeIdx;
      const itemAttrs = Object.entries(item.attrs || {})
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${k}="${esc(String(v))}"`)
        .join(' ');
      const tag = item.href ? 'a' : 'div';
      const hrefAttr = item.href ? ` href="${esc(item.href)}"` : '';
      const roleAttr = item.href ? '' : ' role="button" tabindex="0"';

      return `
        <${tag} class="ytd-playlist-panel-video-renderer ${isCurrent ? 'selected' : ''}"${hrefAttr}${roleAttr} data-playlist-index="${idx}" ${itemAttrs}>
          <div id="index-container">
            ${isCurrent ? `
              <div class="yt-playlist-playing-icon" title="Now playing">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
            ` : `
              <span id="index">${idx + 1}</span>
            `}
          </div>
          <div id="thumbnail-container">
            <div class="yt-playlist-item-thumb">
              ${item.extraThumbHtml || ''}
              <img src="${esc(item.thumbnail || '')}" alt="${esc(item.title || '')}" class="yt-playlist-item-img" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" onerror="this.style.opacity='0';" />
              ${item.duration ? `<span class="duration-badge">${esc(item.duration)}</span>` : ''}
            </div>
          </div>
          <div id="meta">
            <h4 id="video-title" title="${esc(item.title || '')}">
              ${esc(item.title || '')}
            </h4>
            <div id="byline-container">
              <span class="yt-playlist-byline">${esc(item.bylineLeft || '')}</span>
              ${item.bylineRight ? `<span class="yt-playlist-date">• ${esc(item.bylineRight)}</span>` : ''}
            </div>
          </div>
        </${tag}>
      `;
    }).join('');

    return `
      <div class="ytd-playlist-panel-renderer" id="playlistPanel">
        <div id="container">
          <div class="header">
            <div id="header-contents">
              <div id="header-top-row">
                <div id="header-description">
                  <h3 class="title">
                    <span class="ytAttributedStringHost" title="${esc(title)}">
                      ${esc(title)}
                    </span>
                  </h3>
                  <div class="publisher-container">
                    <span class="byline-artist-name">${esc(byline)}</span>
                    <span class="index-message-wrapper" id="ytPlaylistIndexMsg"> • ${items.length ? safeIdx + 1 : 0} / ${items.length}</span>
                  </div>
                </div>
                <div id="top-level-buttons" class="top-level-buttons">
                  <button type="button" class="yt-playlist-action-btn yt-playlist-loop-btn ${isLoop ? 'active' : ''}" id="ytPlaylistLoopBtn" title="Loop playlist" aria-label="Loop playlist" aria-pressed="${isLoop}">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M21 13v1c0 2.21-1.79 4-4 4H5.41l3.3 3.29-.71.71L3.65 18l4.35-4.35.71.71L5.41 17H17c1.65 0 3-1.35 3-3v-1h1zm-1-8H7c-1.65 0-3 1.35-3 3v1H3V8c0-2.21 1.79-4 4-4h11.59l-3.3-3.29.71-.71L20.35 6l-4.35 4.35-.71-.71L18.59 7z"/>
                    </svg>
                  </button>
                  <button type="button" class="yt-playlist-action-btn yt-playlist-shuffle-btn ${isShuffle ? 'active' : ''}" id="ytPlaylistShuffleBtn" title="Shuffle playlist" aria-label="Shuffle playlist" aria-pressed="${isShuffle}">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M10.59 9.17 5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.42-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.12z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div id="items" class="playlist-items">
            ${itemsHtml}
          </div>
        </div>
      </div>
    `;
  }

  function updatePlaylistPanelActive(panelEl, activeIndex, totalCount) {
    if (!panelEl) return;
    const rows = panelEl.querySelectorAll('.ytd-playlist-panel-video-renderer');
    const playIconHtml = '<div class="yt-playlist-playing-icon" title="Now playing"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></div>';
    let selectedEl = null;

    rows.forEach((el, idx) => {
      const rowIdx = el.dataset.playlistIndex !== undefined ? Number(el.dataset.playlistIndex) : idx;
      const isCurrent = rowIdx === activeIndex;
      el.classList.toggle('selected', isCurrent);
      const indexBox = el.querySelector('#index-container');
      if (indexBox) {
        indexBox.innerHTML = isCurrent ? playIconHtml : `<span id="index">${rowIdx + 1}</span>`;
      }
      if (isCurrent) selectedEl = el;
    });

    const msg = panelEl.querySelector('#ytPlaylistIndexMsg');
    if (msg && totalCount) {
      msg.textContent = ` • ${activeIndex + 1} / ${totalCount}`;
    }

    const itemsContainer = panelEl.querySelector('#items');
    if (selectedEl && itemsContainer) {
      setTimeout(() => {
        const top = selectedEl.offsetTop - itemsContainer.offsetTop;
        const bottom = top + selectedEl.offsetHeight;
        if (top < itemsContainer.scrollTop) {
          itemsContainer.scrollTo({ top: Math.max(0, top - 6), behavior: 'smooth' });
        } else if (bottom > itemsContainer.scrollTop + itemsContainer.clientHeight) {
          itemsContainer.scrollTo({ top: bottom - itemsContainer.clientHeight + 6, behavior: 'smooth' });
        }
      }, 60);
    }
  }

  function bindPlaylistPanelControls(panelEl, {
    loopKey = 'gv_playlist_loop',
    shuffleKey = 'gv_playlist_shuffle',
    fallbackLoopKey = '',
    fallbackShuffleKey = '',
    onItemSelect = null,
    onPrefChange = null,
  } = {}) {
    if (!panelEl) return;

    const selectedItem = panelEl.querySelector('.ytd-playlist-panel-video-renderer.selected');
    const itemsContainer = panelEl.querySelector('#items');
    if (selectedItem && itemsContainer) {
      setTimeout(() => {
        const top = selectedItem.offsetTop - itemsContainer.offsetTop;
        const bottom = top + selectedItem.offsetHeight;
        if (top < itemsContainer.scrollTop || bottom > itemsContainer.scrollTop + itemsContainer.clientHeight) {
          itemsContainer.scrollTo({ top: Math.max(0, top - 6), behavior: 'smooth' });
        }
      }, 120);
    }

    const loopBtn = panelEl.querySelector('#ytPlaylistLoopBtn');
    const shuffleBtn = panelEl.querySelector('#ytPlaylistShuffleBtn');
    if (loopBtn) {
      loopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const next = !getPlaylistPref(loopKey, fallbackLoopKey);
        setPlaylistPref(loopKey, next, fallbackLoopKey);
        loopBtn.classList.toggle('active', next);
        loopBtn.setAttribute('aria-pressed', String(next));
        if (typeof onPrefChange === 'function') {
          onPrefChange({ loop: next, shuffle: getPlaylistPref(shuffleKey, fallbackShuffleKey) });
        }
      });
    }
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const next = !getPlaylistPref(shuffleKey, fallbackShuffleKey);
        setPlaylistPref(shuffleKey, next, fallbackShuffleKey);
        shuffleBtn.classList.toggle('active', next);
        shuffleBtn.setAttribute('aria-pressed', String(next));
        if (typeof onPrefChange === 'function') {
          onPrefChange({ loop: getPlaylistPref(loopKey, fallbackLoopKey), shuffle: next });
        }
      });
    }

    if (typeof onItemSelect === 'function') {
      panelEl.querySelectorAll('.ytd-playlist-panel-video-renderer').forEach((row, idx) => {
        const trigger = (e) => {
          e.preventDefault();
          const targetIdx = row.dataset.playlistIndex !== undefined ? Number(row.dataset.playlistIndex) : idx;
          onItemSelect(targetIdx, row);
        };
        row.addEventListener('click', trigger);
        if (row.tagName !== 'A') {
          row.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') trigger(e);
          });
        }
      });
    }
  }

  /* =====================================================
     VIXEN PLUS HIDDEN NETWORK VAULT & SCENES
     ===================================================== */
  const VIXEN_DATA_VERSION = '3.1.0';
  const VIXEN_CHANNELS_URL = `/api/src/vixen_plus/vixen_data/channels.js?v=${VIXEN_DATA_VERSION}`;
  const VIXEN_PLAYLISTS_URL = `/api/src/vixen_plus/vixen_data/playlists.js?v=${VIXEN_DATA_VERSION}`;
  const VIXEN_FULL_FALLBACK_URL = `/api/src/vixen_plus/vixen_data.js?v=${VIXEN_DATA_VERSION}`;
  const BRAZZERS_META_URL = `/courses/vixen-plus/brazzers/brazzers_meta.js?v=${VIXEN_DATA_VERSION}`;
  const BRAZZERS_SCENES_URL = `/courses/vixen-plus/brazzers/scenes.brazzers.js?v=${VIXEN_DATA_VERSION}`;

  const _vixenScriptPromises = new Map();
  const _vixenChannelPromises = new Map();
  let _vixenCorePromise = null;
  let _vixenFallbackPromise = null;
  let _vixenNavToken = 0;
  let _vixenWipeDepth = 0;

  function resolveVixenUrl(val) {
    if (!val || typeof val !== 'string') return val || '';
    if (typeof srcAssetUrl === 'function') return srcAssetUrl(val);
    const trimmed = val.trim();
    if (/^(?:https?:|data:|blob:|\/)/i.test(trimmed)) return trimmed;
    const stripped = trimmed.replace(/^\.?\//, '');
    if (stripped.startsWith('src/')) return '/' + stripped;
    return trimmed;
  }

  function normalizeVixenChannels() {
    if (!window.GV_VIXEN_CHANNELS || typeof window.GV_VIXEN_CHANNELS !== 'object') return;
    Object.values(window.GV_VIXEN_CHANNELS).forEach((ch) => {
      if (!ch || typeof ch !== 'object') return;
      if (ch.pfp) ch.pfp = resolveVixenUrl(ch.pfp);
      if (ch.svg) ch.svg = resolveVixenUrl(ch.svg);
      if (ch.thumb) ch.thumb = resolveVixenUrl(ch.thumb);
    });
  }

  function vixenSceneChunkUrl(channelKey) {
    const clean = String(channelKey || '').toLowerCase().trim();
    if (clean === 'brazzers') return BRAZZERS_SCENES_URL;
    return `/api/src/vixen_plus/vixen_data/scenes.${clean}.js?v=${VIXEN_DATA_VERSION}`;
  }

  function showVixenWipeLoading() {
    _vixenWipeDepth++;
    const w = $('#wipe'), lg = $('#wipe .logo');
    if (!w || _vixenWipeDepth !== 1) return;
    if (document.body.classList.contains('rm')) return;
    w.getAnimations().forEach(a => a.cancel());
    if (lg) lg.getAnimations().forEach(a => a.cancel());
    w.style.background = 'var(--surface)';
    w.style.transform = 'translateY(0)';
    w.style.pointerEvents = 'auto';
    if (lg) {
      lg.style.opacity = '1';
      lg.animate(
        [
          { opacity: 0.65, transform: 'scale(0.92)' },
          { opacity: 1, transform: 'scale(1.06)' },
          { opacity: 0.65, transform: 'scale(0.92)' }
        ],
        { duration: 900, iterations: Infinity, easing: 'ease-in-out' }
      );
    }
  }

  function hideVixenWipeLoading() {
    if (_vixenWipeDepth <= 0) return;
    _vixenWipeDepth--;
    if (_vixenWipeDepth > 0) return;
    const w = $('#wipe'), lg = $('#wipe .logo');
    if (!w) return;
    if (lg) {
      lg.getAnimations().forEach(a => a.cancel());
      lg.style.opacity = '0';
    }
    w.style.pointerEvents = 'none';
    if (document.body.classList.contains('rm')) {
      w.style.transform = 'translateY(100%)';
      return;
    }
    const anim = w.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
      { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
    );
    anim.onfinish = () => {
      if (_vixenWipeDepth === 0) {
        w.style.transform = 'translateY(100%)';
        w.getAnimations().forEach(a => a.cancel());
      }
    };
  }

  function loadScriptOnce(src) {
    if (_vixenScriptPromises.has(src)) return _vixenScriptPromises.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        _vixenScriptPromises.delete(src);
        reject(new Error(`Failed to load script: ${src}`));
      };
      document.head.appendChild(s);
    });
    _vixenScriptPromises.set(src, p);
    return p;
  }

  function loadVixenFullFallbackOnce() {
    if (_vixenFallbackPromise) return _vixenFallbackPromise;
    const preservedBrazzers = (window.GV_VIXEN_SCENES && Array.isArray(window.GV_VIXEN_SCENES.brazzers))
      ? window.GV_VIXEN_SCENES.brazzers
      : null;

    _vixenFallbackPromise = loadScriptOnce(VIXEN_FULL_FALLBACK_URL).then(async () => {
      if (typeof window.GV_APPLY_BRAZZERS_META !== 'function') {
        try { await loadScriptOnce(BRAZZERS_META_URL); } catch (e) { }
      }
      if (typeof window.GV_APPLY_BRAZZERS_META === 'function') {
        window.GV_APPLY_BRAZZERS_META();
      }
      window.GV_VIXEN_SCENES = window.GV_VIXEN_SCENES || {};
      if (preservedBrazzers && !Array.isArray(window.GV_VIXEN_SCENES.brazzers)) {
        window.GV_VIXEN_SCENES.brazzers = preservedBrazzers;
      }
      normalizeVixenChannels();
      if (window.VixenSearch && typeof window.VixenSearch.clearIndex === 'function') {
        window.VixenSearch.clearIndex();
      }
    });
    return _vixenFallbackPromise;
  }

  function ensureVixenCoreData() {
    const hasChannels = Boolean(window.GV_VIXEN_CHANNELS && Object.keys(window.GV_VIXEN_CHANNELS).length > 0);
    const hasPlaylists = Array.isArray(window.GV_VIXEN_PLAYLISTS) && Boolean(window.GV_VIXEN_SCENE_PLAYLIST_MAP);
    const hasBrazzers = Boolean(hasChannels && window.GV_VIXEN_CHANNELS.brazzers);

    if (hasChannels && hasPlaylists && hasBrazzers) {
      normalizeVixenChannels();
      return Promise.resolve();
    }

    if (_vixenCorePromise) return _vixenCorePromise;

    _vixenCorePromise = (async () => {
      try {
        if (!window.GV_VIXEN_CHANNELS || !Object.keys(window.GV_VIXEN_CHANNELS).length) {
          await loadScriptOnce(VIXEN_CHANNELS_URL);
        }
        if (!Array.isArray(window.GV_VIXEN_PLAYLISTS) || !window.GV_VIXEN_SCENE_PLAYLIST_MAP) {
          await loadScriptOnce(VIXEN_PLAYLISTS_URL);
        }
      } catch (err) {
        await loadVixenFullFallbackOnce();
      }

      if (typeof window.GV_APPLY_BRAZZERS_META !== 'function') {
        try { await loadScriptOnce(BRAZZERS_META_URL); } catch (e) { }
      }
      if (typeof window.GV_APPLY_BRAZZERS_META === 'function') {
        window.GV_APPLY_BRAZZERS_META();
      }
      normalizeVixenChannels();
      if (window.VixenSearch && typeof window.VixenSearch.clearIndex === 'function') {
        window.VixenSearch.clearIndex();
      }
    })().finally(() => {
      _vixenCorePromise = null;
    });

    return _vixenCorePromise;
  }

  async function ensureVixenScenesLoaded(channelKeys, opts = {}) {
    await ensureVixenCoreData();
    const showLoading = opts.showLoading !== false;
    const rawList = Array.isArray(channelKeys) ? channelKeys : [channelKeys];
    const uniqueKeys = [...new Set(rawList.filter(Boolean).map(k => resolveChannelKey(k)))];
    const missing = uniqueKeys.filter(k => !(window.GV_VIXEN_SCENES && Array.isArray(window.GV_VIXEN_SCENES[k])));

    if (missing.length === 0) return;

    if (showLoading) showVixenWipeLoading();
    let loadedNew = false;

    try {
      await Promise.all(missing.map((k) => {
        if (window.GV_VIXEN_SCENES && Array.isArray(window.GV_VIXEN_SCENES[k])) {
          return Promise.resolve();
        }
        if (_vixenChannelPromises.has(k)) {
          return _vixenChannelPromises.get(k);
        }
        const chunkUrl = vixenSceneChunkUrl(k);
        const p = loadScriptOnce(chunkUrl)
          .then(() => {
            if (!(window.GV_VIXEN_SCENES && Array.isArray(window.GV_VIXEN_SCENES[k]))) {
              throw new Error(`Chunk loaded without GV_VIXEN_SCENES["${k}"]`);
            }
            loadedNew = true;
          })
          .catch(async (err) => {
            if (k !== 'brazzers') {
              await loadVixenFullFallbackOnce();
              loadedNew = true;
              return;
            }
            _vixenChannelPromises.delete(k);
            throw err;
          });
        _vixenChannelPromises.set(k, p);
        return p;
      }));

      if (loadedNew && window.VixenSearch && typeof window.VixenSearch.clearIndex === 'function') {
        window.VixenSearch.clearIndex();
      }
    } finally {
      if (showLoading) hideVixenWipeLoading();
    }
  }

  function formatVixenDuration(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const clean = raw.trim();
    if (clean.startsWith('00:')) {
      return clean.slice(3); // '00:35:49' -> '35:49'
    }
    return clean;
  }

  function formatVixenDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return '';
    const trimmed = dateStr.trim();
    if (/^\d{5}$/.test(trimmed)) {
      const serial = parseInt(trimmed, 10);
      const utcMs = (serial - 25569) * 86400 * 1000;
      const d = new Date(utcMs);
      if (!isNaN(d.getTime())) {
        const months = [
          'January', 'February', 'March', 'April', 'May', 'June',
          'July', 'August', 'September', 'October', 'November', 'December'
        ];
        return `${d.getUTCDate()} ${months[d.getUTCMonth()]}, ${d.getUTCFullYear()}`;
      }
    }
    const parts = trimmed.split(/[-/]/);
    if (parts.length === 3 && parts[0].length === 4) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      if (monthIdx >= 0 && monthIdx < 12 && !isNaN(day)) {
        return `${day} ${months[monthIdx]}, ${year}`;
      }
    }
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
    }
    return trimmed;
  }

  function formatVixenDateFormatted(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return '';
    const trimmed = dateStr.trim();
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    if (/^\d{5}$/.test(trimmed)) {
      const serial = parseInt(trimmed, 10);
      const utcMs = (serial - 25569) * 86400 * 1000;
      const d = new Date(utcMs);
      if (!isNaN(d.getTime())) {
        const day = String(d.getUTCDate()).padStart(2, '0');
        return `${months[d.getUTCMonth()]} ${day}, ${d.getUTCFullYear()}`;
      }
    }
    const parts = trimmed.split(/[-/]/);
    if (parts.length === 3 && parts[0].length === 4) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const day = String(parseInt(parts[2], 10)).padStart(2, '0');
      if (monthIdx >= 0 && monthIdx < 12) {
        return `${months[monthIdx]} ${day}, ${year}`;
      }
    }
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      return `${months[d.getMonth()]} ${day}, ${d.getFullYear()}`;
    }
    return trimmed;
  }

  function getChannelSlug(chId) {
    if (!chId) return 'vixen';
    const id = String(chId).toLowerCase();
    if (id === 'blackedraw') return 'blacked-raw';
    if (id === 'tushyraw') return 'tushy-raw';
    return id;
  }

  function resolveChannelKey(slug) {
    if (!slug) return 'vixen';
    const clean = String(slug).toLowerCase().trim();
    const channels = window.GV_VIXEN_CHANNELS || {};
    if (channels[clean]) return clean;
    const unhyphenated = clean.replace(/-/g, '');
    if (channels[unhyphenated]) return unhyphenated;
    return clean;
  }

  function getVixenTimestamp(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return 0;
    const trimmed = dateStr.trim();
    if (/^\d{5}$/.test(trimmed)) {
      return (parseInt(trimmed, 10) - 25569) * 86400 * 1000;
    }
    const t = new Date(trimmed).getTime();
    return isNaN(t) ? 0 : t;
  }

  function getScenesByModel(modelName) {
    const q = (modelName || '').trim().toLowerCase();
    if (!q) return [];
    const allScenes = [];
    const channels = window.GV_VIXEN_SCENES || {};
    for (const chKey of Object.keys(channels)) {
      for (const s of (channels[chKey] || [])) {
        const performers = (s.p || '').split(/[,&]|\band\b/i).map(p => p.trim().toLowerCase());
        if (performers.some(p => p === q || p.includes(q))) {
          allScenes.push(s);
        }
      }
    }
    allScenes.sort((a, b) => getVixenTimestamp(b.d) - getVixenTimestamp(a.d));
    return allScenes;
  }

  function splitPerformersHtml(str) {
    if (!str || str === 'Featured Models') return esc(str || 'Featured Models');
    const tokens = str.split(/(\s*(?:,|&|\band\b)\s*)/i);
    return tokens.map(tok => {
      const trimmed = tok.trim();
      if (!trimmed || /^(?:,|&|and)$/i.test(trimmed)) {
        return esc(tok);
      }
      return `<span class="vixen-model-link" data-model="${esc(trimmed)}" title="View ${esc(trimmed)} filmography">${esc(trimmed)}</span>`;
    }).join('');
  }

  // Performer PFP Registry & Lookup (loaded from vixen_pfps.js or uploaded_pfp_links.json)
  function getPerformerPfp(nameOrSlug) {
    if (!nameOrSlug) return null;
    const pfps = window.GV_VIXEN_PFPS;
    if (!pfps) {
      if (!window._vixenPfpFetchInitiated) {
        window._vixenPfpFetchInitiated = true;
        fetch('/api/src/vixen_plus/info/uploaded_pfp_links.json')
          .then(r => r.json())
          .then(data => {
            window.GV_VIXEN_PFPS = window.GV_VIXEN_PFPS || {};
            for (const ch of Object.keys(data)) {
              for (const item of data[ch]) {
                const parts = (item.relative_path || '').split('/');
                if (parts.length >= 3 && parts[1] === 'performers') {
                  const slug = parts[2];
                  if (!window.GV_VIXEN_PFPS[slug] || item.filename === 'pfp.webp') {
                    window.GV_VIXEN_PFPS[slug] = item.url;
                  }
                }
              }
            }
          })
          .catch(() => {});
      }
      return null;
    }

    const raw = String(nameOrSlug).trim().toLowerCase();
    if (pfps[raw]) return pfps[raw];
    const withoutApos = raw.replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (pfps[withoutApos]) return pfps[withoutApos];
    const slug = raw.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (pfps[slug]) return pfps[slug];
    const compact = raw.replace(/[^a-z0-9]/g, '');
    if (pfps[compact]) return pfps[compact];
    return null;
  }

  function renderSceneCardHtml(scene, channel) {
    const ch = channel || (window.GV_VIXEN_CHANNELS && window.GV_VIXEN_CHANNELS[scene.c]) || {};
    const thumbUrl = srcAssetUrl(scene.th || ch.thumb || ch.svg || '');
    const hasThumb = Boolean(scene.th);
    const displayDuration = formatVixenDuration(scene.dur || '');
    const previewUrl = scene.pv || scene.preview_vid_link || '';
    const chSlug = getChannelSlug(scene.c || ch.id || 'vixen');
    const sceneUrl = `/courses/vixen-plus/${chSlug}/${esc(scene.id)}`;
    const formattedDate = formatVixenDateFormatted(scene.d || '');
    const channelPfp = srcAssetUrl(ch.pfp || ch.thumb || ch.svg || '');

    return `
      <a class="gcard course-card vixen-scene-card yt-scene-video-card" href="${sceneUrl}" data-scene-id="${esc(scene.id)}" data-channel-slug="${chSlug}" data-title="${esc(scene.t)}" data-slug="${esc(scene.slug || '')}" data-preview-url="${esc(previewUrl)}">
        <div class="art yt-scene-art">
          <video class="vixen-card-video" muted loop playsinline preload="none"></video>
          <div class="shine"></div>
          ${displayDuration ? `
            <span class="duration-badge" aria-label="${esc(displayDuration)}">${esc(displayDuration)}</span>
          ` : ''}
          <div class="vixen-thumb-wrapper">
            <div class="vixen-svg-bg">
              <img src="${esc(srcAssetUrl(ch.svg || '/api/src/vixen_plus/images/001.jpeg'))}" alt="${esc(ch.name || 'Studio')}" class="vixen-fallback-svg" />
            </div>
            ${scene.th ? `
              <img class="vixen-scene-thumb" src="${esc(thumbUrl)}" alt="${esc(scene.t)}" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" onerror="this.classList.add('is-hidden');" />
            ` : ''}
          </div>
        </div>
        <div class="yt-scene-meta-row">
          <div class="yt-scene-pfp-box" title="${esc(ch.name || 'Studio')}">
            <img src="${esc(channelPfp)}" alt="${esc(ch.name || 'Studio')}" class="yt-scene-pfp-img" loading="lazy" />
          </div>
          <div class="yt-scene-info-col">
            <h3 class="yt-scene-card-title" title="${esc(scene.t)}">${esc(scene.t)}</h3>
            <div class="yt-scene-channel-row">
              <span class="yt-scene-channel-name">${esc(ch.name || scene.c || 'Studio')}</span>
              <span class="yt-verified-tick" title="Verified Studio" aria-label="Verified">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" class="lucide lucide-check-circle-2">
                  <circle cx="12" cy="12" r="10" fill="#0095f6"/>
                  <path d="m8.5 12.2 2.3 2.3 4.7-4.7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              ${formattedDate ? `
                <span class="yt-scene-date-inline">${esc(formattedDate)}</span>
              ` : ''}
            </div>
          </div>
        </div>
      </a>
    `;
  }

  function getPlaylistsForChannel(channelKey) {
    const cleanKey = resolveChannelKey(channelKey);
    const playlists = window.GV_VIXEN_PLAYLISTS || [];
    return playlists.filter(pl => (pl.channels || []).includes(cleanKey));
  }

  function getPlaylistBySlug(slug) {
    if (!slug) return null;
    const clean = String(slug).trim().toLowerCase();
    const playlists = window.GV_VIXEN_PLAYLISTS || [];
    return playlists.find(pl => pl.slug === clean || pl.title.toLowerCase() === clean) || null;
  }

  function getPlaylistForScene(sceneId, preferredSlug) {
    if (preferredSlug) {
      const pl = getPlaylistBySlug(preferredSlug);
      if (pl && (pl.scene_ids || []).includes(String(sceneId))) return pl;
    }
    const map = window.GV_VIXEN_SCENE_PLAYLIST_MAP || {};
    const plSlug = map[String(sceneId)];
    if (plSlug) {
      return getPlaylistBySlug(plSlug);
    }
    return null;
  }

  function renderPlaylistCardHtml(playlist, idx) {
    const channels = window.GV_VIXEN_CHANNELS || {};
    const chNames = (playlist.channels || []).map(c => (channels[c] || {}).name || c).join(', ');
    const firstScene = (playlist.scenes && playlist.scenes[0]) || {};
    const firstSceneChSlug = getChannelSlug(firstScene.channel || playlist.channels[0] || 'vixen');
    const playlistUrl = `/courses/vixen-plus/${firstSceneChSlug}/${esc(firstScene.video_id || '')}?list=${esc(playlist.slug)}`;
    const thumbUrl = playlist.thumbnail || (firstScene && firstScene.thumbnail) || '';

    return `
      <a class="yt-course-card yt-playlist-card rv" data-d="${idx}" href="${playlistUrl}">
        <div class="yt-course-thumb-stack-wrap">
          <div class="yt-course-stack-2" aria-hidden="true"></div>
          <div class="yt-course-stack-1" aria-hidden="true"></div>
          <div class="yt-course-thumb-box">
            <img src="${esc(thumbUrl)}" alt="${esc(playlist.title)}" class="yt-course-thumb-img" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" />
            <div class="yt-course-overlay-panel vixen-badge">
              <svg xmlns="http://www.w3.org/2000/svg" height="12" viewBox="0 0 12 12" width="12" focusable="false" aria-hidden="true" style="pointer-events: none; display: inherit; width: 12px; height: 12px;">
                <path d="M8 7.697a.25.25 0 01.38-.213l2.87 1.766-2.87 1.766a.25.25 0 01-.38-.213V7.697ZM7 9.5H2a.5.5 0 010-1h5v1Zm3-4a.5.5 0 010 1H2a.5.5 0 010-1h8Zm0-3a.5.5 0 010 1H2a.5.5 0 010-1h8Z"></path>
              </svg>
              <span class="yt-course-lessons-text">${playlist.scene_count} videos</span>
            </div>
          </div>
        </div>
        <div class="yt-course-card-meta">
          <div class="yt-course-card-title-row">
            <h3 class="yt-course-card-title" title="${esc(playlist.title)}">${esc(playlist.title)}</h3>
          </div>
          <div class="yt-course-card-sub">${esc(chNames)} • View full playlist</div>
        </div>
      </a>
    `;
  }

  function renderVixenPlaylistPanelHtml(playlist, currentSceneId) {
    const channels = window.GV_VIXEN_CHANNELS || {};
    const chNames = (playlist.channels || []).map(c => (channels[c] || {}).name || c).join(', ');
    const curIdx = playlist.scenes.findIndex(s => String(s.video_id) === String(currentSceneId));

    return renderPlaylistPanelHtml({
      title: playlist.title || '',
      byline: chNames,
      currentIndex: curIdx >= 0 ? curIdx : 0,
      loopKey: 'gv_playlist_loop',
      shuffleKey: 'gv_playlist_shuffle',
      fallbackLoopKey: 'gv_vixen_playlist_loop',
      fallbackShuffleKey: 'gv_vixen_playlist_shuffle',
      items: playlist.scenes.map((s) => {
        const itemChSlug = getChannelSlug(s.channel || playlist.channels[0] || 'vixen');
        const itemCh = channels[s.channel] || {};
        return {
          title: s.title || '',
          href: `/courses/vixen-plus/${itemChSlug}/${s.video_id}?list=${playlist.slug}`,
          thumbnail: s.thumbnail || '',
          extraThumbHtml: '<video class="vixen-card-video vixen-recom-video" muted loop playsinline preload="none"></video>',
          duration: formatVixenDuration(s.duration || ''),
          bylineLeft: itemCh.name || s.channel || 'Studio',
          bylineRight: s.date ? formatVixenDateFormatted(s.date) : '',
          attrs: {
            'data-scene-id': s.video_id,
            'data-channel-slug': itemChSlug,
            'data-title': s.title || '',
            'data-slug': s.slug || ''
          }
        };
      })
    });
  }

  function attachHoverPreviewEvents(container) {
    if (!container) return;
    const cards = container.querySelectorAll('.vixen-scene-card, .vixen-recom-item, .ytd-playlist-panel-video-renderer');
    cards.forEach(card => {
      const video = card.querySelector('.vixen-card-video');
      if (!video) return;
      if (card._vnUnbind) { card._vnUnbind(); card._vnUnbind = null; }
      const chKey = resolveChannelKey(card.dataset.channelSlug || card.getAttribute('href')?.split('/')[3] || 'vixen');
      const sceneId = card.dataset.sceneId || '';
      const slug = card.dataset.slug || '';
      const previewUrl = card.dataset.previewUrl || '';

      const onPlay = () => {
        video.classList.add('playing');
        card.classList.add('is-preview-playing');
      };
      const onStop = () => {
        video.classList.remove('playing');
        card.classList.remove('is-preview-playing');
      };

      video.addEventListener('playing', onPlay);
      video.addEventListener('timeupdate', () => {
        if (video.currentTime > 0 && !video.paused) onPlay();
      });
      video.addEventListener('pause', onStop);
      video.addEventListener('emptied', onStop);
      video.addEventListener('ended', onStop);

      if (typeof VNPreview !== 'undefined') {
        card._vnUnbind = VNPreview.bind(video, {
          channel: chKey,
          id: sceneId,
          slug: slug || undefined,
          previewUrl: previewUrl || undefined,
          target: card
        });
      } else if (previewUrl) {
        let timer = null;
        let pressTimer = null;
        let pressStartX = 0, pressStartY = 0;
        let suppressClick = false;

        const startPreview = () => {
          video.src = previewUrl;
          video.play().catch(() => {});
        };
        const stopPreview = () => {
          clearTimeout(timer);
          clearTimeout(pressTimer);
          video.pause();
          video.removeAttribute('src');
          video.load();
          onStop();
        };

        const enter = (e) => {
          if (e?.pointerType === 'touch') return;
          clearTimeout(timer);
          timer = setTimeout(startPreview, 100);
        };
        const leave = (e) => {
          if (e?.pointerType !== 'touch') stopPreview();
        };

        // Mobile touch handling
        const pointerDown = (e) => {
          if (e.pointerType !== 'touch') return;
          clearTimeout(pressTimer);
          pressStartX = e.clientX;
          pressStartY = e.clientY;
          suppressClick = false;
          pressTimer = setTimeout(() => {
            suppressClick = true;
            startPreview();
          }, 250);
        };
        const pointerMove = (e) => {
          if (e.pointerType !== 'touch') return;
          if (Math.hypot(e.clientX - pressStartX, e.clientY - pressStartY) > 12) {
            clearTimeout(pressTimer);
            stopPreview();
          }
        };
        const pointerUp = (e) => {
          if (e.pointerType !== 'touch') return;
          clearTimeout(pressTimer);
        };
        const onClick = (e) => {
          if (suppressClick) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick = false;
          }
        };

        card.addEventListener('pointerenter', enter);
        card.addEventListener('pointerleave', leave);
        card.addEventListener('pointerdown', pointerDown);
        card.addEventListener('pointermove', pointerMove);
        card.addEventListener('pointerup', pointerUp);
        card.addEventListener('pointercancel', stopPreview);
        card.addEventListener('click', onClick, true);

        card._vnUnbind = () => {
          stopPreview();
          card.removeEventListener('pointerenter', enter);
          card.removeEventListener('pointerleave', leave);
          card.removeEventListener('pointerdown', pointerDown);
          card.removeEventListener('pointermove', pointerMove);
          card.removeEventListener('pointerup', pointerUp);
          card.removeEventListener('pointercancel', stopPreview);
          card.removeEventListener('click', onClick, true);
        };
      }
    });
  }

  function renderVixenSearchResults(container, results) {
    if (!container) return;
    const channels = window.GV_VIXEN_CHANNELS || {};
    const sceneResults = results.scenes || [];
    const modelResults = results.models || [];

    const hasResults = sceneResults.length > 0 || modelResults.length > 0;
    if (!hasResults) {
      container.innerHTML = `
        <div class="vixen-search-results">
          <div class="vixen-search-empty">
            <h2>No results found</h2>
            <p>Try a scene title, performer, date, or scene ID.</p>
          </div>
        </div>`;
      return;
    }

    const modelSection = modelResults.length ? `
      <section class="vixen-search-section">
        <div class="vixen-search-section-heading"><h2>Models</h2><span>${modelResults.length}</span></div>
        <div class="vixen-search-model-results">
          ${modelResults.map(model => {
            const pfp = getPerformerPfp(model.name);
            return `
            <a class="vixen-model-pill vixen-search-model-pill" href="/courses/vixen-plus/model/${encodeURIComponent(model.name)}" title="View ${esc(model.name)} (${model.scenes.length} scene${model.scenes.length === 1 ? '' : 's'})">
              <span class="vixen-model-pill-avatar-wrap">
                ${pfp ? `
                  <img src="${esc(srcAssetUrl(pfp))}" alt="${esc(model.name)}" class="vixen-model-pill-avatar" loading="lazy" decoding="async" data-fallback-class="vixen-model-pill-avatar-fallback" data-fallback-tag="span" data-fallback-initial="${esc((model.name[0] || 'P').toUpperCase())}" />
                ` : `
                  <span class="vixen-model-pill-avatar-fallback">${esc((model.name[0] || 'P').toUpperCase())}</span>
                `}
              </span>
              <span class="vixen-model-pill-name">${esc(model.name)}</span>
              <span class="vixen-model-pill-tick" title="Verified Performer" aria-label="Verified">
                <svg viewBox="0 0 40 40" width="11" height="11" fill="#0095f6">
                  <path d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z" fill-rule="evenodd"></path>
                </svg>
              </span>
            </a>`;
          }).join('')}
        </div>
      </section>` : '';

    const sceneSection = sceneResults.length ? `
      <section class="vixen-search-section">
        <div class="vixen-search-section-heading"><h2>Scenes</h2><span>${sceneResults.length}${sceneResults.length === 48 ? '+' : ''}</span></div>
        <div class="courses-grid vixen-search-scene-results">
          ${sceneResults.map(({ scene }) => renderSceneCardHtml(scene, channels[scene.c])).join('')}
        </div>
      </section>` : '';

    container.innerHTML = `
      <div class="vixen-search-results" aria-live="polite">
        <div class="vixen-search-summary">${sceneResults.length} scene${sceneResults.length === 1 ? '' : 's'} · ${modelResults.length} model${modelResults.length === 1 ? '' : 's'}</div>
        ${modelSection}${sceneSection}
      </div>`;
    attachHoverPreviewEvents(container);
    observeReveals(container);
  }

  async function pageVixenVault() {
    const token = _vixenNavToken;
    if (!ensureVixenUnlocked()) return;
    await ensureVixenCoreData();
    if (token !== _vixenNavToken) return;

    const channels = window.GV_VIXEN_CHANNELS || {};
    const channelKeys = Object.keys(channels);
    let totalNetworkScenes = 0;
    channelKeys.forEach(k => totalNetworkScenes += (channels[k].count || 0));

    app.innerHTML = `
      <section class="section wrap" style="padding-top:112px;min-height:85vh">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:28px">
          <div>
            <h1 class="rv" data-d="1" style="margin:0;line-height:1;display:flex;align-items:center">
              <img src="/api/src/vixen_plus/logos/Vixen%20Plus.png" alt="Vixen Plus" class="vixen-vault-logo" />
            </h1>
          </div>
          <button class="btn rv" data-d="2" id="vixenLockBtn" style="padding:9px 16px;font-size:13px;display:flex;align-items:center;gap:7px" title="Lock vault">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span>Lock Vault</span>
          </button>
        </div>

        <!-- Live Global Search Engine -->
        <div class="yt-search-container rv" data-d="2" style="margin:0 0 28px">
          <div class="yt-search-box">
            <svg class="yt-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="text" id="vixenVaultSearch" class="yt-search-input" placeholder="Search scenes, models, channels, performers, titles, or IDs..." spellcheck="false" autocomplete="off" />
            <button type="button" class="yt-search-clear" id="vixenVaultSearchClear" aria-label="Clear search" title="Clear">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>

        <!-- 9 Channels Grid matching standard course card style with provided channel cover images -->
        <div class="courses-grid" id="vixenVaultViewContainer">
          ${channelKeys.map((k, idx) => {
      const ch = channels[k];
      const channelThumb = srcAssetUrl(ch.thumb || `/api/src/vixen_plus/images/${ch.id}.jpg`);
      return `
              <a class="yt-course-card rv" data-d="${idx}" href="/courses/vixen-plus/${getChannelSlug(ch.id)}">
                <div class="yt-course-thumb-stack-wrap">
                  <div class="yt-course-stack-2" aria-hidden="true"></div>
                  <div class="yt-course-stack-1" aria-hidden="true"></div>
                  <div class="yt-course-thumb-box">
                    <img src="${esc(channelThumb)}" alt="${esc(ch.name)}" class="yt-course-thumb-img" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" />
                    <div class="yt-course-overlay-panel vixen-badge">
                      <svg xmlns="http://www.w3.org/2000/svg" height="12" viewBox="0 0 12 12" width="12" focusable="false" aria-hidden="true" style="pointer-events: none; display: inherit; width: 12px; height: 12px;">
                        <path d="M8 7.697a.25.25 0 01.38-.213l2.87 1.766-2.87 1.766a.25.25 0 01-.38-.213V7.697ZM7 9.5H2a.5.5 0 010-1h5v1Zm3-4a.5.5 0 010 1H2a.5.5 0 010-1h8Zm0-3a.5.5 0 010 1H2a.5.5 0 010-1h8Z"></path>
                      </svg>
                      <span class="yt-course-lessons-text">${ch.count} scenes</span>
                    </div>
                  </div>
                </div>
                <div class="yt-course-card-meta">
                  <div class="yt-course-card-title-row">
                    <h3 class="yt-course-card-title">${esc(ch.name)}</h3>
                    <span class="yt-verified-tick" title="Verified Studio" aria-label="Verified">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" class="lucide lucide-check-circle-2">
                        <circle cx="12" cy="12" r="10" fill="#0095f6"/>
                        <path d="m8.5 12.2 2.3 2.3 4.7-4.7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </span>
                  </div>
                  <div class="yt-course-card-sub">View all scenes</div>
                </div>
              </a>
            `;
    }).join('')}
        </div>
      </section>
    `;

    const lockBtn = $('#vixenLockBtn');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => lockVixenVault());
    }

    const searchInp = $('#vixenVaultSearch');
    const searchClear = $('#vixenVaultSearchClear');
    const container = $('#vixenVaultViewContainer');
    const defaultVaultCards = container?.innerHTML || '';

    let searchSeq = 0;

    async function executeGlobalSearch(query) {
      const seq = ++searchSeq;
      query = (query || '').trim();
      if (!query) {
        if (searchClear) searchClear.classList.remove('visible');
        if (container && defaultVaultCards) {
          container.innerHTML = defaultVaultCards;
          attachHoverPreviewEvents(container);
          observeReveals(container);
        }
        return;
      }
      if (searchClear) searchClear.classList.add('visible');
      const allChannelKeys = Object.keys(window.GV_VIXEN_CHANNELS || {});
      try {
        await ensureVixenScenesLoaded(allChannelKeys, { showLoading: true });
      } catch (err) {
        console.warn('[VN Flare] Vixen search chunk load error:', err);
      }
      if (seq !== searchSeq || token !== _vixenNavToken) return;
      const results = window.VixenSearch?.search(query) || { scenes: [], models: [], channels: [], total: 0 };
      renderVixenSearchResults(container, results);
    }

    if (searchInp) {
      let debounce;
      searchInp.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(() => { executeGlobalSearch(searchInp.value); }, 220);
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        if (searchInp) searchInp.value = '';
        executeGlobalSearch('');
      });
    }

    observeReveals(app);
  }

  async function pageVixenChannel(channelKey, page = 1) {
    const token = _vixenNavToken;
    if (!ensureVixenUnlocked()) return;
    await ensureVixenCoreData();
    if (token !== _vixenNavToken) return;

    channelKey = resolveChannelKey(channelKey);
    await ensureVixenScenesLoaded([channelKey], { showLoading: true });
    if (token !== _vixenNavToken) return;

    const channels = window.GV_VIXEN_CHANNELS || {};
    const channel = channels[channelKey] || channels.vixen;
    const allScenes = (window.GV_VIXEN_SCENES && window.GV_VIXEN_SCENES[channelKey]) || [];
    const channelPlaylists = getPlaylistsForChannel(channelKey);
    let currentFilter = '';
    let curPage = page;
    const pageSize = 24;
    let activeTab = 'videos';

    const bannerSvg = srcAssetUrl(channel.svg || `/api/src/vixen_plus/svg/${channel.id.toUpperCase()} LOGO WHITE.svg`);

    app.innerHTML = `
      <section class="section wrap yt-channel-section" style="padding-top:104px;min-height:85vh">
        <!-- Top Breadcrumb Bar -->
        <div class="course-back-bar" style="margin-bottom: 20px;">
          <a class="course-back-link" href="/courses/vixen-plus" title="Return to Channels">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            <span>Channels</span>
          </a>
          <span class="course-back-sep">/</span>
          <span class="course-back-curr">${esc(channel.name)}</span>
        </div>

        <!-- Wide YouTube Channel Banner -->
        <div class="yt-channel-banner-container">
          <div class="yt-channel-banner">
            <img src="${encodeURI(bannerSvg)}" alt="${esc(channel.name)} Banner" class="yt-banner-media" loading="eager" decoding="async" />
            <div class="yt-banner-overlay"></div>
          </div>
        </div>

        <!-- Channel Info Header (YouTube Style: Rounded PFP, Channel Name, Tick Mark, No Extra Info) -->
        <div class="yt-channel-header">
          <div class="yt-channel-pfp-wrapper">
            <img src="${esc(channel.pfp || channel.thumb)}" alt="${esc(channel.name)}" class="yt-channel-pfp" />
          </div>
          <div class="yt-channel-details">
            <div class="yt-channel-title-row">
              <h1 class="yt-channel-title">${esc(channel.name)}</h1>
              <span class="yt-verified-tick" title="Verified Channel" aria-label="Verified">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" class="lucide lucide-check-circle-2">
                  <circle cx="12" cy="12" r="10" fill="#0095f6"/>
                  <path d="m8.5 12.2 2.3 2.3 4.7-4.7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
            </div>
          </div>
        </div>

        <!-- YouTube Channel Navigation Tabs: Videos & Playlists only -->
        <div class="yt-channel-tabs-bar">
          <div class="yt-channel-tabs" role="tablist">
            <button type="button" role="tab" class="yt-tab-btn active" id="ytTabVideos" aria-selected="true" data-tab="videos">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play-square">
                <rect width="18" height="18" x="3" y="3" rx="2"/>
                <path d="m10 8 6 4-6 4V8z"/>
              </svg>
              <span>Videos</span>
              <span class="yt-tab-indicator"></span>
            </button>
            <button type="button" role="tab" class="yt-tab-btn" id="ytTabPlaylists" aria-selected="false" data-tab="playlists">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list-video">
                <path d="M12 12H3"/>
                <path d="M16 6H3"/>
                <path d="M12 18H3"/>
                <path d="m16 12 5 3-5 3v-6Z"/>
              </svg>
              <span>Playlists</span>
              <span class="yt-tab-indicator"></span>
            </button>
          </div>
        </div>

        <!-- Channel Search Bar (Shared between Videos and Playlists tabs) -->
        <div class="yt-search-container" style="margin-top:20px;margin-bottom:24px">
          <div class="yt-search-box">
            <svg class="yt-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="text" id="vixenChannelSearch" class="yt-search-input" placeholder="Search videos in ${esc(channel.name)}..." spellcheck="false" autocomplete="off" />
            <button type="button" class="yt-search-clear" id="vixenChannelSearchClear" aria-label="Clear search" title="Clear">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>

        <!-- Tab Content: Videos View -->
        <div class="yt-tab-content active" id="ytVideosView">
          <!-- Paginated Scenes Grid in Polished Landscape Cards -->
          <div class="courses-grid" id="vixenSceneGrid"></div>

          <!-- Pagination Controls -->
          <div class="vixen-pagination" id="vixenPagination"></div>
        </div>

        <!-- Tab Content: Playlists View (Rich YT-Style Grid or Empty State) -->
        <div class="yt-tab-content" id="ytPlaylistsView" style="display:none">
          <div class="courses-grid yt-playlists-grid" id="vixenPlaylistGrid" style="${channelPlaylists.length === 0 ? 'display:none;' : ''}">
            ${channelPlaylists.map((pl, idx) => renderPlaylistCardHtml(pl, idx)).join('')}
          </div>
          <div class="yt-empty-playlists-container" id="vixenPlaylistEmpty" style="${channelPlaylists.length === 0 ? '' : 'display:none;'}">
            <div class="yt-empty-playlists-box">
              <div class="yt-empty-icon-circle">
                <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list-video">
                  <path d="M12 12H3"/>
                  <path d="M16 6H3"/>
                  <path d="M12 18H3"/>
                  <path d="m16 12 5 3-5 3v-6Z"/>
                </svg>
              </div>
              <h2 class="yt-empty-title">This channel has no playlists</h2>
              <p class="yt-empty-desc">Playlists created for ${esc(channel.name)} will appear here once published.</p>
            </div>
          </div>
        </div>
      </section>
    `;

    const lockBtn = $('#vixenLockBtn');
    if (lockBtn) lockBtn.addEventListener('click', () => lockVixenVault());

    const tabVideosBtn = $('#ytTabVideos');
    const tabPlaylistsBtn = $('#ytTabPlaylists');
    const videosView = $('#ytVideosView');
    const playlistsView = $('#ytPlaylistsView');
    const gridEl = $('#vixenSceneGrid');
    const plGrid = $('#vixenPlaylistGrid');
    const plEmpty = $('#vixenPlaylistEmpty');
    const pagEl = $('#vixenPagination');
    const sInp = $('#vixenChannelSearch');
    const sClr = $('#vixenChannelSearchClear');

    function renderPlaylists() {
      if (!plGrid) return;
      const q = (currentFilter || '').trim().toLowerCase();
      const filtered = q
        ? channelPlaylists.filter(pl => pl.title.toLowerCase().includes(q))
        : channelPlaylists;

      if (filtered.length === 0) {
        plGrid.style.display = 'none';
        if (plEmpty) {
          plEmpty.style.display = 'block';
          const titleEl = plEmpty.querySelector('.yt-empty-title');
          const descEl = plEmpty.querySelector('.yt-empty-desc');
          if (q) {
            if (titleEl) titleEl.textContent = 'No playlists found';
            if (descEl) descEl.textContent = `No playlists found matching "${esc(currentFilter)}".`;
          } else {
            if (titleEl) titleEl.textContent = 'This channel has no playlists';
            if (descEl) descEl.textContent = `Playlists created for ${esc(channel.name)} will appear here once published.`;
          }
        }
      } else {
        if (plEmpty) plEmpty.style.display = 'none';
        plGrid.style.display = '';
        plGrid.innerHTML = filtered.map((pl, idx) => renderPlaylistCardHtml(pl, idx)).join('');
        observeReveals(plGrid);
      }
    }

    function switchChannelTab(target) {
      if (target === activeTab) return;
      activeTab = target;

      if (target === 'videos') {
        tabVideosBtn.classList.add('active');
        tabVideosBtn.setAttribute('aria-selected', 'true');
        tabPlaylistsBtn.classList.remove('active');
        tabPlaylistsBtn.setAttribute('aria-selected', 'false');

        playlistsView.style.display = 'none';
        videosView.style.display = 'block';
        videosView.classList.remove('active');
        void videosView.offsetWidth;
        videosView.classList.add('active');

        if (sInp) sInp.placeholder = `Search videos in ${channel.name}...`;
        renderGrid(1);
        attachHoverPreviewEvents(gridEl);
      } else {
        tabPlaylistsBtn.classList.add('active');
        tabPlaylistsBtn.setAttribute('aria-selected', 'true');
        tabVideosBtn.classList.remove('active');
        tabVideosBtn.setAttribute('aria-selected', 'false');

        videosView.style.display = 'none';
        playlistsView.style.display = 'block';
        playlistsView.classList.remove('active');
        void playlistsView.offsetWidth;
        playlistsView.classList.add('active');

        if (sInp) sInp.placeholder = `Search playlists in ${channel.name}...`;
        renderPlaylists();
        observeReveals(playlistsView);
      }
    }

    if (tabVideosBtn) tabVideosBtn.addEventListener('click', () => switchChannelTab('videos'));
    if (tabPlaylistsBtn) tabPlaylistsBtn.addEventListener('click', () => switchChannelTab('playlists'));

    function renderGrid(pageNum) {
      const filtered = currentFilter && window.VixenSearch
        ? window.VixenSearch.search(currentFilter, { channel: channelKey, sceneLimit: allScenes.length }).scenes.map(result => result.scene)
        : currentFilter
          ? allScenes.filter(s => `${s.t} ${s.slug} ${s.p} ${s.id} ${s.d}`.toLowerCase().includes(currentFilter.toLowerCase()))
          : allScenes;

      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      curPage = Math.min(Math.max(1, pageNum), totalPages);
      const startIdx = (curPage - 1) * pageSize;
      const pageScenes = filtered.slice(startIdx, startIdx + pageSize);

      if (pageScenes.length === 0) {
        gridEl.innerHTML = `
          <div style="grid-column: 1 / -1; padding:60px 20px;text-align:center;color:#888888">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search" style="margin-bottom:12px;opacity:0.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <h3 style="font-size:18px;color:#fff;margin:0 0 6px">No videos found</h3>
            <p style="font-size:13px;margin:0">No videos found matching "${esc(currentFilter)}".</p>
          </div>
        `;
      } else {
        gridEl.innerHTML = pageScenes.map(s => renderSceneCardHtml(s, channel)).join('');
      }

      attachHoverPreviewEvents(gridEl);

      if (totalPages > 1) {
        pagEl.style.display = 'flex';
        pagEl.innerHTML = `
          <button class="vixen-page-btn" data-page="${curPage - 1}" ${curPage === 1 ? 'disabled' : ''}>← Previous</button>
          ${generatePaginationPills(curPage, totalPages)}
          <button class="vixen-page-btn" data-page="${curPage + 1}" ${curPage === totalPages ? 'disabled' : ''}>Next →</button>
        `;
      } else {
        pagEl.style.display = 'none';
        pagEl.innerHTML = '';
      }

      observeReveals(gridEl);
    }

    if (sInp) {
      let deb;
      sInp.addEventListener('input', () => {
        currentFilter = sInp.value.trim();
        if (sClr) sClr.classList.toggle('visible', currentFilter.length > 0);
        clearTimeout(deb);
        deb = setTimeout(() => {
          if (activeTab === 'videos') {
            renderGrid(1);
          } else {
            renderPlaylists();
          }
        }, 120);
      });
    }

    if (sClr) {
      sClr.addEventListener('click', () => {
        if (sInp) {
          sInp.value = '';
          sInp.focus();
        }
        currentFilter = '';
        sClr.classList.remove('visible');
        if (activeTab === 'videos') {
          renderGrid(1);
        } else {
          renderPlaylists();
        }
      });
    }

    if (pagEl) {
      pagEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.vixen-page-btn');
        if (btn && !btn.disabled) {
          const targetP = parseInt(btn.dataset.page, 10);
          if (targetP && targetP !== curPage) {
            renderGrid(targetP);
            window.scrollTo({ top: 120, behavior: 'smooth' });
          }
        }
      });
    }

    renderGrid(page);
    observeReveals(app);
  }

  function generatePaginationPills(curr, total) {
    const pills = [];
    const maxVisible = 5;
    let start = Math.max(1, curr - Math.floor(maxVisible / 2));
    let end = Math.min(total, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    if (start > 1) {
      pills.push(`<button class="vixen-page-btn" data-page="1">1</button>`);
      if (start > 2) pills.push(`<span style="color:var(--on-surface-variant);padding:0 4px">…</span>`);
    }

    for (let i = start; i <= end; i++) {
      pills.push(`<button class="vixen-page-btn ${i === curr ? 'active' : ''}" data-page="${i}">${i}</button>`);
    }

    if (end < total) {
      if (end < total - 1) pills.push(`<span style="color:var(--on-surface-variant);padding:0 4px">…</span>`);
      pills.push(`<button class="vixen-page-btn" data-page="${total}">${total}</button>`);
    }

    return pills.join('');
  }

  async function pageVixenModel(modelName, page = 1) {
    const token = _vixenNavToken;
    if (!ensureVixenUnlocked()) return;
    await ensureVixenCoreData();
    if (token !== _vixenNavToken) return;

    modelName = decodeURIComponent(modelName || '').trim();
    const channels = window.GV_VIXEN_CHANNELS || {};
    await ensureVixenScenesLoaded(Object.keys(channels), { showLoading: true });
    if (token !== _vixenNavToken) return;

    const allModelScenes = getScenesByModel(modelName);
    let currentFilter = '';
    const pageSize = 24;
    let curPage = page;
    const pfpUrl = getPerformerPfp(modelName);

    app.innerHTML = `
      <section class="section wrap" style="padding-top:112px;min-height:85vh">
        <!-- Top Breadcrumb Bar -->
        <div class="course-back-bar" style="margin-bottom: 20px;">
          <a class="course-back-link" href="/courses/vixen-plus" title="Return to Channels">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            <span>Channels</span>
          </a>
          <span class="course-back-sep">/</span>
          <span class="course-back-curr">${esc(modelName || 'Performer')}</span>
        </div>

        <!-- Model Header Strip (YouTube / Instagram High-End Polish Style with Rounded PFP & Verified Tick) -->
        <div class="vixen-performer-header">
          <div class="vixen-performer-avatar-wrap" title="${esc(modelName)}">
            ${pfpUrl ? `
              <img src="${esc(pfpUrl)}" alt="${esc(modelName)}" class="vixen-performer-avatar" loading="eager" decoding="async" data-fallback-class="vixen-performer-avatar-fallback" data-fallback-tag="div" data-fallback-initial="${esc((modelName[0] || 'P').toUpperCase())}" />
            ` : `
              <div class="vixen-performer-avatar-fallback">${esc((modelName[0] || 'P').toUpperCase())}</div>
            `}
          </div>
          <div class="vixen-performer-info">
            <div class="vixen-performer-title-row">
              <h1 class="vixen-performer-name rv" data-d="1">${esc(modelName || 'Performer')}</h1>
              <span class="ig-verified-badge" title="Verified Performer" aria-label="Verified">
                <svg viewBox="0 0 40 40" width="18" height="18" fill="#0095f6">
                  <path d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z" fill-rule="evenodd"></path>
                </svg>
              </span>
            </div>
          </div>
        </div>

        <!-- Model Search Bar (Shared YouTube-style Channel Search Box) -->
        <div class="yt-search-container" style="max-width:540px;margin:16px 0 24px">
          <div class="yt-search-box">
            <svg class="yt-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="text" id="vixenModelSearch" class="yt-search-input" placeholder="Search scenes by title, channel, date, or ID..." spellcheck="false" autocomplete="off" />
            <button type="button" class="yt-search-clear" id="vixenModelSearchClear" aria-label="Clear search" title="Clear">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>

        <!-- Paginated Scenes Grid in Polished Landscape Cards matching normal channel pages -->
        <div class="courses-grid" id="vixenModelGrid"></div>

        <!-- Pagination Controls -->
        <div class="vixen-pagination" id="vixenModelPagination"></div>
      </section>
    `;

    const lockBtn = $('#vixenLockBtn');
    if (lockBtn) lockBtn.addEventListener('click', () => lockVixenVault());

    const gridEl = $('#vixenModelGrid');
    const pagEl = $('#vixenModelPagination');
    const sInp = $('#vixenModelSearch');
    const sClr = $('#vixenModelSearchClear');
    const countEl = $('#vixenModelCount');

    function renderModelGrid(pageNum) {
      const filtered = currentFilter && window.VixenSearch
        ? window.VixenSearch.search(currentFilter, { model: modelName, sceneLimit: allModelScenes.length }).scenes.map(result => result.scene)
        : currentFilter
          ? allModelScenes.filter(s => `${s.t} ${s.slug} ${s.p} ${s.id} ${s.d} ${(channels[s.c] || {}).name || ''}`.toLowerCase().includes(currentFilter.toLowerCase()))
          : allModelScenes;

      if (countEl) countEl.textContent = `${filtered.length} Scenes`;

      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      curPage = Math.min(Math.max(1, pageNum), totalPages);
      const startIdx = (curPage - 1) * pageSize;
      const pageScenes = filtered.slice(startIdx, startIdx + pageSize);

      if (pageScenes.length === 0) {
        gridEl.innerHTML = `
          <div style="grid-column: 1 / -1; padding:60px 20px;text-align:center;color:var(--on-surface-variant)">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:12px;opacity:0.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <h3 style="font-size:18px;color:#fff;margin:0 0 6px">No scenes found</h3>
            <p style="font-size:13px;margin:0">No scenes found for "${esc(modelName)}" matching "${esc(currentFilter)}".</p>
          </div>
        `;
      } else {
        gridEl.innerHTML = pageScenes.map(s => renderSceneCardHtml(s, channels[s.c])).join('');
      }

      attachHoverPreviewEvents(gridEl);

      if (totalPages > 1) {
        pagEl.style.display = 'flex';
        pagEl.innerHTML = `
          <button class="vixen-page-btn" data-page="${curPage - 1}" ${curPage === 1 ? 'disabled' : ''}>← Previous</button>
          ${generatePaginationPills(curPage, totalPages)}
          <button class="vixen-page-btn" data-page="${curPage + 1}" ${curPage === totalPages ? 'disabled' : ''}>Next →</button>
        `;
      } else {
        pagEl.style.display = 'none';
        pagEl.innerHTML = '';
      }

      observeReveals(gridEl);
    }

    if (sInp) {
      let deb;
      sInp.addEventListener('input', () => {
        currentFilter = sInp.value.trim();
        if (sClr) sClr.classList.toggle('visible', currentFilter.length > 0);
        clearTimeout(deb);
        deb = setTimeout(() => {
          renderModelGrid(1);
        }, 120);
      });
    }

    if (sClr) {
      sClr.addEventListener('click', () => {
        if (sInp) {
          sInp.value = '';
          sInp.focus();
        }
        currentFilter = '';
        sClr.classList.remove('visible');
        renderModelGrid(1);
      });
    }

    if (pagEl) {
      pagEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.vixen-page-btn');
        if (btn && !btn.disabled) {
          const targetP = parseInt(btn.dataset.page, 10);
          if (targetP && targetP !== curPage) {
            renderModelGrid(targetP);
            window.scrollTo({ top: 120, behavior: 'smooth' });
          }
        }
      });
    }

    renderModelGrid(page);
    observeReveals(app);
  }

  function renderAvatarStackItems(collabs) {
    if (!collabs || collabs.length === 0) return '';
    if (collabs.length === 2) {
      return `
        <div class="yt-avatar-stack-item" style="top:0;left:0;width:24px;height:24px;z-index:2;">
          <img src="${esc(collabs[0].pfp)}" alt="${esc(collabs[0].name)}" />
        </div>
        <div class="yt-avatar-stack-item" style="bottom:0;right:0;width:24px;height:24px;z-index:1;">
          <img src="${esc(collabs[1].pfp)}" alt="${esc(collabs[1].name)}" />
        </div>
      `;
    }
    // 3 or more collaborators: triangle cluster matching YouTube layout
    return `
      <div class="yt-avatar-stack-item" style="bottom:0;right:0;width:21px;height:21px;z-index:1;">
        <img src="${esc(collabs[2].pfp)}" alt="${esc(collabs[2].name)}" />
      </div>
      <div class="yt-avatar-stack-item" style="bottom:0;left:0;width:21px;height:21px;z-index:2;">
        <img src="${esc(collabs[1].pfp)}" alt="${esc(collabs[1].name)}" />
      </div>
      <div class="yt-avatar-stack-item" style="top:0;left:50%;transform:translateX(-50%);width:21px;height:21px;z-index:3;">
        <img src="${esc(collabs[0].pfp)}" alt="${esc(collabs[0].name)}" />
      </div>
    `;
  }

  async function pageVixenScene(channelKey, sceneId) {
    const token = _vixenNavToken;
    if (!ensureVixenUnlocked()) return;
    await ensureVixenCoreData();
    if (token !== _vixenNavToken) return;

    channelKey = resolveChannelKey(channelKey);
    await ensureVixenScenesLoaded([channelKey], { showLoading: true });
    if (token !== _vixenNavToken) return;

    const channels = window.GV_VIXEN_CHANNELS || {};
    const channel = channels[channelKey] || channels.vixen;
    const allScenes = (window.GV_VIXEN_SCENES && window.GV_VIXEN_SCENES[channelKey]) || [];
    const scene = allScenes.find(s => s.id === sceneId) || allScenes[0];

    if (!scene) {
      return pageVixenChannel(channelKey);
    }

    let activeStream = scene.hls || scene.tr;
    let streamMode = scene.hls ? 'full' : 'trailer';

    const performers = (scene.p || '')
      .split(/[,&]/)
      .map(p => p.trim())
      .filter(Boolean);

    let recommended = (window.VixenAutoplay && typeof window.VixenAutoplay.getRecommendedScenes === 'function')
      ? window.VixenAutoplay.getRecommendedScenes(scene, allScenes, channelKey)
      : allScenes.filter(s => s.id !== scene.id);

    const listParam = new URLSearchParams(location.search).get('list');
    const activePlaylist = getPlaylistForScene(scene.id, listParam);
    const seriesPlaylist = activePlaylist || getPlaylistForScene(scene.id);
    const allVixenChannels = window.GV_VIXEN_CHANNELS || {};
    const allVixenScenes = window.GV_VIXEN_SCENES || {};
    const currentChKey = resolveChannelKey(channel.id);

    let collaborators = null;
    if (seriesPlaylist && Array.isArray(seriesPlaylist.channels) && seriesPlaylist.channels.length > 1) {
      const list = seriesPlaylist.channels.map(cKey => {
        const norm = resolveChannelKey(cKey);
        const cObj = allVixenChannels[norm] || {};
        return {
          key: norm,
          slug: getChannelSlug(norm),
          name: cObj.name || cKey,
          pfp: cObj.pfp || cObj.thumb || cObj.svg || '',
          scenesCount: (allVixenScenes[norm] && allVixenScenes[norm].length) || cObj.count || 0
        };
      });

      // Ensure currently viewed channel is primary (first)
      list.sort((a, b) => {
        if (a.key === currentChKey) return -1;
        if (b.key === currentChKey) return 1;
        return 0;
      });

      collaborators = list;
    }

    const officialPoster = srcAssetUrl(scene.th || channel.svg || '');

    const savedTheatre = (function() {
      try { return localStorage.getItem('gv_theatre_mode') === 'true'; } catch (e) { return false; }
    })();
    if (savedTheatre) {
      document.body.classList.add('theatre-mode-active');
    }

    app.innerHTML = `
      <style id="vixen-theatre-styles">
        .vixen-detail-wrap { width:96%!important; max-width:1760px!important; margin:0 auto!important; padding:104px 20px 48px!important; box-sizing:border-box; }
        .vixen-scene-main { display:flex!important; flex-direction:row!important; gap:20px!important; width:100%!important; align-items:flex-start!important; margin-top:0!important; }
        .vixen-player-col { flex:1!important; min-width:0!important; margin-top:0!important; }
        .vixen-player-col .course-player-wrap { position:relative!important; width:100%!important; max-width:min(100%, calc(min(64vh, 660px) * 16 / 9))!important; aspect-ratio:16/9!important; margin:0 auto!important; border-radius:12px!important; overflow:hidden!important; box-shadow:0 12px 36px rgba(0,0,0,0.8)!important; }
        .vixen-upnext-overlay { position:absolute!important; top:50%!important; left:50%!important; transform:translate(-50%,-50%)!important; bottom:auto!important; right:auto!important; z-index:99999!important; pointer-events:auto!important; }
        .vixen-recom-sidebar { width:clamp(290px, 28vw, 380px)!important; min-width:280px!important; max-width:400px!important; flex-shrink:0!important; display:flex!important; flex-direction:column!important; margin-top:0!important; padding:0!important; background:transparent!important; border:none!important; }
        .vixen-recom-scroll { display:flex!important; flex-direction:column!important; gap:6px!important; overflow-y:auto!important; overflow-x:hidden!important; max-height:520px!important; padding-right:6px!important; scrollbar-width:thin!important; }
        .vixen-recom-scroll::-webkit-scrollbar { width:4px; }
        .vixen-recom-scroll::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.18); border-radius:6px; }
        .vixen-recom-item { display:flex!important; flex-direction:row!important; align-items:center!important; gap:10px!important; padding:6px 8px!important; border-radius:8px!important; text-decoration:none!important; background:transparent!important; border:1px solid transparent!important; transition:all 0.2s cubic-bezier(0.16,1,0.3,1)!important; box-sizing:border-box!important; }
        .vixen-recom-item:hover { background:rgba(255,255,255,0.05)!important; border-color:rgba(255,255,255,0.08)!important; transform:none!important; }
        .vixen-recom-item.active { background:rgba(255,255,255,0.08)!important; border-color:rgba(255,255,255,0.18)!important; }
        .vixen-model-link { color:var(--on-surface-variant); cursor:pointer; text-decoration:none; position:relative; z-index:5; }
        .vixen-model-link:hover { color:#fff!important; text-decoration:underline!important; }
        .vixen-recom-thumb { position:relative!important; width:114px!important; min-width:114px!important; max-width:114px!important; height:64px!important; border-radius:6px!important; overflow:hidden!important; flex-shrink:0!important; background:#000!important; box-shadow:0 2px 8px rgba(0,0,0,0.5)!important; display:block!important; }
        .vixen-recom-thumb .vixen-recom-img { position:absolute!important; inset:0!important; width:100%!important; height:100%!important; object-fit:cover!important; z-index:2!important; opacity:1!important; display:block!important; transition:opacity 0.3s cubic-bezier(0.16,1,0.3,1)!important; }
        .vixen-recom-thumb .vixen-recom-img.is-hidden { display:none!important; opacity:0!important; }
        .vixen-recom-svg-bg { position:absolute!important; inset:0!important; display:flex!important; align-items:center!important; justify-content:center!important; background:#000!important; padding:6px 10px!important; box-sizing:border-box!important; z-index:1!important; pointer-events:none!important; }
        .vixen-recom-svg-bg img, .vixen-svg-bg img, .vixen-fallback-svg, .vixen-recom-thumb img[src*=".svg"], .vixen-recom-thumb img[src*="svg/"], img.is-svg-logo { width:100%!important; height:100%!important; max-width:100%!important; max-height:100%!important; object-fit:contain!important; display:block!important; margin:auto!important; }
        .vixen-recom-thumb .vixen-card-video { position:absolute!important; inset:0!important; width:100%!important; height:100%!important; object-fit:cover!important; z-index:4!important; opacity:0!important; transition:opacity 0.25s ease!important; pointer-events:none!important; background:#000!important; }
        .vixen-recom-thumb .vixen-card-video.playing { opacity:1!important; }
        .vixen-recom-duration-pill { position:absolute!important; bottom:4px!important; right:4px!important; background:rgba(0,0,0,0.85)!important; backdrop-filter:blur(4px)!important; -webkit-backdrop-filter:blur(4px)!important; padding:2px 5px!important; border-radius:4px!important; font-size:10px!important; font-weight:600!important; color:#fff!important; line-height:1.1!important; letter-spacing:0.2px!important; z-index:2!important; pointer-events:none!important; border:1px solid rgba(255,255,255,0.14)!important; box-shadow:0 1px 4px rgba(0,0,0,0.6)!important; transition:opacity 0.2s ease, visibility 0.2s ease!important; }
        .vixen-recom-item.is-preview-playing .duration-badge,
        .vixen-recom-item.is-preview-playing .vixen-recom-duration-pill,
        .vixen-recom-item:has(.vixen-card-video.playing) .duration-badge,
        .vixen-recom-item:has(.vixen-card-video.playing) .vixen-recom-duration-pill,
        .vixen-recom-thumb:has(.vixen-card-video.playing) .duration-badge,
        .vixen-recom-thumb:has(.vixen-card-video.playing) .vixen-recom-duration-pill,
        .vixen-card-video.playing ~ .duration-badge,
        .vixen-card-video.playing ~ .vixen-recom-duration-pill { opacity:0!important; visibility:hidden!important; pointer-events:none!important; }
        .vixen-models-row { display:flex!important; align-items:flex-start!important; gap:10px!important; margin-top:8px!important; }
        .vixen-models-label { font-size:12px!important; font-weight:600!important; color:var(--on-surface-variant)!important; line-height:26px!important; flex-shrink:0!important; user-select:none!important; }
        .vixen-models-tags { display:flex!important; flex-wrap:wrap!important; align-items:center!important; gap:6px!important; flex:1!important; }
        
        /* Tablet & split-screen tab breakpoint (<= 960px) */
        @media (max-width: 960px) {
          .vixen-detail-wrap { width:100%!important; padding:96px 16px 36px!important; }
          .vixen-scene-main { flex-direction:column!important; gap:16px!important; }
          .vixen-player-col { width:100%!important; min-width:0!important; }
          .vixen-player-col .course-player-wrap { max-height:min(55vh, 480px)!important; }
          .vixen-recom-sidebar { width:100%!important; min-width:0!important; max-width:100%!important; margin-top:10px!important; }
          .vixen-recom-scroll { max-height:380px!important; }
          .vixen-recom-thumb { width:104px!important; min-width:104px!important; max-width:104px!important; height:58px!important; }
          .vixen-photoset-engine-wrap { margin:32px auto 0 auto!important; padding-top:20px!important; }
        }

        /* Compact mobile breakpoint (<= 640px) */
        @media (max-width: 640px) {
          .vixen-detail-wrap { padding:82px 12px 24px!important; }
          .vixen-scene-dock { padding:6px 0 10px!important; gap:6px!important; }
          .vixen-channel-row { gap:8px!important; padding:4px 0 8px!important; }
          .vixen-recom-scroll { max-height:340px!important; }
          .vixen-recom-thumb { width:96px!important; min-width:96px!important; max-width:96px!important; height:54px!important; }
        }

        /* PC Theatre Mode (>= 961px) */
        @media (min-width: 961px) {
          body.theatre-mode-active .vixen-detail-wrap,
          .vixen-detail-wrap.theatre-mode-active {
            width: 98% !important;
            max-width: 1840px !important;
            padding-top: 96px !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
          }

          body.theatre-mode-active .vixen-scene-main,
          .vixen-scene-main.theatre-mode-active {
            display: grid !important;
            grid-template-columns: minmax(0, 1fr) clamp(300px, 28vw, 380px) !important;
            grid-template-areas:
              "player player"
              "dock   recom" !important;
            gap: 24px 20px !important;
            width: 100% !important;
            align-items: start !important;
          }

          body.theatre-mode-active .vixen-player-col,
          .vixen-scene-main.theatre-mode-active .vixen-player-col {
            display: contents !important;
          }

          body.theatre-mode-active .vixen-player-col .course-player-wrap,
          .vixen-scene-main.theatre-mode-active .course-player-wrap {
            grid-area: player !important;
            position: relative !important;
            width: 100% !important;
            max-width: 100% !important;
            height: min(78vh, 840px) !important;
            max-height: min(78vh, 840px) !important;
            aspect-ratio: auto !important;
            border-radius: 14px !important;
            overflow: hidden !important;
            box-shadow: 0 16px 48px rgba(0, 0, 0, 0.9) !important;
            margin: 0 !important;
            background: #000 !important;
          }

          body.theatre-mode-active .course-player-frame,
          .vixen-scene-main.theatre-mode-active .course-player-frame {
            width: 100% !important;
            height: 100% !important;
            display: block !important;
          }

          body.theatre-mode-active .vixen-scene-dock,
          .vixen-scene-main.theatre-mode-active .vixen-scene-dock {
            grid-area: dock !important;
            min-width: 0 !important;
            width: 100% !important;
            margin-top: 0 !important;
          }

          body.theatre-mode-active .vixen-recom-sidebar,
          .vixen-scene-main.theatre-mode-active .vixen-recom-sidebar {
            grid-area: recom !important;
            width: 100% !important;
            min-width: 0 !important;
            max-width: 100% !important;
            height: auto !important;
            margin-top: 0 !important;
            align-self: start !important;
          }

          body.theatre-mode-active .vixen-recom-scroll,
          .vixen-scene-main.theatre-mode-active .vixen-recom-scroll {
            max-height: 640px !important;
            overflow-y: auto !important;
          }
        }
      </style>
      <section class="section vixen-detail-wrap ${savedTheatre ? 'theatre-mode-active' : ''}">
        <!-- Top Breadcrumb Bar -->
        <div class="course-back-bar" style="margin-bottom: 20px;">
          <a class="course-back-link" href="/courses/vixen-plus/${getChannelSlug(channel.id)}" title="Return to ${esc(channel.name)}">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            <span>${esc(channel.name)}</span>
          </a>
          <span class="course-back-sep">/</span>
          <span class="course-back-curr">${esc(scene.t)}</span>
        </div>

        <!-- YouTube Theatre 2-Column Layout (Top-Aligned Flush) -->
        <div class="vixen-scene-main ${savedTheatre ? 'theatre-mode-active' : ''}" id="courseMain">
          <!-- Left Column: Video Player & Details -->
          <div class="course-player-col vixen-player-col">
            <div class="course-player-wrap" style="margin-top:0">
              <iframe id="vixenPlayerIframe" class="course-player-frame" src="./aether-player/player.html?src=${encodeURIComponent(activeStream)}&poster=${encodeURIComponent(officialPoster)}&autoplay=true&volume=0.3&vixen=1&theater=${savedTheatre ? '1' : '0'}" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe>
            </div>

            <div class="course-dock vixen-scene-dock">
              <!-- Title -->
              <h1 class="vixen-scene-title" style="font-size:clamp(18px,2.5vw,26px);font-weight:700;margin:0 0 2px;color:#fff;line-height:1.3">${esc(scene.t)}</h1>

              <!-- Channel Row with PFP & Stream Selector -->
              <div class="vixen-channel-row" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:6px 0 10px;border-bottom:1px solid rgba(255,255,255,0.08)">
                ${collaborators ? `
                  <div class="yt-video-owner-renderer yt-collab-owner" style="display:flex;align-items:center;gap:12px">
                    <div id="avatarStackCollab" class="yt-avatar-stack-container" role="button" tabindex="0" title="Collaboration channels (${collaborators.map(c => esc(c.name)).join(', ')})">
                      <div class="yt-avatar-stack-view-model" aria-label="Collaboration channels">
                        <div class="ytAvatarStackViewModelAvatars">
                          <div class="yt-avatar-stack-canvas">
                            ${renderAvatarStackItems(collaborators)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="yt-owner-meta-col">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                        <a href="/courses/vixen-plus/${esc(collaborators[0].slug)}" class="yt-owner-primary-link" style="font-weight:700;font-size:14.5px;color:#fff;text-decoration:none">${esc(collaborators[0].name)}</a>
                        <span class="yt-verified-tick" title="Verified Studio" aria-label="Verified">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" class="lucide lucide-check-circle-2">
                            <circle cx="12" cy="12" r="10" fill="#0095f6"/>
                            <path d="m8.5 12.2 2.3 2.3 4.7-4.7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </span>
                        <button type="button" class="yt-collab-more-trigger" id="openCollabModalBtn" aria-label="View all collaborators">and ${collaborators.length - 1} more</button>
                      </div>
                      <span style="font-size:11.5px;color:rgba(255,255,255,0.6)">${esc(formatVixenDate(scene.d))}</span>
                    </div>
                  </div>
                ` : `
                  <div style="display:flex;align-items:center;gap:12px">
                    <a href="/courses/vixen-plus/${getChannelSlug(channel.id)}" style="display:flex;align-items:center;gap:12px;text-decoration:none">
                      <div class="yt-scene-pfp-wrapper" title="${esc(channel.name)}">
                        <img src="${esc(channel.pfp || channel.thumb)}" alt="${esc(channel.name)}" class="yt-scene-pfp" />
                      </div>
                      <div>
                        <div style="display:flex;align-items:center;gap:6px">
                          <span style="font-weight:700;font-size:14.5px;color:#fff">${esc(channel.name)}</span>
                          <span class="yt-verified-tick" title="Verified Studio" aria-label="Verified">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" class="lucide lucide-check-circle-2">
                              <circle cx="12" cy="12" r="10" fill="#0095f6"/>
                              <path d="m8.5 12.2 2.3 2.3 4.7-4.7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                          </span>
                        </div>
                        <span style="font-size:11.5px;color:rgba(255,255,255,0.6)">${esc(formatVixenDate(scene.d))}</span>
                      </div>
                    </a>
                  </div>
                `}

                <!-- Stream Mode Switcher & Navigation Actions -->
                <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px">
                  ${scene.hls ? `
                    <button type="button" class="vixen-action-btn ${streamMode === 'full' ? 'active' : ''}" id="vixenSwitchFull">
                      <span>Scene</span>
                    </button>
                  ` : ''}
                  ${scene.tr ? `
                    <button type="button" class="vixen-action-btn ${streamMode === 'trailer' ? 'active' : ''}" id="vixenSwitchTrailer">
                      <span>Trailer</span>
                    </button>
                  ` : ''}
                  ${scene.ph && scene.ph.length > 0 ? `
                    <button type="button" id="vixenScrollToPhotoset" class="vixen-action-btn" title="View Photoset (${scene.ph.length} photos)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                      <span>Photos (${scene.ph.length})</span>
                    </button>
                  ` : ''}
                  ${scene.link ? `
                    <a href="${esc(scene.link)}" target="_blank" rel="noopener noreferrer" class="vixen-action-btn" title="Official Scene Page">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                      <span>Official</span>
                    </a>
                  ` : ''}
                </div>
              </div>

              <!-- Performers Tags with High-End Rounded PFP, Name & Verified Tick Mark -->
              ${performers.length > 0 ? `
                <div class="vixen-models-row">
                  <span class="vixen-models-label">Models:</span>
                  <div class="vixen-models-tags">
                    ${performers.map(p => {
                      const pfp = getPerformerPfp(p);
                      return `
                        <a href="/courses/vixen-plus/model/${encodeURIComponent(p)}" class="vixen-model-pill" title="View ${esc(p)}'s filmography">
                          <span class="vixen-model-pill-avatar-wrap">
                            ${pfp ? `
                              <img src="${esc(pfp)}" alt="${esc(p)}" class="vixen-model-pill-avatar" loading="lazy" decoding="async" data-fallback-class="vixen-model-pill-avatar-fallback" data-fallback-tag="span" data-fallback-initial="${esc((p[0] || 'P').toUpperCase())}" />
                            ` : `
                              <span class="vixen-model-pill-avatar-fallback">${esc((p[0] || 'P').toUpperCase())}</span>
                            `}
                          </span>
                          <span class="vixen-model-pill-name">${esc(p)}</span>
                          <span class="vixen-model-pill-tick" title="Verified Performer" aria-label="Verified">
                            <svg viewBox="0 0 40 40" width="11" height="11" fill="#0095f6">
                              <path d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z" fill-rule="evenodd"></path>
                            </svg>
                          </span>
                        </a>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Right Column: Seamless Top-Aligned Playlist Panel OR Recommended Videos -->
          <div class="vixen-recom-sidebar" id="vixenRecomShelf">
            ${activePlaylist ? renderVixenPlaylistPanelHtml(activePlaylist, scene.id) : `
              <div class="vixen-recom-scroll" id="vixenRecomList">
                ${renderRecommendedListHtml(recommended, scene.id, channel)}
              </div>
            `}
          </div>
        </div>

        <!-- Full-Width Photoset Slide Previewer Engine (Wide, Unrestricted Area Below Player & Recom) -->
        ${scene.ph && scene.ph.length > 0 ? `
          <div class="vixen-photoset-engine-wrap" style="width:100%;max-width:1440px;margin:44px auto 0 auto;padding-top:28px;border-top:1px solid rgba(255,255,255,0.08);overflow:visible;">
            <div id="vixenPhotosetPreview" style="width:100%;overflow:visible;"></div>
          </div>
        ` : ''}

        <!-- Collaborators Dialog Popup (YouTube Native Spec) -->
        ${collaborators ? `
          <div class="yt-dialog-overlay" id="ytCollabDialogOverlay" aria-hidden="true">
            <div class="yt-dialog-backdrop" id="ytCollabDialogBackdrop"></div>
            <div class="yt-dialog-view-model" role="dialog" aria-modal="true" aria-labelledby="ytCollabDialogTitle">
              <div class="yt-dialog-header">
                <h2 class="yt-dialog-title" id="ytCollabDialogTitle">Collaborators</h2>
                <button type="button" class="yt-dialog-close-btn" id="ytCollabCloseBtn" aria-label="Close dialog">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              <div class="yt-dialog-content">
                <div class="yt-collab-list" role="list">
                  ${collaborators.map(c => `
                    <a class="yt-collab-list-item" href="/courses/vixen-plus/${c.slug}" role="listitem">
                      <div class="yt-collab-item-pfp-box">
                        <img src="${esc(c.pfp)}" alt="${esc(c.name)}" class="yt-collab-item-img" loading="lazy" />
                      </div>
                      <div class="yt-collab-item-text-wrapper">
                        <div class="yt-collab-item-title-wrapper">
                          <span class="yt-collab-item-title">${esc(c.name)}</span>
                          <span class="yt-verified-tick" title="Verified Studio" aria-label="Verified">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none">
                              <circle cx="12" cy="12" r="10" fill="#0095f6"/>
                              <path d="m8.5 12.2 2.3 2.3 4.7-4.7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                          </span>
                        </div>
                        <div class="yt-collab-item-sub">
                          @${esc(c.slug)} • ${c.scenesCount} scenes
                        </div>
                      </div>
                    </a>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </section>
    `;

    const lockBtn = $('#vixenLockBtn');
    if (lockBtn) lockBtn.addEventListener('click', () => lockVixenVault());

    const iframe = $('#vixenPlayerIframe');
    const btnFull = $('#vixenSwitchFull');
    const btnTrailer = $('#vixenSwitchTrailer');
    const btnPhotos = $('#vixenScrollToPhotoset');

    if (btnFull) {
      btnFull.addEventListener('click', () => {
        if (streamMode === 'full') return;
        streamMode = 'full';
        btnFull.classList.add('active');
        if (btnTrailer) btnTrailer.classList.remove('active');
        if (iframe && scene.hls) {
          const isTh = document.body.classList.contains('theatre-mode-active') || $('.vixen-scene-main')?.classList.contains('theatre-mode-active');
          iframe.src = `./aether-player/player.html?src=${encodeURIComponent(scene.hls)}&poster=${encodeURIComponent(officialPoster)}&autoplay=true&volume=0.3&vixen=1&theater=${isTh ? '1' : '0'}`;
        }
      });
    }

    if (btnTrailer) {
      btnTrailer.addEventListener('click', () => {
        if (streamMode === 'trailer') return;
        streamMode = 'trailer';
        btnTrailer.classList.add('active');
        if (btnFull) btnFull.classList.remove('active');
        if (iframe && scene.tr) {
          const isTh = document.body.classList.contains('theatre-mode-active') || $('.vixen-scene-main')?.classList.contains('theatre-mode-active');
          iframe.src = `./aether-player/player.html?src=${encodeURIComponent(scene.tr)}&poster=${encodeURIComponent(officialPoster)}&autoplay=true&volume=0.3&vixen=1&theater=${isTh ? '1' : '0'}`;
        }
      });
    }

    if (btnPhotos) {
      btnPhotos.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const target = document.getElementById('vixenPhotosetPreview');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Collaborators Dialog Logic
    if (collaborators) {
      const avatarStack = $('#avatarStackCollab');
      const openCollabBtn = $('#openCollabModalBtn');
      const dialogOverlay = $('#ytCollabDialogOverlay');
      const closeCollabBtn = $('#ytCollabCloseBtn');
      const dialogBackdrop = $('#ytCollabDialogBackdrop');

      const openDialog = (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        if (dialogOverlay) {
          dialogOverlay.classList.add('is-open');
          dialogOverlay.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
        }
      };

      const closeDialog = () => {
        if (dialogOverlay) {
          dialogOverlay.classList.remove('is-open');
          dialogOverlay.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
        }
      };

      if (avatarStack) avatarStack.addEventListener('click', openDialog);
      if (openCollabBtn) openCollabBtn.addEventListener('click', openDialog);
      if (closeCollabBtn) closeCollabBtn.addEventListener('click', closeDialog);
      if (dialogBackdrop) dialogBackdrop.addEventListener('click', closeDialog);

      const escHandler = (e) => {
        if (e.key === 'Escape' && dialogOverlay && dialogOverlay.classList.contains('is-open')) {
          closeDialog();
        }
      };
      window.addEventListener('keydown', escHandler);

      const collabItems = dialogOverlay ? dialogOverlay.querySelectorAll('.yt-collab-list-item') : [];
      collabItems.forEach(item => {
        item.addEventListener('click', () => {
          closeDialog();
        });
      });
    }

    // Mount native Steam Previews Engine for scene photoset
    const photosetContainer = $('#vixenPhotosetPreview');
    if (photosetContainer && scene.ph && scene.ph.length > 0) {
      mountSteamPreviewEngine(photosetContainer, scene.ph, scene.t || scene.title, false);
    }

    // Interactive Playlist Panel Controls (Migrated Shared SFW Component + Hover Previews)
    const playlistPanel = $('#playlistPanel');
    function bindVixenAutoplayQueue() {
      if (!window.VixenAutoplay || !iframe) return;
      if (window._currentVixenAutoplayUnbind) {
        window._currentVixenAutoplayUnbind();
      }

      let autoplayList = recommended;
      if (activePlaylist && activePlaylist.scenes && activePlaylist.scenes.length > 1) {
        const isShuffle = getPlaylistPref('gv_playlist_shuffle', 'gv_vixen_playlist_shuffle');
        const isLoop = getPlaylistPref('gv_playlist_loop', 'gv_vixen_playlist_loop');
        const curIdx = activePlaylist.scenes.findIndex(s => String(s.video_id) === String(scene.id));
        const nextIdx = getNextPlaylistIndex(curIdx, activePlaylist.scenes.length, { loop: isLoop, shuffle: isShuffle });

        if (nextIdx >= 0) {
          const target = activePlaylist.scenes[nextIdx];
          const allSc = (window.GV_VIXEN_SCENES && window.GV_VIXEN_SCENES[target.channel]) || [];
          const fullScene = allSc.find(s => String(s.id) === String(target.video_id)) || {
            id: target.video_id,
            t: target.title,
            c: target.channel,
            d: target.date,
            dur: target.duration,
            th: target.thumbnail,
            slug: target.slug
          };
          fullScene._playlistSlug = activePlaylist.slug;
          autoplayList = [fullScene, ...recommended.filter(s => String(s.id) !== String(target.video_id))];
        }
      }

      window._currentVixenAutoplayUnbind = window.VixenAutoplay.bindPlayer(
        iframe,
        scene,
        autoplayList,
        channelKey,
        (url) => {
          if (activePlaylist && !url.includes('list=')) {
            url += `${url.includes('?') ? '&' : '?'}list=${encodeURIComponent(activePlaylist.slug)}`;
          }
          go(url);
        }
      );
    }

    if (playlistPanel && activePlaylist) {
      attachHoverPreviewEvents(playlistPanel);
      bindPlaylistPanelControls(playlistPanel, {
        loopKey: 'gv_playlist_loop',
        shuffleKey: 'gv_playlist_shuffle',
        fallbackLoopKey: 'gv_vixen_playlist_loop',
        fallbackShuffleKey: 'gv_vixen_playlist_shuffle',
        onPrefChange: () => bindVixenAutoplayQueue(),
      });
    }

    const playerWrap = $('.course-player-wrap');
    const recomShelf = $('#vixenRecomShelf');
    const recomList = $('#vixenRecomList');
    function syncVixenRecomHeight() {
      const isTheatre = document.body.classList.contains('theatre-mode-active') ||
        Boolean($('.vixen-scene-main')?.classList.contains('theatre-mode-active'));
      if (isTheatre) {
        if (recomShelf) {
          recomShelf.style.height = '';
          recomShelf.style.maxHeight = '';
        }
        if (recomList) {
          recomList.style.height = '';
          recomList.style.maxHeight = '640px';
        }
        if (playlistPanel) {
          playlistPanel.style.height = '';
          playlistPanel.style.maxHeight = '640px';
          const itemsEl = playlistPanel.querySelector('#items');
          if (itemsEl) itemsEl.style.maxHeight = '560px';
        }
        return;
      }
      if (playerWrap && recomShelf && window.innerWidth >= 960) {
        const h = playerWrap.offsetHeight;
        recomShelf.style.height = h + 'px';
        if (recomList) {
          recomList.style.height = '';
          recomList.style.maxHeight = h + 'px';
        }
        if (playlistPanel) {
          playlistPanel.style.height = h + 'px';
          playlistPanel.style.maxHeight = h + 'px';
          const itemsEl = playlistPanel.querySelector('#items');
          if (itemsEl) itemsEl.style.maxHeight = Math.max(200, h - 72) + 'px';
        }
      } else {
        if (recomShelf) recomShelf.style.height = '';
        if (recomList) {
          recomList.style.height = '';
          recomList.style.maxHeight = '380px';
        }
        if (playlistPanel) {
          playlistPanel.style.height = '';
          playlistPanel.style.maxHeight = '520px';
          const itemsEl = playlistPanel.querySelector('#items');
          if (itemsEl) itemsEl.style.maxHeight = '420px';
        }
      }
    }
    window._syncVixenRecomHeight = syncVixenRecomHeight;
    if (window.ResizeObserver && playerWrap) {
      const ro = new ResizeObserver(() => syncVixenRecomHeight());
      ro.observe(playerWrap);
    }
    window.addEventListener('resize', syncVixenRecomHeight);
    setTimeout(syncVixenRecomHeight, 60);
    setTimeout(syncVixenRecomHeight, 350);

    if (recomList) {
      attachHoverPreviewEvents(recomList);
    }

    // Synchronize autoplay queue and next sequence via VixenAutoplay
    bindVixenAutoplayQueue();

    observeReveals(app);
  }

  function renderRecommendedListHtml(scenes, currentId, channel) {
    if (!scenes || scenes.length === 0) {
      return `<div style="padding:20px;text-align:center;color:var(--on-surface-variant);font-size:13px">No recommended scenes found</div>`;
    }
    return scenes.slice(0, 48).map((s, idx) => {
      const isCurrent = s.id === currentId;
      const chObj = (window.GV_VIXEN_CHANNELS && window.GV_VIXEN_CHANNELS[s.c]) || channel || {};
      const chSvg = srcAssetUrl(chObj.svg || channel.svg || '/api/src/vixen_plus/images/001.jpeg');
      const chName = chObj.name || channel.name || 'Studio';
      const displayDuration = formatVixenDuration(s.dur || '');
      const previewUrl = s.pv || s.preview_vid_link || '';
      const chSlug = getChannelSlug(s.c || channel.id);

      return `
        <a class="vixen-recom-item ${isCurrent ? 'active' : ''}" href="/courses/vixen-plus/${chSlug}/${s.id}" data-scene-id="${esc(s.id)}" data-channel-slug="${chSlug}" data-title="${esc(s.t)}" data-slug="${esc(s.slug || '')}" data-preview-url="${esc(previewUrl)}">
          <div class="vixen-recom-thumb">
            <video class="vixen-card-video vixen-recom-video" muted loop playsinline preload="none"></video>
            <div class="vixen-recom-svg-bg">
              <img src="${esc(chSvg)}" alt="${esc(chName)}" class="vixen-fallback-svg" />
            </div>
            ${s.th ? `
              <img class="vixen-recom-img" src="${esc(srcAssetUrl(s.th))}" alt="${esc(s.t)}" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" onerror="this.classList.add('is-hidden');" />
            ` : ''}
            ${displayDuration ? `
              <span class="duration-badge" aria-label="${esc(displayDuration)}">${esc(displayDuration)}</span>
            ` : ''}
            ${isCurrent ? `
              <div class="course-lecture-playing-badge">
                <div class="eq-bars">
                  <div class="eq-bar"></div>
                  <div class="eq-bar"></div>
                  <div class="eq-bar"></div>
                </div>
              </div>
            ` : ''}
          </div>
          <div class="course-lecture-info" style="min-width:0;flex:1">
            <div class="course-lecture-title" style="font-size:12.5px;line-height:1.35;margin-bottom:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(s.t)}</div>
            <div class="course-lecture-sub" style="font-size:11px;color:var(--on-surface-variant);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.p ? splitPerformersHtml(s.p) : esc(formatVixenDate(s.d))}</div>
          </div>
        </a>
      `;
    }).join('');
  }

  async function pageCourseDetail(slug) {
    const isUnlocked = await ensureCoursesUnlocked('detail');
    if (!isUnlocked) return;

    const courses = window.GV_UNLOCKED_COURSES || [];
    const course = courses.find(c => c.slug === slug) || courses[0];
    if (!course) return pageCourses();

    // Flatten or retrieve lectures list
    let allLectures = [];
    if (Array.isArray(course.lectures) && course.lectures.length) {
      allLectures = course.lectures.map(l => ({
        ...l,
        streamUrl: l.src || l.streamUrl || '',
        chapterName: l.chapter || l.chapterName || 'General'
      }));
    } else if (Array.isArray(course.chapters)) {
      course.chapters.forEach(ch => {
        (ch.lectures || []).forEach(lec => {
          allLectures.push({
            ...lec,
            chapterId: ch.id,
            chapterName: ch.name,
            streamUrl: lec.src || lec.streamUrl || '',
            courseSlug: course.slug
          });
        });
      });
    }

    const CHAPTER_NAMES = {
      '1': 'ICT: World and Bangladesh Perspective',
      '01': 'ICT: World and Bangladesh Perspective',
      'Chapter 1': 'ICT: World and Bangladesh Perspective',
      'Chapter 01': 'ICT: World and Bangladesh Perspective',
      '2': 'Communication Systems and Networking',
      '02': 'Communication Systems and Networking',
      'Chapter 2': 'Communication Systems and Networking',
      'Chapter 02': 'Communication Systems and Networking',
      '3': 'Number System and Digital Device',
      '03': 'Number System and Digital Device',
      'Chapter 3': 'Number System and Digital Device',
      'Chapter 03': 'Number System and Digital Device',
    };

    function getChapterFullName(lec) {
      if (lec.chapter && CHAPTER_NAMES[lec.chapter]) return CHAPTER_NAMES[lec.chapter];
      if (lec.chapterName && CHAPTER_NAMES[lec.chapterName]) return CHAPTER_NAMES[lec.chapterName];
      const match = (lec.id || lec.title || '').match(/ch(?:apter)?[-_\s]*0?(\d+)/i);
      if (match && CHAPTER_NAMES[match[1]]) return CHAPTER_NAMES[match[1]];
      return 'ICT: World and Bangladesh Perspective';
    }

    function formatLectureTitle(lec) {
      const chapName = getChapterFullName(lec);
      const chapNum = lec.chapter || (lec.title && lec.title.match(/Chapter\s*\d+/i) ? lec.title.match(/Chapter\s*\d+/i)[0] : 'Chapter 01');
      const lecNumMatch = lec.title ? lec.title.match(/Lecture\s*\d+/i) : null;
      const lecNum = lecNumMatch ? lecNumMatch[0] : (lec.lecture || 'Lecture 01');
      const mentor = course.instructor || 'Omi Sir';
      return `${chapName} - ${chapNum} - ${lecNum} - ${mentor}`;
    }

    let currentLecIndex = 0;
    const instructorName = course.instructor || 'Moheminul Omi';
    const playlistItems = allLectures.map((lec) => ({
      title: formatLectureTitle(lec),
      thumbnail: course.thumbnail || '',
      duration: lec.duration || '',
      bylineLeft: lec.chapter || lec.chapterName || 'Chapter 01',
      bylineRight: course.instructor || 'Omi Sir',
      attrs: { 'data-id': lec.id }
    }));

    app.innerHTML = `
      <div class="course-detail-page">
        <!-- Top Breadcrumb Bar -->
        <div class="course-back-bar">
          <a class="course-back-link" href="/courses" title="Return to All Courses">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            <span>Courses</span>
          </a>
          <span class="course-back-sep">/</span>
          <span class="course-back-curr">${esc(course.title)}</span>
        </div>

        <!-- Main Workspace (Desktop: Side-by-Side | Mobile: Stacked) -->
        <div class="course-detail-main" id="courseMain">
          <!-- Left: Player Column -->
          <div class="course-player-col">
            <!-- 16:9 Cinematic Player Frame -->
            <div class="course-player-wrap">
              <iframe id="courseIframe" class="course-player-frame" src="about:blank" allow="fullscreen; autoplay; encrypted-media"></iframe>
            </div>

            <!-- Polished Lecture Dock Console -->
            <div class="course-dock">
              <!-- Title with ample breathing space at top -->
              <h1 class="course-dock-title" id="courseActiveName">Loading lecture…</h1>

              <!-- Action Row: PFP with Name on left, Prev/Next on right -->
              <div class="course-dock-action-row">
                <div class="course-dock-author">
                  <div class="course-dock-pfp-wrap">
                    <img class="course-dock-pfp" src="https://cdn.redwansmethod.com/images/11-1775669475180.jpg" alt="${esc(instructorName)}" loading="lazy" />
                  </div>
                  <div class="course-dock-author-meta">
                    <span class="course-dock-author-name">${esc(instructorName)}</span>
                    <svg class="course-dock-verified" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="#3897f0" title="Verified Instructor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                  </div>
                </div>

                <!-- Integrated Segmented Navigation Remote -->
                <div class="course-dock-remote">
                  <button class="course-remote-btn" id="coursePrevBtn" title="Previous Lecture">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    <span>Prev</span>
                  </button>
                  <div class="course-remote-divider"></div>
                  <button class="course-remote-btn" id="courseNextBtn" title="Next Lecture">
                    <span>Next</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Unified Playlist Panel Shelf -->
          <div class="course-shelf course-playlist-shelf" id="courseShelf">
            ${renderPlaylistPanelHtml({
              title: course.title || 'Course Playlist',
              byline: instructorName,
              currentIndex: 0,
              items: playlistItems,
            })}
          </div>
        </div>
      </div>
    `;

    const iframe = $('#courseIframe');
    const activeName = $('#courseActiveName');
    const prevBtn = $('#coursePrevBtn');
    const nextBtn = $('#courseNextBtn');
    const playlistPanel = $('#playlistPanel');

    let playerFrameReady = false;

    function selectLecture(index, opts = {}) {
      if (index < 0 || index >= allLectures.length) return;
      currentLecIndex = index;
      const cur = allLectures[index];

      if (!opts.skipScroll && window.innerWidth < 1024) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      const formattedTitle = formatLectureTitle(cur);
      if (activeName) {
        activeName.textContent = formattedTitle;
        activeName.title = formattedTitle;
      }

      if (iframe) {
        const streamSrc = cur.streamUrl || cur.src || '';
        const poster = course.thumbnail || '';
        const playerUrl = `./aether-player/player.html?src=${encodeURIComponent(streamSrc)}&title=${encodeURIComponent(formattedTitle)}&poster=${encodeURIComponent(poster)}&autoplay=true`;
        if (playerFrameReady && iframe.contentWindow && iframe.src && iframe.src !== 'about:blank') {
          try {
            iframe.contentWindow.postMessage({
              type: 'load',
              src: streamSrc,
              poster,
              title: formattedTitle,
              autoplay: true
            }, msgTargetOrigin());
          } catch (err) {
            playerFrameReady = false;
            iframe.src = playerUrl;
          }
        } else {
          playerFrameReady = false;
          iframe.src = playerUrl;
        }
      }

      updatePlaylistPanelActive(playlistPanel, index, allLectures.length);
    }

    bindPlaylistPanelControls(playlistPanel, {
      onItemSelect: (idx) => selectLecture(idx),
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (!allLectures.length) return;
        const isShuffle = getPlaylistPref('gv_playlist_shuffle');
        if (isShuffle && allLectures.length > 1) {
          const nextIdx = getNextPlaylistIndex(currentLecIndex, allLectures.length, { loop: true, shuffle: true });
          if (nextIdx >= 0) selectLecture(nextIdx);
          return;
        }
        if (currentLecIndex > 0) selectLecture(currentLecIndex - 1);
        else selectLecture(allLectures.length - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (!allLectures.length) return;
        const isShuffle = getPlaylistPref('gv_playlist_shuffle');
        const nextIdx = getNextPlaylistIndex(currentLecIndex, allLectures.length, { loop: true, shuffle: isShuffle });
        if (nextIdx >= 0) selectLecture(nextIdx);
      });
    }

    if (window._coursePlayerMsgHandler) {
      window.removeEventListener('message', window._coursePlayerMsgHandler);
    }
    window._coursePlayerMsgHandler = (e) => {
      if (window.location.origin && window.location.origin !== 'null' && e.origin !== window.location.origin) return;
      if (!document.body.contains(iframe)) {
        window.removeEventListener('message', window._coursePlayerMsgHandler);
        window._coursePlayerMsgHandler = null;
        return;
      }
      if (!e.data) return;
      if (e.data.type === 'player-ready') {
        playerFrameReady = true;
      } else if (e.data.type === 'player-play-next') {
        const isShuffle = getPlaylistPref('gv_playlist_shuffle');
        const nextIdx = getNextPlaylistIndex(currentLecIndex, allLectures.length, { loop: true, shuffle: isShuffle });
        if (nextIdx >= 0) selectLecture(nextIdx);
      } else if (e.data.type === 'player-video-ended') {
        if (e.data.autoplay === false) return;
        const isLoop = getPlaylistPref('gv_playlist_loop');
        const isShuffle = getPlaylistPref('gv_playlist_shuffle');
        const nextIdx = getNextPlaylistIndex(currentLecIndex, allLectures.length, { loop: isLoop, shuffle: isShuffle });
        if (nextIdx >= 0) selectLecture(nextIdx);
      }
    };
    window.addEventListener('message', window._coursePlayerMsgHandler);

    selectLecture(0, { skipScroll: true });

    const playerWrap = document.querySelector('.course-player-wrap');
    const shelf = document.getElementById('courseShelf');
    function syncCourseShelfHeight() {
      const panel = document.getElementById('playlistPanel');
      const isTheatre = document.body.classList.contains('theatre-mode-active') ||
        Boolean(document.getElementById('courseMain')?.classList.contains('theatre-mode-active'));
      if (isTheatre) {
        if (shelf) {
          shelf.style.height = '';
          shelf.style.maxHeight = '';
        }
        if (panel) {
          panel.style.height = '';
          panel.style.maxHeight = '640px';
          const itemsEl = panel.querySelector('#items');
          const headerEl = panel.querySelector('.header');
          const hh = headerEl ? headerEl.offsetHeight : 68;
          if (itemsEl) itemsEl.style.maxHeight = Math.max(240, 640 - hh) + 'px';
        }
        return;
      }
      if (playerWrap && shelf && window.innerWidth >= 1024) {
        const h = playerWrap.offsetHeight;
        shelf.style.height = h + 'px';
        if (panel) {
          panel.style.height = h + 'px';
          panel.style.maxHeight = h + 'px';
          const itemsEl = panel.querySelector('#items');
          const headerEl = panel.querySelector('.header');
          const hh = headerEl ? headerEl.offsetHeight : 68;
          if (itemsEl) itemsEl.style.maxHeight = Math.max(200, h - hh) + 'px';
        }
      } else {
        if (shelf) shelf.style.height = '';
        if (panel) {
          panel.style.height = '';
          panel.style.maxHeight = '520px';
          const itemsEl = panel.querySelector('#items');
          if (itemsEl) itemsEl.style.maxHeight = '420px';
        }
      }
    }
    window._syncCourseShelfHeight = syncCourseShelfHeight;
    if (window.ResizeObserver && playerWrap) {
      const ro = new ResizeObserver(() => syncCourseShelfHeight());
      ro.observe(playerWrap);
    }
    window.addEventListener('resize', syncCourseShelfHeight);
    setTimeout(syncCourseShelfHeight, 60);
    setTimeout(syncCourseShelfHeight, 350);
  }

  /* =====================================================
     ROUTER (HTML5 History API with Clean URL Paths)
     ===================================================== */
  function normalizePath(raw) {
    if (!raw) return '/';
    try {
      if (raw.startsWith('http://') || raw.startsWith('https://')) {
        const u = new URL(raw);
        raw = u.pathname + u.search + u.hash;
      }
    } catch (e) { }
    if (raw.startsWith('#/')) {
      raw = raw.slice(1);
    } else if (raw.startsWith('#')) {
      raw = '/' + raw.slice(1);
    }
    let path = raw.split(/[?#]/)[0] || '/';
    if (!path.startsWith('/')) path = '/' + path;
    if (path.length > 1 && path.endsWith('/')) {
      path = path.replace(/\/+$/, '');
    }

    if (path === '/course/vixen') {
      return '/courses/vixen-plus';
    }
    if (path.startsWith('/course/vixen/')) {
      return '/courses/vixen-plus/' + path.slice('/course/vixen/'.length);
    }
    return path;
  }

  const routes = [
    [/^\/?$/, pageHome],
    [/^\/library\/?$/, pageLibrary],
    [/^\/game\/(.+?)\/?$/, pageGame],
    [/^\/saves\/?$/, pageSaves],
    [/^\/streams\/?$/, pageStreams],
    [/^\/live\/?$/, pageStreams],
    [/^\/courses\/?$/, pageCourses],
    [/^\/courses\/vixen-plus\/?$/, pageVixenVault],
    [/^\/(?:courses\/vixen-plus|course\/vixen)\/model\/(.+?)\/?$/, (model) => pageVixenModel(decodeURIComponent(model))],
    [/^\/(?:courses\/vixen-plus|course\/vixen)\/([^\/]+)\/([^\/]+)\/?$/, async (p1, p2) => {
      if (p1.toLowerCase() === 'model') {
        pageVixenModel(decodeURIComponent(p2));
      } else if (p1.toLowerCase() === 'playlist') {
        const token = _vixenNavToken;
        await ensureVixenCoreData();
        if (token !== _vixenNavToken) return;
        const pl = getPlaylistBySlug(p2);
        if (pl && pl.scenes && pl.scenes.length > 0) {
          const firstSc = pl.scenes[0];
          const chSlug = getChannelSlug(firstSc.channel || pl.channels[0] || 'vixen');
          go(`/courses/vixen-plus/${chSlug}/${firstSc.video_id}?list=${pl.slug}`);
        } else {
          pageVixenVault();
        }
      } else {
        pageVixenScene(p1, p2);
      }
    }],
    [/^\/(?:courses\/vixen-plus|course\/vixen)\/([^\/]+)\/?$/, async (p1) => {
      const token = _vixenNavToken;
      await ensureVixenCoreData();
      if (token !== _vixenNavToken) return;
      const chKey = resolveChannelKey(p1);
      const channels = window.GV_VIXEN_CHANNELS || {};
      if (channels[chKey]) {
        pageVixenChannel(chKey);
      } else {
        pageVixenModel(decodeURIComponent(p1));
      }
    }],
    [/^\/course\/(.+?)\/?$/, pageCourseDetail],
    [/^\/about\/?$/, pageAbout],
  ];

  function pageNotFound(missingPath) {
    if (window._nfCleanup) {
      try { window._nfCleanup(); } catch (e) { }
      window._nfCleanup = null;
    }
    document.title = '404 — Page not found | VN Flare';
    document.body.className = '';
    void missingPath;

    const reducedMotion = document.body.classList.contains('rm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const heroCv = $('#hero-canvas');
    let canWebGL = false;
    if (heroCv && window.GVScene && window.GVScene.available && !reducedMotion) {
      try {
        const probe = document.createElement('canvas');
        canWebGL = !!(window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl')));
      } catch (e) { canWebGL = false; }
    }

    app.innerHTML = `
      ${canWebGL ? '' : '<canvas id="nf-stars" aria-hidden="true"></canvas>'}
      <section class="nf-stage" id="nfStage">
        <div class="wrap">
          <div class="nf-grid">
            <h1 class="nf-title">
              <span class="nf-ln nf-rise" style="--d:40ms">Wrong turn.</span>
              <span class="nf-ln nf-rise" style="--d:110ms">No signal.</span>
              <span class="nf-ln nf-rise" style="--d:180ms"><em>Lost page.</em></span>
            </h1>
            <div class="nf-sub">
              <p class="nf-desc nf-rise" style="--d:240ms">This route doesn't match any game, save file, or stream in the archive.</p>
              <div class="nf-cta nf-rise" style="--d:310ms">
                <a class="btn primary nf-btn-home" href="/">
                  <svg class="nf-ico-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m12 19-7-7 7-7" />
                    <path d="M19 12H5" />
                  </svg>
                  <span>Back to home</span>
                </a>
                <a class="btn nf-btn-lib" href="/library">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path class="lib-tilt" d="m16 6 4 14" />
                    <path d="M12 6v14" />
                    <path d="M8 8v12" />
                    <path d="M4 4v16" />
                  </svg>
                  <span>Enter the library</span>
                </a>
                <button type="button" class="btn btn--text nf-btn-retry" id="nfSpaRetry">
                  <svg class="nf-ico-refresh" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                    <path d="M8 16H3v5" />
                  </svg>
                  <span>Retry</span>
                </button>
              </div>
            </div>
            <div class="nf-visual">
              <div class="nf-numeral" role="img" aria-label="404">
                <span class="nf-digit" style="--d:90ms" aria-hidden="true">4</span>
                <span class="nf-digit" style="--d:170ms" aria-hidden="true">0</span>
                <span class="nf-digit" style="--d:250ms" aria-hidden="true">4</span>
              </div>
            </div>
          </div>
        </div>
      </section>`;

    const stage = $('#nfStage');
    const retry = $('#nfSpaRetry');
    if (retry) {
      retry.addEventListener('click', () => {
        retry.classList.add('is-spinning');
        if (stage) stage.classList.add('is-leaving');
        setTimeout(() => location.reload(), 260);
      });
    }

    let nfScene = null;
    if (canWebGL && heroCv) {
      heroCv.style.display = 'block';
      document.body.classList.add('is-home-3d');
      nfScene = window.GVScene.hero(heroCv, []);
    }

    let rafId = 0;
    let destroyed = false;
    let onResize = null;
    const canvas = $('#nf-stars');
    if (!nfScene && canvas) {
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0, particles = [];
      const glitterPal = [[125, 92, 255], [0, 230, 176], [255, 176, 33], [255, 255, 255]];
      const dustColor = [191, 201, 255];
      const makeSprite = (rgb) => {
        const sp = document.createElement('canvas');
        sp.width = sp.height = 64;
        const sctx = sp.getContext('2d');
        const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},1)`);
        g.addColorStop(0.4, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.75)`);
        g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);
        return sp;
      };
      const sprites = glitterPal.map(makeSprite);
      const dustSprite = makeSprite(dustColor);
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(260, Math.max(90, Math.floor((w * h) / 4800)));
        particles = [];
        for (let i = 0; i < count; i++) {
          const isDust = i % 7 === 0;
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: isDust ? (2.2 + Math.random() * 2.4) : (2.6 + Math.random() * 4.4),
            a: isDust ? (0.14 + Math.random() * 0.14) : (0.28 + Math.random() * 0.44),
            vy: isDust ? (0.08 + Math.random() * 0.14) : (0.02 + Math.random() * 0.08),
            tw: Math.random() * Math.PI * 2,
            sprite: isDust ? dustSprite : sprites[i % sprites.length]
          });
        }
      };
      const draw = (t) => {
        if (destroyed) return;
        ctx.clearRect(0, 0, w, h);
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reducedMotion) {
            p.y -= p.vy;
            p.x += Math.sin(t * 0.00025 + p.tw) * 0.08;
            if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
          }
          const baseA = isLight ? p.a * 0.35 : p.a;
          ctx.globalAlpha = reducedMotion ? baseA : baseA * (0.55 + 0.45 * Math.sin(t * 0.0012 + p.tw));
          ctx.drawImage(p.sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (!reducedMotion) rafId = requestAnimationFrame(draw);
      };
      onResize = resize;
      resize();
      window.addEventListener('resize', onResize, { passive: true });
      rafId = requestAnimationFrame(draw);
    }

    window._nfCleanup = () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      if (onResize) window.removeEventListener('resize', onResize);
      if (nfScene) {
        try { nfScene.dispose(); } catch (e) { }
        nfScene = null;
      }
      if (heroCv) heroCv.style.display = 'none';
      document.body.classList.remove('is-home-3d');
    };
  }

  function go(url, color) {
    const clean = normalizePath(url);
    const current = location.pathname + (location.search || '');
    if (current === clean && !location.hash) return;

    wipe(color, () => {
      if (location.pathname !== clean || location.hash) {
        history.pushState(null, '', clean);
      }
      render();
    });
    if (document.body.classList.contains('rm')) {
      if (location.pathname !== clean || location.hash) {
        history.pushState(null, '', clean);
      }
      render();
    }
  }
  window.GVgo = go;

  function updateMobileNavIndicator() {
    const nav = $('.nav-menu');
    if (!nav) return;
    const indicator = $('.nav-indicator', nav);
    if (!indicator) return;
    const activeLink = $('.navlink.active', nav);
    if (activeLink && isMobileViewport()) {
      const navRect = nav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      if (navRect.width > 0 && linkRect.width > 0) {
        const left = Math.round(linkRect.left - navRect.left + (linkRect.width - 5) / 2);
        indicator.style.transform = `translate3d(${left}px, 0, 0)`;
        indicator.style.opacity = '1';
      }
    } else {
      indicator.style.opacity = '0';
    }
  }

  function render() {
    _vixenNavToken++;
    const staleLibSheet = document.getElementById('lib-sheet-backdrop');
    if (staleLibSheet) staleLibSheet.remove();
    document.body.classList.remove('lib-sheet-open');
    let cleanPath = normalizePath(location.pathname);
    if (location.hash && location.hash.length > 1) {
      cleanPath = normalizePath(location.hash);
      history.replaceState(null, '', cleanPath);
    }

    if (window._currentBannerPlayer) {
      try { window._currentBannerPlayer.destroy(); } catch (e) { }
      window._currentBannerPlayer = null;
    }
    if (window._currentBannerObserver) {
      try { window._currentBannerObserver.disconnect(); } catch (e) { }
      window._currentBannerObserver = null;
    }
    if (window._currentVixenAutoplayUnbind) {
      try { window._currentVixenAutoplayUnbind(); } catch (e) { }
      window._currentVixenAutoplayUnbind = null;
    }
    if (window.VixenAutoplay && typeof window.VixenAutoplay.cancelCountdown === 'function') {
      window.VixenAutoplay.cancelCountdown();
    }
    if (window._nfCleanup) {
      try { window._nfCleanup(); } catch (e) { }
      window._nfCleanup = null;
    }
    unmountScenes();
    window.GV_refreshStreams = null;
    document.documentElement.style.setProperty('--game', '#ffffff');
    let handled = false;
    for (const [re, fn] of routes) {
      const m = cleanPath.match(re);
      if (m) { fn(m[1], m[2]); handled = true; break; }
    }
    if (!handled) pageNotFound(cleanPath);
    $$('.navlink').forEach(a => {
      const href = a.getAttribute('href');
      let isActive = false;
      if (href === '/') {
        isActive = cleanPath === '/' || cleanPath === '';
      } else if (href === '/courses/vixen-plus' || href === '/courses') {
        isActive = cleanPath.startsWith('/courses') || cleanPath.startsWith('/course');
      } else if (href === '/library') {
        isActive = cleanPath === '/library' || cleanPath.startsWith('/game');
      } else if (href === '/streams') {
        isActive = cleanPath === '/streams' || cleanPath === '/live';
      } else {
        isActive = cleanPath === href;
      }
      a.classList.toggle('active', isActive);
    });
    updateMobileNavIndicator();
    setTimeout(updateMobileNavIndicator, 50);
    observeReveals(app);
    scrollTo(0, 0);
    setTimeout(() => observeReveals(app), 60);
  }

  addEventListener('popstate', render);
  addEventListener('hashchange', render);
  addEventListener('resize', updateMobileNavIndicator);

  document.addEventListener('click', e => {
    const modelLink = e.target.closest('.vixen-model-link');
    if (modelLink) {
      e.preventDefault();
      e.stopPropagation();
      const modelName = modelLink.dataset.model;
      if (modelName) {
        audio.blip(820);
        go('/courses/vixen-plus/model/' + encodeURIComponent(modelName));
      }
      return;
    }

    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href) return;

    if (a.target === '_blank' || href.startsWith('mailto:') || href.startsWith('blob:') || href.startsWith('javascript:')) {
      return;
    }
    if (href.startsWith('http://') || href.startsWith('https://')) {
      if (!href.startsWith(location.origin)) {
        return;
      }
    }

    if (href.startsWith('#')) {
      e.preventDefault();
      if (href.length > 1) {
        const targetEl = document.getElementById(href.slice(1));
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      return;
    }

    if (href.startsWith('/')) {
      e.preventDefault();
      const cleanPath = normalizePath(href);
      const gameMatch = cleanPath.match(/^\/game\/(.+)$/);
      const slug = gameMatch ? gameMatch[1] : null;
      const g = slug && bySlug(slug);
      audio.blip(760);
      go(cleanPath, g ? g.accentColor : null);
    }

  });
  $('#lightbox').addEventListener('click', () => $('#lightbox').classList.remove('on'));
  addEventListener('keydown', e => { if (e.key === 'Escape') $('#lightbox').classList.remove('on'); });
  /* ---------- vault decryption ---------- */
  async function unlockVault(password) {
    const enc = window.GV_PRIVATE_GAMES;
    if (!enc) {
      toast('No classified data found', '');
      return false;
    }
    try {
      const salt = Uint8Array.from(atob(enc.salt), c => c.charCodeAt(0));
      const iv = Uint8Array.from(atob(enc.iv), c => c.charCodeAt(0));
      const payloadBuf = Uint8Array.from(atob(enc.payload), c => c.charCodeAt(0));

      const pwKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), { name: 'PBKDF2' }, false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
        pwKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt']
      );

      const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, payloadBuf);
      const json = new TextDecoder().decode(decrypted);
      const vaultData = JSON.parse(json);

      let privateGames = [];
      let privateStreams = [];
      if (Array.isArray(vaultData)) {
        privateGames = vaultData.filter(g => g && g.slug);
        privateStreams = vaultData.filter(s => s && s.id && s.src);
      } else if (vaultData && typeof vaultData === 'object') {
        privateGames = vaultData.games || [];
        privateStreams = vaultData.streams || [];
      }

      // Merge into GAMES safely
      let addedGames = 0;
      privateGames.forEach(g => {
        if (typeof normalizeGameAssets === 'function') normalizeGameAssets(g);
        else if (typeof window.GV_RESOLVE_SRC_ASSET === 'function') window.GV_RESOLVE_SRC_ASSET(g);
        if (!GAMES.find(existing => existing.slug === g.slug)) {
          GAMES.push(g);
          addedGames++;
        }
      });

      // Merge into STREAM_CHANNELS safely
      let addedStreams = 0;
      privateStreams.forEach(s => {
        if (s && s.src && typeof srcAssetUrl === 'function') s.src = srcAssetUrl(s.src);
        if (s && s.logo && typeof srcAssetUrl === 'function') s.logo = srcAssetUrl(s.logo);
        if (!STREAM_CHANNELS.find(existing => existing.id === s.id)) {
          STREAM_CHANNELS.push(s);
          addedStreams++;
        }
      });

      if (addedStreams > 0 && addedGames > 0) {
        toast(`Unlocked ${addedGames} classified files & ${addedStreams} secret streams`, '');
      } else if (addedStreams > 0) {
        toast(`Unlocked ${addedStreams} secret streams`, '');
      } else {
        toast(`Unlocked ${addedGames} classified files`, '');
      }

      if (typeof window.GV_refreshStreams === 'function') {
        window.GV_refreshStreams();
      }
      if (!window.location.hash.startsWith('#/streams') && !window.location.hash.startsWith('#/live')) {
        render();
      }
      return true;
    } catch (e) {
      toast('Access denied', '');
      return false;
    }
  }

  function showSecretPrompt() {
    if ($('#sec-prompt')) return;
    const ov = document.createElement('div');
    ov.id = 'sec-prompt';
    ov.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;">
        <div style="background:var(--surface-container);padding:24px;border-radius:12px;border:1px solid var(--outline);width:320px;max-width:90%;box-shadow:0 8px 32px rgba(0,0,0,0.4);">
          <div style="font-family:var(--font-display);font-size:18px;margin-bottom:16px;">Authorization Required</div>
          <input type="password" id="sec-input" style="width:100%;background:var(--surface);border:1px solid var(--outline);color:var(--text);padding:10px 14px;border-radius:6px;outline:none;" placeholder="Enter code">
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    const inp = $('#sec-input', ov);
    inp.focus();

    const close = () => { ov.remove(); };
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        if (inp.value) unlockVault(inp.value.trim());
        close();
      } else if (e.key === 'Escape') {
        close();
      }
    });
    ov.firstElementChild.addEventListener('click', e => { if (e.target === ov.firstElementChild) close(); });
  }

  addEventListener('keydown', e => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      showSecretPrompt();
    }
  });


  /* Konami → CRT mode */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let ki = 0;
  addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    ki = (k === KONAMI[ki]) ? ki + 1 : (k === KONAMI[0] ? 1 : 0);
    if (ki === KONAMI.length) {
      ki = 0;
      const on = document.body.classList.toggle('crt');
      toast(on ? 'CRT MODE ENGAGED' : 'CRT mode off', '');
      audio.blip(on ? 220 : 1760);
    }
  });

  /* boot */
  (async () => { await initStore(); render(); })();
  /* Details animation interceptor */
  addEventListener('click', e => {
    const summary = e.target.closest('summary');
    if (summary && summary.parentElement.classList.contains('disc')) {
      e.preventDefault();
      const details = summary.parentElement;
      if (details.dataset.animating === 'true') return;
      const body = details.querySelector('.body');
      if (!body) {
        details.open = !details.open;
        return;
      }

      details.dataset.animating = 'true';

      if (details.hasAttribute('open')) {
        // Closing animation
        const startHeight = body.offsetHeight;
        body.style.overflow = 'hidden';
        body.style.height = startHeight + 'px';
        body.style.opacity = '1';
        body.style.transition = 'height 0.26s cubic-bezier(0.2, 0, 0, 1), opacity 0.2s ease, padding 0.26s cubic-bezier(0.2, 0, 0, 1)';

        body.offsetHeight; // force reflow

        body.style.height = '0px';
        body.style.opacity = '0';
        body.style.paddingTop = '0px';
        body.style.paddingBottom = '0px';

        setTimeout(() => {
          details.removeAttribute('open');
          body.removeAttribute('style');
          delete details.dataset.animating;
        }, 270);
      } else {
        // Opening animation
        details.setAttribute('open', '');
        body.style.overflow = 'hidden';
        body.style.height = 'auto';
        body.style.paddingBottom = '18px';
        const fullHeight = body.offsetHeight;

        body.style.height = '0px';
        body.style.opacity = '0';
        body.style.paddingTop = '0px';
        body.style.paddingBottom = '0px';
        body.style.transition = 'height 0.26s cubic-bezier(0.2, 0, 0, 1), opacity 0.24s ease, padding 0.26s cubic-bezier(0.2, 0, 0, 1)';

        body.offsetHeight; // force reflow

        body.style.height = fullHeight + 'px';
        body.style.opacity = '1';
        body.style.paddingBottom = '18px';

        setTimeout(() => {
          body.removeAttribute('style');
          delete details.dataset.animating;
        }, 270);
      }
    }
  });

  // Dev site helper: turn relative `src/...` asset paths into absolute `/src/...` paths,
  // so the player iframe (and downloads) resolve them from the site root, not from `/aether-player/`.
  function resolveRootSrcAsset(val) {
    if (!val || typeof val !== 'string') return val || '';
    const trimmed = val.trim();
    if (/^(?:https?:|data:|blob:|\/)/i.test(trimmed)) return trimmed;
    const stripped = trimmed.replace(/^\.?\//, '');
    if (stripped.startsWith('src/')) return '/' + stripped;
    return trimmed;
  }
  function normalizeRootGameAssets(g) {
    if (!g || typeof g !== 'object') return g;
    if (g.coverImage) g.coverImage = resolveRootSrcAsset(g.coverImage);
    if (g.bannerImage) g.bannerImage = resolveRootSrcAsset(g.bannerImage);
    if (g.media && typeof g.media === 'object') {
      if (g.media.video) g.media.video = resolveRootSrcAsset(g.media.video);
      if (Array.isArray(g.media.images)) g.media.images = g.media.images.map(resolveRootSrcAsset);
      if (Array.isArray(g.media.wallpapers)) g.media.wallpapers = g.media.wallpapers.map(resolveRootSrcAsset);
    }
    if (Array.isArray(g.saves)) g.saves.forEach(s => { if (s && s.path) s.path = resolveRootSrcAsset(s.path); });
    return g;
  }
  window.GV_RESOLVE_SRC_ASSET = normalizeRootGameAssets;
  if (Array.isArray(window.GV_GAMES)) window.GV_GAMES.forEach(normalizeRootGameAssets);
})();

const msgTargetOrigin = () => (window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
window.addEventListener("message", (e) => {
  const sameOrigin = !window.location.origin || window.location.origin === "null" || e.origin === window.location.origin;
  if (!sameOrigin && e.origin !== "https://ntv.cx") return;
  if (e.data && (e.data.type === "theatre-mode" || e.data.type === "toggle-theatre" || e.data.type === "theatre-change")) {
    const active = typeof e.data.active === "boolean" ? e.data.active :
      (typeof e.data.isTheatre === "boolean" ? e.data.isTheatre : Boolean(e.data.enabled));

    try {
      localStorage.setItem("gv_theatre_mode", String(active));
    } catch (err) {}

    document.body.classList.toggle("theatre-mode-active", active);

    const mediaVideo = document.querySelector(".media-video");
    if (mediaVideo) {
      mediaVideo.classList.toggle("theatre-mode-active", active);
    }

    const vixenScene = document.querySelector(".vixen-scene-main");
    if (vixenScene) {
      vixenScene.classList.toggle("theatre-mode-active", active);
    }
    const vixenWrap = document.querySelector(".vixen-detail-wrap");
    if (vixenWrap) {
      vixenWrap.classList.toggle("theatre-mode-active", active);
    }

    const courseMain = document.querySelector(".course-detail-main");
    if (courseMain) {
      courseMain.classList.toggle("theatre-mode-active", active);
    }

    const streamsMain = document.querySelector(".streams-main");
    if (streamsMain) {
      streamsMain.classList.toggle("theatre", active);
    }

    if (typeof window._syncVixenRecomHeight === "function") {
      window._syncVixenRecomHeight();
    }
    if (typeof window._syncCourseShelfHeight === "function") {
      window._syncCourseShelfHeight();
    }

    setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 60);
  } else if (sameOrigin && e.data && e.data.type === "player-ready") {
    const iframes = document.querySelectorAll("iframe[src*='aether-player']");
    iframes.forEach(iframe => {
      if (iframe.contentWindow === e.source) {
        checkAndSendVisibility(iframe);
      }
    });
  }
});

function checkAndSendVisibility(iframe) {
  if (!iframe || !iframe.contentWindow) return;
  try {
    const rect = iframe.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const isVisible = !document.hidden && (rect.top < vh && rect.bottom > 0 && rect.left < vw && rect.right > 0);
    iframe.contentWindow.postMessage({ type: 'visibility', visible: isVisible }, msgTargetOrigin());
  } catch (err) { }
}

// Global IntersectionObserver for iframes
const iframeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.target.contentWindow) {
      const isVisible = !document.hidden && entry.isIntersecting;
      entry.target.contentWindow.postMessage(
        { type: 'visibility', visible: isVisible },
        msgTargetOrigin()
      );
    }
  });
}, { threshold: 0.15 });

// Since the page content changes dynamically, we need a MutationObserver to observe new iframes
const bodyObserver = new MutationObserver((mutations) => {
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === 1) {
        if (node.tagName === 'IFRAME' && node.src.includes('aether-player')) {
          iframeObserver.observe(node);
          checkAndSendVisibility(node);
          node.addEventListener('load', () => checkAndSendVisibility(node));
        } else {
          const iframes = node.querySelectorAll ? node.querySelectorAll("iframe[src*='aether-player']") : [];
          iframes.forEach(iframe => {
            iframeObserver.observe(iframe);
            checkAndSendVisibility(iframe);
            iframe.addEventListener('load', () => checkAndSendVisibility(iframe));
          });
        }
      }
    });
  });
});
bodyObserver.observe(document.body, { childList: true, subtree: true });

// Also observe any initially present iframes
document.querySelectorAll("iframe[src*='aether-player']").forEach(iframe => {
  iframeObserver.observe(iframe);
  checkAndSendVisibility(iframe);
  iframe.addEventListener('load', () => checkAndSendVisibility(iframe));
});

// Pause when browser tab is inactive, resume if in view when returning
document.addEventListener("visibilitychange", () => {
  const iframes = document.querySelectorAll("iframe[src*='aether-player']");
  iframes.forEach(iframe => {
    if (iframe.contentWindow) {
      if (document.hidden) {
        iframe.contentWindow.postMessage({ type: 'visibility', visible: false }, msgTargetOrigin());
      } else {
        checkAndSendVisibility(iframe);
      }
    }
  });
});

function getActivePlayerIframe() {
  const ids = ['#vixenPlayerIframe', '#courseIframe', '#streamPlayerIframe', '.course-player-frame'];
  for (const sel of ids) {
    const el = document.querySelector(sel);
    if (el && el.contentWindow && el.offsetWidth > 0 && el.offsetHeight > 0) return el;
  }
  const iframes = document.querySelectorAll("iframe[src*='aether-player']");
  for (const iframe of iframes) {
    if (iframe.contentWindow && iframe.offsetWidth > 0 && iframe.offsetHeight > 0 && !iframe.closest('[hidden], .hidden, [style*="display: none"]')) {
      return iframe;
    }
  }
  return iframes[0] || null;
}

const PLAYER_SHORTCUT_KEYS = new Set([
  ' ', 'k', 'j', 'l', 'm', 'f', 't', 'c',
  'arrowleft', 'arrowright', 'arrowup', 'arrowdown',
  'home', 'end', '<', '>', ',', '.',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
]);

// Forward keyboard shortcuts to the video player iframe when the main page has focus
document.addEventListener("keydown", (e) => {
  if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;

  const keyLower = String(e.key || '').toLowerCase();
  if (PLAYER_SHORTCUT_KEYS.has(keyLower)) {
    const iframe = getActivePlayerIframe();
    if (iframe && iframe.contentWindow) {
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'home', 'end'].includes(keyLower)) {
        e.preventDefault();
      }
      iframe.contentWindow.postMessage({
        type: 'keydown',
        key: e.key,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey
      }, msgTargetOrigin());
    }
  }
}, true);

// When clicking empty space on the page, restore focus toward the player iframe
document.addEventListener('click', (e) => {
  if (e.target && e.target.closest && e.target.closest('a, button, input, textarea, select, .vixen-model-link, [role="button"], label')) {
    return;
  }
  const iframe = getActivePlayerIframe();
  if (iframe) {
    try { iframe.focus(); } catch (err) {}
  }
});

