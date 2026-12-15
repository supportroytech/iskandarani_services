import { clearCookie, empty, json, requestIsSecure, sameSitePost } from "../_lib/auth.js";

export async function onRequestPost(context) {
  if (!sameSitePost(context.request)) return json({ error: "forbidden" }, 403);
  return empty(204, { "set-cookie": clearCookie(requestIsSecure(context.request)) });
}
