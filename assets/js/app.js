import { initThemeMode } from "./modules/theme-mode.js";
import { initChrome } from "./modules/chrome.js";
import { initSearchOverlay } from "./modules/search.js";
import { initCommerce } from "./modules/commerce.js";

function initScentFinder() {
  document.querySelectorAll("[data-scent-finder]").forEach((root) => {
    const result = root.querySelector("[data-scent-result]");
    root.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(root);
      const query = Array.from(data.values()).filter(Boolean).join(" ");
      if (!result) return;
      result.hidden = false;
      result.textContent = root.dataset.loadingLabel || "";
      try {
        const response = await fetch("/api/v1/products/search?q=" + encodeURIComponent(query));
        const payload = await response.json();
        const products = (payload && payload.results) || [];
        if (!products.length) {
          result.textContent = root.dataset.emptyLabel || "";
          return;
        }
        const escapeHtml = (value) => String(value == null ? "" : value)
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        result.innerHTML = products.slice(0, 4).map((product) => {
          const href = product.html_url || ("/products/" + encodeURIComponent(product.slug || ""));
          const price = product.formatted_sale_price || product.formatted_price || "";
          return `<a class="scent-hit" href="${escapeHtml(href)}"><strong>${escapeHtml(product.name || "")}</strong><span>${escapeHtml(price)}</span></a>`;
        }).join("");
      } catch (err) {
        result.textContent = root.dataset.emptyLabel || "";
      }
    });
  });
}

function initImageTabs() {
  document.querySelectorAll("[data-image-tabs]").forEach((root) => {
    root.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-image-tab]");
      if (!tab) return;
      const index = tab.getAttribute("data-image-tab");
      root.querySelectorAll("[data-image-tab]").forEach((button) => {
        button.setAttribute("aria-selected", button === tab ? "true" : "false");
      });
      root.querySelectorAll("[data-image-panel]").forEach((panel) => {
        const on = panel.getAttribute("data-image-panel") === index;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
      });
    });
  });
}

function initGiftOptions() {
  const root = document.querySelector("[data-gift-options]");
  if (!root) return;
  const wrap = root.querySelector("[data-gift-wrap]");
  const message = root.querySelector("[data-gift-message]");
  const key = "atheer_gift_" + (document.querySelector("[data-recent-product]")?.getAttribute("data-id") || "product");
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    if (wrap) wrap.checked = !!saved.wrap;
    if (message && saved.message) message.value = saved.message;
  } catch (err) { /* ignore */ }
  const save = () => {
    localStorage.setItem(key, JSON.stringify({ wrap: !!wrap?.checked, message: message?.value || "" }));
  };
  wrap?.addEventListener("change", save);
  message?.addEventListener("input", save);
}

document.addEventListener("DOMContentLoaded", () => {
  initThemeMode();
  initChrome();
  initSearchOverlay();
  initScentFinder();
  initImageTabs();
  initGiftOptions();
  initCommerce();
});
