/* Hero field: quiet dots that turn into small arrows pointing at the mouse as it passes.
   Desktop mouse only, off for reduced motion, drawn only while the hero is on screen and something is moving. */
(function () {
  "use strict";
  var hero = document.getElementById("top");
  if (!hero || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var cv = document.createElement("canvas");
  cv.className = "sh-field"; cv.setAttribute("aria-hidden", "true");
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext("2d");

  var css = getComputedStyle(document.documentElement);
  var FG = hexRgb(css.getPropertyValue("--sand").trim() || "#F7F7F7");
  var AC = hexRgb(css.getPropertyValue("--fire").trim() || "#FF5A1F");
  var GAP = 30, R = 180, dpr = 1, W = 0, H = 0, pts = [], mx = -9999, my = -9999, tx = -9999, ty = -9999, on = false, raf = 0, visible = true;

  function hexRgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }

  function size() {
    var r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    pts = [];
    var ox = (W % GAP) / 2 + GAP / 2, oy = (H % GAP) / 2 + GAP / 2;
    for (var y = oy; y < H; y += GAP) for (var x = ox; x < W; x += GAP) pts.push({ x: x, y: y, t: 0, a: 0 });
    draw();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    var busy = false, act = [];
    mx += (tx - mx) * 0.22; my += (ty - my) * 0.22;      // the field follows the mouse with a little ease
    ctx.fillStyle = "rgba(" + FG[0] + "," + FG[1] + "," + FG[2] + ",0.09)";
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], dx = mx - p.x, dy = my - p.y, d = Math.sqrt(dx * dx + dy * dy);
      var goal = on && d < R ? 1 - d / R : 0;
      goal = goal * goal * (3 - 2 * goal);                  // smoothstep falloff
      p.t += (goal - p.t) * 0.14;
      if (p.t > 0.004) { busy = true; p.a = Math.atan2(dy, dx); }
      var t = p.t;
      if (t < 0.02) { ctx.rect(p.x - 0.75, p.y - 0.75, 1.5, 1.5); continue; }   // resting: a faint dot, all filled at once
      act.push(p);
    }
    ctx.fill();
    for (var j = 0; j < act.length; j++) {
      var p = act[j], t = p.t;
      var r = Math.round(FG[0] + (AC[0] - FG[0]) * t), g = Math.round(FG[1] + (AC[1] - FG[1]) * t), b = Math.round(FG[2] + (AC[2] - FG[2]) * t);
      ctx.strokeStyle = "rgba(" + r + "," + g + "," + b + "," + (0.09 + t * 0.71).toFixed(3) + ")";
      ctx.lineWidth = 1.2 + t * 0.6;
      var len = 1 + t * 9, c = Math.cos(p.a), s = Math.sin(p.a), hx = p.x + c * len / 2, hy = p.y + s * len / 2, h = 2.2 + t * 2.2;
      ctx.beginPath();
      ctx.moveTo(p.x - c * len / 2, p.y - s * len / 2); ctx.lineTo(hx, hy);                         // the stem grows out of the dot
      if (t > 0.25) {                                                                                 // and opens into a head
        ctx.moveTo(hx - c * h + s * h * 0.8, hy - s * h - c * h * 0.8); ctx.lineTo(hx, hy);
        ctx.lineTo(hx - c * h - s * h * 0.8, hy - s * h + c * h * 0.8);
      }
      ctx.stroke();
    }
    return busy || Math.abs(tx - mx) > 0.5 || Math.abs(ty - my) > 0.5;
  }

  function loop() {
    raf = 0;
    if (window.__nisjaPaused || !visible) return;           // the desk intro covers the hero, or it is off screen
    if (draw()) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (!on) { mx = tx; my = ty; }
    on = true; kick();
  }, { passive: true });
  hero.addEventListener("pointerleave", function () { on = false; kick(); });

  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(hero);
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 150); });
  size();
})();
