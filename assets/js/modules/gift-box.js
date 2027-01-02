export function initGiftBox() {
  const root = document.querySelector("[data-gift-box]");
  if (!root) return;
  const size = Number(root.getAttribute("data-box-size") || 3);
  const discount = Math.max(0, Number(root.getAttribute("data-box-discount") || 0));
  const category = root.getAttribute("data-category-id") || "";
  const grid = root.querySelector("[data-gift-grid]");
  const countNode = root.querySelector("[data-gift-count]");
  const totalNode = root.querySelector("[data-gift-total]");
  const addBtn = root.querySelector("[data-gift-add]");
  const selected = new Map();
  const paint = () => {
    countNode.textContent = String(selected.size);
    let total = 0;
    selected.forEach((item) => { total += Number(item.price) || 0; });
    const currency = (window.AtheerConfig && window.AtheerConfig.currency) || {};
    const label = currency.symbol || currency.code || "";
    const money = (amount) => {
      const text = Number(amount).toFixed(2);
      return label ? text + " " + label : text;
    };
    const full = selected.size === size;
    if (full && discount > 0 && total) {
      const next = total * (1 - discount / 100);
      totalNode.innerHTML = '<s><span class="price-keep"><bdi>' + money(total) + '</bdi></span></s> <span class="price-keep"><bdi>' + money(next) + "</bdi></span>";
    } else {
      totalNode.innerHTML = total ? '<span class="price-keep"><bdi>' + money(total) + "</bdi></span>" : "";
    }
    addBtn.disabled = selected.size !== size;
  };
  const params = new URLSearchParams({ page_size: "24" });
  if (category) params.set("categories", category);
  fetch("/api/v1/products?" + params.toString(), { headers: { Accept: "application/json" }, credentials: "same-origin" })
    .then((response) => response.json())
    .then((payload) => {
      const products = payload.results || [];
      grid.innerHTML = products.map((product) => {
        const img = product.main_image && product.main_image.image ? (product.main_image.image.thumbnail || product.main_image.image.medium || "") : "";
        const price = product.sale_price || product.price || 0;
        const safe = (value) => String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
        return `<button type="button" class="gift-box__item" data-gift-id="${safe(product.id)}" data-gift-price="${safe(price)}" aria-pressed="false"><img src="${safe(img)}" alt="" width="240" height="240" loading="lazy"><span>${safe(product.name || "")}</span><em><span class="price-keep"><bdi>${safe(product.formatted_sale_price || product.formatted_price || "")}</bdi></span></em></button>`;
      }).join("");
    })
    .catch(() => { grid.innerHTML = ""; });
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-gift-id]");
    if (!button) return;
    const id = button.getAttribute("data-gift-id");
    if (selected.has(id)) selected.delete(id);
    else if (selected.size < size) selected.set(id, { price: button.getAttribute("data-gift-price") });
    button.classList.toggle("is-selected", selected.has(id));
    button.setAttribute("aria-pressed", selected.has(id) ? "true" : "false");
    paint();
  });
  addBtn.addEventListener("click", async () => {
    if (!window.atheerAddToCart || addBtn.disabled) return;
    addBtn.disabled = true;
    for (const id of selected.keys()) {
      await window.atheerAddToCart(id, 1, { variantChosen: true, preferInStock: true, skipDrawer: true, skipToast: true });
    }
    if (window.zid && window.zid.cart && window.zid.cart.get) {
      try { await window.zid.cart.get(); } catch (err) { /* drawer refresh retries */ }
    }
    if (window.atheerOpenLayer) window.atheerOpenLayer("cart-drawer");
    paint();
  });
  paint();
}
