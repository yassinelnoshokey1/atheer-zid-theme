#!/usr/bin/env python3
"""Rebuild layout settings into eight merchant groups and keep old keys readable."""
from __future__ import annotations

import json
import re
from copy import deepcopy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = ROOT / "layout.schema.json"

# old full key -> new full key. Keys omitted here are removed and read through migration.
MOVE = {
    "style_preset": "identity_store_type",
    "style_custom_colors": "identity_custom_colors",
    "theme_primary": "identity_primary",
    "theme_secondary": "identity_secondary",
    "theme_surface": "identity_surface",
    "theme_card": "identity_card",
    "theme_text": "identity_text",
    "theme_sale": "identity_sale",
    "theme_radius": "identity_radius",
    "theme_button_radius": "identity_button_radius",
    "appearance_color_mode": "identity_color_mode",
    "appearance_show_toggle": "identity_show_toggle",
    "appearance_favicon": "identity_favicon",
    "font_body": "fonts_body",
    "font_heading": "fonts_heading",
    "font_latin": "fonts_latin",
    "font_size": "fonts_size",
    "font_heading_weight": "fonts_heading_weight",
    "product_card_columns_desktop": "cards_columns_desktop",
    "product_card_columns_mobile": "cards_columns_mobile",
    "product_card_show_rating": "cards_show_rating",
    "product_card_show_sale_badge": "cards_show_sale_badge",
    "product_card_show_quick_add": "cards_show_quick_add",
    "product_card_show_notes": "cards_show_notes",
    "product_card_show_swatches": "cards_show_swatches",
    "product_card_show_badges": "cards_show_badges",
    "product_card_quick_view_placement": "cards_quick_view_placement",
    "product_card_show_compare": "cards_show_compare",
    "product_card_show_platforms": "cards_show_platforms",
    "product_card_show_specs": "cards_show_specs",
    "search_popular": "cards_popular",
    "search_show_bestsellers": "cards_show_bestsellers",
    "search_show_brands": "cards_show_brands",
    "commerce_sticky_atc": "product_sticky_atc",
    "commerce_buy_now": "product_buy_now",
    "commerce_show_quick_view": "product_show_quick_view",
    "commerce_low_stock": "product_low_stock",
    "commerce_low_stock_threshold": "product_low_stock_threshold",
    "commerce_sale_countdown": "product_sale_countdown",
    "commerce_sale_ends_at": "product_sale_ends_at",
    "commerce_social_proof": "product_social_proof",
    "commerce_social_proof_text": "product_social_proof_text",
    "commerce_delivery_estimate": "product_delivery_estimate",
    "commerce_delivery_text": "product_delivery_text",
    "commerce_delivery_days": "product_delivery_days",
    "commerce_cross_sell": "product_cross_sell",
    "commerce_upsell": "product_upsell",
    "commerce_bundles": "product_bundles",
    "commerce_notify_back": "product_notify_back",
    "commerce_order_whatsapp": "product_order_whatsapp",
    "commerce_product_tabs": "product_tabs",
    "commerce_shipping_text": "product_shipping_text",
    "commerce_trust_one": "product_trust_one",
    "commerce_trust_two": "product_trust_two",
    "commerce_trust_three": "product_trust_three",
    "commerce_payment_icons": "product_payment_icons",
    "commerce_size_guide": "product_size_guide",
    "commerce_size_guide_mode": "product_size_guide_mode",
    "commerce_badge_rules": "product_badge_rules",
    "commerce_size_charts": "product_size_charts",
    "commerce_product_faq": "product_faq",
    "commerce_show_recently_viewed": "product_recently_viewed",
    "commerce_free_shipping_threshold": "cart_free_shipping_threshold",
    "commerce_shipping_placement": "cart_shipping_where",
    "commerce_empty_cart_recs": "cart_empty_recs",
    "commerce_payment_override": "cart_payment_override",
    "growth_installments_enabled": "sales_installments_enabled",
    "growth_installments_count": "sales_installments_count",
    "growth_installments_providers": "sales_installments_providers",
    "growth_gift_enabled": "sales_gift_enabled",
    "growth_gift_label": "sales_gift_label",
    "growth_tiers_enabled": "sales_tiers_enabled",
    "growth_preorder_enabled": "sales_preorder_enabled",
    "growth_season": "sales_season",
    "growth_wheel_enabled": "sales_wheel_enabled",
    "promo_popup_enabled": "sales_popup_enabled",
    "promo_popup_title": "sales_popup_title",
    "promo_popup_text": "sales_popup_text",
    "promo_popup_code": "sales_popup_code",
    "promo_popup_image": "sales_popup_image",
    "promo_popup_delay": "sales_popup_delay",
    "promo_popup_exit_enabled": "sales_popup_exit_enabled",
    "promo_popup_exit_title": "sales_popup_exit_title",
    "promo_popup_exit_text": "sales_popup_exit_text",
    "promo_popup_exit_code": "sales_popup_exit_code",
    "whatsapp_enabled": "contact_whatsapp_enabled",
    "whatsapp_number": "contact_whatsapp_number",
    "whatsapp_label": "contact_whatsapp_label",
    "whatsapp_mobile_placement": "contact_whatsapp_mobile",
    "whatsapp_nav_slot": "contact_whatsapp_slot",
    "whatsapp_telegram_enabled": "contact_telegram_enabled",
    "whatsapp_telegram_username": "contact_telegram_username",
    "whatsapp_telegram_label": "contact_telegram_label",
    "theme_primary_hover": "advanced_primary_hover",
    "theme_primary_foreground": "advanced_primary_foreground",
    "theme_muted": "advanced_muted",
    "theme_border": "advanced_border",
    "theme_announce_bg": "advanced_announce_bg",
    "theme_announce_fg": "advanced_announce_fg",
    "theme_header_bg": "advanced_header_bg",
    "theme_header_fg": "advanced_header_fg",
    "theme_footer_bg": "advanced_footer_bg",
    "theme_footer_fg": "advanced_footer_fg",
    "theme_button_bg": "advanced_button_bg",
    "theme_button_fg": "advanced_button_fg",
    "theme_button_hover": "advanced_button_hover",
    "theme_success": "advanced_success",
    "theme_danger": "advanced_danger",
    "motion_enabled": "advanced_motion_enabled",
    "motion_intensity": "advanced_motion_intensity",
    "experience_preloader": "advanced_preloader",
    "experience_scroll_progress": "advanced_scroll_progress",
    "experience_slider_progress": "advanced_slider_progress",
    "experience_loading_bar": "advanced_loading_bar",
    "experience_back_to_top": "advanced_back_to_top",
    "experience_show_dividers": "advanced_show_dividers",
    "experience_divider_mark": "advanced_divider_mark",
    "experience_mobile_nav": "advanced_mobile_nav",
    "storefront_cookie_bar": "advanced_cookie_bar",
    "storefront_cookie_text": "advanced_cookie_text",
    "storefront_age_gate": "advanced_age_gate",
    "storefront_age_title": "advanced_age_title",
    "storefront_age_text": "advanced_age_text",
    "storefront_maintenance": "advanced_maintenance",
    "storefront_maintenance_title": "advanced_maintenance_title",
    "storefront_maintenance_text": "advanced_maintenance_text",
    "storefront_closed_banner": "advanced_closed_banner",
    "storefront_closed_text": "advanced_closed_text",
    "growth_advanced_installments_min": "advanced_installments_min",
    "growth_advanced_installments_max": "advanced_installments_max",
    "growth_advanced_gift_product": "advanced_gift_product",
    "growth_advanced_gift_limit": "advanced_gift_limit",
    "growth_advanced_gift_image": "advanced_gift_image",
    "growth_advanced_tiers": "advanced_tiers",
    "growth_advanced_preorder_tag": "advanced_preorder_tag",
    "growth_advanced_preorder_date": "advanced_preorder_date",
    "growth_advanced_preorder_label": "advanced_preorder_label",
    "growth_advanced_season_start": "advanced_season_start",
    "growth_advanced_season_end": "advanced_season_end",
    "growth_advanced_season_date": "advanced_season_date",
    "growth_advanced_season_announce": "advanced_season_announce",
    "growth_advanced_season_announce_en": "advanced_season_announce_en",
    "growth_advanced_wheel_trigger": "advanced_wheel_trigger",
    "growth_advanced_wheel_delay": "advanced_wheel_delay",
    "growth_advanced_wheel_capture": "advanced_wheel_capture",
    "growth_advanced_wheel_title": "advanced_wheel_title",
    "growth_advanced_wheel_segments": "advanced_wheel_segments",
    "custom_code_css": "advanced_css",
    "commerce_cart_shipping_progress": "cart_shipping_progress",
}

REMOVED = {
    "commerce_header_shipping",
    "commerce_cart_shipping",
    "commerce_header_shipping_progress",
    "commerce_compare",
    "product_card_show_countdown",
    "commerce_gift_options",
}

GROUPS = [
    ("identity", "store-2-line", "الهوية والألوان", "Identity and colors", [
        "identity_store_type", "identity_custom_colors", "identity_primary", "identity_secondary",
        "identity_surface", "identity_card", "identity_text", "identity_sale", "identity_radius",
        "identity_button_radius", "identity_color_mode", "identity_show_toggle", "identity_favicon",
    ]),
    ("fonts", "text", "الخطوط", "Fonts", [
        "fonts_body", "fonts_heading", "fonts_latin", "fonts_size", "fonts_heading_weight",
    ]),
    ("cards", "layout-grid-line", "بطاقات المنتجات", "Product cards", [
        "cards_columns_desktop", "cards_columns_mobile", "cards_show_rating", "cards_show_sale_badge",
        "cards_show_quick_add", "cards_show_notes", "cards_show_swatches", "cards_show_badges",
        "cards_quick_view_placement", "cards_show_compare", "cards_show_platforms", "cards_show_specs",
        "cards_popular", "cards_show_bestsellers", "cards_show_brands",
    ]),
    ("product", "shopping-bag-line", "صفحة المنتج", "Product page", [
        "product_sticky_atc", "product_buy_now", "product_show_quick_view", "product_low_stock",
        "product_low_stock_threshold", "product_sale_countdown", "product_sale_ends_at",
        "product_social_proof", "product_social_proof_text", "product_delivery_estimate",
        "product_delivery_text", "product_delivery_days", "product_cross_sell", "product_upsell",
        "product_bundles", "product_notify_back", "product_order_whatsapp", "product_tabs",
        "product_shipping_text", "product_trust_one", "product_trust_two", "product_trust_three",
        "product_payment_icons", "product_size_guide", "product_size_guide_mode", "product_badge_rules",
        "product_size_charts", "product_faq", "product_recently_viewed",
    ]),
    ("cart", "shopping-cart-line", "السلة والشحن", "Cart and shipping", [
        "cart_free_shipping_threshold", "cart_shipping_where", "cart_shipping_progress",
        "cart_empty_recs", "cart_payment_override",
    ]),
    ("sales", "gift-line", "أدوات زيادة المبيعات", "Sales tools", [
        "sales_installments_enabled", "sales_installments_count", "sales_installments_providers",
        "sales_gift_enabled", "sales_gift_label", "sales_tiers_enabled", "sales_preorder_enabled",
        "sales_season", "sales_wheel_enabled", "sales_popup_enabled", "sales_popup_title",
        "sales_popup_text", "sales_popup_code", "sales_popup_image", "sales_popup_delay",
        "sales_popup_exit_enabled", "sales_popup_exit_title", "sales_popup_exit_text", "sales_popup_exit_code",
    ]),
    ("contact", "whatsapp-line", "التواصل", "Contact", [
        "contact_whatsapp_enabled", "contact_whatsapp_number", "contact_whatsapp_label",
        "contact_whatsapp_mobile", "contact_whatsapp_slot", "contact_telegram_enabled",
        "contact_telegram_username", "contact_telegram_label",
    ]),
    ("advanced", "settings-3-line", "متقدم", "Advanced", [
        "advanced_primary_hover", "advanced_primary_foreground", "advanced_muted", "advanced_border",
        "advanced_announce_bg", "advanced_announce_fg", "advanced_header_bg", "advanced_header_fg",
        "advanced_footer_bg", "advanced_footer_fg", "advanced_button_bg", "advanced_button_fg",
        "advanced_button_hover", "advanced_success", "advanced_danger", "advanced_motion_enabled",
        "advanced_motion_intensity", "advanced_preloader", "advanced_scroll_progress",
        "advanced_slider_progress", "advanced_loading_bar", "advanced_back_to_top",
        "advanced_show_dividers", "advanced_divider_mark", "advanced_mobile_nav", "advanced_cookie_bar",
        "advanced_cookie_text", "advanced_age_gate", "advanced_age_title", "advanced_age_text",
        "advanced_maintenance", "advanced_maintenance_title", "advanced_maintenance_text",
        "advanced_closed_banner", "advanced_closed_text", "advanced_installments_min",
        "advanced_installments_max", "advanced_gift_product", "advanced_gift_limit", "advanced_gift_image",
        "advanced_tiers", "advanced_preorder_tag", "advanced_preorder_date", "advanced_preorder_label",
        "advanced_season_start", "advanced_season_end", "advanced_season_date", "advanced_season_announce",
        "advanced_season_announce_en", "advanced_wheel_trigger", "advanced_wheel_delay",
        "advanced_wheel_capture", "advanced_wheel_title", "advanced_wheel_segments", "advanced_css",
    ]),
]

LABELS = {
    "identity_store_type": ("نوع المتجر", "Store type"),
    "cart_shipping_where": ("أين يظهر شريط الشحن المجاني", "Where the free-shipping bar appears"),
    "cart_shipping_progress": ("إظهار تقدّم الشحن المجاني", "Show free-shipping progress"),
    "cards_show_compare": ("زر المقارنة", "Compare button"),
    "product_sale_countdown": ("عدّاد انتهاء العرض", "Sale countdown"),
    "sales_gift_enabled": ("تغليف الهدية", "Gift wrap"),
}

HELP = {
    "identity_store_type": (
        "اختيار واحد يضبط ألوان المتجر واستدارته وحركته. مثال: عطور وفخامة.",
        "One choice sets the store colors, radius, and motion. Example: perfume and luxury.",
    ),
    "identity_custom_colors": (
        "فعّله فقط إذا أردت استخدام الألوان أدناه بدل ألوان نوع المتجر.",
        "Turn this on only to use the colors below instead of the store-type colors.",
    ),
    "cart_shipping_where": (
        "اختر الرأس أو السلة أو الاثنين. اختر الإخفاء إذا كان الشحن يظهر في مكان آخر.",
        "Choose the header, the cart, or both. Choose hidden if shipping is shown elsewhere.",
    ),
    "cart_payment_override": (
        "اتركه فارغاً لعرض وسائل الدفع المفعّلة في زد. أو اكتب قائمة مثل mada,visa,apple_pay.",
        "Leave empty to show the payment methods enabled in Zid. Or enter a list such as mada,visa,apple_pay.",
    ),
}


def help_for(setting: dict) -> dict:
    label_ar = setting["label"]["ar"]
    label_en = setting["label"]["en"]
    kind = setting.get("type")
    if kind == "checkbox":
        return {
            "ar": f"فعّل أو أوقف: {label_ar}. الافتراضي مناسب لمعظم المتاجر.",
            "en": f"Turn this on or off: {label_en}. The default suits most stores.",
        }
    if kind == "color":
        return {
            "ar": f"لون {label_ar}. يظهر بعد تفعيل الألوان المخصصة.",
            "en": f"Color for {label_en}. Used after custom colors are turned on.",
        }
    if kind == "image":
        return {
            "ar": f"ارفع صورة لـ {label_ar}. اتركه فارغاً لاستخدام صورة المتجر إن وجدت.",
            "en": f"Upload an image for {label_en}. Leave empty to use the store image when one exists.",
        }
    if kind == "list":
        return {
            "ar": f"أضف عناصر {label_ar}. يمكن ترك القائمة فارغة.",
            "en": f"Add items for {label_en}. The list can stay empty.",
        }
    return {
        "ar": f"{label_ar}. اترك القيمة الافتراضية إن لم تحتج تغييراً.",
        "en": f"{label_en}. Leave the default unless you need a change.",
    }


def load_old() -> dict:
    data = json.loads(SCHEMA.read_text(encoding="utf-8"))
    found = {}
    for group in data["groups"]:
        for setting in group["settings"]:
            found[f"{group['id']}_{setting['id']}"] = setting
    return found


def build_schema(old: dict) -> dict:
    by_new = {}
    for old_key, new_key in MOVE.items():
        if old_key not in old:
            raise SystemExit(f"Missing old setting {old_key}")
        setting = deepcopy(old[old_key])
        group, _, sid = new_key.partition("_")
        # group ids can contain no extra split issues because we partition once
        setting["id"] = new_key.split("_", 1)[1]
        if new_key in LABELS:
            setting["label"] = {"ar": LABELS[new_key][0], "en": LABELS[new_key][1]}
        if new_key == "identity_store_type":
            setting["label"] = {"ar": "نوع المتجر", "en": "Store type"}
            setting["options"] = [
                {"value": "luxury", "label": {"ar": "عطور وفخامة", "en": "Perfume and luxury"}},
                {"value": "fashion", "label": {"ar": "أزياء", "en": "Fashion"}},
                {"value": "electronics", "label": {"ar": "إلكترونيات", "en": "Electronics"}},
                {"value": "gaming", "label": {"ar": "جيمنج", "en": "Gaming"}},
                {"value": "beauty", "label": {"ar": "تجميل", "en": "Beauty"}},
                {"value": "minimal", "label": {"ar": "بسيط", "en": "Minimal"}},
            ]
        if new_key == "cart_shipping_where":
            setting["options"] = list(setting.get("options") or []) + [
                {"value": "off", "label": {"ar": "إخفاء", "en": "Hidden"}}
            ]
        if new_key in HELP:
            setting["info"] = {"ar": HELP[new_key][0], "en": HELP[new_key][1]}
        elif "info" not in setting:
            setting["info"] = help_for(setting)
        if setting.get("type") == "list":
            for child in setting.get("settings") or []:
                if "info" not in child:
                    child["info"] = help_for(child)
        by_new[new_key] = setting

    groups = []
    for gid, icon, ar, en, keys in GROUPS:
        groups.append({
            "id": gid,
            "icon": icon,
            "name": {"ar": ar, "en": en},
            "settings": [by_new[key] for key in keys],
        })
    missing = [key for key in by_new if key not in {item for group in GROUPS for item in group[4]}]
    if missing:
        raise SystemExit(f"Settings not placed in a group: {missing}")
    return {
        "name": {"ar": "إعدادات أثير", "en": "Atheer settings"},
        "icon": "palette-line",
        "groups": groups,
    }


def rewrite_text(text: str) -> str:
    # Longest old keys first so commerce_sale_ends_at is not cut by a shorter key.
    pairs = sorted(MOVE.items(), key=lambda item: len(item[0]), reverse=True)
    for old, new in pairs:
        text = text.replace(f'"{old}"', f'"{new}"')
        text = text.replace(f"'{old}'", f"'{new}'")
        text = text.replace(f"settings.{old}", f"settings.{new}")
    return text


def add_fallbacks(text: str) -> str:
    reverse = {new: old for old, new in MOVE.items()}
    pattern = re.compile(
        r"""safeget\(\s*settings\s*,\s*(['"])(""" + "|".join(re.escape(k) for k in sorted(reverse, key=len, reverse=True)) + r""")\1\s*,\s*"""
    )

    def repl(match: re.Match) -> str:
        quote = match.group(1)
        new = match.group(2)
        old = reverse[new]
        return f"safeget(settings, {quote}{new}{quote}, safeget(settings, {quote}{old}{quote}, "

    pieces = []
    last = 0
    for match in pattern.finditer(text):
        pieces.append(text[last:match.start()])
        pieces.append(repl(match))
        # close the extra safeget after the original call's closing paren
        # Find the matching close of this safeget by scanning from the default start.
        start = match.end()
        depth = 1
        i = start
        while i < len(text) and depth:
            if text[i] == "(":
                depth += 1
            elif text[i] == ")":
                depth -= 1
            i += 1
        pieces.append(text[start:i - 1])
        pieces.append(")")
        pieces.append(")")
        last = i
    pieces.append(text[last:])
    return "".join(pieces)


def fill_help(path: Path) -> None:
    data = json.loads(path.read_text(encoding="utf-8"))

    def walk(settings):
        for setting in settings or []:
            if "label" in setting and "info" not in setting:
                setting["info"] = help_for(setting)
            if setting.get("type") == "list":
                walk(setting.get("settings"))

    if "groups" in data:
        for group in data["groups"]:
            walk(group.get("settings"))
    else:
        walk(data.get("settings"))
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    old = load_old()
    known = set(MOVE) | REMOVED
    leftover = sorted(set(old) - known)
    if leftover:
        raise SystemExit(f"Unmapped settings: {leftover}")
    schema = build_schema(old)
    SCHEMA.write_text(json.dumps(schema, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    skip = {SCHEMA, Path(__file__)}
    for path in list(ROOT.rglob("*.jinja")) + list(ROOT.rglob("*.js")) + list(ROOT.rglob("*.json")):
        if path in skip or "node_modules" in path.parts:
            continue
        original = path.read_text(encoding="utf-8")
        updated = rewrite_text(original)
        if path.suffix == ".jinja" or path.name == "theme.js":
            updated = add_fallbacks(updated)
        if updated != original:
            path.write_text(updated, encoding="utf-8")

    for path in [ROOT / "header.schema.json", ROOT / "footer.schema.json", *sorted((ROOT / "sections").glob("*.schema.json"))]:
        fill_help(path)

    (ROOT / "docs").mkdir(exist_ok=True)
    (ROOT / "docs" / "settings-migration.json").write_text(
        json.dumps({"moved": MOVE, "removed": sorted(REMOVED)}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print("layout groups", len(schema["groups"]))
    print("layout settings", sum(len(group["settings"]) for group in schema["groups"]))


if __name__ == "__main__":
    main()
