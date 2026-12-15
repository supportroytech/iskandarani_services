#!/usr/bin/env python3
"""Serve the site and save requirement edits from the admin page."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
KEY_FILE = ROOT / "admin.key"
REQ_FILE = ROOT / "js" / "requirements.json"
SET_FILE = ROOT / "js" / "settings.json"
MAX_BYTES = 800_000


def admin_key():
    if not KEY_FILE.exists():
        return ""
    return KEY_FILE.read_text(encoding="utf-8").strip()


def sanitize(data):
    docs = data.get("docs")
    if not isinstance(docs, dict):
        raise ValueError("docs")
    clean_docs = {}
    for sid, items in docs.items():
        if not isinstance(sid, str) or not sid.replace("-", "").isalnum():
            continue
        if not isinstance(items, list):
            continue
        rows = []
        for item in items[:40]:
            if not isinstance(item, dict):
                continue
            ar = str(item.get("ar") or "").strip()[:400]
            en = str(item.get("en") or "").strip()[:400]
            if ar or en:
                rows.append({"ar": ar or en, "en": en or ar})
        clean_docs[sid] = rows
    saved = data.get("savedAt")
    if not isinstance(saved, (int, float)):
        saved = 0
    return {"savedAt": int(saved), "docs": clean_docs}


def clock(value):
    parts = str(value or "").strip().split(":")
    if len(parts) not in (2, 3):
        raise ValueError("time")
    hh, mm = parts[0], parts[1]
    if not (hh.isdigit() and mm.isdigit()):
        raise ValueError("time")
    if not (0 <= int(hh) <= 23 and 0 <= int(mm) <= 59):
        raise ValueError("time")
    return f"{int(hh):02d}:{int(mm):02d}"


def sanitize_settings(data):
    hours = data.get("hours")
    if not isinstance(hours, dict):
        raise ValueError("hours")
    raw_days = hours.get("days")
    if not isinstance(raw_days, list):
        raise ValueError("days")
    days = []
    for day in raw_days:
        if isinstance(day, bool) or not isinstance(day, int):
            continue
        if 0 <= day <= 6 and day not in days:
            days.append(day)
    days.sort()
    if not days:
        raise ValueError("days")
    saved = data.get("savedAt")
    if isinstance(saved, bool) or not isinstance(saved, (int, float)):
        saved = 0
    return {
        "savedAt": int(saved),
        "hours": {"days": days, "open": clock(hours.get("open")), "close": clock(hours.get("close"))},
    }


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        path = self.path.split("?", 1)[0]
        if path.endswith((".js", ".json", ".css", ".html")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        path = self.path.split("?", 1)[0].rstrip("/")
        if path.endswith("admin.key"):
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path not in ("/api/auth", "/api/requirements", "/api/settings"):
            self.send_error(404)
            return
        if not admin_key() or self.headers.get("X-Admin-Key", "") != admin_key():
            body = b'{"error":"unauthorized"}'
            self.send_response(401)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length > MAX_BYTES:
            self.send_error(413)
            return
        raw = self.rfile.read(length) if length else b"{}"
        if path == "/api/auth":
            self.send_response(204)
            self.end_headers()
            return
        try:
            payload = json.loads(raw.decode("utf-8"))
            if path == "/api/settings":
                clean = sanitize_settings(payload)
                target = SET_FILE
            else:
                clean = sanitize(payload)
                target = REQ_FILE
        except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
            self.send_error(400)
            return
        target.write_text(json.dumps(clean, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8765), Handler)
    print("Iskandarani site at http://127.0.0.1:8765/")
    server.serve_forever()
