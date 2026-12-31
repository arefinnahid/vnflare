/**
 * Unified Aether Player Configuration
 * Automatically parses dynamic URL parameters and sets up options for:
 * - Game previews (preview mode: muted, autoplay on viewport visibility)
 * - Vixen media & Scene playback (HLS/DASH/MP4, title, poster, auto-quality)
 * - Courses playback (progress tracking, chapters, speed)
 * - Live streams (low-latency live playback, live status, ClearKey DRM)
 */
(() => {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const src = params.get('src') || params.get('url') || '';
  const title = params.get('title') || params.get('name') || '';
  const poster = params.get('poster') || params.get('thumbnail') || '';

  const isPreview = params.get('preview') === '1' || params.get('preview') === 'true';
  const autoplayParam = params.get('autoplay');
  const autoplay = isPreview ? false : (autoplayParam === 'true' || autoplayParam === '1');
  const muted = isPreview || params.get('muted') === 'true' || params.get('muted') === '1';

  const isVixenPlus = params.get('vixen') === '1' || params.get('vixen') === 'true' ||
    params.get('scene') === '1' ||
    /(?:vixen|blacked|deeper|milfy|slayed|tushy|wifey)/i.test(src) ||
    /(?:vixen|blacked|deeper|milfy|slayed|tushy|wifey)/i.test(poster);

  // Autoplay next queue preference (stored in localStorage or URL parameter)
  let storedAutonav = null;
  try {
    storedAutonav = localStorage.getItem('gv_vixen_autoplay');
  } catch (e) {}
  const autonavParam = params.get('autonav') || params.get('autoplayNext');
  const autoplayNext = storedAutonav !== null
    ? (storedAutonav === 'true')
    : (autonavParam !== null ? (autonavParam === '1' || autonavParam === 'true') : true);

  // Theatre mode preference (stored in localStorage or URL parameter)
  let storedTheatre = null;
  try {
    storedTheatre = localStorage.getItem('gv_theatre_mode');
  } catch (e) {}
  const theatreParam = params.get('theatre') || params.get('theater');
  const theater = storedTheatre !== null
    ? (storedTheatre === 'true')
    : (theatreParam !== null ? (theatreParam === '1' || theatreParam === 'true') : false);

  let clearKeys = null;
  const clearKeyParam = params.get('clearkey');
  if (clearKeyParam && clearKeyParam.includes(':')) {
    const parts = clearKeyParam.split(':');
    if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
      clearKeys = {};
      clearKeys[parts[0].trim()] = parts[1].trim();
    }
  }

  const startTime = parseFloat(params.get('t') || params.get('startTime') || '0') || null;
  const isLive = params.get('live') === 'true' || params.get('live') === '1';

  // Volume configuration: Default to 30% (0.3) for all Vixen Plus channel scenes

  const rawVol = params.get('volume') || params.get('vol');
  let volume = 1;
  if (rawVol !== null && rawVol !== undefined && rawVol !== '') {
    const parsed = parseFloat(rawVol);
    if (!isNaN(parsed)) {
      volume = parsed > 1 ? parsed / 100 : parsed;
      volume = Math.max(0, Math.min(1, volume));
    }
  } else if (isVixenPlus) {
    volume = 0.3;
  }

  window.PLAYER_CONFIG = {
    src: src,
    title: title,
    poster: poster,
    autoplay: autoplay,
    autoplayNext: autoplayNext,
    theater: theater,
    isPreview: isPreview,
    muted: muted,
    volume: volume,
    isVixenPlus: isVixenPlus,
    isLive: isLive,
    clearKeys: clearKeys,
    startTime: startTime,
    compactBreakpoint: 680,
    shaka: {
      abr: {
        enabled: true,
        defaultBandwidthEstimate: 2500000,
        switchInterval: 4
      },
      streaming: {
        lowLatencyMode: isLive,
        bufferingGoal: isLive ? 10 : 60,
        rebufferingGoal: isLive ? 2 : 4,
        bufferBehind: isLive ? 10 : 30,
        jumpLargeGaps: true,
        stallEnabled: true,
        stallThreshold: 1.0,
        stallSkip: 0.1,
        safeSeekOffset: 2,
        segmentPrefetchLimit: isLive ? 1 : 1,
        retryParameters: { maxAttempts: 6, baseDelay: 800, backoffFactor: 1.5, timeout: 0 }
      }
    }
  };
})();