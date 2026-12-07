// The booking button never books: the chair is always Dobbymaster's.
(function () {
  var lines = [
    "Fully booked. Dobbymaster has a standing appointment.",
    "Sorry, the chair is warm. Dobbymaster just left (in a hurry).",
    "Next free slot: right after Dobbymaster's next one.",
    "The barber says: Sit.",
  ];
  var i = 0, btn = document.getElementById("book"), toast = document.getElementById("toast"), tm;
  if (btn) btn.addEventListener("click", function () {
    toast.textContent = lines[i++ % lines.length];
    toast.classList.add("on");
    clearTimeout(tm); tm = setTimeout(function () { toast.classList.remove("on"); }, 3200);
  });

  // count the stats up when they come into view
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fmt = new Intl.NumberFormat("en-US");
  var els = document.querySelectorAll("[data-count]");
  function run(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now(), D = reduce ? 0 : 1400;
    (function step(t) {
      var k = D ? Math.min(1, (t - t0) / D) : 1, v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = fmt.format(v) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }); }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(run);
})();
