export function initCardEnhance() {
  const config = window.AtheerConfig || {};
  if (config.quickAdd === false) return;
  if (!document.querySelector("[data-quick-add]")) return;
  let sheet = document.querySelector("[data-variant-sheet]");
  if (!sheet) {
    sheet = document.createElement("div");
    sheet.className = "variant-sheet";
    sheet.hidden = true;
    sheet.setAttribute("data-variant-sheet", "");
    sheet.innerHTML = `<div class="variant-sheet__card" role="dialog" aria-modal="true" aria-labelledby="variant-sheet-title"><button type="button" class="icon-btn" data-variant-close aria-label="Close">×</button><h2 id="variant-sheet-title"></h2><div data-variant-options></div><button type="button" class="btn btn-primary btn-block" data-variant-confirm></button></div>`;
    document.body.appendChild(sheet);
  }
  const close = () => { sheet.hidden = true; };
  sheet.addEventListener("click", (event) => {
    if (event.target === sheet || event.target.closest("[data-variant-close]")) close();
  });
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-quick-add]");
    if (!button) return;
    event.preventDefault();
    const id = button.getAttribute("data-quick-add");
    try {
      const response = await fetch("/api/v1/products/" + encodeURIComponent(id), { headers: { Accept: "application/json" }, credentials: "same-origin" });
      const product = await response.json();
      const variants = product.variants || product.results || [];
      const needsChoice = !!(product.has_options || product.has_fields || product.product_class === "dynamic_bundle" || product.structure === "parent" || (product.options && product.options.length) || variants.length > 1 || (product.custom_option_fields && product.custom_option_fields.length) || (product.custom_user_input_fields && product.custom_user_input_fields.length) || (product.custom_input_fields && product.custom_input_fields.length));
      sheet.querySelector("#variant-sheet-title").textContent = product.name || "";
      const box = sheet.querySelector("[data-variant-options]");
      const confirm = sheet.querySelector("[data-variant-confirm]");
      confirm.textContent = document.documentElement.lang === "en" ? "Add to cart" : "أضف إلى السلة";
      if (!needsChoice) {
        if (window.atheerAddToCart) await window.atheerAddToCart(product.id, 1);
        return;
      }
      if (!variants.length) {
        box.innerHTML = "";
        confirm.onclick = async () => {
          if (window.atheerAddToCart) await window.atheerAddToCart(product.id, 1, { variantChosen: true });
          close();
        };
      } else {
        box.innerHTML = variants.map((variant, index) => `<label class="variant-sheet__option"><input type="radio" name="variant-pick" value="${variant.id}" ${index === 0 ? "checked" : ""}> <span>${variant.name || variant.sku || ""}</span></label>`).join("");
        confirm.onclick = async () => {
          const picked = sheet.querySelector("input[name='variant-pick']:checked");
          if (picked && window.atheerAddToCart) await window.atheerAddToCart(picked.value, 1, { variantChosen: true });
          close();
        };
      }
      sheet.hidden = false;
      confirm.focus();
    } catch (err) {
      if (window.atheerAddToCart) window.atheerAddToCart(id, 1);
    }
  });
}
