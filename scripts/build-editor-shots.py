#!/usr/bin/env python3
"""Map converted editor WebP screenshots onto docs pages."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
EDITOR = ROOT / "docs-site" / "assets" / "editor"
INDEX = EDITOR / "index.txt"

TITLES = {}
for line in INDEX.read_text(encoding="utf-8").splitlines():
    if " | " not in line or line.startswith("file") or line.startswith("Not "):
        continue
    name, title = line.split(" | ", 1)
    TITLES[name.strip()] = title.strip()

GROUPS = {
    "layout-identity": ("global-identity-colors", "num"),
    "layout-fonts": ("global-fonts", "num"),
    "layout-cards": ("global-product-cards", "num"),
    "layout-product": ("global-product-page", "num"),
    "layout-cart": ("global-cart-shipping", "num"),
    "layout-sales": ("global-sales-tools", "num"),
    "layout-contact": ("global-contact", "num"),
    "layout-advanced": ("global-advanced", "num"),
    "layout-commerce": ("global-legacy-options", "num"),
    "header-logo": ("section-logo", "part"),
    "header-header": ("section-header-options", "part"),
    "header-menu": ("section-main-menu", "part"),
    "header-announcement_bar": ("section-announcement-bar", "part"),
    "footer-about_us": ("section-about-store", "part"),
    "footer-legal": ("section-legal-information", "part"),
    "footer-link_groups": ("section-link-groups", "part"),
}

SECTIONS = {
    "hero-slider": "section-hero-slider",
    "trust-strip": "section-trust-strip",
    "brands-marquee": "section-brands-marquee",
    "features-icons": "section-why-us",
    "categories-strip": "section-categories-strip",
    "products-tabs": "section-tabbed-products",
    "scent-finder": "section-product-finder",
    "products-grid": "section-products-grid",
    "scent-pyramid": "section-scent-pyramid",
    "gift-box": "section-gift-box-builder",
    "promo-banners-grid": "section-promo-banners-grid",
    "fragrance-families": "section-collections-cards",
    "note-compare": "section-feature-comparison",
    "image-with-text": "section-image-with-text",
    "product-spotlight": "section-product-spotlight",
    "countdown-offer": "section-countdown-offer",
    "lookbook": "section-legacy-lookbook",
    "image-tabs": "section-hourly-looks",
    "video-banner": "section-video-banner",
    "editorial-cards": "section-editorial-cards",
    "atelier-products": "section-quiet-ground-products",
    "shop-by-need": "section-shop-by-need",
    "banner-edit": "section-banner-with-products",
    "gift-banner": "section-gift-banner",
    "before-after": "section-before-after",
    "bundles": "section-bundles",
    "authenticity": "section-authenticity-banner",
    "film-edit": "section-film-with-products",
    "scent-stories": "section-collection-stories",
    "watch-live": "section-watch-live",
    "brands-grid": "section-brands-grid",
    "stagger-looks": "section-staggered-looks",
    "testimonials": "section-testimonials",
    "photo-reviews": "section-photo-reviews",
    "house-links": "section-house-links",
    "rich-text": "section-brand-story-text",
    "stats-atelier": "section-house-stats",
    "instagram-gallery": "section-instagram-gallery",
    "journal-rail": "section-journal",
    "branches": "section-legacy-branches",
    "atelier-contact": "section-house-contact",
    "faq": "section-faq",
    "trust-payments": "section-trust-payment",
    "recently-viewed": "section-recently-viewed",
    "newsletter": "section-newsletter",
    "platform-selector": "section-platform-selector",
    "brand-story": "section-brand-story",
    "shoppable-look": "section-shoppable-image",
    "store-rating": "section-store-rating",
}


def shot(stem, part, total, title):
    path = EDITOR / f"{stem}.webp"
    with Image.open(path) as image:
        width, height = image.size
    label = title if total == 1 else f"{title} — الجزء {part} من {total}"
    return {
        "src": f"assets/editor/{stem}.webp",
        "width": width,
        "height": height,
        "alt": label,
    }


def parts(prefix, style):
    stems = []
    if (EDITOR / f"{prefix}.webp").exists():
        stems.append(prefix)
    n = 2
    while True:
        stem = f"{prefix}-{n}" if style == "num" else f"{prefix}-part-{n}"
        if not (EDITOR / f"{stem}.webp").exists():
            break
        stems.append(stem)
        n += 1
    title = TITLES.get(f"{prefix}.png", prefix)
    return [shot(stem, index, len(stems), title) for index, stem in enumerate(stems, 1)]


def one(stem, title=None):
    return shot(stem, 1, 1, title or TITLES.get(f"{stem}.png", stem))


EXTRAS = {
    "fragrance-families": ["section-collections-cards-2"],
    "editorial-cards": ["section-editorial-cards-2", "section-editorial-cards-3"],
    "products-grid": ["section-products-grid-2", "section-products-grid-3"],
}

payload = {
    "groups": {key: parts(prefix, style) for key, (prefix, style) in GROUPS.items()},
    "sections": {
        key: parts(prefix, "part") + [item for extra in EXTRAS.get(key, []) for item in parts(extra, "part")]
        for key, prefix in SECTIONS.items()
    },
    "items": {
        "trust-strip": [one("item-trust-icon")],
        "brands-grid": [one("item-brand")],
    },
    "start": {
        "overview": one("editor-overview"),
        "add": one("add-section"),
        "pages": one("page-switcher"),
        "presets": one("presets"),
    },
}
out = ROOT / "docs-site" / "assets" / "js" / "editor-shots.js"
out.write_text("window.ATHEER_EDITOR = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print("groups", sum(len(v) for v in payload["groups"].values()))
print("sections", sum(1 for v in payload["sections"].values() if v), "parts", sum(len(v) for v in payload["sections"].values()))
