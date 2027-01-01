export function initGalleryZoom() {
  const config = window.AtheerConfig || {};
  if (config.galleryZoom === false) return;
  const gallery = document.querySelector("[data-gallery-zoom='1']");
  const image = document.querySelector("#gallery-main-image");
  if (!gallery || !image) return;
  let lastTap = 0;
  let scale = 1;
  image.addEventListener("dblclick", (event) => {
    event.preventDefault();
    scale = scale > 1 ? 1 : 2;
    image.style.transform = "scale(" + scale + ")";
  });
  gallery.addEventListener("touchend", (event) => {
    const now = Date.now();
    if (now - lastTap < 280) {
      scale = scale > 1 ? 1 : 2;
      image.style.transform = "scale(" + scale + ")";
    }
    lastTap = now;
  });
  let startDist = 0;
  gallery.addEventListener("touchstart", (event) => {
    if (event.touches.length === 2) {
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      startDist = Math.hypot(dx, dy);
    }
  }, { passive: true });
  gallery.addEventListener("touchmove", (event) => {
    if (event.touches.length !== 2 || !startDist) return;
    const dx = event.touches[0].clientX - event.touches[1].clientX;
    const dy = event.touches[0].clientY - event.touches[1].clientY;
    const next = Math.min(3, Math.max(1, scale * (Math.hypot(dx, dy) / startDist)));
    image.style.transform = "scale(" + next + ")";
  }, { passive: true });
  gallery.addEventListener("touchend", () => {
    const match = String(image.style.transform || "").match(/scale\(([\d.]+)\)/);
    scale = match ? Number(match[1]) : 1;
  });
}
