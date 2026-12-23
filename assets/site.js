// Small, dependency-free enhancements. The site works without this file.
(function () {
  var root = document.documentElement;
  root.classList.add("js", "ready");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Theme
  var themeBtn = document.querySelector("[data-theme-toggle]");
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("theme", t); } catch (e) {}
    if (themeBtn) themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
  if (themeBtn) {
    setTheme(root.getAttribute("data-theme") || "dark");
    themeBtn.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  // Mobile menu
  var menuBtn = document.querySelector("[data-menu]");
  var nav = document.querySelector(".nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
    });
  }

  // Reveal on scroll (content stays visible if this never runs)
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  // Decision console: a simulated feed modelled on the TwinGuard trust engine.
  var feed = document.querySelector("[data-feed]");
  if (feed) {
    var events = [
      ["phone.akash", "unlock front-door", "allow", 0.91, "owner device, home occupied, sensors fresh"],
      ["tablet.guest", "read thermostat", "allow", 0.78, "low criticality, inside policy window"],
      ["laptop.unknown", "unlock front-door", "revoke", 0.12, "home empty and alarm armed"],
      ["phone.akash", "open garage", "step", 0.54, "sensor feed stale for 19 s"],
      ["cam.porch", "stream to relay", "allow", 0.83, "packet rate within learned baseline"],
      ["cam.porch", "outbound burst 4.2 MB", "revoke", 0.21, "traffic outside device baseline"],
      ["phone.akash", "disarm alarm", "step", 0.61, "new network, re-authentication required"],
      ["hub.zigbee", "publish readings", "allow", 0.88, "signed reading, fresh sequence number"],
      ["phone.guest", "unlock front-door", "step", 0.47, "outside the guest's schedule"],
      ["script.replay", "replayed frame", "revoke", 0.05, "duplicate nonce in replay window"]
    ];
    var labels = { allow: "ALLOW", step: "STEP-UP", revoke: "REVOKE" };
    var colors = { allow: "var(--allow)", step: "var(--step)", revoke: "var(--revoke)" };
    var i = 0;
    function stamp(offset) {
      var d = new Date(Date.now() - offset * 1000);
      return d.toTimeString().slice(0, 8);
    }
    function row(ev, offset) {
      var el = document.createElement("div");
      el.className = "req";
      el.innerHTML =
        '<span class="t">' + stamp(offset) + "</span>" +
        '<span><span class="who">' + ev[0] + " \u2192 " + ev[1] + '</span><span class="why">' + ev[4] + "</span>" +
        '<span class="bar" aria-hidden="true"><i style="width:' + Math.round(ev[3] * 100) + "%;background:" + colors[ev[2]] + '"></i></span></span>' +
        '<span class="verdict v-' + ev[2] + '">' + labels[ev[2]] + "</span>";
      return el;
    }
    for (var k = 0; k < 5; k++) { feed.appendChild(row(events[k], (5 - k) * 7)); }
    i = 5;
    if (!reduce) {
      setInterval(function () {
        if (document.hidden) return;
        feed.insertBefore(row(events[i % events.length], 0), feed.firstChild);
        i++;
        while (feed.children.length > 7) feed.removeChild(feed.lastChild);
      }, 2600);
    } else {
      // static order, newest first
      var kids = Array.prototype.slice.call(feed.children).reverse();
      kids.forEach(function (c) { feed.appendChild(c); });
    }
  }

  // Five-slide brief
  var deck = document.querySelector(".deck");
  if (deck) {
    var slides = deck.querySelectorAll(".slide");
    var pos = 0;
    var counter = deck.querySelector("[data-count]");
    function show(n) {
      pos = Math.max(0, Math.min(slides.length - 1, n));
      slides.forEach(function (s, idx) { s.classList.toggle("on", idx === pos); });
      if (counter) counter.textContent = (pos + 1) + " / " + slides.length;
    }
    function open() { document.body.classList.add("deck-open"); show(0); deck.querySelector("[data-next]").focus(); }
    function close() { document.body.classList.remove("deck-open"); }
    document.querySelectorAll("[data-open-deck]").forEach(function (b) { b.addEventListener("click", open); });
    deck.querySelector("[data-close]").addEventListener("click", close);
    deck.querySelector("[data-next]").addEventListener("click", function () { show(pos + 1); });
    deck.querySelector("[data-prev]").addEventListener("click", function () { show(pos - 1); });
    document.querySelectorAll("[data-print-deck]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.body.classList.add("print-deck");
        window.print();
      });
    });
    window.addEventListener("afterprint", function () { document.body.classList.remove("print-deck"); });
    document.addEventListener("keydown", function (e) {
      if (!document.body.classList.contains("deck-open")) return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); show(pos + 1); }
      if (e.key === "ArrowLeft") { show(pos - 1); }
      if (e.key === "Escape") { close(); }
    });
    show(0);
  }
})();
