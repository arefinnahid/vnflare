/* Load once, after setting optional window.VN_PREVIEW_API_BASE for split-origin local development. */
(function () {
  'use strict';
  const cache = new Map(), waiting = new Map(), batches = new Map();
  let activeTouchPreviewStop = null;
  let timer = null;
  const key = (channel, id) => `${channel}:${id}`;
  function valid(preview) {
    return preview?.status === 'available' && preview.url &&
      Number.isFinite(Date.parse(preview.validUntil)) && Date.parse(preview.validUntil) > Date.now();
  }
  function request(channel, item, refresh) {
    const id = String(item.video_id ?? item.videoId ?? item.id ?? '');
    if (!id) return Promise.reject(new Error('A video ID is required.'));
    const k = key(channel, id), pendingKey = `${k}:${Boolean(refresh)}`;
    if (!refresh && valid(cache.get(k))) return Promise.resolve(cache.get(k));
    if (waiting.has(pendingKey)) return waiting.get(pendingKey);
    const promise = new Promise(resolve => {
      const batchKey = `${channel}:${Boolean(refresh)}`;
      if (!batches.has(batchKey)) batches.set(batchKey, []);
      batches.get(batchKey).push({ channel, id, slug: item.slug, refresh, resolve, pendingKey });
      if (!timer) timer = setTimeout(flush, 25);
    });
    waiting.set(pendingKey, promise);
    return promise;
  }
  async function send(group) {
    const { channel, refresh } = group[0];
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 16_000);
    let body;
    try {
      const base = String(window.VN_PREVIEW_API_BASE || '').replace(/\/+$/, '');
      const response = await fetch(`${base}/api/previews/resolve`, {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, refresh: Boolean(refresh),
          video_ids: group.map(item => item.id),
          slugs: Object.fromEntries(group.filter(item => item.slug).map(item => [item.id, item.slug])) })
      });
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error(`API returned HTTP ${response.status} without JSON. Run Pages Functions, not a static-only server.`);
      }
      body = await response.json();
      if (!response.ok && !body.previews) throw new Error(body.error || `API returned HTTP ${response.status}.`);
    } catch (error) {
      body = { error: error.message, code: controller.signal.aborted ? 'api_timeout' : 'api_unreachable' };
      console.warn('[VN previews]', body.error);
    } finally { clearTimeout(timeout); }
    for (const item of group) {
      const preview = body.previews?.[item.id] || { url: null, expiresAt: null,
        status: 'error', reason: body.code || 'invalid_response', message: body.error };
      if (valid(preview)) cache.set(key(channel, item.id), preview);
      else cache.delete(key(channel, item.id));
      waiting.delete(item.pendingKey);
      item.resolve(preview);
    }
  }
  async function flush() {
    timer = null;
    const groups = [...batches.values()]; batches.clear();
    // One request at a time per channel batch: do not flood the resolver on a large grid.
    await Promise.all(groups.map(async group => {
      for (let i = 0; i < group.length; i += 24) await send(group.slice(i, i + 24));
    }));
    if (cache.size > 512) for (const k of [...cache.keys()].slice(0, cache.size - 512)) cache.delete(k);
  }
  async function resolve(channel, scenes, options = {}) {
    channel = String(channel).toLowerCase();
    const items = scenes.map(scene => typeof scene === 'object' ? scene : { id: scene });
    const values = await Promise.all(items.map(item => request(channel, item, options.refresh)));
    return { channel, previews: Object.fromEntries(items.map((item, i) =>
      [String(item.video_id ?? item.videoId ?? item.id), values[i]])) };
  }
  function bind(video, options) {
    const target = options.target || video;
    const item = { id: options.id, slug: options.slug };
    const channel = String(options.channel).toLowerCase();
    let generation = 0, intentTimer = null, pressTimer = null, active = false, recovered = false;
    let pressPointerId = null, pressStartX = 0, pressStartY = 0;
    let suppressClick = false, pressActivated = false, wasActiveAtPress = false;
    video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'none';
    if (options.poster) video.poster = options.poster;
    function stop() {
      active = false; generation++; clearTimeout(intentTimer); clearTimeout(pressTimer);
      if (activeTouchPreviewStop === stop) activeTouchPreviewStop = null;
      video.pause(); video.removeAttribute('src'); video.load();
    }
    async function start(refresh = false) {
      active = true; const current = ++generation;
      let streamUrl = options.url || options.previewUrl;
      if (!streamUrl) {
        const p = await request(channel, item, refresh);
        if (!active || current !== generation || !valid(p)) {
          if (p.status !== 'available') options.onStatus?.(p);
          return;
        }
        streamUrl = p.url;
      }
      if (!active || current !== generation || !streamUrl) return;
      video.src = streamUrl;
      try { await video.play(); } catch { /* Autoplay can be denied; keep the poster. */ }
    }
    function enter(event) {
      if (event?.pointerType === 'touch') return;
      clearTimeout(intentTimer); recovered = false;
      intentTimer = setTimeout(() => start().catch(error => options.onStatus?.({ status: 'error', message: error.message })), 100);
    }
    function pointerDown(event) {
      if (event.pointerType !== 'touch' || !event.isPrimary || event.button !== 0) return;
      clearTimeout(pressTimer);
      pressPointerId = event.pointerId;
      pressStartX = event.clientX; pressStartY = event.clientY;
      pressActivated = false;
      wasActiveAtPress = active;
      suppressClick = wasActiveAtPress;
      recovered = false;
      try { target.setPointerCapture(event.pointerId); } catch { /* Pointer capture is optional in older browsers. */ }
      pressTimer = setTimeout(() => {
        if (pressPointerId !== event.pointerId) return;
        pressActivated = true;
        suppressClick = true;
        if (activeTouchPreviewStop && activeTouchPreviewStop !== stop) activeTouchPreviewStop();
        activeTouchPreviewStop = stop;
        start().catch(error => options.onStatus?.({ status: 'error', message: error.message }));
      }, 250);
    }
    function pointerMove(event) {
      if (event.pointerId !== pressPointerId) return;
      if (Math.hypot(event.clientX - pressStartX, event.clientY - pressStartY) > 12) {
        clearTimeout(pressTimer);
        pressPointerId = null;
        if (active) stop();
      }
    }
    function pointerUp(event) {
      if (event.pointerId !== pressPointerId) return;
      clearTimeout(pressTimer);
      pressPointerId = null;
      if (active && !pressActivated) stop();
      pressActivated = false;
      wasActiveAtPress = false;
    }
    function pointerCancel(event) {
      if (event.pointerId !== pressPointerId) return;
      clearTimeout(pressTimer);
      pressPointerId = null;
      // Browsers may cancel a touch pointer after recognizing a long press.
      // Keep an activated preview alive; scrolling still stops it in pointerMove.
      if (!pressActivated && active) stop();
      pressActivated = false;
      wasActiveAtPress = false;
    }
    function pointerLeave(event) {
      // Touch previews end on pointerup/cancel. iOS and touch emulation can
      // dispatch pointerleave during a held contact when the card reflows.
      if (event.pointerType !== 'touch') stop();
    }
    function clickAfterPress(event) {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }
    function contextMenu(event) {
      if (pressPointerId !== null || active) event.preventDefault();
    }
    function mediaError() {
      if (!active) return;
      if (recovered) { stop(); return; }
      recovered = true; cache.delete(key(channel, String(options.id)));
      start(true).catch(() => stop());
    }
    const hidden = () => { if (document.hidden) stop(); };
    const tap = () => { if (active) stop(); else { recovered = false; start().catch(() => stop()); } };
    target.addEventListener('pointerenter', enter);
    target.addEventListener('pointerleave', pointerLeave);
    target.addEventListener('pointerdown', pointerDown);
    target.addEventListener('pointermove', pointerMove);
    target.addEventListener('pointerup', pointerUp);
    target.addEventListener('pointercancel', pointerCancel);
    target.addEventListener('click', clickAfterPress, true);
    target.addEventListener('contextmenu', contextMenu);
    target.addEventListener('focusin', enter);
    target.addEventListener('focusout', stop);
    video.addEventListener('error', mediaError);
    document.addEventListener('visibilitychange', hidden);
    options.tapTarget?.addEventListener('click', tap);
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) stop();
    }) : null;
    observer?.observe(target);
    return () => {
      stop(); observer?.disconnect();
      target.removeEventListener('pointerenter', enter); target.removeEventListener('pointerleave', pointerLeave);
      target.removeEventListener('pointerdown', pointerDown); target.removeEventListener('pointermove', pointerMove);
      target.removeEventListener('pointerup', pointerUp); target.removeEventListener('pointercancel', pointerCancel);
      target.removeEventListener('click', clickAfterPress, true); target.removeEventListener('contextmenu', contextMenu);
      target.removeEventListener('focusin', enter); target.removeEventListener('focusout', stop);
      video.removeEventListener('error', mediaError);
      document.removeEventListener('visibilitychange', hidden);
      options.tapTarget?.removeEventListener('click', tap);
    };
  }
  window.VNPreview = { resolve, bind, clear: () => cache.clear() };
}());
