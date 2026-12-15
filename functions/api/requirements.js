import { empty, json, readJson, requireAuth } from "../_lib/auth.js";
import { sanitizeRequirements } from "../_lib/validate.js";

export async function onRequestPost(context) {
  const denied = await requireAuth(context);
  if (denied) return denied;
  const kv = context.env.ISK_STORE;
  if (!kv || typeof kv.put !== "function") return json({ error: "store unavailable" }, 503);
  const parsed = await readJson(context.request, 800_000);
  if (parsed.error) return empty(parsed.error);
  let clean;
  try { clean = sanitizeRequirements(parsed.value); }
  catch { return empty(400); }
  await kv.put("requirements", JSON.stringify(clean));
  return empty(204);
}
