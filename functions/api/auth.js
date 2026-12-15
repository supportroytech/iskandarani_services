import { adminPassword, empty, issueToken, json, passwordMatches, readJson, requestIsSecure, sameSitePost, sessionCookie, isAuthed } from "../_lib/auth.js";
import { clearFailures, clientKey, recordFailure, retryAfter } from "../_lib/limit.js";

export async function onRequestGet(context) {
  return empty((await isAuthed(context.request, context.env)) ? 204 : 401);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!sameSitePost(request)) return json({ error: "forbidden" }, 403);
  const secret = adminPassword(env);
  const ip = clientKey(request);
  const wait = await retryAfter(env, ip);
  if (wait) return json({ error: "too many attempts" }, 429, { "retry-after": String(wait) });
  // Missing secret and a wrong password look the same: nobody gets in.
  if (!secret) return json({ error: "unauthorized" }, 401);
  const parsed = await readJson(request, 4096);
  if (parsed.error) return empty(parsed.error);
  const password = parsed.value && parsed.value.password;
  if (!(await passwordMatches(password, secret))) {
    await recordFailure(env, ip);
    return json({ error: "unauthorized" }, 401);
  }
  await clearFailures(env, ip);
  const token = await issueToken(secret);
  return empty(204, { "set-cookie": sessionCookie(token, { secure: requestIsSecure(request) }) });
}
