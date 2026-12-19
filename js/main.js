/* ============================================================================
   Monkey Island — Little Pirates Edition · page logic

   1. Download links  — points every download button at your GitHub Release.
   2. Download counts — logs each click as a GoatCounter event.
   3. Language switch — EN/ES/TR, swapping the interface text and the logo.

   ───────────────────────────────────────────────────────────────────────────
   English text is read straight from index.html, so it is written once there.
   Spanish & Turkish live in js/locales.js. Nothing is duplicated.
   ========================================================================== */
(function () {
  "use strict";

  /* ---- 1 + 2.  CONFIG — change these two lines to your repo & release tag.
     Buttons point at:  https://github.com/<REPO>/releases/download/<TAG>/<file>  */
  const REPO = "alpoktem/mi4kids";   // GitHub user/repo (hosts the PDF Releases)
  const TAG  = "v1.2";               // release tag

  const base = "https://github.com/" + REPO + "/releases/download/" + TAG + "/";
  document.querySelectorAll("a.btn[data-file]").forEach(function (a) {
    a.href = base + a.dataset.file;
    a.addEventListener("click", function () {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({
          path:  "download/" + a.dataset.file,
          title: "Download: " + a.dataset.file,
          event: true
        });
      }
    });
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Video — paste the YouTube video id of your Short here after uploading.
     Leave it "" and the video section stays hidden.
     (From a URL like youtube.com/shorts/ABC123xyz  the id is  ABC123xyz.)     */
  const YT_SHORT_ID = "t34ruis09eU";
  const videoSection = document.getElementById("video");
  if (videoSection && YT_SHORT_ID) {
    const frame = document.getElementById("yt-embed");
    if (frame) frame.src = "https://www.youtube.com/embed/" + YT_SHORT_ID;
    videoSection.hidden = false;
  }

  /* ---- 3.  Language switcher --------------------------------------------- */
  // English comes from the HTML itself; ES/TR override it from js/locales.js.
  const nodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n]"));
  const EN = {};
  nodes.forEach(function (el) { EN[el.dataset.i18n] = el.innerHTML; });

  const DICT = Object.assign({ en: EN }, window.LOCALES || {});

  function setLang(lang) {
    const dict = DICT[lang] || EN;
    nodes.forEach(function (el) {
      const v = dict[el.dataset.i18n];
      if (v != null) el.innerHTML = v;
    });
    // Show the matching logo, hide the others (all are preloaded in the HTML)
    document.querySelectorAll("img.logo").forEach(function (im) {
      im.hidden = !im.classList.contains("logo-" + lang);
    });
    document.documentElement.lang = lang;
    document.querySelectorAll(".langbtn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.lang === lang);
    });
    try { localStorage.setItem("mi_lang", lang); } catch (e) {}
  }

  document.querySelectorAll(".langbtn").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); });
  });

  // Pick saved choice, else the visitor's browser language, else English.
  let startLang = "en";
  try {
    const saved = localStorage.getItem("mi_lang");
    if (saved && DICT[saved]) {
      startLang = saved;
    } else {
      const n = (navigator.language || "").slice(0, 2).toLowerCase();
      if (DICT[n]) startLang = n;
    }
  } catch (e) {}
  setLang(startLang);
})();
