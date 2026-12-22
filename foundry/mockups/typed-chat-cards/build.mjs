// Mockup: a typed chat message that holds chips, and the two-weapon roll dialog. Nothing in foundry/twod12 changes.
//   node foundry/mockups/typed-chat-cards/build.mjs && node foundry/mockups/typed-chat-cards/shots.cjs
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = fileURLToPath(new URL("../../twod12/", import.meta.url));
const read = f => fs.readFileSync(SYS + f, "utf8");
const b64 = f => fs.readFileSync(SYS + f).toString("base64");
const ic = n => { const [vb, d] = ICONS[n]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const tokens = read("styles/tokens.css");
// the roll dialog's own rules, copied from the real stylesheet by line (the dual table, the counts, the ledger)
const dlgLines = read("styles/items-dialogs.css").split("\n");
const dlgCss = [[230, 232], [389, 396], [1496, 1498], [1510, 1527], [1589, 1712]].map(([a, b]) => dlgLines.slice(a - 1, b).join("\n")).join("\n");

/* ---------- chips ---------- */
const CH = {
  pressed: ["Condition", "triangle-exclamation", "Pressed 1", "Apply"],
  save14: ["Save", "shield-halved", "Body Save DC 14", "Roll"],
  save15: ["Save", "shield-halved", "Body Save DC 15", "Roll"],
  dmg: ["Damage", "heart", "2d6 Blunt", "Roll"]
};
const WHO = "Orc Warrior, Goblin Sneak";
// the real markup (inline.mjs mkEl): a.twod12-inline > i + span.ti-name
const chip = (k, state = "") => { const [kind, icon, label] = CH[k];
  const a = `<a class="twod12-inline${state ? " " + state : ""}" data-twod12-inline="${kind}"><i>${ic(state.startsWith("used") ? "check" : icon)}</i> <span class="ti-name">${label}</span></a>`;
  return state === "used" ? `${a} <span class="tc-who">${WHO}</span>` : state === "none" ? `${a} <span class="tc-none">no target</span>` : a; };
const word = k => `<b class="gw">${CH[k][2]}</b>`;
const row = (k, state = "") => { const [, icon, label, verb] = CH[k];
  const right = state === "used" ? `<span class="tb-who">${WHO}</span>` : state === "none" ? `<span class="tb-none">no target</span>` : `<span class="tb-verb">${verb}</span>`;
  return `<div class="tb-row${state ? " " + state : ""}"><i>${ic(state === "used" ? "check" : icon)}</i><span class="tb-name">${label}</span>${right}</div>`; };
const foot = (k, state) => `<div class="tcf-row${state === "none" ? " none" : ""}"><span class="k">${CH[k][2]}</span><span class="v">${state === "none" ? "no target" : WHO.split(", ").map(n => `<b>${n}</b>`).join(", ")}</span></div>`;

/* ---------- the four typed messages ---------- */
const msg = (who, time, body, cls = "") => `<li class="chat-message${cls ? " " + cls : ""}"><header class="message-header"><h4 class="message-sender">${who}</h4><span class="message-metadata">${time}</span></header><div class="message-content">${body}</div></li>`;
const T2 = c => `The floor gives way. Each creature on it makes a ${c("save14")}. On a failure it is ${c("pressed")}.`;
const T3 = c => `Stone falls on the four squares under the arch. Each creature there takes ${c("dmg")}, then makes a ${c("save15")} or stays pinned until its next turn.`;
const PLAIN = msg("Sylwen", "4:41 AM", `<p>I check the door for traps before anyone touches it.</p>`);
const M = {
  today: s => [
    msg("Gamemaster", "4:37 AM", `<p>${chip("pressed")}</p>`),
    msg("Gamemaster", "4:38 AM", `<p>${T2(chip)}</p>`),
    msg("Gamemaster", "4:40 AM", `<p><strong>Collapsing ceiling</strong></p><p>${T3(chip)}</p>`), PLAIN],
  a: s => [
    msg("Gamemaster", "4:37 AM", `<p>${chip("pressed", s[0])}</p>`, "opt-a"),
    msg("Gamemaster", "4:38 AM", `<p>${T2(k => chip(k, k === "save14" ? s[1] : ""))}</p>`, "opt-a"),
    msg("Gamemaster", "4:40 AM", `<p><strong>Collapsing ceiling</strong></p><p>${T3(chip)}</p>`, "opt-a"), PLAIN],
  b: s => [
    msg("Gamemaster", "4:37 AM", `<div class="tb">${row("pressed", s[0])}</div>`),
    msg("Gamemaster", "4:38 AM", `<div class="tb"><div class="tb-text">${T2(word)}</div>${row("save14", s[1])}${row("pressed")}</div>`),
    msg("Gamemaster", "4:40 AM", `<div class="tb"><div class="ahead"><b>Collapsing ceiling</b></div><div class="tb-text">${T3(word)}</div>${row("dmg")}${row("save15")}</div>`), PLAIN],
  c: s => [
    msg("Gamemaster", "4:37 AM", `<div class="tcd opt-a"><div class="tc-text">${chip("pressed", s[0] ? s[0] + " bare" : "")}</div>${s[0] ? `<div class="tc-foot">${foot("pressed", s[0])}</div>` : ""}</div>`),
    msg("Gamemaster", "4:38 AM", `<div class="tcd opt-a"><div class="tc-text">${T2(k => chip(k, k === "save14" && s[1] ? s[1] + " bare" : ""))}</div>${s[1] ? `<div class="tc-foot">${foot("save14", s[1])}</div>` : ""}</div>`),
    msg("Gamemaster", "4:40 AM", `<div class="tcd opt-a"><div class="ahead"><b>Collapsing ceiling</b></div><div class="tc-text">${T3(chip)}</div></div>`), PLAIN]
};
// the states, one specimen each
const STATES = [["Ready", ""], ["Hover", "hover"], ["Used", "used"], ["No target", "none"]];
const states = o => `<div class="states">${STATES.map(([name, s]) => `<div class="st"><span class="st-l">${name}</span>${
  o === "a" ? `<li class="chat-message opt-a"><div class="message-content"><p>${chip("pressed", s)}</p></div></li>`
  : o === "b" ? `<li class="chat-message"><div class="message-content"><div class="tb">${row("pressed", s)}</div></div></li>`
  : `<li class="chat-message"><div class="message-content"><div class="tcd opt-a"><div class="tc-text">${chip("pressed", s === "used" || s === "none" ? s + " bare" : s)}</div>${s === "used" || s === "none" ? `<div class="tc-foot">${foot("pressed", s)}</div>` : ""}</div></div></li>`}</div>`).join("")}</div>`;
const side = (o, theme, s = ["", o === "today" ? "" : "used"]) => `<div class="side theme-${theme}" id="${o}-${theme}"><span class="tag">${theme}</span><ol class="chat-log">${M[o](s).join("")}</ol>${o === "today" ? "" : states(o)}</div>`;
const option = (o, title, what, rec = "") => `<section class="opt"><h3>${title}${rec ? ` <span class="rec">Recommended</span>` : ""}</h3><p class="what">${what}</p>${rec ? `<p class="what"><b>Why:</b> ${rec}</p>` : ""}<div class="pair">${side(o, "dark")}${side(o, "light")}</div></section>`;

/* ---------- the roll dialog with two weapons ---------- */
const pv = t => `<span class="rdc-pv v"><i class="rd-pv">${ic("heart")}</i> ${t} <b class="rd-sub">${t === "0" ? "" : ""}</b></span>`;
const cnt = (b, n) => `<span class="rd-cnt"><span class="up">▲${b}</span> <span class="down">▼${n}</span></span>`;
const chev = '<svg class="rd-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg>';
const line = (cls, amt, name, src, l2 = "") => `<div class="rd-line on live"><button type="button" class="rd-ltog"><span class="rd-box"></span><span class="rd-amt ${cls}">${amt}</span><span class="rd-l1"><span class="rd-lname">${name}</span> <span class="rd-lsrc">${src}</span></span></button>${l2 ? `<span class="rd-l2"><span class="rd-l2in">${l2}</span></span>` : ""}</div>`;
const BOON = "Knife Work";   // a stand-in name: a 1 Boon that counts only with the Dirk
const dual = v => {
  const rolls = v === "today" ? [cnt(1, 1), cnt(1, 2)] : [cnt(1, 1), cnt(0, 2)];
  const boonBtn = `<button type="button" class="rdd-bane rdd-boon">▲1 ${BOON}</button>`, hand = `<button type="button" class="rdd-bane">▼1 Off hand (Light)</button>`;
  const notes = v === "one" ? [boonBtn, hand] : ["", hand];
  const tiers = [["0", "0"], ["2 + 1d4!", "1d4!"], ["4 + 1d4!", "1 + 1d4!"]];
  const led = [v === "one" ? "" : line("up", "▲1", BOON, v === "two" ? `· on Tobin · <b class="only">Dirk only</b>` : "· on Tobin"), line("down", "▼1", "Pressed", "· on Tobin")].join("");
  return `<div class="twod12-type"><div class="twod12 rolldlg"><div class="dlg-h"><b>Basic Attack</b><span>Tobin</span></div>
  <div class="rd-dual" style="--n:2">
    <div class="rdd-r rdd-h"><b></b><span><b>Dirk</b> <small>main hand</small></span><span><b>Buckler</b> <small>off hand</small></span></div>
    <div class="rdd-r"><b>Distance</b><span>1</span><span>1</span></div>
    ${tiers.map((t, i) => `<div class="rdd-r t${i + 1}"><b>Tier ${i + 1}</b><span>${pv(t[0])}</span><span>${pv(t[1])}</span></div>`).join("")}
    <div class="rdd-r rdd-roll"><b>Your roll</b><span><span class="rdd-dice">2d12 + 4</span> ${rolls[0]}</span><span><span class="rdd-dice">2d12 + 4</span> ${rolls[1]}</span></div>
    <div class="rdd-r rdd-notes"><b></b><span>${notes[0]}</span><span>${notes[1]}</span></div>
  </div>
  <section class="rd-roll rd-ledger"><div class="rd-grp open"><button type="button" class="rd-gh" aria-expanded="true">${chev}<b>The roll</b><span class="rd-gd">2d12 + 4 Arms, against Orc Warrior</span></button>${led}</div></section>
  </div></div>`; };
const dside = (v, theme) => `<div class="dside theme-${theme}" id="dual-${v}-${theme}"><span class="tag">${theme}</span>${dual(v)}</div>`;
const dopt = (v, title, what, rec = "") => `<section class="opt"><h3>${title}${rec ? ` <span class="rec">Recommended</span>` : ""}</h3><p class="what">${what}</p>${rec ? `<p class="what"><b>Why:</b> ${rec}</p>` : ""}<div class="pair">${dside(v, "dark")}${dside(v, "light")}</div></section>`;

const css = `
@font-face { font-family: "Source Sans 3"; font-weight: 200 900; src: url(data:font/woff2;base64,${b64("fonts/source-sans-3.woff2")}) format("woff2"); }
@font-face { font-family: "Source Serif 4"; font-weight: 200 900; src: url(data:font/woff2;base64,${b64("fonts/source-serif-4.woff2")}) format("woff2"); }
${tokens}
/* ---- the page (not part of the proposal) ---- */
* { box-sizing: border-box; }
body { margin: 0; padding: 24px 28px 60px; background: #0e0c0a; color: #d9d2c4; font: 14px/1.5 "Source Sans 3", system-ui, sans-serif; }
h1 { font: 700 24px "Source Serif 4", Georgia, serif; margin: 0 0 4px; }
h2 { font: 700 19px "Source Serif 4", Georgia, serif; margin: 44px 0 4px; padding-bottom: 4px; border-bottom: 1px solid #56432c; }
h3 { font: 700 15px "Source Sans 3", sans-serif; margin: 26px 0 2px; }
p { margin: 0 0 6px; max-width: 760px; } p.what { color: #b8a589; }
.rec { margin-left: 8px; padding: 1px 7px; border: 1px solid #a88540; color: #d1ad62; font-size: 11.5px; font-weight: 600; border-radius: 2px; }
.pair { display: flex; gap: 22px; align-items: flex-start; margin-top: 10px; flex-wrap: wrap; }
.tag { display: block; margin-bottom: 6px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; opacity: .7; }
.side { width: 324px; padding: 8px 12px 12px; }
.side.theme-dark { background: #1b1920; color: #e3e0d8; --fm-bg: #0f0e14; --fm-border: #3a3540; --fm-meta: #a09a8e; }
.side.theme-light { background: #c8c5b5; color: #1c1a17; --fm-bg: #e7e4d5; --fm-border: #9f9c8b; --fm-meta: #57544a; }
.st-l { display: block; margin: 9px 0 3px; font-size: 11px; letter-spacing: .05em; text-transform: uppercase; opacity: .75; }
.states { margin-top: 12px; padding-top: 2px; border-top: 1px dashed var(--fm-border); }
.ic { width: 1em; height: 1em; fill: currentColor; display: block; }

/* ---- Foundry's own chat message, approximated (not run) ---- */
.chat-log { list-style: none; margin: 0; padding: 0; width: 300px; display: flex; flex-direction: column; gap: 6px; }
.chat-message { list-style: none; width: 300px; padding: 6px 8px 8px; background: var(--fm-bg); border: 1px solid var(--fm-border); border-radius: 5px; font: 14px/1.45 "Source Sans 3", sans-serif; }
.message-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px; }
.message-sender { margin: 0; font: 700 14px "Source Sans 3", sans-serif; }
.message-metadata { font-size: 11.5px; color: var(--fm-meta); }
.message-content p { margin: 0 0 4px; max-width: none; } .message-content p:last-child { margin-bottom: 0; }

/* ---- TODAY: system.css's chip in a plain message (lines 113, 2686 to 2690) ---- */
a.twod12-inline { display: inline-flex; align-items: center; vertical-align: -0.12em; line-height: 1.35; padding: 0 6px; border: 1px solid #777; background: rgba(128,128,128,.18); font-weight: bold; cursor: pointer; text-decoration: none; color: inherit; }
a.twod12-inline > i:first-child { flex: none; width: 1.25em; align-self: stretch; display: inline-flex; align-items: center; justify-content: center; box-sizing: content-box; padding-right: 5px; margin-right: 3px; border-right: 1px solid rgba(0,0,0,.28); font-size: .8em; }

/* ---- A: the chip in the system's own tokens (also C's chip) ---- */
.opt-a a.twod12-inline { height: 20px; padding: 0; vertical-align: baseline; margin: 1px 0; border: 1px solid var(--ui-btn-secondary-border); border-radius: var(--ui-radius-sm); background: var(--ui-btn-secondary-bg); color: var(--ui-ink); font: 600 12.5px/18px var(--ui-font-body); }
.opt-a a.twod12-inline > i:first-child { width: 20px; padding: 0; margin: 0; border-right: 1px solid var(--ui-hairline); color: var(--ui-gold); font-size: 10.5px; }
.opt-a a.twod12-inline > .ti-name { padding: 0 7px; white-space: nowrap; }
.opt-a a.twod12-inline.hover { border-color: var(--ui-rule-gold); background: var(--ui-btn-secondary-hover); color: var(--ui-gold); }
.opt-a a.twod12-inline.used { background: transparent; border-color: var(--ui-hairline); color: var(--ui-mute); cursor: default; }
.side.theme-dark .chat-message.opt-a a.twod12-inline.used { color: #b8a589; } .side.theme-light .chat-message.opt-a a.twod12-inline.used { color: #594631; }
.opt-a a.twod12-inline.used > i:first-child { color: var(--ui-ok-ink); }
.opt-a a.twod12-inline.none { background: transparent; border-style: dashed; border-color: var(--ui-border); color: var(--ui-faint); cursor: not-allowed; }
.opt-a a.twod12-inline.none > i:first-child { color: var(--ui-faint); border-right-style: dashed; }
.opt-a .tc-who { font-size: 12.5px; font-weight: 600; }
.opt-a .tc-none { font-size: 12.5px; color: var(--ui-warn-ink); }
.opt-a a.bare + .tc-who, .opt-a a.bare + .tc-none { display: none; }

/* ---- B: a system card, the text above and a row a chip ---- */
.tb, .tcd { background: var(--ui-panel); border: 1px solid var(--ui-border); border-left: 3px solid var(--ui-rule-gold); border-radius: var(--ui-radius-md); color: var(--ui-ink); font-family: var(--ui-font-body); overflow: hidden; }
.tb > .ahead, .tcd > .ahead { padding: 5px 10px; background: var(--ui-band); border-bottom: 1px solid var(--ui-hairline); }
.tb > .ahead > b, .tcd > .ahead > b { font: 700 13.5px var(--ui-font-display); font-variant: small-caps; letter-spacing: .03em; }
.tb-text { padding: 6px 10px 7px; font-size: 13px; line-height: 1.4; border-bottom: 1px solid var(--ui-hairline); }
.tb-text .gw { font-weight: 700; }
.tb-row { display: grid; grid-template-columns: 14px minmax(0, 1fr) auto; gap: 0 8px; align-items: center; min-height: 26px; padding: 3px 10px; border-bottom: 1px solid var(--ui-hairline); font-size: 12.5px; line-height: 1.3; cursor: pointer; }
.tb-row:last-child { border-bottom: 0; }
.tb-row > i { color: var(--ui-gold); font-size: 11px; }
.tb-name { font-weight: 600; }
.tb-verb { color: var(--ui-gold); font-weight: 700; }
.tb-row.hover { background: var(--ui-hover); } .tb-row.hover .tb-verb { text-decoration: underline; }
.tb-row.used { cursor: default; } .tb-row.used > i { color: var(--ui-ok-ink); } .tb-row.used .tb-name { color: var(--ui-mute); }
.tb-who { font-weight: 600; text-align: right; }
.tb-row.none { cursor: not-allowed; } .tb-row.none > i, .tb-row.none .tb-name { color: var(--ui-faint); }
.tb-none { color: var(--ui-warn-ink); }

/* ---- C: the same card, chips kept in the sentence, a ruled foot once a chip was used ---- */
.tc-text { padding: 5px 10px 6px; font-size: 13px; line-height: 1.75; }
.tc-foot { border-top: 1px solid var(--ui-hairline); padding: 0 10px; }
.tcf-row { display: grid; grid-template-columns: max-content 1fr; gap: 0 10px; padding: 3px 0; font-size: 12.5px; border-bottom: 1px solid var(--ui-hairline); }
.tcf-row:last-child { border-bottom: 0; }
.tcf-row > .k { color: var(--ui-mute); } .tcf-row > .v { text-align: right; } .tcf-row.none > .v { color: var(--ui-warn-ink); }

/* ---- the roll dialog: the real rules, copied from items-dialogs.css ---- */
${dlgCss}
.dside { padding: 8px 12px 14px; background: #0b0908; } .dside.theme-light { background: #cfc5ae; color: #24190f; }
.twod12-type .twod12.rolldlg { width: 440px; padding: 10px 12px 12px; background: var(--ui-panel); border: 1px solid var(--ui-border); color: var(--ui-ink); font: 13px/1.4 var(--ui-font-body); }
.rolldlg .dlg-h { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid var(--ui-rule-gold); }
.rolldlg .dlg-h b { font: 700 16px var(--ui-font-display); } .rolldlg .dlg-h span { color: var(--ui-mute); font-size: 12px; }
.rolldlg button { font-family: inherit; }
.rolldlg .rd-pv { display: inline-block; font-size: 10px; margin-right: 2px; vertical-align: 0; } .rolldlg .rd-pv .ic { display: inline-block; }
.rolldlg .rd-ledger { margin-top: 8px; }
/* proposed: a Boon under its weapon's column takes the hand Bane's shape in the Boon's ink; the ledger's "Dirk only" */
.twod12-type .twod12.rolldlg .rdd-bane.rdd-boon { color: var(--ui-boon); }
.twod12-type .twod12.rolldlg .rd-lsrc .only { color: var(--ui-ink); font-weight: 700; }
`;

const html = `<!doctype html><html lang="en" class="twod12-type"><head><meta charset="utf-8"><title>Typed chat cards (mockup)</title><style>${css}</style></head><body>
<h1>Chips in a typed chat message</h1>
<p>A mockup. Nothing is built. The chat is drawn at 300px, dark and light. Foundry's own message frame is drawn by hand.</p>
<h2>Today</h2>
<p class="what">Foundry's message with the chip of system.css: a grey box in bold, the same in every theme.</p>
<div class="pair">${side("today", "dark")}${side("today", "light")}</div>
<h2>Three options</h2>
<p class="what">Each on the same four messages. In the trap message the Save was already used; every other chip is ready. Sylwen's message has no chip and is Foundry's own in all three.</p>
${option("a", "A. The chip, restyled", "Foundry's message stays; only the chip takes the system's look. Used, it goes quiet and names who it went to after it. Cost: CSS, plus the used state saved on the message; names inside a sentence make it longer.")}
${option("b", "B. A row for each chip", "A message with a chip becomes a system card: the text on top with the game words in bold, then one ruled row a chip with its verb at the right. Cost: the chips leave the sentence (the message is rewritten when drawn) and each adds 26px.")}
${option("c", "C. A card, chips in the sentence", "The system card around the text, A's chips where they were typed, a first line alone as the title band; a ruled foot appears once a chip is used and lists who it went to. Cost: a rule for what a title line is, and the foot saved on the message.", "the sentence reads as typed, and the names sit in ruled rows as on the other system cards.")}
<h2>Two weapons, one bonus</h2>
<p class="what">Tobin's Basic Attack with a Dirk (main hand) and a Buckler (off hand). He is Pressed 1 and has ${BOON}, a 1 Boon that counts only with the Dirk. The dialog's top and its buttons are left out.</p>
<h3>Today</h3><p class="what">The Boon is one line in "The roll" and both columns count it: the Buckler reads ▲1.</p>
<div class="pair">${dside("today", "dark")}${dside("today", "light")}</div>
${dopt("one", "1. Under its weapon", "The Boon sits under the Dirk's column, as the hand Bane sits under the Buckler's; a click switches it off. \"The roll\" keeps what counts for both. Cost: a column can grow by a line for each such Boon or Bane.", "what belongs to one weapon is read in one place, beside the number it changes.")}
${dopt("two", "2. Named in the ledger", "The Boon stays in \"The roll\" and its line says \"Dirk only\". The columns' numbers differ with nothing under them to say why. Cost: the eye goes from the column down to the ledger.")}
</body></html>`;
fs.writeFileSync(HERE + "index.html", html);
console.log("index.html", (html.length / 1024).toFixed(0) + " KB");
