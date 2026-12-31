/* Load once, after setting optional window.VN_PREVIEW_API_BASE for split-origin local development. */
(function () {
  'use strict';
  const cache = new Map(), waiting = new Map(), batches = new Map();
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
    let generation = 0, intentTimer = null, active = false, recovered = false;
    video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'none';
    if (options.poster) video.poster = options.poster;
    function stop() {
      active = false; generation++; clearTimeout(intentTimer);
      video.pause(); video.removeAttribute('src'); video.load();
    }
    async function start(refresh = false) {
      active = true; const current = ++generation;
      const p = await request(channel, item, refresh);
      if (!active || current !== generation || !valid(p)) {
        if (p.status !== 'available') options.onStatus?.(p);
        return;
      }
      video.src = p.url;
      try { await video.play(); } catch { /* Autoplay can be denied; keep the poster. */ }
    }
    function enter(event) {
      if (event?.pointerType === 'touch') return;
      clearTimeout(intentTimer); recovered = false;
      intentTimer = setTimeout(() => start().catch(error => options.onStatus?.({ status: 'error', message: error.message })), 100);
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
    target.addEventListener('pointerleave', stop);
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
      target.removeEventListener('pointerenter', enter); target.removeEventListener('pointerleave', stop);
      target.removeEventListener('focusin', enter); target.removeEventListener('focusout', stop);
      video.removeEventListener('error', mediaError);
      document.removeEventListener('visibilitychange', hidden);
      options.tapTarget?.removeEventListener('click', tap);
    };
  }
  window.VNPreview = { resolve, bind, clear: () => cache.clear() };
}());
