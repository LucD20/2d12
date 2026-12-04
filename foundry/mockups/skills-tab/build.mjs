// Builds the Skills tab mockups (skills-A.html, skills-B.html, index.html) and their self-contained copies (standalone/).
// Mockup only: nothing here is loaded by the system. The frame is the PC sheet's own markup (templates/actor-sheet-pc.hbs) on the system's own CSS.
//   node foundry/mockups/skills-tab/build.mjs [--styles <a twod12 folder>]
// The linked pages read ../../twod12/styles; the standalone copies inline the CSS and the fonts of --styles (default: this repository's foundry/twod12).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const argS = process.argv.indexOf("--styles");
const SYS = argS > 0 ? path.resolve(process.argv[argS + 1]) : path.resolve(here, "../../twod12");
const CSS = ["system", "theme", "tokens", "primitives", "cards-chat", "items-dialogs", "actor-sheets"];   // system.json's order (the ones a sheet needs)

// ---------- the rules (book/rules-src/18-skills.md) ----------
const ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
const SKILLS = [["athletics", "Athletics", "body", "instinct"], ["survival", "Survival", "body", "instinct"], ["craft", "Craft", "mind", "body"], ["medicine", "Medicine", "mind", "body"],
  ["intimidation", "Intimidation", "appeal", "body"], ["performance", "Performance", "appeal", "body"], ["perception", "Perception", "mind", "instinct"], ["arcana", "Arcana", "mind", "instinct"],
  ["religion", "Religion", "mind", "appeal"], ["persuasion", "Persuasion", "mind", "appeal"], ["insight", "Insight", "instinct", "appeal"], ["stealth", "Stealth", "instinct", "appeal"]];
const KNOW = ["knowledge", "Knowledge", "mind", "instinct"];
// ---------- the PC: Durgan (level 1), tools/content.mjs; his skills and Knowledge: book/skills-design.md section 12 ----------
const PC = { name: "Durgan", level: 1, stage: 0, cap: 2, avail: 3, attrs: { body: 2, mind: 2, appeal: -1, instinct: 1 }, pts: { medicine: 2, craft: 1 }, know: ["Stonework and mines", "Dwarven clans"], knowBase: 2 };
const TALENT = { name: "Strong Back", skills: "Athletics, Survival", flavor: "Some backs were made to carry what others cannot.",
  body: ["When an ally on the same task as you would pay a cost from an Athletics or Survival Check, or from a Body Save, you may take that ally's cost instead of them, on top of your own.",
    "A cost is whatever the roll would do to them: they would be Exhausted after the march, so you are instead; they would lose their pack on the climb, so you catch it and lose something of yours; they would take the fall, so you take it, grabbing them on the way down; they would go without food, so they eat your share. A cost that only makes sense on them (the poison already in their blood) stays theirs."] };

const sg = n => (n > 0 ? "+" : n < 0 ? "&minus;" : "+") + Math.abs(n);
const val = k => (k === "knowledge" ? PC.knowBase : 0) + (PC.pts[k] ?? 0);
const tot = (k, a) => val(k) + PC.attrs[a];
const spent = Object.values(PC.pts).reduce((a, b) => a + b, 0);
const ICON = { star: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/></svg>` };

// ---------- shared pieces ----------
const step = k => `<span class="sk-step"><button type="button" data-step="${k}" data-d="-1" aria-label="1 less">&minus;</button><b data-val="${k}">${val(k)}</b><button type="button" data-step="${k}" data-d="1" aria-label="1 more">+</button></span>`;
// a total is the button that rolls the skill Check with that Attribute (the sheet's convention: the stamp is the button)
const total = (s, a, word = true) => `<button type="button" class="sk-t${word ? "" : " num"}" data-roll="${s[0]}:${a}" aria-label="Roll ${s[1]} with ${ATTR[a]}">${word ? `<span>${ATTR[a]}</span>` : ""}<b data-tot="${s[0]}:${a}">${sg(tot(s[0], a))}</b></button>`;
const pips = k => `<span class="sk-pips" data-pips="${k}" role="img" aria-label="${val(k)} of ${PC.cap}">${Array.from({ length: PC.cap }, (_, i) => `<i class="${i < val(k) ? "on" : ""}"></i>`).join("")}</span>`;
const sum = `<span class="sk-sum">Skill points <b><span data-spent>${spent}</span> / ${PC.avail}</b><i>&middot;</i>Cap <b>+${PC.cap}</b></span>`;
// the Skill Talent in the system's Action card look (.twod12.acard.d2.st): name, Flavor, its skills where the traits go, the text
const card = (t, title = true) => `<div class="twod12 acard d2 st">${title ? `<div class="ap-title"><b>${t.name}</b><span class="ap-tcost">Skill Talent</span></div>` : ""}<div class="st-flavor">${t.flavor}</div><div class="st-traits">${t.skills.split(", ").join(`<i class="st-dot">&middot;</i>`)}</div>${t.body.map(p => `<div class="st-l"><span>${p}</span></div>`).join("")}</div>`;
const arts = `<div class="sk-arts">${[3, 7, 11, 15].map(l => `<div class="sk-art"><b>Level ${l}</b><span></span></div>`).join("")}</div>`;

// ---------- variation A: one ruled table ----------
const rowA = s => `<div class="sk-r${val(s[0]) ? " has" : ""}" data-row="${s[0]}"><span class="sk-n">${s[1]}</span><span class="sk-p"><b class="v${val(s[0]) ? "" : " z"}" data-val="${s[0]}">${val(s[0])}</b><span class="e">${step(s[0])}</span></span>${total(s, s[2])}${total(s, s[3])}</div>`;
const tabA = `<div class="skt skA">
  <div class="ps2-band"><b>Skills</b>${sum}<button type="button" class="sk-btn" data-edit aria-pressed="false">Edit</button></div>
  <div class="sk-tbl">
    <div class="sk-r sk-hd"><span>Skill</span><span class="sk-p">Points</span><span class="sk-c">Check</span></div>
    ${SKILLS.map(rowA).join("\n    ")}
    <div class="sk-r sk-kn has" data-row="knowledge"><span class="sk-n">Knowledge</span><span class="sk-p"><b class="v" data-val="knowledge">${val("knowledge")}</b><span class="e">${step("knowledge")}</span></span>${total(KNOW, "mind")}${total(KNOW, "instinct")}
      <span class="sk-subj"><span class="v">${PC.know.join(`<i>&middot;</i>`)}</span><span class="e">${PC.know.map((k, i) => `<input type="text" value="${k}" aria-label="Knowledge subject ${i + 1}">`).join("")}</span></span></div>
    <div class="sk-r sk-gk"><span class="sk-n">General knowledge</span><span class="sk-p"></span><button type="button" class="sk-t" data-roll="general:mind" aria-label="Roll a Mind Check for general knowledge"><span>Mind</span><b>${sg(PC.attrs.mind)}</b></button><span></span></div>
  </div>
  <div class="ps2-band"><b>Skill Talent</b><span class="ps2-bsub">Level 1</span></div>
  ${card(TALENT)}
  <div class="ps2-band"><b>Arts</b><span class="ps2-bsub">to be decided</span></div>
  ${arts}
</div>`;

// ---------- variation B: the skills under each Attribute; the points are moved in a pick window ----------
const quad = a => `<section class="sk-q"><div class="ps2-band"><b>${ATTR[a]}</b><span class="sk-am">${sg(PC.attrs[a])}</span></div>
      ${SKILLS.filter(s => s[2] === a || s[3] === a).map(s => `<div class="sk-qr${val(s[0]) ? " has" : ""}" data-row="${s[0]}"><span class="sk-n">${s[1]}</span>${pips(s[0])}${total(s, a, false)}</div>`).join("\n      ")}</section>`;
const pwRow = s => `<div class="sk-pr" data-row="${s[0]}"><span class="sk-n">${s[1]}</span><span class="sk-of">${ATTR[s[2]]}, ${ATTR[s[3]]}</span>${step(s[0])}</div>`;
const tabB = `<div class="skt skB">
  <div class="sk-top">${sum}<button type="button" class="sk-btn" data-edit aria-pressed="false">Move points</button></div>
  <div class="sk-quad">
    ${["body", "mind", "appeal", "instinct"].map(quad).join("\n    ")}
  </div>
  <div class="ps2-band"><b>Knowledge</b>${pips("knowledge")}</div>
  <div class="sk-know">
    <div class="sk-ks">${PC.know.map((k, i) => `<span data-know="${i}">${k}</span>`).join("")}</div>
    <div class="sk-kt">${total(KNOW, "mind")}${total(KNOW, "instinct")}</div>
    <div class="sk-ks gk"><span>General knowledge</span></div>
    <div class="sk-kt"><button type="button" class="sk-t" data-roll="general:mind" aria-label="Roll a Mind Check for general knowledge"><span>Mind</span><b>${sg(PC.attrs.mind)}</b></button></div>
  </div>
  <div class="ps2-band"><b>Skill Talents</b></div>
  <details class="sk-tal" open><summary><span class="sk-lv">Level 1</span><span class="sk-chev" aria-hidden="true">&#9656;</span><b>${TALENT.name}</b></summary>${card(TALENT, false)}</details>
  <div class="sk-slot"><span class="sk-lv">Level 3</span><span></span></div>
  <div class="ps2-band"><b>Arts</b><span class="ps2-bsub">to be decided</span></div>
  <div class="sk-slot"><span class="sk-lv">Level 3</span><span></span></div>
  <div class="sk-slot"><span class="sk-lv">Level 7</span><span></span></div>
  <div class="sk-slot"><span class="sk-lv">Level 11</span><span></span></div>
  <div class="sk-slot"><span class="sk-lv">Level 15</span><span></span></div>
</div>`;
// the pick window in the system's own markup (module/pickwindow.mjs pickWindowHtml, compact)
const pickB = `<div class="sk-over" hidden><div class="application twod12 classwin pickwin pw-compact sk-pw" role="dialog" aria-label="Skill points">
  <div class="sk-wb"><span>Skill points: ${PC.name}</span><button type="button" data-cancel aria-label="Close">&times;</button></div>
  <div class="window-content"><div class="cw">
    <header class="cw-head"><div class="cw-top"><div class="cw-ttl"><h1>Skill points</h1></div></div><div class="cw-stats"><span>Spent<b><span data-spent>${spent}</span> / ${PC.avail}</b></span><span>Cap<b>+${PC.cap}</b></span><span>Stage<b>${PC.stage}</b></span></div></header>
    <div class="cw-body"><div class="cw-col cw-slots">
      <section class="cw-sec"><h2>Skills</h2><div class="sk-pl">${SKILLS.map(pwRow).join("")}</div></section>
      <section class="cw-sec"><h2>Knowledge</h2><div class="sk-pl one"><div class="sk-pr" data-row="knowledge"><span class="sk-n">Knowledge</span><span class="sk-of">Mind, Instinct</span>${step("knowledge")}</div></div>
        <div class="sk-pk">${PC.know.map((k, i) => `<input type="text" value="${k}" data-knowin="${i}" aria-label="Knowledge subject ${i + 1}">`).join("")}</div></section>
    </div></div>
    <footer class="cw-foot"><span class="cw-msg"></span><span class="cw-btns"><button type="button" class="cw-btn" data-cancel>Cancel</button><button type="button" class="cw-btn primary" data-confirm>Confirm</button></span></footer>
  </div></div>
</div></div>`;

// ---------- the PC sheet's frame (templates/actor-sheet-pc.hbs, out of combat), Durgan's numbers ----------
const tile = (l, v, s, btn) => btn ? `<button type="button" class="ps2-tile"><span>${l}</span><b>${v}</b><small>${s}</small></button>` : `<div class="ps2-tile mod${l === "Arms" ? " gap" : ""}"><span>${l}</span><b>${v}</b><small>${s}</small></div>`;
const sheet = (tab, extra = "") => `<div class="sk-win application twod12-actor">
<div class="sk-wb"><span>${PC.name} (level 1)</span><button type="button" aria-label="Close">&times;</button></div>
<div class="twod12 sheet pcs ps2">
  <header class="ps2-plate rk-pc">
    <span class="ps2-port sk-port" role="img" aria-label="Portrait of ${PC.name}">D</span>
    <div class="ps2-id">
      <input class="ps-nameinput ps2-name" type="text" value="${PC.name} (level 1)" aria-label="Name">
      <div class="ps2-l1"><span>Level 1</span> &middot; <span>Stage 0</span> &middot; <a>Dwarf</a> <a>Paladin</a> &middot; <span>Medium</span> &middot; <span>Sight, Hearing 10</span></div>
    </div>
    <div class="ps2-who"></div>
    <span class="ps2-tools"><a role="button" aria-label="Senses">${ICON.eye}</a></span>
  </header>
  <div class="ps2-stats np">
    <div class="ps2-l split"><span><span class="k">Health</span> <b class="big">50</b> / 50 <a class="ps2-guard np-guardbtn zero" role="button" aria-label="Guard"><span class="k">Guard</span> <b>0</b></a></span><span class="ps2-q">Dominant Damage: <b class="dom-Vigor">Vigor</b></span></div>
    <div class="ps2-l two"><span class="ps2-gauge np-gauge v"><span class="k">Vigor</span> <a class="hpnum" role="button"><b>0</b> / 33</a><span class="ps2-track"></span></span><span class="ps2-gauge np-gauge r"><span class="k">Resolve</span> <a class="hpnum" role="button"><b>0</b> / 17</a><span class="ps2-track"></span></span></div>
    <div class="ps2-l grid">${[["AD", 14], ["WD", 13], ["Speed", 4], ["Reach", 1], ["Size", 3], ["Steady", 1]].map(([k, v]) => `<span><span class="k">${k}</span> <b class="big">${v}</b></span>`).join("")}</div>
    <div class="ps2-l split"><span><span class="k">Rally</span> <span class="ps2-rpips">${`<i class="on" role="button"></i>`.repeat(7)}</span> <b>7</b> / 7 <span class="ps2-q">&middot; each heals 13</span></span>
      <span><span class="k">Wounds</span> Body <input class="ps2-in" type="number" value="0" aria-label="Body Wounds"> Mind <input class="ps2-in" type="number" value="0" aria-label="Mind Wounds"></span></div>
  </div>
  <div class="ps2-tiles m3">
    ${tile("Body", "+2", "Vs. 13", 1)}${tile("Mind", "+2", "Vs. 13", 1)}${tile("Appeal", "&minus;1", "Vs. 10", 1)}${tile("Instinct", "+1", "Vs. 12", 1)}
    ${tile("Arms", "+1", "DC 12")}${tile("Power", "+2", "DC 13")}${tile("Signature", "+2", "DC 13")}
  </div>
  <div class="ps2-combat out std"><div class="ps2-cell"></div><div class="ps2-cell ps2-outw"><span>Out of combat</span></div></div>
  <div class="ps-body">
    <section class="ps-main mn">
      <nav class="ps-tabs" aria-label="Sheet tabs">
        <a class="tabbtn" aria-label="Favorites" role="tab">${ICON.star}</a>
        ${["Actions", "Effects", "Inventory", "Build", "Skills", "Mastery", "Upkeep", "Notes"].map(l => `<a class="tabbtn${l === "Skills" ? " active" : ""}" role="tab"${l === "Skills" ? ` aria-selected="true"` : ""}>${l}</a>`).join("")}
      </nav>
      <div class="ps-scroll">
      <div class="tab active" data-tab="skills">
${tab}
      </div>
      </div>
    </section>
  </div>
</div>
${extra}
</div>`;

// ---------- the page ----------
const SCRIPT = `
// mockup only: the theme switch, the edit state and the steppers (points, totals and pips follow)
const PC = ${JSON.stringify({ cap: PC.cap, avail: PC.avail, attrs: PC.attrs, pts: PC.pts, knowBase: PC.knowBase })};
const SK = ${JSON.stringify(Object.fromEntries([...SKILLS, KNOW].map(s => [s[0], [s[2], s[3]]])))};
const H = document.documentElement, T = document.getElementById("theme"), Q = new URLSearchParams(location.search);
const setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); T.textContent = l ? "Dark" : "Light"; };
setTheme(Q.get("theme") === "light"); T.onclick = () => setTheme(!H.classList.contains("theme-light"));
const sg = n => (n < 0 ? "\\u2212" : "+") + Math.abs(n);
const val = k => (k === "knowledge" ? PC.knowBase : 0) + (PC.pts[k] || 0);
const draw = () => {
  const spent = Object.values(PC.pts).reduce((a, b) => a + b, 0);
  for (const e of document.querySelectorAll("[data-spent]")) e.textContent = spent;
  for (const e of document.querySelectorAll("[data-val]")) { e.textContent = val(e.dataset.val); e.classList.toggle("z", !val(e.dataset.val)); }
  for (const e of document.querySelectorAll("[data-tot]")) { const [k, a] = e.dataset.tot.split(":"); e.textContent = sg(val(k) + PC.attrs[a]); }
  for (const e of document.querySelectorAll("[data-pips]")) [...e.children].forEach((i, n) => i.classList.toggle("on", n < val(e.dataset.pips)));
  for (const e of document.querySelectorAll("[data-row]")) e.classList.toggle("has", !!val(e.dataset.row));
  for (const b of document.querySelectorAll("[data-step]")) { const k = b.dataset.step, up = +b.dataset.d > 0; b.disabled = up ? (spent >= PC.avail || val(k) >= PC.cap) : !(PC.pts[k] > 0); }
};
for (const b of document.querySelectorAll("[data-step]")) b.onclick = () => { PC.pts[b.dataset.step] = (PC.pts[b.dataset.step] || 0) + +b.dataset.d; draw(); };
const win = document.querySelector(".sk-win"), over = document.querySelector(".sk-over"), E = document.querySelector("[data-edit]");
let saved = null;
const edit = on => {
  if (over) { over.hidden = !on; if (on) saved = JSON.stringify(PC.pts); return; }
  win.classList.toggle("editing", on); E.setAttribute("aria-pressed", on); E.textContent = on ? "Done" : "Edit";
};
E.onclick = () => edit(over ? true : !win.classList.contains("editing"));
for (const b of document.querySelectorAll("[data-cancel]")) b.onclick = () => { PC.pts = JSON.parse(saved); draw(); edit(false); };
for (const b of document.querySelectorAll("[data-confirm]")) b.onclick = () => { for (const i of document.querySelectorAll("[data-knowin]")) document.querySelector('[data-know="' + i.dataset.knowin + '"]').textContent = i.value; edit(false); };
draw(); if (Q.get("edit")) edit(true);
`;
const fontFace = url => [["Source Sans 3", "source-sans-3", "normal"], ["Source Sans 3", "source-sans-3-italic", "italic"], ["Source Serif 4", "source-serif-4", "normal"], ["Source Serif 4", "source-serif-4-italic", "italic"]]
  .map(([fam, f, st]) => `@font-face { font-family: "${fam}"; src: url("${url(f)}") format("woff2"); font-weight: 200 900; font-style: ${st}; }`).join("\n");
const page = ({ title, note, body, alone }) => {
  let head;
  if (alone) {
    const sys = CSS.map(f => fs.readFileSync(path.join(SYS, "styles", `${f}.css`), "utf8").replace(/@font-face\s*\{[^}]*\}/g, "").replace(/url\(\.\.\/icons\/[^)]*\)/g, "none")).join("\n");
    const b64 = f => `data:font/woff2;base64,${fs.readFileSync(path.join(SYS, "fonts", `${f}.woff2`)).toString("base64")}`;
    head = `<style>\n${fontFace(b64)}\n${sys}\n${fs.readFileSync(path.join(here, "skills.css"), "utf8")}\n</style>`;
  } else head = `<style>\n${fontFace(f => `../../twod12/fonts/${f}.woff2`)}\n</style>\n${CSS.map(f => `<link rel="stylesheet" href="../../twod12/styles/${f}.css">`).join("\n")}\n<link rel="stylesheet" href="skills.css">`;
  return `<!doctype html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${head}
</head>
<body class="sk-page">
<div class="sk-mk"><span><b>${title}</b> ${note}</span><nav>${alone ? "" : `<a href="index.html">All</a>`}<button type="button" id="theme">Light</button></nav></div>
${body}
<script>${SCRIPT}</script>
</body>
</html>
`;
};
const PAGES = [
  { file: "skills-A", title: "Skills tab, variation A", note: "one ruled table; Edit turns the points into steppers in place", body: sheet(tabA) },
  { file: "skills-B", title: "Skills tab, variation B", note: "the skills under each Attribute; Move points opens a pick window", body: sheet(tabB, pickB) }
];
for (const p of PAGES) {
  fs.writeFileSync(path.join(here, `${p.file}.html`), page(p));
  fs.writeFileSync(path.join(here, "standalone", `${p.file}.html`), page({ ...p, alone: true }));
}
const index = alone => `<!doctype html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Skills tab mockups</title>
${alone ? `<style>\n${fs.readFileSync(path.join(SYS, "styles/tokens.css"), "utf8")}\n${fs.readFileSync(path.join(here, "skills.css"), "utf8")}\n</style>` : `<link rel="stylesheet" href="../../twod12/styles/tokens.css">\n<link rel="stylesheet" href="skills.css">`}
</head>
<body class="sk-page">
<div class="sk-idx">
<h1>Skills tab: two variations</h1>
<p>A new tab on the PC sheet (Chapter 11). The sample PC is Durgan, level 1. Mockups only: nothing in the system changed. The notes: <a href="${alone ? "../" : ""}brief.md">brief.md</a>.</p>
<ul>
${PAGES.map(p => `<li><a href="${p.file}.html">${p.title}</a> (<a href="${p.file}.html?edit=1">its edit state</a>; <a href="${p.file}.html?theme=light">light</a>): ${p.note}.</li>`).join("\n")}
</ul>
</div>
</body>
</html>
`;
fs.writeFileSync(path.join(here, "index.html"), index(false));
fs.writeFileSync(path.join(here, "standalone", "index.html"), index(true));
console.log("built", PAGES.map(p => p.file).join(", "), "styles:", SYS);
