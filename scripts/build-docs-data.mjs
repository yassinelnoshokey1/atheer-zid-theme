#!/usr/bin/env node
/**
 * Build docs-site data from the real Atheer schemas.
 * Run: node scripts/build-docs-data.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "docs-site", "assets", "js");
const demoDir = path.join(root, "docs-site", "assets", "demo");
const editorDir = path.join(root, "docs-site", "assets", "editor");

const SECTION_COPY = {
  "hero-slider": ["سلايدر كبير في أعلى الصفحة الرئيسية يعرض صوراً وعناوين وأزرار تسوق.", "الصفحة الرئيسية، أول ما يراه الزائر."],
  "trust-strip": ["شريط قصير يطمئن الزائر: شحن، إرجاع، ومنتجات أصلية.", "الصفحة الرئيسية، غالباً تحت السلايدر."],
  "features-icons": ["بطاقات صغيرة تشرح لماذا يشتري العميل من متجرك.", "الصفحة الرئيسية."],
  "categories-strip": ["يعرض تصنيفات المتجر كدوائر أو بطاقات ليسهل التصفح.", "الصفحة الرئيسية."],
  "products-tabs": ["منتجات مقسمة بتبويبات مثل وصل حديثاً والأكثر مبيعاً.", "الصفحة الرئيسية."],
  "scent-finder": ["أسئلة قصيرة تقترح منتجات مناسبة لإجابة الزائر.", "الصفحة الرئيسية. اسمه في المحرر باحث المنتج."],
  "products-grid": ["شبكة منتجات من تصنيف أو اختيار يدوي.", "الصفحة الرئيسية."],
  "scent-pyramid": ["يعرض طبقات العطر: المقدمة والقلب والقاعدة.", "الصفحة الرئيسية أو صفحة المنتج حسب إعداد القسم."],
  "gift-box": ["يختار العميل عدة منتجات ويكوّن صندوق هدية.", "الصفحة الرئيسية."],
  "fragrance-families": ["بطاقات لعائلات أو تشكيلات يختارها التاجر.", "الصفحة الرئيسية."],
  "lookbook": ["إطلالة قديمة محفوظة حتى لا تضيع إعدادات الصفحات الحالية.", "الصفحة الرئيسية إن كان القسم مضافاً. للأقسام الجديدة استخدم صورة قابلة للتسوق."],
  "image-tabs": ["تبويبات بصورة ونص، مناسبة لأوقات اليوم أو الاستخدام.", "الصفحة الرئيسية."],
  "video-banner": ["بانر فيديو مع عنوان وزر.", "الصفحة الرئيسية."],
  "shop-by-need": ["روابط سريعة حسب احتياج العميل.", "الصفحة الرئيسية."],
  "before-after": ["مؤشر يقارن صورتين قبل وبعد.", "الصفحة الرئيسية."],
  bundles: ["يعرض الباقات والمجموعات.", "الصفحة الرئيسية."],
  authenticity: ["بانر يؤكد أصالة المنتجات.", "الصفحة الرئيسية."],
  "scent-stories": ["حكايات قصيرة عن التشكيلة.", "الصفحة الرئيسية."],
  "watch-live": ["بطاقات فيديو قصيرة يمكن مشاهدتها من الصفحة.", "الصفحة الرئيسية."],
  "brands-grid": ["شبكة ماركات المتجر.", "الصفحة الرئيسية."],
  "brands-marquee": ["شريط متحرك بأسماء الدار أو الماركات.", "الصفحة الرئيسية."],
  testimonials: ["آراء العملاء. يمكن جلب تقييمات زد المعتمدة أو كتابة آراء يدوياً.", "الصفحة الرئيسية."],
  "photo-reviews": ["تقييمات مع صور من العملاء.", "الصفحة الرئيسية."],
  "house-links": ["روابط تعريفية مثل من نحن والخدمات.", "الصفحة الرئيسية."],
  "stats-atelier": ["أرقام عن المتجر تظهر بشكل واضح.", "الصفحة الرئيسية."],
  "instagram-gallery": ["معرض صور إنستغرام.", "الصفحة الرئيسية."],
  "journal-rail": ["آخر مقالات المجلة.", "الصفحة الرئيسية."],
  "store-locator": ["فروع المتجر مع العنوان وساعات العمل والخريطة.", "الصفحة الرئيسية."],
  branches: ["نسخة قديمة من قسم الفروع. استخدم فروعنا للأقسام الجديدة.", "الصفحة الرئيسية إن كان القسم مضافاً."],
  "atelier-contact": ["بيانات التواصل: هاتف وبريد ورسالة.", "الصفحة الرئيسية."],
  faq: ["أسئلة شائعة بإجابات قصيرة.", "الصفحة الرئيسية."],
  "trust-payments": ["شارات ثقة ووسائل دفع.", "الصفحة الرئيسية."],
  "recently-viewed": ["يعرض المنتجات التي شاهدها الزائر مؤخراً.", "الصفحة الرئيسية."],
  newsletter: ["نموذج اشتراك في النشرة البريدية.", "الصفحة الرئيسية."],
  "platform-selector": ["بطاقات للمنصات مثل بلايستيشن وإكس بوكس، مناسبة لمتاجر الألعاب.", "الصفحة الرئيسية."],
  "brand-story": ["قصة البراند مع أرقام وخط زمني.", "الصفحة الرئيسية."],
  "shoppable-look": ["صورة عليها نقاط. كل نقطة تفتح منتجاً يمكن إضافته للسلة.", "الصفحة الرئيسية."],
  "shoppable-reels": ["صف فيديوهات عمودية مرتبطة بمنتجات.", "الصفحة الرئيسية."],
  "store-rating": ["تقييم المتجر من تقييمات المنتجات إن وجدت.", "الصفحة الرئيسية."],
  "banner-edit": ["بانر بجانب منتجات مختارة.", "الصفحة الرئيسية."],
  "film-edit": ["مشهد بصري مع منتجات.", "الصفحة الرئيسية."],
  "editorial-cards": ["بطاقات تحريرية بصورة وعنوان.", "الصفحة الرئيسية."],
  "gift-banner": ["بانر للهدايا.", "الصفحة الرئيسية."],
  "gift-cards": ["بطاقات مبالغ الهدايا.", "الصفحة الرئيسية."],
  "image-with-text": ["صورة بجانب نص وزر.", "الصفحة الرئيسية."],
  "countdown-offer": ["عرض بوقت محدد وعدّاد.", "الصفحة الرئيسية."],
  "product-spotlight": ["منتج واحد بارز مع صوره.", "الصفحة الرئيسية."],
  "promo-banners-grid": ["شبكة بانرات ترويجية.", "الصفحة الرئيسية."],
  "rich-text": ["نص تعريفي عن العلامة.", "الصفحة الرئيسية."],
  "stagger-looks": ["إطلالات بارتفاعات متدرجة.", "الصفحة الرئيسية."],
  "atelier-products": ["منتجات على خلفية هادئة.", "الصفحة الرئيسية."],
  "note-compare": ["مقارنة مزايا بين خيارين.", "الصفحة الرئيسية."],
};

const CATEGORY_OF = {
  "hero-slider": "banners", "video-banner": "banners", "banner-edit": "banners", "gift-banner": "banners",
  "promo-banners-grid": "banners", "countdown-offer": "banners", authenticity: "banners", "image-with-text": "banners",
  "products-grid": "products", "products-tabs": "products", "product-spotlight": "products", bundles: "products",
  "recently-viewed": "products", "atelier-products": "products", "gift-box": "products", "scent-finder": "products",
  "categories-strip": "links", "shop-by-need": "links", "house-links": "links", "fragrance-families": "links",
  "platform-selector": "links",
  lookbook: "media", "shoppable-look": "media", "shoppable-reels": "media", "before-after": "media",
  "image-tabs": "media", "film-edit": "media", "watch-live": "media", "instagram-gallery": "media",
  "stagger-looks": "media", "editorial-cards": "media",
  "brands-grid": "brands", "brands-marquee": "brands",
};

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function ar(value, fallback = "") {
  if (!value) return fallback;
  if (typeof value === "string") return value;
  return value.ar || value.en || fallback;
}

function exampleFor(setting) {
  if (setting.default !== undefined && setting.default !== null && setting.default !== "") {
    if (typeof setting.default === "boolean") return setting.default ? "مفعّل" : "متوقف";
    if (typeof setting.default === "object") return "القيمة المحفوظة في المحرر";
    return String(setting.default);
  }
  const type = setting.type;
  if (type === "checkbox") return "مفعّل أو متوقف";
  if (type === "image") return "صورة بصيغة JPG أو WebP";
  if (type === "color") return "#3B1323";
  if (type === "select" && setting.options && setting.options[0]) return ar(setting.options[0].label, setting.options[0].value);
  if (type === "list") return "صف واحد أو أكثر حسب حد القسم";
  if (type === "number" || type === "range") return "رقم مثل 4";
  if (type === "category") return "تصنيف من متجرك";
  if (type === "products") return "منتجات تختارها من القائمة";
  return "نص قصير وواضح";
}

function tipFor(setting) {
  const info = ar(setting.info);
  if (setting.type === "image") return "ارفع صورة واضحة، واترك الحقل فارغاً إذا أردت استخدام صورة المتجر إن وُجدت.";
  if (setting.type === "checkbox") return "إذا لم تكن متأكداً، اترك القيمة الافتراضية.";
  if (setting.id === "hide") return "فعّله فقط إذا أردت إخفاء القسم دون حذفه.";
  if (info && info.length < 140) return info;
  return "احفظ التغيير ثم افتح المتجر لتتأكد من الشكل.";
}

function explain(setting) {
  const info = ar(setting.info);
  const label = ar(setting.label, setting.id);
  if (info && !info.startsWith("النص الظاهر") && !info.startsWith("العنوان الظاهر")) return info;
  const type = setting.type;
  if (type === "checkbox") return `يشغّل أو يوقف خيار «${label}».`;
  if (type === "image") return `الصورة التي تظهر لهذا الحقل: ${label}.`;
  if (type === "list") return `قائمة عناصر داخل «${label}». افتح كل عنصر وعدّل حقوله.`;
  if (type === "select") return `اختيار واحد من القائمة لضبط «${label}».`;
  if (type === "color") return `لون «${label}» كما يظهر للزائر.`;
  return `النص أو القيمة التي تظهر في «${label}».`;
}

function flattenSettings(settings, prefix = "") {
  const rows = [];
  for (const setting of settings || []) {
    const label = ar(setting.label, setting.id);
    rows.push({
      id: prefix ? `${prefix}.${setting.id}` : setting.id,
      label,
      type: setting.type || "text",
      does: explain(setting),
      example: exampleFor(setting),
      tip: tipFor(setting),
      default: setting.default === undefined ? "" : setting.default,
    });
    if (setting.type === "list" && setting.settings) {
      rows.push(...flattenSettings(setting.settings, setting.id));
    }
  }
  return rows;
}

function demoImage(id) {
  const file = path.join(demoDir, `${id}.jpg`);
  return fs.existsSync(file) ? `assets/demo/${id}.jpg` : "";
}

function editorFile(name) {
  return `assets/editor/${name}`;
}

const sections = fs.readdirSync(path.join(root, "sections"))
  .filter((name) => name.endsWith(".schema.json"))
  .sort()
  .map((name) => {
    const id = name.replace(".schema.json", "");
    const schema = readJson(path.join(root, "sections", name));
    const copy = SECTION_COPY[id] || [`قسم «${ar(schema.name, id)}» في واجهة المتجر.`, "الصفحة الرئيسية بعد إضافته من المحرر."];
    return {
      id,
      cat: CATEGORY_OF[id] || "content",
      name: ar(schema.name, id),
      nameEn: (schema.name && schema.name.en) || id,
      does: copy[0],
      where: copy[1],
      image: demoImage(id),
      imageMobile: fs.existsSync(path.join(demoDir, `${id}-mobile.jpg`)) ? `assets/demo/${id}-mobile.jpg` : "",
      editor: editorFile(`section-${id}.png`),
      editorList: editorFile(`section-${id}-list.png`),
      settings: flattenSettings(schema.settings),
    };
  });

const categories = [
  { id: "banners", name: "السلايدر والبانرات" },
  { id: "products", name: "المنتجات" },
  { id: "links", name: "التصنيفات والروابط" },
  { id: "media", name: "الصور والفيديو" },
  { id: "brands", name: "الماركات" },
  { id: "content", name: "المحتوى والمعلومات" },
];

function schemaGroups(file, scope) {
  const schema = readJson(path.join(root, file));
  return (schema.groups || []).map((group) => ({
    id: `${scope}-${group.id}`,
    scope,
    name: ar(group.name, group.id),
    editor: editorFile(`${scope}-${group.id}.png`),
    settings: flattenSettings(group.settings),
  }));
}

const settingsGroups = [
  ...schemaGroups("layout.schema.json", "layout"),
  ...schemaGroups("header.schema.json", "header"),
  ...schemaGroups("footer.schema.json", "footer"),
];

const features = [
  {
    id: "wheel",
    name: "عجلة الكوبون",
    summary: "نافذة يلعب فيها الزائر مرة واحدة وقد يحصل على كوبون.",
    editor: editorFile("layout-sales.png"),
    steps: [
      "افتح لوحة زد ثم المتجر الإلكتروني ثم تخصيص الثيم.",
      "افتح مجموعة أدوات زيادة المبيعات.",
      "فعّل عجلة الكوبون.",
      "من متقدم اضبط متى تظهر العجلة وأقسام الجوائز.",
      "احفظ وانشر، ثم افتح المتجر وتأكد أن العجلة تظهر مرة واحدة.",
    ],
    settings: ["wheel_enabled", "wheel_trigger", "wheel_segments"],
  },
  {
    id: "gift-box",
    name: "صندوق الهدية",
    summary: "قسم يختار منه العميل عدة منتجات ويكوّن صندوقاً. تغليف الهدية خيار منفصل في السلة.",
    editor: editorFile("section-gift-box.png"),
    steps: [
      "من الصفحة الرئيسية أضف قسم صمّم صندوق هديتك.",
      "اختر التصنيف وعدد القطع 3 أو 4.",
      "إن أردت عرض خصم، اكتب نسبة خصم الصندوق. الخصم الفعلي يكون من عرض داخل زد.",
      "لتغليف الهدية افتح أدوات زيادة المبيعات وفعّل تغليف الهدية.",
      "احفظ وانشر.",
    ],
    settings: ["gift_enabled", "gift_label"],
  },
  {
    id: "tiers",
    name: "عروض الكمية",
    summary: "يعرض للعميل خصماً عند شراء أكثر من قطعة.",
    editor: editorFile("layout-sales.png"),
    steps: [
      "افتح تخصيص الثيم ثم أدوات زيادة المبيعات.",
      "فعّل خصم الكمية.",
      "من متقدم أضف شرائح الكمية ونسبة الخصم.",
      "احفظ وافتح صفحة منتج لترى الأزرار.",
    ],
    settings: ["tiers_enabled", "tiers"],
  },
  {
    id: "shipping",
    name: "شريط الشحن المجاني",
    summary: "يوضح للعميل كم تبقى ليصل للشحن المجاني.",
    editor: editorFile("layout-cart.png"),
    steps: [
      "افتح تخصيص الثيم ثم السلة والشحن.",
      "اكتب حد الشحن المجاني، أو اتركه ليُقرأ من قاعدة الشحن في زد إن وُجدت.",
      "اختر أين يظهر الشريط: الرأس أو السلة أو الاثنين.",
      "فعّل تقدّم الشحن فقط إذا أردت الشريط المتحرك.",
      "احفظ وأضف منتجاً للسلة لترى الرسالة.",
    ],
    settings: ["free_shipping_threshold", "shipping_where", "shipping_progress"],
  },
  {
    id: "upsell",
    name: "اقتراحات السلة",
    summary: "يقترح منتجات تكمل السلة أو توصل للشحن المجاني.",
    editor: editorFile("layout-cart.png"),
    steps: [
      "افتح السلة والشحن في تخصيص الثيم.",
      "فعّل اقتراحات درج السلة واقتراح إكمال الشحن.",
      "اختر تصنيف الاقتراحات وعددها بين 2 و 4.",
      "احفظ وافتح درج السلة.",
    ],
    settings: ["drawer_upsell", "upsell_count", "upsell_category"],
  },
  {
    id: "preorder",
    name: "الطلب المسبق وتنبيه التوفر",
    summary: "شارة طلب مسبق، ونموذج نبّهني عندما يعود المنتج.",
    editor: editorFile("layout-product.png"),
    steps: [
      "افتح صفحة المنتج في تخصيص الثيم وفعّل تنبيه عودة المخزون.",
      "من أدوات زيادة المبيعات فعّل شارة الطلب المسبق.",
      "من متقدم اكتب وسم الطلب المسبق وتاريخ التوفر إن وجد.",
      "التنبيه يستخدم بريد زد الأصلي. احفظ وجرّب على منتج غير متوفر.",
    ],
    settings: ["notify_back", "preorder_enabled", "preorder_tag"],
  },
  {
    id: "installments",
    name: "عرض التقسيط",
    summary: "يعرض إمكانية التقسيط إذا كانت وسيلة التقسيط مفعّلة في زد.",
    editor: editorFile("layout-sales.png"),
    steps: [
      "فعّل تابي أو تمارا أو مزود التقسيط من إعدادات الدفع في زد.",
      "في تخصيص الثيم افتح أدوات زيادة المبيعات.",
      "فعّل معلومات التقسيط.",
      "احفظ وافتح صفحة منتج فوق الحد الأدنى.",
    ],
    settings: ["installments_enabled"],
  },
  {
    id: "size-guide",
    name: "دليل المقاسات",
    summary: "رابط في صفحة المنتج يفتح جدول المقاسات.",
    editor: editorFile("layout-product.png"),
    steps: [
      "افتح صفحة المنتج في تخصيص الثيم.",
      "فعّل دليل المقاسات.",
      "أضف نصاً أو صورة، أو جدولاً حسب التصنيف.",
      "احفظ وافتح منتجاً من ذلك التصنيف.",
    ],
    settings: ["size_guide", "size_charts"],
  },
  {
    id: "compare",
    name: "مقارنة المنتجات",
    summary: "زر على بطاقة المنتج يضيفه لقائمة مقارنة.",
    editor: editorFile("layout-cards.png"),
    steps: [
      "افتح بطاقات المنتجات في تخصيص الثيم.",
      "فعّل زر المقارنة.",
      "احفظ وافتح صفحة تصنيف.",
      "اضغط زر المقارنة على منتجين ثم افتح قائمة المقارنة.",
    ],
    settings: ["show_compare"],
  },
  {
    id: "finder",
    name: "باحث المنتج",
    summary: "قسم أسئلة قصيرة يقترح منتجات حسب إجابات الزائر.",
    editor: editorFile("section-scent-finder.png"),
    steps: [
      "من الصفحة الرئيسية أضف قسم باحث المنتج.",
      "عدّل الأسئلة والإجابات من إعدادات القسم.",
      "اربط كل إجابة بتصنيف أو منتجات.",
      "احفظ وجرّب الأسئلة من المتجر.",
    ],
    settings: [],
  },
];

const presets = fs.readdirSync(path.join(root, "presets"))
  .filter((name) => name.endsWith(".json"))
  .map((name) => {
    const data = readJson(path.join(root, "presets", name));
    return { id: name.replace(".json", ""), name: ar(data.name, name), sections: (data.presets || []).length };
  });

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(editorDir, { recursive: true });
fs.mkdirSync(demoDir, { recursive: true });

const sectionsJs = `window.ATHEER_CATEGORIES = ${JSON.stringify(categories, null, 2)};\nwindow.ATHEER_SECTIONS = ${JSON.stringify(sections, null, 2)};\n`;
const featuresJs = `window.ATHEER_SETTINGS = ${JSON.stringify(settingsGroups, null, 2)};\nwindow.ATHEER_FEATURES = ${JSON.stringify(features, null, 2)};\nwindow.ATHEER_PRESETS = ${JSON.stringify(presets, null, 2)};\n`;
fs.writeFileSync(path.join(outDir, "sections-data.js"), sectionsJs);
fs.writeFileSync(path.join(outDir, "features-data.js"), featuresJs);

const indexLines = [
  "# خريطة صور محرر الثيم. ضع الملف بنفس الاسم داخل هذا المجلد.",
  "add-section.png | نافذة إضافة قسم في محرر الثيم",
  ...settingsGroups.map((group) => `${path.basename(group.editor)} | لوحة ${group.name}`),
  ...sections.map((section) => `${path.basename(section.editor)} | إعدادات قسم ${section.name}`),
  ...sections.filter((section) => section.settings.some((row) => row.type === "list")).map((section) => `${path.basename(section.editorList)} | عنصر قائمة داخل قسم ${section.name}`),
];
fs.writeFileSync(path.join(editorDir, "index.txt"), indexLines.join("\n") + "\n");

console.log(`sections ${sections.length}`);
console.log(`settings groups ${settingsGroups.length}`);
console.log(`features ${features.length}`);
