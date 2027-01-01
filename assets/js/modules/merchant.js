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

function bnplCount(method) {
  const blob = [method.code, method.type, method.name, method.title].join(" ").toLowerCase();
  if (blob.includes("mispay") || blob.includes("mis pay")) return 3;
  if (blob.includes("emkan")) return 5;
  return 4;
}

function enabledBnpl(methods) {
  return (methods || []).filter((method) => {
    if (method.enabled === false) return false;
    const blob = [method.code, method.type, method.name, method.title].join(" ").toLowerCase();
    return /tabby|tamara|mispay|madfu|emkan|bnpl|installment|تقسيط/.test(blob);
  });
}

function officialWidgetsVisible() {
  return [...document.querySelectorAll("[data-payment-widgets] *")].some((node) => {
    const blob = ((node.className || "") + " " + (node.id || "") + " " + (node.tagName || "")).toLowerCase();
    return /tabby|tamara|mispay|madfu|emkan/.test(blob) && node.getClientRects().length > 0;
  });
}

async function loadBnplMethods() {
  if (window.AtheerPayMethods) return enabledBnpl(window.AtheerPayMethods);
  try {
    const response = await fetch("/api/v1/shipping-and-payment", { credentials: "same-origin", headers: { Accept: "application/json" } });
    if (!response.ok) return [];
    const payload = await response.json();
    return enabledBnpl(payload.payment_methods || []);
  } catch (err) {
    return [];
  }
}

function renderInstallments() {
  const price = currentPrice();
  document.querySelectorAll("[data-installments]").forEach((box) => {
    const methods = enabledBnpl(window.AtheerPayMethods || []);
    const min = Number(box.getAttribute("data-min") || 0);
    const max = Number(box.getAttribute("data-max") || 0);
    const value = price || parsePrice(box.getAttribute("data-price"));
    const text = box.querySelector("[data-installments-text]");
    if (!methods.length || officialWidgetsVisible() || !value || (min && value < min) || (max && value > max)) {
      box.hidden = true;
      return;
    }
    const count = bnplCount(methods[0]);
    box.hidden = false;
    box.setAttribute("data-count", String(count));
    const part = money(value / count);
    if (text) {
      text.textContent =
        lang() === "en"
          ? "Split into " + count + " payments of " + part
          : "قسّطها على " + count + " دفعات بـ " + part;
    }
  });
}

async function initInstallments() {
  const boxes = [...document.querySelectorAll("[data-installments]")];
  if (!boxes.length) return;
  const methods = await loadBnplMethods();
  window.AtheerPayMethods = window.AtheerPayMethods || methods;
  if (!methods.length) {
    boxes.forEach((box) => {
      box.hidden = true;
    });
    return;
  }
  boxes.forEach((box) => {
    const logos = box.querySelector("[data-installments-logos]");
    if (!logos) return;
    logos.innerHTML = "";
    methods.forEach((method) => {
      const src = (method.icons && method.icons[0]) || method.icon || "";
      if (!src) return;
      const img = document.createElement("img");
      img.src = src;
      img.alt = method.name || method.code || "";
      img.width = 48;
      img.height = 28;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.hidden = true;
      });
      logos.appendChild(img);
    });
  });
  renderInstallments();
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-option-choice], [data-qty]")) window.setTimeout(renderInstallments, 50);
  });
  window.setTimeout(renderInstallments, 1200);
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
  mounts.forEach((mount) => {
    if (!mount.children.length) mount.innerHTML = '<div class="skeleton-block" aria-hidden="true"></div>';
  });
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
      dialog.innerHTML = '<button type="button" data-gallery-close aria-label="Close">×</button><img alt="" width="640" height="640">';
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
    { label: en ? "Free shipping" : "شحن مجاني", code: "FREESHIP", weight: 2 },
    { label: en ? "Try again" : "حاول مرة أخرى", code: "", weight: 2 },
    { label: en ? "5% off" : "خصم 5%", code: "ATHEER5", weight: 3 },
  ];
}

function escapeWheel(value) {
  return String(value || "").replace(/[<>&"]/g, "");
}

function shortWheelLabel(label) {
  const text = String(label || "").trim();
  if (text.length <= 14) return text;
  const words = text.split(/\s+/);
  if (words.length > 1) {
    let short = words[0];
    for (let i = 1; i < words.length; i += 1) {
      if ((short + " " + words[i]).length > 14) break;
      short += " " + words[i];
    }
    if (short.length >= 4) return short;
  }
  return text.slice(0, 13) + "…";
}

function wheelLabelLines(label) {
  const text = shortWheelLabel(label);
  if (text.length <= 11 || !/\s/.test(text)) return [text];
  const words = text.split(/\s+/);
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")].filter(Boolean).slice(0, 2);
}

function renderWheel(disk, segments) {
  if (!disk || !segments.length) return false;
  const slice = 360 / segments.length;
  const cx = 100;
  const cy = 100;
  const radius = 78;
  const textRadius = 46;
  const arcWidth = Math.max(26, 2 * textRadius * Math.sin((slice * Math.PI) / 360) * 0.7);
  const paths = segments.map((item, index) => {
    const start = (index * slice - 90) * Math.PI / 180;
    const end = ((index + 1) * slice - 90) * Math.PI / 180;
    const x1 = cx + radius * Math.cos(start);
    const y1 = cy + radius * Math.sin(start);
    const x2 = cx + radius * Math.cos(end);
    const y2 = cy + radius * Math.sin(end);
    const large = slice > 180 ? 1 : 0;
    const mid = index * slice + slice / 2;
    const fill = item.color || (index % 2 ? "#3B1323" : "#C4A574");
    const ink = index % 2 ? "#FAF7F5" : "#3B1323";
    const label = escapeWheel(shortWheelLabel(item.label || item.code || ""));
    const lines = wheelLabelLines(label);
    const longest = Math.max(...lines.map((line) => line.length), 1);
    let size = 13;
    while (size > 9 && longest * size * 0.58 > arcWidth) size -= 0.5;
    const rad = (mid - 90) * Math.PI / 180;
    const lx = cx + textRadius * Math.cos(rad);
    const ly = cy + textRadius * Math.sin(rad);
    const textRot = 0;
    const lineHeight = size + 1;
    const tspans = lines.map((line, lineIndex) => {
      const dy = lineIndex === 0 ? ((lines.length - 1) * lineHeight) / -2 : lineHeight;
      return `<tspan x="${lx}" dy="${dy}">${line}</tspan>`;
    }).join("");
    const clipId = "wheel-seg-" + index;
    return {
      clip: `<clipPath id="${clipId}"><path d="M${cx} ${cy} L${x1} ${y1} A${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z"></path></clipPath>`,
      path: `<path data-wheel-seg="${index}" d="M${cx} ${cy} L${x1} ${y1} A${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z" fill="${fill}"></path>`,
      label: `<g clip-path="url(#${clipId})"><text x="${lx}" y="${ly}" transform="rotate(${textRot} ${lx} ${ly})" text-anchor="middle" dominant-baseline="middle" font-size="${size}" font-weight="700" fill="${ink}">${tspans}</text></g>`,
    };
  });
  const clips = paths.map((item) => item.clip).join("");
  const slices = paths.map((item) => item.path).join("");
  const labels = paths.map((item) => item.label).join("");
  const dots = Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2 - Math.PI / 2;
    const x = cx + 90 * Math.cos(angle);
    const y = cy + 90 * Math.sin(angle);
    return `<circle cx="${x}" cy="${y}" r="2.1" fill="#F6E7C1"></circle>`;
  }).join("");
  disk.innerHTML = `<svg viewBox="0 0 200 200" role="img" aria-hidden="true">
    <defs>
      <radialGradient id="wheel-shade" cx="50%" cy="42%" r="62%">
        <stop offset="0%" stop-color="#fff" stop-opacity=".18"></stop>
        <stop offset="70%" stop-color="#000" stop-opacity="0"></stop>
        <stop offset="100%" stop-color="#000" stop-opacity=".28"></stop>
      </radialGradient>
      <linearGradient id="wheel-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F3E2B8"></stop>
        <stop offset="45%" stop-color="#C4A574"></stop>
        <stop offset="100%" stop-color="#8C6A3E"></stop>
      </linearGradient>
      ${clips}
    </defs>
    <circle cx="100" cy="100" r="96" fill="url(#wheel-rim)"></circle>
    <circle cx="100" cy="100" r="86" fill="#3B1323"></circle>
    ${slices}
    <circle cx="100" cy="100" r="78" fill="url(#wheel-shade)"></circle>
    ${labels}
    ${dots}
    <circle cx="100" cy="100" r="22" fill="none" stroke="#C4A574" stroke-width="3"></circle>
  </svg>`;
  return !!disk.querySelector("svg path");
}

function whenReady(task) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", task, { once: true });
  else task();
}

function whenVisibleDelay(delay, task) {
  let remaining = delay;
  let started = 0;
  let timer = 0;
  const pause = () => {
    if (!timer) return;
    remaining -= Date.now() - started;
    window.clearTimeout(timer);
    timer = 0;
  };
  const resume = () => {
    if (timer || document.visibilityState !== "visible") return;
    started = Date.now();
    timer = window.setTimeout(task, Math.max(0, remaining));
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") resume();
    else pause();
  });
  resume();
}

function landingRotation(index, count, current) {
  const slice = 360 / count;
  const center = index * slice + slice / 2;
  const jitter = (Math.random() - 0.5) * slice * 0.36;
  const desired = ((360 - center + jitter) % 360 + 360) % 360;
  const currentMod = ((current % 360) + 360) % 360;
  const delta = (desired - currentMod + 360) % 360;
  return current + 360 * 6 + delta;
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

function wheelDone() {
  return localStorage.getItem("atheer_wheel_done") === "1" || !!readCookie("atheer_wheel_done");
}

function wheelClosed() {
  if (sessionStorage.getItem("atheer_wheel_closed") === "1") return true;
  return !!readCookie("atheer_wheel_closed");
}

function wheelSuppressed() {
  return wheelDone() || wheelClosed();
}

function markWheelDone() {
  localStorage.setItem("atheer_wheel_done", "1");
  document.cookie = "atheer_wheel_done=1; path=/; max-age=31536000; SameSite=Lax";
}

function markWheelClosed() {
  sessionStorage.setItem("atheer_wheel_closed", "1");
  document.cookie = "atheer_wheel_closed=1; path=/; max-age=86400; SameSite=Lax";
}

function launchConfetti(popup) {
  const canvas = popup.querySelector("[data-wheel-confetti]");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.hidden = false;
  canvas.width = popup.clientWidth;
  canvas.height = popup.clientHeight;
  const colors = ["#C4A574", "#FAF7F5", "#3B1323", "#F3E2B8"];
  const bits = Array.from({ length: 42 }, () => ({
    x: canvas.width / 2,
    y: canvas.height * 0.35,
    vx: (Math.random() - 0.5) * 7,
    vy: Math.random() * -6 - 2,
    size: 3 + Math.random() * 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1,
  }));
  const start = performance.now();
  const tick = (now) => {
    const t = (now - start) / 1600;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bits.forEach((bit) => {
      bit.x += bit.vx;
      bit.y += bit.vy;
      bit.vy += 0.18;
      bit.life = 1 - t;
      ctx.globalAlpha = Math.max(0, bit.life);
      ctx.fillStyle = bit.color;
      ctx.fillRect(bit.x, bit.y, bit.size, bit.size * 0.6);
    });
    if (t < 1) window.requestAnimationFrame(tick);
    else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.hidden = true;
    }
  };
  window.requestAnimationFrame(tick);
}

function initWheel() {
  const growth = cfg();
  const previewQuery = /(?:\?|&)wheel_preview=1(?:&|$)/.test(location.search);
  const preview = !!growth.wheelPreview || previewQuery;
  if (initWheel.started) {
    if (preview && typeof initWheel.reopen === "function") initWheel.reopen();
    return;
  }
  initWheel.started = true;
  if (inPreviewFrame() && !previewQuery) return;
  if (!growth.wheelEnabled && !preview) return;
  if (!preview && wheelSuppressed()) return;
  const popup = document.querySelector("[data-wheel]");
  if (!popup) {
    initWheel.started = false;
    return;
  }
  document.querySelector("#promo-popup")?.setAttribute("hidden", "");
  const segments = (growth.wheelSegments && growth.wheelSegments.length) ? growth.wheelSegments : defaultWheelSegments();
  const wheel = popup.querySelector("[data-wheel-disk]");
  const launcher = document.querySelector("[data-wheel-launcher]");
  const en = lang() === "en";
  let opened = false;
  let spun = false;
  let lastFocus = null;
  const showLauncher = () => {
    if (!launcher || preview || spun || wheelSuppressed() || growth.wheelLauncher === false || growth.wheelLauncher === "false") return;
    launcher.hidden = false;
  };
  const close = (remember) => {
    popup.hidden = true;
    popup.classList.remove("is-open", "is-spinning");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
    if (!spun && remember !== false) markWheelClosed();
    if (!spun && !wheelClosed()) showLauncher();
  };
  const open = () => {
    if (!popup.hidden && popup.classList.contains("is-open")) return;
    if (!preview && document.querySelector("[data-layer]:not([hidden])")) return;
    if (!renderWheel(wheel, segments)) return;
    opened = true;
    lastFocus = document.activeElement;
    if (launcher) launcher.hidden = true;
    popup.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      popup.classList.add("is-open");
      popup.querySelector("[data-wheel-spin]")?.focus();
    });
    window.setTimeout(() => {
      if (preview) return;
      if (!popup.hidden && !wheelPanelReady(popup)) close(false);
    }, 300);
  };
  initWheel.reopen = () => {
    if (!preview || spun) return;
    if (popup.hidden || !popup.classList.contains("is-open") || !wheelPanelReady(popup)) open();
  };
  const arm = () => {
    if (arm.started) return;
    arm.started = true;
    if (!renderWheel(wheel, segments)) return;
    const trigger = preview ? "delay" : (growth.wheelTrigger || "delay");
    const delay = preview ? 0 : Math.max(1, Number(growth.wheelDelay) || 4) * 1000;
    if (preview) {
      open();
      return;
    }
    showLauncher();
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const armScroll = () => {
      const listingBlocked = catalogListing() && growth.wheelOnListing !== true;
      if (listingBlocked || sessionStorage.getItem("atheer_scroll_popup") === "1") return;
      const percent = Math.min(90, Math.max(5, Number(growth.wheelScroll) || 40)) / 100;
      const onScroll = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (window.scrollY / max >= percent) {
          sessionStorage.setItem("atheer_scroll_popup", "1");
          open();
          window.removeEventListener("scroll", onScroll);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
    };
    if (trigger === "scroll") {
      armScroll();
    } else if (trigger === "exit" && !touch) {
      document.addEventListener("mouseout", (event) => {
        if (!event.relatedTarget && event.clientY < 8) open();
      });
      whenVisibleDelay(Math.max(delay, 12000), open);
    } else if (trigger === "exit") {
      armScroll();
      whenVisibleDelay(delay, open);
    } else {
      whenVisibleDelay(delay, open);
    }
  };
  whenReady(arm);
  window.setTimeout(arm, 0);
  if (preview) {
    window.addEventListener("load", () => initWheel.reopen && initWheel.reopen(), { once: true });
    window.setTimeout(() => initWheel.reopen && initWheel.reopen(), 600);
  }
  const finish = (segment) => {
    spun = true;
    if (!preview) markWheelDone();
    popup.classList.remove("is-spinning");
    popup.classList.add("is-result");
    const play = popup.querySelector("[data-wheel-play]");
    const result = popup.querySelector("[data-wheel-result]");
    const codeBox = popup.querySelector("[data-wheel-code-box]");
    const shop = popup.querySelector("[data-wheel-shop]");
    const expiry = popup.querySelector("[data-wheel-expiry]");
    const title = popup.querySelector("[data-wheel-result-title]");
    if (play) play.hidden = true;
    if (result) result.hidden = false;
    const won = !!(segment.code && String(segment.code).trim());
    const prize = segment.label || segment.code || "";
    const prizeNode = popup.querySelector("[data-wheel-prize]");
    if (prizeNode) {
      prizeNode.hidden = !prize;
      prizeNode.textContent = prize;
    }
    const winner = Math.max(0, segments.indexOf(segment));
    popup.querySelectorAll("[data-wheel-seg]").forEach((node) => {
      node.classList.toggle("is-winner", Number(node.getAttribute("data-wheel-seg")) === winner);
    });
    if (title) {
      title.textContent = won
        ? (en ? "Congratulations! You won " + prize : "مبروك! ربحت " + prize)
        : (result.getAttribute("data-wheel-lose") || "");
    }
    if (codeBox) codeBox.hidden = !won;
    const copyBtn = popup.querySelector("[data-wheel-copy]");
    if (copyBtn) copyBtn.hidden = !won;
    if (shop) shop.hidden = !won;
    if (expiry) expiry.hidden = !won;
    const codeNode = popup.querySelector("[data-wheel-code]");
    if (codeNode) codeNode.textContent = won ? segment.code : "";
    const live = document.getElementById("atheer-live");
    if (live && title) live.textContent = title.textContent;
    if (won) launchConfetti(popup);
    (won ? copyBtn : popup.querySelector("[data-wheel-close]"))?.focus();
  };
  popup.querySelector("[data-wheel-spin]")?.addEventListener("click", () => {
    if (spun) return;
    const capture = popup.querySelector("[data-wheel-capture]");
    if ((growth.wheelCapture === true || growth.wheelCapture === "true") && capture && !capture.value.trim()) {
      capture.reportValidity();
      return;
    }
    const segment = pickSegment(segments);
    const index = Math.max(0, segments.indexOf(segment));
    const current = Number(wheel?.dataset.rotation || 0);
    const target = landingRotation(index, segments.length, current);
    if (wheel) wheel.dataset.rotation = String(target);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spinBtn = popup.querySelector("[data-wheel-spin]");
    if (spinBtn) spinBtn.disabled = true;
    if (!reduce && wheel) {
      popup.classList.add("is-spinning");
      wheel.style.transition = "transform 4.5s cubic-bezier(.12,.72,.08,1)";
      wheel.style.transform = "rotate(" + target + "deg)";
      const done = () => {
        wheel.removeEventListener("transitionend", done);
        finish(segment);
      };
      wheel.addEventListener("transitionend", done);
      window.setTimeout(() => {
        if (!spun) finish(segment);
      }, 4500);
    } else {
      popup.classList.add("is-fading");
      window.setTimeout(() => finish(segment), 280);
    }
  });
  popup.querySelector("[data-wheel-copy]")?.addEventListener("click", async () => {
    const code = popup.querySelector("[data-wheel-code]")?.textContent || "";
    const button = popup.querySelector("[data-wheel-copy]");
    try {
      if (!code) return;
      await navigator.clipboard.writeText(code);
      const copied = popup.querySelector("[data-wheel-result]")?.getAttribute("data-wheel-copied") || "";
      if (button) {
        const original = button.getAttribute("data-label") || button.textContent;
        button.setAttribute("data-label", original);
        button.textContent = copied;
        window.setTimeout(() => {
          button.textContent = button.getAttribute("data-label") || original;
        }, 2000);
      }
      const live = document.getElementById("atheer-live");
      if (live) live.textContent = copied;
    } catch (err) {
      /* copy support varies */
    }
  });
  popup.querySelector("[data-wheel-close]")?.addEventListener("click", close);
  launcher?.addEventListener("click", open);
  popup.addEventListener("click", (event) => {
    if (event.target === popup) close();
  });
  document.addEventListener("keydown", (event) => {
    if (popup.hidden) return;
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const nodes = [...popup.querySelectorAll("button, a, input")].filter((node) => !node.hidden && !node.disabled && node.offsetParent !== null);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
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
