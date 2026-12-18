import { empty, isAuthed, json, readJson, sameSitePost } from "../_lib/auth.js";
import { clientKey } from "../_lib/limit.js";
import { sanitizeSubmission } from "../_lib/validate.js";

const KEY = "submissions";
const MAX_ITEMS = 1000;
const MAX_POST = 60_000;
const RATE_MAX = 12;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const submitFails = new Map();

function rateWait(ip, now = Date.now()) {
  const bucket = submitFails.get(ip);
  if (!bucket || now >= bucket.until) return 0;
  if (bucket.count >= RATE_MAX) return Math.max(1, Math.ceil((bucket.until - now) / 1000));
  return 0;
}

function rateHit(ip, now = Date.now()) {
  let bucket = submitFails.get(ip);
  if (!bucket || now >= bucket.until) bucket = { count: 0, until: now + RATE_WINDOW_MS };
  bucket.count += 1;
  submitFails.set(ip, bucket);
}

async function loadList(kv) {
  if (!kv || typeof kv.get !== "function") return [];
  try {
    const raw = await kv.get(KEY, "json");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export async function onRequestGet(context) {
  if (!(await isAuthed(context.request, context.env))) {
    return json({ error: "unauthorized" }, 401);
  }
  const kv = context.env.ISK_STORE;
  if (!kv || typeof kv.get !== "function") return json({ error: "store unavailable" }, 503);
  const items = await loadList(kv);
  return json({ items });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!sameSitePost(request)) return json({ error: "forbidden" }, 403);
  const ip = clientKey(request);
  const wait = rateWait(ip);
  if (wait) return json({ error: "too many requests" }, 429, { "retry-after": String(wait) });

  const kv = env.ISK_STORE;
  if (!kv || typeof kv.put !== "function") return json({ error: "store unavailable" }, 503);

  const parsed = await readJson(request, MAX_POST);
  if (parsed.error) return empty(parsed.error);

  let clean;
  try {
    clean = sanitizeSubmission(parsed.value);
  } catch {
    return empty(400);
  }

  rateHit(ip);
  const entry = {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    ...clean,
  };
  const items = await loadList(kv);
  items.unshift(entry);
  await kv.put(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  return json({ id: entry.id, ref: entry.ref }, 201);
}
