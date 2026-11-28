(function () {
  var root = document.documentElement, loader = document.getElementById("loader"), seen = false;
  // the language script no longer blocks the page; English visitors see the page once it has switched (no flash of Albanian)
  try { if (localStorage.getItem("nisja-lang") === "en") { root.classList.add("i18n-wait"); setTimeout(function () { root.classList.remove("i18n-wait"); }, 3000); } } catch (e) {}
  try { seen = sessionStorage.getItem("nisja-loaded") === "1"; } catch (e) {}
  // slow or data-saver connections get a lighter page: no desk intro and no loader holding it back
  var c = navigator.connection, lite = !!(c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "")));
  if (lite) root.classList.add("lite");
  // on phones the desk intro is the opening screen, so the loader would only hold the page back
  var deskFirst = !lite && document.getElementById("zyra") && window.innerWidth < 700 && location.hash.length < 2 && window.scrollY < 11;
  if (deskFirst) root.classList.add("desk-first");
  if (seen || deskFirst || lite || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { loader.remove(); return; }
  root.classList.add("is-loading");
  var start = Date.now(), finished = false;
  function finish() {
    if (finished) return; finished = true;
    setTimeout(function () {
      root.classList.remove("is-loading");
      loader.classList.add("is-done");
      try { sessionStorage.setItem("nisja-loaded", "1"); } catch (e) {}
      window.dispatchEvent(new Event("nisja:ready"));
      setTimeout(function () { loader.remove(); }, 1000);
    }, Math.max(0, 1900 - (Date.now() - start)));
  }
  window.addEventListener("load", finish);
  setTimeout(finish, 4500);
})();

