export function initFilterSheet() {
  const config = window.AtheerConfig || {};
  if (config.mobileFilters === false) return;
  const sheet = document.querySelector("[data-filter-sheet]");
  const form = sheet && sheet.querySelector("[data-product-filters]");
  if (!sheet || !form) return;
  form.querySelector(".filters-panel__title, h2")?.setAttribute("hidden", "");
  const minInput = form.querySelector("[name='price_min']");
  const maxInput = form.querySelector("[name='price_max']");
  if (minInput && maxInput && !form.querySelector("[data-price-dual]")) {
    const wrap = document.createElement("div");
    wrap.className = "price-dual";
    wrap.setAttribute("data-price-dual", "");
    wrap.innerHTML = `<label>${document.documentElement.lang === "en" ? "Lowest price" : "أقل سعر"}<input type="range" min="0" max="2000" step="10" value="${minInput.value || 0}" data-price-low></label><label>${document.documentElement.lang === "en" ? "Highest price" : "أعلى سعر"}<input type="range" min="0" max="2000" step="10" value="${maxInput.value || 2000}" data-price-high></label><p data-filter-count aria-live="polite"></p>`;
    minInput.closest("details")?.appendChild(wrap);
    const low = wrap.querySelector("[data-price-low]");
    const high = wrap.querySelector("[data-price-high]");
    const sync = () => {
      if (Number(low.value) > Number(high.value)) low.value = high.value;
      minInput.value = low.value === "0" ? "" : low.value;
      maxInput.value = high.value;
      refreshCount();
    };
    low.addEventListener("input", sync);
    high.addEventListener("input", sync);
  }
  async function refreshCount() {
    const countNode = form.querySelector("[data-filter-count]");
    if (!countNode) return;
    const params = new URLSearchParams(new FormData(form));
    const url = location.pathname + "?" + params.toString();
    try {
      const response = await fetch(url, { credentials: "same-origin", headers: { Accept: "text/html" } });
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const text = doc.querySelector(".toolbar p")?.textContent || "";
      const match = text.match(/\d+/);
      if (!match) {
        countNode.hidden = true;
        return;
      }
      countNode.hidden = false;
      countNode.textContent = document.documentElement.lang === "en" ? match[0] + " products" : match[0] + " منتج";
    } catch (err) {
      countNode.hidden = true;
    }
  }
  form.addEventListener("change", refreshCount);
  refreshCount();
}
