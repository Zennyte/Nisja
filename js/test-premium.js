/* Premium test: the nav turns solid after the hero, sections ease in, the devices follow the mouse a little. */
(function () {
  "use strict";
  var nav = document.getElementById("pmNav"), hero = document.getElementById("top");
  function onScroll() { nav.classList.toggle("solid", window.scrollY > hero.offsetHeight - 90); }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  var els = document.querySelectorAll(".pm-r");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    [].forEach.call(els, function (el, i) { el.style.transitionDelay = (i % 3) * 0.08 + "s"; io.observe(el); });
  } else [].forEach.call(els, function (el) { el.classList.add("in"); });

  var dev = document.getElementById("pmDevices");
  if (!dev || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var raf = 0, mx = 0, my = 0;
  hero.addEventListener("pointermove", function (e) {
    mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      dev.style.setProperty("--ry", (mx * 8).toFixed(2) + "deg"); dev.style.setProperty("--rx", (6 - my * 6).toFixed(2) + "deg");
      dev.style.setProperty("--px", (mx * -18).toFixed(1) + "px"); dev.style.setProperty("--py", (my * -12).toFixed(1) + "px");
    });
  });
})();
