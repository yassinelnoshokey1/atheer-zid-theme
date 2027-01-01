function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function categoryMatches(name, query) {
  const words = String(name || "").replace(/[\u064B-\u065F]/g, "").split(/\s+/).filter(Boolean);
  return words.some((word) => {
    const bare = word.replace(/^ال/, "");
    return word === query || bare === query || word.startsWith(query) || bare.startsWith(query);
  });
}

function productImage(product) {
  if (product.main_image && product.main_image.image) {
    return product.main_image.image.thumbnail || product.main_image.image.medium || "";
  }
  if (product.images && product.images[0] && product.images[0].image) {
    return product.images[0].image.thumbnail || product.images[0].image.medium || "";
  }
  return "";
}

export function initInstantSearch() {
  const config = window.AtheerConfig || {};
  if (config.instantSearch === false) return;
  const limit = Math.min(10, Math.max(3, Number(config.searchCount) || 6));
  const roots = [
    document.querySelector("[data-header-search]"),
    document.querySelector("[data-search-veil]"),
  ].filter(Boolean);
  if (!roots.length) return;
  let categories = null;
  const loadCategories = async () => {
    if (categories) return categories;
    try {
      const response = await fetch("/api/v1/categories", { headers: { Accept: "application/json" }, credentials: "same-origin" });
      const payload = await response.json();
      const list = Array.isArray(payload) ? payload : payload.results || payload.categories || [];
      const picked = ((window.AtheerConfig && window.AtheerConfig.suggestCategories) || []).map((item) => String(item.id));
      categories = list.filter((item) => {
        if (picked.length) return picked.indexOf(String(item.id)) !== -1;
        if (item.is_published === false || item.published === false || item.is_visible === false || item.hidden === true) return false;
        const visibility = String(item.visibility || item.status || "").toLowerCase();
        return visibility !== "hidden" && visibility !== "unpublished" && visibility !== "draft";
      });
    } catch (err) {
      categories = [];
    }
    return categories;
  };

  roots.forEach((root) => {
    const input = root.querySelector("[data-header-search-input], [data-search-input]");
    const panel = root.querySelector("[data-header-search-panel], [data-search-results]");
    if (!input || !panel) return;
    let timer = 0;
    let active = -1;
    const options = () => [...panel.querySelectorAll("[role='option']")];
    const close = () => {
      panel.hidden = true;
      input.setAttribute("aria-expanded", "false");
      active = -1;
    };
    const paintActive = () => {
      options().forEach((node, index) => node.setAttribute("aria-selected", index === active ? "true" : "false"));
    };
    const render = async (query) => {
      if (query.length < 2) {
        panel.innerHTML = "";
        close();
        return;
      }
      panel.hidden = false;
      input.setAttribute("aria-expanded", "true");
      panel.setAttribute("aria-busy", "true");
      panel.innerHTML = `<div class="skeleton-block" aria-hidden="true"></div><div class="skeleton-block" aria-hidden="true"></div>`;
      try {
        const response = await fetch("/api/v1/products/search?q=" + encodeURIComponent(query), {
          headers: { Accept: "application/json" },
          credentials: "same-origin",
        });
        const payload = await response.json();
        const products = ((payload && payload.results) || []).slice(0, limit);
        const needle = query.replace(/[\u064B-\u065F]/g, "").trim();
        const cats = (await loadCategories()).filter((item) => categoryMatches(item.name || "", needle)).slice(0, 4);
        const productHtml = products.map((product, index) => {
          const href = product.html_url || "/products/" + encodeURIComponent(product.slug || "");
          const price = product.formatted_sale_price || product.formatted_price || "";
          const img = productImage(product);
          return `<a class="search-hit" role="option" id="${panel.id}-p${index}" href="${escapeHtml(href)}">${img ? `<img src="${escapeHtml(img)}" alt="" width="56" height="70" loading="lazy">` : ""}<span><strong>${escapeHtml(product.name || "")}</strong><em>${escapeHtml(price)}</em></span></a>`;
        }).join("");
        const catHtml = cats.map((item, index) => {
          const href = item.url || "/categories/" + encodeURIComponent(item.id || "");
          return `<a class="search-hit search-hit--category" role="option" id="${panel.id}-c${index}" href="${escapeHtml(href)}"><span><strong>${escapeHtml(item.name || "")}</strong></span></a>`;
        }).join("");
        const allHref = "/products?q=" + encodeURIComponent(query);
        const allLabel = document.documentElement.lang === "en" ? "View all results" : "عرض كل النتائج";
        panel.innerHTML = (catHtml + productHtml) || `<p class="search-empty">${document.documentElement.lang === "en" ? "No matching products" : "لا توجد منتجات مطابقة"}</p>`;
        panel.insertAdjacentHTML("beforeend", `<a class="search-all" role="option" href="${allHref}">${allLabel}</a>`);
      } catch (err) {
        panel.innerHTML = "";
      }
      panel.removeAttribute("aria-busy");
      active = -1;
    };
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => render(input.value.trim()), 250);
    });
    input.addEventListener("keydown", (event) => {
      const items = options();
      if (event.key === "ArrowDown" && items.length) {
        event.preventDefault();
        active = (active + 1) % items.length;
        paintActive();
      } else if (event.key === "ArrowUp" && items.length) {
        event.preventDefault();
        active = (active - 1 + items.length) % items.length;
        paintActive();
      } else if (event.key === "Enter" && active >= 0 && items[active]) {
        event.preventDefault();
        items[active].click();
      } else if (event.key === "Escape") {
        close();
      }
    });
    document.addEventListener("click", (event) => {
      if (!root.contains(event.target)) close();
    });
  });
}
