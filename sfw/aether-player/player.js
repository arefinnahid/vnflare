/* Authored behavior adapter. Visual CSS uses the original extraction plus the sourced YouTube patch.
 * Shaka supplies media delivery only, not its UI or YouTube runtime code. */
(() => {
  'use strict';
  const root = document.querySelector('#movie_player');
  const video = root.querySelector('video');
  const $ = selector => root.querySelector(selector);
  const $$ = selector => [...root.querySelectorAll(selector)];
  const config = window.PLAYER_CONFIG || {};
  video.crossOrigin = 'anonymous';
  const audioOptions = window.YT_AUDIO_OPTIONS.initialize(video, root);
  const feedback = window.YT_FEEDBACK.initialize(root, video);
  const loadingFeedback = window.YT_LOADING_FEEDBACK.initialize(root, video);
  const play = $('.ytp-play-button');
  const playPath = play.querySelector('path');
  const originalPlayPath = playPath.getAttribute('d');
  // A pause-state icon is behavior-adapter markup, not a claimed source SVG.
  const pausePath = 'M 9 6 H 15 V 30 H 9 Z M 21 6 H 27 V 30 H 21 Z';
  const settings = $('.ytp-settings-button');
  const seek = $('.ytp-progress-bar');
  const volumeArea = $('.ytp-volume-area');
  const volumePanel = $('.ytp-volume-panel');
  const volumeSlider = $('.ytp-volume-slider');
  const chapter = $('.ytp-chapter-title-content');
  const state = { player: null, ready: false, usingNative: false, previewVisible: false, menu: null, error: null, timer: null, timerLabel: 'Off', generation: 0, dragging: false, status: 'Loading…', visual: {}, theater: typeof config.theater === 'boolean' ? config.theater : false, captions: false, captionsAvailable: false, captionTracks: [], captionSelected: null, autoplay: typeof config.autoplayNext === 'boolean' ? config.autoplayNext : true };
  function updateAutonavUI() {
    const toggle = $('.ytp-autonav-toggle');
    if (!toggle) return;
    const on = Boolean(state.autoplay);
    toggle.innerHTML = window.YT_INTERACTION_ASSETS?.autoplay?.[on ? 'on' : 'off'] || `
      <div class="ytp-autonav-toggle-button-container">
        <div class="ytp-autonav-toggle-button" aria-checked="${on}"></div>
      </div>`;
    const btn = toggle.querySelector('.ytp-autonav-toggle-button');
    if (btn) btn.setAttribute('aria-checked', String(on));
    const label = 'Autoplay is ' + (on ? 'on' : 'off');
    toggle.setAttribute('aria-label', label);
    toggle.dataset.tooltipTitle = label;
    toggle.title = label;
    toggle.removeAttribute('aria-description');
    toggle.removeAttribute('data-visual-only');
  }
  function _parentTargetOrigin() {
    return (window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
  }
  function _isTrustedParentMessage(e) {
    if (!e || e.source !== window.parent) return false;
    return !window.location.origin || window.location.origin === 'null' || e.origin === window.location.origin;
  }
  function setAutonav(on) {
    state.autoplay = Boolean(on);
    try {
      localStorage.setItem('gv_player_autoplay', String(state.autoplay));
    } catch (e) {}
    updateAutonavUI();
    try {
      window.parent.postMessage({
        type: 'player-autoplay-change',
        autoplay: state.autoplay
      }, _parentTargetOrigin());
    } catch (e) {}
  }
  function toggleAutonav() {
    setAutonav(!state.autoplay);
  }
  function updateModeIcons() {
    const icons = window.YT_EXTRACTED_ICONS;
    const modes = [['cc', '.ytp-subtitles-button', state.captions, !state.captionsAvailable ? 'Subtitles/closed captions unavailable' : state.captions ? 'Subtitles/CC on (c)' : 'Subtitles/CC off (c)'],
    ['theater', '.ytp-size-button', state.theater, state.theater ? 'Default view (t)' : 'Theater mode (t)'],
    ['fullscreen', '.ytp-fullscreen-button', document.fullscreenElement === root, document.fullscreenElement === root ? 'Exit full screen (f)' : 'Full screen (f)']];
    for (const [name, selector, on, label] of modes) {
      const button = $(selector);
      if (icons?.[name]) button.innerHTML = icons[name][name === 'cc' && !state.captionsAvailable ? 'disabled' : on ? 'on' : 'off'];
      if (name === 'cc') button.setAttribute('aria-disabled', String(!state.captionsAvailable));
      button.setAttribute('aria-pressed', String(on));
      button.setAttribute('aria-label', label);
      button.title = label;
      button.dataset.tooltipTitle = label;
      button.dataset.titleNoTooltip = label;
    }
  }
  function toggleCaptions() {
    if (!state.captionsAvailable) return;
    state.captions = !state.captions;
    handle(applyCaptions());
    updateModeIcons();
    refreshMenu();
  }
  function refreshCaptionAvailability() {
    let adaptive = [];
    if (state.ready && !state.usingNative && state.player) {
      try { adaptive = state.player.getTextTracks() || []; } catch { adaptive = []; }
    }
    const native = state.ready ? [...video.textTracks].filter(t => ['subtitles', 'captions'].includes(t.kind) && t.label !== 'Shaka Player TextTrack') : [];
    const displayLanguage = language => { try { return new Intl.DisplayNames(['en'], { type: 'language' }).of(language) || language; } catch { return language; } };
    state.captionTracks = adaptive.length ? adaptive.map(t => ({ id: 'shaka-' + t.id, label: t.label || displayLanguage(t.language) || 'Subtitles', kind: 'shaka', track: t })) :
      native.map((t, i) => ({ id: 'native-' + i, label: t.label || displayLanguage(t.language) || 'Subtitles', kind: 'native', track: t }));
    state.captionsAvailable = state.captionTracks.length > 0;
    if (!state.captionTracks.some(t => t.id === state.captionSelected)) state.captionSelected = state.captionTracks[0]?.id || null;
    if (!state.captionsAvailable) state.captions = false;
    updateModeIcons();
    if (state.menu) refreshMenu();
  }
  // Shaka (HLS/DASH): a text track is *selected* (which rendition streams) and
  // separately made *visible*. selectTextTrack(null) is invalid, so "off" is
  // setTextTrackVisibility(false). Direct MP4/WebM use native TextTrack modes.
  async function applyCaptions() {
    const selected = state.captionTracks.find(t => t.id === state.captionSelected);
    if (selected?.kind === 'shaka' && state.player) {
      if (state.captions) {
        const active = state.player.getTextTracks().find(t => t.active);
        if (!active || active.id !== selected.track.id) state.player.selectTextTrack(selected.track);
        if (state.player.setTextTrackVisibility) await state.player.setTextTrackVisibility(true);
      } else {
        if (state.player.setTextTrackVisibility) await state.player.setTextTrackVisibility(false); else state.player.selectTextTrack(null);
      }
    } else {
      for (const t of state.captionTracks) if (t.kind === 'native') t.track.mode = state.captions && t === selected ? 'showing' : 'disabled';
    }
  }
  function buildCaptionMenu() {
    const menu = $('.ytp-settings-menu .ytp-panel-menu');
    const template = menu.firstElementChild.cloneNode(true);
    menu.replaceChildren();
    for (const track of [{ id: 'off', label: 'Off' }, ...state.captionTracks]) {
      const row = template.cloneNode(true);
      row.querySelector('.ytp-menuitem-label').textContent = track.label;
      row.dataset.captionId = track.id;
      row.removeAttribute('title'); row.removeAttribute('data-visual-only'); row.removeAttribute('aria-description');
      row.setAttribute('aria-checked', String(track.id === (state.captions ? state.captionSelected : 'off')));
      menu.append(row);
    }
  }
  const format = seconds => {
    if (!Number.isFinite(seconds)) return '0:00';
    const n = Math.max(0, Math.floor(seconds));
    return n >= 3600 ? `${Math.floor(n / 3600)}:${String(Math.floor(n / 60) % 60).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  function status(text) {
    state.status = text;
    chapter.textContent = text;
    chapter.title = text;
    chapter.setAttribute('aria-label', text);
  }
  function fail(error) {
    const detail = error?.detail || error;
    // Benign: play() interrupted by pause/seek or blocked by browser policy.
    if (['AbortError', 'NotAllowedError'].includes(detail?.name)) { console.warn('Player: ignored', detail.name, detail.message); return; }
    // Shaka RECOVERABLE (severity 1) errors are retried internally; do not latch the UI.
    if (detail?.severity === 1) { console.warn('Shaka recoverable error:', detail.code, detail); return; }
    loadingFeedback.fail();
    state.error = detail;
    updatePlay();
    const code = detail?.code;
    const hint = code ? ' ' + code : detail?.name ? ` (${detail.name})` : '';
    status(`Playback error${hint} — check source/CORS`);
    console.error('Extracted Shaka player:', detail);
    root.dispatchEvent(new CustomEvent('playererror', { detail }));
  }
  const handle = promise => Promise.resolve(promise).catch(fail);
  function bounds() {
    if (state.ready && !state.usingNative && state.player?.isLive()) return state.player.seekRange();
    return { start: 0, end: Number.isFinite(video.duration) ? video.duration : 0 };
  }
  function layout() {
    const isFullscreen = Boolean(document.fullscreenElement);
    if (!isFullscreen) {
      root.style.width = '100%';
      root.style.height = '100%';
      root.style.left = '0px';
      root.style.top = '0px';
    }
    const w = root.clientWidth || window.innerWidth;
    const h = root.clientHeight || window.innerHeight;
    const narrow = w <= (config.compactBreakpoint || 680);
    root.classList.add('ytp-delhi-modern-compact-controls');
    root.classList.remove('ytp-big-mode');
    root.classList.toggle('ytp-xsmall-width-mode', narrow);
    root.classList.toggle('ytp-small-width-mode', !narrow && w < 854);
    root.classList.toggle('ytp-large-width-mode', !narrow && w >= 854);
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      root.classList.add('ytp-touch-mode');
    }
    const wrapper = root.closest('ytd-watch-flexy');
    wrapper?.toggleAttribute('is-single-column', narrow);
    const host = root.closest('#full-bleed-container');
    if (host && !document.fullscreenElement) {
      const hostHeight = state.theater ? Math.min(host.clientWidth * 9 / 16, innerHeight) : h;
      host.style.height = host.style.minHeight = host.style.maxHeight = hostHeight + 'px';
    }
    if (!narrow) $('.ytp-chrome-bottom').classList.remove('ytp-xsmall-width-right-controls-expanded');
    if (!w || !h) return;
    const ratio = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 16 / 9;
    const vw = Math.min(w, h * ratio), vh = vw / ratio;
    Object.assign(video.style, { width: Math.round(vw) + 'px', height: Math.round(vh) + 'px', left: Math.round((w - vw) / 2) + 'px', top: Math.round((h - vh) / 2) + 'px' });
    const bar = $('.ytp-chrome-bottom');
    if (bar) {
      const inset = Math.min(12, Math.max(4, Math.round(w * 0.02)));
      bar.style.left = inset + 'px';
      bar.style.width = Math.max(0, w - 2 * inset) + 'px';
    }
    $$('.ytp-chapter-container').forEach(e => e.style.maxWidth = w / 4 + 'px');
    fitCaptionMenu();
    fitCompactMenu();
    updateTime();
  }
  // The source chapters/heatmap describe an unrelated TED video. Reuse its
  // first extracted segment as the ordinary single media timeline.
  const chapters = $('.ytp-chapters-container');
  const segment = chapters.firstElementChild;
  [...chapters.children].slice(1).forEach(e => e.remove());
  segment.style.width = '100%';
  segment.style.marginRight = '0px';
  segment.querySelector('.ytp-progress-list').classList.add('ytp-progress-bar-end');
  $('.ytp-heat-map-container').hidden = true;
  seek.draggable = false;
  volumeSlider.draggable = false;
  function updateTime() {
    const { start, end } = bounds();
    const range = end - start;
    const percent = range > 0 ? clamp((video.currentTime - start) / range, 0, 1) : 0;
    const isLive = Boolean((state.ready && !state.usingNative && state.player?.isLive()) || config.isLive);
    $('.ytp-time-current').textContent = isLive ? 'LIVE' : format(video.currentTime);
    $('.ytp-time-duration').textContent = isLive ? 'Live' : format(video.duration);
    root.classList.toggle('ytp-live', isLive);
    $('.ytp-time-contents').setAttribute('aria-label', `${format(video.currentTime)} of ${format(video.duration)}`);
    seek.setAttribute('aria-valuemin', String(start));
    seek.setAttribute('aria-valuemax', String(end));
    seek.setAttribute('aria-valuenow', String(video.currentTime));
    seek.setAttribute('aria-valuetext', `${format(video.currentTime)} of ${format(end)}`);
    $('.ytp-play-progress').style.transform = `scaleX(${percent})`;
    $('.ytp-scrubber-container').style.transform = `translateX(${percent * seek.clientWidth}px)`;
    let bufferEnd = start;
    for (let i = 0; i < video.buffered.length; i++) {
      if (video.buffered.start(i) <= video.currentTime + .5) bufferEnd = Math.max(bufferEnd, video.buffered.end(i));
    }
    $('.ytp-load-progress').style.transform = `scaleX(${range > 0 ? clamp((bufferEnd - start) / range, 0, 1) : 0})`;
    $('.ytp-hover-progress').style.transform = 'scaleX(0)';
  }
  function updatePlay() {
    const paused = video.paused || video.ended;
    root.classList.toggle('paused-mode', paused);
    root.classList.toggle('playing-mode', !paused);
    playPath.setAttribute('d', paused ? originalPlayPath : pausePath);
    const label = paused ? 'Play' : 'Pause';
    play.setAttribute('aria-label', `${label} (k)`);
    play.title = `${label} (k)`;
    play.dataset.tooltipTitle = `${label} (k)`;
    play.dataset.titleNoTooltip = label;
  }
  function getForwardBuffer() {
    if (!video || !video.buffered || video.buffered.length === 0) return 0;
    const cur = video.currentTime;
    for (let i = 0; i < video.buffered.length; i++) {
      const s = video.buffered.start(i);
      const e = video.buffered.end(i);
      if (cur >= s - 0.3 && cur < e) {
        return Math.max(0, e - cur);
      }
    }
    return 0;
  }

  let bufferWaitPromise = null;
  function waitForBufferedData(targetSeconds = 4, maxWaitMs = 45000) {
    if (bufferWaitPromise) return bufferWaitPromise;
    bufferWaitPromise = new Promise(resolve => {
      const isLiveStream = Boolean(config.isLive || (state.ready && state.player?.isLive()));
      const remainingDuration = Number.isFinite(video.duration) && video.duration > 0
        ? Math.max(0, video.duration - video.currentTime)
        : targetSeconds;
      const needed = isLiveStream ? 0.5 : Math.min(targetSeconds, remainingDuration);

      if (needed <= 0.8 || getForwardBuffer() >= needed) {
        bufferWaitPromise = null;
        return resolve();
      }

      let timer = null;
      let checkInterval = null;

      const finish = () => {
        if (checkInterval) { clearInterval(checkInterval); checkInterval = null; }
        if (timer) { clearTimeout(timer); timer = null; }
        video.removeEventListener('progress', check);
        video.removeEventListener('timeupdate', check);
        video.removeEventListener('canplaythrough', check);
        video.removeEventListener('canplay', check);
        if (state.player) {
          state.player.removeEventListener('buffering', check);
        }
        bufferWaitPromise = null;
        resolve();
      };

      const check = () => {
        const curBuf = getForwardBuffer();
        const curRem = Number.isFinite(video.duration) && video.duration > 0
          ? Math.max(0, video.duration - video.currentTime)
          : targetSeconds;
        const curNeeded = Math.min(targetSeconds, curRem);
        // Complete as soon as target buffer is reached, OR if at least 3.2s of buffer exists and Shaka is ready
        if (curBuf >= curNeeded || (curBuf >= 3.2 && state.player && !state.player.isBuffering()) || (curBuf >= 3.2 && video.readyState >= 3)) {
          finish();
        }
      };

      video.addEventListener('progress', check);
      video.addEventListener('timeupdate', check);
      video.addEventListener('canplaythrough', check);
      video.addEventListener('canplay', check);
      if (state.player) {
        state.player.addEventListener('buffering', check);
      }
      checkInterval = setInterval(check, 100);

      timer = setTimeout(finish, maxWaitMs);
      check();
    });
    return bufferWaitPromise;
  }

  async function safePlay() {
    if (video.ended) video.currentTime = bounds().start;
    if (video.buffered && video.buffered.length > 0 && video.currentTime < video.buffered.start(0) && video.buffered.start(0) <= 1.5) {
      try { video.currentTime = video.buffered.start(0); } catch (e) {}
    }
    return video.play();
  }

  async function togglePlay() {
    await ready.catch(() => { });
    if (!state.ready) return;
    if (video.ended) video.currentTime = bounds().start;
    if (video.paused) await safePlay(); else video.pause();
  }
  const MUTED_VOLUME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M11.60 2.08L11.48 2.14L3.91 6.68C3.02 7.21 2.28 7.97 1.77 8.87C1.26 9.77 1.00 10.79 1 11.83V12.16L1.01 12.56C1.07 13.52 1.37 14.46 1.87 15.29C2.38 16.12 3.08 16.81 3.91 17.31L11.48 21.85C11.63 21.94 11.80 21.99 11.98 21.99C12.16 22.00 12.33 21.95 12.49 21.87C12.64 21.78 12.77 21.65 12.86 21.50C12.95 21.35 13 21.17 13 21V3C12.99 2.83 12.95 2.67 12.87 2.52C12.80 2.37 12.68 2.25 12.54 2.16C12.41 2.07 12.25 2.01 12.08 2.00C11.92 1.98 11.75 2.01 11.60 2.08ZM4.94 8.4V8.40L11 4.76V19.23L4.94 15.6C4.38 15.26 3.92 14.80 3.58 14.25C3.24 13.70 3.05 13.07 3.00 12.43L3 12.17V11.83C2.99 11.14 3.17 10.46 3.51 9.86C3.85 9.25 4.34 8.75 4.94 8.4ZM21.29 8.29L19 10.58L16.70 8.29L16.63 8.22C16.43 8.07 16.19 7.99 15.95 8.00C15.70 8.01 15.47 8.12 15.29 8.29C15.12 8.47 15.01 8.70 15.00 8.95C14.99 9.19 15.07 9.43 15.22 9.63L15.29 9.70L17.58 12L15.29 14.29C15.19 14.38 15.12 14.49 15.06 14.61C15.01 14.73 14.98 14.87 14.98 15.00C14.98 15.13 15.01 15.26 15.06 15.39C15.11 15.51 15.18 15.62 15.28 15.71C15.37 15.81 15.48 15.88 15.60 15.93C15.73 15.98 15.86 16.01 15.99 16.01C16.12 16.01 16.26 15.98 16.38 15.93C16.50 15.87 16.61 15.80 16.70 15.70L19 13.41L21.29 15.70L21.36 15.77C21.56 15.93 21.80 16.01 22.05 15.99C22.29 15.98 22.53 15.88 22.70 15.70C22.88 15.53 22.98 15.29 22.99 15.05C23.00 14.80 22.93 14.56 22.77 14.36L22.70 14.29L20.41 12L22.70 9.70C22.80 9.61 22.87 9.50 22.93 9.38C22.98 9.26 23.01 9.12 23.01 8.99C23.01 8.86 22.98 8.73 22.93 8.60C22.88 8.48 22.81 8.37 22.71 8.28C22.62 8.18 22.51 8.11 22.39 8.06C22.26 8.01 22.13 7.98 22.00 7.98C21.87 7.98 21.73 8.01 21.61 8.06C21.49 8.12 21.38 8.19 21.29 8.29Z" fill="currentColor"/></svg>`;
  const UNMUTED_VOLUME_SVG = `<svg height="24" viewBox="0 0 24 24" width="24"><path class="ytp-svg-fill ytp-svg-volume-animation-speaker" d="M 11.60 2.08 L 11.48 2.14 L 3.91 6.68 C 3.02 7.21 2.28 7.97 1.77 8.87 C 1.26 9.77 1.00 10.79 1 11.83 V 12.16 L 1.01 12.56 C 1.07 13.52 1.37 14.46 1.87 15.29 C 2.38 16.12 3.08 16.81 3.91 17.31 L 11.48 21.85 C 11.63 21.94 11.80 21.99 11.98 21.99 C 12.16 22.00 12.33 21.95 12.49 21.87 C 12.64 21.78 12.77 21.65 12.86 21.50 C 12.95 21.35 13 21.17 13 21 V 3 C 12.99 2.83 12.95 2.67 12.87 2.52 C 12.80 2.37 12.68 2.25 12.54 2.16 C 12.41 2.07 12.25 2.01 12.08 2.00 C 11.92 1.98 11.75 2.01 11.60 2.08 Z" fill="#fff"></path><path class="ytp-svg-volume-animation-small-ripple" d=" M 15.53 7.05 C 15.35 7.22 15.25 7.45 15.24 7.70 C 15.23 7.95 15.31 8.19 15.46 8.38 L 15.53 8.46 L 15.70 8.64 C 16.09 9.06 16.39 9.55 16.61 10.08 L 16.70 10.31 C 16.90 10.85 17 11.42 17 12 L 16.99 12.24 C 16.96 12.73 16.87 13.22 16.70 13.68 L 16.61 13.91 C 16.36 14.51 15.99 15.07 15.53 15.53 C 15.35 15.72 15.25 15.97 15.26 16.23 C 15.26 16.49 15.37 16.74 15.55 16.92 C 15.73 17.11 15.98 17.21 16.24 17.22 C 16.50 17.22 16.76 17.12 16.95 16.95 C 17.6 16.29 18.11 15.52 18.46 14.67 L 18.59 14.35 C 18.82 13.71 18.95 13.03 18.99 12.34 L 19 12 C 18.99 11.19 18.86 10.39 18.59 9.64 L 18.46 9.32 C 18.15 8.57 17.72 7.89 17.18 7.3 L 16.95 7.05 L 16.87 6.98 C 16.68 6.82 16.43 6.74 16.19 6.75 C 15.94 6.77 15.71 6.87 15.53 7.05" fill="#fff" transform="translate(18, 12) scale(1) translate(-18,-12)"></path><path class="ytp-svg-volume-animation-big-ripple" d="M18.36 4.22C18.18 4.39 18.08 4.62 18.07 4.87C18.05 5.12 18.13 5.36 18.29 5.56L18.36 5.63L18.66 5.95C19.36 6.72 19.91 7.60 20.31 8.55L20.47 8.96C20.82 9.94 21 10.96 21 11.99L20.98 12.44C20.94 13.32 20.77 14.19 20.47 15.03L20.31 15.44C19.86 16.53 19.19 17.52 18.36 18.36C18.17 18.55 18.07 18.80 18.07 19.07C18.07 19.33 18.17 19.59 18.36 19.77C18.55 19.96 18.80 20.07 19.07 20.07C19.33 20.07 19.59 19.96 19.77 19.77C20.79 18.75 21.61 17.54 22.16 16.20L22.35 15.70C22.72 14.68 22.93 13.62 22.98 12.54L23 12C22.99 10.73 22.78 9.48 22.35 8.29L22.16 7.79C21.67 6.62 20.99 5.54 20.15 4.61L19.77 4.22L19.70 4.15C19.51 3.99 19.26 3.91 19.02 3.93C18.77 3.94 18.53 4.04 18.36 4.22 Z" fill="#fff" transform="translate(22, 12) scale(1) translate(-22, -12)"></path></svg>`;

  function updateVolume() {
    const v = video.muted ? 0 : video.volume;
    const label = v ? 'Mute (m)' : 'Unmute (m)';
    const button = $('.ytp-volume-icon');
    if (!button) return;
    button.setAttribute('aria-label', label); button.title = label;
    button.dataset.tooltipTitle = label;
    volumePanel.setAttribute('aria-valuenow', String(Math.round(v * 100)));
    volumePanel.setAttribute('aria-valuetext', `${Math.round(v * 100)}% volume`);
    const travel = Math.max(0, volumeSlider.clientWidth - 12) || 40;
    $('.ytp-volume-slider-handle').style.left = (v * travel) + 'px';

    if (v === 0) {
      if (button.dataset.mutedState !== 'muted') {
        button.innerHTML = MUTED_VOLUME_SVG;
        button.dataset.mutedState = 'muted';
      }
    } else {
      if (button.dataset.mutedState !== 'unmuted') {
        button.innerHTML = UNMUTED_VOLUME_SVG;
        button.dataset.mutedState = 'unmuted';
      }
      const smallRipple = button.querySelector('.ytp-svg-volume-animation-small-ripple');
      const bigRipple = button.querySelector('.ytp-svg-volume-animation-big-ripple');
      if (smallRipple) smallRipple.style.visibility = 'visible';
      if (bigRipple) bigRipple.style.visibility = (v >= 0.5) ? 'visible' : 'hidden';
    }

    button.setAttribute('aria-pressed', String(!v));
  }
  function setVolume(v) { video.volume = clamp(v, 0, 1); video.muted = false; updateVolume(); }
  const mainRow = label => $$('.ytp-settings-menu .ytp-menuitem').find(e => e.querySelector('.ytp-menuitem-label')?.textContent.trim() === label);
  function visualOnly(element, name) {
    element.title = `${name} — visual placeholder; implement in your integration`;
    element.dataset.visualOnly = name;
    element.setAttribute('aria-description', 'Visual placeholder; implement in your integration');
  }
  function refreshMenu() {
    if (state.menu === 'main') {
      const speed = mainRow('Playback speed');
      const speedContent = speed?.querySelector('.ytp-menuitem-content');
      const curRate = (Number.isFinite(video?.playbackRate) && video.playbackRate >= 0.25) ? video.playbackRate : 1;
      if (speedContent) (speedContent.firstElementChild || speedContent).textContent = curRate === 1 ? 'Normal' : curRate + 'x';
      const track = !state.usingNative ? state.player?.getVariantTracks().find(t => t.active) : null;
      const auto = !state.usingNative ? (state.player?.getConfiguration().abr.enabled ?? true) : true;
      const qualityContent = mainRow('Quality').querySelector('.ytp-menuitem-content');
      const qualitySpans = qualityContent.querySelectorAll('span');
      if (qualitySpans.length >= 2) { qualitySpans[0].textContent = auto ? 'Auto' : track?.height ? track.height + 'p' : 'Original'; qualitySpans[1].textContent = auto && track?.height ? '(' + track.height + 'p)' : ''; }
      const timerContent = mainRow('Sleep timer').querySelector('.ytp-menuitem-content');
      (timerContent.firstElementChild || timerContent).textContent = state.timerLabel;
      $$('.ytp-settings-menu [role=menuitemcheckbox]').forEach(e => {
        const label = e.getAttribute('aria-label');
        e.removeAttribute('data-visual-only');
        e.setAttribute('aria-checked', String(audioOptions.get(label)));
        const supported = audioOptions.isSupported(label);
        e.setAttribute('aria-disabled', String(!supported));
        e.title = label === 'Annotations' ? 'Unavailable: this media has no annotation metadata' : supported ? label + ' — local audio processing' : 'Unavailable: Web Audio and CORS-enabled media required';
        e.setAttribute('aria-description', e.title);
      });
      const ccRow = mainRow('Subtitles/CC');
      ccRow.setAttribute('aria-disabled', String(!state.captionsAvailable));
      ccRow.querySelector('.ytp-menuitem-content').textContent = !state.captionsAvailable ? 'Unavailable' : state.captions ? state.captionTracks.find(t => t.id === state.captionSelected)?.label || 'On' : 'Off';
    }
    if (state.menu === 'speed') {
      const currentRate = (Number.isFinite(video?.playbackRate) && video.playbackRate >= 0.25) ? video.playbackRate : 1;
      if (video && (!Number.isFinite(video.playbackRate) || video.playbackRate < 0.25)) {
        try { video.playbackRate = currentRate; } catch (e) {}
      }
      const range = $('.ytp-speedslider');
      if (range) {
        range.max = '3'; range.setAttribute('aria-valuemax', '3');
        range.value = currentRate;
        range.setAttribute('aria-valuenow', currentRate);
        range.setAttribute('aria-valuetext', currentRate.toFixed(2) + 'x');
        range.style.setProperty('--yt-slider-shape-gradient-percent', (currentRate - .25) / 2.75 * 100 + '%');
      }
      const rateStr = currentRate.toFixed(2) + 'x';
      const dispSpan = $('.ytp-variable-speed-panel-display > span');
      if (dispSpan) dispSpan.textContent = rateStr;
      const sliderText = $('.ytp-speedslider-text');
      if (sliderText) sliderText.textContent = rateStr;
      $$('.ytp-variable-speed-panel-preset-button').forEach(b => {
        const val = parseFloat(b.querySelector('span')?.textContent || b.textContent);
        b.setAttribute('aria-pressed', String(Math.abs(val - currentRate) < 0.01));
      });
    }
    if (state.menu === 'quality') buildQuality();
    if (state.menu === 'timer') $$('.ytp-menuitem[role=menuitemradio]').forEach(e => e.setAttribute('aria-checked', String(e.textContent.trim().startsWith(state.timerLabel))));
    if (state.menu === 'cc') buildCaptionMenu();
    if (state.menu === 'cc-options') {
      $$('.ytp-settings-menu .ytp-menuitem').forEach(e => {
        visualOnly(e, 'Caption setting');
      });
    }
  }
  function stripSettingsTooltips() {
    $$('.ytp-settings-menu,.ytp-settings-menu *').forEach(element => {
      for (const attr of ['title', 'data-tooltip-title', 'data-title-no-tooltip', 'data-tooltip-target-id']) element.removeAttribute(attr);
    });
  }
  const refreshMenuWithTooltips = refreshMenu;
  refreshMenu = function () { refreshMenuWithTooltips(); stripSettingsTooltips(); };
  function buildQuality() {
    const menu = $('.ytp-quality-menu .ytp-panel-menu');
    const template = menu.firstElementChild.cloneNode(true);
    const variants = !state.usingNative ? (state.player?.getVariantTracks() || []) : [];
    const active = variants.find(t => t.active);
    const heights = [...new Set(variants.filter(t => t.height).map(t => t.height))].sort((a, b) => b - a);
    const auto = !state.usingNative ? (state.player?.getConfiguration().abr.enabled ?? true) : true;
    menu.replaceChildren();
    for (const height of [...heights, 'auto']) {
      const row = template.cloneNode(true);
      row.querySelector('.ytp-menuitem-label').textContent = height === 'auto' ? 'Auto' : height + 'p';
      row.dataset.quality = height;
      row.setAttribute('aria-checked', String(height === 'auto' ? auto : !auto && active?.height === height));
      menu.append(row);
    }
    if (!heights.length) {
      menu.firstElementChild.querySelector('.ytp-menuitem-label').textContent = 'Original (single source)';
    }
    const rowCount = heights.length ? heights.length + 1 : 1;
    const h = Math.min(280, Math.max(110, 49 + rowCount * 40 + 16));
    $('.ytp-settings-menu').style.height = h + 'px';
    $('.ytp-panel').style.height = h + 'px';
    menu.style.height = Math.max(48, h - 49) + 'px';
    $('.ytp-panel-footer')?.remove();
  }
  function closeMenu(focus = false) {
    if (menuTransition) { menuTransition(); menuTransition = null; }
    $('.ytp-settings-menu').style.display = 'none';
    root.classList.remove('ytp-settings-shown');
    settings.setAttribute('aria-expanded', 'false');
    state.menu = null;
    if (focus) settings.focus();
  }
  function fitCaptionMenu() {
    if (!['cc', 'cc-options'].includes(state.menu)) return;
    const popup = $('.ytp-settings-menu'), panel = popup.querySelector('.ytp-panel');
    const header = panel.querySelector('.ytp-panel-header');
    let viewport = panel.querySelector('[data-caption-scroll]');
    if (!viewport) {
      viewport = document.createElement('div');
      viewport.className = 'ytp-panel';
      viewport.dataset.captionScroll = '';
      viewport.append(panel.querySelector('.ytp-panel-menu'));
      panel.append(viewport);
    }
    // Keep YouTube's source dimensions where possible; fit the real host.
    const source = document.getElementById('menu-template-' + state.menu).content.querySelector('.ytp-settings-menu');
    const width = Math.min(parseFloat(source.style.width), Math.max(0, root.clientWidth - 24));
    const rawHeight = Math.min(parseFloat(source.style.height), Math.max(header.offsetHeight + 16, root.clientHeight - parseFloat(getComputedStyle(popup).bottom) - 12));
    const height = Math.min(280, Math.round(rawHeight * 0.70));
    popup.style.width = panel.style.width = width + 'px';
    popup.style.height = panel.style.height = height + 'px';
    viewport.style.width = width + 'px';
    viewport.style.height = Math.max(0, height - header.offsetHeight) + 'px';
    viewport.querySelector('.ytp-panel-menu').style.removeProperty('height');
  }
  function fitCompactMenu() {
    if (!state.menu) return;
    const popup = $('.ytp-settings-menu');
    if (!popup) return;
    const panel = popup.querySelector('.ytp-panel');
    if (!panel) return;
    const right = parseFloat(getComputedStyle(popup).right) || 12;
    const bottom = parseFloat(getComputedStyle(popup).bottom) || 72;
    const maxWidth = Math.max(180, root.clientWidth - 2 * right);
    const maxAvailableH = Math.max(120, root.clientHeight - bottom - 16);

    let targetWidth = 303;
    let targetHeight = 280;

    if (state.menu === 'main') {
      targetWidth = 303;
      const menu = panel.querySelector('.ytp-panel-menu');
      const rows = menu ? [...menu.querySelectorAll(':scope > .ytp-menuitem')].slice(0, 7) : [];
      const menuStyle = menu ? getComputedStyle(menu) : null;
      const verticalPadding = menuStyle
        ? (parseFloat(menuStyle.paddingTop) || 0) + (parseFloat(menuStyle.paddingBottom) || 0)
        : 0;
      const header = panel.querySelector('.ytp-panel-header');
      const rowsHeight = rows.reduce((total, row) => total + row.getBoundingClientRect().height, 0);
      targetHeight = Math.ceil((header?.getBoundingClientRect().height || 0) + rowsHeight + verticalPadding + 4);
    } else if (state.menu === 'speed') {
      targetWidth = 330;
      targetHeight = Math.min(250, maxAvailableH);
    } else if (state.menu === 'quality') {
      targetWidth = 251;
      const currentH = parseFloat(popup.style.height) || 145;
      targetHeight = Math.min(currentH, maxAvailableH);
    } else if (state.menu === 'timer' || state.menu === 'cc' || state.menu === 'cc-options') {
      targetWidth = state.menu === 'cc-options' ? 330 : 251;
      targetHeight = Math.min(280, maxAvailableH);
    }

    const width = Math.min(targetWidth, maxWidth);
    const height = Math.min(targetHeight, maxAvailableH);

    popup.style.width = panel.style.width = width + 'px';
    popup.style.height = panel.style.height = height + 'px';

    const header = panel.querySelector('.ytp-panel-header');
    const headerHeight = header ? header.offsetHeight : 0;
    const content = panel.querySelector('.ytp-panel-menu') || panel.querySelector('.ytp-variable-speed-panel-content');
    if (content) {
      if (state.menu === 'speed') {
        content.style.height = (height - headerHeight) + 'px';
        content.style.maxHeight = '';
        content.style.overflowY = 'hidden';
      } else {
        content.style.maxHeight = Math.max(40, height - headerHeight) + 'px';
        content.style.overflowY = 'auto';
      }
    }
  }
  let menuTransition = null;
  function openMenu(name = 'main', focus = true) {
    if (menuTransition) { menuTransition(); menuTransition = null; }
    const previousName = state.menu;
    const previousPopup = $('.ytp-settings-menu');
    const previousPanel = previousName ? previousPopup.querySelector('.ytp-panel') : null;
    const previousSize = previousName ? { width: previousPopup.style.width, height: previousPopup.style.height } : null;
    const fragment = document.getElementById('menu-template-' + name).content.cloneNode(true);
    $('.ytp-settings-menu').replaceWith(fragment);
    state.menu = name;
    root.classList.add('ytp-settings-shown');
    settings.setAttribute('aria-expanded', 'true');
    refreshMenu();
    fitCaptionMenu();
    fitCompactMenu();
    if (previousPanel && previousName !== name) {
      const popup = $('.ytp-settings-menu'), panel = popup.querySelector('.ytp-panel');
      const targetSize = { width: popup.style.width, height: popup.style.height };
      const backward = name === 'main' || (previousName === 'cc-options' && name === 'cc');
      const enter = backward ? 'ytp-panel-animate-back' : 'ytp-panel-animate-forward';
      const exit = backward ? 'ytp-panel-animate-forward' : 'ytp-panel-animate-back';
      previousPanel.inert = true; previousPanel.setAttribute('aria-hidden', 'true');
      popup.querySelector('.ytp-popup-content')?.prepend(previousPanel);
      if (!previousPanel.isConnected) popup.prepend(previousPanel);
      panel.classList.add(enter);
      Object.assign(popup.style, previousSize);
      void popup.offsetWidth;
      popup.classList.add('ytp-popup-animating');
      Object.assign(popup.style, targetSize);
      panel.classList.remove(enter); previousPanel.classList.add(exit);
      const cleanup = () => { clearTimeout(timer); previousPanel.remove(); popup.classList.remove('ytp-popup-animating'); menuTransition = null; };
      const timer = setTimeout(cleanup, parseFloat(getComputedStyle(popup).transitionDuration) * 1000 + 50);
      menuTransition = cleanup;
    }
    if (focus) $('.ytp-settings-menu button,.ytp-settings-menu [tabindex="0"]')?.focus();
  }
  function setRate(rate) { video.playbackRate = clamp(Math.round(rate * 20) / 20, .25, 3); refreshMenu(); }
  function menuClick(event) {
    const target = event.target;
    if (target.closest('.ytp-panel-back-button')) return openMenu(state.menu === 'cc-options' ? 'cc' : 'main');
    if (target.closest('.ytp-panel-options')) return openMenu('cc-options');
    if (state.menu === 'speed') {
      const preset = target.closest('.ytp-variable-speed-panel-preset-button');
      if (preset) return setRate(Number(preset.textContent));
      const step = target.closest('.ytp-variable-speed-panel-increment-button');
      if (step) return setRate(video.playbackRate + (step.textContent.trim() === '-' ? -.05 : .05));
    }
    const row = target.closest('.ytp-menuitem');
    if (!row) return;
    if (row.getAttribute('aria-disabled') === 'true') return;
    const label = row.querySelector('.ytp-menuitem-label')?.textContent.trim();
    if (state.menu === 'main') {
      const mapping = { 'Playback speed': 'speed', 'Quality': 'quality', 'Sleep timer': 'timer', 'Subtitles/CC': 'cc' };
      if (mapping[label]) return openMenu(mapping[label]);
      if (row.getAttribute('role') === 'menuitemcheckbox') {
        row.setAttribute('aria-busy', 'true');
        audioOptions.toggle(row.getAttribute('aria-label')).then(() => refreshMenu()).catch(error => {
          row.setAttribute('aria-description', error.message); root.dispatchEvent(new CustomEvent('audiooptionerror', { detail: { error } }));
        }).finally(() => row.removeAttribute('aria-busy'));
        return;
      }
    }
    if (state.menu === 'quality') {
      const height = row.dataset.quality;
      if (height === 'auto') state.player.configure({ abr: { enabled: true } });
      else {
        const active = state.player.getVariantTracks().find(t => t.active);
        const tracks = state.player.getVariantTracks().filter(t => t.height === Number(height));
        const track = tracks.find(t => t.language === active?.language && t.channelsCount === active?.channelsCount) || tracks[0];
        if (track) {
          state.player.configure({ abr: { enabled: false } });
          if (track.id !== active?.id) {
            loadingFeedback.beginQualitySwitch();
            try { state.player.selectVariantTrack(track, true); } catch (error) { loadingFeedback.fail(); throw error; }
          }
        }
      }
      return openMenu('main');
    }
    if (state.menu === 'timer') {
      clearTimeout(state.timer); state.timer = null;
      state.timerLabel = label.startsWith('End of video') ? 'End of video' : label;
      if (/^\d/.test(label)) state.timer = setTimeout(() => { video.pause(); state.timerLabel = 'Off'; }, parseInt(label, 10) * 60000);
      return openMenu('main');
    }
    if (row.dataset.visualOnly) root.dispatchEvent(new CustomEvent('visualcontrol', { detail: { name: label, state: state.menu } }));
    if (state.menu === 'cc') {
      state.captions = row.dataset.captionId !== 'off';
      if (state.captions) state.captionSelected = row.dataset.captionId;
      handle(applyCaptions());
      updateModeIcons();
      openMenu('main');
    }
  }
  function setSeek(time) {
    const { start, end } = bounds();
    if (end > start) {
      const targetTime = clamp(time, start, end);
      video.currentTime = targetTime;
    }
    updateTime();
  }
  function seekPointer(event) { const r = seek.getBoundingClientRect(); const { start, end } = bounds(); setSeek(start + clamp((event.clientX - r.left) / r.width, 0, 1) * (end - start)); }
  seek.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); state.dragging = true; seek.setPointerCapture(e.pointerId); seekPointer(e); });
  seek.addEventListener('pointermove', e => { if (state.dragging) seekPointer(e); });
  for (const name of ['pointerup', 'pointercancel']) seek.addEventListener(name, () => state.dragging = false);
  function volumePointer(e) { const r = volumeSlider.getBoundingClientRect(); setVolume((e.clientX - r.left - 6) / Math.max(1, r.width - 12)); }
  volumePanel.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); volumePanel.setPointerCapture(e.pointerId); volumePointer(e); });
  volumePanel.addEventListener('pointermove', e => { if (volumePanel.hasPointerCapture(e.pointerId)) volumePointer(e); });
  volumeArea.addEventListener('pointerenter', () => { $('.ytp-chrome-bottom').classList.add('ytp-volume-slider-active'); setTimeout(updateVolume, 220); });
  volumeArea.addEventListener('pointerleave', () => { if (!volumeArea.contains(document.activeElement)) $('.ytp-chrome-bottom').classList.remove('ytp-volume-slider-active'); });
  volumeArea.addEventListener('focusin', () => { $('.ytp-chrome-bottom').classList.add('ytp-volume-slider-active'); setTimeout(updateVolume, 220); });
  volumeArea.addEventListener('focusout', () => setTimeout(() => { if (!volumeArea.contains(document.activeElement)) $('.ytp-chrome-bottom').classList.remove('ytp-volume-slider-active'); }, 0));
  volumePanel.addEventListener('keydown', e => { if (['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Home', 'End'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); setVolume(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : video.volume + (['ArrowUp', 'ArrowRight'].includes(e.key) ? .05 : -.05)); } });
  seek.addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); setSeek(e.key === 'Home' ? bounds().start : e.key === 'End' ? bounds().end : video.currentTime + (e.key === 'ArrowRight' ? 5 : -5)); } });
  async function fullscreen() { if (document.fullscreenElement) await document.exitFullscreen(); else await root.requestFullscreen(); }
  root.addEventListener('click', e => {
    if (e.target.closest('.ytp-settings-menu')) return menuClick(e);
    const autonav = e.target.closest('.ytp-autonav-toggle');
    if (autonav) {
      e.preventDefault();
      toggleAutonav();
      return;
    }
    const nextBtn = e.target.closest('.ytp-next-button');
    if (nextBtn) {
      e.preventDefault();
      try {
        window.parent.postMessage({ type: config.isMediaCollection ? 'player-play-next' : 'player-play-next' }, _parentTargetOrigin());
      } catch (err) {}
      return;
    }
    const button = e.target.closest('button');
    if (button?.matches('.ytp-expand-right-bottom-section-button')) {
      const expanded = $('.ytp-chrome-bottom').classList.toggle('ytp-xsmall-width-right-controls-expanded');
      button.setAttribute('aria-expanded', String(expanded));
      button.setAttribute('aria-label', expanded ? 'Collapse' : 'Expand');
      return;
    }
    if (button === play) return void handle(togglePlay());
    if (button?.matches('.ytp-volume-icon')) { video.muted = !video.muted; return; }
    if (button === settings) return state.menu ? closeMenu(true) : openMenu();
    if (button?.matches('.ytp-subtitles-button')) return toggleCaptions();
    if (button?.matches('.ytp-fullscreen-button')) return void handle(fullscreen());
    if (button?.matches('.ytp-size-button')) {
      state.theater = !state.theater;
      try {
        localStorage.setItem('gv_theatre_mode', String(state.theater));
      } catch (err) {}
      button.setAttribute('aria-label', state.theater ? 'Default view (t)' : 'Theater mode (t)');
      button.title = state.theater ? 'Default view (t)' : 'Theater mode (t)';
      updateModeIcons();
      layout();
      try {
        window.parent.postMessage({
          type: 'theatre-mode',
          active: state.theater,
          isTheatre: state.theater,
          enabled: state.theater
        }, _parentTargetOrigin());
      } catch (err) {}
      return;
    }
    if (button?.dataset.visualOnly) { root.dispatchEvent(new CustomEvent('visualcontrol', { detail: { name: button.dataset.visualOnly } })); return; }
    if (e.target === video) { if (state.menu) closeMenu(); else handle(togglePlay()); }
  });
  root.addEventListener('dblclick', e => { if (e.target === video) handle(fullscreen()); });
  root.addEventListener('input', e => { if (e.target.matches('.ytp-speedslider')) setRate(Number(e.target.value)); });
  document.addEventListener('pointerdown', e => { if (state.menu && !e.target.closest('.ytp-settings-menu,.ytp-settings-button')) closeMenu(); });
  function handleShortcutKey(e) {
    if (!e || !e.key) return;
    if (e.target && (e.target.matches?.('input,textarea,select') || e.target.closest?.('.ytp-settings-menu,input,textarea,select,[contenteditable="true"]'))) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;

    const key = String(e.key).toLowerCase();
    if (key === ' ' && e.target && e.target.closest?.('button,[role=button]')) return;

    if ([' ', 'k', 'm', 'f', 't', 'c', 'j', 'l', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'home', 'end', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '>', '<', '.', ','].includes(key)) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }

    if (key === ' ' || key === 'k') { if (!e.repeat) handle(togglePlay()); }
    if (key === 'm') { video.muted = !video.muted; updateVolume(); }
    if (key === 'f') handle(fullscreen());
    if (key === 't') $('.ytp-size-button')?.click();
    if (key === 'c') toggleCaptions();
    if (['j', 'arrowleft'].includes(key)) {
      const delta = key === 'j' ? -10 : -5;
      setSeek(video.currentTime + delta);
      try { feedback?.seekFeedback?.(delta); } catch(err) {}
    }
    if (['l', 'arrowright'].includes(key)) {
      const delta = key === 'l' ? 10 : 5;
      setSeek(video.currentTime + delta);
      try { feedback?.seekFeedback?.(delta); } catch(err) {}
    }
    if (key === 'arrowup' || key === 'arrowdown') setVolume(video.volume + (key === 'arrowup' ? .05 : -.05));
    if (key === '>' || key === '<') setRate(video.playbackRate + (key === '>' ? .25 : -.25));
    if ((key === '.' || key === ',') && video.paused) setSeek(video.currentTime + (key === '.' ? 1 : -1) / (config.frameRate || 30));
    if (key === 'home') setSeek(bounds().start);
    if (key === 'end') setSeek(bounds().end);
    if (/^\d$/.test(key)) {
      const b = bounds();
      setSeek(b.start + (b.end - b.start) * Number(key) / 10);
    }
    if (e.shiftKey && key === 'n') {
      try {
        window.parent.postMessage({ type: config.isMediaCollection ? 'player-play-next' : 'player-play-next' }, _parentTargetOrigin());
      } catch (err) {}
    }
    try {
      feedback?.keyFeedback?.(e);
    } catch (err) {}
  }

  root.addEventListener('keydown', e => {
    const inMenu = e.target.closest('.ytp-settings-menu');
    if (e.key === 'Escape' && state.menu) { e.preventDefault(); return closeMenu(true); }
    if (inMenu) {
      if (e.target.matches('input')) return;
      if (['ArrowUp', 'ArrowDown', 'Tab'].includes(e.key)) {
        const items = [...inMenu.querySelectorAll('button,[tabindex="0"],input')].filter(n => n.getClientRects().length && !n.classList.contains('ytp-focus-trap-before') && !n.classList.contains('ytp-focus-trap-after'));
        const index = items.indexOf(document.activeElement), step = e.key === 'ArrowUp' || e.shiftKey ? -1 : 1;
        e.preventDefault(); items[(index + step + items.length) % items.length]?.focus(); return;
      }
      if (['Enter', ' '].includes(e.key) && e.target.matches('.ytp-menuitem')) { e.preventDefault(); e.target.click(); } return;
    }
    handleShortcutKey(e);
  });
  for (const name of ['timeupdate', 'durationchange', 'progress', 'seeking', 'seeked']) video.addEventListener(name, updateTime);
  for (const name of ['play', 'pause', 'ended']) video.addEventListener(name, updatePlay);
  video.addEventListener('volumechange', updateVolume);
  video.addEventListener('ratechange', refreshMenu);
  video.addEventListener('loadedmetadata', layout);
  let hasTriggeredEnded = false;
  let endedGeneration = 0;
  function triggerVideoEnded() {
    if (hasTriggeredEnded) return;
    hasTriggeredEnded = true;
    if (state.timerLabel === 'End of video') state.timerLabel = 'Off';
    if (document.fullscreenElement) {
      try { document.exitFullscreen().catch(() => {}); } catch (err) {}
    }
    try {
      window.parent.postMessage({
        type: config.isMediaCollection ? 'player-video-ended' : 'player-video-ended',
        autoplay: Boolean(state.autoplay)
      }, _parentTargetOrigin());
    } catch (e) {}
  }

  function checkEndOfVideo() {
    if (!video || !video.duration || isNaN(video.duration) || video.duration <= 0) return;
    const cur = video.currentTime;
    const dur = video.duration;
    const remaining = dur - cur;
    if (video.ended) {
      triggerVideoEnded();
      return;
    }
    if (cur > 0 && remaining <= 0.5) {
      triggerVideoEnded();
      return;
    }
    if (cur > 1 && video.paused && remaining <= 1.5) {
      triggerVideoEnded();
      return;
    }
  }

  function resetEndedFlag() {
    hasTriggeredEnded = false;
    endedGeneration++;
  }

  video.addEventListener('ended', () => {
    // Guard against stale ended events from a previous playthrough
    const gen = endedGeneration;
    requestAnimationFrame(() => {
      if (endedGeneration === gen) triggerVideoEnded();
    });
  });
  video.addEventListener('timeupdate', checkEndOfVideo);
  video.addEventListener('pause', checkEndOfVideo);
  // Always unconditionally reset on any seek or play so the flag can never get stuck
  video.addEventListener('seeking', resetEndedFlag);
  video.addEventListener('seeked', resetEndedFlag);
  video.addEventListener('play', resetEndedFlag);
  document.addEventListener('fullscreenchange', () => {
    const active = document.fullscreenElement === root;
    root.classList.toggle('ytp-fullscreen', active);
    if (active) { root.style.removeProperty('width'); root.style.removeProperty('height'); root.style.removeProperty('left'); }
    $('.ytp-fullscreen-button').setAttribute('aria-label', active ? 'Exit full screen (f)' : 'Full screen (f)');
    updateModeIcons();
    requestAnimationFrame(layout);
  });
  const hostResize = new ResizeObserver(layout); hostResize.observe(root); hostResize.observe(root.parentElement);
  window.addEventListener('resize', layout);
  closeMenu(); updatePlay(); video.muted = Boolean(config.muted); video.volume = typeof config.volume === 'number' ? config.volume : 1;
  updateVolume();
  root.setAttribute('aria-label', 'Shaka HTML5 video player');
  root.setAttribute('tabindex', '0');
  $('.ytp-subtitles-button').setAttribute('aria-description', 'Available only when the current media provides subtitle or caption tracks.');
  $('.ytp-subtitles-button').setAttribute('aria-pressed', 'false');
  updateModeIcons();
  updateAutonavUI();
  if (state.theater) {
    try {
      window.parent.postMessage({
        type: 'theatre-mode',
        active: true,
        isTheatre: true,
        enabled: true
      }, _parentTargetOrigin());
    } catch (err) {}
  }
  if (config.isMediaCollection) {
    if (typeof config.autoplayNext === 'boolean') {
      state.autoplay = config.autoplayNext;
    }
    updateAutonavUI();
    const nextBtn = $('.ytp-next-button');
    if (nextBtn) {
      nextBtn.style.display = 'inline-flex';
      nextBtn.title = 'Next scene (SHIFT+n)';
      nextBtn.setAttribute('aria-label', 'Next scene (SHIFT+n)');
      nextBtn.removeAttribute('href');
    }
  }
  window.addEventListener('message', (e) => {
    if (!_isTrustedParentMessage(e) || !e.data) return;
    if (e.data.type === 'get-player-autoplay') {
      try {
        window.parent.postMessage({
          type: 'player-autoplay-state',
          autoplay: Boolean(state.autoplay)
        }, _parentTargetOrigin());
      } catch (err) {}
    } else if (e.data.type === 'set-player-autoplay') {
      setAutonav(Boolean(e.data.autoplay));
    }
  });
  $$('.ytp-button').forEach(e => { if (!e.title) e.title = e.getAttribute('aria-label') || e.dataset.tooltipTitle || ''; });
  $('.ytp-chapter-title').title = 'Source title / playback status (no chapter metadata configured)';
  $('.ytp-chapter-title-chevron').hidden = true;
  $('.ytp-time-contents').removeAttribute('role');
  $('.ytp-time-contents').removeAttribute('tabindex');
  $('.ytp-live-badge').addEventListener('click', () => setSeek(bounds().end));
  async function load(src, options = {}) {
    if (!src) return;
    const url = new URL(src, location.href);
    if (!['https:', 'http:', 'blob:'].includes(url.protocol)) throw new Error('Use an HTTP(S) media URL or local blob URL.');
    const generation = ++state.generation;
    hasTriggeredEnded = false;
    state.ready = false; state.usingNative = false; state.error = null; video.pause(); closeMenu(); status('Loading…'); loadingFeedback.beginLoad();
    state.captions = false; state.captionsAvailable = false; state.captionTracks = []; state.captionSelected = null; updateModeIcons();
    if ('poster' in options || config.poster) video.poster = options.poster ?? config.poster ?? '';
    const direct = options.direct ?? /\.(mp4|webm|ogv|ogg)(?:$|[?#])/i.test(url.href);
    let usingNative = direct;
    const loadNativeUrl = () => new Promise((resolve, reject) => {
      const timeout = setTimeout(() => done(new Error('Media metadata timed out.')), 30000);
      const good = () => done(); const bad = () => done(video.error || new Error('Cannot load media.'));
      function done(error) { clearTimeout(timeout); video.removeEventListener('loadedmetadata', good); video.removeEventListener('error', bad); error ? reject(error) : resolve(); }
      video.addEventListener('loadedmetadata', good); video.addEventListener('error', bad);
      video.src = url.href; video.load();
    });
    if (direct) {
      state.usingNative = true;
      await state.player?.detach();
      video.querySelectorAll('source').forEach(source => source.remove());
      await loadNativeUrl();
      if (options.startTime != null) video.currentTime = options.startTime;
    } else {
      if (!state.player && window.shaka) await initialized.catch(() => null);
      if (!state.player) {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          usingNative = true;
          state.usingNative = true;
          await loadNativeUrl();
        } else {
          throw new Error('Adaptive playback requires Shaka or native HLS support.');
        }
      } else {
        if (state.player.getMediaElement() !== video) await state.player.attach(video);
        const activeClearKeys = options.clearKeys || config.clearKeys;
        if (activeClearKeys) state.player.configure({ drm: { clearKeys: activeClearKeys } });
        try {
          await state.player.load(url.href, options.startTime ?? null, options.mimeType);
        } catch (shakaErr) {
          if (video.canPlayType('application/vnd.apple.mpegurl')) {
            console.warn('[aether-player] Falling back to native HLS:', shakaErr);
            usingNative = true;
            state.usingNative = true;
            await state.player.detach().catch(() => {});
            await loadNativeUrl();
          } else {
            throw shakaErr;
          }
        }
      }
    }
    if (generation !== state.generation) return;
    if (options.startTime == null && !usingNative && video.buffered && video.buffered.length > 0 && video.currentTime < video.buffered.start(0) && video.buffered.start(0) <= 1.5) {
      try { video.currentTime = video.buffered.start(0); } catch (e) {}
    }
    state.ready = true;
    loadingFeedback.endLoad();
    // Start each source with captions off; availability follows real tracks.
    // Never touch Shaka's own TextTrack: its displayer manages that mode.
    for (const track of video.textTracks) if (track.label !== 'Shaka Player TextTrack') track.mode = 'disabled';
    if (!usingNative && state.player) if (state.player.setTextTrackVisibility) await state.player.setTextTrackVisibility(false); else state.player.selectTextTrack(null);
    refreshCaptionAvailability();
    if (!usingNative && state.player) console.info('[player] variants:', state.player.getVariantTracks().map(t => `${t.width}x${t.height} ${t.videoCodec || ''} ${(t.bandwidth / 1e6).toFixed(1)}Mbps`));
    state.currentTitle = options.title || config.title || url.pathname.split('/').pop() || 'Video';
    status(state.currentTitle);
    layout(); updateVolume(); updateTime();
    root.dispatchEvent(new CustomEvent('playerready', { detail: { src: url.href } }));

    try {
      window.parent.postMessage({ type: 'player-ready', isPreview: Boolean(config.isPreview) }, _parentTargetOrigin());
    } catch (e) {}

    const shouldAutoplay = (options.autoplay ?? config.autoplay) || Boolean(config.isPreview && state.previewVisible);
    if (config.isPreview) {
      video.muted = true;
      video.defaultMuted = true;
      updateVolume();
    } else if (typeof config.volume === 'number' && !video.muted) {
      video.volume = config.volume;
      updateVolume();
    }
    if (shouldAutoplay) {
      try {
        await safePlay();
      } catch (error) {
        if (!video.muted && (config.isPreview || config.muted)) {
          video.muted = true;
          try { await safePlay(); } catch(e2) {
            loadingFeedback.endLoad();
            status('Press Play');
          }
        } else {
          loadingFeedback.endLoad();
          status(state.currentTitle || config.title || 'Press Play');
        }
      }
    } else {
      loadingFeedback.endLoad();
    }
  }
  const initialized = (async () => {
    if (!window.shaka) return null; // Progressive HTML5 media does not require Shaka.
    shaka.polyfill.installAll();
    if (!shaka.Player.isBrowserSupported()) return null;
    state.player = new shaka.Player();
    loadingFeedback.attachShaka(state.player);
    await state.player.attach(video);
    state.player.addEventListener('error', e => fail(e.detail));
    state.player.addEventListener('variantchanged', refreshMenu);
    state.player.addEventListener('adaptation', refreshMenu);
    state.player.addEventListener('trackschanged', refreshCaptionAvailability);
    const isLive = Boolean(config.isLive);
    const shakaConfig = {
      abr: {
        enabled: true,
        defaultBandwidthEstimate: 2500000,
        switchInterval: 4
      },
      streaming: {
        lowLatencyMode: isLive,
        bufferingGoal: isLive ? 10 : 24,
        rebufferingGoal: isLive ? 2 : 2,
        bufferBehind: isLive ? 10 : 30,
        stallEnabled: true,
        stallThreshold: 1.0,
        stallSkip: 0.1,
        safeSeekOffset: 2,
        segmentPrefetchLimit: 2,
        retryParameters: { maxAttempts: 6, baseDelay: 800, backoffFactor: 1.5, timeout: 0 }
      },
      ...(config.shaka || {})
    };
    if (config.shaka?.streaming) {
      shakaConfig.streaming = { ...shakaConfig.streaming, ...config.shaka.streaming };
    }
    if (config.clearKeys) {
      shakaConfig.drm = { clearKeys: config.clearKeys };
    }
    state.player.configure(shakaConfig);
    return state.player;
  })();
  const ready = initialized.then(async player => {
    if (config.src) {
      await load(config.src, {
        startTime: config.startTime,
        autoplay: config.autoplay,
        poster: config.poster,
        title: config.title,
        clearKeys: config.clearKeys
      });
    }
    return player;
  });
  ready.catch(fail);

  // Autohide controls during playback
  let hideControlsTimer = null;
  function showControls() {
    root.classList.remove('ytp-autohide');
    clearTimeout(hideControlsTimer);
    if (!video.paused && !state.menu && !state.dragging) {
      hideControlsTimer = setTimeout(() => {
        if (!video.paused && !state.menu && !state.dragging) {
          root.classList.add('ytp-autohide');
        }
      }, 2500);
    }
  }
  root.addEventListener('pointermove', showControls);
  root.addEventListener('pointerdown', showControls);
  root.addEventListener('mouseleave', () => {
    if (!video.paused && !state.menu && !state.dragging) {
      root.classList.add('ytp-autohide');
    }
  });

  // Mobile Touch Controls
  let lastTapTime = 0;
  let tapTimer = null;
  video.addEventListener('touchend', (e) => {
    const now = Date.now();
    const touch = e.changedTouches && e.changedTouches[0];
    if (!touch) return;
    const rect = video.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const width = rect.width;

    if (now - lastTapTime < 300) {
      clearTimeout(tapTimer);
      if (x < width * 0.38) {
        setSeek(video.currentTime - 10);
        feedback?.seekFeedback?.(-10);
      } else if (x > width * 0.62) {
        setSeek(video.currentTime + 10);
        feedback?.seekFeedback?.(10);
      } else {
        handle(fullscreen());
      }
    } else {
      tapTimer = setTimeout(() => {
        if (root.classList.contains('ytp-autohide')) {
          showControls();
        } else {
          if (!video.paused) {
            root.classList.add('ytp-autohide');
          }
        }
      }, 280);
    }
    lastTapTime = now;
  });

  // Window message pipeline for parent frame communication
  window.addEventListener('message', async (e) => {
    if (!_isTrustedParentMessage(e) || !e.data || typeof e.data !== 'object') return;
    const { type } = e.data;

    if (type === 'visibility') {
      const visible = Boolean(e.data.visible);
      state.previewVisible = visible;
      if (config.isPreview) {
        if (!state.ready) return;
        if (visible && video.paused) {
          try {
            video.muted = true;
            await safePlay();
          } catch(err) {}
        } else if (!visible && !video.paused) {
          video.pause();
        }
      }
    }

    if (type === 'keydown' && e.data.key) {
      handleShortcutKey(e.data);
    }

    if (type === 'set-theatre' || type === 'set-theater') {
      const desired = Boolean(e.data.active ?? e.data.theater ?? e.data.theatre);
      if (state.theater !== desired) {
        $('.ytp-size-button')?.click();
      }
    }
    if (type === 'toggle-theatre' || type === 'toggle-theater') {
      $('.ytp-size-button')?.click();
    }

    if (type === 'load' && e.data.src) {
      handle(load(e.data.src, e.data));
    }
    if (type === 'play') handle(video.play());
    if (type === 'pause') video.pause();
    if (type === 'seek' && typeof e.data.time === 'number') setSeek(e.data.time);
  });
  window.extractedPlayer = {
    ready, video, root,
    get shaka() { return state.player; },
    get status() { return { ready: state.ready, error: state.error, menu: state.menu, title: state.status, captionsEnabled: state.captions, captionsAvailable: state.captionsAvailable, theater: state.theater }; },
    load: async (src, options) => { await initialized; try { return await load(src, options); } catch (error) { fail(error); throw error; } },
    play: async () => { await ready.catch(() => { }); if (state.ready) return video.play(); },
    pause: () => video.pause(),
    seek: setSeek,
    openMenu,
    closeMenu,
    audioOptions,
    destroy: async () => { loadingFeedback.destroy(); hostResize.disconnect(); feedback.destroy(); await audioOptions.destroy(); clearTimeout(state.timer); await state.player?.destroy(); state.ready = false; }
  };
  video.textTracks.addEventListener('addtrack', refreshCaptionAvailability);
  video.textTracks.addEventListener('removetrack', refreshCaptionAvailability);
})();
