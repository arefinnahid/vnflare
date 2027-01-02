/* Procedural key-art generator — every cover, hero and screenshot in the vault is
   drawn to canvas at runtime, so the site is fully self-contained (no external images). */
(function () {
  const cache = new Map();

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let s = seed || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function shade(h, f) { const [r, g, b] = hex2rgb(h); const c = v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))); return `rgb(${c(r)},${c(g)},${c(b)})`; }
  window.GV_shade = shade;

  /* ---- cover art: layered gradient + geometry + typography ---- */
  function drawCover(cv, game, W) {
    W = W || 600; const H = Math.round(W * 4 / 3);
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), r = rng(hash(game.slug));
    // Remap very light accent colors — pick from a curated palette per game
    const [lr, lg, lb] = hex2rgb(game.accentColor);
    const lum = (lr * 299 + lg * 587 + lb * 114) / 1000;
    const accentPalette = [
      '#c9a44c', // warm gold
      '#7c5cff', // deep violet
      '#00e6a7', // emerald
      '#ff6b4a', // coral
      '#4a9eff', // sky blue
      '#e64aff', // magenta
      '#ff9f43', // amber
      '#42d6c9', // teal
      '#d94a7b', // rose
      '#8bc34a', // leaf green
      '#6c7ae0', // lavender
      '#e0c846', // saffron
    ];
    const a = lum > 200 ? accentPalette[hash(game.slug) % accentPalette.length] : game.accentColor;
    const style = hash(game.slug) % 4;

    // deep base gradient with multiple color stops
    const bg = x.createLinearGradient(0, 0, W * .2, H);
    bg.addColorStop(0, shade(a, -0.55));
    bg.addColorStop(.3, shade(a, -0.75));
    bg.addColorStop(.7, shade(a, -0.88));
    bg.addColorStop(1, '#04040a');
    x.fillStyle = bg; x.fillRect(0, 0, W, H);

    // secondary diagonal wash
    const bg2 = x.createLinearGradient(W, 0, 0, H);
    bg2.addColorStop(0, shade(a, -0.4));
    bg2.addColorStop(.5, 'rgba(0,0,0,0)');
    bg2.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = .25; x.fillStyle = bg2; x.fillRect(0, 0, W, H); x.globalAlpha = 1;

    // large ambient orb
    const orbX = W * (.25 + r() * .5), orbY = H * (.2 + r() * .25);
    const orb = x.createRadialGradient(orbX, orbY, 0, orbX, orbY, W * .9);
    orb.addColorStop(0, shade(a, .3));
    orb.addColorStop(.25, shade(a, -.15));
    orb.addColorStop(.6, shade(a, -.5));
    orb.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = .7; x.fillStyle = orb; x.fillRect(0, 0, W, H); x.globalAlpha = 1;

    // secondary smaller highlight orb
    const ob2X = W * (.5 + r() * .4), ob2Y = H * (.15 + r() * .2);
    const orb2 = x.createRadialGradient(ob2X, ob2Y, 0, ob2X, ob2Y, W * .35);
    orb2.addColorStop(0, shade(a, .5));
    orb2.addColorStop(.5, shade(a, .05));
    orb2.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = .3; x.fillStyle = orb2; x.fillRect(0, 0, W, H); x.globalAlpha = 1;

    x.save();
    if (style === 0) {                        // sun-disc + horizon + light shafts
      // light shafts behind sun
      x.save();
      x.globalAlpha = .12;
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI / 2 + (r() - .5) * 1.8;
        const w = W * (.02 + r() * .04);
        x.beginPath();
        x.moveTo(W / 2 - w, H * .42);
        x.lineTo(W / 2 + w, H * .42);
        x.lineTo(W / 2 + Math.cos(angle) * W * 1.2 + w * 3, H * .42 + Math.sin(angle) * H);
        x.lineTo(W / 2 + Math.cos(angle) * W * 1.2 - w * 3, H * .42 + Math.sin(angle) * H);
        x.closePath();
        x.fillStyle = shade(a, .4); x.fill();
      }
      x.restore();
      // sun disc
      const sunG = x.createRadialGradient(W / 2, H * .42, 0, W / 2, H * .42, W * .27);
      sunG.addColorStop(0, shade(a, .6));
      sunG.addColorStop(.7, shade(a, .3));
      sunG.addColorStop(1, shade(a, .15));
      x.beginPath(); x.arc(W / 2, H * .42, W * .27, 0, 7); x.fillStyle = sunG; x.fill();
      // scanline cutouts
      x.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 9; i++) {
        const yy = H * .42 + i * W * .045;
        x.fillRect(0, yy, W, W * .01 + i * 1.2);
      }
      x.globalCompositeOperation = 'source-over';
      // glow haze around sun
      const haze = x.createRadialGradient(W / 2, H * .42, W * .2, W / 2, H * .42, W * .55);
      haze.addColorStop(0, shade(a, .35));
      haze.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalAlpha = .25; x.fillStyle = haze; x.fillRect(0, 0, W, H); x.globalAlpha = 1;

    } else if (style === 1) {                 // mountain ridges + atmosphere
      // atmospheric mist layer
      const mist = x.createLinearGradient(0, H * .35, 0, H * .65);
      mist.addColorStop(0, 'rgba(0,0,0,0)');
      mist.addColorStop(.5, shade(a, -.2));
      mist.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalAlpha = .15; x.fillStyle = mist; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      // mountain layers
      for (let l = 0; l < 5; l++) {
        x.beginPath(); x.moveTo(0, H);
        const base = H * (.42 + l * .1);
        for (let i = 0; i <= 16; i++) {
          const px = W * i / 16;
          const py = base - (r() * H * .18) * (1 - l * .15) * (Math.sin(i / 16 * Math.PI) * .6 + .4);
          if (i === 0) x.moveTo(px, H);
          x.lineTo(px, py);
        }
        x.lineTo(W, H); x.closePath();
        const mG = x.createLinearGradient(0, base - H * .15, 0, H);
        mG.addColorStop(0, shade(a, -.35 + l * .08));
        mG.addColorStop(1, shade(a, -.65 + l * .1));
        x.fillStyle = mG; x.globalAlpha = .85 + l * .03; x.fill();
      }

    } else if (style === 2) {                 // arch / gate with glow
      // radial glow behind gate
      const gateG = x.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .4, W * .45);
      gateG.addColorStop(0, shade(a, .4));
      gateG.addColorStop(.5, shade(a, -.1));
      gateG.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalAlpha = .3; x.fillStyle = gateG; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      // concentric arches
      x.strokeStyle = shade(a, .35); x.lineWidth = W * .01;
      x.shadowColor = shade(a, .3); x.shadowBlur = W * .03;
      for (let i = 0; i < 6; i++) {
        const s = 1 - i * .14;
        x.globalAlpha = 1 - i * .12;
        x.beginPath(); x.arc(W / 2, H * .55, W * .34 * s, Math.PI, 0); x.stroke();
      }
      x.shadowBlur = 0; x.globalAlpha = 1;
      // central pillar with gradient
      const pillarG = x.createLinearGradient(0, H * .15, 0, H * .7);
      pillarG.addColorStop(0, shade(a, .55));
      pillarG.addColorStop(1, shade(a, .1));
      x.fillStyle = pillarG; x.globalAlpha = .3;
      x.fillRect(W * .465, H * .15, W * .07, H * .5);
      x.globalAlpha = 1;

    } else {                                  // circuit grid + nodes
      x.strokeStyle = shade(a, .22); x.lineWidth = 1.4; x.globalAlpha = .45;
      x.shadowColor = shade(a, .3); x.shadowBlur = 4;
      for (let i = 0; i < 26; i++) {
        x.beginPath(); let px = r() * W, py = r() * H; x.moveTo(px, py);
        for (let s = 0; s < 6; s++) {
          r() > .5 ? px += (r() - .5) * W * .35 : py += (r() - .5) * H * .25;
          x.lineTo(px, py);
        }
        x.stroke();
      }
      x.shadowBlur = 0; x.globalAlpha = 1;
      // glowing nodes
      for (let i = 0; i < 35; i++) {
        const nx = r() * W, ny = r() * H, nr = 1.5 + r() * 3.5;
        const ng = x.createRadialGradient(nx, ny, 0, nx, ny, nr * 3);
        ng.addColorStop(0, shade(a, .6));
        ng.addColorStop(.5, shade(a, .2));
        ng.addColorStop(1, 'rgba(0,0,0,0)');
        x.globalAlpha = .3 + r() * .5; x.fillStyle = ng;
        x.fillRect(nx - nr * 3, ny - nr * 3, nr * 6, nr * 6);
        x.globalAlpha = .7 + r() * .3; x.fillStyle = shade(a, .5);
        x.beginPath(); x.arc(nx, ny, nr, 0, 7); x.fill();
      }
    }
    x.restore();
    x.globalAlpha = 1;

    // fine noise grain texture (composited via offscreen canvas)
    const nCv = document.createElement('canvas'); nCv.width = W; nCv.height = H;
    const nx2 = nCv.getContext('2d');
    const noiseD = nx2.createImageData(W, H);
    const nd = noiseD.data;
    for (let i = 0; i < nd.length; i += 4) {
      const v = (r() * 255) | 0;
      nd[i] = nd[i + 1] = nd[i + 2] = v;
      nd[i + 3] = 255;
    }
    nx2.putImageData(noiseD, 0, 0);
    x.globalAlpha = .045;
    x.drawImage(nCv, 0, 0);
    x.globalAlpha = 1;

    // dust + star particles with varying sizes
    for (let i = 0; i < 120; i++) {
      const px = r() * W, py = r() * H, pr = .5 + r() * 2;
      if (i < 20) {
        // brighter star particles
        const sg = x.createRadialGradient(px, py, 0, px, py, pr * 4);
        sg.addColorStop(0, 'rgba(255,255,255,.6)');
        sg.addColorStop(.4, 'rgba(255,255,255,.15)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = sg; x.globalAlpha = .4 + r() * .4;
        x.fillRect(px - pr * 4, py - pr * 4, pr * 8, pr * 8);
      }
      x.fillStyle = i % 4 ? '#fff' : shade(a, .5);
      x.globalAlpha = r() * .5;
      x.beginPath(); x.arc(px, py, pr * .5, 0, 7); x.fill();
    }
    x.globalAlpha = 1;

    // bottom scrim (taller, smoother)
    const sc = x.createLinearGradient(0, H * .38, 0, H);
    sc.addColorStop(0, 'rgba(4,4,9,0)');
    sc.addColorStop(.4, 'rgba(4,4,9,.45)');
    sc.addColorStop(.75, 'rgba(4,4,9,.85)');
    sc.addColorStop(1, 'rgba(4,4,9,.97)');
    x.fillStyle = sc; x.fillRect(0, H * .38, W, H * .62);

    // title typography with shadow depth
    x.textBaseline = 'alphabetic';
    const words = game.title.toUpperCase().split(' ');
    const lines = []; let cur = '';
    let size = W * (words.length > 2 ? .1 : .12);
    x.font = `700 ${size}px "Space Grotesk", system-ui, sans-serif`;
    words.forEach(w => {
      const t = cur ? cur + ' ' + w : w;
      if (x.measureText(t).width > W * .83 && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    lines.push(cur);
    while (lines.length * size * 1.05 > H * .28) { size *= .9; x.font = `700 ${size}px "Space Grotesk", system-ui, sans-serif`; }
    let ty = H * .93 - (lines.length - 1) * size * 1.02;

    // platform + year label (drawn dynamically relative to title top)
    x.fillStyle = shade(a, .5);
    x.font = `600 ${W * .03}px "Space Grotesk", system-ui, sans-serif`;
    x.letterSpacing = `${W * .014}px`;
    x.fillText((game.platforms[0] || 'PC').toUpperCase() + '  ·  ' + game.releaseYear, W * .085, ty - size * 0.7);
    x.letterSpacing = '0px';

    // text shadow for depth
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = W * .02; x.shadowOffsetY = W * .005;
    x.fillStyle = '#fff';
    lines.forEach(l => { x.fillText(l, W * .08, ty); ty += size * 1.02; });
    x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;

    // accent rule with glow
    x.shadowColor = a; x.shadowBlur = W * .025;
    x.fillStyle = a; x.fillRect(0, H - W * .01, W, W * .01);
    x.shadowColor = 'transparent'; x.shadowBlur = 0;

    // left edge sheen
    const sh = x.createLinearGradient(0, 0, W * .15, 0);
    sh.addColorStop(0, 'rgba(255,255,255,.1)');
    sh.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sh; x.fillRect(0, 0, W * .15, H);

    // vignette
    const vig = x.createRadialGradient(W / 2, H / 2, W * .35, W / 2, H / 2, W * .9);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.35)');
    x.fillStyle = vig; x.fillRect(0, 0, W, H);

    return cv;
  }

  /* ---- fake in-game screenshot ---- */
  function drawShot(cv, game, i, W) {
    W = W || 640; const H = Math.round(W * (i % 3 === 1 ? .75 : .5625));
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), r = rng(hash(game.slug + '#' + i)), a = game.accentColor;
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, shade(a, -.3)); sky.addColorStop(.55, shade(a, -.7)); sky.addColorStop(1, '#05050a');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const sunx = W * (.2 + r() * .6);
    const g = x.createRadialGradient(sunx, H * .45, 0, sunx, H * .45, W * .5);
    g.addColorStop(0, shade(a, .5)); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = .8; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    for (let l = 0; l < 5; l++) {
      x.beginPath(); x.moveTo(0, H);
      const base = H * (.45 + l * .11);
      for (let s = 0; s <= 14; s++) x.lineTo(W * s / 14, base - r() * H * (.2 - l * .03));
      x.lineTo(W, H); x.closePath();
      x.fillStyle = `rgba(${5 + l * 4},${5 + l * 4},${10 + l * 5},${.55 + l * .11})`; x.fill();
    }
    for (let p = 0; p < 60; p++) { x.fillStyle = '#fff'; x.globalAlpha = r() * .5; x.fillRect(r() * W, r() * H * .7, 1.5, 1.5); }
    x.globalAlpha = 1;
    // HUD flourish
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2;
    x.strokeRect(W * .06, H * .06, W * .16, H * .022);
    x.fillStyle = a; x.fillRect(W * .06, H * .06, W * .16 * (.3 + r() * .68), H * .022);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = `500 ${W * .022}px system-ui`;
    x.fillText(game.title, W * .06, H * .95);
    // letterbox + grain
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, W, H * .02); x.fillRect(0, H * .98, W, H * .02);
    return cv;
  }

  function coverURL(game, W) {
    const k = game.slug + '|' + (W || 600);
    if (cache.has(k)) return cache.get(k);
    const cv = document.createElement('canvas'); drawCover(cv, game, W || 600);
    const u = cv.toDataURL('image/webp', .9); cache.set(k, u); return u;
  }

  window.GVArt = { drawCover, drawShot, coverURL, shade };
})();
