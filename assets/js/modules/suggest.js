function categoryVisible(item) {
  if (!item) return false;
  if (item.is_published === false || item.published === false || item.is_visible === false || item.hidden === true) return false;
  const visibility = String(item.visibility || item.status || "").toLowerCase();
  if (visibility === "hidden" || visibility === "unpublished" || visibility === "draft") return false;
  return true;
}

function categoryHref(item) {
  return item.url || ("/categories/" + encodeURIComponent(item.id || "") + (item.slug ? "/" + encodeURIComponent(item.slug) : ""));
}

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

export function initSuggest() {
  const catRows = [...document.querySelectorAll("[data-suggest-categories]")];
  const productRows = [...document.querySelectorAll("[data-suggest-products]")];
  if (!catRows.length && !productRows.length) return;
  if (catRows.length) {
    const picked = catRows[0].getAttribute("data-suggest-picked") || "";
    if (picked) {
      const html = picked.split("|").filter(Boolean).map((entry) => {
        const parts = entry.split("::");
        return `<a class="pill" href="${escapeHtml(parts[1] || "#")}">${escapeHtml(parts[0] || "")}</a>`;
      }).join("");
      catRows.forEach((row) => { if (html) row.insertAdjacentHTML("beforeend", html); });
    } else {
      fetch("/api/v1/categories", { headers: { Accept: "application/json" }, credentials: "same-origin" })
        .then((response) => response.json())
        .then((payload) => {
          const list = (Array.isArray(payload) ? payload : payload.results || payload.categories || []).filter(categoryVisible);
          const html = list.slice(0, 6).map((item) => `<a class="pill" href="${escapeHtml(categoryHref(item))}">${escapeHtml(item.name || "")}</a>`).join("");
          catRows.forEach((row) => { if (html) row.insertAdjacentHTML("beforeend", html); });
        })
        .catch(() => {});
    }
  }
  if (productRows.length) {
    fetch("/api/v1/products?page_size=4&sort_by=popularity", { headers: { Accept: "application/json" }, credentials: "same-origin" })
      .then((response) => response.json())
      .then((payload) => {
        const html = (payload.results || []).slice(0, 4).map((product) => {
          const href = product.html_url || "/products/" + encodeURIComponent(product.slug || "");
          const img = product.main_image && product.main_image.image ? (product.main_image.image.thumbnail || "") : "";
          return `<a class="product-card" href="${href}"><div class="product-media">${img ? `<img src="${img}" alt="" width="160" height="200" loading="lazy">` : ""}</div><div class="product-body"><h3 class="product-title">${escapeHtml(product.name || "")}</h3><span class="price">${escapeHtml(product.formatted_sale_price || product.formatted_price || "")}</span></div></a>`;
        }).join("");
        productRows.forEach((row) => { row.innerHTML = html; });
      })
      .catch(() => {});
  }
}
