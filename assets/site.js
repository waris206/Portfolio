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
    var paused = reduce;
    var toggle = document.querySelector("[data-feed-toggle]");
    if (toggle) {
      toggle.setAttribute("aria-pressed", paused ? "true" : "false");
      toggle.setAttribute("aria-label", paused ? "Play the feed" : "Pause the feed");
      toggle.addEventListener("click", function () {
        paused = !paused;
        toggle.setAttribute("aria-pressed", paused ? "true" : "false");
        toggle.setAttribute("aria-label", paused ? "Play the feed" : "Pause the feed");
      });
    }
    if (true) {
      setInterval(function () {
        if (document.hidden || paused) return;
        feed.insertBefore(row(events[i % events.length], 0), feed.firstChild);
        i++;
        while (feed.children.length > 7) feed.removeChild(feed.lastChild);
      }, 2600);
    }
    if (reduce) {
      var kids = Array.prototype.slice.call(feed.children).reverse();
      kids.forEach(function (c) { feed.appendChild(c); });
    }
  }



  // ---- Hero mesh: nodes and packets, coloured by verdict ----
  var cv = document.querySelector("[data-mesh]");
  var ctx0 = cv && cv.getContext && !reduce ? cv.getContext("2d") : null;
  if (ctx0) {
    var ctx = ctx0, W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), nodes = [], pkts = [], running = true;
    function css(v) { return getComputedStyle(root).getPropertyValue(v).trim(); }
    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(46, Math.max(18, W * H / 26000)));
      nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18 });
    }
    function near(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy < 150 * 150; }
    function spawn() {
      var a = nodes[(Math.random() * nodes.length) | 0], cands = nodes.filter(function (b) { return b !== a && near(a, b); });
      if (!cands.length) return;
      var r = Math.random();
      pkts.push({ a: a, b: cands[(Math.random() * cands.length) | 0], t: 0, c: r < .72 ? "--allow" : r < .9 ? "--step" : "--revoke" });
    }
    var last = 0;
    function frame(ts) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (ts - last < 33) return; last = ts;
      var line = css("--line-2"), dot = css("--faint");
      ctx.clearRect(0, 0, W, H);
      nodes.forEach(function (p) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; });
      ctx.lineWidth = 1;
      for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
        var a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 150 * 150) { ctx.globalAlpha = 1 - Math.sqrt(d2) / 150; ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.globalAlpha = 1; ctx.fillStyle = dot;
      nodes.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 6.283); ctx.fill(); });
      if (pkts.length < 9 && Math.random() < .08) spawn();
      pkts = pkts.filter(function (k) {
        k.t += .018; if (k.t >= 1) return false;
        var x = k.a.x + (k.b.x - k.a.x) * k.t, y = k.a.y + (k.b.y - k.a.y) * k.t;
        ctx.fillStyle = css(k.c); ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.283); ctx.fill();
        return true;
      });
    }
    size(); requestAnimationFrame(frame);
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { var vis = e[0].isIntersecting; if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false; }).observe(cv);
  }

  // ---- Count the result figures up when they scroll into view ----
  var figs = document.querySelectorAll("[data-countup]");
  if (figs.length && !reduce && "IntersectionObserver" in window) {
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        fio.unobserve(en.target);
        var el = en.target, final = el.getAttribute("data-countup"), m = final.match(/^(\d+)(.*)$/);
        if (!m) return;
        var target = +m[1], rest = m[2], t0 = performance.now(), dur = 900;
        (function step(now) {
          var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * e) + rest;
          if (p < 1) requestAnimationFrame(step); else el.textContent = final;
        })(t0);
      });
    }, { threshold: .6 });
    figs.forEach(function (f) { fio.observe(f); });
  }

  // ---- Trust playground: a simplified, deterministic version of the TwinGuard decision rule ----
  var pg = document.querySelector("[data-pg]");
  if (pg) {
    var $ = function (sel) { return document.querySelector(sel); };
    var out = { req: $("[data-pg-req]"), verdict: $("[data-pg-verdict]"), fill: $("[data-pg-fill]"), mark: $("[data-pg-mark]"), score: $("[data-pg-score]"), need: $("[data-pg-need]"), why: $("[data-pg-why]") };
    var WHO = { owner: [0.9, "owner's phone", "Owner's enrolled phone"], guest: [0.65, "guest's tablet", "Guest device with limited rights"], unknown: [0.15, "unknown laptop", "Device not enrolled in the home"] };
    var ACT = { low: [0.4, "read thermostat", "low"], mid: [0.6, "open garage", "medium"], high: [0.8, "unlock front-door", "high"] };
    function decide(v) {
      var w = WHO[v.who], a = ACT[v.act], score = w[0], why = [], forced = null;
      why.push([w[2], "+" + w[0].toFixed(2), "up"]);
      if (!v.known) { score -= 0.2; why.push(["Request from an unfamiliar network", "\u22120.20", "down"]); }
      if (v.who !== "owner" && !v.occupied && a[2] !== "low") { score -= 0.25; why.push(["Nobody is home to vouch for a guest or new device", "\u22120.25", "down"]); }
      if (v.occupied && v.who === "owner") { score += 0.05; why.push(["Owner's request matches someone being home", "+0.05", "up"]); }
      if (!v.fresh) {
        if (a[2] === "high") { forced = "step"; why.push(["Sensors are stale, so the lock can't be checked against the home", "rule: step-up", "rule"]); }
        else { score -= 0.1; why.push(["Sensor readings are stale", "\u22120.10", "down"]); }
      }
      if (v.armed && a[2] !== "low") {
        if (v.who === "owner") { if (forced !== "revoke") forced = "step"; why.push(["Alarm is armed, so the owner must re-authenticate", "rule: step-up", "rule"]); }
        else { forced = "revoke"; why.push(["Alarm is armed and the device is not the owner's", "rule: revoke", "rule"]); }
      }
      score = Math.max(0, Math.min(1, score));
      var need = a[0], verdict;
      if (forced === "revoke") verdict = "revoke";
      else if (score >= need) verdict = forced || "allow";
      else if (score >= need - 0.2) verdict = "step";
      else verdict = "revoke";
      if (!forced) why.push([verdict === "allow" ? "Trust clears the bar for a " + a[2] + " criticality action" : verdict === "step" ? "Close to the bar, so ask for a second factor" : "Too far below the bar for a " + a[2] + " criticality action", "need " + need.toFixed(2), verdict === "allow" ? "up" : verdict === "step" ? "rule" : "down"]);
      return { verdict: verdict, score: score, need: need, why: why, req: w[1].replace(/ /g, ".").replace("'s", "") + " \u2192 " + a[1] };
    }
    var LBL = { allow: "ALLOW", step: "STEP-UP", revoke: "REVOKE" };
    var COL = { allow: "var(--allow)", step: "var(--step)", revoke: "var(--revoke)" };
    function render() {
      var f = new FormData(pg);
      var r = decide({ who: f.get("who"), act: f.get("act"), occupied: !!f.get("occupied"), fresh: !!f.get("fresh"), known: !!f.get("known"), armed: !!f.get("armed") });
      out.req.textContent = r.req;
      out.verdict.textContent = LBL[r.verdict];
      out.verdict.className = "pg-verdict " + r.verdict;
      out.fill.style.width = Math.round(r.score * 100) + "%";
      out.fill.style.background = COL[r.verdict];
      out.mark.style.left = "calc(" + Math.round(r.need * 100) + "% - 1px)";
      out.score.textContent = r.score.toFixed(2);
      out.need.textContent = r.need.toFixed(2);
      out.why.innerHTML = "";
      r.why.forEach(function (x) {
        var li = document.createElement("li");
        var t = document.createElement("span"); t.textContent = x[0];
        var b = document.createElement("b"); b.className = x[2]; b.textContent = x[1];
        li.appendChild(t); li.appendChild(b); out.why.appendChild(li);
      });
    }
    pg.addEventListener("change", render);
    pg.addEventListener("submit", function (e) { e.preventDefault(); });
    render();
  }


  // ---- Project simulations: a request walks the architecture and gets a verdict ----
  document.querySelectorAll("[data-sim]").forEach(function (box) {
    var items; try { items = JSON.parse(box.getAttribute("data-sim")); } catch (e) { return; }
    if (!items || !items.length) return;
    var stages = box.querySelectorAll(".stage"), dot = box.querySelector(".sim-dot"), pipe = box.querySelector(".pipeline");
    var inEl = box.querySelector("[data-sim-in]"), out = box.querySelector(".sim-out"), vEl = box.querySelector("[data-sim-verdict]"), wEl = box.querySelector("[data-sim-why]");
    var pauseBtn = box.querySelector("[data-sim-pause]"), nextBtn = box.querySelector("[data-sim-next]");
    var idx = -1, timers = [], paused = reduce, visible = true;
    box.classList.add("live");
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function place(i) {
      var st = stages[i]; if (!st || !dot) return;
      dot.style.left = (st.offsetLeft + st.offsetWidth / 2) + "px";
      dot.style.top = (st.offsetTop + st.offsetHeight / 2) + "px";
    }
    function show(n, instant) {
      clear();
      idx = (n + items.length) % items.length;
      var it = items[idx], stop = Math.min(it.path, stages.length - 1), step = instant ? 0 : 600;
      stages.forEach(function (s) { s.classList.remove("on", "stop", "allow", "step", "revoke"); });
      out.classList.remove("show");
      inEl.textContent = it.input;
      vEl.textContent = it.verdict; vEl.className = "sim-verdict t-" + it.tone; wEl.textContent = it.why;
      if (dot) { dot.style.background = "var(--accent)"; dot.style.transition = "none"; place(0); void dot.offsetWidth; dot.style.transition = ""; }
      for (var i = 0; i <= stop; i++) (function (i) {
        timers.push(setTimeout(function () {
          stages[i].classList.add("on"); place(i);
          if (i === stop) {
            stages[i].classList.add("stop", it.tone);
            if (dot) dot.style.background = "var(--" + (it.tone === "step" ? "step" : it.tone) + ")";
            timers.push(setTimeout(function () { out.classList.add("show"); }, instant ? 0 : 250));
            if (!paused) timers.push(setTimeout(function () { if (!paused && visible) show(idx + 1); }, instant ? 0 : 3600));
          }
        }, i * step + (instant ? 0 : 200)));
      })(i);
    }
    if (pauseBtn) {
      var setP = function (v) { paused = v; pauseBtn.setAttribute("aria-pressed", v ? "true" : "false"); pauseBtn.setAttribute("aria-label", v ? "Play the simulation" : "Pause the simulation"); };
      setP(paused);
      pauseBtn.addEventListener("click", function () { setP(!paused); if (!paused) show(idx + 1); });
    }
    if (nextBtn) nextBtn.addEventListener("click", function () { show(idx + 1, reduce); });
    window.addEventListener("resize", function () { var on = box.querySelectorAll(".stage.on"); if (on.length) place(on.length - 1); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        var was = visible; visible = e[0].isIntersecting;
        if (visible && !was && !paused) show(idx + 1);
      }, { threshold: .3 }).observe(box);
    }
    show(0, reduce);
  });

  // ---- Project filters ----
  var filters = document.querySelector("[data-filters]");
  if (filters) {
    var work = document.querySelector("[data-work]");
    var empty = document.querySelector("[data-empty]");
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-topic]");
      if (!btn) return;
      var t = btn.getAttribute("data-topic"), shown = 0;
      filters.querySelectorAll("[data-topic]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      work.classList.toggle("filtered", t !== "all");
      work.querySelectorAll(".card").forEach(function (c) {
        var on = t === "all" || (" " + c.getAttribute("data-topics") + " ").indexOf(" " + t + " ") > -1;
        c.classList.toggle("is-hidden", !on);
        if (on) { shown++; c.classList.add("in"); }
      });
      if (empty) empty.hidden = shown > 0;
    });
  }

  // ---- Card spotlight follows the pointer ----
  document.querySelectorAll(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  // ---- Command palette ----
  var pal = document.querySelector("[data-palette]");
  var dataEl = document.getElementById("palette-data");
  if (pal && dataEl) {
    var cmds = []; try { cmds = JSON.parse(dataEl.textContent); } catch (e) {}
    var input = pal.querySelector("[data-palette-input]");
    var list = pal.querySelector("[data-palette-list]");
    var items = [], sel = 0, lastFocus = null;
    function score(c, q) {
      if (!q) return 1;
      var hay = (c.t + " " + c.k + " " + (c.d || "")).toLowerCase(), words = q.toLowerCase().split(/\s+/).filter(Boolean), s = 0;
      for (var i = 0; i < words.length; i++) { var at = hay.indexOf(words[i]); if (at < 0) return 0; s += at === 0 ? 3 : c.t.toLowerCase().indexOf(words[i]) > -1 ? 2 : 1; }
      return s;
    }
    function draw() {
      var q = input.value.trim();
      items = cmds.map(function (c) { return [score(c, q), c]; }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
      sel = Math.min(sel, Math.max(0, items.length - 1));
      list.innerHTML = "";
      if (!items.length) { var n = document.createElement("li"); n.className = "none"; n.textContent = "Nothing matches. Try \u201cvpn\u201d, \u201czero trust\u201d or \u201chire\u201d."; list.appendChild(n); input.removeAttribute("aria-activedescendant"); return; }
      items.forEach(function (c, i) {
        var li = document.createElement("li");
        li.id = "pal-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", i === sel ? "true" : "false");
        var b = document.createElement("b"); b.textContent = c.t; li.appendChild(b);
        var k = document.createElement("i"); k.textContent = c.k; li.appendChild(k);
        if (c.d) { var d = document.createElement("small"); d.textContent = c.d; li.appendChild(d); }
        li.addEventListener("mousemove", function () { if (sel !== i) { sel = i; mark(); } });
        li.addEventListener("click", function () { run(c); });
        list.appendChild(li);
      });
      input.setAttribute("aria-activedescendant", "pal-" + sel);
    }
    function mark() {
      list.querySelectorAll("[role=option]").forEach(function (li, i) { li.setAttribute("aria-selected", i === sel ? "true" : "false"); });
      var cur = document.getElementById("pal-" + sel);
      if (cur) { cur.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", cur.id); }
    }
    function open() { lastFocus = document.activeElement; pal.hidden = false; input.value = ""; sel = 0; draw(); input.focus(); document.body.style.overflow = "hidden"; }
    function close() { pal.hidden = true; document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
    function run(c) {
      close();
      if (c.a === "theme") { if (themeBtn) themeBtn.click(); return; }
      if (c.x) { window.open(c.h, "_blank", "noopener"); return; }
      window.location.href = c.h;
    }
    document.querySelectorAll("[data-palette-open]").forEach(function (b) { b.addEventListener("click", open); });
    pal.addEventListener("mousedown", function (e) { if (e.target === pal) close(); });
    input.addEventListener("input", function () { sel = 0; draw(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if (items.length) { sel = (sel + 1) % items.length; mark(); } }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (items.length) { sel = (sel - 1 + items.length) % items.length; mark(); } }
      else if (e.key === "Enter") { e.preventDefault(); if (items[sel]) run(items[sel]); }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "Tab") { e.preventDefault(); }
    });
    document.addEventListener("keydown", function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); pal.hidden ? open() : close(); }
      else if (e.key === "/" && !typing && pal.hidden && !document.body.classList.contains("deck-open")) { e.preventDefault(); open(); }
    });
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
