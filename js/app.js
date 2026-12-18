/* =========================================================
   Iskandarani demo — UI logic (no backend)
   ========================================================= */
(() => {
  const CATS = window.ISK_CATEGORIES;
  const SERVICES = window.ISK_SERVICES;
  const WA = window.ISK_WHATSAPP;

  /* ---------------- UI strings ---------------- */
  const UI = {
    ar: {
      "nav.services": "الخدمات", "nav.how": "كيف نعمل", "nav.why": "لماذا نحن", "nav.faq": "أسئلة شائعة", "nav.contact": "تواصل معنا", "nav.myRequests": "طلباتي",
      "hero.dream": "احلم", "hero.plan": "خطّط", "hero.achieve": "حقّق",
      "hero.title": "معاملاتك الرسمية، دراستك وسفرك<br><span>في مكان واحد</span>",
      "hero.lead": "من إخراج القيد وجواز السفر إلى تسجيل الشركات، خدمات الكهرباء، الترجمة وتسجيل الطلاب. اختر الخدمة، املأ بياناتك، وأكمل طلبك معنا مباشرةً عبر واتساب.",
      "hero.searchPh": "ابحث عن خدمة… مثال: جواز سفر، براءة ذمة", "hero.searchBtn": "ابحث",
      "hero.statServices": "خدمة متاحة", "hero.statCats": "أقسام رئيسية", "hero.statWa": "متابعة مباشرة عبر واتساب",
      "hero.fc1": "متابعة حتى الإنجاز", "hero.fc2": "سرّية تامة لمستنداتك",
      "hero.popular": "الأكثر طلباً:",
      "cats.kicker": "أقسام الخدمات", "cats.title": "كل ما تحتاجه من معاملات، منظّم وواضح",
      "services.kicker": "دليل الخدمات", "services.title": "اختر خدمتك وابدأ طلبك",
      "services.sub": "اضغط على أي خدمة لمعرفة التفاصيل والمستندات المطلوبة، ثم أضفها إلى طلباتك.",
      "services.searchPh": "ابحث في الخدمات…", "services.all": "الكل", "services.empty": "لا توجد خدمات مطابقة لبحثك. جرّب كلمة أخرى أو تواصل معنا مباشرةً.",
      "services.details": "التفاصيل والطلب", "services.count": "خدمات", "services.popular": "الأكثر طلباً", "services.added": "مُضافة",
      "how.kicker": "كيف نعمل", "how.title": "أربع خطوات بسيطة… ونحن نتولّى الباقي",
      "how.s1t": "اختر الخدمة", "how.s1d": "تصفّح الأقسام أو ابحث عن المعاملة التي تحتاجها.",
      "how.s2t": "املأ التفاصيل", "how.s2d": "أدخل المعلومات الأساسية واطّلع على المستندات المطلوبة.",
      "how.s3t": "أرسل عبر واتساب", "how.s3d": "يصلنا طلبك منظّماً على واتساب ونتواصل معك فوراً.",
      "how.s4t": "استلم معاملتك", "how.s4d": "نتابع كل خطوة حتى تستلم معاملتك منجزة.",
      "why.kicker": "لماذا إسكندراني", "why.title": "نوفّر عليك الوقت والتنقّل بين الدوائر",
      "why.sub": "خبرة طويلة في المعاملات الرسمية، الترجمة، الخدمات الطلابية والسفر، مع متابعة شخصية من أول اتصال حتى الاستلام.",
      "why.cta": "ابدأ طلبك الآن",
      "why.f1t": "متابعة شخصية", "why.f1d": "شخص واحد يتابع معاملتك ويطلعك على كل جديد.",
      "why.f2t": "سرّية وأمان", "why.f2d": "نتعامل مع مستنداتك الشخصية بأعلى درجات الحرص.",
      "why.f3t": "سرعة في الإنجاز", "why.f3d": "معرفة دقيقة بالإجراءات تختصر الوقت والجهد.",
      "why.f4t": "خدمة داخل لبنان وخارجه", "why.f4d": "نخدم المقيمين والمغتربين وننجز معاملاتهم عن بُعد.",
      "faq.kicker": "أسئلة شائعة", "faq.title": "أسئلة شائعة عن المعاملات والسفر",
      "faqGroups": [
        {
          title: "أسئلة عن الخدمات والمعاملات",
          items: [
            ["ما هي الخدمات التي يقدمها المكتب؟", "نقدّم معاملات الأحوال الشخصية والنفوس، الترجمة والتصديق، العقارات والمالية، تسجيل الشركات ووزارة العمل، السيارات والمواعيد، خدمات الكهرباء، الخدمات الطلابية، والسفر من تذاكر طيران وتأشيرات وحجوزات فنادق. كل خدمة موضّحة في دليل الخدمات مع المستندات المطلوبة."],
            ["هل يمكن إنجاز المعاملات أونلاين؟", "نعم في معظم المعاملات. تختار الخدمة من الموقع، تملأ البيانات، وترسل الطلب عبر واتساب مع المستندات أو تفويض عند الحاجة، من دون حضور شخصي. إذا اشترطت الجهة الرسمية موعداً، نحجزه ونتابعه عنك."],
            ["كم تستغرق مدة إنجاز المعاملة؟", "تختلف المدة حسب نوع المعاملة والجهة المختصة. بعد استلام طلبك على واتساب نرسل لك المدة المتوقعة قبل أن نبدأ."],
            ["هل تختلف مدة الإنجاز حسب نوع المعاملة؟", "نعم. إخراج القيد أو جواز السفر لا يأخذ وقت تسجيل شركة أو حصر إرث أو ملف تأشيرة. نعطيك تقديراً خاصاً بطلبك قبل البدء."],
            ["هل يمكن متابعة أكثر من معاملة في الوقت نفسه؟", "نعم. أضف كل الخدمات إلى «طلباتي» وأرسلها في رسالة واحدة. نتابع كل معاملة على حدة في الوقت نفسه."],
            ["هل يمكن إرسال المستندات عبر الواتساب؟", "نعم. بعد تسجيل الطلب أرسل صوراً واضحة أو ملفاً ممسوحاً عن المستندات المطلوبة عبر واتساب."],
          ],
        },
        {
          title: "أسئلة عن الأسعار والدفع",
          items: [
            ["هل الأسعار ثابتة أم تختلف حسب نوع الخدمة؟", "الكلفة تختلف حسب نوع الخدمة وما يحتاجه الملف. نراجع طلبك ونرسل لك السعر قبل البدء، ولا نبدأ إلا بعد موافقتك."],
            ["هل توجد رسوم إضافية غير تكلفة الخدمة؟", "إذا كانت المعاملة تحتاج رسوماً رسمية، مثل الطوابع أو رسوم وزارة أو بلدية، نوضحها لك منفصلة عن أتعاب المكتب قبل الموافقة."],
            ["ما هي طرق الدفع المتاحة؟", "نتفق على طريقة الدفع معك عبر واتساب عند تأكيد الكلفة، وقبل البدء بالعمل."],
            ["هل يجب دفع المبلغ مسبقاً أم بعد إنجاز المعاملة؟", "نحدد ذلك معك عند تأكيد الطلب، بحسب نوع المعاملة والرسوم الرسمية. لا نبدأ أي عمل قبل الاتفاق على الكلفة وموعد الدفع."],
          ],
        },
        {
          title: "أسئلة عن المستندات والمتابعة",
          items: [
            ["كيف أعرف ما هي الأوراق المطلوبة لكل معاملة؟", "افتح الخدمة في الموقع وستجد قائمة المستندات المطلوبة عادةً. إذا لزم مستند إضافي نبلغك عبر واتساب قبل المتابعة."],
            ["ماذا يحدث إذا كانت المستندات غير مكتملة؟", "لا نقدّم المعاملة ناقصة. نبلغك بما ينقص ونستكمل الملف معك، ثم نتابع الإجراء."],
            ["كيف يمكنني متابعة حالة معاملتي؟", "الشخص الذي يتابع ملفك يراسلك على واتساب عند كل مرحلة، من استلام الطلب حتى جهوز المعاملة."],
            ["هل يتم إبلاغي عند الانتهاء من المعاملة؟", "نعم. نتواصل معك فور جهوز المعاملة ونتفق على الاستلام من المكتب أو التوصيل."],
            ["هل يمكن استلام المستندات عن طريق التوصيل؟", "نعم. عند إرسال الطلب اختر «توصيل» أو «من المكتب»، ونتفق على التفاصيل معك عبر واتساب."],
          ],
        },
        {
          title: "أسئلة عن السفر والتأشيرات",
          items: [
            ["هل يساعد المكتب في تقديم طلبات التأشيرات؟", "نعم. نجهّز ملف التأشيرة، نحجز موعد السفارة أو القنصلية، ونتابع الطلب حتى صدور النتيجة."],
            ["هل يضمن المكتب الحصول على الفيزا؟", "لا. قرار التأشيرة يعود للسفارة أو القنصلية، ولا يمكن لأي مكتب ضمان القبول. نحن نجهّز ملفاً مكتملاً ونتابع الموعد."],
            ["هل يمكن حجز تذاكر الطيران من خلال المكتب؟", "نعم. حجز تذاكر الطيران من خدمات السفر لدينا. أرسل مدينة المغادرة والوصول، التواريخ، وعدد المسافرين عبر واتساب."],
            ["هل يمكن تعديل أو إلغاء حجز تذكرة الطيران؟", "التعديل أو الإلغاء يتم حسب شروط التذكرة وشركة الطيران. نراجع الخيارات والرسوم معك قبل تنفيذ أي تغيير."],
            ["هل يساعد المكتب في تأمين السفر؟", "عند حجز الرحلة يمكننا مساعدتك في ترتيب تأمين سفر يناسب وجهتك. أرسل تفاصيل السفر عبر واتساب لنؤكد لك الإمكانية قبل أي التزام."],
          ],
        },
      ],
      "contact.kicker": "تواصل معنا", "contact.title": "عندك معاملة؟ نحن جاهزون",
      "contact.sub": "راسلنا على واتساب لأي استفسار أو خدمة غير مذكورة في القائمة.",
      "contact.wa": "راسلنا على واتساب", "contact.browse": "تصفّح الخدمات",
      "contact.address": "شارع 42، المصيطبة، بيروت", "contact.hours": "الإثنين – السبت، 9:00 – 17:00",
      "contact.mapTitle": "موقع إسكندراني على خرائط غوغل",
      "footer.about": "خدمات السفر، الترجمة، المعاملات الرسمية والخدمات الطلابية. نحوّل أحلامك إلى خطة، والخطة إلى إنجاز.",
      "footer.services": "الأقسام", "footer.links": "روابط", "footer.privacy": "سياسة الخصوصية", "footer.rights": "جميع الحقوق محفوظة.",
      "modal.docs": "المستندات المطلوبة عادةً", "modal.details": "تفاصيل الطلب", "modal.notes": "ملاحظات إضافية",
      "modal.notesPh": "أي معلومة تساعدنا في معاملتك…", "modal.add": "أضف إلى طلباتي", "modal.orderNow": "اطلب الآن", "modal.update": "حفظ التعديلات",
      "modal.required": "هذا الحقل مطلوب",
      "co.title": "طلباتي", "co.step1": "الخدمات", "co.step2": "بياناتك", "co.step3": "المراجعة",
      "co.empty": "لم تضف أي خدمة بعد.", "co.browse": "تصفّح الخدمات",
      "co.name": "الاسم الكامل", "co.phone": "رقم الهاتف", "co.email": "البريد الإلكتروني",
      "co.address": "المنطقة / العنوان", "co.addressPh": "مثال: بيروت – الحمرا",
      "co.delivery": "طريقة الاستلام", "co.pickup": "من المكتب", "co.deliver": "توصيل",
      "co.contactPref": "طريقة التواصل المفضّلة", "co.call": "اتصال", "co.notes": "ملاحظات عامة",
      "co.next": "متابعة", "co.back": "رجوع", "co.send": "إرسال عبر واتساب",
      "co.reviewHint": "هذه هي الرسالة التي ستُرسل إلى إسكندراني على واتساب. يمكنك تعديلها في واتساب قبل الإرسال.",
      "co.business": "حساب أعمال",
      "co.doneTitle": "تم تجهيز طلبك!", "co.doneText": "فتحنا لك واتساب مع رسالة الطلب. اضغط «إرسال» هناك وسيتواصل معك فريقنا لإكمال المعاملة.",
      "co.doneBtn": "تم", "co.edit": "تعديل", "co.remove": "حذف",
      "toast.added": "تمت إضافة الخدمة إلى طلباتي", "toast.updated": "تم حفظ التعديلات", "toast.removed": "تم حذف الخدمة",
      "toast.fix": "يرجى تعبئة الحقول المطلوبة",
      "wa.hello": "مرحباً إسكندراني 👋", "wa.intro": "أودّ طلب الخدمات التالية:", "wa.customer": "بيانات مقدّم الطلب",
      "wa.name": "الاسم", "wa.phone": "الهاتف", "wa.email": "البريد", "wa.address": "العنوان", "wa.delivery": "الاستلام", "wa.contact": "التواصل", "wa.notes": "ملاحظات", "wa.ref": "رقم الطلب",
      "wa.general": "مرحباً إسكندراني 👋 أودّ الاستفسار عن خدماتكم.",
    },
    en: {
      "nav.services": "Services", "nav.how": "How it works", "nav.why": "Why us", "nav.faq": "FAQ", "nav.contact": "Contact", "nav.myRequests": "My requests",
      "hero.dream": "Dream", "hero.plan": "Plan", "hero.achieve": "Achieve",
      "hero.title": "Your paperwork, studies & travel<br><span>all in one place</span>",
      "hero.lead": "From civil extracts and passports to company registration, electricity services, translation and student enrolment. Pick a service, add your details and finalize directly with us on WhatsApp.",
      "hero.searchPh": "Search a service… e.g. passport, clearance", "hero.searchBtn": "Search",
      "hero.statServices": "services available", "hero.statCats": "main categories", "hero.statWa": "direct follow-up on WhatsApp",
      "hero.fc1": "Followed through to completion", "hero.fc2": "Your documents kept confidential",
      "hero.popular": "Popular:",
      "cats.kicker": "Service categories", "cats.title": "Every procedure you need, clearly organized",
      "services.kicker": "Service directory", "services.title": "Choose a service and start your request",
      "services.sub": "Tap any service to see details and required documents, then add it to your requests.",
      "services.searchPh": "Search services…", "services.all": "All", "services.empty": "No services match your search. Try another word or contact us directly.",
      "services.details": "Details & request", "services.count": "services", "services.popular": "Popular", "services.added": "Added",
      "how.kicker": "How it works", "how.title": "Four simple steps… we handle the rest",
      "how.s1t": "Pick a service", "how.s1d": "Browse the categories or search for the procedure you need.",
      "how.s2t": "Fill in the details", "how.s2d": "Enter the basics and see which documents are required.",
      "how.s3t": "Send on WhatsApp", "how.s3d": "Your request reaches us neatly on WhatsApp and we reply right away.",
      "how.s4t": "Receive it done", "how.s4d": "We follow every step until your paperwork is complete.",
      "why.kicker": "Why Iskandarani", "why.title": "We save you time and trips between offices",
      "why.sub": "Long experience with official procedures, translation, student services and travel, with personal follow-up from the first message to delivery.",
      "why.cta": "Start your request",
      "why.f1t": "Personal follow-up", "why.f1d": "One person handles your file and keeps you updated.",
      "why.f2t": "Confidential & secure", "why.f2d": "Your personal documents are handled with the utmost care.",
      "why.f3t": "Fast turnaround", "why.f3d": "Precise knowledge of procedures saves time and effort.",
      "why.f4t": "In Lebanon & abroad", "why.f4d": "We serve residents and expats and process their files remotely.",
      "faq.kicker": "FAQ", "faq.title": "Frequently asked questions",
      "faqGroups": [
        {
          title: "Services and procedures",
          items: [
            ["What services does the office provide?", "Civil registry and personal status, translation and attestation, real estate and finance, company registration and labor permits, vehicles and official appointments, electricity services, student services, and travel: flights, visas and hotels. Each service is listed with the documents usually required."],
            ["Can procedures be completed online?", "Yes, for most procedures. Choose the service on the site, fill in the details, and send the request on WhatsApp with the documents or an authorization when needed, without coming in. If an authority requires an appointment, we book it and follow it for you."],
            ["How long does a procedure take?", "It depends on the procedure and the authority handling it. After we receive your request on WhatsApp, we send you the expected time before we start."],
            ["Does the time differ by type of procedure?", "Yes. A civil extract or a passport does not take as long as a company registration, an inheritance file or a visa. You get an estimate for your own request before we start."],
            ["Can more than one procedure be followed at the same time?", "Yes. Add every service to “My requests” and send them in one message. We follow each procedure separately, at the same time."],
            ["Can documents be sent on WhatsApp?", "Yes. After you submit the request, send clear photos or a scan of the required documents on WhatsApp."],
          ],
        },
        {
          title: "Prices and payment",
          items: [
            ["Are prices fixed, or do they change by service?", "The cost depends on the service and what the file needs. We review your request and send the price before starting, and we do not start until you agree."],
            ["Are there fees besides the service cost?", "If the procedure needs official fees, such as stamps or ministry or municipal charges, we list them separately from the office fee before you approve."],
            ["What payment methods are available?", "We agree on the payment method with you on WhatsApp when the cost is confirmed, and before any work starts."],
            ["Is payment required in advance or after the procedure is done?", "We confirm that with you when the request is accepted, depending on the procedure and the official fees. No work starts before the cost and the payment timing are agreed."],
          ],
        },
        {
          title: "Documents and follow-up",
          items: [
            ["How do I know which papers each procedure needs?", "Open the service on the site and you will see the documents usually required. If something extra is needed, we tell you on WhatsApp before going further."],
            ["What happens if the documents are incomplete?", "We do not file an incomplete procedure. We tell you what is missing, complete the file with you, then continue."],
            ["How can I follow the status of my procedure?", "The person handling your file messages you on WhatsApp at each stage, from receiving the request until it is ready."],
            ["Will I be told when the procedure is finished?", "Yes. We contact you as soon as it is ready and arrange office pickup or delivery."],
            ["Can I receive the documents by delivery?", "Yes. When you send the request, choose “Delivery” or “Office pickup”, and we confirm the details with you on WhatsApp."],
          ],
        },
        {
          title: "Travel and visas",
          items: [
            ["Does the office help with visa applications?", "Yes. We prepare the visa file, book the embassy or consulate appointment, and follow the application until there is a result."],
            ["Does the office guarantee the visa?", "No. The embassy or consulate decides, and no office can guarantee approval. We prepare a complete file and follow the appointment."],
            ["Can flight tickets be booked through the office?", "Yes. Flight booking is one of our travel services. Send the departure and arrival cities, the dates, and the number of travelers on WhatsApp."],
            ["Can a flight booking be changed or cancelled?", "Changes and cancellations follow the ticket rules and the airline. We check the options and any fees with you before making a change."],
            ["Does the office help with travel insurance?", "When you book a trip we can help arrange travel insurance that fits your destination. Send the trip details on WhatsApp and we will confirm what is possible before you commit."],
          ],
        },
      ],
      "contact.kicker": "Contact us", "contact.title": "Have a procedure? We're ready",
      "contact.sub": "Message us on WhatsApp for any question or a service not listed here.",
      "contact.wa": "Chat on WhatsApp", "contact.browse": "Browse services",
      "contact.address": "Street 42, Mousaitbeh, Beirut", "contact.hours": "Mon – Sat, 9:00 – 17:00",
      "contact.mapTitle": "Iskandarani on Google Maps",
      "footer.about": "Travel, translation, official processing and student services. Turning your dreams into a plan, and the plan into achievement.",
      "footer.services": "Categories", "footer.links": "Links", "footer.privacy": "Privacy policy", "footer.rights": "All rights reserved.",
      "modal.docs": "Documents usually required", "modal.details": "Request details", "modal.notes": "Additional notes",
      "modal.notesPh": "Anything that helps us with your request…", "modal.add": "Add to my requests", "modal.orderNow": "Request now", "modal.update": "Save changes",
      "modal.required": "This field is required",
      "co.title": "My requests", "co.step1": "Services", "co.step2": "Your details", "co.step3": "Review",
      "co.empty": "You haven't added any service yet.", "co.browse": "Browse services",
      "co.name": "Full name", "co.phone": "Phone number", "co.email": "Email",
      "co.address": "Area / address", "co.addressPh": "e.g. Beirut – Hamra",
      "co.delivery": "Delivery method", "co.pickup": "Office pickup", "co.deliver": "Delivery",
      "co.contactPref": "Preferred contact", "co.call": "Phone call", "co.notes": "General notes",
      "co.next": "Continue", "co.back": "Back", "co.send": "Send on WhatsApp",
      "co.reviewHint": "This is the message that will be sent to Iskandarani on WhatsApp. You can still edit it in WhatsApp before sending.",
      "co.business": "Business account",
      "co.doneTitle": "Your request is ready!", "co.doneText": "We opened WhatsApp with your request. Tap “Send” there and our team will contact you to complete it.",
      "co.doneBtn": "Done", "co.edit": "Edit", "co.remove": "Remove",
      "toast.added": "Service added to your requests", "toast.updated": "Changes saved", "toast.removed": "Service removed",
      "toast.fix": "Please fill in the required fields",
      "wa.hello": "Hello Iskandarani 👋", "wa.intro": "I'd like to request the following services:", "wa.customer": "Applicant details",
      "wa.name": "Name", "wa.phone": "Phone", "wa.email": "Email", "wa.address": "Address", "wa.delivery": "Delivery", "wa.contact": "Contact via", "wa.notes": "Notes", "wa.ref": "Request ref",
      "wa.general": "Hello Iskandarani 👋 I'd like to ask about your services.",
    },
  };

  /* ---------------- State ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") === "en" ? "en" : params.get("lang") === "ar" ? "ar" : store.get("isk.lang", "ar");
  let basket = store.get("isk.basket", []); // [{uid, serviceId, values:{}, notes}]
  let activeCat = "all";
  let query = "";
  let editingUid = null;
  let currentService = null;
  let coStep = 1;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const t = (k) => UI[lang][k] ?? k;
  const tx = (o) => (o ? o[lang] : "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id, cls = "ic") => `<svg class="${cls}"><use href="#i-${id}"/></svg>`;
  const catById = (id) => CATS.find((c) => c.id === id);
  const svcById = (id) => SERVICES.find((s) => s.id === id);
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

  /* ---------------- i18n ---------------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar"
      ? "إسكندراني | سفر، ترجمة، معاملات وخدمات طلابية"
      : "Iskandarani | Travel, Translation, Processing & Student Services";
    $("#langLabel").textContent = lang === "ar" ? "EN" : "عربي";
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $$("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    $$("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    const general = waLink(t("wa.general"));
    $("#contactWa").href = general;
    $("#waFloat").href = general;
    const mapUrl = `https://www.google.com/maps?q=33.886451721191406,35.48838806152344&z=17&hl=${lang}`;
    $("#contactMap").href = mapUrl;
    $("#contactMapFrame").src = `${mapUrl}&output=embed`;
    $("#contactMapFrame").title = t("contact.mapTitle");
    renderAll();
    store.set("isk.lang", lang);
  }

  /* ---------------- Renderers ---------------- */
  function renderCats() {
    $("#catsGrid").innerHTML = CATS.map((c, i) => {
      const n = SERVICES.filter((s) => s.cat === c.id).length;
      return `<button class="cat-card" data-cat="${c.id}" style="--d:${i * 40}ms">
        <span class="cat-icon">${icon(c.icon)}</span>
        <span class="cat-name">${esc(tx(c.name))}</span>
        <span class="cat-blurb">${esc(tx(c.blurb))}</span>
        <span class="cat-count">${n} ${t("services.count")} ${icon("arrow", "ic flip")}</span>
      </button>`;
    }).join("");
    $("#footerCats").innerHTML = CATS.map((c) => `<li><a href="#services" data-cat="${c.id}">${esc(tx(c.name))}</a></li>`).join("");
  }

  function renderChips() {
    const chips = [{ id: "all", name: { ar: t("services.all"), en: t("services.all") } }, ...CATS];
    $("#chips").innerHTML = chips.map((c) => `<button role="tab" class="chip ${activeCat === c.id ? "active" : ""}" data-cat="${c.id}">${c.icon ? icon(c.icon) : ""}${esc(tx(c.name))}</button>`).join("");
  }

  function matches(s) {
    if (!query) return true;
    const q = query.toLowerCase();
    const cat = catById(s.cat);
    return [s.name.ar, s.name.en, s.desc.ar, s.desc.en, cat.name.ar, cat.name.en].some((x) => x.toLowerCase().includes(q));
  }

  function card(s) {
    const cat = catById(s.cat);
    const inBasket = basket.some((b) => b.serviceId === s.id);
    return `<article class="svc-card" data-svc="${s.id}" tabindex="0">
      <div class="svc-top">
        <span class="svc-icon">${icon(cat.icon)}</span>
        ${s.popular ? `<span class="pill gold">${icon("star")}${t("services.popular")}</span>` : ""}
        ${inBasket ? `<span class="pill green">${icon("check")}${t("services.added")}</span>` : ""}
      </div>
      <h3>${esc(tx(s.name))}</h3>
      <p>${esc(tx(s.desc))}</p>
      <span class="svc-link">${t("services.details")} ${icon("arrow", "ic flip")}</span>
    </article>`;
  }

  function renderServices() {
    const list = SERVICES.filter((s) => (activeCat === "all" || s.cat === activeCat) && matches(s));
    $("#noResults").hidden = list.length > 0;
    const wrap = $("#servicesWrap");
    if (activeCat === "all" && !query) {
      wrap.innerHTML = CATS.map((c) => {
        const items = list.filter((s) => s.cat === c.id);
        return `<div class="svc-group">
          <div class="group-head"><span class="cat-icon sm">${icon(c.icon)}</span><h3>${esc(tx(c.name))}</h3><span class="group-count">${items.length}</span></div>
          <div class="svc-grid">${items.map(card).join("")}</div>
        </div>`;
      }).join("");
    } else {
      wrap.innerHTML = `<div class="svc-grid">${list.map(card).join("")}</div>`;
    }
  }

  function renderHeroTags() {
    const pop = SERVICES.filter((s) => s.popular).slice(0, 5);
    $("#heroTags").innerHTML = `<span>${t("hero.popular")}</span>` + pop.map((s) => `<button data-svc="${s.id}">${esc(tx(s.name))}</button>`).join("");
  }

  function renderFaq() {
    const groups = UI[lang].faqGroups;
    let n = 0;
    $("#faqList").innerHTML = groups.map((g, gi) => `<section class="faq-group" style="--d:${gi * 80}ms">
      <h3>${esc(g.title)}</h3>
      <div class="faq">${g.items.map(([q, a], i) => {
        n += 1;
        return `<details style="--d:${i * 50}ms">
        <summary><span class="faq-n">${String(n).padStart(2, "0")}</span><span class="faq-q">${esc(q)}</span>${icon("chev")}</summary>
        <div class="faq-a"><p>${esc(a)}</p></div>
      </details>`;
      }).join("")}</div>
    </section>`).join("");
    const entity = groups.flatMap((g) => g.items.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })));
    let ld = document.getElementById("faqJsonLd");
    if (!ld) {
      ld = document.createElement("script");
      ld.id = "faqJsonLd";
      ld.type = "application/ld+json";
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: entity,
    });
    observe();
  }

  function renderBadge() {
    const n = basket.length;
    const b = $("#basketCount");
    b.textContent = n;
    b.classList.toggle("show", n > 0);
  }

  function renderAll() {
    renderCats(); renderChips(); renderServices(); renderHeroTags(); renderFaq(); renderBadge();
    $("#statServices").textContent = SERVICES.length;
    if (!$("#serviceOverlay").hidden && currentService) fillModal(currentService, editingUid ? basket.find((b) => b.uid === editingUid) : null, true);
    if (!$("#checkoutOverlay").hidden) renderCheckout();
  }

  /* ---------------- Service modal ---------------- */
  function fieldHtml(f, val) {
    const req = f.required ? " *" : "";
    const label = `<span>${esc(tx(f.label))}${req}</span>`;
    const ph = f.placeholder ? ` placeholder="${esc(tx(f.placeholder))}"` : "";
    let control;
    if (f.type === "select") {
      control = `<select name="${f.id}" ${f.required ? "required" : ""}>${f.options.map((o, i) => `<option value="${i}" ${String(val) === String(i) ? "selected" : ""}>${esc(tx(o))}</option>`).join("")}</select>`;
    } else {
      const v = val ?? f.value ?? "";
      control = `<input name="${f.id}" type="${f.type}" ${f.min != null ? `min="${f.min}"` : ""} value="${esc(v)}"${ph} ${f.required ? "required" : ""} />`;
    }
    return `<label class="field">${label}${control}<small class="err">${t("modal.required")}</small></label>`;
  }

  function fillModal(s, existing, keepValues) {
    const cat = catById(s.cat);
    let values = existing ? existing.values : {};
    let notes = existing ? existing.notes : "";
    if (keepValues) { values = readForm(s); notes = $("#mNotes").value; }
    $("#mIcon").innerHTML = icon(cat.icon);
    $("#mCat").textContent = tx(cat.name);
    $("#mTitle").textContent = tx(s.name);
    $("#mDesc").textContent = tx(s.desc);
    const docs = s.docs || [];
    $("#mDocsWrap").hidden = !docs.length;
    $("#mDocs").innerHTML = docs.map((d) => `<li>${icon("check")}${esc(tx(d))}</li>`).join("");
    $("#mFields").innerHTML = (s.fields || []).map((f) => fieldHtml(f, values[f.id])).join("");
    $("#mNotes").value = notes || "";
    $("#addBtn span").textContent = existing ? t("modal.update") : t("modal.add");
    $("#addBtn").querySelector("use").setAttribute("href", existing ? "#i-check" : "#i-plus");
    $("#orderNowBtn").hidden = !!existing;
  }

  function readForm(s) {
    const out = {};
    (s.fields || []).forEach((f) => {
      const el = $(`#mFields [name="${f.id}"]`);
      if (el) out[f.id] = el.value;
    });
    return out;
  }

  function validateForm(scope) {
    let ok = true;
    $$("[required]", scope).forEach((el) => {
      const bad = !String(el.value).trim();
      el.closest(".field")?.classList.toggle("invalid", bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) toast(t("toast.fix"), "warn");
    return ok;
  }

  function openService(id, uid = null) {
    const s = svcById(id);
    if (!s) return;
    currentService = s;
    editingUid = uid;
    fillModal(s, uid ? basket.find((b) => b.uid === uid) : null);
    openOverlay("#serviceOverlay");
  }

  function saveFromModal() {
    const s = currentService;
    if (!validateForm($("#serviceForm"))) return false;
    const entry = { serviceId: s.id, values: readForm(s), notes: $("#mNotes").value.trim() };
    if (editingUid) {
      Object.assign(basket.find((b) => b.uid === editingUid), entry);
      toast(t("toast.updated"));
    } else {
      basket.push({ uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...entry });
      toast(t("toast.added"));
      bump();
    }
    persist();
    return true;
  }

  /* ---------------- Checkout ---------------- */
  function summarizeValues(s, values) {
    return (s.fields || [])
      .map((f) => {
        const v = values[f.id];
        if (v == null || v === "") return null;
        const shown = f.type === "select" ? tx(f.options[+v]) : v;
        return [tx(f.label), shown];
      })
      .filter(Boolean);
  }

  function renderCheckout() {
    const empty = basket.length === 0;
    $("#coEmpty").hidden = !empty;
    $("#coItems").innerHTML = basket.map((b, i) => {
      const s = svcById(b.serviceId), cat = catById(s.cat);
      const rows = summarizeValues(s, b.values);
      return `<div class="co-item">
        <span class="svc-icon sm">${icon(cat.icon)}</span>
        <div class="co-item-body">
          <small>${i + 1}. ${esc(tx(cat.name))}</small>
          <strong>${esc(tx(s.name))}</strong>
          ${rows.length ? `<ul>${rows.map(([k, v]) => `<li><span>${esc(k)}:</span> ${esc(v)}</li>`).join("")}</ul>` : ""}
          ${b.notes ? `<p class="co-note">“${esc(b.notes)}”</p>` : ""}
        </div>
        <div class="co-item-actions">
          <button type="button" data-edit="${b.uid}" title="${t("co.edit")}">${icon("edit")}</button>
          <button type="button" data-remove="${b.uid}" title="${t("co.remove")}">${icon("trash")}</button>
        </div>
      </div>`;
    }).join("");
    $$("#coSteps span").forEach((el) => {
      const n = +el.dataset.step;
      el.classList.toggle("active", n === coStep);
      el.classList.toggle("done", n < coStep || coStep === 4);
    });
    $$(".co-pane").forEach((p) => (p.hidden = +p.dataset.pane !== coStep));
    $("#coSteps").hidden = coStep === 4;
    $("#drawerFoot").hidden = coStep === 4 || (coStep === 1 && empty);
    $("#coBack").style.visibility = coStep === 1 ? "hidden" : "visible";
    $("#coNextLabel").textContent = coStep === 3 ? t("co.send") : t("co.next");
    $("#coNext").classList.toggle("btn-wa", coStep === 3);
    $("#coNext").classList.toggle("btn-gold", coStep !== 3);
    $("#coNext").querySelector("use").setAttribute("href", coStep === 3 ? "#i-whatsapp" : "#i-arrow");
    $("#coNext svg").classList.toggle("flip", coStep !== 3);
    if (coStep === 3) $("#waPreview").textContent = buildMessage();
  }

  let orderRef = null;
  function buildMessage() {
    orderRef = orderRef || "ISK-" + Math.floor(1000 + Math.random() * 9000);
    const lines = [t("wa.hello"), "", t("wa.intro"), ""];
    basket.forEach((b, i) => {
      const s = svcById(b.serviceId);
      lines.push(`*${i + 1}. ${tx(s.name)}*`);
      summarizeValues(s, b.values).forEach(([k, v]) => lines.push(`   • ${k}: ${v}`));
      if (b.notes) lines.push(`   • ${t("modal.notes")}: ${b.notes}`);
    });
    const c = customer();
    lines.push("", t("wa.customer"));
    lines.push(`${t("wa.name")}: ${c.name}`);
    lines.push(`${t("wa.phone")}: ${c.phone}`);
    if (c.email) lines.push(`${t("wa.email")}: ${c.email}`);
    lines.push(`${t("wa.address")}: ${c.address}`);
    lines.push(`${t("wa.delivery")}: ${c.delivery === "delivery" ? t("co.deliver") : t("co.pickup")}`);
    lines.push(`${t("wa.contact")}: ${c.contact === "call" ? t("co.call") : c.contact === "email" ? t("co.email") : "WhatsApp"}`);
    if (c.notes) lines.push(`${t("wa.notes")}: ${c.notes}`);
    lines.push("", `${t("wa.ref")}: ${orderRef}`);
    return lines.join("\n");
  }

  function customer() {
    return {
      name: $("#cName").value.trim(),
      phone: `${$("#cCode").value} ${$("#cPhone").value.trim()}`,
      email: $("#cEmail").value.trim(),
      address: $("#cAddress").value.trim(),
      delivery: $('input[name="delivery"]:checked').value,
      contact: $('input[name="contact"]:checked').value,
      notes: $("#cNotes").value.trim(),
    };
  }

  function saveCustomer() { store.set("isk.customer", customer()); }
  function loadCustomer() {
    const c = store.get("isk.customer", null);
    if (!c) return;
    $("#cName").value = c.name || "";
    const [code, ...rest] = (c.phone || "").split(" ");
    if (code) $("#cCode").value = code;
    $("#cPhone").value = rest.join(" ");
    $("#cEmail").value = c.email || "";
    $("#cAddress").value = c.address || "";
    $("#cNotes").value = c.notes || "";
    const d = $(`input[name="delivery"][value="${c.delivery}"]`); if (d) d.checked = true;
    const k = $(`input[name="contact"][value="${c.contact}"]`); if (k) k.checked = true;
  }

  function openCheckout(step = 1) {
    coStep = basket.length ? step : 1;
    orderRef = null;
    renderCheckout();
    openOverlay("#checkoutOverlay");
  }

  function nextStep() {
    if (coStep === 1) { coStep = 2; }
    else if (coStep === 2) {
      const form = $("#customerForm");
      if (!validateForm(form)) return;
      const email = $("#cEmail");
      if (email.value && !/^\S+@\S+\.\S+$/.test(email.value)) { email.closest(".field").classList.add("invalid"); email.focus(); return; }
      saveCustomer();
      coStep = 3;
    } else if (coStep === 3) {
      const message = buildMessage();
      saveSubmission(message).catch(() => { /* WhatsApp still opens */ });
      window.open(waLink(message), "_blank", "noopener");
      $("#doneRef").textContent = orderRef;
      coStep = 4;
    }
    renderCheckout();
    $(".drawer-body").scrollTop = 0;
  }

  async function saveSubmission(message) {
    const c = customer();
    const body = {
      ref: orderRef,
      lang,
      customer: c,
      message,
      services: basket.map((b) => {
        const s = svcById(b.serviceId);
        return {
          serviceId: b.serviceId,
          nameAr: s?.name?.ar || b.serviceId,
          nameEn: s?.name?.en || b.serviceId,
          values: b.values || {},
          notes: b.notes || "",
        };
      }),
    };
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("save failed");
  }

  /* ---------------- Overlays ---------------- */
  let lastFocus = null;
  function openOverlay(sel) {
    lastFocus = document.activeElement;
    const o = $(sel);
    o.hidden = false;
    requestAnimationFrame(() => o.classList.add("open"));
    document.body.classList.add("locked");
    setTimeout(() => o.querySelector("input, select, button.close-btn")?.focus({ preventScroll: true }), 250);
  }
  function closeOverlay(o) {
    o.classList.remove("open");
    setTimeout(() => {
      o.hidden = true;
      if ($$(".overlay").every((x) => x.hidden)) document.body.classList.remove("locked");
    }, 250);
    lastFocus?.focus?.({ preventScroll: true });
  }

  /* ---------------- Helpers ---------------- */
  function persist() { store.set("isk.basket", basket); renderBadge(); renderServices(); }
  function bump() { const b = $("#basketBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  let toastTimer;
  function toast(msg, kind = "ok") {
    const el = $("#toast");
    el.innerHTML = `${icon(kind === "warn" ? "x" : "check")}<span>${esc(msg)}</span>`;
    el.className = `toast show ${kind}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = "toast"), 2400);
  }
  function filterTo(cat, scroll = true) {
    activeCat = cat; query = ""; $("#serviceSearch").value = "";
    renderChips(); renderServices();
    if (scroll) $("#services").scrollIntoView({ behavior: "smooth" });
  }

  /* ---------------- Search suggestions (hero) ---------------- */
  function renderSuggest(q) {
    const box = $("#searchSuggest");
    if (!q) { box.hidden = true; return; }
    query = q;
    const list = SERVICES.filter(matches).slice(0, 6);
    query = "";
    box.innerHTML = list.length
      ? list.map((s) => `<button type="button" data-svc="${s.id}">${icon(catById(s.cat).icon)}<span>${esc(tx(s.name))}<small>${esc(tx(catById(s.cat).name))}</small></span></button>`).join("")
      : `<p>${t("services.empty")}</p>`;
    box.hidden = false;
  }

  /* ---------------- Events ---------------- */
  document.addEventListener("click", (e) => {
    const svc = e.target.closest("[data-svc]");
    const cat = e.target.closest("[data-cat]");
    if (e.target.closest("#searchSuggest") && svc) { $("#searchSuggest").hidden = true; openService(svc.dataset.svc); return; }
    if (svc) { openService(svc.dataset.svc); return; }
    if (cat) { e.preventDefault(); filterTo(cat.dataset.cat, !cat.classList.contains("chip")); return; }

    const rm = e.target.closest("[data-remove]");
    if (rm) { basket = basket.filter((b) => b.uid !== rm.dataset.remove); persist(); renderCheckout(); toast(t("toast.removed")); return; }
    const ed = e.target.closest("[data-edit]");
    if (ed) { const b = basket.find((x) => x.uid === ed.dataset.edit); openService(b.serviceId, b.uid); return; }

    const closer = e.target.closest("[data-close]");
    if (closer) { closeOverlay(closer.closest(".overlay")); return; }
    if (e.target.classList.contains("overlay")) { closeOverlay(e.target); return; }
    if (!e.target.closest("#heroSearch")) $("#searchSuggest").hidden = true;
    if (e.target.closest(".main-nav a")) document.body.classList.remove("nav-open");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const open = $$(".overlay").filter((o) => !o.hidden).pop();
      if (open) closeOverlay(open);
      $("#searchSuggest").hidden = true;
    }
    if (e.key === "Enter" && e.target.matches(".svc-card")) openService(e.target.dataset.svc);
  });

  $("#langBtn").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; applyLang(); });
  $("#menuBtn").addEventListener("click", () => document.body.classList.toggle("nav-open"));
  $("#basketBtn").addEventListener("click", () => openCheckout(1));

  $("#addBtn").addEventListener("click", () => { if (saveFromModal()) closeOverlay($("#serviceOverlay")); if ($("#checkoutOverlay").hidden === false) renderCheckout(); });
  $("#orderNowBtn").addEventListener("click", () => {
    if (!saveFromModal()) return;
    closeOverlay($("#serviceOverlay"));
    setTimeout(() => openCheckout(2), 260);
  });

  $("#coNext").addEventListener("click", nextStep);
  $("#coBack").addEventListener("click", () => { coStep = Math.max(1, coStep - 1); renderCheckout(); });
  $("#doneBtn").addEventListener("click", () => { basket = []; persist(); closeOverlay($("#checkoutOverlay")); });

  $("#serviceSearch").addEventListener("input", (e) => { query = e.target.value.trim(); renderServices(); });
  $("#heroSearchInput").addEventListener("input", (e) => renderSuggest(e.target.value.trim()));
  $("#heroSearch").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#heroSearchInput").value.trim();
    $("#searchSuggest").hidden = true;
    activeCat = "all"; query = q; $("#serviceSearch").value = q;
    renderChips(); renderServices();
    $("#services").scrollIntoView({ behavior: "smooth" });
  });
  document.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("invalid"));

  // header shadow on scroll
  const onScroll = () => document.body.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });

  // reveal on scroll
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12 }) : null;
  const observe = () => $$(".section-head, .steps li, .why-card, .contact-card, .faq-group, .faq details").forEach((el) => { el.classList.add("reveal"); io ? io.observe(el) : el.classList.add("in"); });

  async function applyDocOverrides() {
    let remote = null;
    try {
      const res = await fetch("js/requirements.json", { cache: "no-store" });
      if (res.ok) remote = await res.json();
    } catch { /* static open still uses the built-in list */ }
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

  async function applyHours() {
    let remote = null;
    try {
      const res = await fetch("js/settings.json", { cache: "no-store" });
      if (res.ok) remote = await res.json();
    } catch { /* built-in hours stay */ }
    let local = null;
    try { local = JSON.parse(localStorage.getItem("isk.settings") || "null"); } catch { local = null; }
    const chosen = (local && local.savedAt || 0) > (remote && remote.savedAt || 0) ? local : remote;
    if (!chosen || !chosen.hours) return;
    const hours = window.ISK_normalizeHours(chosen.hours);
    UI.ar["contact.hours"] = window.ISK_formatHours(hours, "ar");
    UI.en["contact.hours"] = window.ISK_formatHours(hours, "en");
  }

  /* ---------------- Init ---------------- */
  Promise.all([applyDocOverrides(), applyHours()]).then(() => {
    loadCustomer();
    applyLang();
    observe();
    onScroll();
  });
})();
