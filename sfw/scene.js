/* WebGL scenes — hero fly-through, trophy room.
   Each factory returns { dispose } and self-degrades if WebGL is unavailable. */
(function () {
  const T = window.THREE;
  const reduced = () => document.body.classList.contains('rm');
  const mobile = () => window.innerWidth < 1024;

  function makeRenderer(canvas, alpha) {
    if (!T) return null;
    let r;
    try {
      r = new T.WebGLRenderer({ canvas, antialias: !mobile(), alpha: !!alpha, powerPreference: 'high-performance' });
    } catch (e) { console.error('WebGL unavailable', e); return null; }
    r.setPixelRatio(Math.min(window.devicePixelRatio, mobile() ? 1.5 : 2));
    return r;
  }
  function texFrom(cv) { const t = new T.CanvasTexture(cv); t.anisotropy = 4; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t; }
  function glowPlane(color, size) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const c = cv.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, color); g.addColorStop(.35, color.replace('rgb', 'rgba').replace(')', ',.35)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    const m = new T.Mesh(
      new T.PlaneGeometry(size, size),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), blending: T.AdditiveBlending, depthWrite: false, transparent: true, side: T.DoubleSide })
    );
    return m;
  }

  function softTex(core) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const c = cv.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, `rgba(255,255,255,${core})`);
    g.addColorStop(.4, `rgba(255,255,255,${core * .45})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(cv);
  }

  function createAtmosphere(scene, opts) {
    opts = opts || {};
    const motion = opts.motion || 'drift';
    const baseColor = new T.Color(opts.color != null ? opts.color : 0x0a0a14);
    const baseDensity = opts.density != null ? opts.density : .03;
    const breathAmp = opts.breathAmp != null ? opts.breathAmp : baseDensity * .25;
    const breathSpeed = opts.breathSpeed || .06;
    const warmTint = new T.Color(opts.warmTint != null ? opts.warmTint : 0x2b2116);
    const coolTint = new T.Color(opts.coolTint != null ? opts.coolTint : 0x121b2b);

    const fog = new T.FogExp2(baseColor.getHex(), baseDensity);
    scene.fog = fog;

    const mistTex = softTex(.55);
    const mistGroup = new T.Group(); scene.add(mistGroup);
    const layerDefs = opts.layers || [];
    const layers = layerDefs.map((d, i) => {
      const mat = new T.MeshBasicMaterial({
        map: mistTex, transparent: true, depthWrite: false,
        opacity: d.op, fog: false, side: T.DoubleSide
      });
      const m = new T.Mesh(new T.PlaneGeometry(d.w, d.h), mat);
      m.position.set(d.x || 0, d.y, d.z);
      m.userData = { def: d, phase: Math.random() * Math.PI * 2, baseOp: d.op };
      mistGroup.add(m);
      return m;
    });

    const du = opts.dust || {};
    const N = du.count != null ? du.count : 200;
    const spanX = du.spanX || 40, spanY = du.spanY || 16, spanZ = du.spanZ || 80;
    const zBase = du.zBase != null ? du.zBase : 6;
    const pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - .5) * spanX;
      pos[i * 3 + 1] = (Math.random() - .5) * spanY;
      pos[i * 3 + 2] = zBase - Math.random() * spanZ;
      seed[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new T.BufferGeometry();
    dustGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const dustTex = softTex(1);
    const dustBaseOp = du.opacity != null ? du.opacity : .3;
    const dust = new T.Points(dustGeo, new T.PointsMaterial({
      size: du.size || .12, map: dustTex, color: du.color != null ? du.color : 0xbfc9ff,
      transparent: true, opacity: dustBaseOp, depthWrite: false,
      blending: T.AdditiveBlending, fog: true
    }));
    scene.add(dust);

    function update(t, camera, light) {
      fog.density = baseDensity + Math.sin(t * breathSpeed) * breathAmp;
      const mix = Math.sin(t * breathSpeed * .5) * .5 + .5;
      fog.color.copy(baseColor).lerp(mix > .5 ? warmTint : coolTint, Math.abs(mix - .5) * .6);

      if (light && light.userData.baseIntensity != null) {
        light.intensity = light.userData.baseIntensity * (1 + Math.sin(t * .17) * .05 - Math.max(0, Math.sin(t * .61)) * .06);
      }

      layers.forEach(m => {
        const ud = m.userData, d = ud.def;
        m.material.opacity = ud.baseOp * (.65 + Math.sin(t * .18 + ud.phase) * .35);
        m.position.x += d.speed || 0;
        const wrap = d.wrap || 30;
        if (m.position.x > wrap) m.position.x = -wrap;
        if (m.position.x < -wrap) m.position.x = wrap;
      });

      const p = dustGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        const s = seed[i];
        p[i * 3] += Math.sin(t * .25 + s) * .0025;
        p[i * 3 + 1] += .002 + Math.cos(t * .2 + s) * .0008;
        if (p[i * 3 + 1] > spanY / 2) p[i * 3 + 1] = -spanY / 2;
      }
      dustGeo.attributes.position.needsUpdate = true;
      dust.material.opacity = dustBaseOp * (.7 + Math.sin(t * .4) * .3);
    }

    function dispose() {
      layers.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
      while (mistGroup.children.length) mistGroup.remove(mistGroup.children[0]);
      scene.remove(mistGroup);
      mistTex.dispose();
      dustGeo.dispose(); dust.material.dispose(); dustTex.dispose(); scene.remove(dust);
    }

    return { update, dispose, fog };
  }

  /* =============== HERO =============== */
  function hero(canvas, games) {
    const r = makeRenderer(canvas, true); if (!r) return { dispose() { } };
    const isMobile = mobile();

    r.toneMapping = T.LinearToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputEncoding = T.sRGBEncoding;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(52, 1, .1, 220);

    const atmo = createAtmosphere(scene, {
      motion: 'drift',
      color: 0x0a0a0f, density: .022, breathAmp: .006, breathSpeed: .05,
      warmTint: 0x2a1f18, coolTint: 0x121a2c,
      layers: [
        { x: -6, y: -1.5, z: 2, w: 40, h: 14, op: .05, speed: .01, wrap: 26 },
        { x: 8, y: 2, z: -10, w: 60, h: 20, op: .07, speed: -.008, wrap: 30 },
        { x: -5, y: -.5, z: -25, w: 70, h: 24, op: .06, speed: .006, wrap: 28 }
      ],
      dust: { count: isMobile ? 120 : 200, spanX: 40, spanY: 16, spanZ: 60, zBase: 6, size: .12, color: 0xbfc9ff, opacity: .24 }
    });

    function getAccent(game) {
      const pal = ['#c9a44c', '#7c5cff', '#00e6a7', '#ff6b4a', '#4a9eff', '#e64aff', '#ff9f43', '#42d6c9', '#d94a7b', '#8bc34a', '#6c7ae0', '#e0c846'];
      if (!game || !game.accentColor) return pal[0];
      const n = parseInt(game.accentColor.slice(1), 16);
      const lr = n >> 16 & 255, lg = n >> 8 & 255, lb = n & 255;
      const lum = (lr * 299 + lg * 587 + lb * 114) / 1000;
      if (lum > 200) {
        let h = 2166136261;
        for (let i = 0; i < game.slug.length; i++) { h ^= game.slug.charCodeAt(i); h = Math.imul(h, 16777619); }
        return pal[(h >>> 0) % pal.length];
      }
      return game.accentColor;
    }
    function hexInt(h) { return parseInt((h || '#7c5cff').slice(1), 16); }
    function hexRgb(h) { const n = hexInt(h); return [(n >> 16 & 255), (n >> 8 & 255), (n & 255)]; }

    const maxAniso = r.capabilities ? r.capabilities.getMaxAnisotropy() : 4;
    function hdTex(cv) {
      const t = new T.CanvasTexture(cv);
      t.anisotropy = maxAniso;
      if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      return t;
    }

    function makeCardGeo(w, h) {
      const cr = w * .07;
      const shape = new T.Shape();
      const hw = w / 2, hh = h / 2;
      shape.moveTo(-hw + cr, -hh);
      shape.lineTo(hw - cr, -hh);
      shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
      shape.lineTo(hw, hh - cr);
      shape.quadraticCurveTo(hw, hh, hw - cr, hh);
      shape.lineTo(-hw + cr, hh);
      shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
      shape.lineTo(-hw, -hh + cr);
      shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
      const geo = new T.ExtrudeGeometry(shape, {
        depth: .06, bevelEnabled: true,
        bevelThickness: .025, bevelSize: .025,
        bevelSegments: 4, curveSegments: 12
      });
      geo.translate(0, 0, -.025);
      const uv = geo.attributes.uv;
      const m = 0.02;
      for (let i = 0; i < uv.count; i++) {
        const u = (uv.getX(i) + hw) / w;
        const v = (uv.getY(i) + hh) / h;
        uv.setXY(i, m + u * (1 - 2 * m), m + v * (1 - 2 * m));
      }
      uv.needsUpdate = true;
      return geo;
    }

    const edgeMat = new T.MeshStandardMaterial({ color: 0x1e1e28, roughness: .5, metalness: .15, transparent: true });

    function makeCard(game, cardW, cardH, texSize) {
      const cv = document.createElement('canvas');
      const W = texSize || 512;
      const H = Math.round(W * (cardH / cardW));
      cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d');
      const cr = W * .08;

      ctx.beginPath();
      ctx.moveTo(cr, 0); ctx.lineTo(W - cr, 0); ctx.quadraticCurveTo(W, 0, W, cr);
      ctx.lineTo(W, H - cr); ctx.quadraticCurveTo(W, H, W - cr, H);
      ctx.lineTo(cr, H); ctx.quadraticCurveTo(0, H, 0, H - cr);
      ctx.lineTo(0, cr); ctx.quadraticCurveTo(0, 0, cr, 0);
      ctx.closePath(); ctx.clip();

      ctx.fillStyle = '#0a0a0f'; ctx.fillRect(0, 0, W, H);

      const tex = hdTex(cv);
      const faceMat = new T.MeshPhysicalMaterial({
        map: tex, roughness: .8, metalness: 0,
        clearcoat: .02, clearcoatRoughness: .5,
        transparent: true
      });
      const geo = makeCardGeo(cardW, cardH);
      const mesh = new T.Mesh(geo, [faceMat, edgeMat.clone()]);
      mesh.castShadow = true;

      if (game && game.coverImage) {
        const img = new Image();
        img.onload = () => {
          const imgAspect = img.width / img.height;
          const cvAspect = W / H;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          if (imgAspect > cvAspect) {
            sw = img.height * cvAspect;
            sx = (img.width - sw) / 2;
          } else {
            sh = img.width / cvAspect;
            sy = (img.height - sh) / 2;
          }
          ctx.clearRect(0, 0, W, H);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cr, 0); ctx.lineTo(W - cr, 0); ctx.quadraticCurveTo(W, 0, W, cr);
          ctx.lineTo(W, H - cr); ctx.quadraticCurveTo(W, H, W - cr, H);
          ctx.lineTo(cr, H); ctx.quadraticCurveTo(0, H, 0, H - cr);
          ctx.lineTo(0, cr); ctx.quadraticCurveTo(0, 0, cr, 0);
          ctx.closePath(); ctx.clip();
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
          const bH = H * .18;
          const botGrad = ctx.createLinearGradient(0, H - bH, 0, H);
          botGrad.addColorStop(0, 'rgba(4,4,10,0)');
          botGrad.addColorStop(1, 'rgba(4,4,10,.35)');
          ctx.fillStyle = botGrad; ctx.fillRect(0, H - bH, W, bH);
          ctx.restore();
          tex.needsUpdate = true;
        };
        img.src = game.coverImage;
      } else if (game && window.GVArt) {
        window.GVArt.drawCover(cv, game, W);
        tex.needsUpdate = true;
      }

      return mesh;
    }

    // --- Lighting ---
    scene.add(new T.AmbientLight(0xe8e8f0, .55));
    const keyLight = new T.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(5, 6, 8);
    keyLight.userData.baseIntensity = 1.3;
    scene.add(keyLight);

    const rimLight = new T.PointLight(0xd0d8ff, .5, 50);
    rimLight.position.set(-6, 2, 4);
    scene.add(rimLight);

    // --- Particle field ---
    const N = isMobile ? 900 : 1500;
    const pPos = new Float32Array(N * 3), pCol = new Float32Array(N * 3);
    const pal = [[.49, .36, 1], [0, .9, .69], [1, .69, .13], [1, 1, 1]];
    for (let i = 0; i < N; i++) {
      pPos[i * 3] = (Math.random() - .5) * 80;
      pPos[i * 3 + 1] = (Math.random() - .5) * 45;
      pPos[i * 3 + 2] = -Math.random() * 60 + 10;
      const c = pal[(Math.random() * pal.length) | 0];
      pCol[i * 3] = c[0]; pCol[i * 3 + 1] = c[1]; pCol[i * 3 + 2] = c[2];
    }
    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pPos, 3));
    pg.setAttribute('color', new T.BufferAttribute(pCol, 3));
    const pCv = document.createElement('canvas'); pCv.width = pCv.height = 64;
    const pCtx = pCv.getContext('2d');
    const pGrad = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    pGrad.addColorStop(0, 'rgba(255,255,255,1)');
    pGrad.addColorStop(.4, 'rgba(255,255,255,.8)');
    pGrad.addColorStop(1, 'rgba(255,255,255,0)');
    pCtx.fillStyle = pGrad; pCtx.fillRect(0, 0, 64, 64);
    const pTex = new T.CanvasTexture(pCv);
    const stars = new T.Points(pg, new T.PointsMaterial({
      size: .28, map: pTex, vertexColors: true, transparent: true,
      opacity: .8, blending: T.AdditiveBlending, depthWrite: false
    }));
    scene.add(stars);

    /* ==========================================================
       6 Discrete Stage Cards: EXACTLY 1 CARD PER STAGE!
       Alternating Layout:
       - Stage 0: Text LEFT  -> Card RIGHT (x = +3.3) [Red Dead Redemption 2]
       - Stage 1: Text RIGHT -> Card LEFT  (x = -3.3) [Grand Theft Auto V]
       - Stage 2: Text LEFT  -> Card RIGHT (x = +3.3) [Cyberpunk 2077]
       - Stage 3: Text RIGHT -> Card LEFT  (x = -3.3) [Elden Ring]
       - Stage 4: Text LEFT  -> Card RIGHT (x = +3.3) [Baldur's Gate 3]
       - Stage 5: Text RIGHT -> Card LEFT  (x = -3.3) [Assassin's Creed Origins]
       Cards smoothly appear from behind (depth) as each stage activates.
       ========================================================== */
    const STAGE_CARDS = [
      { stage: 0, gi: 0, side: 1, x: 4.8, y: 0, z: 0, ry: -0.22, rz: 0.02, w: 3.4, h: 4.6 },
      { stage: 1, gi: 1, side: -1, x: -4.8, y: 0, z: 0, ry: 0.22, rz: -0.02, w: 3.4, h: 4.6 },
      { stage: 2, gi: 8, side: 1, x: 4.8, y: 0, z: 0, ry: -0.22, rz: 0.02, w: 3.4, h: 4.6 },
      { stage: 3, gi: 7, side: -1, x: -4.8, y: 0, z: 0, ry: 0.22, rz: -0.02, w: 3.4, h: 4.6 },
      { stage: 4, gi: 6, side: 1, x: 4.8, y: 0, z: 0, ry: -0.22, rz: 0.02, w: 3.4, h: 4.6 },
      { stage: 5, gi: 9, side: -1, x: -4.8, y: 0, z: 0, ry: 0.22, rz: -0.02, w: 3.4, h: 4.6 }
    ];

    const cards = [];
    const stageWeights = [1, 0, 0, 0, 0, 0];
    let currentStage = 0;

    STAGE_CARDS.forEach(cfg => {
      if (cfg.gi >= games.length) return;
      const g = games[cfg.gi];
      const card = makeCard(g, cfg.w, cfg.h, isMobile ? 768 : 1024);

      const isInitial = cfg.stage === 0;
      card.position.set(cfg.x, cfg.y, isInitial ? cfg.z : cfg.z - 14);
      card.rotation.set(0, cfg.ry, cfg.rz);
      card.visible = isInitial;

      if (Array.isArray(card.material)) {
        card.material.forEach(m => { m.transparent = true; m.opacity = isInitial ? 1 : 0; });
      }

      const accent = getAccent(g);
      const rgb = hexRgb(accent);
      const gs = glowPlane('rgb(' + rgb.join(',') + ')', 3.8);
      gs.position.set(0, -2.4, 0);
      gs.rotation.x = -Math.PI / 2;
      gs.material.opacity = isInitial ? 0.22 : 0;
      card.add(gs);

      const gl = new T.PointLight(hexInt(accent), isInitial ? 0.25 : 0, 8);
      gl.position.set(cfg.x, cfg.y - 0.5, cfg.z - 0.6);
      scene.add(gl);

      card.userData = {
        stage: cfg.stage,
        side: cfg.side,
        baseX: cfg.x,
        baseY: cfg.y,
        baseZ: cfg.z,
        baseRy: cfg.ry,
        baseRz: cfg.rz,
        baseScale: 1,
        glowPlane: gs,
        glowLight: gl,
        phase: Math.random() * Math.PI * 2,
        period: 6 + Math.random() * 5
      };

      scene.add(card);
      cards.push(card);
    });

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    function onMove(e) {
      const clientX = e.clientX != null ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : null);
      const clientY = e.clientY != null ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : null);
      if (clientX === null || clientY === null) return;
      mouse.tx = (clientX / innerWidth - .5) * 2;
      mouse.ty = (clientY / innerHeight - .5) * 2;
    }
    function onTouchReset() {
      mouse.tx = 0;
      mouse.ty = 0;
    }
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('touchmove', onMove, { passive: true });
    addEventListener('touchend', onTouchReset, { passive: true });

    let raf, t = 0, live = true;
    const CAM_Z = 12.8;
    let isNarrow = innerWidth < 1024;
    let narrowLayouts = null;
    function applyNarrowCardLayout(card, w, h) {
      const aspect = w / Math.max(1, h);
      const halfH = Math.tan((cam.fov * Math.PI) / 360) * CAM_Z;
      const halfW = halfH * aspect;
      const isPhone = w <= 760;
      const isShort = h < 740;
      const ud = card.userData;
      const custom = narrowLayouts && narrowLayouts[ud.stage];
      const centerFracY = custom ? custom.centerFracY : (isPhone ? (isShort ? 0.29 : 0.31) : 0.34);
      const maxCardHFrac = custom ? custom.heightFrac : (isPhone ? (isShort ? 0.30 : 0.32) : 0.35);
      const maxCardWFrac = isPhone ? 0.52 : 0.44;
      const hCap = (maxCardHFrac * 2 * halfH) / 4.6;
      const wCap = (maxCardWFrac * 2 * halfW) / 3.4;
      const targetScale = Math.max(0.42, Math.min(0.88, hCap, wCap));
      const targetY = (0.5 - centerFracY) * 2 * halfH;

      ud.baseX = 0;
      ud.baseY = targetY;
      ud.baseScale = targetScale;
      ud.baseRy = ud.side * -0.15;
      ud.baseRz = ud.side * 0.015;
      if (ud.glowLight) ud.glowLight.position.set(0, ud.baseY - 0.45, ud.baseZ - 0.6);
    }
    function updateCardAlignment(w, h) {
      isNarrow = w < 1024;
      const aspect = w / Math.max(1, h);
      const halfH = Math.tan((cam.fov * Math.PI) / 360) * CAM_Z;
      const halfW = halfH * aspect;

      if (isNarrow) {
        cards.forEach(card => applyNarrowCardLayout(card, w, h));
      } else {
        // Keep desktop cards symmetrically centered around ~28% / 72% horizontally while clearing stage dots & text column
        const maxEdgeWorld = halfW * 0.84 - 1.75;
        const targetWorldX = Math.max(2.6, Math.min(halfW * 0.44, maxEdgeWorld));
        cards.forEach(card => {
          const ud = card.userData;
          ud.baseX = ud.side * targetWorldX;
          ud.baseY = 0;
          ud.baseScale = 1;
          ud.baseRy = ud.side * -0.22;
          ud.baseRz = ud.side * 0.02;
          if (ud.glowLight) ud.glowLight.position.set(ud.baseX, ud.baseY - 0.5, ud.baseZ - 0.6);
        });
      }
    }
    function resize() {
      const w = innerWidth, h = innerHeight;
      r.setSize(w, h, false);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      updateCardAlignment(w, h);
    }
    addEventListener('resize', resize); resize();

    function loop() {
      if (!live) return;
      raf = requestAnimationFrame(loop);
      t += .016;

      mouse.x += (mouse.tx - mouse.x) * .06;
      mouse.y += (mouse.ty - mouse.y) * .06;

      const parallaxAmpX = isNarrow ? 0.35 : 0.75;
      const parallaxAmpY = isNarrow ? 0.25 : 0.5;
      cam.position.set(mouse.x * parallaxAmpX, -mouse.y * parallaxAmpY, CAM_Z);
      cam.lookAt(0, 0, 0);

      // Smoothly interpolate weights for all stages
      for (let s = 0; s < 6; s++) {
        const targetW = (s === currentStage) ? 1.0 : 0.0;
        stageWeights[s] += (targetW - stageWeights[s]) * 0.085;
      }

      // Smoothly update each card
      cards.forEach(card => {
        const ud = card.userData;
        const w = stageWeights[ud.stage];

        if (w < 0.008) {
          card.visible = false;
          if (ud.glowLight) ud.glowLight.intensity = 0;
          return;
        }

        card.visible = true;

        // Glides in smoothly from behind (baseZ - 14 -> baseZ)
        const zOffset = (1 - w) * -14;
        const floatY = Math.sin(t / ud.period * Math.PI * 2 + ud.phase) * 0.05;

        card.position.x = ud.baseX;
        card.position.y = ud.baseY + floatY;
        card.position.z = ud.baseZ + zOffset;

        // Subtle idle sway keeps mobile alive even without pointer hover
        const idleRy = isNarrow ? Math.sin(t * 0.55 + ud.phase) * 0.045 : 0;
        card.rotation.y = ud.baseRy + idleRy + (mouse.x * 0.08);
        card.rotation.z = ud.baseRz + (mouse.y * 0.03);

        const scale = ud.baseScale * (0.82 + 0.18 * w);
        card.scale.set(scale, scale, scale);

        const op = Math.max(0, Math.min(1, w));
        if (Array.isArray(card.material)) {
          card.material.forEach(m => { m.opacity = op; });
        }
        if (ud.glowPlane) ud.glowPlane.material.opacity = 0.22 * op;
        if (ud.glowLight) ud.glowLight.intensity = 0.25 * op;
      });

      stars.material.opacity = .55 + Math.sin(t * 1.2) * .2;
      stars.rotation.y += .0003;
      stars.rotation.x = mouse.y * .03;

      atmo.update(t, cam, keyLight);
      r.render(scene, cam);
    }
    if (!reduced()) loop(); else r.render(scene, cam);

    return {
      setStage(idx) {
        if (idx >= 0 && idx < 6) {
          currentStage = idx;
        }
      },
      setNarrowCardLayout(layouts) {
        narrowLayouts = layouts || null;
        if (innerWidth < 1024) {
          cards.forEach(card => applyNarrowCardLayout(card, innerWidth, innerHeight));
        }
      },
      getStage() {
        return currentStage;
      },
      dispose() {
        live = false; cancelAnimationFrame(raf);
        removeEventListener('pointermove', onMove);
        removeEventListener('touchmove', onMove);
        removeEventListener('touchend', onTouchReset);
        removeEventListener('resize', resize);
        atmo.dispose();
        scene.traverse(o => {
          o.geometry && o.geometry.dispose();
          if (o.material) {
            (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
          }
        });
        r.dispose();
      }
    };
  }

  /* =============== TROPHIES =============== */
  function trophies(canvas) {
    const r = makeRenderer(canvas, true); if (!r) return { dispose() { } };
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(40, (canvas.clientWidth || 300) / (canvas.clientHeight || 200), .1, 50);
    cam.position.set(0, 0, 5);
    scene.add(new T.AmbientLight(0xffffff, .8));

    let raf, live = true;
    function loop() {
      if (!live) return; raf = requestAnimationFrame(loop);
      r.render(scene, cam);
    }
    loop();

    return { dispose() { live = false; cancelAnimationFrame(raf); r.dispose(); } };
  }

  window.GVScene = { hero, trophies, available: !!T };
})();
