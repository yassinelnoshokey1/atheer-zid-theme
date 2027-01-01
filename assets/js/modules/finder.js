const STORE_KEY = "atheer_finder";

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function listFrom(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.results)) return payload.results;
  if (payload && Array.isArray(payload.products)) return payload.products;
  return [];
}

async function fetchProducts(params) {
  const query = new URLSearchParams(params);
  if (window.zid && window.zid.products && window.zid.products.list) {
    try {
      const payload = await window.zid.products.list(Object.fromEntries(query.entries()));
      const rows = listFrom(payload);
      if (rows.length) return rows;
    } catch (err) {
      /* same-origin fallback */
    }
  }
  const response = await fetch("/api/v1/products?" + query.toString(), {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) return [];
  return listFrom(await response.json());
}

function priceOf(product) {
  if (typeof product.sale_price === "number") return product.sale_price;
  if (typeof product.price === "number") return product.price;
  const raw = product.formatted_sale_price || product.formatted_price || "";
  const match = String(raw).replace(/[^\d.]/g, "");
  return match ? Number(match) : null;
}

function textOf(product) {
  const bits = [product.name, product.short_description, product.description];
  (product.options || []).forEach((option) => {
    bits.push(option.name);
    (option.choices || option.values || []).forEach((choice) => {
      bits.push(typeof choice === "string" ? choice : choice.name || choice.value || "");
    });
  });
  (product.variants || []).forEach((variant) => {
    bits.push(variant.name);
    (variant.attributes || []).forEach((attr) => bits.push(attr.value || attr.name || ""));
  });
  (product.attributes || []).forEach((attr) => bits.push(attr.value || attr.name || ""));
  return bits.filter(Boolean).join(" ").toLowerCase();
}

function keywordsOf(query) {
  const raw = String(query || "")
    .toLowerCase()
    .trim();
  if (!raw) return [];
  const parts = /[|,]/.test(raw) ? raw.split(/[|,]+/) : raw.split(/\s+/);
  const words = parts.map((part) => part.trim()).filter(Boolean);
  if (words.includes("أبيض") || words.includes("عاجي") || raw.includes("أوف وايت")) {
    ["أبيض", "ناصع", "أوف وايت", "عاجي"].forEach((word) => {
      if (!words.includes(word)) words.push(word);
    });
  }
  return words;
}

function queryMatches(product, query) {
  const words = keywordsOf(query);
  if (!words.length) return true;
  const haystack = textOf(product);
  return words.some((word) => {
    if (!haystack.includes(word)) return false;
    if (word === "فاتح" && haystack.includes("رمادي")) return false;
    return true;
  });
}

function scoreProduct(product, filters) {
  const queries = filters.queries || [];
  if (queries.length && !queries.every((query) => queryMatches(product, query))) return -1;
  let score = queries.length ? 3 : 0;
  if (filters.priceMin != null || filters.priceMax != null) {
    const price = priceOf(product);
    if (price != null) {
      if (filters.priceMin != null && price < filters.priceMin) return -1;
      if (filters.priceMax != null && price > filters.priceMax) return -1;
      score += 1;
    }
  }
  return score;
}

function viewAllHref(filters) {
  const params = new URLSearchParams();
  if (filters.categories[0]) params.set("categories", filters.categories[0]);
  if (filters.queries[0]) params.set("q", filters.queries[0]);
  if (filters.priceMin != null) params.set("price_min", String(filters.priceMin));
  if (filters.priceMax != null) params.set("price_max", String(filters.priceMax));
  const query = params.toString();
  return "/products" + (query ? "?" + query : "");
}

export function initProductFinder() {
  document.querySelectorAll("[data-finder-form]").forEach((form) => {
    if (form.dataset.finderReady === "1") return;
    form.dataset.finderReady = "1";
    const root = form.closest("[data-finder]") || form;
    const steps = root.querySelector("[data-finder-steps]");
    const results = form.querySelector("[data-finder-results]");
    const nextBtn = form.querySelector("[data-finder-next]");
    const backBtn = form.querySelector("[data-finder-back]");
    const skipBtn = form.querySelector("[data-finder-skip]");
    const submitBtn = form.querySelector("[data-finder-submit]");
    const restartBtn = form.querySelector("[data-finder-restart]");
    const questions = () => [...form.querySelectorAll("[data-finder-question]")];
    const answers = {};
    let index = 0;

    function visibleQuestions() {
      return questions().filter((question) => {
        const needQ = question.getAttribute("data-show-question");
        const needA = question.getAttribute("data-show-answer");
        if (!needQ || !needA) return true;
        const picked = answers[needQ] || [];
        return picked.some((item) => item.id === needA || item.label === needA);
      });
    }

    function paintSteps() {
      const visible = visibleQuestions();
      if (!steps) return;
      steps.innerHTML = visible
        .map((_, i) => `<span class="${i === index ? "is-active" : i < index ? "is-done" : ""}">${i + 1}</span>`)
        .join("");
    }

    function paint() {
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      root.classList.toggle("is-stepper", mobile);
      const visible = visibleQuestions();
      if (index >= visible.length) index = Math.max(0, visible.length - 1);
      questions().forEach((question) => {
        const shown = visible.includes(question);
        question.hidden = !shown;
        question.classList.toggle("is-current", shown && (!mobile || visible[index] === question));
      });
      const current = visible[index];
      const last = !mobile || index >= visible.length - 1;
      if (backBtn) backBtn.hidden = !mobile || index === 0;
      if (skipBtn) skipBtn.hidden = !mobile || !current || current.getAttribute("data-skippable") !== "true" || last;
      if (nextBtn) nextBtn.hidden = last;
      if (submitBtn) submitBtn.hidden = !last;
      if (steps) steps.hidden = !mobile;
      paintSteps();
    }

    function remember() {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(answers));
      } catch (err) {
        /* private mode */
      }
    }

    function restore() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
        Object.keys(saved).forEach((key) => {
          answers[key] = saved[key];
        });
      } catch (err) {
        /* ignore */
      }
      questions().forEach((question) => {
        const id = question.getAttribute("data-question-id");
        const picked = answers[id] || [];
        question.querySelectorAll(".finder-option").forEach((button) => {
          const on = picked.some((item) => item.id === button.getAttribute("data-answer-id"));
          button.classList.toggle("is-selected", on);
          button.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
    }

    form.addEventListener("click", (event) => {
      const option = event.target.closest(".finder-option");
      if (!option) return;
      const question = option.closest("[data-finder-question]");
      const id = question.getAttribute("data-question-id");
      const multi = question.getAttribute("data-select") === "multi";
      const item = {
        id: option.getAttribute("data-answer-id"),
        label: option.textContent.trim(),
        map: option.getAttribute("data-map") || "search",
        category: option.getAttribute("data-category") || "",
        brand: option.getAttribute("data-brand") || "",
        query: option.getAttribute("data-query") || "",
        priceMin: option.getAttribute("data-price-min") || "",
        priceMax: option.getAttribute("data-price-max") || "",
      };
      const current = answers[id] || [];
      if (multi) {
        const exists = current.some((entry) => entry.id === item.id);
        answers[id] = exists ? current.filter((entry) => entry.id !== item.id) : current.concat(item);
      } else {
        answers[id] = [item];
      }
      question.querySelectorAll(".finder-option").forEach((button) => {
        const on = (answers[id] || []).some((entry) => entry.id === button.getAttribute("data-answer-id"));
        button.classList.toggle("is-selected", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      });
      remember();
      paint();
    });

    nextBtn?.addEventListener("click", () => {
      const visible = visibleQuestions();
      const current = visible[index];
      if (current && current.getAttribute("data-skippable") !== "true" && !(answers[current.getAttribute("data-question-id")] || []).length) {
        return;
      }
      index = Math.min(index + 1, visible.length - 1);
      paint();
    });
    backBtn?.addEventListener("click", () => {
      index = Math.max(0, index - 1);
      paint();
    });
    skipBtn?.addEventListener("click", () => {
      const visible = visibleQuestions();
      const current = visible[index];
      if (current) answers[current.getAttribute("data-question-id")] = [];
      index = Math.min(index + 1, visibleQuestions().length - 1);
      remember();
      paint();
    });
    restartBtn?.addEventListener("click", () => {
      Object.keys(answers).forEach((key) => delete answers[key]);
      index = 0;
      form.querySelectorAll(".finder-option").forEach((button) => {
        button.classList.remove("is-selected");
        button.setAttribute("aria-pressed", "false");
      });
      if (results) {
        results.hidden = true;
        results.innerHTML = "";
      }
      if (restartBtn) restartBtn.hidden = true;
      try {
        localStorage.removeItem(STORE_KEY);
      } catch (err) {
        /* ignore */
      }
      paint();
    });

    function collect(dropCount) {
      const visible = visibleQuestions();
      const used = dropCount ? visible.slice(0, Math.max(0, visible.length - dropCount)) : visible;
      const filters = { categories: [], brands: [], queries: [], priceMin: null, priceMax: null };
      used.forEach((question) => {
        (answers[question.getAttribute("data-question-id")] || []).forEach((item) => {
          if (item.category) filters.categories.push(item.category);
          if (item.brand) filters.brands.push(item.brand);
          if (item.query) filters.queries.push(item.query);
          if (item.priceMin) filters.priceMin = Number(item.priceMin);
          if (item.priceMax) filters.priceMax = Number(item.priceMax);
        });
      });
      return filters;
    }

    async function load(filters) {
      const params = { page_size: "24" };
      if (filters.categories.length === 1) params.categories = filters.categories[0];
      if (filters.brands.length === 1) params.brand_id = filters.brands[0];
      if (filters.priceMin != null) params.price_min = String(filters.priceMin);
      if (filters.priceMax != null) params.price_max = String(filters.priceMax);
      let products = await fetchProducts(params);
      if (!products.length && filters.categories.length === 1) {
        products = await fetchProducts({ page_size: "48", categories: filters.categories[0] });
      }
      if (filters.categories.length > 1) {
        const groups = await Promise.all(filters.categories.map((id) => fetchProducts({ page_size: "24", categories: id })));
        const seen = new Set();
        products = groups.flat().filter((product) => {
          if (seen.has(product.id)) return false;
          seen.add(product.id);
          return true;
        });
      }
      return products
        .map((product) => ({ product, score: scoreProduct(product, filters) }))
        .filter((row) => row.score >= 0)
        .sort((a, b) => b.score - a.score)
        .map((row) => row.product);
    }

    async function showResults() {
      if (!results) return;
      results.hidden = false;
      results.textContent = form.getAttribute("data-loading") || "";
      let filters = collect(0);
      let products = await load(filters);
      let relaxed = false;
      let drop = 1;
      while (!products.length && drop < visibleQuestions().length) {
        const next = collect(drop);
        if ((filters.queries || []).length && (next.queries || []).length < (filters.queries || []).length) break;
        filters = next;
        products = await load(filters);
        relaxed = true;
        drop += 1;
      }
      const render = window.atheerRenderProductCard;
      if (!products.length) {
        results.innerHTML = `<p>${escapeHtml(form.getAttribute("data-none") || "")}</p>`;
      } else {
        const cards = products
          .slice(0, 8)
          .map((product) => (render ? render(product, form) : `<a href="${escapeHtml(product.html_url || "#")}">${escapeHtml(product.name || "")}</a>`))
          .join("");
        results.innerHTML =
          (relaxed ? `<p>${escapeHtml(form.getAttribute("data-empty") || "")}</p>` : "") +
          `<div class="product-grid">${cards}</div>` +
          `<p><a class="btn btn-outline" href="${escapeHtml(viewAllHref(filters))}">${escapeHtml(form.getAttribute("data-label-all") || "")}</a></p>`;
        if (window.atheerPlaceCardIcons) window.atheerPlaceCardIcons();
      }
      if (restartBtn) restartBtn.hidden = false;
      results.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showResults();
    });
    submitBtn?.addEventListener("click", () => showResults());
    window.addEventListener("resize", paint);
    restore();
    paint();
  });
}
