# Patched player

Open `player.html` through your usual local web server or deploy this folder together. Keep all files beside one another. Your original media configuration is preserved. The captured YouTube page wrappers are removed: the standalone player fills its parent width at 16:9, with no built-in outer margins or padding. Black letterboxing inside the video is retained when its aspect ratio differs.

## Included
- Browser-extracted YouTube bezel, seek, autoplay-state, compact-control, and settings-transition styles. The original `player.css` is unchanged; no new visual CSS declarations were authored.
- Keyboard feedback for play/pause, mute, volume, seeking, captions, and playback speed; added speed and paused frame-step shortcuts. Frame stepping defaults to 30 fps unless `frameRate` is configured.
- Sliding settings sections with size transitions and cleanup after rapid navigation.
- Compact desktop layout and narrow-screen expandable controls. Settings scroll within the available player height.
- No custom or native tooltips on settings-panel items. Control-bar tooltips remain.
- Both autoplay icon states are explicitly available as `window.YT_INTERACTION_ASSETS.autoplay.on` and `.off`, with the original state-dependent CSS. The display defaults off; set `autoplayIconOn: true` in `config.js` to preview on. Clicking does not toggle or enable autoplay. The separate existing `autoplay` media-load option is unchanged.
- Working local Stable Volume compression and Voice boost EQ for CORS-enabled media. These approximate the functions, not YouTube’s proprietary audio processing.
- Annotations disabled: ordinary video files do not contain YouTube annotation metadata. Ambient mode remains unavailable.
- Shaka 5 caption API compatibility and direct/adaptive source switching fixes.

## Checks
JavaScript syntax checks passed. Browser checks covered a normal generated WebM with audio, audio switches, inert autoplay, section transitions, and a 375-pixel-wide player with an in-bounds settings menu and zero settings tooltip attributes. This was a narrow-width desktop-browser test, not a physical-phone test.

The `source-evidence/` folder records the live YouTube CSS, markup, animation keyframes, and test results. Serve cross-origin media with appropriate CORS headers for audio processing.
