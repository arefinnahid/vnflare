/* WebGL scenes — hero fly-through, 3D library shelf, trophy room.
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
      dust: { count: isMobile ? 80 : 200, spanX: 40, spanY: 16, spanZ: 60, zBase: 6, size: .12, color: 0xbfc9ff, opacity: .22 }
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
    const N = isMobile ? 500 : 1500;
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
      { stage: 0, gi: 0, x: 4.0, y: 0.1, z: 0, ry: -0.22, rz: 0.02, w: 3.4, h: 4.6 },
      { stage: 1, gi: 1, x: -4.0, y: 0.1, z: 0, ry: 0.22, rz: -0.02, w: 3.4, h: 4.6 },
      { stage: 2, gi: 8, x: 4.0, y: 0.1, z: 0, ry: -0.22, rz: 0.02, w: 3.4, h: 4.6 },
      { stage: 3, gi: 7, x: -4.0, y: 0.1, z: 0, ry: 0.22, rz: -0.02, w: 3.4, h: 4.6 },
      { stage: 4, gi: 6, x: 4.0, y: 0.1, z: 0, ry: -0.22, rz: 0.02, w: 3.4, h: 4.6 },
      { stage: 5, gi: 9, x: -4.0, y: 0.1, z: 0, ry: 0.22, rz: -0.02, w: 3.4, h: 4.6 }
    ];

    const cards = [];
    const stageWeights = [1, 0, 0, 0, 0, 0];
    let currentStage = 0;

    STAGE_CARDS.forEach(cfg => {
      if (cfg.gi >= games.length) return;
      const g = games[cfg.gi];
      const card = makeCard(g, cfg.w, cfg.h, isMobile ? 512 : 1024);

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
        baseX: cfg.x,
        baseY: cfg.y,
        baseZ: cfg.z,
        baseRy: cfg.ry,
        baseRz: cfg.rz,
        glowPlane: gs,
        glowLight: gl,
        phase: Math.random() * Math.PI * 2,
        period: 6 + Math.random() * 5
      };

      scene.add(card);
      cards.push(card);
    });

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    function onMove(e) { if (mobile()) return; mouse.tx = (e.clientX / innerWidth - .5) * 2; mouse.ty = (e.clientY / innerHeight - .5) * 2; }
    addEventListener('pointermove', onMove, { passive: true });

    let raf, t = 0, live = true;
    function resize() {
      const w = innerWidth, h = innerHeight;
      r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    addEventListener('resize', resize); resize();

    function loop() {
      if (!live) return;
      raf = requestAnimationFrame(loop);
      t += .016;

      mouse.x += (mouse.tx - mouse.x) * .06;
      mouse.y += (mouse.ty - mouse.y) * .06;

      cam.position.set(mouse.x * 0.75, -mouse.y * 0.5, 12.8);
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

        card.rotation.y = ud.baseRy + (mouse.x * 0.08);
        card.rotation.z = ud.baseRz + (mouse.y * 0.03);

        const scale = 0.82 + 0.18 * w;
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
      getStage() {
        return currentStage;
      },
      dispose() {
        live = false; cancelAnimationFrame(raf);
        removeEventListener('pointermove', onMove);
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

  /* =============== 3D LIBRARY SHELF =============== */
  function shelf(canvas, games, onSelect) {
    if (!games || !games.length) return { dispose() {} };
    const r = makeRenderer(canvas, true); if (!r) return { dispose() {} };
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(40, (canvas.clientWidth || 800) / (canvas.clientHeight || 500), 0.1, 100);
    cam.position.set(0, 0.22, 4.3);
    cam.lookAt(0, 0, 0);

    // Clean, balanced studio lighting without harsh specular glare or point light flares on cards
    const ambient = new T.AmbientLight(0xffffff, 0.95);
    scene.add(ambient);

    const keyLight = new T.DirectionalLight(0xffffff, 0.45);
    keyLight.position.set(3, 6, 5);
    scene.add(keyLight);

    const fillLight = new T.DirectionalLight(0xffffff, 0.25);
    fillLight.position.set(-3, -1, 3);
    scene.add(fillLight);

    const N = games.length;
    const cardW = 1.95;
    const cardH = cardW * 4 / 3;
    const cardD = 0.085;
    const minRadius = N > 1 ? 3.9 : 0;
    const radius = N > 1 ? Math.max(minRadius, (N * 2.55) / (2 * Math.PI)) : 0;
    const angleStep = N > 1 ? (2 * Math.PI) / N : 0;

    // Carousel Group
    const grp = new T.Group();
    if (N > 1) {
      grp.position.set(0, 0, -radius);
    } else {
      grp.position.set(0, 0, 0);
    }
    scene.add(grp);

    let targetColor = new T.Color(0x7c5cff);

    // Subtle floating stardust motes around carousel
    const dustCount = 45;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rDist = (radius || 3) + (Math.random() - 0.5) * 3.5;
      dustPos[i * 3] = Math.sin(ang) * rDist;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 3.2;
      dustPos[i * 3 + 2] = (radius ? -radius : 0) + Math.cos(ang) * rDist;
      dustSeeds[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new T.BufferGeometry();
    dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
    const dustTex = softTex(0.7);
    const dustMat = new T.PointsMaterial({
      size: 0.08,
      map: dustTex,
      color: 0xbfc9ff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const dustPoints = new T.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Collector's Edition Materials
    const boxGeo = new T.BoxGeometry(cardW, cardH, cardD);
    const sideMat = new T.MeshStandardMaterial({
      color: 0x1a1c28,
      roughness: 0.22,
      metalness: 0.85
    });
    const backMat = new T.MeshStandardMaterial({
      color: 0x07080f,
      roughness: 0.55,
      metalness: 0.15
    });

    const maxAniso = r.capabilities ? r.capabilities.getMaxAnisotropy() : 4;
    const cards = [];
    const interactiveMeshes = [];

    // Cover texture generator with luxury lacquer finish
    function makeCoverTexture(game) {
      const cv = document.createElement('canvas');
      const W = 512;
      const H = Math.round(W * 4 / 3);
      cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d');
      const cr = W * 0.065;

      function renderBase() {
        ctx.clearRect(0, 0, W, H);
        if (window.GVArt && typeof window.GVArt.drawCover === 'function') {
          window.GVArt.drawCover(cv, game, W);
        } else {
          ctx.fillStyle = game.accentColor || '#1e2230';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 24px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(game.title || '', W / 2, H / 2);
        }
      }
      renderBase();

      const tex = new T.CanvasTexture(cv);
      tex.anisotropy = maxAniso;
      if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding;

      if (game.coverImage) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const iA = img.width / img.height, cA = W / H;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          if (iA > cA) { sw = img.height * cA; sx = (img.width - sw) / 2; }
          else { sh = img.width / cA; sy = (img.height - sh) / 2; }

          ctx.clearRect(0, 0, W, H);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cr, 0); ctx.lineTo(W - cr, 0);
          ctx.quadraticCurveTo(W, 0, W, cr); ctx.lineTo(W, H - cr);
          ctx.quadraticCurveTo(W, H, W - cr, H); ctx.lineTo(cr, H);
          ctx.quadraticCurveTo(0, H, 0, H - cr); ctx.lineTo(0, cr);
          ctx.quadraticCurveTo(0, 0, cr, 0); ctx.closePath(); ctx.clip();
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);

          // Subtle contrast bottom vignette
          const bG = ctx.createLinearGradient(0, H * 0.7, 0, H);
          bG.addColorStop(0, 'rgba(0,0,0,0)');
          bG.addColorStop(1, 'rgba(0,0,0,0.5)');
          ctx.fillStyle = bG;
          ctx.fillRect(0, H * 0.7, W, H * 0.3);

          ctx.restore();
          tex.needsUpdate = true;
        };
        img.src = game.coverImage;
      }

      return tex;
    }

    // Build physical game boxes
    for (let i = 0; i < N; i++) {
      const g = games[i];
      const tex = makeCoverTexture(g);
      const faceMat = new T.MeshStandardMaterial({
        map: tex,
        roughness: 0.85,
        metalness: 0.0,
        transparent: true,
        opacity: 1
      });

      // Box materials: [right, left, top, bottom, front, back]
      const mats = [
        sideMat, sideMat, sideMat, sideMat,
        faceMat, backMat
      ];

      const mesh = new T.Mesh(boxGeo, mats);
      const theta = N > 1 ? i * angleStep : 0;
      if (N > 1) {
        mesh.position.set(radius * Math.sin(theta), 0, radius * Math.cos(theta));
        mesh.rotation.y = theta;
      } else {
        mesh.position.set(0, 0, 0);
      }

      mesh.userData = { index: i, theta, game: g };
      grp.add(mesh);
      cards.push(mesh);
      interactiveMeshes.push(mesh);
    }

    let raf, live = true;
    let rotY = 0, targetRotY = 0;
    let rotVel = 0;
    let bankZ = 0;
    let activeIndex = -1;

    // Critically damped spring parameters
    const springK = 0.082;
    const springDamping = 0.82;

    function snapToNearest() {
      if (N <= 1) return;
      const curStep = -targetRotY / angleStep;
      const targetStep = Math.round(curStep);
      targetRotY = -targetStep * angleStep;
    }

    function setActive(idx, notify) {
      if (idx === activeIndex) return;
      activeIndex = idx;
      const g = games[activeIndex];
      if (g) {
        const hex = g.accentColor || '#7c5cff';
        targetColor.set(hex);
      }
      if (notify && typeof onSelect === 'function') {
        onSelect(activeIndex, false);
      }
    }

    // Initial select
    if (games.length) {
      setActive(0, true);
    }

    // Interactive pointer & parallax gyro tracking
    const raycaster = new T.Raycaster();
    const mouse = new T.Vector2();
    let isDragging = false;
    let startX = 0, startY = 0;
    let lastX = 0, lastTime = 0;
    let velocity = 0;
    let hasMoved = false;

    let targetMouseX = 0, targetMouseY = 0;
    let smoothMouseX = 0, smoothMouseY = 0;

    function getPointerPos(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.clientX != null ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY != null ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      return {
        x: ((clientX - rect.left) / rect.width) * 2 - 1,
        y: -((clientY - rect.top) / rect.height) * 2 + 1,
        rawX: clientX,
        rawY: clientY
      };
    }

    function onPointerDown(e) {
      isDragging = true;
      hasMoved = false;
      const pos = getPointerPos(e);
      startX = pos.rawX;
      startY = pos.rawY;
      lastX = pos.rawX;
      lastTime = performance.now();
      velocity = 0;
      canvas.style.cursor = 'grabbing';
    }

    function onPointerMove(e) {
      const pos = getPointerPos(e);
      targetMouseX = Math.max(-1, Math.min(1, pos.x));
      targetMouseY = Math.max(-1, Math.min(1, pos.y));

      if (isDragging && N > 1) {
        const dx = pos.rawX - lastX;
        const dy = pos.rawY - startY;
        if (Math.abs(pos.rawX - startX) > 4 || Math.abs(dy) > 4) {
          hasMoved = true;
        }
        const now = performance.now();
        const dt = Math.max(1, now - lastTime);
        velocity = (dx / (canvas.clientWidth || 800)) * (1000 / dt) * 0.045;
        lastX = pos.rawX;
        lastTime = now;

        targetRotY += (dx / (canvas.clientWidth || 800)) * Math.PI * 1.85;
      } else if (!isDragging) {
        // Hover raycast for cursor feedback
        mouse.set(pos.x, pos.y);
        raycaster.setFromCamera(mouse, cam);
        const hits = raycaster.intersectObjects(interactiveMeshes);
        if (hits.length && hits[0].object.visible) {
          canvas.style.cursor = 'pointer';
        } else {
          canvas.style.cursor = 'grab';
        }
      }
    }

    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = 'grab';

      if (!hasMoved) {
        // Click detected
        const pos = getPointerPos(e);
        mouse.set(pos.x, pos.y);
        raycaster.setFromCamera(mouse, cam);
        const hits = raycaster.intersectObjects(interactiveMeshes);
        if (hits.length && hits[0].object.visible) {
          const clickedCard = hits[0].object;
          const clickedIdx = clickedCard.userData.index;
          if (clickedIdx === activeIndex) {
            // Clicked active front card -> open game page
            if (typeof onSelect === 'function') {
              onSelect(clickedIdx, true);
            }
          } else if (N > 1) {
            // Clicked side card -> smoothly spin to bring it front & center
            const cardTheta = clickedCard.userData.theta;
            const diffAngle = Math.atan2(Math.sin(-cardTheta - targetRotY), Math.cos(-cardTheta - targetRotY));
            targetRotY += diffAngle;
          }
          return;
        }
      }

      // Add flick inertia
      if (Math.abs(velocity) > 0.01) {
        targetRotY += velocity * 0.42;
      }
      snapToNearest();
    }

    function onWheel(e) {
      if (N <= 1) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetRotY -= delta * 0.0024;
      snapToNearest();
    }

    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    canvas.addEventListener('wheel', onWheel, { passive: false });

    function resize() {
      const w = canvas.clientWidth || 800, h = canvas.clientHeight || 500;
      r.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let t = 0;

    function loop() {
      if (!live) return;
      raf = requestAnimationFrame(loop);
      t += 0.016;

      // Smooth mouse gyro parallax
      smoothMouseX += (targetMouseX - smoothMouseX) * 0.08;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.08;

      // Drift floating motes
      const pAttr = dustGeo.attributes.position;
      const posArr = pAttr.array;
      for (let i = 0; i < dustCount; i++) {
        posArr[i * 3 + 1] += Math.sin(t * 0.8 + dustSeeds[i]) * 0.0015;
      }
      pAttr.needsUpdate = true;

      if (N > 1) {
        // Critically damped spring physics for rotation
        const springForce = (targetRotY - rotY) * springK;
        rotVel = (rotVel + springForce) * springDamping;
        rotY += rotVel;
        grp.rotation.y = rotY;

        // Aerodynamic Banking Lean on Z
        const targetBankZ = Math.max(-0.24, Math.min(0.24, -rotVel * 2.4));
        bankZ += (targetBankZ - bankZ) * 0.12;

        // Determine active card
        const curStep = (-rotY) / angleStep;
        let curIdx = Math.round(curStep) % N;
        if (curIdx < 0) curIdx += N;
        if (curIdx !== activeIndex) {
          setActive(curIdx, true);
        }

        // Apply Cover Flow Splay Twist, Parallax & Elevation
        for (let i = 0; i < N; i++) {
          const card = cards[i];
          const diff = Math.atan2(Math.sin(card.userData.theta + rotY), Math.cos(card.userData.theta + rotY));
          const absDiff = Math.abs(diff);

          if (absDiff < Math.PI / 2 + 0.38) {
            card.visible = true;

            // 1. Dynamic Scale: front card is large & dominant (1.16x), side cards taper down to 0.88x
            const scale = 1.16 - Math.min(1, absDiff * 0.65) * 0.28;
            card.scale.set(scale, scale, scale);

            // 2. Front Hero Elevation & Antigravity Floating Wave
            const heroWeight = Math.max(0, 1 - absDiff * 2.2);
            const wave = Math.sin(t * 1.6 + card.userData.theta * 2.5) * 0.035;
            card.position.y = (heroWeight * 0.22) + wave;

            // 3. Cover Flow Splay Twist (Yaw on Y axis)
            const splay = Math.sign(diff) * Math.pow(Math.min(1, absDiff / 1.6), 0.7) * 0.38;
            card.rotation.y = card.userData.theta - splay;

            // 4. Holographic Mouse Parallax Tilt (when card is near front)
            if (heroWeight > 0.01) {
              card.rotation.x = -smoothMouseY * 0.22 * heroWeight;
              card.rotation.y += smoothMouseX * 0.26 * heroWeight;
              card.rotation.z = bankZ * (1 - heroWeight * 0.75);
            } else {
              card.rotation.x = 0;
              card.rotation.z = bankZ;
            }

            // 5. Specular highlight & face opacity taper
            card.material[4].opacity = 1 - Math.min(1, absDiff / 1.8) * 0.35;
          } else {
            card.visible = false;
          }
        }
      } else if (cards.length) {
        // Single card idle floating & mouse parallax
        const card = cards[0];
        card.scale.set(1.15, 1.15, 1.15);
        card.position.y = Math.sin(t * 1.6) * 0.04;
        card.rotation.x = -smoothMouseY * 0.2;
        card.rotation.y = smoothMouseX * 0.25;
      }

      r.render(scene, cam);
    }
    loop();

    return {
      dispose() {
        live = false;
        cancelAnimationFrame(raf);
        ro.disconnect();
        canvas.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);

        dustTex.dispose();
        dustGeo.dispose();
        dustMat.dispose();

        scene.traverse(o => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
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

  window.GVScene = { hero, shelf, trophies, available: !!T };
})();
