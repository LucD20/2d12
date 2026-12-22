// The Build tab's dividers: Today beside three options. `node build.mjs` writes index.html and standalone/index.html.
// The markup is the system's own (module/outline.mjs buildOutline and buildTabHtml, actioncard.mjs for the open card), from the pregens of
// tools/content.mjs: Tobin (the Scoundrel of Lucas's screenshot) and Ragde (the Kineticist). Nothing is written outside this folder.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
const here = path.dirname(fileURLToPath(import.meta.url)), SYS = path.resolve(here, "../../twod12");
const R = new URL("../../twod12/", import.meta.url).href;

// ---------- Foundry's names the modules ask for when loaded (as tools/preview-build.mjs) ----------
const enrichHTML = async t => String(t ?? "").replace(/@Template\[[^\]]*?\|label:([^|\]]*)[^\]]*\]/g, "$1")   /* the Place Area chip: its label as text */
  .replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, b, l) => l ?? b);
const F = class { constructor(...a) { this.a = a; } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F, ObjectField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML } } } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: {} };
globalThis.fromUuid = async () => null;
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined, isGM: false }, items: [], packs: [] };
globalThis.document = { createElement: () => ({ className: "", innerHTML: "" }) };
const C = await import(R + "tools/content.mjs");
const { TWOD12 } = await import(R + "module/config.mjs");
const OL = await import(R + "module/outline.mjs");
const { classTrack } = await import(R + "module/modifiers.mjs");
const { buildSoloCard } = await import(R + "module/actioncard.mjs");
((foundry.applications.ux ??= {}).TextEditor ??= {}).implementation = { enrichHTML };   // a module loaded above sets its own stub
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sg = n => (n >= 0 ? `+${n}` : `−${-n}`), L = TWOD12.attributes, SIZE = ["", "Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan"];

let seq = 0;
const asItem = d => ({ id: d._id ?? `i${++seq}`, name: d.name, type: d.type, img: d.img, flags: d.flags ?? {}, getFlag: (s, k) => d.flags?.[s]?.[k], toObject: () => JSON.parse(JSON.stringify(d)),
  system: { ...d.system, traits: new Set(d.system?.traits ?? []), versions: d.system?.versions ?? [] } });
function actorOf(name) {
  const j = C.pcs.find(p => p.name === name); if (!j) throw new Error(`no pregen ${name}`);
  const items = j.items.map(asItem), t = {}; for (const i of items) (t[i.type] ??= []).push(i);
  return { name: j.name, system: j.system, items, itemTypes: new Proxy(t, { get: (o, k) => o[k] ?? [] }) };
}
/** The Build tab's outline as pcsheet.mjs hands it to outline.mjs (the numbers counted as tools/preview-build.mjs counts them). */
async function outlineOf(a, { open = "", hover = "" } = {}) {
  const sp = a.itemTypes.folk[0], cls = a.itemTypes.class[0], s = a.system, lv = s.level, ssys = sp.system, csys = cls.system, levels = csys.levels ?? [];
  const side = s.healthHigh === "resolve", hi = Math.max(ssys.vigor, ssys.resolve), lo = Math.min(ssys.vigor, ssys.resolve);
  const fb = ssys.pickHealth ? ((s.folkHigh || s.healthHigh) === "resolve" ? [lo, hi] : [hi, lo]) : [ssys.vigor, ssys.resolve];
  const t = classTrack({ high: csys.modHigh, low: csys.modLow, order: csys.modOrder, lead: csys.modPriority === "power" ? "power" : "weapon", stage: 0, cap: TWOD12.modCap });
  const folkAt = ssys.pickTwo ? [...(ssys.chosen ?? [])].map(k => `${L[k]} +1`) : Object.entries(ssys.attributes ?? {}).filter(([, v]) => v).map(([k, v]) => `${L[k]} ${sg(v)}`);
  const folk = { name: sp.name, at: folkAt.join(", "), st: [["Vigor", sg(fb[0]), "v"], ["Resolve", sg(fb[1]), "r"], ["Speed", String(ssys.speed)], ["Reach", String(ssys.reach)], ["Size", SIZE[ssys.size ?? 3]], ["Steady", String(Number(ssys.steadiness) || 0)]] };
  const cl = { name: cls.name, at: (csys.chosenAttrs ?? []).map(k => `${L[k]} +1`).join(", "), st: [["Vigor", String(side ? csys.healthLow : csys.healthHigh), "v"], ["Resolve", String(side ? csys.healthHigh : csys.healthLow), "r"],
    ["Arms", sg(t.weapon)], ["Power", sg(t.power)], ["Rally", String(csys.rallyMod ?? 0)], ["Armor", TWOD12.armorTrainings[csys.armorTraining] ?? "—"]] };
  const fl = i => i.flags?.twod12 ?? {};
  const cards = a.items.filter(i => ["action", "feature", "talent"].includes(i.type) && !fl(i).basic && !fl(i).weaponId && (fl(i).classLevel || fl(i).grantedBy));
  const orow = it => { const f = it.type === "action" ? it.system.frequency : ""; return { id: it.id, name: it.name, img: it.img, fqKey: f || "none", fq: it.type === "action" && f && f !== "none" ? (TWOD12.frequencies[f] ?? "") : "", sub: it.type === "talent" && it.system.group === "skill" ? (it.system.theme ?? "") : "" }; };
  const outline = OL.buildOutline({ level: lv, levels, picks: cls.getFlag("twod12", "classPicks") ?? {}, folk, cls: cl, emptySlots: [], items: cards.map(i => ({ id: i.id, type: i.type, flags: fl(i), row: orow(i) })) });
  const openIt = cards.find(i => i.name === open), hovIt = cards.find(i => i.name === hover);
  let html = OL.buildTabHtml({ ...outline, other: [], next: [], fold: {} }, { open: new Set(openIt ? [openIt.id] : []), edit: false });
  if (openIt) html = html.replace(new RegExp(`(data-item-id="${openIt.id}"[\\s\\S]*?<div class="ar-card[^"]*"[^>]*>)`), `$1${await buildSoloCard(openIt)}`);
  if (hovIt) html = html.replace(new RegExp(`(data-item-id="${hovIt.id}"><div class="ol-ln)`), "$1 is-hover");
  return html;
}
const OPTS = [
  { k: "today", n: "Today", cap: "32 px pictures, no lines; a row every 39 px." },
  { k: "a", n: "A", cap: "A hairline between every row and under the stats; 24 px pictures." },
  { k: "b", n: "B", cap: "Lines between groups only: under the stats and above each section; rows bare, 22 px pictures." },
  { k: "c", n: "C", cap: "Hairlines between rows and a 2 px rule above each section; 26 px pictures." }
];
const CASES = [
  { id: "tobin", h: "Tobin, level 1 Scoundrel (the screenshot)", p: "The sheet of the screenshot at 521 px.", html: await outlineOf(actorOf("Tobin (level 1)")) },
  { id: "ragde", h: "Ragde, level 1 Kineticist (denser)", p: "Gates, then Earth and Fire, then their spells. Fault Line is open with its card; the pointer is on Heat Haze.", html: await outlineOf(actorOf("Ragde (level 1)"), { open: "Fault Line", hover: "Heat Haze" }) }
];
const sheet = (k, html) => `<div class="application sheet twod12 twod12-actor${k === "today" ? "" : ` bd bd-${k}`}"><section class="window-content"><div class="twod12 sheet pcs ps2"><div class="tab active" data-tab="build"><div class="ps-stack">${html}</div></div></div></section></div>`;
const fig = (c, o) => `<figure class="opt" id="${c.id}-${o.k}" data-opt="${o.k}"><figcaption><b>${o.n}</b> <span>${esc(o.cap)}</span> <span class="px"></span></figcaption>${sheet(o.k, c.html)}</figure>`;
const BODY = `<header class="top"><h1>Build tab: dividers and picture size</h1>
<p>A mockup. Only the lines, the picture's size and the row's height change; the order, headings, columns, text and colors are the system's own. The pictures are the cards' real icons. The Edit and Remove links of a hovered row are left out (their icon font is Foundry's).</p>
<div class="ctl"><span>Theme</span><button type="button" data-set="theme" data-v="dark" aria-pressed="true">Dark</button><button type="button" data-set="theme" data-v="light" aria-pressed="false">Light</button>
<i></i><span>Pictures</span><button type="button" data-set="pic" data-v="" aria-pressed="true">Each option's own</button><button type="button" data-set="pic" data-v="20" aria-pressed="false">20</button><button type="button" data-set="pic" data-v="22" aria-pressed="false">22</button><button type="button" data-set="pic" data-v="24" aria-pressed="false">24</button><button type="button" data-set="pic" data-v="26" aria-pressed="false">26</button></div></header>
${CASES.map(c => `<section class="case" id="${c.id}"><h2>${esc(c.h)}</h2><p>${esc(c.p)}</p><div class="row">${OPTS.map(o => fig(c, o)).join("")}</div></section>`).join("\n")}`;
const SCRIPT = `<script>
(() => {
  const q = new URLSearchParams(location.search), st = { theme: q.get("theme") === "light" ? "light" : "dark", pic: ["20", "22", "24", "26"].includes(q.get("pic")) ? q.get("pic") : "" };
  const px = () => { for (const f of document.querySelectorAll("figure.opt")) { const ol = f.querySelector(".ol"), t = document.getElementById(f.id.replace(/-[a-z]+$/, "-today")).querySelector(".ol"); if (!ol || !t) continue;
    const h = Math.round(ol.getBoundingClientRect().height), h0 = Math.round(t.getBoundingClientRect().height); f.querySelector(".px").textContent = f.dataset.opt === "today" ? h + " px tall" : h + " px tall, " + Math.round((1 - h / h0) * 100) + "% shorter"; } };
  const draw = () => { document.documentElement.className = "twod12-type theme-" + st.theme; document.body.className = "theme-" + st.theme; if (st.pic) document.body.dataset.pic = st.pic; else delete document.body.dataset.pic;
    for (const a of document.querySelectorAll(".application")) { a.classList.remove("theme-dark", "theme-light"); a.classList.add("theme-" + st.theme); }
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(st[b.dataset.set] === b.dataset.v)); px(); };
  document.addEventListener("click", ev => { const b = ev.target.closest("[data-set]"); if (b) { st[b.dataset.set] = b.dataset.v; draw(); return; }
    const h = ev.target.closest("[data-action=toggleFold]"); if (h) { const open = h.getAttribute("aria-expanded") !== "true"; h.setAttribute("aria-expanded", String(open)); const g = (h.closest(".lv-h") ?? h).nextElementSibling; if (g) g.hidden = !open; px(); } });
  addEventListener("resize", px); draw(); document.fonts?.ready.then(px);
})();
</script>`;
const page = head => `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Build tab dividers (mockup)</title>
<meta name="claude:search" content="Mockup of a tabletop RPG character sheet's Build tab: today's layout beside three options for divider lines and smaller pictures, in dark and light.">
${head}
</head>
<body class="theme-dark">
${BODY}
${SCRIPT}
</body>
</html>
`;
const STYLES = JSON.parse(fs.readFileSync(path.join(SYS, "system.json"), "utf8")).styles;
const fix = h => h.replaceAll("systems/twod12/", "../../twod12/");
fs.writeFileSync(path.join(here, "index.html"), page(STYLES.map(c => `<link rel="stylesheet" href="../../twod12/${c}">`).join("\n") + `\n<link rel="stylesheet" href="bd.css">\n<link rel="stylesheet" href="page.css">`).replace(BODY, fix(BODY)));

// ---------- the self-contained copy: CSS, two font faces and the pictures inlined ----------
const FONTS = { "source-sans-3.woff2": null, "source-sans-3-italic.woff2": null, "source-serif-4.woff2": null };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bd-fonts-"));
for (const f of Object.keys(FONTS)) {
  const src = path.join(SYS, "fonts", f), out = path.join(tmp, f);
  try { execFileSync("python3", ["-m", "fontTools.subset", src, `--output-file=${out}`, "--flavor=woff2", "--unicodes=U+0020-007E,U+00A0-00FF,U+2010-2026,U+2212,U+25B6-25B8", "--layout-features=kern,liga,lnum,tnum,smcp,c2sc"], { stdio: "pipe" }); FONTS[f] = fs.readFileSync(out); }
  catch (e) { console.log("fontTools not used for", f, "(the whole face is inlined)"); FONTS[f] = fs.readFileSync(src); }
}
fs.rmSync(tmp, { recursive: true, force: true });
let sys = STYLES.map(c => fs.readFileSync(path.join(SYS, c), "utf8")).join("\n");
sys = sys.replace(/@font-face\s*\{[^}]*\}/g, m => { const f = m.match(/fonts\/([^"')]+)/)?.[1]; return FONTS[f] ? m.replace(/url\([^)]*\)/, `url(data:font/woff2;base64,${FONTS[f].toString("base64")})`) : ""; });
sys = sys.replace(/url\(\s*["']?\.\.\/icons\/[^)]*\)/g, "none");   // the area marks of a card's range: not on these pages
const own = fs.readFileSync(path.join(here, "bd.css"), "utf8") + "\n" + fs.readFileSync(path.join(here, "page.css"), "utf8");
if (/url\(\s*["']?(?!data:)/.test(own + sys)) throw new Error("a url() of the CSS is not inlined");
const pics = new Map();
const inlined = BODY.replace(/src="systems\/twod12\/([^"]+)"/g, (m, f) => { if (!pics.has(f)) pics.set(f, `data:image/svg+xml;base64,${fs.readFileSync(path.join(SYS, f)).toString("base64")}`); return `src="${pics.get(f)}"`; });
if (/src="(?!data:)/.test(inlined)) throw new Error("a picture is not inlined: " + inlined.match(/src="(?!data:)[^"]*"/)[0]);
fs.mkdirSync(path.join(here, "standalone"), { recursive: true });
const alone = page(`<style>${sys}\n${own}</style>`).replace(BODY, inlined);
fs.writeFileSync(path.join(here, "standalone", "index.html"), alone);
console.log("built: index.html, standalone/index.html", Math.round(alone.length / 1024) + " KB;", pics.size, "pictures");
