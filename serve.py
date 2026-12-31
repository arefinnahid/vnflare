import http.server
import socketserver
import os
import sys

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# Load PREVIEWS catalog if available
PREVIEWS_CATALOG = {}
try:
    catalog_path = os.path.join(DIRECTORY, 'lib', 'previews_catalog.mjs')
    if os.path.exists(catalog_path):
        with open(catalog_path, 'r', encoding='utf-8') as f:
            c_txt = f.read()
        p_prefix = 'export const PREVIEWS = '
        if p_prefix in c_txt:
            p_start = c_txt.find(p_prefix) + len(p_prefix)
            p_end = c_txt.find('};', p_start) + 1
            import json
            PREVIEWS_CATALOG = json.loads(c_txt[p_start:p_end].strip())
            print(f"[API] Loaded {len(PREVIEWS_CATALOG)} scenes into local preview resolver.")
except Exception as p_err:
    print(f"[API] Warning: could not load previews catalog: {p_err}", file=sys.stderr)

class SPAMapHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Max-Age', '86400')
        self.end_headers()

    def do_POST(self):
        import urllib.parse
        import json
        parsed = urllib.parse.urlparse(self.path)
        pathname = parsed.path.rstrip('/')

        if pathname == '/api/previews/resolve':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length) if content_length > 0 else b'{}'
            try:
                body = json.loads(post_data.decode('utf-8'))
            except Exception:
                body = {}

            channel = str(body.get('channel', 'vixen')).lower()
            raw_ids = body.get('video_ids', [])
            if not raw_ids and body.get('id'):
                raw_ids = [body.get('id')]

            previews = {}
            for raw_id in raw_ids:
                s_id = str(raw_id or '').strip()
                if not s_id:
                    continue
                rec = PREVIEWS_CATALOG.get(s_id)
                if rec and rec[0]:
                    previews[s_id] = {
                        "url": rec[0],
                        "thumbnail": rec[1] if len(rec) > 1 else None,
                        "slug": rec[2] if len(rec) > 2 else None,
                        "channel": rec[3] if len(rec) > 3 else channel,
                        "status": "available",
                        "validUntil": "2099-01-01T00:00:00.000Z",
                        "expiresAt": "2099-01-01T00:00:00.000Z",
                        "orientation": "landscape",
                        "type": "video/mp4"
                    }
                elif rec and len(rec) > 1 and rec[1]:
                    previews[s_id] = {
                        "url": None,
                        "thumbnail": rec[1],
                        "slug": rec[2] if len(rec) > 2 else None,
                        "channel": rec[3] if len(rec) > 3 else channel,
                        "status": "unavailable",
                        "reason": "preview_missing",
                        "message": "Thumbnail available; preview video clip not available."
                    }
                else:
                    previews[s_id] = {
                        "url": None,
                        "thumbnail": None,
                        "status": "unavailable",
                        "reason": "not_found",
                        "message": f"Scene ID {s_id} not found in catalog."
                    }

            out = json.dumps({
                "channel": channel,
                "previews": previews,
                "resolved_count": len(previews),
                "source": "local_catalog"
            }).encode('utf-8')

            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(out)
            return

        self.send_response(404)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(b'{"error": "Endpoint not found"}')

    def do_GET(self):
        import urllib.request
        import urllib.parse
        import json

        parsed = urllib.parse.urlparse(self.path)
        pathname = parsed.path.rstrip('/')

        # Handle /api/vixen/health
        if pathname == '/api/vixen/health':
            out = json.dumps({
                "status": "ok",
                "runtime": "local-dev-server",
                "total_indexed_previews": len(PREVIEWS_CATALOG)
            }).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(out)
            return

        # Handle /api/vixen/scene
        if pathname == '/api/vixen/scene':
            params = urllib.parse.parse_qs(parsed.query)
            scene_id = params.get('id', [None])[0]
            rec = PREVIEWS_CATALOG.get(scene_id) if scene_id else None
            if not rec:
                self.send_response(404)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(b'{"error": "Scene not found"}')
                return
            out = json.dumps({
                "scene": {
                    "id": scene_id,
                    "preview_url": rec[0] if len(rec) > 0 else None,
                    "thumbnail_url": rec[1] if len(rec) > 1 else None,
                    "slug": rec[2] if len(rec) > 2 else None,
                    "channel": rec[3] if len(rec) > 3 else None
                }
            }).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(out)
            return

        # Handle /api/stream proxy
        if pathname.startswith('/api/stream'):
            params = urllib.parse.parse_qs(parsed.query)
            num_id = params.get('id', [None])[0]
            if not num_id:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(b'{"error": "Missing channel id"}')
                return

            try:
                req = urllib.request.Request(
                    f'https://ntv.cx/channel/phoenix/{num_id}',
                    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
                )
                with urllib.request.urlopen(req, timeout=10) as resp:
                    html = resp.read().decode('utf-8', errors='ignore')
                    idx = html.find('data-page="app"')
                    if idx != -1:
                        j_start = html.find('>', idx) + 1
                        j_end = html.find('</script>', j_start)
                        app_data = json.loads(html[j_start:j_end])
                        embed_url = 'https://ntv.cx' + app_data['props']['embedUrl']
                        channel_name = app_data['props'].get('channelName', '')
                        out = json.dumps({'ok': True, 'numId': num_id, 'name': channel_name, 'embedUrl': embed_url}).encode('utf-8')
                        self.send_response(200)
                        self.send_header('Content-Type', 'application/json')
                        self.send_header('Access-Control-Allow-Origin', '*')
                        self.send_header('Cache-Control', 'public, max-age=3600')
                        self.end_headers()
                        self.wfile.write(out)
                        return
                self.send_response(404)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(b'{"error": "Channel embed not found"}')
                return
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e)}).encode('utf-8'))
                return

        local_path = self.translate_path(self.path)
        # If requested path does not exist on disk, serve index.html for SPA History API routing
        if not os.path.exists(local_path) or (os.path.isdir(local_path) and not os.path.exists(os.path.join(local_path, 'index.html'))):
            self.path = '/index.html'
        return super().do_GET()

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("", port), SPAMapHandler) as httpd:
            print(f"VN Flare SPA Dev Server running at http://localhost:{port}")
            print(f"Clean URL routing supported: /courses, /courses/vixen-plus, /courses/vixen-plus/model/:name, etc.")
            sys.stdout.flush()
            httpd.serve_forever()
    except Exception as e:
        print(f"Server error: {e}", file=sys.stderr)
