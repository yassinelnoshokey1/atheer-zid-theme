const COMPARE_KEY = "atheer_compare";

function readCompare() {
  try { return JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]"); } catch (err) { return []; }
}

function writeCompare(list) {
  localStorage.setItem(COMPARE_KEY, JSON.stringify(list.slice(0, 4)));
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderCompareBar() {
  const bar = document.querySelector("[data-compare-bar]");
  if (!bar) return;
  const list = readCompare();
  bar.hidden = list.length === 0;
  const count = bar.querySelector("[data-compare-count]");
  if (count) count.textContent = String(list.length);
}

function openCompare() {
  const list = readCompare();
  const body = list.map((item) => `<article class="stat-card"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.price)}</span><a href="${escapeHtml(item.url || "#")}">${escapeHtml(item.name)}</a></article>`).join("");
  const modal = document.getElementById("quick-view");
  const mount = document.querySelector("[data-quick-view-body]");
  if (!modal || !mount) return;
  mount.innerHTML = `<div class="note-compare__grid">${body}</div>`;
  if (window.atheerCloseLayers) window.atheerCloseLayers();
  modal.hidden = false;
  modal.classList.add("is-open");
}

async function addBundle() {
  const boxes = Array.from(document.querySelectorAll("[data-fbt-item]:checked"));
  if (!boxes.length || !window.zid || !window.zid.cart) return;
  for (const box of boxes) {
    await window.zid.cart.addProduct({ product_id: box.value, quantity: 1 }, { showErrorNotification: true });
  }
  await window.zid.cart.get();
}

export function initCommerce() {
  const age = document.querySelector("[data-age-gate]");
  if (age && localStorage.getItem("atheer_age_ok") !== "1") age.hidden = false;
  age?.querySelector("[data-age-yes]")?.addEventListener("click", () => {
    localStorage.setItem("atheer_age_ok", "1");
    age.hidden = true;
  });
  age?.querySelector("[data-age-no]")?.addEventListener("click", () => {
    const note = age.querySelector("[data-age-denied]");
    if (note) note.hidden = false;
  });

  const cookie = document.querySelector("[data-cookie-bar]");
  if (cookie && localStorage.getItem("atheer_cookie_ok") !== "1") cookie.hidden = false;
  cookie?.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
    localStorage.setItem("atheer_cookie_ok", "1");
    cookie.hidden = true;
  });

  document.querySelectorAll("[data-sale-countdown]").forEach((node) => {
    const ends = Date.parse(node.getAttribute("data-ends") || "");
    if (!ends) return;
    const tick = () => {
      const left = ends - Date.now();
      if (left <= 0) {
        node.hidden = true;
        return;
      }
      const hours = Math.floor(left / 36e5);
      const mins = Math.floor((left % 36e5) / 6e4);
      const label = node.getAttribute("data-label") || "";
      node.textContent = `${label} ${hours}h ${mins}m`.trim();
    };
    tick();
    window.setInterval(tick, 30000);
  });

  const announce = document.querySelector("[data-announcement-bar]");
  if (announce) {
    const start = Date.parse(announce.getAttribute("data-ab-start") || "");
    const end = Date.parse(announce.getAttribute("data-ab-end") || "");
    const now = Date.now();
    if ((start && now < start) || (end && now > end)) announce.hidden = true;
  }

  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-compare-add]");
    if (add) {
      event.preventDefault();
      const id = add.getAttribute("data-compare-add");
      const list = readCompare().filter((item) => item.id !== id);
      list.push({
        id,
        name: add.getAttribute("data-compare-name"),
        price: add.getAttribute("data-compare-price"),
        url: add.getAttribute("data-compare-url"),
      });
      writeCompare(list);
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-clear]")) {
      writeCompare([]);
      renderCompareBar();
    }
    if (event.target.closest("[data-compare-open]")) openCompare();
    if (event.target.closest("[data-fbt-add]")) {
      event.preventDefault();
      addBundle();
    }
  });
  renderCompareBar();

  const exitPopup = document.getElementById("exit-popup");
  if (exitPopup && sessionStorage.getItem("atheer_exit_closed") !== "1") {
    document.addEventListener("mouseout", (event) => {
      if (event.clientY > 0 || sessionStorage.getItem("atheer_exit_closed") === "1") return;
      if (window.atheerCloseLayers) window.atheerCloseLayers();
      exitPopup.hidden = false;
      exitPopup.classList.add("is-open");
    });
    exitPopup.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-layer]")) sessionStorage.setItem("atheer_exit_closed", "1");
    });
  }
}
