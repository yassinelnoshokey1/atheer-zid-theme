export function initFilterSheet() {
  const config = window.AtheerConfig || {};
  if (config.mobileFilters === false) return;
  const sheet = document.querySelector("[data-filter-sheet]");
  const form = sheet && sheet.querySelector("[data-product-filters]");
  if (!sheet || !form) return;
  const minInput = form.querySelector("[name='price_min']");
  const maxInput = form.querySelector("[name='price_max']");
  if (minInput && maxInput && !form.querySelector("[data-price-dual]")) {
    const wrap = document.createElement("div");
    wrap.className = "price-dual";
    wrap.setAttribute("data-price-dual", "");
    wrap.innerHTML = `<label>${document.documentElement.lang === "en" ? "Lowest price" : "أقل سعر"}<input type="range" min="0" max="2000" value="${minInput.value || 0}" data-price-low></label><label>${document.documentElement.lang === "en" ? "Highest price" : "أعلى سعر"}<input type="range" min="0" max="2000" value="${maxInput.value || 2000}" data-price-high></label><p data-filter-count aria-live="polite"></p>`;
    minInput.closest("details")?.appendChild(wrap);
    const low = wrap.querySelector("[data-price-low]");
    const high = wrap.querySelector("[data-price-high]");
    const sync = () => {
      if (Number(low.value) > Number(high.value)) low.value = high.value;
      minInput.value = low.value;
      maxInput.value = high.value;
      refreshCount();
    };
    low.addEventListener("input", sync);
    high.addEventListener("input", sync);
  }
  async function refreshCount() {
    const params = new URLSearchParams(new FormData(form));
    const countNode = form.querySelector("[data-filter-count]");
    if (!countNode) return;
    try {
      const response = await fetch("/api/v1/products?" + params.toString() + "&page_size=1", { headers: { Accept: "application/json" }, credentials: "same-origin" });
      const payload = await response.json();
      const count = payload.count || 0;
      countNode.textContent = document.documentElement.lang === "en" ? count + " products" : count + " منتج";
    } catch (err) {
      countNode.textContent = "";
    }
  }
  form.addEventListener("change", refreshCount);
  refreshCount();
}
