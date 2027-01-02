(function () {
  const main = document.getElementById("main");
  const search = document.getElementById("search");
  const themeToggle = document.getElementById("theme-toggle");

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shot(src, alt, size) {
    if (!src) return `<div class="placeholder">لا توجد صورة لهذا القسم بعد.</div>`;
    const dim = size || (window.ATHEER_DEMO_SIZE || {})[src] || {};
    const wh = dim.width && dim.height ? ` width="${dim.width}" height="${dim.height}"` : "";
    return `<figure class="shot"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"${wh} data-zoom><figcaption>${esc(alt)}</figcaption></figure>`;
  }

  function shotList(items, fallback) {
    if (!items || !items.length) return `<div class="placeholder">${esc(fallback)}</div>`;
    return `<div class="shot-stack">${items.map((item, index) => shot(item.src, item.alt || ("لقطة المحرر " + (index + 1)), item)).join("")}</div>`;
  }

  function featureShots(id) {
    const editor = window.ATHEER_EDITOR || {};
    const groups = editor.groups || {};
    const sections = editor.sections || {};
    if (id === "finder") return sections["scent-finder"] || [];
    if (id === "gift-box") return (sections["gift-box"] || []).concat(groups["layout-sales"] || []);
    if (id === "shipping" || id === "upsell") return groups["layout-cart"] || [];
    if (id === "preorder" || id === "size-guide") return groups["layout-product"] || [];
    if (id === "compare") return groups["layout-cards"] || [];
    if (id === "wheel") return (groups["layout-sales"] || []).concat(groups["layout-advanced"] || []);
    return groups["layout-sales"] || [];
  }

  function fields(rows) {
    if (!rows || !rows.length) return "<p class=\"muted\">لا توجد حقول إضافية في هذا القسم.</p>";
    return `<ol class="fields">${rows.map((row) => `<li>
      <h3>${esc(row.label)}</h3>
      <p>${esc(row.does)}</p>
      <p><strong>مثال:</strong> ${esc(row.example)}</p>
      <p class="tip"><strong>نصيحة:</strong> ${esc(row.tip)}</p>
    </li>`).join("")}</ol>`;
  }

  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === name);
    });
  }

  function route() {
    const hash = (location.hash || "#/").replace(/^#/, "");
    const parts = hash.split("/").filter(Boolean);
    const query = (search.value || "").trim();
    if (!parts.length) return renderStart();
    if (parts[0] === "editor") return renderEditor();
    if (parts[0] === "sections" && parts[1]) return renderSection(parts[1]);
    if (parts[0] === "sections") return renderSections(query);
    if (parts[0] === "settings" && parts[1]) return renderSettingsGroup(parts[1]);
    if (parts[0] === "settings") return renderSettings();
    if (parts[0] === "features" && parts[1]) return renderFeature(parts[1]);
    if (parts[0] === "features") return renderFeatures();
    if (parts[0] === "zid") return renderZid();
    if (parts[0] === "faq") return renderFaq();
    if (parts[0] === "support") return renderSupport();
    renderStart();
  }

  function renderStart() {
    setNav("start");
    const presets = (window.ATHEER_PRESETS || []).map((item) => `<li>${esc(item.name)}</li>`).join("");
    main.innerHTML = `<section class="hero">
      <p class="muted">الدليل الرسمي</p>
      <h1>دليل تخصيص ثيم أثير</h1>
      <p class="lead">هذا الدليل يشرح إعدادات الثيم بلغة بسيطة. كل حقل فيه اسمه كما يظهر في المحرر، ومعناه، ومثال، ونصيحة.</p>
      <div class="actions">
        <a class="btn" href="#/editor">طريقة استخدام المحرر</a>
        <a class="btn" href="#/sections">تصفح الأقسام</a>
        <a class="btn" href="#/settings">إعدادات المحرر</a>
        <a class="btn" href="https://rz3ia7.zid.store/" target="_blank" rel="noopener">افتح المتجر التجريبي</a>
      </div>
    </section>
    <section class="panel" style="padding:20px">
      <h2>طريقة استخدام محرر الثيم</h2>
      <ol class="steps">
        <li>افتح لوحة زد، ثم المتجر الإلكتروني، ثم الثيمات، ثم تخصيص ثيم أثير.</li>
        <li>اختر الصفحة من أعلى المحرر.</li>
        <li>أضف قسماً أو أعد ترتيبه أو أخفِه.</li>
        <li>عدّل الحقول، ثم عاين على الجوال، ثم احفظ وانشر.</li>
      </ol>
      <p><a href="#/editor">الخطوات الست مع صور المحرر</a></p>
      ${shot((window.ATHEER_EDITOR.start || {}).overview && window.ATHEER_EDITOR.start.overview.src, window.ATHEER_EDITOR.start.overview && window.ATHEER_EDITOR.start.overview.alt, window.ATHEER_EDITOR.start && window.ATHEER_EDITOR.start.overview)}
      <h3>الأنماط الجاهزة</h3>
      <ul>${presets}</ul>
      <p class="muted">اختيار نوع المتجر يضبط الألوان واستدارة البطاقات. يمكنك بعدها تغيير لون واحد دون أن تفقد الباقي.</p>
    </section>`;
  }

  function renderSections(query) {
    setNav("sections");
    const sections = window.ATHEER_SECTIONS || [];
    const cats = window.ATHEER_CATEGORIES || [];
    const filtered = sections.filter((section) => !query || `${section.name} ${section.does} ${section.settings.map((row) => row.label).join(" ")}`.includes(query));
    const index = cats.map((cat) => {
      const count = filtered.filter((section) => section.cat === cat.id).length;
      return `<a href="#/sections" data-jump="${esc(cat.id)}"><span>${esc(cat.name)}</span><span>${count}</span></a>`;
    }).join("");
    const groups = cats.map((cat) => {
      const items = filtered.filter((section) => section.cat === cat.id);
      if (!items.length) return "";
      return `<section id="${esc(cat.id)}"><h2>${esc(cat.name)}</h2><div class="grid">${items.map((section) => `<a class="card" href="#/sections/${esc(section.id)}">
        ${section.image ? (() => { const dim = (window.ATHEER_DEMO_SIZE || {})[section.image] || {}; const wh = dim.width ? ` width="${dim.width}" height="${dim.height}"` : ""; return `<img src="${esc(section.image)}" alt="${esc(section.name)}" loading="lazy"${wh}>`; })() : `<div class="placeholder">بدون صورة بعد</div>`}
        <h3>${esc(section.name)}</h3>
        <p class="muted">${esc(section.does)}</p>
      </a>`).join("")}</div></section>`;
    }).join("");
    main.innerHTML = `<div class="layout"><aside class="index"><strong>الفهرس</strong>${index}</aside><div>${groups || "<p>لا توجد نتائج.</p>"}</div></div>`;
  }

  function renderSection(id) {
    setNav("sections");
    const section = (window.ATHEER_SECTIONS || []).find((item) => item.id === id);
    if (!section) {
      main.innerHTML = "<p>القسم غير موجود.</p>";
      return;
    }
    main.innerHTML = `<p><a href="#/sections">كل الأقسام</a></p>
      <section class="hero"><h1>${esc(section.name)}</h1><p>${esc(section.does)}</p><p class="muted">أين يظهر: ${esc(section.where)}</p></section>
      <div class="settings-layout">
        <div>
          <h2>إعدادات المحرر</h2>
          ${shotList((window.ATHEER_EDITOR.sections || {})[section.id], "لقطة إعدادات هذا القسم غير متوفرة في الحزمة الحالية.")}
          ${((window.ATHEER_EDITOR.items || {})[section.id] || []).length ? `<h3>عنصر داخل القائمة</h3>${shotList(window.ATHEER_EDITOR.items[section.id], "")}` : ""}
          <h2>النتيجة في المتجر</h2>
          ${shot(section.image, "النتيجة في المتجر")}
          ${section.imageMobile ? shot(section.imageMobile, "النتيجة في المتجر على الجوال") : ""}
        </div>
        <div>
          <h2>إعدادات القسم</h2>
          <p class="muted">الأسماء هنا هي نفسها الظاهرة في محرر الثيم.</p>
          ${fields(section.settings)}
        </div>
      </div>`;
  }

  function renderEditor() {
    setNav("editor");
    const start = (window.ATHEER_EDITOR || {}).start || {};
    main.innerHTML = `<section class="hero">
      <h1>طريقة استخدام محرر الثيم</h1>
      <p class="lead">ست خطوات بسيطة من لوحة زد حتى يظهر التغيير في المتجر.</p>
    </section>
    <section class="panel" style="padding:20px">
      <ol class="steps">
        <li>افتح لوحة زد، ثم المتجر الإلكتروني، ثم الثيمات، ثم تخصيص ثيم أثير.</li>
        <li>من أعلى المحرر اختر الصفحة التي تريد تعديلها، مثل الصفحة الرئيسية.</li>
        <li>أضف قسماً من زر إضافة قسم، أو اسحب الأقسام لإعادة ترتيبها، أو أخفِ قسماً من حقل إخفاء القسم.</li>
        <li>افتح القسم أو مجموعة الإعدادات وعدّل الحقول. في هذا الدليل كل حقل مرقم بنفس الاسم الظاهر في الصورة.</li>
        <li>عاين المتجر على الجوال من زر المعاينة داخل المحرر.</li>
        <li>احفظ ثم انشر حتى يرى الزوار التغيير.</li>
      </ol>
      <h2>شكل المحرر</h2>
      ${shot(start.overview && start.overview.src, start.overview && start.overview.alt, start.overview)}
      <h2>اختيار الصفحة</h2>
      ${shot(start.pages && start.pages.src, start.pages && start.pages.alt, start.pages)}
      <h2>إضافة قسم</h2>
      ${shot(start.add && start.add.src, start.add && start.add.alt, start.add)}
      <h2>نوع المتجر</h2>
      ${shot(start.presets && start.presets.src, start.presets && start.presets.alt, start.presets)}
    </section>`;
  }

  function renderSettings() {
    setNav("settings");
    const groups = window.ATHEER_SETTINGS || [];
    main.innerHTML = `<section class="hero"><h1>إعدادات المحرر</h1><p class="lead">هذه إعدادات الثيم العامة، ورأس الصفحة، والتذييل. افتح المجموعة لترى كل حقل.</p></section>
      <div class="grid">${groups.map((group) => `<a class="card" href="#/settings/${esc(group.id)}"><h3>${esc(group.name)}</h3><p class="muted">${group.settings.length} إعداد</p></a>`).join("")}</div>`;
  }

  function renderSettingsGroup(id) {
    setNav("settings");
    const group = (window.ATHEER_SETTINGS || []).find((item) => item.id === id);
    if (!group) {
      main.innerHTML = "<p>المجموعة غير موجودة.</p>";
      return;
    }
    main.innerHTML = `<p><a href="#/settings">كل الإعدادات</a></p>
      <section class="hero"><h1>${esc(group.name)}</h1><p class="lead">الصورة من محرر زد، وبجانبها شرح كل حقل.</p></section>
      <div class="settings-layout">
        ${shotList((window.ATHEER_EDITOR.groups || {})[group.id], "لقطة هذه اللوحة غير متوفرة بعد.")}
        <div>${fields(group.settings)}</div>
      </div>`;
  }

  function renderFeatures() {
    setNav("features");
    main.innerHTML = `<section class="hero"><h1>أدوات البيع</h1><p class="lead">كل أداة لها خطوات تشغيل من محرر الثيم.</p></section>
      <div class="grid">${(window.ATHEER_FEATURES || []).map((feature) => `<a class="card" href="#/features/${esc(feature.id)}"><h3>${esc(feature.name)}</h3><p class="muted">${esc(feature.summary)}</p></a>`).join("")}</div>`;
  }

  function renderFeature(id) {
    setNav("features");
    const feature = (window.ATHEER_FEATURES || []).find((item) => item.id === id);
    if (!feature) {
      main.innerHTML = "<p>الأداة غير موجودة.</p>";
      return;
    }
    main.innerHTML = `<p><a href="#/features">كل الأدوات</a></p>
      <section class="hero"><h1>${esc(feature.name)}</h1><p>${esc(feature.summary)}</p></section>
      <div class="settings-layout">
        ${shotList(featureShots(feature.id), "لقطة الإعداد غير متوفرة بعد.")}
        <div><h2>طريقة التشغيل</h2><ol class="steps">${feature.steps.map((step) => `<li>${esc(step)}</li>`).join("")}</ol></div>
      </div>`;
  }

  function renderZid() {
    setNav("zid");
    main.innerHTML = `<section class="hero"><h1>ما يأتي تلقائياً من زد</h1><p class="lead">هذه البيانات لا تُكتب داخل الثيم. عدّلها من لوحة زد، والثيم يعرضها.</p></section>
      <section class="panel" style="padding:20px"><ul>
        <li>وسائل الدفع المفعّلة، وأيقوناتها في صفحة المنتج والسلة.</li>
        <li>الرقم الضريبي يظهر فقط إذا كان ظاهراً في إعدادات الضريبة، مع رابط الشهادة إن وُجد.</li>
        <li>رابط المركز السعودي للأعمال من بيانات التواصل في زد.</li>
        <li>الهاتف والبريد والعنوان من إعدادات المتجر.</li>
        <li>نص من نحن من صفحات المتجر أو إعداد التذييل.</li>
        <li>تقييمات المنتجات المعتمدة.</li>
        <li>التصنيفات والمنتجات والأسعار والمخزون.</li>
      </ul></section>`;
  }

  function renderFaq() {
    setNav("faq");
    main.innerHTML = `<section class="hero"><h1>أسئلة شائعة</h1></section>
      <section class="panel" style="padding:20px">
        <h2>غيّرت الإعداد ولم يظهر</h2><p>احفظ ثم انشر. بعدها حدّث صفحة المتجر.</p>
        <h2>القسم لا يظهر</h2><p>تأكد أنه غير مخفي، وأنه مضاف للصفحة الرئيسية من المحرر.</p>
        <h2>الصور مقصوصة</h2><p>ارفع صورة للجوال في الحقل المخصص إن وجد، ولا تعتمد على قص صورة سطح المكتب.</p>
        <h2>العجلة لا تظهر</h2><p>فعّل عجلة الكوبون من أدوات زيادة المبيعات، وتأكد أنك لم تغلقها سابقاً في نفس المتصفح.</p>
        <h2>الشحن المجاني لا يظهر</h2><p>ضع حداً للشحن، أو فعّل قاعدة الشحن في زد، وتأكد أن مكان الشريط ليس مخفياً.</p>
      </section>`;
  }

  function renderSupport() {
    setNav("support");
    main.innerHTML = `<section class="hero"><h1>الدعم</h1><p class="lead">إذا احتجت مساعدة في التخصيص، راسلنا.</p>
      <div class="actions">
        <a class="btn" href="https://wa.me/966560980121" target="_blank" rel="noopener">واتساب 966560980121</a>
        <a class="btn" href="mailto:yassinhelnoshokey2020@gmail.com">yassinhelnoshokey2020@gmail.com</a>
      </div></section>`;
  }

  // Retry temporary image loading failures.
  document.addEventListener("error", (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.closest("#main, #lightbox")) return;
    const attempt = Number(image.dataset.retry || "0");
    const delays = [1000, 3000, 7000];
    if (attempt >= delays.length) return;
    const original = image.dataset.originalSrc || image.getAttribute("src");
    if (!original) return;
    image.dataset.originalSrc = original;
    image.dataset.retry = String(attempt + 1);
    setTimeout(() => {
      if (!image.isConnected) return;
      const url = new URL(original, document.baseURI);
      url.searchParams.set("retry", String(Date.now()));
      image.src = url.href;
    }, delays[attempt]);
  }, true);

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  document.addEventListener("click", (event) => {
    const image = event.target.closest("img[data-zoom]");
    if (image) {
      delete lightboxImage.dataset.retry; delete lightboxImage.dataset.originalSrc;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightbox.hidden = false;
    }
  });
  document.getElementById("lightbox-close").addEventListener("click", () => { lightbox.hidden = true; });
  lightbox.addEventListener("click", (event) => { if (event.target === lightbox) lightbox.hidden = true; });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") lightbox.hidden = true; });
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    themeToggle.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    themeToggle.textContent = next === "dark" ? "الوضع الفاتح" : "الوضع الداكن";
    try { localStorage.setItem("atheer-docs-theme", next); } catch (e) {}
  });
  search.addEventListener("input", () => {
    if (!location.hash.startsWith("#/sections") || location.hash.split("/").length > 2) location.hash = "#/sections";
    else route();
  });
  window.addEventListener("hashchange", route);
  route();
})();
