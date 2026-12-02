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
  var done = false;
  function gone() { if (done) return; done = true; hint.classList.add("gone"); }
  // only a real sideways swipe counts: scrolling the page over the carousel on a phone must leave the hint in place
  var sx = 0, sy = 0, down = false;
  root.addEventListener("pointerdown", function (e) { down = true; sx = e.clientX; sy = e.clientY; }, { passive: true });
  window.addEventListener("pointermove", function (e) {
    if (!down) return; var dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
    if (dx > 30 && dx > dy * 1.5) gone();
  }, { passive: true });
  window.addEventListener("pointerup", function () { down = false; }, { passive: true });
  window.addEventListener("pointercancel", function () { down = false; }, { passive: true });
  ["spPrev", "spNext"].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener("click", gone); });
  root.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") gone(); });

  // the "see it full" tip: once, when the carousel is half in view; fades after ~3.2 s, or at once if a photo is opened
  var tip = document.getElementById("spTip");
  if (tip && "IntersectionObserver" in window) {
    // sit on the centre of the front card, wherever the carousel lands on this screen
    function place() {
      var wrap = tip.parentNode.getBoundingClientRect(), cards = root.querySelectorAll(".sp-card"), best = null, bd = 1e9;
      for (var k = 0; k < cards.length; k++) { var r = cards[k].getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - innerWidth / 2); if (r.width && d < bd) { bd = d; best = r; } }
      if (best) tip.style.setProperty("--tip-y", (best.top + best.height * 0.45 - wrap.top) + "px");
    }
    var timer = 0;
    function hideTip() { clearTimeout(timer); tip.classList.remove("show"); }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      setTimeout(function () { place(); tip.classList.add("show"); timer = setTimeout(hideTip, 3600); }, 350);
    }, { threshold: 0.5 });
    io.observe(root);
    root.addEventListener("click", hideTip);
  }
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

  // switcher: a new pair crossfades in, then the line sweeps across to reveal it
  var tabs = [].slice.call(document.querySelectorAll(".nk-ba-tab")); if (!tabs.length) return;
  var before = ba.querySelector(".nk-ba-before"), ph = before.innerHTML, reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches, raf = 0;
  function sweep() {
    cancelAnimationFrame(raf); if (reduced) { range.value = 50; set(); return; }
    var t0 = performance.now(), D = 1100;
    (function step(t) { var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);   // 92% → 50%, easing out
      range.value = 92 - 42 * e; set(); if (k < 1) raf = requestAnimationFrame(step); })(t0);
  }
  function pick(tab, focus) {
    if (tab.getAttribute("aria-selected") === "true") return;
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    if (focus) tab.focus();
    var old = ba.querySelector(".nk-ba-after"), n = old.cloneNode(); n.classList.add("in");
    n.src = tab.dataset.after; n.alt = tab.dataset.alt; n.loading = "eager";
    old.after(n);
    var b = tab.dataset.before;
    before.innerHTML = b ? '<img src="' + b + '" alt="">' : ph;
    function show() { requestAnimationFrame(function () { n.classList.remove("in"); }); setTimeout(function () { old.remove(); }, 650); sweep(); }
    if (n.complete) show(); else { n.onload = show; n.onerror = show; }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { pick(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
})();

/* ---------- Carousel viewer: a tap opens the full render, grown out of its card ---------- */
(function () {
  "use strict";
  var root = document.getElementById("projectsSplide"); if (!root) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var originals = [].filter.call(root.querySelectorAll(".splide__slide"), function (s) { return !s.classList.contains("splide__slide--clone"); });
  var items = originals.map(function (s) {
    var q = function (c) { var e = s.querySelector(c); return e ? e.textContent.trim() : ""; }, im = s.querySelector(".sp-img");
    return { src: im.getAttribute("src"), alt: im.alt, num: q(".sp-num"), name: q(".sp-name"), loc: q(".sp-loc") };
  });
  var lb = document.createElement("div"); lb.className = "nk-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Projekti");
  var arrow = function (d) { return '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; };
  lb.innerHTML = '<div class="nk-lb-back"></div><div class="nk-lb-frame"><img alt=""></div>' +
    '<div class="nk-lb-cap" aria-live="polite"><span class="nk-lb-num"></span><strong class="nk-lb-name"></strong><span class="nk-lb-loc"></span></div>' +
    '<button class="nk-lb-btn nk-lb-close" type="button" aria-label="Mbyll">' + arrow("M6 6l12 12M18 6L6 18") + '</button>' +
    '<button class="nk-lb-btn nk-lb-prev" type="button" aria-label="Projekti i mëparshëm">' + arrow("M15 5l-7 7 7 7") + '</button>' +
    '<button class="nk-lb-btn nk-lb-next" type="button" aria-label="Projekti tjetër">' + arrow("M9 5l7 7-7 7") + '</button>';
  document.body.appendChild(lb);
  var frame = lb.querySelector(".nk-lb-frame"), img = frame.querySelector("img"), cur = 0, card = null, opener = null, busy = false;

  function fit(src, cb) {                                // the full render's shape, as large as the screen allows
    var t = new Image(); t.onload = function () {
      var vw = window.innerWidth, vh = window.innerHeight, m = vw < 700 ? 0.94 : 0.86, capH = vw < 700 ? 150 : 110;
      var r = t.naturalWidth / t.naturalHeight, w = vw * m, h = w / r;
      if (h > vh - capH - 40) { h = vh - capH - 40; w = h * r; }
      cb({ left: (vw - w) / 2, top: Math.max(20, (vh - capH - h) / 2), width: w, height: h });
    }; t.src = src;
  }
  function rect(el) { var r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; }
  function px(r) { return { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }; }
  function caption(i) { var it = items[i]; lb.querySelector(".nk-lb-num").textContent = it.num; lb.querySelector(".nk-lb-name").textContent = it.name; lb.querySelector(".nk-lb-loc").textContent = it.loc; }
  function place(r) { var p = px(r); for (var k in p) frame.style[k] = p[k]; }

  function open(i, fromCard) {
    if (busy) return; busy = true; cur = i; card = fromCard; opener = document.activeElement;
    img.src = items[i].src; img.alt = items[i].alt; caption(i);
    var from = rect(fromCard);
    place(from); lb.classList.add("open"); document.documentElement.style.overflow = "hidden";
    fit(items[i].src, function (to) {
      requestAnimationFrame(function () {
        lb.classList.add("show");
        if (reduced || !frame.animate) { place(to); busy = false; lb.querySelector(".nk-lb-close").focus(); return; }
        var a = frame.animate([px(from), px(to)], { duration: 760, easing: "cubic-bezier(.7,0,.2,1)" });
        a.onfinish = function () { place(to); busy = false; lb.querySelector(".nk-lb-close").focus(); };
      });
    });
  }
  function close() {
    if (busy || !lb.classList.contains("open")) return; busy = true;
    var from = rect(frame), target = null;
    // shrink back into the card of the picture now shown, if that card is on screen
    var match = [].filter.call(root.querySelectorAll(".splide__slide .sp-card"), function (c) {
      var r = c.getBoundingClientRect(); return c.querySelector(".sp-img").getAttribute("src") === items[cur].src && r.right > 0 && r.left < window.innerWidth;
    })[0];
    if (match) target = rect(match);
    lb.classList.remove("show");
    function done() { lb.classList.remove("open"); document.documentElement.style.overflow = ""; busy = false; if (opener && opener.focus) opener.focus(); }
    if (reduced || !frame.animate || !target) { var f = frame.animate ? frame.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }) : null; if (f) f.onfinish = done; else done(); return; }
    var a = frame.animate([px(from), px(target)], { duration: 620, easing: "cubic-bezier(.7,0,.2,1)" });
    a.onfinish = done;
  }
  function go(d) {
    if (busy) return;
    cur = (cur + d + items.length) % items.length;
    var n = img.cloneNode(); n.className = "next"; n.src = items[cur].src; n.alt = items[cur].alt; frame.appendChild(n); caption(cur);
    fit(items[cur].src, function (to) {
      if (frame.animate && !reduced) frame.animate([px(rect(frame)), px(to)], { duration: 520, easing: "cubic-bezier(.65,0,.25,1)" });
      place(to);
      requestAnimationFrame(function () { n.classList.remove("next"); setTimeout(function () { img.remove(); img = n; }, 460); });
    });
  }

  // a tap opens it; a drag (the carousel moving) does not
  var sx = 0, sy = 0;
  root.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; });
  root.addEventListener("click", function (e) {
    var c = e.target.closest(".sp-card"); if (!c) return;
    if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) return;
    var src = c.querySelector(".sp-img").getAttribute("src"), i = items.map(function (x) { return x.src; }).indexOf(src);
    if (i >= 0) open(i, c);
  });
  // keyboard: each real card can be focused and opened with Enter or Space
  originals.forEach(function (s, i) {
    var c = s.querySelector(".sp-card"); if (!c) return;
    c.setAttribute("tabindex", "0"); c.setAttribute("role", "button"); c.setAttribute("aria-label", "Hap projektin: " + items[i].name);
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i, c); } });
  });
  lb.querySelector(".nk-lb-close").addEventListener("click", close);
  lb.querySelector(".nk-lb-back").addEventListener("click", close);
  lb.querySelector(".nk-lb-prev").addEventListener("click", function () { go(-1); });
  lb.querySelector(".nk-lb-next").addEventListener("click", function () { go(1); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "Tab") {                                                          // keep focus inside the viewer
      var b = [].slice.call(lb.querySelectorAll("button")), i = b.indexOf(document.activeElement);
      e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  });
  // swipe sideways inside the viewer
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }, { passive: true });
  window.addEventListener("resize", function () { if (lb.classList.contains("open") && !busy) fit(items[cur].src, place); });
})();
