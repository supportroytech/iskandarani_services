// Same acceptance rules as serve.py, so a save that works locally works on Pages.

function isAlnum(value) {
  if (!value) return false;
  for (const ch of value) {
    if (!/[\p{L}\p{N}]/u.test(ch)) return false;
  }
  return true;
}

export function sanitizeRequirements(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("docs");
  const docs = data.docs;
  if (!docs || typeof docs !== "object" || Array.isArray(docs)) throw new Error("docs");
  const clean = {};
  for (const [sid, items] of Object.entries(docs)) {
    if (!isAlnum(sid.replace(/-/g, ""))) continue;
    if (!Array.isArray(items)) continue;
    const rows = [];
    for (const item of items.slice(0, 40)) {
      if (!item || typeof item !== "object") continue;
      const ar = String(item.ar || "").trim().slice(0, 400);
      const en = String(item.en || "").trim().slice(0, 400);
      if (ar || en) rows.push({ ar: ar || en, en: en || ar });
    }
    clean[sid] = rows;
  }
  const saved = data.savedAt;
  return { savedAt: typeof saved === "number" && Number.isFinite(saved) ? Math.trunc(saved) : 0, docs: clean };
}

function clock(value) {
  const parts = String(value || "").trim().split(":");
  if (parts.length !== 2 && parts.length !== 3) throw new Error("time");
  if (!/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) throw new Error("time");
  const hh = Number(parts[0]);
  const mm = Number(parts[1]);
  if (hh > 23 || mm > 59) throw new Error("time");
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function sanitizeSettings(data) {
  if (!data || typeof data !== "object") throw new Error("hours");
  const hours = data.hours;
  if (!hours || typeof hours !== "object") throw new Error("hours");
  if (!Array.isArray(hours.days)) throw new Error("days");
  const days = [];
  for (const day of hours.days) {
    if (typeof day !== "number" || !Number.isInteger(day)) continue;
    if (day >= 0 && day <= 6 && !days.includes(day)) days.push(day);
  }
  days.sort((a, b) => a - b);
  if (!days.length) throw new Error("days");
  const saved = data.savedAt;
  return {
    savedAt: typeof saved === "number" && Number.isFinite(saved) ? Math.trunc(saved) : 0,
    hours: { days, open: clock(hours.open), close: clock(hours.close) },
  };
}
