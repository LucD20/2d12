// Mockup: a shorter Reaction choice and the turn order's buttons (Lucas, 2026-12-25, playtest of v0.0.997: "The new reaction choice is good but i
// feel like it takes too much 'vertical space'"; "situational hud is supposed to be very condensed, to work at a glance"; "Add a 'next turn'
// button on the new dock"). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/compact-reactions/build.mjs   ->  index.html (one file), compact-reactions.css (the proposed CSS alone)
//   node foundry/mockups/compact-reactions/shoot.mjs   ->  screenshots and the measured heights
// Live code: the Stack window (stackpanel.mjs stackPanelHtml), the HUD (hudview.mjs tokenBarHtml, rxGroupHtml, glanceHtml, orderPaneHtml), the
// Combat tab (trackerview.mjs trackerHtml), the system's stylesheets. What the mockup changes is marked THE PROPOSAL.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
const deepClone = o => JSON.parse(JSON.stringify(o ?? null));
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, DialogV2: {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } }, sheets: {}, handlebars: {} }, utils: { deepClone, escapeHTML: s => String(s), setProperty() {}, getProperty: (o, k) => k.split(".").reduce((a, b) => a?.[b], o), debounce: f => f, mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => "id" }, abstract: {}, data: { fields: {} }, documents: {}, canvas: {} };
globalThis.CONFIG = { TextEditor: { enrichers: [] }, statusEffects: [], time: {}, Canvas: {} };
globalThis.game = { settings: { get: () => false, register() {} }, user: { isGM: true, id: "gm", targets: new Set(), getFlag: () => undefined }, users: [], combat: null, combats: [], items: [], actors: [], messages: { contents: [] }, packs: new Map(), i18n: { localize: k => k }, time: { worldTime: 0 }, socket: { emit() {} }, macros: { get: () => null } };
globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { tokens: { placeables: [], controlled: [] }, scene: null };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "Token", "TokenDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;
const HV = await import(SYS + "module/hudview.mjs"), HB = await import(SYS + "module/hudhotbar.mjs"), SP = await import(SYS + "module/stackpanel.mjs"), TV = await import(SYS + "module/trackerview.mjs");
const { cardLink } = await import(SYS + "module/sitnames.mjs"), { picHtml } = await import(SYS + "module/tokenpic.mjs"), { waitText } = await import(SYS + "module/together.mjs");
const { FREQ_COLORS } = await import(SYS + "module/config.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const must = (ok, what) => { if (!ok) throw new Error(`the live code changed: ${what}`); };

/* Font Awesome is not in the repository: the older mockups' drawings stand in (npc-hud-icons.mjs), and a few of this mockup's own. */
const EXTRA = { "backward-step": ["0 0 24 24", "M6 4h2.5v16H6zM19 4v16L9.5 12z"], "forward-step": ["0 0 24 24", "M15.5 4H18v16h-2.5zM5 4v16l9.5-8z"],
  "angles-left": ["0 0 24 24", "M11.5 5.5L13 7l-5 5 5 5-1.5 1.5L5 12zM18.5 5.5L20 7l-5 5 5 5-1.5 1.5L12 12z"], "angles-right": ["0 0 24 24", "M12.5 5.5L11 7l5 5-5 5 1.5 1.5L19 12zM5.5 5.5L4 7l5 5-5 5 1.5 1.5L12 12z"],
  "chevron-left": ["0 0 24 24", "M15 4.5L16.8 6.300l-5.700 5.700 5.700 5.700L15 19.500 7.500 12z".replace(/(\.\d)00/g, "$1")],
  "power-off": ["0 0 24 24", "M11 2h2v10h-2zM7.3 5.6l1.3 1.6a6 6 0 1 0 6.8 0l1.3-1.6a8 8 0 1 1-9.4 0z"],
  "scale-balanced": ["0 0 24 24", "M11 3h2v2.200l6 1.300 3 7a3.500 3.500 0 0 1-7 0l2.600-6-4.600-1V19h4v2H7v-2h4V6.500l-4.600 1 2.600 6a3.500 3.500 0 0 1-7 0l3-7 6-1.300z".replace(/(\.\d)00/g, "$1")] };
const missingIc = new Set();
const FA = html => html.replace(/<i class="([^"]*?)\s*\bfa-(?:solid|regular) fa-([a-z0-9-]+)\b\s*([^"]*)"([^>]*)><\/i>/g, (m, a, n, b, attrs) => { const d = ICONS[n] ?? EXTRA[n]; if (!d) { missingIc.add(n); return m; }
  return `<i class="${[a, b].filter(Boolean).join(" ")} mk-fa"${attrs}><svg class="ic" viewBox="${d[0]}" aria-hidden="true"><path d="${d[1]}"/></svg></i>`; });

/* ------------------------------------------------------------------ the real cards and the creatures (the system's own art) */
const src = n => JSON.parse(fs.readFileSync(`${SYSP}packs/_source/actions/${n}.action.json`, "utf8"));
const SOF = src("shield-of-faith"), BOF = src("bulwark-of-faith");
must(SOF.system.heldDamage === "halve" && SOF.system.targets === "One ally" && BOF.system.targets === "One ally", "the Paladin's cards");
const costOf = c => `${c.system.versions?.[0]?.ap ?? 1}R`;
const ART = { aveline: "pcs/aveline.png", durgan: "pcs/durgan.png", tobin: "pcs/tobin.png", kaela: "pcs/kaela.webp", sylwen: "pcs/sylwen.webp", durnik: "pcs/durnik.webp", thaugrim: "pcs/thaugrim.webp", orc: "npcs/orc-warrior.png", ogre: "npcs/ogre-chieftain.png", goblin: "npcs/goblin-sneak.png" };
const IMG = Object.fromEntries(Object.keys(ART).map(k => [k, `IMG:${k}`]));
const HELD = 15, half = n => Math.ceil(n / 2);

/* ================================================================== 1. THE STACK WINDOW */
const AVE = "p-ave", DNK = "p-dnk";
/** An ally the Reaction can be used for (a row's opts, as moment.mjs fills them). */
const opt = (name, key, o = {}) => ({ targetName: name, targetImg: IMG[key], held: HELD, after: half(HELD), ...o });
const O_DUR = opt("Durgan", "durgan"), O_TOB = opt("Tobin", "tobin"), O_KAE = opt("Kaela", "kaela", { state: "Bloodied" }), O_SYL = opt("Sylwen", "sylwen"), O_THA = opt("Thaugrim", "thaugrim");
const O_KAE_NO = opt("Kaela", "kaela", { why: "No Line of Effect", state: "" });
const rowOf = (i, who, key, card, o = {}) => ({ i, actorUuid: `A.${key}`, name: who, img: IMG[key], disp: 1, itemName: card.name, ap: 1, kind: "reaction", state: "wait", answerer: `p-${key.slice(0, 3)}`, order: 0, result: "", turn: i, ...o });
const sof = (opts, o = {}) => rowOf(0, "Aveline", "aveline", SOF, opts ? { opts, ask: "Who takes half?", ...o } : o);
const bof = (opts, o = {}) => rowOf(1, "Durnik", "durnik", BOF, opts ? { opts, ask: "Which ally?", ...o } : o);
const stOf = (rows, targets, o = {}) => ({ v: 2, id: "x", hold: true, deadline: 42000, base: { kind: "strike", label: "Cleaving Arc", face: { name: "Orc Warrior" }, target: { name: targets[0].targetName }, held: HELD, ...(targets.length > 1 ? { targets } : {}) }, rows, ...o });
const STACKS = {
  one: stOf([sof(null, { targetName: "Durgan" })], [O_DUR]),
  two: stOf([sof([O_DUR, O_TOB])], [O_DUR, O_TOB]),
  three: stOf([sof([O_DUR, O_TOB, O_SYL])], [O_DUR, O_TOB, O_SYL]),
  cut: stOf([sof([O_DUR, O_TOB, O_KAE_NO])], [O_DUR, O_TOB, O_KAE_NO]),
  long: stOf([bof([O_THA, O_SYL])], [O_THA, O_SYL]),
  both: stOf([sof([O_DUR, O_TOB]), bof([O_DUR, O_TOB])], [O_DUR, O_TOB]),
  used: stOf([sof(null, { state: "use", order: 1, targetName: "Tobin" }), bof([O_DUR, O_TOB])], [O_DUR, O_TOB]),
  ready: stOf([sof(null, { state: "use", order: 1, targetName: "Tobin" }), bof(null, { state: "use", order: 2, targetName: "Durgan" })], [O_DUR, O_TOB], { ready: true, paused: true, left: 30000, deadline: 0 }),
  run: stOf([sof(null, { state: "use", order: 1, targetName: "Tobin", result: "run" }), bof(null, { state: "use", order: 2, targetName: "Durgan" })], [O_DUR, O_TOB], { resolving: true, deadline: 0 })
};
/* ---- THE PROPOSAL (what stackpanel.mjs stackPanelHtml would write). design "A": no footer, the GM's buttons in the title line, the note after the
   event. design "B": the footer stays for the GM; a player has none while the note only counts who is waiting. In both, a row is one line: the
   cost stands after the card's name, the allies and Pass after it, and they wrap under the name only when they don't fit. */
function stackCompact(html, design) {
  must(/<div class="st-foot">/.test(html) && /class="st-cost"/.test(html), "the Stack's footer or cost");
  let h = html.replace('class="twod12-ui st-panel"', `class="twod12-ui st-panel st-c st-c${design.toLowerCase()}"`);
  // the cost joins the name: "Shield of Faith 1R", then who reacts
  h = h.replace(/(<button type="button" class="st-name"[^>]*>[^<]*<\/button>) (<span>.*?<\/span>)<\/span><span class="st-cost">([^<]*)<\/span>/g, '$1 <span class="st-cost">$3</span> <span class="st-who">$2</span></span>'.replace("<span class=\"st-who\">$2</span>", "$2").replace("$2", "$2"));
  h = h.replace(/(<span class="st-cost">[^<]*<\/span>) <span>/g, '$1 <span class="st-who">');
  h = h.replace(/(<div class="st-head[^>]*>)(.*?)(<\/div>\s*)([\s\S]*?)<div class="st-foot"><span class="st-note">(.*?)<\/span><span class="st-sp"><\/span>(.*?)<\/div>/g, (m, open, head, close, body, note, btns) => {
    const waits = /^Waiting for \d+$/.test(note);
    if (design === "A") return `${open}${head}${note && !waits ? `<span class="st-note">${note}</span>` : ""}${btns ? `<span class="st-hb">${btns}</span>` : ""}${close}${body}`;
    return `${open}${head}${close}${body}${btns || (note && !waits) ? `<div class="st-foot"><span class="st-note">${note}</span><span class="st-sp"></span>${btns}</div>` : ""}`;
  });
  return h;
}
const STACK_CSS = `/* 1. stack.css: the Stack window, shorter. (.st-c marks the proposal on this page; in the build these replace today's rules.) */
#twod12-stack .st-c .st-head { flex-wrap: wrap; row-gap: 2px; align-items: center; }
#twod12-stack .st-c .st-ev { flex: 1 1 0; white-space: normal; overflow: visible; text-overflow: clip; }   /* a name is never cut: the event wraps beside the title */
#twod12-stack .st-c .st-hb { flex: none; display: inline-flex; align-items: center; gap: 4px; margin-left: auto; }
#twod12-stack .st-c .st-head .st-note { flex: none; color: var(--ui-mute); font-size: 12.5px; }
/* A, when the title line holds buttons or a note: the title, the clock, the note and the buttons, then the event on its own line */
#twod12-stack .st-ca .st-head:has(.st-hb, .st-note) .st-ev { order: 5; flex: 1 0 100%; }
#twod12-stack .st-ca .st-moment > .st-row:last-child { border-bottom: 0; }
#twod12-stack .st-c .st-row { flex-wrap: wrap; column-gap: 7px; }
#twod12-stack .st-c .st-nm { flex: 1 1 0; min-width: 104px; padding: 2px 0; line-height: 1.2; }
#twod12-stack .st-c .st-nm .st-cost { color: var(--ui-mute); }
#twod12-stack .st-c .st-nm .st-who { white-space: nowrap; }
#twod12-stack .st-c .st-row.many { padding-bottom: 0; }
#twod12-stack .st-c .st-row.many .st-ctl { flex: 0 1 auto; max-width: 100%; margin-left: auto; padding: 4px 0; flex-wrap: wrap; justify-content: flex-end; }`;
const STACK_CLASSIC = `html.look-classic #twod12-stack .st-c .st-head .st-note { color: var(--cl-name-2); }
html.look-classic #twod12-stack .st-c .st-head .st-b:not(.pri):not(.rx) { background: transparent; border-color: var(--cl-name-2); color: var(--cl-name); box-shadow: none; }`;
/** The Stack window. o: { gm, me (a user's id), design ("" today | "A" | "B") }. */
function stack(key, o = {}) {
  let h = SP.stackPanelHtml([{ st: STACKS[key], msgId: "m1" }], { userId: o.gm ? "gm" : o.me ?? AVE, isGM: !!o.gm, now: 0 });
  if (o.design) h = stackCompact(h, o.design);
  return FA(`<div id="twod12-stack" class="twod12-stack-host mk-st" data-h>${h}</div>`);
}

/* ================================================================== 2. THE HUD'S SITUATIONAL TAB */
const lead = c => HV.rxLead(c.system.triggerText, "");
const rx = (c, o = {}) => ({ name: c.name, itemUuid: `Item.${c.system.slug}`, msg: "m1", row: 0, cost: costOf(c), lead: lead(c), srcName: "Orc Warrior", src: "t-orc", ...o });
const sofRx = opts => rx(SOF, opts ? { opts, ask: "Who takes half?" } : {}), bofRx = opts => rx(BOF, { row: 1, ...(opts ? { opts, ask: "Which ally?" } : {}) });
/* ---- THE PROPOSAL (what hudview.mjs rxGroupHtml / rxManyHtml would write): no trigger sentence. One block for each Reactions message, a Reaction
   under the other. "A": today's two-line rows stay. "B": an ally is a chip on one line (picture, the map's number, name, what waits). */
function rxCompactHtml(rxs, design) {
  const at = r => `data-hud="rx" data-msg="${esc(r.msg)}" data-row="${Number(r.row) || 0}"`;
  const pass = r => `<button type="button" class="hb-btn q" ${at(r)} data-k="rxPass">Pass</button>`;
  const one = r => `<div class="rxl"><b>${cardLink(r.name, r.itemUuid)}</b><button type="button" class="hb-btn" ${at(r)} data-k="rxUse">Use \u00b7 ${esc(r.cost)}</button>${pass(r)}</div>`;
  const chip = (r, o, n) => `<button type="button" class="rxa${o.why ? " no" : ""}" ${at(r)} data-k="rxUse" data-pick="${n}" aria-label="${esc(o.hideName ? `Creature ${n + 1}` : o.targetName)}"${o.why ? " disabled" : ""}>${picHtml(o.targetImg)}<b class="n">${n + 1}</b>${o.hideName ? "" : `<span class="nm">${esc(o.targetName)}</span>`}${o.hideName && !o.why ? "" : `<span class="dm">${esc(waitText(o).replace(/ \u2192 /, "\u2192"))}</span>`}</button>`;
  const many = r => {
    if (design === "A") { const live = HV.rxManyHtml(r); must(live.includes('<div class="rxl many">'), "rxManyHtml"); return live; }
    return `<div class="rxl many"><b>${cardLink(r.name, r.itemUuid)}</b><span class="rxc">${esc(r.cost)}</span>${pass(r)}</div><div class="rxas">${r.opts.map((o, n) => chip(r, o, n)).join("")}</div>`;
  };
  const byMsg = [];
  for (const r of rxs) { const g = byMsg.find(x => x.msg === r.msg); if (g) g.rows.push(r); else byMsg.push({ msg: r.msg, rows: [r] }); }
  return byMsg.map(g => `<div class="h3-si rxg rxk rxk${design.toLowerCase()}" data-h>${g.rows.map(r => `<div class="rxr">${r.opts ? many(r) : one(r)}</div>`).join("")}</div>`).join("");
}
const SIT_CSS = `/* 2. hud.css: a waiting Reaction in the Situational tab, without its trigger sentence. (.rxk marks the proposal on this page.) */
.twod12-hud .h3-si.rxk .rxr { display: flex; flex-direction: column; gap: 3px; }
.twod12-hud .h3-si.rxk .rxr + .rxr { padding-top: 3px; border-top: 1px solid var(--ui-hairline); }
.twod12-hud .h3-si.rxk .rxc { white-space: nowrap; }
/* B: an ally is a chip on one line; the chips wrap */
.twod12-hud .h3-si.rxk .rxas { display: flex; flex-wrap: wrap; gap: 3px 4px; }
.twod12-hud .h3-si.rxk button.rxa { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 3px; min-width: 0; max-width: 100%; height: 22px; padding: 0 5px 0 1px; border: 1px solid var(--ui-btn-rx-border); border-radius: var(--ui-radius-sm); background: color-mix(in srgb, var(--ui-btn-rx-bg) 38%, transparent); color: var(--ui-ink); font: 600 12px/20px var(--ui-font-body); white-space: nowrap; cursor: pointer; }
.twod12-hud .h3-si.rxk button.rxa img { flex: none; display: block; width: 18px; height: 18px; margin: 0; object-fit: cover; box-sizing: border-box; border: 1px solid var(--ui-btn-secondary-border); }
.twod12-hud .h3-si.rxk button.rxa .n { flex: none; min-width: 7px; font: 700 12px/15px var(--ui-font-body); color: var(--ui-gold); }
.twod12-hud .h3-si.rxk button.rxa .dm { font-weight: 400; color: var(--ui-mute); font-variant-numeric: tabular-nums; }
.twod12-hud .h3-si.rxk button.rxa:is(:hover, :focus-visible) { background: var(--ui-btn-rx-bg); border-color: var(--ui-btn-rx-border); color: var(--ui-btn-ink-light); }
.twod12-hud .h3-si.rxk button.rxa:is(:hover, :focus-visible) .dm { color: var(--ui-btn-ink-light); }
.twod12-hud .h3-si.rxk button.rxa:disabled { background: transparent; border-style: dashed; border-color: var(--ui-hairline); color: var(--ui-faint); cursor: default; }
.twod12-hud .h3-si.rxk button.rxa:disabled .nm { text-decoration: line-through; }
.twod12-hud .h3-si.rxk button.rxa:disabled :is(img, .n) { opacity: .45; }`;
const SIT_CLASSIC = `html.look-classic .twod12-hud .h3-si.rxk button.rxa { border-radius: 1px; }`;

/* ================================================================== 3. THE TURN ORDER: the dock, the Order tab, the Combat tab */
const C = {
  k: { name: "Kaela", img: IMG.kaela, init: 20, side: 1, v: [14, 20], r: [8, 16] }, a: { name: "Aveline", img: IMG.aveline, init: 19, side: 1, v: [17, 26], r: [12, 18] },
  o: { name: "Orc Warrior", img: IMG.orc, init: 17, side: -1, v: [22, 30], r: [14, 14] }, d: { name: "Durgan", img: IMG.durgan, init: 15, side: 1, v: [9, 30], r: [14, 14] },
  g: { name: "Ogre Chieftain of the Broken Tusk", img: IMG.ogre, init: 14, side: -1, v: [41, 52], r: [20, 28] }, s: { name: "Sylwen", img: IMG.sylwen, init: 11, side: 1, v: [18, 18], r: [16, 20] },
  g1: { name: "Goblin Sneak 1", img: IMG.goblin, init: 9, side: -1, max: 3, v: [6, 6], r: [4, 4] }, g2: { name: "Goblin Sneak 2", img: IMG.goblin, init: 9, side: -1, max: 3, v: [6, 6], r: [4, 4] }
};
const IDS = ["k", "a", "o", "d", "g", "s", "g1", "g2"];
/** The Order tab's model, as carousel.mjs orderModel() fills it (and tracker.mjs's pools for the Combat tab). who: "gm" | "mine" (a player whose
 *  character acts) | "other" (a player, another creature's turn). */
function mkOrder(acting, who) {
  const at = IDS.indexOf(acting), gm = who === "gm";
  const rows = IDS.map((id, i) => { const c = C[id], act = id === acting, ap = act ? 3 : i < at ? 1 : (c.max ?? 4);
    return { id, name: c.name, img: c.img, init: c.init, side: c.side, acting: act, acted: i < at, marksKind: act ? "turn" : "react", ap, apMax: c.max ?? 4, actorUuid: `A.${id}`,
      marks: HV.marksHtml({ ap, max: c.max ?? 4, slowed: 0, rap: 0, rapMax: 0, strikes: act ? 1 : 0, showStrikes: true }),
      move: act ? { n: 3, evade: false } : null, squadPos: "", pools: gm || c.side === 1 ? { v: c.v[0], vm: c.v[1], r: c.r[0], rm: c.r[1] } : null, fx: [] }; });
  return { started: true, round: 2, gm, canAct: who !== "other", swapping: false, swapWhy: who === "other" ? "It is not your turn" : "", unrolled: 0, hasSnap: true, rows };
}
/* ---- THE PROPOSAL.
   The dock (hudview.mjs glanceHtml): Next at the end of its first line, when this user may end the turn (the model's canAct: the GM always, a
   player on their own character's turn). */
const nextBtn = (attr, cls) => `<button type="button" class="${cls}" ${attr} data-tooltip="Next turn" aria-label="Next turn">Next <i class="fa-solid fa-forward-step"></i></button>`;
function glanceNew(o, opts) {
  const live = HV.glanceHtml(o, opts);
  must(/<\/button><\/div><div class="gl-r2">/.test(live), "the dock's first line");
  return live.replace('class="h3-glance"', 'class="h3-glance gl2"').replace(/<\/button><\/div><div class="gl-r2">/, `</button>${o.canAct ? nextBtn('data-hud="ordertc" data-tc="next"', "gl-next") : ""}</div><div class="gl-r2">`);
}
/** The tooltips Lucas asked for on the Combat tab's buttons (the same words as their aria-label today). */
const TIPS = { prevround: "Previous round", prev: "Previous turn", reset: "Reset this turn", next: "Next turn", nextround: "Next round", end: "End the encounter" };
/** The head line's buttons, in the Order tab and the Combat tab: Next beside Previous turn. kind: "order" | "ct". */
function headBtns(html, o, kind) {
  const attr = kind === "ct" ? "data-tc" : 'data-hud="ordertc" data-tc';
  const next = `<button type="button" class="tc-btn pri tc-next" ${attr}="next" data-tooltip="Next turn" aria-label="Next turn">Next <i class="fa-solid fa-forward-step"></i></button>`;
  let h = html;
  // Next leaves the acting creature's row; Swap stays
  must(/<button type="button" class="tp-next"/.test(h) === !!o.canAct, "the row's Next");
  h = h.replace(/<button type="button" class="tp-next"[^>]*>.*?<\/button>/, "");
  if (o.gm) {
    const prev = h.match(/<button type="button" class="tc-btn" (?:data-hud="ordertc" )?data-tc="prev"[^>]*>.*?<\/button>/); must(prev, "Previous turn");
    h = h.replace(prev[0], prev[0] + next);
    if (kind === "ct") {   // the transport together (previous round, previous turn, Next, next round), then Reset, then End
      const reset = h.match(/<button type="button" class="tc-btn" data-tc="reset"[^>]*>.*?<\/button>/), nr = h.match(/<button type="button" class="tc-btn" data-tc="nextround"[^>]*>.*?<\/button>/); must(reset && nr, "Reset and Next round");
      h = h.replace(reset[0], "").replace(nr[0], nr[0] + reset[0]);
    }
    h = h.replace(/(<button type="button" class="tc-btn[^"]*" (?:data-hud="ordertc" )?data-tc="(prevround|prev|reset|nextround|end)"[^>]*?) aria-label=/g, (m, a, k) => `${a} data-tooltip="${TIPS[k]}" aria-label=`);
    h = h.replace(/(<button type="button" class="tc-btn)(" (?:data-hud="ordertc" )?data-tc="(?:prevround|prev|reset|nextround)")/g, "$1 ic$2");
  } else if (o.canAct) { must(/<div class="it-head">.*?<\/span><\/div>/.test(h), "the head line"); h = h.replace(/(<div class="it-head"><span class="it-round">.*?<\/span>)(<\/div>)/, `$1<span class="it-gm">${next}</span>$2`); }
  return h.replace(/class="((?:twod12-ct )?h3-init)/, 'class="$1 it2');
}
const TURN_CSS = `/* 3. hud.css, section 3c: the dock. (.gl2 and .it2 mark the proposal on this page.) */
/* its right edge: the dock fills the pane's column. At the left that column starts with the pane's own border; at the right the line belongs to
   what comes next (the macro bar's border, or the HUD's own; Classic's rim is drawn 1 px further out), so the dock stopped 1 or 2 px short */
.twod12-hud .h3-glance.gl2 { right: -1px; }
.twod12-hud:not(.with-hot) .h3-glance.gl2 { right: calc(-1px - var(--look-dock-out, 0px)); }
/* Next: the Order tab's gold button, at the end of the first line */
.twod12-hud .h3-glance.gl2 .gl-next { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 3px; height: 20px; min-width: 55px; padding: 0 7px; border: 1px solid var(--ui-rule-gold); border-radius: var(--ui-radius-sm); background: var(--ui-btn-primary-bg); color: var(--ui-btn-primary-ink); font: 600 11px/18px var(--ui-font-body); white-space: nowrap; }
.twod12-hud .h3-glance.gl2 .gl-next:is(:hover, :focus-visible) { background: var(--ui-btn-primary-hover); }
.twod12-hud .h3-glance.gl2 .gl-next i { font-size: 10px; line-height: 1; }
/* the AP a creature has left: the AP pip's own colors (an empty pip's at 0) */
.twod12-hud .h3-glance.gl2 .gl-ap { background: var(--ui-ap); color: var(--ui-btn-ink-light); box-shadow: 0 0 0 1px var(--ui-ap-ink); }
.twod12-hud .h3-glance.gl2 .gl-ap.none { background: var(--ui-pip-empty-bg); color: var(--ui-mute); box-shadow: 0 0 0 1px var(--ui-pip-empty-border); }
/* hud.css, section 3b: Next in the head line of the Order tab and of the Combat tab; an icon stands in the middle of its button */
:is(.twod12-hud, .twod12-ctw) .h3-init.it2 .tc-btn { justify-content: center; }
:is(.twod12-hud, .twod12-ctw) .h3-init.it2 .tc-btn > i { flex: none; margin: 0; width: 1.1em; text-align: center; }
:is(.twod12-hud, .twod12-ctw) .h3-init.it2 .tc-btn.ic { padding: 0; }
.twod12-hud .h3-init.it2 .tc-btn.ic { width: 26px; }
.twod12-hud .h3-init.it2 .tc-btn.tc-next { height: 20px; min-width: 55px; }
/* chrome.css, section 7: the Combat tab */
.twod12-ctw .twod12-ct.it2 .tc-btn.ic { width: 27px; }
.twod12-ctw .twod12-ct.it2 .tc-btn.tc-next { height: 24px; min-width: 64px; }
.twod12-ctw .twod12-ct.it2 :is(.ct-enc, .ct-encb) .tc-btn:not(:has(.ct-w)) { width: 27px; padding: 0; }
/* six buttons and Round fit in the 300 px sidebar with 5 px to spare; past that the buttons go under Round and nothing is cut */
.twod12-ctw .twod12-ct.it2 .it-head { flex-wrap: wrap; gap: 4px; }
.twod12-ctw .twod12-ct.it2 .it-gm { margin-left: auto; gap: 2px; }`;
const TURN_CLASSIC = `html.look-classic .twod12-hud .h3-glance.gl2 .gl-next { background: var(--cl-lit), var(--cl-btn); border-color: transparent; border-radius: 1px; color: var(--cl-btn-ink); box-shadow: var(--cl-raised); }
html.look-classic .twod12-hud .h3-glance.gl2 .gl-ap { background: var(--cl-ap, var(--ui-ap)); border-radius: 1px; }`;
const TURN_TOKENS = `/* look-classic-tokens.css: Classic's rim is drawn 1 px outside the HUD's box */
html.look-classic { --look-dock-out: 1px; }`;

/* ------------------------------------------------------------------ the HUD (live), Aveline selected */
const st = (ap, o = {}) => ({ ap, label: `${ap} AP`, ...o });
const ln = (name, freq, stamps, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FREQ_COLORS[freq], dist: "", pools: "", sub: "", stamps, ...o });
const act = [ln("Judge", "atwill", [st(0), st(1)]), ln("Binding Light", "round", [st(2), st(3)]), ln("Drawing Light", "round", [st(1)]), ln("Thwart Cut", "round", [st(1)]), ln("Smite", "encounter", [st(2)])];
const cols = HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: act.filter(l => l.freq === k) })).filter(c => c.lines.length);
const defs = [{ key: "ad", word: "AD", label: "AD", value: 15, tip: "" }, { key: "wd", word: "WD", label: "WD", value: 12, tip: "" },
  ...[["body", "Body", "Bo", "+3"], ["mind", "Mind", "Mi", "0"], ["appeal", "Appeal", "Ap", "+2"], ["instinct", "Instinct", "In", "+1"]].map(([key, word, label, value]) => ({ word, label, value, hud: "attr", data: { key } }))];
const hudModel = right => ({ h3: true, basicGroups: [], npc: false, name: "Aveline", img: IMG.aveline, sub: "Human Paladin 1", guard: 4,
  bars: [{ name: "Vigor", cls: "v", left: 17, max: 26, nl: 0 }, { name: "Resolve", cls: "r", left: 12, max: 18, nl: 0 }],
  surge: { value: 2, log: [] }, meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 2 }, conds: [], defs,
  tabs: HV.HUD_TABS_PC.filter(([k]) => k !== "spell").map(([k, label]) => ({ k, label })), tab: "act", cols,
  right: { extras: [], tiles: [{ hand: "main", name: "Longsword", grip: "Main", group: "swords" }, { hand: "off", name: "Shield", grip: "Off" }], ...right } });
const HOT = `<div class="twod12-hotbar">${HB.hotbarHtml(HB.hotbarModel([{ slot: 1, macro: { id: "m1", name: "Rest", img: "" } }], 1))}</div>`;
/** The HUD. o: { rxs, design (the Situational proposal: "A" | "B"), order, view, turnNew (the dock and the Order tab as proposed), hot ("in": the
 *  macro bar inside the HUD; "out": beside it; none) }. */
function hud(o = {}) {
  let h = HV.tokenBarHtml(hudModel({ view: o.view ?? "sit", rxs: o.rxs ?? [], order: o.order }));
  if (o.design) { const live = HV.rxGroups(o.rxs).map(HV.rxGroupHtml).join(""); must(h.includes(live), "the Reactions block in the HUD"); h = h.replace(live, rxCompactHtml(o.rxs, o.design)); }
  else h = h.replace(/class="h3-si rxg"/g, '$& data-h');
  if (o.order && o.turnNew) {
    const g = HV.glanceHtml(o.order, {}), p = HV.orderPaneHtml(o.order); must(h.includes(g) && h.includes(p), "the dock or the Order pane in the HUD");
    h = h.replace(g, glanceNew(o.order, {})).replace(p, headBtns(p, o.order, "order"));
  }
  if (o.hot === "in") { must(/<div class="h3-hot"><\/div>/.test(h), "the HUD's macro slot"); h = h.replace(/<div class="h3-hot"><\/div>/, `<div class="h3-hot">${HOT}</div>`); }
  return FA(`<div class="twod12-hud floating is-bar${o.hot === "in" ? " with-hot hot-in-bar" : o.hot === "out" ? " with-hot" : ""}"><div class="hud-players"></div><div class="hud-main">${h}</div><div class="hud-ask"></div><div class="hud-hot">${o.hot === "out" ? HOT : ""}</div></div>`);
}
/** A frame over the HUD's right end. o.w: the frame's width; o.top: room over the HUD (the dock stands there). */
const panel = (o, f = {}) => `<div class="crop${f.top ? " top" : ""}" style="width:${f.w ?? 316}px" data-show=".h3-side" data-pad="${f.pad ?? 8}">${hud(o)}</div>`;
/** The Combat tab, docked in the sidebar (300 px). */
function tracker(o, neu) {
  let h = TV.trackerHtml({ gm: o.gm, enc: { at: 1, of: 1 }, order: o, momentum: 2, startsAt: 2, score: o.gm ? { score: 104, band: "Standard", cls: "std" } : null }, {});
  if (neu) h = headBtns(h, o, "ct");
  return FA(`<section class="mk-side twod12-trk"><div class="twod12-ctw">${h}</div></section>`);
}

/* ------------------------------------------------------------------ the styles */
const dataUri = f => { const ext = path.extname(f).slice(1), mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : null; };
const CSS_FILES = ["system", "theme", "tokens", "primitives", "cards-chat", "stack", "items-dialogs", "hud", "chrome", "overlays", "look-classic-tokens", "look-classic"];
let missing = 0;
const cssOf = f => fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8").replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, q, rel) => { const u = dataUri(path.resolve(`${SYSP}styles`, rel.split(/[?#]/)[0])); if (!u) { missing++; return "url(\"data:,\")"; } return `url("${u}")`; });
const SYS_CSS = CSS_FILES.map(cssOf).join("\n");
const NEW_CSS = `/* Compact Reactions and the turn order's buttons (mockup compact-reactions). Layout and --ui-* tokens only; both looks share it.
   The classes st-c, rxk, gl2 and it2 exist only so that today's figures and the proposed ones stand on one page. */
${STACK_CSS}
${SIT_CSS}
${TURN_CSS}
${TURN_TOKENS}
/* Classic: paint only (look-classic.css) */
${STACK_CLASSIC}
${SIT_CLASSIC}
${TURN_CLASSIC}`;
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  *, *::before, *::after { box-sizing: border-box; }
  html { background: var(--ui-bg); }
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; line-height: 1.45; background: var(--ui-bg); color: var(--ui-ink); }
  .bar { position: sticky; top: 0; z-index: 200; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar > b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; width: auto; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1400px; margin: 0 auto; }
  main > h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; border: 0; color: var(--ui-ink); }
  main h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; border: 0; color: var(--ui-ink); }
  main h3 { font: 600 14px/1.3 "Source Sans 3", sans-serif; margin: 18px 0 2px; color: var(--ui-ink); border: 0; }
  main p, main li { max-width: 800px; color: var(--ui-mute); margin: 0 0 8px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  main > section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  .row { display: flex; flex-wrap: wrap; gap: 14px 22px; align-items: flex-start; margin: 6px 0 0; }
  figure { margin: 0; max-width: 100%; } figcaption { font-size: 12.5px; line-height: 1.35; color: var(--ui-mute); margin: 0 0 5px; max-width: 340px; }
  figcaption b { color: var(--ui-ink); font-weight: 600; } figcaption .px { font-variant-numeric: tabular-nums; }
  figure.pick figcaption b:first-child { color: var(--ui-gold); }
  i.mk-fa { display: inline-flex; width: 1.1em; height: 1em; align-items: center; justify-content: center; font-style: normal; }
  i.mk-fa svg { width: 1em; height: 1em; fill: currentColor; }
  .tblw { overflow-x: auto; max-width: 100%; }
  table.t { border-collapse: collapse; font-size: 13px; margin: 8px 0 4px; }
  table.t :is(th, td) { text-align: right; padding: 4px 14px 4px 0; border-bottom: 1px solid var(--ui-hairline); color: var(--ui-mute); font-variant-numeric: tabular-nums; white-space: nowrap; }
  table.t :is(th, td):first-child { text-align: left; white-space: normal; } table.t th { color: var(--ui-ink); font-weight: 600; } table.t td.best { color: var(--ui-ink); font-weight: 600; }
  /* the Stack window laid in the page (in Foundry it floats beside the sidebar) */
  #twod12-stack.mk-st { position: static; width: 340px; max-width: 100%; max-height: none; overflow: visible; }
  /* the HUD laid in the page; a part alone is a frame over the whole HUD */
  .twod12-hud.floating { position: relative !important; left: auto !important; right: auto !important; bottom: auto !important; top: auto !important; transform: none !important; transition: none; width: 1240px; flex: none; }
  .crop { display: flex; align-items: flex-end; overflow: hidden; max-width: 100%; border: 1px solid var(--ui-border); background: var(--ui-bg); }
  .crop.top { padding-top: 72px; background-color: var(--mk-map); background-image: linear-gradient(rgba(0,0,0,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.22) 1px, transparent 1px); background-size: 70px 70px; }
  .crop.top .twod12-hud.floating { margin-bottom: 8px; }
  body { --mk-map: #4d5648; } body.theme-light { --mk-map: #8d9485; }
  /* Foundry's sidebar, from memory: 300 px */
  .mk-side { width: 300px; height: auto; display: flex; flex-direction: column; border: 1px solid var(--ui-border); }
  .mk-side .twod12-ctw, .mk-side .twod12-ct { height: auto; min-height: 0; }
  .mk-side .ct-body { max-height: 205px; overflow: hidden; }
  /* a tooltip as Foundry draws one, from memory */
  .mk-tipw { position: relative; } .mk-tip { position: absolute; z-index: 5; padding: 4px 8px; border-radius: 3px; background: #111; color: #f0f0e0; font: 400 13px/1.3 "Source Sans 3", sans-serif; white-space: nowrap; box-shadow: 0 0 4px #000; pointer-events: none; transform: translate(-50%, 6px); }
  .meas { font-size: 13px; color: var(--ui-ink); font-variant-numeric: tabular-nums; }
  * { animation: none !important; }
  @media (max-width: 600px) { main { padding: 6px 10px 30px; } }
  /* ---- THE PROPOSAL ---- */
${NEW_CSS}`;

/* ------------------------------------------------------------------ the page */
const PX = '<b class="px" data-px></b>';
const fig = (id, cap, html, o = {}) => `<figure data-fig="${id}"${o.pick ? ' class="pick"' : ""}><figcaption>${cap}${o.px === false ? "" : ` ${PX}`}</figcaption>${html}</figure>`;
const row = (...f) => `<div class="row">${f.join("")}</div>`;
const shot = (id, body) => `<div data-shot="${id}">${body}</div>`;
const section = (id, title, body) => `<section id="${id}"><h2>${title}</h2>${shot(id, body)}</section>`;
const D3 = [["", "Today"], ["A", "A"], ["B", "B"]];
const trio = (id, key, o, caps = {}) => row(...D3.map(([d, w]) => fig(`st-${id}-${d || "today"}`, `<b>${w}.</b>${caps[d] ? ` ${caps[d]}` : ""}`, stack(key, { ...o, design: d }), { pick: d === "A" })));
const sitTrio = (id, rxs, capA = "", capB = "") => row(fig(`sit-${id}-today`, "<b>Today.</b>", panel({ rxs })), fig(`sit-${id}-A`, `<b>A.</b>${capA ? ` ${capA}` : ""}`, panel({ rxs, design: "A" })), fig(`sit-${id}-B`, `<b>B.</b>${capB ? ` ${capB}` : ""}`, panel({ rxs, design: "B" }), { pick: true }));
const dock = (who, acting, neu, hot = "in") => panel({ order: mkOrder(acting, who), view: "sit", turnNew: neu, hot }, { top: true, w: hot === "in" ? 404 : hot === "out" ? 410 : 334, pad: 20 });
const ordertab = (who, acting, neu) => panel({ order: mkOrder(acting, who), view: "init", turnNew: neu }, { w: 316 });
const cases = (id, th, rowsOf) => `<div class="tblw"><table class="t" data-table="${id}"><thead><tr><th>Case</th>${th.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rowsOf.map(([name, ...ids]) => `<tr><td>${name}</td>${ids.map(i => `<td data-of="${i}"></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

const BODY = `<h1>Compact Reactions, and Next on the turn order</h1>
<p>Lucas, 2026-12-25, on v0.0.997: "The new reaction choice is good but i feel like it takes too much 'vertical space'." The fight in every picture: the Orc Warrior's ${"Cleaving Arc"} would deal ${HELD} to Durgan and to Tobin. Aveline has ${SOF.name} (${costOf(SOF)}): one of them takes ${half(HELD)}. Each picture's height is measured by the page.</p>
${section("stack", "1. The Stack window", `
<p><b>A.</b> A Reaction is one line: its name and cost, who reacts, then the allies and Pass. The buttons go under the name only when they don't fit (three allies, or long names). The footer is gone. "Waiting for 1" is dropped: a row with buttons or "deciding…" says it. The GM's Skip the rest and Cancel stand in the title line; the window is 340 px wide, so the event then takes a line of its own under the title. <b>B.</b> The same rows, and the footer stays for the GM; a player has none.</p>
<p>Today cuts a long event with "…" (three allies, long names). A and B wrap it, which costs a line in those cases.</p>
<h3>Two allies, the GM</h3>${trio("two-gm", "two", { gm: true })}
<h3>Two allies, Aveline's player</h3>${trio("two-pl", "two", {})}
<h3>One ally</h3>${trio("one-gm", "one", { gm: true }, { "": "Already one line; the footer is what is left to save." })}
<h3>Three allies</h3>${trio("three-gm", "three", { gm: true }, { A: "The buttons wrap under the name." })}
<h3>Three struck, Kaela out of reach</h3>${trio("cut-pl", "cut", {}, { "": "Kaela has no button here; her damage is in the title.", A: "Aveline's player." })}
<h3>Long names</h3>${trio("long-gm", "long", { gm: true }, { A: "Thaugrim and Sylwen don't fit beside Bulwark of Faith: they wrap." })}
<h3>Two Reactions waiting, Aveline's player</h3>${trio("both-pl", "both", {}, { "": "Durnik's is another player's." })}
<h3>Two Reactions waiting, the GM</h3>${trio("both-gm", "both", { gm: true })}
<h3>One used, one waiting</h3>${trio("used-gm", "used", { gm: true })}
<h3>Everyone answered: the GM's Begin</h3>${trio("ready-gm", "ready", { gm: true }, { A: "The rows can be dragged, as today." })}
<h3>While it resolves</h3>${trio("run-gm", "run", { gm: true }, { A: "The note stands beside the title." })}
<h3>Heights (px)</h3>
${cases("stack", ["Today", "A", "B"], [["Two allies, GM", "st-two-gm-today", "st-two-gm-A", "st-two-gm-B"], ["Two allies, player", "st-two-pl-today", "st-two-pl-A", "st-two-pl-B"], ["One ally, GM", "st-one-gm-today", "st-one-gm-A", "st-one-gm-B"], ["Three allies, GM", "st-three-gm-today", "st-three-gm-A", "st-three-gm-B"], ["Long names, GM", "st-long-gm-today", "st-long-gm-A", "st-long-gm-B"], ["Two Reactions, player", "st-both-pl-today", "st-both-pl-A", "st-both-pl-B"], ["Two Reactions, GM", "st-both-gm-today", "st-both-gm-A", "st-both-gm-B"], ["One used, one waiting, GM", "st-used-gm-today", "st-used-gm-A", "st-used-gm-B"], ["Begin, GM", "st-ready-gm-today", "st-ready-gm-A", "st-ready-gm-B"]])}
<p><b>My pick: A.</b> It is the shortest in every case, and the title line already holds buttons today (the clock, Back).</p>`)}
${section("sit", "2. The Situational tab", `
<p>Lucas: "remove the 'the creature you Judged would damage the target...' situational hud is supposed to be very condensed, to work at a glance." The sentence goes in both. The violet edge and the cost in R say it is a Reaction; its name opens its card, where the Trigger is. <b>A.</b> Nothing else changes: the question and today's rows (name over what waits). <b>B.</b> An ally is a chip on one line: picture, the number its token wears, name, what waits. No question: "${HELD}→${half(HELD)}" says what the click does.</p>
<h3>One ally</h3>${sitTrio("one", [sofRx(null)], "The same in A and B.")}
<h3>Two allies</h3>${sitTrio("two", [sofRx([O_DUR, O_TOB])])}
<h3>Two allies, one would be Bloodied</h3>${sitTrio("state", [sofRx([O_DUR, O_KAE])])}
<h3>Three allies, one out of reach</h3>${sitTrio("cut", [sofRx([O_DUR, O_SYL, O_KAE_NO])])}
<h3>Two Reactions waiting</h3>${sitTrio("both", [sofRx([O_DUR, O_TOB]), bofRx([O_DUR, O_TOB])], "One block; a line between the two.", "Bulwark of Faith halves nothing: the chip shows the damage waiting.")}
<h3>Heights of the Reaction's block (px); the pane has 132 under its tabs</h3>
${cases("sit", ["Today", "A", "B"], [["One ally", "sit-one-today", "sit-one-A", "sit-one-B"], ["Two allies", "sit-two-today", "sit-two-A", "sit-two-B"], ["Two allies, one Bloodied", "sit-state-today", "sit-state-A", "sit-state-B"], ["Three, one out of reach", "sit-cut-today", "sit-cut-A", "sit-cut-B"], ["Two Reactions", "sit-both-today", "sit-both-A", "sit-both-B"]])}
<p><b>My pick: B.</b> One line an ally, and each chip is as wide as its own text, so a long reason does not cut a name.</p>`)}
${section("dock", "3. The turn order's dock", `
<p>Next stands at the end of the dock's first line: for the GM always, for a player on their own character's turn. The number of AP on a picture takes the AP pip's colors. The dock's right edge meets the HUD's.</p>
<h3>The GM</h3>${row(fig("dock-gm-today", "<b>Today.</b>", dock("gm", "o", false), { px: false }), fig("dock-gm-new", "<b>Proposed.</b>", dock("gm", "o", true), { px: false }))}
<h3>A player, Aveline's turn</h3>${row(fig("dock-mine-today", "<b>Today.</b>", dock("mine", "a", false), { px: false }), fig("dock-mine-new", "<b>Proposed.</b>", dock("mine", "a", true), { px: false }))}
<h3>A player, another creature's turn</h3>${row(fig("dock-other-today", "<b>Today.</b>", dock("other", "o", false), { px: false }), fig("dock-other-new", "<b>Proposed.</b> No button.", dock("other", "o", true), { px: false }))}
<h3>A long name</h3>${row(fig("dock-long-today", "<b>Today.</b> Already cut.", dock("gm", "g", false), { px: false }), fig("dock-long-new", "<b>Proposed.</b> Next takes 58 px from the name.", dock("gm", "g", true), { px: false }))}
<h3>The right edge</h3>
<p>The dock fills the right pane's grid column (<code>left: 0; right: 0</code>). The pane has a border on its left only, so the dock's left border lies on that line. The line at the pane's right belongs to what comes next, the macro bar's left border or the HUD's own border, and it is 1 px outside the column: the dock stops 1 px short of it. Without the macro bar in the HUD, Classic draws its rim 1 px further out again, so there the gap is 2 px. The fix: <code>right: -1px</code>, and 1 px more from a <code>--look-dock-out</code> token when the rim is the edge. Measured by the page, in the look you are in:</p>
${row(fig("edge-none-today", "<b>Today</b>, no macro bar in the HUD.", dock("gm", "o", false, ""), { px: false }), fig("edge-none-new", "<b>Proposed.</b>", dock("gm", "o", true, ""), { px: false }))}
<p class="meas" data-edges></p>`)}
${section("heads", "4. The Order tab and the Combat tab", `
<p>Next moves to the head line, beside Previous turn, and leaves the acting creature's row; Swap stays there. A player sees it on their own character's turn. An icon stands in the middle of its button, and each button has a tooltip. No button is smaller than today's.</p>
<h3>The Order tab, the GM</h3>${row(fig("ord-gm-today", "<b>Today.</b>", ordertab("gm", "o", false), { px: false }), fig("ord-gm-new", "<b>Proposed.</b>", ordertab("gm", "o", true), { px: false }))}
<h3>The Order tab, a player on Aveline's turn</h3>${row(fig("ord-mine-today", "<b>Today.</b>", ordertab("mine", "a", false), { px: false }), fig("ord-mine-new", "<b>Proposed.</b>", ordertab("mine", "a", true), { px: false }))}
<h3>The Order tab, a player on another creature's turn</h3>${row(fig("ord-other-today", "<b>Today.</b>", ordertab("other", "o", false), { px: false }), fig("ord-other-new", "<b>Proposed.</b> No button.", ordertab("other", "o", true), { px: false }))}
<h3>The Combat tab in the sidebar (300 px), the GM</h3>${row(fig("ct-gm-today", "<b>Today.</b>", tracker(mkOrder("o", "gm"), false), { px: false }), fig("ct-gm-new", "<b>Proposed.</b> A tooltip is drawn on Next.", `<div class="mk-tipw" data-tip-on=".tc-next">${tracker(mkOrder("o", "gm"), true)}</div>`, { px: false }))}
<h3>The Combat tab, a player on Aveline's turn</h3>${row(fig("ct-mine-today", "<b>Today.</b>", tracker(mkOrder("a", "mine"), false), { px: false }), fig("ct-mine-new", "<b>Proposed.</b>", tracker(mkOrder("a", "mine"), true), { px: false }))}
<h3>The tooltips</h3>
<ul><li>${Object.values(TIPS).join("</li><li>")}</li></ul>
<p>They are the words each button's <code>aria-label</code> has today, shortened for Reset ("Reset this turn"). A button that is off keeps its reason ("No turn snapshot available").</p>`)}`;
const JS = `(() => {
  const root = document.documentElement, look = { look: "modern", theme: "dark" };
  try { const q = new URLSearchParams(location.search); look.look = q.get("look") || look.look; look.theme = q.get("theme") || look.theme; } catch (e) {}
  const IMG = __IMG__;
  for (const i of document.querySelectorAll("img[data-img]")) i.src = IMG[i.dataset.img];
  const r1 = n => Math.round(n * 10) / 10;
  const measure = () => {
    for (const c of document.querySelectorAll(".crop[data-show]")) { const el = c.querySelector(c.dataset.show), hudEl = c.querySelector(".twod12-hud"); if (!el) continue;
      const end = c.classList.contains("top"); c.scrollLeft = end ? c.scrollWidth : Math.max(0, el.getBoundingClientRect().left - c.getBoundingClientRect().left + c.scrollLeft - Number(c.dataset.pad || 8)); }
    const H = {};
    for (const f of document.querySelectorAll("figure[data-fig]")) { const els = [...f.querySelectorAll("[data-h]")], px = f.querySelector("[data-px]"); if (!els.length) continue;
      const h = Math.round(els[els.length - 1].getBoundingClientRect().bottom - els[0].getBoundingClientRect().top); H[f.dataset.fig] = h; if (px) px.textContent = h + " px"; }
    for (const td of document.querySelectorAll("td[data-of]")) td.textContent = H[td.dataset.of] ?? "";
    for (const tr of document.querySelectorAll("table.t tbody tr")) { const tds = [...tr.querySelectorAll("td[data-of]")], min = Math.min(...tds.map(t => Number(t.textContent) || 1e9)); tds.forEach(t => t.classList.toggle("best", Number(t.textContent) === min)); }
    const E = {};
    for (const f of document.querySelectorAll("figure[data-fig^='dock-gm'], figure[data-fig^='edge-']")) { const g = f.querySelector(".h3-glance"), w = f.querySelector(".h3-wrap"), s = f.querySelector(".h3-side"), hot = f.querySelector(".h3-hot"); if (!g || !w) continue;
      const a = g.getBoundingClientRect(), b = w.getBoundingClientRect(), p = s.getBoundingClientRect(), inBar = hot && hot.getBoundingClientRect().width > 0;
      const out = getComputedStyle(w, "::after").content !== "none" ? -parseFloat(getComputedStyle(w, "::after").right) || 0 : 0;
      E[f.dataset.fig] = { right: r1((inBar ? hot.getBoundingClientRect().left + 1 : b.right + out) - a.right), left: r1(a.left - p.left) }; }
    const e = document.querySelector("[data-edges]");
    if (e) e.textContent = "Gap between the dock's right edge and the edge it should meet: " + Object.entries(E).map(([k, v]) => k.replace("dock-gm", "edge-in") + " " + v.right + " px").join(" \\u00b7 ");
    window.MEAS = { H, E };
    for (const w of document.querySelectorAll("[data-tip-on]")) { w.querySelector(".mk-tip")?.remove(); const b = w.querySelector(w.dataset.tipOn); if (!b) continue; const t = document.createElement("span"); t.className = "mk-tip"; t.textContent = b.dataset.tooltip;
      const a = b.getBoundingClientRect(), o = w.getBoundingClientRect(); t.style.left = (a.left + a.width / 2 - o.left) + "px"; t.style.top = (a.bottom - o.top) + "px"; w.append(t); }
  };
  const paint = () => {
    for (const el of [root, document.body]) { el.classList.toggle("theme-dark", look.theme === "dark"); el.classList.toggle("theme-light", look.theme === "light"); }
    root.classList.toggle("look-classic", look.look === "classic");
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(look[b.dataset.set] === b.dataset.v));
    measure();
  };
  document.addEventListener("click", ev => { const s = ev.target.closest("[data-set]"); if (s) { look[s.dataset.set] = s.dataset.v; paint(); } });
  window.addEventListener("resize", measure);
  paint();
  (document.fonts?.ready ?? Promise.resolve()).then(() => { measure(); document.body.dataset.ready = "1"; });
})();`.replace("__IMG__", JSON.stringify(Object.fromEntries(Object.entries(ART).map(([k, f]) => [k, dataUri(`${SYSP}art/${f}`)]))));
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: compact Reactions and Next on the turn order</title>
<meta name="claude:search" content="Mockup for a tabletop RPG system on Foundry VTT: a shorter Reaction choice in the floating Stack window and in the token HUD's Situational tab, and a Next turn button on the turn order's dock, the Order tab and the Combat tab. Today beside two options each, with measured heights, in the Modern and Classic looks, dark and light.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${SYS_CSS}
</style>
<style>${PAGE_CSS}
</style>
</head>
<body class="theme-dark">
<div class="bar"><b>2d12 mockup</b>
<span class="seg" role="group" aria-label="Look"><button type="button" data-set="look" data-v="modern" aria-pressed="true">Modern</button><button type="button" data-set="look" data-v="classic" aria-pressed="false">Classic</button></span>
<span class="seg" role="group" aria-label="Theme"><button type="button" data-set="theme" data-v="dark" aria-pressed="true">Dark</button><button type="button" data-set="theme" data-v="light" aria-pressed="false">Light</button></span></div>
<main>
${BODY}
</main>
<script>${JS}</script>
</body>
</html>
`.replace(/src="IMG:([a-z]+)"/g, 'src="data:," data-img="$1"').replace(/src="systems\/twod12\/[^"]*"/g, 'src="data:,"').replace(/src="icons\/svg\/[^"]*"/g, 'src="data:,"');
if (/<link|src="(?!data:|IMG:)|url\((?!["']?data:)/.test(html.replace(/<script>[\s\S]*<\/script>/, ""))) console.log("WARNING: the page still asks for a file outside itself");
if (/#[0-9a-f]{3,8}\b/i.test(NEW_CSS.replace(/#twod12-stack/g, ""))) console.log("WARNING: a hex color in the proposed CSS");
fs.writeFileSync(HERE + "index.html", html);
fs.writeFileSync(HERE + "compact-reactions.css", NEW_CSS + "\n");
console.log(`wrote index.html ${Math.round(html.length / 1024)} KB, compact-reactions.css; urls not found: ${missing}; icons with no stand-in: ${[...missingIc].join(" ") || "none"}`);
