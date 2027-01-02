# Dynamic data audit

Atheer 1.0.41 reads store facts from Zid when a source exists. Settings stay only where Zid does not expose the value, and those settings default to empty so nothing fake is rendered.

| Value | File | New source |
| --- | --- | --- |
| Store name | `header.jinja`, `footer.jinja`, titles, `manifest.jinja`, `json-ld.jinja` | `store.name` |
| Logo | `header.jinja`, wheel | theme logo, then `store.logo` / `store.settings.branding.logo` |
| Store description | `footer.jinja`, `layout.jinja` | `store.settings.about_us.text`, then `store.settings.branding.description`. Empty hides the paragraph |
| Phone and email | `footer.jinja` | `store.settings.contact.phone` and `email`, then legacy `store.social_media.items`. The header has no phone or email block |
| Social links | `footer.jinja` | `store.settings.contact.instagram`, `twitter`, `tiktok`, `snapchat`, then legacy `store.social_media.items` |
| WhatsApp number | `product-commerce.jinja`, `mobile-nav.jinja`, `store-gates.jinja` | setting `contact_whatsapp_number`, then `store.settings.contact.phone` |
| VAT number | `footer.jinja` | `store.settings.general.tax_settings.tax_number`, then legacy `store.vat_settings.vat_number`. Shown only when `is_tax_number_visible` or legacy `is_vat_number_visible` is true. Setting `legal_vat_number` is used only when Zid has no number |
| Tax certificate | `footer.jinja` | `tax_registration_certificate` when `is_certificate_visible` is true. The VAT badge and a «شهادة التسجيل الضريبي» badge link to it |
| Commercial registration | `footer.jinja` | safe candidates `store.settings.general.commercial_registration_number`, `store.settings.business.commercial_registration`, `store.commercial_registration`, then setting `legal_commercial_registration`. Hidden when empty |
| Business Center | `footer.jinja` | `store.settings.contact.business_center`, then legacy `store.social_media.items.business_center`. A URL renders «موثق في المركز السعودي للأعمال» with the optional logo. Plain text is shown as text. Settings `legal_business_center` and `legal_business_center_link` are fallbacks |
| Maroof link | `footer.jinja` | setting `legal_maroof_link` only, and only when explicitly set. Maroof is retired and merged into the Saudi Business Center |
| Currency | prices, gift box, free shipping, cart | `session.currency` |
| Product rating | `templates/product.jinja` | `product.rating` |
| Store rating and badge | `store-rating.jinja`, header, footer, `phase3.js` | average of real product reviews. Hidden when there are no reviews. Manual rating settings are no longer shown |
| Payment methods | payment components | `store.settings.checkout.payment_methods` |
| Free-shipping threshold | `free-shipping.jinja`, `theme.js`, cart upsell | `cart.free_shipping_rule.subtotal_condition`, then setting `cart_free_shipping_threshold`. Empty hides the bar. The old default `300` is removed |
| Coupon codes | welcome popup, exit popup, wheel, `layout.json` | merchant settings only. Defaults `ATHEER10` and `FREESHIP` are removed. Popup stays hidden until a code is saved |
| Brand-story counters | `brand-story.jinja` | settings only. Zid has no store-history counters. Empty stats and timeline hide the section |
| Store branches | `store-locator.jinja`, `branches.jinja` | settings only. Zid has no branch list. Empty items hide the section. Contact fallback card removed |
| Demo counters 12 / 48 / 3 / 100% | `stats-atelier.jinja` | removed. Section renders only saved items |
| Demo reviews Sara / Noura / Lama | `testimonials.jinja` | removed. Section renders only saved testimonials |
| Demo trust claims | `trust-strip.jinja`, `features-icons.jinja`, `faq.jinja` | removed. Empty settings hide the section |
| Demo scent notes | `scent-pyramid.jinja` | removed |
| Demo lookbook looks | `lookbook.jinja` | removed. Looks come from saved looks or real products |
| Demo marquee words Oud / Musk / Amber | `brands-marquee.jinja` | removed. Empty list shows `store.name` only |
| Theme subtitle ATHEER | `header.jinja` | removed. Text logo shows `store.name` |
| Footer demo about text | `footer.json`, `footer.jinja` | emptied. Real about text comes from Zid |

## Settings that stay merchant-owned

- Brand-story numbers and timeline: no Zid source.
- Branch names, addresses, hours, and maps: no Zid source.
- Maroof URL: optional legacy setting, shown only when filled.
- Business Center logo: optional theme image beside the Zid Business Center badge.
- Free-shipping threshold setting: used only when the cart has no `free_shipping_rule`.
- Coupon codes and wheel segments: merchant offers, not store identity.
- Manual store-rating fields remain in the schema so saved ids stay valid, but the storefront no longer displays them.
