const COLOR_WORDS = /لون|اللون|color|colour/i;
const COLOR_MAP = {
  أبيض: "#f7f4ef",
  white: "#f7f4ef",
  أسود: "#1c1917",
  black: "#1c1917",
  بيج: "#d8c3a5",
  beige: "#d8c3a5",
  كحلي: "#1e2a44",
  navy: "#1e2a44",
  رمادي: "#8d8680",
  gray: "#8d8680",
  grey: "#8d8680",
  بني: "#6b4226",
  brown: "#6b4226",
  زيتي: "#556b2f",
  olive: "#556b2f",
  أحمر: "#9f2d3a",
  red: "#9f2d3a",
  أزرق: "#2f5d8c",
  blue: "#2f5d8c",
  أخضر: "#2f6b4f",
  green: "#2f6b4f",
  وردي: "#d7a0ad",
  pink: "#d7a0ad",
  ذهبي: "#c4a574",
  gold: "#c4a574",
};

function slugFromPath() {
  const parts = location.pathname.split("/").filter(Boolean);
  const index = parts.indexOf("products");
  return index >= 0 ? parts[index + 1] : "";
}

function gallerySlides() {
  const thumbs = [...document.querySelectorAll("[data-gallery-thumb]")];
  if (thumbs.length) {
    return thumbs.map((thumb) => ({
      type: "image",
      src: thumb.getAttribute("data-gallery-thumb"),
      thumb,
    }));
  }
  const main = document.querySelector("#gallery-main-image");
  return main ? [{ type: "image", src: main.getAttribute("src") }] : [];
}

function showSlide(slides, index, dots) {
  const main = document.querySelector("#gallery-main-image");
  const video = document.querySelector("[data-gallery-video]");
  const slide = slides[index];
  if (!slide) return;
  if (slide.type === "video") {
    if (main) main.hidden = true;
    if (video) {
      video.hidden = false;
      video.src = slide.src;
    }
  } else {
    if (video) {
      video.hidden = true;
      video.removeAttribute("src");
    }
    if (main) {
      main.hidden = false;
      main.src = slide.src;
    }
  }
  slides.forEach((item, i) => {
    if (item.thumb) {
      if (i === index) item.thumb.setAttribute("aria-current", "true");
      else item.thumb.removeAttribute("aria-current");
    }
  });
  dots?.querySelectorAll("button").forEach((dot, i) => {
    dot.setAttribute("aria-current", i === index ? "true" : "false");
  });
  const mainBox = document.querySelector(".gallery-main");
  if (mainBox) mainBox.dataset.galleryIndex = String(index);
}

async function initGallery() {
  const mainBox = document.querySelector(".gallery-main");
  const main = document.querySelector("#gallery-main-image");
  if (!mainBox || !main || mainBox.dataset.galleryReady === "1") return;
  mainBox.dataset.galleryReady = "1";
  mainBox.setAttribute("tabindex", "0");
  mainBox.setAttribute("role", "group");
  mainBox.setAttribute("aria-label", main.getAttribute("alt") || "");

  let slides = gallerySlides();
  const slug = slugFromPath();
  if (slug) {
    try {
      const response = await fetch("/api/v1/products/" + encodeURIComponent(slug), {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        const payload = await response.json();
        const product = payload.product || payload;
        (product.videos || []).forEach((video) => {
          const src = video.url || video.video || video.src || (video.file && video.file.url);
          if (src) slides.push({ type: "video", src });
        });
      }
    } catch (err) {
      /* gallery still works with images */
    }
  }

  if (!mainBox.querySelector("[data-gallery-video]")) {
    const video = document.createElement("video");
    video.setAttribute("data-gallery-video", "");
    video.controls = true;
    video.playsInline = true;
    video.hidden = true;
    mainBox.appendChild(video);
  }

  const zoom = document.createElement("button");
  zoom.type = "button";
  zoom.className = "gallery-zoom";
  zoom.setAttribute("data-gallery-zoom", "");
  zoom.textContent = document.documentElement.lang === "en" ? "Zoom" : "تكبير";
  mainBox.appendChild(zoom);

  let dots = document.querySelector("[data-gallery-dots]");
  if (!dots && slides.length > 1) {
    dots = document.createElement("div");
    dots.className = "gallery-dots";
    dots.setAttribute("data-gallery-dots", "");
    slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", String(index + 1));
      dot.addEventListener("click", () => showSlide(slides, index, dots));
      dots.appendChild(dot);
    });
    mainBox.parentElement?.appendChild(dots);
  }

  let index = 0;
  const go = (next) => {
    index = (next + slides.length) % slides.length;
    showSlide(slides, index, dots);
  };
  showSlide(slides, 0, dots);

  document.querySelectorAll("[data-gallery-thumb]").forEach((thumb, thumbIndex) => {
    thumb.addEventListener("click", () => {
      index = thumbIndex;
      showSlide(slides, index, dots);
    });
  });

  let startX = 0;
  mainBox.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
  });
  mainBox.addEventListener("pointerup", (event) => {
    const delta = event.clientX - startX;
    if (Math.abs(delta) < 40 || slides.length < 2) return;
    const rtl = document.documentElement.dir === "rtl";
    go(delta > 0 ? index + (rtl ? 1 : -1) : index + (rtl ? -1 : 1));
  });

  const openZoom = () => {
    const slide = slides[index];
    if (!slide || slide.type !== "image") return;
    let dialog = document.querySelector("[data-gallery-lightbox]");
    if (!dialog) {
      dialog = document.createElement("div");
      dialog.className = "gallery-lightbox";
      dialog.setAttribute("data-gallery-lightbox", "");
      dialog.innerHTML = '<button type="button" data-gallery-close aria-label="Close">×</button><img alt="" width="640" height="640">';
      document.body.appendChild(dialog);
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog || event.target.closest("[data-gallery-close]")) dialog.hidden = true;
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") dialog.hidden = true;
      });
    }
    dialog.querySelector("img").src = slide.src;
    dialog.querySelector("img").alt = main.getAttribute("alt") || "";
    dialog.hidden = false;
  };
  zoom.addEventListener("click", openZoom);
  main.addEventListener("click", openZoom);
}

function initSwatches() {
  document.querySelectorAll("#product-form .option-pills, #quick-view .option-pills").forEach((group) => {
    const label = group.parentElement?.querySelector("strong")?.textContent || group.getAttribute("aria-label") || "";
    const color = COLOR_WORDS.test(label);
    group.classList.toggle("option-swatches", color);
    group.classList.toggle("option-chips", !color);
    group.querySelectorAll("[data-option-choice], [data-qv-option]").forEach((button) => {
      button.classList.toggle("is-swatch", color);
      const label = (button.textContent || "").trim();
      if (color) {
        button.setAttribute("aria-label", label);
        button.title = label;
        const key = Object.keys(COLOR_MAP).find((name) => label.includes(name));
        if (key) button.style.background = COLOR_MAP[key];
      }
      button.classList.toggle("is-soldout", button.disabled || button.getAttribute("aria-disabled") === "true");
    });
  });
}

function currentParams() {
  return new URLSearchParams(location.search);
}

function initFilterChips() {
  const layout = document.querySelector(".catalog-layout");
  if (!layout) return;
  const existing = document.querySelector("[data-filter-chips]");
  if (existing && existing.childElementCount) return;
  const params = currentParams();
  const chips = [];
  const brandName = document.querySelector(`[name='brand'][value="${CSS.escape(params.get("brand") || "")}"]`)?.closest("label")?.querySelector("span")?.textContent;
  const labels = {
    q: params.get("q"),
    price_min: params.get("price_min") ? (document.documentElement.lang === "en" ? "From " : "من ") + params.get("price_min") : "",
    price_max: params.get("price_max") ? (document.documentElement.lang === "en" ? "To " : "إلى ") + params.get("price_max") : "",
    availability: params.get("availability") ? (document.documentElement.lang === "en" ? "In stock" : "متوفر") : "",
    brand: brandName || params.get("brand"),
  };
  Object.entries(labels).forEach(([key, value]) => {
    if (!value) return;
    const raw = key === "brand" || key === "availability" || key === "price_min" || key === "price_max" ? params.get(key) : value;
    chips.push({ key, value: raw, text: value });
  });
  params.forEach((value, key) => {
    if (key.startsWith("attributes[")) chips.push({ key, value, text: value });
  });
  if (!chips.length) return;
  const row = existing || document.createElement("div");
  row.className = "filter-chips";
  row.setAttribute("data-filter-chips", "");
  row.hidden = false;
  chips.forEach((chip) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-chip";
    button.textContent = chip.text;
    button.addEventListener("click", () => {
      const next = currentParams();
      const values = next.getAll(chip.key).filter((item) => item !== chip.value);
      next.delete(chip.key);
      values.forEach((item) => next.append(chip.key, item));
      location.search = next.toString();
    });
    row.appendChild(button);
  });
  if (!existing) layout.parentElement?.insertBefore(row, layout);
}

async function initBrandFilters() {
  const forms = [...document.querySelectorAll("[data-product-filters]")];
  if (!forms.length || forms.some((form) => form.querySelector("[name='brand']"))) return;
  let brands = [];
  try {
    const response = await fetch("/api/v1/brands?page_size=24", {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (response.ok) {
      const payload = await response.json();
      brands = payload.results || [];
    }
  } catch (err) {
    return;
  }
  if (!brands.length) return;
  const selected = currentParams().get("brand") || "";
  forms.forEach((form) => {
    const group = document.createElement("details");
    group.className = "filter-group";
    group.open = true;
    const title = document.documentElement.lang === "en" ? "Brand" : "الماركة";
    group.innerHTML = `<summary>${title}</summary>`;
    brands.forEach((brand) => {
      const label = document.createElement("label");
      label.className = "filter-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "brand";
      input.value = brand.id;
      input.checked = selected === String(brand.id);
      const span = document.createElement("span");
      span.textContent = brand.display_name || brand.name;
      label.append(input, span);
      group.appendChild(label);
    });
    const price = form.querySelector("[name='price_min']")?.closest("details");
    form.insertBefore(group, price || form.querySelector(".drawer-footer"));
  });
  initFilterChips();
}

function formatShippingCards() {
  document.querySelectorAll(".shipping-card p").forEach((node) => {
    const text = node.textContent || "";
    if (!text.includes("cost_string") && !text.includes("cod_fee")) return;
    const amounts = [...text.matchAll(/'cost_string':\s*'([^']*)'/g)].map((match) => match[1].trim());
    const titles = [...text.matchAll(/'title':\s*'([^']*)'/g)].map((match) => match[1].trim()).filter(Boolean);
    const fee = text.match(/'cod_fee_string':\s*'([^']*)'/);
    if (amounts.length) {
      const label = text.split(":")[0];
      node.textContent = label + ": " + amounts.map((amount, index) => ((titles[index] ? titles[index] + " " : "") + amount).trim()).join(" · ");
    } else if (fee) {
      node.textContent = text.split("(")[0].trim() + " (" + fee[1].trim() + ")";
    }
  });
}

function syncFaqIcons() {
  document.querySelectorAll("[data-faq-btn]").forEach((button) => {
    const icon = button.querySelector(".faq-icon") || button.querySelector("span:last-child");
    if (!icon) return;
    const open = button.getAttribute("aria-expanded") === "true";
    if (icon.classList.contains("faq-icon") && !icon.textContent.trim()) return;
    if (icon.textContent.trim() === "+" || icon.textContent.trim() === "–" || icon.textContent.trim() === "-") {
      icon.textContent = open ? "–" : "+";
    }
  });
}

function initDrawerCoupon() {
  const footer = document.querySelector("#cart-drawer .drawer-footer");
  if (!footer || footer.querySelector("[data-coupon-form]")) return;
  const form = document.createElement("form");
  form.className = "search-form";
  form.setAttribute("data-coupon-form", "");
  form.innerHTML =
    '<label class="visually-hidden" for="drawer-coupon-input">' +
    (document.documentElement.lang === "en" ? "Coupon code" : "كود الخصم") +
    '</label><input id="drawer-coupon-input" type="text" data-coupon-input placeholder="' +
    (document.documentElement.lang === "en" ? "Coupon code" : "كود الخصم") +
    '"><button class="btn btn-outline" type="submit">' +
    (document.documentElement.lang === "en" ? "Apply" : "تطبيق") +
    "</button>";
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = form.querySelector("[data-coupon-input]");
    if (!input?.value.trim() || !window.zid?.cart?.applyCoupon) return;
    try {
      await window.zid.cart.applyCoupon({ coupon_code: input.value.trim() });
      window.location.reload();
    } catch (err) {
      /* cart page toast handles coupon errors when the shared form is present */
    }
  });
  footer.insertBefore(form, footer.firstChild);
}

function initMobileTabs() {
  const tabs = document.querySelector("[data-tabs]");
  if (!tabs || window.matchMedia("(min-width: 768px)").matches) return;
  tabs.classList.add("is-accordion");
}

export function initInnerPages() {
  initGallery();
  initSwatches();
  initBrandFilters().then(() => initFilterChips());
  initMobileTabs();
  formatShippingCards();
  syncFaqIcons();
  initDrawerCoupon();
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-faq-btn]")) window.setTimeout(syncFaqIcons, 0);
  });
  document.addEventListener("click", () => {
    window.setTimeout(initSwatches, 0);
  });
}
