# Atheer (أثير) — Zid Vitrin Theme

**Version 1.0.24** · Arabic-first storefront theme for Zid · Apache License 2.0

This repository is the source of truth for the Atheer theme.

- [English](#english)
- [العربية](#العربية)

---

## English

### What Atheer is

Atheer is a production-ready Zid Vitrin storefront theme for any catalog: fashion, perfume, electronics, gaming, beauty, food, furniture, kids, and digital products. It is Arabic-first with right-to-left layout, full English localization, a merchant-controlled Theme Editor, and conversion-focused shopping flows. The default demo stays perfume and thobes.

Merchants change colors, type, homepage sections, header, and footer from the Theme Editor. Developers keep the Jinja templates, schemas, locales, and assets in this repository, then package a ZIP for Zid Partners.

### Features

- Arabic-first RTL storefront with English localization and LTR when the active language is left-to-right
- Theme Editor control of colors, radii, fonts, store style, product cards, commerce tools, and motion
- Six store style presets: Luxury/Perfume, Fashion/Thobes, Electronics, Gaming, Beauty, and Minimal
- 45 homepage section types, each with bilingual labels and its own schema
- Sales tools: installments, cart gift wrap, quantity tiers, pre-order alerts, seasonal mode, and a coupon wheel
- Product cards with ratings, sale badges, quick add, swatches, spec chips, compare, countdown, and platform tags
- Header with desktop, mobile, and dark-mode logos, search, sticky behavior, mega/dropdown/simple menus, and an announcement bar
- Official Zid language and currency switcher in the header and mobile menu
- Cart, product, listing, account, blog, brand, FAQ, and legal pages for Vitrin
- Built-in storefront tools that replace common paid apps, each as a Theme Editor toggle
- Light, dark, or device color mode, optional preloader, WhatsApp button, and welcome popup
- Local validation script and Vitrin CLI packaging for Partner Dashboard upload

The theme does not invent viewer counts, recent orders, or stock. Tracking pixels stay in Zid store settings or official apps. Custom JavaScript belongs in Partner Dashboard storefront snippets, not in a theme field.

### The 41 section types

Add, remove, and reorder these homepage modules in the Theme Editor. Each section has bilingual labels, hide and spacing controls, and its own schema.

| # | File | English | العربية |
| --- | --- | --- | --- |
| 1 | `sections/hero-slider.jinja` | Hero slider | سلايدر الواجهة |
| 2 | `sections/trust-strip.jinja` | Trust strip | شريط الثقة |
| 3 | `sections/features-icons.jinja` | Why us | لماذا نحن |
| 4 | `sections/categories-strip.jinja` | Categories strip | شريط التصنيفات |
| 5 | `sections/products-tabs.jinja` | Tabbed products | منتجات بتبويبات |
| 6 | `sections/products-grid.jinja` | Products grid | شبكة المنتجات |
| 7 | `sections/promo-banners-grid.jinja` | Promo banners grid | شبكة البانرات |
| 8 | `sections/image-with-text.jinja` | Image with text | صورة مع نص |
| 9 | `sections/product-spotlight.jinja` | Product spotlight | منتج مميز |
| 10 | `sections/fragrance-families.jinja` | Collections and feature cards | التشكيلات وبطاقات المزايا |
| 11 | `sections/countdown-offer.jinja` | Countdown offer | عرض بعدّاد |
| 12 | `sections/lookbook.jinja` | Pieces that suit your look | قطع تليق بإطلالتك |
| 13 | `sections/video-banner.jinja` | Video banner | بانر فيديو |
| 14 | `sections/shop-by-need.jinja` | Shop by need | تسوق حسب الاحتياج |
| 15 | `sections/gift-banner.jinja` | Gift banner | بانر الهدايا |
| 16 | `sections/bundles.jinja` | Bundles | الباقات |
| 17 | `sections/brands-grid.jinja` | Brands grid | شبكة الماركات |
| 18 | `sections/authenticity.jinja` | Authenticity banner | بانر الأصالة |
| 19 | `sections/watch-live.jinja` | Watch it live | شاهده مباشرة |
| 20 | `sections/editorial-cards.jinja` | Editorial cards | بطاقات تحريرية |
| 21 | `sections/rich-text.jinja` | Brand story | قصة العلامة |
| 22 | `sections/instagram-gallery.jinja` | Instagram gallery | معرض إنستغرام |
| 23 | `sections/testimonials.jinja` | Testimonials | آراء العملاء |
| 24 | `sections/branches.jinja` | Store branches | فروع المتجر |
| 25 | `sections/newsletter.jinja` | Newsletter | النشرة البريدية |
| 26 | `sections/faq.jinja` | FAQ | الأسئلة الشائعة |
| 27 | `sections/scent-finder.jinja` | Product finder | باحث المنتج |
| 28 | `sections/note-compare.jinja` | Compare features | مقارنة المزايا |
| 29 | `sections/before-after.jinja` | Before and after | قبل وبعد |
| 30 | `sections/trust-payments.jinja` | Trust and payment | الثقة والدفع |
| 31 | `sections/stats-atelier.jinja` | House numbers | أرقام الدار |
| 32 | `sections/scent-stories.jinja` | Collection stories | حكايات التشكيلة |
| 33 | `sections/journal-rail.jinja` | Journal rail | من المجلة |
| 34 | `sections/house-links.jinja` | House links | روابط الدار |
| 35 | `sections/brands-marquee.jinja` | House names | أسماء الدار |
| 36 | `sections/atelier-products.jinja` | Products on a quiet ground | منتجات على أرض هادئة |
| 37 | `sections/banner-edit.jinja` | Banner with products | بانر مع منتجات |
| 38 | `sections/film-edit.jinja` | Film with products | فيلم مع منتجات |
| 39 | `sections/stagger-looks.jinja` | Staggered looks | إطلالات متدرجة |
| 40 | `sections/image-tabs.jinja` | Looks by hour | إطلالات حسب الساعة |
| 41 | `sections/atelier-contact.jinja` | House contact | تواصل مع الدار |
| 42 | `sections/recently-viewed.jinja` | Recently viewed | شوهد مؤخراً |
| 43 | `sections/photo-reviews.jinja` | Photo reviews | صور تقييمات العملاء |
| 44 | `sections/platform-selector.jinja` | Platform selector | اختيار المنصة |
| 45 | `sections/gift-cards.jinja` | Gift cards and top-up | بطاقات الهدايا والشحن |

A Partner Dashboard ZIP install does not apply `templates/home.json`. Until the merchant saves homepage sections, `templates/home.jinja` renders the starter homepage in `components/home-fallback.jinja`. Upload `presets/default.json` in the Partner Dashboard if the Theme Editor should open with those starter sections already listed.

### Theme Editor settings

Open the store Theme Editor after the theme is installed. Settings are grouped as follows.

**Theme Settings** (`layout.schema.json`)

The merchant guide is `docs/merchant-guide.md`. Theme Settings now use eight groups, and every setting has Arabic and English help:

- **Identity and colors:** one-click store type (perfume and luxury, fashion, electronics, gaming, beauty, or minimal), main colors, radius, light or dark mode, and favicon
- **Fonts:** Arabic body font, heading font, Latin fallback, base size, and heading weight
- **Product cards:** columns, ratings, sale badge, quick add, notes, swatches, badges, compare, platform tags, and search rails
- **Product page:** sticky add-to-cart, Buy now, stock, delivery, related products, size guide, payment icons, and recently viewed
- **Cart and shipping:** free-shipping threshold, where the shipping bar appears, empty-cart suggestions, and the payment icon override
- **Sales tools:** installments, gift wrap, quantity tiers, pre-order, seasonal mode, coupon wheel, and welcome popup
- **Contact:** WhatsApp and Telegram
- **Advanced:** detailed colors, motion, cookie bar, age gate, coming-soon screen, and sales-tool details

Older saved keys still work. The theme reads the new key first, then the previous key.

**Header** (`header.schema.json`): logos and height, search, sticky behavior, menu style, and announcement bar messages, height, speed, and schedule.

**Footer** (`footer.schema.json`): about text, extra link groups, commercial registration, and Saudi Business Center number. On phones the footer columns collapse into accordions.

`layout.jinja` injects every token as a CSS custom property such as `--atheer-primary` and `--atheer-font-body`. Changing a Theme Settings value updates the storefront without hardcoded color or font overrides.

### Theme Editor preview and popups

The live store and `*.dev.zid.store` send `X-Frame-Options: SAMEORIGIN` and CSP `frame-ancestors 'self' https://*.zid.sa`. Those headers come from Zid. The theme has no CSP meta tag and no frame-busting script. A preview iframe whose parent is not the store origin or `https://*.zid.sa` is refused by the browser before theme code runs.

Inside a framed preview, or when the Zid preview flag is present, the theme does not open the coupon wheel, welcome popup, exit popup, or age gate. It also does not follow login or checkout links. `/auth/login` redirects to `https://sso.zid.store`, and that host sends `X-Frame-Options: DENY` and `frame-ancestors 'none'`. Checkout can reach the same login redirect. The theme has no `target="_top"` forms. The only `window.top` read is wrapped in `try/catch`.

The coupon wheel dialog uses `.wheel-popup`, not `.modal`. Its card is shown only after the popup receives `is-open`. Welcome, exit, quick view, compare, and size guide already use `.modal` and `is-open`. The installment note used a `.modal-card` inside `.gallery-lightbox` and is now forced visible.

Starter presets live in `presets/`: `default.json` and `luxury.json` keep the perfume and thobe demo. `fashion.json`, `electronics.json`, `gaming.json`, `beauty.json`, and `minimal.json` use the matching style preset.

### Multi-language and multi-currency

Source strings live in templates as `_("English phrase")`. Arabic and English catalogs are in `locale/ar/LC_MESSAGES/messages.po` and `locale/en/LC_MESSAGES/messages.po`.

`layout.jinja` sets `<html lang>` and `dir` from `session.lang` and `session.locale.language.direction`, so Arabic renders RTL and English or other LTR languages render LTR. CSS uses logical properties such as `margin-inline`, `padding-inline`, and `inset-inline`.

Prices always come from Zid formatted fields (`formatted_price`, `formatted_sale_price`, cart `value_string`) and the active `session.currency`. When the store has VAT active, the product page and cart say whether that price includes VAT. Payment icons in the footer, product page, cart, and cart drawer follow the store enabled methods, with an optional merchant override list. Checkout stays on `/locales/<language>-<country>?redirect_to=/checkout`. Search uses `templates/products.jinja` with the `q` query. Account login and registration stay on Zid SSO. The header globe and the mobile language/currency row open Zid’s official Region & Language dialog. The control shows the active language and currency and hides when the store has only one language and one currency or country.

### How to build the upload ZIP

From the repository root:

```bash
python3 scripts/validate.py
msgfmt --check -o /tmp/atheer-ar.mo locale/ar/LC_MESSAGES/messages.po
msgfmt --check -o /tmp/atheer-en.mo locale/en/LC_MESSAGES/messages.po
```

Preferred package, with the Vitrin CLI:

```bash
npm install -g @zidsa/vitrin-cli
vitrin login
vitrin build
```

`vitrin build` validates the theme and writes a distributable `.zip`. You can also preview on a development store:

```bash
vitrin preview <store-id> --build
```

Manual ZIP, if you are not using the CLI: zip the theme files so `theme.json`, `layout.jinja`, `header.jinja`, `footer.jinja`, `sections/`, `templates/`, `components/`, `assets/`, `locale/`, and `presets/` sit at the **root of the archive**. Do not wrap them in an extra folder, and do not include `.git`.

```bash
python3 scripts/package.py /cursor/stores/self/artifacts/atheer-zid-theme-upload-1.0.24.zip
zip -r atheer-zid-theme-1.0.24.zip \
  theme.json layout.jinja layout.json layout.schema.json \
  header.jinja header.json header.schema.json \
  footer.jinja footer.json footer.schema.json \
  assets components locale presets sections templates
```

After preview, append `/validate` to the preview URL to open Zid’s theme validation report.

### How to upload via Zid Partners

1. Sign in to the [Zid Partner Dashboard](https://partner.zid.sa).
2. Open **My Themes → Themes Management**.
3. Click **Create New Theme**.
4. Enter the theme name and upload the ZIP package.
5. Fill Theme Details: price, description, display information, industries, and catalog sizes.
6. Upload 3–9 theme images: desktop 4:3 (800×600 to 1600×1200) and mobile 9:16 (360×640 to 720×1280).
7. Accept the Zid terms, then **Save Draft** or **Submit to Publish**.

To ship a later version of a published theme: open the theme, go to **Update Theme**, choose Major, Minor, or Patch, upload the new ZIP, describe the changes, then save or submit.

Upload `presets/default.json` (and any niche preset you want merchants to start from) with the theme version, as Zid documents for theme presets.

A public theme goes through Zid review. A private theme for a specific merchant can be installed on that store from the Partner Dashboard. You can also push from the CLI with `vitrin push --store <dev-store-email>` after `vitrin login`.

### Theme structure

```text
atheer-zid-theme/
├── layout.jinja / layout.schema.json / layout.json
├── header.jinja / header.schema.json / header.json
├── footer.jinja / footer.schema.json / footer.json
├── theme.json
├── sections/          # 41 homepage modules + matching *.schema.json
├── components/        # Product card, filters, drawers, JSON-LD, pagination
├── templates/         # Vitrin routes and account pages
├── assets/            # CSS, JS, SVG placeholders
├── locale/ar|en/LC_MESSAGES/messages.po
├── presets/           # Default and niche Theme Editor presets
└── scripts/validate.py
```

### License

This project is licensed under the Apache License 2.0. See [LICENSE](LICENSE).

---

## العربية

### ما هو أثير

أثير ثيم واجهة متجر جاهز للإنتاج على منصة زد Vitrin، ويصلح لأي كتالوج: الأزياء، العطور، الإلكترونيات، الألعاب، التجميل، الأغذية، الأثاث، مستلزمات الأطفال، والمنتجات الرقمية. الثيم عربي أولاً باتجاه من اليمين إلى اليسار، مع تعريب إنجليزي كامل، ومحرر ثيم يتحكم فيه التاجر، ومسارات شراء تركّز على التحويل. العرض الافتراضي يبقى للعطور والأثواب.

يغيّر التاجر الألوان والخطوط وأقسام الصفحة الرئيسية والرأس والتذييل من محرر الثيم. ويحتفظ المطوّر بقوالب Jinja والمخططات وملفات اللغة والأصول في هذا المستودع، ثم يجهّز ملف ZIP للرفع عبر شركاء زد.

### المزايا

- واجهة عربية أولاً مع دعم الإنجليزية واتجاه من اليسار إلى اليمين عندما تكون اللغة النشطة كذلك
- تحكم كامل من محرر الثيم في الألوان والانحناءات والخطوط وأسلوب المتجر وبطاقة المنتج وأدوات التجارة والحركة
- ستة أساليب جاهزة: فاخر/عطور، أزياء/أثواب، إلكترونيات، ألعاب، تجميل، وبسيط
- 45 نوع قسم للصفحة الرئيسية، ولكل قسم تسميات ثنائية اللغة ومخطط خاص
- أدوات مبيعات: التقسيط، وتغليف الهدية في السلة، وخصم الكمية، وتنبيه الطلب المسبق، ووضع الموسم، وعجلة الكوبون
- بطاقة منتج مع التقييم وشارة التخفيض والإضافة السريعة وعينات الألوان وشرائح المواصفات والمقارنة والعدّاد وشارات المنصة
- رأس الصفحة مع شعار سطح المكتب والجوال والوضع الداكن، والبحث، والتثبيت، والقائمة الضخمة أو المنسدلة أو البسيطة، وشريط الإعلانات
- مبدّل اللغة والعملة الرسمي من زد في الرأس وقائمة الجوال
- صفحات السلة والمنتج والقوائم والحساب والمدونة والعلامات والأسئلة والصفحات النظامية
- أدوات متجر مدمجة تغني عن تطبيقات مدفوعة شائعة، وكل أداة خيار يمكن إيقافه من محرر الثيم
- وضع فاتح أو داكن أو حسب الجهاز، وشاشة تحميل اختيارية، وزر واتساب، ونافذة ترحيب
- سكربت تحقق محلي وتغليف عبر أداة Vitrin لرفع الملف في لوحة الشريك

الثيم لا يخترع عدد المشاهدات أو الطلبات الأخيرة أو المخزون. بكسلات التتبع تبقى في إعدادات المتجر أو التطبيقات الرسمية. JavaScript المخصص يُضاف عبر مقتطفات لوحة الشريك، وليس عبر حقل داخل الثيم.

### أنواع الأقسام الـ 41

أضف هذه الوحدات أو احذفها أو أعد ترتيبها من محرر الثيم. لكل قسم تسميات بالعربية والإنجليزية، وخيارات إخفاء ومسافات، ومخطط خاص.

| # | الملف | العربية | English |
| --- | --- | --- | --- |
| 1 | `sections/hero-slider.jinja` | سلايدر الواجهة | Hero slider |
| 2 | `sections/trust-strip.jinja` | شريط الثقة | Trust strip |
| 3 | `sections/features-icons.jinja` | لماذا نحن | Why us |
| 4 | `sections/categories-strip.jinja` | شريط التصنيفات | Categories strip |
| 5 | `sections/products-tabs.jinja` | منتجات بتبويبات | Tabbed products |
| 6 | `sections/products-grid.jinja` | شبكة المنتجات | Products grid |
| 7 | `sections/promo-banners-grid.jinja` | شبكة البانرات | Promo banners grid |
| 8 | `sections/image-with-text.jinja` | صورة مع نص | Image with text |
| 9 | `sections/product-spotlight.jinja` | منتج مميز | Product spotlight |
| 10 | `sections/fragrance-families.jinja` | التشكيلات وبطاقات المزايا | Collections and feature cards |
| 11 | `sections/countdown-offer.jinja` | عرض بعدّاد | Countdown offer |
| 12 | `sections/lookbook.jinja` | قطع تليق بإطلالتك | Pieces that suit your look |
| 13 | `sections/video-banner.jinja` | بانر فيديو | Video banner |
| 14 | `sections/shop-by-need.jinja` | تسوق حسب الاحتياج | Shop by need |
| 15 | `sections/gift-banner.jinja` | بانر الهدايا | Gift banner |
| 16 | `sections/bundles.jinja` | الباقات | Bundles |
| 17 | `sections/brands-grid.jinja` | شبكة الماركات | Brands grid |
| 18 | `sections/authenticity.jinja` | بانر الأصالة | Authenticity banner |
| 19 | `sections/watch-live.jinja` | شاهده مباشرة | Watch it live |
| 20 | `sections/editorial-cards.jinja` | بطاقات تحريرية | Editorial cards |
| 21 | `sections/rich-text.jinja` | قصة العلامة | Brand story |
| 22 | `sections/instagram-gallery.jinja` | معرض إنستغرام | Instagram gallery |
| 23 | `sections/testimonials.jinja` | آراء العملاء | Testimonials |
| 24 | `sections/branches.jinja` | فروع المتجر | Store branches |
| 25 | `sections/newsletter.jinja` | النشرة البريدية | Newsletter |
| 26 | `sections/faq.jinja` | الأسئلة الشائعة | FAQ |
| 27 | `sections/scent-finder.jinja` | باحث المنتج | Product finder |
| 28 | `sections/note-compare.jinja` | مقارنة المزايا | Compare features |
| 29 | `sections/before-after.jinja` | قبل وبعد | Before and after |
| 30 | `sections/trust-payments.jinja` | الثقة والدفع | Trust and payment |
| 31 | `sections/stats-atelier.jinja` | أرقام الدار | House numbers |
| 32 | `sections/scent-stories.jinja` | حكايات التشكيلة | Collection stories |
| 33 | `sections/journal-rail.jinja` | من المجلة | Journal rail |
| 34 | `sections/house-links.jinja` | روابط الدار | House links |
| 35 | `sections/brands-marquee.jinja` | أسماء الدار | House names |
| 36 | `sections/atelier-products.jinja` | منتجات على أرض هادئة | Products on a quiet ground |
| 37 | `sections/banner-edit.jinja` | بانر مع منتجات | Banner with products |
| 38 | `sections/film-edit.jinja` | فيلم مع منتجات | Film with products |
| 39 | `sections/stagger-looks.jinja` | إطلالات متدرجة | Staggered looks |
| 40 | `sections/image-tabs.jinja` | إطلالات حسب الساعة | Looks by hour |
| 41 | `sections/atelier-contact.jinja` | تواصل مع الدار | House contact |
| 42 | `sections/recently-viewed.jinja` | شوهد مؤخراً | Recently viewed |
| 43 | `sections/photo-reviews.jinja` | صور تقييمات العملاء | Photo reviews |
| 44 | `sections/platform-selector.jinja` | اختيار المنصة | Platform selector |
| 45 | `sections/gift-cards.jinja` | بطاقات الهدايا والشحن | Gift cards and top-up |

رفع ملف ZIP من لوحة الشريك لا يطبّق `templates/home.json`. إلى أن يحفظ التاجر أقسام الصفحة الرئيسية، يعرض `templates/home.jinja` الصفحة الافتتاحية من `components/home-fallback.jinja`. ارفع `presets/default.json` من لوحة الشريك إذا أردت أن يفتح محرر الثيم وهذه الأقسام ظاهرة مسبقاً.

### إعدادات محرر الثيم

بعد تثبيت الثيم افتح محرر الثيم في المتجر. الإعدادات مجمّعة كالتالي.

**إعدادات الثيم** (`layout.schema.json`)

دليل التاجر في `docs/merchant-guide.md`. إعدادات الثيم صارت ثماني مجموعات، ولكل إعداد شرح بالعربية والإنجليزية:

- **الهوية والألوان:** نوع المتجر بنقرة واحدة، والألوان الأساسية، والاستدارة، والوضع الفاتح أو الداكن، وأيقونة المتصفح
- **الخطوط:** خط النص، وخط العناوين، والخط اللاتيني، والحجم، وسُمك العناوين
- **بطاقات المنتجات:** الأعمدة، والتقييم، وشارة التخفيض، والإضافة السريعة، والعينات، والمقارنة، وشارات المنصة، وخيارات البحث
- **صفحة المنتج:** الشريط الثابت، واشتر الآن، والمخزون، والتوصيل، والمنتجات المرتبطة، ودليل المقاسات، وأيقونات الدفع
- **السلة والشحن:** حد الشحن المجاني، ومكان شريط الشحن، واقتراحات السلة الفارغة، وتخصيص أيقونات الدفع
- **أدوات زيادة المبيعات:** التقسيط، وتغليف الهدية، وخصم الكمية، والطلب المسبق، والموسم، وعجلة الكوبون، ونافذة الترحيب
- **التواصل:** واتساب وتيليجرام
- **متقدم:** الألوان التفصيلية، والحركة، وشريط الارتباط، وبوابة العمر، وصفحة قريباً، وتفاصيل أدوات المبيعات

المفاتيح القديمة المحفوظة تستمر في العمل. الثيم يقرأ المفتاح الجديد أولاً ثم المفتاح السابق.

**رأس الصفحة** (`header.schema.json`): الشعارات والارتفاع، والبحث، والتثبيت، ونمط القائمة، ورسائل شريط الإعلان وارتفاعه وسرعته وجدولته.

**تذييل الصفحة** (`footer.schema.json`): نص عن المتجر، ومجموعات روابط إضافية، ورقم السجل التجاري، ورقم المركز السعودي للأعمال. على الجوال تتحول أعمدة التذييل إلى قوائم قابلة للطي.

`layout.jinja` يحقن كل رمز كخاصية CSS مثل `--atheer-primary` و`--atheer-font-body`. تغيير قيمة في إعدادات الثيم يحدّث الواجهة دون ألوان أو خطوط ثابتة في القوالب.

### معاينة محرر الثيم والنوافذ المنبثقة

المتجر الحي ونطاق `*.dev.zid.store` يرسلان `X-Frame-Options: SAMEORIGIN` وCSP `frame-ancestors 'self' https://*.zid.sa`. هذه الترويسات من زد. الثيم لا يضع وسم CSP ولا سكربت يمنع الإطار. إذا كان أصل صفحة المحرر خارج نطاق المتجر وخارج `https://*.zid.sa` يرفض المتصفح الإطار قبل تشغيل كود الثيم.

داخل معاينة مؤطرة، أو عند وجود علامة معاينة زد، لا يفتح الثيم عجلة الكوبون ولا نافذة الترحيب ولا نافذة الخروج ولا بوابة العمر. ولا يتبع روابط تسجيل الدخول أو إتمام الطلب. `/auth/login` يحوّل إلى `https://sso.zid.store`، وهذا النطاق يرسل `X-Frame-Options: DENY` و`frame-ancestors 'none'`. إتمام الطلب قد يصل إلى التحويل نفسه. لا توجد نماذج `target="_top"`. قراءة `window.top` الوحيدة داخل `try/catch`.

بطاقة عجلة الكوبون تظهر فقط بعد إضافة `is-open` إلى `.wheel-popup`. نوافذ الترحيب والخروج والعرض السريع والمقارنة ودليل المقاس تستخدم `.modal` و`is-open`. ملاحظة التقسيط كانت تستخدم `.modal-card` داخل `.gallery-lightbox` وأصبحت ظاهرة.

ملفات الأساليب في `presets/`: `default.json` و`luxury.json` يبقيان عرض العطور والأثواب. و`fashion.json` و`electronics.json` و`gaming.json` و`beauty.json` و`minimal.json` تستخدم أسلوب المجال المطابق.

### دعم تعدد اللغات والعملات

النصوص المصدرية في القوالب بالشكل `_("English phrase")`. كتالوج العربية والإنجليزية في `locale/ar/LC_MESSAGES/messages.po` و`locale/en/LC_MESSAGES/messages.po`.

`layout.jinja` يضبط `<html lang>` و`dir` من `session.lang` و`session.locale.language.direction`، فتظهر العربية من اليمين إلى اليسار، وتظهر الإنجليزية أو أي لغة أخرى من اليسار إلى اليمين. CSS يستخدم خصائص منطقية مثل `margin-inline` و`padding-inline` و`inset-inline`.

الأسعار تأتي دائماً من حقول زد المنسّقة (`formatted_price` و`formatted_sale_price` و`value_string` في السلة) ومن `session.currency` النشطة. عند تفعيل الضريبة توضح صفحة المنتج والسلة إن كان السعر شاملاً الضريبة. أيقونات الدفع في التذييل وصفحة المنتج والسلة ودرج السلة تتبع وسائل المتجر المفعّلة، مع قائمة تخصيص اختيارية للتاجر. إتمام الطلب يبقى على `/locales/<language>-<country>?redirect_to=/checkout`. البحث يستخدم `templates/products.jinja` مع معامل `q`. تسجيل الدخول والتسجيل يبقيان على دخول زد الرسمي. كرة اللغة في الرأس وصف اللغة والعملة في قائمة الجوال يفتحان نافذة المنطقة واللغة الرسمية في زد. يظهر الزر اللغة والعملة الحاليتين، ويختفي عندما يكون للمتجر لغة واحدة وعملة أو دولة واحدة فقط.

### تجهيز ملف ZIP للرفع

من جذر المستودع:

```bash
python3 scripts/validate.py
msgfmt --check -o /tmp/atheer-ar.mo locale/ar/LC_MESSAGES/messages.po
msgfmt --check -o /tmp/atheer-en.mo locale/en/LC_MESSAGES/messages.po
```

الطريقة المفضلة عبر أداة Vitrin:

```bash
npm install -g @zidsa/vitrin-cli
vitrin login
vitrin build
```

الأمر `vitrin build` يتحقق من الثيم ويكتب ملف `.zip` جاهزاً للتوزيع. يمكن أيضاً المعاينة على متجر تطوير:

```bash
vitrin preview <store-id> --build
```

إن لم تستخدم الأداة: اضغط ملفات الثيم بحيث تكون `theme.json` و`layout.jinja` و`header.jinja` و`footer.jinja` و`sections/` و`templates/` و`components/` و`assets/` و`locale/` و`presets/` في **جذر الأرشيف**. لا تضعها داخل مجلد إضافي، ولا تضمّن `.git`.

```bash
python3 scripts/package.py /cursor/stores/self/artifacts/atheer-zid-theme-upload-1.0.24.zip
zip -r atheer-zid-theme-1.0.24.zip \
  theme.json layout.jinja layout.json layout.schema.json \
  header.jinja header.json header.schema.json \
  footer.jinja footer.json footer.schema.json \
  assets components locale presets sections templates
```

بعد المعاينة أضف `/validate` إلى رابط المعاينة لفتح تقرير تحقق زد.

### الرفع عبر شركاء زد

1. سجّل الدخول إلى [لوحة شركاء زد](https://partner.zid.sa).
2. افتح **ثيماتي ← إدارة الثيمات**.
3. اضغط **إنشاء ثيم جديد**.
4. أدخل اسم الثيم وارفع حزمة ZIP.
5. أكمل تفاصيل الثيم: السعر، والوصف، ومعلومات العرض، والمجالات، وأحجام الكتالوج.
6. ارفع من 3 إلى 9 صور: سطح المكتب بنسبة 4:3 (من 800×600 إلى 1600×1200) والجوال بنسبة 9:16 (من 360×640 إلى 720×1280).
7. وافق على شروط زد، ثم **حفظ كمسودة** أو **إرسال للنشر**.

لإصدار لاحق من ثيم منشور: افتح الثيم، ثم تبويب **تحديث الثيم**، واختر نوع التغيير رئيسي أو ثانوي أو إصلاح، وارفع ملف ZIP الجديد، واكتب وصف التغييرات، ثم احفظ أو أرسل.

ارفع `presets/default.json` وأي أسلوب مجال تريد أن يبدأ منه التاجر مع إصدار الثيم، كما توثّق زد لإعدادات الثيم المسبقة.

الثيم العام يمر بمراجعة زد. الثيم الخاص لتاجر محدد يمكن تثبيته على ذلك المتجر من لوحة الشريك. ويمكن أيضاً الرفع من الأداة بالأمر `vitrin push --store <dev-store-email>` بعد `vitrin login`.

### هيكل الثيم

```text
atheer-zid-theme/
├── layout.jinja / layout.schema.json / layout.json
├── header.jinja / header.schema.json / header.json
├── footer.jinja / footer.schema.json / footer.json
├── theme.json
├── sections/          # 41 وحدة للصفحة الرئيسية مع مخطط كل قسم
├── components/        # بطاقة المنتج والفلاتر والأدراج وJSON-LD وترقيم الصفحات
├── templates/         # مسارات Vitrin وصفحات الحساب
├── assets/            # CSS وJS وصور SVG
├── locale/ar|en/LC_MESSAGES/messages.po
├── presets/           # إعدادات افتراضية ومجالية لمحرر الثيم
└── scripts/validate.py
```

### الترخيص

هذا المشروع مرخّص برخصة Apache 2.0. راجع ملف [LICENSE](LICENSE).
