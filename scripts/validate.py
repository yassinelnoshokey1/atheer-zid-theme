#!/usr/bin/env python3
"""Validate Atheer theme schemas, locales, assets, and syntax."""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
errors: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        fail(f"Invalid JSON: {path.relative_to(ROOT)} ({exc})")
        return None


def check_bilingual(obj, where: str) -> None:
    if not isinstance(obj, dict) or "ar" not in obj or "en" not in obj:
        fail(f"Missing bilingual ar/en object at {where}")


def check_icon(icon, where: str) -> None:
    if icon is None:
        return
    if not isinstance(icon, str) or icon.startswith("ri-"):
        fail(f"Icon must be a Remixicon name without ri- prefix at {where}")


def walk_settings(settings, where: str) -> None:
    if not isinstance(settings, list):
        fail(f"settings must be a list at {where}")
        return
    for i, item in enumerate(settings):
        loc = f"{where}[{i}]"
        if not isinstance(item, dict):
            fail(f"setting must be an object at {loc}")
            continue
        if "id" not in item or "type" not in item:
            fail(f"setting missing id/type at {loc}")
        if "label" in item:
            check_bilingual(item["label"], f"{loc}.label")
        if item.get("type") == "list":
            walk_settings(item.get("settings", []), f"{loc}.settings")
        if "icon" in item:
            fail(f"icon is only allowed at parent level, found in {loc}")


def validate_schemas() -> None:
    for path in sorted(ROOT.rglob("*.schema.json")):
        data = load_json(path)
        if data is None:
            continue
        rel = str(path.relative_to(ROOT))
        if "name" in data:
            check_bilingual(data["name"], f"{rel}.name")
        check_icon(data.get("icon"), f"{rel}.icon")
        if path.name in {"layout.schema.json", "header.schema.json", "footer.schema.json"}:
            groups = data.get("groups")
            if not isinstance(groups, list):
                fail(f"{rel} must contain groups")
                continue
            for gi, group in enumerate(groups):
                if "id" not in group:
                    fail(f"{rel} group {gi} missing id")
                if "name" in group:
                    check_bilingual(group["name"], f"{rel}.groups[{gi}].name")
                check_icon(group.get("icon"), f"{rel}.groups[{gi}].icon")
                walk_settings(group.get("settings", []), f"{rel}.groups[{gi}].settings")
        else:
            if "template" not in data:
                fail(f"{rel} missing template")
            elif not (ROOT / data["template"]).exists():
                fail(f"{rel} template not found: {data['template']}")
            walk_settings(data.get("settings", []), f"{rel}.settings")

    for path in ROOT.rglob("*.json"):
        if path.name.endswith(".schema.json"):
            continue
        load_json(path)


def extract_msgids() -> set[str]:
    found: set[str] = set()
    pattern = re.compile(r"""_\(\s*['"](.+?)['"]\s*\)""")
    for path in ROOT.rglob("*.jinja"):
        found.update(pattern.findall(path.read_text(encoding="utf-8")))
    return found


def validate_po() -> None:
    extracted = extract_msgids()
    for lang in ("ar", "en"):
        po = ROOT / f"locale/{lang}/LC_MESSAGES/messages.po"
        if not po.exists():
            fail(f"Missing {po.relative_to(ROOT)}")
            continue
        text = po.read_text(encoding="utf-8")
        ids = re.findall(r'^msgid "(.*)"$', text, flags=re.M)
        ids = [i for i in ids if i]
        if len(ids) != len(set(ids)):
            fail(f"Duplicate msgid values in {po.relative_to(ROOT)}")
        missing = sorted(extracted - set(ids))
        extra = sorted(set(ids) - extracted)
        if missing:
            fail(f"{po.relative_to(ROOT)} missing msgids: {', '.join(missing[:8])}")
        if extra:
            fail(f"{po.relative_to(ROOT)} has unused msgids: {', '.join(extra[:8])}")
        result = subprocess.run(
            ["msgfmt", "--check", "-o", "/tmp/atheer-validate.mo", str(po)],
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            fail(f"msgfmt failed for {po.relative_to(ROOT)}: {result.stderr.strip()}")


def validate_assets() -> None:
    asset_re = re.compile(r"""['"]([^'"]+)['"]\s*\|\s*asset_url""")
    for path in ROOT.rglob("*.jinja"):
        text = path.read_text(encoding="utf-8")
        for match in asset_re.finditer(text):
            asset = match.group(1)
            if not (ROOT / "assets" / asset).exists():
                fail(f"Broken asset_url '{asset}' in {path.relative_to(ROOT)}")


def validate_jinja() -> None:
    try:
        from jinja2 import Environment, FileSystemLoader, TemplateSyntaxError
    except ImportError:
        fail("jinja2 is required for template syntax checks")
        return
    env = Environment(loader=FileSystemLoader(str(ROOT)))
    env.globals["safeget"] = lambda obj, key, default=None: default
    vitrin_tag = re.compile(r"\{%\s*(vitrin_head|vitrin_body|template_components)\s*%\}")
    for path in ROOT.rglob("*.jinja"):
        source = vitrin_tag.sub("", path.read_text(encoding="utf-8"))
        try:
            env.parse(source)
        except TemplateSyntaxError as exc:
            fail(f"Jinja syntax error in {path.relative_to(ROOT)}: {exc}")


def validate_js_css() -> None:
    for js in sorted((ROOT / "assets/js").rglob("*.js")):
        result = subprocess.run(["node", "--check", str(js)], capture_output=True, text=True)
        if result.returncode != 0:
            fail(f"JS syntax error in {js.relative_to(ROOT)}: {result.stderr.strip()}")
    for css_path in sorted((ROOT / "assets/css").glob("*.css")):
        css = css_path.read_text(encoding="utf-8")
        if css.count("{") != css.count("}"):
            fail(f"CSS brace mismatch in {css_path.relative_to(ROOT)}")


def validate_required() -> None:
    required = [
        "layout.jinja",
        "layout.schema.json",
        "header.jinja",
        "header.schema.json",
        "footer.jinja",
        "footer.schema.json",
        "templates/home.jinja",
        "templates/home.json",
        "components/home-fallback.jinja",
        "presets/default.json",
        "templates/product.jinja",
        "templates/cart.jinja",
        "templates/category.jinja",
        "templates/products.jinja",
        "templates/categories.jinja",
        "templates/page.jinja",
        "templates/blogs.jinja",
        "templates/blog.jinja",
        "components/payment-icons.jinja",
        "components/payment-svg.jinja",
        "components/payment-sprite.jinja",
        "components/checkout-href.jinja",
        "components/vat-note.jinja",
        "templates/faqs.jinja",
        "templates/reviews.jinja",
        "templates/questions.jinja",
        "templates/shipping_payment.jinja",
        "templates/404_not_found.jinja",
        "templates/brands.jinja",
        "templates/brand.jinja",
        "templates/account_profile.jinja",
        "templates/account_wishlist.jinja",
        "templates/account_orders.jinja",
        "templates/loyalty_program.jinja",
        "sections/lookbook.jinja",
        "sections/lookbook.schema.json",
        "sections/countdown-offer.jinja",
        "sections/countdown-offer.schema.json",
        "sections/branches.jinja",
        "sections/branches.schema.json",
        "sections/before-after.jinja",
        "sections/before-after.schema.json",
        "sections/products-tabs.jinja",
        "sections/products-tabs.schema.json",
        "sections/newsletter.jinja",
        "sections/newsletter.schema.json",
        "sections/image-with-text.jinja",
        "sections/image-with-text.schema.json",
        "sections/video-banner.jinja",
        "sections/video-banner.schema.json",
        "sections/promo-banners-grid.jinja",
        "sections/promo-banners-grid.schema.json",
        "sections/features-icons.jinja",
        "sections/features-icons.schema.json",
        "sections/instagram-gallery.jinja",
        "sections/instagram-gallery.schema.json",
        "sections/rich-text.jinja",
        "sections/rich-text.schema.json",
        "sections/product-spotlight.jinja",
        "sections/product-spotlight.schema.json",
        "components/announcement-bar.jinja",
        "components/main-menu.jinja",
    ]
    for rel in required:
        if not (ROOT / rel).exists():
            fail(f"Missing required file: {rel}")
    layout = (ROOT / "layout.jinja").read_text(encoding="utf-8")
    if "{% vitrin_head %}" not in layout or "{% vitrin_body %}" not in layout:
        fail("layout.jinja must include vitrin_head and vitrin_body")
    if 'lang="{{ session.lang' not in layout or "session.locale.language.direction" not in layout:
        fail("layout.jinja must set html lang and dir from the active session")
    if "vitrin:shared/region_settings_dialog.jinja" not in layout:
        fail("layout.jinja must include the official region settings dialog")
    if "--atheer-font-body" not in layout or "--atheer-primary" not in layout:
        fail("layout.jinja must inject Atheer font and color tokens")
    if "fonts.googleapis.com" not in layout or "display=swap" not in layout or "preconnect" not in layout:
        fail("layout.jinja must load selected fonts with preconnect and display=swap")
    if 'rel="icon"' not in layout or "data-theme" not in layout or "atheer_theme" not in layout:
        fail("layout.jinja must include a favicon and an early theme-mode script")
    if "css/tokens.css" not in layout or "css/components.css" not in layout or "css/sections.css" not in layout:
        fail("layout.jinja must load the split Atheer stylesheets")
    if "components/payment-sprite.jinja" not in layout:
        fail("layout.jinja must include the payment icon sprite")
    checkout = (ROOT / "components/checkout-href.jinja").read_text(encoding="utf-8")
    if "redirect_to=/checkout" not in checkout or "/locales/" not in checkout:
        fail("checkout-href.jinja must use the official locale checkout URL")
    for rel in ("footer.jinja", "templates/product.jinja", "templates/cart.jinja"):
        text = (ROOT / rel).read_text(encoding="utf-8")
        if "components/payment-icons.jinja" not in text:
            fail(f"{rel} must render dynamic payment icons")
        if 'href="/checkout"' in text or "href='/checkout'" in text:
            fail(f"{rel} must not hardcode /checkout")
    home = (ROOT / "templates/home.jinja").read_text(encoding="utf-8")
    if "{% template_components %}" not in home or "components/home-fallback.jinja" not in home:
        fail("templates/home.jinja must render Theme Editor sections and the starter homepage fallback")
    home_json = load_json(ROOT / "templates/home.json")
    if not home_json or not home_json.get("components", {}).get("ar") or not home_json.get("components", {}).get("en"):
        fail("templates/home.json must list default homepage sections for ar and en")
    preset = load_json(ROOT / "presets/default.json")
    if not preset or preset.get("type") != "default" or not preset.get("presets"):
        fail("presets/default.json must be a default theme preset with starter sections")
    schema = (ROOT / "layout.schema.json").read_text(encoding="utf-8")
    for token in ("IBM+Plex+Sans+Arabic", "Cairo", "Tajawal", "Almarai", "Alexandria", "Readex+Pro", "Noto+Kufi+Arabic", "El+Messiri", "Changa", "Rubik"):
        if token not in schema:
            fail(f"layout.schema.json missing curated font {token}")
    currency_re = re.compile(r"ر\.س|\bSAR\b")
    for path in list(ROOT.rglob("*.jinja")) + [ROOT / "assets/js/theme.js"]:
        if currency_re.search(path.read_text(encoding="utf-8")):
            fail(f"Hardcoded currency found in {path.relative_to(ROOT)}")


def main() -> int:
    validate_required()
    validate_schemas()
    validate_po()
    validate_assets()
    validate_jinja()
    validate_js_css()
    if errors:
        print("Validation failed:")
        for err in errors:
            print(f" - {err}")
        return 1
    print("All theme checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
