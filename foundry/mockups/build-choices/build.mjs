// Builds the build-choices mockup: index.html (reads ../../twod12/styles) and standalone/index.html (the CSS and three font faces inlined).
// Mockup only: nothing here is loaded by the system.
//   node foundry/mockups/build-choices/build.mjs [--styles <a twod12 folder>]
// The cards are the book's (book/cards/stage0/*.json); the Kineticist's rule is book/rules-src/20-kineticist.md, the Human's 11-folk.md;
// Ragde and Aveline are the pregens (foundry/twod12/tools/party1-playtest.mjs, tools/content.mjs). The page is drawn by app.js from DATA.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { picDefs, picId, hasPic } from "./icons.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const argS = process.argv.indexOf("--styles");
const SYS = argS > 0 ? path.resolve(process.argv[argS + 1]) : path.resolve(here, "../../twod12");
const CSS = ["tokens", "primitives", "items-dialogs"];
const cardsOf = f => JSON.parse(fs.readFileSync(path.join(root, `book/cards/stage0/${f}.json`), "utf8")).cards;
const ALL = ["kineticist", "paladin", "folk", "talents-party1", "skill-talents"].flatMap(cardsOf);
const find = n => ALL.find(c => c.name === n) ?? (() => { throw new Error("no card " + n); })();

// the damage types' colors are the system's (module/config.mjs subtypeColors / subtypeInk), set inline as the system does
const DT = { Ho: ["#e0a83a", "#8a5a08"], Fi: ["#ef6a3a", "#a63a17"], Bl: ["#b9a58c", "#5a4a36"] };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = s => esc(s)
  .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").replace(/\[\[([^\]]*)\]\]/g, "$1")
  .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
  .replace(/\[(V|R)\] ((?:\d+d\d+!?s?|\d+\[W\]|\[Mod\]|\d+|\+|\s)+?)(?=\s(?:(?:Ho|Fi|Bl)\b|\+ your)|[;.,]|$)/g, (m, p, x) => `<span class="pool-${p === "V" ? "b" : "m"}">[${p}] ${x}</span>`)
  .replace(/ (Ho|Fi|Bl)\b/g, (m, k) => ` <span class="dcode" style="--sc-d:${DT[k][0]};--sc-l:${DT[k][1]}">${k}</span>`);
const cap = s => s[0].toUpperCase() + s.slice(1);
const fqKey = c => ({ "At-will": "atwill", Round: "round", Turn: "turn", Encounter: "encounter", Daily: "daily" })[c.frequency] ?? "passive";
const costLine = c => c.frequency ? `${c.frequency} · ${c.cost}` : c.cost;

// ---------- the Action card's body in the system's own markup (.twod12.acard.d2.st), as the creation-window mockup draws it ----------
const line = l => {
  const t = /^Tier (\d)/.exec(l.label ?? "");
  const cls = t ? ` st-tier t${t[1]}` : l.label === "Critical" ? " st-tier crit" : "";
  return { tier: !!cls, html: `<div class="st-l${cls}">${l.label ? `<b>${esc(l.label)}</b>` : ""}<span>${fmt(l.text)}</span></div>` };
};
const lines = body => {   // consecutive Tier lines go into one ruled block, as the system draws them
  let out = "", open = false;
  for (const l of body ?? []) { const r = line(l); if (r.tier && !open) { out += `<div class="st-tiers">`; open = true; } if (!r.tier && open) { out += `</div>`; open = false; } out += r.html; }
  return out + (open ? "</div>" : "");
};
const grid = o => { const g = [["Distance", o.distance], ["Area", o.area], ["Target", o.target]].filter(x => x[1]).map(([k, v]) => `<span><b>${k}:</b> ${fmt(v)}</span>`).join(""); return g ? `<div class="st-grid">${g}</div>` : ""; };
const dots = a => a.map(esc).join(`<i class="st-dot">&middot;</i>`);
const card = c => {
  const skill = c.talent?.group === "skill";
  const tr = skill ? `<div class="st-traits">${dots(c.talent.theme.split(", "))}</div>` : (c.traits ?? []).length ? `${c.ranks ? `<div class="st-traits bc-ranks">${dots(c.ranks.split(" • "))}</div>` : ""}<div class="st-traits">${dots(c.traits.map(cap))}</div>` : "";
  const ranks = "";
  const blocks = (c.blocks ?? []).map(b => `<div class="st-b"><div class="st-bh"><span>${esc(b.heading)}</span></div>${(b.traits ?? []).length ? `<div class="st-traits">${dots(b.traits.map(cap))}</div>` : ""}${grid(b)}${lines(b.body)}</div>`).join("");
  const sq = skill ? "" : `<i class="ap-fq fq-${fqKey(c)}" aria-hidden="true"></i>`;
  return `<div class="twod12 acard d2 st"><div class="ap-title"><b>${esc(c.name)}</b><span class="ap-tcost">${sq}${esc(skill ? "Skill Talent" : costLine(c))}</span></div><div class="st-flavor">${esc(c.flavor)}</div>${tr}${ranks}${grid(c)}${lines(c.body)}${blocks}${lines(c.after)}</div>`;
};

// ---------- what the page draws ----------
const TALENTS = ["Weapon Infusion", "Hidden Ways", "Look at Me", "Strong Back", "Sworn Before the Gods"];   // Ragde's (a playtest Talent), then the four Skill Talents written
const NAMES = ["Channel Elements", "Elemental Blast", "Living Stone", "Heat Haze", "Fault Line", "Stonebind Grit", "Heat Shimmer", "Quick Study", "Push Through", "Never the Same Way Twice", ...TALENTS,
  "Judge", "Smite", "Sworn Blade", "Drawing Light", "Binding Light", "Shield of Faith", "Kindled Wrath", "Bulwark of Faith"];
const rows = {}, cards = {};
for (const n of NAMES) { const c = find(n); if (!hasPic(n)) throw new Error("no picture for " + n); rows[n] = { cost: c.cost, pic: picId(n), fq: c.frequency ?? "", fqKey: fqKey(c), sub: c.talent?.theme ?? "" }; cards[n] = card(c); }
const human = [[["Speed", "5"], ["Reach", "1"], ["Size", "Medium"], ["Steady", "0"]]];
const DATA = { rows, cards, talents: TALENTS,
  // book/rules-src/20-kineticist.md: "Dual Gate" and "Single Gate" in the book's words; the draft writes the Earth and Fire Gates only
  text: { dual: "two Gates.", single: "one Gate, and with it 1 more starting Surge, 1 rank higher in that Path for Overcast, and 2 uses an encounter of its Encounter ability.", unwritten: "Air and Water are not written yet" },
  gates: { earth: { name: "Earth", feature: "Living Stone", spells: ["Fault Line", "Stonebind Grit"] }, fire: { name: "Fire", feature: "Heat Haze", spells: ["Heat Shimmer"] } },
  folk: { name: "Human", lead: "The most varied of the folk: no two are built alike, and they are hard to wear down and harder to predict.", speed: 5, reach: 1, steady: 0, size: "Medium (3)", features: ["Quick Study", "Push Through", "Never the Same Way Twice"] },
  cls: { name: "Kineticist", lead: "You don't ask the elements for favors—you open the gate.", high: 30, low: 15, rally: 7, speedMod: 0, training: "Medium", magic: "your Gates: elemental Paths you open without their Schools",
    features: ["Channel Elements", "Elemental Blast"], quick: ["Fault Line", "Stonebind Grit", "Heat Shimmer"] },
  pcs: {
    ragde: { title: "Ragde (level 1)", lv: 1,
      folk: { name: "Human", lines: [[["Attributes", "Body +1, Instinct +1"], ["Vigor", "+3", "v"], ["Resolve", "+2", "r"]], ...human] },
      cls: { name: "Kineticist", lines: [[["Attributes", "Body +1, Instinct +1"], ["Vigor", "30", "v"], ["Resolve", "15", "r"]], [["Weapon", "+1"], ["Power", "+2"], ["Rally", "7"], ["Armor", "Medium"]]] },
      today: [["Feature", "Channel Elements"], ["Feature", "Elemental Blast"], ["Earth Gate", "Living Stone"], ["Fire Gate", "Heat Haze"], ["Elemental Spells", "Fault Line"], ["Elemental Spells", "Stonebind Grit"], ["Elemental Spells", "Heat Shimmer"], ["Skill Talent", "Weapon Infusion"]],
      other: [["Folk", "Push Through"]],
      levels: [{ n: 1, parts: [
        { k: "Folk", n: "Human", at: "Body +1, Instinct +1", st: [["Vigor", "+3", "v"], ["Resolve", "+2", "r"], ...human[0]], in: ["Push Through"] },
        { k: "Class", n: "Kineticist", at: "Body +1, Instinct +1", st: [["Vigor", "30", "v"], ["Resolve", "15", "r"], ["Arms", "+1"], ["Power", "+2"], ["Rally", "7"], ["Armor", "Medium"]], rows: ["Channel Elements", "Elemental Blast"] },
        { n: "Gates", as: "Dual Gate", in: [{ n: "Earth", in: ["Living Stone", "Fault Line", "Stonebind Grit"] }, { n: "Fire", in: ["Heat Haze", "Heat Shimmer"] }] },
        { n: "Skill Talent", in: ["Weapon Infusion"] }] }] },
    aveline: { title: "Aveline (level 2)", lv: 2,
      levels: [{ n: 1, parts: [
        { k: "Folk", n: "Human", at: "Body +1, Appeal +1", st: [["Vigor", "+3", "v"], ["Resolve", "+2", "r"], ...human[0]], in: ["Push Through"] },
        { k: "Class", n: "Paladin", at: "Appeal +1, Instinct +1", st: [["Vigor", "30", "v"], ["Resolve", "15", "r"], ["Arms", "+1"], ["Power", "+2"], ["Rally", "6"], ["Armor", "Heavy"]], rows: ["Judge", "Smite", "Sworn Blade", "Drawing Light"] },
        { n: "Hallmark Action", in: ["Binding Light"] }, { n: "Hallmark Reaction", in: ["Shield of Faith"] }, { n: "Skill Talent", in: ["Sworn Before the Gods"] }] },
      { n: 2, note: "1 choice open", parts: [
        { k: "Class", n: "Paladin", rows: ["Kindled Wrath"] }, { n: "Encounter Pick", in: ["Bulwark of Faith"] }, { n: "Talent", in: [{ slot: "Not chosen" }] }] }] }
  } };

// ---------- the page ----------
const BODY = `${picDefs()}
<div class="mk"><span><b>Build tab and choices</b> mockup, nothing is applied</span><nav><a href="#p1">1 Build tab</a><a href="#p2">2 Another class</a><a href="#p3">3 Choices window</a><a href="#p4">4 Creation</a><button type="button" id="theme">Light</button></nav></div>
<section class="part" id="p1"><h2>1. The Build tab, today and proposed</h2>
<p>Ragde, at the sheet's width (540 px). Proposed: one outline a level, with the level's one Choices button. A heading folds; a row opens its card under it (Fault Line is open). The pictures are stand-ins drawn for this mockup: the system would show each card's own painted icon from Foundry's library.</p>
<div class="pair"><figure><figcaption><b>Today</b></figcaption><div id="today"></div></figure><figure><figcaption><b>Proposed</b></figcaption><div id="prop"></div></figure></div></section>
<section class="part" id="p2"><h2>2. A class with no Gates, and a second level</h2>
<p>Aveline, a Human Paladin, drawn at level 2 as an example (her pregen is level 1; Bulwark of Faith is the chapter's Quick build). Each level adds its own block under the last.</p>
<div class="pair"><figure><div id="any"></div></figure></div></section>
<section class="part" id="p3"><h2>3. The one Choices window</h2>
<p>Opened from the Build tab, for Ragde. It takes the place of the Folk window and of the class window's level choices.</p>
<div class="ctl"><span>Width</span><button type="button" data-set="w" data-v="640" aria-pressed="false">640</button><button type="button" data-set="w" data-v="860" aria-pressed="true">860</button><i></i>
<span>Opened</span><button type="button" data-set="lock" data-v="new" aria-pressed="true">before level 1</button><button type="button" data-set="lock" data-v="built" aria-pressed="false">after level 1</button></div>
<div class="frame" data-win="c"></div></section>
<section class="part" id="p4"><h2>4. Character creation, Level 1 of the Kineticist</h2>
<p>The creation window as built, with the Gates in its Level 1 step. A Gate picked or dropped changes the lists and the count.</p>
<div class="ctl"></div><div class="frame" data-win="n"></div></section>`;
const SCRIPT = `<script>const DATA = ${JSON.stringify(DATA).replace(/</g, "\\u003c")};</script>\n<script>${fs.readFileSync(path.join(here, "app.js"), "utf8")}</script>`;
const page = css => `<!doctype html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Build tab and choices (mockup)</title>
<meta name="claude:search" content="Clickable mockup of a tabletop RPG character sheet: a Build tab drawn as an outline by level, one Choices window for folk and class, and a character creation step that picks elemental Gates. Dark by default with a Light switch.">
${css}
</head>
<body>
${BODY}
${SCRIPT}
</body>
</html>
`;
fs.writeFileSync(path.join(here, "index.html"), page(CSS.map(c => `<link rel="stylesheet" href="../../twod12/styles/${c}.css">`).join("\n") + `\n<link rel="stylesheet" href="bc.css">`));

// ---------- the self-contained copy: the CSS inlined, three font faces cut down to Latin (pyftsubset, when Python's fontTools is there) ----------
const FONTS = { "source-sans-3.woff2": null, "source-serif-4.woff2": null, "source-serif-4-italic.woff2": null };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bc-fonts-"));
for (const f of Object.keys(FONTS)) {
  const src = path.join(SYS, "fonts", f), out = path.join(tmp, f);
  try { execFileSync("python3", ["-m", "fontTools.subset", src, `--output-file=${out}`, "--flavor=woff2", "--unicodes=U+0020-007E,U+00A0-00FF,U+2010-2026,U+2212,U+25B6-25B8", "--layout-features=kern,liga,lnum,tnum,smcp,c2sc"], { stdio: "pipe" }); FONTS[f] = fs.readFileSync(out); }
  catch (e) { console.log("fontTools not used for", f, "(the whole face is inlined)"); FONTS[f] = fs.readFileSync(src); }
}
fs.rmSync(tmp, { recursive: true, force: true });
const own = fs.readFileSync(path.join(here, "bc.css"), "utf8").replace(/url\("\.\.\/\.\.\/twod12\/fonts\/([^"]+)"\)/g, (m, f) => `url(data:font/woff2;base64,${FONTS[f].toString("base64")})`);
const sys = CSS.map(c => fs.readFileSync(path.join(SYS, "styles", `${c}.css`), "utf8")).join("\n");
if (/url\(\s*["']?(?!data:)/.test(own + sys)) throw new Error("a url() of the CSS is not inlined");
fs.mkdirSync(path.join(here, "standalone"), { recursive: true });
const alone = page(`<style>${sys}\n${own}</style>`);
fs.writeFileSync(path.join(here, "standalone", "index.html"), alone);
console.log("built: index.html, standalone/index.html", Math.round(alone.length / 1024) + " KB");
