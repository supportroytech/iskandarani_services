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

function clip(value, max) {
  return String(value == null ? "" : value).trim().slice(0, max);
}

function sanitizeValues(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [key, value] of Object.entries(raw).slice(0, 40)) {
    if (!isAlnum(String(key).replace(/[_-]/g, ""))) continue;
    out[key] = clip(value, 500);
  }
  return out;
}

/** Public checkout payload: customer + selected services. */
export function sanitizeSubmission(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("submission");
  const customer = data.customer && typeof data.customer === "object" ? data.customer : {};
  const name = clip(customer.name, 120);
  const phone = clip(customer.phone, 40);
  if (!name || !phone) throw new Error("customer");
  const delivery = customer.delivery === "delivery" ? "delivery" : "pickup";
  const contact = ["whatsapp", "call", "email"].includes(customer.contact) ? customer.contact : "whatsapp";
  const servicesIn = Array.isArray(data.services) ? data.services.slice(0, 20) : [];
  const services = [];
  for (const item of servicesIn) {
    if (!item || typeof item !== "object") continue;
    const serviceId = clip(item.serviceId, 80);
    if (!isAlnum(serviceId.replace(/-/g, ""))) continue;
    services.push({
      serviceId,
      nameAr: clip(item.nameAr, 200),
      nameEn: clip(item.nameEn, 200),
      values: sanitizeValues(item.values),
      notes: clip(item.notes, 1000),
    });
  }
  if (!services.length) throw new Error("services");
  const lang = data.lang === "en" ? "en" : "ar";
  const ref = clip(data.ref, 40) || `ISK-${Date.now().toString(36).toUpperCase()}`;
  return {
    ref,
    lang,
    customer: {
      name,
      phone,
      email: clip(customer.email, 160),
      address: clip(customer.address, 400),
      delivery,
      contact,
      notes: clip(customer.notes, 1000),
    },
    services,
    message: clip(data.message, 8000),
  };
}
