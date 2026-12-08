/* DCF page chrome: reading progress + comments slot + year */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    /* reading progress (article pages) */
    var bar = document.getElementById("progress");
    if (bar) {
      var update = function () {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
      };
      window.addEventListener("scroll", update, { passive: true });
      update();
    }

    /* comments: giscus if configured, graceful fallback otherwise */
    var slot = document.getElementById("giscus-slot");
    if (slot) {
      var cfg = window.DCF_GISCUS;
      if (cfg && cfg.repo && cfg.repoId) {
        var s = document.createElement("script");
        s.src = "https://giscus.app/client.js";
        s.setAttribute("data-repo", cfg.repo);
        s.setAttribute("data-repo-id", cfg.repoId);
        s.setAttribute("data-category", cfg.category || "Comments");
        s.setAttribute("data-category-id", cfg.categoryId || "");
        s.setAttribute("data-mapping", "pathname");
        s.setAttribute("data-strict", "0");
        s.setAttribute("data-reactions-enabled", "1");
        s.setAttribute("data-emit-metadata", "0");
        s.setAttribute("data-theme", "light");
        s.setAttribute("data-lang", window.i18nLang() === "zh" ? "zh-CN" : "en");
        s.setAttribute("crossorigin", "anonymous");
        s.async = true;
        slot.innerHTML = "";
        slot.appendChild(s);
      } else {
        var fb = document.createElement("div");
        fb.className = "comments-fallback";
        fb.setAttribute("data-i18n", "comments.soon");
        fb.textContent = window.i18nT ? window.i18nT("comments.soon") : "";
        slot.appendChild(fb);
        if (window.i18nT) window.i18nSet(window.i18nLang(), false);
      }
    }

    var y = document.getElementById("yearNow");
    if (y) y.textContent = new Date().getFullYear();
  });
})();

/* ============================================================
   DCF atmosphere — warm editorial ambience, translated, decorative.
   Adds a slim briefing ticker, heat pulse and entrance on post cards,
   a reading-time chip and a category reel. Never invents view counts.
   Honours reduced-motion and print.
   ============================================================ */
(function () {
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = function (k) { return typeof window.i18nT === "function" ? window.i18nT(k) : k; };
  var tidy = function (s) {
    return String(s).replace(/[<>&"]/g, function (c) {
      return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c];
    });
  };

  function ticker() {
    if (document.querySelector(".dcf-topbar")) return;
    var header = document.querySelector(".site-header");
    if (!header) return;
    var items = [T("dc.t1"), T("dc.t2"), T("dc.t3"), T("dc.t4"), T("dc.t5"), T("dc.t6")];
    var row = items.map(function (s) { return '<span class="dcf-topbar-item">' + tidy(s) + "</span>"; }).join("");
    var el = document.createElement("div");
    el.className = "dcf-topbar";
    el.setAttribute("aria-label", tidy(T("dc.notice")));
    el.innerHTML = '<span class="dcf-topbar-tag">' + tidy(T("dc.notice")) + "</span>" +
      '<div class="dcf-topbar-view"><div class="dcf-topbar-track">' + row + row + "</div></div>";
    header.insertAdjacentElement("afterend", el);
  }

  function readchip() {
    if (document.querySelector(".dcf-readchip")) return;
    var h = document.querySelector(".hero");
    if (!h) return;
    var el = document.createElement("div");
    el.className = "dcf-readchip";
    el.innerHTML = '<span class="dcf-heat"><i></i>' + tidy(T("dc.heat")) + "</span>";
    h.appendChild(el);
  }

  function cards() {
    if (reduced || !("IntersectionObserver" in window)) return;
    var host = document.querySelector(".post-grid");
    if (!host) return;
    var parent = host.parentElement;
    if (!parent || parent.querySelector(".dcf-cards-in")) return;
    parent.classList.add("dcf-cards-in");
    var nodes = parent.querySelectorAll(".post-card, article");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    nodes.forEach(function (el) { io.observe(el); });
  }

  function reel() {
    if (document.querySelector(".dcf-reel")) return;
    var footer = document.querySelector(".site-footer");
    if (!footer) return;
    var items = [T("dc.r1"), T("dc.r2"), T("dc.r3"), T("dc.r4"), T("dc.r5"), T("dc.r6")];
    var pills = items.map(function (s) { return '<span class="dcf-reel-pill">' + tidy(s) + "</span>"; }).join("");
    var el = document.createElement("div");
    el.className = "dcf-reel";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="container"><div class="dcf-reel-track">' + pills + pills + "</div></div>";
    footer.insertAdjacentElement("beforebegin", el);
  }

  function build() {
    try { ticker(); } catch (e) {}
    try { readchip(); } catch (e) {}
    try { cards(); } catch (e) {}
    try { reel(); } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  document.addEventListener("i18n:changed", function () {
    document.querySelectorAll(".dcf-topbar, .dcf-readchip, .dcf-reel").forEach(function (el) { el.remove(); });
    ticker(); readchip(); reel();
  });
})();
