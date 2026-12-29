(() => {
  'use strict';

  const doc = document.documentElement;
  // The .js class arms the [data-reveal] hiding CSS; it must be added by the same
  // script that reveals, so a failed load can never strand content hidden.
  doc.classList.add('js');
  // scrollRestoration is handled by the guarded inline script in <head>, so it only
  // affects the first visit and returning readers keep their place on reload.

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ================================================================
     i18n — full EN/AR content. In Arabic mode the accent language
     flips to English (mirroring the design's bilingual identity).
     ================================================================ */
  const EMAIL = 'abdulaziz.aldhif@gmail.com';
  const WA_AR = {
    hiring: 'مرحبًا عبدالعزيز — اطلعت على معرض أعمالك وأود التحدث عن وظيفة محلل أعمال.',
    coop: 'مرحبًا عبدالعزيز — أود مناقشة فرصة تدريب تعاوني.',
    collab: 'مرحبًا عبدالعزيز — لدي فكرة تعاون.'
  };
  const MAIL_AR = {
    hiring: { s: 'فرصة محلل أعمال — عبر معرض أعمالك', b: 'مرحبًا عبدالعزيز،\r\n\r\nاطلعت على معرض أعمالك وأود مناقشة فرصة محلل أعمال معك.\r\n\r\nالشركة: \r\nالمسمى الوظيفي: \r\n\r\nمع التحية،' },
    coop: { s: 'فرصة تدريب تعاوني — عبر معرض أعمالك', b: 'مرحبًا عبدالعزيز،\r\n\r\nنود مناقشة فرصة تدريب تعاوني معك.\r\n\r\nالجهة: \r\nالبرنامج / الفترة: \r\n\r\nمع التحية،' },
    collab: { s: 'مقترح تعاون', b: 'مرحبًا عبدالعزيز،\r\n\r\nلدي فكرة تعاون أود مشاركتها معك.\r\n\r\nالفكرة في سطر واحد: \r\n\r\nمع التحية،' }
  };
  // Accessible names in Arabic mode (keyed by the English aria-label in the HTML)
  const ARIA_AR = {
    'Selected work': 'أعمال مختارة', 'Also built': 'أعمال أخرى', 'Contact': 'تواصل', 'Language': 'اللغة', 'Sections': 'الأقسام',
    'WhatsApp': 'واتساب', 'LinkedIn': 'لينكدإن', 'GitHub': 'جيت هب', 'Email': 'البريد الإلكتروني',
    'WhatsApp — hiring': 'واتساب — توظيف', 'Email — hiring': 'بريد — توظيف',
    'WhatsApp — coop / training': 'واتساب — تدريب تعاوني', 'Email — coop / training': 'بريد — تدريب تعاوني',
    'WhatsApp — collaboration': 'واتساب — تعاون', 'Email — collaboration': 'بريد — تعاون',
    'CV (PDF)': 'السيرة الذاتية (PDF)', 'Save contact': 'حفظ جهة الاتصال'
  };

  // Order matches the <article class="case"> elements in index.html.
  // Optional fields: stack / cta (translated stack line and button label), statsCap
  // (caption above the numbers), quote (cards without one omit the decision block),
  // dates (project period) and didExtra (second paragraph under "What I did").
  const CASES = [
    {
      title: { en: "Sahifat Itma'inn", ar: 'صحيفة اطمئن' }, tag: { en: 'صحيفة اطمئن', ar: "Sahifat Itma'inn" },
      kicker: { en: 'SELECTED WORK — 01', ar: 'أعمال مختارة — 01' },
      meta: { en: 'Bilingual newspaper platform plus internal newsroom system — built solo.', ar: 'منصة صحيفة ثنائية اللغة مع نظام داخلي لغرفة الأخبار — بناء فردي.' },
      problem: { en: '34 volunteers worked to a fixed monthly schedule and coordinated through spreadsheets and chat. One late member could delay everyone after them, and leadership had to ask where each article stood.', ar: '34 متطوعًا يعملون بجدول شهري ثابت، وينسقون عبر جداول ومحادثات. تأخر عضو واحد قد يؤخر كل من بعده، والإدارة تسأل الأعضاء لتعرف أين وصل كل مقال.' },
      did: { en: 'Built everything: the public reading site — page-flip reader, offline mode, email-code accounts — and the internal system with role management, 72 access policies, schedules, and a 10-station editorial pipeline: writing, sharia review, proofreading, translation and design, plus sign-off stations where each section’s lead approves the work.', ar: 'بنيت كل شيء: موقع القراءة العام — قارئ بتقليب الصفحات، ووضع دون اتصال، وحسابات برمز البريد — والنظام الداخلي بإدارة الأدوار و72 سياسة وصول والجداول ومسار تحريري من 10 محطات: كتابة، ومراجعة شرعية، وتدقيق، وترجمة، وتصميم، مع محطات اعتماد يعتمد فيها مسؤول كل قسم العمل.' },
      quote: { en: 'Leadership asked me to remove Face ID sign-in. Instead of deleting it, <span class="gold">I looked for the worry behind the request</span>: they thought the site stored members’ faces. I explained that the face never leaves the device, and they kept it.', ar: 'طلبت الإدارة إلغاء الدخول ببصمة الوجه. وبدل حذفها، <span class="gold">بحثت عن سبب القلق وراء الطلب</span>: ظنّوا أن الموقع يخزّن صور الوجوه. شرحت أن بصمة الوجه لا تغادر الجهاز، فأبقوا الميزة.' },
      stats: { en: ['SCREENS × LANGS', 'DB TABLES', 'COMMITS', 'DEVELOPER'], ar: ['شاشة × لغتين', 'جدول قاعدة بيانات', 'إيداعًا', 'مطور'] }
    },
    {
      title: { en: 'Deep Data SA', ar: 'عمق' }, tag: { en: 'عمق', ar: 'Deep Data SA' },
      kicker: { en: 'SELECTED WORK — 02', ar: 'أعمال مختارة — 02' },
      meta: { en: 'IS strategy case study of a Saudi startup that provides AI solutions to companies and government entities — team of 5; I led the team.', ar: 'دراسة حالة في استراتيجية نظم المعلومات لشركة سعودية ناشئة تقدم حلول الذكاء الاصطناعي للشركات والجهات الحكومية — فريق من 5؛ قدت الفريق.' },
      stack: { en: 'Strategy & Business Models · Jul – Aug 2026', ar: 'مقرر الاستراتيجية ونماذج الأعمال · يوليو – أغسطس 2026' },
      cta: { en: 'Report & slides', ar: 'التقرير والعرض' },
      problem: { en: 'A Saudi startup offers secure AI to companies and government bodies: what IS strategy sits behind its platform, and what challenges stand in its way?', ar: 'شركة سعودية ناشئة تقدم ذكاءً اصطناعيًا آمنًا للشركات والجهات الحكومية: ما استراتيجية نظم المعلومات خلف منصتها، وما التحديات التي تواجهها؟' },
      did: { en: 'Led the five-person team: secured the interview with the founder and CEO, prepared the questions, and wrote the report, the slides, and the presentation script. The report analyzes the IS strategy behind alPlatform.ai and matches each of 6 challenges with an IS activity.', ar: 'قدت فريقًا من 5: رتبت المقابلة مع المؤسس والرئيس التنفيذي، وجهزت الأسئلة، وكتبت التقرير والعرض ونص التقديم. يحلل التقرير استراتيجية نظم المعلومات خلف منصة alPlatform.ai، ويربط كل تحدٍّ من 6 تحديات بنشاط من أنشطة نظم المعلومات.' },
      quote: { en: 'Took the CEO’s same-day slot instead of waiting for a weekend when all five could attend. He was traveling the next day, and his appearance on Thmanyah’s Swalif Business podcast didn’t cover the revenue model, decision rights, or founding story; <span class="gold">only the interview could</span>.', ar: 'أخذت موعد الرئيس التنفيذي في نفس اليوم بدل انتظار عطلة نهاية الأسبوع ليحضر الخمسة كلهم؛ كان مسافرًا في اليوم التالي، ولقاؤه في بودكاست «سوالف بزنس» على ثمانية ما غطّى نموذج الإيرادات ولا صلاحيات القرار ولا قصة التأسيس، <span class="gold">ولا يسدّ هذا النقص إلا المقابلة</span>.' },
      stats: { en: ['FOUNDER INTERVIEW', 'CHALLENGES', 'IS ACTIVITIES', 'TEAM MEMBERS'], ar: ['مقابلة مع المؤسس', 'تحديات', 'أنشطة نظم معلومات', 'أعضاء في الفريق'] }
    },
    {
      title: { en: 'Eidaah', ar: 'إيضاح' }, tag: { en: 'إيضاح', ar: 'Eidaah' },
      kicker: { en: 'SELECTED WORK — 03', ar: 'أعمال مختارة — 03' },
      meta: { en: 'AI study platform for Arabic-speaking university students, built by the Enjaz Club AI team across three versions.', ar: 'منصة مذاكرة بالذكاء الاصطناعي لطلاب الجامعات الناطقين بالعربية، طوّرها فريق الذكاء الاصطناعي في نادي إنجاز عبر ثلاثة إصدارات.' },
      dates: { en: 'Oct 2025 – Sep 2026', ar: 'أكتوبر 2025 – سبتمبر 2026' },
      problem: { en: 'Course material lives in scattered slides and videos, with no interactive way to study it in Arabic.', ar: 'المحتوى الدراسي مبعثر بين شرائح وفيديوهات، دون طريقة تفاعلية لمذاكرته بالعربية.' },
      did: { en: 'Designed the 13-table database schema and security policies; built login, including Google sign-in set up in Google Cloud Console; built content governance — students upload, admins approve, and a university’s course content can be limited to students who verify that university’s email, so IMSIU content stays with IMSIU students; and built the redesigned analyzer (front end and back end) that turns any PDF or PPTX into a 7-stage guided study flow with auto-graded quizzes.', ar: 'صممت قاعدة البيانات بجداولها الثلاثة عشر وسياسات الأمان، وبنيت تسجيل الدخول ومنه الدخول بحساب Google الذي أعددته في Google Cloud Console، وبنيت حوكمة المحتوى — الطلاب يرفعون والمشرفون يعتمدون، ويمكن قصر محتوى مقررات أي جامعة على طلابها الذين يوثّقون بريدها الجامعي، فمحتوى جامعة الإمام لطلابها فقط — وبنيت المحلل بتصميمه الجديد (الواجهة الأمامية والخلفية) الذي يحول أي ملف PDF أو PPTX إلى مسار مذاكرة موجه من 7 مراحل مع اختبارات مصححة تلقائيًا.' },
      quote: { en: 'Every file is processed by the LLM <span class="gold">once at approval</span> and stored, so AI cost stays flat no matter how many students study it.', ar: 'كل ملف تتم معالجته بالنموذج اللغوي <span class="gold">مرة واحدة عند الاعتماد</span> ثم يُخزَّن، فتبقى تكلفة الذكاء الاصطناعي ثابتة مهما زاد عدد الطلاب.' },
      statsCap: { en: 'THE PRODUCT IN NUMBERS', ar: 'المنتج بالأرقام' },
      stats: { en: ['API ENDPOINTS', 'SCREENS', 'DB TABLES', 'PASSING TESTS'], ar: ['نقطة API', 'شاشة', 'جدول قاعدة بيانات', 'اختبارًا ناجحًا'] }
    },
    {
      title: { en: 'Masari', ar: 'مساري' }, tag: { en: 'مساري', ar: 'Masari' },
      kicker: { en: 'SELECTED WORK — 04', ar: 'أعمال مختارة — 04' },
      meta: { en: 'Turns an IMSIU degree plan into an interactive term-by-term graduation roadmap — team of 4; my role: business analysis and data engineering.', ar: 'يحوّل الخطة الدراسية في جامعة الإمام إلى خارطة تخرج تفاعلية فصلًا بفصل — فريق من 4؛ دوري: تحليل الأعمال وهندسة البيانات.' },
      dates: { en: 'Aug 2026 – Present', ar: 'أغسطس 2026 – الآن' },
      problem: { en: 'Students plan registration from static PDFs and guess at prerequisite chains; one wrong guess delays graduation.', ar: 'يخطط الطلاب لتسجيلهم اعتمادًا على ملفات PDF ثابتة ويخمنون سلاسل المتطلبات السابقة؛ تخمين واحد خاطئ يؤخر التخرج.' },
      did: { en: 'Built the data pipeline that turns the university’s plan files and course catalog into structured data, and used it to add 54 of the 57 study plans now live, extracted the scheduling logic into tested modules under CI, built prerequisite overrides and fastest-graduation mode, and wrote a validator that cross-checks our data against official PDFs — it caught 4 errors in the university’s own documents. I also built student accounts that sync progress across devices, and an installable version that opens saved plans offline.', ar: 'بنيت خط البيانات الذي يحوّل ملفات الخطط وكتالوج المقررات في الجامعة إلى بيانات منظمة، وأدخلت به 54 من أصل 57 خطة دراسية متاحة الآن، وفصلت منطق الجدولة في وحدات مختبرة ضمن CI، وبنيت خاصية تجاوز المتطلبات السابقة ووضع أسرع تخرج، وكتبت مدققًا يقارن بياناتنا بملفات PDF الرسمية — فاكتشف 4 أخطاء في وثائق الجامعة نفسها. وبنيت أيضًا حسابات للطلاب تزامن تقدّمهم بين الأجهزة، ونسخة تُثبَّت على الجهاز وتفتح الخطط المحفوظة بدون إنترنت.' },
      didExtra: { en: 'Entered FARQ Hackathon 2026 with a plan to merge Masari and Eidaah, backed by a student survey; selected for the second (workshop) phase as one of 169 teams from 48 universities.', ar: 'المشاركة في هاكاثون فَرق 2026 بخطة لدمج مساري وإيضاح مدعومة باستبيان للطلاب، والتأهل إلى المرحلة الثانية (الورش) ضمن 169 فريقًا من 48 جامعة.' },
      quote: { en: 'One wrong prerequisite can delay a graduation, so I rebuilt the plans from the university’s official files instead of patching the data we had. My validator then caught 4 errors in those files too. <span class="gold">Never trust the source data.</span>', ar: 'متطلب واحد خاطئ قد يؤخر التخرج، فأعدت بناء الخطط من ملفات الجامعة الرسمية بدل ترقيع البيانات التي لدينا. ثم اكتشف المدقق 4 أخطاء في تلك الملفات أيضًا. <span class="gold">لا تثق ببيانات المصدر أبدًا.</span>' },
      stats: { en: ['STUDY PLANS LIVE', 'TESTS', 'CLOSED ISSUES'], ar: ['خطة دراسية متاحة', 'اختبارًا', 'مشكلة مغلقة'] }
    }
  ];

  const T = {
    city: { en: 'الرياض', ar: 'RIYADH' },
    cv: { en: 'CV', ar: 'السيرة' },
    hint: { en: 'Scroll to explore', ar: 'مرر للاستكشاف' },
    hintSkip: { en: 'Skip tour', ar: 'تخطي الجولة' },
    hintNext: { en: 'Next', ar: 'التالي' },
    qnWork: { en: 'Work', ar: 'أعمالي' },
    qnBuilt: { en: 'Built', ar: 'أخرى' },
    qnContact: { en: 'Contact', ar: 'تواصل' },
    qnTour: { en: 'Tour', ar: 'جولة' },
    replay: { en: 'Replay intro', ar: 'إعادة المقدمة' },
    title: { en: 'Abdulaziz Aldhaif | عبدالعزيز الضيف — Business Analysis Portfolio', ar: 'عبدالعزيز الضيف | Abdulaziz Aldhaif — معرض أعمال في تحليل الأعمال' },
    name1: { en: 'Abdulaziz', ar: 'عبدالعزيز' },
    name2: { en: 'Aldhaif', ar: 'الضيف' },
    ghost: { en: 'عبدالعزيز الضيف', ar: 'Abdulaziz Aldhaif' },
    lede: { en: 'I turn messy processes into <span class="gold shimmer">working systems</span>.', ar: 'أحوّل العمليات الفوضوية إلى <span class="gold shimmer">أنظمة تعمل</span>.' },
    meta1: { en: 'Final-year Information Systems @ IMSIU', ar: 'سنة أخيرة — نظم المعلومات في جامعة الإمام' },
    meta2: { en: 'Business Analyst track · Riyadh', ar: 'مسار محلل الأعمال · الرياض' },
    scroll: { en: 'SCROLL', ar: 'مرر' },
    caseTag: { en: 'دراسة حالة', ar: 'CASE STUDY' },
    problemK: { en: 'PROBLEM', ar: 'المشكلة' },
    didK: { en: 'WHAT I DID', ar: 'ما قمت به' },
    quoteK: { en: "DECISION I'D DEFEND", ar: 'قرار أدافع عنه' },
    alsoK: { en: 'ALSO BUILT', ar: 'أعمال أخرى' },
    alsoTag: { en: 'أعمال أخرى', ar: 'ALSO BUILT' },
    alula: { en: 'Full-stack PHP/MySQL tourism site with booking, reviews, and a bilingual chatbot.', ar: 'موقع سياحي متكامل بـ PHP/MySQL مع حجوزات وتقييمات وروبوت محادثة ثنائي اللغة.' },
    sar: { en: 'Responsive front end simulating the Saudi Railways portal, framework-free.', ar: 'واجهة أمامية متجاوبة تحاكي بوابة الخطوط الحديدية السعودية، بدون أطر عمل.' },
    athar: { en: 'Arabic-first e-commerce storefront for a Saudi oud & perfume brand: filterable catalogue, guest cart and checkout with shipping rules, order tracking by order number + phone, and customer reviews. Payments simulated by design. Course project, team of 4: I was the sole developer, coordinated the team, and interviewed Lucidya’s co-founder and CTO for the business plan. Next.js, Tailwind, Supabase with row-level security.', ar: 'متجر إلكتروني يضع العربية أولًا لعلامة سعودية للعود والعطور: كتالوج قابل للتصفية، وسلة وإتمام شراء كضيف مع قواعد شحن، وتتبع الطلب برقم الطلب والجوال، وتقييمات العملاء. الدفع محاكاة مقصودة. مشروع مقرر، فريق من 4: كنت المطور الوحيد، ونسّقت عمل الفريق، وقابلت الشريك المؤسس والمدير التقني لشركة لوسيديا لخطة العمل. Next.js وTailwind وSupabase مع أمان على مستوى الصفوف.' },
    atharDates: { en: 'Jul – Aug 2026', ar: 'يوليو – أغسطس 2026' },
    contactK: { en: 'CONTACT', ar: 'تواصل' },
    contactTag: { en: 'تحدث معي', ar: 'CONTACT' },
    talk: { en: 'Talk to me', ar: 'تحدث معي' },
    sub: { en: 'Fastest reply on WhatsApp — pick a lane.', ar: 'أسرع رد عبر واتساب — اختر مسارك.' },
    hiring: { en: 'HIRING', ar: 'توظيف' },
    coop: { en: 'COOP / TRAINING', ar: 'تدريب تعاوني' },
    collab: { en: 'COLLABORATION', ar: 'تعاون' }
  };

  // Storage keys are versioned: bumping them re-runs the chooser + tour for everyone
  const LANG_KEY = 'siteLang.v2', TOUR_KEY = 'tourSeen.v2';
  // Each language has its own URL. The page arrives in its language (/ar/ is generated from
  // index.html and this file by tools/build-ar.mjs); the pill then swaps text and URL in place.
  const PATHS = { en: '/', ar: '/ar/' };
  const pathLang = () => (/^\/ar(\/|$)/.test(location.pathname) ? 'ar' : 'en');
  let lang = doc.lang === 'ar' ? 'ar' : 'en', storedLang = null, tourSeen = false;
  try { storedLang = localStorage.getItem(LANG_KEY); tourSeen = localStorage.getItem(TOUR_KEY) === '1'; } catch (e) { /* private mode */ }
  const newVisitor = storedLang !== 'en' && storedLang !== 'ar';
  // The Arabic link already answers the language question, so only / opens with the chooser
  const firstVisit = newVisitor && lang === 'en';
  const saveLang = (value) => { try { localStorage.setItem(LANG_KEY, value); } catch (e) { /* private mode */ } };
  if (newVisitor && lang === 'ar') saveLang('ar');
  const markTourSeen = () => { try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) { /* private mode */ } };

  // Guided tour copy (step 0 is the scroll demo card itself)
  const TOUR = {
    en: { skip: 'Skip tour', next: 'Next', done: 'Back to top', of: 'of', steps: [
      { sel: '.lang-pill', t: 'English or Arabic — anytime', d: 'Switch language here. Everything changes, even the pre-written WhatsApp and email messages.' },
      { sel: '.cv-btn', t: 'My CV', d: 'Opens as a PDF, in the language you’re reading.' },
      { sel: '.quicknav', t: 'Jump anywhere', d: 'Work, other projects, contact — one tap. Replay this tour from here too.' },
      { sel: '.lanes', t: 'Pick a topic, then a channel', d: 'Hiring, coop or collaboration — WhatsApp or email, with the message already written for you.', scroll: true },
      { sel: '.social', t: 'One tap to reach me', d: 'WhatsApp, LinkedIn, GitHub, email, my CV, and a contact card to save — each icon opens directly.' }
    ] },
    ar: { skip: 'تخطي الجولة', next: 'التالي', done: 'العودة للأعلى', of: 'من', steps: [
      { sel: '.lang-pill', t: 'عربي أو English — في أي وقت', d: 'بدّل اللغة من هنا. كل شيء يتغير، حتى رسائل واتساب والبريد الجاهزة.' },
      { sel: '.cv-btn', t: 'سيرتي الذاتية', d: 'تُفتح بصيغة PDF باللغة التي تقرأ بها.' },
      { sel: '.quicknav', t: 'انتقل إلى أي قسم', d: 'أعمالي، مشاريع أخرى، تواصل — بنقرة واحدة. ويمكنك إعادة هذه الجولة من هنا.' },
      { sel: '.lanes', t: 'اختر الموضوع ثم القناة', d: 'توظيف أو تدريب أو تعاون — واتساب أو بريد، والرسالة جاهزة لك.', scroll: true },
      { sel: '.social', t: 'نقرة واحدة للوصول إليّ', d: 'واتساب، لينكدإن، جيت هب، البريد، سيرتي الذاتية، وبطاقة اتصال تحفظها — كل أيقونة تفتح مباشرة.' }
    ] }
  };

  function applyLang(next) {
    lang = next;
    doc.lang = next;
    doc.dir = next === 'ar' ? 'rtl' : 'ltr';
    doc.classList.toggle('ar', next === 'ar');
    saveLang(next);
    document.title = T.title[next];
    const canonical = $('link[rel="canonical"]'); // phones share this URL
    canonical.href = new URL(PATHS[next], canonical.href).href;

    const setText = (sel, val) => $$(sel).forEach((el) => { el.textContent = val; });
    // Accent elements hold the *other* language: flip their lang/dir with the text
    const accent = (el) => { el.lang = next === 'ar' ? 'en' : 'ar'; el.dir = next === 'ar' ? 'ltr' : 'rtl'; };
    $$('.i18n-city').forEach((el) => { el.textContent = T.city[next]; accent(el); });
    $$('.lang-opt').forEach((a) => { if (a.dataset.lang === next) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-cv-en]').forEach((a) => { a.href = next === 'ar' ? a.dataset.cvAr : a.dataset.cvEn; });
    setText('.i18n-cv', T.cv[next]);
    setText('.i18n-hint', T.hint[next]);
    setText('.i18n-hint-skip', T.hintSkip[next]);
    setText('.i18n-hint-next', T.hintNext[next]);
    setText('.i18n-qn-work', T.qnWork[next]);
    setText('.i18n-qn-built', T.qnBuilt[next]);
    setText('.i18n-qn-contact', T.qnContact[next]);
    setText('.i18n-qn-tour', T.qnTour[next]);
    setText('.i18n-replay', T.replay[next]);
    $('.line-1').textContent = T.name1[next];
    $('.line-2').textContent = T.name2[next];
    const ghost = $('.hero-ghost');
    ghost.textContent = T.ghost[next];
    ghost.lang = next === 'ar' ? 'en' : 'ar';
    ghost.dir = next === 'ar' ? 'ltr' : 'rtl';
    $('.hero-lede').innerHTML = T.lede[next];
    const meta = $('.hero-meta');
    meta.innerHTML = T.meta1[next] + '<br>' + T.meta2[next];
    setText('.i18n-scroll', T.scroll[next]);

    $$('.case').forEach((caseEl, i) => {
      const c = CASES[i];
      $('.kicker', caseEl).textContent = c.kicker[next];
      const caseTag = $('.case-top .ar-tag', caseEl);
      caseTag.textContent = T.caseTag[next];
      accent(caseTag);
      $('.case-title h2', caseEl).textContent = c.title[next];
      const tagEl = $('.case-ar', caseEl);
      tagEl.textContent = c.tag[next];
      tagEl.lang = next === 'ar' ? 'en' : 'ar';
      tagEl.dir = next === 'ar' ? 'ltr' : 'rtl';
      $('.case-meta', caseEl).textContent = c.meta[next];
      const kickers = $$('.kicker.dim', caseEl);
      kickers[0].textContent = T.problemK[next];
      kickers[1].textContent = T.didK[next];
      $('.problem', caseEl).textContent = c.problem[next];
      $('.did', caseEl).textContent = c.did[next];
      if (c.quote) {
        $('.kicker.gold-dim', caseEl).textContent = T.quoteK[next];
        $('.quote p', caseEl).innerHTML = c.quote[next];
      }
      if (c.didExtra) $('.did-extra', caseEl).textContent = c.didExtra[next];
      if (c.dates) $('.dates', caseEl).textContent = c.dates[next];
      if (c.stack) $('.stack', caseEl).textContent = c.stack[next];
      if (c.cta) $('.cta .btn', caseEl).textContent = c.cta[next];
      if (c.statsCap) $('.stats-cap', caseEl).textContent = c.statsCap[next];
      $$('.stat-label', caseEl).forEach((el, j) => { el.textContent = c.stats[next][j]; });
    });

    const alsoSection = $('.also');
    $('.kicker.gold', alsoSection).textContent = T.alsoK[next];
    const alsoTag = $('.ar-tag', alsoSection);
    alsoTag.textContent = T.alsoTag[next];
    alsoTag.lang = next === 'ar' ? 'en' : 'ar';
    alsoTag.dir = next === 'ar' ? 'ltr' : 'rtl';
    const descs = $$('.card-desc');
    descs[0].textContent = T.alula[next];
    descs[1].textContent = T.sar[next];
    descs[2].textContent = T.athar[next];
    $('.dates', alsoSection).textContent = T.atharDates[next];
    // Athar card mirrors the case-title concept: brand text and accent swap languages
    const atharTitle = $('.card-title', descs[2].parentElement);
    const atharAccent = $('.card-ar', atharTitle);
    const atharText = Array.from(atharTitle.childNodes).find((n) => n.nodeType === 3 && n.nodeValue.trim());
    if (atharText) atharText.nodeValue = next === 'ar' ? 'أثَر ' : 'Athar ';
    atharAccent.textContent = next === 'ar' ? 'Athar' : 'أثَر';
    accent(atharAccent);

    // Accessible names follow the page language
    $$('[aria-label]').forEach((el) => {
      if (!el.dataset.ariaEn) el.dataset.ariaEn = el.getAttribute('aria-label');
      const en = el.dataset.ariaEn;
      el.setAttribute('aria-label', next === 'ar' && ARIA_AR[en] ? ARIA_AR[en] : en);
    });

    const contact = $('.contact');
    $('.kicker.gold', contact).textContent = T.contactK[next];
    const cTag = $('.case-top .ar-tag', contact);
    cTag.textContent = T.contactTag[next];
    cTag.lang = next === 'ar' ? 'en' : 'ar';
    cTag.dir = next === 'ar' ? 'ltr' : 'rtl';
    $('.portrait img').alt = T.name1[next] + ' ' + T.name2[next];
    $('.contact-title').textContent = T.talk[next];
    $('.contact-sub').textContent = T.sub[next];

    $$('.lane').forEach((laneEl) => {
      const intent = laneEl.getAttribute('data-intent');
      $('.lane-label', laneEl).textContent = T[intent === 'hiring' ? 'hiring' : intent === 'coop' ? 'coop' : 'collab'][next];
      const wa = $('.lane-wa', laneEl), mail = $('.lane-mail', laneEl);
      if (!wa.dataset.hrefEn) { wa.dataset.hrefEn = wa.href; mail.dataset.hrefEn = mail.getAttribute('href'); }
      if (next === 'ar') {
        wa.href = 'https://wa.me/966590920825?text=' + encodeURIComponent(WA_AR[intent]);
        mail.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(MAIL_AR[intent].s) + '&body=' + encodeURIComponent(MAIL_AR[intent].b);
      } else {
        wa.href = wa.dataset.hrefEn;
        mail.setAttribute('href', mail.dataset.hrefEn);
      }
    });
  }

  /* ================================================================
     Fallback path: reduced motion, or the GSAP CDN failed
     ================================================================ */
  function fallback() {
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const reveal = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal.unobserve(entry.target);
          entry.target.style.transitionDelay = parseInt(entry.target.getAttribute('data-reveal') || '0', 10) + 'ms';
          entry.target.classList.add('is-in');
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
      $$('[data-reveal]').forEach((el) => reveal.observe(el));

      const counters = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          counters.unobserve(entry.target);
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'), 10);
          const t0 = performance.now(), dur = 1100;
          const step = (t) => {
            const p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(target * k));
            if (p < 1) requestAnimationFrame(step);
          };
          el.textContent = '0';
          requestAnimationFrame(step);
        });
      }, { threshold: 0.4 });
      $$('[data-count]').forEach((el) => counters.observe(el));
    } else {
      $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    }
  }

  const welcome = $('.welcome');
  const bindLang = (handler) => {
    $$('.lang-opt').forEach((a) => a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // opens its own tab
      e.preventDefault();
      const next = a.dataset.lang;
      if (next === lang) return;
      history.pushState(null, '', PATHS[next] + location.search);
      handler(next);
    }));
    // Back and forward move between the two URLs (hash changes land here too)
    window.addEventListener('popstate', () => { if (pathLang() !== lang) handler(pathLang()); });
  };
  // The chooser is not a page of its own, so its answer replaces the URL
  const chooseLang = (choice) => {
    if (choice !== lang) history.replaceState(null, '', PATHS[choice] + location.search);
    applyLang(choice);
  };
  $$('.replay-intro').forEach((b) => b.addEventListener('click', () => {
    try { localStorage.removeItem(LANG_KEY); localStorage.removeItem(TOUR_KEY); } catch (e) { /* private mode */ }
    window.scrollTo(0, 0);
    if (lang === 'ar') location.href = PATHS.en; // the intro lives on the main page
    else location.reload();
  }));

  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    fallback();
    bindLang((next) => applyLang(next));
    if (welcome && firstVisit) {
      welcome.hidden = false;
      $$('.welcome-btn', welcome).forEach((b) => b.addEventListener('click', () => { chooseLang(b.dataset.lang); welcome.hidden = true; }));
    }
    return;
  }

  /* ================================================================
     Full cinematic path — GSAP + ScrollTrigger + Lenis
     ================================================================ */
  doc.classList.add('gsap');
  gsap.registerPlugin(ScrollTrigger);
  // Mobile browsers resize the viewport as the URL bar shows/hides; refreshing on
  // every such resize left scrubbed hero tweens frozen mid-state at the top.
  ScrollTrigger.config({ ignoreMobileResize: true });
  window.addEventListener('scrollend', () => ScrollTrigger.update(), { passive: true });
  // No global overwrite: the hero exit scrub and the entrance timeline touch the
  // same properties, and an auto-overwrite would kill the entrance on early scroll.
  gsap.defaults({ ease: 'power2.out', duration: 0.6 });
  let skipTextFx = false; // set while force-completing the hero timeline

  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  gsap.to('.progress-fill', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.page', start: 'top top', end: 'bottom bottom', scrub: true }
  });

  /* ---------- Hero entrance ---------- */
  // On a first visit the entrance waits behind the language chooser
  const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' }, paused: firstVisit });
  gsap.set('.line', { yPercent: 110 });
  gsap.set('.hero-ghost', { autoAlpha: 0, y: -34, scale: 1.05 });
  gsap.set(['.hero-lede', '.hero-meta', '.hero-scroll'], { autoAlpha: 0, y: 18 });
  gsap.set('.hero-top', { autoAlpha: 0, y: -12 });
  gsap.set('.hero-fx .beam', { autoAlpha: 0 });

  heroTl
    .to('.line-1', { yPercent: 0, duration: 0.9 }, 0.15)
    .to('.hero-ghost', { autoAlpha: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' }, 0.38)
    .to('.line-2', { yPercent: 0, duration: 0.9 }, 0.46)
    .to('.hero-fx .beam', { autoAlpha: 0.55, duration: 1.8, stagger: 0.22, ease: 'power1.out' }, 0.8)
    .to('.hero-lede', { autoAlpha: 1, y: 0, duration: 0.7 }, 1.0)
    .to('.hero-meta', { autoAlpha: 1, y: 0, duration: 0.6 }, 1.25)
    .to(['.hero-scroll', '.hero-top'], { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12 }, 1.4);

  function runShimmer() {
    const host = $('.shimmer');
    if (!host || skipTextFx) return;
    let sheen = $('.sheen', host);
    if (!sheen) {
      sheen = document.createElement('i');
      sheen.className = 'sheen';
      sheen.setAttribute('aria-hidden', 'true');
      host.appendChild(sheen);
    }
    gsap.fromTo(sheen, { xPercent: -130 }, { xPercent: 130, duration: 1.1, ease: 'power2.inOut' });
  }
  heroTl.add(runShimmer, 1.55);

  // Typewriter on the first meta line
  const metaEl = $('.hero-meta');
  function runTypewriter() {
    if (skipTextFx) return;
    const parts = metaEl.innerHTML.split('<br>');
    if (parts.length !== 2) return;
    const line1 = parts[0].replace(/<[^>]*>/g, '');
    metaEl.innerHTML = '<span class="tw"></span><span class="caret" aria-hidden="true"></span><br><span class="tw2">' + parts[1] + '</span>';
    const twEl = $('.tw', metaEl), tw2El = $('.tw2', metaEl), caretEl = $('.caret', metaEl);
    gsap.set(tw2El, { autoAlpha: 0 });
    const typing = { i: 0 };
    const blink = gsap.to(caretEl, { autoAlpha: 0, duration: 0.45, repeat: -1, yoyo: true, ease: 'steps(1)' });
    gsap.to(typing, {
      i: line1.length, duration: 1.15, ease: 'none',
      onUpdate: () => { twEl.textContent = line1.slice(0, Math.round(typing.i)); },
      onComplete: () => {
        gsap.to(tw2El, { autoAlpha: 1, duration: 0.5 });
        gsap.delayedCall(1.2, () => { blink.kill(); gsap.to(caretEl, { autoAlpha: 0, duration: 0.3 }); });
      }
    });
  }
  heroTl.add(runTypewriter, 1.3);

  /* ---------- Guided tour: ring + card on each control, ends at the contact lanes ---------- */
  let tourActive = false, tourPending = newVisitor && !firstVisit && !tourSeen;
  const nav = $('.quicknav');
  function runTour(fromStep) {
    const tour = $('.tour');
    if (!tour || tourActive) return;
    tourActive = true;
    const L = TOUR[lang], steps = L.steps;
    const ring = $('.tour-ring', tour), card = $('.tour-card', tour);
    const skipBtn = $('.tour-skip', tour), nextBtn = $('.tour-next', tour);
    let i = fromStep;
    skipBtn.textContent = L.skip;
    const end = (backToTop) => {
      tourActive = false;
      markTourSeen();
      if (nav) nav.classList.remove('force');
      document.removeEventListener('keydown', onKey);
      gsap.to(tour, { autoAlpha: 0, duration: 0.25, onComplete: () => { tour.hidden = true; gsap.set([tour, ring, card], { clearProps: 'opacity,visibility' }); } });
      if (backToTop) { if (lenis) lenis.scrollTo(0, { duration: 0.9 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); }
      syncNav();
    };
    const onKey = (e) => { if (e.key === 'Escape') end(false); };
    document.addEventListener('keydown', onKey);
    const place = (target) => {
      const r = target.getBoundingClientRect(), pad = 6;
      gsap.set(ring, { left: r.left - pad, top: r.top - pad, width: r.width + pad * 2, height: r.height + pad * 2 });
      const cw = Math.min(320, window.innerWidth - 32);
      gsap.set(card, { width: cw });
      const ch = card.offsetHeight || 170;
      let top = r.bottom + 16;
      if (top + ch > window.innerHeight - 16) top = Math.max(16, r.top - ch - 16);
      const left = Math.min(Math.max(16, r.left + r.width / 2 - cw / 2), window.innerWidth - cw - 16);
      gsap.set(card, { left, top });
    };
    const show = (n) => {
      i = n;
      const s = steps[n], target = $(s.sel);
      $('.tour-step', tour).textContent = (n + 1) + ' ' + L.of + ' ' + steps.length;
      $('.tour-title', tour).textContent = s.t;
      $('.tour-text', tour).textContent = s.d;
      nextBtn.textContent = n === steps.length - 1 ? L.done : L.next;
      if (nav) nav.classList.toggle('force', s.sel === '.quicknav');
      const reveal = () => requestAnimationFrame(() => {
        place(target);
        gsap.fromTo([ring, card], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', stagger: 0.05 });
        nextBtn.focus({ preventScroll: true });
      });
      gsap.to([ring, card], { autoAlpha: 0, duration: 0.15 });
      if (s.scroll) {
        const y = target.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3;
        if (lenis) lenis.scrollTo(y, { duration: 0.9, onComplete: reveal });
        else { window.scrollTo({ top: y, behavior: 'smooth' }); setTimeout(reveal, 900); }
      } else {
        gsap.delayedCall(0.16, reveal);
      }
    };
    tour.hidden = false;
    gsap.fromTo(tour, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    nextBtn.onclick = () => (i < steps.length - 1 ? show(i + 1) : end(true));
    skipBtn.onclick = () => end(false);
    show(fromStep);
  }

  /* ---------- Quick nav: appears after the hero, tracks the active section ---------- */
  let navOn = false;
  function syncNav() {
    if (!nav) return;
    const vis = navOn && !tourActive;
    nav.classList.toggle('on', vis);
    gsap.to(nav, { autoAlpha: vis ? 1 : 0, duration: 0.25, overwrite: 'auto' });
  }
  if (nav) {
    ScrollTrigger.create({ start: () => window.innerHeight * 0.6, end: 'max', onToggle: (s) => { navOn = s.isActive; syncNav(); } });
    $$('a.qn', nav).forEach((a) => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      ScrollTrigger.create({ trigger: target, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => a.classList.toggle('active', s.isActive) });
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -8, duration: 1.1 });
        else target.scrollIntoView({ behavior: 'smooth' });
      });
    });
    const tourBtn = $('.qn-tour', nav);
    if (tourBtn) tourBtn.addEventListener('click', () => runTour(0));
  }

  /* ---------- Scroll gesture demo: centred, after the hero settles, gone on first scroll ---------- */
  let userScrolled = false;
  window.addEventListener('scroll', () => { userScrolled = true; }, { once: true, passive: true });
  function showScrollHint() {
    const hint = $('.scroll-hint');
    if (!hint || userScrolled || window.scrollY > 4) return;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    hint.classList.add(touch ? 'hand' : 'mouse');
    const inTour = tourPending;
    if (inTour) hint.classList.add('in-tour');
    const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.35 });
    if (touch) {
      loop.fromTo('.hint-hand', { y: 26, opacity: 0.35 }, { y: -22, opacity: 1, duration: 0.85, ease: 'power2.out' })
        .to('.hint-hand', { opacity: 0.35, duration: 0.35 }, '+=0.2');
    } else {
      loop.fromTo('.hint-dot', { y: 0, opacity: 1 }, { y: 15, opacity: 0, duration: 1, ease: 'power2.in' });
    }
    loop.fromTo('.hint-arrow', { y: -4, opacity: 0.5 }, { y: 6, opacity: 1, duration: 0.9, ease: 'power2.inOut', yoyo: true, repeat: 1 }, 0);
    gsap.fromTo(hint, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 });
    gsap.fromTo('.hint-card', { scale: 0.92 }, { scale: 1, duration: 0.6, ease: 'power3.out' });
    let done = false;
    const dismiss = (advance) => {
      if (done) return;
      done = true;
      loop.kill();
      gsap.to(hint, { autoAlpha: 0, duration: 0.3, onComplete: () => hint.remove() });
      window.removeEventListener('scroll', onScroll);
      if (lenis) lenis.off('scroll', onScroll);
      if (inTour) {
        tourPending = false;
        if (advance) runTour(0); else markTourSeen();
      }
    };
    const onScroll = () => dismiss(true);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (lenis) lenis.on('scroll', onScroll);
    const nextBtn = $('.hint-next', hint), skipBtn = $('.hint-skip', hint);
    if (nextBtn) nextBtn.addEventListener('click', () => dismiss(true));
    if (skipBtn) skipBtn.addEventListener('click', () => dismiss(false));
  }
  heroTl.eventCallback('onComplete', () => gsap.delayedCall(0.4, showScrollHint));

  /* ---------- Hero ambience, exit scrub, mouse parallax ---------- */
  const beamTl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } });
  beamTl.to('.b1', { xPercent: 10, duration: 9 }, 0)
    .to('.b2', { xPercent: -9, duration: 11 }, 0)
    .to('.b3', { xPercent: 7, duration: 10 }, 0);
  ScrollTrigger.create({
    trigger: '.hero', start: 'top bottom', end: 'bottom top',
    onToggle: (s) => s.isActive ? beamTl.play() : beamTl.pause()
  });

  // Cinematic exit: the ghost swells past the camera while the name sinks.
  // Explicit from-values + no immediate render so it never captures the
  // entrance's hidden state as its starting point.
  const finishHero = () => {
    if (heroTl.progress() < 1) { skipTextFx = true; heroTl.progress(1); skipTextFx = false; }
  };
  const heroExit = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true, onEnter: finishHero,
      // Hard reset when the user is back at the top, whatever the scroll math thinks
      onLeaveBack: () => { heroExit.progress(0); gsap.set('.progress-fill', { scaleX: 0 }); }
    },
    defaults: { ease: 'none', immediateRender: false }
  });
  heroExit
    .fromTo('.hero-ghost', { yPercent: 0, scale: 1, autoAlpha: 1 }, { yPercent: 30, scale: 1.22, autoAlpha: 0.25 }, 0)
    .fromTo('.hero-name', { yPercent: 0 }, { yPercent: -12 }, 0)
    .fromTo(['.hero-lede', '.hero-meta', '.hero-scroll'], { yPercent: 0, autoAlpha: 1 }, { yPercent: -18, autoAlpha: 0.35 }, 0)
    .fromTo('.hero-fx', { autoAlpha: 1 }, { autoAlpha: 0.25 }, 0);

  if (finePointer) {
    const gx = gsap.quickTo('.hero-ghost', 'x', { duration: 0.6, ease: 'power3.out' });
    const gy = gsap.quickTo('.hero-ghost', 'y', { duration: 0.6, ease: 'power3.out' });
    const fx = gsap.quickTo('.hero-fx', 'x', { duration: 0.9, ease: 'power3.out' });
    $('.hero').addEventListener('mousemove', (ev) => {
      const r = document.documentElement;
      const nx = (ev.clientX / r.clientWidth) - 0.5;
      const ny = (ev.clientY / r.clientHeight) - 0.5;
      gx(nx * -18); gy(ny * -10); fx(nx * 12);
    });
  }

  /* ---------- Case studies ---------- */
  const didTriggers = [];

  function splitTitle(h2) {
    // Latin only — Arabic ligatures must never be split per character.
    const text = h2.textContent;
    h2.textContent = '';
    h2.style.overflow = 'hidden';
    const frag = document.createDocumentFragment();
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.style.display = 'inline-block';
      s.style.whiteSpace = 'pre';
      s.textContent = ch;
      frag.appendChild(s);
    }
    h2.appendChild(frag);
    return $$('.ch', h2);
  }

  function buildDidScrub() {
    didTriggers.forEach((t) => t.kill());
    didTriggers.length = 0;
    $$('.case .did').forEach((p) => {
      const words = p.textContent.trim().split(/\s+/);
      p.innerHTML = words.map((w) => '<span class="w">' + w + '</span>').join(' ');
      const tween = gsap.fromTo($$('.w', p), { opacity: 0.32 }, {
        opacity: 1, stagger: 0.04, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: true }
      });
      didTriggers.push(tween.scrollTrigger);
      didTriggers.push(tween);
    });
  }

  // Internal choreography is language-dependent (Latin titles split per character,
  // accents enter from the reading side), so it is built by a function that the
  // language toggle can re-run for cases that have not been revealed yet.
  const caseState = [];
  function buildCaseInternals(caseEl) {
    const top = $('.case-top', caseEl), titleRow = $('.case-title', caseEl),
      title = $('.case-title h2', caseEl), logo = $('.case-logo', caseEl),
      ar = $('.case-ar', caseEl), caseMeta = $('.case-meta', caseEl),
      blocks = $$('.block', caseEl), quote = $('.quote', caseEl),
      stats = $('.stats', caseEl), cells = $$('.stat', caseEl),
      stack = $('.stack', caseEl), dates = $('.dates', caseEl), cta = $('.cta', caseEl),
      cap = $('.stats-cap', caseEl);
    // Logo, decision quote, dates and stats caption are optional per card
    const statsIn = [cap, stats].filter(Boolean);

    let rule = quote && $('.q-rule', quote);
    if (quote && !rule) {
      rule = document.createElement('span');
      rule.className = 'q-rule';
      rule.setAttribute('aria-hidden', 'true');
      quote.prepend(rule);
    }

    gsap.set([top, caseMeta, ...blocks, quote, stack, dates, cta].filter(Boolean), { autoAlpha: 0, y: 22 });
    gsap.set(titleRow, { autoAlpha: 1, y: 0 });
    if (logo) gsap.set(logo, { autoAlpha: 0, scale: 0.7 });
    gsap.set(ar, { autoAlpha: 0, x: lang === 'ar' ? -26 : 26 });
    gsap.set(statsIn, { autoAlpha: 0, y: 14 });
    gsap.set(cells, { autoAlpha: 0, y: 14, scale: 0.97 });
    if (rule) gsap.set(rule, { scaleX: 0, transformOrigin: lang === 'ar' ? '100% 50%' : '0% 50%' });

    let titleTargets, titleVars;
    if (lang === 'en') {
      titleTargets = splitTitle(title);
      gsap.set(titleTargets, { yPercent: 110 });
      titleVars = { yPercent: 0, duration: 0.7, stagger: 0.035, ease: 'power4.out' };
    } else {
      titleTargets = title;
      gsap.set(title, { autoAlpha: 0, y: 30 });
      titleVars = { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power4.out' };
    }

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out', duration: 0.55 },
      scrollTrigger: { trigger: caseEl, start: 'top 72%' }
    });
    tl.to(top, { autoAlpha: 1, y: 0 }, 0);
    if (logo) tl.to(logo, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' }, 0.05);
    tl.to(titleTargets, titleVars, 0.08)
      .to(ar, { autoAlpha: 1, x: 0, duration: 0.7 }, 0.24)
      .to(caseMeta, { autoAlpha: 1, y: 0 }, 0.3)
      .to(blocks, { autoAlpha: 1, y: 0, stagger: 0.14 }, 0.38);
    if (quote) {
      tl.to(quote, { autoAlpha: 1, y: 0, duration: 0.65 }, 0.58)
        .to(rule, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.62);
    }
    tl.to(statsIn, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06 }, 0.72)
      .to(cells, { autoAlpha: 1, y: 0, scale: 1, stagger: 0.08 }, 0.77)
      .to([stack, dates, cta].filter(Boolean), { autoAlpha: 1, y: 0, stagger: 0.1 }, 0.92);
    return tl;
  }

  /* Everything below the fold is built in idle time, in three short tasks, so
     startup never blocks the main thread while the hero is painting. The CSS
     pre-hides these sections, so deferring their setup is invisible. */
  function initBelowFold() {
  const floor = $('.room-floor');
  if (floor) {
    ScrollTrigger.create({
      trigger: '.cases', start: 'top 65%', end: 'bottom 25%',
      onToggle: (s) => gsap.to(floor, { autoAlpha: s.isActive ? 1 : 0, duration: 0.6, overwrite: 'auto' })
    });
    gsap.fromTo('.room-grid', { y: 40 }, {
      y: -60, ease: 'none',
      scrollTrigger: { trigger: '.cases', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  $$('.case').forEach((caseEl) => {
    gsap.set(caseEl, { transformOrigin: '50% 30%' });

    // Dolly in/out — pseudo-depth, pure 2D compositing
    gsap.fromTo(caseEl, { scale: 0.93, y: 70, autoAlpha: 0.12 }, {
      scale: 1, y: 0, autoAlpha: 1, ease: 'none', overwrite: false,
      scrollTrigger: { trigger: caseEl, start: 'top 96%', end: 'top 45%', scrub: true }
    });
    gsap.fromTo(caseEl, { scale: 1, y: 0, autoAlpha: 1 }, {
      scale: 1.03, y: -44, autoAlpha: 0.3, ease: 'none', immediateRender: false, overwrite: false,
      scrollTrigger: { trigger: caseEl, start: 'bottom 40%', end: 'bottom 4%', scrub: true }
    });

    // Giant numeral: parallax drift + fade-in
    const num = $('.case-num', caseEl);
    gsap.fromTo(num, { yPercent: 26, autoAlpha: 0 }, {
      yPercent: -20, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: caseEl, start: 'top 90%', end: 'bottom top', scrub: true }
    });

    caseState.push({ el: caseEl, tl: buildCaseInternals(caseEl) });

    gsap.to($('.case-top .ar-tag', caseEl), {
      yPercent: 60, ease: 'none',
      scrollTrigger: { trigger: caseEl, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  buildDidScrub();

  /* ---------- Counters ---------- */
  $$('[data-count]').forEach((el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => {
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target, duration: 1.2, ease: 'power2.out',
          onUpdate: () => { el.textContent = String(Math.round(obj.v)); }
        });
      }
    });
  });

  /* ---------- Reveals outside the cases ---------- */
  const rest = $$('[data-reveal]').filter((el) => !el.closest('.case'));
  gsap.set(rest, { autoAlpha: 0, y: 20 });
  const revealBatch = (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.09, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
  ScrollTrigger.batch(rest, { start: 'top 88%', onEnter: revealBatch, onEnterBack: revealBatch });
  // Anything already scrolled past when this runs (deep link, restored scroll) must not stay hidden
  const abovePassed = (el) => el.getBoundingClientRect().bottom < 0;
  const passed = rest.filter(abovePassed);
  if (passed.length) gsap.set(passed, { autoAlpha: 1, y: 0 });
  caseState.forEach((s) => { if (abovePassed(s.el)) s.tl.progress(1); });

  }

  function initBandAndHint() {
  /* ---------- Marquee: fill the full bar, loop seamlessly, react to velocity ---------- */
  const track = $('.marquee-track');
  let marqueeLoop = null;
  if (track) {
    const groupHTML = track.innerHTML;
    const build = () => {
      if (marqueeLoop) marqueeLoop.kill();
      track.innerHTML = groupHTML;
      gsap.set(track, { x: 0 });
      const gw = track.scrollWidth;
      const copies = Math.max(2, Math.ceil((window.innerWidth * 2) / gw));
      track.innerHTML = groupHTML.repeat(copies);
      const shift = gw; // one group width = one seamless cycle
      marqueeLoop = gsap.to(track, {
        x: -shift, ease: 'none', repeat: -1, duration: Math.max(8, shift / 55),
        modifiers: { x: (x) => (parseFloat(x) % shift) + 'px' }
      });
    };
    build();
    let bandActive = false, lastW = window.innerWidth, rw = null;
    // Only rebuild on real width changes — mobile URL-bar show/hide fires resize too
    window.addEventListener('resize', () => {
      clearTimeout(rw);
      rw = setTimeout(() => {
        if (window.innerWidth === lastW) return;
        lastW = window.innerWidth;
        const p = marqueeLoop ? marqueeLoop.progress() : 0;
        build();
        marqueeLoop.progress(p);
        if (!bandActive) marqueeLoop.pause();
      }, 250);
    });
    ScrollTrigger.create({
      trigger: '.marquee-band', start: 'top bottom', end: 'bottom top',
      onToggle: (s) => { bandActive = s.isActive; if (marqueeLoop) s.isActive ? marqueeLoop.play() : marqueeLoop.pause(); }
    });
    // Scroll velocity nudges the belt
    if (lenis) {
      lenis.on('scroll', (e) => {
        if (!marqueeLoop) return;
        const boost = 1 + Math.min(3, Math.abs(e.velocity || 0) * 0.06);
        gsap.to(marqueeLoop, { timeScale: boost, duration: 0.2, overwrite: 'auto' });
      });
    }
  }

  }

  function initPointerFx() {
  /* ---------- Magnetics, attract particles, card texture ---------- */
  if (finePointer) {
    $$('[data-magnet]').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      btn.addEventListener('mousemove', (ev) => {
        const r = btn.getBoundingClientRect();
        xTo((ev.clientX - (r.left + r.width / 2)) * 0.16);
        yTo((ev.clientY - (r.top + r.height / 2)) * 0.22);
      });
      btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });

    $$('.lane').forEach((laneEl) => {
      const pts = [];
      for (let i = 0; i < 7; i++) {
        const pt = document.createElement('span');
        pt.className = 'pt';
        pt.setAttribute('aria-hidden', 'true');
        laneEl.appendChild(pt);
        const angle = (i / 7) * Math.PI * 2 + 0.4;
        const home = { x: Math.cos(angle) * (70 + (i % 3) * 26), y: Math.sin(angle) * (34 + (i % 2) * 14) };
        gsap.set(pt, { x: home.x, y: home.y });
        pts.push({ el: pt, home });
      }
      laneEl.addEventListener('mouseenter', () => {
        pts.forEach((p, i) => gsap.to(p.el, { x: p.home.x * 0.22, y: p.home.y * 0.22, autoAlpha: 0.9, duration: 0.25, ease: 'power2.out', delay: i * 0.015, overwrite: 'auto' }));
      });
      laneEl.addEventListener('mouseleave', () => {
        pts.forEach((p) => gsap.to(p.el, { x: p.home.x, y: p.home.y, autoAlpha: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' }));
      });
    });

    $$('.card').forEach((card) => {
      const fx = document.createElement('span');
      fx.className = 'card-fx';
      fx.setAttribute('aria-hidden', 'true');
      card.prepend(fx);
      const xTo = gsap.quickTo(fx, 'x', { duration: 0.2, ease: 'power2.out' });
      const yTo = gsap.quickTo(fx, 'y', { duration: 0.2, ease: 'power2.out' });
      card.addEventListener('pointermove', (ev) => {
        const r = card.getBoundingClientRect();
        xTo(ev.clientX - r.left - 110);
        yTo(ev.clientY - r.top - 110);
      });
      card.addEventListener('pointerenter', () => gsap.to(fx, { autoAlpha: 1, duration: 0.2, ease: 'power2.out' }));
      card.addEventListener('pointerleave', () => gsap.to(fx, { autoAlpha: 0, duration: 0.2, ease: 'power2.out' }));
    });
  }

  }

  const idle = (fn) => ('requestIdleCallback' in window) ? requestIdleCallback(fn, { timeout: 900 }) : setTimeout(fn, 80);
  let belowFoldStarted = false;
  function startBelowFold() {
    if (belowFoldStarted) return;
    belowFoldStarted = true;
    idle(() => {
      initBelowFold();
      ScrollTrigger.refresh();
      idle(() => { initBandAndHint(); idle(initPointerFx); });
    });
  }
  if (!firstVisit) startBelowFold();

  /* ---------- Language switching (pill) ---------- */
  function switchLang(next) {
    finishHero(); // complete any running entrance before swapping text
    applyLang(next);
    caseState.forEach((s) => {
      const st = s.tl.scrollTrigger;
      const revealed = s.tl.progress() > 0 || (st && st.isActive);
      if (revealed) {
        // Already on screen: the new text simply stays visible
        gsap.set($('.case-title h2', s.el), { clearProps: 'all' });
      } else {
        // Not yet revealed: rebuild the entrance in the new language/direction
        if (st) st.kill();
        s.tl.kill();
        s.tl = buildCaseInternals(s.el);
      }
    });
    buildDidScrub();
    ScrollTrigger.refresh();
  }
  bindLang(switchLang);

  /* ---------- First visit: choose a language, gold wipe, then the entrance plays ---------- */
  if (welcome && firstVisit) {
    welcome.hidden = false;
    doc.classList.add('lock');
    // A reload can restore a deep scroll position (and some browsers do it after
    // this script runs), so pin the page to the top until the intro is done.
    // Only pins while the intro owns the page — a late `load` (slow fonts/CDN) must
    // never yank a reader who has already started scrolling.
    let introRunning = true;
    const pinTop = () => {
      if (!introRunning) return;
      window.scrollTo(0, 0);
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    };
    const releaseIntro = () => { introRunning = false; window.removeEventListener('load', pinTop); };
    pinTop();
    requestAnimationFrame(pinTop);
    window.addEventListener('load', pinTop);
    if (lenis) lenis.stop();
    ScrollTrigger.refresh();
    const wipe = $('.wipe', welcome);
    const inner = $('.welcome-inner', welcome);
    gsap.set(wipe, { scaleX: 0, transformOrigin: '0% 50%' });
    gsap.fromTo(inner, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', delay: 0.15 });
    $$('.welcome-btn', welcome).forEach((btn) => {
      btn.addEventListener('click', () => {
        const choice = btn.dataset.lang;
        const all = $$('.welcome-btn', welcome);
        all.forEach((b) => { b.disabled = true; });
        gsap.timeline()
          .to(all.filter((b) => b !== btn), { autoAlpha: 0, duration: 0.25, ease: 'power2.out' }, 0)
          .to(btn, { scale: 1.06, duration: 0.3, ease: 'power2.out' }, 0)
          .to(wipe, { scaleX: 1, duration: 0.55, ease: 'power3.inOut' }, 0.15)
          .add(() => {
            chooseLang(choice); // swap everything while the page is fully covered
            tourPending = !tourSeen; // the scroll demo becomes step 0 of the tour
            gsap.set(inner, { autoAlpha: 0 });
            gsap.set(welcome, { backgroundColor: 'transparent' });
            gsap.set(wipe, { transformOrigin: choice === 'ar' ? '0% 50%' : '100% 50%' });
            doc.classList.remove('lock');
            releaseIntro();
            if (lenis) lenis.start();
            startBelowFold();
          })
          .to(wipe, { scaleX: 0, duration: 0.6, ease: 'power3.inOut' })
          .add(() => heroTl.play(), '-=0.45')
          .add(() => welcome.remove());
      });
    });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
