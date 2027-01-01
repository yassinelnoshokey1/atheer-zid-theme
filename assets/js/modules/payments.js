function methodIcons(method) {
  const icons = [];
  if (Array.isArray(method.icons)) {
    method.icons.forEach((icon) => {
      if (typeof icon === "string" && icon) icons.push(icon);
    });
  }
  if (typeof method.icon === "string" && method.icon) icons.push(method.icon);
  return icons;
}

function logo(src, alt) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt || "";
  img.width = 48;
  img.height = 28;
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("error", () => {
    img.hidden = true;
    const row = img.closest("[data-payment-icons]");
    if (row && ![...row.querySelectorAll("img")].some((item) => !item.hidden)) {
      row.hidden = true;
      const wrap = row.closest(".pay-row");
      if (wrap) wrap.hidden = true;
    }
  });
  return img;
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

function paintRow(row, icons, label) {
  row.innerHTML = "";
  icons.forEach((src) => row.appendChild(logo(src, label)));
  row.hidden = !icons.length;
  const wrap = row.closest(".pay-row");
  if (wrap) wrap.hidden = !icons.length;
}

async function refreshIcons() {
  const rows = [...document.querySelectorAll("[data-payment-icons]")];
  let methods = [];
  try {
    methods = await loadMethods();
  } catch (err) {
    rows.forEach((row) => {
      if (!row.querySelector("img")) paintRow(row, [], "");
    });
    return;
  }
  const icons = [];
  const enabled = methods.filter((method) => method.enabled !== false);
  enabled.forEach((method) => {
    methodIcons(method).forEach((src) => {
      if (!icons.includes(src)) icons.push(src);
    });
  });
  const label = document.documentElement.lang === "en" ? "Payment methods" : "طرق الدفع";
  rows.forEach((row) => paintRow(row, icons, label));
  window.AtheerPayMethods = enabled;
  document.querySelectorAll("[data-installments]").forEach((box) => {
    box.querySelectorAll("[data-pay-logo]").forEach((slot) => {
      const name = (slot.getAttribute("data-pay-logo") || "").toLowerCase();
      const match = enabled.find((method) => {
        const blob = [method.code, method.type, method.name, method.title, methodIcons(method).join(" ")].join(" ").toLowerCase();
        return name && blob.includes(name);
      });
      const src = match ? methodIcons(match)[0] : "";
      slot.innerHTML = "";
      if (src) slot.appendChild(logo(src, name));
      slot.hidden = !src;
    });
    const logos = [...box.querySelectorAll("[data-pay-logo]")];
    const row = box.querySelector(".installments__logos");
    if (row) row.hidden = !logos.some((slot) => !slot.hidden);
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
        const strong = row.querySelector("strong");
        strong.innerHTML = "";
        const amount = document.createElement("bdi");
        amount.dir = "ltr";
        amount.textContent = totals[index].value_string || "";
        strong.appendChild(amount);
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
    if (sticky && last?.value_string) {
      sticky.textContent = "";
      const amount = document.createElement("bdi");
      amount.dir = "ltr";
      amount.textContent = last.value_string;
      sticky.appendChild(amount);
    }
  } catch (err) {
    /* cart page already rendered Zid totals */
  }
}

export function initPayments() {
  refreshIcons();
  watchWidgets();
  syncCartTotals();
}
