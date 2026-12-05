/* ==========================================================
   Sangam Yadav — drive-mode portfolio
   Three.js world, arcade car physics, zones, HUD.
   ========================================================== */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

let isTouch = matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 820);
const lowPower = isTouch || Math.min(innerWidth, innerHeight) < 600;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Wait (briefly) for the web fonts so canvas-drawn signs use them.
await Promise.race([
  Promise.all([document.fonts.load("900 40px Orbitron"), document.fonts.load("800 40px Orbitron"), document.fonts.load('700 40px "Chakra Petch"'), document.fonts.load('600 40px "Chakra Petch"')]).catch(() => {}),
  new Promise((r) => setTimeout(r, 3500)),
]);

const C = { cyan: 0x22e5ff, pink: 0xff2e88, violet: 0x8b5cf6, amber: 0xffc23d, lime: 0xa3ff3d, white: 0xffffff };
const HEX = { cyan: "#22e5ff", pink: "#ff2e88", violet: "#8b5cf6", amber: "#ffc23d", lime: "#a3ff3d" };
const FONT_D = "Orbitron, 'Chakra Petch', sans-serif";
const FONT_B = "'Chakra Petch', sans-serif";

/* ----------------------------------------------------------
   Content
   ---------------------------------------------------------- */
const LINK = {
  email: "yadavsangam125@gmail.com",
  linkedin: "https://www.linkedin.com/in/sangamyadavqa",
  github: "https://github.com/mrs1ddharthyadav",
  wa: "https://github.com/mrs1ddharthyadav/Jarvis",
  waRel: "https://github.com/mrs1ddharthyadav/Jarvis/releases/latest",
  hs: "https://github.com/mrs1ddharthyadav/habbitstrick",
  hsRel: "https://github.com/mrs1ddharthyadav/habbitstrick/releases/tag/latest",
  pdf: "assets/sangam-yadav-resume.pdf",
  site: "https://github.com/mrs1ddharthyadav/Portfolio",
};
const HS_SHOT = (n) => `https://raw.githubusercontent.com/mrs1ddharthyadav/habbitstrick/main/docs/screenshots/${n}.png`;
const ext = (href, label, ghost) => `<a class="act${ghost ? " act--ghost" : ""}" href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
const pdfBtn = `<a class="act" href="${LINK.pdf}" download="Sangam_Yadav_Resume.pdf">Download CV ↓</a>`;

const CAREER = [
  { lvl: 1, year: "2021", role: "Collections Agent", org: "Fusion BPO Services, Noida", when: "Aug 2021 – Jun 2022",
    text: "Ran outbound collections for IDFC First Bank and Dhani. Kept compliant scripts and audit-ready CRM records of every payment, promise and escalation." },
  { lvl: 2, year: "2022", role: "Customer Service Rep", org: "Radiate E Services, Noida", when: "Aug 2022 – Jun 2023",
    text: "Handled inbound support for kitchen appliances, logged service requests accurately for resolution or escalation, and sold 10–15 annual maintenance contracts a day against target." },
  { lvl: 3, year: "2023", role: "Customer Support Specialist", org: "CloudPoint Technologies, Noida", when: "Aug 2023 – Sep 2024",
    text: "Onboarded builder-industry clients onto the Builder.AI platform, troubleshot their issues and passed what they reported back to the development team. My first time relaying real user problems to developers." },
  { lvl: 4, year: "2024", role: "Quality Analyst", org: "CloudPoint Technologies, Noida", when: "Sep 2024 – Jul 2025", up: "Promoted from support for attention to detail",
    text: "Audited inbound and outbound calls and emails against company policy and client compliance rules. Led calibration sessions, kept the quality reports and tracked recurring issues so team leads could fix scripts and coaching. Also trained and onboarded new agents." },
  { lvl: 5, year: "2026", role: "Career Counselor", org: "Cerebellum Academy, Noida", when: "Feb 2026 – Jul 2026",
    text: "Guided FMGE, MBBS, NEET-PG and INI-CET aspirants: assessed each student's level and target exam, recommended a study path and supported them from onboarding to course completion." },
  { lvl: 6, year: "NOW", role: "Operations Executive", org: "Cerebellum Academy, Noida", when: "Aug 2026 – Present", up: "Promoted after six months · current role",
    text: "Run order operations for the study material shipped to medical students: sorting incoming orders, preparing order data for tracking-ID generation, coordinating packing and dispatch, and keeping every record accurate across spreadsheets and backend data." },
];

const SKILLS = ["Manual testing", "Test cases", "Jira", "Postman", "DevTools", "Git", "Python", "JavaScript", "Excel", "Power BI"];

const BUGS = [
  { x: 78, z: -72, msg: "Typo in production. Severity: low." },
  { x: -80, z: 64, msg: "Button does nothing on double-click." },
  { x: -78, z: -80, msg: "Date picker allows 31 February." },
  { x: 68, z: 74, msg: "Form accepts an empty email." },
  { x: 26, z: -86, msg: "\u201CWorks on my machine.\u201D" },
];

// Zones: x, z, radius. "label" is used on markers and fast travel.
const ZONES = [
  { id: "about", label: "Player profile", sub: "Who I am", x: 0, z: 0, r: 6.5, color: "cyan", spawn: [0, 12, Math.PI],
    tag: "Zone 01 · Player profile", title: "Sangam Yadav",
    html: `<div class="who"><img src="assets/img/sangam-yadav-192.webp" alt="Sangam Yadav" width="72" height="72"><p class="meta">Noida, India · Hindi &amp; English<br><b style="color:var(--lime)">● Open to software QA roles</b></p></div>
      <p>Quality analyst turned operations executive. I've spent years checking work against a standard — calls, compliance, whole teams. Now I want to do it for software.</p>
      <div class="stats"><div><b>2</b><small>Promotions</small></div><div><b>6</b><small>Roles</small></div><div><b>2</b><small>Projects</small></div></div>
      <p class="meta">Studying: BCA, Amity University Online (2025 – in progress)</p>
      <p class="meta">Head up the road to see my career, projects and CV. Follow the signs.</p>
      <div class="actions">${pdfBtn}<a class="act act--ghost" href="classic.html">Classic site</a></div>` },
  ...CAREER.map((c, i) => ({
    id: "lvl" + c.lvl, label: `Level ${c.lvl} · ${c.role}`, sub: c.when, x: 22 + i * 12, z: -25, r: 5.2, color: c.up ? "lime" : "amber",
    spawn: [22 + i * 12 - 9, -25, Math.PI / 2], career: i, fast: i === 0 || i === 5,
    tag: `Career highway · Level ${c.lvl} of 6`, title: c.role,
    html: `<p class="meta">${c.org}<br>${c.when}</p>${c.up ? `<p class="note">▲ ${c.up}</p>` : ""}<p>${c.text}</p>
      <p class="meta">${i < 5 ? "Keep driving east for the next level →" : "That's the latest level. Want to be the next one? Drive to Contact."}</p>`,
  })),
  { id: "wa", label: "Windows Assistant", sub: "Project 01", x: -40, z: -31, r: 6, color: "cyan", spawn: [-40, -22, Math.PI],
    tag: "Project 01 · Python 3.12 · Windows", title: "Windows Assistant",
    html: `<p>A voice assistant that controls the whole PC: apps, windows, volume, Wi-Fi, reminders and dictation. Wake word and speech recognition run fully offline with Whisper; online, it can switch to a neural voice and Claude.</p>
      <div class="stats"><div><b>65</b><small>PC actions</small></div><div><b>228</b><small>App commands</small></div><div><b>✓</b><small>Works offline</small></div></div>
      <p class="note"><b>QA note:</b> risky actions such as shut down or emptying the Recycle Bin always ask “Are you sure?” first. I designed for the mistake before it happens.</p>
      <div class="actions">${ext(LINK.wa, "Source")}${ext(LINK.waRel, "Latest release", true)}</div>` },
  { id: "hs", label: "Habbit Strick", sub: "Project 02", x: -64, z: -31, r: 6, color: "pink", spawn: [-64, -22, Math.PI],
    tag: "Project 02 · HTML & JS · Java · Electron", title: "Habbit Strick",
    html: `<p>A private, science-based habit tracker for Android, Windows and the web. Build good habits, quit bad ones, and lock the phone once screen time passes your daily limit. It works offline and your data is encrypted with your own password.</p>
      <div class="stats"><div><b>38</b><small>Ready habits</small></div><div><b>3</b><small>Platforms</small></div><div><b>AES</b><small>256-bit</small></div></div>
      <p class="note"><b>QA note:</b> built for the bad day, not just the good one: a tiny version of every habit, a “never miss twice” reminder and a streak score that forgives one missed day.</p>
      <div class="actions">${ext(LINK.hs, "Source")}${ext(LINK.hsRel, "Download", true)}</div>` },
  { id: "skills", label: "Skill crates", sub: "Toolkit", x: -40, z: 22, r: 10, color: "violet", spawn: [-26, 22, -Math.PI / 2],
    tag: "Zone · Toolkit", title: "Skill crates",
    html: `<p>Smash the crates — every one is a tool I use. No skill bars, just what I use and how.</p>
      <h3>Daily practice</h3><ul class="tags"><li>Call &amp; email auditing</li><li>Compliance checks</li><li>Calibration</li><li>Quality control &amp; 7 QC tools</li><li>Quality reporting</li><li>Feedback &amp; coaching</li><li>Order &amp; dispatch ops</li></ul>
      <h3>Tools</h3><ul class="tags"><li>Excel</li><li>Power BI</li><li>Jira</li><li>Postman</li><li>Browser DevTools</li><li>Git</li><li>CRM &amp; call scoring</li><li>Microsoft 365</li></ul>
      <h3>Building</h3><ul class="tags"><li>HTML &amp; CSS</li><li>JavaScript</li><li>Python</li><li>C</li></ul>
      <h3>How I test</h3><p class="meta">Know the standard → score against it → calibrate → write it so it lands → watch the pattern. The same loop I ran on the call floor, applied to software.</p>` },
  { id: "cv", label: "The CV", sub: "2 pages, ATS-friendly", x: 0, z: -66, r: 7, color: "amber", spawn: [0, -58, Math.PI],
    tag: "Zone · Document", title: "The CV",
    html: `<p>Everything in this world, on two pages. One column, standard headings and real text, so it reads well for people and for the software that screens applications first.</p>
      <p class="meta">Updated Dec 2026 · A4 · 2 pages</p>
      <div class="actions">${pdfBtn}<a class="act act--ghost" href="cv/">Read it online</a></div>` },
  { id: "contact", label: "Contact tower", sub: "Get in touch", x: 40, z: 22, r: 8, color: "lime", spawn: [26, 22, Math.PI / 2],
    tag: "Zone · Transmission", title: "Need someone who reads the fine print?",
    html: `<p>I'm looking for a software QA or testing role. Email is the fastest way to reach me.</p>
      <a class="mail" href="mailto:${LINK.email}">${LINK.email}</a>
      <div class="actions"><button type="button" class="act" data-copy="${LINK.email}">Copy email</button>${ext(LINK.linkedin, "LinkedIn", true)}${ext(LINK.github, "GitHub", true)}</div>` },
  { id: "classic", label: "Classic site", sub: "Plain scrolling page", x: 0, z: 37, r: 5, color: "pink", spawn: [0, 26, 0],
    tag: "Exit", title: "Classic site",
    html: `<p>The same portfolio as a normal scrolling page — quicker to skim, easier to print.</p>
      <div class="actions"><a class="act" href="classic.html">Open classic site →</a></div>` },
];
const ZONE = Object.fromEntries(ZONES.map((z) => [z.id, z]));

/* ----------------------------------------------------------
   Renderer, scene, camera
   ---------------------------------------------------------- */
const canvas = $("#world");
const startEl = $("#start");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch (e) {
  const err = $("#startErr");
  err.hidden = false;
  err.innerHTML = 'Your browser can\u2019t run the 3D world (WebGL is off or unsupported). <a href="classic.html">Open the classic site</a> instead.';
  $("#load").hidden = true;
  throw e;
}
const PR = Math.min(devicePixelRatio, lowPower ? 1.5 : 1.75);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07061a);
scene.fog = new THREE.FogExp2(0x0d0826, 0.0072);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 900);
camera.position.set(0, 14, 40);

let composer = null, bloom = null;
if (!lowPower) {
  const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(PR);
  composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.4, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
}

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (composer) composer.setSize(innerWidth, innerHeight);
});

scene.add(new THREE.HemisphereLight(0x7a66ff, 0x14082a, 1.1));
const moon = new THREE.DirectionalLight(0xb4c4ff, 1.1);
moon.position.set(40, 70, 30);
scene.add(moon);

/* ----------------------------------------------------------
   Helpers
   ---------------------------------------------------------- */
function canvasTexture(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = ANISO;
  return { c, g, tex };
}
const neon = (color, intensity = 2.4) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 1 });
const flat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.1, flatShading: true, ...opts });

function wrapText(g, text, x, y, maxW, lh) {
  const words = text.split(" ");
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; }
    else line = t;
  }
  if (line) g.fillText(line, x, y);
  return y + lh;
}
function loadImage(src) {
  return new Promise((res) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}
function coverDraw(g, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s, sh = h / s;
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}
function panelBg(g, w, h, accent) {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, "#130d33");
  grd.addColorStop(1, "#07061a");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(139,92,246,.18)";
  g.lineWidth = 1;
  for (let i = 0; i < w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
  for (let i = 0; i < h; i += 32) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  g.strokeStyle = accent;
  g.lineWidth = 8;
  g.strokeRect(10, 10, w - 20, h - 20);
}

// Physics colliders
const statics = []; // circles {x,z,r}
const addCircle = (x, z, r) => statics.push({ x, z, r });
const WORLD = 88;

/* ----------------------------------------------------------
   Sky, sun, stars, ground
   ---------------------------------------------------------- */
{
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {},
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.05,0.0,1.0); vec3 low = vec3(0.32,0.06,0.32); vec3 mid = vec3(0.07,0.03,0.2); vec3 top = vec3(0.012,0.01,0.04); vec3 c = mix(low, mid, smoothstep(0.0,0.25,h)); c = mix(c, top, smoothstep(0.25,1.0,h)); gl_FragColor = vec4(c,1.0); }",
    })
  );
  scene.add(sky);

  // Striped synth sun on the northern horizon
  const { g, tex } = canvasTexture(512, 512);
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#ffe66b");
  grd.addColorStop(0.5, "#ff6a3d");
  grd.addColorStop(1, "#ff2e88");
  g.fillStyle = grd;
  g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill();
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 9; i++) { const y = 290 + i * 26; g.fillRect(0, y, 512, 4 + i * 2.2); }
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(190, 190), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthWrite: false, color: new THREE.Color(1.6, 1.6, 1.6) }));
  sun.position.set(0, 52, -470);
  scene.add(sun);

  // Stars
  const n = 1400, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * TAU, ph = Math.random() * 0.45 * Math.PI;
    pos[i * 3] = Math.cos(th) * Math.cos(ph) * 500;
    pos[i * 3 + 1] = Math.sin(ph) * 500 + 30;
    pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 500;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));

  // Ground grid
  const gt = canvasTexture(128, 128);
  gt.g.fillStyle = "#08061a"; gt.g.fillRect(0, 0, 128, 128);
  gt.g.strokeStyle = "rgba(139,92,246,.55)"; gt.g.lineWidth = 2; gt.g.strokeRect(0, 0, 128, 128);
  gt.tex.wrapS = gt.tex.wrapT = THREE.RepeatWrapping;
  gt.tex.repeat.set(150, 150);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: gt.tex, roughness: 0.95, color: 0x9a90c8 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
}

/* ----------------------------------------------------------
   Roads
   ---------------------------------------------------------- */
const ROADS = [
  { x: 0, z: -25, len: 130, w: 10, ns: true },  // north–south, z from 40 to -90
  { x: -2, z: -25, len: 176, w: 10, ns: false }, // east–west
];
{
  const rt = canvasTexture(128, 256);
  const g = rt.g;
  g.fillStyle = "#0e0c22"; g.fillRect(0, 0, 128, 256);
  g.fillStyle = "#22e5ff"; g.fillRect(4, 0, 5, 256); g.fillRect(119, 0, 5, 256);
  g.fillStyle = "#ff2e88"; g.fillRect(61, 20, 6, 100); g.fillRect(61, 148, 6, 100);
  rt.tex.wrapS = rt.tex.wrapT = THREE.RepeatWrapping;
  for (const r of ROADS) {
    const t = rt.tex.clone();
    t.needsUpdate = true;
    t.repeat.set(1, r.len / 12);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.len), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55 }));
    m.rotation.x = -Math.PI / 2;
    if (!r.ns) m.rotation.z = Math.PI / 2;
    m.position.set(r.x, r.ns ? 0.02 : 0.025, r.ns ? -25 : r.z);
    scene.add(m);
  }
}
const onRoad = (x, z, pad = 0) => (Math.abs(x) < 5 + pad && z < 40 + pad && z > -90 - pad) || (Math.abs(z + 25) < 5 + pad && x > -90 && x < 86 + pad);

/* ----------------------------------------------------------
   Boundary fence + skyline
   ---------------------------------------------------------- */
{
  const mat = neon(C.cyan, 2.2);
  const L = WORLD * 2 + 1;
  for (const [x, z, rot] of [[0, -WORLD - 0.5, 0], [0, WORLD + 0.5, 0], [-WORLD - 0.5, 0, 1], [WORLD + 0.5, 0, 1]]) {
    for (const y of [0.5, 1.2]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, 0.08), mat);
      m.position.set(x, y, z);
      if (rot) m.rotation.y = Math.PI / 2;
      scene.add(m);
    }
  }
  // fence posts
  const postGeo = new THREE.BoxGeometry(0.2, 1.4, 0.2);
  const postMat = flat(0x2a2450);
  const posts = new THREE.InstancedMesh(postGeo, postMat, 4 * 23);
  const d = new THREE.Object3D();
  let k = 0;
  for (let i = -WORLD; i <= WORLD; i += 8) {
    for (const [x, z] of [[i, -WORLD - 0.5], [i, WORLD + 0.5], [-WORLD - 0.5, i], [WORLD + 0.5, i]]) {
      if (k >= posts.count) break;
      d.position.set(x, 0.7, z); d.updateMatrix(); posts.setMatrixAt(k++, d.matrix);
    }
  }
  posts.count = k;
  scene.add(posts);

  // Skyline outside the fence
  const wt = canvasTexture(128, 512);
  wt.g.fillStyle = "#000"; wt.g.fillRect(0, 0, 128, 512);
  for (let y = 4; y < 512; y += 9) for (let x = 4; x < 128; x += 9) {
    if (Math.random() < 0.42) { wt.g.fillStyle = Math.random() < 0.7 ? "#6b4ff0" : "#22c8e6"; wt.g.fillRect(x, y, 4, 4); }
  }
  const bMat = new THREE.MeshStandardMaterial({ color: 0x0c0a22, emissive: 0xffffff, emissiveMap: wt.tex, emissiveIntensity: 0.9, roughness: 0.9 });
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  const N = 90;
  const blds = new THREE.InstancedMesh(bGeo, bMat, N);
  let rnd = 7;
  const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU + rand() * 0.05;
    const r = 125 + rand() * 60;
    const w = 8 + rand() * 14, h = 12 + rand() * 50;
    d.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
    d.rotation.y = -a;
    d.scale.set(w, h, w * (0.6 + rand() * 0.6));
    d.updateMatrix();
    blds.setMatrixAt(i, d.matrix);
  }
  scene.add(blds);
}

/* ----------------------------------------------------------
   Billboards (canvas-drawn)
   ---------------------------------------------------------- */
function billboard({ x, z, ry = 0, w = 12, h = 7, y = 2.4, accent = HEX.cyan, draw, posts = true }) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = ry;
  const cw = 1024, ch = Math.round((1024 * h) / w);
  const ct = canvasTexture(cw, ch);
  const redraw = (...a) => { draw(ct.g, cw, ch, ...a); ct.tex.needsUpdate = true; };
  redraw();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ct.tex, color: 0xcfcfcf }));
  face.position.set(0, y + h / 2, 0.07);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h + 0.5, 0.12), flat(0x0b0920));
  back.position.set(0, y + h / 2, 0);
  grp.add(face, back);
  const edge = neon(new THREE.Color(accent), 2.6);
  for (const [ex, ey, ew, eh] of [[0, y + h + 0.25, w + 0.5, 0.1], [0, y - 0.25, w + 0.5, 0.1], [-(w / 2 + 0.25), y + h / 2, 0.1, h + 0.5], [w / 2 + 0.25, y + h / 2, 0.1, h + 0.5]]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(ew, eh, 0.16), edge);
    e.position.set(ex, ey, 0.02);
    grp.add(e);
  }
  if (posts && y > 0.5) {
    for (const px of [-w * 0.32, w * 0.32]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, y, 8), flat(0x2a2450));
      p.position.set(px, y / 2, -0.05);
      grp.add(p);
      addCircle(x + px * Math.cos(ry), z - px * Math.sin(ry), 0.45);
    }
  }
  scene.add(grp);
  return { grp, redraw };
}

const imgs = {};

// About
const aboutBoard = billboard({
  x: 13, z: -5, ry: -Math.PI / 4, w: 11, h: 6.6, accent: HEX.cyan,
  draw(g, w, h) {
    panelBg(g, w, h, HEX.cyan);
    const r = 150, cx = 210, cy = h / 2;
    if (imgs.me) {
      g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); coverDraw(g, imgs.me, cx - r, cy - r, r * 2, r * 2); g.restore();
    } else { g.fillStyle = "#1c1546"; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); }
    g.strokeStyle = HEX.cyan; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, r + 8, 0, TAU); g.stroke();
    g.fillStyle = HEX.amber; g.font = `700 30px ${FONT_B}`; g.fillText("PLAYER 1", 410, 140);
    g.fillStyle = "#fff"; g.font = `900 66px ${FONT_D}`; g.fillText("SANGAM", 410, 215); g.fillText("YADAV", 410, 285);
    g.font = `600 30px ${FONT_B}`; g.fillStyle = "#cfc9ff";
    g.fillText("Class:  Quality Analyst", 410, 350);
    g.fillText("Now:    Operations Executive", 410, 392);
    g.fillText("Quest:  Software QA role", 410, 434);
    g.fillStyle = HEX.lime; g.font = `700 28px ${FONT_B}`; g.fillText("● ONLINE · NOIDA, INDIA", 410, 490);
  },
});

// Projects
const waBoard = billboard({
  x: -40, z: -42, w: 13, h: 7.6, accent: HEX.cyan,
  draw(g, w, h) {
    panelBg(g, w, h, HEX.cyan);
    if (imgs.wa) coverDraw(g, imgs.wa, 30, 120, w - 60, h - 250);
    else { g.fillStyle = "#120e30"; g.fillRect(30, 120, w - 60, h - 250); }
    g.fillStyle = HEX.cyan; g.font = `700 28px ${FONT_B}`; g.fillText("PROJECT 01 · PYTHON · OFFLINE VOICE", 36, 60);
    g.fillStyle = "#fff"; g.font = `900 52px ${FONT_D}`; g.fillText("WINDOWS ASSISTANT", 34, 108);
    g.fillStyle = "#cfc9ff"; g.font = `600 30px ${FONT_B}`;
    g.fillText("65 PC actions  ·  228 app commands  ·  works offline", 36, h - 70);
  },
});
const hsBoard = billboard({
  x: -64, z: -42, w: 13, h: 7.6, accent: HEX.pink,
  draw(g, w, h) {
    panelBg(g, w, h, HEX.pink);
    g.fillStyle = HEX.pink; g.font = `700 28px ${FONT_B}`; g.fillText("PROJECT 02 · ANDROID · WINDOWS · WEB", 36, 60);
    g.fillStyle = "#fff"; g.font = `900 52px ${FONT_D}`; g.fillText("HABBIT STRICK", 34, 108);
    const pw = 180, ph = 360, gap = 40, top = 128;
    const x0 = (w - (pw * 3 + gap * 2)) / 2;
    ["insights", "today", "library"].forEach((n, i) => {
      const x = x0 + i * (pw + gap), y = top + (i === 1 ? -10 : 10);
      g.fillStyle = "#000"; g.beginPath(); g.roundRect(x - 8, y - 8, pw + 16, ph + 16, 26); g.fill();
      if (imgs["hs_" + n]) { g.save(); g.beginPath(); g.roundRect(x, y, pw, ph, 18); g.clip(); coverDraw(g, imgs["hs_" + n], x, y, pw, ph); g.restore(); }
      else { g.fillStyle = "#1a1240"; g.beginPath(); g.roundRect(x, y, pw, ph, 18); g.fill(); }
    });
    g.fillStyle = "#cfc9ff"; g.font = `600 30px ${FONT_B}`;
    g.fillText("38 habits  ·  3 platforms  ·  AES-256 encrypted", 36, h - 40);
  },
});

// Signpost at the crossroads
billboard({
  x: -9.5, z: -15, w: 6, h: 3.4, y: 1.6, accent: HEX.amber,
  draw(g, w, h) {
    panelBg(g, w, h, HEX.amber);
    g.font = `800 44px ${FONT_D}`;
    const rows = [["↑", "CV  ·  JUMP RAMP", "#fff"], ["→", "CAREER HIGHWAY", HEX.amber], ["←", "PROJECTS", HEX.cyan], ["↓", "SKILLS · CONTACT", HEX.violet]];
    rows.forEach(([a, t, col], i) => {
      g.fillStyle = col; g.fillText(a, 50, 120 + i * 120); g.font = `700 50px ${FONT_B}`; g.fillText(t, 130, 120 + i * 120); g.font = `800 44px ${FONT_D}`;
    });
  },
});

// Skills sign + contact sign + classic arch sign
billboard({
  x: -40, z: 34, ry: Math.PI, w: 9, h: 3, y: 2, accent: HEX.violet,
  draw(g, w, h) { panelBg(g, w, h, HEX.violet); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = `900 92px ${FONT_D}`; g.fillText("SKILL CRATES", w / 2, 170); g.fillStyle = "#cfc9ff"; g.font = `600 40px ${FONT_B}`; g.fillText("drive through them", w / 2, 250); g.textAlign = "left"; },
});

/* ----------------------------------------------------------
   Gantry with the 3D name
   ---------------------------------------------------------- */
const gantry = new THREE.Group();
gantry.position.set(0, 0, -13);
scene.add(gantry);
{
  const pm = flat(0x241e4a);
  for (const px of [-13, 13]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 12, 0.6), pm);
    p.position.set(px, 6, 0);
    gantry.add(p);
    addCircle(px, -13, 0.6);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 12, 0.08), neon(C.pink, 2.4));
    strip.position.set(px, 6, 0.34);
    gantry.add(strip);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(27, 0.5, 0.6), pm);
  beam.position.set(0, 12, 0);
  gantry.add(beam);
  const sub = canvasTexture(1024, 96);
  sub.g.fillStyle = "#cfc9ff"; sub.g.font = `700 54px ${FONT_B}`; sub.g.textAlign = "center";
  sub.g.fillText("QUALITY ANALYST  ›  OPERATIONS  ›  SOFTWARE QA", 512, 66);
  const subM = new THREE.Mesh(new THREE.PlaneGeometry(20, 1.9), new THREE.MeshBasicMaterial({ map: sub.tex, transparent: true, color: 0xdddddd }));
  subM.position.set(0, 10.7, 0.2);
  gantry.add(subM);
  gantry.userData.sub = sub;
}
function buildTitle(font) {
  const geo = new TextGeometry("SANGAM YADAV", { font, size: 2.1, depth: 0.55, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
  geo.center();
  const front = new THREE.MeshStandardMaterial({ color: 0x1a0f3a, emissive: C.pink, emissiveIntensity: 1.9, roughness: 0.4 });
  const side = new THREE.MeshStandardMaterial({ color: 0x120a2a, emissive: C.violet, emissiveIntensity: 0.9 });
  const m = new THREE.Mesh(geo, [front, side]);
  m.position.set(0, 8.4, 0.1);
  gantry.add(m);
}

function buildTitleFallback() {
  const t = canvasTexture(1024, 160);
  t.g.font = `900 120px ${FONT_D}`; t.g.textAlign = "center"; t.g.fillStyle = HEX.pink; t.g.fillText("SANGAM YADAV", 512, 130);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.75), new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, color: new THREE.Color(1.5, 1.5, 1.5) }));
  m.position.set(0, 8.4, 0.2);
  gantry.add(m);
}

/* ----------------------------------------------------------
   Roundabout sculpture
   ---------------------------------------------------------- */
const ringSculpt = new THREE.Group();
{
  ringSculpt.position.set(0, 0, -25);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 0.5, 32), flat(0x1a1538));
  base.position.y = 0.25;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.07, 6, 48), neon(C.cyan, 2.5));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.52;
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(2, 0.12, 8, 48), neon(C.pink, 2.6));
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.1, 8, 48), neon(C.cyan, 2.6));
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), neon(C.amber, 2));
  t1.position.y = t2.position.y = core.position.y = 3.2;
  ringSculpt.add(base, rim, t1, t2, core);
  ringSculpt.userData = { t1, t2, core };
  scene.add(ringSculpt);
  addCircle(0, -25, 3.7);
}

/* ----------------------------------------------------------
   Career gates
   ---------------------------------------------------------- */
const gates = [];
CAREER.forEach((c, i) => {
  const x = 22 + i * 12, z = -25;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const col = c.up ? C.lime : C.amber;
  const pm = flat(0x241e4a);
  for (const pz of [-6, 6]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.8, 0.5), pm);
    p.position.set(0, 4.9, pz);
    g.add(p);
    addCircle(x, z + pz, 0.5);
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.56), neon(col, 1.2));
    for (const y of [1.5, 3, 4.5, 6]) { const ss = s.clone(); ss.position.set(0, y, pz); g.add(ss); }
  }
  const signT = canvasTexture(1024, 256);
  const sg = signT.g;
  panelBg(sg, 1024, 256, c.up ? HEX.lime : HEX.amber);
  sg.fillStyle = c.up ? HEX.lime : HEX.amber; sg.font = `900 64px ${FONT_D}`; sg.fillText(`LVL ${c.lvl}`, 44, 150);
  sg.fillStyle = "#fff";
  let fs = 50;
  do { sg.font = `800 ${fs}px ${FONT_D}`; fs -= 2; } while (sg.measureText(c.role.toUpperCase()).width > 710 && fs > 26);
  sg.fillText(c.role.toUpperCase(), 270, 120);
  sg.fillStyle = "#cfc9ff"; sg.font = `600 34px ${FONT_B}`; sg.fillText(`${c.when}${c.up ? "  ·  PROMOTED" : ""}`, 272, 186);
  const signFace = new THREE.MeshBasicMaterial({ map: signT.tex, color: 0xcfcfcf });
  const signDark = flat(0x0b0920);
  // ±X faces carry the text, so it reads from both directions along the highway.
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.6, 12.6), [signFace, signFace, signDark, signDark, signDark, signDark]);
  sign.position.set(0, 8.6, 0);
  g.add(sign);
  const glow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 12.6), neon(col, 1.6));
  glow.position.set(-0.2, 7.25, 0);
  g.add(glow);
  scene.add(g);
  gates.push(g);
});

/* ----------------------------------------------------------
   Ramp
   ---------------------------------------------------------- */
const RAMP = { x: 0, z0: -42, len: 8, w: 7, h: 2.3 };
{
  const shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.lineTo(RAMP.len, 0); shape.lineTo(RAMP.len, RAMP.h); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: RAMP.w, bevelEnabled: false });
  const ramp = new THREE.Mesh(geo, flat(0x2b1f5c, { emissive: 0x2a0f50, emissiveIntensity: 0.6 }));
  ramp.rotation.y = Math.PI / 2;
  ramp.position.set(RAMP.x - RAMP.w / 2, 0, RAMP.z0);
  scene.add(ramp);
  // neon chevrons on the ramp surface
  const slopeLen = Math.hypot(RAMP.len, RAMP.h);
  const ang = Math.atan2(RAMP.h, RAMP.len);
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(RAMP.w - 0.6, 0.04, 0.25), neon(i % 2 ? C.pink : C.amber, 2.6));
    bar.position.set(RAMP.x, t * RAMP.h + 0.03, RAMP.z0 - t * RAMP.len);
    bar.rotation.x = ang;
    scene.add(bar);
  }
  void slopeLen;
}
function groundH(x, z) {
  if (Math.abs(x - RAMP.x) < RAMP.w / 2 && z <= RAMP.z0 && z >= RAMP.z0 - RAMP.len) return (RAMP.h * (RAMP.z0 - z)) / RAMP.len;
  return 0;
}

/* ----------------------------------------------------------
   CV document, contact tower, classic arch
   ---------------------------------------------------------- */
const cvDoc = new THREE.Group();
{
  const ct = canvasTexture(512, 724);
  const g = ct.g;
  g.fillStyle = "#f4f1ff"; g.fillRect(0, 0, 512, 724);
  g.fillStyle = "#1a1240"; g.font = `900 40px ${FONT_D}`; g.fillText("SANGAM YADAV", 40, 80);
  g.fillStyle = "#6b5fb0"; g.font = `600 22px ${FONT_B}`; g.fillText("QUALITY ANALYST · OPERATIONS · SOFTWARE QA", 40, 116);
  g.fillStyle = "#ff2e88"; g.fillRect(40, 136, 432, 5);
  const heads = ["SUMMARY", "SKILLS", "EXPERIENCE", "PROJECTS", "EDUCATION"];
  let y = 182;
  for (const hd of heads) {
    g.fillStyle = "#1a1240"; g.font = `800 22px ${FONT_D}`; g.fillText(hd, 40, y); y += 22;
    g.fillStyle = "#c9c3e8";
    const lines = hd === "EXPERIENCE" ? 6 : 3;
    for (let i = 0; i < lines; i++) { g.fillRect(40, y, 432 - ((i * 53) % 140), 9); y += 18; }
    y += 20;
  }
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(6, 8.5), new THREE.MeshBasicMaterial({ map: ct.tex, side: THREE.DoubleSide, color: 0xd8d8d8 }));
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 9), neon(C.amber, 2.2));
  frame.position.z = -0.03;
  const frameB = frame.clone(); frameB.position.z = 0.03; frameB.rotation.y = Math.PI;
  cvDoc.add(frame, paper);
  cvDoc.position.set(0, 9.5, -77);
  scene.add(cvDoc);
  const beamM = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.6, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: C.amber, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  beamM.position.set(0, 4.5, -77);
  scene.add(beamM);
}

const tower = new THREE.Group();
{
  tower.position.set(52, 0, 12);
  const legM = flat(0x2c2560);
  const H = 22;
  const upV = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const bx = Math.cos(a) * 2.2, bz = Math.sin(a) * 2.2;
    const dir = new THREE.Vector3(-bx, H, -bz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, dir.length(), 6), legM);
    leg.quaternion.setFromUnitVectors(upV, dir.clone().normalize());
    leg.position.set(bx / 2, H / 2, bz / 2);
    tower.add(leg);
  }
  for (let y = 3; y < H; y += 3.2) {
    const s = 2.2 * (1 - y / H) + 0.15;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(s * 0.75, 0.05, 4, 4), neon(C.lime, 2.2));
    ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 4;
    ring.position.y = y;
    tower.add(ring);
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), neon(0xff3355, 4));
  beacon.position.y = H + 0.4;
  tower.add(beacon);
  tower.userData.beacon = beacon;
  // transmission rings
  tower.userData.waves = [0, 1, 2].map((i) => {
    const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 6, 48), new THREE.MeshBasicMaterial({ color: C.lime, transparent: true, opacity: 0.6 }));
    w.rotation.x = Math.PI / 2; w.position.y = H - 1; w.userData.t = i / 3;
    tower.add(w);
    return w;
  });
  scene.add(tower);
  addCircle(52, 12, 2.2);
}
const contactBoard = billboard({
  x: 40, z: 33, ry: Math.PI, w: 10, h: 4, y: 2, accent: HEX.lime,
  draw(g, w, h) {
    panelBg(g, w, h, HEX.lime);
    g.textAlign = "center";
    g.fillStyle = HEX.lime; g.font = `700 36px ${FONT_B}`; g.fillText("TRANSMISSION TOWER", w / 2, 110);
    g.fillStyle = "#fff"; g.font = `900 96px ${FONT_D}`; g.fillText("CONTACT", w / 2, 230);
    g.fillStyle = "#cfc9ff"; g.font = `600 36px ${FONT_B}`; g.fillText("hiring a tester? park here", w / 2, 320);
    g.textAlign = "left";
  },
});
void contactBoard;

{
  // classic arch over the south end of the road
  const arch = new THREE.Group();
  arch.position.set(0, 0, 37);
  const pm = flat(0x241e4a);
  for (const px of [-6.5, 6.5]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 6, 0.7), pm);
    p.position.set(px, 3, 0);
    arch.add(p);
    addCircle(px, 37, 0.6);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(14, 1.6, 0.5), pm);
  top.position.y = 6.4;
  arch.add(top);
  const st = canvasTexture(1024, 128);
  st.g.fillStyle = "#0b0920"; st.g.fillRect(0, 0, 1024, 128);
  st.g.fillStyle = "#fff"; st.g.font = `900 70px ${FONT_D}`; st.g.textAlign = "center"; st.g.fillText("CLASSIC SITE", 512, 92);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.5), new THREE.MeshBasicMaterial({ map: st.tex, color: 0xd0d0d0 }));
  sm.position.set(0, 6.4, -0.27); sm.rotation.y = Math.PI;
  arch.add(sm);
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(12.3, 5.6), new THREE.MeshBasicMaterial({ color: C.pink, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  portal.position.y = 2.8;
  arch.add(portal);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(14, 0.1, 0.1), neon(C.pink, 3));
  edge.position.y = 5.55;
  arch.add(edge);
  scene.add(arch);
}

/* ----------------------------------------------------------
   Zone rings + floating markers
   ---------------------------------------------------------- */
const zoneFx = [];
for (const z of ZONES) {
  const col = C[z.color];
  const ring = new THREE.Mesh(new THREE.RingGeometry(z.r - 0.22, z.r, 64), neon(col, 2.2));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(z.x, 0.04, z.z);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(z.r, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.06, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2;
  fill.position.set(z.x, 0.035, z.z);
  scene.add(ring, fill);
  let marker = null;
  if (z.career === undefined) {
    marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), neon(col, 2.4));
    marker.position.set(z.x, 5.5, z.z);
    scene.add(marker);
  }
  zoneFx.push({ z, ring, fill, marker });
}

/* ----------------------------------------------------------
   Street lights, trees
   ---------------------------------------------------------- */
{
  const spots = [];
  for (let z = 30; z > -88; z -= 14) for (const x of [-6.6, 6.6]) if (Math.abs(z + 25) > 8 && Math.abs(z + 13) > 3 && Math.abs(z - 37) > 3) spots.push([x, z]);
  for (let x = -84; x < 86; x += 14) for (const z of [-31.6, -18.4]) if (Math.abs(x) > 8 && !CAREER.some((_, i) => Math.abs(x - (22 + i * 12)) < 2.5)) spots.push([x, z]);
  for (let i = spots.length - 1; i >= 0; i--) if (ZONES.some((q) => Math.hypot(spots[i][0] - q.x, spots[i][1] - q.z) < q.r + 1.2)) spots.splice(i, 1);
  const poleGeo = new THREE.CylinderGeometry(0.08, 0.12, 4.2, 6);
  const poles = new THREE.InstancedMesh(poleGeo, flat(0x2a2450), spots.length);
  const lampsC = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 10, 8), neon(C.cyan, 3), spots.length);
  const d = new THREE.Object3D();
  spots.forEach(([x, z], i) => {
    d.position.set(x, 2.1, z); d.updateMatrix(); poles.setMatrixAt(i, d.matrix);
    d.position.set(x, 4.3, z); d.updateMatrix(); lampsC.setMatrixAt(i, d.matrix);
    lampsC.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0xff5fa8 : 0xffffff));
    addCircle(x, z, 0.3);
  });
  scene.add(poles, lampsC);

  // trees
  let seed = 42;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = [];
  for (let tries = 0; pts.length < 85 && tries < 3000; tries++) {
    const x = (rnd() * 2 - 1) * (WORLD - 4), z = (rnd() * 2 - 1) * (WORLD - 4);
    if (onRoad(x, z, 4)) continue;
    if (ZONES.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 4)) continue;
    if (statics.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + 3)) continue;
    if (BUGS.some((b) => Math.hypot(x - b.x, z - b.z) < 4)) continue;
    if (Math.abs(x + 40) < 9 && z > 8 && z < 36) continue; // skills arena
    if (Math.abs(x) < 6 && z < -40 && z > -60) continue; // ramp run-off
    if (Math.abs(x - 13) < 8 && Math.abs(z + 5) < 6) continue; // about board
    if (Math.abs(z + 42) < 4 && x < -30 && x > -74) continue; // project boards
    if (pts.some(([a, b]) => Math.hypot(x - a, z - b) < 4)) continue;
    pts.push([x, z, 0.8 + rnd() * 0.8]);
  }
  const crownGeo = new THREE.ConeGeometry(1.3, 3.4, 6);
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.2, 1.2, 5);
  const crowns = new THREE.InstancedMesh(crownGeo, flat(0x1d1a52, { emissive: 0x3a1a8a, emissiveIntensity: 0.35 }), pts.length);
  const tips = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.16, 0), neon(C.pink, 3), pts.length);
  const trunks = new THREE.InstancedMesh(trunkGeo, flat(0x1a1430), pts.length);
  pts.forEach(([x, z, s], i) => {
    d.scale.set(s, s, s);
    d.position.set(x, 0.6 * s, z); d.updateMatrix(); trunks.setMatrixAt(i, d.matrix);
    d.position.set(x, (1.2 + 1.7) * s, z); d.updateMatrix(); crowns.setMatrixAt(i, d.matrix);
    d.position.set(x, (1.2 + 3.5) * s, z); d.updateMatrix(); tips.setMatrixAt(i, d.matrix);
    if (i % 2) tips.setColorAt(i, new THREE.Color(0x66f0ff));
    addCircle(x, z, 0.55 * s + 0.2);
  });
  d.scale.set(1, 1, 1);
  scene.add(crowns, tips, trunks);
}

/* ----------------------------------------------------------
   Skill crates (dynamic)
   ---------------------------------------------------------- */
const S = 1.8;
const crates = [];
{
  const geo = new THREE.BoxGeometry(S, S, S);
  const colors = [HEX.cyan, HEX.pink, HEX.violet, HEX.amber, HEX.lime];
  const layout = [];
  [4, 3, 2, 1].forEach((n, row) => { for (let i = 0; i < n; i++) layout.push([(i - (n - 1) / 2) * 1.9, row]); });
  layout.forEach(([ox, row], i) => {
    const ct = canvasTexture(256, 256);
    const g = ct.g, col = colors[i % colors.length];
    g.fillStyle = "#110c2c"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = col; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242);
    g.lineWidth = 4; g.beginPath(); g.moveTo(20, 20); g.lineTo(236, 236); g.moveTo(236, 20); g.lineTo(20, 236); g.globalAlpha = 0.15; g.stroke(); g.globalAlpha = 1;
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `800 34px ${FONT_D}`;
    const words = SKILLS[i].split(" ");
    words.forEach((w, k) => g.fillText(w.toUpperCase(), 128, 136 + (k - (words.length - 1) / 2) * 42));
    const mat = new THREE.MeshStandardMaterial({ map: ct.tex, emissive: 0xffffff, emissiveMap: ct.tex, emissiveIntensity: 0.6, roughness: 0.6 });
    const m = new THREE.Mesh(geo, mat);
    const c = { m, x: -40 + ox, z: 16, y: S / 2 + row * S, vx: 0, vz: 0, vy: 0, ry: 0, rx: 0, rz: 0, sx: 0, sz: 0, sy: 0, home: null };
    c.home = { x: c.x, z: c.z, y: c.y };
    m.position.set(c.x, c.y, c.z);
    scene.add(m);
    crates.push(c);
  });
}

/* ----------------------------------------------------------
   Bugs (collectibles)
   ---------------------------------------------------------- */
const bugMeshes = BUGS.map((b) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), neon(C.lime, 2.6));
  body.scale.set(1, 0.6, 1.3);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), neon(0x0a2a00, 0.6));
  head.position.z = 0.75;
  const legM = new THREE.MeshBasicMaterial({ color: 0x0c0c0c });
  for (const side of [-1, 1]) for (const k of [-0.35, 0, 0.35]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), legM);
    leg.position.set(side * 0.55, -0.12, k);
    leg.rotation.z = side * -0.4;
    g.add(leg);
  }
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 32), new THREE.MeshBasicMaterial({ color: C.lime, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = -0.7;
  g.add(body, head, halo);
  g.position.set(b.x, 1, b.z);
  scene.add(g);
  return { g, b, found: false };
});

/* ----------------------------------------------------------
   Car
   ---------------------------------------------------------- */
const carObj = new THREE.Group();
const body = new THREE.Group();
carObj.add(body);
scene.add(carObj);
const brakeMat = neon(0xff1133, 1.4);
const wheels = [];
{
  const paint = new THREE.MeshStandardMaterial({ color: 0xff2e88, metalness: 0.55, roughness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0a0a16, metalness: 0.9, roughness: 0.15 });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 4.2), paint);
  chassis.position.y = 0.62;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.25, 1), paint);
  nose.position.set(0, 0.95, 1.5); nose.rotation.x = 0.18;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.9), dark);
  cabin.position.set(0, 1.13, -0.35);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.3), paint);
  roof.position.set(0, 1.44, -0.45);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.45), dark);
  spoiler.position.set(0, 1.25, -1.95);
  for (const sx of [-0.6, 0.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.12), dark); p.position.set(sx, 1.05, -1.9); body.add(p); }
  const cyanN = neon(C.cyan, 3);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.06, 0.06), cyanN); lip.position.set(0, 0.4, 2.1);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 3.6), cyanN); sideL.position.set(1.01, 0.45, 0);
  const sideR = sideL.clone(); sideR.position.x = -1.01;
  const headM = neon(0xffffff, 4);
  for (const sx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.05), headM); hl.position.set(sx, 0.72, 2.11); body.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.05), brakeMat); tl.position.set(sx, 0.72, -2.11); body.add(tl);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 0.05), brakeMat); bar.position.set(0, 0.85, -2.11);
  body.add(chassis, nose, cabin, roof, spoiler, lip, sideL, sideR, bar);

  const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 6);
  rimGeo.rotateZ(Math.PI / 2);
  const tireM = new THREE.MeshStandardMaterial({ color: 0x0b0b0f, roughness: 0.9 });
  const rimM = neon(C.cyan, 1.8);
  for (const [x, z, front] of [[1.02, 1.35, true], [-1.02, 1.35, true], [1.02, -1.35, false], [-1.02, -1.35, false]]) {
    const holder = new THREE.Group();
    holder.position.set(x, 0.42, z);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(tireGeo, tireM), new THREE.Mesh(rimGeo, rimM));
    holder.add(spin);
    carObj.add(holder);
    wheels.push({ holder, spin, front });
  }
  // under-glow + blob shadow
  const glowT = canvasTexture(128, 128);
  const rg = glowT.g.createRadialGradient(64, 64, 4, 64, 64, 64);
  rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  glowT.g.fillStyle = rg; glowT.g.fillRect(0, 0, 128, 128);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.2), new THREE.MeshBasicMaterial({ map: glowT.tex, color: C.cyan, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  under.rotation.x = -Math.PI / 2; under.position.y = 0.05;
  carObj.add(under);
  carObj.userData.under = under;
  carObj.userData.glowTex = glowT.tex;

  const head = new THREE.SpotLight(0xdff6ff, lowPower ? 40 : 70, 45, 0.5, 0.6, 1.4);
  head.position.set(0, 0.9, 1.8);
  head.target.position.set(0, 0, 14);
  carObj.add(head, head.target);
  const glow = new THREE.PointLight(C.cyan, 6, 7, 1.6);
  glow.position.set(0, 0.3, 0);
  carObj.add(glow);
}

const car = { x: 0, z: 12, y: 0, vx: 0, vz: 0, vy: 0, h: Math.PI, steer: 0, air: false, fuel: 1, slopeV: 0, vF: 0, drifting: false, boosting: false };

/* ----------------------------------------------------------
   Particles (smoke + nitro)
   ---------------------------------------------------------- */
const parts = [];
{
  const tex = carObj.userData.glowTex;
  for (let i = 0; i < 90; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
    sp.visible = false;
    scene.add(sp);
    parts.push({ sp, life: 0, max: 1, vx: 0, vy: 0, vz: 0, grow: 1 });
  }
}
let partIdx = 0;
function emit(x, y, z, color, { vx = 0, vy = 0.6, vz = 0, life = 0.7, size = 0.6, grow = 2.2, additive = false, opacity = 0.5 } = {}) {
  const p = parts[partIdx = (partIdx + 1) % parts.length];
  p.sp.visible = true;
  p.sp.position.set(x, y, z);
  p.sp.material.color.set(color);
  p.sp.material.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;
  p.sp.material.opacity = opacity;
  p.sp.scale.setScalar(size);
  Object.assign(p, { life, max: life, vx, vy, vz, grow, size, op: opacity });
}
function updateParts(dt) {
  for (const p of parts) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) { p.sp.visible = false; continue; }
    const k = 1 - p.life / p.max;
    p.sp.position.x += p.vx * dt; p.sp.position.y += p.vy * dt; p.sp.position.z += p.vz * dt;
    p.sp.scale.setScalar(p.size * (1 + k * p.grow));
    p.sp.material.opacity = p.op * (1 - k);
  }
}

/* ----------------------------------------------------------
   Input
   ---------------------------------------------------------- */
const keys = new Set();
const KEYMAP = {
  arrowup: "up", w: "up", z: "up", arrowdown: "down", s: "down",
  arrowleft: "left", a: "left", q: "left", arrowright: "right", d: "right",
  shift: "boost", " ": "drift",
};
let started = false;
addEventListener("keydown", (e) => {
  if (!started) return;
  const k = e.key.toLowerCase();
  const inDialog = travelDlg.open;
  if (k === "escape" && inDialog) return; // dialog handles it
  if (inDialog) return;
  const tag = document.activeElement && document.activeElement.tagName;
  const onControl = tag === "BUTTON" || tag === "A" || tag === "INPUT";
  if (KEYMAP[k]) {
    if (onControl && (k === " " || k.startsWith("arrow"))) document.activeElement.blur();
    keys.add(KEYMAP[k]);
    e.preventDefault();
  } else if (k === "r") resetCar();
  else if (k === "m") toggleSound();
  else if (k === "t") openTravel();
});
addEventListener("keyup", (e) => { const a = KEYMAP[e.key.toLowerCase()]; if (a) keys.delete(a); });
addEventListener("blur", () => keys.clear());

// Analog steering pad: thumb down anywhere on it, slide left/right. null = not touching.
let touchSteer = null;
{
  const pad = $("#steer"), knob = $("#steerKnob");
  let id = null, ox = 0;
  const set = (v) => {
    touchSteer = v;
    const w = pad.clientWidth / 2 - 30;
    knob.style.transform = `translateX(${(v || 0) * w}px)`;
    pad.setAttribute("aria-valuenow", (v || 0).toFixed(2));
  };
  pad.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    id = e.pointerId; ox = e.clientX;
    try { pad.setPointerCapture(id); } catch {}
    pad.classList.add("on");
    // start from where the thumb lands relative to the pad's centre, so a tap on one side steers at once
    const r = pad.getBoundingClientRect();
    const v = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2 - 30), -1, 1);
    ox = e.clientX - v * Math.min(70, r.width / 2 - 30);
    set(v);
  });
  pad.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    const range = Math.min(70, pad.clientWidth / 2 - 30);
    set(clamp((e.clientX - ox) / range, -1, 1));
  });
  const end = (e) => { if (e.pointerId !== id) return; id = null; pad.classList.remove("on"); set(null); };
  pad.addEventListener("pointerup", end);
  pad.addEventListener("pointercancel", end);
  pad.addEventListener("lostpointercapture", end);
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
}
// No pinch / double-tap zoom while playing
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => { if (started) e.preventDefault(); });
// A touchscreen we didn't detect up front: show the controls on the first touch
addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" || isTouch) return;
  isTouch = true;
  document.body.classList.add("is-touch");
  if (started) $("#touch").hidden = false;
}, { passive: true });
if (isTouch) document.body.classList.add("is-touch");

document.querySelectorAll(".touch button").forEach((b) => {
  const k = b.dataset.key;
  const on = (e) => { e.preventDefault(); keys.add(k); b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch {} };
  const off = (e) => { e.preventDefault(); keys.delete(k); b.classList.remove("on"); };
  b.addEventListener("pointerdown", on);
  b.addEventListener("pointerup", off);
  b.addEventListener("pointercancel", off);
  b.addEventListener("lostpointercapture", off);
  b.addEventListener("contextmenu", (e) => e.preventDefault());
});

/* ----------------------------------------------------------
   Audio (tiny synth, no files)
   ---------------------------------------------------------- */
const audio = {
  ctx: null, on: localStorage.getItem("drive-sound") !== "off",
  init() {
    if (this.ctx) return;
    try {
      const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
      this.master = ctx.createGain(); this.master.gain.value = this.on ? 0.5 : 0; this.master.connect(ctx.destination);
      this.filter = ctx.createBiquadFilter(); this.filter.type = "lowpass"; this.filter.frequency.value = 600;
      this.eng = ctx.createGain(); this.eng.gain.value = 0.0;
      this.o1 = ctx.createOscillator(); this.o1.type = "sawtooth"; this.o1.frequency.value = 50;
      this.o2 = ctx.createOscillator(); this.o2.type = "square"; this.o2.frequency.value = 25;
      const g2 = ctx.createGain(); g2.gain.value = 0.4;
      this.o1.connect(this.filter); this.o2.connect(g2).connect(this.filter);
      this.filter.connect(this.eng).connect(this.master);
      this.o1.start(); this.o2.start();
    } catch (e) { this.ctx = null; }
  },
  update(speed, throttle, boosting) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const f = 42 + Math.abs(speed) * 3.2 + (boosting ? 30 : 0);
    this.o1.frequency.setTargetAtTime(f, t, 0.08);
    this.o2.frequency.setTargetAtTime(f / 2, t, 0.08);
    this.filter.frequency.setTargetAtTime(380 + Math.abs(speed) * 40 + (throttle ? 500 : 0), t, 0.1);
    this.eng.gain.setTargetAtTime(0.05 + (throttle ? 0.05 : 0) + Math.min(0.05, Math.abs(speed) / 600), t, 0.1);
  },
  blip(freqs, dur = 0.09, type = "square", vol = 0.12) {
    if (!this.ctx || !this.on) return;
    const t0 = this.ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + i * dur);
      g.gain.linearRampToValueAtTime(vol, t0 + i * dur + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + i * dur + dur * 1.6);
      o.connect(g).connect(this.master);
      o.start(t0 + i * dur); o.stop(t0 + i * dur + dur * 2);
    });
  },
  thud(power) {
    if (!this.ctx || !this.on) return;
    const ctx = this.ctx, t0 = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 500;
    const g = ctx.createGain(); g.gain.value = Math.min(0.5, power / 30);
    src.connect(f).connect(g).connect(this.master);
    src.start(t0);
  },
  set(on) {
    this.on = on;
    localStorage.setItem("drive-sound", on ? "on" : "off");
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 0.5 : 0, this.ctx.currentTime, 0.05);
  },
};
function toggleSound() {
  audio.set(!audio.on);
  syncSoundBtn();
}
function syncSoundBtn() {
  $("#btnSound").setAttribute("aria-pressed", String(audio.on));
  $("#soundLbl").textContent = audio.on ? "Sound on" : "Sound off";
}
$("#btnSound").addEventListener("click", toggleSound);

/* ----------------------------------------------------------
   UI: panel, toasts, travel, copy
   ---------------------------------------------------------- */
const panel = $("#panel");
let currentZone = null, dismissed = null, panelTimer = 0;
function showPanel(z) {
  clearTimeout(panelTimer);
  panel.hidden = false;
  panel.style.setProperty("--accent", HEX[z.color]);
  $("#panelTag").textContent = z.tag;
  $("#panelTitle").textContent = z.title;
  $("#panelBody").innerHTML = z.html;
  panel.scrollTop = 0;
  document.body.classList.add("panel-open");
  requestAnimationFrame(() => panel.classList.add("is-open"));
}
function hidePanel() {
  panel.classList.remove("is-open");
  document.body.classList.remove("panel-open");
  clearTimeout(panelTimer);
  panelTimer = setTimeout(() => { if (!panel.classList.contains("is-open")) panel.hidden = true; }, 450);
}
$("#panelClose").addEventListener("click", () => { dismissed = currentZone; hidePanel(); canvas.focus(); });
panel.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; }
  catch { b.textContent = "Select it above"; }
  setTimeout(() => (b.textContent = "Copy email"), 1800);
});

function toast(html, ms = 3600) {
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = html;
  $("#toasts").appendChild(t);
  setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, ms);
}

const travelDlg = $("#travel");
{
  const grid = $("#travelGrid");
  for (const z of ZONES) {
    const isCareer = z.career !== undefined;
    if (isCareer && !z.fast) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.style.setProperty("--c", HEX[z.color]);
    b.innerHTML = isCareer
      ? (z.career === 0 ? `Career highway<small>Level 1 · 2021</small>` : `Current role<small>Level 6 · ${CAREER[5].role}</small>`)
      : `${z.label}<small>${z.sub}</small>`;
    b.addEventListener("click", () => { teleport(z); travelDlg.close(); });
    grid.appendChild(b);
  }
}
function openTravel() { if (!travelDlg.open) { keys.clear(); travelDlg.showModal(); } }
$("#btnTravel").addEventListener("click", openTravel);
$("#travelClose").addEventListener("click", () => travelDlg.close());
travelDlg.addEventListener("close", () => canvas.focus());
travelDlg.addEventListener("click", (e) => { if (e.target === travelDlg) travelDlg.close(); });
const mm = $("#minimap");
mm.addEventListener("click", openTravel);
mm.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTravel(); } });

function placeCar(x, z, h) {
  Object.assign(car, { x, z, y: groundH(x, z), h, vx: 0, vz: 0, vy: 0, steer: 0, air: false });
  camState.snap = true;
}
function teleport(z) { const [x, zz, h] = z.spawn; placeCar(x, zz, h); flash(); }
function resetCar() { placeCar(0, 12, Math.PI); }
function flash() {
  const f = document.createElement("div");
  f.style.cssText = "position:fixed;inset:0;z-index:4;pointer-events:none;background:radial-gradient(circle,rgba(34,229,255,.45),rgba(255,46,136,.25) 60%,transparent);transition:opacity .6s";
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => (f.style.opacity = "0")));
  setTimeout(() => f.remove(), 700);
}

/* ----------------------------------------------------------
   Minimap
   ---------------------------------------------------------- */
const mmCtx = mm.getContext("2d");
const mmStatic = document.createElement("canvas");
mmStatic.width = mmStatic.height = 168;
{
  const g = mmStatic.getContext("2d");
  const s = 168 / (WORLD * 2 + 8);
  const P = (v) => (v + WORLD + 4) * s;
  g.fillStyle = "#0a0822"; g.fillRect(0, 0, 168, 168);
  g.strokeStyle = "rgba(34,229,255,.5)"; g.lineWidth = 1; g.strokeRect(P(-WORLD), P(-WORLD), WORLD * 2 * s, WORLD * 2 * s);
  g.strokeStyle = "#3a3378"; g.lineWidth = 10 * s; g.lineCap = "butt";
  g.beginPath(); g.moveTo(P(0), P(40)); g.lineTo(P(0), P(-90)); g.moveTo(P(-90), P(-25)); g.lineTo(P(86), P(-25)); g.stroke();
  for (const z of ZONES) {
    g.fillStyle = HEX[z.color] + "55"; g.strokeStyle = HEX[z.color]; g.lineWidth = 1;
    g.beginPath(); g.arc(P(z.x), P(z.z), Math.max(2.5, z.r * s), 0, TAU); g.fill(); g.stroke();
  }
  g.fillStyle = "#5a4fa0"; g.beginPath(); g.arc(P(0), P(-25), 3.7 * s, 0, TAU); g.fill();
  mmStatic.userData = { P, s };
}
function drawMinimap() {
  const { P } = mmStatic.userData;
  mmCtx.drawImage(mmStatic, 0, 0);
  for (const b of bugMeshes) if (b.found) { mmCtx.fillStyle = HEX.lime; mmCtx.fillRect(P(b.b.x) - 1.5, P(b.b.z) - 1.5, 3, 3); }
  mmCtx.save();
  mmCtx.translate(P(car.x), P(car.z));
  mmCtx.rotate(-car.h + Math.PI);
  mmCtx.fillStyle = "#fff"; mmCtx.shadowColor = HEX.pink; mmCtx.shadowBlur = 8;
  mmCtx.beginPath(); mmCtx.moveTo(0, -7); mmCtx.lineTo(5, 5); mmCtx.lineTo(0, 2.5); mmCtx.lineTo(-5, 5); mmCtx.closePath(); mmCtx.fill();
  mmCtx.restore();
}

/* ----------------------------------------------------------
   Physics
   ---------------------------------------------------------- */
let shake = 0;
const CAR_CIRCLES = [1.25, 0, -1.25];
const CAR_R = 1.05;
function updateCar(dt) {
  const up = keys.has("up"), dn = keys.has("down"), lf = keys.has("left"), rt = keys.has("right");
  const drift = keys.has("drift"), boostKey = keys.has("boost");
  const fx = Math.sin(car.h), fz = Math.cos(car.h), sx = fz, sz = -fx;
  let vF = car.vx * fx + car.vz * fz;
  let vL = car.vx * sx + car.vz * sz;

  const boosting = boostKey && up && car.fuel > 0.02 && !car.air;
  car.boosting = boosting;
  car.fuel = clamp(car.fuel + (boosting ? -0.38 : 0.11) * dt, 0, 1);

  if (!car.air) {
    const max = boosting ? 46 : 31;
    if (up) vF += (boosting ? 36 : 21) * dt * (vF < 0 ? 2.2 : 1);
    if (dn) vF -= (vF > 0.5 ? 40 : 15) * dt;
    if (!up && !dn) vF -= Math.sign(vF) * Math.min(Math.abs(vF), 6 * dt);
    if (vF > max) vF = Math.max(max, vF - 24 * dt);
    if (vF < -13) vF = -13;
    vL *= Math.exp(-(drift ? 1.4 : 9) * dt);
    if (drift && Math.abs(vF) > 3) vF -= Math.sign(vF) * 5 * dt;
  }
  car.vx = fx * vF + sx * vL;
  car.vz = fz * vF + sz * vL;
  car.vF = vF;
  car.drifting = !car.air && Math.abs(vL) > 4.5;

  const target = touchSteer !== null ? -touchSteer : (lf ? 1 : 0) - (rt ? 1 : 0);
  car.steer += (target - car.steer) * Math.min(1, dt * 9);
  if (!car.air) {
    const grip = Math.min(1, Math.abs(vF) / 5);
    const rate = (2.5 * grip) / (1 + Math.abs(vF) / 48) * (drift ? 1.55 : 1);
    car.h += car.steer * rate * (vF < -0.2 ? -1 : 1) * dt;
  } else {
    car.h += car.steer * 0.6 * dt;
  }

  // move with ramp step check
  const nx = car.x + car.vx * dt, nz = car.z + car.vz * dt;
  const gNew = groundH(nx, nz);
  if (gNew - car.y > 0.55) {
    impactAt(Math.hypot(car.vx, car.vz));
    car.vx *= -0.35; car.vz *= -0.35;
  } else { car.x = nx; car.z = nz; }

  const g = groundH(car.x, car.z);
  if (car.air) {
    car.vy -= 30 * dt;
    car.y += car.vy * dt;
    if (car.y <= g) {
      if (car.vy < -9) { shake = Math.min(1, shake + 0.45); audio.thud(-car.vy); for (let i = 0; i < 10; i++) emit(car.x + (Math.random() - 0.5) * 3, 0.3, car.z + (Math.random() - 0.5) * 3, 0x8b7bd8, { vx: (Math.random() - 0.5) * 6, vz: (Math.random() - 0.5) * 6, life: 0.6, size: 1 }); }
      car.y = g; car.vy = 0; car.air = false;
    }
  } else {
    const slope = (g - car.y) / Math.max(dt, 1e-4);
    if (g < car.y - 0.08) { car.air = true; car.vy = car.slopeV; }
    else { car.slopeV = slope; car.y = g; }
  }

  collideCar();

  // world bounds
  const lim = WORLD - 1.4;
  if (Math.abs(car.x) > lim) { car.x = Math.sign(car.x) * lim; if (Math.sign(car.vx) === Math.sign(car.x)) { impactAt(Math.abs(car.vx)); car.vx *= -0.4; } }
  if (Math.abs(car.z) > lim) { car.z = Math.sign(car.z) * lim; if (Math.sign(car.vz) === Math.sign(car.z)) { impactAt(Math.abs(car.vz)); car.vz *= -0.4; } }
}
function impactAt(v) {
  if (v > 4) { shake = Math.min(1, shake + v / 40); audio.thud(v); }
}
function collideCar() {
  if (car.y > 3) return;
  const fx = Math.sin(car.h), fz = Math.cos(car.h);
  let worst = 0;
  for (const off of CAR_CIRCLES) {
    for (const s of statics) {
      const cx = car.x + fx * off, cz = car.z + fz * off;
      const dx = cx - s.x, dz = cz - s.z;
      const min = s.r + CAR_R;
      const d2 = dx * dx + dz * dz;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, pen = min - d;
      car.x += nx * pen; car.z += nz * pen;
      const vn = car.vx * nx + car.vz * nz;
      if (vn < 0) { car.vx -= 1.45 * vn * nx; car.vz -= 1.45 * vn * nz; worst = Math.max(worst, -vn); }
    }
  }
  if (worst > 0) { car.vx *= 0.85; car.vz *= 0.85; impactAt(worst); }

  // crates
  const fwd = { x: fx, z: fz };
  for (const c of crates) {
    if (c.y - S / 2 > car.y + 1.4 || c.y + S / 2 < car.y) continue;
    for (const off of CAR_CIRCLES) {
      const cx = car.x + fwd.x * off, cz = car.z + fwd.z * off;
      const dx = c.x - cx, dz = c.z - cz;
      const min = CAR_R + S * 0.55;
      const d2 = dx * dx + dz * dz;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d;
      c.x = cx + nx * min; c.z = cz + nz * min;
      const rel = (car.vx - c.vx) * nx + (car.vz - c.vz) * nz;
      if (rel > 0) {
        c.vx += nx * rel * 1.5 + car.vx * 0.15; c.vz += nz * rel * 1.5 + car.vz * 0.15;
        c.vy = Math.min(11, 2.5 + rel * 0.4);
        c.sx = (Math.random() - 0.5) * rel * 0.8; c.sz = (Math.random() - 0.5) * rel * 0.8; c.sy = (Math.random() - 0.5) * rel * 0.4;
        car.vx -= nx * rel * 0.18; car.vz -= nz * rel * 0.18;
        if (rel > 6) { audio.thud(rel * 0.6); audio.blip([660, 880], 0.05, "triangle", 0.05); shake = Math.min(1, shake + 0.12); }
        cratesHit++;
      }
    }
  }
}
let cratesHit = 0, crateToastShown = false;

function updateCrates(dt) {
  for (const c of crates) {
    let floor = S / 2;
    for (const o of crates) {
      if (o === c || o.y >= c.y - 0.1) continue;
      const dx = o.x - c.x, dz = o.z - c.z;
      if (dx * dx + dz * dz < (S * 0.88) ** 2) floor = Math.max(floor, o.y + S);
    }
    c.vy -= 28 * dt;
    c.y += c.vy * dt;
    let grounded = false;
    if (c.y <= floor) {
      c.y = floor;
      c.vy = c.vy < -5 ? -c.vy * 0.25 : 0;
      grounded = c.vy === 0;
    }
    c.x += c.vx * dt; c.z += c.vz * dt;
    const k = Math.exp(-(grounded ? 3.2 : 0.25) * dt);
    c.vx *= k; c.vz *= k;
    if (grounded) {
      const snap = (a) => Math.round(a / (Math.PI / 2)) * (Math.PI / 2);
      c.rx = lerp(c.rx, snap(c.rx), Math.min(1, dt * 10));
      c.rz = lerp(c.rz, snap(c.rz), Math.min(1, dt * 10));
      c.sx = c.sz = 0;
      c.sy *= Math.exp(-4 * dt);
    } else { c.rx += c.sx * dt; c.rz += c.sz * dt; }
    c.ry += c.sy * dt;
    // crate–crate
    for (const o of crates) {
      if (o === c || Math.abs(o.y - c.y) > S * 0.8) continue;
      const dx = o.x - c.x, dz = o.z - c.z, d2 = dx * dx + dz * dz;
      if (d2 >= S * S || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, pen = (S - d) / 2;
      c.x -= nx * pen; c.z -= nz * pen; o.x += nx * pen; o.z += nz * pen;
      const rel = (c.vx - o.vx) * nx + (c.vz - o.vz) * nz;
      if (rel > 0) { c.vx -= nx * rel * 0.5; c.vz -= nz * rel * 0.5; o.vx += nx * rel * 0.5; o.vz += nz * rel * 0.5; }
    }
    for (const s of statics) {
      const dx = c.x - s.x, dz = c.z - s.z, min = s.r + S * 0.5, d2 = dx * dx + dz * dz;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d;
      c.x += nx * (min - d); c.z += nz * (min - d);
      const vn = c.vx * nx + c.vz * nz;
      if (vn < 0) { c.vx -= 1.5 * vn * nx; c.vz -= 1.5 * vn * nz; }
    }
    const lim = WORLD - 1;
    if (Math.abs(c.x) > lim) { c.x = Math.sign(c.x) * lim; c.vx *= -0.5; }
    if (Math.abs(c.z) > lim) { c.z = Math.sign(c.z) * lim; c.vz *= -0.5; }
    c.m.position.set(c.x, c.y, c.z);
    c.m.rotation.set(c.rx, c.ry, c.rz);
  }
}

/* ----------------------------------------------------------
   Zones, bugs
   ---------------------------------------------------------- */
function checkZones() {
  let best = null, bd = Infinity;
  for (const z of ZONES) {
    const d = Math.hypot(car.x - z.x, car.z - z.z);
    if (d < z.r && d < bd) { best = z; bd = d; }
  }
  if (best !== currentZone) {
    currentZone = best;
    if (best && best !== dismissed) {
      showPanel(best);
      audio.blip([520, 780], 0.07, "triangle", 0.07);
      visited.add(best.id);
    } else hidePanel();
    if (!best) dismissed = null;
  }
}
const visited = new Set();
let bugsFound = 0;
function checkBugs() {
  for (const b of bugMeshes) {
    if (b.found) continue;
    if (Math.hypot(car.x - b.b.x, car.z - b.b.z) < 2.8 && car.y < 2.5) {
      b.found = true;
      bugsFound++;
      b.g.visible = false;
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * TAU, sp = 3 + Math.random() * 6;
        emit(b.b.x, 1, b.b.z, i % 2 ? C.lime : C.cyan, { vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 2 + Math.random() * 5, life: 0.9, size: 0.5, grow: 0.5, additive: true, opacity: 0.9 });
      }
      $("#bugCount").textContent = bugsFound;
      const chip = $("#bugs");
      chip.classList.remove("pop"); void chip.offsetWidth; chip.classList.add("pop");
      audio.blip([660, 880, 1320], 0.08, "square", 0.08);
      const id = "BUG-00" + (BUGS.indexOf(b.b) + 1);
      if (bugsFound < BUGS.length) toast(`<b>${id} found</b> · ${b.b.msg}<br><small>${bugsFound} of ${BUGS.length} logged. Keep looking.</small>`);
      else toast(`<b>All ${BUGS.length} bugs found!</b><br>You test like I do. Imagine what I'd find in your product.<br><a href="mailto:${LINK.email}">Let's talk →</a>`, 9000);
    }
  }
}

/* ----------------------------------------------------------
   Camera
   ---------------------------------------------------------- */
const camState = { snap: true, pos: new THREE.Vector3(), look: new THREE.Vector3() };
const tmpV = new THREE.Vector3();
function updateCamera(dt, t) {
  const fx = Math.sin(car.h), fz = Math.cos(car.h);
  const speed = Math.hypot(car.vx, car.vz);
  // portrait phones: pull back and up so the road ahead fits the narrow screen
  const portrait = camera.aspect < 0.8;
  const dist = (portrait ? 13.5 : 10.5) + speed * 0.09, height = (portrait ? 7 : 5) + speed * 0.04;
  tmpV.set(car.x - fx * dist, car.y + height, car.z - fz * dist);
  const look = new THREE.Vector3(car.x + fx * 5, car.y + 1.2, car.z + fz * 5);
  if (camState.snap) { camState.pos.copy(tmpV); camState.look.copy(look); camState.snap = false; }
  const k = 1 - Math.exp(-4.2 * dt);
  camState.pos.lerp(tmpV, k);
  camState.look.lerp(look, 1 - Math.exp(-8 * dt));
  if (camState.pos.y < 1.5) camState.pos.y = 1.5;
  camera.position.copy(camState.pos);
  if (shake > 0.001 && !reduceMotion) {
    camera.position.x += (Math.random() - 0.5) * shake * 0.8;
    camera.position.y += (Math.random() - 0.5) * shake * 0.6;
  }
  shake *= Math.exp(-6 * dt);
  camera.lookAt(camState.look);
  const fov = (camera.aspect < 0.8 ? 70 : camera.aspect < 1.2 ? 66 : 60) + Math.min(16, speed * 0.28) + (car.boosting ? 6 : 0);
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = lerp(camera.fov, fov, 1 - Math.exp(-3 * dt)); camera.updateProjectionMatrix(); }
  void t;
}
function idleCamera(t) {
  const a = t * 0.00008 + 0.6;
  camera.position.set(Math.sin(a) * 42, 17 + Math.sin(t * 0.0002) * 2, -10 + Math.cos(a) * 42);
  camera.lookAt(0, 2, -14);
}

/* ----------------------------------------------------------
   Visual updates
   ---------------------------------------------------------- */
function updateVisuals(dt, t) {
  const s = t / 1000;
  carObj.position.set(car.x, car.y, car.z);
  carObj.rotation.y = car.h;
  const vF = car.vF;
  const accelPitch = (keys.has("up") ? -0.025 : 0) + (keys.has("down") && vF > 1 ? 0.04 : 0);
  body.rotation.z = lerp(body.rotation.z, -car.steer * Math.min(1, Math.abs(vF) / 20) * 0.07, 0.15);
  body.rotation.x = lerp(body.rotation.x, car.air ? clamp(-car.vy * 0.025, -0.3, 0.3) : accelPitch, 0.12);
  for (const w of wheels) {
    w.spin.rotation.x += (vF * dt) / 0.42;
    if (w.front) w.holder.rotation.y = car.steer * 0.45;
  }
  brakeMat.emissiveIntensity = keys.has("down") && vF > 0.5 ? 5 : 1.4;
  carObj.userData.under.material.opacity = 0.45 + Math.sin(s * 4) * 0.08;

  // particles from the car
  const fx = Math.sin(car.h), fz = Math.cos(car.h);
  if (car.drifting && Math.random() < 0.8) {
    for (const side of [-1, 1]) emit(car.x - fx * 1.4 + fz * side, 0.35, car.z - fz * 1.4 - fx * side, 0x9c90d0, { vx: (Math.random() - 0.5), vy: 0.8, vz: (Math.random() - 0.5), life: 0.9, size: 0.7, grow: 3, opacity: 0.35 });
  }
  if (car.boosting) {
    for (const side of [-0.45, 0.45]) emit(car.x - fx * 2.25 + fz * side, car.y + 0.5, car.z - fz * 2.25 - fx * side, Math.random() < 0.5 ? C.pink : C.amber, { vx: -fx * 6, vy: 0.2, vz: -fz * 6, life: 0.28, size: 0.55, grow: -0.5, additive: true, opacity: 0.95 });
  }
  updateParts(dt);

  // world animation
  const rs = ringSculpt.userData;
  rs.t1.rotation.y = s * 0.8; rs.t1.rotation.x = s * 0.5;
  rs.t2.rotation.y = -s * 1.1; rs.t2.rotation.z = s * 0.7;
  rs.core.rotation.y = s * 1.5; rs.core.position.y = 3.2 + Math.sin(s * 2) * 0.2;
  cvDoc.rotation.y = Math.sin(s * 0.6) * 0.35;
  cvDoc.position.y = 9.5 + Math.sin(s * 1.2) * 0.4;
  tower.userData.beacon.material.emissiveIntensity = Math.sin(s * 4) > 0 ? 5 : 0.4;
  for (const w of tower.userData.waves) {
    const k = (s * 0.4 + w.userData.t) % 1;
    w.scale.setScalar(1 + k * 9);
    w.material.opacity = 0.6 * (1 - k);
  }
  for (const f of zoneFx) {
    const active = f.z === currentZone;
    f.fill.material.opacity = active ? 0.1 + Math.sin(s * 6) * 0.03 : 0.04;
    f.ring.material.emissiveIntensity = active ? 3 : 1.8;
    if (f.marker) { f.marker.rotation.y = s * 1.6; f.marker.position.y = 5.5 + Math.sin(s * 2 + f.z.x) * 0.3; }
  }
  for (const b of bugMeshes) {
    if (b.found) continue;
    b.g.rotation.y = s * 2 + b.b.x;
    b.g.position.y = 1 + Math.sin(s * 3 + b.b.z) * 0.25;
  }
}

/* ----------------------------------------------------------
   HUD
   ---------------------------------------------------------- */
const speedEl = $("#speed"), nitroEl = $("#nitro");
let lastSpeedTxt = "";
function updateHud() {
  const kmh = Math.round(Math.abs(car.vF) * 3.6);
  const txt = String(kmh).padStart(3, "0");
  if (txt !== lastSpeedTxt) { speedEl.textContent = txt; lastSpeedTxt = txt; }
  nitroEl.style.transform = `scaleX(${car.fuel.toFixed(3)})`;
  drawMinimap();
}

/* ----------------------------------------------------------
   Loading + start
   ---------------------------------------------------------- */
const loadBar = $("#loadBar"), loadTxt = $("#loadTxt"), btnStart = $("#btnStart");
let total = 0, done = 0;
function track(p) {
  total++;
  return p.finally(() => {
    done++;
    const pct = Math.round((done / total) * 100);
    loadBar.style.width = pct + "%";
    loadTxt.textContent = `Loading the world… ${pct}%`;
  });
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);

async function load() {
  const jobs = [
    track(loadImage("assets/img/sangam-yadav-384.webp").then((i) => { imgs.me = i; aboutBoard.redraw(); })),
    track(loadImage("assets/img/jarvis-hud.webp").then((i) => { imgs.wa = i; waBoard.redraw(); })),
    ...["insights", "today", "library"].map((n) => track(loadImage(HS_SHOT(n)).then((i) => { imgs["hs_" + n] = i; hsBoard.redraw(); }))),
    track(withTimeout(new FontLoader().loadAsync("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json").then(buildTitle).catch(buildTitleFallback), 8000)),
  ];
  await withTimeout(Promise.allSettled(jobs), 9000);
  loadBar.style.width = "100%";
  startEl.classList.add("ready");
  btnStart.disabled = false;
  btnStart.focus({ preventScroll: true });
}

btnStart.addEventListener("click", () => {
  started = true;
  audio.init();
  if (audio.ctx && audio.ctx.state === "suspended") audio.ctx.resume();
  syncSoundBtn();
  startEl.classList.add("gone");
  setTimeout(() => (startEl.hidden = true), 800);
  $("#hud").hidden = false;
  if (isTouch) {
    $("#touch").hidden = false;
    const tip = $("#rotateTip"), portraitMQ = matchMedia("(orientation: portrait)");
    const sync = () => { tip.hidden = !portraitMQ.matches; };
    sync();
    portraitMQ.addEventListener?.("change", sync);
    setTimeout(() => tip.classList.add("faded"), 7000);
  }
  resetCar();
  canvas.focus();
  setTimeout(() => toast(isTouch ? `Slide your <b>left thumb</b> to steer, hold <b>Gas</b> on the right. Drive into the glowing rings.` : `Drive into the <b>glowing rings</b> to open each part of the portfolio.`, 4600), 900);
  setTimeout(() => toast(`<b>5 bugs</b> are hidden around the map. Can you log them all?`, 4200), 5600);
  setTimeout(() => $("#keysHint").classList.add("faded"), 14000);
});

/* ----------------------------------------------------------
   Loop
   ---------------------------------------------------------- */
let last = performance.now();
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.033, (t - last) / 1000);
  last = t;
  if (started && !travelDlg.open) {
    updateCar(dt);
    updateCrates(dt);
    checkZones();
    checkBugs();
    updateCamera(dt, t);
    updateHud();
    audio.update(car.vF, keys.has("up"), car.boosting);
    if (!crateToastShown && cratesHit > 3) { crateToastShown = true; toast(`Skill crates scattered. <b>That's the toolkit</b> — Jira, Postman, Excel and more.`); }
  } else if (!started) {
    idleCamera(t);
  }
  updateVisuals(dt, t);
  if (composer) composer.render(); else renderer.render(scene, camera);
}
requestAnimationFrame(frame);
load();

// Test hook: ?debug exposes state so the world can be checked without real-time input.
if (new URLSearchParams(location.search).has("debug")) {
  window.__drive = {
    car, keys, crates, ZONES, steer: (v) => { touchSteer = v; },
    sim(sec, held = []) {
      held.forEach((k) => keys.add(k));
      for (let t = 0; t < sec; t += 1 / 60) { updateCar(1 / 60); updateCrates(1 / 60); checkZones(); checkBugs(); updateCamera(1 / 60, 0); updateVisuals(1 / 60, performance.now()); }
      held.forEach((k) => keys.delete(k));
      updateHud();
      if (composer) composer.render(); else renderer.render(scene, camera);
      return { x: +car.x.toFixed(1), z: +car.z.toFixed(1), y: +car.y.toFixed(2), kmh: Math.round(car.vF * 3.6), zone: currentZone && currentZone.id, bugs: bugsFound };
    },
    place: placeCar,
  };
}
