#!/usr/bin/env node
/**
 * Capture homepage sections from the live demo store.
 * Requires Playwright. Set PLAYWRIGHT_MODULE if it is not installed locally.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "docs-site", "assets", "demo");
fs.mkdirSync(outDir, { recursive: true });

const MATCHERS = [
  ["hero-slider", (s) => s.cls.includes("hero")],
  ["trust-strip", (s) => s.text.includes("شحن سريع") && s.text.includes("إرجاع")],
  ["brands-marquee", (s) => s.cls.includes("brands-marquee")],
  ["features-icons", (s) => s.text.includes("لماذا أثير")],
  ["categories-strip", (s) => s.text.includes("تسوق حسب التصنيف")],
  ["products-tabs", (s) => s.cls.includes("products-tabs")],
  ["scent-finder", (s) => s.text.includes("اكتشف ما يناسبك")],
  ["scent-pyramid", (s) => s.cls.includes("scent-pyramid")],
  ["gift-box", (s) => s.cls.includes("gift-box")],
  ["fragrance-families", (s) => s.text.includes("تسوق حسب العائلة")],
  ["lookbook", (s) => s.cls.includes("lookbook")],
  ["image-tabs", (s) => s.cls.includes("image-tabs")],
  ["video-banner", (s) => s.cls.includes("video-banner")],
  ["shop-by-need", (s) => s.text.includes("تسوق حسب الاحتياج")],
  ["before-after", (s) => s.cls.includes("before-after")],
  ["bundles", (s) => s.text.includes("الباقات والمجموعات")],
  ["authenticity", (s) => s.text.includes("أصالة مضمونة") && s.h < 600],
  ["scent-stories", (s) => s.text.includes("حكايات من عالم أثير")],
  ["watch-live", (s) => s.text.includes("شاهده مباشرة")],
  ["brands-grid", (s) => s.text.startsWith("الماركات")],
  ["testimonials", (s) => s.cls.includes("testimonials")],
  ["photo-reviews", (s) => s.cls.includes("photo-reviews")],
  ["house-links", (s) => s.text.includes("اكتشف خدمات")],
  ["brand-story", (s) => s.cls.includes("brand-story")],
  ["stats-atelier", (s) => s.text.includes("أثير في أرقام")],
  ["instagram-gallery", (s) => s.text.includes("إنستغرام")],
  ["journal-rail", (s) => s.text.includes("مجلة أثير")],
  ["store-locator", (s) => s.text.includes("بوتيكاتنا")],
  ["atelier-contact", (s) => s.text.includes("تواصل مع دار أثير")],
  ["faq", (s) => s.text.includes("الأسئلة الشائعة")],
  ["trust-payments", (s) => s.text.includes("تسوق بثقة")],
  ["recently-viewed", (s) => s.text.includes("شاهدتها مؤخراً")],
  ["newsletter", (s) => s.cls.includes("newsletter")],
  ["platform-selector", (s) => s.cls.includes("platform-selector")],
  ["shoppable-look", (s) => s.cls.includes("shoppable-look")],
  ["store-rating", (s) => s.cls.includes("store-rating")],
  ["countdown-offer", (s) => s.cls.includes("countdown-offer")],
  ["products-grid", (s) => s.text.includes("وصل حديثاً") && s.h > 1000],
];

async function shoot(page, mobile) {
  const sections = await page.evaluate(() => [...document.querySelectorAll("[section-id]")].map((node, index) => ({
    index,
    cls: node.className || "",
    h: Math.round(node.getBoundingClientRect().height),
    text: (node.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80),
  })));
  const used = new Set();
  for (const section of sections) {
    const hit = MATCHERS.find(([id, test]) => !used.has(id) && test(section));
    if (!hit || section.h < 40) continue;
    used.add(hit[0]);
    const handle = page.locator("[section-id]").nth(section.index);
    await handle.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const file = path.join(outDir, mobile ? `${hit[0]}-mobile.jpg` : `${hit[0]}.jpg`);
    await handle.screenshot({ path: file, type: "jpeg", quality: 62 });
    console.log((mobile ? "mobile " : "desktop ") + hit[0]);
  }
  console.log("matched", used.size, mobile ? "mobile" : "desktop");
}

const browser = await chromium.launch();
const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await desktop.addInitScript(() => {
  try { localStorage.setItem("atheer_wheel_done", "1"); } catch (e) {}
  document.cookie = "atheer_wheel_done=1; path=/";
});
await desktop.goto("https://rz3ia7.zid.store/", { waitUntil: "domcontentloaded", timeout: 60000 });
await desktop.waitForTimeout(3500);
await desktop.evaluate(() => {
  document.querySelectorAll("[data-wheel], .wheel-overlay, .welcome-popup").forEach((node) => { node.hidden = true; });
});
await shoot(desktop, false);
await desktop.close();

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.addInitScript(() => {
  try { localStorage.setItem("atheer_wheel_done", "1"); } catch (e) {}
});
await mobile.goto("https://rz3ia7.zid.store/", { waitUntil: "domcontentloaded", timeout: 60000 });
await mobile.waitForTimeout(3000);
await shoot(mobile, true);
await browser.close();
