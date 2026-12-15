// Admin session. The expected password lives only in the Cloudflare secret
// ADMIN_PASSWORD (plain text). An empty or missing secret rejects everyone.

const COOKIE = "isk_admin";
const MAX_AGE = 60 * 60 * 12;

function bytesToHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const aa = enc.encode(String(a));
  const bb = enc.encode(String(b));
  const len = Math.max(aa.length, bb.length);
  let diff = aa.length ^ bb.length;
  for (let i = 0; i < len; i++) diff |= (aa[i] || 0) ^ (bb[i] || 0);
  return diff === 0;
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToHex(digest);
}

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return bytesToHex(sig);
}

export function normalizeSecret(value) {
  if (typeof value !== "string") return "";
  let text = value.replace(/^\uFEFF/, "").replace(/\r/g, "").trim();
  if (text.length >= 2) {
    const quote = text[0];
    if ((quote === '"' || quote === "'") && text[text.length - 1] === quote) {
      text = text.slice(1, -1).trim();
    }
  }
  return text;
}

// ADMIN_PASSWORD is the Pages secret. ADMIN_KEY is accepted so an older
// dashboard name still works. Values may be the plain password, or a SHA-256
// hex digest of that password.
export function adminPassword(env) {
  for (const name of ["ADMIN_PASSWORD", "ADMIN_KEY"]) {
    const value = normalizeSecret(env && env[name]);
    if (value) return value;
  }
  return "";
}

export async function passwordMatches(provided, expected) {
  const stored = normalizeSecret(expected);
  const given = normalizeSecret(typeof provided === "string" ? provided : "");
  if (!stored || !given) return false;
  if (await hashesEqual(given, stored)) return true;
  if (/^[a-f0-9]{64}$/i.test(stored)) {
    const digest = await sha256Hex(given);
    if (timingSafeEqual(digest.toLowerCase(), stored.toLowerCase())) return true;
  }
  return false;
}

async function hashesEqual(a, b) {
  return timingSafeEqual(await sha256Hex(a), await sha256Hex(b));
}

export async function issueToken(secret, nowMs = Date.now()) {
  const exp = Math.floor(nowMs / 1000) + MAX_AGE;
  const msg = `v1.${exp}`;
  const mac = await hmacHex(secret, msg);
  return `${msg}.${mac}`;
}

export async function verifyToken(token, secret, nowMs = Date.now()) {
  if (!secret || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  if (!/^\d+$/.test(parts[1]) || !/^[0-9a-f]{64}$/.test(parts[2])) return false;
  const exp = Number(parts[1]);
  const now = Math.floor(nowMs / 1000);
  if (exp < now || exp > now + MAX_AGE + 60) return false;
  const mac = await hmacHex(secret, `v1.${exp}`);
  return timingSafeEqual(mac, parts[2]);
}

export function readCookie(header, name = COOKIE) {
  if (!header) return "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    if (part.slice(0, i).trim() === name) {
      try { return decodeURIComponent(part.slice(i + 1).trim()); }
      catch { return ""; }
    }
  }
  return "";
}

export function sessionCookie(token, { secure = false, maxAge = MAX_AGE } = {}) {
  const bits = [
    `${COOKIE}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Strict",
    `Max-Age=${maxAge}`,
  ];
  if (secure) bits.push("Secure");
  return bits.join("; ");
}

export function clearCookie(secure) {
  return sessionCookie("", { secure, maxAge: 0 });
}

export function requestIsSecure(request) {
  return new URL(request.url).protocol === "https:";
}

export function sameSitePost(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function isAuthed(request, env) {
  const secret = adminPassword(env);
  if (!secret) return false;
  return verifyToken(readCookie(request.headers.get("Cookie")), secret);
}

export function json(body, status, extra = {}) {
  const headers = new Headers(extra);
  if (body != null && !headers.has("content-type")) {
    headers.set("content-type", "application/json; charset=utf-8");
  }
  headers.set("cache-control", "no-store");
  headers.set("x-content-type-options", "nosniff");
  return new Response(body == null ? null : JSON.stringify(body), { status, headers });
}

export function empty(status, extra = {}) {
  return json(null, status, extra);
}

export async function readJson(request, maxBytes) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declared) && declared > maxBytes) return { error: 413 };
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) return { error: 413 };
  if (!text) return { value: {} };
  try { return { value: JSON.parse(text) }; }
  catch { return { error: 400 }; }
}

export async function requireAuth(context) {
  if (!sameSitePost(context.request)) return json({ error: "forbidden" }, 403);
  if (!adminPassword(context.env) || !(await isAuthed(context.request, context.env))) {
    return json({ error: "unauthorized" }, 401);
  }
  return null;
}
