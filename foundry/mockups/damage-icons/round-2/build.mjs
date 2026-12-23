// Builds round 2 of the painted damage icons: index.html (one file) and compare.jpg (C beside round 2, both grounds). Mockup only.
// The in-use blocks are redrawn with the system's class names and tokens.css values. The page is built, measured in a browser (how much a
// Tier line and a chip grow with an 18 px icon), then written again with the numbers.   node build.mjs   (a few seconds)
import fs from "node:fs";
import { createRequire } from "node:module";
import C from "../set-c.mjs";
import F, { ORDER, label, MATS } from "./set-f.mjs";
import { POOL } from "../today.mjs";
import { faBoxes } from "../sets.mjs";
import { TYPES, DARK, INK } from "../lib.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = new URL(".", import.meta.url).pathname, NAME = Object.fromEntries(TYPES);
const br = await chromium.launch(), pg = await br.newPage();
const fa = await faBoxes(pg);
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(F.icons).map(([k, v]) => `<symbol id="f-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("")}<g fill="currentColor">${ORDER.map(k => `<symbol id="c-${k}" viewBox="0 0 24 24">${C.icons[k]}</symbol>`).join("")}${["heart", "brain"].map(k => `<symbol id="t-${k}" viewBox="${fa[k]}">${POOL[k].body}</symbol>`).join("")}</g></svg>`;
const u = (id, cls = "") => `<svg class="di ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#${id}"/></svg>`;
const col = k => `--sc-d:${DARK[k]};--sc-l:${INK[k]}`;
const both = inner => `<div class="pair">${[["dark", "On the dark ground"], ["light", "On the light ground"]].map(([t, l]) => `<div class="ground theme-${t}"><p class="gl">${l}</p>${typeof inner === "function" ? inner(t) : inner}</div>`).join("")}</div>`;
const sz = (n, inner) => `<span class="z" style="font-size:${n}px">${inner}</span>`;

const top = () => { const cols = ["V", "R", ...ORDER];
  return both(`<div class="cmpw"><table class="cmp"><tr><th></th>${cols.map(k => `<th>${k === "V" ? "Vigor" : k === "R" ? "Resolve" : NAME[k].slice(0, 5) + (NAME[k].length > 5 ? "." : "")}</th>`).join("")}</tr>
<tr><th>C<small>24, 14</small></th>${cols.map(k => `<td ${NAME[k] ? `style="${col(k)}"` : `class="${k === "V" ? "dt-body" : "dt-mind"}"`}>${[24, 14].map(n => sz(n, NAME[k] ? u("c-" + k) : u(k === "V" ? "t-heart" : "t-brain"))).join("")}<i>${NAME[k] ? "C" + (ORDER.indexOf(k) + 1) : "today"}</i></td>`).join("")}</tr>
<tr><th>Round 2<small>24, 18, 14</small></th>${cols.map(k => `<td>${[24, 18, 14].map(n => sz(n, u("f-" + k))).join("")}<i>${label(k).replace(/a$/, "")}</i></td>`).join("")}</tr></table></div>`); };

const big = () => both(`<div class="grid">${Object.entries(F.meta).map(([k, m]) => `<figure><span class="z" style="font-size:64px">${u("f-" + k)}</span><figcaption><b>${m.name}</b> <i>${label(k)}</i><br><span>${m.note}${m.alt ? " (second subject)" : ""}</span></figcaption><span class="small">${[24, 18, 16, 14].map(n => sz(n, u("f-" + k))).join("")}</span></figure>`).join("")}</div>`);

const inUse = (px, painted, id) => { const P = p => painted ? u(p === "brain" ? "f-R" : "f-V", "pool") : u("t-" + p, p === "brain" ? "dt-mind flat" : "dt-body flat"), V = P("heart"), R = P("brain");
  const d = k => `<span class="dtype" style="${col(k)}">${u("f-" + k)} ${NAME[k]}</span>`;
  const card = (name, ap, lines) => `<div class="acard"><div class="ch"><b>${name}</b><span class="ap">${ap} AP</span></div>${lines.map((l, i) => `<div class="tl"><span class="tk">Tier ${i + 1}</span><span class="tv">${l}</span></div>`).join("")}</div>`;
  const chip = (kind, k, n = "") => `<span class="ps-dl ${kind}" style="${col(k)}">${u("f-" + k)}${NAME[k]}${n ? " " + n : ""}</span>`;
  const btn = (k, i) => `<span class="dbtn">${P(i % 3 === 2 ? "brain" : "heart")}<span class="dtic">${u("f-" + k)}</span>${["1d6", "2d6", "1d8", "2d6!"][i % 4]}</span>`;
  return `<div class="use" id="${id}" style="--ic:${px}px">
  <div class="cards">${card("Rending Smite", 2, [`${V} 1[W] + [Mod] ${d("Sl")}`, `${V} 2[W] + [Mod] ${d("Sl")}`, `${V} 3[W] + [Mod] ${d("Sl")}, ${R} 2d6! ${d("Ho")}`])}${card("Ember Lance", 1, [`${V} 1d6 ${d("Fi")}`, `${V} 2d6 ${d("Fi")}, ${V} 1d6 ${d("Fo")}`, `${V} 2d6! ${d("Fi")}, ${R} 1d6 ${d("Ps")}`])}</div>
  <div class="rw"><span class="k">Immunity</span><span>${chip("immune", "Un")}</span><span class="k">Resistance</span><span>${chip("resist", "Sl", 2)}${chip("resist", "Pi", 2)}${chip("resist", "Bl", 2)}${chip("resist", "Co", 3)}</span><span class="k">Weakness</span><span>${chip("weak", "Fi", 3)}${chip("weak", "Ac", 3)}${chip("weak", "Th", 2)}</span></div>
  <div class="words">${ORDER.map(d).join(" ")}</div>
  <div class="btns">${ORDER.map(btn).join("")}</div></div>`; };

const page = g => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>2d12: damage type icons, round 2 (painted)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:opsz,wght@8..60,600&display=swap" rel="stylesheet">
<style>${fs.readFileSync(`${HERE}../page.css`, "utf8")}${fs.readFileSync(`${HERE}page.css`, "utf8")}</style></head><body>${sprite}<main>
<header><h1>Damage type icons, round 2: painted</h1>
<p>Round 2 of direction C, 2026-12-22. Mockup only: nothing here is in the system or the book. There are 20 drawings: the 12 types, the heart (FV) and the brain (FR), and a second subject for six types (F1b, F6b, F9b, F10b, F11b, F12b). The "a" of each pair is the one used in the in-use blocks.</p>
<p>What changed from C: each icon is made of materials (wood, steel, brass, bone, stone, ice) in three flat tones, lit from the top left. A thin dark outline lets one drawing with fixed colors stand on both grounds. The subjects that misled are replaced: the flask by a drop eating into steel, the gem by a pulse, the bat wings by horns. Pierce, Slash and Thunder now fill their box. They are drawn for 18 px.</p>
<nav><a href="#top">C and round 2</a><a href="#big">The drawings</a><a href="#use">In use</a><a href="#notes">Notes</a></nav></header>
<section id="top"><h2>C and round 2</h2><p class="idea">C takes the type's color from the text around it. Round 2 carries its own colors.</p>${top()}</section>
<section id="big"><h2>The drawings</h2><p class="idea">64 px, then 24, 18, 16 and 14 px.</p>${big()}</section>
<section id="use"><h2>In use</h2>
<p>Text is the system's 13 px (12 px in chips). With an 18 px icon a Tier line is ${g.tl18} px tall and a chip ${g.chip18} px; with a 14 px icon ${g.tl14} and ${g.chip14} px. Today, with Font Awesome's 13 px glyphs, they are ${g.tl0} and ${g.chip0} px. So 18 px adds <b>${(g.tl18 - g.tl0).toFixed(1).replace(".0", "")} px to each Tier line</b> and ${(g.chip18 - g.chip0).toFixed(1).replace(".0", "")} px to a chip; 14 px adds ${(g.tl14 - g.tl0).toFixed(1).replace(".0", "")} and ${(g.chip14 - g.chip0).toFixed(1).replace(".0", "")} (measured in Chrome at 100%).</p>
<h3>18 px, with the painted heart and brain</h3>${both(t => inUse(18, true, `u18-${t}`))}
<h3>14 px, with the painted heart and brain</h3>${both(t => inUse(14, true, `u14-${t}`))}
<h3>18 px, with today's flat heart and brain</h3>${both(t => inUse(18, false, `u18f-${t}`))}</section>
<section id="notes"><h2>Notes</h2>
<h3>Weakest</h3><p>At 18 px: Slash (F10a), a pale curve on the light ground; the horn (F11b), which can look like a boot; the bolt of force (F6b), which is a purple drop from a distance. At 14 px the light and dark edges are under a pixel, so the eye (F9a), the drum's lacing and the sabre's guard blur; the shapes and colors still tell the 14 apart. The drum and the brain are both blue: the drum's brass and its sticks carry the difference.</p>
<h3>To build</h3><p>These can't be a font or a CSS mask. <code>dtypeIcon()</code> and <code>poolIcon()</code> would return <code>&lt;svg&gt;&lt;use href="#dt-fi"/&gt;&lt;/svg&gt;</code>, and one sprite with the 14 symbols is added to the page once at startup. The drawings use mask ids (two for each part), so they must live in that one sprite and never be pasted inline twice. Chat cards store only the <code>&lt;use&gt;</code>, so old messages follow a later redraw, and a message read without the system shows no icon. The colors are fixed, so there is one set for both themes; <code>subtypeColors</code> and <code>subtypeInk</code> keep coloring the word.</p>
<h3>The book</h3><p>A color print can use the same drawings as SVG or as PNG at 4 times the size. A one-ink print can't: it would keep a flat set (round 1's A or B).</p>
<h3>What this page can't show</h3><p>Foundry itself: the cards, chips and buttons are redrawn with the system's class names and the values of <code>tokens.css</code>. It does not show the HUD, the roll dialog, or a browser zoom other than 100%.</p>
<h3>Files</h3><p><code>set-f.mjs</code> holds the drawings and the materials; <code>node build.mjs</code> rebuilds this page and <code>compare.jpg</code>.</p></section>
</main></body></html>`;

fs.writeFileSync(`${HERE}index.html`, page({ tl18: 0, tl14: 0, tl0: 0, chip18: 0, chip14: 0, chip0: 0 }));
const p2 = await br.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const errs = []; p2.on("pageerror", e => errs.push(e.message));
await p2.goto(`file://${HERE}index.html`); await p2.waitForTimeout(500);
const g = await p2.evaluate(() => { const h = (id, sel) => +document.querySelector(`#${id} ${sel}`).getBoundingClientRect().height.toFixed(1);
  // today's size: the same line with a 13 px glyph (1em), as Font Awesome's <i> is now
  const u = document.querySelector("#u18f-dark"); const was = u.style.getPropertyValue("--ic"); u.style.setProperty("--ic", "1em"); u.classList.add("today"); const tl0 = h("u18f-dark", ".tl"), chip0 = h("u18f-dark", ".ps-dl"); u.style.setProperty("--ic", was); u.classList.remove("today");
  return { tl18: h("u18-dark", ".tl"), tl14: h("u14-dark", ".tl"), tl0, chip18: h("u18-dark", ".ps-dl"), chip14: h("u14-dark", ".ps-dl"), chip0 }; });
const html = page(g); fs.writeFileSync(`${HERE}index.html`, html);
await p2.goto(`file://${HERE}index.html`); await p2.waitForTimeout(400);
await p2.locator("#top .pair").screenshot({ path: `${HERE}compare.jpg`, type: "jpeg", quality: 90 });
const wide = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
await p2.setViewportSize({ width: 380, height: 800 });
const narrow = await p2.evaluate(() => [...document.querySelectorAll("main *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".cmpw")).slice(0, 4).map(e => e.className || e.tagName));
console.log("index.html", (html.length / 1024).toFixed(0), "KB;", JSON.stringify(g), errs.length ? "ERRORS " + errs.join(" | ") : "no page error;", "sideways at 1280:", wide, "wide at 380:", narrow);
const out = process.argv[2];
if (out) { for (const [n, w, dpr] of [["r2-d1", 1280, 1], ["r2-m", 380, 2]]) { const p = await br.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: dpr }); await p.goto(`file://${HERE}index.html`); await p.waitForTimeout(400); for (const id of n === "r2-m" ? ["big"] : ["top", "big", "use"]) await p.locator(`#${id}`).screenshot({ path: `${out}/${n}-${id}.png` }); } }
await br.close();
