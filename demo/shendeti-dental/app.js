(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var t = K.t;

  K.i18n({
    demo1: "Demo prepared by", demo2: "for Shëndeti DENTAL. Final photos and copy are added together.",
    navAria: "Main", nav1: "Services", nav2: "Patients", nav3: "Hours", ctaTop: "Request a visit",
    where: "Dental clinic in Gjakova",
    h1: "The dentist who explains everything before starting.",
    lede: "Check-ups, fillings, root canals and implants, in a clinic patients describe as clean, modern and stress-free.",
    cta1: "Request an appointment", cta2: "Call",
    proof: "from 70 reviews on Google",
    saidT: "What patients mention most", saidNote: "Topics Google draws from the clinic's reviews, December 2026.",
    tp1: "kind staff", tp2: "clean clinic", tp3: "modern clinic", tp4: "competent staff", tp5: "good experience", tp6: "implants",
    readAll: "Read all reviews on Google",
    svT: "Services",
    s1: "Check-ups and cleaning", s1p: "A regular visit that catches problems early, while they are small and easy to fix.",
    s2: "Fillings", s2p: "The decay is cleaned out and filled, so the tooth works like before, without pain.",
    s3: "Root canal treatment", s3p: "When the pain goes deep, the tooth is saved instead of pulled.",
    s4: "Implants and All‑on‑6", s4p: "Fixed teeth in place of missing ones, from a single implant to a full arch on six implants.",
    abT: "Coming from abroad?", abP: "Patients come to Shëndeti DENTAL from the diaspora too. Tell us when you'll be in Kosovo and we'll reply with a visit plan before you travel.", abC: "Plan your visit",
    bkT: "Request an appointment", bkP: "Fill in the form and the clinic will call you to confirm the time. For strong pain, call directly.",
    fName: "Full name", fTel: "Phone", fWhy: "Reason for the visit", fWhen: "What suits you",
    w1: "Check-up / cleaning", w2: "Toothache", w3: "Filling", w4: "Implants", w5: "Other",
    t1: "Morning", t2: "Afternoon", t3: "As soon as possible",
    fAbroad: "I live outside Kosovo", fDates: "When you'll be in Kosovo", fDatesPh: "e.g. 20 December – 5 January",
    send: "Send request", doneT: "Thank you!",
    doneDemo: "This is a demo: the request wasn't sent anywhere. On the real site, the clinic gets it instantly by email.",
    hrT: "Hours and address", dir: "Open in Google Maps",
    d1: "Monday", d2: "Tuesday", d3: "Wednesday", d4: "Thursday", d5: "Friday", d6: "Saturday", d0: "Sunday", closed: "Closed",
    by: "Demo by"
  });

  /* opening hours, in Kosovo time */
  var HOURS = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 16], 0: null };
  var DAYS_SQ = ["të dielën", "të hënën", "të martën", "të mërkurën", "të enjten", "të premten", "të shtunën"];
  var hh = function (n) { return (n < 10 ? "0" : "") + n + ":00"; };
  var DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function kosovoNow() {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Belgrade", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var map = {}; parts.forEach(function (p) { map[p.type] = p.value; });
    var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
    return { wd: wd, h: +map.hour % 24 + (+map.minute) / 60 };
  }
  function nextOpen(wd) {
    for (var i = 1; i <= 7; i++) { var d = (wd + i) % 7; if (HOURS[d]) return { d: d, h: HOURS[d][0], tomorrow: i === 1 }; }
  }
  function renderStatus() {
    var n = kosovoNow(), h = HOURS[n.wd], box = $("status"), txt = $("statusTxt");
    var open = h && n.h >= h[0] && n.h < h[1];
    box.classList.toggle("open", !!open);
    if (open) {
      txt.textContent = t("Hapur tani · mbyllet në " + hh(h[1]), "Open now · closes at " + hh(h[1]));
    } else if (h && n.h < h[0]) {
      txt.textContent = t("Mbyllur tani · hapet sot në " + hh(h[0]), "Closed now · opens today at " + hh(h[0]));
    } else {
      var x = nextOpen(n.wd);
      txt.textContent = x.tomorrow
        ? t("Mbyllur tani · hapet nesër në " + hh(x.h), "Closed now · opens tomorrow at " + hh(x.h))
        : t("Mbyllur tani · hapet " + DAYS_SQ[x.d] + " në " + hh(x.h), "Closed now · opens " + DAYS_EN[x.d] + " at " + hh(x.h));
    }
    document.querySelectorAll("#tbl tr").forEach(function (tr) { tr.classList.toggle("today", +tr.dataset.d === n.wd); });
  }
  renderStatus();
  K.onLang(renderStatus);
  setInterval(renderStatus, 60000);

  /* form */
  $("fAbroad").addEventListener("change", function () { $("datesWrap").hidden = !this.checked; });
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("fName").value.trim(), tel = $("fTel").value.replace(/[^\d+]/g, ""), err = $("err");
    if (name.length < 2) { err.textContent = t("Shkruani emrin.", "Please enter your name."); $("fName").focus(); return; }
    if (tel.length < 8) { err.textContent = t("Shkruani një numër telefoni që funksionon.", "Please enter a working phone number."); $("fTel").focus(); return; }
    err.textContent = "";
    var first = name.split(" ")[0];
    $("doneP").textContent = t(
      first + ", kërkesa juaj për \"" + $("fWhy").value + "\" u pranua. Klinika ju telefonon në " + $("fTel").value.trim() + " për ta konfirmuar orën.",
      first + ", your request for \"" + $("fWhy").value + "\" was received. The clinic will call you on " + $("fTel").value.trim() + " to confirm the time."
    );
    var d = $("done"); d.hidden = false; d.focus();
  });
})();
