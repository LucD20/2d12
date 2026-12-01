// The second round: the chosen design, all of decisions.md applied together.  node final.mjs [shoot]  (in foundry/mockups/sit-review/)
// "Today" = a replica state unchanged (replica/build.mjs: the system's own functions and stylesheets).
// "Chosen" = markup written here with the system's classes, styled by the system's stylesheets plus final.css.
// Writes final.html with only the stylesheet rules the page uses (found by Chromium), fonts from Google Fonts.
// Then checks that every Today column draws the same with the trimmed CSS as with the full CSS (box, color, fill, font), in both themes.
// "shoot": also final-dark.png and final-light.png (2x). Nothing under foundry/twod12 is changed.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const HERE = dirname(fileURLToPath(import.meta.url));
const ST = join(HERE, "../../twod12/styles/");
const FONTS = join(HERE, "../../../book/rules-assets/");
const TMP = mkdtempSync(join(tmpdir(), "sitfinal-"));
execFileSync("node", [join(HERE, "replica/build.mjs"), join(TMP, "rep.html")], { cwd: join(HERE, "replica") });
const rep = readFileSync(join(TMP, "rep.html"), "utf8");
const S = {};
for (const m of rep.matchAll(/<section class="st" data-id="([^"]+)"[\s\S]*?<div class="hb-mid"><\/div>([\s\S]*?)<div class="h3-hot"><\/div>/g)) S[m[1]] = m[2];
const st = id => { if (!S[id]) throw new Error(`no state ${id}`); return S[id]; };

// ---------------------------------------------------------------- the frames
const hud = (right, mid = "") => `<div class="hudpos"><div id="twod12-hud" class="twod12-hud twod12-type floating is-bar with-hot hot-in-bar${mid ? " asking" : ""}"><div class="hud-main"><div class="hb-bar-wrap h3-wrap"><div class="h3-id"></div><div class="hb-mid"></div>${right}<div class="h3-hot"></div></div></div><div class="hud-ask">${mid}</div></div></div>`;
const mk = (html, cls = "", mid = "") => `<div class="mk ${cls}">${hud(html, mid)}</div>`;
// the right column's markup (hudview.mjs rightHtml's structure)
const side = ({ inner, n = 1, urg = true, tab = "Situational" }) => `<div class="h3-side has-sit has-any${urg ? " has-urg" : ""}" data-rtab="sit"><div class="h3-rtabs" role="tablist"><button type="button" class="h3-rt h3-rt-sit" role="tab" aria-selected="true"><i class="h3-udot" aria-hidden="true"></i>${tab}<span class="h3-rcnt">${n}</span></button><button type="button" class="h3-rt h3-rt-tgt" role="tab" aria-selected="false">Target<span class="h3-rcnt"></span></button></div><div class="h3-pane h3-p-sit">${inner}</div><div class="h3-pane h3-p-tgt"></div><div class="h3-pane h3-p-empty"><span class="h3-empty-msg">No target or active situational effects</span></div></div>`;
const sit = (body, { urgent = true, pin = false } = {}) => `<div class="h3-sit on${urgent ? " urg" : ""}${pin ? " pin" : ""}">${body}</div>`;

// ---------------------------------------------------------------- the pieces of the chosen design
const lk = s => `<span class="lk">${s}</span>`;                                   // R8: a name that can be clicked
const B = (label, o = {}) => `<button type="button" class="b${o.fill ? " fill" : ""}${o.tog ? " tog" : ""}${o.on ? " on" : ""}"${o.off ? " disabled" : ""}>${o.tog ? '<i class="box"></i>' : ""}${o.icon ? `<i class="fa-solid ${o.icon}"></i>` : ""}${label}</button>`;
const SP = '<span class="lb-sp"></span>';
const COL = { G: ["#5b6b3a", "#c9d29a"], O: ["#4c5a4a", "#b9c7a8"], Og: ["#6b4a3a", "#d8b49a"], PC: ["#3f4f6b", "#b9c7e0"] };
const IMG = (txt, kind) => { const [bg, fg] = COL[kind] ?? ["#6b5a44", "#c9b48a"]; return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect width='40' height='40' fill='${bg}'/><circle cx='20' cy='15' r='7.5' fill='${fg}'/><rect x='8' y='25' width='24' height='15' rx='6' fill='${fg}'/><text x='20' y='19' font-size='9' font-family='sans-serif' font-weight='700' text-anchor='middle' fill='${bg}'>${txt}</text></svg>`)}`; };
const kindOf = nm => /Goblin/.test(nm) ? "G" : /Orc/.test(nm) ? "O" : /Ogre/.test(nm) ? "Og" : "PC";
const abbr = nm => nm.replace(/\(.*?\)/, "").trim().split(/\s+/).map(w => /^\d+$/.test(w) ? w : w[0]).join("");
// R7 / P1 C: a row of the two-column list. o.hide: this user may not see the token's name (P22)
const cr = (nm, n, o = {}) => `<button type="button" class="cr${o.on ? " on" : ""}${o.hov ? " hov" : ""}${o.why ? " two" : ""}"${o.off ? " disabled" : ""} aria-label="${o.hide ? `Creature ${n}` : nm}"><img src="${IMG(abbr(o.pic ?? nm), kindOf(o.pic ?? nm))}" alt=""><b class="n">${n}</b>${o.hide ? "" : `<span class="tx"><span class="nm">${nm}</span>${o.why ? `<span class="why">${o.why}</span>` : ""}</span>`}</button>`;
const list = (rows, cls = "") => `<span class="lb-side lb-opts cl${cls ? ` ${cls}` : ""}">${rows.join("")}</span>`;
const words = btns => `<span class="lb-side lb-opts wd">${btns.join("")}</span>`;
// a question (a .twod12-linebar), the chosen way: title, sentence (reserved), note, status (reserved when the question has one), options, buttons
const Q = ({ kind = "pickbar", head, tag = "", text = "", warn = false, note = "", stat, statWarn = false, opts = "", acts = "" }) =>
  `<div class="twod12-linebar twod12-${kind} in-hud in-side"><span class="lb-head"><b>${head}</b>${tag ? `<span class="lb-tag">${tag}</span>` : ""}</span>`
  + `<span class="lb-text${warn ? " warn" : ""}">${text}</span>${note ? `<span class="lb-note">${note}</span>` : ""}`
  + `${stat !== undefined ? `<span class="lb-stat${statWarn ? " lb-warn" : ""}">${stat}</span>` : ""}${opts}${acts ? `<span class="lb-acts">${acts}</span>` : ""}</div>`;
const ASK = (q, next = "") => `<div class="hb-ask">${q}${next ? `<span class="lb-next">${next}</span>` : ""}</div><div class="h3-sit-urg"></div>`;
const Cq = (q, o = {}) => side({ inner: sit(ASK(q, o.next)), n: o.n ?? 1 });   // a column with one question
const ent = (lead, tag, bs, cls = "") => `<div class="h3-si${cls ? ` ${cls}` : ""}"><div class="h"><b>${lead}</b><span class="tg">${tag}</span></div><div class="bs">${bs}</div></div>`;
const hb = (label, o = {}) => `<button type="button" class="hb-btn${o.q ? " q" : ""}"${o.off ? " disabled" : ""}>${label}</button>`;

// ---------------------------------------------------------------- the page's parts
let nCols = 0;
const today = ids => `<figure class="tdy"><div class="vl">Today</div>${ids.map(i => { nCols++; const [id, cap] = Array.isArray(i) ? i : [i, ""]; return `<div class="st1">${mk(typeof id === "string" && S[id] ? st(id) : id)}<div class="cap">${cap || `<code>${id}</code>`}</div></div>`; }).join("")}<figcaption class="dim">The replica, unchanged (the system's own functions and stylesheets).</figcaption></figure>`;
const chosen = (states, changed) => `<figure class="chs"><div class="vl">Chosen</div><div class="states">${states.map(s => { nCols++; return `<div class="st1">${s.wide ? mk(s.right, "fin wide " + (s.cls ?? ""), s.mid) : mk(s.html, "fin " + (s.cls ?? ""))}<div class="cap">${s.cap}</div></div>`; }).join("")}</div><div class="chg"><b>What changed</b><ul>${changed.map(c => `<li>${c}</li>`).join("")}</ul></div></figure>`;
const section = (id, title, intro, tIds, states, changed, notes = "") => ({ id, title, html: `<section class="sec" id="${id}"><h2>${title}</h2><p>${intro}</p><div class="cmp">${today(tIds)}${chosen(states, changed)}</div>${notes ? `<div class="notes">${notes}</div>` : ""}<details class="x2" open><summary>At 2x, for reading</summary><div class="x2in"><div class="cmp">${today(tIds)}${chosen(states, [])}</div></div></details></section>` });

const Rs = [];   // the sections

// ================= G1 Free movement =================
{
  const EV = "Evade up to 3 squares.";   // batch 3, G1.7: the rule clause gone (applied to every Evade)
  const ev = (left, { advOff = false, undoOff = true, swapped = false } = {}) => Cq(Q({ kind: "setupbar", head: lk("Evade"), text: swapped ? "Advance up to 3 squares." : EV,
    stat: `${left} square${left === 1 ? "" : "s"} left`,
    acts: B(swapped ? "Evade" : "Advance", { off: advOff, icon: swapped ? "fa-wind" : "fa-person-running" }) + B("Undo", { off: undoOff, icon: "fa-rotate-left" }) + SP + B("End move", { fill: true }) }));
  const adv = (nm, text, left, undoOff, note = "") => Cq(Q({ kind: "setupbar", head: lk(nm), text, note, stat: `${left} square${left === 1 ? "" : "s"} left`,
    acts: B("Undo", { off: undoOff, icon: "fa-rotate-left" }) + SP + B("End move", { fill: true }) }));
  Rs.push(section("G1", "G1 · Free movement (\"End move\")",
    "Advance, Evade, Crawl, Tumble, Sneak, and a card's own movement. The Evade is drawn through its swap: before moving, after a move (the swap off), after an Undo back to the start (the swap on again), swapped to an Advance (the same button reads Evade, to go back); then a plain Advance, a Crawl and a Tumble with their card's Special, and Circling Shot Tier 3's Evade.",
    ["evade-basic", "advance-basic", "evade-card"],
    [
      { html: ev(3), cap: "<b>1. Evade, before moving.</b> The swap (Advance) and End move on; Undo off." },
      { html: ev(2, { advOff: true, undoOff: false }), cap: "<b>2. After a move of 1.</b> The swap is off (the creature has moved); Undo on." },
      { html: ev(3), cap: "<b>3. After Undo</b>, back on its starting square: the swap is on again, Undo off. (Same picture as 1, on purpose.)" },
      { html: ev(3, { swapped: true }), cap: "<b>4. Swapped to an Advance.</b> The same button now reads Evade and turns it back (the swap goes both ways)." },
      { html: adv("Advance", "Advance up to 6 squares.", 4, false), cap: "<b>5. A plain Advance</b> after a move: no swap, so Undo is the first button." },
      { html: adv("Crawl", "Crawl 1 square.", 1, true, "Your Crawl ignores Difficult Terrain."), cap: "<b>6. Crawl:</b> \"Crawl 1 square\", not an Advance (Lucas, batch 3); its card's Special as a muted second line (P24 B)." },
      { html: adv("Tumble", "Advance up to 3 squares.", 3, true, "You can move through enemies' spaces (never ending in one). An enemy's space you pass this way costs 1 square. Before you move, make an Appeal or Instinct Check against the same Attribute's DC of the creatures whose spaces your path crosses..."), cap: "<b>7. Tumble:</b> the Special is a paragraph; cut at two lines. <b>See the note below.</b>" },
      { html: Cq(Q({ kind: "setupbar", head: lk("Circling Shot"), tag: "Tier 3", text: "Evade up to 1 square, ending no farther from " + lk("Orc Warrior") + " (3 sq.).", stat: "1 square left",
        acts: B("Advance", { icon: "fa-person-running" }) + B("Undo", { off: true, icon: "fa-rotate-left" }) + SP + B("End move", { fill: true }) })), cap: "<b>8. A card's Evade</b> (Circling Shot Tier 3): the title is the Action's name (P29 A), the three-line sentence still fits." }
    ],
    ["R1 / P2 A, P29 A: the title line, the Action's name (\"Evade\", \"Circling Shot\"), not the creature's.",
      "R6: \"Drag your token.\" gone.",
      "G1 / P25 A + Lucas's notes: End move filled, the swap and Undo outlined; the swap goes both ways (Advance / Evade), off once the creature has moved, on again after an Undo to the start.",
      "R4 / P4 A: off buttons are an outline in faint ink. R5 / P8 A: the count keeps its line.",
      "P24 B: Crawl, Tumble, Sneak: the card's Special as a muted 10.5 px line.",
      "R2 / P3 B, R3 / P13 A: 12 px sentence and buttons, 22 px tall. R8: the Action's and Orc Warrior's names dashed.",
      "R12 / P19 A: the tab's word in Source Serif 4."],
    `<p><b>To look at:</b> a Tumble's or a Sneak's Special is a whole paragraph (Sneak's is longer still): cut at two lines it says little. Either each movement card gets a one-line summary for the HUD (text written by hand, which P24 B wanted to avoid), or the line shows only the Special's first sentence. Drawn: the Special cut at two lines.</p>`));
}

// ================= G2 A Setup's movement =================
{
  const set = (nm, txt, left, total, noRoll = false) => Cq(Q({ kind: "setupbar", head: lk(nm), text: txt, stat: `${left} of ${total} square${total === 1 ? "" : "s"} left`,
    acts: B(noRoll ? "Continue" : "Continue: the roll", { fill: true, icon: noRoll ? "fa-forward" : "fa-dice" }) + SP + B("Cancel the Action") }));
  Rs.push(section("G2", "G2 · A Setup's movement (\"Continue\")",
    "Strafe, Reckoning, Lay On Hands, Snap Shot, Circling Shot, Ricochet, Pass Through, Hallowed Stance. Drawn: Ricochet (the longest Setup sentence), Lay On Hands (no roll), Strafe (the shortest).",
    ["setup-ricochet", "setup-loh"],
    [
      { html: set("Ricochet", "You must Advance 2. This Advance doesn't count as leaving your square for other cards.", 2, 2), cap: "<b>Ricochet:</b> the title is the Action's name; the sentence is the card's Setup, without \"Move your token, then Continue.\"" },
      { html: set("Lay On Hands", "You Advance 5 squares in a straight line toward the target.", 3, 5, true), cap: "<b>Lay On Hands</b> after 2 squares: no roll, so the button reads Continue." },
      { html: set("Strafe", "You Advance.", 6, 6), cap: "<b>Strafe:</b> one line; the buttons stay where Ricochet has them (the count keeps its line)." }
    ],
    ["R1 / P29 A: the title line is back and names the Action.", "R6: \"Move your token, then Continue.\" gone.", "R2, R3: 12 px; 22 px buttons. R5: the count keeps its line.", "R8: the Action's name dashed (opens its card)."]));
}

// ================= G3 Forced Movement =================
{
  // batch 3 (Lucas, G3): the direction ("Away from ...", "Within the area.", "Toward ...") on the count's line when both fit one line (about 44 characters at 12 px), else as before
  const plain = h => String(h).replace(/<[^>]+>/g, "");
  const oneLine = (text, stat) => plain(text).length + plain(stat).length + 3 <= 44;
  const fm = (who, verb, n, text, stat, steps, backOn, path) => Cq(Q({ kind: "setupbar", head: `${lk(who)} <span class="pl">is ${verb} up to ${n} square${n === 1 ? "" : "s"}</span>`,
    text: oneLine(text, stat) ? "" : text, stat: oneLine(text, stat) ? [stat, String(text).replace(/\.$/, "")].filter(x => plain(x).trim()).join(" \u00b7 ") : stat,
    acts: B("Rules", { fill: true, icon: "fa-book-open" }) + (path ? B(`Path: ${path}`) : "") + (steps ? B("Back a step", { fill: !!backOn, off: !backOn, icon: "fa-rotate-left" }) : "") + SP + B("Don't move it") }));
  Rs.push(section("G3", "G3 · Forced Movement (\"Don't move it\")",
    "Shove, Haul, Relocate and every card that Pushes, Pulls, Slides or Repositions one creature. Drawn: Backhand's Push with the mouse on a square (both paths), Bulwark of Faith's Slide before a step, Relocate's Reposition after a step, and a Pull.",
    ["forced-push", "forced-slide", "forced-repo"],
    [
      { html: fm("Kaela", "Pushed", 2, `Away from ${lk("Ogre Chieftain")}.`, "Push 2 squares", false, false, "straight"), cap: "<b>Push, mouse on a square.</b> The status is the count only (the Collision's damage is on the map). The path is one button that flips (L3 B)." },
      { html: fm("Kaela", "Pushed", 2, `Away from ${lk("Ogre Chieftain")}.`, "Push 1 square", false, false, "diagonal"), cap: "<b>The same Push, path flipped</b> to diagonal (Tab or a click): only its word changes." },
      { html: fm("Lana", "Slid", 1, "In any direction.", "", true, false), cap: "<b>Slide, before a step:</b> the status line is empty but keeps its place; Back a step off." },
      { html: fm("Goblin Sneak 2", "Repositioned", 5, "Within the area.", "Reposition 3 squares", true, true), cap: "<b>Reposition, a step taken:</b> \"Within the area\" kept (P10 wins over P2); its how-to clause gone." },
      { html: fm("Orc Warrior", "Pulled", 2, `Toward ${lk("Durgan")}.`, "Pull 2 squares", false, false, "straight"), cap: "<b>Pull:</b> \"(its own square: a Collision)\" gone with the how-to." }
    ],
    ["P10 A: no small print in the HUD (Rules opens it); the status is the count only, \"Push 2 squares\".",
      "R6: \": click the square where it ends\", \"Within the area: click its new square\", \"In any direction: click the squares...\" gone; the direction kept.",
      "L3 B: the Push's path is one button that flips (straight / diagonal).",
      "R1: the title line is back; R8: the creature's name dashed (pings it).",
      "R4: Back a step off = outline. R5: the status keeps its line.",
      "\"Take back a step\" is written \"Back a step\": at 12 px the three buttons did not fit one row."],
    `<p><b>Assumed:</b> the Forced Movement's title keeps naming the creature moved (\"Kaela is Pushed up to 2 squares\"): P29 A names a movement's or a Setup's title, and a Forced Movement is neither the user's own movement nor a Setup. The Path button is drawn on the Push and the Pull (both have a straight and a diagonal way).</p>`));
}

// ================= G4 Area placement =================
{
  const area = ({ head, tag, text, warn = false, note = "", tie = false, you = null, main = "Place", mainOff = false }) => Cq(Q({ kind: "areabar", head: lk(head), tag, text, warn, note,
    acts: (tie ? B(`Tie: ${tie}`) : "") + (you !== null ? B("You too", { tog: true, on: you }) : "") + B(main, { fill: !mainOff, off: mainOff }) + SP + B("Cancel") }));
  const TG = `Targets: ${lk("Kaela")}, ${lk("Durgan")}, ${lk("Lana")}`, NL = `No Line of Effect: ${lk("Tomas")}.`;
  Rs.push(section("G4", "G4 · Area placement (no apply window any more)",
    "Every area Action asks once, while its area is placed (P20): the title (the Action, its shape), the count or Too far, the Ties as one button that flips, the \"You too\" toggle (off by default; Tab turns it on while placing), the main button and Cancel. An Emanation around the user (War Howl, Word of Radiance, Consecrated Ground, Reckoning, Dying Flare) gets the same bar in place of today's apply window.",
    ["area-line", "area-burst-far", "area-apply"],
    [
      { html: area({ head: "Crack the Ground", tag: "Line 3", text: "2 enemies", tie: "Left" }), cap: "<b>A Line placed</b> with a tie: the tie is one button that flips (P12 C). No \"You too\": a Line never holds its user." },
      { html: area({ head: "Volley", tag: "3 Burst within 15 sq.", text: "Too far: 17 sq. (max 15).", warn: true, you: false, mainOff: true }), cap: "<b>A Burst too far:</b> the count's line says it; Place off; nothing moves." },
      { html: area({ head: "Volley", tag: "3 Burst within 15 sq.", text: "2 enemies, 1 ally · cut by a wall", you: false }), cap: "<b>The same Burst placed:</b> the count in the same line." },
      { html: area({ head: "War Howl", tag: "2 Emanation", text: `${TG}.`, note: NL, you: false, main: "Apply" }), cap: "<b>War Howl, an Emanation around its user</b> (Orc Warrior, so the GM sees it), \"You too\" off (the default): the user is not affected. Today's window had the same data." },
      { html: area({ head: "War Howl", tag: "2 Emanation", text: `${TG}, ${lk("Orc Warrior")}.`, note: NL, you: true, main: "Apply" }), cap: "<b>\"You too\" on</b> (clicked, or Tab): Orc Warrior is added to the targets." }
    ],
    ["P20: no apply window; the area asks once while placed, with the \"You too\" toggle (off by default, Tab turns it on).",
      "P12 C: the Ties as one button that flips; \"An ally's space is Difficult Terrain.\" gone.",
      "R6: \"Click to place.\" gone; the count or Too far is the sentence's line (R5: it keeps its height).",
      "R1: the title line: the Action's name, its shape at the right (R9 tag).",
      "R3, R4: 22 px buttons; Place off = outline. R8: names dashed."],
    `<p><b>Claude's reading, to confirm:</b> (1) An Emanation around the user, which has no placement today, gets this bar to confirm it (Apply, \"You too\", Cancel). (2) The main button reads <b>Place</b> for a Burst or a Line (clicking the map still places it) and <b>Apply</b> for an Emanation around the user. (3) Tab flips the Ties on a Line and turns \"You too\" on for a Burst or an Emanation: a Line never holds its user, so one key never has two jobs. (4) For an NPC, the GM sees \"You too\" as well (it means the creature using the Action).</p>`));
}

// ================= G5 Word picks =================
{
  const EN = ["Orc Warrior", "Goblin Sneak 1", "Goblin Sneak 2", "Ogre Chieftain"];
  const judge = hide => Cq(Q({ head: lk("Judge"), text: "Which creature?", opts: list(EN.map((nm, i) => cr(nm, i + 1, { hide, hov: !hide && i === 1 }))), acts: SP + B("Cancel") }));
  Rs.push(section("G5", "G5 · Picks: creatures become pictures, the rest stay words",
    "Judge, Seek, Point Out, Tend, Empowered and the Push of several now show creatures as their token's picture (R7); the Charge's weapon, Drawing Light's \"Slide instead?\", Darting Blade's stow, Shake Off, Move back, Ricochet's bounce, a Critical's row and the damage card's choices stay words.",
    ["judge", "stow", "moveback", "rally-who"],
    [
      { html: judge(false), cap: "<b>Judge, four enemies:</b> the two-column list, picture, number, name. The mouse is on Goblin Sneak 1's token: its row is outlined (P6 A). Later is now Cancel." },
      { html: judge(true), cap: "<b>Judge when this user may not see the NPCs' names</b> (the GM hides them): <b>picture and number only</b>, the same rows (P22)." },
      { html: Cq(Q({ head: lk("Darting Blade"), text: "Stow Dagger (drawn with Setup)?", opts: words([B("Stow Dagger"), B("Keep in hand")]) })), cap: "<b>Darting Blade's stow:</b> words. No way out: \"Keep in hand\" is the no (P7 C; today an empty button)." },
      { html: Cq(Q({ head: lk("Orc Warrior"), tag: "Move back", text: "Back to where a Reaction could come:", opts: `<span class="lb-side lb-opts wd grid2">${[B("Rebuke · 3 sq."), B("Snap Shot · 1 sq."), B("Where it started"), B("Cancel")].join("")}</span>` })), cap: "<b>Move back:</b> the options as a 2 x 2 grid of equal buttons, Cancel the last (bottom right, where the way out always is); \"Before\" dropped (the sentence says it). Batch 3: \"The buttons can use some formatting\"." },
      { html: Cq(Q({ head: lk("Tend"), text: "Who uses a Rally Point?", opts: list([cr("Durgan", 1), cr("Lana", 2), cr("You (Kaela)", 3, { pic: "Kaela" })]), acts: SP + B("Cancel") })), cap: "<b>Tend:</b> pictures; \"You (Kaela)\" in ink, not green (P26); \"(click here or the token)\" gone." }
    ],
    ["R7 / P1 C, P22: creatures as their token's picture in a two-column list; the name only where this user may see it; the row is the button.",
      "R7 / P6 A: the token hovered on the map outlines its row.",
      "R11 / P2: Judge's Later is Cancel. R11 / P7 C: never an empty button; a way out only where leaving is a real choice.",
      "R6: \"Click its token.\", \"(click here or the token)\" gone; R7 / P7: every sentence starts with a capital.",
      "R1: the title line (the Action's name; Move back names the creature moved, its tag says what it is).",
      "R2, R3: 12 px; 22 px buttons and rows."],
    `<p><b>Changed to fit:</b> Move back's sentence, \"Orc Warrior: back to which square? Where the Reaction could come.\", is two lines at 12 px; with its three long options on two rows the question was 4 px taller than the pane. Drawn: the creature in the title, \"Move back\" as its tag, and one line, \"Back to where a Reaction could come:\".</p>`));
}

// ================= G6 Pictures: the squad, the Push of several =================
{
  const squad = (n, hide = false) => Q({ head: "Goblin Sneak", tag: `${n} of the squad left`, text: "Which one goes now?", opts: list(Array.from({ length: n }, (_, i) => cr(`Goblin Sneak ${i + 1}`, i + 1, { hide }))), acts: SP + B("Cancel") });
  Rs.push(section("G6", "G6 · The squad (in the HUD's middle panel) and the Push of several",
    "The squad's \"which one goes now?\" is not about the selected creature, so it moves to the HUD's middle panel (P16 A: <code>.hud-ask</code>, 280 px, beside the bar; drawn here beside the selected PC's right column and the macro column). The Push of several stays in the tab, as the same list.",
    ["squad8", "push-several"],
    [
      { wide: true, right: st("empty"), mid: squad(8), cap: "<b>The squad of 8, in the middle panel</b> (280 x 172 px): title, question, four rows of two, Cancel. It fits without scrolling. Kaela's column beside it is unchanged." },
      { wide: true, right: st("empty"), mid: squad(4), cap: "<b>The squad of 4:</b> two rows; Cancel stays on the panel's bottom edge, where it is with 8 (R5)." },
      { html: Cq(Q({ head: lk("Word of Radiance"), tag: "Push 3", text: `Away from ${lk("Durgan")}.`, opts: list([cr("Goblin Sneak 1", 1, { off: true, why: "Moved" }), cr("Goblin Sneak 2", 2, { why: "Pushed 2" }), cr("Orc Warrior", 3)]), acts: B("Done: the rest stay", { fill: true, icon: "fa-check" }) + SP })), cap: "<b>The Push of several,</b> one moved: Goblin Sneak 1 drawn off with \"Moved\"; Goblin Sneak 2's own distance under its name; Done at the left, no Cancel." }
    ],
    ["P16 A: the squad's question in the HUD's middle panel, never in a creature's tab; Cancel on the panel's bottom edge (R5).",
      "R7 / P1 C: the two-column list (picture 20 px, number, name); the row is the button.",
      "R1: the title line (\"Goblin Sneak · 8 of the squad left\"; the Action's name for the Push).",
      "R6: \"click a creature (here or its token) to move it.\" gone; \"1 of 3 moved: ...\" replaced by the moved creature drawn off.",
      "P26: the number in the gold ink, no dark badge."],
    `<p><b>Assumed:</b> the middle panel has a fixed height (the bar's 172 px) and nothing else in it, so its buttons sit on its bottom edge: Cancel never moves with the squad's size (R5's aim, done the P8 B way here only). The panel has no tab bar, so 8 Minions fit (151 px of 157); 9 or 10 would scroll the rows.</p>`));
}

// ================= G7 The Charge =================
{
  const CH = "Run straight at it (3 to 7 squares), then a Basic Attack (1A).";
  const ch = ({ text, rows, go, goOff, tie, giveFill, tag = "" }) => Cq(Q({ kind: "chargebar", head: lk("Charge"), tag, text, opts: list(rows),
    acts: B(go, { fill: !goOff && !giveFill, off: goOff }) + B(`Tie: ${tie || "Left"}`, { off: !tie }) + SP + B("Give up · 2 AP back", { fill: giveFill }) }));
  Rs.push(section("G7", "G7 · The Charge",
    "Every enemy is a picture (R7); the ones that can't be Charged are drawn off with the reason under them (P11 B); the chosen one has a gold frame (P5 A). Where it ends is clicked on the map, with no note in the tab (L2 B).",
    ["charge-0", "charge-1"],
    [
      { html: ch({ text: "Which enemy?", tag: "3 to 7 sq., then 1A", rows: [cr("Orc Warrior", 1), cr("Goblin Sneak 1", 2), cr("Goblin Sneak 3", 3, { off: true, why: "Too close" }), cr("Ogre Chieftain", 4, { off: true, why: "Too far" })], go: "Charge", goOff: true, tie: "", giveFill: true }), cap: "<b>Before a target:</b> two enemies can be Charged, two can't (the reason under each). Charge and Tie off; Give up filled." },
      { html: ch({ text: CH, rows: [cr("Orc Warrior", 1, { on: true }), cr("Goblin Sneak 1", 2)], go: "Charge", tie: "Left" }), cap: "<b>Orc Warrior picked:</b> its gold frame; the tie button names the side chosen; Charge filled." },
      { html: ch({ text: "You stop after 4 squares, out of Reach: the Charge is disrupted (its AP stay spent).", tag: "Blocked", rows: [cr("Orc Warrior", 1, { on: true }), cr("Goblin Sneak 1", 2)], go: "Charge", tie: "Left", giveFill: true }), cap: "<b>Picked but blocked:</b> \"An ally's space is Difficult Terrain.\" gone; Give up filled, Charge outlined. The button keeps the word Charge (today \"Charge anyway\"; see the note)." },
      { html: ch({ text: "No enemy can be Charged.", tag: "3 to 7 sq., then 1A", rows: [cr("Goblin Sneak 3", 1, { off: true, why: "Too close" }), cr("Ogre Chieftain", 2, { off: true, why: "Too far" }), cr("Orc Warrior", 3, { off: true, why: "No straight line" }), cr("Goblin Sneak 1", 4, { off: true, why: "No straight line" })], go: "Charge", goOff: true, tie: "", giveFill: true }), cap: "<b>No enemy can be Charged:</b> every reason under its picture. 129 px of the pane's 132." }
    ],
    ["P11 B: every enemy a picture, the reason under the ones that can't (\"Too close\", \"Too far\", \"No straight line\").",
      "P5 A: the chosen one in a gold frame. P12 C: the Ties as one button that flips (it names the side).",
      "L2 B: the end squares are clicked on the map; no note in the tab.",
      "R6: \"(on the map, or pick it here)\", \"An ally's space is Difficult Terrain.\" gone.",
      "R1: the title is the Action (Charge); \"3 to 7 sq., then 1A\" or \"Blocked\" as its tag.",
      "R4: Charge and Tie off = outline. R5: Charge keeps one word in every state, so the tie button never moves."],
    `<p><b>Changed to fit:</b> with the title line, a two-line sentence and two rows of enemies (one with reasons) the Charge was 146 px. Before a target, the range moved to the title's tag (\"3 to 7 sq., then 1A\") and the sentence is \"Which enemy?\"; once one is picked, the sentence is the card's (\"Run straight at it (3 to 7 squares), then a Basic Attack (1A).\"). <b>P5 A's \"tie side filled\"</b> belonged to a two-sided control; with P12 C's one button that flips, the button's word names the side and nothing is filled. <b>\"Charge anyway\" reads \"Charge\"</b> when blocked: with the tie button the row was 16 px too wide, and one word keeps every button in place (R5); the title's \"Blocked\" and the sentence say the rest.</p>`));
}

// ================= G8 The Charge's Basic Attack =================
{
  const c = side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg"><div class="h3-si pulse"><div class="h"><b>${lk("Charge")}</b><span class="tg">Strike</span></div><div class="bs"><button type="button" class="hb-btn">Basic Attack (1A)</button><span class="h3-sp"></span><button type="button" class="hb-btn q">Cancel</button></div></div></div>`) });
  Rs.push(section("G8", "G8 · The Charge's Basic Attack (1A)",
    "Shown when the Charge reached its target. The bronze pulse is back on top of the urgent colors (P18 C); it stops when the system asks for reduced motion. The page animates it; the two pictures are its two halves.",
    ["chargeuse"],
    [
      { html: c, cls: "still", cap: "<b>The pulse, low:</b> the urgent (purple) bar and fill, as a Reaction." },
      { html: c, cls: "half", cap: "<b>The pulse, high:</b> a bronze frame and glow, 1.6 s a beat." }
    ],
    ["P18 C: the bronze pulse and the urgent colors; no pulse under reduced motion.", "R3: 22 px buttons. R9 / P30 C: \"Strike\" at the right in normal case.", "R8: the Action's name dashed."]));
}

// ================= G9 A Reaction waiting =================
{
  const rxl = n => `<div class="rxl"><b>${lk(n)}</b><button type="button" class="hb-btn">Use · 1R</button><button type="button" class="hb-btn q">Pass</button></div>`;
  const grp = (mo, names) => `<div class="h3-si rxg"><div class="h"><span class="mo">${mo}</span><span class="tg">Reaction${names.length > 1 ? "s" : ""}</span></div>${names.map(rxl).join("")}</div>`;
  const MO = `${lk("Orc Warrior")}'s Strike would damage ${lk("Lana")}`;
  const jump = `<div class="h3-rxjump"><span class="rj-txt"><b>${lk("Lana")}</b> · ${lk("Bear the Blow")} (0R)</span><button type="button" class="hb-btn">Select</button></div>`;
  const judgeQ = Q({ head: lk("Judge"), text: "Which creature?", opts: list(["Orc Warrior", "Goblin Sneak 1", "Goblin Sneak 2", "Ogre Chieftain"].map((nm, i) => cr(nm, i + 1))), acts: SP + B("Cancel") });
  const strafe = Q({ kind: "setupbar", head: lk("Strafe"), text: "You Advance.", stat: "6 of 6 squares left", acts: B("Continue: the roll", { fill: true, icon: "fa-dice" }) + SP + B("Cancel the Action") });
  // P27's Today, put together as round 1 did: two questions stacked in one box
  const t27 = side({ inner: sit(`<div class="hb-ask">${S["setup-strafe"].match(/<div class="hb-ask">([\s\S]*?)<\/div><div class="h3-sit-urg">/)[1]}${S.judge.match(/<div class="hb-ask">([\s\S]*?)<\/div><div class="h3-sit-urg">/)[1]}</div><div class="h3-sit-urg"></div>`), n: 2 });
  Rs.push(section("G9", "G9 · A Reaction waiting (Use / Pass), and two questions at once",
    "One sentence for the moment, a line per Reaction under it (P23 A), fixed at the pane's top above anything else (P9 A). The creature's name pings it, the Action's name opens its card (R8). And one question at a time: a second waits as one line, \"Next: ...\" (P27 B).",
    ["rx", "rx2", "crowded", [t27, "<code>setup-strafe</code> + <code>judge</code> in one box, as <code>hudAskSlot</code> stacks them (put together)"]],
    [
      { html: side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg">${grp(`${lk("Orc Warrior")} moves`, ["Rebuke"])}</div>`) }), cap: "<b>One Reaction:</b> the moment, then Rebuke with Use and Pass on its line." },
      { html: side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg">${grp(MO, ["Shield of Faith", "Bulwark of Faith"])}${jump}</div>`), n: 3 }), cap: "<b>Two Reactions on one moment</b> and Lana's: the sentence once; all three fit (today 153 px, scrolled)." },
      { html: side({ inner: sit(`<div class="h3-sit-urg">${grp(MO, ["Shield of Faith", "Bulwark of Faith"])}</div><div class="scr">${`<div class="hb-ask">${judgeQ}</div>`}</div>`, { pin: true }), n: 3 }), cap: "<b>The two fixed at the top above a question</b> (Judge): the question scrolls under them; Use and Pass are always whole." },
      { html: Cq(strafe, { next: `Next: <b>${lk("Judge")}</b>, which creature?`, n: 2 }), cap: "<b>Two questions:</b> Strafe's movement is asked; Judge waits as one line and takes its place when Strafe's closes (P27 B)." }
    ],
    ["P23 A: one sentence for the moment, a line per Reaction (12 px names, 22 px Use / Pass).",
      "R10 / P9 A: Reactions fixed at the pane's top; the rest scrolls under them.",
      "R10 / P27 B: one question at a time; \"Next: ...\" as one muted line. R10 / P21 B: no keys line.",
      "R8: Orc Warrior and Lana ping their tokens; Rebuke, Shield of Faith ... open their cards.",
      "R9 / P30 C: \"Reaction\" at the right in normal case. P29 A only (Lucas didn't take P29 B): the moment names \"Orc Warrior\" as today."]));
}

// ================= G10 Another creature's Reaction =================
Rs.push(section("G10", "G10 · Another creature's Reaction (Select)",
  "As today, with rule 8 on the names and the one button.",
  ["rxjump"],
  [{ html: side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg"><div class="h3-rxjump"><span class="rj-txt"><b>${lk("Kaela")}</b> · ${lk("Snap Shot")} (1R)</span><button type="button" class="hb-btn">Select</button></div></div>`) }), cap: "<b>Kaela's Snap Shot:</b> Kaela pings her token, Snap Shot opens its card, Select jumps to her." }],
  ["R8: the creature's and the Action's names dashed.", "R2, R3: 12 px; Select 22 px."]));

// ================= G11 Granted =================
{
  const gr = (src, use, wait) => `<div class="hb-gr glow${wait ? " wait" : ""}"><div class="hb-grh"><span class="src">Granted by ${lk(src)}</span><button type="button" class="hb-btn q">Cancel</button></div><div class="hb-ln"><b>${use}</b><span class="free">0 AP</span><span class="hb-sts"><button type="button" class="hb-st" aria-label="Use ${use.replace(/<[^>]+>/g, "")}, 0 AP">Use</button></span></div></div>`;
  const c = side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg"></div><div class="h3-sit-avail">${gr("Slip Away", "Interact", true)}${gr("Quick Shots", `Basic Attack → ${lk("Goblin Sneak 2")}`)}</div>`, { urgent: false }), n: 2, urg: false });
  Rs.push(section("G11", "G11 · Granted",
    "The line kept; the stamp is 22 px and reads Use (P17 B); the cost a muted word after the name; and the glow of P18 (a granted use is used at once). Drawn: the glow's two halves.",
    ["granted"],
    [
      { html: c, cls: "still", cap: "<b>The glow, low.</b> Slip Away's Interact and Quick Shots' Basic Attack." },
      { html: c, cls: "half", cap: "<b>The glow, high:</b> the bronze frame of G8, on Granted's own colors (not purple)." }
    ],
    ["P17 B: the stamp 22 px, \"Use\"; \"0 AP\" a muted word after the name.", "Lucas's note on P17: the same glow as P18, stopped under reduced motion.", "R3: Cancel 22 px. R8: Slip Away, Quick Shots, Goblin Sneak 2 dashed."],
    `<p><b>Assumed:</b> \"the glow like P18\" is the bronze pulse only. P18 C also paints the entry purple, but purple means a Reaction (the urgent list), and a granted use is not one, so Granted keeps its gold bar.</p>`));
}

// ================= G12 Prone / Grabbed / Immobilized / Unloaded =================
Rs.push(section("G12", "G12 · Prone / Grabbed / Immobilized / Unloaded",
  "Stand and Break Free filled, the rest outlined (P15 A and Lucas's note).",
  ["prone", "extras"],
  [
    { html: side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg"></div><div class="h3-sit-avail">${ent("Prone", "Move", hb("Stand · 1 AP") + hb("Crawl 1 · 1 AP", { q: true }) + hb("Crawl 3 · 2 AP", { q: true }) + hb("Break Free · 1 AP"))}</div>`, { urgent: false }), urg: false }), cap: "<b>Prone and Grabbed:</b> Stand and Break Free filled, the two Crawls outlined." },
    { html: side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg"></div><div class="h3-sit-avail">${ent("Immobilized", "Move", hb("Break Free · 1 AP"))}${ent("Unloaded · Hunting Bow, Recurve Bow", "Weapon", hb("Reload · 1 AP") + hb("Reload · 2 AP", { off: true }))}</div>`, { urgent: false }), n: 2, urg: false }), cap: "<b>Immobilized; Unloaded:</b> the Version that can't be used is an outline in faint ink (R4), in its place." }
  ],
  ["P15 A + note: Stand and Break Free filled, the rest outlined.", "R3: 22 px, 12 px semibold. R4: off = outline (was 45% opacity).", "R9 / P30 C: Move, Weapon at the right in normal case."]));

// ================= G13 Hiding =================
{
  const SV = { u: '<svg class="hm" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.4 2.4"/></svg>', h: '<svg class="hm" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 2.5A5.5 5.5 0 0 0 8 13.5Z" fill="currentColor"/></svg>' };
  const row = (nm, s) => `<div class="h3-hd-r">${SV[s]}<span class="nm">${lk(nm)}</span><button type="button" class="hb-btn q h3-hd-st">${s === "u" ? "Unsensed" : "Hidden"}</button><button type="button" class="h3-hd-x" aria-label="Remove ${nm}">✕</button></div>`;
  const h = `<div class="h3-si h3-hd"><button type="button" class="h h3-hd-fold" aria-expanded="true"><b>Hiding</b><span class="tg">from Hide · 2</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button><div class="h3-hd-add"><div class="t">Add against <b>${lk("Ogre Chieftain")}</b>:</div><div class="bs"><button type="button" class="hb-btn q">${SV.u}Unsensed</button><button type="button" class="hb-btn q">${SV.h}Hidden</button></div></div>${row("Goblin Sneak 1", "u")}${row("Orc Warrior", "h")}</div>`;
  Rs.push(section("G13", "G13 · Hiding",
    "22 px hit areas (P14 A); Unsensed and Hidden the same width (Lucas's note). The dashed square on ✕ in round 1 was only a marker; here the area is drawn as it would be (invisible).",
    ["hiding"],
    [{ html: side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg"></div><div class="h3-sit-avail">${h}</div>`, { urgent: false }), urg: false }), cap: "<b>Hiding,</b> a target to add, two rows: every row 22 px; the state button 72 px whatever its word; ✕ 22 x 22 px." }],
    ["P14 A: 22 x 22 px hit areas (✕, the title, each row).", "Note on P14: Unsensed and Hidden the same width (in the rows and in Add).", "R2: rows at 12 px (they are what is read). R8: the creatures' names dashed (ping).", "R9 / P30 C: \"from Hide · 2\" in normal case."]));
}

// ================= G14 Marks =================
{
  const mrow = (icon, nm, what) => `<div class="h3-hd-r h3-mk-r"><i class="fa-solid ${icon} hm" aria-hidden="true"></i><span class="nm">${lk(nm)}</span><span class="h3-mk-what">${what}</span><button type="button" class="h3-hd-x" aria-label="Remove ${what}">✕</button></div>`;
  const m = `<div class="h3-si h3-hd h3-mk"><button type="button" class="h h3-hd-fold" aria-expanded="true"><b>Marks</b><span class="tg">by you · 2</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>${mrow("fa-crosshairs", "Orc Warrior", "Judged")}${mrow("fa-link", "Goblin Sneak 2", "Taunted")}</div><div class="h3-si h3-hd h3-mk"><button type="button" class="h h3-hd-fold" aria-expanded="true"><b>Marked by</b><span class="tg">others · 1</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>${mrow("fa-crosshairs", "Durgan", "Bound Ally")}</div>`;
  Rs.push(section("G14", "G14 · Marks / Marked by",
    "The condition's word as plain text, not a button-looking label (P15 A).",
    ["marks"],
    [{ html: side({ inner: sit(`<div class="hb-ask"></div><div class="h3-sit-urg"></div><div class="h3-sit-avail">${m}</div>`, { urgent: false }), n: 2, urg: false }), cap: "<b>Marks and Marked by:</b> Judged, Taunted, Bound Ally as muted words; names dashed; ✕ 22 x 22 px. 131 px of 132." }],
    ["P15 A: the condition's word as plain text.", "P14 A: ✕ and rows 22 px. R8: names dashed (ping).", "R9 / P30 C: tags in normal case."]));
}

// ---------------------------------------------------------------- the page
const vsrc = readFileSync(join(HERE, "final.css"), "utf8");
const [frules, fraw = ""] = vsrc.split("/* ==RAW== */");
const splitTop = s => { const out = []; let d = 0, cur = ""; for (const ch of s) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
const fcss = frules.replace(/\/\*[\s\S]*?\*\//g, "").replace(/([^{}]+)\{([^}]*)\}/g, (m0, sel, decl) => {
  const sels = splitTop(sel).map(s => { const k = s.match(/^\.fin((?:\.[\w-]+)*)\s+(.*)$/) ?? s.match(/^\.fin((?:\.[\w-]+)*)()$/); if (!k) throw new Error(`final.css: ${s}`); return `.mk.fin${k[1]} .twod12-hud${k[2] ? ` ${k[2]}` : ""}`; });
  return `${sels.join(",\n")} { ${decl.split(";").map(x => x.trim()).filter(Boolean).map(x => `${x} !important`).join("; ")}; }\n`;
}) + fraw;

const PAGE = `/* the review page's own look: every color a token of styles/tokens.css (the body carries .theme-dark / .theme-light) */
html { overflow-x: hidden; overflow-y: auto; height: auto; }
body.pg { margin: 0; padding: 16px 16px 60px; font: 15px/1.45 var(--ui-font-body); background: var(--ui-bg); color: var(--ui-ink); overflow: visible; height: auto; min-width: 0; }
.pg h1 { font: 600 28px/1.2 var(--ui-font-display); margin: 0 0 8px; color: var(--ui-ink); border: 0; text-transform: none; letter-spacing: 0; }
.pg h2 { font: 600 21px/1.25 var(--ui-font-display); margin: 0 0 6px; padding: 0; border: 0; color: var(--ui-ink); text-transform: none; letter-spacing: 0; }
.pg p { margin: 0 0 8px; max-width: 920px; }
.pg code { font: 13px/1.3 ui-monospace, Menlo, Consolas, monospace; background: transparent; color: inherit; padding: 0; border: 0; }
.pg .dim { color: var(--ui-mute); }
.pgh { border-bottom: 1px solid var(--ui-border); padding-bottom: 12px; margin-bottom: 4px; max-width: 1360px; }
.ctl { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 10px; }
.ctl span { font-weight: 600; margin-right: 2px; }
.ctl button { font: 600 14px/1 var(--ui-font-body); height: 30px; padding: 0 12px; border: 1px solid var(--ui-btn-secondary-border); background: var(--ui-btn-secondary-bg); color: var(--ui-ink); border-radius: var(--ui-radius-sm); cursor: pointer; width: auto; margin: 0; }
.ctl button.on { background: var(--ui-btn-primary-bg); border-color: transparent; color: var(--ui-btn-primary-ink); }
.pgn { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 14px; }
.pgn a, .pg a { color: var(--ui-gold); }
.sec { padding: 24px 0 12px; border-bottom: 1px solid var(--ui-border); max-width: 1360px; }
.cmp { display: flex; flex-wrap: wrap; gap: 16px 28px; align-items: flex-start; margin-top: 10px; }
.cmp figure { margin: 0; min-width: 0; }
.vl { font: 600 17px/1.3 var(--ui-font-display); margin: 0 0 6px; }
.tdy { flex: none; width: 298px; padding-right: 28px; border-right: 1px solid var(--ui-hairline); }
.chs { flex: 1 1 300px; }
.states { display: flex; flex-wrap: wrap; gap: 16px 18px; align-items: flex-start; }
.st1 { width: 298px; flex: none; margin-bottom: 6px; }
.st1:has(.wide) { width: 660px; max-width: 100%; overflow-x: auto; direction: rtl; }
.st1:has(.wide) > * { direction: ltr; }
.cap { font-size: 13.5px; line-height: 1.35; margin-top: 5px; }
.tdy .cap { color: var(--ui-mute); font-size: 12.5px; }
.tdy figcaption { font-size: 13px; }
.chg { margin-top: 12px; max-width: 920px; font-size: 14px; }
.chg ul { margin: 4px 0 0; padding-left: 20px; }
.chg li { margin: 0 0 2px; }
.notes p { border-left: 3px solid var(--ui-rule-gold); padding: 2px 0 2px 10px; margin: 12px 0 0; font-size: 14.5px; }
.x2 { margin-top: 18px; }
.x2 summary { cursor: pointer; font: 600 15px/1.3 var(--ui-font-display); color: var(--ui-mute); }
.x2in { overflow-x: auto; padding-bottom: 6px; }
.x2in .cmp { flex-wrap: nowrap; width: max-content; }
.x2in .tdy { width: 596px; }
.x2in .chs { flex: none; }
.x2in .states { flex-wrap: nowrap; }
.x2in .st1 { width: 596px; }
.x2in .st1:has(.wide) { width: 1320px; max-width: none; }
.x2in .mk { zoom: 2; }
.x2in .cap { max-width: 596px; }
.pgf { padding-top: 16px; font-size: 14px; color: var(--ui-mute); max-width: 1000px; }
/* a column: the HUD's right column alone (298 x 172 px), cut out of the whole bar, as round 1 drew it */
.mk { position: relative; width: 298px; height: 172px; overflow: hidden; outline: 1px solid var(--ui-border); background: var(--ui-bg); }
.mk .hudpos { position: absolute; left: -631px; top: -2px; width: 1000px; }
.mk .twod12-hud { position: relative !important; left: 0 !important; right: auto !important; bottom: auto !important; top: auto !important; width: 1000px !important; transform: none !important; margin: 0 !important; }
.mk .h3-wrap { backdrop-filter: none !important; box-shadow: none !important; }
.mk .hud-ask { backdrop-filter: none !important; }
/* harness only: Font Awesome is not available; an icon is a 1em pale square */
.mk .fa-solid { display: inline-block; width: 1em; height: 1em; background: currentColor; opacity: .35; vertical-align: -1px; flex: none; }
@media (max-width: 700px) { .tdy { border-right: 0; padding-right: 0; } .pg h1 { font-size: 23px; } }
`;

const INTRO = `<p>Round 2 of the Situational tab's review: <b>the design Lucas chose</b>, every answer of <code>decisions.md</code> applied together, to confirm before anything is built. Each group shows <b>Today</b> (the replica of the system, unchanged) beside <b>Chosen</b>, at the real size (the HUD's right column, 298 x 172 px; the tab's pane 279 x 132 px), then at 2x for reading. Under each Chosen column, what changed and the decision it applies: <b>R1-R12</b> are <code>decisions.md</code>'s rules for every entry, <b>P1-P30, L2, L3</b> the README's problems.</p>
<p class="dim">Icons are pale squares and pictures are drawn placeholders (no Font Awesome, no token art). A dashed underline marks a name that can be clicked (R8). Nothing under <code>foundry/twod12</code> was changed.</p>`;
const ASKED = `<section class="sec" id="open"><h2>Look at first</h2><p>The places where <code>decisions.md</code> was read one way, or where 132 px forced a change, are in the notes under each group. In short:</p><ul class="chg">
<li><b>G1:</b> \"two-way\" read as a single swap button that goes both ways (Advance, then Evade), not P25 C's two-sided control. Tumble's and Sneak's Specials are a paragraph: cut at two lines they say little.</li>
<li><b>G3:</b> the Forced Movement's title still names the creature moved (P29 A is about one's own movement and Setups). \"Take back a step\" is written \"Back a step\" to keep three buttons on one row.</li>
<li><b>G4:</b> the Emanation around the user gets the placement bar (Claude's reading); Place / Apply as the main button; Tab is the Ties on a Line and \"You too\" on a Burst or an Emanation.</li>
<li><b>G5, G7:</b> two sentences were reworded to fit 132 px (Move back; the Charge before a target). P5 A's filled tie side has nothing to fill once the Ties are one button (P12 C). \"Charge anyway\" reads \"Charge\" when blocked (it didn't fit with the tie button).</li>
<li><b>G6:</b> the middle panel's buttons sit on its bottom edge, so Cancel doesn't move with the squad's size; 8 Minions fit, 9 or more would scroll.</li>
<li><b>G11:</b> the glow is the bronze pulse only, not P18 C's purple.</li></ul></section>`;

const body = `<header class="pgh"><h1>The Situational tab: the chosen design</h1>
<div class="ctl"><span>Theme</span><button type="button" data-theme="dark" class="on">Dark</button><button type="button" data-theme="light">Light</button></div>
${INTRO}<nav class="pgn"><a href="#open">Look at first</a>${Rs.map(s => `<a href="#${s.id}">${s.title.split(" · ")[0]}</a>`).join("")}</nav></header>
${ASKED}
${Rs.map(s => s.html).join("\n")}
<footer class="pgf">${Rs.length} groups · ${nCols / 2} columns (each drawn at 1x and 2x) · built by <code>node final.mjs</code> from <code>replica/build.mjs</code>, <code>final.css</code> and the system's stylesheets.</footer>`;
const SCRIPT = `<script>
for (const b of document.querySelectorAll(".ctl button")) b.addEventListener("click", () => {
  document.body.classList.toggle("theme-dark", b.dataset.theme === "dark"); document.body.classList.toggle("theme-light", b.dataset.theme === "light");
  for (const o of document.querySelectorAll(".ctl button")) o.classList.toggle("on", o === b);
});
if (new URLSearchParams(location.search).get("theme") === "light") document.querySelector('[data-theme="light"]').click();
for (const b of document.querySelectorAll(".mk button")) b.addEventListener("click", e => e.preventDefault());
</script>`;
const GF = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,200..900;1,200..900&family=Source+Serif+4:wght@200..900&display=swap">`;
const head = css => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Situational Tab, Chosen</title>
${GF}
<style>${css}</style>
</head><body class="theme-dark pg">${body}${SCRIPT}</body></html>`;

const SYS = ["system.css", "theme.css", "tokens.css", "primitives.css", "cards-chat.css", "stack.css", "items-dialogs.css", "actor-sheets.css", "hud.css", "chrome.css", "overlays.css"];
const sysCss = SYS.map(f => readFileSync(join(ST, f), "utf8")).join("\n");
// the full page (every stylesheet): the reference for the trim and the check
const full = head(`${sysCss}\n${PAGE}\n${fcss}`);
writeFileSync(join(TMP, "full.html"), full);

// local copies of the same fonts for the checks and the pictures (Chromium here doesn't go through the proxy)
const LOCALFONTS = `@font-face { font-family: "Source Sans 3"; font-weight: 200 900; src: url("file://${FONTS}source-sans-3.woff2") format("woff2"); }
@font-face { font-family: "Source Sans 3"; font-weight: 200 900; font-style: italic; src: url("file://${FONTS}source-sans-3-italic.woff2") format("woff2"); }
@font-face { font-family: "Source Serif 4"; font-weight: 200 900; src: url("file://${FONTS}source-serif-4.woff2") format("woff2"); }`;

const br = await chromium.launch();
const open = async (file, theme = "dark", width = 1400, scale = 1) => {
  const p = await br.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: scale });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto("file://" + file + (theme === "light" ? "?theme=light" : ""));
  await p.addStyleTag({ content: LOCALFONTS }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  return p;
};

// ---- trim: keep only the rules that match something on the page (in either theme; :hover and the like stripped first).
// The rules are cut from the source text (Chromium's cssText loses shorthands written with var()); the browser only says which selectors match.
const parseCss = css => {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  const readTo = stops => { let d = 0, q = null, o = ""; for (; i < css.length; i++) { const c = css[i]; if (q) { o += c; if (c === "\\") { o += css[++i]; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; o += c; continue; } if (c === "(") d++; if (c === ")") d--; if (!d && stops.includes(c)) return o; o += c; } return o; };
  const block = () => { let d = 0, o = ""; for (; i < css.length; i++) { const c = css[i]; o += c; if (c === "{") d++; if (c === "}") { d--; if (!d) { i++; return o; } } } return o; };
  const nodes = () => { const out = []; for (;;) { while (i < css.length && /\s/.test(css[i])) i++; if (i >= css.length || css[i] === "}") { i++; return out; }
    const pre = readTo("{;").trim(); if (css[i] === ";") { i++; out.push({ raw: pre + ";" }); continue; }
    if (/^@(media|supports|layer|container)/.test(pre)) { i++; out.push({ at: pre, kids: nodes() }); continue; }
    const body = block(); if (pre.startsWith("@")) out.push({ raw: pre + " " + body, kf: (pre.match(/^@(?:-webkit-)?keyframes\s+([\w-]+)/) ?? [])[1], ff: pre.startsWith("@font-face") }); else out.push({ sel: pre, raw: pre + " " + body }); } };
  return nodes();
};
const tree = parseCss(`${sysCss}\n${PAGE}\n${fcss}`);
const sels = []; (function collect(ns) { for (const n of ns) { if (n.sel) sels.push(n.sel); if (n.kids) collect(n.kids); } })(tree);
const pf = await open(join(TMP, "full.html"));
const hit = await pf.evaluate(list => {
  const strip = s => s.replace(/::?(-webkit-[\w-]+|-moz-[\w-]+|before|after|placeholder|selection|marker|backdrop)(\([^)]*\))?/g, "").replace(/:(hover|focus-visible|focus-within|focus|active|visited|link)\b/g, "");
  const swaps = s => [s, s.replace(/theme-light/g, "theme-dark"), s.replace(/theme-dark/g, "theme-light")];
  const one = sel => { for (const v of swaps(strip(sel))) { try { if (document.querySelector(v.trim() || "*")) return true; } catch (e) { return true; } } return false; };
  const split = s => { const out = []; let d = 0, cur = ""; for (const ch of s) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; };
  return list.map(s => split(s).some(one));
}, sels);
await pf.close();
let k = 0;
const emit = ns => ns.map(n => { if (n.sel) return hit[k++] ? n.raw + "\n" : ""; if (n.kids) { const inner = emit(n.kids); return inner ? `${n.at} {\n${inner}}\n` : ""; } if (n.ff || n.kf) return ""; return n.raw + "\n"; }).join("");
let kept = emit(tree);
const kfAll = []; (function collect(ns) { for (const n of ns) { if (n.kf) kfAll.push(n); if (n.kids) collect(n.kids); } })(tree);
kept += kfAll.filter(n => new RegExp(`animation(-name)?\\s*:[^;}]*\\b${n.kf}\\b`).test(kept)).map(n => n.raw).join("\n");
const trimmed = head(kept);
writeFileSync(join(HERE, "final.html"), trimmed);
console.log(`final.html ${(trimmed.length / 1024).toFixed(0)} KB (the full CSS would be ${(full.length / 1024).toFixed(0)} KB)`);

// ---- the check: every column (Today and Chosen) draws the same with the trimmed CSS as with the full CSS, in both themes
const snap = () => [...document.querySelectorAll(".mk")].map(mk => { const o = mk.getBoundingClientRect(); return [...mk.querySelectorAll(".h3-side *, .hud-ask *")].map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.className?.baseVal ?? e.className, Math.round(r.left - o.left), Math.round(r.top - o.top), Math.round(r.width), Math.round(r.height), c.color, c.backgroundColor, c.fontSize, c.fontWeight, c.fontFamily.split(",")[0], c.borderLeftColor, c.opacity, c.textDecorationStyle].join("|"); }); });
let bad = 0;
for (const theme of ["dark", "light"]) {
  const a = await open(join(TMP, "full.html"), theme), b = await open(join(HERE, "final.html"), theme);
  await a.addStyleTag({ content: "*{animation:none!important}" }); await b.addStyleTag({ content: "*{animation:none!important}" });
  const A = await a.evaluate(snap), Bs = await b.evaluate(snap);
  A.forEach((col, i) => { const d = col.map((x, j) => x !== Bs[i][j] ? x + "  <>  " + Bs[i][j] : null).filter(Boolean); if (d.length || col.length !== Bs[i].length) { bad++; if (bad < 6) console.log(theme, "column", i, "differs", d.slice(0, 3)); } });
  console.log(theme, A.length, "columns compared");
  await a.close(); await b.close();
}
console.log(bad ? `${bad} columns differ between the trimmed and the full CSS` : "ok: every column draws the same with the trimmed CSS (box, color, fill, font, border, opacity)");

// ---- overflow report: a Chosen pane whose content is taller than it
{
  const p = await open(join(HERE, "final.html"));
  const over = await p.evaluate(() => [...document.querySelectorAll(".cmp:not(.x2in .cmp) .chs .mk")].map((mk, i) => {
    const pane = mk.querySelector(".hud-ask > .twod12-linebar") ? mk.querySelector(".hud-ask") : mk.querySelector(".h3-sit"); if (!pane) return null;
    const inner = pane.querySelector(".scr") ?? pane;
    const wide = [...mk.querySelectorAll(".lb-acts, .lb-head, .h, .bs, .rxl")].filter(e => e.scrollWidth > e.clientWidth + 1).length;
    return { i, sec: mk.closest("section").id, h: pane.clientHeight, sh: pane.scrollHeight, inner: inner.scrollHeight - inner.clientHeight, wide };
  }).filter(Boolean));
  for (const o of over) console.log(o.sec, "col", o.i, `pane ${o.h} content ${o.sh}`, o.sh > o.h + 1 ? "OVERFLOW" : "", o.wide ? `wide:${o.wide}` : "");
  // the 420 px and 1400 px views
  for (const [w, t] of [[1400, "dark"], [420, "dark"], [420, "light"]]) { const q = await open(join(HERE, "final.html"), t, w); await q.screenshot({ path: join(TMP, `v${w}-${t}.png`), clip: { x: 0, y: 0, width: w, height: 2600 } }); const sw = await q.evaluate(() => document.documentElement.scrollWidth); console.log(`view ${w} ${t}: scrollWidth ${sw}`); await q.close(); }
  await p.close();
}

if (process.argv[2] === "shoot") {
  for (const theme of ["dark", "light"]) {
    const p = await open(join(HERE, "final.html"), theme, 1400, 2);
    await p.addStyleTag({ content: "*{animation:none!important}" });
    const h = await p.evaluate(() => document.documentElement.scrollHeight), dir = TMP, TILE = 2000, tiles = [];
    await p.setViewportSize({ width: 1400, height: TILE });
    for (let y = 0; y < h; y += TILE) { const hh = Math.min(TILE, h - y); await p.evaluate(yy => window.scrollTo(0, yy), y); await p.waitForTimeout(120); const sy = await p.evaluate(() => window.scrollY), f = join(dir, `t-${theme}-${tiles.length}.png`); await p.screenshot({ path: f, clip: { x: 0, y: y - sy, width: 1400, height: hh } }); tiles.push(f); }
    execFileSync("python3", ["-c", `
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ims = [Image.open(f) for f in sys.argv[2:]]
out = Image.new("RGB", (ims[0].width, sum(i.height for i in ims)))
y = 0
for i in ims:
    out.paste(i, (0, y)); y += i.height
out = out.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
out.save(sys.argv[1], optimize=True)
print(sys.argv[1], out.size)
`, join(HERE, `final-${theme}.png`), ...tiles], { stdio: "inherit" });
    await p.close();
  }
}
await br.close();
console.log("tmp:", TMP);
