import http.server
import json
import mimetypes
import socketserver
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ROUTES = json.loads((ROOT / "routes.json").read_text(encoding="utf-8"))

mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("image/avif", ".avif")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("font/otf", ".otf")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("video/mp4", ".mp4")


class LocalCloneHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _serve_file(self, file_path: Path):
        if not file_path.is_file():
            self.send_error(404, "File not found")
            return
        ctype, _ = mimetypes.guess_type(str(file_path))
        if not ctype:
            ctype = "application/octet-stream"
        data = file_path.read_bytes()
        total = len(data)
        range_hdr = self.headers.get("Range")
        try:
            if range_hdr and range_hdr.startswith("bytes="):
                spec = range_hdr[6:].split(",")[0].strip()
                start_s, end_s = spec.split("-", 1)
                start = int(start_s) if start_s else 0
                end = int(end_s) if end_s else min(total - 1, start + 1048575)
                start = max(0, min(start, total - 1))
                end = max(start, min(end, total - 1))
                chunk = data[start : end + 1]
                self.send_response(206)
                self.send_header("Content-Type", ctype)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
                self.send_header("Content-Length", str(len(chunk)))
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                self.wfile.write(chunk)
                return
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(total))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        req_path = urllib.parse.unquote(parsed.path)

        # 1. Handle Next.js Image Optimization endpoint locally
        if req_path == "/_next/image":
            qs = urllib.parse.parse_qs(parsed.query)
            img_url = qs.get("url", [""])[0]
            img_path = urllib.parse.urlparse(urllib.parse.unquote(img_url)).path
            if img_path in ROUTES:
                return self._serve_file(ROOT / ROUTES[img_path])
            self.send_error(404, f"Image not found: {img_path}")
            return

        if req_path == "/api/contact-config":
            payload = json.dumps({"ok": True, "local": True}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return

        # 2. Handle mapped asset routes (/_next/static/chunks/*, /brand/*, /webflow-visuals/*, /api/media/file/*)
        if req_path in ROUTES:
            return self._serve_file(ROOT / ROUTES[req_path])

        # 3. Handle root and extensionless HTML routes
        if req_path == "/" or req_path == "":
            return self._serve_file(ROOT / "index.html")

        clean = req_path.lstrip("/")
        if (ROOT / clean).is_file():
            return self._serve_file(ROOT / clean)
        if (ROOT / f"{clean}.html").is_file():
            return self._serve_file(ROOT / f"{clean}.html")

        self.send_error(404, f"Not found: {req_path}")

    def do_POST(self):
        # Isolate any form/API POST requests locally
        length = int(self.headers.get("Content-Length", 0))
        if length:
            self.rfile.read(length)
        payload = json.dumps({"ok": True, "local": True}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    port = 4000
    with ReusableTCPServer(("127.0.0.1", port), LocalCloneHandler) as httpd:
        print(f"Serving local clone at http://localhost:{port}")
        httpd.serve_forever()
        httpd.serve_forever()
