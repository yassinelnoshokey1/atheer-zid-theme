const COMPARE_KEY = "atheer_compare";

function readCompare() {
  try { return JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]"); } catch (err) { return []; }
}

function writeCompare(list) {
  localStorage.setItem(COMPARE_KEY, JSON.stringify(list.slice(0, 4)));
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

function initCatalogSort() {
  const select = document.querySelector("[data-catalog-sort]");
  if (!select) return;
  select.addEventListener("change", () => {
    const url = new URL(window.location.href);
    const value = select.value || "";
    url.searchParams.delete("page");
    if (!value) {
      url.searchParams.delete("sort_by");
      url.searchParams.delete("order");
    } else {
      const [sortBy, order] = value.split(":");
      url.searchParams.set("sort_by", sortBy);
      url.searchParams.set("order", order || "asc");
    }
    window.location.href = url.toString();
  });
}

function initBeforeAfter() {
  document.querySelectorAll("[data-before-after]").forEach((root) => {
    const range = root.querySelector("[data-before-after-range]");
    const frame = root.querySelector(".before-after__frame");
    const sync = () => {
      const value = range ? range.value : "50";
      root.style.setProperty("--split", value + "%");
      if (frame) root.style.setProperty("--frame-w", frame.clientWidth + "px");
    };
    range?.addEventListener("input", sync);
    window.addEventListener("resize", sync);
    sync();
  });
}

function initFooterAccordions() {
  const items = Array.from(document.querySelectorAll("[data-footer-acc]"));
  if (!items.length) return;
  const media = window.matchMedia("(min-width: 768px)");
  const sync = () => {
    items.forEach((item) => {
      if (media.matches) item.setAttribute("open", "");
      else item.removeAttribute("open");
    });
  };
  items.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (media.matches && !item.open) item.setAttribute("open", "");
    });
  });
  media.addEventListener("change", sync);
  sync();
}

async function fillProductRail(list, limit) {
  if (!list || list.dataset.loaded === "1") return;
  list.dataset.loaded = "1";
  try {
    const response = await fetch("/api/v1/products?page_size=" + limit + "&sort_by=popularity_order&order=desc", { headers: { Accept: "application/json" } });
    const payload = await response.json();
    const products = (payload && payload.results) || [];
    list.innerHTML = products.map((product) => {
      const href = product.html_url || ("/products/" + encodeURIComponent(product.slug || ""));
      const price = product.formatted_sale_price || product.formatted_price || "";
      const img = productImage(product);
      return `<a class="cart-rec" href="${escapeHtml(href)}">${img ? `<img src="${escapeHtml(img)}" alt="" width="72" height="90" loading="lazy">` : ""}<span><strong>${escapeHtml(product.name || "")}</strong><em>${escapeHtml(price)}</em></span></a>`;
    }).join("");
  } catch (err) {
    list.innerHTML = "";
  }
}

function initCartRecs() {
  document.querySelectorAll("[data-cart-recs]").forEach((section) => {
    const list = section.querySelector("[data-cart-recs-list]");
    const inDrawer = !!section.closest("#cart-drawer");
    if (!inDrawer) fillProductRail(list, 4);
    else {
      const observer = new MutationObserver(() => {
        if (!section.hidden) fillProductRail(list, 4);
      });
      observer.observe(section, { attributes: true, attributeFilter: ["hidden"] });
      document.querySelector("[data-open-layer='cart-drawer']")?.addEventListener("click", () => {
        window.setTimeout(() => {
          const items = document.querySelector("[data-cart-drawer-items]");
          const empty = !items || !!items.querySelector(".empty-state");
          section.hidden = !empty;
          if (empty) fillProductRail(list, 4);
        }, 250);
      });
    }
  });
}

async function initSpecHydration() {
  const mounts = Array.from(document.querySelectorAll("[data-specs-hydrate]")).slice(0, 12);
  await Promise.all(mounts.map(async (mount) => {
    const id = mount.getAttribute("data-specs-hydrate");
    if (!id) return;
    try {
      const response = await fetch("/api/v1/products/" + encodeURIComponent(id), { headers: { Accept: "application/json" } });
      const payload = await response.json();
      const product = payload.product || payload;
      const chips = [];
      (product.attributes || []).forEach((attribute) => {
        if (attribute && attribute.value && chips.length < 4) chips.push(String(attribute.value));
      });
      if (!chips.length) {
        (product.options || []).slice(0, 3).forEach((option) => {
          const choice = (option.choices || option.values || [])[0];
          const label = choice && (choice.name || choice.value || choice);
          if (option.name && label) chips.push(option.name + " · " + label);
        });
      }
      if (!chips.length) return;
      mount.hidden = false;
      mount.innerHTML = chips.map((chip) => `<span class="product-chip">${escapeHtml(chip)}</span>`).join("");
    } catch (err) { /* listing cards stay without chips */ }
  }));
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderCompareBar() {
  const bar = document.querySelector("[data-compare-bar]");
  if (!bar) return;
  const list = readCompare();
  bar.hidden = list.length === 0;
  const count = bar.querySelector("[data-compare-count]");
  if (count) count.textContent = String(list.length);
}

function openCompare() {
  const list = readCompare();
  const body = list.map((item) => `<article class="stat-card"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.price)}</span><a href="${escapeHtml(item.url || "#")}">${escapeHtml(item.name)}</a></article>`).join("");
  const modal = document.getElementById("quick-view");
  const mount = document.querySelector("[data-quick-view-body]");
  if (!modal || !mount) return;
  mount.innerHTML = `<div class="note-compare__grid">${body}</div>`;
  if (window.atheerCloseLayers) window.atheerCloseLayers();
  modal.hidden = false;
  modal.classList.add("is-open");
}

async function addBundle() {
  const boxes = Array.from(document.querySelectorAll("[data-fbt-item]:checked"));
  if (!boxes.length || !window.zid || !window.zid.cart) return;
  for (const box of boxes) {
    await window.zid.cart.addProduct({ product_id: box.value, quantity: 1 }, { showErrorNotification: true });
  }
  await window.zid.cart.get();
}

export function initCommerce() {
  const age = document.querySelector("[data-age-gate]");
  if (age && localStorage.getItem("atheer_age_ok") !== "1") age.hidden = false;
  age?.querySelector("[data-age-yes]")?.addEventListener("click", () => {
    localStorage.setItem("atheer_age_ok", "1");
    age.hidden = true;
  });
  age?.querySelector("[data-age-no]")?.addEventListener("click", () => {
    const note = age.querySelector("[data-age-denied]");
    if (note) note.hidden = false;
  });

  const cookie = document.querySelector("[data-cookie-bar]");
  if (cookie && localStorage.getItem("atheer_cookie_ok") !== "1") cookie.hidden = false;
  cookie?.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
    localStorage.setItem("atheer_cookie_ok", "1");
    cookie.hidden = true;
  });

  document.querySelectorAll("[data-sale-countdown]").forEach((node) => {
    const ends = Date.parse(node.getAttribute("data-ends") || "");
    if (!ends) return;
    const tick = () => {
      const left = ends - Date.now();
      if (left <= 0) {
        node.hidden = true;
        return;
      }
      const days = Math.floor(left / 864e5);
      const hours = Math.floor((left % 864e5) / 36e5);
      const mins = Math.floor((left % 36e5) / 6e4);
      const seconds = Math.floor((left % 6e4) / 1000);
      const label = node.getAttribute("data-label") || "";
      const arabic = (document.documentElement.lang || "ar").toLowerCase().indexOf("en") !== 0;
      const dayUnit = node.getAttribute("data-unit-day") || (arabic ? "أيام" : "Days");
      const hourUnit = node.getAttribute("data-unit-hour") || (arabic ? "ساعات" : "Hours");
      const minuteUnit = node.getAttribute("data-unit-minute") || (arabic ? "دقائق" : "Minutes");
      const secondUnit = node.getAttribute("data-unit-second") || (arabic ? "ثوانٍ" : "Seconds");
      const parts = [];
      if (days > 0) parts.push(`${days} ${dayUnit}`.trim());
      parts.push(`${hours} ${hourUnit}`.trim());
      parts.push(`${mins} ${minuteUnit}`.trim());
      if (!days) parts.push(`${seconds} ${secondUnit}`.trim());
      node.textContent = `${label} ${parts.join(" ")}`.trim();
    };
    tick();
    window.setInterval(tick, 1000);
  });

  const announce = document.querySelector("[data-announcement-bar]");
  if (announce) {
    const start = Date.parse(announce.getAttribute("data-ab-start") || "");
    const end = Date.parse(announce.getAttribute("data-ab-end") || "");
    const now = Date.now();
    if ((start && now < start) || (end && now > end)) announce.hidden = true;
  }

  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-compare-add]");
    if (add) {
      event.preventDefault();
      const id = add.getAttribute("data-compare-add");
      const list = readCompare().filter((item) => item.id !== id);
      list.push({
        id,
        name: add.getAttribute("data-compare-name"),
        price: add.getAttribute("data-compare-price"),
        url: add.getAttribute("data-compare-url"),
      });
      writeCompare(list);
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-clear]")) {
      writeCompare([]);
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-open]")) openCompare();
    if (event.target.closest("[data-fbt-add]")) {
      event.preventDefault();
      addBundle();
    }
  });
  renderCompareBar();
  initCatalogSort();
  initBeforeAfter();
  initFooterAccordions();
  initCartRecs();
  initSpecHydration();

  const exitPopup = document.getElementById("exit-popup");
  if (exitPopup && sessionStorage.getItem("atheer_exit_closed") !== "1") {
    document.addEventListener("mouseout", (event) => {
      if (event.clientY > 0 || sessionStorage.getItem("atheer_exit_closed") === "1") return;
      if (window.atheerCloseLayers) window.atheerCloseLayers();
      exitPopup.hidden = false;
      exitPopup.classList.add("is-open");
    });
    exitPopup.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-layer]")) sessionStorage.setItem("atheer_exit_closed", "1");
    });
  }
}
