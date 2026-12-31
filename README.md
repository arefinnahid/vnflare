# VN Flare — Vixen Plus Vault

## Architecture Overview

VN Flare Vixen Plus Vault provides instant, zero-latency access to 4,084 scenes across 9 channels (Blacked, Blacked Raw, Vixen, Tushy, Tushy Raw, Deeper, Slayed, Milfy, Wifey) using permanent static CDN assets, direct preview videos, and unified photosets.

### Key Components

1. **Master Unified Dataset**
   - Location: `src/vixen_plus/info/vixen-network-all-scenes.json`
   - Contains: `id`, `channel`, `title`, `slug`, `date`, `duration`, `thumbnail_url`, `link` (official site URL), `preview_vid_link` (direct preview MP4), `performers`, `trailer` (empty if host-deleted), `hls` (full scene stream), and complete multi-image photosets.

2. **Frontend Runtime Cache**
   - Location: `src/vixen_plus/vixen_data.js`
   - Optimized for instant loading with 24 gallery stills per scene, direct thumbnail and preview video URLs (`th`, `pv`, `dur`, `ph`).
   - Integrated into `app.js` with zero-latency hover preview video playback and lightbox gallery modal.

3. **Cloudflare Pages Backend API**
   - `functions/api/previews/resolve.js` & `functions/api/vixen/*` -> `lib/pages.mjs` -> `lib/media.mjs`
   - High-performance, zero-external-dependency static asset catalog in `lib/previews_catalog.mjs`.
   - Replaces flaky on-the-fly publisher scraping (which triggers Cloudflare challenge blocks) with instantaneous static lookup.

4. **Master Build & Deploy Script**
   - Location: `scripts/deploy_vixen_vault.py`
   - Usage: `python scripts/deploy_vixen_vault.py`
   - Reconciles metadata from Excel sheets, unified photosets, and preview registries, rebuilding the Vixen catalog files under `src/vixen_plus/` and `lib/previews_catalog.mjs`.

## Running Locally

### With Static Server
```sh
python serve.py 8080
```
Open `http://127.0.0.1:8080/` in your browser. This project server falls back to `index.html` for clean app routes such as Vixen Plus scene URLs; Python's built-in static server does not.

### With Cloudflare Pages (Local Functions)
```sh
npx wrangler pages dev . --port 8080
```
Test the API:
```text
http://127.0.0.1:8080/api/vixen/health
http://127.0.0.1:8080/api/vixen/scene?id=121415
```

## 4. Connect your existing frontend

For single-origin local development and production, load this before `app.js`:

```html
<script src="/vn-preview-client.js"></script>
<script src="/app.js"></script>
```

Replace the old preview-fetch/fallback block with:

```js
const { previews } = await VNPreview.resolve(channel, visibleScenes.map(scene => ({
  id: scene.video_id ?? scene.videoId ?? scene.id,
  slug: scene.slug
})));

// Object keyed by video ID. Only use entries with status === 'available'.
// Store the URL in card state; do NOT start downloading every video here.
```

Search your app for `localhost:8787`, `127.0.0.1:8787` and `/api/previews/resolve`. Remove the old automatic localhost-then-8080 retry chain. Merely loading the helper will not disable those old callers. The uploaded files did not include `app.js`, so its call sites could not be edited directly.

Alternatively, bind an individual preview video to its card:

```js
const unbind = VNPreview.bind(videoElement, {
  channel: scene.channel,
  id: scene.video_id ?? scene.videoId ?? scene.id,
  slug: scene.slug,
  poster: scene.thumbnail_url,
  target: cardElement,
  // Optional dedicated mobile preview button; not the card navigation link:
  tapTarget: previewButton,
  onStatus: result => console.debug('Preview status:', result.status, result.reason)
});
// Call unbind() when the SPA removes/recycles this card.
```

Replace the example variable names with your app’s elements. The helper batches nearby requests, retains only valid URLs, starts playback on intent, and stops/releases video on exit or invisibility. It attempts one refreshed URL after a media error. Keep posters and publisher-reported scene durations in your static UI data; neither needs to wait for a preview resolver. Do not run both your old hover handler and this binding on the same video.

## 5. API contract

GET and POST use the same code. Existing comma-separated GET requests remain supported.

```http
POST /api/previews/resolve
Content-Type: application/json

{
  "channel": "milfy",
  "video_ids": ["107910", "107883"],
  "slugs": {"107910": "canonical-slug-if-known"}
}
```

Maximum 24 numeric IDs per request; the helper splits larger batches. Optional `refresh: true` bypasses the usable scene cache for a one-off retry, but does not override upstream failure backoff. Optional `page` is a 24-item **live catalog** page hint; omit it if your offline ordering differs from the upstream ordering.

Each `previews[id]` has a status:

- `available`: URL, dimensions, actual `expiresAt` when known, and client `validUntil`.
- `unavailable`: no usable landscape asset or a missing canonical slug; inspect `reason`.
- `pending`: the request’s work budget was exhausted; resolve the individual scene on interaction.
- `error`: upstream block, timeout, missing metadata or identity mismatch; inspect `reason` and top-level `errors`.

If there are upstream errors and no usable previews, the response is HTTP 502, not a misleading empty success. Partial responses can contain both usable previews and errors. Public API responses use `Cache-Control: no-store` so browsers cannot retain an expired result. Server-side caches remain enabled.

## 6. Cache and speed behavior

The resolver first uses valid scene entries. For a cold grid of six or more missing IDs, it fetches the two newest catalog pages concurrently and indexes **all** returned scenes. Remaining IDs use their canonical scene pages with bounded concurrency. Single-scene hover requests with a known slug skip the catalog scan.

The signed URL must remain outside a 90-second expiry safety margin. CloudFront custom policies and canned `Expires` URLs are supported; malformed/ambiguous policies and IP-restricted policies are not treated as valid. Policy decoding does not verify the signature, guarantee accessibility or grant reuse rights. Unsigned preview URLs have a short observation lifetime, not a “permanent” label.

Hot memory is per process/edge instance. Pages additionally stores one bounded channel snapshot through the Cache API, avoiding dozens of per-scene cache subrequests. Cache API data is opportunistic and data-center-local, not globally durable storage. Metadata is revalidated after five minutes; page lookup entries after one minute. A restarted local Node host refetches metadata; this replacement deliberately does not depend on the old synchronous disk cache.

No full-site startup crawl or MP4 byte proxy is used. Use direct CDN playback only where permitted. Cold old-scene batches still require upstream work; there is no honest fixed millisecond guarantee. Rate-limit public resolver traffic in your Cloudflare settings before broad release.

## 7. Cloudflare Pages deployment

Keep `functions/` and `lib/` in the project root, not inside the static output. Ensure your frontend build copies the helper and `_routes.json` into its output. Deploy through Pages Git integration or Wrangler from that root:

```sh
npx wrangler@4 pages deploy dist --project-name YOUR_PROJECT_NAME
```

Replace the output folder and project name. A static drag-and-drop upload is not the deployment workflow for this Functions package. If your project already uses an advanced-mode `_worker.js`, that worker takes precedence; merge the resolver into that worker or switch to the Functions layout rather than expecting both modes to run together.

After deploying, check `/api/vixen/health`, then a single known scene. Do not deploy the local `VN_PREVIEW_API_BASE` override. No account access or remote deployment was performed in this repair.

## 8. Limits and troubleshooting

`content-script-start.js` and “Receiving end does not exist” usually indicate browser-extension message failures, not this API. Confirm by inspecting the script’s source URL and testing in a clean browser profile/with extensions disabled. A page-level message alone is not proof of the cause.

`ERR_CONNECTION_REFUSED` means no accepting service at the address. A static-server 404 means no API route there. `upstream_blocked` is different: your API is running, but the publisher denied/challenged its request. This package reports that condition and backs off; it does not bypass it. Production reliability requires the publisher’s authorized feed/API or approved server access. Observed `__NEXT_DATA__` is not a documented official public API.

The corrected catalog’s upcoming full-scene durations stay unknown. Do not reintroduce the 56-second upcoming runtime as verified full duration.

## 9. Verification performed

- 22 automated tests passed using controlled publisher-response fixtures, including expiry, refresh, batching, identity checks, caching, timeout behavior and browser-helper batching.
- The Node adapter was started on a real local port and its health/CORS responses verified.
- Wrangler 4.151.3 successfully compiled the Pages Functions.
- A real local Pages runtime passed nine route/static/preflight checks without requesting publisher sites.

Run the checks yourself:

```sh
node --test tests/media.test.mjs
node tests/pages-smoke.mjs
```

The smoke test uses port 18880. Tests do not establish that publisher CDN links work from every viewer or that your future production edge requests will be accepted. Those are deployment-time checks, not claimed successes here.

## 10. Catalog maintenance

`lib/catalog.mjs` is a static ES module that exports a nested object of the form `{ channel: { videoId: "canonical-slug" } }`. The bundled index was generated from the corrected Vixen Network scene list and covers 4,072 entries across nine channels. It is read-only at runtime; the edge process never writes to it.

### When to regenerate

Regenerate the catalog when new scenes are released and their IDs are not yet in the index. Scenes whose IDs are absent from the catalog and whose slugs are not supplied in the request receive `status: "unavailable"` with `reason: "slug_required"`. A missing entry does not cause an error unless the detail lookup also fails.

### Reconcile script

`scripts/reconcile_scenes.js` enriches `src/vixen_plus/vixen_data.js` from `src/vixen_plus/info/vixen-network-scenes.json`. It:

1. Builds a lookup map from the static JSON by `channel:video_id`, `video_id`, and slug.
2. Reads the existing `src/vixen_plus/vixen_data.js` global with a sandboxed `Function` call.
3. Writes back thumbnail URLs, verified durations, canonical slugs, release dates and upcoming flags for every matched scene.
4. Optionally inserts a missing scene (currently hardcoded to scene `107911` in `blacked`) when it is absent from the in-memory list.

Run it from the project root after updating the static JSON:

```sh
node scripts/reconcile_scenes.js
```

The script overwrites `src/vixen_plus/vixen_data.js` in place. Commit both files together. It does not write `lib/catalog.mjs`; regenerate that separately from your data source when the slug index changes.

### Regenerating `lib/catalog.mjs`

Produce a file of this form and place it at `lib/catalog.mjs`:

```js
// Auto-generated — do not edit by hand.
const catalog = {
  vixen: { "107910": "canonical-slug-here" },
  milfy: {},
  // … one key per supported channel
};
export default catalog;
```

The nine supported channel keys are: `blacked`, `blackedraw`, `deeper`, `milfy`, `slayed`, `tushy`, `tushyraw`, `wifey`, `vixen`. Include every key even when its value is an empty object, so the resolver does not throw on an unknown key lookup.

## 11. Client API reference

`public/vn-preview-client.js` exposes `window.VNPreview` with three methods. Load the script once before your application code. For split-origin local development set `window.VN_PREVIEW_API_BASE` to the Node host base URL before the script loads; remove that override in production.

### `VNPreview.resolve(channel, scenes, options?)`

Resolves preview URLs for a list of scenes. Returns a Promise.

| Parameter | Type | Description |
|---|---|---|
| `channel` | `string` | Lowercase channel key, e.g. `"milfy"`. |
| `scenes` | `Array<object\|string>` | Array of scene objects or bare ID strings. Each object may contain `id`, `video_id`, `videoId`, and/or `slug`. |
| `options.refresh` | `boolean` | Bypass client cache and request a fresh URL. Does not override server-side failure backoff. |

Returns `{ channel, previews }` where `previews` is an object keyed by video ID. Each value has a `status` field; use only entries where `status === "available"`.

```js
const { previews } = await VNPreview.resolve('milfy', visibleScenes.map(s => ({
  id: s.video_id,
  slug: s.slug          // supply slug when known to skip the catalog scan
})));

for (const [id, preview] of Object.entries(previews)) {
  if (preview.status === 'available') {
    cardMap[id].setPreviewUrl(preview.url);
  }
}
```

### `VNPreview.bind(videoElement, options)`

Attaches hover/focus/tap intent detection and lifecycle management to a `<video>` element. Returns an `unbind()` function; call it when the card is removed or recycled.

| Option | Type | Description |
|---|---|---|
| `channel` | `string` | Lowercase channel key. |
| `id` | `string` | Video ID. |
| `slug` | `string?` | Canonical slug. Speeds resolution for new scenes not in the catalog. |
| `poster` | `string?` | Poster URL applied immediately; does not wait for resolution. |
| `target` | `Element?` | Hover/focus target. Defaults to `videoElement`. |
| `tapTarget` | `Element?` | Optional mobile preview button. Toggle play/stop on click. Must be a button inside the card, not the card's navigation link. |
| `onStatus` | `function?` | Called with the preview result object when a non-available status is received. |

The helper sets `muted`, `loop`, `playsInline`, and `preload="none"` on the video element. It stops and unloads the video when the card loses focus or leaves the viewport, and attempts one automatic refresh after a media error before giving up.

### `VNPreview.clear()`

Empties the in-memory client cache. Useful after a sign-out or when forcing a full refresh on navigation.

### Internal batching

The client collects calls within a 25 ms window and sends one POST per channel group. Each POST contains at most 24 IDs; larger sets are split into sequential requests within the group. Valid results (status `available`, non-expired `validUntil`) are stored in a capped 512-entry LRU map and reused without a server round-trip until expiry.

## 12. Error code reference

All API responses include a `code` field in error objects and in per-ID `reason` fields. HTTP status codes follow the table below.

| Code | HTTP | Meaning |
|---|---|---|
| `available` | 200 | Preview URL resolved; check `validUntil` before caching. |
| `unavailable` | 200 | No usable landscape preview or missing slug; permanent for this scene at this time. |
| `pending` | 200 | Work budget exhausted; resolve this scene individually on user interaction. |
| `error` | 200/502 | Upstream or resolver failure; inspect `reason` and top-level `errors`. |
| `invalid_channel` | 400 | Channel key is not one of the nine supported values. |
| `invalid_ids` | 400 | IDs are missing, non-numeric, or outside the 1–24 count limit. |
| `invalid_slug` | 400 | Supplied slug contains characters outside `[a-z0-9-]` or exceeds 240 characters. |
| `invalid_json` | 400 | POST body is not valid JSON or is not a JSON object. |
| `invalid_parameter` | 400 | A `page` or `limit` value is out of range. |
| `payload_too_large` | 413 | Request body exceeds 16 KB or upstream HTML response exceeds 8 MB. |
| `not_found` | 404 | API path does not match any registered route. |
| `method_not_allowed` | 405 | Non-GET/POST verb on a resolve route, or POST on a listing route. |
| `slug_required` | — | No slug in catalog or request; cannot look up scene without one. |
| `no_valid_landscape_preview` | — | Scene page loaded but has no landscape preview with acceptable expiry. |
| `upstream_blocked` | 502 | Publisher returned 403 or 429, or a Cloudflare challenge was detected. |
| `upstream_timeout` | 502 | Publisher request exceeded the per-fetch timeout (default 4.5 s). |
| `upstream_http_error` | 502 | Publisher returned an unexpected non-OK HTTP status. |
| `upstream_network_error` | 502 | Publisher request failed at the network level. |
| `metadata_missing` | 502 | Publisher page loaded but contained no `__NEXT_DATA__` block or no `edges`/`video` key. |
| `metadata_invalid` | 502 | `__NEXT_DATA__` JSON could not be parsed or had unexpected structure. |
| `identity_mismatch` | 502 | Scene detail page returned a `videoId` that does not match the requested ID. |
| `internal_error` | 500 | Unexpected resolver failure; inspect server logs. |

Partial responses (some IDs resolved, some failed) are HTTP 200. A fully failed batch with no available previews is HTTP 502. The `retryAfterMs` field in the response body indicates the server-side failure backoff window; do not retry before it elapses.

## 13. Headers and Content Security Policy

`_headers` applies site-wide security headers to every Cloudflare Pages response. The bundled CSP permits:

- **Scripts**: `'self'`, cdnjs, jsDelivr, `'unsafe-inline'`, `'unsafe-eval'`, and `blob:` (required by the app's worker and dynamic module loading).
- **Workers**: `'self'` and `blob:`.
- **Frames/children**: `'self'`, `blob:`, and any `https:` origin (required for embedded player iframes).
- **Styles**: `'self'`, jsDelivr, cdnjs, Google Fonts, and `'unsafe-inline'`.
- **Fonts**: `'self'`, jsDelivr, and Google Fonts.
- **Images and media**: `'self'`, `data:`, all `https:`, and `blob:`.
- **Connections** (`connect-src`): `'self'`, all `https:`, `blob:`, and `http://localhost:8787` / `http://127.0.0.1:8787` for local split-origin development.
- **Objects**: `'none'` (no plugins).
- **Frame ancestors**: `'self'` only (prevents embedding).

> [!WARNING]
> The `connect-src` directive explicitly allows connections to localhost ports 8787. These entries are harmless in production (a visitor's localhost is their own machine, not your server), but you may remove them from the deployed `_headers` if you prefer a minimal policy. Do not remove them from the local copy unless you are using the single-origin Wrangler workflow exclusively.

> [!NOTE]
> `_headers` is a Cloudflare Pages feature. It is not respected by Node's `server.js`, `wrangler pages dev`, or any other local static server. For local testing of security headers, use the single-origin Wrangler workflow and inspect the responses.

## 14. Channels reference

All nine channels share the same resolver code. Pass the lowercase key as `channel` in every request.

| Key | Hostname |
|---|---|
| `blacked` | www.blacked.com |
| `blackedraw` | www.blackedraw.com |
| `deeper` | www.deeper.com |
| `milfy` | www.milfy.com |
| `slayed` | www.slayed.com |
| `tushy` | www.tushy.com |
| `tushyraw` | www.tushyraw.com |
| `wifey` | www.wifey.com |
| `vixen` | www.vixen.com |

The health endpoint lists available channels at runtime:

```sh
curl https://your-project.pages.dev/api/vixen/health
```

```json
{
  "status": "ok",
  "runtime": "web-api",
  "channels": ["blacked", "blackedraw", "deeper", "milfy", "slayed", "tushy", "tushyraw", "wifey", "vixen"],
  "timestamp": "2026-10-21T11:00:00.000Z"
}
```

## 15. Security and compliance

**Access controls.** This package does not impersonate browsers, forge cookies, bypass Cloudflare challenges, or circumvent any access-control mechanism. All upstream requests are plain `fetch` calls with an `Accept: text/html` header and no `User-Agent` spoofing. If the publisher blocks your server's IP range or requires authenticated API access, the resolver reports `upstream_blocked` and backs off; it does not retry or route around the block.

**No MP4 proxying.** Video bytes are never fetched or buffered by the resolver. It retrieves only HTML metadata pages to extract signed CDN URLs, then hands those URLs directly to the browser. Playback occurs over a direct connection from the viewer to the publisher's CDN.

**Signed URL handling.** CloudFront custom-policy and canned `Expires` URLs are decoded solely to check expiry. Signature bytes are not verified and confer no access rights. A URL returned as `available` was valid at resolution time; it may expire before playback completes if the safety margin is insufficient for the viewer's connection latency.

**Rate limiting.** The resolver exposes no authentication and counts against your Pages Functions free-tier invocations. Enable Cloudflare Rate Limiting rules on `/api/previews/resolve` before broad public release. The 24-ID batch limit and 12-second budget are intentional throttles, not guarantees of upstream politeness.

**Data retention.** No preview URLs, user identifiers, or request payloads are written to durable storage. The Cache API snapshot is a channel-level metadata object (scene slugs, IDs, expiry timestamps) with a ten-minute TTL. It contains no viewer data and is data-center-local.

**`__NEXT_DATA__` disclaimer.** The publisher pages expose metadata through a `<script id="__NEXT_DATA__">` block. This is an internal Next.js implementation detail, not a documented public API. Its structure may change without notice. Breakage will manifest as `metadata_missing` or `metadata_invalid` errors, not silent failures.

---

## Quick-start checklist

- [ ] Files installed at the correct paths (§1)
- [ ] Old resolver handlers removed or not imported
- [ ] `_routes.json` and `vn-preview-client.js` present in the static output folder
- [ ] Old `localhost:8787` fetch chain removed from `app.js`
- [ ] `VN_PREVIEW_API_BASE` override absent in production HTML
- [ ] `/api/vixen/health` returns `"status":"ok"` after deploy (§7)
- [ ] Rate limiting rule active on `/api/previews/resolve` (§15)
- [ ] `lib/catalog.mjs` updated if new scenes have been released (§10)
- [ ] `scripts/reconcile_scenes.js` run after updating the static JSON (§10)
- [ ] 22 automated tests pass locally (§9)
