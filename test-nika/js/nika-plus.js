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

/* ---------- Carousel hint: fades after the first drag or arrow tap ---------- */
(function () {
  "use strict";
  var hint = document.getElementById("spHint"), root = document.getElementById("projectsSplide");
  if (!hint || !root) return;
  function gone() { hint.classList.add("gone"); }
  root.addEventListener("pointerdown", gone, { once: true });
  ["spPrev", "spNext"].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener("click", gone, { once: true }); });
})();

/* ---------- Si punojmë: the gold line draws and the steps come in once the section is reached ---------- */
(function () {
  "use strict";
  var list = document.querySelector(".nk-steps"); if (!list) return;
  if (!("IntersectionObserver" in window)) { list.classList.add("in"); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { list.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -20% 0px" });
  io.observe(list);
})();

/* ---------- Para dhe pas: the slider moves the line ---------- */
(function () {
  "use strict";
  var ba = document.getElementById("nkBa"); if (!ba) return;
  var range = ba.querySelector(".nk-ba-range");
  function set() { ba.style.setProperty("--pos", range.value + "%"); }
  range.addEventListener("input", set); set();
})();
