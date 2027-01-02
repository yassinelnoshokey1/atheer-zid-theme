function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function stars(rating) {
  const n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
}

function initials(name) {
  const text = String(name || "").trim();
  return text ? text.slice(0, 1) : "•";
}

function cardHtml(item, index, total, lang) {
  const product = item.product;
  const productHtml = product ? `<a class="testimonial__product" href="${escapeHtml(product.url)}">${product.image ? `<img src="${escapeHtml(product.image)}" alt="" width="40" height="40" loading="lazy">` : ""}<span>${escapeHtml(product.name)}</span></a>` : "";
  const verified = item.verified ? `<span class="testimonial__verified">${lang === "en" ? "Verified purchase" : "شراء موثّق"}</span>` : "";
  return `<article class="testimonial" data-slide aria-roledescription="slide" aria-label="${index + 1} ${lang === "en" ? "of" : "من"} ${total}">
    <span class="testimonial__quote" aria-hidden="true">”</span>
    <div class="stars" aria-label="${escapeHtml(item.rating)} / 5">${stars(item.rating)}</div>
    <p>${escapeHtml(item.text)}</p>
    <div class="testimonial__who"><span class="testimonial__avatar" aria-hidden="true">${escapeHtml(initials(item.name))}</span><strong>${escapeHtml(item.name || "")}</strong>${verified}</div>
    ${item.date ? `<time datetime="${escapeHtml(item.date)}">${escapeHtml(item.date.slice(0, 10))}</time>` : ""}
    ${productHtml}
  </article>`;
}

async function loadZidReviews(root) {
  const minRating = Number(root.getAttribute("data-min-rating") || 4);
  const maxItems = Math.max(1, Number(root.getAttribute("data-max-items") || 12));
  const onlyText = root.getAttribute("data-only-text") !== "0";
  const productsPayload = await fetch("/api/v1/products?page_size=12", { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
  const products = productsPayload.results || [];
  const collected = [];
  for (const product of products) {
    if (collected.length >= maxItems) break;
    const payload = await fetch("/api/v1/products/" + encodeURIComponent(product.id) + "/reviews?page_size=8", { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json()).catch(() => ({ results: [] }));
    (payload.results || []).forEach((review) => {
      const text = String(review.comment || "").replace(/<[^>]+>/g, "").trim();
      const rating = Number(review.rating || 0);
      if (rating < minRating) return;
      if (onlyText && !text) return;
      const image = product.main_image && product.main_image.image ? (product.main_image.image.thumbnail || product.main_image.image.medium || "") : "";
      collected.push({
        name: (review.customer && review.customer.name) || "",
        rating,
        text,
        date: review.created_at || "",
        verified: !!review.bought_this_item,
        product: { name: product.name || "", url: product.html_url || ("/products/" + encodeURIComponent(product.slug || "")), image },
      });
    });
  }
  collected.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return collected.slice(0, maxItems);
}

function bindCarousel(root) {
  const track = root.querySelector("[data-testimonials-track]");
  const dots = root.querySelector("[data-testimonials-dots]");
  const slides = () => [...track.querySelectorAll("[data-slide]")];
  const lang = document.documentElement.lang === "en" ? "en" : "ar";
  const paint = () => {
    const list = slides();
    list.forEach((slide, index) => slide.setAttribute("aria-label", (index + 1) + (lang === "en" ? " of " : " من ") + list.length));
    if (!dots) return;
    dots.hidden = list.length < 2;
    dots.innerHTML = list.map((_, index) => `<button type="button" data-dot="${index}" aria-label="${index + 1}"${index === 0 ? ' class="is-active" aria-current="true"' : ""}></button>`).join("");
  };
  const syncDots = () => {
    if (!dots || dots.hidden) return;
    const list = slides();
    if (!list.length) return;
    const origin = track.getBoundingClientRect();
    const rtl = document.documentElement.dir === "rtl";
    let active = 0;
    let best = Infinity;
    list.forEach((slide, index) => {
      const box = slide.getBoundingClientRect();
      const distance = rtl ? Math.abs(box.right - origin.right) : Math.abs(box.left - origin.left);
      if (distance < best) {
        best = distance;
        active = index;
      }
    });
    dots.querySelectorAll("[data-dot]").forEach((button) => {
      const on = Number(button.getAttribute("data-dot")) === active;
      button.classList.toggle("is-active", on);
      if (on) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  };
  const go = (dir) => {
    const amount = track.clientWidth * (document.documentElement.dir === "rtl" ? -dir : dir);
    track.scrollBy({ left: amount, behavior: "smooth" });
  };
  root.querySelector("[data-testimonials-prev]")?.addEventListener("click", () => go(-1));
  root.querySelector("[data-testimonials-next]")?.addEventListener("click", () => go(1));
  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") { event.preventDefault(); go(document.documentElement.dir === "rtl" ? -1 : 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); go(document.documentElement.dir === "rtl" ? 1 : -1); }
  });
  dots?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-dot]");
    const slide = slides()[Number(button && button.getAttribute("data-dot"))];
    if (slide) slide.scrollIntoView({ inline: "start", block: "nearest", behavior: "smooth" });
  });
  let timer = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stop = () => { clearInterval(timer); timer = 0; };
  const start = () => {
    stop();
    if (reduce || root.getAttribute("data-autoplay") !== "1" || slides().length < 2) return;
    timer = setInterval(() => go(1), 5000);
  };
  root.addEventListener("pointerenter", stop);
  root.addEventListener("pointerleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", start);
  track.addEventListener("touchstart", stop, { passive: true });
  track.addEventListener("scroll", syncDots, { passive: true });
  paint();
  syncDots();
  start();
}

function writeJsonLd(reviews) {
  if (!reviews.length) return;
  const avg = reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviews.length;
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: document.title,
    aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: reviews.length },
    review: reviews.map((item) => ({
      "@type": "Review",
      author: { "@type": "Person", name: item.name || "Anonymous" },
      reviewRating: { "@type": "Rating", ratingValue: item.rating },
      reviewBody: item.text,
      datePublished: item.date,
    })),
  };
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.setAttribute("data-testimonials-jsonld", "");
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

export function initTestimonials() {
  document.querySelectorAll("[data-testimonials]").forEach(async (root) => {
    const track = root.querySelector("[data-testimonials-track]");
    const source = root.getAttribute("data-source") || "zid_reviews";
    let manual = [];
    try { manual = JSON.parse(root.getAttribute("data-manual") || "[]"); } catch (err) { manual = []; }
    if (source === "manual") {
      bindCarousel(root);
      return;
    }
    const start = () => loadZidReviews(root).then((reviews) => {
      const lang = document.documentElement.lang === "en" ? "en" : "ar";
      if (reviews.length) {
        track.innerHTML = reviews.map((item, index) => cardHtml(item, index, reviews.length, lang)).join("");
        writeJsonLd(reviews);
        bindCarousel(root);
        return;
      }
      if (manual.length) {
        track.innerHTML = manual.map((item, index) => cardHtml({ name: item.name, rating: item.rating || 5, text: item.text, verified: false }, index, manual.length, lang)).join("");
        bindCarousel(root);
        return;
      }
      root.hidden = true;
    }).catch(() => {
      const lang = document.documentElement.lang === "en" ? "en" : "ar";
      if (!manual.length) root.hidden = true;
      else {
        track.innerHTML = manual.map((item, index) => cardHtml({ name: item.name, rating: item.rating || 5, text: item.text, verified: false }, index, manual.length, lang)).join("");
        bindCarousel(root);
      }
    });
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1800 });
    else setTimeout(start, 400);
  });
}
