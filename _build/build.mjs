// Static site generator, no dependencies. Run from the repo root: node _build/build.mjs
import { writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { site, proof, services, projects, tools, experience, education, certs, topics } from "./content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const year = new Date().getFullYear();

const icons = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
};

const mark = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="none" stroke="currentColor" stroke-opacity=".35"/><path d="M9 22 16 9l7 13" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="18.5" r="2" fill="var(--accent)"/></svg>`;

function head({ title, description, path, depth, base }) {
  const up = base ?? "../".repeat(depth);
  const canonical = site.url + path;
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#0a0d11">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(site.url)}assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="${up}assets/site.css">
<script>document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");if(!t){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.fullName,
    jobTitle: site.role,
    url: site.url,
    sameAs: [site.links.github, site.links.linkedin, site.links.upwork],
    alumniOf: "FAST NUCES Islamabad",
  })}</script>
</head>`;
}

function header(depth, current, base) {
  const up = base ?? (depth ? "../".repeat(depth) : "./");
  const sec = base ?? (depth ? up : "");
  const nav = [
    ["Work", `${sec}#work`],
    ["Services", `${sec}#services`],
    ["Experience", `${sec}#experience`],
    ["About", `${sec}#about`],
    ["Contact", `${sec}#contact`],
  ];
  return `<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="${up}">${mark}<span>${esc(site.name)}</span></a>
    <nav class="nav" aria-label="Main">${nav.map(([l, h]) => `<a href="${h}"${current === l ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
    <div class="top-actions">
      <button class="kbd-btn" type="button" data-palette-open aria-label="Search and jump to (Ctrl K)">${icons.search}<span>Search</span><kbd>Ctrl K</kbd></button>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch theme">${icons.sun}</button>
      <button class="icon-btn menu-btn" type="button" data-menu aria-expanded="false" aria-label="Menu">${icons.menu}</button>
      <a class="btn btn-primary btn-sm" href="${site.links.upwork}" rel="noopener">Hire me on Upwork</a>
    </div>
  </div>
</header>`;
}

function palette(up) {
  const home = up || "./";
  const cmds = [
    ...[["Selected work", "work"], ["Try the trust engine", "playground"], ["Measured results", "proof"], ["Services", "services"], ["Tools and labs", "tools"], ["Experience", "experience"], ["About and certifications", "about"], ["Contact", "contact"]].map(([t, id]) => ({ t, k: "Section", h: `${home}#${id}` })),
    ...projects.map((p) => ({ t: p.name, k: "Case study", h: `${up}projects/${p.slug}/`, d: p.pitch })),
    ...tools.map((x) => ({ t: x.name, k: "Source", h: x.repo, x: 1 })),
    { t: "Hire me on Upwork", k: "Link", h: site.links.upwork, x: 1 },
    { t: "GitHub profile", k: "Link", h: site.links.github, x: 1 },
    { t: "LinkedIn", k: "Link", h: site.links.linkedin, x: 1 },
    { t: "TryHackMe profile", k: "Link", h: site.links.tryhackme, x: 1 },
    { t: "VulnFox", k: "Link", h: site.links.vulnfox, x: 1 },
    { t: "Switch light or dark theme", k: "Action", a: "theme" },
  ];
  return `<div class="palette" data-palette hidden>
  <div class="palette-box" role="dialog" aria-modal="true" aria-label="Search and jump to">
    <div class="palette-in">${icons.search}<input type="text" placeholder="Search projects, sections and links" aria-label="Search" autocomplete="off" spellcheck="false" data-palette-input role="combobox" aria-expanded="true" aria-controls="palette-list"><kbd>Esc</kbd></div>
    <ul class="palette-list" id="palette-list" role="listbox" data-palette-list></ul>
    <div class="palette-foot"><span><kbd>\u2191</kbd><kbd>\u2193</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>/</kbd> or <kbd>Ctrl K</kbd> anywhere</span></div>
  </div>
</div>
<script type="application/json" id="palette-data">${JSON.stringify(cmds).replace(/</g, "\\u003c")}</script>`;
}

function footer(depth, base) {
  const up = base ?? "../".repeat(depth);
  return `${palette(up)}
<footer class="foot">
  <div class="wrap">
    <span>&copy; ${year} ${esc(site.fullName)}. Lab and course builds are personal or team projects, not client work.</span>
    <span><a href="${site.links.github}" rel="noopener">GitHub</a> &nbsp; <a href="${site.links.linkedin}" rel="noopener">LinkedIn</a> &nbsp; <a href="${site.links.upwork}" rel="noopener">Upwork</a></span>
  </div>
</footer>
<script src="${up}assets/site.js" defer></script>
</body>
</html>`;
}

const tags = (list) => `<ul class="tags">${list.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;

function contactBlock() {
  return `<section id="contact"><div class="wrap">
  <div class="contact reveal">
    <div>
      <h2>Have a server or network problem?</h2>
      <p>Tell me your OS, what you are trying to do and the error you see. I'll reply with what I think is wrong and how I would fix it.</p>
      <div class="cta-row"><a class="btn btn-primary" href="${site.links.upwork}" rel="noopener">Hire me on Upwork</a><a class="btn" href="${site.links.linkedin}" rel="noopener">Message me on LinkedIn</a></div>
    </div>
    <ul class="contact-list">
      <li><a href="${site.links.upwork}" rel="noopener">Upwork <span>profile</span></a></li>
      <li><a href="${site.links.tryhackme}" rel="noopener">TryHackMe <span>top 1%</span></a></li>
      <li><a href="${site.links.linkedin}" rel="noopener">LinkedIn <span>Muhammad Akash Waris</span></a></li>
      <li><a href="${site.links.github}" rel="noopener">GitHub <span>waris206</span></a></li>
    </ul>
  </div>
</div></section>`;
}

// ---------- Home ----------
function home() {
  const featured = projects.find((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  return `${head({ title: `${site.name}, ${site.role}`, description: site.description, path: "", depth: 0 })}
<body>
${header(0)}
<main id="main">
<section class="hero"><canvas class="mesh" data-mesh aria-hidden="true"></canvas><div class="wrap">
  <div>
    <div class="status-line"><span class="dot" aria-hidden="true"></span>Taking new work, ${esc(site.location)}</div>
    <h1><span class="ln">I secure the servers,</span> <span class="ln">VPNs and networks</span> <span class="ln accent">small teams depend on.</span></h1>
    <p class="lede">I harden <strong>Linux servers</strong>, fix <strong>Nginx and SSL</strong>, set up <strong>WireGuard and IPsec</strong> and design <strong>Zero Trust</strong> access. Every change is explained, tested and handed over with notes.</p>
    <div class="cta-row"><a class="btn btn-primary" href="#work">See the work</a><a class="btn" href="${site.links.upwork}" rel="noopener">Hire me on Upwork</a></div>
    <dl class="facts">
      <div><dt>Focus</dt><dd>Network and Zero Trust security</dd></div>
      <div><dt>Now</dt><dd>Zero Trust intern, Protect Lab</dd></div>
      <div><dt>Company</dt><dd>Co-founder, <a href="${site.links.vulnfox}" rel="noopener">VulnFox</a>, since 2026</dd></div>
      <div><dt>Study</dt><dd>BS Cyber Security, FAST NUCES, 2027</dd></div>
    </dl>
  </div>
  <div class="console">
    <p class="sr">Simulated feed of access decisions, modelled on the TwinGuard trust engine.</p>
    <div class="console-head"><b>trust-engine</b><span class="console-ctl"><span>ALLOW &middot; STEP-UP &middot; REVOKE</span><button class="icon-btn sm" type="button" data-feed-toggle aria-pressed="false" aria-label="Pause the feed">${icons.pause}</button></span></div>
    <div class="console-body" data-feed aria-hidden="true"></div>
    <div class="console-foot">Simulated feed, modelled on <a href="projects/twinguard/">TwinGuard</a>. <a href="#playground">Try it yourself</a></div>
  </div>
</div></section>

<section id="proof" style="padding-top:24px"><div class="wrap">
  <div class="sec-head"><div><h2>Measured results</h2><p>Each number comes from a test run or a published result in the project's own repository.</p></div></div>
  <table class="proof reveal"><tbody>
  ${proof.map((r) => `<tr><td class="fig" data-countup="${esc(r.fig)}">${esc(r.fig)}</td><td>${esc(r.what)}</td><td class="src"><a href="${r.href}">${esc(r.src)}</a></td></tr>`).join("\n  ")}
  </tbody></table>
</div></section>

<section id="playground"><div class="wrap">
  <div class="sec-head"><div><h2>Try the trust engine</h2><p>Zero Trust means every request is checked against what is happening right now. Change the situation and watch the decision change. This is a simplified version of the rule in TwinGuard.</p></div></div>
  <div class="playground reveal">
    <form class="pg-controls" data-pg>
      <fieldset><legend>Who is asking</legend><div class="seg">
        <label><input type="radio" name="who" value="owner" checked><span>Owner's phone</span></label>
        <label><input type="radio" name="who" value="guest"><span>Guest's tablet</span></label>
        <label><input type="radio" name="who" value="unknown"><span>Unknown laptop</span></label>
      </div></fieldset>
      <fieldset><legend>What they want</legend><div class="seg">
        <label><input type="radio" name="act" value="low" checked><span>Read thermostat</span></label>
        <label><input type="radio" name="act" value="mid"><span>Open garage</span></label>
        <label><input type="radio" name="act" value="high"><span>Unlock front door</span></label>
      </div></fieldset>
      <fieldset><legend>What the home says</legend><div class="toggles">
        <label class="tg"><input type="checkbox" name="occupied" checked><span>Someone is home</span></label>
        <label class="tg"><input type="checkbox" name="fresh" checked><span>Sensor readings are fresh</span></label>
        <label class="tg"><input type="checkbox" name="known" checked><span>Request from a known network</span></label>
        <label class="tg"><input type="checkbox" name="armed"><span>Alarm is armed</span></label>
      </div></fieldset>
    </form>
    <div class="pg-out" aria-live="polite">
      <div class="pg-req mono" data-pg-req></div>
      <div class="pg-verdict" data-pg-verdict>ALLOW</div>
      <div class="pg-meter"><div class="pg-fill" data-pg-fill></div><div class="pg-mark" data-pg-mark></div></div>
      <div class="pg-scale mono"><span>trust <b data-pg-score>0.90</b></span><span>needed <b data-pg-need>0.40</b></span></div>
      <ul class="pg-why" data-pg-why></ul>
      <p class="pg-note">The real engine fuses evidence from devices, behaviour and sensors, and holds the lock until it decides. <a href="projects/twinguard/">See how TwinGuard works</a></p>
    </div>
  </div>
</div></section>

<section id="work"><div class="wrap">
  <div class="sec-head"><div><h2>Selected work</h2><p>Research, product, lab and team builds. Each one has a case study and a five slide brief you can download as a PDF.</p></div></div>
  <div class="chips" role="group" aria-label="Filter projects" data-filters>${topics.map(([k, l], i) => `<button type="button" class="chip" data-topic="${k}" aria-pressed="${i === 0}">${esc(l)}<span class="n">${k === "all" ? projects.length : projects.filter((p) => p.topics.includes(k)).length}</span></button>`).join("")}</div>
  <div class="work" data-work>
    <a class="card feature reveal" href="projects/${featured.slug}/" data-topics="${featured.topics.join(" ")}">
      <div>
        <span class="kind">${esc(featured.kind)}</span>
        <h3>${esc(featured.name)}</h3>
        <p>${esc(featured.pitch)}</p>
        ${tags(featured.stack.slice(0, 6))}
      </div>
      <div class="card-side">${featured.side.map(([b, s]) => `<div class="row"><span>${esc(s)}</span><b>${esc(b)}</b></div>`).join("")}</div>
      <span class="go">${icons.arrow}</span>
    </a>
    ${rest
      .map(
        (p) => `<a class="card reveal" href="projects/${p.slug}/" data-topics="${p.topics.join(" ")}">
      <span class="kind">${esc(p.kind)}</span>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.pitch)}</p>
      <div class="metric"><b>${esc(p.metric[0])}</b><span>${esc(p.metric[1])}</span></div>
      <span class="go">${icons.arrow}</span>
    </a>`
      )
      .join("\n    ")}
  </div>
  <p class="empty muted" data-empty hidden>No projects in this group yet.</p>
</div></section>

<section id="tools" style="padding-top:20px"><div class="wrap">
  <div class="sec-head"><div><h2>Tools and labs</h2><p>Smaller open source tools I use and maintain.</p></div></div>
  <ul class="toollist">
  ${tools.map((t) => `<li class="reveal"><h3>${esc(t.name)}</h3><p>${esc(t.body)}</p><a class="repo" href="${t.repo}" rel="noopener">Source</a></li>`).join("\n  ")}
  </ul>
</div></section>

<section id="services"><div class="wrap">
  <div class="sec-head"><div><h2>Services</h2><p>Scoped, fixed price or hourly. We agree on scope first, and you get notes on every change.</p></div></div>
  <div class="services">
  ${services.map((s) => `<div class="svc reveal"><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p>${tags(s.tags)}</div>`).join("\n  ")}
  </div>
</div></section>

<section id="experience"><div class="wrap">
  <div class="sec-head"><div><h2>Experience</h2></div></div>
  <ul class="timeline">
  ${experience.map((e) => `<li class="reveal"><span class="when">${esc(e.when)}</span><div><h3>${esc(e.title)}</h3><span class="org">${esc(e.org)}</span><p>${esc(e.body)}</p></div></li>`).join("\n  ")}
  </ul>
</div></section>

<section id="about"><div class="wrap two-col">
  <div class="reveal">
    <div class="about-head"><img class="avatar" src="assets/akash.jpg" width="120" height="120" alt="Akash Waris" loading="lazy"><div><h2>About</h2><p class="muted">Islamabad, Pakistan</p></div></div>
    <div class="prose">
      <p>I'm Akash, a final year Cyber Security student at FAST NUCES Islamabad. Most of my time goes into network security: firewalls, VPNs, segmentation and the monitoring that shows whether any of it works.</p>
      <p>My final year project, TwinGuard, applies Zero Trust (NIST SP 800-207) to smart homes. Our paper on it is submitted to the journal Computer Networks, and I'm doing the same work as an intern at Protect Lab. In March 2026 I co-founded <a href="${site.links.vulnfox}" rel="noopener">VulnFox</a>, a network security startup, with two partners. Its first product is ThreatLens, which I built. I also lead the Binary Beasts CTF team.</p>
      <p>For clients I keep it practical. I find the cause, fix it, show you the proof and write down what changed.</p>
    </div>
  </div>
  <div class="reveal">
    <h3 style="font-size:20px;margin:6px 0 14px">Education</h3>
    <ul class="plain-list"><li><span><b>${esc(education.degree)}</b>, ${esc(education.school)}<br><span class="muted" style="font-size:14px">${esc(education.detail)}</span></span><span>${esc(education.when)}</span></li></ul>
    <h3 style="font-size:20px;margin:30px 0 14px">Certifications</h3>
    <ul class="plain-list">${certs.map((c) => `<li><span>${c.href ? `<a href="${c.href}" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</span><span>${esc(c.by)}</span></li>`).join("")}</ul>
  </div>
</div></section>

${contactBlock()}
</main>
${footer(0)}`;
}

// ---------- Project pages ----------
function slides(p) {
  const n = (i) => `<span class="s-n">${i} / 5</span>`;
  const r3 = p.results.slice(0, 3);
  return [
    `<div class="slide cover"><span class="s-k">${esc(p.kind)}</span><h2>${esc(p.name)}</h2><p style="max-width:70%">${esc(p.pitch)}</p><div class="s-foot">${esc(site.fullName)} &middot; ${esc(p.status)}</div>${n(1)}</div>`,
    (() => {
      const sents = p.problem.join(" ").split(/(?<=\.)\s+/);
      const lead = sents[0];
      const body = sents.slice(1).join(" ");
      return `<div class="slide"><span class="s-k">The problem</span><h2>${esc(lead)}</h2>${body ? `<p style="max-width:80%">${esc(body)}</p>` : ""}${n(2)}</div>`;
    })(),
    `<div class="slide"><span class="s-k">How it works</span><h2>Architecture</h2><div class="s-flow">${p.flow.map(([a, b]) => `<div><b>${esc(a)}</b>${esc(b)}</div>`).join("")}</div>${n(3)}</div>`,
    `<div class="slide"><span class="s-k">What I built</span><h2>Key engineering</h2><ul>${p.built.slice(0, 4).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>${n(4)}</div>`,
    `<div class="slide"><span class="s-k">Results</span><h2>Measured outcomes</h2><div class="s-grid">${r3.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div><div class="s-foot" style="margin-top:2.4cqi">${p.repo ? `Source and data: ${esc(p.repo.replace("https://", ""))}` : esc(p.privateNote)}</div>${n(5)}</div>`,
  ].join("\n");
}

function projectPage(p, i) {
  const next = projects[(i + 1) % projects.length];
  const path = `projects/${p.slug}/`;
  return `${head({ title: `${p.name}, ${site.name}`, description: p.pitch, path, depth: 2 })}
<body>
${header(2, "Work")}
<main id="main">
<div class="wrap">
  <div class="crumbs"><a href="../../">Home</a> / <a href="../../#work">Work</a> / ${esc(p.name)}</div>
  <div class="p-hero">
    <span class="mono muted">${esc(p.kind)}</span>
    <h1 style="margin-top:10px">${esc(p.name)}</h1>
    <p class="lede">${esc(p.pitch)}</p>
    <div class="cta-row">
      <button class="btn btn-primary" type="button" data-open-deck>View the 5 slide brief</button>
      <a class="btn" href="brief.pdf" download>Download brief (PDF)</a>
      ${p.repo ? `<a class="btn" href="${p.repo}" rel="noopener">Source on GitHub</a>` : `<a class="btn" href="${site.links.upwork}" rel="noopener">Ask me for a walkthrough</a>`}
    </div>
  </div>
  <dl class="meta">
    <div><dt>Status</dt><dd>${esc(p.status)}</dd></div>
    <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
    <div><dt>Stack</dt><dd>${esc(p.stack.slice(0, 5).join(", "))}</dd></div>
    <div><dt>Headline</dt><dd><span class="mono" style="color:var(--accent)">${esc(p.metric[0])}</span> ${esc(p.metric[1])}</dd></div>
  </dl>
  <div class="article">
    <nav class="toc" aria-label="On this page">
      <a href="#results">Results</a><a href="#how">Architecture</a><a href="#problem">The problem</a><a href="#built">What I built</a><a href="#tested">Testing</a><a href="#limits">Limits</a>
    </nav>
    <div class="prose">
      <h2 id="results">Results</h2>
      <table class="results"><tbody>${p.results.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table>
      <h2 id="how">Architecture</h2>
      <div class="sim" data-sim="${esc(JSON.stringify(p.sim.items))}">
        <div class="sim-head"><span>${esc(p.sim.title)} <em>simulation</em></span><span class="sim-ctl"><button class="icon-btn sm" type="button" data-sim-pause aria-pressed="false" aria-label="Pause the simulation">${icons.pause}</button><button class="btn btn-sm" type="button" data-sim-next>Next example</button></span></div>
        <div class="pipeline">${p.flow.map(([a, b, key]) => `<div class="stage${key ? " key" : ""}"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}<i class="sim-dot" aria-hidden="true"></i></div>
        <div class="sim-run" aria-live="polite"><div class="sim-in mono" data-sim-in></div><div class="sim-out"><b class="sim-verdict" data-sim-verdict></b><span data-sim-why></span></div></div>
        <ol class="sim-list">${p.sim.items.map((it) => `<li><span class="mono">${esc(it.input)}</span> <b class="t-${it.tone}">${esc(it.verdict)}</b> <span class="muted">${esc(it.why)}</span></li>`).join("")}</ol>
      </div>
      <h2 id="problem">The problem</h2>
      ${p.problem.map((t) => `<p>${esc(t)}</p>`).join("")}
      <h2 id="built">What I built</h2>
      <ul>${p.built.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      <h2 id="tested">Testing</h2>
      <p>${esc(p.tested)}</p>
      <h2 id="limits">Limits</h2>
      <ul class="limits">${p.limits.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      ${p.ask ? `<h2>Good questions to ask me</h2><ol>${p.ask.map((b) => `<li>${esc(b)}</li>`).join("")}</ol>` : ""}
      ${p.privateNote ? `<p class="muted">${esc(p.privateNote)}</p>` : ""}
      <h2>Stack</h2>
      ${tags(p.stack)}
    </div>
  </div>
  <div class="next"><a href="../../#work"><small>Back</small><b>All work</b></a><a href="../${next.slug}/" style="text-align:right"><small>Next project</small><b>${esc(next.name)}</b></a></div>
</div>
${contactBlock()}
</main>
<div class="deck" role="dialog" aria-modal="true" aria-label="${esc(p.name)}, five slide brief">
  <div class="deck-bar"><span>${esc(p.name)} &middot; brief</span><span data-count>1 / 5</span><span style="display:flex;gap:8px"><button class="btn btn-sm" type="button" data-print-deck>Save as PDF</button><button class="btn btn-sm" type="button" data-close>Close</button></span></div>
  <div class="deck-stage">
${slides(p)}
  </div>
  <div class="deck-nav"><button class="btn btn-sm" type="button" data-prev>Previous</button><button class="btn btn-sm btn-primary" type="button" data-next>Next</button></div>
</div>
${footer(2)}`;
}

function notFound() {
  const base = new URL(site.url).pathname;
  return `${head({ title: `Page not found, ${site.name}`, description: site.description, path: "404.html", depth: 0, base })}
<body>
${header(0, "", base)}
<main id="main"><section class="hero"><div class="wrap" style="display:block">
  <div class="status-line"><span class="dot" style="background:var(--revoke)"></span>REVOKE &middot; 404</div>
  <h1>This page doesn't exist.</h1>
  <p class="lede">The address may be old. Everything current is on the home page.</p>
  <a class="btn btn-primary" href="${site.url}">Go to the home page</a>
</div></section></main>
${footer(0, base)}`;
}

// ---------- Write ----------
const out = (rel, html) => {
  const f = join(ROOT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
};
if (existsSync(join(ROOT, "projects"))) {
  // keep generated PDFs, rewrite pages
}
out("index.html", home());
out("404.html", notFound());
projects.forEach((p, i) => out(`projects/${p.slug}/index.html`, projectPage(p, i)));
out(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${site.url}</loc></url>\n${projects.map((p) => `<url><loc>${site.url}projects/${p.slug}/</loc></url>`).join("\n")}\n</urlset>\n`
);
// Old address: waris206.github.io/Portfolio/... forwards to the same page at the root.
const redirect = (to) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved to ${esc(to)}</title><link rel="canonical" href="${esc(to)}"><meta http-equiv="refresh" content="0; url=${esc(to)}"><meta name="robots" content="noindex"><script>location.replace(${JSON.stringify(to)} + location.hash)</script></head><body><p>This page moved to <a href="${esc(to)}">${esc(to)}</a>.</p></body></html>\n`;
if (new URL(site.url).pathname === "/") {
  out("Portfolio/index.html", redirect(site.url));
  projects.forEach((p) => out(`Portfolio/projects/${p.slug}/index.html`, redirect(`${site.url}projects/${p.slug}/`)));
} else {
  rmSync(join(ROOT, "Portfolio"), { recursive: true, force: true });
}
out("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}sitemap.xml\n`);
out(".nojekyll", "");
console.log(`Built home, 404 and ${projects.length} project pages.`);
