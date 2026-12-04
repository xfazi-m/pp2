import html
import http.server
import json
import mimetypes
import os
import socketserver
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ROUTES = json.loads((ROOT / "routes.json").read_text(encoding="utf-8"))


def _get_brevo_key():
    key = os.environ.get("BREVO_API_KEY", "").strip()
    if key:
        return key
    env_file = ROOT / ".env"
    if env_file.is_file():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("BREVO_API_KEY="):
                return line.split("=", 1)[1].strip()
    return ""


def _build_client_email_html(name: str) -> str:
    first_name = html.escape((name or "").strip().split()[0] if (name or "").strip() else "Cześć")
    return f"""<!DOCTYPE html>
<html lang="pl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:32px 16px;background-color:#f6f6f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;">
    <tr>
      <td style="padding:36px 32px;">
        <img src="https://xfazi.pl/assets/images/xfazi-logo.png" alt="xfazi.pl" style="display:block;height:28px;width:auto;margin:0 0 28px 0;">
        <h1 style="margin:0 0 14px 0;font-size:22px;line-height:1.3;font-weight:600;color:#18181b;">Otrzymałem Twoją wiadomość</h1>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#3f3f46;">Cześć {first_name},</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#3f3f46;">Właśnie otrzymałem Twój mail wysłany przez formularz na stronie <strong>xfazi.pl</strong>. Odpowiem najszybciej jak będę mógł.</p>
        <p style="margin:0 0 26px 0;font-size:15px;line-height:1.6;color:#3f3f46;">Odpowiedź otrzymasz z mojego oficjalnego adresu e-mail: <a href="mailto:xfazi.pl@gmail.com" style="color:#18181b;font-weight:600;text-decoration:underline;">xfazi.pl@gmail.com</a>.</p>
        <div style="border-top:1px solid #f4f4f5;padding-top:18px;font-size:13px;line-height:1.5;color:#71717a;">
          xfazi.pl &middot; Franciszek Minor
        </div>
      </td>
    </tr>
  </table>
</body>
</html>"""


def _build_owner_email_html(name: str, email: str, interest: str, project: str, project_url: str) -> str:
    safe_name = html.escape(name)
    safe_email = html.escape(email)
    safe_interest = html.escape(interest or "Nie określono")
    safe_project = html.escape(project).replace("\r\n", "<br>").replace("\n", "<br>")
    clean_url = (project_url or "").strip()
    safe_url = html.escape(clean_url)
    url_row = (
        f'<a href="{safe_url}" style="color:#18181b;text-decoration:underline;word-break:break-all;">{safe_url}</a>'
        if clean_url
        else '<span style="color:#71717a;">Brak</span>'
    )
    return f"""<!DOCTYPE html>
<html lang="pl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:32px 16px;background-color:#f6f6f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;">
    <tr>
      <td style="padding:36px 32px;">
        <img src="https://xfazi.pl/assets/images/xfazi-logo.png" alt="xfazi.pl" style="display:block;height:28px;width:auto;margin:0 0 24px 0;">
        <h1 style="margin:0 0 8px 0;font-size:20px;line-height:1.3;font-weight:600;color:#18181b;">Nowe zapytanie z formularza</h1>
        <p style="margin:0 0 24px 0;font-size:14px;line-height:1.5;color:#71717a;">Ktoś przesłał wiadomość na xfazi.pl. Możesz odpowiedzieć bezpośrednio na ten mail.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;line-height:1.55;">
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;width:190px;vertical-align:top;">Imię i nazwisko</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;font-weight:500;">{safe_name}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;vertical-align:top;">E-mail</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;"><a href="mailto:{safe_email}" style="color:#18181b;text-decoration:underline;">{safe_email}</a></td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;vertical-align:top;">Czego szukasz</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;">{safe_interest}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;vertical-align:top;">Opowiedz mi o swoim projekcie</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;">{safe_project}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;border-bottom:1px solid #f4f4f5;color:#71717a;vertical-align:top;">Link do projektu lub prototypu</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;border-bottom:1px solid #f4f4f5;color:#18181b;">{url_row}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def _send_brevo_email(api_key: str, payload: dict):
    req = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "content-type": "application/json",
            "api-key": api_key,
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))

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

    def _send_json(self, status: int, data: dict):
        payload = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(length) if length else b"{}"

        if parsed.path != "/api/contact":
            return self._send_json(200, {"ok": True, "local": True})

        api_key = _get_brevo_key()
        if not api_key:
            return self._send_json(500, {"ok": False, "error": "Brak BREVO_API_KEY."})

        try:
            body = json.loads(raw_body.decode("utf-8"))
        except Exception:
            return self._send_json(400, {"ok": False, "error": "Nieprawidłowe dane formularza."})

        name = str(body.get("name", "")).strip()
        email = str(body.get("email", "")).strip()
        raw_interest = str(body.get("interest", "")).strip()
        interest = (
            "Nie określono"
            if not raw_interest or raw_interest in ("Czego szukasz? (opcjonalnie)", "Bez preferencji")
            else raw_interest
        )
        project = str(body.get("project", "")).strip()
        project_url = str(body.get("projectUrl", "")).strip()

        if not name or "@" not in email or not project:
            return self._send_json(400, {"ok": False, "error": "Uzupełnij wymagane pola."})

        try:
            res_client = _send_brevo_email(
                api_key,
                {
                    "sender": {"name": "xfazi.pl", "email": "xfazi.pl@gmail.com"},
                    "replyTo": {"name": "Franciszek Minor (xfazi.pl)", "email": "xfazi.pl@gmail.com"},
                    "to": [{"email": email, "name": name}],
                    "subject": "Otrzymałem Twoją wiadomość - xfazi.pl",
                    "htmlContent": _build_client_email_html(name),
                    "textContent": f"Cześć {(name or '').split()[0] if name else ''},\n\nDziękuję za kontakt przez formularz na stronie xfazi.pl. Właśnie otrzymałem Twoją wiadomość i odpowiem najszybciej jak będę mógł.\n\nOdpowiedź otrzymasz z mojego oficjalnego adresu e-mail: xfazi.pl@gmail.com.\n\nxfazi.pl - Franciszek Minor",
                },
            )
            res_owner = _send_brevo_email(
                api_key,
                {
                    "sender": {"name": "xfazi.pl Formularz", "email": "xfazi.pl@gmail.com"},
                    "replyTo": {"name": name, "email": email},
                    "to": [{"email": "xfazi.pl@gmail.com", "name": "Franciszek Minor"}],
                    "subject": f"Nowe zapytanie ze strony xfazi.pl - {name}",
                    "htmlContent": _build_owner_email_html(name, email, interest, project, project_url),
                    "textContent": f"Nowe zapytanie ze strony xfazi.pl\n\nImię i nazwisko: {name}\nE-mail: {email}\nCzego szukasz: {interest}\nOpowiedz mi o swoim projekcie:\n{project}\nLink do projektu lub prototypu: {project_url or 'Brak'}",
                },
            )
            return self._send_json(200, {"ok": True, "client": res_client, "owner": res_owner})
        except urllib.error.HTTPError as err:
            details = err.read().decode("utf-8", errors="ignore")
            return self._send_json(502, {"ok": False, "error": f"Brevo {err.code}: {details}"})
        except Exception as err:
            return self._send_json(502, {"ok": False, "error": str(err)})


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    port = 4000
    with ReusableTCPServer(("127.0.0.1", port), LocalCloneHandler) as httpd:
        print(f"Serving local clone at http://localhost:{port}")
        httpd.serve_forever()
        httpd.serve_forever()
