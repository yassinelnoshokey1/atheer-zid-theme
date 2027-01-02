function versionedModule(path) {
  const script = document.querySelector('script[type="module"][src*="app.js"]');
  let version = "";
  try {
    version = script ? new URL(script.src, window.location.href).searchParams.get("v") || "" : "";
  } catch (err) {
    version = "";
  }
  return version ? path + "?v=" + encodeURIComponent(version) : path;
}

function scentImage(product) {
  if (product.main_image && product.main_image.image) {
    return (
      product.main_image.image.medium || product.main_image.image.thumbnail || product.main_image.image.full_size || ""
    );
  }
  const first = product.images && product.images[0];
  if (first && first.image) return first.image.medium || first.image.thumbnail || first.image.full_size || "";
  if (typeof first === "string") return first;
  return "";
}

function scentPrice(product) {
  if (typeof product.sale_price === "number") return product.sale_price;
  if (typeof product.price === "number") return product.price;
  const raw = product.formatted_sale_price || product.formatted_price || "";
  const match = String(raw).replace(/[^\d.]/g, "");
  return match ? Number(match) : null;
}

async function scentCategories() {
  try {
    const response = await fetch("/api/v1/categories");
    const payload = await response.json();
    return Array.isArray(payload) ? payload : payload.results || payload.categories || [];
  } catch (err) {
    return [];
  }
}

function initScentFinder() {
  document.querySelectorAll("[data-scent-finder]").forEach((root) => {
    const scope = root.closest("[data-scent-finder-root]") || root.parentElement || root;
    const result = root.querySelector("[data-scent-result]") || scope.querySelector("[data-scent-result]");
    root.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!result) return;
      result.hidden = false;
      result.textContent = root.dataset.loadingLabel || "";
      const answers = { category: "", family: "", intensity: "", budgetMin: "", budgetMax: "" };
      root.querySelectorAll("fieldset").forEach((fieldset, index) => {
        const checked = fieldset.querySelector("input:checked");
        if (!checked) return;
        const kind =
          fieldset.getAttribute("data-filter") || ["category", "family", "intensity", "budget"][index] || "family";
        if (kind === "budget") {
          answers.budgetMin = checked.getAttribute("data-price-min") || "";
          answers.budgetMax = checked.getAttribute("data-price-max") || "";
          if (!answers.budgetMin && !answers.budgetMax) {
            const numbers =
              String(checked.value + " " + (checked.parentElement?.textContent || "")).match(/\d+/g) || [];
            if (numbers.length >= 2) {
              answers.budgetMin = numbers[0];
              answers.budgetMax = numbers[1];
            } else if (
              numbers.length === 1 &&
              /under|أقل|تحت/i.test(checked.parentElement?.textContent || checked.value)
            ) {
              answers.budgetMax = numbers[0];
            } else if (numbers.length === 1) {
              answers.budgetMin = numbers[0];
            }
          }
        } else {
          answers[kind] = checked.value;
        }
      });
      const escapeHtml = (value) =>
        String(value == null ? "" : value)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      try {
        const categories = answers.category ? await scentCategories() : [];
        const matched = categories.find((category) => {
          const name = String(category.name || "");
          return name && answers.category && (name.includes(answers.category) || answers.category.includes(name));
        });
        const load = async (opts) => {
          const params = new URLSearchParams({ page_size: "12" });
          if (opts.category && matched && matched.id) params.set("categories", String(matched.id));
          if (answers.budgetMin) params.set("price_min", answers.budgetMin);
          if (answers.budgetMax) params.set("price_max", answers.budgetMax);
          const query = [opts.family ? answers.family : "", opts.category || matched ? "" : answers.category]
            .filter(Boolean)
            .join(" ");
          if (query) params.set("q", query);
          const response = await fetch("/api/v1/products?" + params.toString());
          const payload = await response.json();
          return (payload && payload.results) || [];
        };
        let products = await load({ category: true, family: true });
        if (!products.length) products = await load({ category: true, family: false });
        if (!products.length) products = await load({ category: false, family: true });
        if (!products.length) products = await load({ category: false, family: false });
        if (answers.intensity && products.length) {
          const intense = products.filter(
            (product) =>
              String(product.name || "").includes(answers.intensity) ||
              String(product.short_description || "").includes(answers.intensity),
          );
          if (intense.length) products = intense;
        }
        if (answers.budgetMin || answers.budgetMax) {
          const min = answers.budgetMin ? Number(answers.budgetMin) : null;
          const max = answers.budgetMax ? Number(answers.budgetMax) : null;
          products = products.filter((product) => {
            const price = scentPrice(product);
            if (price == null) return true;
            if (min != null && price < min) return false;
            if (max != null && price > max) return false;
            return true;
          });
        }
        if (!products.length) {
          result.textContent = root.dataset.emptyLabel || "";
          return;
        }
        result.innerHTML = products
          .slice(0, 4)
          .map((product) => {
            const href = product.html_url || "/products/" + encodeURIComponent(product.slug || "");
            const price = product.formatted_sale_price || product.formatted_price || "";
            const image = scentImage(product);
            return `<a class="scent-hit" href="${escapeHtml(href)}">${image ? `<img src="${escapeHtml(image)}" alt="" width="72" height="72" loading="lazy">` : ""}<strong>${escapeHtml(product.name || "")}</strong><span>${escapeHtml(price)}</span></a>`;
          })
          .join("");
      } catch (err) {
        result.textContent = root.dataset.emptyLabel || "";
      }
    });
  });
}

function initJournalRail() {
  document.querySelectorAll("[data-journal-rail]").forEach(async (rail) => {
    const lang = document.documentElement.lang || "ar";
    rail.querySelectorAll("[data-blog-date]").forEach((node) => {
      const date = new Date(node.getAttribute("datetime") || node.textContent || "");
      if (!Number.isNaN(date.getTime())) {
        node.textContent = date.toLocaleDateString(lang === "ar" ? "ar" : "en", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      }
    });
    if (rail.querySelector("a[href^='/blogs/']")) return;
    const limit = parseInt(rail.getAttribute("data-limit") || "3", 10) || 3;
    const endpoint = rail.getAttribute("data-blogs-url") || "/api/v1/blogs-posts";
    const escapeHtml = (value) =>
      String(value == null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    try {
      const response = await fetch(endpoint + "?page_size=" + encodeURIComponent(String(limit)));
      if (!response.ok) return;
      const payload = await response.json();
      const posts = (payload && payload.results) || (Array.isArray(payload) ? payload : []);
      if (!posts.length) return;
      const lang = document.documentElement.lang || "ar";
      rail.innerHTML = posts
        .slice(0, limit)
        .map((post) => {
          const image =
            post.cover && post.cover.image
              ? post.cover.image.medium ||
                post.cover.image.large ||
                post.cover.image.thumbnail ||
                post.cover.image.full_size ||
                ""
              : "";
          const date = post.published_at ? new Date(post.published_at) : null;
          const dateLabel =
            date && !Number.isNaN(date.getTime())
              ? date.toLocaleDateString(lang === "ar" ? "ar" : "en", { year: "numeric", month: "long", day: "numeric" })
              : "";
          const snippet = String(post.snippet || "")
            .replace(/<[^>]+>/g, "")
            .slice(0, 140);
          return `<article class="journal-card"><a href="/blogs/${encodeURIComponent(post.slug || "")}">${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(post.title || "")}" width="400" height="240" loading="lazy">` : ""}${dateLabel ? `<time datetime="${escapeHtml(post.published_at)}">${escapeHtml(dateLabel)}</time>` : ""}<h3>${escapeHtml(post.title || "")}</h3>${snippet ? `<p>${escapeHtml(snippet)}</p>` : ""}</a></article>`;
        })
        .join("");
    } catch (err) {
      /* keep fallback articles */
    }
  });
}

function initMegaBuilder() {
  const fill = async (panel) => {
    const categoryId = panel.getAttribute("data-mega-category");
    const cols = panel.querySelector("[data-mega-cols]");
    if (!categoryId || !cols || cols.querySelector(".mega-col, li")) return;
    try {
      const response = await fetch("/api/v1/categories/" + encodeURIComponent(categoryId));
      if (!response.ok) return;
      const payload = await response.json();
      const category = payload.category || payload;
      const subs = category.sub_categories || [];
      if (!subs.length) return;
      cols.innerHTML = subs
        .map((child) => {
          const href =
            child.url || "/categories/" + encodeURIComponent(child.id) + "/" + encodeURIComponent(child.slug || "");
          return `<div class="mega-col"><a class="mega-col-title" href="${href}">${String(child.name || child.label || "").replace(/</g, "")}</a></div>`;
        })
        .join("");
    } catch (err) {
      /* leave custom links */
    }
  };
  document.querySelectorAll("[data-mega-category]").forEach((panel) => {
    fill(panel);
  });
}

function initImageTabs() {
  document.querySelectorAll("[data-image-tabs]").forEach((root) => {
    root.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-image-tab]");
      if (!tab) return;
      const index = tab.getAttribute("data-image-tab");
      root.querySelectorAll("[data-image-tab]").forEach((button) => {
        button.setAttribute("aria-selected", button === tab ? "true" : "false");
      });
      root.querySelectorAll("[data-image-panel]").forEach((panel) => {
        const on = panel.getAttribute("data-image-panel") === index;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
      });
    });
  });
}

function initGiftOptions() {
  const root = document.querySelector("[data-gift-options]");
  if (!root) return;
  const wrap = root.querySelector("[data-gift-wrap]");
  const message = root.querySelector("[data-gift-message]");
  const key = "atheer_gift_" + (document.querySelector("[data-recent-product]")?.getAttribute("data-id") || "product");
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    if (wrap) wrap.checked = !!saved.wrap;
    if (message && saved.message) message.value = saved.message;
  } catch (err) {
    /* ignore */
  }
  const save = () => {
    localStorage.setItem(key, JSON.stringify({ wrap: !!wrap?.checked, message: message?.value || "" }));
  };
  wrap?.addEventListener("change", save);
  message?.addEventListener("input", save);
}

async function boot() {
  if (boot.started) return;
  boot.started = true;
  const template = document.body.getAttribute("data-template") || "";
  const [{ initThemeMode }, { initChrome }, { initSearchOverlay }, { initProductFinder }, { initInnerPages }, { initPayments }] = await Promise.all([
    import(versionedModule("./modules/theme-mode.js")),
    import(versionedModule("./modules/chrome.js")),
    import(versionedModule("./modules/search.js")),
    import(versionedModule("./modules/finder.js")),
    import(versionedModule("./modules/inner.js")),
    import(versionedModule("./modules/payments.js")),
  ]);
  initThemeMode();
  initChrome();
  initSearchOverlay();
  initProductFinder();
  initInnerPages();
  initPayments();
  const config = window.AtheerConfig || {};
  if (config.instantSearch !== false && (document.querySelector("[data-header-search]") || document.querySelector("[data-search-veil]"))) {
    import(versionedModule("./modules/instant-search.js")).then((mod) => mod.initInstantSearch());
  }
  if (config.quickAdd !== false && document.querySelector("[data-quick-add]")) {
    import(versionedModule("./modules/card-enhance.js")).then((mod) => mod.initCardEnhance());
  }
  if (config.mobileFilters !== false && document.querySelector("[data-filter-sheet]")) {
    import(versionedModule("./modules/filter-sheet.js")).then((mod) => mod.initFilterSheet());
  }
  if (document.querySelector("[data-gift-box]")) {
    import(versionedModule("./modules/gift-box.js")).then((mod) => mod.initGiftBox());
  }
  if (config.galleryZoom !== false && document.querySelector("[data-gallery-zoom='1']")) {
    import(versionedModule("./modules/gallery-zoom.js")).then((mod) => mod.initGalleryZoom());
  }
  if (config.drawerUpsell !== false && document.querySelector("[data-cart-upsell]")) {
    import(versionedModule("./modules/cart-upsell.js")).then((mod) => mod.initCartUpsell());
  }
  if (document.querySelector("[data-suggest-categories], [data-suggest-products]")) {
    import(versionedModule("./modules/suggest.js")).then((mod) => mod.initSuggest());
  }
  if (document.querySelector("[data-testimonials]")) {
    import(versionedModule("./modules/testimonials.js")).then((mod) => mod.initTestimonials());
  }
  if (document.querySelector("[data-shoppable-look], [data-shoppable-reels], [data-store-locator], [data-store-rating], [data-brand-story], [data-new-badge], [data-samples-strip]")) {
    import(versionedModule("./modules/phase3.js")).then((mod) => mod.initPhase3());
  }
  const preview = /(?:\?|&)wheel_preview=1(?:&|$)/.test(location.search);
  const later = async () => {
    if (later.started) return;
    later.started = true;
    const [{ initMerchant }, { initCommerce }] = await Promise.all([
      import(versionedModule("./modules/merchant.js")),
      import(versionedModule("./modules/commerce.js")),
    ]);
    initMerchant();
    initJournalRail();
    initMegaBuilder();
    initImageTabs();
    initGiftOptions();
    initCommerce();
  };
  if (preview || template === "product_details") later();
  else {
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => { later(); }, { timeout: 2200 });
    window.setTimeout(() => { later(); }, 2200);
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
