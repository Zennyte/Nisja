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

})();

/* ---------- Mbikëqyrje: the step in the middle of the screen sets the viewfinder ---------- */
(function () {
  "use strict";
  var sv = document.getElementById("sv"); if (!sv) return;
  var steps = Array.prototype.slice.call(sv.querySelectorAll(".sv-step")), shots = Array.prototype.slice.call(sv.querySelectorAll(".sv-shot"));
  var hud = sv.querySelector(".sv-hud-n"), frame = sv.querySelector(".sv-frame"), cur = 0;
  function setH() {
    frame.style.setProperty("--sv-h", (frame.clientHeight - 2) + "px");
    var nav = document.querySelector("nav");                       // the viewfinder sticks right below the real header
    if (nav) document.documentElement.style.setProperty("--nk-hdr", Math.round(nav.getBoundingClientRect().height) + "px");
  }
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
  }, { rootMargin: window.innerWidth <= 900 ? "-74% 0px -24% 0px" : "-48% 0px -48% 0px" });   // phones: the step below the viewfinder is the active one
  steps.forEach(function (s) { io.observe(s); });
})();

/* ---------- Phones: projects as story cards, built from the carousel's own slides ---------- */
(function () {
  "use strict";
  var box = document.getElementById("nkStories"), wrap = document.querySelector(".sp-3d-wrap");
  if (!box || !wrap) return;
  var src = Array.prototype.filter.call(document.querySelectorAll("#projectsSplide .splide__slide"), function (s) { return !s.classList.contains("splide__slide--clone"); });
  if (!src.length) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches, DUR = 5000;
  var bars = box.querySelector(".nk-st-bars"), stage = box.querySelector(".nk-st-stage"), live = box.querySelector(".nk-st-live");
  var items = src.map(function (s) {
    var img = s.querySelector("img"), t = function (c) { var e = s.querySelector(c); return e ? e.textContent.trim() : ""; };
    var el = document.createElement("div"); el.className = "nk-st-slide";
    el.innerHTML = '<img alt="" decoding="async" loading="lazy"><div class="nk-st-info"><span class="nk-st-num"></span><strong class="nk-st-name"></strong><span class="nk-st-loc"></span></div>';
    var im = el.querySelector("img"); im.src = img.getAttribute("src"); im.alt = img.alt || "";
    el.querySelector(".nk-st-num").textContent = t(".sp-num"); el.querySelector(".nk-st-name").textContent = t(".sp-name"); el.querySelector(".nk-st-loc").textContent = t(".sp-loc");
    stage.appendChild(el);
    var b = document.createElement("span"); b.className = "nk-st-bar"; b.appendChild(document.createElement("i")); bars.appendChild(b);
    return { el: el, bar: b, name: t(".sp-name") };
  });
  box.style.setProperty("--nk-st-dur", DUR / 1000 + "s");
  box.hidden = false; wrap.classList.add("has-stories");
  var cur = -1;
  function go(i) {
    i = (i + items.length) % items.length;
    items.forEach(function (it, k) {
      it.el.classList.toggle("on", k === i);
      it.bar.classList.toggle("done", k < i);
      it.bar.classList.remove("on");
    });
    void items[i].bar.offsetWidth;                                   // restart the bar's fill
    if (!reduced) items[i].bar.classList.add("on"); else items[i].bar.classList.add("done");
    live.textContent = items[i].name + ", " + (i + 1) + " / " + items.length;
    cur = i;
  }
  // the active bar's fill finishing moves on to the next project
  bars.addEventListener("animationend", function (e) { if (e.target.parentNode === items[cur].bar) go(cur + 1); });

  // tap left/right to go back/forward; press and hold to pause; swipe sideways to change
  var downAt = 0, sx = 0, sy = 0;
  function down(e) { downAt = Date.now(); sx = e.clientX; sy = e.clientY; box.classList.add("paused"); }
  function up(dir) { return function (e) {
    var held = Date.now() - downAt, dx = e.clientX - sx, dy = e.clientY - sy;
    box.classList.remove("paused");
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));   // swipe
    else if (held < 280 && Math.abs(dy) < 12) go(cur + dir);                              // tap
  }; }
  [[".nk-st-prev", -1], [".nk-st-next", 1]].forEach(function (p) {
    var b = box.querySelector(p[0]);
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up(p[1]));
    b.addEventListener("pointercancel", function () { box.classList.remove("paused"); });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(cur + p[1]); } });
  });
  // no playing while it is off screen
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { box.classList.toggle("paused", !es[0].isIntersecting); }, { threshold: 0.35 }).observe(box);
  go(0);
})();
