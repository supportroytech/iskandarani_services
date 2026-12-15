/* =========================================================
   Iskandarani — services catalogue (demo data)
   Every text is bilingual: { ar, en }
   ========================================================= */

// WhatsApp number that receives requests (international format, digits only).
// First business line: +961 76 767 613
window.ISK_WHATSAPP = "96176767613";

// Opening hours. days: 0 Sunday … 6 Saturday. Times are 24-hour HH:MM.
window.ISK_HOURS_DEFAULT = { days: [1, 2, 3, 4, 5, 6], open: "09:00", close: "17:00" };
window.ISK_DAY_NAMES = {
  ar: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

window.ISK_normalizeHours = function (hours) {
  const base = window.ISK_HOURS_DEFAULT;
  const src = hours && typeof hours === "object" ? hours : {};
  const days = [];
  (Array.isArray(src.days) ? src.days : base.days).forEach((d) => {
    const n = Number(d);
    if (Number.isInteger(n) && n >= 0 && n <= 6 && !days.includes(n)) days.push(n);
  });
  days.sort((a, b) => a - b);
  const clock = (value, fallback) => {
    const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(value || "").trim());
    if (!match) return fallback;
    const hh = Number(match[1]);
    const mm = Number(match[2]);
    if (hh > 23 || mm > 59) return fallback;
    return `${String(hh).padStart(2, "0")}:${match[2]}`;
  };
  return {
    days: days.length ? days : base.days.slice(),
    open: clock(src.open, base.open),
    close: clock(src.close, base.close),
  };
};

window.ISK_formatHours = function (hours, lang) {
  const h = window.ISK_normalizeHours(hours);
  const names = window.ISK_DAY_NAMES[lang];
  let days;
  if (h.days.length === 7) {
    days = lang === "ar" ? "كل يوم" : "Every day";
  } else {
    const groups = [];
    let start = h.days[0];
    let prev = h.days[0];
    for (let i = 1; i <= h.days.length; i++) {
      const day = h.days[i];
      if (day === prev + 1) { prev = day; continue; }
      groups.push(start === prev ? names[start] : `${names[start]} – ${names[prev]}`);
      start = prev = day;
    }
    days = groups.join(lang === "ar" ? "، " : ", ");
  }
  const span = `${Number(h.open.slice(0, 2))}:${h.open.slice(3)} – ${Number(h.close.slice(0, 2))}:${h.close.slice(3)}`;
  return lang === "ar" ? `${days}، ${span}` : `${days}, ${span}`;
};

const L = (ar, en) => ({ ar, en });
const opt = (...pairs) => pairs.map(([ar, en]) => L(ar, en));

/* ---------- Reusable form fields ---------- */
const F = {
  subscription: { id: "subscription", type: "text", label: L("رقم الاشتراك / الساعة", "Subscription / meter number"), required: true, placeholder: L("مثال: 123456", "e.g. 123456") },
  registry: { id: "registry", type: "text", label: L("رقم السجل ومحلّه", "Registry number & place"), placeholder: L("مثال: 125 - المصيطبة", "e.g. 125 - Mousaitbeh") },
  fullNameOwner: { id: "owner", type: "text", label: L("اسم صاحب العلاقة", "Name of the person concerned"), required: true },
  propertyNo: { id: "property", type: "text", label: L("رقم العقار والمنطقة العقارية", "Plot number & cadastral area"), required: true, placeholder: L("مثال: 1450 - رأس بيروت", "e.g. 1450 - Ras Beirut") },
  copies: { id: "copies", type: "number", label: L("عدد النسخ", "Number of copies"), min: 1, value: 1 },
  docsCount: { id: "docsCount", type: "number", label: L("عدد المستندات", "Number of documents"), min: 1, value: 1 },
  purpose: { id: "purpose", type: "select", label: L("الغاية", "Purpose"), options: opt(["للاستعمال داخل لبنان", "For use in Lebanon"], ["للاستعمال في الخارج", "For use abroad"]) },
};

/* ---------- Categories ---------- */
window.ISK_CATEGORIES = [
  { id: "civil", icon: "idcard", name: L("الأحوال الشخصية والنفوس", "Civil Registry & Personal Status"), blurb: L("وثائق، إخراجات قيد، جوازات سفر، هويات وإفادات رسمية.", "Records, registry extracts, passports, IDs and official certificates.") },
  { id: "translation", icon: "languages", name: L("الترجمة والتصديق", "Translation & Attestation"), blurb: L("ترجمة رسمية وتصديق المعاملات لدى الجهات المختصة.", "Official translation and attestation with the competent authorities.") },
  { id: "property", icon: "building", name: L("العقارات والمالية", "Real Estate & Finance"), blurb: L("حصر إرث، نقل ملكية، فرز، تسجيل ورسوم.", "Inheritance, ownership transfer, subdivision, registration and fees.") },
  { id: "business", icon: "briefcase", name: L("الشركات ووزارة العمل", "Business & Labor"), blurb: L("تسجيل شركات وعلامات تجارية، إقامات وإجازات عمل.", "Company & trademark registration, residency and work permits.") },
  { id: "general", icon: "car", name: L("السيارات والمواعيد", "Vehicles & Appointments"), blurb: L("تسجيل السيارات، تجديد دفتر السوق وحجز المواعيد الرسمية.", "Vehicle registration, driving-licence renewal and official appointments.") },
  { id: "electricity", icon: "zap", name: L("خدمات شركة الكهرباء", "Electricity Company Services"), blurb: L("طلب وإلغاء ساعة، كشوفات، براءة ذمة ودفع متأخرات.", "Meter requests, statements, clearance and arrears payment.") },
  { id: "students", icon: "cap", name: L("الخدمات الطلابية", "Student Services"), blurb: L("تسجيل طلاب، تصديق شهادات، ترجمة وطباعة أبحاث.", "Student registration, certificate attestation, research printing.") },
  { id: "travel", icon: "plane", name: L("السفر والسياحة", "Travel & Tourism"), blurb: L("تذاكر طيران، تأشيرات وحجوزات فنادق.", "Flight tickets, visas and hotel bookings.") },
];

/* ---------- Services ---------- */
window.ISK_SERVICES = [
  /* ===== Civil registry ===== */
  {
    id: "civil-records", cat: "civil", popular: true,
    name: L("وثائق زواج، طلاق، ولادة ووفاة", "Marriage, divorce, birth & death records"),
    desc: L("نستخرج لك الوثائق الرسمية من دائرة النفوس ونتابع تسجيلها حتى استلامها جاهزة.", "We obtain and register official records at the Civil Registry and follow up until they are ready."),
    docs: [
      L("صورة عن هوية صاحب العلاقة", "Copy of the ID of the person concerned"),
      L("رقم السجل ومحلّه", "Registry number and place"),
      L("المستند الأصلي (عقد، شهادة ولادة...) عند التسجيل", "Original document (contract, birth certificate…) when registering"),
      L("ورقة المستشفى (الطبيب) الأصلية", "Original hospital or doctor’s certificate"),
      L("إذا كان الأب والأم سوريين: صورة عن إقامة الأب والأم، وصورة عن دفتر العائلة كاملاً", "If both parents are Syrian: copies of both residence permits and the full family booklet"),
      L("إذا كان أحد الزوجين لبنانياً والآخر سورياً: موافقة زواج من الأمن العام، وإخراج قيد إفرادي للزوجة مصدّق حسب الأصول، وتأشيرة الدخول", "If one spouse is Lebanese and the other Syrian: General Security marriage approval, a duly certified individual extract for the wife, and the entry visa"),
      L("لزواج أجانب: موافقة الأمن العام، وتأشيرة الدخول، وجوازات السفر", "For a marriage between foreigners: General Security approval, entry visa and passports"),
      L("في حال الوفاة: الهوية الأصلية للمتوفى", "In case of death: the deceased’s original ID"),
      L("في حال وفاة أجنبي متأهل: إخراج قيد يبيّن زواج الطرفين، وجواز سفر المتوفى، وآخر دخول إلى لبنان", "If a married foreigner has died: an extract showing the marriage, the deceased’s passport, and the last entry to Lebanon"),
      L("إذا كان المتوفى سورياً: إخراج قيد عائلي مصدّق من وزارة الخارجية السورية واللبنانية", "If the deceased is Syrian: a family extract certified by the Syrian and Lebanese foreign ministries"),
    ],
    fields: [
      { id: "docType", type: "select", label: L("نوع الوثيقة", "Record type"), required: true, options: opt(["وثيقة زواج", "Marriage"], ["وثيقة طلاق", "Divorce"], ["وثيقة ولادة", "Birth"], ["وثيقة وفاة", "Death"]) },
      { id: "action", type: "select", label: L("نوع الطلب", "Request"), options: opt(["استخراج وثيقة", "Extract a record"], ["تسجيل واقعة", "Register an event"]) },
      F.fullNameOwner, F.registry,
    ],
  },
  {
    id: "ikhraj-qaid", cat: "civil", popular: true,
    name: L("إخراج قيد (عائلي / إفرادي)", "Civil extract (family / individual)"),
    desc: L("إخراج قيد حديث عائلي أو إفرادي لاستخدامه في المعاملات الرسمية داخل لبنان وخارجه.", "A recent family or individual civil extract for official use in Lebanon and abroad."),
    docs: [L("صورة عن الهوية", "Copy of ID"), L("عنوان السكن ورقم الهاتف", "Home address and phone number"), L("صورتان شمسيتان", "Two passport photos")],
    fields: [
      { id: "qaidType", type: "select", label: L("نوع الإخراج", "Extract type"), required: true, options: opt(["إخراج قيد إفرادي", "Individual extract"], ["إخراج قيد عائلي", "Family extract"]) },
      F.fullNameOwner, F.registry, F.copies,
    ],
  },
  {
    id: "passport", cat: "civil", popular: true,
    name: L("طلب جواز سفر", "Passport application"),
    desc: L("نجهّز ملف جواز السفر كاملاً ونحجز الموعد ونتابع الطلب حتى الاستلام.", "We prepare the full passport file, book the appointment and follow up until delivery."),
    docs: [
      L("إخراج قيد إفرادي وعائلي", "Individual and family civil extracts"),
      L("صورتان للإخراج الإفرادي وصورتان لجواز السفر", "Two photos for the individual extract and two for the passport"),
      L("بطاقة الهوية", "National ID card"),
      L("جواز السفر القديم (إن وُجد)", "Old passport (if any)"),
      L("رقم الهاتف وعنوان السكن", "Phone number and home address"),
    ],
    fields: [
      { id: "validity", type: "select", label: L("مدة الصلاحية", "Validity"), required: true, options: opt(["سنة واحدة", "1 year"], ["5 سنوات", "5 years"], ["10 سنوات", "10 years"]) },
      { id: "applicant", type: "select", label: L("مقدّم الطلب", "Applicant"), options: opt(["راشد", "Adult"], ["قاصر", "Minor"]) },
      { id: "reqType", type: "select", label: L("نوع الطلب", "Request type"), options: opt(["جواز جديد", "New passport"], ["تجديد", "Renewal"], ["بدل ضائع", "Lost replacement"]) },
    ],
  },
  {
    id: "residence-cert", cat: "civil",
    name: L("إفادة سكن", "Residence certificate"),
    desc: L("إفادة سكن رسمية من المختار أو البلدية حسب منطقة السكن.", "Official residence certificate from the mukhtar or municipality of your area."),
    docs: [L("صورة عن الهوية", "Copy of ID"), L("عقد إيجار أو سند ملكية", "Lease or ownership deed")],
    fields: [F.fullNameOwner, { id: "area", type: "text", label: L("منطقة السكن", "Residential area"), required: true }],
  },
  {
    id: "good-conduct", cat: "civil",
    name: L("شهادة حسن سلوك", "Good conduct certificate"),
    desc: L("نستحصل على شهادة حسن السلوك ونجهّزها للتصديق عند الحاجة.", "We obtain your good conduct certificate and prepare it for attestation when needed."),
    docs: [L("صورة عن الهوية أو جواز السفر", "Copy of ID or passport"), L("صورة شمسية", "Passport photo"), L("رقم الهاتف وعنوان السكن", "Phone number and home address")],
    fields: [F.fullNameOwner, F.purpose],
  },
  {
    id: "id-card", cat: "civil",
    name: L("طلب بطاقة هوية", "National ID card"),
    desc: L("تقديم طلب بطاقة هوية جديدة أو بدل ضائع أو تعديل بيانات.", "Apply for a new ID card, a lost replacement or a data correction."),
    docs: [
      L("إخراج قيد عائلي حديث", "Recent family civil extract"),
      L("صورتان شمسيتان", "Two passport photos"),
      L("إفادة سكن", "Residence certificate"),
      L("فئة الدم", "Blood type"),
      L("الهوية القديمة (إن وُجدت)", "Old ID card, if any"),
      L("محضر بدل ضائع إذا كانت الهوية ضائعة", "Lost-card report, if the ID is lost"),
    ],
    fields: [{ id: "reqType", type: "select", label: L("نوع الطلب", "Request type"), required: true, options: opt(["بطاقة جديدة", "New card"], ["بدل ضائع", "Lost replacement"], ["تعديل بيانات", "Data correction"]) }, F.fullNameOwner],
  },
  {
    id: "criminal-record", cat: "civil",
    name: L("تفويض سجل عدلي", "Criminal record (by authorization)"),
    desc: L("نستلم السجل العدلي نيابةً عنك بموجب تفويض، دون الحاجة لحضورك.", "We collect your criminal record on your behalf with an authorization, no need to attend."),
    docs: [L("صورة عن الهوية", "Copy of ID"), L("تفويض موقّع", "Signed authorization"), L("رقم الهاتف وعنوان السكن", "Phone number and home address")],
    fields: [F.fullNameOwner, F.purpose],
  },
  {
    id: "dependent-wife", cat: "civil",
    name: L("إفادة للزوجة المعيلة", "Dependent-wife certificate"),
    desc: L("استخراج الإفادة اللازمة للزوجة المعيلة لاستخدامها في الضمان أو جهة العمل.", "Obtain the dependent-wife certificate for social security or employer use."),
    docs: [L("إخراج قيد عائلي", "Family civil extract"), L("صورة عن هوية الزوجين", "Copies of both spouses' IDs")],
    fields: [F.fullNameOwner, { id: "entity", type: "text", label: L("الجهة المطلوبة لها", "Requesting entity"), placeholder: L("مثال: الضمان الاجتماعي", "e.g. Social Security") }],
  },
  {
    id: "child-travel", cat: "civil",
    name: L("إذن بالسفر للابن", "Travel permission for a minor"),
    desc: L("تحضير إذن السفر الرسمي للقاصر ومتابعته لدى المراجع المختصة.", "Prepare and process the official travel permission for a minor."),
    docs: [
      L("إخراج قيد عائلي", "Family civil extract"),
      L("هوية الوالد والوالدة", "Both parents' IDs"),
      L("رقم الهاتف وعنوان السكن", "Phone number and home address"),
      L("هوية أو جواز سفر القاصر", "Minor's ID or passport"),
    ],
    fields: [{ id: "child", type: "text", label: L("اسم القاصر", "Minor's name"), required: true }, { id: "destination", type: "text", label: L("بلد السفر", "Destination country") }],
  },
  {
    id: "sect-change", cat: "civil",
    name: L("إبدال مذهب (دار الفتوى)", "Sect change (Dar Al-Fatwa)"),
    desc: L("متابعة معاملة إبدال المذهب لدى دار الفتوى وتسجيلها في دائرة النفوس.", "Process a sect change at Dar Al-Fatwa and register it at the Civil Registry."),
    docs: [L("إخراج قيد عائلي وإفرادي", "Family and individual civil extracts"), L("صورة عن الهوية", "Copy of ID")],
    fields: [F.fullNameOwner, F.registry],
  },

  /* ===== Translation ===== */
  {
    id: "sworn-translation", cat: "translation", popular: true,
    name: L("ترجمة رسمية محلّفة", "Sworn official translation"),
    desc: L("ترجمة محلّفة للمستندات الرسمية والأكاديمية بين العربية والإنجليزية والفرنسية وغيرها.", "Sworn translation of official and academic documents between Arabic, English, French and more."),
    docs: [L("نسخة واضحة عن المستند", "A clear copy of the document")],
    fields: [
      { id: "from", type: "select", label: L("من اللغة", "From"), options: opt(["العربية", "Arabic"], ["الإنجليزية", "English"], ["الفرنسية", "French"], ["أخرى", "Other"]) },
      { id: "to", type: "select", label: L("إلى اللغة", "To"), options: opt(["الإنجليزية", "English"], ["العربية", "Arabic"], ["الفرنسية", "French"], ["أخرى", "Other"]) },
      F.docsCount,
    ],
  },
  {
    id: "translation-attest", cat: "translation",
    name: L("تصديق معاملات الترجمة", "Attestation of translated documents"),
    desc: L("تصديق الترجمات والمستندات لدى الوزارات والسفارات المعنية.", "Attest translations and documents at the relevant ministries and embassies."),
    docs: [L("المستند الأصلي", "Original document"), L("الترجمة المحلّفة", "Sworn translation")],
    fields: [
      { id: "entity", type: "select", label: L("جهة التصديق", "Attesting body"), required: true, options: opt(["وزارة الخارجية", "Ministry of Foreign Affairs"], ["وزارة العدل", "Ministry of Justice"], ["سفارة / قنصلية", "Embassy / Consulate"], ["أكثر من جهة", "Several bodies"]) },
      F.docsCount,
    ],
  },

  /* ===== Real estate & finance ===== */
  {
    id: "inheritance", cat: "property", popular: true,
    name: L("حصر إرث", "Inheritance limitation (Hasr Irth)"),
    desc: L("متابعة معاملة حصر الإرث من التقديم حتى صدور القرار وتسجيله.", "Follow the inheritance limitation process from filing to the final decision and registration."),
    docs: [L("وثيقة وفاة", "Death record"), L("إخراج قيد عائلي للمتوفى", "Family extract of the deceased"), L("هويات الورثة", "Heirs' IDs")],
    fields: [{ id: "deceased", type: "text", label: L("اسم المتوفى", "Name of the deceased"), required: true }, { id: "heirs", type: "number", label: L("عدد الورثة", "Number of heirs"), min: 1 }],
  },
  {
    id: "ownership-transfer", cat: "property",
    name: L("الانتقال (نقل الملكية)", "Ownership transfer"),
    desc: L("نقل ملكية العقار في الدوائر العقارية مع متابعة الرسوم والإفادات اللازمة.", "Transfer property ownership at the land registry including fees and required certificates."),
    docs: [L("سند الملكية", "Title deed"), L("هويات الأطراف", "Parties' IDs"), L("عقد البيع أو الهبة", "Sale or donation contract")],
    fields: [F.propertyNo, { id: "transferType", type: "select", label: L("نوع الانتقال", "Transfer type"), options: opt(["بيع", "Sale"], ["هبة", "Donation"], ["إرث", "Inheritance"]) }],
  },
  {
    id: "built-property", cat: "property",
    name: L("الأملاك المبنية", "Built property tax"),
    desc: L("معاملات ضريبة الأملاك المبنية: تصاريح، كشوفات، وبراءات ذمة.", "Built-property tax procedures: declarations, statements and clearances."),
    fields: [F.propertyNo],
  },
  {
    id: "land-registration", cat: "property",
    name: L("تسجيل أراضٍ وشقق", "Land & apartment registration"),
    desc: L("تسجيل الأراضي والشقق في السجل العقاري واستخراج سند الملكية.", "Register land and apartments at the land registry and obtain the title deed."),
    docs: [L("عقد البيع", "Sale contract"), L("خرائط وإفادات", "Maps and certificates"), L("هويات الأطراف", "Parties' IDs")],
    fields: [{ id: "propType", type: "select", label: L("نوع العقار", "Property type"), options: opt(["أرض", "Land"], ["شقة", "Apartment"], ["محل تجاري", "Shop"]) }, F.propertyNo],
  },
  {
    id: "partition", cat: "property",
    name: L("معاملات فرز", "Property subdivision (Farz)"),
    desc: L("متابعة معاملات فرز العقارات والأقسام لدى الدوائر المختصة.", "Handle subdivision of plots and units at the competent departments."),
    fields: [F.propertyNo, { id: "units", type: "number", label: L("عدد الأقسام", "Number of units"), min: 1 }],
  },
  {
    id: "easement", cat: "property",
    name: L("إفادات إرتفاق وتخطيط", "Easement & zoning certificates"),
    desc: L("استخراج إفادات الارتفاق والتخطيط اللازمة للبناء أو البيع.", "Obtain easement and zoning certificates required for building or selling."),
    fields: [F.propertyNo],
  },
  {
    id: "fees", cat: "property",
    name: L("دفع رسوم مالية وبلدية", "Paying financial & municipal fees"),
    desc: L("ندفع عنك الرسوم المالية والبلدية ونسلّمك الإيصالات الرسمية.", "We pay your financial and municipal fees and hand you the official receipts."),
    fields: [{ id: "feeType", type: "select", label: L("نوع الرسوم", "Fee type"), required: true, options: opt(["رسوم بلدية", "Municipal fees"], ["رسوم مالية", "Financial fees"], ["الاثنان معاً", "Both"]) }, { id: "ref", type: "text", label: L("الرقم المرجعي (إن وُجد)", "Reference number (if any)") }],
  },

  /* ===== Business & labor ===== */
  {
    id: "company-reg", cat: "business", popular: true,
    name: L("تسجيل مؤسسات وشركات", "Company & establishment registration"),
    desc: L("تأسيس وتسجيل المؤسسات الفردية والشركات في السجل التجاري من الألف إلى الياء.", "Set up and register sole establishments and companies at the commercial registry, end to end."),
    docs: [L("هويات الشركاء", "Partners' IDs"), L("اسم تجاري مقترح", "Proposed trade name"), L("عنوان المركز", "Registered address")],
    fields: [
      { id: "entityType", type: "select", label: L("الشكل القانوني", "Legal form"), required: true, options: opt(["مؤسسة فردية", "Sole establishment"], ["شركة محدودة المسؤولية (ش.م.م)", "Limited liability (SARL)"], ["شركة مساهمة (ش.م.ل)", "Joint-stock (SAL)"], ["غير محدد بعد", "Not decided yet"]) },
      { id: "activity", type: "text", label: L("نشاط الشركة", "Business activity") },
    ],
  },
  {
    id: "trademark", cat: "business",
    name: L("تسجيل علامات تجارية", "Trademark registration"),
    desc: L("تسجيل وحماية علامتك التجارية لدى وزارة الاقتصاد.", "Register and protect your trademark at the Ministry of Economy."),
    docs: [L("شعار العلامة", "Brand logo"), L("هوية صاحب العلامة أو سجل الشركة", "Owner ID or company registry")],
    fields: [{ id: "brand", type: "text", label: L("اسم العلامة", "Brand name"), required: true }, { id: "activity", type: "text", label: L("مجال النشاط", "Field of activity") }],
  },
  {
    id: "work-permits", cat: "business",
    name: L("إقامات وإجازات عمل", "Residency & work permits"),
    desc: L("معاملات وزارة العمل: إجازات عمل جديدة، تجديد، وإقامات.", "Ministry of Labor procedures: new work permits, renewals and residency."),
    docs: [L("جواز سفر العامل", "Worker's passport"), L("عقد العمل", "Work contract"), L("مستندات صاحب العمل", "Employer documents")],
    fields: [{ id: "reqType", type: "select", label: L("نوع الطلب", "Request type"), required: true, options: opt(["إجازة عمل جديدة", "New work permit"], ["تجديد", "Renewal"], ["إقامة", "Residency"]) }, { id: "nationality", type: "text", label: L("جنسية العامل", "Worker's nationality") }],
  },

  /* ===== Vehicles & appointments ===== */
  {
    id: "car-registration", cat: "general",
    name: L("تسجيل سيارات", "Vehicle registration"),
    desc: L("تسجيل السيارات ونقل ملكيتها ومتابعة المعاملات لدى هيئة إدارة السير.", "Register vehicles, transfer ownership and follow up at the traffic authority."),
    docs: [L("دفتر السيارة", "Vehicle logbook"), L("هوية المالك", "Owner's ID"), L("عقد البيع (عند النقل)", "Sale contract (for transfer)")],
    fields: [{ id: "reqType", type: "select", label: L("نوع المعاملة", "Transaction"), required: true, options: opt(["تسجيل جديد", "New registration"], ["نقل ملكية", "Ownership transfer"], ["معاملة أخرى", "Other"]) }, { id: "plate", type: "text", label: L("رقم اللوحة (إن وُجد)", "Plate number (if any)") }],
  },
  {
    id: "license-renewal", cat: "general",
    name: L("تجديد دفتر السوق", "Driving licence renewal"),
    desc: L("نجدّد دفتر السوق ونجهّز الأوراق لدى هيئة إدارة السير حتى الاستلام.", "We renew the driving licence and prepare the papers at the traffic authority until it is ready."),
    docs: [
      L("الدفتر الأصلي", "Original licence booklet"),
      L("سجل عدلي", "Criminal record"),
      L("ورقة الطبيب", "Medical certificate"),
      L("صورة عن الهوية", "Copy of ID"),
      L("صورتان شمسيتان", "Two passport photos"),
    ],
    fields: [F.fullNameOwner],
  },
  {
    id: "platform-booking", cat: "general",
    name: L("حجز مواعيد على المنصّات", "Online platform appointments"),
    desc: L("نحجز لك المواعيد على المنصّات الرسمية الإلكترونية ونرسل لك التأكيد.", "We book appointments on official online platforms and send you the confirmation."),
    fields: [{ id: "entity", type: "text", label: L("الجهة المطلوب الحجز لديها", "Entity to book with"), required: true, placeholder: L("مثال: الأمن العام", "e.g. General Security") }, { id: "date", type: "date", label: L("التاريخ المفضّل", "Preferred date") }],
  },

  /* ===== Electricity ===== */
  {
    id: "meter-request", cat: "electricity", popular: true,
    name: L("تقديم طلب ساعة", "New meter application"),
    desc: L("تقديم طلب ساعة كهرباء جديدة ومتابعته حتى التركيب.", "Apply for a new electricity meter and follow up until installation."),
    docs: [L("سند ملكية أو عقد إيجار", "Title deed or lease"), L("صورة عن الهوية", "Copy of ID"), L("إفادة سكن أو رخصة بناء", "Residence certificate or building permit")],
    fields: [{ id: "usage", type: "select", label: L("نوع الاشتراك", "Subscription type"), required: true, options: opt(["سكني", "Residential"], ["تجاري", "Commercial"]) }, { id: "location", type: "text", label: L("عنوان العقار", "Property address"), required: true }],
  },
  {
    id: "meter-cancel", cat: "electricity",
    name: L("إلغاء ساعة", "Meter cancellation"),
    desc: L("إلغاء اشتراك الكهرباء وتسوية الحساب النهائي.", "Cancel an electricity subscription and settle the final account."),
    fields: [F.subscription],
  },
  {
    id: "bills-statement", cat: "electricity",
    name: L("كشف حساب بالفواتير المكسورة", "Statement of unpaid bills"),
    desc: L("تأمين كشف حساب مفصّل بالفواتير غير المسدّدة.", "Obtain a detailed statement of outstanding bills."),
    fields: [F.subscription],
  },
  {
    id: "clearance", cat: "electricity",
    name: L("براءة ذمة من شركة الكهرباء", "Electricity clearance certificate"),
    desc: L("استخراج براءة ذمة لاستخدامها في البيع أو الإيجار أو المعاملات الرسمية.", "Obtain a clearance certificate for sale, lease or official procedures."),
    fields: [F.subscription],
  },
  {
    id: "arrears", cat: "electricity",
    name: L("دفع المتأخرات", "Paying arrears"),
    desc: L("تسديد الفواتير المتأخرة ونسلّمك الإيصالات.", "Settle overdue bills and receive the receipts."),
    fields: [F.subscription],
  },

  /* ===== Students ===== */
  {
    id: "student-registration", cat: "students", popular: true,
    name: L("تسجيل طلاب", "Student registration"),
    desc: L("مساعدة كاملة في التسجيل في الجامعات والمدارس داخل لبنان وخارجه.", "Full support with university and school registration in Lebanon and abroad."),
    docs: [L("الشهادات وكشوف العلامات", "Certificates and transcripts"), L("جواز السفر", "Passport"), L("صور شمسية", "Photos")],
    fields: [
      { id: "level", type: "select", label: L("المرحلة", "Level"), required: true, options: opt(["مدرسة", "School"], ["إجازة جامعية", "Bachelor's"], ["ماجستير / دكتوراه", "Master's / PhD"]) },
      { id: "where", type: "select", label: L("مكان الدراسة", "Study location"), options: opt(["داخل لبنان", "In Lebanon"], ["خارج لبنان", "Abroad"]) },
      { id: "major", type: "text", label: L("الاختصاص المطلوب", "Desired major") },
    ],
  },
  {
    id: "certificate-attest", cat: "students",
    name: L("تصديق شهادات", "Certificate attestation"),
    desc: L("تصديق الشهادات المدرسية والجامعية لدى الوزارات والسفارات.", "Attest school and university certificates at ministries and embassies."),
    docs: [L("الشهادة الأصلية", "Original certificate"), L("كشف العلامات", "Transcript")],
    fields: [
      { id: "certType", type: "select", label: L("نوع الشهادة", "Certificate type"), options: opt(["شهادة رسمية (بريفيه/ثانوية)", "Official (Brevet/Baccalaureate)"], ["شهادة جامعية", "University degree"], ["أخرى", "Other"]) },
      { id: "entity", type: "select", label: L("جهة التصديق", "Attesting body"), options: opt(["وزارة التربية", "Ministry of Education"], ["وزارة الخارجية", "Ministry of Foreign Affairs"], ["سفارة", "Embassy"], ["كامل التسلسل", "Full chain"]) },
    ],
  },
  {
    id: "research-print", cat: "students",
    name: L("ترجمة وطباعة أبحاث", "Research translation & printing"),
    desc: L("ترجمة وتنسيق وطباعة الأبحاث والمشاريع الجامعية بجودة عالية.", "Translate, format and print research papers and university projects."),
    fields: [
      { id: "serviceType", type: "select", label: L("الخدمة", "Service"), required: true, options: opt(["ترجمة", "Translation"], ["طباعة وتجليد", "Printing & binding"], ["ترجمة وطباعة", "Both"]) },
      { id: "pages", type: "number", label: L("عدد الصفحات التقريبي", "Approx. pages"), min: 1 },
      { id: "deadline", type: "date", label: L("موعد التسليم", "Deadline") },
    ],
  },

  /* ===== Travel ===== */
  {
    id: "flights", cat: "travel", popular: true,
    name: L("حجز تذاكر طيران", "Flight booking"),
    desc: L("أفضل الأسعار على تذاكر الطيران إلى كل الوجهات مع متابعة شخصية.", "Great fares to every destination with personal follow-up."),
    fields: [
      { id: "fromCity", type: "text", label: L("من", "From"), required: true, placeholder: L("بيروت", "Beirut") },
      { id: "toCity", type: "text", label: L("إلى", "To"), required: true },
      { id: "depart", type: "date", label: L("تاريخ الذهاب", "Departure") },
      { id: "return", type: "date", label: L("تاريخ العودة", "Return") },
      { id: "travelers", type: "number", label: L("عدد المسافرين", "Travelers"), min: 1, value: 1 },
    ],
  },
  {
    id: "visa", cat: "travel",
    name: L("معاملات التأشيرات", "Visa processing"),
    desc: L("تجهيز ملف التأشيرة وحجز موعد السفارة ومتابعة الطلب.", "Prepare the visa file, book the embassy appointment and follow up."),
    docs: [L("جواز سفر ساري المفعول", "Valid passport"), L("صور شمسية", "Photos"), L("كشف حساب مصرفي (حسب البلد)", "Bank statement (depending on country)")],
    fields: [{ id: "country", type: "text", label: L("البلد", "Country"), required: true }, { id: "visaType", type: "select", label: L("نوع التأشيرة", "Visa type"), options: opt(["سياحة", "Tourism"], ["دراسة", "Study"], ["عمل", "Work"], ["زيارة عائلية", "Family visit"]) }],
  },
  {
    id: "hotels", cat: "travel",
    name: L("حجز فنادق", "Hotel booking"),
    desc: L("حجوزات فنادق مختارة تناسب ميزانيتك ورحلتك.", "Hand-picked hotel bookings that fit your trip and budget."),
    fields: [{ id: "city", type: "text", label: L("المدينة", "City"), required: true }, { id: "checkin", type: "date", label: L("تاريخ الوصول", "Check-in") }, { id: "nights", type: "number", label: L("عدد الليالي", "Nights"), min: 1 }],
  },
];
