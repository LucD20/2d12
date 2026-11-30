// The Situational tab's review page. node build.mjs  (in foundry/mockups/sit-review/)
// "Today" columns come unchanged from replica/build.mjs (the system's own functions and stylesheets);
// a variant is the same markup with one class of variants.css and, where its caption says so, an edit.
// Writes index.html (self-contained: the system's stylesheets and Source Sans 3 are inlined). Nothing under foundry/twod12 is changed.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import content from "./content.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ST = join(HERE, "../../twod12/styles/");
const FONTS = join(HERE, "../../../book/rules-assets/");
const tmp = join(mkdtempSync(join(tmpdir(), "sit-")), "rep.html");
execFileSync("node", [join(HERE, "replica/build.mjs"), tmp], { cwd: join(HERE, "replica") });
const rep = readFileSync(tmp, "utf8");

// ---- the replica's states: id -> the right column's HTML (.h3-side)
const S = {};
for (const m of rep.matchAll(/<section class="st" data-id="([^"]+)"[\s\S]*?<div class="hb-mid"><\/div>([\s\S]*?)<div class="h3-hot"><\/div>/g)) S[m[1]] = m[2];

// ---- helpers handed to content.mjs
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const H = {
  S,
  st(id) { if (!S[id]) throw new Error(`no state ${id}`); return S[id]; },
  // an exact replace that fails loudly
  rep(html, a, b) { if (!html.includes(a)) throw new Error(`edit not found: ${a.slice(0, 90)}`); return html.replace(a, b); },
  repAll(html, a, b) { if (!html.includes(a)) throw new Error(`edit not found: ${a.slice(0, 90)}`); return html.split(a).join(b); },
  // the three parts of a state's pane
  ask(id) { const m = H.st(id).match(/<div class="hb-ask">([\s\S]*?)<\/div><div class="h3-sit-urg">/); return m ? m[1] : ""; },
  urg(id) { const m = H.st(id).match(/<div class="h3-sit-urg">([\s\S]*?)<\/div>(?:<div class="h3-sit-avail">|<\/div><\/div><div class="h3-pane h3-p-tgt">)/); return m ? m[1] : ""; },
  avail(id) { const m = H.st(id).match(/<div class="h3-sit-avail">([\s\S]*?)<\/div><\/div><\/div><div class="h3-pane h3-p-tgt">/); return m ? m[1] : ""; },
  // a column put together from parts (the same structure hudview.mjs rightHtml writes)
  col({ ask = "", urg = "", avail = "", n = 1, udot = true, tab = "Situational", inner = null }) {
    return `<div class="h3-side has-sit has-any${udot ? " has-urg" : ""}" data-rtab="sit"><div class="h3-rtabs" role="tablist"><button type="button" class="h3-rt h3-rt-sit" role="tab" aria-selected="true"><i class="h3-udot" aria-hidden="true"></i>${tab}<span class="h3-rcnt">${n}</span></button><button type="button" class="h3-rt h3-rt-tgt" role="tab" aria-selected="false">Target<span class="h3-rcnt"></span></button></div><div class="h3-pane h3-p-sit"><div class="h3-sit on${udot ? " urg" : ""}">${inner ?? `<div class="hb-ask">${ask}</div><div class="h3-sit-urg">${urg}</div>${avail ? `<div class="h3-sit-avail">${avail}</div>` : ""}`}</div></div><div class="h3-pane h3-p-tgt"></div><div class="h3-pane h3-p-empty"><span class="h3-empty-msg">No target or active situational effects</span></div></div>`;
  },
  tab(html, label) { return H.rep(html, "</i>Situational<span", `</i>${label}<span`); },
  // one drawn column: html (a state's or an edited one), the variant classes, a small note under it
  mk(html, cls = "", note = "") {
    return `<div class="mkw"><div class="mk ${cls}"><div class="hudpos"><div id="twod12-hud" class="twod12-hud twod12-type floating is-bar with-hot hot-in-bar"><div class="hud-main"><div class="hb-bar-wrap h3-wrap"><div class="h3-id"></div><div class="hb-mid"></div>${html}<div class="h3-hot"></div></div></div><div class="hud-ask"></div></div></div></div>${note ? `<div class="mkn">${note}</div>` : ""}</div>`;
  },
  img: n => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='64' height='64' fill='#6b5a44'/><circle cx='32' cy='24' r='12' fill='#c9b48a'/><rect x='14' y='40' width='36' height='22' rx='8' fill='#c9b48a'/><text x='32' y='30' font-size='14' text-anchor='middle' fill='#2a2017'>${n}</text></svg>`)}`
};

// ---- variants.css: ".cls rest { decl }" becomes ".mk.cls .twod12-hud .h3-side rest { decl !important }" (it must beat the system's own !important rules)
const vsrc = readFileSync(join(HERE, "variants.css"), "utf8");
const [vrules, vraw = ""] = vsrc.split("/* ==RAW== */");
const vcss = vrules.replace(/\/\*[\s\S]*?\*\//g, "").replace(/([^{}]+)\{([^}]*)\}/g, (m, sel, decl) => {
  const sels = sel.split(",").map(s => s.trim()).filter(Boolean).map(s => {
    const k = s.match(/^((?:\.[\w-]+)+)\s+(.*)$/); if (!k) throw new Error(`variants.css: ${s}`);
    return `.mk${k[1]} .twod12-hud .h3-side ${k[2]}`;
  });
  const d = decl.split(";").map(x => x.trim()).filter(Boolean).map(x => `${x} !important`).join("; ");
  return `${sels.join(",\n")} { ${d}; }\n`;
}) + vraw;

// ---- the page
const { title, intro, sections, counts } = content(H);
const sysCss = ["system.css", "theme.css", "tokens.css", "primitives.css", "cards-chat.css", "stack.css", "items-dialogs.css", "actor-sheets.css", "hud.css", "chrome.css", "overlays.css"]
  .map(f => `/* ${f} */\n${readFileSync(join(ST, f), "utf8").replace(/<\/style/gi, "<\\/style")}`).join("\n");
const font = f => readFileSync(join(FONTS, f)).toString("base64");
const nav = sections.map(s => `<a href="#${s.id}">${s.nav}</a>`).join(" ");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Situational Tab Review</title>
<style>@font-face { font-family: "Source Sans 3"; font-weight: 200 900; font-style: normal; src: url("data:font/woff2;base64,${font("source-sans-3.woff2")}") format("woff2"); }
@font-face { font-family: "Source Sans 3"; font-weight: 200 900; font-style: italic; src: url("data:font/woff2;base64,${font("source-sans-3-italic.woff2")}") format("woff2"); }</style>
<style>${sysCss}</style>
<style>/* harness only, as in the replica: Font Awesome is not available; an icon is a 1em box */
.mk .fa-solid { display: inline-block; width: 1em; height: 1em; background: currentColor; opacity: .35; vertical-align: -1px; }
${readFileSync(join(HERE, "page.css"), "utf8")}
${vcss}</style>
</head><body class="theme-dark pg">
<header class="pgh"><h1>${title}</h1>
<div class="ctl"><span>Theme</span><button type="button" data-theme="dark" class="on">Dark</button><button type="button" data-theme="light">Light</button>
<span>Variants at</span><button type="button" data-z="1" class="on">1x (real size)</button><button type="button" data-z="2">2x</button></div>
${intro}
<nav class="pgn">${nav}</nav></header>
${sections.map(s => `<section class="sec" id="${s.id}"><h2>${s.title}</h2>${s.body}</section>`).join("\n")}
<footer class="pgf">${counts}</footer>
<script>
for (const b of document.querySelectorAll(".ctl button")) b.addEventListener("click", () => {
  if (b.dataset.theme) { document.body.classList.toggle("theme-dark", b.dataset.theme === "dark"); document.body.classList.toggle("theme-light", b.dataset.theme === "light"); }
  if (b.dataset.z) document.body.classList.toggle("z2", b.dataset.z === "2");
  const k = b.dataset.theme ? "theme" : "z";
  for (const o of document.querySelectorAll(".ctl button[data-" + k + "]")) o.classList.toggle("on", o === b);
});
const q = new URLSearchParams(location.search);
if (q.get("theme") === "light") document.querySelector('[data-theme="light"]').click();
if (q.get("z") === "2") document.querySelector('[data-z="2"]').click();
for (const b of document.querySelectorAll(".mk button, .mk a")) b.addEventListener("click", e => e.preventDefault());
</script></body></html>`;
writeFileSync(join(HERE, "index.html"), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB · ${counts.replace(/<[^>]+>/g, "")}`);
