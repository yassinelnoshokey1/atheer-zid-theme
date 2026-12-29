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
    }, { threshold: 0 });
    observer.observe(anchor);
  }
}
