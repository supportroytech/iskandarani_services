// Eight wrong passwords from one address, then a 15-minute pause.
// The pause ends on its own. A correct password before the cap still signs in.

const MAX_FAILS = 8;
const WINDOW_MS = 15 * 60 * 1000;
const memory = new Map();

export function clientKey(request) {
  const cf = request.headers.get("CF-Connecting-IP");
  return (cf && cf.trim()) || "unknown";
}

function fresh(now) {
  return { fails: 0, until: now + WINDOW_MS };
}

function usable(bucket, now) {
  return bucket && Number.isInteger(bucket.fails) && Number.isInteger(bucket.until) && now < bucket.until && bucket.until - now <= WINDOW_MS + 5000;
}

async function load(env, key, now) {
  const found = [];
  const mem = memory.get(key);
  if (usable(mem, now)) found.push(mem);
  const kv = env && env.ISK_STORE;
  if (kv && typeof kv.get === "function") {
    try {
      const raw = await kv.get(`auth-fail:${key}`, "json");
      if (usable(raw, now)) found.push(raw);
    } catch { /* memory bucket still applies */ }
  }
  if (!found.length) return fresh(now);
  return found.reduce((a, b) => (a.fails >= b.fails ? a : b));
}

async function save(env, key, bucket) {
  memory.set(key, bucket);
  const kv = env && env.ISK_STORE;
  if (!kv || typeof kv.put !== "function") return;
  try {
    const ttl = Math.max(60, Math.ceil((bucket.until - Date.now()) / 1000));
    await kv.put(`auth-fail:${key}`, JSON.stringify(bucket), { expirationTtl: ttl });
  } catch { /* the in-memory pause still applies in this isolate */ }
}

export async function retryAfter(env, key, now = Date.now()) {
  const bucket = await load(env, key, now);
  if (bucket.fails >= MAX_FAILS && now < bucket.until) {
    return Math.max(1, Math.ceil((bucket.until - now) / 1000));
  }
  return 0;
}

export async function recordFailure(env, key, now = Date.now()) {
  let bucket = await load(env, key, now);
  if (now >= bucket.until) bucket = fresh(now);
  bucket = { fails: bucket.fails + 1, until: bucket.until };
  await save(env, key, bucket);
}

export async function clearFailures(env, key) {
  memory.delete(key);
  const kv = env && env.ISK_STORE;
  if (!kv || typeof kv.delete !== "function") return;
  try { await kv.delete(`auth-fail:${key}`); } catch { /* cookie is already issued */ }
}
