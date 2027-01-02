# Prompt for the other agent: load split Vixen data on vnflare-dark

Task: make the vnflare-dark site load the split Vixen Plus data files instead of the single 21.6 MB `vixen_data.js`, so first-time mobile loads are faster. Keep all existing vault data and website behavior correct. Do not change the data files.

## Files to use (already uploaded to vnflare-src, 2027-01-02)

Through the site asset proxy, base path `/api/src/vixen_plus/vixen_data/`:
- `channels.js` — sets `window.GV_VIXEN_CHANNELS`
- `playlists.js` — sets `window.GV_VIXEN_PLAYLISTS` and `window.GV_VIXEN_SCENE_PLAYLIST_MAP`
- `scenes.blacked.js` — `window.GV_VIXEN_SCENES.blacked` (824 scenes, 5.27 MB)
- `scenes.vixen.js` — `window.GV_VIXEN_SCENES.vixen` (647, 3.79 MB)
- `scenes.tushy.js` — `window.GV_VIXEN_SCENES.tushy` (689, 3.93 MB)
- `scenes.blackedraw.js` — (585, 3.03 MB)
- `scenes.tushyraw.js` — (397, 1.93 MB)
- `scenes.deeper.js` — (487, 1.12 MB)
- `scenes.slayed.js` — (183, 1.01 MB)
- `scenes.milfy.js` — (183, 883 KB)
- `scenes.wifey.js` — (92, 523 KB)
- `manifest.json` — list of files, sizes and SHA-256 (do not load as a script).

Full links and info: `reports/vixen_split_links.csv`.
The original `/api/src/vixen_plus/vixen_data.js` is still there and unchanged; use it as a fallback.

## What to change in the site

1. Find where the vnflare-dark site includes `vixen_data.js` (script tag in `index.html` and any dynamic loader or service worker cache list).
2. Remove that script tag. Load `channels.js` and `playlists.js` at startup (playlists.js is optional if `vixen_playlists_data.js` is already loaded, because it sets the same globals).
3. Load only the `scenes.<channel>.js` files that the current route needs. Examples: `/courses/vixen-plus/<channel>` needs that one channel; model, search and home pages need every channel they show. Check `app.js` and `vixen-search.js` to see which channels each page reads.
4. Load chunks before the code that reads `window.GV_VIXEN_SCENES` runs. If the app reads it synchronously at startup, add a small loader promise in `app.js`: load `channels.js`, `playlists.js` and the needed scene chunks, then start the router/render. Reuse the existing loading screen. Cache loaded chunks in memory so each file loads once.
5. Keep the same global shapes: `GV_VIXEN_SCENES` is an object keyed by channel name, with the same scene arrays as before. Do not rename fields.
6. Add a fallback: if a chunk fails to load, load `/api/src/vixen_plus/vixen_data.js` once and continue.
7. Update the cache version query strings on the changed scripts, and update any list of precached files if the site has one.

## Verify

- Open the live site in a browser and check: home, each channel page, a model page, search, playlist/series page, and a scene player page.
- Check the Network tab: the page must not download the 21.6 MB `vixen_data.js`; it must download `channels.js` plus only the needed `scenes.<channel>.js` files.
- Check there are no console errors and the scene counts, titles, posters, links and playlists are the same as before.
- Run the existing tests if any.
