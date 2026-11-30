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

/* ---------- Mbikëqyrje: a full-screen stage; one scroll, swipe or arrow key = one step ----------
   When the stage reaches the top of the screen it settles in place and the page holds still. Each gesture
   moves one step; past step 4 (or before step 1) the page simply carries on scrolling. */
(function () {
  "use strict";
  var sv = document.getElementById("sv"), stage = document.getElementById("svStage"); if (!sv || !stage) return;
  var steps = [].slice.call(sv.querySelectorAll(".sv-step")), shots = [].slice.call(sv.querySelectorAll(".sv-shot"));
  var dots = [].slice.call(sv.querySelectorAll(".sv-dot-b")), hud = sv.querySelector(".sv-hud-n"), frame = sv.querySelector(".sv-frame");
  var N = steps.length, cur = 0, root = document.documentElement;
  function hdr() { var n = document.querySelector("nav"); return n ? Math.round(n.getBoundingClientRect().height) : 0; }
  function sizes() { root.style.setProperty("--nk-hdr", hdr() + "px"); frame.style.setProperty("--sv-h", (frame.clientHeight - 2) + "px"); }
  sizes(); window.addEventListener("resize", sizes);
  function show(i) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur) return;
    shots.forEach(function (s, k) { s.classList.toggle("was", k === cur); s.classList.toggle("on", k === i); });
    steps.forEach(function (s, k) { s.classList.toggle("on", k === i); });
    dots.forEach(function (d, k) { d.classList.toggle("on", k === i); d.classList.toggle("done", k < i); d.setAttribute("aria-selected", k === i ? "true" : "false"); });
    hud.textContent = "0" + (i + 1); cur = i;
  }
  dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); }); });
  // load all four renders as the section comes near, so each step's picture is ready when it is shown
  if ("IntersectionObserver" in window) {
    var pre = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; pre.disconnect();
      shots.forEach(function (im) { im.loading = "eager"; if (im.decode) im.decode().catch(function () {}); });
    }, { rootMargin: "150% 0px" });
    pre.observe(stage);
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { sv.classList.add("static"); return; }   // plain scrolling

  var held = false, lastY = window.scrollY, quietUntil = 0, lastWheel = 0, lastStep = 0;
  function top() { return stage.getBoundingClientRect().top - hdr(); }
  function settle() { window.scrollTo({ top: window.scrollY + top(), behavior: "instant" }); }
  function hold() {
    held = true; settle();
    lastWheel = lastStep = Date.now();                                    // the scroll that brought us here is not a step
    setTimeout(function () { if (held) settle(); }, 60); setTimeout(function () { if (held) settle(); }, 320);   // beat leftover momentum
  }
  function release() { held = false; quietUntil = Date.now() + 450; }
  // take hold when the stage reaches the top of the screen: from above it starts at step 1, from below at step 4
  window.addEventListener("scroll", function () {
    var y = window.scrollY, t = top(), down = y > lastY; lastY = y;
    if (held || Date.now() < quietUntil) return;
    if (down && t <= 0 && t > -window.innerHeight * 0.6 && cur < N - 1) { show(cur); hold(); }
    else if (!down && t >= 0 && t < window.innerHeight * 0.6 && cur > 0) { hold(); }
  }, { passive: true });
  function step(dir) {
    if (dir > 0 && cur === N - 1) { release(); return false; }           // past the last step: let the page move on
    if (dir < 0 && cur === 0) { release(); return false; }               // before the first: back up the page
    show(cur + dir); settle(); return true;
  }
  // wheel and trackpad: one gesture = one step (a flick's trailing momentum is ignored)
  window.addEventListener("wheel", function (e) {
    if (!held) return;
    var now = Date.now(), fresh = now - lastWheel > 220; lastWheel = now;
    if (Math.abs(e.deltaY) < 2) { e.preventDefault(); return; }
    if (fresh || now - lastStep > 1100) {
      if (step(e.deltaY > 0 ? 1 : -1)) { lastStep = now; e.preventDefault(); } 
      else e.preventDefault();                                            // the releasing flick itself does not scroll; the next one does
    } else e.preventDefault();
  }, { passive: false });
  // touch: one swipe = one step
  var ty = null;
  window.addEventListener("touchstart", function (e) { ty = held ? e.touches[0].clientY : null; }, { passive: true });
  window.addEventListener("touchmove", function (e) { if (held) e.preventDefault(); }, { passive: false });
  window.addEventListener("touchend", function (e) {
    if (!held || ty === null) return;
    var dy = ty - e.changedTouches[0].clientY; ty = null;
    if (Math.abs(dy) > 36 && !step(dy > 0 ? 1 : -1)) window.scrollBy({ top: dy * 1.6, behavior: "smooth" });   // past the ends the same swipe carries the page on
  }, { passive: true });
  // keyboard
  window.addEventListener("keydown", function (e) {
    if (!held) return;
    var k = e.key, dir = (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) ? 1 : (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) ? -1 : 0;
    if (!dir) return;
    if (step(dir)) e.preventDefault();
  });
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
