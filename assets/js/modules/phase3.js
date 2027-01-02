export function initPhase3() {
  document.querySelectorAll("[data-samples-strip]").forEach(async (strip) => {
    const id = strip.getAttribute("data-samples-category");
    const row = strip.querySelector("[data-samples-row]");
    if (!id || !row) return;
    try {
      const payload = await fetch("/api/v1/products?categories=" + encodeURIComponent(id) + "&page_size=6", { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
      row.innerHTML = (payload.results || []).slice(0, 6).map((product) => {
        const img = product.main_image && product.main_image.image ? (product.main_image.image.thumbnail || "") : "";
        return `<button class="samples-strip__item" type="button" data-add-to-cart="${product.id}">${img ? `<img src="${img}" alt="" width="48" height="48" loading="lazy">` : ""}<span>${product.name || ""}</span></button>`;
      }).join("");
      if (!row.children.length) strip.hidden = true;
    } catch (err) {
      strip.hidden = true;
    }
  });

  document.querySelectorAll("[data-new-badge]").forEach((badge) => {
    const created = Date.parse(badge.getAttribute("data-created") || "");
    const days = Number(badge.getAttribute("data-days") || 21);
    if (created && Date.now() - created <= days * 86400000) badge.hidden = false;
  });

  const hydrateProduct = async (node) => {
    const ref = node.getAttribute("data-product-ref") || node.getAttribute("data-product-id");
    if (!ref || node.getAttribute("data-product-name")) return;
    try {
      const product = await fetch("/api/v1/products/" + encodeURIComponent(ref), { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
      if (!product || !product.id) return;
      node.setAttribute("data-product-id", product.id);
      node.setAttribute("data-product-name", product.name || "");
      node.setAttribute("data-product-price", product.formatted_sale_price || product.formatted_price || "");
      node.setAttribute("data-product-url", product.html_url || ("/products/" + encodeURIComponent(product.slug || product.id)));
      if (node.getAttribute("aria-label") === "" || node.hasAttribute("data-hotspot")) node.setAttribute("aria-label", product.name || "");
    } catch (err) { /* hotspot stays unlabeled until the product loads */ }
  };
  document.querySelectorAll("[data-hotspot][data-product-ref], [data-reel][data-product-ref]").forEach((node) => { hydrateProduct(node); });

  document.querySelectorAll("[data-shoppable-look]").forEach((root) => {
    const card = root.querySelector("[data-hotspot-card]");
    root.addEventListener("click", async (event) => {
      const spot = event.target.closest("[data-hotspot]");
      if (!spot || !card) return;
      await hydrateProduct(spot);
      card.hidden = false;
      card.querySelector("[data-hotspot-name]").textContent = spot.getAttribute("data-product-name") || "";
      card.querySelector("[data-hotspot-price]").innerHTML = window.atheerPriceHtml ? window.atheerPriceHtml(spot.getAttribute("data-product-price") || "") : (spot.getAttribute("data-product-price") || "");
      card.querySelector("[data-hotspot-link]").href = spot.getAttribute("data-product-url") || "#";
      card.querySelector("[data-hotspot-add]").setAttribute("data-add-to-cart", spot.getAttribute("data-product-id") || "");
    });
  });

  const reels = [...document.querySelectorAll("[data-reel]")];
  if (reels.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const button = entry.target;
        if (!entry.isIntersecting) {
          button.querySelector("video")?.pause();
          return;
        }
        if (button.querySelector("video") || !button.getAttribute("data-video")) return;
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
        video.preload = "none";
        video.poster = button.getAttribute("data-poster") || "";
        video.src = button.getAttribute("data-video");
        button.prepend(video);
        video.play().catch(() => {});
      });
    }, { threshold: 0.6 });
    reels.forEach((reel) => observer.observe(reel));
  }
  reels.forEach((reel) => {
    reel.addEventListener("click", async () => {
      await hydrateProduct(reel);
      let viewer = document.querySelector("[data-reel-viewer]");
      if (!viewer) {
        viewer = document.createElement("div");
        viewer.className = "reel-viewer";
        viewer.setAttribute("data-reel-viewer", "");
        viewer.innerHTML = `<button type="button" data-reel-close aria-label="Close">×</button><video controls playsinline></video><div class="reel-viewer__product"><a data-reel-link href="#"><strong data-reel-name></strong></a><span data-reel-price></span><button type="button" class="btn btn-primary" data-reel-add></button></div>`;
        document.body.appendChild(viewer);
        viewer.addEventListener("click", (event) => {
          if (event.target === viewer || event.target.closest("[data-reel-close]")) {
            viewer.hidden = true;
            viewer.querySelector("video")?.pause();
          }
        });
      }
      const video = viewer.querySelector("video");
      video.src = reel.getAttribute("data-video") || "";
      video.poster = reel.getAttribute("data-poster") || "";
      viewer.querySelector("[data-reel-name]").textContent = reel.getAttribute("data-product-name") || "";
      viewer.querySelector("[data-reel-price]").innerHTML = window.atheerPriceHtml ? window.atheerPriceHtml(reel.getAttribute("data-product-price") || "") : (reel.getAttribute("data-product-price") || "");
      viewer.querySelector("[data-reel-link]").href = reel.getAttribute("data-product-url") || "#";
      const add = viewer.querySelector("[data-reel-add]");
      add.textContent = document.documentElement.lang === "en" ? "Add to cart" : "أضف إلى السلة";
      add.setAttribute("data-add-to-cart", reel.getAttribute("data-product-id") || "");
      viewer.hidden = false;
      video.play().catch(() => {});
    });
  });

  document.querySelectorAll("[data-map-embed]").forEach((button) => {
    button.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.src = button.getAttribute("data-map-embed");
      frame.loading = "lazy";
      frame.title = button.textContent || "Map";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      button.replaceWith(frame);
    });
  });

  document.querySelectorAll("[data-store-rating]").forEach(async (root) => {
    try {
      const products = await fetch("/api/v1/products?page_size=8", { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
      let total = 0;
      let count = 0;
      for (const product of products.results || []) {
        const reviews = await fetch("/api/v1/products/" + encodeURIComponent(product.id) + "/reviews?page_size=20", { headers: { Accept: "application/json" }, credentials: "same-origin" }).then((r) => r.json());
        (reviews.results || []).forEach((review) => {
          const rating = Number(review.rating || review.rate || 0);
          if (rating) {
            total += rating;
            count += 1;
          }
        });
      }
      if (count) {
        root.hidden = false;
        root.querySelector("[data-rating-value]").textContent = (total / count).toFixed(1);
        root.querySelector("[data-rating-count]").textContent = String(count);
        document.querySelectorAll("[data-rating-badge]").forEach((badge) => {
          badge.hidden = false;
          badge.textContent = (total / count).toFixed(1) + " ★";
        });
      } else {
        root.hidden = true;
      }
    } catch (err) {
      root.hidden = true;
    }
  });

  const story = document.querySelector("[data-brand-story]");
  if (story) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = () => {
      story.querySelectorAll("[data-count-to]").forEach((node) => {
        const target = Number(node.getAttribute("data-count-to") || 0);
        if (reduce) {
          node.textContent = String(target);
          return;
        }
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / 900);
          node.textContent = String(Math.round(target * t));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    };
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run();
          observer.disconnect();
        }
      }, { threshold: 0.4 });
      observer.observe(story);
    } else run();
  }
}
