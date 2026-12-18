#!/usr/bin/env python3
"""Serve the site and save requirement edits from the admin page.

The admin password is the ADMIN_PASSWORD environment variable (plain text).
The same name is the Cloudflare Pages secret. If it is unset, login fails closed.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib
import hmac
import json
import os
import time

ROOT = Path(__file__).resolve().parent
REQ_FILE = ROOT / "js" / "requirements.json"
SET_FILE = ROOT / "js" / "settings.json"
SUB_FILE = ROOT / "js" / "submissions.json"
MAX_BYTES = 800_000
MAX_SUB_BYTES = 60_000
MAX_SUBMISSIONS = 1000
SUB_RATE_MAX = 12
SUB_RATE_WINDOW = 60 * 60
COOKIE = "isk_admin"
MAX_AGE = 60 * 60 * 12
MAX_FAILS = 8
FAIL_WINDOW = 15 * 60
FAILS = {}
SUB_HITS = {}


def normalize_secret(value):
    if not isinstance(value, str):
        return ""
    text = value.replace("\ufeff", "").replace("\r", "").strip()
    if len(text) >= 2 and text[0] == text[-1] and text[0] in {'"', "'"}:
        text = text[1:-1].strip()
    return text


def admin_password():
    for name in ("ADMIN_PASSWORD", "ADMIN_KEY"):
        value = normalize_secret(os.environ.get(name, ""))
        if value:
            return value
    return ""


def password_matches(provided, expected):
    stored = normalize_secret(expected)
    given = normalize_secret(provided if isinstance(provided, str) else "")
    if not stored or not given:
        return False
    if hmac.compare_digest(hashlib.sha256(given.encode()).digest(), hashlib.sha256(stored.encode()).digest()):
        return True
    if len(stored) == 64 and all(ch in "0123456789abcdefABCDEF" for ch in stored):
        digest = hashlib.sha256(given.encode()).hexdigest()
        return hmac.compare_digest(digest.lower(), stored.lower())
    return False


def issue_token(secret, now=None):
    exp = int((now if now is not None else time.time())) + MAX_AGE
    msg = f"v1.{exp}".encode()
    mac = hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()
    return f"v1.{exp}.{mac}"


def verify_token(token, secret, now=None):
    if not secret or not isinstance(token, str):
        return False
    parts = token.split(".")
    if len(parts) != 3 or parts[0] != "v1":
        return False
    if not parts[1].isdigit() or len(parts[2]) != 64:
        return False
    try:
        exp = int(parts[1])
    except ValueError:
        return False
    current = int(now if now is not None else time.time())
    if exp < current or exp > current + MAX_AGE + 60:
        return False
    mac = hmac.new(secret.encode(), f"v1.{exp}".encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(mac, parts[2])


def read_cookie(header, name=COOKIE):
    if not header:
        return ""
    for part in header.split(";"):
        if "=" not in part:
            continue
        key, value = part.split("=", 1)
        if key.strip() == name:
            return value.strip()
    return ""


def retry_after(ip, now=None):
    current = time.time() if now is None else now
    bucket = FAILS.get(ip)
    if not bucket or current >= bucket["until"]:
        return 0
    if bucket["fails"] >= MAX_FAILS:
        return max(1, int(bucket["until"] - current + 0.999))
    return 0


def record_failure(ip, now=None):
    current = time.time() if now is None else now
    bucket = FAILS.get(ip)
    if not bucket or current >= bucket["until"]:
        bucket = {"fails": 0, "until": current + FAIL_WINDOW}
    bucket["fails"] += 1
    FAILS[ip] = bucket


def clear_failures(ip):
    FAILS.pop(ip, None)


def session_cookie(token, secure, max_age=MAX_AGE):
    bits = [
        f"{COOKIE}={token}",
        "HttpOnly",
        "Path=/",
        "SameSite=Strict",
        f"Max-Age={max_age}",
    ]
    if secure:
        bits.append("Secure")
    return "; ".join(bits)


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
    if isinstance(saved, bool) or not isinstance(saved, (int, float)):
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


def clip(value, max_len):
    return str(value or "").strip()[:max_len]


def sanitize_values(raw):
    if not isinstance(raw, dict):
        return {}
    out = {}
    for key, value in list(raw.items())[:40]:
        sid = str(key).replace("_", "").replace("-", "")
        if not sid.isalnum():
            continue
        out[str(key)] = clip(value, 500)
    return out


def sanitize_submission(data):
    if not isinstance(data, dict):
        raise ValueError("submission")
    customer = data.get("customer") if isinstance(data.get("customer"), dict) else {}
    name = clip(customer.get("name"), 120)
    phone = clip(customer.get("phone"), 40)
    if not name or not phone:
        raise ValueError("customer")
    delivery = "delivery" if customer.get("delivery") == "delivery" else "pickup"
    contact = customer.get("contact") if customer.get("contact") in ("whatsapp", "call", "email") else "whatsapp"
    services = []
    for item in (data.get("services") if isinstance(data.get("services"), list) else [])[:20]:
        if not isinstance(item, dict):
            continue
        service_id = clip(item.get("serviceId"), 80)
        if not service_id.replace("-", "").isalnum():
            continue
        services.append({
            "serviceId": service_id,
            "nameAr": clip(item.get("nameAr"), 200),
            "nameEn": clip(item.get("nameEn"), 200),
            "values": sanitize_values(item.get("values")),
            "notes": clip(item.get("notes"), 1000),
        })
    if not services:
        raise ValueError("services")
    ref = clip(data.get("ref"), 40) or f"ISK-{int(time.time())}"
    return {
        "ref": ref,
        "lang": "en" if data.get("lang") == "en" else "ar",
        "customer": {
            "name": name,
            "phone": phone,
            "email": clip(customer.get("email"), 160),
            "address": clip(customer.get("address"), 400),
            "delivery": delivery,
            "contact": contact,
            "notes": clip(customer.get("notes"), 1000),
        },
        "services": services,
        "message": clip(data.get("message"), 8000),
    }


def load_submissions():
    if not SUB_FILE.exists():
        return []
    try:
        data = json.loads(SUB_FILE.read_text(encoding="utf-8") or "[]")
        return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def save_submissions(items):
    SUB_FILE.write_text(json.dumps(items[:MAX_SUBMISSIONS], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sub_retry_after(ip, now=None):
    current = time.time() if now is None else now
    bucket = SUB_HITS.get(ip)
    if not bucket or current >= bucket["until"]:
        return 0
    if bucket["count"] >= SUB_RATE_MAX:
        return max(1, int(bucket["until"] - current + 0.999))
    return 0


def sub_record(ip, now=None):
    current = time.time() if now is None else now
    bucket = SUB_HITS.get(ip)
    if not bucket or current >= bucket["until"]:
        bucket = {"count": 0, "until": current + SUB_RATE_WINDOW}
    bucket["count"] += 1
    SUB_HITS[ip] = bucket


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        path = self.path.split("?", 1)[0]
        if path.endswith((".js", ".json", ".css", ".html")) or path.rstrip("/") in ("/admin", "/admin.html"):
            self.send_header("Cache-Control", "no-store")
        if path.rstrip("/") in ("/admin", "/admin.html"):
            self.send_header("X-Robots-Tag", "noindex, nofollow")
        super().end_headers()

    def send_error(self, code, message=None, explain=None):
        page = {404: "404.html", 500: "500.html"}.get(code)
        if page and (ROOT / page).is_file() and self.command in ("GET", "HEAD"):
            try:
                body = (ROOT / page).read_bytes()
                self.send_response(code, message)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(body)
                return
            except OSError:
                pass
        return super().send_error(code, message, explain)

    def _secure(self):
        proto = (self.headers.get("X-Forwarded-Proto") or "").split(",")[0].strip().lower()
        return proto == "https"

    def _same_site(self):
        origin = self.headers.get("Origin")
        if not origin:
            return True
        host = self.headers.get("Host")
        return origin.split("://", 1)[-1] == host

    def _authed(self):
        secret = admin_password()
        if not secret:
            return False
        return verify_token(read_cookie(self.headers.get("Cookie")), secret)

    def _send(self, status, body=None, cookie=None):
        data = b"" if body is None else body
        self.send_response(status)
        if body is not None:
            self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        if data:
            self.wfile.write(data)

    def do_GET(self):
        base, _, query = self.path.partition("?")
        name = base.rstrip("/").rsplit("/", 1)[-1]
        if name in ("admin.key", ".dev.vars", ".env", "submissions.json") or name.startswith(".env."):
            self.send_error(404)
            return
        if base.rstrip("/") == "/admin":
            self.path = "/admin.html" + (f"?{query}" if query else "")
        if base.rstrip("/") == "/api/auth":
            self._send(204 if self._authed() else 401)
            return
        if base.rstrip("/") == "/api/submissions":
            if not self._authed():
                self._send(401, b'{"error":"unauthorized"}')
                return
            body = json.dumps({"items": load_submissions()}, ensure_ascii=False).encode("utf-8")
            self._send(200, body)
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path not in ("/api/auth", "/api/logout", "/api/requirements", "/api/settings", "/api/submissions"):
            self.send_error(404)
            return
        if not self._same_site():
            self._send(403, b'{"error":"forbidden"}')
            return
        length = int(self.headers.get("Content-Length", "0") or 0)
        if path in ("/api/auth", "/api/logout"):
            limit = 4096
        elif path == "/api/submissions":
            limit = MAX_SUB_BYTES
        else:
            limit = MAX_BYTES
        if length > limit:
            self.send_error(413)
            return
        raw = self.rfile.read(length) if length else b""
        if path == "/api/logout":
            self._send(204, cookie=session_cookie("", self._secure(), 0))
            return
        secret = admin_password()
        if path == "/api/auth":
            ip = self.client_address[0]
            wait = retry_after(ip)
            if wait:
                self.send_response(429)
                body = b'{"error":"too many attempts"}'
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.send_header("Retry-After", str(wait))
                self.send_header("X-Robots-Tag", "noindex, nofollow")
                self.end_headers()
                self.wfile.write(body)
                return
            if not secret:
                self._send(503, b'{"error":"unconfigured"}')
                return
            try:
                payload = json.loads(raw.decode("utf-8") or "{}")
                password = payload.get("password") if isinstance(payload, dict) else None
            except (json.JSONDecodeError, UnicodeDecodeError):
                self.send_error(400)
                return
            if not password_matches(password if isinstance(password, str) else "", secret):
                record_failure(ip)
                self._send(401, b'{"error":"unauthorized"}')
                return
            clear_failures(ip)
            self._send(204, cookie=session_cookie(issue_token(secret), self._secure()))
            return
        if path == "/api/submissions":
            ip = self.client_address[0]
            wait = sub_retry_after(ip)
            if wait:
                self.send_response(429)
                body = b'{"error":"too many requests"}'
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.send_header("Retry-After", str(wait))
                self.send_header("X-Robots-Tag", "noindex, nofollow")
                self.end_headers()
                self.wfile.write(body)
                return
            try:
                payload = json.loads(raw.decode("utf-8") or "{}")
                clean = sanitize_submission(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
                self.send_error(400)
                return
            sub_record(ip)
            entry = {
                "id": hashlib.sha256(f"{time.time()}-{ip}-{clean['ref']}".encode()).hexdigest()[:32],
                "createdAt": int(time.time() * 1000),
                **clean,
            }
            items = load_submissions()
            items.insert(0, entry)
            save_submissions(items)
            self._send(201, json.dumps({"id": entry["id"], "ref": entry["ref"]}, ensure_ascii=False).encode("utf-8"))
            return
        if not secret or not self._authed():
            self._send(401, b'{"error":"unauthorized"}')
            return
        try:
            payload = json.loads(raw.decode("utf-8") or "{}")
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
        self._send(204)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8765), Handler)
    print("Iskandarani site at http://127.0.0.1:8765/")
    server.serve_forever()
