/* =========================================================
   B FIT — landing page behaviour
   ========================================================= */
(function () {
  "use strict";

  /* ---------- CONFIG: fill these in before going live ---------- */
  var CONTACT = {
    // B FIT Django app: saves each request as a lead in the super admin Gym CRM
    // (Sales → Gym CRM, source "Website"). Change the host if the backend moves.
    endpoint: "https://bfit.byteboot.in/website/demo-request/",
    whatsapp: ""    // optional, e.g. "919876543210": also opens a WhatsApp chat after a successful request
  };
  var LANGS = ["ml", "en", "hi", "ta"];
  var DEFAULT_LANG = "ml";
  /* ------------------------------------------------------------- */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var D = window.I18N;
  var current = DEFAULT_LANG;

  /* ================= i18n ================= */
  // Capture the Malayalam strings that are already in the HTML (SEO source of truth).
  $$("[data-i18n]").forEach(function (el) { var k = el.dataset.i18n; if (!(k in D.ml)) D.ml[k] = el.textContent.trim(); });
  $$("[data-i18n-html]").forEach(function (el) { var k = el.dataset.i18nHtml; if (!(k in D.ml)) D.ml[k] = el.innerHTML.trim(); });
  $$("[data-i18n-ph]").forEach(function (el) { var k = el.dataset.i18nPh; if (!(k in D.ml)) D.ml[k] = el.getAttribute("placeholder"); });

  function t(key) {
    var v = D[current] && D[current][key];
    return v != null ? v : D.ml[key];
  }

  function setMeta(selector, attr, value) {
    var el = $(selector);
    if (el) el.setAttribute(attr, value);
  }

  function applyLang(lang, opts) {
    if (LANGS.indexOf(lang) === -1) lang = DEFAULT_LANG;
    current = lang;
    opts = opts || {};

    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml); });
    $$("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.dataset.i18nPh)); });

    document.title = t("meta.title");
    setMeta('meta[name="description"]', "content", t("meta.desc"));
    setMeta('meta[property="og:title"]', "content", t("meta.title"));
    setMeta('meta[property="og:description"]', "content", t("meta.desc"));
    setMeta('meta[property="og:locale"]', "content", t("_locale"));

    $("#langCurrent").textContent = t("_name");
    $$(".lang__menu [data-lang]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.lang === lang)); });
    $$(".foot__langs [data-lang]").forEach(function (b) { b.setAttribute("aria-current", String(b.dataset.lang === lang)); });

    try { localStorage.setItem("profit_lang", lang); } catch (e) { /* private mode */ }
    if (!opts.skipUrl && window.history && history.replaceState) {
      var url = new URL(location.href);
      if (lang === DEFAULT_LANG) url.searchParams.delete("lang"); else url.searchParams.set("lang", lang);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }

    buildMarquee();
    renderDate();
    resetFeed();
    if (typingStarted) typeFeedback();
  }

  function initialLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && LANGS.indexOf(q) !== -1) return q;
    try { var s = localStorage.getItem("profit_lang"); if (s && LANGS.indexOf(s) !== -1) return s; } catch (e) {}
    return DEFAULT_LANG;
  }

  // dropdown
  var lang = $("#lang"), langBtn = $("#langBtn");
  function closeLang() { lang.classList.remove("is-open"); langBtn.setAttribute("aria-expanded", "false"); }
  langBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = lang.classList.toggle("is-open");
    langBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", function (e) { if (!lang.contains(e.target)) closeLang(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeLang(); closeMenu(); } });
  $$("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      applyLang(b.dataset.lang);
      closeLang();
    });
  });

  /* ================= Nav ================= */
  var nav = $(".nav"), burger = $("#burger"), links = $("#navLinks");
  function closeMenu() { links.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", function () {
    var open = links.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });
  $$("a", links).forEach(function (a) { a.addEventListener("click", closeMenu); });

  var sticky = $("#stickyCta"), hero = $(".hero"), demo = $("#demo");
  var heroOut = false, demoIn = false;
  function updateSticky() { sticky.classList.toggle("is-visible", heroOut && !demoIn); }
  window.addEventListener("scroll", function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); }, { passive: true });

  /* ================= Reveal on scroll ================= */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 60 + "ms";
      io.observe(el);
    });

    new IntersectionObserver(function (en) { heroOut = !en[0].isIntersecting; updateSticky(); }, { threshold: 0.05 }).observe(hero);
    new IntersectionObserver(function (en) { demoIn = en[0].isIntersecting; updateSticky(); }, { threshold: 0.1 }).observe(demo);
  } else {
    document.documentElement.classList.add("no-js");
  }

  /* ================= Web console screenshot tabs ================= */
  var shotTabs = $$(".shots__tab");
  function selectShot(tab, focus) {
    shotTabs.forEach(function (b) {
      var on = b === tab;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(b.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    var n = tab.id.split("-").pop();
    $$(".shots__cap [data-shot]").forEach(function (s) { s.hidden = s.dataset.shot !== n; });
    if (focus) tab.focus();
  }
  shotTabs.forEach(function (b, i) {
    b.addEventListener("click", function () { selectShot(b); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectShot(shotTabs[(i + d + shotTabs.length) % shotTabs.length], true);
    });
  });

  /* ================= Marquee ================= */
  function buildMarquee() {
    var items = t("marquee") || [];
    var html = items.map(function (s) { return "<span>" + s + "</span>"; }).join("");
    $("#marquee").innerHTML = html + html; // doubled for seamless loop
  }

  /* ================= Live dashboard (rendered in real time) ================= */
  var nf = new Intl.NumberFormat("en-IN");
  var bars = $("#bars");
  var HOURS = 16; // 6am → 9pm
  var profile = [18, 62, 78, 55, 32, 22, 18, 20, 26, 30, 38, 64, 86, 92, 70, 40]; // typical gym rush
  var nowIdx = Math.max(0, Math.min(HOURS - 1, new Date().getHours() - 6));
  var barEls = [];
  for (var i = 0; i < HOURS; i++) {
    var b = document.createElement("i");
    var h = i < nowIdx ? profile[i] : i === nowIdx ? profile[i] * 0.6 : 6;
    b.style.setProperty("--h", "6%");
    if (i === nowIdx) b.className = "now";
    bars.appendChild(b);
    barEls.push({ el: b, h: h });
  }
  requestAnimationFrame(function () {
    setTimeout(function () { barEls.forEach(function (x) { x.el.style.setProperty("--h", x.h + "%"); }); }, 300);
  });

  var revenue = 342800, active = 486;
  function renderDate() {
    var loc = { ml: "ml-IN", en: "en-IN", hi: "hi-IN", ta: "ta-IN" }[current];
    try {
      $("#dashDate").textContent = new Date().toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" });
    } catch (e) { $("#dashDate").textContent = new Date().toDateString(); }
  }

  var feedIdx = 0, feedEl = $("#liveFeed");
  function showFeed() {
    var list = t("feed"); if (!list || !list.length) return;
    var it = list[feedIdx % list.length];
    feedEl.innerHTML = '<div class="feed__item"><svg class="ic"><use href="#' + it[0] + '"/></svg><b>' + it[1] + "</b><span>" + it[2] + "</span></div>";
    feedIdx++;
  }
  function resetFeed() { feedIdx = 0; showFeed(); }

  function tick() {
    var cur = barEls[nowIdx];
    cur.h = Math.min(98, cur.h + Math.random() * 6);
    cur.el.style.setProperty("--h", cur.h + "%");
    if (Math.random() > 0.4) { revenue += [500, 800, 1200, 1500, 4500][Math.floor(Math.random() * 5)]; $("#kRevenue").textContent = nf.format(revenue); }
    if (Math.random() > 0.75) { active += 1; $("#kActive").textContent = active; }
    showFeed();
  }

  /* ================= Live QR (regenerates like a rotating entry code) ================= */
  var qr = $("#qr"), qrBar = $("#qrBar"), N = 25, QR_MS = 6000;
  function finder(x, y, on) {
    for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) {
      var edge = r === 0 || r === 6 || c === 0 || c === 6;
      var core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      on[(y + r) * N + (x + c)] = edge || core ? 1 : 0;
    }
  }
  function reserved(x, y) {
    return (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  }
  function qrPath() {
    var on = new Array(N * N).fill(0);
    finder(0, 0, on); finder(N - 7, 0, on); finder(0, N - 7, on);
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      if (reserved(x, y)) continue;
      if (y === 6) { on[y * N + x] = x % 2 === 0 ? 1 : 0; continue; }
      if (x === 6) { on[y * N + x] = y % 2 === 0 ? 1 : 0; continue; }
      on[y * N + x] = Math.random() > 0.52 ? 1 : 0;
    }
    // small alignment pattern
    for (var r = -2; r <= 2; r++) for (var c = -2; c <= 2; c++) {
      var m = Math.max(Math.abs(r), Math.abs(c));
      on[(18 + r) * N + (18 + c)] = m === 1 ? 0 : 1;
    }
    var d = "";
    for (var k = 0; k < on.length; k++) if (on[k]) d += "M" + (k % N) + " " + Math.floor(k / N) + "h1v1h-1z";
    return d;
  }
  function drawQR() {
    qr.innerHTML = '<path fill="#111" d="' + qrPath() + '"/>';

    // countdown bar
    qrBar.style.transition = "none";
    qrBar.style.transform = "scaleX(1)";
    void qrBar.offsetWidth;
    qrBar.style.transition = "transform " + QR_MS + "ms linear";
    qrBar.style.transform = "scaleX(0)";
  }

  /* ================= Trainer feedback typing ================= */
  var typingStarted = false, typingTimer = null, typingEl = $("#typing");
  function graphemes(s) {
    if (window.Intl && Intl.Segmenter) {
      return Array.from(new Intl.Segmenter(current, { granularity: "grapheme" }).segment(s), function (x) { return x.segment; });
    }
    return Array.from(s);
  }
  function typeFeedback() {
    clearTimeout(typingTimer);
    var text = t("mock.feedback");
    if (reduceMotion) { typingEl.textContent = text; return; }
    var parts = graphemes(text), n = 0;
    typingEl.textContent = "";
    typingEl.classList.add("is-typing");
    (function step() {
      if (n >= parts.length) { typingEl.classList.remove("is-typing"); return; }
      typingEl.textContent += parts[n++];
      typingTimer = setTimeout(step, 38);
    })();
  }
  var meal = $(".meal");
  if ("IntersectionObserver" in window) {
    var mo = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { meal.classList.add("is-in"); typingStarted = true; typeFeedback(); mo.disconnect(); }
    }, { threshold: 0.4 });
    mo.observe(meal);
  } else { meal.classList.add("is-in"); }

  /* ================= Demo form ================= */
  var form = $("#demoForm"), note = $("#formNote");
  var fe = form.elements;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = {
      name: fe.name.value.trim(),
      gym: fe.gym.value.trim(),
      phone: fe.phone.value.trim(),
      city: fe.city.value.trim(),
      lang: current
    };
    var phoneOk = /^[0-9+\s-]{10,15}$/.test(data.phone) && data.phone.replace(/\D/g, "").length >= 10;
    fe.name.classList.toggle("is-invalid", !data.name);
    fe.gym.classList.toggle("is-invalid", !data.gym);
    fe.phone.classList.toggle("is-invalid", !phoneOk);
    if (!data.name || !data.gym || !phoneOk) {
      note.textContent = t("form.err"); note.classList.remove("is-ok");
      return;
    }

    data.website = fe.website.value; // honeypot, empty for real visitors

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    note.classList.remove("is-ok");
    note.textContent = "…";

    fetch(CONTACT.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status === 429 ? "rate" : "http");
      note.textContent = t("form.ok"); note.classList.add("is-ok");
      if (CONTACT.whatsapp) {
        var msg = t("form.msg") + "\n\nName: " + data.name + "\nGym: " + data.gym + "\nPhone: " + data.phone + (data.city ? "\nCity: " + data.city : "");
        window.open("https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
      }
      form.reset();
    }).catch(function (err) {
      note.textContent = t(err && err.message === "rate" ? "form.rate" : "form.fail");
    }).then(function () { btn.disabled = false; });
  });

  /* ================= Boot ================= */
  $("#year").textContent = new Date().getFullYear();
  applyLang(initialLang(), { skipUrl: !new URLSearchParams(location.search).get("lang") && initialLang() === DEFAULT_LANG });
  drawQR();
  // Online enrolment section: a gym's printed join QR (static, unlike the rotating entry code)
  var enrolQr = $("#enrolQr");
  if (enrolQr) enrolQr.innerHTML = '<path fill="#17150F" d="' + qrPath() + '"/>';
  if (!reduceMotion) {
    setInterval(tick, 2800);
    setInterval(drawQR, QR_MS);
  }
})();
