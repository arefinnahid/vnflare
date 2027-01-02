/*
 * Optional audio effects for the extracted player. These are Web Audio
 * approximations, not YouTube's proprietary DSP. In particular, "Stable
 * Volume" uses a dynamics compressor and makeup gain; "Voice boost" uses a
 * modest speech-oriented EQ and gain boost.
 *
 * The media adapter must set video.crossOrigin = 'anonymous' BEFORE assigning
 * video.src (and ensure the media server permits CORS) before using effects.
 */
(() => {
  'use strict';

  const graphByVideo = new WeakMap();
  const aliases = new Map([
    ['stable volume', 'stableVolume'],
    ['stablevolume', 'stableVolume'],
    ['stable-volume', 'stableVolume'],
    ['voice boost', 'voiceBoost'],
    ['voiceboost', 'voiceBoost'],
    ['voice-boost', 'voiceBoost'],
    ['annotations', 'annotations']
  ]);

  function keyFor(name) {
    return typeof name === 'string' ? aliases.get(name.trim().toLowerCase()) : undefined;
  }

  function audioContextConstructor(video) {
    const view = video?.ownerDocument?.defaultView || window;
    return view.AudioContext || view.webkitAudioContext || null;
  }

  function notify(root, type, detail) {
    const CustomEventCtor = root?.ownerDocument?.defaultView?.CustomEvent || globalThis.CustomEvent;
    if (root?.dispatchEvent && CustomEventCtor) {
      root.dispatchEvent(new CustomEventCtor(type, { detail }));
    }
  }

  function makeNodes(context) {
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -23;
    compressor.knee.value = 22;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.012;
    compressor.release.value = 0.24;
    const stableMakeup = context.createGain();
    stableMakeup.gain.value = 1.2;

    const voiceHighpass = context.createBiquadFilter();
    voiceHighpass.type = 'highpass';
    voiceHighpass.frequency.value = 95;
    voiceHighpass.Q.value = 0.707;
    const voiceLowShelf = context.createBiquadFilter();
    voiceLowShelf.type = 'lowshelf';
    voiceLowShelf.frequency.value = 180;
    voiceLowShelf.gain.value = -1.5;
    const voicePresence = context.createBiquadFilter();
    voicePresence.type = 'peaking';
    voicePresence.frequency.value = 2900;
    voicePresence.Q.value = 0.9;
    voicePresence.gain.value = 3.5;
    const voiceGain = context.createGain();
    voiceGain.gain.value = 1.18;

    return { compressor, stableMakeup, voiceHighpass, voiceLowShelf, voicePresence, voiceGain };
  }

  function initialize(video, root) {
    if (!video || typeof video.connect === 'function' || typeof video.addEventListener !== 'function') {
      throw new TypeError('YT_AUDIO_OPTIONS.initialize expects an HTMLVideoElement and an optional root.');
    }

    let destroyed = false;
    let enabled = { stableVolume: false, voiceBoost: false };

    function reasonFor(name) {
      if (name === 'annotations') return 'Annotations are unavailable: this player has no annotation metadata or annotation renderer.';
      if (name !== 'stableVolume' && name !== 'voiceBoost') return 'Unknown audio option.';
      if (destroyed) return 'This audio-options instance has been destroyed.';
      if (!audioContextConstructor(video) || typeof video.ownerDocument?.defaultView?.AudioContext?.prototype?.createMediaElementSource !== 'function') {
        // Some browsers expose only the prefixed constructor.
        const Context = audioContextConstructor(video);
        if (!Context || typeof Context.prototype?.createMediaElementSource !== 'function') return 'Web Audio media-element processing is not supported by this browser.';
      }
      if (video.crossOrigin !== 'anonymous') {
        return "Set video.crossOrigin = 'anonymous' before video.src in the media adapter (and allow CORS on the media server) to use audio effects.";
      }
      return null;
    }

    function isSupported(name) {
      const key = keyFor(name);
      return key === 'stableVolume' || key === 'voiceBoost' ? reasonFor(key) === null : false;
    }

    function get(name) {
      const key = keyFor(name);
      return (key === 'stableVolume' || key === 'voiceBoost') ? enabled[key] : false;
    }

    function ensureGraph() {
      let graph = graphByVideo.get(video);
      if (!graph) {
        const Context = audioContextConstructor(video);
        if (!Context) throw new Error('Web Audio is unavailable in this browser.');
        const context = new Context();
        try {
          const source = context.createMediaElementSource(video);
          graph = { context, source, nodes: null };
          graphByVideo.set(video, graph);
          // Creating a MediaElementAudioSourceNode redirects element output;
          // connect identity immediately so setup cannot leave the video mute.
          source.connect(context.destination);
        } catch (error) {
          // If source creation itself failed, avoid retaining an unused context.
          if (!graph && context.state !== 'closed') void context.close().catch(() => {});
          throw error;
        }
      }
      if (!graph.nodes) graph.nodes = makeNodes(graph.context);
      return graph;
    }

    function connectIdentity(graph) {
      graph.source.disconnect();
      if (graph.nodes) Object.values(graph.nodes).forEach(node => node.disconnect());
      graph.source.connect(graph.context.destination);
    }

    function connectEffects(graph, selection) {
      const { source, context, nodes } = graph;
      source.disconnect();
      Object.values(nodes).forEach(node => node.disconnect());
      const chain = [];
      if (selection.stableVolume) chain.push(nodes.compressor, nodes.stableMakeup);
      if (selection.voiceBoost) chain.push(nodes.voiceHighpass, nodes.voiceLowShelf, nodes.voicePresence, nodes.voiceGain);
      if (!chain.length) {
        source.connect(context.destination);
        return;
      }
      let previous = source;
      for (const node of chain) {
        previous.connect(node);
        previous = node;
      }
      previous.connect(context.destination);
    }

    async function toggle(name) {
      const key = keyFor(name);
      if (!key) throw new Error('Unknown audio option: ' + String(name));
      if (key === 'annotations') throw new Error(reasonFor(key));
      const reason = reasonFor(key);
      if (reason) throw new Error(reason);

      const next = { ...enabled, [key]: !enabled[key] };
      let graph;
      try {
        // AudioContext and media source creation happen only in response to
        // this explicit user action, never during initialize().
        graph = ensureGraph();
        if (next[key] && graph.context.state !== 'running') {
          await graph.context.resume();
          if (graph.context.state !== 'running') throw new Error('The browser did not resume the audio context; retry from a user gesture.');
        }
        connectEffects(graph, next);
        enabled = next;
      } catch (error) {
        if (graph) {
          try { connectIdentity(graph); } catch { /* Keep the original error; identity is best-effort recovery. */ }
        }
        // If graph routing fails, reflect the safe identity fallback instead
        // of leaving the UI believing an effect is active.
        enabled = { stableVolume: false, voiceBoost: false };
        notify(root, 'audiooptionschange', { stableVolume: false, voiceBoost: false });
        notify(root, 'audiooptionerror', { name, error });
        throw error;
      }
      const state = { stableVolume: enabled.stableVolume, voiceBoost: enabled.voiceBoost };
      notify(root, 'audiooptionschange', state);
      return enabled[key];
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      const graph = graphByVideo.get(video);
      enabled = { stableVolume: false, voiceBoost: false };
      if (graph) {
        try { connectIdentity(graph); } catch (error) {
          notify(root, 'audiooptionerror', { name: 'destroy', error });
        }
      }
      notify(root, 'audiooptionschange', { stableVolume: false, voiceBoost: false });
      // Do not close the context: a media element can only have one
      // MediaElementAudioSourceNode for its lifetime. Retaining its identity
      // route permits a later instance to reuse this video safely.
    }

    return Object.freeze({ isSupported, get, toggle, destroy });
  }

  window.YT_AUDIO_OPTIONS = Object.freeze({ initialize });
})();
