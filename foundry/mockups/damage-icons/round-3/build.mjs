// Builds round 3 of the painted damage icons: index.html (one file, SVG only) and compare.jpg (round 2 above round 3, both grounds). Mockup only.
// Reads measures.json (node measure.mjs DIR && python3 measure.py DIR).   node build.mjs [SHOTDIR]
import fs from "node:fs";
import { createRequire } from "node:module";
import F from "../round-2/set-f.mjs";
import G, { ORDER, label } from "./set-g.mjs";
import { TYPES, DARK, INK } from "../lib.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = new URL(".", import.meta.url).pathname, NAME = Object.fromEntries(TYPES), M = JSON.parse(fs.readFileSync(`${HERE}measures.json`, "utf8"));
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(G.icons).map(([k, v]) => `<symbol id="g-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("")}${["V", "R", ...ORDER].map(k => `<symbol id="f-${k}" viewBox="0 0 24 24">${F.icons[k]}</symbol>`).join("")}</svg>`;
const u = (id, cls = "") => `<svg class="di ${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const col = k => `--sc-d:${DARK[k]};--sc-l:${INK[k]}`;
const both = inner => `<div class="pair">${[["dark", "On the dark ground"], ["light", "On the light ground"]].map(([t, l]) => `<div class="ground theme-${t}"><p class="gl">${l}</p>${inner}</div>`).join("")}</div>`;
const sz = (n, inner) => `<span class="z" style="font-size:${n}px">${inner}</span>`;
const cols = ["V", "R", ...ORDER];
const top = both(`<div class="cmpw"><table class="cmp"><tr><th></th>${cols.map(k => `<th>${k === "V" ? "Vigor" : k === "R" ? "Resolve" : NAME[k].slice(0, 5) + (NAME[k].length > 5 ? "." : "")}</th>`).join("")}</tr>
${[["Round 2", "f", k => k === "V" ? "FV" : k === "R" ? "FR" : "F" + (ORDER.indexOf(k) + 1)], ["Round 3", "g", k => label(k).replace(/a$/, "")]].map(([n, p, lab]) => `<tr><th>${n}<small>24, 18, 14</small></th>${cols.map(k => `<td>${[24, 18, 14].map(s => sz(s, u(`${p}-${k}`))).join("")}<i>${lab(k)}</i></td>`).join("")}</tr>`).join("")}</table></div>`);
const big = both(`<div class="grid">${Object.entries(G.meta).map(([k, m]) => `<figure><span class="z" style="font-size:64px">${u("g-" + k)}</span><figcaption><b>${m.name}</b> <i>${label(k)}</i><br><span>${m.note}${m.alt ? " (another subject)" : ""}</span></figcaption><span class="small">${[24, 18, 16, 14].map(n => sz(n, u("g-" + k))).join("")}</span></figure>`).join("")}</div>`);
const inUse = () => { const P = p => u(p === "brain" ? "g-R" : "g-V", "pool"), V = P("heart"), R = P("brain");
  const d = k => `<span class="dtype" style="${col(k)}">${u("g-" + k)} ${NAME[k]}</span>`;
  const card = (name, ap, lines) => `<div class="acard"><div class="ch"><b>${name}</b><span class="ap">${ap} AP</span></div>${lines.map((l, i) => `<div class="tl"><span class="tk">Tier ${i + 1}</span><span class="tv">${l}</span></div>`).join("")}</div>`;
  const chip = (kind, k, n = "") => `<span class="ps-dl ${kind}" style="${col(k)}">${u("g-" + k)}${NAME[k]}${n ? " " + n : ""}</span>`;
  const btn = (k, i) => `<span class="dbtn">${P(i % 3 === 2 ? "brain" : "heart")}<span class="dtic">${u("g-" + k)}</span>${["1d6", "2d6", "1d8", "2d6!"][i % 4]}</span>`;
  return `<div class="use" style="--ic:18px">
  <div class="cards">${card("Rending Smite", 2, [`${V} 1[W] + [Mod] ${d("Sl")}`, `${V} 2[W] + [Mod] ${d("Sl")}`, `${V} 3[W] + [Mod] ${d("Sl")}, ${R} 2d6! ${d("Ho")}`])}${card("Ember Lance", 1, [`${V} 1d6 ${d("Fi")}`, `${V} 2d6 ${d("Fi")}, ${V} 1d6 ${d("Fo")}`, `${V} 2d6! ${d("Fi")}, ${R} 1d6 ${d("Ps")}`])}</div>
  <div class="rw"><span class="k">Immunity</span><span>${chip("immune", "Un")}</span><span class="k">Resistance</span><span>${chip("resist", "Sl", 2)}${chip("resist", "Pi", 2)}${chip("resist", "Bl", 2)}${chip("resist", "Co", 3)}</span><span class="k">Weakness</span><span>${chip("weak", "El", 3)}${chip("weak", "Ac", 3)}${chip("weak", "Th", 2)}</span></div>
  <div class="words">${ORDER.map(d).join(" ")}</div><div class="btns">${ORDER.map(btn).join("")}</div></div>`; };
const pc = v => Math.round(v * 100) + "%", row = (n, m) => `<tr><td>${n}</td><td>${m.sat.toFixed(2)}</td><td>${m.lum.toFixed(2)}</td><td>${pc(m.dark)}</td></tr>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>2d12: damage type icons, round 3 (painted, darker)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:opsz,wght@8..60,600&display=swap" rel="stylesheet">
<style>${["../page.css", "../round-2/page.css", "page.css"].map(f => fs.readFileSync(HERE + f, "utf8")).join("")}</style></head><body>${sprite}<main>
<header><h1>Damage type icons, round 3: painted, darker</h1>
<p>Round 3, 2026-12-22, after the research in <code>book/research/painted-icons.md</code>. Mockup only: nothing here is in the system or the book. Labels are G1 to G12, GV for the heart and GR for the brain. Force has three subjects, Slash, Thunder and Unholy two; the "a" is the one in the in-use block.</p>
<p>What changed from round 2: a fourth, near-black tone on the side away from the light, and a darker middle tone with the same hues. One small sharp highlight on metal, ice and liquid, none on wood, bone or horn. Uneven shapes and slimmer weapons. The outline takes each part's own darkest color and is heavier at the bottom right. The eye, the heart, the brain, Force and Slash are redrawn.</p>
<nav><a href="#top">Round 2 and round 3</a><a href="#big">The drawings</a><a href="#use">In use</a><a href="#notes">Notes</a></nav></header>
<section id="top"><h2>Round 2 and round 3</h2><p class="idea">24, 18 and 14 px.</p>${top}</section>
<section id="big"><h2>The drawings</h2><p class="idea">64 px, then 24, 18, 16 and 14 px.</p>${big}</section>
<section id="use"><h2>In use, 18 px</h2>${both(inUse())}</section>
<section id="notes"><h2>Notes</h2>
<h3>Measured</h3><p>The same measures as the research (median of the set, inside the edge, each icon at 24 px).</p>
<table class="ms"><tr><th></th><th>Saturation</th><th>Brightness</th><th>Deep shadow</th></tr>${row("Round 2", M["round 2"])}${row("Round 3", M["round 3"])}<tr><td>Dominions (three groups)</td><td>0.54 to 0.85</td><td>0.40 to 0.47</td><td>10% to 46%</td></tr></table>
<h3>Weakest</h3><p>At 18 px: the lightning (G4), whose fork makes an odd shape; Force, where the fist (G6a) is a purple block until you see the fingers, and G6b and G6c don't say what they are; the drum (G11a), which can pass for a bucket. At 14 px the four tones fall under a pixel each and the slim ones (spear, sword, lightning) thin out. On the dark ground the shadow side of every icon sinks into the ground, so each one reads by its lit half.</p>
<h3>What vector art doesn't reach</h3><p>The old icons were painted pixel by pixel or cut down from a 3D render: their shadows follow the form, with dither and stray pixels. These shadows are computed (the shape moved against itself, or a circle), so they follow the outline, and each tone is a flat patch with a hard border. At 64 px that looks like a clean cartoon cut; at 18 px the difference mostly disappears. Closer would need each icon painted as a bitmap at its final size, which blurs when Foundry scales its interface.</p>
<h3>To build, and the book</h3><p>As round 2: one sprite of symbols added to the page once, <code>&lt;use&gt;</code> in the cards, fixed colors for both themes. A color print can use the same drawings; a one-ink print keeps a flat set.</p>
<h3>Files</h3><p><code>set-g.mjs</code> holds the drawings and the materials. <code>node measure.mjs DIR &amp;&amp; python3 measure.py DIR</code> writes <code>measures.json</code> (DIR outside the repository); <code>node build.mjs</code> rebuilds this page and <code>compare.jpg</code>.</p></section>
</main></body></html>`;
fs.writeFileSync(`${HERE}index.html`, html);
const br = await chromium.launch(), p2 = await br.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const errs = []; p2.on("pageerror", e => errs.push(e.message));
await p2.goto(`file://${HERE}index.html`); await p2.waitForTimeout(500);
await p2.locator("#top .pair").screenshot({ path: `${HERE}compare.jpg`, type: "jpeg", quality: 90 });
const wide = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
await p2.setViewportSize({ width: 380, height: 800 });
const narrow = await p2.evaluate(() => [...document.querySelectorAll("main *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".cmpw")).slice(0, 4).map(e => e.className || e.tagName));
console.log("index.html", (html.length / 1024).toFixed(0), "KB;", errs.length ? "ERRORS " + errs.join(" | ") : "no page error;", "sideways at 1280:", wide, "wide at 380:", narrow);
const out = process.argv[2];
if (out) for (const [n, dpr] of [["r3-1x", 1], ["r3-2x", 2]]) { const p = await br.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: dpr }); await p.goto(`file://${HERE}index.html`); await p.waitForTimeout(400); for (const id of dpr === 1 ? ["top", "use"] : ["top"]) await p.locator(`#${id}`).screenshot({ path: `${out}/${n}-${id}.png` }); }
await br.close();
