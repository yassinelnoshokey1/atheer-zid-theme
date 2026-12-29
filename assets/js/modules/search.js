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
  try { list = JSON.parse(localStorage.getItem(key) || "[]"); } catch (err) { list = []; }
  list = [query].concat(list.filter((item) => item !== query)).slice(0, 6);
  localStorage.setItem(key, JSON.stringify(list));
}

function recentList() {
  try { return JSON.parse(localStorage.getItem("atheer_recent_searches") || "[]"); } catch (err) { return []; }
}

export function initSearchOverlay() {
  const root = document.querySelector("[data-search-veil]");
  if (!root) return;
  const input = root.querySelector("[data-search-input]");
  const results = root.querySelector("[data-search-results]");
  const recent = root.querySelector("[data-search-recent]");
  const category = root.querySelector("[data-search-category]");
  let timer = null;

  function renderRecent() {
    if (!recent) return;
    const items = recentList();
    recent.innerHTML = items.map((item) => `<button type="button" class="search-chip" data-search-recent-item="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("");
    recent.hidden = items.length === 0;
  }

  async function run(query) {
    if (!results) return;
    if (query.length < 2) {
      results.innerHTML = "";
      return;
    }
    const params = new URLSearchParams({ q: query });
    if (category && category.value) params.set("categories", category.value);
    results.setAttribute("aria-busy", "true");
    try {
      const response = await fetch("/api/v1/products/search?" + params.toString(), { headers: { Accept: "application/json" } });
      const payload = await response.json();
      const items = (payload && payload.results) || [];
      results.innerHTML = items.map((product) => {
        const href = product.html_url || ("/products/" + encodeURIComponent(product.slug || ""));
        const price = product.formatted_sale_price || product.formatted_price || "";
        const img = productImage(product);
        return `<a class="search-hit" href="${escapeHtml(href)}">
          ${img ? `<img src="${escapeHtml(img)}" alt="" width="56" height="70" loading="lazy">` : ""}
          <span><strong>${escapeHtml(product.name || "")}</strong><em>${escapeHtml(price)}</em></span>
        </a>`;
      }).join("") || `<p class="search-empty">${escapeHtml(root.dataset.emptyLabel || "")}</p>`;
    } catch (err) {
      results.innerHTML = "";
    }
    results.removeAttribute("aria-busy");
  }

  input?.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => run(input.value.trim()), 220);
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
  document.querySelectorAll("[data-open-search]").forEach((button) => {
    button.addEventListener("click", () => {
      renderRecent();
      window.setTimeout(() => input?.focus(), 30);
    });
  });
  if (category && category.options.length < 2) {
    fetch("/api/v1/categories", { headers: { Accept: "application/json" } })
      .then((response) => response.json())
      .then((payload) => {
        const list = Array.isArray(payload) ? payload : (payload.results || payload.categories || []);
        list.slice(0, 24).forEach((item) => {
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
