/* MyST-Railway — Cloudflare Pages companion site.
 *
 * 1) FA/EN language switcher: toggles the [data-lang-block] sections,
 *    flips document direction (rtl for فارسی, ltr for English) and
 *    remembers the choice in localStorage.
 * 2) Node-status button: calls the Pages Function at /api/status
 *    (see ../functions/api/status.js), which proxies the Node UI
 *    healthcheck using the MYST_NODE_URL env var configured in
 *    Cloudflare Pages settings.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "myst-railway-lang";

  function applyLang(lang) {
    if (lang !== "fa" && lang !== "en") lang = "fa";
    document.body.dataset.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";

    document.querySelectorAll("[data-lang-block]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang-block") !== lang;
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.setLang === lang ? "true" : "false");
    });

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* private mode */ }
  }

  function initLang() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    if (saved) return applyLang(saved);
    var nav = (navigator.language || "").toLowerCase();
    applyLang(nav.indexOf("fa") === 0 || nav.indexOf("ar") === 0 ? "fa" : "en");
  }

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { applyLang(btn.dataset.setLang); });
  });

  // Footer cross-language links.
  document.querySelectorAll("[data-set-lang-link]").forEach(function (link) {
    link.addEventListener("click", function (ev) {
      ev.preventDefault();
      applyLang(link.dataset.setLangLink);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  initLang();

  /* ---------------- Node status ---------------- */

  var MESSAGES = {
    fa: {
      checking: "در حال بررسی وضعیت نود…",
      "no-function": [
        "تابع وضعیت (‎/api/status‎) پیدا نشد.",
        "احتمالاً سایت به‌صورت استاتیک ساده منتشر شده یا پوشه‌ی functions در خروجی build نیست.",
        "راهنمای کامل: cloudflare-pages/README.md در ریپوی گیت‌هاب."
      ].join("\n"),
      failed: "خطا در ارتباط با تابع وضعیت. جزئیات در کنسول مرورگر (F12) است."
    },
    en: {
      checking: "Checking node status…",
      "no-function": [
        "Status endpoint (/api/status) not found.",
        "The site may have been deployed as plain static assets, or the functions/ folder is missing from the build output.",
        "See cloudflare-pages/README.md in the GitHub repo."
      ].join("\n"),
      failed: "Failed to reach the status function. Details are in the browser console (F12)."
    }
  };

  function setOutputs(text) {
    document.querySelectorAll(".js-status-out").forEach(function (el) {
      el.textContent = text;
    });
  }

  function setButtonsDisabled(disabled) {
    document.querySelectorAll(".js-status-btn").forEach(function (btn) {
      btn.disabled = disabled;
    });
  }

  async function checkStatus() {
    var lang = document.body.dataset.lang === "en" ? "en" : "fa";
    var msg = MESSAGES[lang];
    setButtonsDisabled(true);
    setOutputs(msg.checking);
    try {
      var res = await fetch("/api/status", { headers: { "Accept": "application/json" } });
      var data = null;
      try { data = await res.json(); } catch (e) { data = null; }
      if (!data) {
        setOutputs(msg["no-function"]);
      } else {
        setOutputs(JSON.stringify(data, null, 2));
      }
    } catch (err) {
      console.error(err);
      setOutputs(msg.failed);
    } finally {
      setButtonsDisabled(false);
    }
  }

  document.querySelectorAll(".js-status-btn").forEach(function (btn) {
    btn.addEventListener("click", checkStatus);
  });
})();
