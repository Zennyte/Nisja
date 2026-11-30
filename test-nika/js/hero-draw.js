/* Nika hero (test copy): construction lines are drawn (SVG), a pencil drawing of the house fills in,
   then the real render washes in like watercolour (WebGL). All three layers share one crop, so they line up exactly. */
(function () {
  "use strict";
  var root = document.getElementById("heroArt"), art = root, cv = document.getElementById("hdGl"), svg = document.getElementById("hdLines");
  if (!root) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = null;
  try { gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false }) || cv.getContext("experimental-webgl"); } catch (e) {}

  /* the crop: the square render covers the hero, kept on the house (same rule for SVG and WebGL) */
  var rect = [0, 0, 1, 1], feather = [0.2, 0, 0, 0];   // feather: left, top, right, bottom (share of the area)
  function layout() {
    var W = art.clientWidth, H = art.clientHeight, side = Math.max(W, H), w = W / side, h = H / side;
    var portrait = H > W, fx = 0.5, fy = 0.6;
    var x0 = Math.min(Math.max(fx - w / 2, 0), 1 - w), y0 = Math.min(Math.max(fy - h / 2, 0), 1 - h);
    rect = [x0, y0, w, h];
    feather = window.innerWidth > 900 ? [0.3, 0, 0, 0] : [0, 0, 0, 0];   // larger screens: the left edge fades into the dark side
    svg.setAttribute("viewBox", [x0 * 1280, y0 * 1280, w * 1280, h * 1280].map(function (v) { return v.toFixed(2); }).join(" "));
    if (gl) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      gl.viewport(0, 0, cv.width, cv.height); draw();
    }
  }

  if (!gl) {                                   // no WebGL: the photo is shown under the drawing (CSS)
    document.documentElement.classList.add("no-gl");
    layout(); window.addEventListener("resize", layout);
    waitIntro(start); return;
  }

  var VS = "attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
  var FS = [
    "precision mediump float;",
    "varying vec2 v; uniform sampler2D uPhoto, uSketch, uMaps; uniform vec4 uRect, uF; uniform float uS, uW;",
    "float hash(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }",
    "void main(){",
    "  vec2 uv = vec2(uRect.x + v.x * uRect.z, uRect.y + (1.0 - v.y) * uRect.w);",
    "  vec3 paper = vec3(0.082) * (0.96 + 0.08 * hash(floor(gl_FragCoord.xy * 0.5)));",
    "  vec3 ink = vec3(0.96, 0.95, 0.93);",
    "  vec2 m = texture2D(uMaps, uv).rg;",                           // r: pencil order, g: wash order
    "  float lum = texture2D(uSketch, uv).r;",
    "  vec3 pencil = mix(ink, paper, smoothstep(0.18, 0.92, lum));",
    "  float s = smoothstep(m.r - 0.07, m.r, uS * 1.08);",            // pencil fills in from the house outward
    "  vec3 col = mix(paper, pencil, s);",
    "  float w = uW * 1.14 - m.g;",
    "  float a = smoothstep(0.0, 0.07, w);",                          // watercolour: soft bloom...
    "  float edge = smoothstep(0.0, 0.025, w) * (1.0 - smoothstep(0.025, 0.08, w));",   // ...with a darker drying edge
    "  vec3 photo = texture2D(uPhoto, uv).rgb * (1.0 - 0.22 * edge);",
    "  photo *= mix(1.0, mix(0.82, 1.0, smoothstep(0.18, 0.92, lum)), 0.5 * (1.0 - uW));",   // pencil lines show through while it is still wet
    // the inner edges of the drawing area: an irregular watercolour edge, the photo fading into pencil, the pencil into paper
    "  float n = texture2D(uMaps, fract(uv * vec2(1.7, 2.3) + 0.31)).g;",
    "  float dE = min(min(uF.x > 0.0 ? v.x / uF.x : 9.0, uF.y > 0.0 ? (1.0 - v.y) / uF.y : 9.0), min(uF.z > 0.0 ? (1.0 - v.x) / uF.z : 9.0, uF.w > 0.0 ? v.y / uF.w : 9.0));",
    "  float pf = smoothstep(0.15 + 0.5 * n, 0.55 + 0.5 * n, dE);",
    "  float ff = smoothstep(0.0 + 0.35 * n, 0.3 + 0.35 * n, dE);",
    "  vec3 outc = mix(col, photo, a * pf);",
    "  gl_FragColor = vec4(mix(paper, outc, ff), 1.0);",
    "}"].join("\n");
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { document.documentElement.classList.add("no-gl"); gl = null; layout(); waitIntro(start); return; }
  gl.useProgram(prog);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["uPhoto", "uSketch", "uMaps", "uRect", "uF", "uS", "uW"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.uPhoto, 0); gl.uniform1i(U.uSketch, 1); gl.uniform1i(U.uMaps, 2);

  var S = 0, Wv = 0, ready = 0;
  function tex(unit, url) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([21, 21, 21, 255]));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var im = new Image(); im.decoding = "async";
    im.onload = function () { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); ready++; if (ready === 3) loaded(); };
    im.src = url;
  }
  function draw() {
    if (!gl) return;
    gl.uniform4f(U.uRect, rect[0], rect[1], rect[2], rect[3]); gl.uniform4f(U.uF, feather[0], feather[1], feather[2], feather[3]); gl.uniform1f(U.uS, S); gl.uniform1f(U.uW, Wv);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  var big = Math.max(screen.width, screen.height) * Math.min(window.devicePixelRatio || 1, 2) > 1500;
  tex(0, "../assets/arkitekt/photo-" + (big ? 2000 : 1200) + ".webp");
  tex(1, "../assets/arkitekt/sketch.webp");
  tex(2, "../assets/arkitekt/maps.jpg");
  layout();
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layout, 120); });

  /* the timeline */
  var t0 = 0, tLoad = -1, raf = 0;
  function ease(x) { x = Math.min(Math.max(x, 0), 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function loaded() { tLoad = performance.now(); if (reduced) { S = 1; Wv = 1; draw(); return; } if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0;
    var t = now - t0, sStart = Math.max(2000, tLoad - t0 + 80);
    S = ease((t - sStart) / 2300); Wv = ease((t - sStart - 1900) / 2600);
    draw();
    if (Wv < 1) raf = requestAnimationFrame(tick); else root.classList.add("done");
  }
  waitIntro(start);

  function waitIntro(fn) {
    var b = document.body;
    if (!document.getElementById("intro-overlay") || b.classList.contains("intro-finished") || reduced) return fn();
    var mo = new MutationObserver(function () { if (b.classList.contains("intro-finished")) { mo.disconnect(); fn(); } });
    mo.observe(b, { attributes: true, attributeFilter: ["class"] });
  }

  function start() {
    root.classList.remove("play", "done"); void root.offsetWidth;          // restart the CSS drawing
    if (reduced) { root.classList.add("done"); return; }
    root.classList.add("play");
    t0 = performance.now(); S = Wv = 0; draw();
    if (gl && tLoad > 0 && !raf) raf = requestAnimationFrame(tick);
    if (!gl) setTimeout(function () { root.classList.add("done"); }, 5600);
  }
})();
