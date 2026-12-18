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
  let submissions = [];
  let subFilter = "";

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

  function clearSideActive() {
    $("#settingsBtn").classList.remove("active");
    $("#subsBtn").classList.remove("active");
  }

  function openSettings() {
    if (view === "service") readEditor();
    view = "settings";
    current = null;
    renderList();
    clearSideActive();
    $("#settingsBtn").classList.add("active");
    renderSettings();
  }

  async function openSubmissions() {
    if (view === "service") readEditor();
    view = "submissions";
    current = null;
    renderList();
    clearSideActive();
    $("#subsBtn").classList.add("active");
    $("#editor").innerHTML = `<h2>الطلبات الواردة</h2><p class="hint">جاري التحميل…</p>`;
    try {
      const res = await fetch("/api/submissions", { cache: "no-store" });
      if (res.status === 401) {
        showGate();
        return;
      }
      if (!res.ok) throw new Error("load");
      const data = await res.json();
      submissions = Array.isArray(data.items) ? data.items : [];
    } catch {
      submissions = [];
      toast("تعذّر تحميل الطلبات");
    }
    renderSubmissions();
  }

  function formatWhen(ms) {
    const d = new Date(ms || 0);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleString("ar-LB", { dateStyle: "medium", timeStyle: "short" });
  }

  function filteredSubs() {
    const q = subFilter.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter((item) => {
      const c = item.customer || {};
      const hay = [
        item.ref, c.name, c.phone, c.email, c.address, c.notes,
        ...(item.services || []).flatMap((s) => [s.serviceId, s.nameAr, s.nameEn, s.notes]),
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  function renderSubmissions() {
    const list = filteredSubs();
    $("#editor").innerHTML = `
      <div class="subs-head">
        <div>
          <h2>الطلبات الواردة</h2>
          <p class="hint">كل من يملأ نموذج الطلب على الموقع يُحفظ هنا. ${esc(String(submissions.length))} طلب محفوظ.</p>
        </div>
        <div class="subs-actions">
          <button type="button" class="btn btn-ghost" id="refreshSubs">تحديث</button>
          <button type="button" class="btn btn-gold" id="downloadCsv" ${submissions.length ? "" : "disabled"}>تنزيل CSV</button>
          <button type="button" class="btn btn-ghost" id="downloadJson" ${submissions.length ? "" : "disabled"}>تنزيل JSON</button>
        </div>
      </div>
      <label class="admin-search subs-search">
        <input id="subFilter" type="search" placeholder="ابحث بالاسم أو الهاتف أو رقم الطلب…" value="${esc(subFilter)}" />
      </label>
      ${list.length ? `<div class="subs-list">${list.map((item) => {
        const c = item.customer || {};
        const services = (item.services || []).map((s) => esc(s.nameAr || s.nameEn || s.serviceId)).join(" · ");
        return `<article class="sub-card">
          <header>
            <strong dir="ltr">${esc(item.ref || "—")}</strong>
            <time dir="ltr">${esc(formatWhen(item.createdAt))}</time>
          </header>
          <p><span>الاسم</span>${esc(c.name || "—")}</p>
          <p><span>الهاتف</span><span dir="ltr">${esc(c.phone || "—")}</span></p>
          ${c.email ? `<p><span>البريد</span><span dir="ltr">${esc(c.email)}</span></p>` : ""}
          <p><span>العنوان</span>${esc(c.address || "—")}</p>
          <p><span>التسليم</span>${c.delivery === "delivery" ? "توصيل" : "استلام من المكتب"}</p>
          <p><span>التواصل</span>${esc(c.contact || "whatsapp")}</p>
          <p><span>الخدمات</span>${services || "—"}</p>
          ${c.notes ? `<p><span>ملاحظات</span>${esc(c.notes)}</p>` : ""}
        </article>`;
      }).join("")}</div>` : `<p class="admin-empty">لا طلبات بعد. ستظهر هنا بعد إرسال نموذج من الموقع.</p>`}`;
  }

  function csvEscape(value) {
    const text = String(value ?? "");
    if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
    return text;
  }

  function downloadBlob(filename, mime, content) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadJson() {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(`iskandarani-submissions-${stamp}.json`, "application/json;charset=utf-8", JSON.stringify(submissions, null, 2));
    toast("تم تنزيل ملف JSON");
  }

  function downloadCsv() {
    const headers = [
      "createdAt", "ref", "lang", "name", "phone", "email", "address",
      "delivery", "contact", "customerNotes", "services", "serviceNotes", "message",
    ];
    const rows = submissions.map((item) => {
      const c = item.customer || {};
      const services = (item.services || []).map((s) => s.nameAr || s.nameEn || s.serviceId).join(" | ");
      const serviceNotes = (item.services || []).map((s) => s.notes).filter(Boolean).join(" | ");
      return [
        item.createdAt ? new Date(item.createdAt).toISOString() : "",
        item.ref, item.lang, c.name, c.phone, c.email, c.address,
        c.delivery, c.contact, c.notes, services, serviceNotes, item.message,
      ].map(csvEscape).join(",");
    });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(
      `iskandarani-submissions-${stamp}.csv`,
      "text/csv;charset=utf-8",
      "\ufeff" + [headers.join(","), ...rows].join("\n"),
    );
    toast("تم تنزيل ملف CSV");
  }

  function openService(id) {
    if (view === "service") readEditor();
    view = "service";
    clearSideActive();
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
    clearSideActive();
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
  $("#subsBtn").addEventListener("click", () => { openSubmissions(); });
  $("#filter").addEventListener("input", (e) => { filter = e.target.value; renderList(); });
  $("#editor").addEventListener("input", (e) => {
    if (view === "settings") paintHoursPreview();
    if (e.target.id === "subFilter") {
      subFilter = e.target.value;
      renderSubmissions();
    }
  });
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
    if (e.target.id === "downloadCsv") { downloadCsv(); return; }
    if (e.target.id === "downloadJson") { downloadJson(); return; }
    if (e.target.id === "refreshSubs") { openSubmissions(); return; }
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
