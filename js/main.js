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

  /* ---------- terminal: type the test run line by line, then hand over a prompt ---------- */
  var term = document.querySelector("[data-terminal]");
  var termBody = document.querySelector("[data-terminal-body]");
  var termForm = document.querySelector("[data-terminal-form]");
  var termInput = document.querySelector("[data-terminal-input]");
  var replay = document.querySelector("[data-replay]");
  var intro = term ? term.innerHTML : "";
  var runTimers = [];

  function syncBugCount() {
    document.querySelectorAll("[data-bug-count]").forEach(function (el) { el.textContent = found ? "1" : "0"; });
  }
  function scrollTerm() { if (termBody) termBody.scrollTop = termBody.scrollHeight; }
  var refocus = false;
  function showPrompt() {
    if (term) { term.classList.remove("is-running"); term.removeAttribute("aria-busy"); }
    if (termForm) termForm.hidden = false;
    if (refocus && termInput) { refocus = false; termInput.focus({ preventScroll: true }); }
    scrollTerm();
  }
  function runTerminal() {
    if (!term) return;
    runTimers.forEach(clearTimeout);
    runTimers = [];
    refocus = refocus || document.activeElement === termInput;
    term.innerHTML = intro;
    syncBugCount();
    if (reduceMotion) { showPrompt(); return; }
    if (termForm) termForm.hidden = true;
    term.setAttribute("aria-busy", "true");
    var lines = Array.prototype.slice.call(term.querySelectorAll("p"));
    term.classList.add("is-running");
    var t = 250;
    lines.forEach(function (line, i) {
      // pause a little longer on the command and on each file header
      t += i === 1 ? 700 : line.classList.contains("t-file") ? 350 : 220;
      runTimers.push(setTimeout(function () { line.classList.add("is-shown"); }, t));
    });
    runTimers.push(setTimeout(showPrompt, t + 200));
  }

  /* --- a small shell: every command is about this site --- */
  var SECTIONS = {
    top: "the cover",
    record: "§01 work history, newest first",
    method: "§02 how audit work maps to software testing",
    cases: "§03 projects",
    toolkit: "§04 skills and tools",
    cv: "§05 the CV, online or as a PDF",
    contact: "§06 how to reach me"
  };
  var LINKS = {
    email: "mailto:yadavsangam125@gmail.com",
    linkedin: "https://www.linkedin.com/in/sangamyadavqa",
    github: "https://github.com/mrs1ddharthyadav"
  };
  var cmdHistory = [], histPos = 0;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function out(node) {
    term.appendChild(node);
    // keep the log from growing forever
    while (term.children.length > 250) term.removeChild(term.firstChild);
    return node;
  }
  function say(text, cls) { return out(el("p", cls || "t-line", text)); }
  function head(text) { return say(text, "t-line t-line--head"); }
  function row(a, b) {
    var p = el("p", "t-row");
    p.appendChild(el("span", "", a));
    p.appendChild(typeof b === "string" ? el("span", "", b) : b);
    return out(p);
  }
  function link(text, href, download) {
    var a = el("a", "", text);
    a.href = href;
    if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; }
    if (download) a.setAttribute("download", download);
    return a;
  }
  function sayLink(before, text, href, download) {
    var p = el("p", "t-line", before);
    p.appendChild(link(text, href, download));
    return out(p);
  }
  function goTo(id) {
    var target = id === "top" ? document.body : document.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    return true;
  }
  function textOf(node) { return node ? node.textContent.replace(/\s+/g, " ").trim() : ""; }

  // read the work history from the page itself, so the terminal never disagrees with it
  function roles() {
    var list = [];
    document.querySelectorAll(".log > li").forEach(function (li) {
      var h3 = li.querySelector("h3");
      if (!h3) return;
      var title = textOf(h3.firstChild);
      var steps = li.querySelectorAll(".path__step");
      if (steps.length) {
        steps.forEach(function (s) {
          list.push({ role: textOf(s.querySelector(".path__role").firstChild), org: title,
            when: textOf(s.querySelector(".path__when")), now: !!s.querySelector(".state--now") });
        });
      } else {
        var when = li.querySelector(".log__when");
        list.push({ role: title, org: textOf(h3.querySelector(".log__org")).split(",")[0],
          when: textOf(when && when.lastChild), now: !!(when && when.querySelector(".state--now")) });
      }
    });
    return list;
  }

  var COMMANDS = {
    help: { about: "list every command", run: function () {
      head("Commands (Tab completes, ↑ ↓ recall history):");
      Object.keys(COMMANDS).forEach(function (k) {
        if (!COMMANDS[k].hidden) row(k + (COMMANDS[k].args ? " " + COMMANDS[k].args : ""), COMMANDS[k].about);
      });
    } },
    about: { about: "who Sangam is, in four lines", run: function () {
      head("Sangam Yadav — QA & Operations, Noida, India");
      say("Five years of checking work against a standard: calls, emails, orders.");
      say("Promoted twice: support → quality analyst, counselor → operations.");
      say("Builds software on the side (see: projects). Now moving into software QA.");
      say("Studying for a BCA at Amity University Online.");
    } },
    experience: { about: "every role, with current and past marked", run: function () {
      head("Work history, newest first:");
      roles().forEach(function (r) {
        var b = el("span", "", r.role + " · " + r.org + " ");
        b.appendChild(el("span", r.now ? "t-green" : "t-dim", r.now ? "[current]" : "[past]"));
        row(r.when, b);
      });
      say("Full detail: cd record", "t-line t-dim");
    } },
    skills: { about: "what I use, grouped", run: function () {
      document.querySelectorAll(".toolkit__row").forEach(function (r) {
        row(textOf(r.querySelector("dt")), textOf(r.querySelector("dd")));
      });
    } },
    projects: { about: "things I've built", run: function () {
      head("Case files:");
      var p1 = el("span", "", "Voice assistant for Windows, 65 PC actions, offline. ");
      p1.appendChild(link("source", "https://github.com/mrs1ddharthyadav/Jarvis"));
      row("Windows Assistant", p1);
      var p2 = el("span", "", "Private habit tracker for Android, Windows and web, AES-256 encrypted. ");
      p2.appendChild(link("source", "https://github.com/mrs1ddharthyadav/habbitstrick"));
      row("Habbit Strick", p2);
      row("Audit dashboard", "Call-quality scores dashboard. In progress.");
      var p3 = el("span", "", "Hand-written HTML, CSS and JS, including this terminal. ");
      p3.appendChild(link("source", "https://github.com/mrs1ddharthyadav/Portfolio"));
      row("This site", p3);
    } },
    cv: { about: "read or download my CV", run: function () {
      sayLink("Read online:  ", "cv/", "cv/");
      sayLink("Download PDF: ", "Sangam_Yadav_Resume.pdf", "assets/sangam-yadav-resume.pdf", "Sangam_Yadav_Resume.pdf");
    } },
    contact: { about: "every way to reach me", run: function () {
      row("email", link("yadavsangam125@gmail.com", LINKS.email));
      row("linkedin", link("linkedin.com/in/sangamyadavqa", LINKS.linkedin));
      row("github", link("github.com/mrs1ddharthyadav", LINKS.github));
    } },
    email: { about: "copy my email address", run: function () {
      var addr = "yadavsangam125@gmail.com";
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(addr).then(
          function () { say("Copied " + addr + " to your clipboard.", "t-line t-green"); scrollTerm(); },
          function () { sayLink("Couldn't copy. Here it is: ", addr, LINKS.email); scrollTerm(); });
      } else {
        sayLink("", addr, LINKS.email);
      }
    } },
    linkedin: { about: "open my LinkedIn", run: function () { openLink("linkedin"); } },
    github: { about: "open my GitHub", run: function () { openLink("github"); } },
    ls: { about: "list the sections of this page", run: function () {
      Object.keys(SECTIONS).forEach(function (k) { row(k + "/", SECTIONS[k]); });
      say("Go to one with: cd <section>", "t-line t-dim");
    } },
    cd: { args: "<section>", about: "scroll to a section (try: cd cases)", run: function (arg) {
      var id = (arg || "").replace(/^[~.\/#]+|\/+$/g, "") || "top";
      if (id === "..") id = "top";
      if (SECTIONS[id] && goTo(id)) say("→ " + id + ": " + SECTIONS[id], "t-line t-green");
      else say("cd: no such section: " + arg + ". Type ls to see them.", "t-err");
    } },
    theme: { args: "[dark|light]", about: "switch the colour theme", run: function (arg) {
      var next = arg === "dark" || arg === "light" ? arg : (root.getAttribute("data-theme") === "dark" ? "light" : "dark");
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      say("Theme set to " + next + ".", "t-line t-green");
    } },
    test: { about: "re-run the test suite (clears the screen)", run: function () { runTerminal(); } },
    bug: { about: "a hint for the hidden bug", run: function () {
      if (found) say("Already found. 1 of 1. Nice eye.", "t-line t-green");
      else { say("There's one typo on this page, on purpose. It's in a list of skills."); say("Hint: cd toolkit", "t-line t-dim"); }
    } },
    history: { about: "commands you've typed", run: function () {
      if (!cmdHistory.length) say("Nothing yet.", "t-line t-dim");
      cmdHistory.forEach(function (h, i) { row(String(i + 1), h); });
    } },
    echo: { args: "<text>", about: "print some text", run: function (arg, raw) { say(raw || ""); } },
    date: { about: "today's date", run: function () { say(new Date().toDateString()); } },
    whoami: { about: "who you are", run: function () { say("visitor — hopefully one who hires QA people. Try: sudo hire-me"); } },
    clear: { about: "clear the screen (or Ctrl+L)", run: function () { term.innerHTML = ""; } },
    sudo: { hidden: true, run: function (arg) {
      if (/^hire(-?me)?$/.test(arg)) {
        say("[sudo] access granted. Opening your mail app…", "t-line t-green");
        window.location.href = LINKS.email + "?subject=" + encodeURIComponent("Let's talk about a QA role");
      } else say("Nice try. This incident will be reported (to a very understanding QA analyst).", "t-err");
    } },
    hire: { hidden: true, run: function () { COMMANDS.sudo.run("hire-me"); } },
    pwd: { hidden: true, run: function () { say("/home/visitor/sangam-yadav"); } },
    exit: { hidden: true, run: function () { say("There's no leaving. But there is: contact", "t-line t-dim"); } }
  };
  var ALIASES = { resume: "cv", jobs: "experience", work: "experience", exp: "experience",
    whois: "about", "?": "help", man: "help", open: "cd", goto: "cd", "npm": "test", npx: "test", cls: "clear" };

  function openLink(key) {
    sayLink("Opening ", LINKS[key].replace(/^https:\/\/(www\.)?/, ""), LINKS[key]);
    window.open(LINKS[key], "_blank", "noopener");
  }
  function closest(word) {
    // a QA touch: suggest the command you probably meant
    var best = null, bestD = 3;
    Object.keys(COMMANDS).forEach(function (k) {
      if (COMMANDS[k].hidden) return;
      var d = distance(word, k);
      if (d < bestD) { bestD = d; best = k; }
    });
    return best;
  }
  function distance(a, b) {
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }
  function execute(raw) {
    var line = raw.trim();
    var echo = el("p", "t-echo");
    echo.appendChild(el("span", "t-prompt", "$ "));
    echo.appendChild(document.createTextNode(line));
    out(echo);
    if (!line) return scrollTerm();
    if (cmdHistory[cmdHistory.length - 1] !== line) cmdHistory.push(line);
    histPos = cmdHistory.length;

    var parts = line.split(/\s+/);
    var name = parts[0].toLowerCase();
    var rawArg = parts.slice(1).join(" ");
    var arg = rawArg.toLowerCase();
    name = ALIASES[name] || name;
    if (name === "rm") { say("Permission denied. QA would never sign off on that.", "t-err"); return scrollTerm(); }
    var cmd = COMMANDS[name];
    if (cmd) {
      cmd.run(arg, rawArg);
    } else {
      var guess = closest(name);
      say("command not found: " + parts[0] + (guess ? ". Did you mean " + guess + "?" : ".") + " Type help for the list.", "t-err");
    }
    scrollTerm();
  }

  if (term && termForm && termInput) {
    termForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = termInput.value;
      termInput.value = "";
      execute(v);
    });
    termInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        if (!cmdHistory.length) return;
        e.preventDefault();
        histPos = Math.max(0, Math.min(cmdHistory.length, histPos + (e.key === "ArrowUp" ? -1 : 1)));
        termInput.value = cmdHistory[histPos] || "";
      } else if (e.key === "Tab" && !e.shiftKey && termInput.value.trim()) {
        // complete a command name; an empty prompt lets Tab move focus as usual
        var v = termInput.value.trimStart().toLowerCase();
        if (/\s/.test(v)) {
          var sp = v.indexOf(" "), base = v.slice(0, sp), rest = v.slice(sp + 1);
          if ((ALIASES[base] || base) !== "cd") return;
          var secs = Object.keys(SECTIONS).filter(function (s) { return s.indexOf(rest) === 0; });
          if (secs.length === 1) { e.preventDefault(); termInput.value = base + " " + secs[0]; }
          return;
        }
        var hits = Object.keys(COMMANDS).filter(function (k) { return !COMMANDS[k].hidden && k.indexOf(v) === 0; });
        if (hits.length === 1) { e.preventDefault(); termInput.value = hits[0] + (COMMANDS[hits[0]].args ? " " : ""); }
        else if (hits.length > 1) { e.preventDefault(); say(hits.join("   "), "t-line t-dim"); scrollTerm(); }
      } else if (e.key === "Escape") {
        termInput.value = "";
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        term.innerHTML = "";
      }
    });
    // clicking anywhere in the terminal puts the cursor in the prompt (but lets people select text and follow links)
    termBody.addEventListener("click", function (e) {
      if (e.target.closest("a, button, input")) return;
      if (String(window.getSelection && window.getSelection())) return;
      if (!termForm.hidden) termInput.focus({ preventScroll: true });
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
  var found = false;
  try { found = sessionStorage.getItem("bug-found") === "1"; } catch (e) {}

  function markFound() {
    if (bug) {
      bug.classList.add("is-found");
      bug.setAttribute("aria-label", "Calibration. Bug found and fixed.");
    }
    if (hunt) hunt.classList.add("is-done");
    if (huntText) huntText.textContent = "1 of 1 bug found. Nice eye.";
    syncBugCount();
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
