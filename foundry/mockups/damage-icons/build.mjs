// Builds the damage-icons mockup: index.html (one file, the icons as one <symbol> sprite) and compare.jpg (the comparison, both themes).
// Mockup only: nothing here is loaded by the system. The in-use blocks are redrawn with the system's class names and tokens.css values, not its CSS.
//   node check.mjs && node build.mjs          (about ten seconds; --no-shots skips compare.jpg)
import fs from "node:fs";
import { createRequire } from "node:module";
import { SETS, TYPES, sprite, use, faBoxes } from "./sets.mjs";
import { DARK, INK } from "./lib.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = new URL(".", import.meta.url).pathname;
// the colors must be the system's own
{ const cfg = fs.readFileSync(`${HERE}../../twod12/module/config.mjs`, "utf8"), grab = n => Object.fromEntries([...cfg.slice(cfg.indexOf(`${n}: {`)).split("}")[0].matchAll(/(\w\w): "(#\w+)"/g)].map(m => [m[1], m[2]]));
  for (const [n, mine] of [["subtypeColors", DARK], ["subtypeInk", INK]]) if (JSON.stringify(grab(n)) !== JSON.stringify(mine)) throw new Error(`${n} in config.mjs differs from lib.mjs`); }
const CHECK = JSON.parse(fs.readFileSync(`${HERE}check.json`, "utf8"));
const NAME = Object.fromEntries(TYPES), NUM = Object.fromEntries(TYPES.map(([k], i) => [k, i + 1]));
const br = await chromium.launch(), pg = await br.newPage();
const fa = await faBoxes(pg);

const col = k => `--sc-d:${DARK[k]};--sc-l:${INK[k]}`;
const ic = (set, k) => use(set, k);
const pool = p => `<svg class="di ${p === "brain" ? "dt-mind" : "dt-body"}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-${p}"/></svg>`;
const dtype = (set, k) => `<span class="dtype" style="${col(k)}">${ic(set, k)} ${NAME[k]}</span>`;
const both = (inner, cls = "") => `<div class="pair ${cls}">${["dark", "light"].map(t => `<div class="ground theme-${t}"><span class="gl">${t}</span>${inner}</div>`).join("")}</div>`;

const ALL = [{ key: "T", name: "Today" }, ...SETS];
const compare = () => both(`<div class="cmpw"><table class="cmp"><tr><th></th>${TYPES.map(([k, n]) => `<th title="${n}">${n.slice(0, 5)}${n.length > 5 ? "." : ""}</th>`).join("")}</tr>${ALL.map(s => `<tr><th><a href="#${s.key}">${s.key === "T" ? "Now" : s.key}</a></th>${TYPES.map(([k]) => `<td style="${col(k)}"><span class="c24">${ic(s.key, k)}</span><span class="c14">${ic(s.key, k)}</span><i>${s.key}${NUM[k]}</i></td>`).join("")}</tr>`).join("")}</table></div>`);

const sheet = s => `<div class="grid">${TYPES.map(([k, n]) => `<figure style="${col(k)}"><span class="s64">${ic(s.key, k)}</span><figcaption><b>${n}</b> <i>${s.key}${NUM[k]}</i></figcaption><span class="small"><span class="c24">${ic(s.key, k)}</span><span class="c14">${ic(s.key, k)}</span></span></figure>`).join("")}</div>
<p class="cap">One ink, no color: 24 px, then 14 px</p><div class="mono"><span class="row c24">${TYPES.map(([k]) => ic(s.key, k)).join("")}</span><span class="row c14">${TYPES.map(([k]) => ic(s.key, k)).join("")}</span></div>`;

const inUse = s => { const d = k => dtype(s.key, k), V = pool("heart"), R = pool("brain");
  const card = (name, ap, lines) => `<div class="acard"><div class="ch"><b>${name}</b><span class="ap">${ap} AP</span></div>${lines.map((l, i) => `<div class="tl"><span class="tk">Tier ${i + 1}</span><span class="tv">${l}</span></div>`).join("")}</div>`;
  const chip = (kind, k, n = "") => `<span class="ps-dl ${kind}" style="${col(k)}">${ic(s.key, k)}${NAME[k]}${n ? " " + n : ""}</span>`;
  const btn = (k, i) => `<span class="dbtn">${pool(i % 3 === 2 ? "brain" : "heart")}<span class="dtic" style="${col(k)}">${ic(s.key, k)}</span>${["1d6", "2d6", "1d8", "2d6!"][i % 4]}</span>`;
  return `<div class="use">
  <div class="cards">${card("Rending Smite", 2, [`${V} 1[W] + [Mod] ${d("Sl")}`, `${V} 2[W] + [Mod] ${d("Sl")}, ${R} 1d6 ${d("Ho")}`, `${V} 3[W] + [Mod] ${d("Sl")}, ${R} 2d6! ${d("Ho")}`])}${card("Ember Lance", 1, [`${V} 1d6 ${d("Fi")}`, `${V} 2d6 ${d("Fi")}, ${V} 1d6 ${d("Fo")}`, `${V} 2d6! ${d("Fi")}, ${R} 1d6 ${d("Ps")}`])}</div>
  <div class="rw"><span class="k">Immunity</span><span>${chip("immune", "Un")}</span><span class="k">Resistance</span><span>${chip("resist", "Sl", 2)}${chip("resist", "Pi", 2)}${chip("resist", "Bl", 2)}${chip("resist", "Co", 3)}</span><span class="k">Weakness</span><span>${chip("weak", "Fi", 3)}${chip("weak", "Ho", 3)}${chip("weak", "Th", 2)}</span></div>
  <p class="cap">Beside the word, 13 px</p><div class="words">${TYPES.map(([k]) => d(k)).join(" ")}</div>
  <p class="cap">Alone in a damage button (no word)</p><div class="btns">${TYPES.map(([k], i) => btn(k, i)).join("")}</div>
  </div>`; };

const pairs = key => CHECK.pairs[key].slice(0, 3).map(p => `${p[0]} and ${p[1]}`).join(", ");
const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const section = s => `<section id="${s.key}"><h2>${s.key}. ${s.name}</h2><p class="idea">${esc(s.idea)}</p>
<dl><dt>Weak points</dt><dd>${esc(s.weak)}</dd><dt>Nearest shapes at 14 px, one ink</dt><dd>${pairs(s.key)} (measured: how much of two drawings overlaps).</dd><dt>One ink on the book's cream page</dt><dd>${esc(s.print)}</dd><dt>To build</dt><dd>${esc(s.build)}</dd></dl>
${both(sheet(s))}<h3>In use</h3>${both(inUse(s), "usep")}</section>`;

const CSS = fs.readFileSync(`${HERE}page.css`, "utf8");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>2d12: damage type icons, five directions</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:opsz,wght@8..60,600&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>${sprite(fa)}
<main>
<header><h1>Damage type icons: five directions</h1>
<p>Mockup of 2026-12-22. Nothing here is in the system or the book. Each direction draws all 12 types from nothing, on a 24 grid, in today's colors (<code>subtypeColors</code> on dark, <code>subtypeInk</code> on light, both untouched). In play the icons are 12 to 14 px tall, so judge the small rows and the "In use" blocks first; the 64 px drawings are there to show what each one is.</p>
<p>Every icon has a label (A3 is direction A, third type), so a set can be mixed: "A's Fire with C's Slash".</p>
<nav>${ALL.map(s => `<a href="#${s.key}">${s.key === "T" ? "Today" : `${s.key}. ${s.name}`}</a>`).join("")}<a href="#notes">Notes</a></nav></header>
<section id="compare"><h2>All of them</h2><p class="idea">Rows are directions, columns are types. Each cell: 24 px, 14 px, label.</p>${compare()}</section>
<section id="T"><h2>Today</h2><p class="idea">Font Awesome's solid glyphs, the ones in <code>subtypeIcons</code>.</p>
<dl><dt>What is weak</dt><dd>Force: an atom is a science sign, and at 14 px it is a flower. Pierce: an arrow means "go" or "next" on any screen. Slash: a bare line with no blade in it; beside text it looks like a stray stroke. Thunder: a loudspeaker is a volume control. Psychic: the hurricane is a weather sign and closes into a blob. Unholy: the skull says death, which the game keeps for Down.</dd><dt>What holds</dt><dd>Acid, Blunt, Cold, Electricity, Fire and Holy read at once. Their fault is shared by the whole set: they are the glyphs of every web page.</dd><dt>Nearest shapes at 14 px, one ink</dt><dd>${pairs("T")}.</dd></dl>
${both(sheet({ key: "T" }))}<h3>In use</h3>${both(inUse({ key: "T" }), "usep")}</section>
${SETS.map(section).join("")}
<section id="notes"><h2>Notes</h2>
<h3>How they were checked</h3><p>Each set was drawn at 14 px on a plain screen (one device pixel a pixel) and looked at blown up, in color on both grounds and in one ink. <code>check.mjs</code> measures each drawing's box and its centre of mass, and how much two drawings of a set overlap at 14 px; the nearest pairs are listed under each direction. It also compares each icon with the heart and the brain that stand beside it.</p>
<h3>What this page can't show</h3><p>Foundry itself: the cards, chips and buttons here are redrawn with the system's class names and the values of <code>tokens.css</code>, so spacing can differ by a pixel. It does not show the HUD, the roll dialog, the chat log at its real width, a browser zoom other than 100%, or the printed book.</p>
<h3>Files</h3><p><code>set-a.mjs</code> to <code>set-e.mjs</code> hold the drawings (viewBox and paths), <code>lib.mjs</code> the helpers, <code>today.mjs</code> today's glyphs. <code>node check.mjs &amp;&amp; node build.mjs</code> rebuilds this page and <code>compare.jpg</code>.</p></section>
</main></body></html>`;
fs.writeFileSync(`${HERE}index.html`, html);
console.log("index.html", (html.length / 1024).toFixed(0), "KB");
if (!process.argv.includes("--no-shots")) {
  const p2 = await br.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  const errs = []; p2.on("pageerror", e => errs.push(e.message)); p2.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
  await p2.goto(`file://${HERE}index.html`); await p2.waitForTimeout(400);
  await p2.locator("#compare .pair").screenshot({ path: `${HERE}compare.jpg`, type: "jpeg", quality: 88 });
  const wide = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await p2.setViewportSize({ width: 380, height: 800 });
  const narrow = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  console.log("compare.jpg written;", errs.length ? "ERRORS " + errs.join(" | ") : "no page error;", "scrolls sideways at 1280:", wide, "at 380:", narrow);
}
await br.close();
