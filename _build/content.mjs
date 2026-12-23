// All site content lives here. Edit this file, then run: node _build/build.mjs
// Every figure below comes from the project's own public README or test suite.

export const site = {
  name: "Akash Waris",
  fullName: "Muhammad Akash Waris",
  role: "Network and Zero Trust security engineer",
  url: "https://waris206.github.io/Portfolio/",
  description:
    "Akash Waris secures Linux servers, VPNs and networks, and builds Zero Trust systems. Final year BS Cyber Security, FAST NUCES Islamabad.",
  location: "Islamabad, Pakistan (UTC+5)",
  links: {
    upwork: "https://www.upwork.com/freelancers/~013695d0869d0cc8f7",
    github: "https://github.com/waris206",
    linkedin: "https://www.linkedin.com/in/muhammad-akash-waris-cyber",
    tryhackme: "https://tryhackme.com/p/XORgeist",
    email: "akashwaris.cybersec@gmail.com",
    vulnfox: "https://vulnfox.com/",
  },
};

export const proof = [
  { fig: "0 / 65", what: "attack unlocks executed when the smart lock waited for the trust engine's decision", src: "TwinGuard", href: "projects/twinguard/" },
  { fig: "16 / 16", what: "ProVerif security queries proven true for the TwinGuard protocol model", src: "TwinGuard", href: "projects/twinguard/" },
  { fig: "42 / 51", what: "attacks flagged on the public UNSW IoT attack traces (AUC 0.800)", src: "TwinGuard", href: "projects/twinguard/" },
  { fig: "221", what: "automated tests across the TwinGuard engine, gateway, client, twin and 3D model", src: "TwinGuard", href: "projects/twinguard/" },
  { fig: "48", what: "unit and integration tests in HearthGuard, including a live MCP client over HTTP", src: "HearthGuard", href: "projects/hearthguard/" },
];

export const services = [
  {
    title: "Linux server hardening",
    body: "Ubuntu and Debian VPS setup and lockdown: SSH, UFW, Fail2Ban, users and permissions, exposed ports. You get a before and after Nmap scan and written notes.",
    tags: ["Ubuntu", "Debian", "SSH", "UFW", "Fail2Ban"],
  },
  {
    title: "Nginx, SSL and web security headers",
    body: "HTTPS errors, certificates, redirects and reverse proxies fixed and verified, with security headers set and checked from outside.",
    tags: ["Nginx", "Let's Encrypt", "TLS", "HSTS", "CSP"],
  },
  {
    title: "VPNs and Zero Trust access",
    body: "WireGuard and IPsec site to site or remote access, MTU and routing problems traced, and access moved from network location to identity and device checks.",
    tags: ["WireGuard", "IPsec", "OpenVPN", "NIST SP 800-207"],
  },
  {
    title: "Firewalls and network segmentation",
    body: "pfSense, OPNsense and MikroTik rules, VLANs and DMZs, plus traffic visibility with Zeek and ELK so you can see what crosses each zone.",
    tags: ["pfSense", "OPNsense", "MikroTik", "Zeek", "ELK"],
  },
  {
    title: "Docker and Cloudflare",
    body: "Safer container setups with no stray exposed ports or secrets in images, and origins hidden behind Cloudflare so attackers can't go around it.",
    tags: ["Docker", "Compose", "Cloudflare", "Origin protection"],
  },
  {
    title: "Security health check",
    body: "A read only check of a server or domain: open ports, SSH and firewall settings, TLS, DNS and email authentication, and headers. You get a short report ranked by what to fix first.",
    tags: ["Nmap", "SPF", "DKIM", "DMARC", "Report"],
  },
];

// Projects. `featured: true` puts a project in the large card on the home page.
// To add a new project, copy one entry, change the fields, and rebuild.
export const projects = [
  {
    slug: "twinguard",
    topics: ["zero-trust","iot","crypto"],
    featured: true,
    name: "Certus TwinGuard",
    kind: "Final year research project",
    pitch: "Zero Trust access for smart homes, where a digital twin of the home's physical state is part of every access decision.",
    status: "Manuscript submitted to Computer Networks, 2026; open artifact",
    role: "Co-author, lead architect and primary developer, team of three",
    stack: ["Rust", "Python", "Node.js", "QUIC / TLS 1.3", "etcd", "MongoDB", "MQTT", "Docker", "ProVerif"],
    repo: "https://github.com/waris206/Certus_twinguard",
    metric: ["0 / 65", "attack unlocks executed on the held smart lock"],
    side: [
      ["16 / 16", "protocol queries proven"],
      ["29 / 35", "household misuses flagged"],
      ["AUC 0.931", "household detection"],
      ["221", "automated tests"],
    ],
    problem: [
      "Smart homes usually decide access once, at login. After that, a stolen phone or a compromised camera looks the same as the owner. Nothing checks whether the request makes sense for what is physically happening in the home.",
      "TwinGuard asks a different question on every request: given who is asking, from which device, and what the home's sensors say right now, should this go through?",
    ],
    sim: {
      title: "Example decisions",
      items: [
        { input: "owner.phone \u2192 unlock front-door", path: 4, verdict: "ALLOW", tone: "allow", why: "Enrolled phone, someone home, sensor readings fresh" },
        { input: "owner.phone \u2192 open garage", path: 4, verdict: "STEP-UP", tone: "step", why: "Sensor feed stale, so a second factor is asked for" },
        { input: "unknown.laptop \u2192 unlock front-door", path: 4, verdict: "REVOKE", tone: "revoke", why: "Home empty and alarm armed; the lock never moves" },
        { input: "script \u2192 replayed frame", path: 2, verdict: "DROPPED", tone: "revoke", why: "Duplicate nonce caught by the connector's replay window" },
      ],
    },
    flow: [
      ["Client Agent", "signed handshake, TUN interface"],
      ["Relay", "payload blind QUIC, never decrypts"],
      ["Connector (PEP)", "checks every frame against policy", true],
      ["Trust Engine", "returns ALLOW, STEP-UP or REVOKE", true],
      ["Digital twin", "signed sensor readings over MQTT"],
    ],
    built: [
      "Three planes as Docker services: management (controller, etcd policy store, MongoDB audit store), data (client, relay, connector) and evidence (trust engine, digital twin, 3D twin).",
      "An end to end ChaCha20-Poly1305 session inside two QUIC/TLS 1.3 hops, so the relay routes traffic it cannot read.",
      "A connector written in Rust that enforces policy per frame and holds high criticality requests, such as the lock, until the trust engine decides.",
      "A continuous trust engine in Python that fuses evidence from the device, the household's behaviour and the physical environment.",
      "Firmware that seals sensor readings on the board with Ascon-AEAD128, and a ProVerif model of the protocol.",
    ],
    results: [
      ["0 / 65", "attack unlocks executed when the lock was held for a decision. Without the hold, 30 of 30 went through."],
      ["29 / 35", "household misuses flagged, with 16 of 426 normal requests flagged (AUC 0.931), averaged over five seeds."],
      ["42 / 51", "attacks flagged on the public UNSW IoT attack traces (AUC 0.800)."],
      ["16 / 16", "ProVerif queries true for the protocol as built. The handshake before the fix failed 3 queries."],
      ["50 / 50", "nights the guarded learning still flagged a slow nightly attack. Ungated learning caught it on 5 of 50."],
      ["221", "automated tests: 116 trust engine, 34 connector, 3 client, 1 mutual TLS, 19 digital twin, 48 3D twin."],
    ],
    tested: "Results come from a recorded laboratory day, a simulated household over five seeds, captured camera traffic, two public IoT datasets and a run on a real sensor board. Every result folder and the command that produced it are in the repository.",
    limits: [
      "On the laboratory day it caught 9 of 15 anomalies, with 2 of 20 false alarms. It is a research prototype, not a product.",
      "With the alarm armed during a sensor outage, 5 of 5 requests were revoked instead of stepped up.",
      "The formal result covers the protocol model, not the implementation or the physical lock.",
    ],
    ask: [
      "How the hold on high criticality resources trades latency for safety.",
      "Why the relay is payload blind and what it can still see.",
      "How guarded learning stops an attacker from slowly teaching the model that an attack is normal.",
    ],
  },
  {
    slug: "threatlens",
    topics: ["malware"],
    name: "ThreatLens",
    kind: "VulnFox product, private preview",
    pitch: "VulnFox's malware and phishing triage platform. It scores a file with fixed rules first, then AI agents explain the score without being able to change it.",
    status: "In private preview at VulnFox; v3.0 source is public",
    role: "Sole developer",
    stack: ["Node.js", "Express", "JavaScript", "SSE", "VirusTotal v3", "YARAify", "MalwareBazaar"],
    repo: "https://github.com/waris206/ThreatLens",
    metric: ["0 to 100", "deterministic risk score the AI cannot override"],
    problem: [
      "Analysts lose time on the first look at a suspicious file: what is it really, is it known, what does it import, and is it worth escalating. AI summaries help, but they can talk a harmless file into a threat or the reverse.",
    ],
    sim: {
      title: "Example triage runs",
      items: [
        { input: "invoice.pdf", path: 3, verdict: "HIGH", tone: "revoke", why: "Magic bytes say Windows executable, not PDF; injection imports found" },
        { input: "vendor-setup.exe", path: 4, verdict: "LOW", tone: "allow", why: "Valid vendor signature and no antivirus detections" },
        { input: "packed-tool.exe", path: 4, verdict: "SUSPICIOUS", tone: "step", why: "High entropy and anti-analysis imports, unknown hash" },
        { input: "payroll-update.eml", path: 4, verdict: "HIGH", tone: "revoke", why: "Sender domain fails SPF and the attachment scores high" },
      ],
    },
    flow: [
      ["Upload or .eml", "file, or email with attachments"],
      ["Static checks", "magic bytes, entropy, strings, EXIF"],
      ["PE and signature", "import table, Authenticode"],
      ["Hard Risk Score", "fixed rules, 0 to 100", true],
      ["Agent swarm", "explains the score, cannot change it"],
    ],
    built: [
      "A pure JavaScript PE parser that reads architecture, sections, entry point and the full import table, with no native dependencies.",
      "A YARA-Lite engine with five rule families (crypto wallets, ransomware, C2, suspicious imports, obfuscation) and validation callbacks to cut false positives.",
      "Authenticode verification by walking the PKCS#7 structure, so a trusted vendor signature lowers risk.",
      "Hash reputation from VirusTotal (70+ engines), YARAify and MalwareBazaar, each optional and failing safely.",
      "Simulated sandbox behaviour mapped to MITRE ATT&CK, email triage for .eml files, a PIN protected SOC dashboard and a headless API for CI pipelines.",
    ],
    results: [
      ["5", "YARA-Lite rule families with strict validation, for example the injection rule needs the full VirtualAllocEx, WriteProcessMemory and CreateRemoteThread triad."],
      ["3", "AI agents in sequence (static analyst, OSINT, lead investigator), each bound to the fixed score."],
      ["70+", "antivirus engines checked through VirusTotal by SHA-256, with timeouts and fallbacks."],
    ],
    tested: "Built against sample files of each type, including spoofed extensions, packed binaries and signed vendor executables, to check that the fixed score and the agents agree.",
    limits: [
      "The sandbox is simulated from imports. It does not run the sample.",
      "ThreatLens is now in private preview at VulnFox, so the hosted version is not public yet.",
      "The hosted version is in private preview, so it is not open to the public yet. The public repository holds v3.0.",
    ],
    ask: ["Why the fixed score is binding and the AI is not.", "How the false positive guards on hashes and PDF internals work."],
  },
  {
    slug: "hearthguard",
    topics: ["iot","zero-trust"],
    name: "HearthGuard",
    kind: "Hackathon build",
    pitch: "An MCP server that investigates suspicious smart home activity like an analyst would, and proposes a response only after a human confirms.",
    status: "Amazon Developer Hackathon 2026, Alexa+ track",
    role: "Developer",
    stack: ["TypeScript", "Node.js", "MCP (Streamable HTTP)", "Vite", "Vitest", "Playwright"],
    repo: "https://github.com/waris206/HearthGuard",
    metric: ["48", "unit and integration tests, including a live MCP client"],
    problem: [
      "Smart home owners get separate alerts: a wrong door code, a camera offline, a back door opened. Each is easy to ignore. Together they may be a break in, or the dog walker running late.",
    ],
    sim: {
      title: "Example investigations",
      items: [
        { input: "3 wrong door codes while nobody is home", path: 3, verdict: "CONCERN", tone: "revoke", why: "Rule fired on repeated failures in an empty home; response proposed, waiting for you" },
        { input: "back door opened at 4 PM", path: 2, verdict: "EXPECTED", tone: "allow", why: "Matches the dog walker's access code and schedule" },
        { input: "camera offline, then motion at the gate", path: 3, verdict: "REVIEW", tone: "step", why: "A similar pattern was seen in another home; check the camera" },
      ],
    },
    flow: [
      ["get_home_context", "devices, members, schedules"],
      ["investigate_events", "timeline and rules HG-R1 to R6", true],
      ["check_peer_intelligence", "compact indicators from other homes"],
      ["prepare_response", "propose, then human confirms", true],
    ],
    built: [
      "Four MCP tools over Streamable HTTP, following MCP spec 2025-11-25.",
      "Deterministic behaviour rules that report what fired, with evidence event ids, and what did not fire and why.",
      "Peer intelligence that shares only compact indicators, such as a keyed hash device token and an hour bucket, never raw events.",
      "A two step response: propose builds simulated actions and records nothing, confirm needs the proposal id and a code.",
      "A web console that shows every MCP tool call the assistant made, with arguments, duration and results.",
    ],
    results: [
      ["4", "MCP tools, each with structured, evidence linked output."],
      ["48", "tests with Vitest, plus a headless Chromium end to end run with Playwright."],
    ],
    tested: "Unit and integration tests cover the rules, the indicator format and security hardening. An SDK smoke test calls all four tools against a running server.",
    limits: ["All homes, devices and events are synthetic fixtures, and every protective action is simulated."],
    ask: ["How the indicators let homes compare patterns without sharing their events."],
  },
  {
    slug: "zero-trust-vpn",
    topics: ["zero-trust","network"],
    name: "Zero Trust WireGuard VPN Control Plane",
    kind: "Team build",
    pitch: "An API driven control plane that provisions WireGuard peers, manages addresses and enforces MFA and roles, instead of editing config files by hand.",
    status: "Secure Software Design, 2026",
    role: "One of three developers",
    stack: ["Python", "FastAPI", "PostgreSQL", "Redis", "WireGuard", "JWT", "TOTP"],
    repo: "https://github.com/habib-here/Automated-Zero-Trust-WireGuard-VPN-Control-Plane",
    metric: ["15 min", "access token lifetime, with TOTP MFA and lockout"],
    problem: [
      "Small teams often run WireGuard by copying keys and editing config files by hand. Nobody knows who has access, old peers are never removed, and one leaked laptop key opens the network.",
    ],
    sim: {
      title: "Example access requests",
      items: [
        { input: "admin login + TOTP code", path: 4, verdict: "PEER ADDED", tone: "allow", why: "MFA passed, role allows it, next free address assigned" },
        { input: "viewer tries to add a peer", path: 1, verdict: "DENIED", tone: "revoke", why: "Role check fails before anything reaches WireGuard" },
        { input: "6th wrong password", path: 1, verdict: "LOCKED", tone: "step", why: "Account locked for 30 minutes and the attempt logged" },
        { input: "employee offboarded", path: 4, verdict: "PEER REMOVED", tone: "allow", why: "Sync agent removes the key from the live tunnel" },
      ],
    },
    flow: [
      ["Admin dashboard", "JWT bearer token"],
      ["FastAPI + RBAC", "super_admin, admin, viewer", true],
      ["Service layer", "users, peers, IP management, logs"],
      ["WG sync agent", "wg set and wg-quick"],
      ["WireGuard server", "peers added and removed"],
    ],
    built: [
      "JWT authentication with 15 minute access tokens and TOTP based MFA.",
      "Account lockout after 5 failed logins, for 30 minutes.",
      "Role based access control with three roles, and a tamper evident audit log chained with HMAC-SHA256.",
      "Rate limiting on the API and encrypted storage of secrets.",
      "Automatic IP address management and a sync agent that applies changes to the WireGuard server.",
    ],
    results: [
      ["5", "failed logins before a 30 minute lockout."],
      ["3", "roles with separate permissions."],
    ],
    tested: "Tested against the course's secure implementation checklist: authentication, session handling, input validation and logging.",
    limits: ["A course project with a single WireGuard server. It is not hardened for multi site production use."],
    ask: ["How peer removal reaches the WireGuard server without restarting the tunnel."],
  },
  {
    slug: "defense-in-depth",
    topics: ["network"],
    name: "Defense in Depth Network",
    kind: "Lab build",
    pitch: "A segmented enterprise network in GNS3 with a firewall, WAF, malware scanning gateway, VPN zone and full traffic visibility.",
    status: "Network Security, Nov 2025",
    role: "Co-author, team of two",
    stack: ["GNS3", "pfSense", "Open vSwitch", "Zeek", "ELK", "Nginx WAF", "ClamAV"],
    repo: "https://github.com/waris206/Defense-in-Depth-Network-Security-Architecture",
    metric: ["4", "VLAN zones with strict inter zone rules"],
    problem: [
      "A flat network lets one compromised machine reach everything. The goal was to show, layer by layer, how open source tools can stop and see an attack at each step.",
    ],
    sim: {
      title: "Example attacks",
      items: [
        { input: "port scan from the internet", path: 0, verdict: "BLOCKED", tone: "revoke", why: "Default deny on the WAN at pfSense" },
        { input: "SQL injection on the web form", path: 2, verdict: "BLOCKED", tone: "revoke", why: "Nginx WAF rule stops it before the DMZ server" },
        { input: "malware uploaded as a document", path: 3, verdict: "QUARANTINED", tone: "step", why: "ClamAV gateway catches it on upload" },
        { input: "remote staff via VPN", path: 4, verdict: "ALLOWED", tone: "allow", why: "VPN zone rules allow only what staff need, and Zeek logs it" },
      ],
    },
    flow: [
      ["pfSense", "perimeter, NAT, default block on WAN", true],
      ["OVS VLANs", "LAN, Admin, DMZ, VPN"],
      ["Nginx WAF", "blocks SQLi and XSS"],
      ["ClamAV gateway", "scans uploads"],
      ["Zeek + ELK", "SPAN traffic, dashboards", true],
    ],
    built: [
      "Four zones: LAN (VLAN 20), Admin and monitoring (VLAN 10), DMZ (VLAN 30) and VPN (VLAN 40).",
      "A SPAN port on Open vSwitch that mirrors traffic to Zeek, with logs shipped to ELK dashboards.",
      "An Nginx reverse proxy acting as a WAF in front of the DMZ web server, and a ClamAV gateway that blocks malicious uploads.",
      "Remote access through a VPN zone with its own firewall rules.",
    ],
    results: [
      ["4", "network zones, each with its own address range and policy."],
      ["5", "security layers: firewall, segmentation, WAF, antivirus gateway and monitoring."],
    ],
    tested: "Each layer was tested with the attack it is meant to stop, such as SQL injection and XSS against the WAF and test malware uploads against ClamAV, and checked in Zeek and Kibana.",
    limits: ["Built in a simulator, not on physical hardware."],
    ask: ["What changes when this moves from GNS3 to real switches and a cloud edge."],
  },
  {
    slug: "mini-tor",
    topics: ["crypto","network"],
    name: "Mini Tor",
    kind: "Team build",
    pitch: "A chat app that routes messages through three onion routing relays in Docker, with end to end encryption and a live attack simulator.",
    status: "2026",
    role: "Team member",
    stack: ["Python", "Docker", "React", "ECDH P-256", "AES-256-CTR", "HMAC-SHA256", "WebSockets"],
    repo: "https://github.com/Abdullah-Noman56/mini-tor-network",
    metric: ["3 hops", "guard, middle and exit relays"],
    problem: ["Learning how Tor protects a sender is easier when every layer can be watched, attacked and torn down."],
    sim: {
      title: "Example messages",
      items: [
        { input: "hello, sent through the circuit", path: 4, verdict: "DELIVERED", tone: "allow", why: "Each relay peels one AES layer; only the exit sees the sealed payload" },
        { input: "cell tampered at the middle relay", path: 3, verdict: "TORN DOWN", tone: "revoke", why: "HMAC check fails, so the circuit is closed and you are alerted" },
        { input: "two relays on one subnet", path: 1, verdict: "REJECTED", tone: "step", why: "Directory authority refuses circuits without subnet diversity" },
      ],
    },
    flow: [
      ["Onion proxy", "builds the circuit"],
      ["Directory authority", "enforces IP and subnet diversity"],
      ["Guard", "one layer peeled"],
      ["Middle", "one layer peeled"],
      ["Exit", "delivers the E2E sealed message", true],
    ],
    built: [
      "Telescoping AES-256-CTR layers with HMAC-SHA256 tags at every hop to stop cell tagging.",
      "ECDH P-256 key exchange for end to end encryption of the final payload.",
      "Fixed 512 byte cells to hide message sizes, and subnet diversity rules against Sybil relays.",
      "A threat simulator panel that triggers a man in the middle attack and shows the circuit being torn down.",
    ],
    results: [["512 B", "fixed cell size, so message length does not leak."], ["5", "containers: proxy, directory authority and three relays."]],
    tested: "Tested by sending messages through the circuit and running the built in man in the middle scenarios from the simulator.",
    limits: ["A single directory authority, so it is a teaching model rather than a real anonymity network."],
    ask: ["Why per hop MACs matter even when the payload is already encrypted."],
  },
];

export const topics = [
  ["all", "All"],
  ["zero-trust", "Zero Trust"],
  ["network", "Networks and VPN"],
  ["iot", "IoT and smart home"],
  ["crypto", "Cryptography"],
  ["malware", "Malware and forensics"],
];

export const tools = [
  { name: "NetGuard Audit Toolkit", body: "Read only Linux and VPS posture audit: ports, SSH, firewall, privileged users, failed logins. Markdown and JSON reports.", repo: "https://github.com/waris206/Netguard-audit-toolkit" },
  { name: "WebTrust Security Snapshot", body: "FastAPI dashboard that grades a domain's DNS, TLS, email authentication and security headers, with PDF reports.", repo: "https://github.com/waris206/WebTrust-Security-Snapshot" },
  { name: "Email Security Analyzer", body: "CLI that checks SPF, DKIM, DMARC and blocklists from a raw .eml file and rates it safe, suspicious or malicious.", repo: "https://github.com/waris206/Email-Security-Analyzer" },
  { name: "PromptShield Test Bench", body: "Authorised testing of LLM apps for prompt injection, system prompt extraction and data leakage, with CSV and JSON reports.", repo: "https://github.com/waris206/PromptShield" },
  { name: "SSD TRIM Recovery", body: "Forensic tool that watches TRIM events with blktrace, reads blocks before they are erased and carves deleted files. Team project.", repo: "https://github.com/Abdullah-Noman56/SSD-Trim-Recovery" },
  { name: "Applied Network Security labs", body: "Reproducible labs, starting with a segmented Docker cyber range that mirrors traffic for analysis.", repo: "https://github.com/waris206/Applied-Network-Security" },
  { name: "Binary Beasts CTF writeups", body: "Writeups from the team I lead, across crypto, reverse engineering, web, pwn and forensics.", repo: "https://github.com/waris206/Binary_Beasts-CTF-Writeups" },
];

export const experience = [
  { when: "Jun 2026 to now", title: "Zero Trust Security Intern", org: "Protect Lab", body: "Building a NIST SP 800-207 Zero Trust architecture for smart home digital twins with QUIC transport, micro-segmentation and least privilege access, plus a trust engine that uses Isolation Forest to spot unusual behaviour. Also assessing MQTT based IoT traffic and designing device level access controls." },
  { when: "Jun to Jul 2026", title: "Network Security Intern", org: "Watchium Security", body: "Hardened Ubuntu web servers with UFW, SSH keys, Nginx security headers and HTTPS, and checked the result with Nmap. Tuned Fail2Ban against brute force and password spraying on SSH, Nginx and an API, correlated journalctl, rsyslog and auditd logs into incident timelines, and tested mobile apps' TLS and API exposure with Burp Suite and HTTP Toolkit." },
  { when: "2025 to 2026", title: "Team lead", org: "Binary Beasts CTF team", body: "Lead a five member team on CTFtime across cryptography, digital forensics, reverse engineering, web, OSINT and binary exploitation, with public writeups." },
  { when: "Aug to Dec 2025", title: "Lab Demonstrator, Computer Networks", org: "FAST NUCES Islamabad", body: "Ran hands on labs on TCP/IP, subnetting, VLANs, routing and switching with Wireshark and Cisco Packet Tracer, and helped students troubleshoot connectivity." },
];

export const education = {
  degree: "BS Cyber Security",
  school: "FAST NUCES Islamabad",
  when: "2023 to 2027",
  detail: "CGPA 3.65 / 4.00, Dean's List in 5 of 6 semesters. Coursework includes network security, cryptography, distributed systems and blockchain, secure software design, web security, digital forensics and cloud security.",
};

export const certs = [
  { name: "TryHackMe, top 1% globally", by: "TryHackMe", href: "https://tryhackme.com/p/XORgeist" },
  { name: "Google Cybersecurity Professional Certificate", by: "Google", href: "certificates/google-cyber-security.pdf" },
  { name: "Cisco Ethical Hacker", by: "Cisco" },
  { name: "Junior Penetration Tester", by: "TryHackMe" },
  { name: "SOC Level 1", by: "TryHackMe" },
  { name: "SOC Analyst path", by: "LetsDefend" },
  { name: "AWS Essentials", by: "AWS Academy" },
];
