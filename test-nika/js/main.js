try {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
} catch (err) {}
// Belt-and-suspenders: force top on load and on bfcache restore (important for iOS Safari)
window.addEventListener('load', function () { window.scrollTo(0, 0); });
window.addEventListener('pageshow', function (e) { if (e.persisted) window.scrollTo(0, 0); });

// ── Intro overlay — NAS canvas animation ──
(function(){
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.body.classList.add('intro-running');
  document.body.style.overflow = 'hidden';

  function stopIntroFallback() {
    document.body.classList.remove('intro-running');
    document.body.classList.add('intro-finished');
    document.body.style.overflow = '';
  }

  var canvas  = document.getElementById('intro-canvas');
  if (!canvas) {
    stopIntroFallback();
    return;
  }
  var ctx     = canvas.getContext('2d');
  var overlay = document.getElementById('intro-overlay');
  var divider = document.getElementById('introDivider');
  var nameEl  = document.getElementById('introName');
  if (!ctx || !overlay || !divider || !nameEl) {
    stopIntroFallback();
    return;
  }

  var W = 1100, H = 260;
  var CX = W / 2, CY = H / 2;

  // ── Easing helpers ──
  function easeOut(t){ return 1-(1-t)*(1-t); }
  function easeOutCubic(t){ return 1-Math.pow(1-t,3); }
  function easeInOut(t){ return t<0.5?2*t*t:-1+(4-2*t)*t; }
  function clamp01(v){ return Math.max(0,Math.min(1,v)); }
  function lerp(a,b,t){ return a+(b-a)*t; }
  function prog(s,e,time){ return clamp01((time-s)/(e-s)); }

  function seg(x1,y1,x2,y2,p){
    if(p<=0) return;
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x1+(x2-x1)*Math.min(p,1), y1+(y2-y1)*Math.min(p,1));
    ctx.stroke();
  }

  // ── Geometry (reassigned in positionUI per breakpoint) ──
  var LS = 130;
  var LOGO_CX = CX - 190, LOGO_CY = CY;
  var FL, FR, FT, FB, FM, LH;
  var A_CX0, A_CY0, S_CX0, S_CY0;

  // ── Timeline (seconds) ──
  var TL = {
    n1s:0.00, n1e:0.32,
    nds:0.20, nde:0.54,
    n2s:0.42, n2e:0.72,

    a1s:0.30, a1e:0.62,
    a2s:0.50, a2e:0.82,

    sts:0.58, ste:0.80,
    sds:0.70, sde:0.96,
    sbs:0.84, sbe:1.08,

    ams:1.12, ame:1.65,
    sms:1.24, sme:1.77,

    cs:1.58, ce:1.88,

    nt:1.70,
    done:2.70,
    total:2.70
  };

  // ── Position divider and name — desktop: to right of logo, mobile: below logo ──
  // Positions are computed from window dimensions + known geometry instead of
  // getBoundingClientRect so the result is correct even before CSS media-query
  // transforms have been applied (a common race on mobile with defer'd scripts).
  function positionUI(){
    var mobile = window.innerWidth <= 600;
    var vw = window.innerWidth;
    var vh = window.innerHeight;

    if(mobile){
      var LS_M  = 130;
      var gap_M = 50;
      var totalH = LS_M * 3 + gap_M * 2;

      canvas.width  = LS_M * 2;
      canvas.height = totalH * 2;
      canvas.style.width  = LS_M + 'px';
      canvas.style.height = totalH + 'px';
      // Set transform explicitly so we don't depend on CSS media-query timing
      canvas.style.transform = 'translate(-50%, -60%)';

      W = LS_M * 2; H = totalH * 2;
      CX = W / 2; CY = H / 2;
      LS = LS_M * 2;
      LH = LS;

      LOGO_CX = CX;
      LOGO_CY = LS / 2;
      FL = LOGO_CX - LS/2; FR = LOGO_CX + LS/2;
      FT = LOGO_CY - LS/2; FB = LOGO_CY + LS/2;
      FM = LOGO_CX;

      var letterStep = (LS + gap_M * 2);
      A_CX0 = LOGO_CX; A_CY0 = LOGO_CY + letterStep;
      S_CX0 = LOGO_CX; S_CY0 = LOGO_CY + letterStep * 2;

      var scaleM = LS_M / LS;
      // Canvas top = 50vh − 60% of display height (matching translate(-50%,-60%))
      var canvasTopPx  = vh / 2 - 0.6 * totalH;
      var logoBottomPx = canvasTopPx + FB * scaleM;
      var divGap = 18;

      divider.style.left      = '50%';
      divider.style.top       = (logoBottomPx + divGap) + 'px';
      divider.style.transform = 'translateX(-50%)';

      nameEl.style.left      = '50%';
      nameEl.style.top       = (logoBottomPx + divGap + 1 + 18) + 'px';
      nameEl.style.transform = 'translateX(-50%) translateY(8px)';

    } else {
      canvas.width  = 1100;
      canvas.height = 260;
      canvas.style.width  = '550px';
      canvas.style.height = '130px';
      // Set transform explicitly so we don't depend on CSS timing
      canvas.style.transform = 'translate(-50%, -50%)';

      W = 1100; H = 260;
      CX = W/2; CY = H/2;
      LS = 130;
      LOGO_CX = CX - 190; LOGO_CY = CY;
      FL = LOGO_CX - LS/2; FR = LOGO_CX + LS/2;
      FT = LOGO_CY - LS/2; FB = LOGO_CY + LS/2;
      FM = LOGO_CX;
      A_CX0 = LOGO_CX + LS + 80; A_CY0 = LOGO_CY;
      S_CX0 = A_CX0 + LS + 80;   S_CY0 = LOGO_CY;
      LH = LS;

      // Canvas is centered: left = 50vw − 275, top = 50vh − 65
      var scale        = 550 / W;              // 0.5
      var logoRightPx  = vw / 2 - 275 + FR * scale;
      var logoCenterY  = vh / 2;
      var gap = 28;

      divider.style.left      = (logoRightPx + gap) + 'px';
      divider.style.top       = logoCenterY + 'px';
      divider.style.transform = 'translateY(-50%)';

      nameEl.style.left      = (logoRightPx + gap + 1 + 26) + 'px';
      nameEl.style.top       = logoCenterY + 'px';
      nameEl.style.transform = 'translateY(-50%) translateX(12px)';
    }
  }

  // Reposition text elements if viewport changes during intro (mobile browser
  // chrome appearing / disappearing, orientation change, etc.)
  function onIntroResize(){
    var mobile = window.innerWidth <= 600;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    if(mobile){
      var LS_M = 130, gap_M = 50;
      var totalH = LS_M * 3 + gap_M * 2;
      var canvasTopPx  = vh / 2 - 0.6 * totalH;
      var logoBottomPx = canvasTopPx + LS_M * 2; // FB * scaleM = (LS*2) * 0.5 = LS*1 = LS_M*2
      var divGap = 18;
      divider.style.top = (logoBottomPx + divGap) + 'px';
      nameEl.style.top  = (logoBottomPx + divGap + 1 + 18) + 'px';
    } else {
      var logoRightPx = vw / 2 - 275 + 425 * 0.5; // FR=425, scale=0.5
      var logoCenterY = vh / 2;
      divider.style.left = (logoRightPx + 28) + 'px';
      divider.style.top  = logoCenterY + 'px';
      nameEl.style.left  = (logoRightPx + 28 + 1 + 26) + 'px';
      nameEl.style.top   = logoCenterY + 'px';
    }
  }
  window.addEventListener('resize', onIntroResize);

  function draw(time){
    ctx.clearRect(0,0,W,H);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth   = 3.5;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.globalAlpha = 1;

    // ── N (fixed at logo position) ──
    seg(FL,FB, FL,FT, easeOut(prog(TL.n1s,TL.n1e,time)));
    seg(FL,FT, FR,FB, easeOut(prog(TL.nds,TL.nde,time)));
    seg(FR,FB, FR,FT, easeOut(prog(TL.n2s,TL.n2e,time)));

    // ── A (draws at start pos, slides into N) ──
    var amp = easeOutCubic(prog(TL.ams, TL.ame, time));
    var aCX = lerp(A_CX0, LOGO_CX, amp);
    var aCY = lerp(A_CY0, LOGO_CY, amp);
    var aL  = aCX - LS/2, aR = aCX + LS/2;
    var aT  = aCY - LH/2, aB = aCY + LH/2;
    var aM  = aCX;

    var aFade = 1 - clamp01((amp - 0.82) / 0.18);
    ctx.globalAlpha = aFade;

    var pa1 = easeOut(prog(TL.a1s,TL.a1e,time));
    var pa2 = easeOut(prog(TL.a2s,TL.a2e,time));
    if(pa1>0){
      ctx.beginPath(); ctx.moveTo(aL,aB);
      ctx.lineTo(lerp(aL,aM,pa1), lerp(aB,aT,pa1)); ctx.stroke();
    }
    if(pa2>0){
      ctx.beginPath(); ctx.moveTo(aM,aT);
      ctx.lineTo(lerp(aM,aR,pa2), lerp(aT,aB,pa2)); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // ── S (draws at start pos, slides into N) ──
    var smp = easeOutCubic(prog(TL.sms, TL.sme, time));
    var sCX = lerp(S_CX0, LOGO_CX, smp);
    var sCY = lerp(S_CY0, LOGO_CY, smp);
    var sL  = sCX - LS/2, sR = sCX + LS/2;
    var sT  = sCY - LH/2, sB = sCY + LH/2;

    var sFade = 1 - clamp01((smp - 0.82) / 0.18);
    ctx.globalAlpha = sFade;

    var pst = easeOut(prog(TL.sts,TL.ste,time));
    var psd = easeOut(prog(TL.sds,TL.sde,time));
    var psb = easeOut(prog(TL.sbs,TL.sbe,time));
    if(pst>0) seg(sL,sT, sR,sT, pst);
    if(psd>0) seg(sL,sT, sR,sB, psd);
    if(psb>0) seg(sR,sB, sL,sB, psb);
    ctx.globalAlpha = 1;

    // ── Top & bottom caps complete the logo box ──
    var cp = easeOut(prog(TL.cs,TL.ce,time));
    if(cp>0){
      seg(FL,FT, FR,FT, cp);
      seg(FR,FB, FL,FB, cp);
    }

    var mergeComplete = clamp01((prog(TL.ams,TL.ame,time) - 0.82) / 0.18);
    if(mergeComplete > 0){
      ctx.globalAlpha = mergeComplete;
      seg(FL,FB, FL,FT, 1);
      seg(FL,FT, FR,FB, 1);
      seg(FR,FB, FR,FT, 1);
      seg(FL,FB, FM,FT, 1);
      seg(FM,FT, FR,FB, 1);
      ctx.globalAlpha = 1;
    }
  }

  var startTime = null, raf = null;

  function tick(ts){
    if(!startTime) startTime = ts;
    var elapsed = (ts - startTime) / 1000;
    draw(elapsed);

    if(elapsed >= TL.nt){
      divider.classList.add('visible');
      nameEl.classList.add('visible');
    }

    if(elapsed < TL.done){
      raf = requestAnimationFrame(tick);
    } else {
      window.removeEventListener('resize', onIntroResize);
      setTimeout(function(){
        overlay.classList.add('hidden');
        document.body.classList.remove('intro-running');
        document.body.classList.add('intro-finished');
        setTimeout(function(){
          overlay.style.display = 'none';
          document.body.style.overflow = '';
        }, 950);
      }, 400);
    }
  }

  positionUI();
  raf = requestAnimationFrame(tick);
})();

// ── Video hint ──
(function(){
  var v = document.getElementById('hero-video');
  var h = document.getElementById('video-hint');
  if(h && v && v.getAttribute('src') !== ''){
    h.style.display = 'none';
  }
})();

// ── Hamburger / mobile nav ──
var hamburger = document.getElementById('hamburger');
var mobileNav = document.getElementById('mobile-nav');
if (hamburger && mobileNav) {
  hamburger.addEventListener('click', function () {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  });
  Array.prototype.forEach.call(document.querySelectorAll('.mob-link'), function (a) {
    a.addEventListener('click', function () {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ── Splide.js 3D Concave Carousel ──
(function () {
  if (typeof Splide === 'undefined') return;

  var root = document.getElementById('projectsSplide');
  if (!root) return;

  var splide = new Splide(root, {
    type:       'loop',
    perPage:    3,
    perMove:    1,
    focus:      'center',
    gap:        '1.55rem',
    padding:    { left: '9vw', right: '9vw' },
    trimSpace:  false,
    arrows:     false,
    pagination: false,
    speed:      1700,                                  // slow, slider-like glide
    easing:     'cubic-bezier(0.45, 0, 0.25, 1)',
    drag:       true,
    // a continuous, slow drift (Splide AutoScroll); stops while someone hovers, touches or tabs into it
    autoScroll: {
      speed:        0.45,
      pauseOnHover: true,
      pauseOnFocus: true,
      autoStart:    !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    },
    breakpoints: {
      900: {
        perPage: 2,
        gap:     '1.35rem',
        padding: { left: '8vw', right: '18vw' },
      },
      700: {
        perPage: 1,
        gap:     '0.8rem',
        padding: { left: '13vw', right: '13vw' },
        speed:   1700,
        easing:  'cubic-bezier(0.45, 0, 0.25, 1)',
      },
      480: {
        perPage: 1,
        gap:     '0.65rem',
        padding: { left: '11vw', right: '11vw' },
        speed:   1700,
        easing:  'cubic-bezier(0.45, 0, 0.25, 1)',
      },
    },
  });

  var trackEl = root.querySelector('.splide__track');
  if (!trackEl) return;
  var slideEls = [];
  var carouselVisible = true;

  // ── Cylindrical concave projection ──
  // getBoundingClientRect gives each slide's live screen position, so the
  // rotation is accurate on every frame — during drags, snaps and transitions.
  // Centre slide: rotateY(0) translateZ(-18px) → slightly recessed.
  // Adjacent slides: ~45 ° rotateY + translateZ forward → concave arc.
  function updateRotation() {
    if (!carouselVisible || !slideEls.length) return;
    var tr   = trackEl.getBoundingClientRect();
    var vcx  = tr.left + tr.width / 2;
    var half = tr.width * 0.38; // tuning: smaller = more aggressive curve

    slideEls.forEach(function (el) {
      var card = el.querySelector('.sp-card');
      if (!card) return;

      var r  = el.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var d  = (cx - vcx) / half;

      var absD     = Math.abs(d);
      var isMobile = window.innerWidth <= 700;
      var curve    = Math.min(1, absD);
      var smooth   = curve * curve * (3 - 2 * curve);
      var rotY     = Math.max(-28, Math.min(28, -(d * (isMobile ? 18 : 22))));
      var tz       = Math.max(isMobile ? -70 : -70, 90 - smooth * (isMobile ? 120 : 130));
      var scaleX   = isMobile ? 1 - smooth * 0.04 : Math.max(0.91, 1 - absD * 0.045);
      var scaleY   = isMobile ? 1 - smooth * 0.16 : Math.max(0.82, 1 - absD * 0.12);
      var lift     = isMobile ? 0 : smooth * 34;
      var bright   = (isMobile ? 1 - smooth * 0.12 : Math.max(0.62, 1 - absD * 0.12)).toFixed(2);
      var origin = d < -0.08 ? '100% 50%' : d > 0.08 ? '0% 50%' : '50% 50%';

      el.style.transform = '';
      el.style.filter = '';
      card.style.transformOrigin = origin;
      card.style.transform = 'translateY(' + lift.toFixed(1) + 'px) translateZ(' + tz.toFixed(1) + 'px) rotateY(' + rotY.toFixed(2) + 'deg) scale(' + scaleX.toFixed(3) + ', ' + scaleY.toFixed(3) + ')';
      card.style.filter    = 'brightness(' + bright + ')';
    });
  }

  // Drive updateRotation in a rAF loop for the life of any movement
  var rafId     = null;
  var animUntil = 0;

  function tick() {
    updateRotation();
    if (Date.now() < animUntil) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      updateRotation(); // settle pass
    }
  }

  function scheduleFor(ms) {
    if (!carouselVisible) return;
    animUntil = Date.now() + ms;
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  splide.on('mounted',  function () {
    slideEls = Array.prototype.slice.call(root.querySelectorAll('.splide__slide'));
    scheduleFor(120);
  });
  splide.on('move',     function () { scheduleFor(splide.options.speed + 180); });
  splide.on('moved',    function () {
    scheduleFor(160);
    requestAnimationFrame(function () {
      requestAnimationFrame(updateRotation);
    });
  });
  splide.on('dragging', function () { scheduleFor(120); }); // real-time drag
  splide.on('dragged',  function () { scheduleFor(splide.options.speed + 180); });
  splide.on('resize',   function () { scheduleFor(180); });
  splide.on('updated refresh', function () {
    slideEls = Array.prototype.slice.call(root.querySelectorAll('.splide__slide'));
    scheduleFor(180);
  });

  if ('IntersectionObserver' in window) {
    var carouselObs = new IntersectionObserver(function(entries){
      carouselVisible = entries[0].isIntersecting;
      if (carouselVisible) scheduleFor(180);
      var as = splide.Components && splide.Components.AutoScroll;   // no drifting while it is off screen
      if (as && !reducedCar) { if (carouselVisible) { as.play(); drift(); } else as.pause(); }
    }, { threshold: 0.01 });
    carouselObs.observe(root);
  }

  // while it drifts, the concave curve is recalculated every frame
  var reducedCar = window.matchMedia('(prefers-reduced-motion: reduce)').matches, driftRaf = 0;
  function drift() {
    if (driftRaf || reducedCar) return;
    (function frame() {
      if (!carouselVisible) { driftRaf = 0; return; }
      updateRotation(); driftRaf = requestAnimationFrame(frame);
    })();
  }
  splide.on('mounted', drift);

  splide.mount(window.splide && window.splide.Extensions ? window.splide.Extensions : {});

  // Wire custom arrow buttons
  var prevBtn = document.getElementById('spPrev');
  var nextBtn = document.getElementById('spNext');
  // a click should answer quickly, the drift stays slow
  function quickGo(dir) {
    var slow = splide.options.speed; splide.options = { speed: 650 };
    splide.go(dir); splide.once('moved', function () { splide.options = { speed: slow }; });
  }
  if (prevBtn) prevBtn.addEventListener('click', function () { quickGo('<'); });
  if (nextBtn) nextBtn.addEventListener('click', function () { quickGo('>'); });
  // touching the carousel pauses the drift too (hover does not exist on phones)
  root.addEventListener('touchstart', function () { var as = splide.Components.AutoScroll; if (as) as.pause(); }, { passive: true });
  root.addEventListener('touchend', function () { setTimeout(function () { var as = splide.Components.AutoScroll; if (as && !reducedCar && carouselVisible) as.play(); }, 2500); }, { passive: true });
}());

// ── About SVG line-drawing animation ──
(function(){
  var svg = document.querySelector('.about-svg-wrap');
  if (!svg) return;

  var fired = false;
  function g(id){ return document.getElementById(id); }

  var seq = [
    ['nika-grid-rect',      'f', 1,    0,    300 ],
    ['nika-outer-rect',     's', 1280, 150,  900 ],
    ['nika-line-v',         's', 200,  1050, 300 ],
    ['nika-line-h1',        's', 140,  1350, 250 ],
    ['nika-line-h2',        's', 140,  1600, 250 ],
    ['nika-arc1',           'f', 0.5,  1850, 250 ],
    ['nika-arc2',           'f', 0.5,  2000, 250 ],
    ['nika-acc1',           'f', 0.6,  1900, 200 ],
    ['nika-acc2',           'f', 0.4,  1950, 200 ],
    ['nika-acc3',           'f', 0.5,  2000, 200 ],
    ['nika-acc4',           'f', 0.4,  2050, 200 ],
    ['nika-dim-h',          's', 280,  2300, 300 ],
    ['nika-dim-tick-h1',    's', 10,   2500, 150 ],
    ['nika-dim-tick-h2',    's', 10,   2550, 150 ],
    ['nika-dim-v',          's', 360,  2600, 350 ],
    ['nika-dim-tick-v1',    's', 10,   2850, 150 ],
    ['nika-dim-tick-v2',    's', 10,   2900, 150 ],
    ['nika-dim-text-h',     'f', 0.5,  2700, 250 ],
    ['nika-dim-text-v',     'f', 0.5,  2900, 250 ],
    ['nika-label-living',   'f', 0.4,  3250, 250 ],
    ['nika-label-kitchen',  'f', 0.4,  3400, 250 ],
    ['nika-label-primary',  'f', 0.4,  3550, 250 ],
    ['nika-label-suite',    'f', 0.4,  3700, 250 ],
    ['nika-compass-circle', 's', 101,  4000, 400 ],
    ['nika-compass-text',   'f', 0.6,  4250, 200 ],
    ['nika-compass-north',  's', 5,    4450, 200 ]
  ];

  seq.forEach(function(item){
    var el = g(item[0]);
    if (!el) return;
    if (item[1] === 's'){
      el.style.strokeDasharray  = item[2];
      el.style.strokeDashoffset = item[2];
    } else {
      el.style.opacity = '0';
    }
  });

  function run(){
    if (fired) return;
    fired = true;
    var cleanupAfter = 0;
    seq.forEach(function(item){
      var el = g(item[0]);
      if (!el) return;
      var type = item[1], val = item[2], delay = item[3], dur = item[4];
      cleanupAfter = Math.max(cleanupAfter, delay + dur);
      if (type === 's'){
        el.style.transition = 'stroke-dashoffset ' + dur + 'ms cubic-bezier(0.4,0,0.2,1) ' + delay + 'ms';
        requestAnimationFrame(function(){ requestAnimationFrame(function(){
          el.style.strokeDashoffset = '0';
        }); });
      } else {
        el.style.transition = 'opacity ' + dur + 'ms ease ' + delay + 'ms';
        requestAnimationFrame(function(){ requestAnimationFrame(function(){
          el.style.opacity = String(val);
        }); });
      }
    });
    setTimeout(function () {
      seq.forEach(function(item){
        var el = g(item[0]);
        if (el) el.style.willChange = 'auto';
      });
    }, cleanupAfter + 100);
  }

  if (!('IntersectionObserver' in window)) {
    run();
    return;
  }

  var svgObs = new IntersectionObserver(function(entries){
    if (entries[0].isIntersecting){ run(); svgObs.disconnect(); }
  }, { threshold: 0.15 });

  var aboutSection = document.getElementById('about');
  if (aboutSection) svgObs.observe(aboutSection);
})();

// Stat count-up
(function(){
  var stats = document.querySelectorAll('.stat-num[data-count]');
  if (!stats.length) return;

  function animateStat(el) {
    if (el.getAttribute('data-counted') === 'true') return;
    el.setAttribute('data-counted', 'true');

    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = target > 100 ? 2800 : 2200;
    var startTime = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function tick(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min(1, (ts - startTime) / duration);
      var value = Math.round(target * easeInOutCubic(progress));
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(stats, animateStat);
    return;
  }

  var statObs = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (!entry.isIntersecting) return;
      animateStat(entry.target);
      statObs.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  Array.prototype.forEach.call(stats, function(stat){
    statObs.observe(stat);
  });
})();

// Supervision gallery image swap
(function(){
  var layouts = document.querySelectorAll('.supervision-layout');
  if (!layouts.length) return;

  Array.prototype.forEach.call(layouts, function(layout){
    var mainWrap = layout.querySelector('.supervision-main');
    var mainImg = mainWrap ? mainWrap.querySelector('img') : null;
    var thumbs = layout.querySelectorAll('.supervision-thumb');
    if (!mainWrap || !mainImg || !thumbs.length) return;

    var swapTimer = null;

    function activateThumb(btn) {
      var nextSrc = btn.getAttribute('data-src');
      var nextAlt = btn.getAttribute('data-alt') || '';
      if (!nextSrc || mainImg.getAttribute('src') === nextSrc) return;

      var currentSrc = mainImg.getAttribute('src');
      var currentAlt = mainImg.getAttribute('alt') || '';
      var thumbImg = btn.querySelector('img');

      Array.prototype.forEach.call(thumbs, function(item){
        item.classList.toggle('active', item === btn);
      });

      window.clearTimeout(swapTimer);
      mainWrap.classList.add('is-swapping');
      // Wait for fade-out to complete (matches transition: opacity 0.42s) before
      // swapping src, so the old image is fully gone before the new one appears.
      swapTimer = window.setTimeout(function(){
        // Clear any stale handlers from a previous swap that is still in flight.
        mainImg.onload = null;
        mainImg.onerror = null;

        mainImg.src = nextSrc;
        mainImg.alt = nextAlt;
        btn.setAttribute('data-src', currentSrc);
        btn.setAttribute('data-alt', currentAlt);
        if (thumbImg) {
          thumbImg.src = currentSrc;
          thumbImg.alt = '';
        }

        function finishSwap() {
          mainWrap.classList.remove('is-swapping');
          mainImg.onload = null;
          mainImg.onerror = null;
        }

        if (mainImg.complete && mainImg.naturalWidth > 0) {
          finishSwap();
        } else {
          mainImg.onload  = finishSwap;
          mainImg.onerror = finishSwap; // also recover on load failure
        }
      }, 420);
    }

    Array.prototype.forEach.call(thumbs, function(btn){
      btn.addEventListener('click', function(){
        activateThumb(btn);
      });
    });
  });
})();

// ── Scroll-reveal ──
var revealEls = document.querySelectorAll(
  '.project-card, .about-text, .about-visual, .contact-items, .projects-intro, .sp-3d-wrap, .supervision-section'
);

if ('IntersectionObserver' in window) {
var ro = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if(e.isIntersecting){
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
      ro.unobserve(e.target);
    }
  });
}, { threshold: 0.07 });

Array.prototype.forEach.call(revealEls, function (el, i) {
  el.style.opacity = '0';
  el.style.transform = 'translateY(26px)';
  var delay = i * 0.04;
  el.style.transition = 'opacity 0.75s ease ' + delay + 's, transform 0.75s ease ' + delay + 's';
  ro.observe(el);
});
} else {
  Array.prototype.forEach.call(revealEls, function (el) {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}
