const COMPARE_KEY = "atheer_compare";

function readCompare() {
  try {
    return JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
  } catch (err) {
    return [];
  }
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
    if (!frame) return;
    const after = frame.querySelector(".before-after__after");
    const beforeWrap = frame.querySelector(".before-after__before");
    const beforeImg = beforeWrap && beforeWrap.querySelector("img");
    const treatment = root.getAttribute("data-before-treatment") || "";
    if (after && beforeImg && treatment !== "image") {
      const afterSrc = after.currentSrc || after.getAttribute("src") || "";
      const beforeSrc = beforeImg.currentSrc || beforeImg.getAttribute("src") || "";
      if (afterSrc && beforeSrc && afterSrc !== beforeSrc) {
        beforeImg.src = afterSrc;
        beforeWrap.classList.add("is-filtered");
      } else if (treatment === "filter" || !treatment) {
        beforeWrap.classList.add("is-filtered");
      }
    }
    if (!frame.querySelector(".before-after__handle")) {
      const handle = document.createElement("span");
      handle.className = "before-after__handle";
      handle.setAttribute("aria-hidden", "true");
      handle.innerHTML = "<span></span>";
      frame.appendChild(handle);
    }
    frame.setAttribute("tabindex", "0");
    frame.setAttribute("role", "slider");
    frame.setAttribute("aria-valuemin", "0");
    frame.setAttribute("aria-valuemax", "100");
    const control = root.querySelector(".before-after__control");
    if (control) control.classList.add("visually-hidden");
    const setSplit = (value) => {
      const next = Math.max(0, Math.min(100, Number(value) || 0));
      if (range) range.value = String(next);
      root.style.setProperty("--split", next + "%");
      frame.style.setProperty("--split", next + "%");
      frame.setAttribute("aria-valuenow", String(Math.round(next)));
      frame.style.setProperty("--frame-w", frame.clientWidth + "px");
      root.style.setProperty("--frame-w", frame.clientWidth + "px");
    };
    const fromPointer = (event) => {
      const rect = frame.getBoundingClientRect();
      const rtl = document.documentElement.dir === "rtl";
      const x = rtl ? rect.right - event.clientX : event.clientX - rect.left;
      setSplit((x / Math.max(1, rect.width)) * 100);
    };
    let dragging = false;
    frame.addEventListener("pointerdown", (event) => {
      dragging = true;
      frame.setPointerCapture(event.pointerId);
      fromPointer(event);
    });
    frame.addEventListener("pointermove", (event) => {
      if (dragging) fromPointer(event);
    });
    const stopDrag = () => {
      dragging = false;
    };
    frame.addEventListener("pointerup", stopDrag);
    frame.addEventListener("pointercancel", stopDrag);
    frame.addEventListener("keydown", (event) => {
      const current = Number(range ? range.value : frame.getAttribute("aria-valuenow") || 50);
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        setSplit(current - 4);
      }
      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        setSplit(current + 4);
      }
      if (event.key === "Home") {
        event.preventDefault();
        setSplit(0);
      }
      if (event.key === "End") {
        event.preventDefault();
        setSplit(100);
      }
    });
    range?.addEventListener("input", () => setSplit(range.value));
    window.addEventListener("resize", () => setSplit(range ? range.value : 50));
    setSplit(range ? range.value : 50);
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
    const response = await fetch("/api/v1/products?page_size=" + limit + "&sort_by=popularity_order&order=desc", {
      headers: { Accept: "application/json" },
    });
    const payload = await response.json();
    const products = (payload && payload.results) || [];
    list.innerHTML = products
      .map((product) => {
        const href = product.html_url || "/products/" + encodeURIComponent(product.slug || "");
        const price = product.formatted_sale_price || product.formatted_price || "";
        const img = productImage(product);
        return `<a class="cart-rec" href="${escapeHtml(href)}">${img ? `<img src="${escapeHtml(img)}" alt="" width="72" height="90" loading="lazy">` : ""}<span><strong>${escapeHtml(product.name || "")}</strong><em>${escapeHtml(price)}</em></span></a>`;
      })
      .join("");
  } catch (err) {
    list.innerHTML = "";
  }
}

function fillDrawerRecs() {
  document.querySelectorAll("#cart-drawer [data-cart-recs]").forEach((section) => {
    section.hidden = false;
    fillProductRail(section.querySelector("[data-cart-recs-list]"), 6);
  });
}

function initCartRecs() {
  window.atheerFillCartRecs = fillDrawerRecs;
  document.querySelectorAll("[data-cart-recs]").forEach((section) => {
    const list = section.querySelector("[data-cart-recs-list]");
    const inDrawer = !!section.closest("#cart-drawer");
    if (!inDrawer) fillProductRail(list, 4);
    else {
      fillProductRail(list, 6);
      document.querySelectorAll("[data-open-layer='cart-drawer']").forEach((button) => {
        button.addEventListener("click", () => {
          section.hidden = false;
          fillProductRail(list, 6);
        });
      });
    }
  });
}

async function initSpecHydration() {
  const mounts = Array.from(document.querySelectorAll("[data-specs-hydrate]")).slice(0, 12);
  await Promise.all(
    mounts.map(async (mount) => {
      const id = mount.getAttribute("data-specs-hydrate");
      if (!id) return;
      try {
        const response = await fetch("/api/v1/products/" + encodeURIComponent(id), {
          headers: { Accept: "application/json" },
        });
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
      } catch (err) {
        /* listing cards stay without chips */
      }
    }),
  );
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ensureCompareChrome(bar) {
  if (!bar.querySelector("[data-compare-thumbs]")) {
    const thumbs = document.createElement("div");
    thumbs.className = "compare-bar__thumbs";
    thumbs.setAttribute("data-compare-thumbs", "");
    bar.insertBefore(thumbs, bar.firstChild);
  }
  const count = bar.querySelector("[data-compare-count]");
  if (count) count.classList.add("compare-bar__count");
  if (!bar.querySelector("[data-compare-minimize]")) {
    const minimize = document.createElement("button");
    minimize.type = "button";
    minimize.className = "icon-btn";
    minimize.setAttribute("data-compare-minimize", "");
    minimize.setAttribute("aria-label", document.documentElement.lang === "en" ? "Minimize compare" : "تصغير المقارنة");
    minimize.textContent = "–";
    bar.appendChild(minimize);
  }
}

function compareBarNode() {
  return document.querySelector(".compare-bar");
}

function syncCompareDock(bar, visible) {
  document.documentElement.toggleAttribute("data-compare-dock", visible);
  if (!visible || !bar) {
    document.documentElement.style.removeProperty("--compare-bar-space");
    return;
  }
  const rect = bar.getBoundingClientRect();
  const space = Math.ceil(Math.max(rect.height + 28, window.innerHeight - rect.top + 16));
  document.documentElement.style.setProperty("--compare-bar-space", space + "px");
}

function renderCompareBar() {
  const bar = compareBarNode();
  if (!bar) return;
  ensureCompareChrome(bar);
  const list = readCompare();
  const minimized = sessionStorage.getItem("atheer_compare_min") === "1";
  bar.hidden = list.length === 0;
  bar.classList.toggle("is-minimized", minimized && list.length > 0);
  syncCompareDock(bar, list.length > 0);
  if (list.length > 0) {
    window.requestAnimationFrame(() => syncCompareDock(bar, true));
  }
  const count = bar.querySelector("[data-compare-count]");
  if (count) count.textContent = String(list.length);
  const thumbs = bar.querySelector("[data-compare-thumbs]");
  if (thumbs) {
    thumbs.innerHTML = list
      .map((item) =>
        item.image
          ? `<img src="${escapeHtml(item.image)}" alt="" width="28" height="28">`
          : `<span class="compare-bar__dot" aria-hidden="true"></span>`,
      )
      .join("");
  }
}

function openCompare() {
  const list = readCompare();
  const body = list
    .map(
      (item) =>
        `<article class="stat-card"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.price)}</span><a href="${escapeHtml(item.url || "#")}">${escapeHtml(item.name)}</a></article>`,
    )
    .join("");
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
      const plural = window.AtheerPlural;
      const locale = document.documentElement.lang || "ar";
      const parts = [];
      if (days > 0) parts.push(plural ? plural.phrase("day", days, locale) : `${days}`);
      parts.push(plural ? plural.phrase("hour", hours, locale) : `${hours}`);
      parts.push(plural ? plural.phrase("minute", mins, locale) : `${mins}`);
      if (!days) parts.push(plural ? plural.phrase("second", seconds, locale) : `${seconds}`);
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
        image:
          add.getAttribute("data-compare-image") ||
          (add.closest(".product-card") && add.closest(".product-card").querySelector("img")
            ? add.closest(".product-card").querySelector("img").currentSrc || add.closest(".product-card").querySelector("img").src
            : ""),
      });
      writeCompare(list);
      sessionStorage.removeItem("atheer_compare_min");
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-clear]")) {
      writeCompare([]);
      sessionStorage.removeItem("atheer_compare_min");
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-minimize]")) {
      const next = sessionStorage.getItem("atheer_compare_min") === "1" ? "0" : "1";
      sessionStorage.setItem("atheer_compare_min", next);
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-open]")) openCompare();
    if (event.target.closest("[data-fbt-add]")) {
      event.preventDefault();
      addBundle();
    }
  });
  renderCompareBar();
  window.addEventListener("resize", () => {
    const bar = compareBarNode();
    if (bar && !bar.hidden) syncCompareDock(bar, true);
  });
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
