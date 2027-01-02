(function () {
  "use strict";

  if (window.__atheerThemeBound) return;
  window.__atheerThemeBound = true;

  var cfg = window.AtheerConfig || {};
  var i18n = cfg.i18n || {};
  var lastFocus = null;
  var openLayer = null;
  var closeTimer = null;

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function announce(msg) {
    var live = $("#atheer-live");
    if (live) live.textContent = msg || "";
  }

  function reduceMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function toast(msg) {
    var el = $("#atheer-toast");
    if (!el) return;
    el.hidden = false;
    el.textContent = msg;
    announce(msg);
    requestAnimationFrame(function () {
      el.classList.add("is-visible");
    });
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      el.classList.remove("is-visible");
      setTimeout(
        function () {
          el.hidden = true;
        },
        reduceMotion() ? 0 : 220,
      );
    }, 2600);
  }

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    var nodes = $all(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      container,
    ).filter(function (n) {
      return n.offsetParent !== null;
    });
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function closeLayers() {
    if (closeTimer) clearTimeout(closeTimer);
    $all("[data-layer]").forEach(function (el) {
      el.classList.remove("is-open");
    });
    var overlay = $("#atheer-overlay");
    if (overlay) overlay.classList.remove("is-open");
    document.body.style.overflow = "";
    document.body.classList.remove("cart-drawer-open");
    if (openLayer) {
      var trigger = document.querySelector('[aria-controls="' + openLayer + '"]');
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    }
    var finish = function () {
      $all("[data-layer]").forEach(function (el) {
        if (!el.classList.contains("is-open")) el.hidden = true;
      });
      if (overlay && !overlay.classList.contains("is-open")) overlay.hidden = true;
    };
    if (reduceMotion()) finish();
    else closeTimer = setTimeout(finish, 280);
    openLayer = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openLayerById(id) {
    var layer = document.getElementById(id);
    if (!layer) return;
    if (closeTimer) clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    $all("[data-layer]").forEach(function (el) {
      el.classList.remove("is-open");
      el.hidden = true;
    });
    var overlay = $("#atheer-overlay");
    if (overlay) {
      overlay.hidden = false;
      overlay.classList.remove("is-open");
    }
    layer.hidden = false;
    document.body.style.overflow = "hidden";
    openLayer = id;
    var trigger = document.querySelector('[aria-controls="' + id + '"]');
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () {
      layer.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
    });
    var focusable = layer.querySelector("button, a, input");
    if (focusable) focusable.focus();
    if (id === "cart-drawer") {
      var toastEl = $("#atheer-toast");
      if (toastEl) {
        toastEl.classList.remove("is-visible");
        toastEl.hidden = true;
      }
      document.body.classList.add("cart-drawer-open");
      var footer = layer.querySelector(".drawer-footer");
      if (footer) document.body.style.setProperty("--cart-footer-h", footer.offsetHeight + "px");
      refreshCartDrawer();
    }
  }

  window.atheerCloseLayers = closeLayers;
  window.atheerOpenLayer = openLayerById;

  var overlayPointer = false;
  document.addEventListener(
    "pointerdown",
    function (e) {
      overlayPointer = e.target && e.target.id === "atheer-overlay";
    },
    true,
  );

  document.addEventListener("click", function (e) {
    var openBtn = e.target.closest("[data-open-layer]");
    if (openBtn) {
      e.preventDefault();
      openLayerById(openBtn.getAttribute("data-open-layer"));
    }
    if (e.target.closest("[data-close-layer]")) {
      closeLayers();
      return;
    }
    if (e.target.id === "atheer-overlay" && overlayPointer) {
      closeLayers();
      return;
    }
    var layer = e.target.closest("[data-layer]");
    if (layer && e.target === layer && (layer.classList.contains("modal") || layer.classList.contains("search-veil"))) {
      closeLayers();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLayers();
    if (openLayer) {
      var layer = document.getElementById(openLayer);
      if (layer) trapFocus(layer, e);
    }
  });

  /* Hero slider */
  function stampImageSize(img) {
    if (!img || (img.getAttribute("width") && img.getAttribute("height"))) return;
    var zid = (img.getAttribute("alt") || "") === "زد" || /media\.zid\.store\/b6aca386/.test(img.getAttribute("src") || "");
    if (!zid && !img.naturalWidth) {
      img.addEventListener("load", function () { stampImageSize(img); }, { once: true });
      return;
    }
    img.setAttribute("width", zid ? "62" : String(img.naturalWidth));
    img.setAttribute("height", zid ? "26" : String(img.naturalHeight));
  }

  function watchImageSizes() {
    $all("img").forEach(stampImageSize);
    if (!("MutationObserver" in window)) return;
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeName === "IMG") stampImageSize(node);
          else if (node.querySelectorAll) node.querySelectorAll("img").forEach(stampImageSize);
          if (node.nodeName === "IFRAME") deferFrame(node);
          else if (node.querySelectorAll) node.querySelectorAll("iframe").forEach(deferFrame);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  function deferFrame(frame) {
    if (!frame || frame.dataset.atheerFrame === "1") return;
    var top = frame.getBoundingClientRect().top;
    if (top > window.innerHeight) {
      frame.loading = "lazy";
      return;
    }
    frame.dataset.atheerFrame = "1";
    frame.loading = "lazy";
    var src = frame.getAttribute("src");
    if (!src) return;
    frame.removeAttribute("src");
    window.addEventListener("load", function () {
      frame.setAttribute("src", src);
    }, { once: true });
  }

  function initHero() {
    var root = $("[data-hero]");
    if (!root) return;
    root.classList.add("is-ready");
    var slides = $all("[data-hero-slide]", root);
    var dots = $all("[data-hero-dot]", root);
    if (slides.length < 2) return;
    var index = 0;
    var timer;
    function show(i) {
      var next = (i + slides.length) % slides.length;
      if (next === index && slides[index].classList.contains("is-active")) return;
      var outgoing = slides[index];
      index = next;
      slides.forEach(function (s) {
        s.classList.remove("is-leaving");
      });
      if (outgoing && outgoing !== slides[index]) outgoing.classList.add("is-leaving");
      slides.forEach(function (s, n) {
        s.classList.toggle("is-active", n === index);
      });
      window.setTimeout(function () {
        slides.forEach(function (s) {
          s.classList.remove("is-leaving");
        });
      }, 480);
      dots.forEach(function (d, n) {
        d.setAttribute("aria-current", n === index ? "true" : "false");
      });
      var sliderBar = root.querySelector("[data-slider-progress] span");
      if (sliderBar) sliderBar.style.setProperty("--progress", String((index + 1) / slides.length));
    }
    function play() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (document.hidden) return;
      stop();
      timer = setInterval(function () {
        show(index + 1);
      }, 6000);
    }
    function stop() {
      if (timer) clearInterval(timer);
    }
    dots.forEach(function (d, n) {
      d.addEventListener("click", function () {
        show(n);
        play();
      });
    });
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      root.addEventListener("mouseenter", stop);
      root.addEventListener("mouseleave", play);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else play();
    });
    show(0);
    var start = function () { play(); };
    if (document.readyState === "complete") window.setTimeout(start, 1200);
    else window.addEventListener("load", function () { window.setTimeout(start, 1200); }, { once: true });
    root.addEventListener("pointerdown", start, { once: true });
  }

  /* FAQ */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-faq-btn]");
    if (!btn) return;
    var expanded = btn.getAttribute("aria-expanded") === "true";
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", expanded ? "false" : "true");
    if (panel) {
      panel.hidden = expanded;
      if (!expanded) {
        panel.style.opacity = "0";
        panel.style.transform = "translateY(-4px)";
        requestAnimationFrame(function () {
          panel.style.opacity = "1";
          panel.style.transform = "none";
        });
      }
    }
  });

  var faqSearch = $("[data-faq-search]");
  if (faqSearch) {
    faqSearch.addEventListener("input", function () {
      var q = faqSearch.value.trim().toLowerCase();
      var visible = 0;
      $all("[data-faq-item]").forEach(function (item) {
        var match = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
        item.hidden = !match;
        if (match) visible += 1;
      });
      var empty = $("[data-faq-empty]");
      if (empty) empty.hidden = visible > 0;
    });
  }

  /* Tabs */
  document.addEventListener("click", function (e) {
    var choice = e.target.closest("[data-option-choice], [data-qv-option]");
    if (choice) {
      if (choice.disabled || choice.getAttribute("aria-disabled") === "true") return;
      var group = choice.parentElement;
      if (group) {
        $all("[data-option-choice], [data-qv-option]", group).forEach(function (btn) {
          btn.setAttribute("aria-pressed", btn === choice ? "true" : "false");
        });
      }
      syncVariantSelection(choice.closest("#quick-view") || choice.closest("#product-form") || document);
    }
    var tab = e.target.closest("[data-tab]");
    if (!tab) return;
    var list = tab.closest("[data-tabs]");
    if (!list) return;
    $all("[data-tab]", list).forEach(function (t) {
      t.setAttribute("aria-selected", "false");
    });
    tab.setAttribute("aria-selected", "true");
    $all("[data-tab-panel]", list).forEach(function (p) {
      p.hidden = p.id !== tab.getAttribute("aria-controls");
    });
  });

  /* Qty */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-qty]");
    if (!btn) return;
    var wrap = btn.closest(".qty");
    var input = wrap && wrap.querySelector("input");
    if (!input) return;
    var max = parseInt(input.getAttribute("max") || "99", 10) || 99;
    var next = parseInt(input.value || "1", 10) + (btn.getAttribute("data-qty") === "plus" ? 1 : -1);
    if (next > max) {
      toast(i18n.qtyClamped || "Only the available quantity can be added");
      next = max;
    }
    input.value = Math.max(1, Math.min(max, next));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    if (window.productObj && window.productObj.selected_product) {
      window.productObj.selected_product.selected_quantity = parseInt(input.value, 10);
    }
  });

  document.addEventListener("change", function (e) {
    var input = e.target;
    if (!input || (input.id !== "product-quantity" && !input.hasAttribute("data-qv-qty"))) return;
    var max = parseInt(input.getAttribute("max") || "99", 10) || 99;
    var next = parseInt(input.value || "1", 10) || 1;
    if (next > max) {
      input.value = String(max);
      toast(i18n.qtyClamped || "Only the available quantity can be added");
    }
  });

  /* Grid / list */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-view]");
    if (!btn) return;
    var grid = $("[data-product-grid]");
    if (!grid) return;
    grid.setAttribute("data-view", btn.getAttribute("data-view"));
    $all("[data-view]").forEach(function (b) {
      b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    });
  });

  /* Copy */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var value = btn.getAttribute("data-copy");
    if (!value || !navigator.clipboard) return;
    navigator.clipboard.writeText(value).then(function () {
      toast(i18n.copied || "Copied");
    });
  });

  function sdkReady() {
    return window.zid && window.zid.cart;
  }

  function checkoutHref() {
    var configured = window.AtheerConfig && window.AtheerConfig.checkoutUrl;
    if (configured) return configured;
    var lang = (cfg.lang || document.documentElement.lang || "ar").toLowerCase();
    var country = String(cfg.country || window.customer_country_code || "sa").toLowerCase();
    if (!country) return "/checkout";
    return "/locales/" + lang + "-" + country + "?redirect_to=/checkout";
  }

  function guardCheckoutLinks() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[data-checkout-link], a.btn");
      if (!link) return;
      var label = (link.textContent || "").replace(/\s+/g, " ").trim();
      var checkoutLabel = link.hasAttribute("data-checkout-link") || label === "إتمام الطلب" || label === "Checkout";
      if (!checkoutLabel) return;
      var href = (link.getAttribute("href") || "").trim();
      if (href && href !== "#") return;
      event.preventDefault();
      window.location.href = (window.AtheerConfig && window.AtheerConfig.checkoutUrl) || "/checkout";
    });
  }

  function isCrossOriginRefusal(err) {
    var status = err && (err.status || err.statusCode || (err.response && err.response.status));
    var text = String((err && (err.message || err.statusText || err)) || "");
    return status === 403 || /cross-origin request refused/i.test(text);
  }

  function toastWriteError(err) {
    if (isCrossOriginRefusal(err)) {
      toast(i18n.crossOriginRefused || "This action was refused because it did not come from this store.");
      return true;
    }
    return false;
  }

  function sameOriginUrl(raw) {
    if (!raw) return "";
    try {
      var url = new URL(raw, window.location.origin);
      if (url.origin !== window.location.origin) return "";
      return url.pathname + url.search;
    } catch (err) {
      return "";
    }
  }

  window.atheerToastWriteError = toastWriteError;

  function updateCartBadge(count) {
    $all("[data-cart-badge]").forEach(function (el) {
      el.textContent = String(count || 0);
      el.hidden = !count;
    });
  }

  async function refreshCartCount() {
    if (!sdkReady()) return;
    try {
      var cart = await window.zid.cart.get();
      updateCartBadge(cart.products_count || (cart.products && cart.products.length) || 0);
      renderShipping(cart);
      document.dispatchEvent(new CustomEvent("atheer:cart-updated", { detail: cart }));
      return cart;
    } catch (err) {
      return null;
    }
  }

  function currencyLabel() {
    return (cfg.currency && (cfg.currency.symbol || cfg.currency.code)) || "";
  }

  function money(item) {
    if (!item) return "";
    if (item.formatted_sale_price) return item.formatted_sale_price;
    if (item.formatted_price) return item.formatted_price;
    if (item.price_string) return item.price_string;
    if (item.value_string) return item.value_string;
    if (item.price == null || item.price === "") return "";
    var label = currencyLabel();
    return label ? String(item.price) + " " + label : String(item.price);
  }

  function priceHtml(text) {
    var raw = String(text == null ? "" : text);
    if (!raw) return "";
    return '<span class="price-keep"><bdi>' + escapeHtml(raw) + "</bdi></span>";
  }

  function wrapPrices(root) {
    if (!root || wrapPrices.busy) return;
    wrapPrices.busy = true;
    try {
      var labels = ["﷼", "ريال"];
      var symbol = currencyLabel();
      var code = (cfg.currency && cfg.currency.code) || "";
      if (symbol) labels.push(symbol);
      if (code && labels.indexOf(code) === -1) labels.push(code);
      var currency = "(?:" + labels.map(function (label) {
        return String(label).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join("|") + ")";
      var number = "[0-9\\u0660-\\u0669\\u06F0-\\u06F9]+(?:[.,\\u066B\\u066C][0-9\\u0660-\\u0669\\u06F0-\\u06F9]+)*";
      var chunk = new RegExp("(?:" + currency + "\\s*" + number + "|" + number + "\\s*" + currency + ")", "gi");
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          var value = node.nodeValue || "";
          chunk.lastIndex = 0;
          if (!chunk.test(value)) return NodeFilter.FILTER_REJECT;
          chunk.lastIndex = 0;
          var parent = node.parentElement;
          if (!parent || parent.closest("script,style,textarea,noscript,.price-keep")) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var text = node.nodeValue || "";
        var frag = document.createDocumentFragment();
        var last = 0;
        chunk.lastIndex = 0;
        text.replace(chunk, function (match, offset) {
          if (offset > last) frag.appendChild(document.createTextNode(text.slice(last, offset)));
          var keep = document.createElement("span");
          keep.className = "price-keep";
          var bdi = document.createElement("bdi");
          bdi.textContent = match;
          keep.appendChild(bdi);
          frag.appendChild(keep);
          last = offset + match.length;
          return match;
        });
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
      });
      $all(".price, .price-old", root === document.body ? document : root).forEach(function (el) {
        if (el.querySelector(".price-keep") || !el.textContent.trim()) return;
        if (el.children.length) return;
        el.innerHTML = priceHtml(el.textContent.trim());
      });
    } finally {
      wrapPrices.busy = false;
    }
  }

  function remainingAmount(cond) {
    if (!cond) return "";
    var text = cond.remaining_string || cond.formatted_remaining || "";
    if (!text && cond.remaining != null && cond.remaining !== "") text = String(cond.remaining);
    if (!text) return "";
    var label = currencyLabel();
    if (label && text.indexOf(label) === -1) return text + " " + label;
    return text;
  }

  function parseMoney(value) {
    if (value == null || value === "") return null;
    if (typeof value === "number") return isFinite(value) ? value : null;
    if (typeof value === "object") {
      return parseMoney(
        value.value != null
          ? value.value
          : value.amount != null
            ? value.amount
            : value.total != null
              ? value.total
              : value.products_subtotal != null
                ? value.products_subtotal
                : value.value_string || value.formatted || value.price_string,
      );
    }
    var text = String(value)
      .replace(/[٠-٩]/g, function (digit) {
        return String("٠١٢٣٤٥٦٧٨٩".indexOf(digit));
      })
      .replace(/٫/g, ".")
      .replace(/٬/g, "")
      .replace(/[^\d.,-]/g, "");
    if (text.indexOf(",") !== -1 && text.indexOf(".") !== -1) {
      if (text.lastIndexOf(",") > text.lastIndexOf(".")) text = text.replace(/\./g, "").replace(",", ".");
      else text = text.replace(/,/g, "");
    } else if (text.indexOf(",") !== -1) {
      var parts = text.split(",");
      text = parts.length === 2 && parts[1].length <= 2 ? parts[0] + "." + parts[1] : text.replace(/,/g, "");
    }
    if (!text || text === "-" || text === ".") return null;
    var amount = Number(text);
    return isFinite(amount) ? amount : null;
  }

  function productLineTotal(product) {
    if (!product) return 0;
    var qty = parseMoney(product.quantity) || 1;
    var unit =
      parseMoney(product.sale_price) ||
      parseMoney(product.price) ||
      parseMoney(product.net_price) ||
      parseMoney(product.price_string) ||
      parseMoney(product.formatted_sale_price) ||
      parseMoney(product.formatted_price) ||
      0;
    var line = parseMoney(product.total) || parseMoney(product.total_string) || unit * qty;
    return line || 0;
  }

  function cartSubtotal(cart) {
    if (!cart) return 0;
    var products = cart.products || [];
    var productSum = products.reduce(function (sum, product) {
      return sum + productLineTotal(product);
    }, 0);
    var cond = cart.free_shipping_rule && cart.free_shipping_rule.subtotal_condition;
    var totals = cart.totals || [];
    var lastTotal = totals.length ? totals[totals.length - 1] : null;
    var candidates = [
      cart.products_subtotal,
      cond && cond.products_subtotal,
      cond && cond.cart_total,
      cart.cart_total,
      cart.total_value,
      cart.total,
      lastTotal,
    ];
    var amount = null;
    for (var i = 0; i < candidates.length; i += 1) {
      var parsed = parseMoney(candidates[i]);
      if (parsed != null && parsed > 0) {
        amount = parsed;
        break;
      }
    }
    if (amount == null) amount = productSum;
    if (productSum > 0 && amount > productSum * 20) amount = amount / 100;
    if ((!amount || amount <= 0) && productSum > 0) amount = productSum;
    return amount || 0;
  }

  function shippingThreshold(box, cart) {
    var cond = cart && cart.free_shipping_rule && cart.free_shipping_rule.subtotal_condition;
    var fromRule = parseMoney(cond && (cond.min != null ? cond.min : cond.min_string));
    if (fromRule && fromRule > 0) {
      if (fromRule >= 10000 && fromRule % 1 === 0) fromRule = fromRule / 100;
      return fromRule;
    }
    var fromBox = parseMoney(box && box.getAttribute("data-threshold"));
    if (fromBox && fromBox > 0) return fromBox;
    return 0;
  }

  function formatAmount(amount) {
    var label = currencyLabel();
    var text = (Math.round(amount * 100) / 100).toFixed(amount % 1 ? 2 : 0);
    return label ? text + " " + label : text;
  }

  function mediaUrl(value) {
    if (!value) return "";
    if (typeof value === "string") {
      var text = value.trim();
      return !text || text === "[object Object]" ? "" : text;
    }
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i += 1) {
        var nested = mediaUrl(value[i]);
        if (nested) return nested;
      }
      return "";
    }
    if (typeof value !== "object") return "";
    var thumbs = mediaUrl(value.thumbs);
    if (thumbs) return thumbs;
    var sized =
      value.thumbnail ||
      value.small ||
      value.medium ||
      value.large ||
      value.full_size ||
      value.fullSize ||
      value.origin ||
      value.url ||
      value.src ||
      "";
    if (typeof sized === "string" && sized.trim() && sized.trim() !== "[object Object]") return sized.trim();
    return mediaUrl(value.image) || mediaUrl(value.main_image) || "";
  }

  function cartItemImage(item) {
    if (!item) return "";
    return mediaUrl(item.images) || mediaUrl(item.image) || mediaUrl(item.main_image) || mediaUrl(item.thumbnail) || "";
  }

  function hyphenateId(id) {
    var raw = String(id || "").replace(/-/g, "");
    if (!/^[0-9a-f]{32}$/i.test(raw)) return String(id || "");
    return (
      raw.slice(0, 8) + "-" + raw.slice(8, 12) + "-" + raw.slice(12, 16) + "-" + raw.slice(16, 20) + "-" + raw.slice(20)
    );
  }

  async function productMainImage(item) {
    if (!item) return "";
    var ids = [];
    [item.parent_id, item.product_id, item.id].forEach(function (id) {
      if (!id) return;
      var text = String(id);
      if (ids.indexOf(text) === -1) ids.push(text);
      var hyphenated = hyphenateId(text);
      if (hyphenated && ids.indexOf(hyphenated) === -1) ids.push(hyphenated);
    });
    for (var i = 0; i < ids.length; i += 1) {
      try {
        var response = await fetch("/api/v1/products/" + encodeURIComponent(ids[i]), {
          headers: { Accept: "application/json" },
        });
        if (!response.ok) continue;
        var payload = await response.json();
        var product = payload.product || payload;
        var url = mediaUrl(product.main_image) || mediaUrl(product.images) || mediaUrl(product.image) || "";
        if (url) return url;
      } catch (err) {
        /* try the next id */
      }
    }
    return "";
  }

  function selectedProductIds(raw) {
    var text = String(raw || "");
    var uuids = text.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi);
    if (uuids && uuids.length) return uuids;
    return text
      .split(",")
      .map(function (id) {
        return id.trim();
      })
      .filter(function (id) {
        return /^[A-Za-z0-9_-]+$/.test(id);
      });
  }

  async function renderCartItems(cart, target) {
    if (!target) return;
    var products = (cart && cart.products) || [];
    if (!products.length) {
      target.innerHTML = '<div class="empty-state"><p>' + (i18n.emptyCart || "Your cart is empty") + "</p></div>";
      return;
    }
    var placeholder = target.getAttribute("data-placeholder") || "";
    var rows = await Promise.all(
      products.map(async function (item) {
        var img = cartItemImage(item) || (await productMainImage(item)) || placeholder;
        var name = escapeHtml(item.name || "");
        return (
          '<article class="cart-item" data-cart-item="' +
          escapeHtml(item.id) +
          '">' +
          (img ? '<img src="' + escapeHtml(img) + '" alt="' + name + '" width="88" height="88">' : "<div></div>") +
          "<div><strong>" +
          name +
          "</strong><div class='price'>" +
          priceHtml(money(item)) +
          "</div>" +
          '<div class="qty" data-cart-qty="' +
          escapeHtml(item.id) +
          '">' +
          '<button type="button" data-cart-minus="' +
          escapeHtml(item.id) +
          '" aria-label="' +
          escapeHtml(i18n.decrease || "Decrease") +
          '">−</button>' +
          "<span>" +
          escapeHtml(item.quantity || 1) +
          "</span>" +
          '<button type="button" data-cart-plus="' +
          escapeHtml(item.id) +
          '" aria-label="' +
          escapeHtml(i18n.increase || "Increase") +
          '">+</button>' +
          "</div></div>" +
          '<button type="button" class="icon-btn" data-cart-remove="' +
          escapeHtml(item.id) +
          '" aria-label="' +
          escapeHtml(i18n.remove || "Remove") +
          '">×</button>' +
          "</article>"
        );
      }),
    );
    target.innerHTML = rows.join("");
  }

  function renderShipping(cart) {
    var boxes = $all("[data-free-shipping]");
    if (!boxes.length || !cart) return;
    var count = cart.products_count || (cart.products && cart.products.length) || 0;
    var subtotal = cartSubtotal(cart);
    boxes.forEach(function (box) {
      var shipBar = box.closest("[data-header-shipping]");
      box.setAttribute("data-cart-count", String(count));
      var msg = box.querySelector("[data-free-shipping-message]");
      if (count < 1) {
        box.hidden = true;
        if (shipBar) shipBar.hidden = true;
        if (msg) {
          msg.hidden = true;
          msg.textContent = "";
        }
        return;
      }
      box.hidden = false;
      if (shipBar) shipBar.hidden = false;
      if (msg) msg.hidden = false;
      var track = box.querySelector("[data-free-shipping-track]") || box.querySelector(".progress-bar");
      var bar = box.querySelector("[data-free-shipping-bar]");
      var showProgress = box.getAttribute("data-show-progress") === "1";
      var threshold = shippingThreshold(box, cart);
      if (!threshold) {
        box.hidden = true;
        if (shipBar) shipBar.hidden = true;
        if (msg) {
          msg.hidden = true;
          msg.textContent = "";
        }
        return;
      }
      var unlocked = count > 0 && subtotal + 0.001 >= threshold;
      var remaining = Math.max(0, threshold - subtotal);
      var pct = threshold > 0 ? Math.max(0, Math.min(100, (subtotal / threshold) * 100)) : 0;
      if (msg) {
        if (unlocked) {
          msg.textContent = i18n.freeShippingUnlocked || msg.textContent;
        } else if (count < 1) {
          if (i18n.freeShippingOver) {
            msg.textContent = i18n.freeShippingOver + " " + formatAmount(threshold);
            wrapPrices(msg);
          }
        } else {
          msg.textContent =
            (i18n.freeShippingRemaining || "Add more for free shipping") + " " + formatAmount(remaining);
          wrapPrices(msg);
        }
      }
      if (track) track.hidden = !showProgress || count < 1;
      if (bar && showProgress) bar.style.setProperty("--progress", String(pct / 100));
    });
  }

  async function hydrateCartPageImages() {
    var rows = $all(".cart-layout .cart-item");
    if (!rows.length) return;
    await Promise.all(
      rows.map(async function (row) {
        var img = row.querySelector("img");
        if (!img) return;
        var src = img.getAttribute("src") || "";
        if (src && src.indexOf("placeholder-product") === -1 && src !== "[object Object]") return;
        var url = await productMainImage({
          product_id: row.getAttribute("data-product-id"),
          parent_id: row.getAttribute("data-parent-id"),
          id: row.getAttribute("data-cart-item"),
        });
        if (url) img.setAttribute("src", url);
      }),
    );
  }

  async function refreshCartDrawer() {
    if (!sdkReady()) return;
    var drawerItems = $("[data-cart-drawer-items]");
    if (drawerItems && drawerItems.getAttribute("data-cart-pending") === "1") {
      drawerItems.setAttribute("aria-busy", "true");
      drawerItems.innerHTML = '<div class="skeleton-block" aria-hidden="true"></div><div class="skeleton-block" aria-hidden="true"></div>';
    }
    try {
      var cart = await window.zid.cart.get();
      if (window.zidTracking && window.zidTracking.sendGaCartDetailViewedEvent) {
        window.zidTracking.sendGaCartDetailViewedEvent({ cart: cart });
      }
      await renderCartItems(cart, $("[data-cart-drawer-items]"));
      if (drawerItems) {
        drawerItems.removeAttribute("data-cart-pending");
        drawerItems.removeAttribute("aria-busy");
      }
      renderShipping(cart);
      updateCartBadge(cart.products_count || 0);
      var total = $("[data-cart-drawer-total]");
      if (total) {
        var totals = cart.totals || [];
        var last = totals[totals.length - 1];
        total.textContent = "";
        var amount = document.createElement("bdi");
        amount.dir = "ltr";
        amount.textContent = last ? last.value_string : "";
        amount.className = "price-keep";
        total.appendChild(amount);
      }
      wrapPrices(document.body);
      if (window.atheerFillCartUpsell) window.atheerFillCartUpsell();
    } catch (err) {
      /* SDK handles errors */
    }
  }

  function cartErrorText(err) {
    if (!err) return "";
    if (typeof err === "string") return err;
    return (
      err.message ||
      err.msg ||
      err.error ||
      (err.data && (err.data.message || err.data.detail || err.data.error)) ||
      (err.response && err.response.message) ||
      ""
    );
  }

  function variantStock(variant) {
    if (!variant) return 0;
    if (variant.is_infinite) return 99;
    if (typeof variant.quantity === "number") return Math.max(0, variant.quantity);
    if (variant.stocks && variant.stocks[0] && typeof variant.stocks[0].available_quantity === "number") {
      return Math.max(0, variant.stocks[0].available_quantity);
    }
    return variant.in_stock === false ? 0 : 1;
  }

  function variantValues(variant) {
    return (variant && variant.attributes ? variant.attributes : []).map(function (attr) {
      return String(attr.value || attr.name || "");
    });
  }

  function productNeedsChoice(product) {
    if (!product) return false;
    if (product.has_options || product.has_fields || product.product_class === "dynamic_bundle" || product.structure === "parent") return true;
    if (product.options && product.options.length) return true;
    if (product.variants && product.variants.length > 1) return true;
    if (product.custom_option_fields && product.custom_option_fields.length) return true;
    if (product.custom_user_input_fields && product.custom_user_input_fields.length) return true;
    if (product.custom_input_fields && product.custom_input_fields.length) return true;
    return false;
  }

  function inStockVariants(product) {
    return ((product && product.variants) || []).filter(function (variant) {
      return variant && variant.in_stock !== false && variantStock(variant) > 0;
    });
  }

  function matchVariant(product, selectedValues) {
    var variants = (product && product.variants) || [];
    if (!variants.length) return null;
    var wanted = (selectedValues || []).filter(Boolean).map(String);
    if (wanted.length) {
      var exact = variants.find(function (variant) {
        var values = variantValues(variant);
        return wanted.every(function (value) {
          return values.indexOf(value) !== -1;
        });
      });
      if (exact) return exact;
    }
    var stocked = inStockVariants(product);
    if (stocked.length === 1) return stocked[0];
    var selectedId = product.selected_variant && product.selected_variant.id;
    return (
      variants.find(function (variant) {
        return variant.id === product.default_variant_id || variant.id === selectedId;
      }) ||
      stocked[0] ||
      variants[0]
    );
  }

  async function fetchProductRecord(productId) {
    if (window.zid && window.zid.products && window.zid.products.get) {
      try {
        return await window.zid.products.get(productId);
      } catch (err) {
        /* same-origin fallback */
      }
    }
    var response = await fetch("/api/v1/products/" + encodeURIComponent(productId), {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    var payload = await response.json();
    return payload.product || payload;
  }

  function selectedOptionValues(scope) {
    var root = scope || document;
    var values = [];
    $all("[data-option-choice][aria-pressed='true'], [data-qv-option][aria-pressed='true']", root).forEach(function (btn) {
      values.push(btn.textContent.trim());
    });
    $all("#product-form select, #quick-view select", root === document ? document : root).forEach(function (select) {
      if (select.value) values.push(select.value);
    });
    return values;
  }

  async function resolveCartTarget(productId, scope) {
    var product = await fetchProductRecord(productId);
    if (!product) return { id: productId, stock: null, product: null };
    var variants = product.variants || [];
    if (!variants.length && product.parent_id) {
      var parent = await fetchProductRecord(product.parent_id);
      if (parent) product = parent;
      variants = product.variants || [];
    }
    if (!variants.length || product.structure === "standalone" || !productNeedsChoice(product)) {
      var simpleId = product.structure === "standalone" || !variants.length ? (product.id || productId) : (variants[0].id || product.id || productId);
      var simpleStock = variants.length === 1 ? variantStock(variants[0]) : variantStock(product);
      return { id: simpleId, stock: simpleStock, product: product, variant: variants[0] || product };
    }
    var selected = selectedOptionValues(scope);
    var variant = matchVariant(product, selected);
    if (productId && variants.some(function (item) { return String(item.id) === String(productId); }) && !selected.length) {
      variant = variants.find(function (item) { return String(item.id) === String(productId); }) || variant;
    }
    return { id: variant.id, stock: variantStock(variant), product: product, variant: variant };
  }

  function clampQuantity(quantity, stock) {
    var qty = Math.max(1, parseInt(quantity || "1", 10) || 1);
    if (stock == null) return qty;
    if (stock <= 0) return 0;
    return Math.min(qty, stock);
  }

  function applyQtyLimit(input, stock) {
    if (!input) return;
    if (stock == null) {
      input.removeAttribute("max");
      return;
    }
    input.max = String(Math.max(1, stock));
    if (parseInt(input.value || "1", 10) > stock) input.value = String(Math.max(1, stock));
  }

  function flyToCart(productId) {
    var source = document.querySelector("#gallery-main-image, [data-product-card='" + productId + "'] img, [data-quick-add='" + productId + "']");
    var target = document.querySelector("[data-cart-badge], [data-testid='cart-toggle-mobile'], [data-open-layer='cart-drawer']");
    if (!source || !target) return;
    var image = source.tagName === "IMG" ? source : source.querySelector && source.querySelector("img");
    var from = (image || source).getBoundingClientRect();
    var to = target.getBoundingClientRect();
    var flyer = image && image.currentSrc ? document.createElement("img") : document.createElement("span");
    flyer.className = image && image.currentSrc ? "fly-cart fly-cart--image" : "fly-cart";
    if (flyer.tagName === "IMG") {
      flyer.src = image.currentSrc || image.src;
      flyer.alt = "";
    }
    flyer.style.left = from.left + from.width / 2 + "px";
    flyer.style.top = from.top + from.height / 2 + "px";
    document.body.appendChild(flyer);
    requestAnimationFrame(function () {
      flyer.style.transform = "translate(" + (to.left - from.left) + "px, " + (to.top - from.top) + "px) scale(0.3)";
      flyer.style.opacity = "0.2";
    });
    window.setTimeout(function () { flyer.remove(); }, 650);
  }

  async function addToCart(productId, quantity, extra) {
    if (!sdkReady()) {
      toast(i18n.cartUnavailable || "Cart is unavailable right now");
      return false;
    }
    var skipDrawer = !!(extra && extra.skipDrawer);
    var skipToast = !!(extra && extra.skipToast);
    var scope = extra && extra.scope;
    var payloadExtra = Object.assign({}, extra || {});
    delete payloadExtra.skipDrawer;
    delete payloadExtra.skipToast;
    delete payloadExtra.scope;
    delete payloadExtra.variantChosen;
    delete payloadExtra.preferInStock;
    var resolved;
    try {
      resolved = await resolveCartTarget(productId, scope);
    } catch (err) {
      resolved = { id: productId, stock: null };
    }
    var stocked = resolved.product ? inStockVariants(resolved.product) : [];
    var passedParent = resolved.product && String(productId) === String(resolved.product.id);
    if (passedParent && stocked.length > 1 && extra && extra.preferInStock) {
      resolved.id = stocked[0].id;
      resolved.stock = variantStock(stocked[0]);
    } else if (passedParent && stocked.length !== 1 && !(extra && extra.variantChosen)) {
      if (!stocked.length) {
        toast(i18n.outOfStock || "This option is sold out");
        return false;
      }
      openQuickView(resolved.product.id);
      return false;
    }
    if (passedParent && stocked.length === 1) {
      resolved.id = stocked[0].id;
      resolved.stock = variantStock(stocked[0]);
    }
    var qty = clampQuantity(quantity, resolved.stock);
    if (!qty) {
      toast(i18n.outOfStock || "This option is sold out");
      return false;
    }
    if (resolved.stock != null && parseInt(quantity || "1", 10) > resolved.stock) {
      toast((i18n.qtyClamped || "Only the available quantity can be added") + " (" + resolved.stock + ")");
    }
    var payload = Object.assign({ product_id: resolved.id, quantity: qty }, payloadExtra);
    if (scope && scope.id === "product-form" && document.querySelector("#product-custom-user-input-fields input, #product-custom-user-input-fields textarea, #product-custom-user-input-fields select")) {
      payload.form_id = "product-form";
    }
    if (window.bundleCartPayload) payload = Object.assign({}, window.bundleCartPayload, payload);
    try {
      await window.zid.cart.addProduct(payload, { showErrorNotification: true });
      await window.zid.cart.get();
      await refreshCartCount();
      if (skipDrawer && !skipToast) toast(i18n.addedToCart || "Added to cart");
      $all("[data-add-to-cart]").forEach(function (btn) {
        if (btn.getAttribute("data-add-to-cart") === String(productId) || btn.getAttribute("data-add-to-cart") === String(resolved.id)) {
          btn.classList.add("is-added");
          setTimeout(function () {
            btn.classList.remove("is-added");
          }, 700);
        }
      });
      if (!reduceMotion()) flyToCart(productId);
      if (!skipDrawer) {
        await refreshCartDrawer();
        openLayerById("cart-drawer");
      }
      return true;
    } catch (err) {
      var message = cartErrorText(err);
      if (!toastWriteError(err)) toast(message || i18n.cartUnavailable || "Cart is unavailable right now");
    }
    return false;
  }

  async function buyNow(productId, quantity) {
    var added = await addToCart(productId, quantity, {
      skipDrawer: true,
      scope: document.getElementById("product-form") || document,
      variantChosen: true,
    });
    if (added && !inThemeEditor()) window.location.href = cfg.checkoutUrl || checkoutHref();
  }
  window.atheerAddToCart = addToCart;

  document.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add-to-cart]");
    if (add) {
      e.preventDefault();
      var addScope = add.closest("#quick-view") || add.closest("#product-form") || add.closest(".product-card") || document;
      var qtyInput = addScope.querySelector ? addScope.querySelector("#product-quantity, [data-qv-qty]") : $("#product-quantity");
      addToCart(add.getAttribute("data-add-to-cart"), qtyInput ? parseInt(qtyInput.value || "1", 10) : 1, {
        scope: addScope,
        variantChosen: !!add.getAttribute("data-variant-chosen"),
      });
    }
    var buy = e.target.closest("[data-buy-now]");
    if (buy) {
      e.preventDefault();
      var buyScope = buy.closest("#product-form") || document;
      var buyQty = buyScope.querySelector("#product-quantity");
      buyNow(buy.getAttribute("data-buy-now"), buyQty ? parseInt(buyQty.value || "1", 10) : 1);
    }
    var qv = e.target.closest("[data-quick-view]");
    if (qv) {
      e.preventDefault();
      openQuickView(qv.getAttribute("data-quick-view"));
    }
  });

  document.addEventListener("click", async function (e) {
    if (!sdkReady()) return;
    var plus = e.target.closest("[data-cart-plus]");
    var minus = e.target.closest("[data-cart-minus]");
    var remove = e.target.closest("[data-cart-remove]");
    try {
      if (plus || minus) {
        var id = (plus || minus).getAttribute(plus ? "data-cart-plus" : "data-cart-minus");
        var row = document.querySelector('[data-cart-item="' + id + '"] span');
        var qty = row ? parseInt(row.textContent, 10) : 1;
        qty = plus ? qty + 1 : Math.max(1, qty - 1);
        if (plus) {
          var cartNow = await window.zid.cart.get();
          var line = (cartNow.products || []).find(function (item) {
            return String(item.id) === String(id);
          });
          var stockInfo = await resolveCartTarget((line && (line.product_id || line.id)) || id);
          if (stockInfo.stock != null && qty > stockInfo.stock) {
            toast(i18n.qtyClamped || "Only the available quantity can be added");
            return;
          }
        }
        await window.zid.cart.updateProduct({ product_id: id, quantity: qty });
        await refreshCartDrawer();
        await refreshCartCount();
        if (document.body.getAttribute("data-template") === "cart_page") window.location.reload();
      }
      if (remove) {
        await window.zid.cart.removeProduct({ product_id: remove.getAttribute("data-cart-remove") });
        await refreshCartDrawer();
        await refreshCartCount();
        if (document.body.getAttribute("data-template") === "cart_page") window.location.reload();
      }
    } catch (err) {
      if (!toastWriteError(err)) toast(cartErrorText(err) || i18n.cartUnavailable || "");
    }
  });

  $all("[data-coupon-form]").forEach(function (couponForm) {
    couponForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var input = couponForm.querySelector("[data-coupon-input]");
      if (!input || !input.value.trim() || !sdkReady()) return;
      try {
        await window.zid.cart.applyCoupon({ coupon_code: input.value.trim() });
        window.location.reload();
      } catch (err) {
        toastWriteError(err);
      }
    });
  });
  var removeCoupon = $("[data-remove-coupon]");
  if (removeCoupon) {
    removeCoupon.addEventListener("click", async function () {
      if (!sdkReady()) return;
      try {
        await window.zid.cart.removeCoupons();
        window.location.reload();
      } catch (err) {
        toastWriteError(err);
      }
    });
  }

  async function openQuickView(productId) {
    openLayerById("quick-view");
    var body = $("[data-quick-view-body]");
    if (!body) return;
    body.innerHTML = '<div class="skeleton" style="height:220px"></div>';
    if (!window.zid || !window.zid.products) {
      body.innerHTML = "<p>" + (i18n.quickViewError || "Could not load this product") + "</p>";
      return;
    }
    try {
      var product = await window.zid.products.get(productId);
      var img = (product.main_image && product.main_image.image && product.main_image.image.medium) || "";
      var price = money(product);
      var options = (product.options || [])
        .map(function (opt, optIndex) {
          var choices = (opt.choices || opt.values || [])
            .map(function (c, choiceIndex) {
              var label = c.name || c.value || c;
              return (
                '<button type="button" class="pill" data-qv-option data-option-name="' +
                escapeHtml(opt.name || "") +
                '" aria-pressed="' +
                (choiceIndex === 0 && optIndex >= 0 ? "false" : "false") +
                '">' +
                escapeHtml(label) +
                "</button>"
              );
            })
            .join("");
          return "<div><strong>" + escapeHtml(opt.name || "") + '</strong><div class="option-pills">' + choices + "</div></div>";
        })
        .join("");
      var firstVariant = matchVariant(product, []) || product;
      var qvStock = variantStock(firstVariant);
      body.innerHTML =
        "<div class='qv-layout'>" +
        "<div class='qv-media'>" +
        (img
          ? '<img src="' +
            img +
            '" alt="' +
            (product.name || "") +
            '" width="480" height="480">'
          : "") +
        "</div>" +
        "<div class='qv-details'>" +
        "<p class='product-brand'>" +
        ((product.brand && product.brand.name) || "") +
        "</p>" +
        "<h2 id='quick-view-title'>" +
        (product.name || "") +
        "</h2>" +
        "<p class='price'>" +
        priceHtml(price) +
        "</p>" +
        options +
        '<div class="qty"><button type="button" data-qty="minus" aria-label="-">−</button><input data-qv-qty type="number" min="1" value="1" max="' +
        Math.max(1, qvStock || 1) +
        '"><button type="button" data-qty="plus" aria-label="+">+</button></div>' +
        '<div class="pdp-actions"><button type="button" class="btn btn-primary" data-add-to-cart="' +
        escapeHtml(firstVariant.id || product.id) +
        '" data-variant-chosen="true">' +
        (i18n.addToCart || "Add to cart") +
        "</button>" +
        '<a class="btn btn-outline" href="' +
        (product.html_url || "/products/" + product.slug) +
        '">' +
        (i18n.fullDetails || "Full details") +
        "</a></div></div></div>";
      var qvRoot = document.getElementById("quick-view");
      $all("[data-qv-option]", qvRoot).forEach(function (btn, index) {
        var group = btn.parentElement;
        if (group && !$("[data-qv-option][aria-pressed='true']", group)) {
          var firstEnabled = $all("[data-qv-option]", group).find(function (item) {
            return !item.disabled;
          });
          if (firstEnabled) firstEnabled.setAttribute("aria-pressed", "true");
        }
      });
      syncVariantSelection(qvRoot);
    } catch (err) {
      body.innerHTML = "<p>" + (i18n.quickViewError || "Could not load product") + "</p>";
    }
  }

  async function syncVariantSelection(scope) {
    var root = scope || document;
    var form = root.id === "product-form" ? root : root.querySelector ? root.querySelector("#product-form") || root : root;
    var parentId =
      (form && form.getAttribute && form.getAttribute("data-parent-id")) ||
      (root.getAttribute && root.getAttribute("data-parent-id")) ||
      "";
    var currentId =
      (form && form.querySelector && form.querySelector("[data-add-to-cart]") && form.querySelector("[data-add-to-cart]").getAttribute("data-add-to-cart")) ||
      parentId;
    if (!currentId && !parentId) return;
    var product = await fetchProductRecord(parentId || currentId);
    if (!product) return;
    if (!(product.variants || []).length && product.parent_id) product = (await fetchProductRecord(product.parent_id)) || product;
    var selected = selectedOptionValues(root);
    var variant = matchVariant(product, selected) || product;
    var stock = variantStock(variant);
    var soldOut = stock <= 0 || variant.in_stock === false;
    if (form && form.querySelector) {
      var hidden = form.querySelector("#product-id");
      if (hidden) hidden.value = variant.id;
      $all("[data-add-to-cart], [data-buy-now]", form).forEach(function (btn) {
        if (btn.hasAttribute("data-add-to-cart")) btn.setAttribute("data-add-to-cart", variant.id);
        if (btn.hasAttribute("data-buy-now")) btn.setAttribute("data-buy-now", variant.id);
        btn.setAttribute("data-variant-chosen", "true");
        btn.disabled = soldOut;
      });
      applyQtyLimit(form.querySelector("#product-quantity, [data-qv-qty]"), stock);
    }
    $all("[data-add-to-cart]", root).forEach(function (btn) {
      btn.setAttribute("data-add-to-cart", variant.id);
      btn.setAttribute("data-variant-chosen", "true");
      btn.disabled = soldOut;
    });
    applyQtyLimit(root.querySelector && root.querySelector("[data-qv-qty], #product-quantity"), stock);
    disableUnavailableOptions(root, product, selected);
  }

  function disableUnavailableOptions(root, product, selected) {
    var variants = product.variants || [];
    if (!variants.length) return;
    $all("[data-option-choice], [data-qv-option]", root).forEach(function (btn) {
      var group = btn.parentElement;
      var others = selectedOptionValues(root).filter(function (value) {
        return !$all("[data-option-choice], [data-qv-option]", group).some(function (peer) {
          return peer.textContent.trim() === value;
        });
      });
      var label = btn.textContent.trim();
      var possible = variants.some(function (variant) {
        var values = variantValues(variant);
        return values.indexOf(label) !== -1 && others.every(function (value) { return values.indexOf(value) !== -1; }) && variantStock(variant) > 0 && variant.in_stock !== false;
      });
      btn.disabled = !possible;
      btn.setAttribute("aria-disabled", possible ? "false" : "true");
      btn.classList.toggle("is-soldout", !possible);
    });
  }

  /* Wishlist */
  document.addEventListener("click", async function (e) {
    var btn = e.target.closest("[data-wishlist]");
    if (!btn) return;
    e.preventDefault();
    var id = btn.getAttribute("data-wishlist");
    if (!window.zid || !window.zid.account) return;
    try {
      btn.classList.add("is-pop");
      setTimeout(function () {
        btn.classList.remove("is-pop");
      }, 220);
      if (btn.getAttribute("aria-pressed") === "true") {
        await window.zid.account.removeFromWishlist(id);
        btn.setAttribute("aria-pressed", "false");
      } else {
        await window.zid.account.addToWishlists({ product_ids: [id] });
        btn.setAttribute("aria-pressed", "true");
      }
    } catch (err) {
      if (toastWriteError(err)) return;
      if (window.auth_dialog && window.auth_dialog.open) {
        closeLayers();
        window.auth_dialog.open();
      }
    }
  });

  var shareWish = $("[data-share-wishlist]");
  if (shareWish) {
    shareWish.addEventListener("click", async function () {
      if (!window.zid || !window.zid.account) return;
      try {
        var link = await window.zid.account.shareWishlist();
        var url = (link && (link.url || link.share_url || link)) || window.location.href;
        if (navigator.clipboard) await navigator.clipboard.writeText(String(url));
        toast(i18n.copied || "Copied");
      } catch (err) {
        toastWriteError(err);
      }
    });
  }

  /* Search live */
  var searchInputs = $all("[data-live-search]");
  searchInputs.forEach(function (input) {
    var timer;
    input.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(async function () {
        var q = input.value.trim();
        var box = input.closest("form") && input.closest("form").querySelector("[data-search-suggest]");
        if (!box || q.length < 2 || !window.zid || !window.zid.products) return;
        try {
          var res = await window.zid.products.list({ page_size: 6, q: q }, { showErrorNotification: false });
          var items = (res && res.results) || [];
          box.innerHTML = items
            .map(function (p) {
              return '<a href="' + (p.html_url || "/products/" + p.slug) + '">' + p.name + "</a>";
            })
            .join("");
        } catch (err) {
          box.innerHTML = "";
        }
      }, 280);
    });
  });

  /* Gallery */
  document.addEventListener("click", function (e) {
    var thumb = e.target.closest("[data-gallery-thumb]");
    if (!thumb) return;
    var main = $("#gallery-main-image");
    if (main) {
      main.classList.add("is-switching");
      setTimeout(
        function () {
          main.src = thumb.getAttribute("data-gallery-thumb");
          main.classList.remove("is-switching");
        },
        reduceMotion() ? 0 : 160,
      );
    }
    $all("[data-gallery-thumb]").forEach(function (b) {
      b.removeAttribute("aria-current");
    });
    thumb.setAttribute("aria-current", "true");
  });

  /* Recently viewed */
  function trackRecent() {
    var node = $("[data-recent-product]");
    if (!node) return;
    var item = {
      id: node.getAttribute("data-id"),
      name: node.getAttribute("data-name"),
      url: node.getAttribute("data-url"),
      image: node.getAttribute("data-image"),
      price: node.getAttribute("data-price"),
    };
    var list = [];
    try {
      list = JSON.parse(localStorage.getItem("atheer_recent") || "[]");
    } catch (e) {
      list = [];
    }
    list = [item]
      .concat(
        list.filter(function (x) {
          return x.id !== item.id;
        }),
      )
      .slice(0, 8);
    localStorage.setItem("atheer_recent", JSON.stringify(list));
  }

  function renderRecent() {
    var mount = $("[data-recent-list]");
    if (!mount) return;
    if (!mount.children.length) mount.innerHTML = '<div class="skeleton-block" aria-hidden="true"></div>';
    var list = [];
    try {
      list = JSON.parse(localStorage.getItem("atheer_recent") || "[]");
    } catch (e) {
      list = [];
    }
    if (!list.length) {
      mount.closest("[data-recent-section]") && (mount.closest("[data-recent-section]").hidden = true);
      return;
    }
    mount.innerHTML = list
      .map(function (p) {
        return (
          '<a class="product-card" href="' +
          p.url +
          '"><div class="product-media"><img src="' +
          (p.image || "") +
          '" alt="' +
          (p.name || "") +
          '" width="240" height="300" loading="lazy"></div><div class="product-body"><h3 class="product-title">' +
          (p.name || "") +
          '</h3><div class="price">' +
          (p.price || "") +
          "</div></div></a>"
        );
      })
      .join("");
  }

  function panelReady(panel) {
    if (!panel || panel.hidden) return false;
    var style = window.getComputedStyle(panel);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.05) return false;
    var rect = panel.getBoundingClientRect();
    return rect.width > 8 && rect.height > 8;
  }

  function layerPanel(layer) {
    if (!layer) return null;
    return layer.querySelector(".modal-card, .search-veil__panel, .drawer-header") || layer;
  }

  function dismissGhostBackdrops() {
    var wheel = document.querySelector("[data-wheel]");
    if (wheel && !wheel.hidden && !panelReady(wheel.querySelector(".modal-card"))) {
      wheel.hidden = true;
      wheel.classList.remove("is-open");
      document.body.style.overflow = "";
    }
    var overlay = $("#atheer-overlay");
    var openLayers = $all("[data-layer]").filter(function (el) {
      return !el.hidden;
    });
    var healthy = openLayers.some(function (el) {
      return panelReady(layerPanel(el));
    });
    if (overlay && !overlay.hidden && !healthy) {
      closeLayers();
      overlay.classList.remove("is-open");
      overlay.hidden = true;
      document.body.style.overflow = "";
    }
    openLayers.forEach(function (el) {
      if (!panelReady(layerPanel(el))) {
        el.classList.remove("is-open");
        el.hidden = true;
      }
    });
  }

  function initBackdropGuard() {
    var pending = 0;
    function schedule() {
      if (pending) return;
      pending = window.setTimeout(function () {
        pending = 0;
        dismissGhostBackdrops();
      }, 300);
    }
    var observer = new MutationObserver(schedule);
    observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["hidden", "class", "style"] });
    window.setInterval(function () {
      var overlay = $("#atheer-overlay");
      var wheel = document.querySelector("[data-wheel]");
      if ((overlay && !overlay.hidden) || (wheel && !wheel.hidden)) schedule();
    }, 300);
  }

  /* Promo popup */
  function initPromo() {
    var popup = $("#promo-popup");
    if (inThemeEditor()) return;
    if (!popup || cfg.promoEnabled === false) return;
    if (window.AtheerGrowth && window.AtheerGrowth.wheelEnabled) return;
    if (sessionStorage.getItem("atheer_promo_closed")) return;
    var delay = Math.max(0, Number(cfg.promoDelay || 2)) * 1000;
    setTimeout(function () {
      openLayerById("promo-popup");
    }, delay);
    popup.addEventListener("click", function (e) {
      if (e.target.closest("[data-close-layer]")) sessionStorage.setItem("atheer_promo_closed", "1");
    });
  }

  /* Login */
  function previewBlocksNavigation(url) {
    if (!inThemeEditor()) return false;
    try {
      var next = new URL(url, window.location.origin);
      if (next.origin !== window.location.origin) return true;
      return /\/auth\/login|\/checkout|\/locales\//.test(next.pathname + next.search);
    } catch (err) {
      return true;
    }
  }

  window.atheerLogin = function (redirectTo) {
    closeLayers();
    if (inThemeEditor()) return;
    if (window.customerAuthState && window.customerAuthState.isAuthenticated) {
      window.location.href = redirectTo || cfg.profileUrl || "/account";
      return;
    }
    if (window.auth_dialog && window.auth_dialog.open) {
      if (redirectTo) {
        var url = new URL(window.location.href);
        url.searchParams.set("redirect_to", redirectTo);
        window.history.replaceState({}, "", url.toString());
      }
      window.auth_dialog.open();
    } else {
      window.location.href = "/auth/login" + (redirectTo ? "?redirect_to=" + encodeURIComponent(redirectTo) : "");
    }
  };

  window.addEventListener("vitrin:auth:success", function () {
    if (window.customerAuthState) {
      window.customerAuthState.isAuthenticated = true;
      window.customerAuthState.isGuest = false;
    }
    var redirectTo = new URLSearchParams(window.location.search).get("redirect_to");
    if (redirectTo && !previewBlocksNavigation(redirectTo)) window.location.href = redirectTo;
    else if (!inThemeEditor()) window.location.reload();
  });

  window.addEventListener("vitrin:gift:submitted", function () {
    window.location.reload();
  });
  window.addEventListener("vitrin:address:submitted", function () {
    window.location.reload();
  });
  window.addEventListener("vitrin:bundle-selections:updated", function (event) {
    var data = event && event.detail && event.detail.data;
    window.bundleCartPayload = data && data.cartPayload;
    var valid = !data || data.isSelectionsValid;
    $all("[data-add-to-cart]").forEach(function (btn) {
      btn.disabled = !valid;
    });
  });

  window.atheerOpenGift = function () {
    closeLayers();
    if (window.gift_dialog && window.gift_dialog.open) window.gift_dialog.open();
  };
  window.atheerOpenAddress = function (addressId) {
    closeLayers();
    if (window.address_dialog && window.address_dialog.open) {
      if (addressId) window.address_dialog.open({ addressId: addressId });
      else window.address_dialog.open();
    }
  };

  var questionForm = $("#question-form");
  if (questionForm) {
    questionForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!window.zid || !window.zid.products) return;
      var fd = new FormData(questionForm);
      var msg = $("#question-form-message");
      try {
        await window.zid.products.createQuestion(questionForm.getAttribute("data-product-id"), {
          name: fd.get("question_name"),
          email: fd.get("question_email"),
          question: fd.get("question_text"),
          is_anonymous: fd.get("is_anonymous") === "on",
        });
        if (msg) msg.textContent = i18n.questionSent || "Your question has been sent";
        questionForm.reset();
      } catch (err) {
        if (!toastWriteError(err) && msg) msg.textContent = i18n.cartUnavailable || "";
      }
    });
  }

  var profileForm = $("[data-profile-form]");
  if (profileForm) {
    profileForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!window.zid || !window.zid.account) return;
      var fd = new FormData(profileForm);
      try {
        await window.zid.account.update({
          name: fd.get("name"),
          email: fd.get("email"),
          is_newsletter_subscriber: fd.get("newsletter") === "on",
        });
        toast(i18n.saved || "Saved");
      } catch (err) {
        toastWriteError(err);
      }
    });
  }

  function inThemeEditor() {
    if (window.AtheerPreview) return true;
    try {
      if (window.self !== window.top) return true;
    } catch (err) {
      return true;
    }
    var haystack = String(location.href || "") + " " + String(document.referrer || "");
    return /theme[-_]?editor|vitrin[-_]?preview|partners\.zid|editor\.zid|[?&](preview|theme_editor|vitrin_preview)=/i.test(haystack);
  }

  function revealNodes(nodes) {
    (nodes || $all("[data-reveal]")).forEach(function (el) {
      el.classList.add("is-visible");
      el.classList.remove("is-reveal-wait");
    });
  }

  function initReveal() {
    var selector =
      ".section, .product-card, .trust-item, .family-card, .category-card, .brand-card, .blog-card, .testimonial, .editorial-card, .reel-card, .feature-icon-card, .promo-banner-card, .instagram-tile, .product-spotlight, .brand-story, .newsletter-card, .video-banner";
    var nodes = $all(selector);
    nodes.forEach(function (el) {
      el.setAttribute("data-reveal", "");
      el.classList.add("is-visible");
    });
    document.documentElement.classList.remove("js-reveal");
    if (
      reduceMotion() ||
      document.documentElement.getAttribute("data-motion") === "off" ||
      !("IntersectionObserver" in window) ||
      inThemeEditor()
    ) {
      return;
    }
    nodes.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) return;
      el.classList.remove("is-visible");
      el.classList.add("is-reveal-wait");
    });
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            entry.target.classList.add("is-visible");
            entry.target.classList.remove("is-reveal-wait");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "80px 0px 80px 0px" },
    );
    nodes.forEach(function (el) {
      observer.observe(el);
    });
    window.setTimeout(function () {
      revealNodes(nodes);
    }, 700);
    window.addEventListener(
      "scroll",
      function () {
        nodes.forEach(function (el) {
          if (el.classList.contains("is-visible")) return;
          var rect = el.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) el.classList.add("is-visible");
        });
      },
      { passive: true },
    );
  }

  async function syncRegionSwitcher() {
    var buttons = $all("[data-region-switcher]");
    if (!buttons.length) return;
    var region = window.zid && window.zid.store && window.zid.store.region;
    if (!region || !region.languages || !region.countries) return;
    try {
      var languages = await region.languages();
      var countries = await region.countries();
      var countryList = Array.isArray(countries) ? countries : (countries && countries.countries) || [];
      var currencyCodes = {};
      countryList.forEach(function (country) {
        if (country && country.currency_code) currencyCodes[country.currency_code] = true;
      });
      var canSwitch =
        (languages && languages.length > 1) || countryList.length > 1 || Object.keys(currencyCodes).length > 1;
      buttons.forEach(function (btn) {
        btn.hidden = !canSwitch;
      });
    } catch (err) {
      /* keep server-rendered visibility */
    }
  }

  function initAnnouncement() {
    var bar = $("[data-announcement-bar]");
    if (!bar || bar.getAttribute("data-ab-style") !== "slider") return;
    var slides = $all("[data-announce-slide]", bar);
    if (slides.length < 2) return;
    var index = 0;
    var interval = Math.max(3, parseInt(bar.getAttribute("data-ab-interval") || "5", 10)) * 1000;
    function show(next) {
      slides[index].classList.remove("is-active");
      slides[index].hidden = true;
      index = next;
      slides[index].hidden = false;
      slides[index].classList.add("is-active");
    }
    if (reduceMotion()) return;
    setInterval(function () {
      show((index + 1) % slides.length);
    }, interval);
  }

  function initMainNav() {
    var nav = $("[data-main-nav]");
    if (!nav) return;
    var hover = nav.classList.contains("main-nav--hover");
    function closeAll(except) {
      $all(".nav-item.has-children", nav).forEach(function (item) {
        if (item === except) return;
        item.classList.remove("is-open");
        var toggle = $("[data-nav-toggle]", item);
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      });
    }
    $all(".nav-item.has-children", nav).forEach(function (item) {
      var toggle = $("[data-nav-toggle]", item);
      if (!toggle) return;
      toggle.addEventListener("click", function (e) {
        if (window.matchMedia("(min-width: 992px)").matches) {
          e.preventDefault();
          var open = !item.classList.contains("is-open");
          closeAll(item);
          item.classList.toggle("is-open", open);
          toggle.setAttribute("aria-expanded", open ? "true" : "false");
        }
      });
      if (hover) {
        item.addEventListener("mouseenter", function () {
          if (!window.matchMedia("(min-width: 992px)").matches) return;
          closeAll(item);
          item.classList.add("is-open");
          toggle.setAttribute("aria-expanded", "true");
        });
        item.addEventListener("mouseleave", function () {
          item.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAll();
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target)) closeAll();
    });
  }

  function blogHref(href) {
    if (!href || href.charAt(0) === "#" || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return href;
    try {
      var url = new URL(href, window.location.origin);
      var path = url.pathname.replace(/\/+$/, "") || "/";
      if (path !== "/blog" && path.indexOf("/blog/") !== 0) return href;
      url.pathname = "/blogs" + path.slice(5);
      if (/^https?:\/\//i.test(href)) return url.toString();
      return url.pathname + url.search + url.hash;
    } catch (err) {
      return href;
    }
  }

  function normalizeBlogLinks(root) {
    $all("a[href]", root || document).forEach(function (link) {
      var next = blogHref(link.getAttribute("href"));
      if (next && next !== link.getAttribute("href")) link.setAttribute("href", next);
    });
  }

  function ensureMoreItem(nav) {
    var list = nav.querySelector(":scope > ul");
    if (!list) return null;
    var more = list.querySelector("[data-nav-more]");
    if (more) return more;
    more = document.createElement("li");
    more.className = "nav-item has-children nav-more";
    more.setAttribute("data-nav-more", "");
    more.hidden = true;
    var label = nav.getAttribute("data-more-label") || "More";
    more.innerHTML =
      '<a href="/categories" aria-haspopup="true" aria-expanded="false" data-nav-toggle>' +
      escapeHtml(label) +
      '<span class="nav-caret" aria-hidden="true"></span></a><div class="dropdown-panel" data-nav-panel><ul class="dropdown-list" data-nav-more-list></ul></div>';
    list.appendChild(more);
    bindNavItem(nav, more);
    return more;
  }

  function bindNavItem(nav, item) {
    var toggle = $("[data-nav-toggle]", item);
    if (!toggle || toggle.getAttribute("data-nav-bound") === "1") return;
    toggle.setAttribute("data-nav-bound", "1");
    var hover = nav.classList.contains("main-nav--hover");
    toggle.addEventListener("click", function (e) {
      if (window.matchMedia("(min-width: 992px)").matches) {
        e.preventDefault();
        var open = !item.classList.contains("is-open");
        $all(".nav-item.has-children", nav).forEach(function (other) {
          if (other === item) return;
          other.classList.remove("is-open");
          var otherToggle = $("[data-nav-toggle]", other);
          if (otherToggle) otherToggle.setAttribute("aria-expanded", "false");
        });
        item.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      }
    });
    if (hover) {
      item.addEventListener("mouseenter", function () {
        if (!window.matchMedia("(min-width: 992px)").matches) return;
        $all(".nav-item.has-children", nav).forEach(function (other) {
          if (other === item) return;
          other.classList.remove("is-open");
          var otherToggle = $("[data-nav-toggle]", other);
          if (otherToggle) otherToggle.setAttribute("aria-expanded", "false");
        });
        item.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
      });
      item.addEventListener("mouseleave", function () {
        item.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    }
  }

  function fitMainNav() {
    var nav = $("[data-main-nav]");
    if (!nav) return;
    var list = nav.querySelector(":scope > ul");
    var more = ensureMoreItem(nav);
    if (!list || !more) return;
    var moreList = more.querySelector("[data-nav-more-list]");
    if (!moreList) return;
    while (moreList.firstElementChild) list.insertBefore(moreList.firstElementChild, more);
    more.hidden = true;
    more.classList.remove("is-open");
    var moreToggle = $("[data-nav-toggle]", more);
    if (moreToggle) moreToggle.setAttribute("aria-expanded", "false");
    if (!window.matchMedia("(min-width: 992px)").matches) return;
    var items = $all(":scope > .nav-item", list).filter(function (item) {
      return item !== more;
    });
    function overflows() {
      return list.scrollWidth > nav.clientWidth + 1;
    }
    if (!overflows()) return;
    more.hidden = false;
    for (var i = items.length - 1; i >= 1 && overflows(); i--) {
      moreList.insertBefore(items[i], moreList.firstChild);
    }
  }

  function dedupeFooterLinks() {
    var grid = $(".footer-grid");
    if (!grid) return;
    var seenHref = {};
    var seenTitle = {};
    $all("a[href]", grid).forEach(function (link) {
      if (
        link.closest(".pay-row") ||
        link.closest(".footer-brand") ||
        link.getAttribute("href").indexOf("tel:") === 0 ||
        link.getAttribute("href").indexOf("mailto:") === 0
      )
        return;
      var href = link.getAttribute("href") || "";
      var path = href;
      try {
        path = new URL(href, window.location.origin).pathname.replace(/\/$/, "") || "/";
      } catch (err) {
        path = href.split("?")[0].split("#")[0];
      }
      var title = (link.textContent || "").replace(/\s+/g, " ").trim();
      if ((path && seenHref[path]) || (title && seenTitle[title])) {
        var item = link.closest("li") || link;
        item.remove();
        return;
      }
      if (path) seenHref[path] = true;
      if (title) seenTitle[title] = true;
    });
    $all(".footer-acc", grid).forEach(function (col) {
      var list = col.querySelector("ul");
      if (!list) return;
      col.hidden = !list.querySelector("li");
    });
  }

  function formatPluralCounts() {
    if (!window.AtheerPlural) return;
    var locale = document.documentElement.lang || cfg.lang || "ar";
    $all("[data-plural-count]").forEach(function (node) {
      var count = Number(node.getAttribute("data-plural-count") || "0");
      var kind = node.getAttribute("data-plural-unit") || "product";
      node.textContent = window.AtheerPlural.phrase(kind, count, locale);
    });
  }

  function layoutFooter() {
    dedupeFooterLinks();
    var grid = $(".footer-grid");
    if (!grid) return;
    var visible = $all(":scope > *", grid).filter(function (col) {
      return window.getComputedStyle(col).display !== "none";
    });
    var count = visible.length;
    var width = grid.clientWidth;
    var cols = 1;
    if (width >= 700 && count > 1) cols = Math.min(2, count);
    if (width >= 1100 && count > 1) {
      if (count <= 3) cols = count;
      else if (count % 3 === 0) cols = 3;
      else if (count % 4 === 0) cols = 4;
      else if (count % 3 !== 1) cols = 3;
      else cols = 4;
    }
    grid.style.setProperty("--footer-cols", String(cols));
  }

  var navFitBound = false;
  function bindNavFit() {
    if (navFitBound) return;
    navFitBound = true;
    var timer = null;
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        fitMainNav();
        layoutFooter();
      }, 60);
    }
    window.addEventListener("resize", schedule);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(function () {
          fitMainNav();
          layoutFooter();
        })
        .catch(function () {});
    }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function productImage(product) {
    if (product.main_image && product.main_image.image) {
      return (
        product.main_image.image.medium || product.main_image.image.large || product.main_image.image.full_size || ""
      );
    }
    if (product.images && product.images[0] && product.images[0].image) {
      return product.images[0].image.medium || product.images[0].image.large || product.images[0].image.full_size || "";
    }
    return "";
  }

  function productHref(product) {
    return product.html_url || "/products/" + encodeURIComponent(product.slug || "");
  }

  window.atheerRenderProductCard = function (product, mount) {
    return renderProductCard(product, mount);
  };

  function renderProductCard(product, mount) {
    var href = escapeHtml(productHref(product));
    var name = escapeHtml(product.name || "");
    var img = productImage(product) || mount.getAttribute("data-placeholder") || "";
    var sale = product.formatted_sale_price;
    var price = sale
      ? '<span class="price">' +
        priceHtml(sale) +
        '</span><span class="price-old">' +
        priceHtml(product.formatted_price || "") +
        "</span>"
      : '<span class="price">' + priceHtml(product.formatted_price || "") + "</span>";
    var action;
    if (product.has_options || product.has_fields || product.product_class === "dynamic_bundle") {
      action =
        '<button class="btn btn-outline btn-block" type="button" data-quick-view="' +
        escapeHtml(product.id) +
        '">' +
        escapeHtml(mount.getAttribute("data-label-quick") || "") +
        "</button>";
    } else if (product.in_stock === false) {
      action =
        '<a class="btn btn-ghost btn-block" href="' +
        href +
        '">' +
        escapeHtml(mount.getAttribute("data-label-view") || "") +
        "</a>";
    } else {
      action =
        '<button class="btn btn-primary btn-block" type="button" data-add-to-cart="' +
        escapeHtml(product.id) +
        '">' +
        escapeHtml(mount.getAttribute("data-label-add") || "") +
        "</button>";
    }
    var hover = "";
    if (product.images && product.images[1] && product.images[1].image) {
      hover = product.images[1].image.medium || product.images[1].image.large || "";
    }
    return (
      '<article class="product-card product-card--atelier" data-product-card="' +
      escapeHtml(product.id) +
      '">' +
      '<div class="product-media">' +
      '<a href="' +
      href +
      '" aria-label="' +
      name +
      '"><img src="' +
      escapeHtml(img) +
      '" alt="' +
      name +
      '" width="320" height="400" loading="lazy">' +
      (hover
        ? '<img class="product-media__hover" src="' +
          escapeHtml(hover) +
          '" alt="" width="320" height="400" loading="lazy">'
        : "") +
      "</a>" +
      (sale ? '<span class="sale-badge">' + escapeHtml(mount.getAttribute("data-label-sale") || "") + "</span>" : "") +
      '<button class="wish-btn" type="button" data-wishlist="' +
      escapeHtml(product.id) +
      '" aria-pressed="false" aria-label="' +
      escapeHtml(mount.getAttribute("data-label-wish") || (document.documentElement.lang === "en" ? "Add to wishlist" : "أضف إلى المفضلة")) +
      '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8"/></svg></button>' +
      (cfg.compareEnabled !== false
        ? '<button class="compare-toggle" type="button" data-compare-add="' +
          escapeHtml(product.id) +
          '" data-compare-name="' +
          name +
          '" data-compare-price="' +
          escapeHtml(product.formatted_sale_price || product.formatted_price || "") +
          '" data-compare-url="' +
          href +
          '" data-compare-image="' +
          escapeHtml(img) +
          '" aria-label="' +
          escapeHtml(i18n.addToCompare || "Add to compare") +
          '" title="' +
          escapeHtml(i18n.addToCompare || "Add to compare") +
          '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 7h11M8 12h11M8 17h11M5 7h.01M5 12h.01M5 17h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
        : "") +
      '<div class="product-card__actions"><button class="btn btn-outline" type="button" data-quick-view="' +
      escapeHtml(product.id) +
      '" data-testid="quick-view">' +
      escapeHtml(mount.getAttribute("data-label-quick") || "") +
      "</button></div>" +
      "</div>" +
      '<div class="product-body">' +
      (product.brand && product.brand.name
        ? '<div class="product-brand">' + escapeHtml(product.brand.name) + "</div>"
        : "") +
      '<h3 class="product-title"><a href="' +
      href +
      '">' +
      name +
      "</a></h3>" +
      (product.rating && product.rating.average
        ? '<div class="stars" aria-label="' +
          escapeHtml(product.rating.average) +
          ' / 5">★★★★★ <span class="product-brand">(' +
          escapeHtml(product.rating.total_count || 0) +
          ")</span></div>"
        : "") +
      '<div class="price-row"><div class="price-row__values">' +
      price +
      '</div><div class="product-card__tools">' +
      '<button class="wish-btn wish-btn--body" type="button" data-wishlist="' +
      escapeHtml(product.id) +
      '" aria-pressed="false" aria-label="' +
      escapeHtml(mount.getAttribute("data-label-wish") || (document.documentElement.lang === "en" ? "Add to wishlist" : "أضف إلى المفضلة")) +
      '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8"/></svg></button>' +
      (cfg.compareEnabled !== false
        ? '<button class="compare-toggle compare-toggle--body" type="button" data-compare-add="' +
          escapeHtml(product.id) +
          '" data-compare-name="' +
          name +
          '" data-compare-price="' +
          escapeHtml(product.formatted_sale_price || product.formatted_price || "") +
          '" data-compare-url="' +
          href +
          '" data-compare-image="' +
          escapeHtml(img) +
          '" aria-label="' +
          escapeHtml(i18n.addToCompare || "Add to compare") +
          '" title="' +
          escapeHtml(i18n.addToCompare || "Add to compare") +
          '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 7h11M8 12h11M8 17h11M5 7h.01M5 12h.01M5 17h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
        : "") +
      "</div></div>" +
      action.replace('class="btn ', 'class="btn product-card__cta ') +
      "</div>" +
      "</article>"
    );
  }

  function renderLookbookCard(product, mount, index, total) {
    var href = escapeHtml(productHref(product));
    var name = escapeHtml(product.name || "");
    var img = productImage(product) || mount.getAttribute("data-placeholder") || "";
    var sale = product.formatted_sale_price;
    var price = sale
      ? '<span class="price">' +
        priceHtml(sale) +
        '</span><span class="price-old">' +
        priceHtml(product.formatted_price || "") +
        "</span>"
      : '<span class="price">' + priceHtml(product.formatted_price || "") + "</span>";
    var badge =
      product.has_options || product.has_fields
        ? mount.getAttribute("data-label-options-badge")
        : product.in_stock === false
          ? mount.getAttribute("data-label-out")
          : mount.getAttribute("data-label-stock");
    var action =
      product.has_options || product.has_fields || product.product_class === "dynamic_bundle"
        ? '<button class="btn btn-primary" type="button" data-quick-view="' +
          escapeHtml(product.id) +
          '">' +
          escapeHtml(mount.getAttribute("data-label-options") || "") +
          "</button>"
        : product.in_stock === false
          ? ""
          : '<button class="btn btn-primary" type="button" data-add-to-cart="' +
            escapeHtml(product.id) +
            '">' +
            escapeHtml(mount.getAttribute("data-label-add") || "") +
            "</button>";
    return (
      '<article class="lookbook-card' +
      (index === 0 ? " is-active" : "") +
      '" data-lookbook-card data-index="' +
      index +
      '">' +
      '<a class="lookbook-media" href="' +
      href +
      '"><img src="' +
      escapeHtml(img) +
      '" alt="' +
      name +
      '" width="640" height="800" loading="lazy"></a>' +
      '<div class="lookbook-copy">' +
      "<h3>" +
      name +
      "</h3>" +
      '<div class="price-row">' +
      price +
      "</div>" +
      (product.short_description
        ? '<p class="lookbook-desc">' + escapeHtml(String(product.short_description).replace(/<[^>]+>/g, "")) + "</p>"
        : "") +
      '<p class="lookbook-badge">' +
      escapeHtml(badge || "") +
      "</p>" +
      '<div class="lookbook-actions">' +
      action +
      '<a class="btn btn-outline" href="' +
      href +
      '">' +
      escapeHtml(mount.getAttribute("data-label-details") || "") +
      "</a></div>" +
      "</div>" +
      "</article>"
    );
  }

  function fetchJson(url) {
    return fetch(url, { credentials: "same-origin", headers: { Accept: "application/json" } }).then(function (res) {
      if (!res.ok) throw new Error("request failed");
      return res.json();
    });
  }

  function listFromPayload(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.results)) return payload.results;
    if (payload && Array.isArray(payload.categories)) return payload.categories;
    return [];
  }

  function initHomeCatalogFallbacks() {
    var productMounts = $all("[data-home-products], [data-home-lookbook]");
    var categoryMounts = $all("[data-home-categories]");
    var productRequest = null;
    function loadProducts() {
      if (!productRequest) {
        var sdk = window.zid && window.zid.products && window.zid.products.list;
        productRequest = sdk
          ? Promise.resolve(window.zid.products.list({ page_size: 30 })).catch(function () {
              return fetchJson("/api/v1/products?page_size=30");
            })
          : fetchJson("/api/v1/products?page_size=30");
      }
      return productRequest.then(listFromPayload);
    }
    productMounts.forEach(function (mount) {
      var limit = parseInt(mount.getAttribute("data-limit") || "8", 10);
      loadProducts()
        .then(function (products) {
          var slice = products.slice(0, limit);
          mount.removeAttribute("aria-busy");
          if (mount.hasAttribute("data-home-products")) {
            var empty = mount.parentNode.querySelector("[data-home-products-empty]");
            if (!slice.length) {
              mount.hidden = true;
              if (empty) empty.hidden = false;
              return;
            }
            mount.innerHTML = slice
              .map(function (product) {
                return renderProductCard(product, mount);
              })
              .join("");
            return;
          }
          var lookbook = mount.closest("[data-lookbook]");
          var emptyLook = lookbook ? lookbook.querySelector("[data-home-lookbook-empty]") : null;
          if (!slice.length) {
            mount.hidden = true;
            if (emptyLook) emptyLook.hidden = false;
            return;
          }
          mount.innerHTML = slice
            .map(function (product, index) {
              return renderLookbookCard(product, mount, index, slice.length);
            })
            .join("");
          var nav = lookbook ? lookbook.querySelector("[data-lookbook-nav]") : null;
          if (nav) nav.hidden = slice.length < 2;
          initLookbook();
        })
        .catch(function () {
          mount.removeAttribute("aria-busy");
          var empty = mount.parentNode.querySelector("[data-home-products-empty], [data-home-lookbook-empty]");
          if (!empty && mount.closest("[data-lookbook]"))
            empty = mount.closest("[data-lookbook]").querySelector("[data-home-lookbook-empty]");
          mount.hidden = true;
          if (empty) empty.hidden = false;
        });
    });
    $all("[data-look-products]").forEach(function (mount) {
      var limit = parseInt(mount.getAttribute("data-limit") || "3", 10);
      var offset = parseInt(mount.getAttribute("data-offset") || "0", 10);
      loadProducts()
        .then(function (products) {
          var slice = products.slice(offset, offset + limit);
          if (!slice.length) slice = products.slice(0, limit);
          mount.removeAttribute("aria-busy");
          if (!slice.length) {
            var emptyLook = mount.closest("[data-lookbook]");
            emptyLook = emptyLook ? emptyLook.querySelector("[data-home-lookbook-empty]") : null;
            if (emptyLook) emptyLook.hidden = false;
            return;
          }
          mount.innerHTML = slice
            .map(function (product, index) {
              return renderLookProduct(product, mount, index);
            })
            .join("");
        })
        .catch(function () {
          mount.removeAttribute("aria-busy");
        });
    });
    $all("[data-home-spotlight]").forEach(function (mount) {
      loadProducts()
        .then(function (products) {
          var product = products[0];
          mount.removeAttribute("aria-busy");
          if (!product) {
            mount.hidden = true;
            var empty = mount.parentNode.querySelector("[data-home-spotlight-empty]");
            if (empty) empty.hidden = false;
            return;
          }
          var detailUrl = "/api/v1/products/" + encodeURIComponent(product.id);
          return fetchJson(detailUrl)
            .catch(function () {
              return product;
            })
            .then(function (detail) {
              renderSpotlight(mount, detail && detail.id ? detail : product);
            });
        })
        .catch(function () {
          mount.removeAttribute("aria-busy");
          mount.hidden = true;
          var empty = mount.parentNode.querySelector("[data-home-spotlight-empty]");
          if (empty) empty.hidden = false;
        });
    });
    categoryMounts.forEach(function (mount) {
      if (mount.querySelector(".circle-item")) return;
      var sdk = window.zid && window.zid.categories && window.zid.categories.list;
      var request = sdk
        ? Promise.resolve(window.zid.categories.list()).catch(function () {
            return fetchJson("/api/v1/categories");
          })
        : fetchJson("/api/v1/categories");
      request
        .then(listFromPayload)
        .then(function (categories) {
          var base = (mount.getAttribute("data-categories-url") || "/categories").replace(/\/$/, "");
          mount.innerHTML = categories
            .slice(0, 12)
            .map(function (cat) {
              var href = escapeHtml(base + "/" + cat.id + "/" + encodeURIComponent(cat.slug || ""));
              var name = escapeHtml(cat.name || "");
              var img = cat.cover_image || cat.image || "";
              var media = img
                ? '<img src="' + escapeHtml(img) + '" alt="" width="84" height="84" loading="lazy">'
                : '<div class="circle-fallback" aria-hidden="true">' +
                  escapeHtml((cat.name || "A").slice(0, 1)) +
                  "</div>";
              return '<a class="circle-item" href="' + href + '">' + media + "<span>" + name + "</span></a>";
            })
            .join("");
        })
        .catch(function () {});
    });
  }

  function isSaleProduct(product) {
    return Boolean(product && (product.formatted_sale_price || product.sale_price));
  }

  function sortBestSellers(products) {
    var ranked = products.slice().sort(function (a, b) {
      return (Number(b.sold_products_count) || 0) - (Number(a.sold_products_count) || 0);
    });
    var hasSales = ranked.some(function (product) {
      return Number(product.sold_products_count) > 0;
    });
    return hasSales ? ranked : products;
  }

  function renderLookProduct(product, mount, index) {
    var href = escapeHtml(productHref(product));
    var name = escapeHtml(product.name || "");
    var img = productImage(product) || mount.getAttribute("data-placeholder") || "";
    var sale = product.formatted_sale_price;
    var price = sale
      ? '<span class="price">' +
        priceHtml(sale) +
        '</span><span class="price-old">' +
        priceHtml(product.formatted_price || "") +
        "</span>"
      : '<span class="price">' + priceHtml(product.formatted_price || "") + "</span>";
    var action =
      product.has_options || product.has_fields || product.product_class === "dynamic_bundle"
        ? '<button class="btn btn-outline" type="button" data-quick-view="' +
          escapeHtml(product.id) +
          '">' +
          escapeHtml(mount.getAttribute("data-label-options") || "") +
          "</button>"
        : product.in_stock === false
          ? '<a class="btn btn-ghost" href="' +
            href +
            '">' +
            escapeHtml(mount.getAttribute("data-label-details") || "") +
            "</a>"
          : '<button class="btn btn-primary" type="button" data-add-to-cart="' +
            escapeHtml(product.id) +
            '">' +
            escapeHtml(mount.getAttribute("data-label-add") || "") +
            "</button>";
    return (
      '<article class="look-product" data-look-product="' +
      index +
      '">' +
      '<a href="' +
      href +
      '"><img src="' +
      escapeHtml(img) +
      '" alt="' +
      name +
      '" width="72" height="72" loading="lazy"></a>' +
      '<div><a href="' +
      href +
      '"><strong>' +
      name +
      '</strong></a><div class="price-row">' +
      price +
      "</div></div>" +
      action +
      "</article>"
    );
  }

  function galleryImages(product) {
    var images = [];
    (product.images || []).forEach(function (item) {
      var image = item && item.image ? item.image : item;
      var src = image && (image.large || image.medium || image.full_size || image.thumbnail);
      if (src) images.push(src);
    });
    if (!images.length) {
      var fallback = productImage(product);
      if (fallback) images.push(fallback);
    }
    return images;
  }

  function renderSpotlight(mount, product) {
    var href = escapeHtml(productHref(product));
    var name = escapeHtml(product.name || "");
    var images = galleryImages(product);
    var main = images[0] || mount.getAttribute("data-placeholder") || "";
    var sale = product.formatted_sale_price;
    var price = sale
      ? '<span class="price">' +
        priceHtml(sale) +
        '</span><span class="price-old">' +
        priceHtml(product.formatted_price || "") +
        "</span>"
      : '<span class="price">' + priceHtml(product.formatted_price || "") + "</span>";
    var thumbs =
      images.length > 1
        ? '<div class="product-spotlight-thumbs">' +
          images
            .map(function (src, index) {
              return (
                '<button class="product-spotlight-thumb' +
                (index === 0 ? " is-active" : "") +
                '" type="button" data-spotlight-thumb="' +
                escapeHtml(src) +
                '" aria-label="' +
                escapeHtml((mount.getAttribute("data-label-image") || "") + " " + (index + 1)) +
                '"><img src="' +
                escapeHtml(src) +
                '" alt="" width="72" height="72" loading="lazy"></button>'
              );
            })
            .join("") +
          "</div>"
        : "";
    var action =
      product.has_options || product.has_fields || product.product_class === "dynamic_bundle"
        ? '<button class="btn btn-primary" type="button" data-quick-view="' +
          escapeHtml(product.id) +
          '">' +
          escapeHtml(mount.getAttribute("data-label-options") || "") +
          "</button>"
        : product.in_stock === false
          ? ""
          : '<button class="btn btn-primary" type="button" data-add-to-cart="' +
            escapeHtml(product.id) +
            '">' +
            escapeHtml(mount.getAttribute("data-label-add") || "") +
            "</button>";
    var desc = product.short_description
      ? "<p>" + escapeHtml(String(product.short_description).replace(/<[^>]+>/g, "")) + "</p>"
      : "";
    mount.innerHTML =
      '<div class="product-spotlight-gallery">' +
      '<img class="product-spotlight-main" data-spotlight-main src="' +
      escapeHtml(main) +
      '" alt="' +
      name +
      '" width="640" height="800">' +
      thumbs +
      "</div>" +
      '<div class="product-spotlight-copy">' +
      (product.brand && product.brand.name
        ? '<p class="product-brand">' + escapeHtml(product.brand.name) + "</p>"
        : "") +
      '<h3><a href="' +
      href +
      '">' +
      name +
      "</a></h3>" +
      '<div class="price-row">' +
      price +
      "</div>" +
      desc +
      '<div class="lookbook-actions">' +
      action +
      '<a class="btn btn-outline" href="' +
      href +
      '">' +
      escapeHtml(mount.getAttribute("data-label-details") || "") +
      "</a></div>" +
      "</div>";
  }

  function youtubeId(url) {
    var match = String(url || "").match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/);
    return match ? match[1] : "";
  }

  function mountVideo(container, url, poster) {
    if (!container || !url) return null;
    var id = youtubeId(url);
    container.hidden = false;
    if (id) {
      container.innerHTML =
        '<iframe src="https://www.youtube-nocookie.com/embed/' +
        encodeURIComponent(id) +
        '?autoplay=1&mute=1&rel=0" title="YouTube" allow="autoplay; encrypted-media" allowfullscreen loading="lazy"></iframe>';
      return container.querySelector("iframe");
    }
    container.innerHTML =
      '<video src="' +
      escapeHtml(url) +
      '" muted playsinline loop preload="metadata"' +
      (poster ? ' poster="' + escapeHtml(poster) + '"' : "") +
      "></video>";
    return container.querySelector("video");
  }

  function initProductsTabs() {
    var catalogRequest = null;
    function loadCatalog() {
      if (!catalogRequest) {
        var sdk = window.zid && window.zid.products && window.zid.products.list;
        catalogRequest = sdk
          ? Promise.resolve(window.zid.products.list({ page_size: 30 })).catch(function () {
              return fetchJson("/api/v1/products?page_size=30");
            })
          : fetchJson("/api/v1/products?page_size=30");
      }
      return catalogRequest.then(listFromPayload);
    }
    $all("[data-products-tabs]").forEach(function (root) {
      var tabs = $all("[data-tab-target]", root);
      var panels = $all("[data-tab-panel]", root);
      function activate(index) {
        tabs.forEach(function (tab) {
          var on = tab.getAttribute("data-tab-target") === String(index);
          tab.classList.toggle("is-active", on);
          tab.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (panel) {
          var on = panel.getAttribute("data-tab-panel") === String(index);
          panel.classList.toggle("is-active", on);
          panel.hidden = !on;
        });
      }
      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          activate(tab.getAttribute("data-tab-target"));
        });
      });
      var prev = $("[data-tabs-prev]", root);
      var next = $("[data-tabs-next]", root);
      function scrollActive(dir) {
        var panel = panels.filter(function (item) {
          return !item.hidden;
        })[0];
        var track = panel ? $("[data-tab-products]", panel) : null;
        if (!track) return;
        var amount = Math.max(180, Math.round(track.clientWidth * 0.8));
        var rtl = document.documentElement.dir === "rtl";
        track.scrollBy({ left: (rtl ? -dir : dir) * amount, behavior: reduceMotion() ? "auto" : "smooth" });
      }
      if (prev)
        prev.addEventListener("click", function () {
          scrollActive(-1);
        });
      if (next)
        next.addEventListener("click", function () {
          scrollActive(1);
        });
      $all("[data-tab-products]", root).forEach(function (mount) {
        if (mount.children.length) return;
        var source = mount.getAttribute("data-source") || "recent";
        var limit = parseInt(mount.getAttribute("data-limit") || "8", 10);
        var categoryId = mount.getAttribute("data-category-id") || "";
        var selectedIds = selectedProductIds(mount.getAttribute("data-selected-ids"));
        if (source === "selected") {
          if (!selectedIds.length) {
            mount.removeAttribute("aria-busy");
            return;
          }
          Promise.all(
            selectedIds.slice(0, limit).map(function (id) {
              return fetchJson("/api/v1/products/" + encodeURIComponent(id)).catch(function () {
                return null;
              });
            }),
          )
            .then(function (products) {
              var slice = products.filter(Boolean);
              mount.removeAttribute("aria-busy");
              mount.innerHTML = slice
                .map(function (product) {
                  return renderProductCard(product, mount);
                })
                .join("");
            })
            .catch(function () {
              mount.removeAttribute("aria-busy");
            });
          return;
        }
        var request =
          source === "category" && categoryId
            ? fetchJson("/api/v1/products?page_size=" + limit + "&categories=" + encodeURIComponent(categoryId))
                .then(listFromPayload)
                .catch(loadCatalog)
            : loadCatalog();
        request
          .then(function (products) {
            var list = products.slice();
            if (source === "sale") {
              var sale = list.filter(isSaleProduct);
              if (sale.length) list = sale;
            } else if (source === "best_sellers") {
              list = sortBestSellers(list);
            }
            var slice = list.slice(0, limit);
            mount.removeAttribute("aria-busy");
            mount.innerHTML = slice
              .map(function (product) {
                return renderProductCard(product, mount);
              })
              .join("");
          })
          .catch(function () {
            mount.removeAttribute("aria-busy");
          });
      });
    });
  }

  function fetchSelectedProducts(ids) {
    return Promise.all(
      ids.map(function (id) {
        return fetchJson("/api/v1/products/" + encodeURIComponent(id)).catch(function () {
          return null;
        });
      }),
    ).then(function (products) {
      return products.filter(Boolean);
    });
  }

  function initSelectedProducts() {
    $all("[data-selected-products]").forEach(function (mount) {
      var ids = selectedProductIds(mount.getAttribute("data-selected-ids"));
      if (!ids.length) return;
      fetchSelectedProducts(ids)
        .then(function (products) {
          mount.removeAttribute("aria-busy");
          var limit = parseInt(mount.getAttribute("data-limit") || String(products.length), 10);
          mount.innerHTML = products
            .slice(0, limit)
            .map(function (product) {
              return renderProductCard(product, mount);
            })
            .join("");
        })
        .catch(function () {
          mount.removeAttribute("aria-busy");
        });
    });
    $all("[data-selected-look-products]").forEach(function (mount) {
      var ids = selectedProductIds(mount.getAttribute("data-selected-ids"));
      if (!ids.length) return;
      fetchSelectedProducts(ids)
        .then(function (products) {
          mount.removeAttribute("aria-busy");
          mount.innerHTML = products
            .map(function (product, index) {
              return renderLookProduct(product, mount, index);
            })
            .join("");
        })
        .catch(function () {
          mount.removeAttribute("aria-busy");
        });
    });
    $all("[data-product-spotlight][data-selected-ids]").forEach(function (mount) {
      var id = selectedProductIds(mount.getAttribute("data-selected-ids"))[0];
      if (!id) return;
      fetchJson("/api/v1/products/" + encodeURIComponent(id))
        .then(function (product) {
          mount.removeAttribute("aria-busy");
          if (product && product.id) renderSpotlight(mount, product);
        })
        .catch(function () {
          mount.removeAttribute("aria-busy");
        });
    });
    $all("[data-selected-lookbook]").forEach(function (mount) {
      var ids = selectedProductIds(mount.getAttribute("data-selected-ids"));
      if (!ids.length) return;
      fetchSelectedProducts(ids)
        .then(function (products) {
          mount.removeAttribute("aria-busy");
          mount.innerHTML = products
            .map(function (product, index) {
              return renderLookbookCard(product, mount, index, products.length);
            })
            .join("");
          initLookbook();
        })
        .catch(function () {
          mount.removeAttribute("aria-busy");
        });
    });
  }

  function initSpotlightGallery() {
    document.addEventListener("click", function (event) {
      var thumb = event.target.closest("[data-spotlight-thumb]");
      if (!thumb) return;
      var root = thumb.closest("[data-product-spotlight]");
      var main = root ? $("[data-spotlight-main]", root) : null;
      if (!main) return;
      main.src = thumb.getAttribute("data-spotlight-thumb");
      $all("[data-spotlight-thumb]", root).forEach(function (node) {
        node.classList.toggle("is-active", node === thumb);
      });
    });
  }

  function initLookHotspots() {
    document.addEventListener("click", function (event) {
      var hotspot = event.target.closest("[data-look-hotspot]");
      if (!hotspot) return;
      var card = hotspot.closest("[data-lookbook-card]");
      var index = parseInt(hotspot.getAttribute("data-look-hotspot") || "0", 10);
      var product = card ? $('[data-look-product="' + index + '"]', card) : null;
      if (!product) return;
      product.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" });
      var focusable = product.querySelector("button, a");
      if (focusable) focusable.focus();
    });
  }

  function initVideoSections() {
    $all("[data-video-embed]").forEach(function (frame) {
      var button = $("[data-video-play]", frame);
      if (!button) return;
      button.addEventListener("click", function () {
        var poster = frame.querySelector("img");
        mountVideo(frame, frame.getAttribute("data-video-url"), poster ? poster.src : "");
        button.hidden = true;
        if (poster) poster.hidden = true;
      });
    });
    $all("[data-video-banner]").forEach(function (banner) {
      var url = banner.getAttribute("data-video-url") || "";
      var media = $("[data-video-banner-media]", banner);
      var play = $("[data-video-banner-play]", banner);
      var pause = $("[data-video-banner-pause]", banner);
      var shop = banner.querySelector(".video-banner-shop") || banner.querySelector(".lookbook-actions a");
      var poster = banner.querySelector(".video-banner-poster");
      if (shop) {
        shop.classList.add("video-banner-shop", "btn-primary");
        shop.classList.remove("btn-outline");
      }
      if (pause) {
        pause.classList.add("video-banner-pause");
        if (!pause.getAttribute("aria-label")) pause.setAttribute("aria-label", pause.textContent.trim());
      }
      function placePauseControl() {
        if (!pause) return;
        var mobile = window.matchMedia("(max-width: 767px)").matches;
        if (mobile) {
          pause.classList.add("video-banner-pause--media");
          if (pause.parentElement !== banner) banner.appendChild(pause);
        } else {
          pause.classList.remove("video-banner-pause--media");
          var actions = banner.querySelector(".lookbook-actions");
          if (actions && pause.parentElement !== actions) actions.insertBefore(pause, shop || null);
        }
      }
      function start() {
        var node = mountVideo(media, url, poster ? poster.src : "");
        if (poster) poster.hidden = true;
        if (play) play.hidden = true;
        if (pause && node && node.tagName === "VIDEO") pause.hidden = false;
        placePauseControl();
        if (node && node.play && !reduceMotion()) node.play().catch(function () {});
      }
      placePauseControl();
      window.addEventListener("resize", placePauseControl);
      if (play) play.addEventListener("click", start);
      if (pause)
        pause.addEventListener("click", function () {
          var video = media ? media.querySelector("video") : null;
          if (!video) return;
          if (video.paused) video.play().catch(function () {});
          else video.pause();
        });
      if (url && !reduceMotion() && !youtubeId(url)) start();
    });
    initFilmEdit();
  }

  function filmLabels(frame) {
    var ar = (document.documentElement.lang || "ar").indexOf("ar") === 0;
    return {
      play: (frame && frame.getAttribute("data-label-play")) || (ar ? "تشغيل الفيديو" : "Play video"),
      pause: (frame && frame.getAttribute("data-label-pause")) || (ar ? "إيقاف الفيديو" : "Pause video"),
      mute: (frame && frame.getAttribute("data-label-mute")) || (ar ? "كتم الصوت" : "Mute video"),
      unmute: (frame && frame.getAttribute("data-label-unmute")) || (ar ? "تشغيل الصوت" : "Unmute video"),
    };
  }

  function ensureFilmControls(frame) {
    if (!frame || frame.querySelector(".film-controls")) return;
    var labels = filmLabels(frame);
    var wrap = document.createElement("div");
    wrap.className = "film-controls";
    wrap.innerHTML =
      '<button class="film-controls__btn" type="button" data-film-play aria-label="' +
      labels.play +
      '"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 6.5v11l9-5.5-9-5.5z"/></svg></button>' +
      '<button class="film-controls__btn" type="button" data-film-mute aria-pressed="true" aria-label="' +
      labels.unmute +
      '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 10v4h3l4 3V7L8 10H5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 9.5l4 5M20 9.5l-4 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>';
    frame.appendChild(wrap);
  }

  function bindFilmMedia(root, frame, video) {
    if (!video || video.dataset.filmBound === "1") return;
    video.dataset.filmBound = "1";
    video.controls = false;
    video.removeAttribute("controls");
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    var labels = filmLabels(frame);
    video.addEventListener("error", function () {
      var src = video.getAttribute("src") || video.currentSrc;
      if (!src || frame.querySelector("iframe")) return;
      var iframe = document.createElement("iframe");
      iframe.src = src;
      iframe.title = labels.play;
      iframe.setAttribute("allowfullscreen", "");
      video.replaceWith(iframe);
      var controls = frame.querySelector(".film-controls");
      if (controls) controls.hidden = true;
    });
    var play = frame.querySelector("[data-film-play]");
    var mute = frame.querySelector("[data-film-mute]");
    function syncAspect() {
      if ((root.getAttribute("data-aspect") || "auto") !== "auto") return;
      if (!video.videoWidth || !video.videoHeight) return;
      root.setAttribute("data-detected-aspect", video.videoHeight > video.videoWidth ? "portrait" : "landscape");
    }
    video.addEventListener("loadedmetadata", syncAspect);
    if (video.readyState >= 1) syncAspect();
    if (play) {
      play.addEventListener("click", function () {
        if (video.paused) video.play().catch(function () {});
        else video.pause();
      });
    }
    video.addEventListener("play", function () {
      if (play) play.setAttribute("aria-label", labels.pause);
    });
    video.addEventListener("pause", function () {
      if (play) play.setAttribute("aria-label", labels.play);
    });
    if (mute) {
      mute.addEventListener("click", function () {
        video.muted = !video.muted;
        mute.setAttribute("aria-pressed", video.muted ? "true" : "false");
        mute.setAttribute("aria-label", video.muted ? labels.unmute : labels.mute);
      });
    }
  }

  function initFilmEdit() {
    $all(".film-edit").forEach(function (root) {
      if (!root.getAttribute("data-aspect")) root.setAttribute("data-aspect", "auto");
      var frame = root.querySelector(".video-frame, [data-film-video]");
      if (!frame) return;
      frame.classList.add("film-edit__video");
      var iframe = frame.querySelector("iframe");
      var video = frame.querySelector("video");
      if (!video && iframe) {
        var src = iframe.getAttribute("src") || "";
        if (/\.(mp4|webm|mov)(\?|$)/i.test(src) || src.indexOf("media.zid.store") !== -1) {
          video = document.createElement("video");
          video.src = src;
          video.muted = true;
          video.loop = true;
          video.playsInline = true;
          video.preload = "metadata";
          iframe.replaceWith(video);
        }
      }
      if (video) {
        ensureFilmControls(frame);
        bindFilmMedia(root, frame, video);
      }
      var grid = root.querySelector(".product-grid");
      if (grid) {
        grid.classList.add("film-edit__grid");
        if (grid.parentNode) grid.parentNode.classList.add("film-edit__products");
      }
    });
  }

  function isMobileCards() {
    return window.matchMedia("(max-width: 767px)").matches;
  }

  function ensureCardTools(card) {
    var body = card.querySelector(".product-body");
    var price = body && body.querySelector(".price-row");
    if (!body || !price) return null;
    var values = price.querySelector(".price-row__values");
    if (!values) {
      values = document.createElement("div");
      values.className = "price-row__values";
      while (price.firstChild) values.appendChild(price.firstChild);
      price.appendChild(values);
    }
    var tools = price.querySelector(".product-card__tools");
    if (!tools) {
      tools = document.createElement("div");
      tools.className = "product-card__tools";
      price.appendChild(tools);
    }
    return tools;
  }

  function placeCardIcons() {
    var mobile = isMobileCards();
    $all(".product-card").forEach(function (card) {
      var media = card.querySelector(".product-media");
      var tools = ensureCardTools(card);
      if (!media || !tools) return;
      var wishMedia = media.querySelector(".wish-btn");
      var compareMedia = media.querySelector(".compare-toggle");
      var wishBody = tools.querySelector(".wish-btn");
      var compareBody = tools.querySelector(".compare-toggle");
      if (mobile) {
        if (wishBody) wishBody.hidden = false;
        if (compareBody) compareBody.hidden = false;
        if (wishMedia && !wishBody) {
          wishMedia.classList.add("wish-btn--body");
          tools.appendChild(wishMedia);
        } else if (wishMedia && wishBody && wishMedia !== wishBody) {
          wishMedia.hidden = true;
        }
        if (compareMedia && !compareBody) {
          compareMedia.classList.add("compare-toggle--body");
          tools.appendChild(compareMedia);
        } else if (compareMedia && compareBody && compareMedia !== compareBody) {
          compareMedia.hidden = true;
        }
      } else {
        if (wishBody && wishMedia && wishBody !== wishMedia) wishBody.hidden = true;
        if (compareBody && compareMedia && compareBody !== compareMedia) compareBody.hidden = true;
        if (wishMedia) wishMedia.hidden = false;
        if (compareMedia) compareMedia.hidden = false;
        if (wishBody && !wishMedia) {
          wishBody.classList.remove("wish-btn--body");
          media.appendChild(wishBody);
        }
        if (compareBody && !compareMedia) {
          compareBody.classList.remove("compare-toggle--body");
          media.appendChild(compareBody);
        }
      }
    });
  }

  function alignProductCards() {
    $all(".product-card").forEach(function (card) {
      var media = card.querySelector(".product-media");
      var body = card.querySelector(".product-body");
      var title = body && body.querySelector(".product-title");
      var price = body && body.querySelector(".price-row");
      if (title && price && title.nextElementSibling !== price) title.after(price);
      var cta = body && body.querySelector(".btn, .product-card__cta");
      if (price && cta && price.nextElementSibling !== cta) price.after(cta);
      $all(".compare-toggle", card).forEach(function (btn) {
        var label = btn.getAttribute("aria-label") || btn.getAttribute("title") || btn.textContent.trim() || i18n.addToCompare || "Add to compare";
        btn.setAttribute("aria-label", label);
        btn.setAttribute("title", label);
        if (!btn.querySelector("svg")) {
          btn.innerHTML =
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 7h11M8 12h11M8 17h11M5 7h.01M5 12h.01M5 17h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
        }
      });
    });
    placeCardIcons();
  }
  window.atheerPlaceCardIcons = placeCardIcons;

  function pickBalancedCols(count, maxCols) {
    if (count <= 1) return 1;
    var cap = Math.max(1, Math.min(maxCols, count));
    for (var cols = cap; cols >= 2; cols -= 1) {
      if (count % cols === 0) return cols;
    }
    return cap;
  }

  function visibleGridItems(grid) {
    return Array.prototype.filter.call(grid.children, function (child) {
      return child.nodeType === 1 && getComputedStyle(child).display !== "none";
    });
  }

  function centerLastRow(grid, cols) {
    var items = visibleGridItems(grid);
    items.forEach(function (item) {
      item.style.gridColumn = "";
    });
    if (!cols || items.length <= cols) return;
    var rem = items.length % cols;
    if (!rem) return;
    var start = Math.floor((cols - rem) / 2) + 1;
    items[items.length - rem].style.gridColumn = start + " / span 1";
  }

  function balanceSectionGrids() {
    var width = window.innerWidth;
    var specs = [
      { sel: ".trust-strip", max: width >= 1100 ? 4 : width >= 768 ? 2 : 1 },
      { sel: ".family-grid", max: width >= 768 ? 3 : 2 },
      { sel: ".features-icons", max: width >= 1200 ? 6 : width >= 768 ? 3 : 2 },
      { sel: ".house-links", max: width >= 768 ? 4 : 1 },
      { sel: ".scent-stories", max: width >= 1100 ? 4 : width >= 768 ? 2 : 1 },
      { sel: ".journal-rail", max: width >= 1100 ? 4 : width >= 768 ? 2 : 1 },
      { sel: ".instagram-gallery", max: width >= 768 ? 4 : 2 },
      { sel: ".stagger-looks", max: width >= 768 ? 3 : 2 },
      { sel: ".reels", max: width >= 1100 ? 4 : width >= 768 ? 3 : 2 },
      { sel: ".circle-strip", max: width >= 1100 ? 6 : width >= 768 ? 4 : 3 },
    ];
    $all(".brand-grid").forEach(function (grid) {
      var count = visibleGridItems(grid).length;
      grid.setAttribute("data-brand-rail", width < 768 && count > 6 ? "true" : "false");
    });
    specs.forEach(function (spec) {
      $all(spec.sel).forEach(function (grid) {
        var count = visibleGridItems(grid).length;
        if (!count) return;
        var cols = pickBalancedCols(count, spec.max);
        grid.style.setProperty("--balanced-cols", String(cols));
        grid.setAttribute("data-balanced-cols", String(cols));
        if (spec.sel === ".reels" && width < 768) {
          centerLastRow(grid, 0);
          return;
        }
        centerLastRow(grid, cols);
      });
    });
    $all(".product-grid").forEach(function (grid) {
      if (grid.closest(".product-carousel") || grid.getAttribute("data-view") === "list") return;
      var count = grid.querySelectorAll(":scope > .product-card, :scope > article").length;
      if (!count) return;
      var max = width >= 1024 ? Number(getComputedStyle(document.documentElement).getPropertyValue("--cols-desktop")) || 4 : width >= 768 ? 3 : Number(getComputedStyle(document.documentElement).getPropertyValue("--cols-mobile")) || 2;
      var cols = count < max ? pickBalancedCols(count, max) : max;
      if (count < max) {
        grid.style.setProperty("--grid-fit-cols", String(cols));
        grid.setAttribute("data-fit-cols", String(cols));
      } else {
        grid.style.removeProperty("--grid-fit-cols");
        grid.removeAttribute("data-fit-cols");
      }
      centerLastRow(grid, cols);
    });
  }

  function ensureMobileWhatsAppNav() {
    var nav = document.querySelector(".bottom-nav");
    if (!nav || nav.querySelector("[data-nav-whatsapp]")) return;
    var placement = document.documentElement.getAttribute("data-wa-mobile") || "nav";
    if (placement === "float") return;
    var source = document.querySelector('.chat-stack a[href*="wa.me"]');
    if (!source) return;
    var slot = document.documentElement.getAttribute("data-wa-slot") || "add";
    var link = document.createElement("a");
    link.href = source.getAttribute("href");
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("data-nav-whatsapp", "");
    link.innerHTML =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4.4A7.6 7.6 0 0 0 5.3 16.1L4.4 19.6l3.6-.9A7.6 7.6 0 1 0 12 4.4z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.2 9.6c.2 2.3 2.9 5 5.2 5.2.4 0 .8-.3.9-.7l.3-1.1-1.8-.7-.6.7c-1-.4-1.9-1.3-2.3-2.3l.7-.6-.7-1.8-1.1.3c-.4.1-.7.5-.6.9z" fill="currentColor"/></svg><span>' +
      ((document.documentElement.lang || "ar").indexOf("ar") === 0 ? "واتساب" : "WhatsApp") +
      "</span>";
    if (slot === "replace_account") {
      var account = nav.querySelector('a[href*="profile"], a[href*="account"]');
      if (account) account.replaceWith(link);
      else nav.appendChild(link);
    } else {
      nav.classList.add("bottom-nav--with-wa");
      nav.appendChild(link);
    }
  }

  function fillSparseEditGrids() {
    var mounts = $all(".banner-edit .product-grid, .film-edit .product-grid");
    if (!mounts.length) return;
    var sdk = window.zid && window.zid.products && window.zid.products.list;
    var request = sdk
      ? Promise.resolve(window.zid.products.list({ page_size: 12 })).catch(function () {
          return fetchJson("/api/v1/products?page_size=12");
        })
      : fetchJson("/api/v1/products?page_size=12");
    request.then(listFromPayload).then(function (products) {
      mounts.forEach(function (mount) {
        var want = 4;
        if (mount.children.length >= want) return;
        var seen = {};
        $all("[data-product-card]", mount).forEach(function (card) {
          seen[card.getAttribute("data-product-card")] = true;
        });
        products.forEach(function (product) {
          if (mount.children.length >= want) return;
          if (seen[product.id]) return;
          mount.insertAdjacentHTML("beforeend", renderProductCard(product, mount));
        });
        alignProductCards();
        balanceSectionGrids();
      });
    }).catch(function () {});
  }

  function layoutScentFinder() {
    $all(".scent-finder fieldset").forEach(function (fieldset, index) {
      var legend = fieldset.querySelector("legend");
      if (legend) {
        legend.classList.remove("visually-hidden");
        legend.removeAttribute("hidden");
      }
      var prompt = fieldset.querySelector(".scent-finder__prompt");
      if (prompt) prompt.remove();
      var options = fieldset.querySelector(".finder-options, .scent-finder__choices");
      if (legend && options && legend.nextElementSibling !== options) {
        fieldset.insertBefore(legend, options);
      }
      if (legend && !legend.getAttribute("data-step")) {
        legend.setAttribute("data-step", String(index + 1));
      }
      if (fieldset.querySelector(".scent-finder__choices")) return;
      var wrap = document.createElement("div");
      wrap.className = "scent-finder__choices";
      $all(":scope > label, :scope > .choice", fieldset).forEach(function (choice) {
        wrap.appendChild(choice);
      });
      if (wrap.children.length) fieldset.appendChild(wrap);
    });
  }

  function initNewsletter() {
    $all("[data-newsletter]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var status = $("[data-newsletter-status]", form);
        var emailInput = form.querySelector('input[type="email"]');
        var email = emailInput ? emailInput.value.trim() : "";
        var consent = form.querySelector('input[name="consent"]');
        function show(message) {
          if (!status) return;
          status.hidden = false;
          status.textContent = message;
        }
        if (!email || (consent && !consent.checked)) {
          form.reportValidity();
          return;
        }
        var subscribeUrl = sameOriginUrl(form.getAttribute("data-subscribe-url") || "");
        var fallbackEmail = form.getAttribute("data-fallback-email") || "";
        var fallbackWhatsapp = (form.getAttribute("data-fallback-whatsapp") || "").replace(/\D/g, "");
        function fallback() {
          if (fallbackEmail) {
            window.location.href =
              "mailto:" +
              fallbackEmail +
              "?subject=" +
              encodeURIComponent("Newsletter") +
              "&body=" +
              encodeURIComponent(email);
            show(form.getAttribute("data-success") || "");
            return;
          }
          if (fallbackWhatsapp) {
            window.open(
              "https://wa.me/" + fallbackWhatsapp + "?text=" + encodeURIComponent(email),
              "_blank",
              "noopener",
            );
            show(form.getAttribute("data-success") || "");
            return;
          }
          show(form.getAttribute("data-login") || form.getAttribute("data-error") || "");
        }
        if (form.getAttribute("data-subscribe-url") && !subscribeUrl) {
          toast(i18n.crossOriginRefused || "This action was refused because it did not come from this store.");
          show(form.getAttribute("data-error") || "");
          return;
        }
        if (subscribeUrl) {
          var body = new FormData();
          body.append(form.getAttribute("data-email-field") || "EMAIL", email);
          fetch(subscribeUrl, { method: "POST", body: body, credentials: "same-origin" })
            .then(function (res) {
              if (res.status === 403) {
                toast(i18n.crossOriginRefused || "This action was refused because it did not come from this store.");
                show(form.getAttribute("data-error") || "");
                return;
              }
              if (!res.ok) throw new Error("subscribe");
              show(form.getAttribute("data-success") || "");
            })
            .catch(fallback);
          return;
        }
        if (window.zid && window.zid.account && window.zid.account.get) {
          window.zid.account
            .get()
            .then(function (account) {
              if (!account || !account.email || !account.name) throw new Error("guest");
              return window.zid.account.update({
                name: account.name,
                email: email || account.email,
                is_newsletter_subscriber: true,
              });
            })
            .then(function () {
              show(form.getAttribute("data-success") || "");
            })
            .catch(function (err) {
              if (toastWriteError(err)) {
                show(form.getAttribute("data-error") || "");
                return;
              }
              fallback();
            });
          return;
        }
        fallback();
      });
    });
  }

  function initLookbook() {
    $all("[data-lookbook]").forEach(function (root) {
      if (root.getAttribute("data-lookbook-ready")) return;
      var cards = $all("[data-lookbook-card]", root);
      if (!cards.length) return;
      root.setAttribute("data-lookbook-ready", "1");
      var index = 0;
      var count = $("[data-lookbook-count]", root);
      function show(next) {
        index = (next + cards.length) % cards.length;
        cards.forEach(function (card, i) {
          card.classList.toggle("is-active", i === index);
        });
        if (count) count.textContent = index + 1 + " / " + cards.length;
      }
      var prev = $("[data-lookbook-prev]", root);
      var next = $("[data-lookbook-next]", root);
      if (prev)
        prev.addEventListener("click", function () {
          show(index - 1);
        });
      if (next)
        next.addEventListener("click", function () {
          show(index + 1);
        });
      show(0);
    });
  }

  function initCountdown() {
    $all("[data-countdown]").forEach(function (root) {
      var end = Date.parse(root.getAttribute("data-countdown-end") || "");
      if (!end) end = Date.now() + 3 * 86400000;
      var days = $("[data-cd-days]", root);
      var hours = $("[data-cd-hours]", root);
      var minutes = $("[data-cd-minutes]", root);
      var seconds = $("[data-cd-seconds]", root);
      function pad(n) {
        return String(Math.max(0, n)).padStart(2, "0");
      }
      function tick() {
        var diff = Math.max(0, end - Date.now());
        var total = Math.floor(diff / 1000);
        var dayCount = Math.floor(total / 86400);
        var hourCount = Math.floor((total % 86400) / 3600);
        var minuteCount = Math.floor((total % 3600) / 60);
        var secondCount = total % 60;
        if (days) days.textContent = pad(dayCount);
        if (hours) hours.textContent = pad(hourCount);
        if (minutes) minutes.textContent = pad(minuteCount);
        if (seconds) seconds.textContent = pad(secondCount);
        if (window.AtheerPlural) {
          var locale = document.documentElement.lang || cfg.lang || "ar";
          [
            [days, "day", dayCount],
            [hours, "hour", hourCount],
            [minutes, "minute", minuteCount],
            [seconds, "second", secondCount],
          ].forEach(function (entry) {
            var label =
              entry[0] &&
              entry[0].parentElement &&
              (entry[0].parentElement.querySelector("[data-cd-unit]") || entry[0].parentElement.querySelector("span"));
            if (label) label.textContent = window.AtheerPlural.unit(entry[1], entry[2], locale);
          });
        }
      }
      tick();
      setInterval(tick, 1000);
    });
  }

  function formatBlogDates() {
    var locale = (document.documentElement.lang || cfg.lang || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar";
    $all("time[data-blog-date]").forEach(function (node) {
      var raw = node.getAttribute("datetime") || node.textContent || "";
      if (!/^\d{4}-\d{2}-\d{2}T/.test(raw.trim()) && !/^\d{4}-\d{2}-\d{2}T/.test((node.textContent || "").trim()))
        return;
      var date = new Date(raw);
      if (isNaN(date.getTime())) return;
      node.textContent = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(
        date,
      );
    });
  }

  function categoryHref(cat, base) {
    if (cat.url) return cat.url;
    var root = (base || "/categories").replace(/\/$/, "");
    return root + "/" + cat.id + "/" + encodeURIComponent(cat.slug || "");
  }

  function initMenuCategoryFallback() {
    var mounts = $all("[data-menu-categories-fallback]");
    if (!mounts.length) return;
    var sdk = window.zid && window.zid.categories && window.zid.categories.list;
    var request = sdk
      ? Promise.resolve(window.zid.categories.list()).catch(function () {
          return fetchJson("/api/v1/categories");
        })
      : fetchJson("/api/v1/categories");
    request
      .then(listFromPayload)
      .then(function (categories) {
        mounts.forEach(function (mount) {
          var base = mount.getAttribute("data-categories-url") || "/categories";
          if (mount.matches("nav")) {
            var list = mount.querySelector("ul");
            if (!list) return;
            var moreLabel = mount.getAttribute("data-more-label") || "More";
            list.innerHTML =
              categories
                .map(function (cat) {
                  var kids = cat.sub_categories || [];
                  var href = escapeHtml(categoryHref(cat, base));
                  var name = escapeHtml(cat.name || "");
                  if (!kids.length) return '<li class="nav-item"><a href="' + href + '">' + name + "</a></li>";
                  return (
                    '<li class="nav-item has-children"><a href="' +
                    href +
                    '" aria-haspopup="true" aria-expanded="false" data-nav-toggle>' +
                    name +
                    '<span class="nav-caret" aria-hidden="true"></span></a><div class="dropdown-panel" data-nav-panel><ul class="dropdown-list">' +
                    kids
                      .map(function (child) {
                        return (
                          '<li><a href="' +
                          escapeHtml(categoryHref(child, base)) +
                          '">' +
                          escapeHtml(child.name || "") +
                          "</a></li>"
                        );
                      })
                      .join("") +
                    "</ul></div></li>"
                  );
                })
                .join("") +
              '<li class="nav-item has-children nav-more" data-nav-more hidden><a href="/categories" aria-haspopup="true" aria-expanded="false" data-nav-toggle>' +
              escapeHtml(moreLabel) +
              '<span class="nav-caret" aria-hidden="true"></span></a><div class="dropdown-panel" data-nav-panel><ul class="dropdown-list" data-nav-more-list></ul></div></li>';
            initMainNav();
            fitMainNav();
            return;
          }
          mount.innerHTML = categories
            .map(function (cat) {
              var kids = cat.sub_categories || [];
              var html =
                '<p><a href="' + escapeHtml(categoryHref(cat, base)) + '">' + escapeHtml(cat.name || "") + "</a></p>";
              kids.forEach(function (child) {
                html +=
                  '<p><a href="' +
                  escapeHtml(categoryHref(child, base)) +
                  '">' +
                  escapeHtml(child.name || "") +
                  "</a></p>";
              });
              return html;
            })
            .join("");
        });
      })
      .catch(function () {});
  }

  function hydrateRelatedProducts() {
    $all("[data-related-hydrate]").forEach(function (card) {
      var id = card.getAttribute("data-related-hydrate");
      if (!id) return;
      fetch("/api/v1/products/" + encodeURIComponent(id), {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      })
        .then(function (res) {
          if (!res.ok) throw new Error("product");
          return res.json();
        })
        .then(function (payload) {
          var product = payload.product || payload;
          if (!product || !product.id) return;
          var image =
            (product.main_image && product.main_image.image && (product.main_image.image.medium || product.main_image.image.thumbnail)) ||
            "";
          var href = product.html_url || (product.slug ? "/products/" + product.slug : "#");
          var price = product.formatted_sale_price || product.formatted_price || "";
          var old = product.formatted_sale_price ? product.formatted_price || "" : "";
          card.innerHTML =
            '<div class="product-media"><a href="' +
            escapeHtml(href) +
            '"><img src="' +
            escapeHtml(image || "") +
            '" alt="' +
            escapeHtml(product.name || "") +
            '" width="320" height="400"></a></div><div class="product-body"><h3 class="product-title"><a href="' +
            escapeHtml(href) +
            '">' +
            escapeHtml(product.name || "") +
            '</a></h3><div class="price-row"><div class="price-row__values"><span class="price">' +
            priceHtml(price) +
            "</span>" +
            (old ? '<span class="price-old">' + priceHtml(old) + "</span>" : "") +
            '</div></div><button class="btn btn-primary btn-block product-card__cta" type="button" data-add-to-cart="' +
            escapeHtml(product.id) +
            '">' +
            escapeHtml(i18n.addToCart || "Add to cart") +
            "</button></div>";
          card.removeAttribute("data-related-hydrate");
        })
        .catch(function () {});
    });
  }

  function initFooterPages() {
    var mount = $("[data-footer-pages]");
    if (!mount) return;
    var policySlugs = [
      "refund-exchange-policy",
      "complaints-and-suggestions",
      "license",
      "privacy-policy",
      "terms-and-conditions",
    ];
    var sitemapUrl = mount.getAttribute("data-pages-sitemap") || "/sitemap_pages.xml";
    fetch(sitemapUrl, { credentials: "same-origin" })
      .then(function (res) {
        if (!res.ok) throw new Error("sitemap");
        return res.text();
      })
      .then(function (xml) {
        var urls = [];
        xml.replace(/<loc>\s*([^<]+)\s*<\/loc>/g, function (_, loc) {
          if (/\/pages\//.test(loc)) urls.push(loc.trim());
          return _;
        });
        return Promise.all(
          urls.map(function (url) {
            var slug = decodeURIComponent((url.split("/pages/")[1] || "").replace(/\/$/, ""));
            if (!slug) return Promise.resolve(null);
            return fetchJson("/api/v1/pages/" + encodeURIComponent(slug))
              .then(function (page) {
                return { title: page.title, url: url_for_page(slug, url) };
              })
              .catch(function () {
                return null;
              });
          }),
        );
      })
      .then(function (pages) {
        (pages || []).forEach(function (page) {
          if (!page || !page.title || page.title === "[]") return;
          var slug = decodeURIComponent((page.url.split("/pages/")[1] || "").replace(/\/$/, ""));
          if (policySlugs.indexOf(slug) !== -1) return;
          var exists = $all("a", mount).some(function (link) {
            return (link.getAttribute("href") || "").indexOf(slug) !== -1;
          });
          if (exists) return;
          var item = document.createElement("li");
          var link = document.createElement("a");
          link.href = page.url;
          link.textContent = page.title;
          item.appendChild(link);
          mount.appendChild(item);
        });
        normalizeBlogLinks(mount);
        layoutFooter();
      })
      .catch(function () {
        layoutFooter();
      });
  }

  function url_for_page(slug, fallback) {
    try {
      var parsed = new URL(fallback, window.location.origin);
      return parsed.pathname;
    } catch (err) {
      return "/pages/" + encodeURIComponent(slug);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    watchImageSizes();
    guardCheckoutLinks();
    alignProductCards();
    balanceSectionGrids();
    ensureMobileWhatsAppNav();
    initHero();
    initPromo();
    initBackdropGuard();
    if (inThemeEditor()) {
      document.addEventListener("click", function (event) {
        var link = event.target.closest("a[href]");
        if (!link) return;
        if (previewBlocksNavigation(link.getAttribute("href"))) event.preventDefault();
      }, true);
    }
    initReveal();
    initAnnouncement();
    normalizeBlogLinks();
    initMainNav();
    fitMainNav();
    bindNavFit();
    initMenuCategoryFallback();
    initFooterPages();
    layoutFooter();
    formatBlogDates();
    initHomeCatalogFallbacks();
    hydrateRelatedProducts();
    window.setTimeout(function () {
      alignProductCards();
      balanceSectionGrids();
      layoutScentFinder();
      ensureMobileWhatsAppNav();
      fillSparseEditGrids();
      initFilmEdit();
    }, 800);
    fillSparseEditGrids();
    hydrateRelatedProducts();
    window.addEventListener("resize", function () {
      placeCardIcons();
      balanceSectionGrids();
    });
    if (document.getElementById("product-form")) syncVariantSelection(document.getElementById("product-form"));
    initSelectedProducts();
    initProductsTabs();
    initSpotlightGallery();
    initLookHotspots();
    initVideoSections();
    layoutScentFinder();
    initNewsletter();
    normalizeBlogLinks();
    initLookbook();
    initCountdown();
    wrapPrices(document.body);
    window.atheerPriceHtml = priceHtml;
    window.atheerWrapPrices = wrapPrices;
    formatPluralCounts();
    syncRegionSwitcher();
    trackRecent();
    renderRecent();
    refreshCartCount();
    ["cartUpdated", "cart:updated", "zid:cart:updated", "zid-cart-updated", "vitrin:cart:updated"].forEach(
      function (name) {
        window.addEventListener(name, function () {
          refreshCartCount();
          if (openLayer === "cart-drawer") refreshCartDrawer();
        });
        document.addEventListener(name, function () {
          refreshCartCount();
          if (openLayer === "cart-drawer") refreshCartDrawer();
        });
      },
    );
    wrapPrices(document.body);
    hydrateCartPageImages();
    if (window.productObj && window.productObj.selected_product) {
      window.productObj.selected_product.selected_quantity = 1;
    }
  });
})();
