/* Nika test copy: project index (preview + viewer), and the plan-to-built scroll effect in "Rreth nesh". */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Projektet ---------- */
  var idx = document.getElementById("projIndex");
  if (idx) {
    var rows = Array.prototype.slice.call(idx.querySelectorAll(".pi-row"));
    var shots = Array.prototype.slice.call(idx.querySelectorAll(".pi-shot"));
    var capN = idx.querySelector(".pi-cap-n"), cur = 0;
    function show(i) {
      if (i === cur) return;
      shots.forEach(function (s, k) { s.classList.toggle("was", k === cur); s.classList.toggle("on", k === i); });
      rows.forEach(function (r, k) { r.classList.toggle("on", k === i); });
      capN.textContent = ("0" + (i + 1)).slice(-2); cur = i;
    }
    rows[0].classList.add("on");
    rows.forEach(function (r, i) {
      r.addEventListener("mouseenter", function () { show(i); });
      r.addEventListener("focus", function () { show(i); });
      r.addEventListener("click", function () { open(i); });
    });
    // phones: the row nearest the middle of the screen is the active one
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (window.innerWidth > 900) return;
        es.forEach(function (e) { if (e.isIntersecting) show(rows.indexOf(e.target)); });
      }, { rootMargin: "-45% 0px -45% 0px" });
      rows.forEach(function (r) { io.observe(r); });
    }
    var dlg = document.getElementById("piDialog");
    function open(i) {
      var r = rows[i], s = shots[i];
      dlg.querySelector(".pi-dlg-img").src = s.getAttribute("src");
      dlg.querySelector(".pi-dlg-img").alt = s.alt;
      dlg.querySelector(".pi-dlg-cat").textContent = r.querySelector(".pi-cat").textContent;
      dlg.querySelector(".pi-dlg-name").textContent = r.querySelector(".pi-name").textContent;
      dlg.querySelector(".pi-dlg-desc").textContent = r.querySelector(".pi-desc").textContent;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    }
    dlg.querySelector(".pi-dlg-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });   // a click on the dark backdrop closes it
  }

  /* ---------- Rreth nesh: plan -> rooms -> built ---------- */
  var vis = document.querySelector(".about-visual"), svg = vis && vis.querySelector(".about-svg-wrap");
  if (!vis || !svg) return;
  var rooms = Array.prototype.slice.call(vis.querySelectorAll(".ab-room")), full = vis.querySelector(".ab-full");
  var stages = Array.prototype.slice.call(vis.querySelectorAll(".ab-st"));
  // the rooms of the drawn plan, in the drawing's own units (viewBox 400 x 500)
  var R = [[60, 80, 200, 230], [200, 80, 340, 320], [60, 230, 200, 440], [200, 320, 340, 440]], OUT = [60, 80, 340, 440];
  var box = null;
  function measure() {
    var w = vis.clientWidth, h = vis.clientHeight, s = Math.min(w / 400, h / 500);   // the SVG is fitted ("meet") and centred
    box = { w: w, h: h, s: s, ox: (w - 400 * s) / 2, oy: (h - 500 * s) / 2 };
    rooms.forEach(function (img, k) { img.style.clipPath = inset(R[k]); });
  }
  function inset(r, t) {   // clip to a rectangle of the plan; t from 0 (the plan's rectangle) to 1 (the whole picture)
    t = t || 0;
    var top = box.oy + r[1] * box.s, left = box.ox + r[0] * box.s, right = box.w - (box.ox + r[2] * box.s), bottom = box.h - (box.oy + r[3] * box.s);
    return "inset(" + [top, right, bottom, left].map(function (v) { return Math.max(0, v * (1 - t)).toFixed(1) + "px"; }).join(" ") + ")";
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { return x * x * (3 - 2 * x); }
  var last = -1;
  function update() {
    raf = 0;
    var r = vis.getBoundingClientRect(), vh = window.innerHeight;
    var p = reduced ? 1 : clamp((vh * 0.9 - r.top) / (r.height + vh * 0.45));
    if (Math.abs(p - last) < 0.002) return; last = p;
    rooms.forEach(function (img, k) { img.style.opacity = ease(clamp((p - (0.2 + k * 0.08)) / 0.14)).toFixed(3); });
    var f = ease(clamp((p - 0.62) / 0.22));
    full.style.opacity = f > 0 ? 1 : 0; full.style.clipPath = inset(OUT, f);
    svg.style.opacity = (1 - 0.72 * f).toFixed(3);
    var st = p < 0.2 ? 0 : p < 0.62 ? 1 : 2;
    stages.forEach(function (el, k) { el.classList.toggle("on", k === st); });
  }
  var raf = 0;
  function kick() { if (!raf) raf = requestAnimationFrame(update); }
  measure(); update();
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", function () { measure(); last = -1; kick(); });
})();

/* ---------- Mbikëqyrje: the step in the middle of the screen sets the viewfinder ---------- */
(function () {
  "use strict";
  var sv = document.getElementById("sv"); if (!sv) return;
  var steps = Array.prototype.slice.call(sv.querySelectorAll(".sv-step")), shots = Array.prototype.slice.call(sv.querySelectorAll(".sv-shot"));
  var hud = sv.querySelector(".sv-hud-n"), frame = sv.querySelector(".sv-frame"), cur = 0;
  function setH() { frame.style.setProperty("--sv-h", (frame.clientHeight - 2) + "px"); }
  setH(); window.addEventListener("resize", setH);
  function show(i) {
    if (i === cur) return;
    shots.forEach(function (s, k) { s.classList.toggle("was", k === cur); s.classList.toggle("on", k === i); });
    steps.forEach(function (s, k) { s.classList.toggle("on", k === i); s.classList.toggle("done", k < i); });
    hud.textContent = "0" + (i + 1); cur = i;
  }
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) show(steps.indexOf(e.target)); });
  }, { rootMargin: "-48% 0px -48% 0px" });
  steps.forEach(function (s) { io.observe(s); });
})();
