export function initGiftBox() {
  const root = document.querySelector("[data-gift-box]");
  if (!root) return;
  const size = Number(root.getAttribute("data-box-size") || 3);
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
    totalNode.textContent = total ? total.toFixed(2) : "";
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
        return `<button type="button" class="gift-box__item" data-gift-id="${product.id}" data-gift-price="${price}" aria-pressed="false"><img src="${img}" alt="" width="240" height="240" loading="lazy"><span>${product.name || ""}</span><em>${product.formatted_sale_price || product.formatted_price || ""}</em></button>`;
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
    if (!window.atheerAddToCart) return;
    for (const id of selected.keys()) {
      await window.atheerAddToCart(id, 1, { variantChosen: true, preferInStock: true, skipDrawer: true });
    }
  });
  paint();
}
