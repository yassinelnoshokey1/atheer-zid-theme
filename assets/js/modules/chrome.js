function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initChrome() {
  if (initChrome.started) return;
  initChrome.started = true;
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-shrunk", window.scrollY > 24);
    const ring = document.querySelector("[data-back-top-progress]");
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, window.scrollY / max);
    if (ring) ring.style.strokeDashoffset = String(113 - 113 * progress);
    const scrollBar = document.querySelector("[data-scroll-progress] span");
    if (scrollBar) scrollBar.style.setProperty("--progress", String(progress));
    const back = document.querySelector("[data-back-top]");
    if (back) {
      const mobile = window.matchMedia("(max-width: 991px)").matches;
      const threshold = window.innerHeight * (mobile ? 1.5 : 2);
      back.hidden = window.scrollY < threshold;
      back.classList.remove("back-top--dock");
      document.documentElement.classList.remove("has-back-dock");
      if (mobile) {
        if (window.scrollY > backScrollY + 2) back.classList.add("is-scrolling-down");
        else if (window.scrollY < backScrollY - 2) back.classList.remove("is-scrolling-down");
      } else {
        back.classList.remove("is-scrolling-down");
      }
      backScrollY = window.scrollY;
    }
    syncMobileFloats();
    enhanceScrollRows();
  };
  let backScrollY = window.scrollY;
  let lastScrollY = window.scrollY;
  let floatIdleTimer = 0;
  function mobileFloats() {
    return [...document.querySelectorAll(".chat-stack, .whatsapp-float, .back-top")];
  }
  function setFloatsHidden(hidden) {
    mobileFloats().forEach((node) => {
      node.classList.toggle("is-scroll-hidden", hidden);
    });
  }
  function floatsOverlapContent() {
    const nodes = mobileFloats().filter((node) => !node.hidden && getComputedStyle(node).display !== "none" && !node.classList.contains("is-scroll-hidden") && !node.classList.contains("back-top--dock"));
    const targets = [...document.querySelectorAll(".product-card, .product-card .btn, .product-card .price, .product-card .product-title, .product-card .compare-toggle, .section h2, .section p, .hero-copy, .feature-icon-card, .trust-item")];
    return nodes.some((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return false;
      return targets.some((target) => {
        const box = target.getBoundingClientRect();
        if (box.width < 2 || box.height < 2) return false;
        return !(rect.right < box.left || rect.left > box.right || rect.bottom < box.top || rect.top > box.bottom);
      });
    });
  }
  function syncMobileFloats() {
    const mobile = window.matchMedia("(max-width: 991px)").matches;
    const hideFloatChat = mobile && document.documentElement.getAttribute("data-wa-mobile") !== "float";
    if (hideFloatChat) {
      document.querySelectorAll(".chat-stack, .whatsapp-float").forEach((node) => {
        node.hidden = true;
      });
    }
    const y = window.scrollY;
    const moved = Math.abs(y - lastScrollY) > 2;
    lastScrollY = y;
    if (mobile && moved) {
      document.querySelectorAll(".chat-stack, .whatsapp-float").forEach((node) => {
        node.classList.add("is-scroll-hidden");
      });
    }
    window.clearTimeout(floatIdleTimer);
    floatIdleTimer = window.setTimeout(() => {
      setFloatsHidden(false);
      if (floatsOverlapContent()) {
        document.querySelectorAll(".chat-stack, .whatsapp-float").forEach((node) => {
          node.classList.add("is-scroll-hidden");
        });
      }
    }, mobile ? 420 : 80);
  }
  const SCROLL_ROWS = ".fbt-track, .product-carousel, .circle-strip, .reels, .collection-tabs, .tab-list, .account-pills, .search-brand-strip, .search-best-rail, .cart-recs__list, .product-spotlight-thumbs, .journal-rail, .scent-stories, .thumbs, .pill-row, .brand-grid[data-brand-rail='true'], .compare-modal__grid, .testimonials__viewport, .photo-reviews__list, .shoppable-reels__row, .samples-strip__row, .filter-chips, .image-tabs__nav";
  function enhanceScrollRows() {
    document.querySelectorAll(SCROLL_ROWS).forEach((row) => {
      row.classList.add("scroll-row");
      const update = () => {
        const max = Math.max(0, row.scrollWidth - row.clientWidth);
        const rtl = document.documentElement.dir === "rtl";
        const box = row.getBoundingClientRect();
        const first = row.firstElementChild && row.firstElementChild.getBoundingClientRect();
        const last = row.lastElementChild && row.lastElementChild.getBoundingClientRect();
        const canStart = !!(first && (rtl ? first.right > box.right + 4 : first.left < box.left - 4));
        const canEnd = !!(last && (rtl ? last.left < box.left - 4 : last.right > box.right + 4));
        row.classList.toggle("is-scrollable", max > 4);
        row.classList.toggle("can-scroll-start", canStart);
        row.classList.toggle("can-scroll-end", canEnd);
      };
      if (!row.dataset.scrollBound) {
        row.dataset.scrollBound = "1";
        row.addEventListener("scroll", update, { passive: true });
      }
      update();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scroll", syncMobileFloats, { passive: true });
  window.addEventListener("resize", enhanceScrollRows);
  if ("MutationObserver" in window) {
    let scrollScan = 0;
    new MutationObserver(() => {
      window.clearTimeout(scrollScan);
      scrollScan = window.setTimeout(enhanceScrollRows, 80);
    }).observe(document.body, { childList: true, subtree: true });
  }
  onScroll();

  document.querySelector("[data-back-top]")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
  });

  const preloader = document.querySelector("[data-preloader]");
  if (preloader) {
    const hide = () => preloader.classList.add("is-done");
    if (reduceMotion()) hide();
    else window.setTimeout(hide, 700);
    window.addEventListener("load", hide, { once: true });
  }

  const loadingBar = document.querySelector("[data-loading-bar]");
  if (loadingBar) {
    const hideBar = () => loadingBar.classList.add("is-done");
    window.addEventListener("load", hideBar, { once: true });
    window.setTimeout(hideBar, 1200);
  }

  document.querySelectorAll("[data-cart-badge]").forEach((badge) => {
    const observer = new MutationObserver(() => {
      badge.classList.remove("is-bump");
      void badge.offsetWidth;
      badge.classList.add("is-bump");
    });
    observer.observe(badge, { childList: true, characterData: true, subtree: true });
  });

  const sticky = document.querySelector("[data-sticky-atc]");
  const anchor = document.querySelector("#product-form [data-add-to-cart], .pdp-actions [data-add-to-cart]");
  if (sticky && anchor && "IntersectionObserver" in window) {
    let stickyHeight = 0;
    const syncSticky = (away) => {
      const show = !!away;
      sticky.classList.toggle("is-visible", show);
      document.documentElement.toggleAttribute("data-sticky-atc-visible", show);
      if (show && !stickyHeight) stickyHeight = Math.ceil(sticky.getBoundingClientRect().height) || 64;
      if (stickyHeight) document.documentElement.style.setProperty("--sticky-atc-h", stickyHeight + "px");
      scheduleFloatOffsets();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        syncSticky(!entries[0].isIntersecting);
      },
      { threshold: 0, rootMargin: "0px" },
    );
    observer.observe(anchor);
  }

  function visibleBox(selector) {
    const node = document.querySelector(selector);
    if (!node || node.hidden) return null;
    const style = window.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") return null;
    return node;
  }

  function anchorFloats() {
    document.querySelectorAll(".chat-stack, .whatsapp-float, .back-top").forEach((node) => {
      node.style.removeProperty("top");
      node.style.removeProperty("transform");
      node.style.removeProperty("inset-block-start");
    });
  }

  const MAX_FLOAT_LIFT = 180;

  function cappedLift(value) {
    return Math.min(MAX_FLOAT_LIFT, Math.max(0, value));
  }

  function rectsOverlap(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  }

  function heroInView() {
    const hero = document.querySelector(".hero");
    if (!hero) return false;
    const rect = hero.getBoundingClientRect();
    return rect.bottom > 72 && rect.top < window.innerHeight - 48;
  }

  function overlapsProductCtas(node) {
    const rect = node.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    return [...document.querySelectorAll(".product-card, .product-card .btn, .product-card__actions .btn, .sticky-atc .btn, .sticky-checkout .btn")].some((cta) => {
      const box = cta.getBoundingClientRect();
      return box.width > 1 && box.height > 1 && rectsOverlap(rect, box);
    });
  }

  function syncHeroClearance() {
    const floats = [...document.querySelectorAll(".chat-stack, .whatsapp-float")];
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const hideHero = mobile && heroInView();
    const cta = document.querySelector(".hero-slide.is-active .hero-copy .btn, .hero .hero-copy .btn");
    const ctaRect = cta && cta.getBoundingClientRect().width > 1 ? cta.getBoundingClientRect() : null;
    floats.forEach((node) => {
      const rect = node.getBoundingClientRect();
      const hide =
        hideHero ||
        !!(ctaRect && rect.width > 1 && rect.height > 1 && rectsOverlap(rect, ctaRect)) ||
        (!mobile && overlapsProductCtas(node));
      node.classList.toggle("is-hero-clear", hide);
      node.style.pointerEvents = hide ? "none" : "";
      node.style.opacity = hide ? "0" : "";
    });
  }

  function syncFloatOffsets() {
    anchorFloats();
    let lift = 0;
    const cookie = visibleBox("[data-cookie-bar]");
    const compareBar = visibleBox(".compare-bar");
    const stickyBar = document.querySelector("[data-sticky-atc].is-visible");
    const stickyCheckout = visibleBox(".sticky-checkout");
    if (cookie) lift += cappedLift(cookie.getBoundingClientRect().height + 12);
    if (compareBar) lift += cappedLift(compareBar.getBoundingClientRect().height + 12);
    if (stickyBar) {
      const rect = stickyBar.getBoundingClientRect();
      const occupied = Math.max(stickyBar.offsetHeight || 0, rect.height || 0, window.innerHeight - rect.top);
      lift += cappedLift(Math.max(0, occupied) + 12);
    }
    if (stickyCheckout) {
      const rect = stickyCheckout.getBoundingClientRect();
      lift += cappedLift(Math.max(0, window.innerHeight - rect.top) + 8);
    }
    const chat = document.querySelector(".chat-stack");
    const footer = document.querySelector(".site-footer");
    if (footer) {
      const footerRect = footer.getBoundingClientRect();
      const footerInView = footerRect.top < window.innerHeight && footerRect.bottom > 0;
      document.documentElement.toggleAttribute("data-footer-in-view", footerInView);
    }
    lift = cappedLift(lift);
    document.documentElement.style.setProperty("--float-lift", lift + "px");
    if (chat && footer && document.documentElement.hasAttribute("data-footer-in-view")) {
      const stack = chat.getBoundingClientRect();
      const credit = footer.querySelector(".footer-bottom");
      if (credit) {
        const creditRect = credit.getBoundingClientRect();
        if (creditRect.top < window.innerHeight && stack.bottom > creditRect.top - 12) {
          lift += cappedLift(stack.bottom - creditRect.top + 12);
        }
      }
    }
    lift = cappedLift(lift);
    document.documentElement.style.setProperty("--float-lift", lift + "px");
    document.documentElement.toggleAttribute("data-sticky-atc-visible", !!stickyBar);
    anchorFloats();
    syncHeroClearance();
    syncBackTopClearance();
  }

  function syncBackTopClearance() {
    const back = document.querySelector("[data-back-top]");
    if (!back) return;
    const drawerOpen = document.body.classList.contains("cart-drawer-open");
    const summary = document.querySelector(".fbt-summary");
    let overlap = false;
    if (!back.hidden && summary && !summary.closest("[hidden]")) {
      const buttonBox = back.getBoundingClientRect();
      const summaryBox = summary.getBoundingClientRect();
      overlap = buttonBox.width > 1 && summaryBox.width > 1 && summaryBox.bottom > 0 && summaryBox.top < window.innerHeight && rectsOverlap(buttonBox, summaryBox);
    }
    back.classList.toggle("is-covered", drawerOpen || overlap);
  }

  let floatFrame = 0;
  function scheduleFloatOffsets() {
    if (floatFrame) return;
    floatFrame = window.requestAnimationFrame(() => {
      floatFrame = 0;
      syncFloatOffsets();
    });
  }

  function syncFooterCredit() {
    const footer = document.querySelector(".site-footer");
    if (!footer) return;
    const bg = window.getComputedStyle(footer).backgroundColor;
    const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return;
    const lum = (0.2126 * Number(match[1]) + 0.7152 * Number(match[2]) + 0.0722 * Number(match[3])) / 255;
    footer.classList.toggle("footer--dark", lum < 0.62);
  }

  syncFooterCredit();
  syncFloatOffsets();
  window.addEventListener("resize", scheduleFloatOffsets);
  window.addEventListener("scroll", scheduleFloatOffsets, { passive: true });
  if ("MutationObserver" in window) {
    new MutationObserver(() => {
      syncFooterCredit();
      scheduleFloatOffsets();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }
  document.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
    window.setTimeout(scheduleFloatOffsets, 0);
  });
  const cookieBar = document.querySelector("[data-cookie-bar]");
  if (cookieBar && "MutationObserver" in window) {
    new MutationObserver(scheduleFloatOffsets).observe(cookieBar, { attributes: true, attributeFilter: ["hidden"] });
  }
  const compareBar = document.querySelector(".compare-bar");
  if (compareBar && "MutationObserver" in window) {
    new MutationObserver(scheduleFloatOffsets).observe(compareBar, { attributes: true, attributeFilter: ["hidden"] });
  }
  if ("MutationObserver" in window) {
    new MutationObserver(scheduleFloatOffsets).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  const stickyBar = document.querySelector("[data-sticky-atc]");
  if (stickyBar && "MutationObserver" in window) {
    new MutationObserver(scheduleFloatOffsets).observe(stickyBar, { attributes: true, attributeFilter: ["class"] });
  }
  if (stickyBar && "ResizeObserver" in window) {
    new ResizeObserver(scheduleFloatOffsets).observe(stickyBar);
  }
  const footer = document.querySelector(".site-footer");
  if (footer && "IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver(
      () => {
        scheduleFloatOffsets();
      },
      { threshold: 0 },
    );
    footerObserver.observe(footer);
  }
}
