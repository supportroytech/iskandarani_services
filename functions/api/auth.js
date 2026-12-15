import { adminPassword, empty, issueToken, json, passwordMatches, readJson, requestIsSecure, sameSitePost, sessionCookie, isAuthed } from "../_lib/auth.js";

export async function onRequestGet(context) {
  return empty((await isAuthed(context.request, context.env)) ? 204 : 401);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!sameSitePost(request)) return json({ error: "forbidden" }, 403);
  const secret = adminPassword(env);
  // Missing secret and a wrong password look the same: nobody gets in.
  if (!secret) return json({ error: "unauthorized" }, 401);
  const parsed = await readJson(request, 4096);
  if (parsed.error) return empty(parsed.error);
  const password = parsed.value && parsed.value.password;
  if (!(await passwordMatches(password, secret))) return json({ error: "unauthorized" }, 401);
  const token = await issueToken(secret);
  return empty(204, { "set-cookie": sessionCookie(token, { secure: requestIsSecure(request) }) });
}
