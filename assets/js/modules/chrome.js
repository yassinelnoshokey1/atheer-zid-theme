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
      scheduleFloatOffsets();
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

  function anchorFloats() {
    document.querySelectorAll(".chat-stack, .whatsapp-float, .back-top").forEach((node) => {
      node.style.removeProperty("top");
      node.style.removeProperty("transform");
      node.style.removeProperty("inset-block-start");
    });
  }

  function floatBaseBottom() {
    const chat = document.querySelector(".chat-stack, .whatsapp-float");
    if (!chat) return 20;
    const previous = document.documentElement.style.getPropertyValue("--float-lift");
    document.documentElement.style.setProperty("--float-lift", "0px");
    const bottom = parseFloat(window.getComputedStyle(chat).bottom) || 20;
    if (previous) document.documentElement.style.setProperty("--float-lift", previous);
    else document.documentElement.style.removeProperty("--float-lift");
    return bottom;
  }

  function maxFloatLift() {
    const header = document.querySelector(".site-header");
    const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    const floats = [...document.querySelectorAll(".chat-stack, .whatsapp-float, .back-top")].filter((node) => {
      if (node.hidden) return false;
      const style = window.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden";
    });
    const height = Math.max(44, ...floats.map((node) => node.getBoundingClientRect().height || 0));
    return Math.max(0, window.innerHeight - floatBaseBottom() - height - headerBottom - 12);
  }

  function syncFloatOffsets() {
    anchorFloats();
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
    const chat = document.querySelector(".chat-stack");
    const footer = document.querySelector(".site-footer");
    if (footer) {
      const footerRect = footer.getBoundingClientRect();
      const footerInView = footerRect.top < window.innerHeight && footerRect.bottom > 0;
      document.documentElement.toggleAttribute("data-footer-in-view", footerInView);
    }
    document.documentElement.style.setProperty("--float-lift", Math.min(lift, maxFloatLift()) + "px");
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
      if (blockTop < Infinity) lift += Math.max(0, stack.bottom - blockTop + 12);
    }
    const heroTarget = document.querySelector(".hero-slide.is-active .hero-copy .btn, .hero .hero-copy .btn, .hero-slide.is-active .hero-copy, .hero .hero-copy");
    if (heroTarget && chat && window.scrollY < 80) {
      document.documentElement.style.setProperty("--float-lift", Math.min(lift, maxFloatLift()) + "px");
      const target = heroTarget.getBoundingClientRect();
      const stack = chat.getBoundingClientRect();
      const overlaps = !(target.right < stack.left || target.left > stack.right || target.bottom < stack.top || target.top > stack.bottom);
      if (overlaps) lift += Math.max(0, stack.bottom - target.top + 12);
    }
    lift = Math.min(Math.max(0, lift), maxFloatLift());
    document.documentElement.style.setProperty("--float-lift", lift + "px");
    document.documentElement.toggleAttribute("data-sticky-atc-visible", !!stickyBar);
    anchorFloats();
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
  const compareBar = document.querySelector("[data-compare-bar]");
  if (compareBar && "MutationObserver" in window) {
    new MutationObserver(scheduleFloatOffsets).observe(compareBar, { attributes: true, attributeFilter: ["hidden"] });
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
    const footerObserver = new IntersectionObserver(() => {
      scheduleFloatOffsets();
    }, { threshold: 0 });
    footerObserver.observe(footer);
  }
}
