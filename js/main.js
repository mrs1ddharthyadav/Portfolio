// Progressive enhancements. Every piece of content is in the HTML and readable without this file.
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- theme toggle ---------- */
  var toggle = document.querySelector("[data-theme-toggle]");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    if (toggle) toggle.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
    if (themeMeta) themeMeta.setAttribute("content", t === "dark" ? "#121210" : "#F4F1EA");
  }
  applyTheme(root.getAttribute("data-theme") || "light");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- terminal: type the test run line by line ---------- */
  var term = document.querySelector("[data-terminal]");
  var replay = document.querySelector("[data-replay]");
  var runTimers = [];
  function runTerminal() {
    if (!term) return;
    runTimers.forEach(clearTimeout);
    runTimers = [];
    var lines = Array.prototype.slice.call(term.querySelectorAll("p"));
    if (reduceMotion) { term.classList.remove("is-running"); return; }
    lines.forEach(function (l) { l.classList.remove("is-shown"); });
    term.classList.add("is-running");
    var t = 250;
    lines.forEach(function (line, i) {
      // pause a little longer on the command and on each file header
      t += i === 1 ? 700 : line.classList.contains("t-file") ? 350 : 220;
      runTimers.push(setTimeout(function () { line.classList.add("is-shown"); }, t));
    });
  }
  if (term) {
    // start when the terminal is on screen
    if ("IntersectionObserver" in window) {
      var started = false;
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting && !started) { started = true; runTerminal(); obs.disconnect(); }
      }, { threshold: 0.3 }).observe(term);
    } else {
      runTerminal();
    }
  }
  if (replay) replay.addEventListener("click", runTerminal);

  /* ---------- count-up numbers ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, end = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = 900 + end * 6;
        function step(ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur);
          el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        }
        el.textContent = "0";
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------- highlight the nav link for the section in view ---------- */
  var navLinks = document.querySelectorAll('.nav a[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        var link = byId[e.target.id];
        if (link) link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) navIO.observe(s);
    });
  }

  /* ---------- bug hunt ---------- */
  var bug = document.querySelector("[data-bug]");
  var report = document.querySelector("[data-report]");
  var hunt = document.querySelector("[data-hunt]");
  var huntText = document.querySelector("[data-hunt-text]");
  var bugCount = document.querySelector("[data-bug-count]");
  var found = false;
  try { found = sessionStorage.getItem("bug-found") === "1"; } catch (e) {}

  function markFound() {
    if (bug) {
      bug.classList.add("is-found");
      bug.setAttribute("aria-label", "Calibration. Bug found and fixed.");
    }
    if (hunt) hunt.classList.add("is-done");
    if (huntText) huntText.textContent = "1 of 1 bug found. Nice eye.";
    if (bugCount) bugCount.textContent = "1";
  }
  function tuckHunt(delay) {
    if (hunt) setTimeout(function () { hunt.classList.add("is-tucked"); }, delay);
  }
  if (found) { markFound(); tuckHunt(0); }
  if (report) report.addEventListener("close", function () { tuckHunt(2500); });

  if (bug && report && typeof report.showModal === "function") {
    bug.addEventListener("click", function () {
      if (!found) {
        found = true;
        try { sessionStorage.setItem("bug-found", "1"); } catch (e) {}
        markFound();
      }
      report.showModal();
    });
    var toContact = report.querySelector("[data-close-to-contact]");
    if (toContact) toContact.addEventListener("click", function () { report.close(); });
    // click on the backdrop closes the dialog
    report.addEventListener("click", function (e) { if (e.target === report) report.close(); });
  }

  /* ---------- copy email ---------- */
  var btn = document.querySelector("[data-copy]");
  var status = document.querySelector(".copy__status");
  if (btn && status) {
    if (!navigator.clipboard || !window.isSecureContext) {
      btn.hidden = true; // no clipboard API (e.g. opened from file://): the mailto link remains
    } else {
      var timer;
      btn.addEventListener("click", function () {
        navigator.clipboard.writeText(btn.getAttribute("data-copy")).then(
          function () { say("Copied"); },
          function () { say("Couldn't copy. Select the address instead."); }
        );
      });
      function say(msg) {
        status.textContent = msg;
        clearTimeout(timer);
        timer = setTimeout(function () { status.textContent = ""; }, 2500);
      }
    }
  }
})();
