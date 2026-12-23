// Icon sheets to review (a mockup: nothing here is in the system until Lucas picks). Builds index.html and standalone/index.html.
//   node foundry/mockups/icon-sheets/build.mjs        then  node foundry/mockups/icon-sheets/shoot.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REF, S0, S1, S2, S3, iconSvg, BEFORE, fitted } from "./lib.mjs";   // lib.mjs adds the new materials to MATS
const here = path.dirname(fileURLToPath(import.meta.url)), SYS = path.join(here, "../../twod12");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const uri = svg => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const img = (svg, px, alt = "") => `<img src="${uri(svg)}" width="${px}" height="${px}" alt="${esc(alt)}">`;
const cap = s => s.replace(/(^|-)([a-z])/g, (m, a, b) => (a ? "-" : "") + b.toUpperCase());
let n = 0;
export const LIST = [];   // every numbered icon: { n, sheet, name, svg }
export const FINAL = {};  // name -> the art as it is drawn (with its fit), written to art-final.json for the merge
const isNew = (name, art) => { const b = BEFORE[name]; return !b || b[2] !== art[2] || b[0] !== art[0] || b[1] !== art[1]; };   // redrawn since round 1 (a move by fit.json alone is not marked)
const mark = (name, art) => isNew(name, art) ? ` <i class="nw">new</i>` : "";
const cell = (sheet, name, art) => { const fin = FINAL[name] = fitted(name, art), svg = iconSvg(fin); LIST.push({ n: ++n, sheet, name, svg, isNew: isNew(name, art) }); return `<figure class="ic" data-n="${n}">${img(svg, 96, name)}${img(svg, 32)}<figcaption><b>${n}</b>${mark(name, art)} ${esc(name)}</figcaption></figure>`; };
const groups = (sheet, S) => S.GROUPS.map(([g, names]) => `<h3>${esc(g)}</h3><div class="grid">${names.map(x => { if (!S.ART[x]) throw new Error("no art: " + x); return cell(sheet, x, S.ART[x]); }).join("")}</div>`).join("");
for (const S of [S1, S2, S3]) { const listed = new Set(S.GROUPS.flatMap(g => g[1])); for (const k of Object.keys(S.ART)) if (!listed.has(k)) throw new Error("art in no group: " + k); }
const G1 = groups(1, S1), G2 = groups(2, S2);   // numbered in the sheets' order
const ref = `<h3>The 23 already in the system, for comparison</h3><div class="ref">${Object.entries(REF).map(([k, a]) => `<span title="${esc(k)}">${img(iconSvg(a), 32, k)}</span>`).join("")}</div>`;
// the first 23 that changed (redrawn in art-0.mjs, or moved by fit.json): old beside new, numbered 1b, 2b... by their place in the row above
export const REDRAWN = [];
const redo = `<h3>Redrawn from the first 23</h3><div class="grid rd">${Object.keys(REF).map((k, i) => { const fin = fitted(k, S0.ART[k] ?? REF[k]); if (fin[2] === REF[k][2]) return ""; FINAL[k] = fin; const id = `${i + 1}b`, svg = iconSvg(fin), old = iconSvg(REF[k]); REDRAWN.push({ id, name: k, svg, old });
  return `<figure class="ic rd" data-n="${id}">${img(old, 96, k + ", before")}${img(svg, 96, k)}${img(svg, 32)}<figcaption><b>${id}</b>${k in S0.ART ? ` <i class="nw">new</i>` : ""} ${esc(k)}</figcaption></figure>`; }).join("")}</div><p class="k">Left as it is in the system, right redrawn.</p>`;
// sheet 3: painted beside today's line icon (the token set: the line on its dark plate), at 64, 32 and 20 px
const line = id => fs.readFileSync(path.join(SYS, "icons/conditions/token", `${id}.svg`), "utf8");
const cond = (id, raw) => { const art = FINAL[id] = fitted(id, raw), svg = iconSvg(art), name = cap(id); LIST.push({ n: ++n, sheet: 3, name: id, svg, isNew: isNew(id, raw) });
  return `<figure class="cd" data-n="${n}"><div class="row"><span>${[64, 32, 20].map(p => img(svg, p, p === 64 ? name : "")).join("")}</span><span class="old">${[64, 32, 20].map(p => img(line(id), p)).join("")}</span></div><figcaption><b>${n}</b>${mark(id, raw)} ${esc(name)}</figcaption></figure>`; };
const s3 = S3.GROUPS.map(([g, ids]) => `<h3>${esc(g)}</h3><div class="grid cds">${ids.map(id => { if (!S3.ART[id]) throw new Error("no art: " + id); return cond(id, S3.ART[id]); }).join("")}</div>`).join("");
// a token with five conditions at the size the map draws them (module/tokenfx.mjs effectSlots: 25 px on a 100 px token, four down the left, then the right)
const TOKENS = [["bloodied", "prone", "slowed", "dazed", "lingering"], ["grabbed", "blinded", "vulnerable", "riled", "empowered"], ["hidden", "pressed", "winded", "strained", "quickened"], ["dying", "immobilized", "obscured", "daunted", "staggered"]];
const token = (ids, painted) => `<div class="tk">${ids.map((id, i) => `<img src="${uri(painted ? iconSvg(fitted(id, S3.ART[id])) : line(id))}" width="25" height="25" alt="" style="left:${i < 4 ? 0 : 75}px;top:${(i % 4) * 25}px">`).join("")}</div>`;
const strip = `<h3>On a token, at the map's size (25 px on a 100 px token)</h3><div class="tks">${TOKENS.map(t => `<figure><div class="pair">${token(t, true)}${token(t, false)}</div><figcaption>${t.map(cap).join(", ")}</figcaption></figure>`).join("")}</div><p class="k">Left painted, right today's line.</p>`;
const dir = fs.readdirSync(path.join(SYS, "icons/conditions")).filter(f => f.endsWith(".svg")).map(f => f.slice(0, -4));
for (const id of dir) if (!S3.ART[id]) throw new Error("a condition has no art: " + id);

const body = `<header class="mk"><b>Icon sheets</b><span>to review, nothing is applied</span><nav><a href="#s1">1 Party 1 and the folk</a><a href="#s2">2 Other classes and Talents</a><a href="#s3">3 Conditions</a><button type="button" id="theme">Light</button></nav></header>
<section id="s1"><h2>Sheet 1. Party 1 and the folk</h2><p>Each picture at 96 and 32 px; say a number to have one redrawn.</p>${ref}${redo}${G1}</section>
<section id="s2"><h2>Sheet 2. The other classes and the Talents</h2><p>Each picture at 96 and 32 px.</p>${G2}</section>
<section id="s3"><h2>Sheet 3. The conditions, painted beside today's line</h2><p>Each at 64, 32 and 20 px: painted, then today's.</p>${strip}${s3}</section>`;
const script = `<script>(() => { const h = document.documentElement, b = document.getElementById("theme"), q = new URLSearchParams(location.search);
const set = t => { h.classList.toggle("theme-light", t === "light"); h.classList.toggle("theme-dark", t !== "light"); b.textContent = t === "light" ? "Dark" : "Light"; };
set(q.get("theme") === "light" ? "light" : "dark"); b.addEventListener("click", () => set(h.classList.contains("theme-light") ? "dark" : "light")); })();</script>`;
const page = css => `<!doctype html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Icon sheets (to review)</title>
<meta name="claude:search" content="Three review sheets of painted square icons for a tabletop RPG system: class features, spells, folk features and Talents at 96 and 32 px, and 32 conditions painted beside their line icons, with a token strip. Dark by default with a Light switch.">
${css}
</head>
<body>
${body}
${script}
</body>
</html>
`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.join(here, "index.html"), page(`<link rel="stylesheet" href="../../twod12/styles/tokens.css">\n<link rel="stylesheet" href="sheets.css">`));
  const font = fs.readFileSync(path.join(SYS, "fonts/source-sans-3.woff2")).toString("base64"), serif = fs.readFileSync(path.join(SYS, "fonts/source-serif-4.woff2")).toString("base64");
  const own = fs.readFileSync(path.join(here, "sheets.css"), "utf8").replace(/url\("\.\.\/\.\.\/twod12\/fonts\/source-sans-3\.woff2"\)/, `url(data:font/woff2;base64,${font})`).replace(/url\("\.\.\/\.\.\/twod12\/fonts\/source-serif-4\.woff2"\)/, `url(data:font/woff2;base64,${serif})`);
  const sys = fs.readFileSync(path.join(SYS, "styles/tokens.css"), "utf8");
  if (/url\(\s*["']?(?!data:)/.test(own + sys)) throw new Error("a url() of the CSS is not inlined");
  fs.mkdirSync(path.join(here, "standalone"), { recursive: true });
  const alone = page(`<style>${sys}\n${own}</style>`);
  fs.writeFileSync(path.join(here, "standalone/index.html"), alone);
  fs.writeFileSync(path.join(here, "art-final.json"), JSON.stringify(FINAL, null, 0).replace(/\],"/g, '],\n"'));
  console.log(`built: ${LIST.length} icons, index.html, standalone/index.html ${Math.round(alone.length / 1024)} KB`);
}
