(function (root) {
  var AR = {
    day: { zero: "أيام", one: "يوم", two: "يومان", few: "أيام", many: "يومًا", other: "يوم" },
    hour: { zero: "ساعات", one: "ساعة", two: "ساعتان", few: "ساعات", many: "ساعة", other: "ساعة" },
    minute: { zero: "دقائق", one: "دقيقة", two: "دقيقتان", few: "دقائق", many: "دقيقة", other: "دقيقة" },
    second: { zero: "ثوانٍ", one: "ثانية", two: "ثانيتان", few: "ثوانٍ", many: "ثانية", other: "ثانية" },
    product: { zero: "منتجات", one: "منتج", two: "منتجان", few: "منتجات", many: "منتجًا", other: "منتج" },
    review: { zero: "تقييمات", one: "تقييم", two: "تقييمان", few: "تقييمات", many: "تقييمًا", other: "تقييم" },
  };
  var EN = {
    day: ["day", "days"],
    hour: ["hour", "hours"],
    minute: ["minute", "minutes"],
    second: ["second", "seconds"],
    product: ["product", "products"],
    review: ["review", "reviews"],
  };

  function localeOf(locale) {
    var lang = String(locale || (root.document && root.document.documentElement.lang) || "ar").toLowerCase();
    return lang.indexOf("en") === 0 ? "en" : "ar";
  }

  function category(count, locale) {
    var n = Math.abs(Number(count) || 0);
    try {
      return new Intl.PluralRules(localeOf(locale)).select(n);
    } catch (err) {
      return n === 1 ? "one" : "other";
    }
  }

  function unit(kind, count, locale) {
    var lang = localeOf(locale);
    var n = Math.abs(Number(count) || 0);
    if (lang === "ar") return (AR[kind] && AR[kind][category(n, lang)]) || "";
    var pair = EN[kind] || ["", ""];
    return n === 1 ? pair[0] : pair[1];
  }

  function phrase(kind, count, locale) {
    var n = Math.max(0, Number(count) || 0);
    return String(n) + " " + unit(kind, n, locale);
  }

  root.AtheerPlural = { category: category, unit: unit, phrase: phrase, localeOf: localeOf };
})(typeof window !== "undefined" ? window : globalThis);
