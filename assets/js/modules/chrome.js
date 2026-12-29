function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initChrome() {
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-shrunk", window.scrollY > 24);
    const ring = document.querySelector("[data-back-top-progress]");
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, window.scrollY / max);
    if (ring) ring.style.strokeDashoffset = String(113 - 113 * progress);
    const back = document.querySelector("[data-back-top]");
    if (back) back.hidden = window.scrollY < 480;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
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

  const badge = document.querySelector("[data-cart-badge]");
  if (badge) {
    const observer = new MutationObserver(() => {
      badge.classList.remove("is-bump");
      void badge.offsetWidth;
      badge.classList.add("is-bump");
    });
    observer.observe(badge, { childList: true, characterData: true, subtree: true });
  }

  const sticky = document.querySelector("[data-sticky-atc]");
  const anchor = document.querySelector("[data-add-to-cart]");
  if (sticky && anchor && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      sticky.classList.toggle("is-visible", !entries[0].isIntersecting);
      syncFloatOffsets();
      window.requestAnimationFrame(syncFloatOffsets);
    }, { threshold: 0 });
    observer.observe(anchor);
  }

  function visibleBox(selector) {
    const node = document.querySelector(selector);
    if (!node || node.hidden) return null;
    const style = window.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") return null;
    return node;
  }

  function syncFloatOffsets() {
    let lift = 0;
    const cookie = visibleBox("[data-cookie-bar]");
    const compare = visibleBox("[data-compare-bar]");
    const stickyBar = document.querySelector("[data-sticky-atc].is-visible");
    if (cookie) lift += cookie.getBoundingClientRect().height + 12;
    if (compare) lift += compare.getBoundingClientRect().height + 12;
    if (stickyBar) {
      const rect = stickyBar.getBoundingClientRect();
      const occupied = Math.max(stickyBar.offsetHeight || 0, rect.height || 0, window.innerHeight - rect.top);
      lift += Math.max(0, occupied) + 12;
    }
    document.documentElement.style.setProperty("--float-lift", lift + "px");
    const chat = document.querySelector(".chat-stack");
    const footer = document.querySelector(".site-footer");
    if (chat && footer && document.documentElement.hasAttribute("data-footer-in-view")) {
      const stack = chat.getBoundingClientRect();
      let blockTop = Infinity;
      footer.querySelectorAll("a, summary, .footer-bottom, .legal-badge, .pay-row").forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return;
        const overlaps = !(rect.right < stack.left || rect.left > stack.right || rect.bottom < stack.top || rect.top > stack.bottom);
        if (overlaps) blockTop = Math.min(blockTop, rect.top);
      });
      const credit = footer.querySelector(".footer-bottom");
      if (credit) {
        const creditRect = credit.getBoundingClientRect();
        if (creditRect.top < window.innerHeight && stack.bottom > creditRect.top - 12) {
          blockTop = Math.min(blockTop, creditRect.top);
        }
      }
      if (blockTop < Infinity) {
        lift += Math.max(0, stack.bottom - blockTop + 12);
        document.documentElement.style.setProperty("--float-lift", lift + "px");
      }
    }
    const heroCopy = document.querySelector(".hero-slide.is-active .hero-copy, .hero .hero-copy");
    if (heroCopy && chat && window.scrollY < 80) {
      const copy = heroCopy.getBoundingClientRect();
      const stack = chat.getBoundingClientRect();
      const overlaps = !(copy.right < stack.left || copy.left > stack.right || copy.bottom < stack.top || copy.top > stack.bottom);
      if (overlaps) {
        lift += Math.max(0, stack.bottom - copy.top + 12);
        document.documentElement.style.setProperty("--float-lift", lift + "px");
      }
    }
    document.documentElement.toggleAttribute("data-sticky-atc-visible", !!stickyBar);
  }

  syncFloatOffsets();
  window.addEventListener("resize", syncFloatOffsets);
  document.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
    window.setTimeout(syncFloatOffsets, 0);
  });
  const cookieBar = document.querySelector("[data-cookie-bar]");
  if (cookieBar && "MutationObserver" in window) {
    new MutationObserver(syncFloatOffsets).observe(cookieBar, { attributes: true, attributeFilter: ["hidden"] });
  }
  const compareBar = document.querySelector("[data-compare-bar]");
  if (compareBar && "MutationObserver" in window) {
    new MutationObserver(syncFloatOffsets).observe(compareBar, { attributes: true, attributeFilter: ["hidden"] });
  }
  const stickyBar = document.querySelector("[data-sticky-atc]");
  if (stickyBar && "MutationObserver" in window) {
    new MutationObserver(syncFloatOffsets).observe(stickyBar, { attributes: true, attributeFilter: ["class"] });
  }
  if (stickyBar && "ResizeObserver" in window) {
    new ResizeObserver(syncFloatOffsets).observe(stickyBar);
  }
  const footer = document.querySelector(".site-footer");
  if (footer && "IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver((entries) => {
      document.documentElement.toggleAttribute("data-footer-in-view", entries[0].isIntersecting);
      syncFloatOffsets();
    }, { threshold: 0 });
    footerObserver.observe(footer);
  }
  window.addEventListener("scroll", syncFloatOffsets, { passive: true });
}
