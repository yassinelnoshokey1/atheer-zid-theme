const STORAGE_KEY = "atheer_theme";

export function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function applyTheme(mode) {
  const next = mode === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  document.documentElement.style.colorScheme = next;
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    button.setAttribute("aria-label", next === "dark" ? button.dataset.labelLight : button.dataset.labelDark);
  });
}

export function initThemeMode() {
  if (initThemeMode.started) return;
  initThemeMode.started = true;
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme-toggle]");
    if (!button) return;
    const next = currentTheme() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (err) {
      /* private mode */
    }
    applyTheme(next);
  });
  applyTheme(currentTheme());
}
