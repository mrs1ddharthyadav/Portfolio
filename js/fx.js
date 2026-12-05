// Motion layer: preloader, custom cursor, magnetic buttons, tilt cards, kinetic type,
// parallax and scroll effects. Pure decoration: the page works the same without it,
// and almost all of it stays off for touch screens and for "reduce motion".
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

  /* ---------- hero name: one span per letter ---------- */
  var name = $(".cover__name");
  if (name && !reduce) {
    var n = 0;
    $$(".line > span", name).forEach(function (line) {
      var j = 0;
      Array.prototype.slice.call(line.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var frag = document.createDocumentFragment();
          node.textContent.split("").forEach(function (ch) {
            var c = document.createElement("span");
            c.className = "char";
            c.textContent = ch;
            c.style.setProperty("--i", n++);
            c.style.setProperty("--j", j++);
            frag.appendChild(c);
          });
          line.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          node.classList.add("char");
          node.style.setProperty("--i", n++);
        }
      });
    });
    name.classList.add("is-split");
  }

  /* ---------- preloader (once per visit) ---------- */
  function ready() { root.classList.add("is-ready"); }
  var seen = false;
  try { seen = sessionStorage.getItem("intro-seen") === "1"; } catch (e) {}
  if (reduce || seen) {
    ready();
  } else {
    try { sessionStorage.setItem("intro-seen", "1"); } catch (e) {}
    var loader = document.createElement("div");
    loader.className = "loader";
    loader.setAttribute("aria-hidden", "true");
    var letters = "Sangam Yadav".split("").map(function (ch, i) {
      return '<span style="animation-delay:' + (i * 40) + 'ms">' + (ch === " " ? "&nbsp;" : ch) + "</span>";
    }).join("");
    loader.innerHTML = '<div class="loader__inner"><p class="loader__name">' + letters +
      '</p><div class="loader__bar"><i></i></div><p class="loader__count">000</p></div>';
    document.body.appendChild(loader);
    var bar = $(".loader__bar i", loader), count = $(".loader__count", loader);
    var t0 = performance.now(), dur = 1400, closed = false;
    var finish = function () {
      if (closed) return;
      closed = true;
      loader.classList.add("is-done");
      setTimeout(ready, 250);
      setTimeout(function () { loader.remove(); }, 1200);
    };
    (function tick(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      bar.style.transform = "scaleX(" + e + ")";
      count.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 180);
    })(t0);
    setTimeout(finish, 3500); // never trap anyone behind the intro
  }

  /* ---------- rotating role words ---------- */
  var roles = $("[data-roles]");
  if (roles && !reduce) {
    var items = $$("span", roles), ri = 0;
    roles.classList.add("is-live");
    items[0].classList.add("is-on");
    setInterval(function () {
      if (document.hidden) return;
      var cur = items[ri];
      ri = (ri + 1) % items.length;
      cur.classList.remove("is-on");
      cur.classList.add("is-out");
      items[ri].classList.remove("is-out");
      items[ri].classList.add("is-on");
      setTimeout(function () { cur.classList.remove("is-out"); }, 700);
    }, 2400);
  }

  /* ---------- headings: words slide up into view ---------- */
  var heads = $$(".section__head h2, .contact__title");
  if (!reduce && "IntersectionObserver" in window) {
    heads.forEach(function (h) {
      var words = h.textContent.trim().split(/\s+/);
      h.setAttribute("aria-label", h.textContent.trim());
      h.innerHTML = words.map(function (w, i) {
        return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w.replace(/[&<>]/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c];
        }) + "</span></span>";
      }).join(" ");
      h.classList.add("split-words");
    });
    var headIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); headIO.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    heads.forEach(function (h) { headIO.observe(h); });
  }

  /* ---------- project image: unmask when it scrolls in ---------- */
  var figs = $$(".case__fig");
  if ("IntersectionObserver" in window && !reduce) {
    var figIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); figIO.unobserve(e.target); }
      });
    }, { threshold: 0.25 });
    figs.forEach(function (f) { figIO.observe(f); });
  } else {
    figs.forEach(function (f) { f.classList.add("is-in"); });
  }

  /* ---------- masthead: hide on the way down, return on the way up ---------- */
  var mast = $(".masthead"), lastY = window.scrollY;
  var toTop = document.createElement("a");
  toTop.className = "to-top";
  toTop.href = "#top";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" pathLength="100"/></svg><span aria-hidden="true">&uarr;</span>';
  document.body.appendChild(toTop);

  var velocity = 0;
  window.addEventListener("scroll", function () {
    var y = window.scrollY, dy = y - lastY;
    velocity = dy;
    if (mast) {
      mast.classList.toggle("is-scrolled", y > 10);
      // keep it visible while someone is using the keyboard inside it
      if (!mast.contains(document.activeElement)) mast.classList.toggle("is-hidden", dy > 0 && y > 400);
    }
    var max = document.documentElement.scrollHeight - window.innerHeight;
    toTop.style.setProperty("--p", max > 0 ? (y / max).toFixed(3) : 0);
    toTop.classList.toggle("is-on", y > window.innerHeight * 0.8);
    lastY = y;
  }, { passive: true });
  if (mast) mast.addEventListener("focusin", function () { mast.classList.remove("is-hidden"); });

  /* ---------- marquee speeds up and leans with scroll speed ---------- */
  var marquees = $$(".marquee");
  if (!reduce && marquees.length) {
    var skew = 0;
    (function loop() {
      skew = lerp(skew, clamp(velocity * 0.25, -10, 10), 0.12);
      velocity *= 0.9;
      marquees.forEach(function (m) {
        m.style.setProperty("--skew", skew.toFixed(2) + "deg");
        $$(".marquee__track", m).forEach(function (t) {
          var a = t.getAnimations && t.getAnimations()[0];
          if (a) a.playbackRate = 1 + Math.abs(skew) * 0.5;
        });
      });
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- nav: a pill slides to the current / hovered link ---------- */
  var nav = $(".nav");
  if (nav) {
    var pill = document.createElement("span");
    pill.className = "nav__pill";
    pill.setAttribute("aria-hidden", "true");
    nav.appendChild(pill);
    var place = function (a) {
      if (!a || (window.scrollY < window.innerHeight * 0.6 && !nav.matches(":hover"))) { pill.style.opacity = "0"; return; }
      pill.style.opacity = "1";
      pill.style.left = (a.offsetLeft - 10) + "px";
      pill.style.width = (a.offsetWidth + 20) + "px";
      pill.style.top = (a.offsetTop + a.offsetHeight / 2) + "px";
    };
    var current = function () { return $('a[aria-current="true"]', nav); };
    new MutationObserver(function () { place(current()); }).observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    $$("a", nav).forEach(function (a) { a.addEventListener("mouseenter", function () { place(a); }); });
    nav.addEventListener("mouseleave", function () { place(current()); });
    window.addEventListener("resize", function () { place(current()); });
    window.addEventListener("scroll", function () { if (window.scrollY < window.innerHeight * 0.6) place(null); }, { passive: true });
  }

  if (reduce || !fine) return; // everything below follows the mouse

  /* ---------- custom cursor ---------- */
  var ring = document.createElement("div");
  ring.className = "cursor";
  ring.setAttribute("aria-hidden", "true");
  ring.innerHTML = '<span class="cursor__label"></span>';
  var dot = document.createElement("div");
  dot.className = "cursor-dot";
  dot.setAttribute("aria-hidden", "true");
  var label = $(".cursor__label", ring);
  var trail = [];
  for (var k = 0; k < 6; k++) {
    var t = document.createElement("div");
    t.className = "cursor-trail";
    t.setAttribute("aria-hidden", "true");
    t.style.setProperty("--o", (0.28 - k * 0.04).toFixed(2));
    t.style.scale = String(1 - k * 0.12);
    document.body.appendChild(t);
    trail.push({ el: t, x: 0, y: 0 });
  }
  document.body.appendChild(ring);
  document.body.appendChild(dot);

  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, started = false;
  window.addEventListener("mousemove", function (e) {
    mx = e.clientX; my = e.clientY;
    if (!started) {
      started = true; rx = mx; ry = my;
      trail.forEach(function (p) { p.x = mx; p.y = my; });
      root.classList.add("has-cursor");
    }
    dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
  }, { passive: true });
  document.addEventListener("mouseleave", function () { ring.style.opacity = dot.style.opacity = "0"; });
  document.addEventListener("mouseenter", function () { ring.style.opacity = dot.style.opacity = ""; });

  (function frame() {
    rx = lerp(rx, mx, 0.2); ry = lerp(ry, my, 0.2);
    ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
    var px = mx, py = my;
    trail.forEach(function (p) {
      p.x = lerp(p.x, px, 0.35); p.y = lerp(p.y, py, 0.35);
      p.el.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)";
      px = p.x; py = p.y;
    });
    requestAnimationFrame(frame);
  })();

  var HOVER = "a, button, [role='button'], summary, label, .bug, .marquee li";
  document.addEventListener("mouseover", function (e) {
    var tgt = e.target;
    var lab = tgt.closest("[data-cursor]");
    var txt = tgt.closest("input, textarea");
    var hov = tgt.closest(HOVER);
    ring.classList.toggle("is-label", !!lab && !txt);
    ring.classList.toggle("is-text", !!txt);
    ring.classList.toggle("is-hover", !!hov && !lab && !txt);
    dot.classList.toggle("is-hidden", !!lab || !!txt);
    if (lab) label.textContent = lab.getAttribute("data-cursor");
  });
  document.addEventListener("mousedown", function (e) {
    ring.classList.add("is-down");
    var b = document.createElement("span");
    b.className = "click-burst";
    b.setAttribute("aria-hidden", "true");
    b.style.left = e.clientX + "px";
    b.style.top = e.clientY + "px";
    document.body.appendChild(b);
    setTimeout(function () { b.remove(); }, 650);
  });
  document.addEventListener("mouseup", function () { ring.classList.remove("is-down"); });

  /* ---------- magnetic buttons ---------- */
  $$("[data-magnetic], .theme-toggle, .contact__links a, .terminal__replay").forEach(function (m) {
    var strength = m.classList.contains("btn") ? 0.35 : 0.25;
    m.addEventListener("mousemove", function (e) {
      var r = m.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) * strength;
      var y = (e.clientY - r.top - r.height / 2) * strength;
      m.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    });
    m.addEventListener("mouseleave", function () { m.style.transform = ""; });
  });

  /* ---------- 3D tilt with a light that follows the mouse ---------- */
  $$("[data-tilt]").forEach(function (card) {
    var max = card.classList.contains("phones") ? 10 : card.classList.contains("case__fig") ? 5 : 7;
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      card.classList.add("tilt-on");
      card.style.transform = "perspective(1000px) rotateX(" + ((0.5 - py) * max).toFixed(2) + "deg) rotateY(" +
        ((px - 0.5) * max).toFixed(2) + "deg) scale(1.015)";
    });
    card.addEventListener("mouseleave", function () {
      card.classList.remove("tilt-on");
      card.style.transform = "";
    });
  });

  /* ---------- spotlight on the method rows ---------- */
  $$(".ledger__row").forEach(function (row) {
    row.addEventListener("mousemove", function (e) {
      var r = row.getBoundingClientRect();
      row.style.setProperty("--mx", (e.clientX - r.left) + "px");
      row.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- hero parallax: aurora, terminal and photo drift with the mouse ---------- */
  var cover = $(".cover"), aurora = $(".aurora"), photo = $(".cover__id picture");
  var term = $("[data-parallax]");
  if (cover) {
    cover.addEventListener("mousemove", function (e) {
      var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      if (aurora) { aurora.style.setProperty("--ax", (x * -60) + "px"); aurora.style.setProperty("--ay", (y * -40) + "px"); }
      if (term) { term.style.setProperty("--px", (x * 18) + "px"); term.style.setProperty("--py", (y * 14) + "px"); }
      if (photo) photo.style.transform = "translate(" + (x * 10) + "px," + (y * 10) + "px)";
    });
    cover.addEventListener("mouseleave", function () {
      if (term) { term.style.setProperty("--px", "0px"); term.style.setProperty("--py", "0px"); }
      if (photo) photo.style.transform = "";
    });
  }
})();
