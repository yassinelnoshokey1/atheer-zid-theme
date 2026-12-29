# Atheer (أثير) — Zid Vitrin Theme

Atheer is a production-ready Zid Vitrin storefront theme for any store type: fashion, perfume, electronics, gaming, beauty, food, furniture, kids, and digital products. It is Arabic-first (RTL) with English localization, a merchant-controlled Theme Editor, and conversion-focused shopping flows. The default demo stays perfume and thobes.

## Theme structure

```text
atheer-zid-theme/
├── layout.jinja / layout.schema.json / layout.json
├── header.jinja / header.schema.json / header.json
├── footer.jinja / footer.schema.json / footer.json
├── theme.json
├── sections/          # Homepage modules + matching *.schema.json
├── components/        # Product card, filters, drawers, JSON-LD, pagination
├── templates/         # Overridable Vitrin routes and account pages
├── assets/            # CSS, JS, SVG placeholders (use asset_url)
├── locale/ar|en/LC_MESSAGES/messages.po
└── scripts/validate.py
```

Templates extend `layout.jinja`, which includes `{% vitrin_head %}` and `{% vitrin_body %}`. Homepage content is assembled with `{% template_components %}`.

`templates/home.json` is the preview settings file Zid uploads during `vitrin preview`. A Partner Dashboard zip install does not apply that file, and a fresh store then has no saved homepage sections. `templates/home.jinja` therefore renders the starter sections in `components/home-fallback.jinja` when the platform returns no homepage sections. After the merchant adds, removes, or reorders sections in the Theme Editor, those saved sections replace the starter homepage.

`presets/default.json` is the default preset payload (`type: default`). Upload it in the Partner Dashboard, or with `vitrin presets create`, if the Theme Editor should open with the same starter sections already listed. Product and category sections fall back to the store catalog when the merchant has not picked items yet.

## Theme Editor settings

Layout settings (Theme Settings) control the full Atheer design system:

- Colors: primary `#3B1323`, primary hover, secondary/accent, page background `#FAF7F5`, cards, text, muted text, borders, announcement bar, header, footer, sale badge, buttons, success, and danger
- Radii: card/surface radius and button radius
- Typography: Arabic body font, heading font, Latin fallback, base size, and heading weight. Curated Google Fonts include IBM Plex Sans Arabic, Cairo, Tajawal, Almarai, Alexandria, Readex Pro, Noto Kufi Arabic, El Messiri, Changa, and Rubik
- Store style preset: Luxury/Perfume, Fashion/Thobes, Electronics, Gaming, Beauty, or Minimal. The preset switches colors, radius, shadow, type scale, and motion. Turn on the color override to keep merchant tokens.
- Product-card columns, ratings, sale badge, quick add, product notes, color swatches, spec chips, badges, compare, countdown, and platform tags
- Free-shipping threshold, quick view, recently viewed, sticky add-to-cart, a separate Buy now button, empty-cart recommendations, and gift wrapping with a gift message
- Light, dark, or device color mode, header toggle, and browser icon
- Reveal motion on/off and subtle or full intensity
- Optional preloader, back-to-top progress ring, section dividers, WhatsApp button, and popular searches
- Welcome popup title, copy, coupon code, and image

`layout.jinja` loads only the selected font families with `preconnect` and `display=swap`, then injects every token as a CSS custom property (`--atheer-primary`, `--atheer-font-body`, and the rest) through `safeget(...)`. Changing a Theme Settings value updates the storefront without hardcoded color or font overrides.

Header settings control desktop, mobile, and dark-mode logos, logo height, search visibility, sticky behavior, mega/dropdown/simple menu, and announcement bar behavior, messages, height, and speed. The header uses two Atheer rows: a brand row with the house search, and a centered menu row. The mega menu and mobile drawer render `store.settings.menus.main_menu.items`, including child images when the menu provides them, and fall back to categories only when that menu is empty. Search opens an Atheer veil with recent searches, optional popular phrases, a category filter, live product suggestions with thumbnails and prices from `/api/v1/products/search`, and toggleable best-seller and brand rails. Header and announcement colors follow Theme Settings unless a header override is set. Footer settings control the about text, extra link groups, commercial registration, and the Saudi Business Center number. On phones the footer columns collapse into accordions. Each homepage section has bilingual labels, a Remixicon parent icon, hide/spacing controls, and its own schema.

Homepage modules:

- Existing house sections: hero slider, trust strip, why-us icons, categories, tabbed products, product grid, promo banners, image with text, product spotlight, collections and feature cards, countdown offer, lookbook, video banner, shop by need, gift banner, bundles, brands, authenticity, watch live, editorial cards, brand story, Instagram gallery, testimonials, branches, newsletter, and FAQ
- Added house sections: product finder, compare features, before and after, trust and payment, house numbers, collection stories, journal rail, house links, house names, products on a quiet ground, banner with products, film with products, staggered looks, looks by hour, and house contact
- Branches and house contact can embed a map from an https embed URL
- Product listings sort with Zid `sort_by` and `order`: featured, newest (`created_at`), most popular (`popularity_order`), and price ascending or descending

Starter preset files live in `presets/`: `default.json` and `luxury.json` keep the perfume and thobe demo. `fashion.json`, `electronics.json`, `gaming.json`, `beauty.json`, and `minimal.json` start from the same sections with niche titles and the matching style preset. Upload a preset from the Partner Dashboard after export, as Zid documents.

## Store style presets

| Preset | What it changes | File |
| --- | --- | --- |
| Luxury / Perfume | Burgundy, gold, cream, pill buttons. Default demo. | `presets/luxury.json` |
| Fashion / Thobes | Near-black and warm metal, square cards, quieter motion | `presets/fashion.json` |
| Electronics | Deep blue, tighter type, compact cards | `presets/electronics.json` |
| Gaming | Dark neon accents, glow hover, angular cards, platform tags | `presets/gaming.json` |
| Beauty | Rose palette, softer radius and reveal | `presets/beauty.json` |
| Minimal | Black and white, no radius, no shadow | `presets/minimal.json` |

Theme Settings → Store style chooses the preset. Colors, radius, fonts, and motion stay editable. Enable “Use my color and radius settings instead of the preset” when the merchant tokens should win.

## Free built-in app replacements

These tools replace common paid conversion, urgency, chat, popup, and catalog apps. Each one is a Theme Editor toggle. The theme does not invent viewer counts, recent orders, or stock.

| Option | Replaces this kind of paid app | Where to configure |
| --- | --- | --- |
| Free-shipping progress in the header | Free-shipping bar apps | Theme Settings → Commerce and conversion |
| Free-shipping progress in the cart and cart drawer | Cart drawer shipping apps | Theme Settings → Commerce and conversion |
| Sticky add-to-cart | Sticky cart / buy bar apps | Theme Settings → Commerce and conversion |
| Separate Buy now button | Buy now apps | Theme Settings → Commerce and conversion |
| Empty-cart recommendations | Empty cart upsell apps | Theme Settings → Commerce and conversion |
| Spec chips on product cards | Specification chip apps | Theme Settings → Product card. Uses product attributes, then options when attributes are empty. |
| Listing sort | Sort apps | Product listing toolbar. Uses Zid `sort_by` and `order`. |
| Search best-seller rail and brand strip | Search merchandising apps | Theme Settings → Search |
| Before and after slider | Before/after apps | Homepage section |
| Map embed | Store map apps | Branches and house contact sections |
| Mobile footer accordions | Mobile footer apps | Footer |
| Commercial registration and Saudi Business Center badges | Legal badge apps | Footer → Legal details |
| Low-stock note from the real quantity | Scarcity / low-stock apps | Theme Settings → Commerce and conversion |
| Sale countdown on the product and cards | Countdown timer apps | Theme Settings → Commerce and conversion, sale end date |
| Merchant-written social proof text | “X people viewing” / recently sold apps | Theme Settings → Commerce and conversion. Off by default. |
| Frequently bought together | Cross-sell apps | Theme Settings → Commerce and conversion. Uses related products only. |
| Upgrade suggestion | Upsell apps | Theme Settings → Commerce and conversion. Uses the first related product. |
| Bundle display | Bundle apps | Theme Settings → Commerce and conversion. Uses the store bundle offer. |
| Size charts by category | Size chart apps | Theme Settings → Commerce and conversion |
| Delivery date estimate | Delivery estimate apps | Theme Settings → Commerce and conversion |
| Preorder and coming-soon badges | Preorder badge apps | Product page, from Zid preorder fields and stock |
| Custom badges by tag or category | Product label apps | Theme Settings → Commerce and conversion |
| Platform tags PS / Xbox / PC | Gaming badge apps | Theme Settings → Product card, or the Gaming preset |
| Product tabs for description, details, shipping, and FAQ | Product tab apps | Theme Settings → Commerce and conversion |
| Product-page FAQ and trust badges | Trust badge apps | Theme Settings → Commerce and conversion |
| Payment icons | Payment icon apps | Theme Settings → Commerce and conversion. Uses store payment methods when present. |
| WhatsApp floating chat | WhatsApp button apps | Theme Settings → WhatsApp button |
| Telegram floating chat | Telegram chat apps | Theme Settings → WhatsApp button |
| Order via WhatsApp | WhatsApp order apps | Theme Settings → Commerce and conversion |
| Back-in-stock notify via WhatsApp or email | Back-in-stock apps | Theme Settings → Commerce and conversion |
| Timed welcome popup with coupon | Popup apps | Theme Settings → Welcome popup |
| Exit-intent popup with coupon | Exit popup apps | Theme Settings → Welcome popup |
| Announcement bar start and end dates | Scheduled announcement apps | Header → Announcement bar |
| Cookie consent bar | Cookie bar apps | Theme Settings → Storefront tools |
| Age verification gate | Age gate apps | Theme Settings → Storefront tools |
| Theme coming-soon screen | Coming-soon apps | Theme Settings → Storefront tools. Official maintenance stays in store settings. |
| Store-closed banner | Store closed notice apps | Theme Settings → Storefront tools. Reads Zid store availability. |
| Custom CSS | Custom CSS apps | Theme Settings → Extra customization. Platform `user_custom_css` still loads. |
| Quick view | Quick view apps | Theme Settings → Commerce and conversion |
| Wishlist | Wishlist apps | Shown when the store enables wishlist |
| Compare products | Compare apps | Theme Settings → Commerce and conversion |
| Recently viewed | Recently viewed apps | Theme Settings → Commerce and conversion |
| Mega menu | Mega menu apps | Header menu settings, from the store menu |
| Smart search with suggestions | Search apps | Header search and Theme Settings → Search |
| Sticky header | Sticky header apps | Header settings |
| Back to top | Back-to-top apps | Theme Settings → Atheer experience |
| Mobile bottom navigation | Mobile nav apps | Theme Settings → Atheer experience |
| Gift wrap and gift message | Gift wrap apps | Theme Settings → Commerce and conversion |
| Language and currency switcher | Currency / language apps | Header, using Zid’s official region dialog |

Skipped on purpose:

- Google, Meta, TikTok, and Snap pixel ID fields. Zid already loads the store pixels, and extra tracking belongs in storefront snippets or official tracking apps.
- A theme Custom JS field. Zid’s documented path for scripts is Partner Dashboard storefront snippets or app scripts, not theme-injected JavaScript.
- Automatic “X people viewing” or “recently sold” counters. Those need real order or analytics data. The merchant can publish an honest sentence, or leave the block off.

## بدائل التطبيقات المدفوعة

كل خيار أدناه يعمل من محرر الثيم ويمكن إيقافه. الثيم لا يخترع عدد المشاهدات أو الطلبات أو المخزون.

| الخيار | نوع التطبيق المدفوع الذي يستبدله | مكان الضبط |
| --- | --- | --- |
| شريط الشحن المجاني في الرأس | تطبيقات شريط الشحن المجاني | إعدادات الثيم ← التجارة والتحويل |
| شريط الشحن المجاني في السلة ودرج السلة | تطبيقات درج السلة | إعدادات الثيم ← التجارة والتحويل |
| شريط إضافة ثابت | تطبيقات زر الشراء الثابت | إعدادات الثيم ← التجارة والتحويل |
| زر اشتر الآن منفصل | تطبيقات اشتر الآن | إعدادات الثيم ← التجارة والتحويل |
| اقتراحات السلة الفارغة | تطبيقات ترقية السلة الفارغة | إعدادات الثيم ← التجارة والتحويل |
| شرائح المواصفات على البطاقة | تطبيقات مواصفات المنتج | إعدادات الثيم ← بطاقة المنتج. من خصائص المنتج، ثم الخيارات إن لم توجد خصائص. |
| ترتيب قائمة المنتجات | تطبيقات الترتيب | شريط القائمة. يستخدم `sort_by` و`order` في زد. |
| الأكثر مبيعاً وشريط العلامات في البحث | تطبيقات ترويج البحث | إعدادات الثيم ← البحث |
| شريط قبل وبعد | تطبيقات قبل وبعد | قسم في الصفحة الرئيسية |
| تضمين الخريطة | تطبيقات خريطة المتجر | أقسام الفروع والتواصل |
| قوائم التذييل على الجوال | تطبيقات تذييل الجوال | التذييل |
| شارة السجل التجاري والمركز السعودي للأعمال | تطبيقات الشارات النظامية | التذييل ← البيانات النظامية |
| تنبيه المخزون المنخفض من الكمية الحقيقية | تطبيقات الندرة والمخزون | إعدادات الثيم ← التجارة والتحويل |
| عداد انتهاء العرض في المنتج والبطاقة | تطبيقات العد التنازلي | إعدادات الثيم ← التجارة والتحويل |
| نص إثبات اجتماعي يكتبه التاجر | تطبيقات «يشاهد الآن» و«بيع مؤخراً» | إعدادات الثيم ← التجارة والتحويل. متوقف افتراضياً. |
| منتجات تُشترى معاً | تطبيقات البيع المتقاطع | إعدادات الثيم ← التجارة والتحويل. من المنتجات المرتبطة فقط. |
| اقتراح ترقية | تطبيقات البيع الإضافي | إعدادات الثيم ← التجارة والتحويل |
| عرض الحزم | تطبيقات الحزم | إعدادات الثيم ← التجارة والتحويل |
| جداول المقاسات حسب التصنيف | تطبيقات جدول المقاسات | إعدادات الثيم ← التجارة والتحويل |
| تقدير موعد التوصيل | تطبيقات تقدير التوصيل | إعدادات الثيم ← التجارة والتحويل |
| شارات الطلب المسبق وقريباً | تطبيقات شارات الطلب المسبق | صفحة المنتج، من حقول زد والمخزون |
| شارات حسب الوسم أو التصنيف | تطبيقات ملصقات المنتج | إعدادات الثيم ← التجارة والتحويل |
| شارات المنصة PS وXbox وPC | تطبيقات شارات الألعاب | إعدادات الثيم ← بطاقة المنتج، أو أسلوب الألعاب |
| تبويبات الوصف والتفاصيل والشحن والأسئلة | تطبيقات تبويبات المنتج | إعدادات الثيم ← التجارة والتحويل |
| أسئلة صفحة المنتج وشارات الثقة | تطبيقات شارات الثقة | إعدادات الثيم ← التجارة والتحويل |
| أيقونات الدفع | تطبيقات أيقونات الدفع | إعدادات الثيم ← التجارة والتحويل |
| زر واتساب العائم | تطبيقات زر واتساب | إعدادات الثيم ← زر واتساب |
| زر تيليجرام العائم | تطبيقات محادثة تيليجرام | إعدادات الثيم ← زر واتساب |
| اطلب عبر واتساب | تطبيقات الطلب عبر واتساب | إعدادات الثيم ← التجارة والتحويل |
| أبلغني عند التوفر | تطبيقات التنبيه عند التوفر | إعدادات الثيم ← التجارة والتحويل |
| نافذة ترحيب مؤجلة مع كود | تطبيقات النوافذ المنبثقة | إعدادات الثيم ← نافذة الترحيب |
| نافذة نية المغادرة مع كود | تطبيقات نافذة المغادرة | إعدادات الثيم ← نافذة الترحيب |
| جدولة شريط الإعلان | تطبيقات جدولة الإعلان | الرأس ← شريط الإعلانات |
| شريط ملفات الارتباط | تطبيقات شريط الارتباط | إعدادات الثيم ← أدوات المتجر |
| بوابة التحقق من العمر | تطبيقات التحقق من العمر | إعدادات الثيم ← أدوات المتجر |
| شاشة قريباً داخل الثيم | تطبيقات صفحة قريباً | إعدادات الثيم ← أدوات المتجر. الصيانة الرسمية تبقى في إعدادات المتجر. |
| شريط المتجر مغلق | تطبيقات تنبيه إغلاق المتجر | إعدادات الثيم ← أدوات المتجر. يقرأ حالة توفر المتجر في زد. |
| CSS مخصص | تطبيقات CSS المخصص | إعدادات الثيم ← تخصيص إضافي |
| العرض السريع | تطبيقات العرض السريع | إعدادات الثيم ← التجارة والتحويل |
| المفضلة | تطبيقات المفضلة | تظهر عندما يفعّل المتجر المفضلة |
| مقارنة المنتجات | تطبيقات المقارنة | إعدادات الثيم ← التجارة والتحويل |
| شوهد مؤخراً | تطبيقات المنتجات المشاهدة | إعدادات الثيم ← التجارة والتحويل |
| القائمة الضخمة | تطبيقات القائمة الضخمة | إعدادات الرأس، من قائمة المتجر |
| بحث مع اقتراحات | تطبيقات البحث | بحث الرأس وإعدادات الثيم ← البحث |
| رأس ثابت | تطبيقات الرأس الثابت | إعدادات الرأس |
| العودة للأعلى | تطبيقات زر الأعلى | إعدادات الثيم ← تجربة أثير |
| شريط تنقل الجوال | تطبيقات شريط الجوال | إعدادات الثيم ← تجربة أثير |
| تغليف الهدية ورسالتها | تطبيقات تغليف الهدايا | إعدادات الثيم ← التجارة والتحويل |
| مبدّل اللغة والعملة | تطبيقات اللغة والعملة | الرأس، عبر نافذة المنطقة الرسمية في زد |

ما تم تجاوزه عمداً:

- حقول معرّفات بكسل Google وMeta وTikTok وSnap. زد يحمّل بكسلات المتجر، والتتبع الإضافي يتم عبر مقتطفات المتجر أو تطبيقات التتبع الرسمية.
- حقل JavaScript مخصص داخل الثيم. المسار الموثق للسكربتات هو مقتطفات لوحة الشريك أو سكربتات التطبيقات.
- عدادات تلقائية لعدد المشاهدين أو المبيعات الأخيرة. هذه تحتاج بيانات طلبات أو تحليلات حقيقية.

## Atheer-original ideas

These features were designed for Atheer. They are not taken from another storefront theme.

- Product finder: three short questions, then live product suggestions. The perfume demo keeps scent questions, and the merchant can rewrite every question.
- Compare features on product cards, the product page, and a homepage section. The perfume demo can still show top, heart, and base notes.
- Sticky add-to-cart bar on the product page
- Recently viewed products
- Free-shipping progress in the cart drawer
- Gift wrapping and gift message controls
- Size guide, with the demo thobe and bottle chart, a generic chart, or charts by category
- Color swatches on product cards
- Wishlist heart with a short press animation
- Product quick view
- Calligraphy-style section dividers
- Optional elegant preloader
- Trust and payment row
- Back-to-top control with a scroll progress ring
- WhatsApp floating button, off until the merchant adds a number

Shofy was used only as a capability checklist for menu, search, and section coverage. Atheer keeps its own burgundy, gold, and cream language, card shapes, and motion.

## Architecture and motion

CSS is split into `tokens.css`, `base.css`, `components.css`, `sections.css`, `identity.css`, `motion.css`, and `styles.css` for store presets and storefront tools. Theme colors still arrive as CSS custom properties from Theme Settings. Dark mode remaps those tokens and is applied before paint from the saved choice or the Theme Editor default.

JavaScript stays vanilla. `assets/js/theme.js` handles cart, menu, sliders, and selected-product hydration by product ID. `assets/js/app.js` loads ES modules for color mode, chrome, search, and storefront tools.

Motion uses `cubic-bezier(.22, 1, .36, 1)` and animates transform and opacity. Scroll reveal runs once through `IntersectionObserver`, can be turned off or softened in Theme Settings, and stays still when the visitor prefers reduced motion.

Settings are flattened as `settings.{group_id}_{setting_id}` (for example `settings.theme_primary`). Lists are read with `safeget(settings, "id", [])`.

## Pages

The theme implements the Vitrin library templates: home, product, cart, category, products, categories, page, blogs, blog, FAQs, reviews, questions, shipping and payment, 404, brands, and brand. Account overrides cover profile, orders, wishlist, and loyalty.

Platform features are included where Zid documents them:

- Login, gift, address, checkout, and region popups
- Apple Pay quick checkout (once per page)
- Progressive discounts, bank discounts, wallet cashback, bundle progress, and dynamic bundles
- Coupon form visibility via `store.settings.checkout.is_coupon_form_enabled != false`

## Preview, validate, and package

Local checks (no Zid credentials required):

```bash
python3 scripts/validate.py
msgfmt --check -o /tmp/atheer-ar.mo locale/ar/LC_MESSAGES/messages.po
msgfmt --check -o /tmp/atheer-en.mo locale/en/LC_MESSAGES/messages.po
```

Vitrin CLI:

```bash
vitrin login
vitrin preview <store-id> --build
vitrin build
vitrin push --store <dev-store-email>
```

You can also zip the theme folder and upload it from the Zid Partner Dashboard. After preview, append `/validate` to the preview URL to open Zid’s theme validation report.

## Localization, direction, and currency

Source strings live in templates as `_("English phrase")`. Arabic and English catalogs are in `locale/*/LC_MESSAGES/messages.po`. Keep every `msgid` unique.

`layout.jinja` sets `<html lang>` and `dir` from `session.lang` and `session.locale.language.direction`, so Arabic renders RTL and English (and other LTR languages) render LTR. CSS uses logical properties such as `margin-inline`, `padding-inline`, and `inset-inline`.

Prices always come from Zid formatted fields (`formatted_price`, `formatted_sale_price`, cart `value_string`) and the active `session.currency`. The header globe and the mobile menu language/currency row open Zid’s official Region & Language popup (`vitrin:shared/region_settings_dialog.jinja` and `window.zidOpenRegionSettingDialog`). The control shows the active language and currency from the session and hides when the store has only one language and one currency/country.

## Motion

Hover and open/close motion uses transform and opacity. `prefers-reduced-motion` disables animation, and content stays visible when JavaScript is unavailable.

## Notes

- Brand listing and detail URLs use `/brands` and `/brands/{slug}` because `url_for()` does not currently support brand routes.
- Server errors are handled by the Zid SDK. This theme does not render custom server-error pages.
- Assets are referenced with `{{ 'css/tokens.css' | asset_url }}` and the same pattern for the other stylesheets, JS, and images.
- Selected Theme Editor products are resolved by product ID through `/api/v1/products/{id}` because the catalog `ids` query does not filter the list.
