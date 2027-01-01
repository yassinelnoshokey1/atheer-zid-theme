const BRANDS = ["mada", "visa", "mastercard", "apple_pay", "stc_pay", "tabby", "tamara", "bank", "cod", "amex", "paypal"];

function brandsFromMethod(method) {
  const icons = Array.isArray(method.icons) ? method.icons.join(" ") : "";
  const blob = [method.code, method.type, method.name, method.title, icons].join(" ").toLowerCase();
  const found = [];
  if (/mada|مدى/.test(blob)) found.push("mada");
  if (/visa|فيزا/.test(blob)) found.push("visa");
  if (/master|ماستر/.test(blob)) found.push("mastercard");
  if (/apple/.test(blob)) found.push("apple_pay");
  if (/stc/.test(blob)) found.push("stc_pay");
  if (/tabby/.test(blob)) found.push("tabby");
  if (/tamara/.test(blob)) found.push("tamara");
  if (/bank|transfer|تحويل/.test(blob)) found.push("bank");
  if (/cod|cash|استلام/.test(blob)) found.push("cod");
  if (/amex|american|أمريكان/.test(blob)) found.push("amex");
  if (/paypal/.test(blob)) found.push("paypal");
  return found;
}

function chip(brand) {
  const source = document.querySelector('[data-pay-sprite] [data-pay-brand="' + brand + '"]')
    || document.querySelector('[data-pay-brand="' + brand + '"]');
  if (source && source.querySelector("svg")) return source.cloneNode(true);
  const span = document.createElement("span");
  span.className = "payment-chip payment-icon";
  span.setAttribute("data-pay-brand", brand);
  span.textContent = brand;
  return span;
}

async function loadMethods() {
  if (window.zid?.store?.getShippingAndPayment) {
    try {
      const payload = await window.zid.store.getShippingAndPayment();
      if (payload && Array.isArray(payload.payment_methods) && payload.payment_methods.length) {
        return payload.payment_methods;
      }
    } catch (err) {
      /* fall through to the same-origin storefront read */
    }
  }
  const response = await fetch("/api/v1/shipping-and-payment", {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) return [];
  const payload = await response.json();
  return payload.payment_methods || [];
}

async function refreshIcons() {
  const rows = [...document.querySelectorAll("[data-payment-icons]")];
  let methods = [];
  try {
    methods = await loadMethods();
  } catch (err) {
    return;
  }
  const enabled = [];
  methods.forEach((method) => {
    if (method.enabled === false) return;
    brandsFromMethod(method).forEach((brand) => {
      if (!enabled.includes(brand)) enabled.push(brand);
    });
  });
  if (rows.length) {
    rows.forEach((row) => {
      const override = (row.getAttribute("data-override") || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const list = (override.length ? enabled.filter((brand) => override.includes(brand)) : enabled).filter((brand) => BRANDS.includes(brand));
      if (!list.length) return;
      row.innerHTML = "";
      list.forEach((brand) => row.appendChild(chip(brand)));
    });
  }
  window.AtheerPayMethods = enabled;
  document.querySelectorAll("[data-installments]").forEach((box) => {
    const logos = [...box.querySelectorAll(".pay-logo")];
    logos.forEach((logo) => {
      const name = (logo.textContent || "").trim().toLowerCase();
      if (enabled.length && !enabled.includes(name)) logo.hidden = true;
    });
    if (enabled.length && logos.length && logos.every((logo) => logo.hidden)) {
      const row = box.querySelector(".installments__logos");
      if (row) row.hidden = true;
    }
  });
}

function widgetReady(node) {
  const text = (node.textContent || "").trim();
  return Boolean(
    node.querySelector("button, iframe, img, apple-pay-button, [class*='apple'], [class*='tabby'], [class*='tamara'], [class*='Tabby'], [class*='Tamara']")
    || text.length >= 2,
  );
}

function hideEmpty(selector) {
  document.querySelectorAll(selector).forEach((node) => {
    node.hidden = !widgetReady(node);
  });
}

function watchWidgets() {
  const selectors = ["[data-payment-widgets]", "[data-express-pay]"];
  const refresh = () => selectors.forEach(hideEmpty);
  refresh();
  const observer = new MutationObserver(refresh);
  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((node) => {
      observer.observe(node, { childList: true, subtree: true, characterData: true });
    });
  });
  window.setTimeout(() => {
    refresh();
    observer.disconnect();
  }, 8000);
}

async function syncCartTotals() {
  const mount = document.querySelector("[data-cart-totals]");
  if (!mount || !window.zid?.cart?.get) return;
  try {
    const cart = await window.zid.cart.get();
    const totals = cart.totals || [];
    if (totals.length) {
      mount.innerHTML = totals
        .map(() => '<div class="summary-row"><span></span><strong></strong></div>')
        .join("");
      [...mount.querySelectorAll(".summary-row")].forEach((row, index) => {
        row.querySelector("span").textContent = totals[index].title || "";
        row.querySelector("strong").textContent = totals[index].value_string || "";
      });
    }
    const shipping = cart.shipping_method;
    const estimate = document.querySelector("[data-shipping-estimate]");
    if (estimate) {
      const cost = shipping && (shipping.cost_string || shipping.cost);
      if (cost) {
        estimate.hidden = false;
        estimate.textContent = (shipping.name || "") + " · " + cost;
      } else {
        estimate.hidden = true;
      }
    }
    const sticky = document.querySelector(".sticky-checkout strong");
    const last = totals[totals.length - 1];
    if (sticky && last?.value_string) sticky.textContent = last.value_string;
  } catch (err) {
    /* cart page already rendered Zid totals */
  }
}

export function initPayments() {
  refreshIcons();
  watchWidgets();
  syncCartTotals();
}
