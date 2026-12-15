(() => {
  const CATS = window.ISK_CATEGORIES;
  const SERVICES = window.ISK_SERVICES.map((s) => ({
    id: s.id,
    cat: s.cat,
    name: s.name,
    docs: (s.docs || []).map((d) => ({ ar: d.ar || "", en: d.en || "" })),
  }));

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  sessionStorage.removeItem("isk.adminKey");
  let current = null;
  let view = "service";
  let filter = "";
  let hours = window.ISK_normalizeHours(window.ISK_HOURS_DEFAULT);

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  async function loadPublished() {
    let remote = null;
    try {
      const res = await fetch("js/requirements.json", { cache: "no-store" });
      if (res.ok) remote = await res.json();
    } catch { /* keep the built-in list */ }
    let local = null;
    try { local = JSON.parse(localStorage.getItem("isk.docs") || "null"); } catch { local = null; }
    const chosen = (local && local.savedAt || 0) > (remote && remote.savedAt || 0) ? local : remote;
    const docs = chosen && chosen.docs;
    if (!docs) return;
    SERVICES.forEach((s) => {
      if (!Array.isArray(docs[s.id])) return;
      s.docs = docs[s.id]
        .filter((d) => d && String(d.ar || d.en || "").trim())
        .map((d) => ({ ar: String(d.ar || d.en).trim(), en: String(d.en || d.ar).trim() }));
    });
  }

  async function loadSettings() {
    let remote = null;
    try {
      const res = await fetch("js/settings.json", { cache: "no-store" });
      if (res.ok) remote = await res.json();
    } catch { /* keep the built-in hours */ }
    let local = null;
    try { local = JSON.parse(localStorage.getItem("isk.settings") || "null"); } catch { local = null; }
    const chosen = (local && local.savedAt || 0) > (remote && remote.savedAt || 0) ? local : remote;
    hours = window.ISK_normalizeHours(chosen && chosen.hours);
  }

  function payload() {
    const docs = {};
    SERVICES.forEach((s) => {
      docs[s.id] = s.docs
        .map((d) => ({ ar: d.ar.trim(), en: (d.en || d.ar).trim() }))
        .filter((d) => d.ar || d.en);
    });
    return { savedAt: Date.now(), docs };
  }

  async function login(password) {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    return res.status;
  }

  async function sessionOk() {
    const res = await fetch("/api/auth", { cache: "no-store" });
    return res.status === 204;
  }

  function renderList() {
    const q = filter.trim();
    $("#serviceList").innerHTML = CATS.map((c) => {
      const items = SERVICES.filter((s) => s.cat === c.id && (!q || s.name.ar.includes(q) || s.name.en.toLowerCase().includes(q.toLowerCase())));
      if (!items.length) return "";
      return `<p class="admin-cat">${esc(c.name.ar)}</p>` + items.map((s) =>
        `<button type="button" class="admin-svc ${s.id === current ? "active" : ""}" data-id="${s.id}">${esc(s.name.ar)}</button>`
      ).join("");
    }).join("");
  }

  function readEditor() {
    if (view !== "service" || !current) return;
    const svc = SERVICES.find((s) => s.id === current);
    svc.docs = [...$("#editor").querySelectorAll(".doc-row")].map((row) => ({
      ar: row.querySelector("[data-lang='ar']").value,
      en: row.querySelector("[data-lang='en']").value,
    }));
  }

  function renderEditor() {
    const svc = SERVICES.find((s) => s.id === current);
    if (!svc) {
      $("#editor").innerHTML = `<p class="admin-empty">اختر معاملة من القائمة.</p>`;
      return;
    }
    const rows = svc.docs.length ? svc.docs : [{ ar: "", en: "" }];
    $("#editor").innerHTML = `
      <h2>${esc(svc.name.ar)}</h2>
      <p class="hint">${esc(svc.name.en)}. العربية تظهر في الموقع العربي، والإنجليزية في الموقع الإنجليزي.</p>
      ${rows.map((d, i) => `<div class="doc-row">
        <span>${String(i + 1).padStart(2, "0")}</span>
        <div class="doc-fields">
          <input data-lang="ar" value="${esc(d.ar)}" placeholder="المستند بالعربية" />
          <input data-lang="en" dir="ltr" value="${esc(d.en)}" placeholder="Document in English" />
        </div>
        <div class="doc-actions">
          <button type="button" data-move="-1" data-i="${i}" aria-label="أعلى">↑</button>
          <button type="button" data-move="1" data-i="${i}" aria-label="أسفل">↓</button>
          <button type="button" data-del="${i}" aria-label="حذف">✕</button>
        </div>
      </div>`).join("")}
      <button type="button" class="add-row" id="addRow">+ إضافة مستند</button>
      <div class="editor-actions">
        <button type="button" class="btn btn-gold" id="saveBtn">حفظ ونشر</button>
      </div>`;
  }

  function readHoursForm() {
    return {
      days: [...$("#editor").querySelectorAll("[data-day]:checked")].map((el) => Number(el.dataset.day)),
      open: $("#hoursOpen").value,
      close: $("#hoursClose").value,
    };
  }

  function paintHoursPreview() {
    const draft = readHoursForm();
    const el = $("#hoursPreview");
    if (!draft.days.length || !draft.open || !draft.close) {
      el.textContent = "اختر يوماً واحداً على الأقل وحدد وقت الفتح والإغلاق.";
      return;
    }
    const next = { days: draft.days, open: draft.open, close: draft.close };
    el.innerHTML = `${esc(window.ISK_formatHours(next, "ar"))}<br><span dir="ltr">${esc(window.ISK_formatHours(next, "en"))}</span>`;
  }

  function renderSettings() {
    const names = window.ISK_DAY_NAMES.ar;
    $("#editor").innerHTML = `
      <h2>ساعات العمل</h2>
      <p class="hint">غيّر الأيام والوقت، ثم احفظ. الجملة تتحدث على الموقع بالعربية والإنجليزية. 17:00 هي الخامسة مساءً.</p>
      <p class="field-label">أيام العمل</p>
      <div class="day-grid">
        ${names.map((name, i) => `<label><input type="checkbox" data-day="${i}" ${hours.days.includes(i) ? "checked" : ""} />${esc(name)}</label>`).join("")}
      </div>
      <div class="hours-times">
        <label>من<input id="hoursOpen" type="time" dir="ltr" value="${esc(hours.open)}" required /></label>
        <label>إلى<input id="hoursClose" type="time" dir="ltr" value="${esc(hours.close)}" required /></label>
      </div>
      <p class="hours-preview" id="hoursPreview"></p>
      <div class="editor-actions">
        <button type="button" class="btn btn-gold" id="saveHoursBtn">حفظ ونشر</button>
      </div>`;
    paintHoursPreview();
  }

  function openSettings() {
    if (view === "service") readEditor();
    view = "settings";
    current = null;
    renderList();
    $("#settingsBtn").classList.add("active");
    renderSettings();
  }

  function openService(id) {
    if (view === "service") readEditor();
    view = "service";
    $("#settingsBtn").classList.remove("active");
    current = id;
    renderList();
    renderEditor();
  }

  async function save() {
    readEditor();
    const body = payload();
    localStorage.setItem("isk.docs", JSON.stringify(body));
    const res = await fetch("/api/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 401) {
      showGate();
      return;
    }
    if (!res.ok) {
      toast("تعذّر النشر. التعديل محفوظ على هذا المتصفح فقط.");
      return;
    }
    toast("تم حفظ المتطلبات ونشرها على الموقع");
  }

  async function saveHours() {
    const draft = readHoursForm();
    if (!draft.days.length || !draft.open || !draft.close) {
      toast("حدد أيام العمل ووقت الفتح والإغلاق");
      return;
    }
    hours = window.ISK_normalizeHours(draft);
    const body = { savedAt: Date.now(), hours };
    localStorage.setItem("isk.settings", JSON.stringify(body));
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 401) {
      showGate();
      return;
    }
    if (!res.ok) {
      toast("تعذّر النشر. التعديل محفوظ على هذا المتصفح فقط.");
      return;
    }
    toast("تم حفظ ساعات العمل ونشرها على الموقع");
    renderSettings();
  }

  function showApp() {
    $("#gate").hidden = true;
    $("#app").hidden = false;
    $("#logoutBtn").hidden = false;
    view = "service";
    $("#settingsBtn").classList.remove("active");
    if (!current) current = SERVICES[0].id;
    renderList();
    renderEditor();
  }

  function showGate() {
    $("#gate").hidden = false;
    $("#app").hidden = true;
    $("#logoutBtn").hidden = true;
  }

  const ready = Promise.all([loadPublished(), loadSettings()]);

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    await ready;
    const password = $("#password").value;
    const err = $("#loginError");
    err.hidden = true;
    let status = 0;
    try { status = await login(password); } catch { status = 0; }
    if (status === 429) {
      err.textContent = "محاولات كثيرة. انتظر ربع ساعة ثم أعد المحاولة.";
      err.hidden = false;
      return;
    }
    if (status === 503) {
      err.textContent = "الخادم لا يملك كلمة السر بعد. اضبط ADMIN_PASSWORD ثم أعد النشر.";
      err.hidden = false;
      return;
    }
    if (status !== 204) {
      err.textContent = "كلمة السر غير صحيحة.";
      err.hidden = false;
      return;
    }
    showApp();
  });

  $("#logoutBtn").addEventListener("click", async () => {
    try { await fetch("/api/logout", { method: "POST" }); } catch { /* still lock the screen */ }
    showGate();
  });

  $("#settingsBtn").addEventListener("click", openSettings);
  $("#filter").addEventListener("input", (e) => { filter = e.target.value; renderList(); });
  $("#editor").addEventListener("input", () => { if (view === "settings") paintHoursPreview(); });
  $("#editor").addEventListener("change", () => { if (view === "settings") paintHoursPreview(); });

  $("#app").addEventListener("click", (e) => {
    const svc = e.target.closest("[data-id]");
    if (svc && e.target.closest("#serviceList")) { openService(svc.dataset.id); return; }
    if (e.target.id === "addRow") {
      readEditor();
      SERVICES.find((s) => s.id === current).docs.push({ ar: "", en: "" });
      renderEditor();
      return;
    }
    if (e.target.id === "saveBtn") { save(); return; }
    if (e.target.id === "saveHoursBtn") { saveHours(); return; }
    const del = e.target.closest("[data-del]");
    if (del) {
      readEditor();
      SERVICES.find((s) => s.id === current).docs.splice(+del.dataset.del, 1);
      renderEditor();
      return;
    }
    const move = e.target.closest("[data-move]");
    if (move) {
      readEditor();
      const docs = SERVICES.find((s) => s.id === current).docs;
      const i = +move.dataset.i;
      const j = i + +move.dataset.move;
      if (j < 0 || j >= docs.length) return;
      [docs[i], docs[j]] = [docs[j], docs[i]];
      renderEditor();
    }
  });

  ready.then(async () => {
    let ok = false;
    try { ok = await sessionOk(); } catch { ok = false; }
    if (ok) showApp();
  });
})();
