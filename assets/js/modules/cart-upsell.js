function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function productPrice(product) {
  return product.formatted_sale_price || product.formatted_price || "";
}

export function initCartUpsell() {
  const config = window.AtheerConfig || {};
  if (config.drawerUpsell === false) return;
  const root = document.querySelector("[data-cart-upsell]");
  if (!root) return;
  const list = root.querySelector("[data-upsell-list]");
  const fill = async () => {
    let subtotal = 0;
    let count = 0;
    try {
      if (window.zid && window.zid.cart) {
        const cart = await window.zid.cart.get();
        count = Number(cart.products_count || (cart.products && cart.products.length) || 0);
        subtotal = Number(cart.products_subtotal || cart.subtotal || 0);
        if (!subtotal && cart.totals) {
          const row = cart.totals.find((item) => /subtotal|المجموع/i.test(item.title || item.code || "")) || cart.totals[0];
          subtotal = Number(String((row && (row.value || row.amount)) || "0").replace(/[^\d.]/g, "")) || 0;
        }
      }
    } catch (err) {
      subtotal = 0;
    }
    if (count < 1) {
      root.hidden = true;
      return;
    }
    const threshold = Number(config.freeShippingThreshold) || 0;
    const remaining = Math.max(0, threshold - subtotal);
    const limit = Math.min(4, Math.max(2, Number(config.upsellCount) || 3));
    const params = new URLSearchParams({ page_size: "12" });
    if (config.upsellCategory) params.set("categories", config.upsellCategory);
    else params.set("sort_by", "popularity");
    try {
      const payload = await fetch("/api/v1/products?" + params.toString(), { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
      let products = (payload.results || []).filter((product) => {
        const price = Number(product.sale_price || product.price || 0);
        return remaining > 0 && price > 0 && price <= remaining;
      });
      if (!products.length) {
        const fallback = await fetch("/api/v1/products?page_size=8&sort_by=popularity_order&order=desc", { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
        products = fallback.results || [];
      }
      products = products.slice(0, limit);
      list.innerHTML = products.map((product) => {
        const img = product.main_image && product.main_image.image ? (product.main_image.image.thumbnail || "") : "";
        const price = productPrice(product);
        return `<article class="cart-upsell__item">${img ? `<img src="${escapeHtml(img)}" alt="" width="56" height="56" loading="lazy">` : ""}<span>${escapeHtml(product.name || "")}<em class="price">${window.atheerPriceHtml ? window.atheerPriceHtml(price) : escapeHtml(price)}</em></span><button type="button" class="btn btn-outline" data-add-to-cart="${escapeHtml(product.id)}">${document.documentElement.lang === "en" ? "Add" : "أضف"}</button></article>`;
      }).join("");
      root.hidden = products.length === 0;
    } catch (err) {
      root.hidden = true;
    }
  };
  window.atheerFillCartUpsell = fill;
}
