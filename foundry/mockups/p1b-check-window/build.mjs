// Mockup (P1b, archive/foundry-plans/p1b-plan.md 2.1; Lucas, 2026-12-15: "two mockups at least"): the Check window when a chip's Check
// (@Check[appeal|vs:mind]) is made against several creatures. Nothing in foundry/twod12 changes.   node build.mjs  ->  A.html, B.html
// A is drawn by the system's own rolldlg.mjs (ledger, lineHtml, addRowHtml, resultHtml) from a several-targets input, so its lines, sums and
// Tier bars are the roll dialog's code. B takes its numbers from the same model (creatureCalc, sumTerms, ladderHtml) and draws its rows by hand.
// The two Effects' names (Stone Mind, Dread Mantle) and Tobin's Appeal +2 are invented for the picture.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url)), SYS = new URL("../../twod12/", import.meta.url).href;
globalThis.foundry = { applications: {} }; globalThis.game = { settings: { get: () => false } };
const RD = await import(SYS + "module/rolldlg.mjs");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ic = n => { const [vb, d] = ICONS[n]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const art = p => `../../twod12/art/${p}`;

/* ---- the example: what checkInput would give for a split Check (plan C2) ---- */
const CR = [
  { uuid: "orc", name: "Orc Warrior", img: art("npcs/orc-warrior.png"), def: "Mind DC", dc: 13 },
  { uuid: "gob", name: "Goblin Sneak", img: art("npcs/goblin-sneak.png"), def: "Mind DC", dc: 12 },
  { uuid: "ogre", name: "Ogre Chieftain", img: art("npcs/ogre-chieftain.png"), def: "Mind DC", dc: 15 }
];
const inp = { name: "Appeal Check", roll: { mod: 2, name: "Appeal" }, multi: true, showOdds: false, creatures: CR, versions: [{ ap: 0, traits: [], meta: {}, tiers: {} }],
  chips: [
    { id: "e1:0", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Exhausted 1", where: "on you", lasts: "", text: "1 Bane on your rolls for each point of Exhausted.", start: "on" },
    { id: "orc|e2:0", scope: "orc", row: "banes", kind: "bane", n: 2, label: "Stone Mind", where: "on Orc Warrior", lasts: "EoE", text: "Rolls against it have 2 Banes.", start: "on" },
    { id: "gob|e3:0", scope: "gob", row: "boons", kind: "boon", n: 1, label: "Vulnerable 1", where: "on Goblin Sneak", lasts: "EoT", text: "Rolls against it have 1 Boon for each point of Vulnerable.", start: "on" },
    { id: "ogre|e4:0", scope: "ogre", row: "banes", kind: "doom", n: 1, label: "Dread Mantle", where: "on Ogre Chieftain", lasts: "1 round", text: "Rolls against it are Doomed.", start: "on" }
  ] };
const st = RD.newState(inp); st.fold["g:roll"] = true; st.fold["g:each"] = true;
const stB = RD.newState(inp); stB.fold["g:roll"] = true;

/* ---- the parts both windows share (today's checkRollHtml, checkwindow.mjs:104-129) ---- */
const card = `<div class="rd-card"><div class="rdc-head"><h1 class="rd-name">Appeal Check</h1><span class="ckd-who"><img class="rd-cimg" src="${art("pcs/tobin.png")}" alt="">Tobin</span></div><div class="rdc-l"><b>Against</b><span>Orc Warrior, Goblin Sneak, Ogre Chieftain: each one's Mind DC</span></div></div>`;
const bar = live => `<footer class="rd-bar"><select class="rd-mode" aria-label="Roll mode"><option>Public Roll</option></select><button type="button" class="rd-tgtbtn" aria-label="Retarget selected tokens">${ic("crosshairs")} Target</button><span class="rd-foot-live" role="status">${live}</span><span class="rd-bar-act"><button type="button" class="rd-go">Roll</button></span></footer>`;
// "vs 13 Mind DC" is what sumTerms writes today for a named Defense ("vs 14 AD"); an Attribute DC reads "vs Mind DC 13" (a one-line change in sumTerms)
const dcWords = h => h.replace(/vs (\d+) Mind DC/g, "vs Mind DC $1");
/** ledgerHtml's own mapping (rolldlg.mjs:700-713) for the groups a Check has: no "The damage", no "The targets' Defenses". */
const groupHtml = (g, s) => {
  const head = `<button type="button" class="rd-gh" aria-expanded="${g.open}">${RD.rdChevSvg}<b>${esc(g.title)}</b><span class="rd-gd">${esc(g.open ? g.openText : g.foldText ? `· ${g.foldText}` : "")}</span></button>`;
  if (!g.open) return `<div class="rd-grp">${head}</div>`;
  const subs = (g.subs ?? []).map(x => { const shut = !!s.fold?.[`t:${g.id}:${x.uuid}`];
    return `<div class="rd-gsub${shut ? "" : " open"}"><button type="button" class="rd-gsubh" aria-expanded="${!shut}">${RD.rdChevSvg}${RD.cImg(x)}<b>${esc(x.name)}</b>${shut && x.fold ? `<span class="rd-gd">· ${esc(String(x.fold).replace(/^[^:]*: /, ""))}</span>` : ""}<span class="rd-gsd">${esc(x.def)}</span></button>${shut ? "" : `${RD.addRowHtml(x.add)}${x.lines.map(RD.lineHtml).join("")}`}</div>`; }).join("");
  return `<div class="rd-grp open">${head}${RD.addRowHtml(g.add)}${g.lines.map(RD.lineHtml).join("")}${subs}</div>`;
};
const groups = (s, ids) => RD.ledger(inp, s).filter(g => ids.includes(g.id));
const win = (inner, title = "Appeal Check: Tobin") => `<div class="application twod12 rolldlg ckd" style="width:520px"><header class="window-header"><h1 class="window-title">${title}</h1><button type="button" class="header-control" aria-label="Close">${ic("xmark")}</button></header><section class="window-content"><div class="rd">${inner}</div></section></div>`;
const dice = RD.anyThree(inp, st) ? "3d12" : "2d12";

/* ---- A: the roll dialog's pattern ---- */
const A = win(`<div class="rd-body rd-cardbody">${card}<section class="rd-roll rd-ledger">${groups(st, ["roll", "each"]).map(g => groupHtml(g, st)).join("")}</section>${dcWords(RD.resultHtml(inp, st, {}))}</div>${bar(`${dice}, one roll for <b>3 creatures</b>`)}`);
// A with the creatures' blocks folded (their headings read their sums: the roll dialog's own fold)
const stF = RD.newState(inp); stF.fold["g:roll"] = true; stF.fold["g:each"] = true; for (const c of CR) stF.fold[`t:each:${c.uuid}`] = true;
const A2 = win(`<div class="rd-body rd-cardbody">${card}<section class="rd-roll rd-ledger">${groups(stF, ["roll", "each"]).map(g => groupHtml(g, stF)).join("")}</section>${dcWords(RD.resultHtml(inp, stF, {}))}</div>${bar(`${dice}, one roll for <b>3 creatures</b>`)}`);

/* ---- B: one row a creature ---- */
const sg = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
const rowB = (c, open) => {
  const k = RD.creatureCalc(inp, stB, c.uuid), s = RD.sumTerms(inp, stB, c.uuid), sub = RD.ledger(inp, { ...stB, fold: { ...stB.fold, "g:each": true } }).find(g => g.id === "each").subs.find(x => x.uuid === c.uuid);
  const own = sub.lines.map(l => `<span class="ckm-own1"><span class="rd-amt ${l.cls}">${esc(l.amount)}</span> ${esc(l.name)}</span>`).join("") || `<span class="ckm-none">nothing of its own</span>`;
  const diceW = k.state === "doomed" ? "3d12, two lowest" : k.state === "favored" ? "3d12, two highest" : "First 2d12";
  const sum = `<span class="ckm-sum"><span class="ckm-dice">${diceW}</span> <b>${sg(s.total)}</b></span>`;
  const body = open ? `<div class="ckm-more">${RD.addRowHtml(sub.add)}${sub.lines.map(RD.lineHtml).join("")}</div>` : "";
  return `<div class="ckm-row${open ? " open" : ""}"><div class="ckm-top"><button type="button" class="ckm-h" aria-expanded="${!!open}" aria-label="${esc(c.name)}: show its lines">${RD.rdChevSvg}${RD.cImg(c)}<b>${esc(c.name)}</b></button><span class="ckm-own">${own}</span><span class="ckm-dc">${esc(c.def)} ${c.dc}</span><button type="button" class="rd-cx rm" aria-label="Remove ${esc(c.name)} from the roll">×</button></div><div class="ckm-res">${sum}${RD.ladderHtml(c.dc, false, null, true)}</div>${body}</div>`;
};
const listB = open => `<div class="ckm"><div class="ckm-head"><b>Each creature</b><span>its own DC, lines and Tier</span></div>${CR.map(c => rowB(c, c.uuid === open)).join("")}</div>`;
const winB = open => win(`<div class="rd-body rd-cardbody">${card}<section class="rd-roll rd-ledger">${groups(stB, ["roll"]).map(g => groupHtml(g, stB)).join("")}</section>${listB(open)}</div>${bar(`${dice}, one roll for <b>3 creatures</b>`)}`);

const B_CSS = `/* ---- B's PROPOSAL: what one row a creature would add to items-dialogs.css, section 2 (ckm-* classes, only --ui-* tokens) ---- */
.twod12-type .twod12.rolldlg.ckd .ckm { margin-top: 10px; padding: 5px 9px 7px; border-left: 3px solid var(--ui-rule-gold); background: var(--ui-panel); }
.twod12-type .twod12.rolldlg.ckd .ckm-head { display: flex; align-items: baseline; gap: 7px; padding-bottom: 4px; border-bottom: 1px solid var(--ui-hairline); font-size: 13.5px; }
.twod12-type .twod12.rolldlg.ckd .ckm-head span { font-size: 12px; color: var(--ui-mute); }
.twod12-type .twod12.rolldlg.ckd .ckm-row { padding: 5px 0 6px; }
.twod12-type .twod12.rolldlg.ckd .ckm-row + .ckm-row { border-top: 1px solid var(--ui-hairline); }
.twod12-type .twod12.rolldlg.ckd .ckm-top { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 13px; white-space: nowrap; }
.twod12-type .twod12.rolldlg.ckd .ckm-h { display: inline-flex; flex: none; align-items: center; gap: 6px; height: auto; min-height: 0; margin: 0; padding: 1px 2px 1px 0; border: 0; background: none; box-shadow: none; color: var(--ui-ink); font: inherit; font-weight: 700; cursor: pointer; }
.twod12-type .twod12.rolldlg.ckd .ckm-h:hover { background: var(--ui-hover); }
.twod12-type .twod12.rolldlg.ckd .ckm-h:focus-visible { outline: 1px solid var(--ui-gold); outline-offset: 1px; }
.twod12-type .twod12.rolldlg.ckd .ckm-h .rd-cimg { width: 18px; height: 18px; }
.twod12-type .twod12.rolldlg.ckd .ckm-row.open .ckm-h .rd-chev { transform: rotate(90deg); color: var(--ui-gold); }
.twod12-type .twod12.rolldlg.ckd .ckm-own { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--ui-ink); }
.twod12-type .twod12.rolldlg.ckd .ckm-own1 + .ckm-own1::before { content: " · "; color: var(--ui-faint); }
.twod12-type .twod12.rolldlg.ckd .ckm-none { color: var(--ui-faint); }
.twod12-type .twod12.rolldlg.ckd .ckm-dc { flex: none; font-weight: 700; }
.twod12-type .twod12.rolldlg.ckd .ckm-res { display: flex; align-items: center; gap: 10px; margin-top: 3px; padding-left: 18px; }
.twod12-type .twod12.rolldlg.ckd .ckm-sum { flex: none; width: 152px; font-size: 12px; color: var(--ui-mute); white-space: nowrap; }
.twod12-type .twod12.rolldlg.ckd .ckm-sum b { margin-left: 3px; font-size: 15px; font-variant-numeric: tabular-nums; color: var(--ui-ink); }
.twod12-type .twod12.rolldlg.ckd .ckm-res .rd-ladder { flex: 1 1 auto; }
.twod12-type .twod12.rolldlg.ckd .ckm-more { margin-top: 5px; padding-left: 18px; }
.twod12-type .twod12.rolldlg.ckd .ckm-more .rd-line:last-child { border-bottom: 0; }   /* one line between two rows: the next row draws it */
`;

/* ---- the page ---- */
const PAGE_CSS = fs.readFileSync(HERE + "page.css", "utf8");
const page = (title, notes, figs, css = "") => `<!doctype html>
<html lang="en" class="twod12-type fvtt theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: ${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="../../twod12/styles/system.css">
<link rel="stylesheet" href="../../twod12/styles/theme.css">
<link rel="stylesheet" href="../../twod12/styles/tokens.css">
<link rel="stylesheet" href="../../twod12/styles/primitives.css">
<link rel="stylesheet" href="../../twod12/styles/items-dialogs.css">
<style>
${PAGE_CSS}${css}</style>
</head>
<body class="theme-dark">
<div class="intro"><h1>${title}</h1>
<p>Tobin (level 1, Appeal +2, Exhausted 1) rolls <code>@Check[appeal|vs:mind]</code> with three creatures targeted. One roll; each creature its own Mind DC, its own lines, its own Tier. A mockup: nothing is built.</p>
<ul>${notes.map(n => `<li>${n}</li>`).join("")}</ul>
<nav><a href="A.html">A: the roll dialog's pattern</a><a href="B.html">B: one row a creature</a></nav></div>
<div class="scr"><div class="stage">${figs.map(([cap, html]) => `<figure><figcaption>${cap}</figcaption>${html}</figure>`).join("")}</div></div>
</body></html>
`;
fs.writeFileSync(HERE + "A.html", page("Check against several creatures, A: the roll dialog's pattern", [
  "<b>What differs from B:</b> the roll dialog's own three parts: <b>The roll</b> (Tobin's lines, counted for every creature), <b>Each target</b> (a block a creature: its DC, its add row, its lines with their text), then the <b>result box</b> (a sum row and a Tier bar a creature, with its ×). A creature is drawn twice (its block, its result), as in the roll dialog. 960 px tall with three creatures as it opens (B: 517), 708 with the blocks folded.",
  "<b>Reused from today's code, no new CSS:</b> the card part and the bar are <code>checkwindow.mjs checkRollHtml</code>'s; the ledger is <code>rolldlg.mjs ledger</code> + <code>lineHtml</code> + <code>addRowHtml</code> (<code>rd-grp</code>, <code>rd-gsub</code>, <code>rd-line</code>); the result box is <code>resultHtml</code> (<code>rd-res</code>, <code>rd-rline</code>, <code>rd-who</code>, <code>rd-sum</code>, <code>rd-ladder</code>), all drawn by the system's functions from a several-targets input.",
  "<b>Gone on a split Check:</b> the DC field (each DC is the creature's own) and the Routine button. The bar reads the dice and \"one roll for 3 creatures\"; <b>Target</b> reads the targets again.",
  "<b>Two small code points the picture assumes:</b> the ledger leaves out \"The damage\" and \"The targets' Defenses\" for a Check; the sum row writes \"vs Mind DC 13\" (today's code would write \"vs 13 Mind DC\", as it writes \"vs 14 AD\")."
], [["<b>As it opens</b>: The roll and each creature's block open.", A], ["<b>The creatures' blocks folded</b> (a click on a name): each heading reads its sum.", A2]]));
fs.writeFileSync(HERE + "B.html", page("Check against several creatures, B: one row a creature", [
  "<b>What differs from A:</b> \"Each target\" and the result box are one list. A creature is drawn once: its name, what counts on it alone (as words: <b>▼2</b> Stone Mind), its DC and its ×; under it its dice and Modifier total and its Tier bar (the short one). A click on a name opens its add row (Boon, Bane, Favored, Doomed) and its lines with their text. 517 px tall with three creatures (A: 960, or 708 with its blocks folded); what is lost at first sight: the named terms of each sum (\"+2 Appeal, −3 Exhausted 1, Stone Mind 2\") and the lines' text until a row is opened.",
  "<b>Reused from today's code:</b> the card part, <b>The roll</b> group (<code>rd-grp</code>, <code>rd-addrow</code>, <code>rd-line</code>) and the bar as in A; in a row the token image (<code>rd-cimg</code>), the amounts' colors (<code>rd-amt</code>), the × (<code>rd-cx</code>), the short Tier bar (<code>ladderHtml(dc, crit, odds, true)</code>: <code>rd-ladder short</code>), and in an open row <code>addRowHtml</code> and <code>lineHtml</code>. The numbers are <code>creatureCalc</code>'s and <code>sumTerms</code>'s.",
  "<b>New:</b> the list's rows (about 20 rules, <code>ckm-*</code>, in this page's style block), and a function that draws them in place of <code>resultHtml</code>.",
  "<b>Gone on a split Check</b> (as in A): the DC field and the Routine button."
], [["<b>As it opens</b>: every row closed.", winB("")], ["<b>A row open</b> (the Goblin Sneak): its add row and its lines.", winB("gob")]], B_CSS));
console.log("A.html, B.html written");
