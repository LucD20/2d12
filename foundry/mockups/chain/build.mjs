// Mockup: sequential effects, the [Chain] Keyword (Lucas, 2026-12-15: "sequential effects ... like the famous Chain Lightning: You target X
// amount, click to use the Action. It send to the chat, with all targets. GM or player can organize the order. Then click [Begin] and the
// player (or GM if player isnt on) get the roll dialog, in order. For [Tumble], Tier 1 stops the chain. For future Chain Lightning, Critical
// on the save (each creature rolls a save) stops the chain."). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/chain/build.mjs            ->  index.html, 1-before-begin.html, 2-running-stopped.html, 3-start-stack.html, 4-save-A.html, 4-save-B.html, chain.css
//   node foundry/mockups/chain/build.mjs --inline   ->  the same pages with the stylesheets and the art inside each file (to send one file)
// The cards' heads, traits, Tier pills and Save lines are drawn by the system's own chatcards.mjs / config.mjs, the start stack by
// startstack.mjs stackHtml, all with the system's real stylesheets. What the chain adds is CHAIN_CSS below (chn-* classes, only --ui-* tokens).
// The numbers are examples; Chain Lightning's card is invented for the picture (it is not designed).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
const INLINE = process.argv.includes("--inline");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(SYS + "module/chatcards.mjs"), CF = await import(SYS + "module/config.mjs"), SS = await import(SYS + "module/startstack.mjs");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ic = n => { const [vb, d] = ICONS[n]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const FA = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (ICONS[n] ? `<i class="${rest.trim()}" data-ic="${n}"${attrs}>${ic(n)}</i>` : m));
const ART = { Sylwen: "pcs/sylwen.webp", Kaela: "pcs/kaela.webp", Durgan: "pcs/durgan.png", Aveline: "pcs/aveline.png", "Goblin Sneak": "npcs/goblin-sneak.png", "Orc Warrior": "npcs/orc-warrior.png", "Ogre Chieftain": "npcs/ogre-chieftain.png" };
const src = n => (INLINE ? `data:image/${ART[n].endsWith("webp") ? "webp" : "png"};base64,${fs.readFileSync(SYSP + "art/" + ART[n]).toString("base64")}` : `../../twod12/art/${ART[n]}`);
const traits = l => CF.traitChevrons(new Set(l), { compact: true }).replace(">chain<", ">Chain<");
const top = (who, ago) => `<div class="tw-top"><span class="tw-who"><img src="${src(who)}" alt=""><b>${who}</b></span><span class="message-metadata"><time>${ago}</time><a aria-label="Delete">${ic("trash")}</a></span></div>`;

/* ------------------------------------------------------------------ the chain's parts (what chatcards.mjs would gain: a chainHtml(m, view)) */
const face = n => `<span class="chn-av"><img src="${src(n)}" alt=""></span>`;
const iconBtn = (icon, label, cls = "", off = false) => `<button type="button" class="cc-icon ${cls}" aria-label="${esc(label)}"${off ? " disabled" : ""}>${ic(icon)}</button>`;
const num = n => `<span class="chn-num">${n}</span>`;
const dcOf = l => `<span class="chn-dc">DC ${l.dc}</span>`;
/** A link before Begin. ctl: "drag" (A), "arrows" (B) or "" (someone who can't change the order). */
const linkBefore = (l, i, all, ctl, { drag = "" } = {}) => {
  const grip = ctl === "drag" ? `<span class="chn-grip" role="button" tabindex="0" aria-label="Drag ${esc(l.name)} to change the order">${ic("grip-vertical")}</span>` : "";
  const arrows = ctl === "arrows" ? `${iconBtn("chevron-up", `Move ${l.name} earlier`, "chn-mv", i === 0)}${iconBtn("chevron-down", `Move ${l.name} later`, "chn-mv", i === all.length - 1)}` : "";
  const rm = ctl ? iconBtn("xmark", `Remove ${l.name} from the chain`, "chn-rm") : "";
  return `<div class="cc-crow chn-it${drag ? ` ${drag}` : ""}">${grip}${num(i + 1)}${face(l.name)}<span class="cc-cname">${esc(l.name)}</span><span class="cc-cdef">${dcOf(l)}${arrows}${rm}</span></div>`;
};
/** A link after Begin. state: done | now | wait | stop | off (not reached). */
const linkAfter = (l, i, { save = false } = {}) => {
  const res = l.tier ? `<span class="chn-res"><b class="cc-svtot">${l.total}</b> vs DC ${l.dc}</span>` : "";
  const pill = l.tier ? CC.tierPill(l.tier, !!l.crit).replace(">T3<", l.crit ? ">Crit<" : ">T3<") : "";
  if (l.state === "done" || l.state === "stop") {
    const mark = l.state === "stop" ? `<span class="chn-stopmark">${ic("ban")} Stops</span>` : "";
    return `<div class="cc-crow chn-it ${l.state}"><button type="button" class="cc-cnbtn chn-open" aria-expanded="false" aria-label="${esc(l.name)}: show the roll">${num(i + 1)}${pill}${face(l.name)}<span class="cc-cname">${esc(l.name)}</span></button><span class="cc-cdef">${mark}${res}</span></div>`;
  }
  if (l.state === "now") {
    return `<div class="cc-crow chn-it now">${num(i + 1)}<span class="cc-pill">&ndash;</span>${face(l.name)}<span class="cc-cname">${esc(l.name)}</span><span class="cc-cdef">${l.roll ? `<button type="button" class="cc-btn small primary">Roll</button>` : '<span class="cc-muted">Rolling…</span>'}</span><div class="chn-who">${ic("dice")}<span>${l.who}</span></div></div>`;
  }
  const word = l.state === "off" ? "Not reached" : "Waiting";
  return `<div class="cc-crow chn-it ${l.state}">${num(i + 1)}<span class="cc-pill">&ndash;</span>${face(l.name)}<span class="cc-cname">${esc(l.name)}</span><span class="cc-cdef"><span class="cc-muted">${word}</span></span></div>`;
};
const chainHead = (left, right = "") => `<div class="cc-savehead chn-head"><span class="cc-sh-l">${left}</span><span class="cc-sh-r">${right}</span></div>`;
const rule = txt => `<div class="chn-rule">${ic("list-check")} ${txt}</div>`;
const retarget = iconBtn("crosshairs", "Target the selected tokens");

/* ------------------------------------------------------------------ Tumble (Sylwen) */
const TUMBLE = { name: "Tumble", freq: "atwill", cost: "1 AP", traitsHtml: traits(["instinct", "move", "chain"]) };
const tumbleText = `<div class="cc-effect full"><b>Special:</b> You move through the spaces of the creatures in the chain, in order, rolling Instinct against each one's Instinct DC. On a <b>Tier 1</b> you stop in the last square before that creature's space and your movement ends.</div>`;
const LINKS = [{ name: "Goblin Sneak", dc: 13 }, { name: "Orc Warrior", dc: 12 }, { name: "Ogre Chieftain", dc: 12 }];
const cardOpen = (m, cls, who, ago) => `<div class="cc-card ${cls}">${top(who, ago)}${CC.headHtml(m)}`;
const tumbleBefore = (ctl, { links = LINKS, dragAt = -1, viewer = "owner" } = {}) => {
  const rows = links.map((l, i, a) => linkBefore(l, i, a, ctl, { drag: i === dragAt ? "chn-drag" : i === dragAt - 1 ? "chn-drop" : "" })).join("");
  const foot = viewer === "other"
    ? `<div class="chn-ft"><span class="chn-busy">${ic("hourglass-half")} Sylwen sets the order, then begins.</span></div>`
    : `<div class="chn-ft"><span class="chn-count">${links.length} rolls, top first</span><button type="button" class="cc-btn small primary chn-begin">${ic("play")} Begin</button></div>`;
  return `${cardOpen(TUMBLE, "cc-noroll cc-m-gold chn", "Sylwen", "now")}${tumbleText}${chainHead(`<b>Chain</b><span class="cc-dot" aria-hidden="true"> · </span>${links.length} creatures`, ctl ? retarget : "")}${rule("A Tier 1 stops the chain.")}<div class="cc-crows chn-rows">${rows}</div>${foot}</div>`;
};
const tumbleAfter = (states, { end = "", margin = "cc-m-gold", sub = "" } = {}) => {
  const rows = states.map((s, i) => linkAfter({ ...LINKS[i], ...s }, i)).join("");
  return `${cardOpen(TUMBLE, `cc-noroll ${margin} chn`, "Sylwen", "1m ago")}${tumbleText}${chainHead(`<b>Chain</b><span class="cc-dot" aria-hidden="true"> · </span>${sub}`)}${rule("A Tier 1 stops the chain.")}<div class="cc-crows chn-rows">${rows}</div>${end}</div>`;
};
const endLine = (cls, icon, html) => `<div class="chn-end ${cls}">${ic(icon)}<span>${html}</span></div>`;
const T_RUN = tumbleAfter([{ state: "done", tier: 2, total: 17 }, { state: "now", who: "<b>Sylwen</b> rolls against the <b>Orc Warrior</b>.", roll: true }, { state: "wait" }], { sub: "link 2 of 3" });
const T_STOP = tumbleAfter([{ state: "done", tier: 2, total: 17 }, { state: "stop", tier: 1, total: 9 }, { state: "off" }], { sub: "stopped at link 2", margin: "cc-m-t1",
  end: endLine("stop", "ban", "<b>The chain stops:</b> Tier 1 against the Orc Warrior. Sylwen stops before its space; her movement ends.") });
const T_DONE = tumbleAfter([{ state: "done", tier: 2, total: 17 }, { state: "done", tier: 3, total: 20 }, { state: "done", tier: 2, total: 14 }], { sub: "3 of 3", margin: "cc-m-t2",
  end: endLine("ok", "check", "<b>The chain is complete:</b> Sylwen passes all three.") });

/* ------------------------------------------------------------------ Chain Lightning (Kaela; an invented card, only to draw a Save chain) */
const CL = { name: "Chain Lightning", freq: "encounter", cost: "2 AP", traitsHtml: traits(["power", "save", "ranged", "spell", "chain"]) };
const CL_TIERS = { 1: { parts: [{ pool: "B", t: "2d6!", sub: "El" }], riders: [] }, 2: { parts: [{ pool: "B", t: "1d6!", sub: "El" }], riders: [] }, 3: { parts: [], riders: [] } };
const clLines = hit => `<div class="cc-stiers cc-svlines">${[1, 2, 3].map(t => `<div class="cc-stierw"><div class="cc-stier t${t}${hit.includes(t) ? "" : " off"}">${CC.tierPill(t)}<span class="cc-stxt">${CC.poolLines(CL_TIERS[t].parts) ? `<span class="cc-dmgline">${CC.poolLines(CL_TIERS[t].parts)}</span>` : "No effect."}</span></div></div>`).join("")}</div>`;
const clCard = (states, { end = "", margin = "cc-m-gold", sub = "", hit = [1, 2, 3], dmg = false } = {}) => {
  const rows = states.map((s, i) => linkAfter({ ...LINKS[i], dc: 14, ...s }, i, { save: true })).join("");
  const dmgBtn = dmg ? `<button type="button" class="cc-btn small primary">${ic("dice")} Damage</button>` : "";
  return `${cardOpen(CL, `cc-save many ${margin} chn`, "Kaela", "now")}${chainHead(`<b>Instinct Save</b><span class="cc-dot" aria-hidden="true"> · </span><span class="cc-sh-dc">DC 14</span><span class="cc-dot" aria-hidden="true"> · </span>Chain ${sub}`, dmgBtn)}${clLines(hit)}${rule("A Critical on a Save stops the chain.")}<div class="cc-crows cc-svrows chn-rows">${rows}</div>${end}</div>`;
};
const C_RUN = clCard([{ state: "done", tier: 1, total: 8 }, { state: "done", tier: 2, total: 16 }, { state: "now", who: "The <b>GM</b> rolls the <b>Ogre Chieftain</b>'s Save.", roll: true }], { sub: "3 of 3", hit: [1, 2] });
const C_RUN_PLAYER = clCard([{ state: "done", tier: 1, total: 8 }, { state: "done", tier: 2, total: 16 }, { state: "now", who: "The <b>GM</b> rolls the <b>Ogre Chieftain</b>'s Save.", roll: false }], { sub: "3 of 3", hit: [1, 2] });
const C_STOP = clCard([{ state: "done", tier: 1, total: 8 }, { state: "stop", tier: 3, crit: true, total: 34 }, { state: "off" }], { sub: "stopped", hit: [1, 3], dmg: true,
  end: endLine("stop", "ban", "<b>The chain stops:</b> the Orc Warrior's Save is a Critical. The Ogre Chieftain is not reached.") });

/* ------------------------------------------------------------------ the start-of-encounter stack: Resolve -> Begin (the system's stackHtml) */
const stRows = [
  { i: 0, name: "Aveline", img: src("Aveline"), disp: 1, state: "wait", action: "Judge", ap: 0, itemId: "x", desc: "" },
  { i: 1, name: "Sylwen", img: src("Sylwen"), disp: 1, state: "wait", action: "Mark Prey", ap: 0, itemId: "x", desc: "" },
  { i: 2, name: "Orc Warrior", img: src("Orc Warrior"), disp: -1, state: "wait", action: "War Howl", ap: 0, itemId: "x", desc: "" }
];
// two of the stack's icons are not in the mockups' icon set: stand-ins of the same meaning (the system draws its own)
const stIcons = h => h.replace(/fa-regular fa-id-card/g, "fa-solid fa-passport").replace(/fa-solid fa-forward"/g, 'fa-solid fa-forward-step"');
// v0.0.783 built the rename: stackHtml says Begin now. The page keeps its two pictures: "before" is the built card with the old word put back.
const stackNow = stIcons(SS.stackHtml({ rows: stRows, order: [0, 1, 2], cur: -1, first: "Sylwen" }));
const stackBuilt = / Begin<\/button>/.test(stackNow);
const stackToday = stackBuilt ? stackNow.replace(/ Begin<\/button>/, " Resolve</button>") : stackNow;
const stackBegin = stackBuilt ? stackNow : stackNow.replace("> Resolve</button>", "> Begin</button>").replace(/(fa-play"[^>]*><\/i>) Resolve/, "$1 Begin");
if (stackBegin === stackToday) throw new Error("the stack's Begin / Resolve button was not found: stackHtml changed");
const stRun = stIcons(SS.stackHtml({ rows: stRows.map(r => (r.i === 0 ? { ...r, state: "now" } : r)), order: [0, 1, 2], cur: 0, first: "Sylwen" })).replace(/<i class="fa-solid fa-spinner fa-spin"[^>]*><\/i>/, ic("hourglass-half"));

/* ------------------------------------------------------------------ the proposal's CSS (what styles/cards-chat.css would gain) */
const C = ".twod12-type .twod12.chat.cc .cc-card";
const CHAIN_CSS = `/* The [Chain] block of a chat card (mockup, 2026-12-15): the Save card's rows (cc-savehead, cc-crow) and these few of its own. */
${C}.chn .chn-head { margin-top: 0; }   /* 2026-12-15 (Lucas: "double horizontal line"): no top line: the block above draws the rule */
${C}.chn.cc-save .chn-head { border-top: 0; margin-top: 0; }
${C} .chn-rule { display: flex; align-items: center; gap: 6px; padding: 4px 0; font-size: 11.5px; color: var(--ui-mute); border-bottom: 1px solid var(--ui-hairline); }
${C} .chn-rule svg { color: var(--ui-faint); }
${C} .chn-rows { display: flex; flex-direction: column; }
${C} .chn-it { position: relative; min-height: 30px; padding: 2px 0; flex-wrap: wrap; }
${C} .chn-it .cc-cname { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
${C} .chn-it .cc-cdef { margin-left: auto; gap: 3px; }
${C} .chn-num { flex: none; min-width: 13px; font-size: 11px; font-weight: 700; color: var(--ui-gold); text-align: center; }
${C} .chn-av { flex: none; width: 22px; height: 22px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1px var(--ui-border); }
${C} .chn-av img { display: block; width: 100%; height: 100%; object-fit: cover; border: 0; margin: 0; }
${C} .chn-dc { margin-right: 4px; font-size: 11px; color: var(--ui-mute); }
${C} .chn-grip { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 24px; color: var(--ui-faint); cursor: grab; border-radius: var(--ui-radius-sm); }
${C} .chn-grip:hover, ${C} .chn-grip:focus-visible { color: var(--ui-gold); background: var(--ui-hover); outline: none; }
${C} .chn-it .cc-icon { width: 24px; height: 24px; min-height: 24px; }
${C} .chn-it .cc-icon[disabled] { opacity: 0.3; cursor: default; pointer-events: none; }
${C} .chn-it .chn-rm:hover { color: var(--ui-bane); }
${C} .chn-it.chn-drag { background: var(--ui-panel-2); box-shadow: 0 0 0 1px var(--ui-rule-gold); border-top-color: transparent; opacity: 0.9; z-index: 1; }
${C} .chn-it.chn-drop { border-bottom: 2px solid var(--ui-rule-gold); }
${C} .chn-ft { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 6px; border-top: 1px solid var(--ui-hairline); }
${C} .chn-count, ${C} .chn-busy { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--ui-mute); }
${C} .chn-begin { display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; font-weight: 700; }
${C} .chn-open { all: unset; display: flex; align-items: center; gap: 6px; flex: 1 1 0; min-width: 0; cursor: pointer; }
${C} .chn-open:hover .cc-cname, ${C} .chn-open:focus-visible .cc-cname { color: var(--ui-gold); }
${C} .chn-res { font-size: 11.5px; color: var(--ui-mute); white-space: nowrap; }
${C} .chn-res .cc-svtot { color: var(--ui-ink); }
${C} .chn-it.now { margin: 0 -9px; padding: 3px 9px 4px 6px; background: var(--ui-panel-2); border-left: 3px solid var(--ui-rule-gold); }
${C} .chn-who { flex: 1 0 100%; display: flex; align-items: center; gap: 6px; padding-left: 19px; font-size: 11.5px; color: var(--ui-ink); }
${C} .chn-who svg { color: var(--ui-gold); }
${C} .chn-it.wait .cc-cname { color: var(--ui-mute); font-weight: 400; }
${C} .chn-it.off > :not(.cc-cdef) { opacity: 0.45; }
${C} .chn-it.off .cc-cname { font-weight: 400; }
${C} .chn-stopmark { display: inline-flex; align-items: center; gap: 4px; margin-right: 5px; font-size: 11px; font-weight: 700; color: var(--ui-warn-ink); }
${C} .chn-end { display: flex; align-items: baseline; gap: 7px; margin-top: 2px; padding: 6px 0 1px; border-top: 1px solid var(--ui-hairline); font-size: 12px; line-height: 1.35; }
${C} .chn-end svg { flex: none; position: relative; top: 2px; }
${C} .chn-end.stop svg { color: var(--ui-warn-ink); }
${C} .chn-end.ok svg { color: var(--ui-ok-ink); }`;

/* ------------------------------------------------------------------ the pages */
const CSS_FILES = ["system", "theme", "tokens", "primitives", "cards-chat"];
const CSSL = INLINE
  ? `<style>\n${CSS_FILES.map(f => fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8").replace(/url\((["']?)\.\.\/fonts\/[^)]+\)/g, "local(\"Source Sans 3\")")).join("\n")}\n</style>`
  : CSS_FILES.map(f => `<link rel="stylesheet" href="../../twod12/styles/${f}.css">`).join("\n");
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; background: var(--ui-bg); }
  .intro, .scr { padding: 16px 24px 22px; background: var(--ui-bg); color: var(--ui-ink); }
  .scr { border-top: 1px solid var(--ui-border); }
  .intro h1 { font: 600 22px "Source Serif 4", serif; margin: 0 0 6px; } .intro p, .scr > p { margin: 0 0 12px; max-width: 1000px; color: var(--ui-mute); }
  .intro p b, .scr > p b { color: var(--ui-ink); }
  .intro nav { display: flex; gap: 16px; font-size: 13px; } .intro nav a { color: var(--ui-gold); }
  .scr h2 { font: 600 17px "Source Sans 3", sans-serif; margin: 0 0 4px; } .scr h2 small { font-weight: 400; color: var(--ui-mute); margin-left: 6px; font-size: 14px; }
  .stage { display: flex; flex-wrap: wrap; gap: 20px 26px; align-items: flex-start; }
  figure { margin: 0; width: 292px; } figcaption { font-size: 12px; color: var(--ui-mute); margin-bottom: 6px; min-height: 32px; } figcaption b { color: var(--ui-ink); }
  figure .after { margin: 7px 0 0; font-size: 12px; color: var(--ui-faint); }
  .fvtt .cc-card button { min-height: 24px; cursor: pointer; }
  svg.ic { width: 1em; height: 1em; fill: currentColor; flex: none; }
  i[data-ic], .cc-pv, .cc-pr { display: inline-flex; font-style: normal; line-height: 1; }
  ul.idx { margin: 0; padding-left: 20px; color: var(--ui-mute); max-width: 900px; } ul.idx li { margin-bottom: 8px; } ul.idx a { color: var(--ui-gold); font-weight: 600; }
  /* ---- THE PROPOSAL: what the chain adds to cards-chat.css (chain.css) ---- */
${CHAIN_CSS}`;
const fig = (cap, html, after = "", wrap = "twod12 chat cc") => `<figure><figcaption>${cap}</figcaption>${wrap ? `<div class="${wrap}">${FA(html)}</div>` : FA(html)}${after ? `<p class="after">${after}</p>` : ""}</figure>`;
const section = (title, sub, text, figs) => `<section class="scr theme-dark themed"><h2>${title} <small>${sub}</small></h2><p>${text}</p><div class="stage">${figs.join("")}</div></section>`;
const NAV = `<nav><a href="index.html">Index</a><a href="1-before-begin.html">1. Before Begin</a><a href="2-running-stopped.html">2. Running and stopped</a><a href="3-start-stack.html">3. The start stack's button</a><a href="4-save-A.html">4A. Save card, as built</a><a href="4-save-B.html">4B. Save card, one list</a></nav>`;
const page = (title, lead, body, css = PAGE_CSS) => `<!doctype html>
<html lang="en" class="twod12-type fvtt theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: ${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
${CSSL}
<style>${css}
</style>
</head>
<body class="theme-dark">
<div class="intro theme-dark themed"><h1>${title}</h1>
<p>${lead}</p>${NAV}</div>
${body}
</body>
</html>
`;

const P1 = page("[Chain], the chat card before Begin",
  "A mockup, nothing is built. Sylwen uses <b>Tumble</b> past the Goblin Sneak, the Orc Warrior and the Ogre Chieftain. The card goes to the chat with its targets as a numbered list, in the order they were targeted. The card's player and the GM can change the order, remove a creature or target again; then <b>Begin</b> starts the rolls, top first. The head, the traits and the rows are the system's own (the Save card's rows); the chain's own rules are in chain.css. The numbers are examples.",
  [section("The reorder control: A or B", "pick one (or both: see the README)",
    "<b>A</b> is the Start of the Encounter card's way: a handle at the left of each row, dragged. <b>B</b> is two arrow buttons a row: one click moves a creature one place. In both, the cross removes a creature and the crosshairs button in the block's head targets the selected tokens again. Every icon button has its name for a screen reader; nothing here needs a hover.",
    [fig("<b>A. Drag handle.</b> Each row is dragged by its handle (Space and the arrow keys on a focused handle do the same).", tumbleBefore("drag")),
     fig("<b>A, while dragging.</b> The Ogre Chieftain is lifted; the gold line shows where it lands (after the Goblin Sneak).", tumbleBefore("drag", { dragAt: 2 }), "Dropped there, the order becomes Goblin Sneak, Ogre Chieftain, Orc Warrior and the numbers follow."),
     fig("<b>B. Arrows.</b> Up and down move a row one place; the first row's up and the last row's down are off.", tumbleBefore("arrows"))]),
   section("Who sees what", "the card's player and the GM change it; everyone else reads it",
    "The handles, the crosses, the target button and Begin are drawn only for the creature's owner and the GM (as the card's target button today). Another player sees the order and who is setting it. A removed creature leaves the list and the numbers close up; with one creature left the card is still a chain of one.",
    [fig("<b>Another player's view.</b> No controls, no Begin.", tumbleBefore("", { viewer: "other" })),
     fig("<b>After a remove</b> (the Orc Warrior taken out, variant B).", tumbleBefore("arrows", { links: [LINKS[0], LINKS[2]] }), "The crosshairs button puts the selected tokens back in the list.")])].join("\n"));

const P2 = page("[Chain], running and stopped",
  "A mockup, nothing is built. After <b>Begin</b> the order is locked (the handles, the crosses and the target button go) and the same card follows the chain: each link's roll window opens for the one who rolls it, one at a time, top first. A finished link keeps its Tier and its total against its DC (a click on the row opens its roll, as a Save card's row does). The numbers are examples; <b>Chain Lightning is invented for the picture</b>.",
  [section("Tumble: one roll a creature, a Tier 1 stops it", "Sylwen rolls each link; the GM rolls it if her player is not connected",
    "Link 1 passed. Link 2 is the one being rolled: its row is lit and says who rolls against whom; its Roll button opens the roll window again if it was closed. Link 3 waits. In the second card link 2 was a Tier 1: the chain stops there, link 3 is greyed and marked \"Not reached\", and one line gives the reason and what it means for the Action.",
    [fig("<b>Running.</b> Link 1 passed, link 2 rolling now, link 3 waiting.", T_RUN),
     fig("<b>Stopped.</b> Link 2 was a Tier 1: link 3 is not reached.", T_STOP),
     fig("<b>Complete.</b> No link stopped it.", T_DONE)]),
   section("A Save chain: each creature saves, a Critical stops it", "Kaela's Chain Lightning (invented); the creature's owner rolls its Save, or the GM",
    "The same block on the Save card: the Save and its DC in the head, the Tiers' lines as today, then the links in order. Each link is one creature's Save, rolled by that creature's owner (a PC's player) or by the GM (an NPC, or a player who is not connected). The row being rolled names who rolls. In the stopped card the Orc Warrior's Save was a Critical: the chain ends there. Damage is the Save card's own button, as today.",
    [fig("<b>Running, the GM's view.</b> The Ogre Chieftain is an NPC: the GM has the Roll button.", C_RUN),
     fig("<b>Running, Kaela's view.</b> The same row without a button.", C_RUN_PLAYER),
     fig("<b>Stopped by a Critical.</b> Link 3 is not reached.", C_STOP, "The book says today that a Save Action has no Critical (Chapter 1, Save Actions): this stop needs its rule first.")])].join("\n"));

const P3 = page("The start of the encounter: Resolve becomes Begin",
  "A mockup, nothing is built. The Start of the Encounter card is the same idea (an ordered list, then one click and each row is used in turn), so its button takes the chain's name. Drawn by the system's own <code>stackHtml</code> with the one word changed.",
  [section("Before and after the click", "the GM's view",
    "Only the button's word changes: <b>Resolve</b> becomes <b>Begin</b>. The line under the title (\"in turn order, top first\") and the line shown while the rows are used (\"Resolving: the top row is used by its creature.\") are left as they are; the README asks whether they change too.",
    [fig("<b>Today.</b> Resolve.", stackToday, "", ""),
     fig("<b>Proposed.</b> Begin.", stackBegin, "", ""),
     fig("<b>After the click</b> (unchanged).", stRun, "", "")])].join("\n"));

const INDEX = page("Sequential effects: the [Chain] Keyword",
  "Mockups, nothing is built. Lucas, 2026-12-15: \"sequential effects ... like the famous Chain Lightning: You target X amount, click to use the Action. It send to the chat, with all targets. GM or player can organize the order. Then click [Begin] and the player (or GM if player isnt on) get the roll dialog, in order. For [Tumble], Tier 1 stops the chain. For future Chain Lightning, Critical on the save (each creature rolls a save) stops the chain.\"",
  `<section class="scr theme-dark themed"><ul class="idx">
<li><a href="1-before-begin.html">1. The chat card before Begin</a><br>Sylwen's Tumble with three creatures: the ordered list, the two reorder controls side by side (A a drag handle, B arrows), the remove cross, the Begin button, and what another player sees.</li>
<li><a href="2-running-stopped.html">2. The chain running and stopped</a><br>The same card after Begin: link 1 passed, link 2 rolling, link 3 waiting; stopped by a Tier 1; complete. Then a Save chain (Kaela's Chain Lightning, invented): who rolls each Save, and a Critical stopping it.</li>
<li><a href="3-start-stack.html">3. The start stack's button</a><br>The Start of the Encounter card with Resolve renamed Begin.</li>
<li><a href="4-save-A.html">4A. The [Chain] Save card as built (v0.0.784)</a><br>Two lists: a creature's Save row appears once it has rolled; the chain's block lists everyone. Before Begin, running, stopped by a Critical.</li>
<li><a href="4-save-B.html">4B. The [Chain] Save card with one list (proposal)</a><br>The chain's rows are the Save's rows: the same three states, no creature drawn twice.</li>
</ul><p style="margin-top:14px">The choices and the open questions are in README.md beside these files.</p></section>`);

/* ------------------------------------------------------------------ 4. the [Chain] Save card as built in v0.0.784, and one list in its place
   (Lucas, 2026-12-15, on v0.0.784: the Save rows of the creatures that have not rolled are hidden; A is that, drawn by the system's own
   saveCardHtml + chainBlockHtml from a model; B is the same parts with ONE list: the chain's rows are the Save's rows). These two pages load
   the system's stylesheets only (the chain's rules are in cards-chat.css since v0.0.783), never CHAIN_CSS above; B's few rules are SAVE_B_CSS. */
const XIC = { equals: ["0 0 448 512", "M48 128c-17.7 0-32 14.3-32 32s14.3 32 32 32h352c17.7 0 32-14.3 32-32s-14.3-32-32-32H48zm0 192c-17.7 0-32 14.3-32 32s14.3 32 32 32h352c17.7 0 32-14.3 32-32s-14.3-32-32-32H48z"],
  forward: ["0 0 512 512", "M52.5 440.6c-9.5 7.9-22.8 9.7-34.1 4.4S0 428.4 0 416V96C0 83.600 7.2 72.300 18.400 67s24.500-3.600 34.100 4.400L224 214.300V96c0-12.400 7.200-23.700 18.400-29s24.500-3.600 34.100 4.400l192 160c7.300 6.100 11.500 15.100 11.500 24.600s-4.200 18.500-11.500 24.600l-192 160c-9.500 7.900-22.800 9.700-34.100 4.400S224 428.400 224 416V297.700L52.500 440.600z"] };
const xic = n => `<svg class="ic" viewBox="${XIC[n][0]}" aria-hidden="true"><path d="${XIC[n][1]}"/></svg>`;
const FAX = html => FA(html).replace(/<i class="fa-solid fa-(equals|forward)"([^>]*)><\/i>/g, (m, n, a) => `<i data-ic="${n}"${a}>${xic(n)}</i>`);
const GMV = CC.viewOf({ gm: true });
const SV_PCS = ["Aveline", "Durgan", "Sylwen", "Kaela"], svU = n => `Scene.s.Token.${n}`;
const SV_NAME = "Chain Lightning (test)", SV_RULE = "The chain stops on a Critical.";
const SV_TIERS = { 1: { parts: [{ pool: "B", t: "2d6" }], riders: [] }, 2: { parts: [{ pool: "B", t: "1d6" }], riders: [] }, 3: { parts: [], riders: [] } };
const svRes = (name, total, tier, crit = false) => ({ name, total, dc: 14, tier, base: tier, d1: [crit ? 12 : Math.min(11, Math.ceil((total - 2) / 2))], d2: [crit ? 12 : Math.floor((total - 2) / 2)], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: 2, label: "Body" }], crit, doubles: crit });
const svComps = (total, f, results) => [{ pool: "B", sub: "", total, formula: f, dice: [{ faces: 6, results }], src: SV_NAME }];
const svTake = n => ({ took: { B: n }, state: "", factor: 1, mods: [] });
/** One state of the example: res { name: [total, tier, crit] }, chain { name: state }, cur, dmg { tier: [total, formula, dice] }, applied [names]. */
const svModel = ({ res = {}, states = {}, cur = -1, dmg = {}, applied = [] }) => {
  const creatures = SV_PCS.map(n => ({ uuid: svU(n), name: n, result: res[n] ? svRes(n, ...res[n]) : null, hasDamage: !!res[n] && res[n][1] < 3, damageDone: !!res[n] && !!dmg[res[n][1]] }));
  const drows = creatures.filter(c => c.result && dmg[c.result.tier]).map(c => ({ uuid: c.uuid, name: c.name, tier: c.result.tier, mods: [], choice: "", applied: applied.includes(c.name) ? svTake(dmg[c.result.tier][0]) : null }));
  const groups = Object.keys(dmg).map(Number).map(t => ({ tier: t, comps: svComps(...dmg[t]), riders: [], rows: drows.map((r, i) => (r.tier === t ? i : -1)).filter(i => i >= 0) }));
  const rows = SV_PCS.map((n, i) => ({ i, uuid: svU(n), actorUuid: `Actor.${n}`, name: n, img: src(n), state: states[n] ?? "wait", tier: res[n]?.[1] ?? null, total: res[n]?.[0] ?? null, dc: res[n] ? 14 : null, crit: !!res[n]?.[2] }));
  return { kind: "save", name: SV_NAME, freq: "atwill", cost: "2 AP", traitsHtml: traits(["power", "save", "chain"]), tline: { targets: "", names: [] }, saveName: "Body Save", dc: 14, tiers: SV_TIERS, creatures,
    ...(groups.length ? { dmg: { kind: "dmg", name: SV_NAME, nl: false, groups, rows: drows } } : {}),
    chain: { v: 1, id: "c", kind: "save", actorUuid: "Actor.Ogre", userName: "Ogre Chieftain", itemId: "x", move: false, stops: ["roll:critical"], rule: SV_RULE, chips: [], attr: "", label: "", stoppedBy: "", cur, order: [0, 1, 2, 3], rows } };
};
const SV = {
  before: svModel({}),
  run: svModel({ res: { Aveline: [16, 2] }, states: { Aveline: "done", Durgan: "now" }, cur: 1, dmg: { 2: [4, "1d6", [4]] } }),
  runNoDmg: svModel({ res: { Aveline: [16, 2] }, states: { Aveline: "done", Durgan: "now" }, cur: 1 }),
  stop: svModel({ res: { Aveline: [16, 2], Durgan: [9, 1], Sylwen: [34, 3, true] }, states: { Aveline: "done", Durgan: "done", Sylwen: "stop", Kaela: "left" }, cur: -2, dmg: { 2: [4, "1d6", [4]], 1: [7, "2d6", [3, 4]] }, applied: ["Aveline"] })
};
const svTop = top("Ogre Chieftain", "now");
/** A: the system's own card (saveCardHtml draws the chain's block under the Save's rows). */
const saveA = m => CC.saveCardHtml(m, GMV).replace(/^(<div class="cc-card[^>]*>)/, `$1${svTop}`);
/** B: the same model, one list. The head and the Tiers' lines are cut from the system's own card; the rows are the chain's rows (chainRowHtml's
    markup) carrying what the Save's row has (the Tier, the total that opens the roll, the damage's breakdown and Apply). */
const saveB = m => {
  const a = saveA(m), ch = m.chain, before = ch.cur === -1, over = ch.cur === -2, n = ch.rows.length;
  const open = a.slice(0, a.indexOf('<div class="cc-savehead">')).replace(/^<div class="cc-card ([^"]*)"/, '<div class="cc-card $1 chn-one"');
  const lines = a.slice(a.indexOf('<div class="cc-stiers cc-svlines">'), a.indexOf('<div class="cc-crows cc-svrows">'));
  const stop = ch.rows.find(r => r.state === "stop"), at = Math.max(0, ch.rows.findIndex(r => r.state === "now" || r.state === "stop"));
  const sub = before ? `${n} creatures` : stop ? `stopped at ${at + 1}` : over ? `${n} of ${n}` : `${at + 1} of ${n}`;
  const needDmg = m.creatures.some(c => c.result && c.hasDamage && !c.damageDone);
  const right = before ? `<button type="button" class="cc-icon" aria-label="Target the selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i></button>`
    : needDmg ? `<button type="button" class="cc-btn small primary"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button>` : "";
  const head = `<div class="cc-savehead"><span class="cc-sh-l"><b>${m.saveName}</b><span class="cc-dot" aria-hidden="true"> · </span><span class="cc-sh-dc">DC ${m.dc}</span><span class="cc-dot" aria-hidden="true"> · </span>Chain ${sub}</span><span class="cc-sh-r">${right}</span></div>`;
  const rule = `<div class="chn-rule"><i class="fa-solid fa-list-check" aria-hidden="true"></i> ${ch.rule}</div>`;
  const ib = (icon, label, cls = "", off = false) => `<button type="button" class="cc-icon ${cls}" aria-label="${esc(label)}"${off ? " disabled" : ""}><i class="fa-solid fa-${icon}" aria-hidden="true"></i></button>`;
  const rows = ch.rows.map((r, k) => {
    const num = `<span class="chn-num">${k + 1}</span>`, fc = `<span class="chn-av"><img src="${r.img}" alt=""></span>`, name = `<span class="cc-cname">${r.name}</span>`;
    if (before) return `<div class="cc-crow chn-it"><span class="chn-grip" role="button" tabindex="0" aria-label="Drag ${r.name} to change the order"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>${num}${fc}${name}<span class="cc-cdef">${ib("chevron-up", `Move ${r.name} earlier`, "chn-mv", k === 0)}${ib("chevron-down", `Move ${r.name} later`, "chn-mv", k === n - 1)}${ib("xmark", `Remove ${r.name} from the chain`, "chn-rm")}</span></div>`;
    if (r.state === "done" || r.state === "stop") {
      const dr = (m.dmg?.rows ?? []).find(x => x.uuid === r.uuid);
      const mark = r.state === "stop" ? `<span class="chn-stopmark"><i class="fa-solid fa-ban" aria-hidden="true"></i> Stops</span>` : "";
      const nameBtn = `<button type="button" class="cc-cnbtn cc-svbtn chn-open" aria-expanded="false" aria-label="${r.name}: show the roll">${CC.tierPill(r.tier, r.crit)}${fc}${name}<span class="cc-svtot">${r.total}</span></button>`;
      const acts = !dr ? mark : dr.applied ? `<span class="chn-ok" aria-hidden="true">✓</span>${ib("equals", "Damage breakdown", "small cc-eq")}<button type="button" class="cc-btn small cc-rbtn">Undo</button>`
        : `${ib("equals", "Damage breakdown", "small cc-eq")}<button type="button" class="cc-btn small primary cc-rbtn">Apply</button>`;
      return `<div class="cc-crow chn-it ${r.state}">${num}${nameBtn}<span class="cc-cdef">${acts}</span></div>`;
    }
    if (r.state === "now") return `<div class="cc-crow chn-it now">${num}<span class="cc-pill">&ndash;</span>${fc}${name}<span class="cc-cdef"><button type="button" class="cc-btn small primary">Roll</button>${ib("forward", `Skip ${r.name}`, "chn-skip")}</span><div class="chn-who"><i class="fa-solid fa-dice" aria-hidden="true"></i><span><b>${r.name}</b> makes its Save.</span></div></div>`;
    return `<div class="cc-crow chn-it ${r.state === "wait" ? "wait" : "off"}">${num}<span class="cc-pill">&ndash;</span>${fc}${name}<span class="cc-cdef"><span class="cc-muted">${r.state === "wait" ? "Waiting" : "Not reached"}</span></span></div>`;
  }).join("");
  const foot = before ? `<div class="chn-ft"><span class="chn-count">${n} Saves, top first</span><span class="chn-begins"><button type="button" class="cc-btn small primary chn-begin"><i class="fa-solid fa-play" aria-hidden="true"></i> Begin</button></span></div>`
    : !over ? `<div class="chn-ft"><span class="chn-count">top first</span><button type="button" class="cc-btn small chn-stop"><i class="fa-solid fa-hand" aria-hidden="true"></i> Stop the chain</button></div>`
    : stop ? `<div class="chn-end stop"><i class="fa-solid fa-ban" aria-hidden="true"></i><span><b>The chain stops:</b> ${stop.name}'s Save is a Tier ${stop.tier}${stop.crit ? ", a Critical" : ""}.</span></div>` : "";
  return `${open}${head}${lines}${rule}<div class="cc-crows chn-rows">${rows}</div>${foot}</div>`;
};
const SAVE_B_CSS = `/* B only: what one list would add to cards-chat.css (only --ui-* tokens). The row is the chain's row (chn-it); these fit the Save row's parts in it. */
${C}.chn-one .chn-it .cc-svbtn { all: unset; display: flex; align-items: center; gap: 6px; flex: 1 1 0; min-width: 0; cursor: pointer; }
${C}.chn-one .chn-it .cc-svbtn:hover .cc-cname, ${C}.chn-one .chn-it .cc-svbtn:focus-visible .cc-cname { color: var(--ui-gold); }
${C}.chn-one .chn-it .cc-svtot { flex: none; margin-left: auto; padding: 0 4px; font-weight: 700; color: var(--ui-ink); }
${C}.chn-one .chn-it .cc-cdef { margin-left: 0; flex: none; display: inline-flex; align-items: center; gap: 3px; }
${C}.chn-one .chn-it .cc-rbtn { min-width: 46px; }
${C}.chn-one .chn-ok { font-size: 11px; font-weight: 700; color: var(--ui-ok-ink); }`;
const SAVE_PAGE_CSS = extra => PAGE_CSS.slice(0, PAGE_CSS.indexOf("  /* ---- THE PROPOSAL")) + `  figure .cc-card i[data-ic] svg { width: 1em; height: 1em; fill: currentColor; }\n${extra}`;
const figS = (cap, html, after = "") => `<figure><figcaption>${cap}</figcaption><div class="twod12 chat cc">${FAX(html)}</div>${after ? `<p class="after">${after}</p>` : ""}</figure>`;
const SV_LEAD = `The <b>Ogre Chieftain</b> uses the test Action <b>${SV_NAME}</b> (Traits Chain, Save, Power; a Body Save, DC 14; Tier 1 2d6, Tier 2 1d6; the chain stops on a Critical) on Aveline, Durgan, Sylwen and Kaela. All cards are the GM's view. A Tier's damage is rolled once (the Damage button in the Save's head) and every creature on that Tier takes that number. The numbers are examples.`;
const saveStates = (draw, t) => [
  section("1. Before Begin", "the order can be changed", t[0], [figS("<b>Before Begin.</b> Drag handle, arrows, remove, target again, Begin.", draw(SV.before))]),
  section("2. Running", "Aveline rolled a Tier 2, Durgan is now, Sylwen and Kaela wait", t[1],
    [figS("<b>Aveline has just rolled</b> (a Tier 2): the Damage button is in the Save's head.", draw(SV.runNoDmg)),
     figS("<b>After Damage.</b> Tier 2's line shows the 4 rolled; Aveline's row has its Apply. Durgan has Roll; the GM has Skip and Stop.", draw(SV.run))]),
  section("3. Stopped", "Sylwen's Save is a Critical: Kaela is not reached", t[2], [figS("<b>Stopped.</b> Aveline's damage is applied, Durgan's (Tier 1, 7) is not yet.", draw(SV.stop))])].join("\n");
const P4A = page(`[Chain] Save card, A: as built in v0.0.784`,
  `<b>A is what v0.0.784 draws</b> (the system's own <code>saveCardHtml</code> and <code>chainBlockHtml</code>, from a model): two lists. The Save's rows are on top and a creature appears there only once it has rolled (its Tier, its total, its damage's Apply); the chain's block below lists every creature in order. ${SV_LEAD}`,
  saveStates(saveA, [
    "No creature has rolled, so the Save's list is empty: the Save's head, the Tiers' lines, then the chain's block with every creature.",
    "Aveline is drawn twice: in the Save's rows (where her damage is applied) and in the chain (her place, her total against the DC). Durgan, Sylwen and Kaela are only in the chain.",
    "Three creatures are in both lists. The Critical is marked in the chain (\"Crit\", \"Stops\"); the Save's row for Sylwen shows a plain T3. Kaela never rolls, so the card never folds to its settled form."]), SAVE_PAGE_CSS(""));
const P4B = page(`[Chain] Save card, B: one list`,
  `<b>B is a proposal, not built</b>: the chain's rows are the Save's rows. One head (the Save, its DC, where the chain is), the Tiers' lines, the stop's rule, then one row a creature that goes from waiting to rolling to its result: its Tier, its total (a click opens the roll), then its damage's breakdown and Apply. No creature is drawn twice and no row appears or moves. ${SV_LEAD}`,
  saveStates(saveB, [
    "The same controls as A, one head in place of two (the Save's and the chain's).",
    "Each row keeps its place from Begin to the end. A rolled row shows what the Save's row shows today; the row that is now has the one Roll; a waiting row is dimmed.",
    "Sylwen's row carries the Critical and \"Stops\"; Kaela's is dimmed, \"Not reached\"."]), SAVE_PAGE_CSS(`  /* ---- B's PROPOSAL (what one list would add to cards-chat.css) ---- */\n${SAVE_B_CSS}`));

const out = { "index.html": INDEX, "1-before-begin.html": P1, "2-running-stopped.html": P2, "3-start-stack.html": P3, "4-save-A.html": P4A, "4-save-B.html": P4B };
const dir = INLINE ? HERE + "standalone/" : HERE;
if (INLINE) fs.mkdirSync(dir, { recursive: true });
for (const [f, h] of Object.entries(out)) fs.writeFileSync(dir + f, h);
if (!INLINE) fs.writeFileSync(HERE + "chain.css", CHAIN_CSS + "\n");
console.log("wrote", Object.entries(out).map(([f, h]) => `${f} ${Math.round(h.length / 1024)} KB`).join(", "), INLINE ? "(standalone/)" : "");
