# Atheer (أثير) — Zid Vitrin Theme

Atheer is a production-ready Zid Vitrin storefront theme for perfume and fragrance stores. It is Arabic-first (RTL) with English localization, a merchant-controlled Theme Editor, and conversion-focused shopping flows.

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
- Product-card columns, free-shipping threshold, quick view, recently viewed
- Welcome popup title, copy, coupon code, and image

`layout.jinja` loads only the selected font families with `preconnect` and `display=swap`, then injects every token as a CSS custom property (`--atheer-primary`, `--atheer-font-body`, and the rest) through `safeget(...)`. Changing a Theme Settings value updates the storefront without hardcoded color or font overrides.

Header settings control logos and logo height, search visibility, sticky behavior, mega/dropdown/simple menu, and announcement bar behavior, messages, height, and speed. The header and mega menu render `store.settings.menus.main_menu.items`, and fall back to categories only when that menu is empty. Header and announcement colors follow Theme Settings unless a header override is set. Footer settings control the about text and extra link groups. Each homepage section has bilingual labels, a Remixicon parent icon, hide/spacing controls, and its own schema. Homepage modules include the full Atheer section set: tabbed products, newsletter, image with text, video banner, promo banners, why-us icons, Instagram gallery, brand story, product spotlight, lookbook looks, countdown offer, and boutique branches.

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
- Assets are referenced with `{{ 'css/theme.css' | asset_url }}` and the same pattern for JS and images.
