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
  if (window.atheerFillCartUpsell) window.atheerFillCartUpsell();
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

function compareCopy() {
  const cfg = (window.AtheerConfig && window.AtheerConfig.i18n) || {};
  const en = document.documentElement.lang === "en";
  return {
    compare: cfg.compareProducts || (en ? "Compare products" : "قارن المنتجات"),
    remove: cfg.removeFromCompare || (en ? "Remove from compare" : "إزالة من المقارنة"),
    add: cfg.addToCart || (en ? "Add to cart" : "أضف للسلة"),
    rating: cfg.rating || (en ? "Rating" : "التقييم"),
    brand: cfg.brand || (en ? "Brand" : "الماركة"),
    availability: cfg.availability || (en ? "Availability" : "التوفر"),
    options: cfg.options || (en ? "Options" : "الخيارات"),
    inStock: cfg.inStock || (en ? "In stock" : "متوفر"),
    outOfStock: cfg.outOfStock || (en ? "Out of stock" : "غير متوفر"),
    close: en ? "Close" : "إغلاق",
  };
}

function ensureCompareModal() {
  let modal = document.getElementById("compare-modal");
  if (modal) return modal;
  const copy = compareCopy();
  modal = document.createElement("div");
  modal.id = "compare-modal";
  modal.className = "modal compare-modal";
  modal.setAttribute("data-layer", "");
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "compare-modal-title");
  modal.innerHTML =
    '<div class="modal-card compare-modal__card"><div class="modal-header"><h2 id="compare-modal-title">' +
    escapeHtml(copy.compare) +
    '</h2><button class="icon-btn" type="button" data-close-layer aria-label="' +
    escapeHtml(copy.close) +
    '">×</button></div><div class="modal-body" data-compare-body></div></div>';
  document.body.appendChild(modal);
  return modal;
}

function productImageFromApi(product) {
  if (!product) return "";
  if (product.main_image && product.main_image.image) {
    return product.main_image.image.medium || product.main_image.image.thumbnail || product.main_image.image.full_size || "";
  }
  const first = product.images && product.images[0];
  if (first && first.image) return first.image.medium || first.image.thumbnail || "";
  if (typeof first === "string") return first;
  return "";
}

function optionLabels(product) {
  const labels = [];
  (product.options || []).forEach((option) => {
    const choices = (option.choices || option.values || [])
      .map((choice) => choice.name || choice.value || choice)
      .filter(Boolean)
      .slice(0, 4);
    if (option.name && choices.length) labels.push(option.name + ": " + choices.join("، "));
  });
  (product.attributes || []).forEach((attribute) => {
    if (attribute && attribute.value && labels.length < 6) {
      labels.push((attribute.name ? attribute.name + ": " : "") + attribute.value);
    }
  });
  return labels;
}

async function hydrateCompareItem(item) {
  try {
    const response = await fetch("/api/v1/products/" + encodeURIComponent(item.id), {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return item;
    const payload = await response.json();
    const product = payload.product || payload;
    const ratingValue =
      product.rating && typeof product.rating === "object"
        ? product.rating.average || product.rating.value || product.rating.rate
        : product.rating;
    return Object.assign({}, item, {
      name: product.name || item.name,
      price: product.formatted_sale_price || product.formatted_price || item.price,
      url: product.html_url || item.url,
      image: productImageFromApi(product) || item.image,
      brand: (product.brand && product.brand.name) || item.brand || "",
      rating: ratingValue != null && ratingValue !== "" ? String(ratingValue) : item.rating || "",
      available: product.in_stock !== false && product.selected_product?.in_stock !== false,
      options: optionLabels(product),
    });
  } catch (err) {
    return item;
  }
}

function renderCompareColumns(list) {
  const copy = compareCopy();
  return (
    '<div class="compare-modal__grid" data-compare-grid>' +
    list
      .map((item) => {
        const options = (item.options || []).map((label) => `<li>${escapeHtml(label)}</li>`).join("");
        return (
          `<article class="compare-modal__col" data-compare-col="${escapeHtml(item.id)}">` +
          (item.image
            ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name || "")}" width="240" height="300">`
            : "") +
          `<h3><a href="${escapeHtml(item.url || "#")}">${escapeHtml(item.name || "")}</a></h3>` +
          `<p class="price">${escapeHtml(item.price || "")}</p>` +
          `<p><span>${escapeHtml(copy.rating)}</span> <strong>${escapeHtml(item.rating || "—")}</strong></p>` +
          `<p><span>${escapeHtml(copy.brand)}</span> <strong>${escapeHtml(item.brand || "—")}</strong></p>` +
          `<p><span>${escapeHtml(copy.availability)}</span> <strong>${escapeHtml(item.available === false ? copy.outOfStock : copy.inStock)}</strong></p>` +
          (options ? `<div><span>${escapeHtml(copy.options)}</span><ul>${options}</ul></div>` : "") +
          `<div class="compare-modal__actions">` +
          `<button class="btn btn-primary" type="button" data-add-to-cart="${escapeHtml(item.id)}">${escapeHtml(copy.add)}</button>` +
          `<button class="btn btn-outline" type="button" data-compare-remove="${escapeHtml(item.id)}">${escapeHtml(copy.remove)}</button>` +
          `</div></article>`
        );
      })
      .join("") +
    "</div>"
  );
}

async function openCompare() {
  const list = readCompare();
  if (!list.length) return;
  const modal = ensureCompareModal();
  const mount = modal.querySelector("[data-compare-body]");
  if (!mount) return;
  mount.innerHTML = renderCompareColumns(list);
  if (window.atheerOpenLayer) window.atheerOpenLayer("compare-modal");
  else {
    modal.hidden = false;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
  const hydrated = await Promise.all(list.map(hydrateCompareItem));
  if (!modal.classList.contains("is-open") && modal.hidden) return;
  mount.innerHTML = renderCompareColumns(hydrated);
}

function compareModalOpen() {
  const modal = document.getElementById("compare-modal");
  return !!(modal && !modal.hidden && modal.classList.contains("is-open"));
}

function cleanFbtTotal(node) {
  if (!node) return;
  node.querySelectorAll("bdi").forEach((bdi) => {
    [...bdi.childNodes].forEach((child) => {
      if (child.nodeType === 3) child.textContent = child.textContent.replace(/[\u200e\u200f]/g, "").replace(/\.\s*$/, "");
    });
  });
}

function fbtMoney(amount) {
  const currency = window.AtheerConfig?.currency?.symbol || window.AtheerConfig?.currency?.code || "";
  const value = Number(amount) || 0;
  let formatted = "";
  try {
    formatted = new Intl.NumberFormat(document.documentElement.lang === "en" ? "en" : "ar", {
      style: currency && currency.length === 3 ? "currency" : "decimal",
      currency: currency && currency.length === 3 ? currency : undefined,
      maximumFractionDigits: 2,
    }).format(value) + (currency && currency.length !== 3 ? " " + currency : "");
  } catch (err) {
    formatted = value.toFixed(2) + (currency ? " " + currency : "");
  }
  return formatted.replace(/[\u200e\u200f\u202a-\u202e]/g, "").replace(/\.\s*$/, "").trim();
}

function syncFbt() {
  const root = document.querySelector("[data-fbt]");
  if (!root) return;
  if (!root.querySelector("[data-fbt-card]") && !root.querySelector(".skeleton-block")) {
    root.insertAdjacentHTML("afterbegin", '<div class="skeleton-block" aria-hidden="true"></div>');
  }
  const cards = [...root.querySelectorAll("[data-fbt-card]")];
  let count = 0;
  let total = 0;
  let compare = 0;
  cards.forEach((card) => {
    const box = card.querySelector("[data-fbt-item]");
    const on = box && box.checked && !box.disabled;
    card.classList.toggle("is-selected", !!on);
    if (!on) return;
    count += 1;
    total += Number(card.getAttribute("data-price") || 0);
    const was = Number(card.getAttribute("data-compare") || 0);
    compare += was > 0 ? was : Number(card.getAttribute("data-price") || 0);
  });
  const en = document.documentElement.lang === "en";
  const countNode = root.querySelector("[data-fbt-count]");
  const totalNode = root.querySelector("[data-fbt-total]");
  const saveNode = root.querySelector("[data-fbt-save]");
  const button = root.querySelector("[data-fbt-add]");
  if (countNode) countNode.textContent = en ? "Total for " + count + " items" : "الإجمالي لـ " + count + " منتجات";
  if (totalNode) {
    totalNode.textContent = "";
    const amount = document.createElement("bdi");
    amount.textContent = fbtMoney(total);
    amount.className = "price-keep";
    totalNode.appendChild(amount);
    window.setTimeout(() => cleanFbtTotal(totalNode), 50);
    window.setTimeout(() => cleanFbtTotal(totalNode), 400);
  }
  if (saveNode) {
    const saved = compare - total;
    saveNode.hidden = !(saved > 0.009);
    saveNode.textContent = "";
    if (saved > 0.009) {
      saveNode.append(en ? "You save " : "توفر ");
      const savedAmount = document.createElement("bdi");
      savedAmount.textContent = fbtMoney(saved);
      savedAmount.className = "price-keep";
      saveNode.appendChild(savedAmount);
    }
  }
  if (button && !button.classList.contains("is-loading")) {
    button.textContent = en ? "Add selected (" + count + ") to cart" : "أضف المحدد (" + count + ") للسلة";
    button.disabled = count < 1;
  }
}

function fbtImage(product) {
  const image = (product.main_image && product.main_image.image)
    || (product.images && product.images[0] && product.images[0].image)
    || null;
  if (image) return image.thumbnail || image.small || image.medium || image.full_size || "";
  if (product.images && typeof product.images[0] === "string") return product.images[0];
  return product.image || "";
}

function fbtPlaceholder() {
  return document.querySelector("[data-fbt-fallback]")?.getAttribute("data-fbt-fallback")
    || document.querySelector(".fbt-card__media img")?.getAttribute("data-fbt-fallback")
    || "";
}

function bindFbtImage(img) {
  if (!img || img.dataset.fbtBound) return;
  img.dataset.fbtBound = "1";
  img.alt = "";
  img.addEventListener("error", () => {
    const fallback = img.getAttribute("data-fbt-fallback") || fbtPlaceholder();
    if (fallback && img.src !== fallback) img.src = fallback;
  });
}

function paintFbtCard(product, currentId) {
  const price = Number(product.sale_price || product.price || 0);
  const compare = product.sale_price ? Number(product.price || 0) : 0;
  const stock = product.in_stock === false || product.quantity === 0 ? "0" : "1";
  const img = fbtImage(product);
  const name = product.name || "";
  return `<span class="fbt-plus" aria-hidden="true">+</span>
    <article class="fbt-card" data-fbt-card data-id="${product.id}" data-price="${price}" data-compare="${compare || ""}" data-stock="${stock}" data-has-options="${product.has_options || (product.variants && product.variants.length > 1) ? "1" : "0"}">
      <label class="fbt-check"><input type="checkbox" data-fbt-item value="${product.id}" ${stock === "1" ? "checked" : "disabled"}><span class="visually-hidden">${name}</span></label>
      <div class="fbt-card__media"><img src="${img || fbtPlaceholder()}" alt="" width="160" height="160" loading="lazy" data-fbt-fallback="${fbtPlaceholder()}"></div>
      <h3 class="fbt-card__name">${name}</h3>
      <p class="fbt-card__variant" data-fbt-variant-label></p>
      <select class="fbt-card__select" data-fbt-variant hidden aria-label="اختيار"></select>
      <p class="fbt-card__price"><strong><span class="price-keep"><bdi>${product.formatted_sale_price || product.formatted_price || fbtMoney(price)}</bdi></span></strong>${product.formatted_sale_price ? `<s><span class="price-keep"><bdi>${product.formatted_price || ""}</bdi></span></s>` : ""}</p>
      ${stock === "0" ? `<p class="fbt-card__stock">${document.documentElement.lang === "en" ? "Out of stock" : "نفدت الكمية"}</p>` : (product.has_options || (product.variants && product.variants.length > 1) ? "" : `<button class="btn btn-outline fbt-card__add" type="button" data-fbt-one="${product.id}">${document.documentElement.lang === "en" ? "Add to cart" : "أضف إلى السلة"}</button>`)}
    </article>`;
}

async function hydrateFbtCard(card) {
  const id = card.getAttribute("data-id");
  if (!id || card.classList.contains("is-current")) return;
  try {
    const response = await fetch("/api/v1/products/" + encodeURIComponent(id), { headers: { Accept: "application/json" } });
    if (!response.ok) return;
    const product = await response.json();
    const variants = product.variants || product.variants_list || [];
    const needsChoice = !!(product.has_options || product.has_fields || product.product_class === "dynamic_bundle" || product.structure === "parent" || (product.options && product.options.length) || variants.length > 1 || (product.custom_option_fields && product.custom_option_fields.length) || (product.custom_user_input_fields && product.custom_user_input_fields.length));
    const select = card.querySelector("[data-fbt-variant]");
    const label = card.querySelector("[data-fbt-variant-label]");
    const addOne = card.querySelector("[data-fbt-one]");
    if (select && needsChoice && variants.length > 1) {
      card.setAttribute("data-has-options", "1");
      if (addOne) addOne.hidden = true;
      const available = variants.filter((item) => item.in_stock !== false && item.quantity !== 0);
      const choices = available.length ? available : variants;
      select.innerHTML = choices.map((item) => `<option value="${item.id}" data-price="${item.sale_price || item.price || ""}" data-compare="${item.sale_price ? item.price : ""}">${item.name || item.sku || ""}</option>`).join("");
      select.hidden = false;
      const first = choices[0];
      if (first) {
        card.setAttribute("data-id", first.id);
        const box = card.querySelector("[data-fbt-item]");
        if (box) box.value = first.id;
        if (first.sale_price || first.price) card.setAttribute("data-price", first.sale_price || first.price);
        if (label) label.textContent = first.name || "";
      }
    } else {
      if (select) select.hidden = true;
      if (label && product.attributes && product.attributes[0]) {
        label.textContent = product.attributes[0].value || product.attributes[0].name || "";
      }
      if (needsChoice && addOne) addOne.hidden = true;
      if (!needsChoice && !addOne && card.getAttribute("data-stock") !== "0") {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-outline fbt-card__add";
        button.setAttribute("data-fbt-one", id);
        button.textContent = document.documentElement.lang === "en" ? "Add to cart" : "أضف إلى السلة";
        card.appendChild(button);
      }
    }
    const img = card.querySelector("img");
    const src = fbtImage(product);
    bindFbtImage(img);
    if (img && src && (!img.getAttribute("src") || img.naturalWidth === 0)) img.src = src;
  } catch (err) {
    /* related card already has the server price */
  }
}

async function initFbt() {
  const root = document.querySelector("[data-fbt]");
  if (!root) return;
  const track = root.querySelector("[data-fbt-track]");
  const currentId = root.getAttribute("data-fbt-product");
  const max = Math.min(4, Math.max(2, Number(root.getAttribute("data-fbt-max") || 4)));
  if (root.getAttribute("data-fbt-source") === "category" && track) {
    const category = root.getAttribute("data-fbt-category");
    if (category) {
      try {
        const response = await fetch("/api/v1/products?categories=" + encodeURIComponent(category) + "&page_size=8", { headers: { Accept: "application/json" } });
        const payload = await response.json();
        const rows = (payload.results || []).filter((item) => String(item.id) !== String(currentId)).slice(0, max - 1);
        track.querySelectorAll("[data-fbt-card]:not(.is-current), .fbt-plus").forEach((node) => node.remove());
        rows.forEach((item) => track.insertAdjacentHTML("beforeend", paintFbtCard(item, currentId)));
      } catch (err) {
        /* keep related cards */
      }
    }
  }
  const cards = [...root.querySelectorAll("[data-fbt-card]")];
  if (cards.length < 2) {
    root.hidden = true;
    return;
  }
  root.hidden = false;
  root.querySelectorAll(".fbt-card__media img").forEach(bindFbtImage);
  await Promise.all(cards.map(hydrateFbtCard));
  root.addEventListener("change", (event) => {
    const select = event.target.closest("[data-fbt-variant]");
    if (select) {
      const card = select.closest("[data-fbt-card]");
      const option = select.selectedOptions[0];
      if (card && option) {
        card.setAttribute("data-id", option.value);
        const box = card.querySelector("[data-fbt-item]");
        if (box) box.value = option.value;
        if (option.getAttribute("data-price")) card.setAttribute("data-price", option.getAttribute("data-price"));
        card.setAttribute("data-compare", option.getAttribute("data-compare") || "");
      }
    }
    syncFbt();
  });
  root.addEventListener("click", async (event) => {
    const one = event.target.closest("[data-fbt-one]");
    if (!one || !window.atheerAddToCart) return;
    const card = one.closest("[data-fbt-card]");
    const id = (card && card.getAttribute("data-id")) || one.getAttribute("data-fbt-one");
    one.disabled = true;
    one.classList.add("is-loading");
    const ok = await window.atheerAddToCart(id, 1, { variantChosen: true, preferInStock: true });
    one.classList.remove("is-loading");
    one.classList.toggle("is-added", !!ok);
    if (ok) one.textContent = document.documentElement.lang === "en" ? "Added" : "تمت الإضافة";
    one.disabled = false;
  });
  syncFbt();
}

async function addBundle() {
  const root = document.querySelector("[data-fbt]");
  const button = root?.querySelector("[data-fbt-add]");
  const status = root?.querySelector("[data-fbt-status]");
  const boxes = Array.from(document.querySelectorAll("[data-fbt-item]:checked")).filter((box) => !box.disabled);
  if (!boxes.length || !window.zid || !window.zid.cart) return;
  const en = document.documentElement.lang === "en";
  if (button) {
    button.classList.add("is-loading");
    button.disabled = true;
    button.textContent = en ? "Adding…" : "جارٍ الإضافة…";
  }
  try {
    for (const box of boxes) {
      if (window.atheerAddToCart) await window.atheerAddToCart(box.value, 1, { skipDrawer: true, variantChosen: true, preferInStock: true });
      else await window.zid.cart.addProduct({ product_id: box.value, quantity: 1 }, { showErrorNotification: true });
    }
    await window.zid.cart.get();
    if (status) {
      status.hidden = false;
      status.textContent = en ? "Added to the cart" : "أُضيفت المنتجات إلى السلة";
    }
    if (button) {
      button.classList.remove("is-loading");
      button.classList.add("is-added");
      button.textContent = en ? "Added" : "تمت الإضافة";
    }
    if (window.atheerOpenLayer) window.atheerOpenLayer("cart-drawer");
  } catch (err) {
    if (window.atheerToastWriteError) window.atheerToastWriteError(err);
    if (button) button.classList.remove("is-loading");
    syncFbt();
  }
}

export function initCommerce() {
  if (initCommerce.started) return;
  initCommerce.started = true;
  const previewFrame = window.AtheerPreview || (function () {
    try { return window.self !== window.top; } catch (err) { return true; }
  })();
  const age = document.querySelector("[data-age-gate]");
  if (age && !previewFrame && localStorage.getItem("atheer_age_ok") !== "1") age.hidden = false;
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
      if (compareModalOpen() && window.atheerCloseLayers) window.atheerCloseLayers();
    }
    const removeCompare = event.target.closest("[data-compare-remove]");
    if (removeCompare) {
      event.preventDefault();
      const id = removeCompare.getAttribute("data-compare-remove");
      writeCompare(readCompare().filter((item) => item.id !== id));
      renderCompareBar();
      if (!readCompare().length) {
        if (window.atheerCloseLayers) window.atheerCloseLayers();
      } else if (compareModalOpen()) {
        openCompare();
      }
    }
    if (event.target.closest("[data-compare-minimize]")) {
      const next = sessionStorage.getItem("atheer_compare_min") === "1" ? "0" : "1";
      sessionStorage.setItem("atheer_compare_min", next);
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-open]")) {
      event.preventDefault();
      openCompare();
    }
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
  initFbt();
  initCatalogSort();
  initBeforeAfter();
  initFooterAccordions();
  initCartRecs();
  initSpecHydration();

  const exitPopup = document.getElementById("exit-popup");
  if (exitPopup && !previewFrame && sessionStorage.getItem("atheer_exit_closed") !== "1") {
    document.addEventListener("mouseout", (event) => {
      if (event.clientY > 0 || sessionStorage.getItem("atheer_exit_closed") === "1") return;
      if (window.atheerOpenLayer) window.atheerOpenLayer("exit-popup");
      else {
        exitPopup.hidden = false;
        exitPopup.classList.add("is-open");
      }
    });
    exitPopup.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-layer]")) sessionStorage.setItem("atheer_exit_closed", "1");
    });
  }
}
