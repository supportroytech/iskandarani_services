// Overlay published admin edits from KV. Static files remain the fallback.

async function published(env, key) {
  const kv = env && env.ISK_STORE;
  if (!kv || typeof kv.get !== "function") return null;
  try { return await kv.get(key); }
  catch { return null; }
}

function jsonBody(text) {
  return new Response(text, {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname;
  const file = path.split("/").pop() || "";
  if (
    file === "admin.key"
    || file === ".dev.vars"
    || file === ".env"
    || file === "submissions.json"
    || file.startsWith(".env.")
  ) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  }
  if (context.request.method === "GET" && (path === "/js/requirements.json" || path === "/js/settings.json")) {
    const key = path.endsWith("settings.json") ? "settings" : "requirements";
    const hit = await published(context.env, key);
    if (hit) return jsonBody(hit);
  }
  const response = await context.next();
  if (path === "/admin" || path === "/admin.html" || path.startsWith("/api/")) {
    const headers = new Headers(response.headers);
    headers.set("x-robots-tag", "noindex, nofollow");
    headers.set("cache-control", "no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }
  return response;
}
