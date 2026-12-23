// Builds round 4: index.html (one file, SVG only) and compare.jpg (the four redrawn icons with round 3's, both grounds). Mockup only.   node build.mjs [SHOTDIR]
import fs from "node:fs";
import { createRequire } from "node:module";
import H, { OLD, PICK, GROUPS, ORDER, label } from "./set-h.mjs";
import { TYPES, DARK, INK } from "../lib.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = new URL(".", import.meta.url).pathname, NAME = Object.fromEntries(TYPES);
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${["V", "R", ...ORDER].map(k => `<symbol id="g-${k}" viewBox="0 0 24 24">${OLD[k]}</symbol>`).join("")}${Object.entries(H.icons).map(([k, v]) => `<symbol id="h-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("")}</svg>`;
const u = id => `<svg class="di" viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const set = k => PICK[k] ? `h-${PICK[k]}` : `g-${k}`;   // the set of 14: round 3's, with the four picks
const col = k => `--sc-d:${DARK[k]};--sc-l:${INK[k]}`;
const both = inner => `<div class="pair">${[["dark", "On the dark ground"], ["light", "On the light ground"]].map(([t, l]) => `<div class="ground theme-${t}"><p class="gl">${l}</p>${inner}</div>`).join("")}</div>`;
const sz = (n, inner) => `<span class="z" style="font-size:${n}px">${inner}</span>`;
const fig = (id, name, lab, note, cls, brain) => `<figure class="${cls}"><span class="z" style="font-size:64px">${u(id)}</span><figcaption><b>${lab}</b><br><span>${note}</span></figcaption><span class="small">${[24, 18, 14].map(n => sz(n, u(id))).join("")}</span>${brain ? `<span class="withheart">${u("g-V")}${u(id)}</span>` : ""}</figure>`;
const group = ([k, title, ks, pre]) => `<h3>${title}</h3>${both(`<div class="vers">${fig(`g-${k}`, title, "Round 3", k === "Bl" ? "as it was" : "the one to replace", "old", k === "R")}${ks.map(v => fig(`h-${v}`, title, label(v), H.meta[v].note, PICK[k] === v && ks.length > 1 ? "pick" : "", k === "R")).join("")}</div>`)}`;
const inUse = () => { const P = p => u(p === "brain" ? set("R") : "g-V"), V = P("heart"), R = P("brain");
  const d = k => `<span class="dtype" style="${col(k)}">${u(set(k))} ${NAME[k]}</span>`;
  const card = (name, ap, lines) => `<div class="acard"><div class="ch"><b>${name}</b><span class="ap">${ap} AP</span></div>${lines.map((l, i) => `<div class="tl"><span class="tk">Tier ${i + 1}</span><span class="tv">${l}</span></div>`).join("")}</div>`;
  const chip = (kind, k, n = "") => `<span class="ps-dl ${kind}" style="${col(k)}">${u(set(k))}${NAME[k]}${n ? " " + n : ""}</span>`;
  const btn = (k, i) => `<span class="dbtn">${P(i % 3 === 2 ? "brain" : "heart")}<span class="dtic">${u(set(k))}</span>${["1d6", "2d6", "1d8", "2d6!"][i % 4]}</span>`;
  return `<div class="use" style="--ic:18px">
  <div class="cards">${card("Thunderous Blow", 2, [`${V} 1[W] + [Mod] ${d("Bl")}`, `${V} 2[W] + [Mod] ${d("Bl")}, ${V} 1d6 ${d("Th")}`, `${V} 3[W] + [Mod] ${d("Bl")}, ${R} 2d6! ${d("Th")}`])}${card("Force Lance", 1, [`${V} 1d6 ${d("Fo")}`, `${V} 2d6 ${d("Fo")}, ${R} 1d6 ${d("Ps")}`, `${V} 2d6! ${d("Fo")}, ${R} 1d6 ${d("Ps")}`])}</div>
  <div class="rw"><span class="k">Immunity</span><span>${chip("immune", "Th")}</span><span class="k">Resistance</span><span>${chip("resist", "Fo", 2)}${chip("resist", "Bl", 2)}${chip("resist", "Co", 3)}${chip("resist", "El", 2)}</span><span class="k">Weakness</span><span>${chip("weak", "Th", 3)}${chip("weak", "Ps", 3)}${chip("weak", "Un", 2)}</span></div>
  <div class="words">${ORDER.map(d).join(" ")}</div><div class="btns">${ORDER.map(btn).join("")}</div></div>`; };
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>2d12: damage type icons, round 4 (Thunder, Force, the brain, the maul)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:opsz,wght@8..60,600&display=swap" rel="stylesheet">
<style>${["../page.css", "../round-2/page.css", "../round-3/page.css", "page.css"].map(f => fs.readFileSync(HERE + f, "utf8")).join("")}</style></head><body>${sprite}<main>
<header><h1>Damage type icons, round 4</h1>
<p>2026-12-22, mockup only. Four icons are redrawn after Lucas's notes on round 3: Thunder (the drum was the wrong subject), Force (a fist made no sense), the brain (dull for a health pool) and the maul (lost on the dark ground). The other ten are round 3's, untouched.</p>
<nav><a href="#redo">The four</a><a href="#set">The set of 14</a><a href="#use">In use</a><a href="#notes">Notes</a></nav></header>
<section id="redo"><h2>The four, redrawn</h2><p class="idea">Round 3's icon first, then the new versions: 64 px, then 24, 18 and 14 px. Each brain is also shown beside the heart at 18 px.</p>${GROUPS.map(group).join("")}</section>
<section id="set"><h2>The set of 14, with the picks</h2><p class="idea">24 px, then 18 px. Heart, brain, then the 12 types in order.</p>${both([24, 18].map(n => `<div class="setrow" style="font-size:${n}px">${["V", "R", ...ORDER].map(k => u(set(k))).join("")}</div>`).join(""))}</section>
<section id="use"><h2>In use, 18 px</h2>${both(inUse())}</section>
<section id="notes"><h2>Notes</h2>
<h3>What a stranger would call each, at 18 px with no label</h3>
<p><b>Thunder.</b> H11a: a storm cloud with something bursting under it (the pick: the cloud says storm, the burst says the clap, and there is no bolt). H11b: a bell. H11c: a gong in a frame, or a framed picture at 14 px. H11d: a blue burst, which could be ice.</p>
<p><b>Force.</b> H6a: a purple orb breaking the ring around it (the pick). H6b: a cracked purple pane, or a purple book. H6c: a purple arrowhead hitting stone blocks. A fourth, a column pressing the ground down, was dropped: it read as a block on a stand.</p>
<p><b>The brain.</b> HRc: a blue brain (the pick: the two halves and the cleft say brain at once, and royal blue is the furthest from Force's violet). HRa and HRb: a brain, or a blue bush, since the stem can pass for a trunk.</p>
<p><b>The maul.</b> A hammer. The stone, the iron and the haft are each one step lighter and the lit edge is wider; the drawing is the same.</p>
<h3>Weakest</h3><p>Thunder is still the hardest: sound has no shape, and each version borrows one (a cloud, a bell, a gong, a burst). H11d sits too near Cold. The brain's royal blue and Thunder's storm blue are neighbors; Thunder is now greyer and darker to keep them apart. The orb's broken ring thins to a few grey marks at 14 px.</p>
<h3>Files</h3><p><code>set-h.mjs</code> holds the new drawings and the picks (<code>PICK</code>); <code>node build.mjs</code> rebuilds this page and <code>compare.jpg</code>.</p></section>
</main></body></html>`;
fs.writeFileSync(`${HERE}index.html`, html);
const br = await chromium.launch(), p2 = await br.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const errs = []; p2.on("pageerror", e => errs.push(e.message));
await p2.goto(`file://${HERE}index.html`); await p2.waitForTimeout(500);
await p2.locator("#redo").screenshot({ path: `${HERE}compare.jpg`, type: "jpeg", quality: 88 });
const wide = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
await p2.setViewportSize({ width: 380, height: 800 });
const narrow = await p2.evaluate(() => [...document.querySelectorAll("main *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 4).map(e => e.className || e.tagName));
console.log("index.html", (html.length / 1024).toFixed(0), "KB;", errs.length ? "ERRORS " + errs.join(" | ") : "no page error;", "sideways at 1280:", wide, "wide at 380:", narrow);
const out = process.argv[2];
if (out) { const p = await br.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }); await p.goto(`file://${HERE}index.html`); await p.waitForTimeout(400); await p.locator("main").screenshot({ path: `${out}/r4-1x.png` }); }
await br.close();
