function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

function remember(query) {
  const key = "atheer_recent_searches";
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(key) || "[]");
  } catch (err) {
    list = [];
  }
  list = [query].concat(list.filter((item) => item !== query)).slice(0, 6);
  localStorage.setItem(key, JSON.stringify(list));
}

function recentList() {
  try {
    return JSON.parse(localStorage.getItem("atheer_recent_searches") || "[]");
  } catch (err) {
    return [];
  }
}

export function initSearchOverlay() {
  if (initSearchOverlay.started) return;
  initSearchOverlay.started = true;
  const root = document.querySelector("[data-search-veil]");
  if (!root) return;
  const input = root.querySelector("[data-search-input]");
  const results = root.querySelector("[data-search-results]");
  const recent = root.querySelector("[data-search-recent]");
  const category = root.querySelector("[data-search-category]");
  const brandsBox = root.querySelector("[data-search-brands]");
  const brandsList = root.querySelector("[data-search-brands-list]");
  const bestBox = root.querySelector("[data-search-bestsellers]");
  const bestList = root.querySelector("[data-search-bestsellers-list]");
  let timer = null;
  let discoverLoaded = false;

  function setDiscoverVisible(visible) {
    if (brandsBox && brandsList && brandsList.children.length) brandsBox.hidden = !visible;
    if (bestBox && bestList && bestList.children.length) bestBox.hidden = !visible;
  }

  async function loadDiscover() {
    if (discoverLoaded) {
      setDiscoverVisible(!(input && input.value.trim().length >= 2));
      return;
    }
    discoverLoaded = true;
    if (brandsList) {
      try {
        const response = await fetch("/api/v1/brands?page_size=12", { headers: { Accept: "application/json" } });
        const payload = await response.json();
        const brands = Array.isArray(payload) ? payload : payload.results || [];
        brandsList.innerHTML = brands
          .slice(0, 12)
          .map((brand) => {
            const href = brand.url || "/brands/" + encodeURIComponent(brand.slug || "");
            const name = brand.display_name || brand.name || "";
            const logo = brand.logo || "";
            return `<a class="search-brand" href="${escapeHtml(href)}">${logo ? `<img src="${escapeHtml(logo)}" alt="" width="48" height="48" loading="lazy">` : ""}<span>${escapeHtml(name)}</span></a>`;
          })
          .join("");
      } catch (err) {
        brandsList.innerHTML = "";
      }
    }
    if (bestList) {
      try {
        const response = await fetch("/api/v1/products?page_size=8&sort_by=popularity_order&order=desc", {
          headers: { Accept: "application/json" },
        });
        const payload = await response.json();
        const products = (payload && payload.results) || [];
        bestList.innerHTML = products
          .map((product) => {
            const href = product.html_url || "/products/" + encodeURIComponent(product.slug || "");
            const price = product.formatted_sale_price || product.formatted_price || "";
            const img = productImage(product);
            return `<a class="search-best" href="${escapeHtml(href)}">${img ? `<img src="${escapeHtml(img)}" alt="" width="88" height="110" loading="lazy">` : ""}<strong>${escapeHtml(product.name || "")}</strong><em>${escapeHtml(price)}</em></a>`;
          })
          .join("");
      } catch (err) {
        bestList.innerHTML = "";
      }
    }
    setDiscoverVisible(!(input && input.value.trim().length >= 2));
  }

  function renderRecent() {
    if (!recent) return;
    const items = recentList();
    recent.innerHTML = items
      .map(
        (item) =>
          `<button type="button" class="search-chip" data-search-recent-item="${escapeHtml(item)}">${escapeHtml(item)}</button>`,
      )
      .join("");
    recent.hidden = items.length === 0;
  }

  async function run(query) {
    if (!results) return;
    if (query.length < 2) {
      results.innerHTML = "";
      setDiscoverVisible(true);
      return;
    }
    setDiscoverVisible(false);
    const params = new URLSearchParams({ q: query });
    if (category && category.value) params.set("categories", category.value);
    results.setAttribute("aria-busy", "true");
    try {
      const response = await fetch("/api/v1/products/search?" + params.toString(), {
        headers: { Accept: "application/json" },
      });
      const payload = await response.json();
      const items = (payload && payload.results) || [];
      results.innerHTML =
        items
          .map((product) => {
            const href = product.html_url || "/products/" + encodeURIComponent(product.slug || "");
            const price = product.formatted_sale_price || product.formatted_price || "";
            const img = productImage(product);
            return `<a class="search-hit" href="${escapeHtml(href)}">
          ${img ? `<img src="${escapeHtml(img)}" alt="" width="56" height="70" loading="lazy">` : ""}
          <span><strong>${escapeHtml(product.name || "")}</strong><em>${escapeHtml(price)}</em></span>
        </a>`;
          })
          .join("") || `<p class="search-empty">${escapeHtml(root.dataset.emptyLabel || "")}</p>`;
    } catch (err) {
      results.innerHTML = "";
    }
    results.removeAttribute("aria-busy");
  }

  input?.addEventListener("input", () => {
    if (window.AtheerConfig && window.AtheerConfig.instantSearch !== false) return;
    clearTimeout(timer);
    timer = setTimeout(() => run(input.value.trim()), 250);
  });
  root.querySelector("form")?.addEventListener("submit", () => {
    const query = input?.value.trim();
    if (query) remember(query);
  });
  root.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-search-recent-item]");
    if (!chip || !input) return;
    input.value = chip.getAttribute("data-search-recent-item") || "";
    run(input.value);
  });
  document.querySelectorAll("[data-open-search], [data-open-layer='search-veil']").forEach((button) => {
    button.addEventListener("click", () => {
      renderRecent();
      loadDiscover();
      window.setTimeout(() => input?.focus(), 30);
    });
  });
  if (category && category.options.length < 2) {
    fetch("/api/v1/categories", { headers: { Accept: "application/json" } })
      .then((response) => response.json())
      .then((payload) => {
        const list = Array.isArray(payload) ? payload : payload.results || payload.categories || [];
        const picked = ((window.AtheerConfig && window.AtheerConfig.suggestCategories) || []).map((item) => String(item.id));
        list.filter((item) => {
          if (picked.length) return picked.indexOf(String(item.id)) !== -1;
          if (item.is_published === false || item.published === false || item.is_visible === false || item.hidden === true) return false;
          const visibility = String(item.visibility || item.status || "").toLowerCase();
          return visibility !== "hidden" && visibility !== "unpublished" && visibility !== "draft";
        }).slice(0, 24).forEach((item) => {
          const option = document.createElement("option");
          option.value = item.id || "";
          option.textContent = item.name || "";
          category.appendChild(option);
        });
      })
      .catch(() => {});
  }
  category?.addEventListener("change", () => run(input?.value.trim() || ""));
  renderRecent();
}
