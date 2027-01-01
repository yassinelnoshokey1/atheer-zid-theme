export function initCartUpsell() {
  const config = window.AtheerConfig || {};
  if (config.drawerUpsell === false) return;
  const root = document.querySelector("[data-cart-upsell]");
  if (!root) return;
  const remainingNode = root.querySelector("[data-upsell-remaining]");
  const list = root.querySelector("[data-upsell-list]");
  const fill = async () => {
    let subtotal = 0;
    try {
      if (window.zid && window.zid.cart) {
        const cart = await window.zid.cart.get();
        subtotal = Number(cart.products_subtotal || cart.subtotal || 0);
        if (!subtotal && cart.totals) {
          const row = cart.totals.find((item) => /subtotal|المجموع/i.test(item.title || item.code || "")) || cart.totals[0];
          subtotal = Number(String(row && (row.value || row.amount) || "0").replace(/[^\d.]/g, "")) || 0;
        }
      }
    } catch (err) {
      subtotal = 0;
    }
    const threshold = Number(config.freeShippingThreshold) || 300;
    const remaining = Math.max(0, threshold - subtotal);
    remainingNode.textContent = remaining > 0
      ? (document.documentElement.lang === "en" ? "Add " + remaining.toFixed(0) + " for free shipping" : "أضف " + remaining.toFixed(0) + " للشحن المجاني")
      : (document.documentElement.lang === "en" ? "You unlocked free shipping" : "حصلت على الشحن المجاني");
    const params = new URLSearchParams({ page_size: "12" });
    if (config.upsellCategory) params.set("categories", config.upsellCategory);
    else params.set("sort_by", "popularity");
    try {
      const payload = await fetch("/api/v1/products?" + params.toString(), { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
      const limit = Math.min(4, Math.max(2, Number(config.upsellCount) || 3));
      const products = (payload.results || [])
        .filter((product) => {
          const price = Number(product.sale_price || product.price || 0);
          return !remaining || price <= remaining || price <= threshold;
        })
        .slice(0, limit);
      list.innerHTML = products.map((product) => {
        const img = product.main_image && product.main_image.image ? (product.main_image.image.thumbnail || "") : "";
        return `<article class="cart-upsell__item">${img ? `<img src="${img}" alt="" width="56" height="56" loading="lazy">` : ""}<span>${product.name || ""}</span><button type="button" class="btn btn-outline" data-add-to-cart="${product.id}">${document.documentElement.lang === "en" ? "Add" : "أضف"}</button></article>`;
      }).join("");
      root.hidden = products.length === 0;
    } catch (err) {
      root.hidden = true;
    }
  };
  document.querySelectorAll("[data-open-layer='cart-drawer'], [data-testid='cart-toggle-mobile']").forEach((button) => {
    button.addEventListener("click", fill);
  });
}
