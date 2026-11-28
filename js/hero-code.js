/* Hero X-ray: a soft circle around the mouse reveals the hero's own HTML behind the page.
   Characters entering the circle scramble briefly, then settle into the real code.
   Desktop mouse only, off for reduced motion; draws only the cells near the cursor, only while something moves. */
(function () {
  "use strict";
  var hero = document.getElementById("top");
  if (!hero || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var css = getComputedStyle(document.documentElement);
  var FG = css.getPropertyValue("--sand").trim() || "#F7F7F7", AC = css.getPropertyValue("--fire").trim() || "#FF5A1F", MU = css.getPropertyValue("--ash").trim() || "#9A9A9A";
  var FONT = '13px "JetBrains Mono", ui-monospace, Consolas, monospace', CH = 21, R = 170, GLYPH = "<>/{}=;:_#$%&*+-[]()01abcdefxyz";

  /* the real code: this hero's own HTML and CSS, as written in the site's files */
  var SRC = ["<section class=\"sh\" id=\"top\" aria-labelledby=\"sc-hero-title\">", "  <div class=\"wrap sh-head\">", "    <h1 data-i18n=\"hero.title\" class=\"sh-title\" id=\"sc-hero-title\">Çdo sukses ka një nisje.<", "      /h1>", "    <p data-i18n=\"v2.heroSub\" class=\"sh-sub\">Faqe interneti, rezervime online dhe logo për b", "      iznese në Kosovë. Këto janë disa që kemi ndërtuar.</p>", "    <p class=\"sh-hint sc-in\"><svg>…</svg><span data-i18n=\"v2.hint\">Klikoni një faqe për ta p", "      arë</span></p>", "  </div>", "  <div class=\"sc-stream-stage sh-stage sc-in\" id=\"sc-stream\" data-cursor=\"Shiko\" tabindex=\"0", "      \" role=\"group\" aria-label=\"Faqe demo. Përdorni shigjetat majtas dhe djathtas, Enter pë", "      r ta hapur.\">", "    <div class=\"sh-track\" id=\"sc-stream-track\" aria-hidden=\"true\"></div>", "  </div>", "  <div class=\"mh\" role=\"group\" aria-label=\"Faqe demo\">", "    <div class=\"mh-row mh-a\"><div class=\"mh-track\"><button class=\"mh-tile\" type=\"button\" dat", "      a-open-demo=\"kaliber\"><img src=\"assets/demo/kaliber.webp\" alt=\"\" width=\"720\" height=\"4", "      50\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Kalibër Motors</span></b", "      utton><button class=\"mh-tile\" type=\"button\" data-open-demo=\"prush\"><img src=\"assets/de", "      mo/sec/prush.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fet", "      chpriority=\"low\"><span>Prush</span></button><button class=\"mh-tile\" type=\"button\" data", "      -open-demo=\"udha\"><img src=\"assets/demo/udha.webp\" alt=\"\" width=\"720\" height=\"450\" dec", "      oding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Udha</span></button><button cla", "      ss=\"mh-tile\" type=\"button\" data-open-demo=\"embel\"><img src=\"assets/demo/sec/embel.webp", "      \" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\">", "      <span>Ëmbël</span></button><button class=\"mh-tile\" type=\"button\" data-open-demo=\"fener", "      \"><img src=\"assets/demo/fener.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" l", "      oading=\"lazy\" fetchpriority=\"low\"><span>Fener</span></button><button class=\"mh-tile\" t", "      ype=\"button\" data-open-demo=\"kroni\"><img src=\"assets/demo/sec/kroni.webp\" alt=\"\" width", "      =\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Vila Kro", "      ni</span></button><button class=\"mh-tile\" type=\"button\" data-open-demo=\"kaliber\" aria-", "      hidden=\"true\" tabindex=\"-1\"><img src=\"assets/demo/kaliber.webp\" alt=\"\" width=\"720\" hei", "      ght=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Kalibër Motors</sp", "      an></button><button class=\"mh-tile\" type=\"button\" data-open-demo=\"prush\" aria-hidden=\"", "      true\" tabindex=\"-1\"><img src=\"assets/demo/sec/prush.webp\" alt=\"\" width=\"720\" height=\"4", "      50\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Prush</span></button><bu", "      tton class=\"mh-tile\" type=\"button\" data-open-demo=\"udha\" aria-hidden=\"true\" tabindex=\"", "      -1\"><img src=\"assets/demo/udha.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" ", "      loading=\"lazy\" fetchpriority=\"low\"><span>Udha</span></button><button class=\"mh-tile\" t", "      ype=\"button\" data-open-demo=\"embel\" aria-hidden=\"true\" tabindex=\"-1\"><img src=\"assets/", "      demo/sec/embel.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" f", "      etchpriority=\"low\"><span>Ëmbël</span></button><button class=\"mh-tile\" type=\"button\" da", "      ta-open-demo=\"fener\" aria-hidden=\"true\" tabindex=\"-1\"><img src=\"assets/demo/fener.webp", "      \" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\">", "      <span>Fener</span></button><button class=\"mh-tile\" type=\"button\" data-open-demo=\"kroni", "      \" aria-hidden=\"true\" tabindex=\"-1\"><img src=\"assets/demo/sec/kroni.webp\" alt=\"\" width=", "      \"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Vila Kron", "      i</span></button></div></div>", "    <div class=\"mh-row mh-b\"><div class=\"mh-track\"><button class=\"mh-tile\" type=\"button\" dat", "      a-open-demo=\"brisk\"><img src=\"assets/demo/brisk.webp\" alt=\"\" width=\"720\" height=\"450\" ", "      decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Brisk Barber Club</span></bu", "      tton><button class=\"mh-tile\" type=\"button\" data-open-demo=\"mendafsh\"><img src=\"assets/", "      demo/sec/mendafsh.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy", "      \" fetchpriority=\"low\"><span>Mëndafsh</span></button><button class=\"mh-tile\" type=\"butt", "      on\" data-open-demo=\"lisi\"><img src=\"assets/demo/sec/lisi.webp\" alt=\"\" width=\"720\" heig", "      ht=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Lisi</span></button", "      ><button class=\"mh-tile\" type=\"button\" data-open-demo=\"vrull\"><img src=\"assets/demo/se", "      c/vrull.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpri", "      ority=\"low\"><span>Vrull</span></button><button class=\"mh-tile\" type=\"button\" data-open", "      -demo=\"kristal\"><img src=\"assets/demo/sec/kristal.webp\" alt=\"\" width=\"720\" height=\"450", "      \" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Kristal Dental</span></but", "      ton><button class=\"mh-tile\" type=\"button\" data-open-demo=\"nika-2\"><img src=\"assets/dem", "      o/sec/nika.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetch", "      priority=\"low\"><span>Nika Architecture</span></button><button class=\"mh-tile\" type=\"bu", "      tton\" data-open-demo=\"brisk\" aria-hidden=\"true\" tabindex=\"-1\"><img src=\"assets/demo/br", "      isk.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriorit", "      y=\"low\"><span>Brisk Barber Club</span></button><button class=\"mh-tile\" type=\"button\" d", "      ata-open-demo=\"mendafsh\" aria-hidden=\"true\" tabindex=\"-1\"><img src=\"assets/demo/sec/me", "      ndafsh.webp\" alt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchprio", "      rity=\"low\"><span>Mëndafsh</span></button><button class=\"mh-tile\" type=\"button\" data-op", "      en-demo=\"lisi\" aria-hidden=\"true\" tabindex=\"-1\"><img src=\"assets/demo/sec/lisi.webp\" a", "      lt=\"\" width=\"720\" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><sp", "      an>Lisi</span></button><button class=\"mh-tile\" type=\"button\" data-open-demo=\"vrull\" ar", "      ia-hidden=\"true\" tabindex=\"-1\"><img src=\"assets/demo/sec/vrull.webp\" alt=\"\" width=\"720", "      \" height=\"450\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Vrull</span><", "      /button><button class=\"mh-tile\" type=\"button\" data-open-demo=\"kristal\" aria-hidden=\"tr", "      ue\" tabindex=\"-1\"><img src=\"assets/demo/sec/kristal.webp\" alt=\"\" width=\"720\" height=\"4", "      50\" decoding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Kristal Dental</span></b", "      utton><button class=\"mh-tile\" type=\"button\" data-open-demo=\"nika-2\" aria-hidden=\"true\"", "       tabindex=\"-1\"><img src=\"assets/demo/sec/nika.webp\" alt=\"\" width=\"720\" height=\"450\" de", "      coding=\"async\" loading=\"lazy\" fetchpriority=\"low\"><span>Nika Architecture</span></butt", "      on></div></div>", "    <a class=\"btn btn-primary mh-cta\" href=\"#contact\" data-i18n=\"cta.start\">Fillo projektin<", "      /a>", "  </div>", "  <div class=\"wrap sc-stream-foot sc-in\">", "    <button class=\"sc-arrow\" type=\"button\" id=\"sc-stream-prev\" aria-label=\"Faqja e mëparshme", "      \" data-magnetic><svg>…</svg></button>", "    <p class=\"sc-stream-now\" aria-live=\"polite\"><b id=\"sc-stream-name\">Kalibër Motors</b><sp", "      an id=\"sc-stream-kind\">Auto sallon · koncept</span></p>", "    <button data-i18n=\"v2.viewLive\" class=\"btn btn-primary btn-small\" type=\"button\" id=\"sc-s", "      tream-open\" data-cursor=\"Hap\">Shikoje live</button>", "    <button class=\"sc-arrow\" type=\"button\" id=\"sc-stream-next\" aria-label=\"Faqja tjetër\" dat", "      a-magnetic><svg>…</svg></button>", "  </div>", "</section>", "", ".sh {", "  position: relative;", "  overflow: hidden;", "  isolation: isolate;", "  text-align: center;", "  padding: clamp(36px, 5vw, 64px) 0 clamp(44px, 5vw, 72px);", "}", ".sh::before {", "  content: \"\";", "  position: absolute;", "  inset: 0;", "  z-index: -1;", "  pointer-events: none;", "  background: radial-gradient(50% 55% at 50% 68%, rgba(255, 107, 44, .16), transparent 70%);", "}", ".sh-title {", "  margin: 0 auto;", "  font: 800 clamp(3rem, 7.6vw, 7.6rem)/.9 var(--font-display);", "  letter-spacing: -.05em;", "  text-wrap: balance;", "}", ".sh-title .char-mask {", "  padding-bottom: .06em;", "}", ".sh-sub {", "  margin: 18px auto 0;", "  max-width: 46ch;", "  font-size: clamp(1.05rem, 1.35vw, 1.2rem);", "  line-height: 1.55;", "  color: #CFC6BA;", "}", ".sh-hint {", "  display: inline-flex;", "  align-items: center;", "  gap: 8px;", "  margin-top: 16px;", "  padding: 6px 14px 6px 10px;", "  border: 1px dashed #4A423B;", "  border-radius: 99px;", "  font-size: 14px;", "  color: var(--sand);", "}", ".sh-hint svg {", "  width: 18px;", "  height: 18px;", "  fill: none;", "  stroke: var(--fire);", "  stroke-width: 1.7;", "  stroke-linecap: round;", "  stroke-linejoin: round;", "  animation: shTap 1.6s ease-in-out infinite;", "}", ".sh-stage {", "  height: clamp(260px, 30vw, 460px);", "  margin-top: clamp(10px, 2vw, 26px);", "}", ".sh .sc-stream-foot {", "  margin-top: clamp(4px, 1.4vw, 16px);", "}", ".sh-stage {", "  height: clamp(200px, calc(100svh - 480px), 540px);", "}", ".sh {", "  padding-top: clamp(20px, 4svh, 56px);", "  padding-bottom: clamp(24px, 4svh, 56px);", "}", ".sh-title {", "  font-size: clamp(2.8rem, min(7.6vw, 11svh), 7.6rem);", "}", ".sh-stage {", "  perspective: 1300px;", "  perspective-origin: 50% 50%;", "  overflow: hidden;", "  touch-action: pan-y;", "  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 12%, #000 88%, transparent ", "  mask-image: linear-gradient(90deg, transparent 0, #000 12%, #000 88%, transparent 100%);", "}", ".sh-track {", "  position: absolute;", "  left: 50%;", "  top: 50%;", "  width: 0;", "  height: 0;", "  transform-style: preserve-3d;", "}"];
  function source() { return SRC; }
  /* colour per character: tags and punctuation orange, attribute values grey, the rest light */
  function tint(line) {
    var c = new Uint8Array(line.length), inTag = false, inStr = false, name = false;
    if (!/^\s*</.test(line) && /[{}:;]/.test(line)) {                  // a CSS line
      var colon = line.indexOf(":"), sel = /\{\s*$/.test(line) || /^\s*\}/.test(line);
      for (var q = 0; q < line.length; q++) c[q] = sel ? 1 : (colon < 0 || q < colon ? 0 : (line[q] === ";" ? 1 : 2));
      return c;
    }
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (inStr) { c[i] = 2; if (ch === '"') inStr = false; continue; }
      if (ch === "<") { inTag = true; name = true; c[i] = 1; continue; }
      if (inTag && ch === ">") { inTag = false; c[i] = 1; continue; }
      if (inTag && ch === '"') { inStr = true; c[i] = 2; continue; }
      if (inTag && ch === " ") { name = false; c[i] = 0; continue; }
      c[i] = inTag ? (name || ch === "=" || ch === "/" ? 1 : 0) : 0;
    }
    return c;
  }

  var cv = null, ctx = null;
  var lines = [], tints = [], CW = 7.8, cols = 0, rows = 0, W = 0, H = 0, dpr = 1;
  var t = null, scr = null, act = [], isAct = null;
  var mx = -9999, my = -9999, tx = -9999, ty = -9999, on = false, raf = 0, visible = true;
  var COL = [FG, AC, MU];

  function size() {
    if (!cv) { cv = document.createElement("canvas"); cv.className = "sh-field"; cv.setAttribute("aria-hidden", "true"); hero.insertBefore(cv, hero.firstChild); ctx = cv.getContext("2d"); }
    var r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.font = FONT; ctx.textBaseline = "middle";
    CW = ctx.measureText("M").width || 7.8;
    cols = Math.ceil(W / CW); rows = Math.ceil(H / CH);
    t = new Float32Array(cols * rows); scr = new Uint8Array(cols * rows); isAct = new Uint8Array(cols * rows); act = [];
  }
  // the code is laid out in 100-character columns across the whole hero, each column further down the file
  function at(r, c) { var b = (c / 100) | 0, n = (r + b * 29) % lines.length; return [n, c - b * 100]; }
  function charAt(r, c) { var p = at(r, c), ln = lines[p[0]]; return p[1] < ln.length ? ln[p[1]] : " "; }
  function tintAt(r, c) { var p = at(r, c), tn = tints[p[0]]; return p[1] < tn.length ? tn[p[1]] : 0; }

  function frame() {
    mx += (tx - mx) * 0.25; my += (ty - my) * 0.25;
    if (on) {                                   // wake the cells inside the circle
      var c0 = Math.max(0, Math.floor((mx - R) / CW)), c1 = Math.min(cols - 1, Math.ceil((mx + R) / CW));
      var r0 = Math.max(0, Math.floor((my - R) / CH)), r1 = Math.min(rows - 1, Math.ceil((my + R) / CH));
      for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
        var i = r * cols + c; if (isAct[i]) continue;
        var dx = c * CW + CW / 2 - mx, dy = r * CH + CH / 2 - my;
        if (dx * dx + dy * dy < R * R && charAt(r, c) !== " ") { isAct[i] = 1; scr[i] = 5 + (Math.random() * 9 | 0); act.push(i); }
      }
    }
    ctx.clearRect(0, 0, W, H);
    var keep = [];
    for (var k = 0; k < act.length; k++) {
      var j = act[k], rr = (j / cols) | 0, cc = j - rr * cols;
      var ex = cc * CW + CW / 2 - mx, ey = rr * CH + CH / 2 - my, d = Math.sqrt(ex * ex + ey * ey);
      var g = on && d < R ? 1 - d / R : 0; g = g * g * (3 - 2 * g);
      t[j] += (g - t[j]) * (g > t[j] ? 0.3 : 0.07);         // quick to appear, slow to fade (a short trail)
      if (t[j] < 0.01 && g === 0) { isAct[j] = 0; t[j] = 0; continue; }
      keep.push(j);
      var ch, col;
      if (scr[j] > 0) { scr[j]--; ch = GLYPH[(Math.random() * GLYPH.length) | 0]; col = 1; }   // scrambling…
      else { ch = charAt(rr, cc); col = tintAt(rr, cc); }                                     // …settled into the code
      ctx.globalAlpha = t[j] * (col === 1 ? 0.95 : 0.72);
      ctx.fillStyle = COL[col];
      ctx.fillText(ch, cc * CW, rr * CH + CH / 2);
    }
    ctx.globalAlpha = 1;
    act = keep;
    return act.length > 0 || Math.abs(tx - mx) > 0.5 || Math.abs(ty - my) > 0.5;
  }
  function loop() { raf = 0; if (window.__nisjaPaused || !visible) return; if (frame()) raf = requestAnimationFrame(loop); }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  function start() {
    lines = source(); tints = lines.map(tint); size(); ready = true;
    if (pending) { tx = mx = pending[0]; ty = my = pending[1]; on = true; kick(); }
    hero.addEventListener("pointerleave", function () { on = false; kick(); });
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(hero);
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 150); });
  }
  // nothing is set up until a mouse first moves over the hero: no font, no canvas work on page load
  var ready = false, booting = false, pending = null;
  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!ready) {
      pending = [x, y];
      if (!booting) { booting = true; (document.fonts && document.fonts.load ? document.fonts.load(FONT) : Promise.resolve()).then(start, start); }
      return;
    }
    tx = x; ty = y; if (!on) { mx = tx; my = ty; } on = true; kick();
  }, { passive: true });
})();
