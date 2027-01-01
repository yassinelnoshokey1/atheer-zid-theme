function cfg() {
  return window.AtheerGrowth || {};
}

function lang() {
  return document.documentElement.lang === "en" ? "en" : "ar";
}

function money(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "";
  const currency = document.documentElement.getAttribute("data-currency") || "";
  try {
    return new Intl.NumberFormat(lang() === "en" ? "en" : "ar", {
      style: currency ? "currency" : "decimal",
      currency: currency || undefined,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (err) {
    return amount.toFixed(2);
  }
}

function parsePrice(text) {
  const match = String(text || "").replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : null;
}

function currentPrice() {
  const sale = document.querySelector(".price-row .price");
  return parsePrice(sale && sale.textContent);
}

function renderInstallments() {
  const price = currentPrice();
  document.querySelectorAll("[data-installments]").forEach((box) => {
    const count = Math.max(2, Number(box.getAttribute("data-count") || 4));
    const min = Number(box.getAttribute("data-min") || 0);
    const max = Number(box.getAttribute("data-max") || 0);
    const value = price || parsePrice(box.getAttribute("data-price"));
    const text = box.querySelector("[data-installments-text]");
    if (!value || (min && value < min) || (max && value > max)) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const part = money(value / count);
    if (text) {
      text.textContent =
        lang() === "en"
          ? "Split into " + count + " payments of " + part
          : "قسّطها على " + count + " دفعات بـ " + part;
    }
  });
}

function initInstallments() {
  if (!document.querySelector("[data-installments]")) return;
  renderInstallments();
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-option-choice], [data-qty]")) window.setTimeout(renderInstallments, 50);
    const info = event.target.closest("[data-installments-info]");
    if (!info) return;
    let dialog = document.querySelector("[data-installments-modal]");
    if (!dialog) {
      dialog = document.createElement("div");
      dialog.className = "gallery-lightbox";
      dialog.setAttribute("data-installments-modal", "");
      dialog.innerHTML =
        '<div class="modal-card is-open" role="dialog" aria-modal="true"><button type="button" data-gallery-close aria-label="Close">×</button><p>' +
        (lang() === "en"
          ? "The amount is the current price divided by the number of payments. The provider confirms the plan at checkout."
          : "المبلغ هو السعر الحالي مقسوماً على عدد الدفعات. يؤكد مزود التقسيط الخطة عند إتمام الطلب.") +
        "</p></div>";
      document.body.appendChild(dialog);
      dialog.addEventListener("click", (closeEvent) => {
        if (closeEvent.target === dialog || closeEvent.target.closest("[data-gallery-close]")) dialog.hidden = true;
      });
    }
    dialog.hidden = false;
  });
}

async function saveGift(root) {
  const status = root.querySelector("[data-gift-cart-status]");
  const message = (root.querySelector("[data-gift-cart-message]")?.value || "").slice(0, Number(root.getAttribute("data-limit") || 180));
  const wrap = root.querySelector("[data-gift-cart-wrap]")?.checked;
  const productId = root.getAttribute("data-product");
  try {
    if (window.zid?.cart?.addGiftCard) {
      await window.zid.cart.addGiftCard({
        sender_name: document.title || "Atheer",
        receiver_name: lang() === "en" ? "Gift recipient" : "مستلم الهدية",
        gift_message: message,
      });
    }
    if (wrap && productId && window.zid?.cart?.addProduct) {
      await window.zid.cart.addProduct({ product_id: productId, quantity: 1 }, { showErrorNotification: true });
    }
    if (status) {
      status.hidden = false;
      status.textContent = lang() === "en" ? "Gift details saved" : "تم حفظ تفاصيل الهدية";
    }
  } catch (err) {
    if (status) {
      status.hidden = false;
      status.textContent = lang() === "en" ? "Could not save gift details" : "تعذر حفظ تفاصيل الهدية";
    }
  }
}

function initGiftCart() {
  document.querySelectorAll("[data-gift-cart]").forEach((root) => {
    const toggle = root.querySelector("[data-gift-cart-toggle]");
    const fields = root.querySelector("[data-gift-cart-fields]");
    const message = root.querySelector("[data-gift-cart-message]");
    const count = root.querySelector("[data-gift-cart-count]");
    toggle?.addEventListener("change", () => {
      if (fields) fields.hidden = !toggle.checked;
    });
    message?.addEventListener("input", () => {
      if (count) count.textContent = String(message.value.length);
    });
    root.querySelector("[data-gift-cart-save]")?.addEventListener("click", () => saveGift(root));
  });
}

function initQtyTiers() {
  document.querySelectorAll("[data-tier-qty]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.querySelector("#product-quantity");
      if (!input) return;
      const max = Number(input.getAttribute("max") || 99);
      input.value = String(Math.min(max, Number(button.getAttribute("data-tier-qty") || 1)));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      document.querySelectorAll("[data-tier-qty]").forEach((item) => item.classList.toggle("is-active", item === button));
    });
  });
}

function initNotify() {
  document.querySelectorAll("[data-notify-form]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const status = form.querySelector("[data-notify-status]");
      const email = form.querySelector('input[type="email"]')?.value.trim();
      const id = form.getAttribute("data-product-id");
      if (!email || !id) return;
      try {
        const response = await fetch("/api/v1/products/" + encodeURIComponent(id) + "/stock-alerts", {
          method: "POST",
          credentials: "same-origin",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ customer_email: email }),
        });
        if (!response.ok) throw new Error("alert");
        if (status) {
          status.hidden = false;
          status.textContent = lang() === "en" ? "We will email you when it is back." : "سنراسلك عند عودة المنتج.";
        }
      } catch (err) {
        if (status) {
          status.hidden = false;
          status.textContent = lang() === "en" ? "Could not save this alert." : "تعذر حفظ التنبيه.";
        }
      }
    });
  });
}

function readRecent() {
  try {
    return JSON.parse(localStorage.getItem("atheer_recent") || "[]");
  } catch (err) {
    return [];
  }
}

async function hydrateRecent() {
  const mounts = [...document.querySelectorAll("[data-recent-list]")];
  if (!mounts.length) return;
  const current = document.querySelector("[data-recent-product]")?.getAttribute("data-id");
  const list = readRecent().filter((item) => item.id && item.id !== current).slice(0, 8);
  if (!list.length) {
    mounts.forEach((mount) => {
      const section = mount.closest("[data-recent-section]");
      if (section) section.hidden = true;
    });
    return;
  }
  const cards = await Promise.all(
    list.map(async (item) => {
      try {
        const response = await fetch("/api/v1/products/" + encodeURIComponent(item.id), {
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) return item;
        const payload = await response.json();
        const product = payload.product || payload;
        const image = product.main_image?.image?.medium || product.images?.[0]?.image?.medium || item.image;
        return {
          id: product.id || item.id,
          name: product.name || item.name,
          url: product.html_url || item.url,
          image,
          price: product.formatted_sale_price || product.formatted_price || item.price,
        };
      } catch (err) {
        return item;
      }
    }),
  );
  const html = cards
    .map(
      (product) =>
        '<a class="product-card" href="' +
        (product.url || "#") +
        '"><div class="product-media"><img src="' +
        (product.image || "") +
        '" alt="" width="240" height="300" loading="lazy"></div><div class="product-body"><h3 class="product-title">' +
        (product.name || "") +
        '</h3><div class="price">' +
        (product.price || "") +
        "</div></div></a>",
    )
    .join("");
  mounts.forEach((mount) => {
    mount.innerHTML = html;
    const section = mount.closest("[data-recent-section]");
    if (section) section.hidden = false;
  });
}

function initRecentClear() {
  document.querySelectorAll("[data-recent-clear]").forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.removeItem("atheer_recent");
      document.querySelectorAll("[data-recent-section]").forEach((section) => {
        section.hidden = true;
      });
    });
  });
  document.querySelectorAll("[data-recent-section] .section-head").forEach((head) => {
    if (head.querySelector("[data-recent-clear]")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-ghost";
    button.setAttribute("data-recent-clear", "");
    button.textContent = lang() === "en" ? "Clear" : "مسح";
    head.appendChild(button);
    button.addEventListener("click", () => {
      localStorage.removeItem("atheer_recent");
      document.querySelectorAll("[data-recent-section]").forEach((section) => {
        section.hidden = true;
      });
    });
  });
}

function reviewCard(review, product) {
  const image = review.images && review.images[0] && (review.images[0].path || review.images[0].url);
  const name = review.customer?.name || "";
  const article = document.createElement("article");
  article.className = "photo-review";
  article.innerHTML =
    (image ? '<button type="button" data-review-photo="' + image + '"><img src="' + image + '" alt="" width="240" height="240" loading="lazy"></button>' : "") +
    '<div class="stars" aria-label="' +
    (review.rating || 0) +
    ' / 5">★★★★★</div><p></p><strong></strong>' +
    (product?.html_url ? '<a href="' + product.html_url + '"></a>' : "");
  article.querySelector("p").textContent = String(review.comment || "").replace(/<[^>]+>/g, "");
  article.querySelector("strong").textContent = name;
  const link = article.querySelector("a");
  if (link) link.textContent = product.name || "";
  return article;
}

async function initPhotoReviews() {
  const root = document.querySelector("[data-photo-reviews]");
  const list = root?.querySelector("[data-photo-reviews-list]");
  if (!root || !list) return;
  root.classList.toggle("is-masonry", root.getAttribute("data-layout") === "masonry");
  try {
    const response = await fetch("/api/v1/products?page_size=8", { credentials: "same-origin", headers: { Accept: "application/json" } });
    if (!response.ok) return;
    const payload = await response.json();
    const cards = [];
    for (const product of payload.results || []) {
      const reviewsResponse = await fetch("/api/v1/products/" + encodeURIComponent(product.id) + "/reviews?page_size=4", {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      if (!reviewsResponse.ok) continue;
      const reviews = await reviewsResponse.json();
      (reviews.results || []).forEach((review) => {
        if (review.comment || (review.images && review.images.length)) cards.push(reviewCard(review, product));
      });
      if (cards.length >= 8) break;
    }
    if (cards.length) {
      list.innerHTML = "";
      cards.slice(0, 8).forEach((card) => list.appendChild(card));
    }
  } catch (err) {
    /* fallback reviews stay visible */
  }
  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-review-photo]");
    if (!button) return;
    let dialog = document.querySelector("[data-review-lightbox]");
    if (!dialog) {
      dialog = document.createElement("div");
      dialog.className = "gallery-lightbox";
      dialog.setAttribute("data-review-lightbox", "");
      dialog.innerHTML = '<button type="button" data-gallery-close aria-label="Close">×</button><img alt="">';
      document.body.appendChild(dialog);
      dialog.addEventListener("click", (closeEvent) => {
        if (closeEvent.target === dialog || closeEvent.target.closest("[data-gallery-close]")) dialog.hidden = true;
      });
    }
    dialog.querySelector("img").src = button.getAttribute("data-review-photo");
    dialog.hidden = false;
  });
}

function initRegionBadges() {
  const map = [
    ["ksa", "KSA"],
    ["السعودية", "KSA"],
    ["uae", "UAE"],
    ["الإمارات", "UAE"],
    ["usa", "US"],
    ["global", "Global"],
    ["عالمي", "Global"],
  ];
  document.querySelectorAll("[data-product-card]").forEach((card) => {
    if (card.querySelector(".region-badge")) return;
    const hay = ((card.getAttribute("data-keywords") || "") + " " + (card.textContent || "")).toLowerCase();
    const hit = map.find(([key]) => hay.includes(key));
    if (!hit) return;
    const badge = document.createElement("span");
    badge.className = "region-badge";
    badge.textContent = hit[1];
    card.querySelector(".product-media")?.appendChild(badge);
  });
}

function seasonActive(growth) {
  if (!growth.season || growth.season === "off") return false;
  const today = new Date().toISOString().slice(0, 10);
  if (growth.seasonStart && today < growth.seasonStart) return false;
  if (growth.seasonEnd && today > growth.seasonEnd) return false;
  return true;
}

function initSeason() {
  const growth = cfg();
  if (!seasonActive(growth)) return;
  document.documentElement.setAttribute("data-season", growth.season);
  if (growth.seasonAnnounce) {
    const bar = document.createElement("p");
    bar.className = "season-announce";
    bar.textContent = growth.seasonAnnounce;
    document.querySelector(".site-header")?.prepend(bar);
  }
  const hero = document.querySelector(".hero");
  if (hero && !hero.querySelector(".season-overlay")) {
    const overlay = document.createElement("div");
    overlay.className = "season-overlay";
    overlay.setAttribute("aria-hidden", "true");
    hero.appendChild(overlay);
  }
  if (growth.seasonDate) {
    const count = document.createElement("p");
    count.className = "season-countdown";
    const tick = () => {
      const diff = new Date(growth.seasonDate).getTime() - Date.now();
      const days = Math.max(0, Math.ceil(diff / 86400000));
      count.textContent = (lang() === "en" ? "Days left: " : "الأيام المتبقية: ") + days;
    };
    tick();
    document.querySelector(".hero-copy")?.appendChild(count);
  }
}

function readCookie(name) {
  return document.cookie.split("; ").find((row) => row.startsWith(name + "="))?.split("=")[1] || "";
}

function pickSegment(segments) {
  const total = segments.reduce((sum, item) => sum + Math.max(0, Number(item.weight) || 0), 0) || segments.length;
  let roll = Math.random() * total;
  for (const item of segments) {
    roll -= Math.max(0, Number(item.weight) || 1);
    if (roll <= 0) return item;
  }
  return segments[segments.length - 1];
}

function defaultWheelSegments() {
  const en = lang() === "en";
  return [
    { label: en ? "10% off" : "خصم 10%", code: "ATHEER10", weight: 3 },
    { label: en ? "Free shipping" : "شحن مجاني", code: "SHIPFREE", weight: 2 },
    { label: en ? "Try again" : "حاول مرة أخرى", code: "", weight: 2 },
    { label: en ? "5% off" : "خصم 5%", code: "ATHEER5", weight: 3 },
  ];
}

function renderWheel(disk, segments) {
  if (!disk || !segments.length) return false;
  const slice = 360 / segments.length;
  const paths = segments.map((item, index) => {
    const start = (index * slice - 90) * Math.PI / 180;
    const end = ((index + 1) * slice - 90) * Math.PI / 180;
    const x1 = 50 + 48 * Math.cos(start);
    const y1 = 50 + 48 * Math.sin(start);
    const x2 = 50 + 48 * Math.cos(end);
    const y2 = 50 + 48 * Math.sin(end);
    const large = slice > 180 ? 1 : 0;
    const mid = (index + 0.5) * slice - 90;
    const lx = 50 + 28 * Math.cos(mid * Math.PI / 180);
    const ly = 50 + 28 * Math.sin(mid * Math.PI / 180);
    const fill = index % 2 ? "var(--atheer-primary)" : "var(--atheer-secondary)";
    const ink = index % 2 ? "var(--atheer-primary-fg, #fff)" : "#1C1917";
    const label = String(item.label || item.code || "").slice(0, 16);
    return `<path d="M50 50 L${x1} ${y1} A48 48 0 ${large} 1 ${x2} ${y2} Z" fill="${fill}"></path><text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-size="6" fill="${ink}">${label.replace(/[<>&]/g, "")}</text>`;
  }).join("");
  disk.innerHTML = `<svg viewBox="0 0 100 100" role="img" aria-hidden="true">${paths}</svg>`;
  return !!disk.querySelector("svg path");
}

function whenReady(task) {
  const run = () => {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(task).catch(task);
    else task();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
}

function catalogListing() {
  const path = location.pathname.replace(/\/+$/, "") || "/";
  return /\/products$/.test(path) || /\/categories(\/|$)/.test(path) || /\/products\/category\//.test(path);
}

function wheelPanelReady(popup) {
  const card = popup.querySelector(".modal-card");
  if (!card || card.hidden) return false;
  const style = getComputedStyle(card);
  if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.05) return false;
  const rect = card.getBoundingClientRect();
  return rect.width > 8 && rect.height > 8;
}

function inPreviewFrame() {
  if (window.AtheerPreview) return true;
  try {
    return window.self !== window.top;
  } catch (err) {
    return true;
  }
}

function initWheel() {
  const growth = cfg();
  if (inPreviewFrame()) return;
  if (!growth.wheelEnabled && !growth.wheelPreview) return;
  const preview = !!growth.wheelPreview || /(?:\?|&)wheel_preview=1(?:&|$)/.test(location.search);
  if (!preview && (localStorage.getItem("atheer_wheel_done") || readCookie("atheer_wheel_done"))) return;
  const popup = document.querySelector("[data-wheel]");
  if (!popup) return;
  document.querySelector("#promo-popup")?.setAttribute("hidden", "");
  const segments = (growth.wheelSegments && growth.wheelSegments.length) ? growth.wheelSegments : defaultWheelSegments();
  const wheel = popup.querySelector("[data-wheel-disk]");
  let opened = false;
  let lastFocus = null;
  const close = () => {
    popup.hidden = true;
    popup.classList.remove("is-open");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  };
  const open = () => {
    if (opened || document.querySelector("[data-layer]:not([hidden])")) return;
    if (!renderWheel(wheel, segments)) return;
    opened = true;
    lastFocus = document.activeElement;
    popup.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      popup.classList.add("is-open");
      popup.querySelector("[data-wheel-spin]")?.focus();
    });
    window.setTimeout(() => {
      if (!popup.hidden && !wheelPanelReady(popup)) close();
    }, 300);
  };
  const arm = () => {
    if (!renderWheel(wheel, segments)) return;
    const trigger = preview ? "delay" : (growth.wheelTrigger || "delay");
    const delay = preview ? 400 : Math.max(1, Number(growth.wheelDelay) || 4) * 1000;
    if (trigger === "scroll") {
      const listingBlocked = catalogListing() && growth.wheelOnListing !== true;
      if (listingBlocked || sessionStorage.getItem("atheer_scroll_popup") === "1") return;
      const onScroll = () => {
        if (window.scrollY > Math.min(240, window.innerHeight * 0.4)) {
          sessionStorage.setItem("atheer_scroll_popup", "1");
          open();
          window.removeEventListener("scroll", onScroll);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
    } else if (trigger === "exit") {
      document.addEventListener("mouseout", (event) => {
        if (!event.relatedTarget && event.clientY < 8) open();
      });
      window.setTimeout(open, Math.max(delay, 12000));
    } else {
      window.setTimeout(open, delay);
    }
  };
  whenReady(arm);
  const finish = (segment) => {
    if (!preview) {
      localStorage.setItem("atheer_wheel_done", "1");
      document.cookie = "atheer_wheel_done=1; path=/; max-age=31536000; SameSite=Lax";
    }
    const result = popup.querySelector("[data-wheel-result]");
    if (result) {
      result.hidden = false;
      result.querySelector("[data-wheel-code]").textContent = segment.code || "";
    }
  };
  popup.querySelector("[data-wheel-spin]")?.addEventListener("click", () => {
    const capture = popup.querySelector("[data-wheel-capture]");
    if (growth.wheelCapture && capture && !capture.value.trim()) {
      capture.reportValidity();
      return;
    }
    const segment = pickSegment(segments);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && wheel) {
      const index = segments.indexOf(segment);
      wheel.style.transform = "rotate(" + (1440 + index * (360 / segments.length)) + "deg)";
      window.setTimeout(() => finish(segment), 1200);
    } else {
      finish(segment);
    }
  });
  popup.querySelector("[data-wheel-copy]")?.addEventListener("click", async () => {
    const code = popup.querySelector("[data-wheel-code]")?.textContent || "";
    try {
      await navigator.clipboard.writeText(code);
    } catch (err) {
      /* copy support varies */
    }
  });
  popup.querySelector("[data-wheel-close]")?.addEventListener("click", close);
  popup.addEventListener("click", (event) => {
    if (event.target === popup) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !popup.hidden) close();
  });
}

export function initMerchant() {
  initInstallments();
  initGiftCart();
  initQtyTiers();
  initNotify();
  initRecentClear();
  hydrateRecent();
  initPhotoReviews();
  initRegionBadges();
  initSeason();
  initWheel();
}
