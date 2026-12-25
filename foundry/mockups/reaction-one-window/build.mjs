// Mockup: one Reactions window for an Action with several targets (Lucas, 2026-12-25: "When shield of faith triggers on a multi-target action, it
// triggers once per creature hit, we should likely make it trigger once and you choose who you are using it on."). A MOCKUP: nothing in
// foundry/twod12 changes.
//   node foundry/mockups/reaction-one-window/build.mjs   ->  index.html (one file), reaction-one-window.css (the proposed CSS alone)
//   node foundry/mockups/reaction-one-window/shoot.mjs   ->  shots/
// Live code: the HUD (hudview.mjs tokenBarHtml, rxGroupHtml), the creature rows and the pick bar (pickbar.mjs), the Reactions message (moment.mjs
// rxCardHtml), the damage card (chatcards.mjs), the report (rxreport.mjs). What the mockup adds is marked THE PROPOSAL.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
const deepClone = o => JSON.parse(JSON.stringify(o ?? null));
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, DialogV2: {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => inline(t) } } }, sheets: {}, handlebars: {} }, utils: { deepClone, escapeHTML: s => String(s), setProperty() {}, getProperty: (o, k) => k.split(".").reduce((a, b) => a?.[b], o), debounce: f => f, mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => "id" }, abstract: {}, data: { fields: {} }, documents: {}, canvas: {} };
globalThis.CONFIG = { TextEditor: { enrichers: [] }, statusEffects: [], time: {}, Canvas: {} };
globalThis.game = { settings: { get: () => false, register() {} }, user: { isGM: true, id: "gm", targets: new Set(), getFlag: () => undefined }, users: [], combat: null, combats: [], items: [], actors: [], messages: { contents: [] }, packs: new Map(), i18n: { localize: k => k }, time: { worldTime: 0 }, socket: { emit() {} } };
globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { tokens: { placeables: [], controlled: [] }, scene: null };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "Token", "TokenDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;
const HV = await import(SYS + "module/hudview.mjs"), MO = await import(SYS + "module/moment.mjs"), PB = await import(SYS + "module/pickbar.mjs"), CC = await import(SYS + "module/chatcards.mjs");
const { reportHtml } = await import(SYS + "module/rxreport.mjs"), { cardLink } = await import(SYS + "module/sitnames.mjs");
const { FREQ_COLORS } = await import(SYS + "module/config.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* Font Awesome is not in the repository: the older mockups' drawings stand in (npc-hud-icons.mjs), and a few of this mockup's own. */
const EXTRA = { clock: ["0 0 24 24", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm-1 2.5v5.2l4 2.4 1-1.7-3-1.8V7.5z"], "forward-fast": ["0 0 24 24", "M3 5l7.5 7L3 19zM11 5l7.5 7-7.500 7zM19 5h2v14h-2z"], pause: ["0 0 24 24", "M6 4h4v16H6zM14 4h4v16h-4z"], "map-location-dot": ["0 0 24 24", "M12 2a5 5 0 0 0-5 5c0 3.500 5 9 5 9s5-5.500 5-9a5 5 0 0 0-5-5zm0 3.200a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zM3 14l4-1.500v7L3 21zM17 12.500l4-1.500v7l-4 1.500zM8.500 13.500l3.500 4 3.500-4v6l-3.500 1.500-3.500-1.500z".replace(/(\.\d)00/g, "$1")], spinner: ["0 0 24 24", "M12 3a9 9 0 1 0 9 9h-2.500A6.500 6.500 0 1 1 12 5.500z".replace(/(\.\d)00/g, "$1")] };
EXTRA["forward-fast"][1] = EXTRA["forward-fast"][1].replace(/(\.\d)00/g, "$1");
const missingIc = new Set();
const FA = html => html.replace(/<i class="([^"]*?)\s*\bfa-(?:solid|regular) fa-([a-z0-9-]+)\b\s*([^"]*)"([^>]*)><\/i>/g, (m, a, n, b, attrs) => { const d = ICONS[n] ?? EXTRA[n]; if (!d) { missingIc.add(n); return m; }
  return `<i class="${[a, b].filter(Boolean).join(" ")} mk-fa"${attrs}><svg class="ic" viewBox="${d[0]}" aria-hidden="true"><path d="${d[1]}"/></svg></i>`; });

/* ------------------------------------------------------------------ the real cards (packs/_source) */
const src = n => JSON.parse(fs.readFileSync(`${SYSP}packs/_source/actions/${n}.action.json`, "utf8"));
const SOF = src("shield-of-faith"), BOF = src("bulwark-of-faith"), PT = src("push-through"), SW = src("shield-wall");
const ORC = JSON.parse(fs.readFileSync(`${SYSP}packs/_source/npcs/orc-warrior.npc.json`, "utf8")), ARC = ORC.items.find(i => i.name === "Cleaving Arc");
if (!ARC || !/two/i.test(ARC.system.targets) || !ARC.system.traits.includes("strike")) throw new Error("the Orc Warrior's Cleaving Arc is no longer a Strike with two targets");
if (SOF.system.heldDamage !== "halve" || SOF.system.targets !== "One ally" || BOF.system.targets !== "One ally" || !BOF.system.trigger.when.includes("target:ally")) throw new Error("the Paladin's cards changed: read them again");
const costOf = c => `${c.system.versions?.[0]?.ap ?? 1}R`, trig = c => String(c.system.triggerText ?? "").replace(/\.$/, "");
const half = n => Math.ceil(n / 2);   // Shield of Faith's card: half, rounded up

/* ------------------------------------------------------------------ the creatures (the system's own art) and the fight's numbers */
const ART = { aveline: "pcs/aveline.png", durgan: "pcs/durgan.png", kaela: "pcs/kaela.webp", sylwen: "pcs/sylwen.webp", durnik: "pcs/durnik.webp", orc: "npcs/orc-warrior.png", wolf: "npcs/wolf.png" };
const IMG = Object.fromEntries(Object.keys(ART).map(k => [k, `IMG:${k}`]));
const F = { ave: { name: "Aveline", img: IMG.aveline, disp: 1 }, dnk: { name: "Durnik", img: IMG.durnik, disp: 1 }, dur: { name: "Durgan", img: IMG.durgan, disp: 1 }, kae: { name: "Kaela", img: IMG.kaela, disp: 1 }, syl: { name: "Sylwen", img: IMG.sylwen, disp: 1 }, orc: { name: "Orc Warrior", img: IMG.orc, disp: -1 }, wolf: { name: "Wolf", img: IMG.wolf, disp: 1 } };
const HELD = 15;   // Cleaving Arc, Tier 2: 1d12+5 Slashing (a 10 on the die), the same damage on each creature it hit
/** A struck ally: who, the damage waiting on it, what that damage would do (a PC's: its player already sees both), why the Reaction can't be for it. */
const T = (who, o = {}) => ({ ...who, id: who.name.toLowerCase(), held: HELD, ...o });
const DUR = T(F.dur), KAE = T(F.kae, { becomes: "Bloodied" }), SYL = T(F.syl);

/* ------------------------------------------------------------------ THE PROPOSAL, the HUD (pure): what hudview.mjs rxGroupHtml would gain */
/** A target's second line. A Reaction that halves the waiting damage (heldDamage "halve") shows both numbers. A creature whose numbers this player
 *  may not see (an NPC: secret) shows none. */
const waitWords = (t, halves) => (t.why ? t.why : t.secret ? "" : halves ? `${t.held}${t.becomes ? `, ${t.becomes}` : ""} \u2192 ${half(t.held)}` : `${t.held}${t.becomes ? `, ${t.becomes}` : ""}`);
const rowsOf = r => r.targets.map((t, n) => ({ id: t.id, label: t.name, img: t.img, num: n + 1, hideName: !!t.hideName, why: waitWords(t, r.halves), off: !!t.why, cls: t.why ? "no" : "" }));
/** Design A: the Reaction's line keeps its name, its cost and Pass; the question and one row a valid target follow. A row is the use.
 *  Design B: the Use button becomes one button a target. With one valid target and no other struck creature both are today's line (the live one). */
function rxLineHtml2(r, design) {
  const d = `data-hud="rx" data-msg="${esc(r.msg)}" data-row="${Number(r.row) || 0}"`, pass = `<button type="button" class="hb-btn q" ${d} data-k="rxPass">Pass</button>`;
  if (design === "B") return `<div class="rxl rxl-n"><b>${cardLink(r.name, r.itemUuid)}</b><span class="rxc">${esc(r.cost)}</span>${pass}</div><div class="rxbs">${r.targets.filter(t => !t.why).map(t => `<button type="button" class="hb-btn" ${d} data-k="rxUse" data-target="${esc(t.id)}">${esc(t.name)} \u00b7 ${esc(waitWords(t, r.halves))}</button>`).join("")}</div>`;
  const rows = rowsOf(r).map((x, n) => PB.creatureRowHtml(x, n).replace('class="lb-opt', `${d} data-k="rxUse" class="lb-opt`)).join("");
  return `<div class="rxl rxl-n"><b>${cardLink(r.name, r.itemUuid)}</b><span class="rxc">${esc(r.cost)} \u00b7 ${esc(r.ask)}</span>${pass}</div><div class="rxp lb-cl">${rows}</div>`;
}
/** The live block (rxGroupHtml), with a line of several targets in the place of the live line. */
function rxGroupHtml2(g, design) {
  const live = HV.rxGroupHtml(g);
  return g.rows.reduce((h, r) => { if (!r.targets) return h; const line = HV.rxGroupHtml({ ...g, rows: [r] }).match(/<div class="rxl">.*?<\/div>/)[0]; if (!h.includes(line)) throw new Error("the live Reaction line was not found"); return h.replace(line, rxLineHtml2(r, design)); }, live).replace('class="h3-si rxg"', 'class="h3-si rxg rxm"');
}

/* the proposed CSS: the creature rows are the pick bar's (hud.css, R7); its rules are read from the live file and given this block's scope too */
const HUD_CSS = fs.readFileSync(`${SYSP}styles/hud.css`, "utf8"), CLASSIC_CSS = fs.readFileSync(`${SYSP}styles/look-classic.css`, "utf8");
const PRE = ".twod12-hud :is(.hb-ask, .hud-ask) .twod12-linebar ";
const rowRules = HUD_CSS.split("\n").join("\n").match(/^\.twod12-hud :is\(\.hb-ask, \.hud-ask\) \.twod12-linebar (?:button\.lb-cr|\.lb-opts\.lb-cl)[^{]*\{[^}]*\}/gm) ?? [];
if (rowRules.length < 8) throw new Error(`the pick bar's creature rows were not found in hud.css (${rowRules.length} rules)`);
const SCOPE = ".twod12-hud .h3-si.rxg ";
const rowsCss = rowRules.map(x => x.split(PRE).join(SCOPE).replace(/\.lb-opts\.lb-cl/g, ".rxp.lb-cl")).join("\n");
const classicRows = (CLASSIC_CSS.match(/^html\.look-classic \.twod12-linebar button[^{]*lb-cr[^{]*\{[^}]*\}/gm) ?? []).map(x => x.replace(/html\.look-classic \.twod12-linebar /g, "html.look-classic .twod12-hud .h3-si.rxg "));
if (classicRows.length < 3) throw new Error("Classic's creature rows were not found in look-classic.css");
const ONE_CSS = `/* One Reactions window for an Action with several targets (mockup reaction-one-window). Layout and --ui-* tokens only; both looks share it.
   1. hud.css: the pick bar's creature rows (R7) also inside a waiting Reaction's block: the same rules, one more scope. */
${rowsCss}
${SCOPE}.rxp.lb-cl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 8px; }
${SCOPE}.rxp.lb-cl > button.lb-cr { width: 100%; margin: 0; text-align: left; }
${SCOPE}button.lb-cr.no .nm { text-decoration: line-through; }
${SCOPE}.rxl-n > b { flex: 0 1 auto; }
${SCOPE}.rxc { flex: 1; min-width: 0; font: 400 12px/15px var(--ui-font-body); color: var(--ui-mute); }
${SCOPE}.rxbs { display: flex; flex-wrap: wrap; gap: 4px; }
/* 2. stack.css: a Reaction with a choice of targets is the "Pick one" group; its buttons are the targets, two a row. The base lists each creature. */
.twod12.chat.rx2 .rx-chs.rx-crs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.twod12.chat.rx2 button.rx-ch.rx-cr { display: flex; align-items: center; gap: 5px; padding: 0 5px; text-align: left; }
.twod12.chat.rx2 button.rx-ch.rx-cr .rx-cn { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.twod12.chat.rx2 button.rx-ch.rx-cr .rx-dm { flex: none; font-weight: 400; color: var(--ui-mute); }
.twod12.chat.rx2 button.rx-ch.rx-cr:disabled { cursor: default; background: transparent; border-style: dashed; color: var(--ui-faint); }
.twod12.chat.rx2 button.rx-ch.rx-cr:disabled { grid-column: 1 / -1; }
.twod12.chat.rx2 button.rx-ch.rx-cr:disabled .rx-cn { text-decoration: line-through; }
.twod12.chat.rx2 button.rx-ch.rx-cr:disabled .rx-av { opacity: .45; }
.twod12.chat.rx2 .rx-dl .rx-ctl button.rx-ch { flex: none; height: 26px; }
.twod12.chat.rx2 .rx-it.rx-base.rx-multi { flex-wrap: wrap; row-gap: 3px; }
.twod12.chat.rx2 .rx-it.rx-base .rx-bt { flex: none; width: 100%; display: flex; align-items: center; gap: 6px; padding-left: 9px; box-sizing: border-box; }
.twod12.chat.rx2 .rx-it.rx-base .rx-bt .rx-btn { flex: 1; min-width: 0; }
/* 3. cards-chat.css: the report's last step has one line a creature. */
.twod12.chat.rxr .rxr-fin .rxr-l1 + .rxr-l1 { margin-top: 1px; }
/* Classic: paint only (look-classic.css): the rows as it paints the pick bar's. */
${classicRows.join("\n")}`;

/* ------------------------------------------------------------------ the HUD (live), a Paladin selected */
const ln = (c, o = {}) => ({ id: c.name.toLowerCase().replace(/\W+/g, "-"), name: c.name, freq: c.system.frequency, fqColor: FREQ_COLORS[c.system.frequency], dist: /^\d+$/.test(c.system.distance) ? `${c.system.distance} sq.` : "", pools: "", sub: "", stamps: [{ ap: c.system.versions?.[0]?.ap ?? 1, label: costOf(c) }], ...o });
const colsOf = lines => HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: lines.filter(l => l.freq === k) })).filter(c => c.lines.length);
const defsOf = (ad, wd, a) => [{ key: "ad", word: "AD", label: "AD", value: ad, tip: "" }, { key: "wd", word: "WD", label: "WD", value: wd, tip: "" },
  ...[["body", "Body", "Bo"], ["mind", "Mind", "Mi"], ["appeal", "Appeal", "Ap"], ["instinct", "Instinct", "In"]].map(([key, word, label], n) => ({ word, label, value: a[n], hud: "attr", data: { key } }))];
const WHO = { aveline: { name: "Aveline", img: IMG.aveline, sub: "Human Paladin 1", lines: [ln(SOF), ln(PT)], defs: defsOf(15, 12, ["+3", "0", "+2", "+1"]), vig: [17, 26] },
  durnik: { name: "Durnik", img: IMG.durnik, sub: "Dwarf Paladin 2", lines: [ln(SW), ln(BOF)], defs: defsOf(16, 12, ["+3", "+1", "+1", "+1"]), vig: [30, 34] } };
const hudModel = (who, right) => { const w = WHO[who]; return { h3: true, basicGroups: [], npc: false, name: w.name, img: w.img, sub: w.sub, guard: 0,
  bars: [{ name: "Vigor", cls: "v", left: w.vig[0], max: w.vig[1], nl: 0 }, { name: "Resolve", cls: "r", left: 12, max: 18, nl: 0 }],
  surge: { value: 2, log: [] }, meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 2 }, conds: [], defs: w.defs,
  tabs: HV.HUD_TABS_PC.filter(([k]) => k !== "spell").map(([k, label]) => ({ k, label })), tab: "rx", cols: colsOf(w.lines),
  right: { view: "sit", extras: [], tiles: [{ hand: "main", name: "Longsword", grip: "Main", group: "swords" }, { hand: "off", name: "Shield", grip: "Off" }], ...right } }; };
/** The HUD. o: { who, rxs (the waiting Reactions, rightHtml's own model; a row with `targets` is drawn by the proposal), design, bar (a pick bar's
 *  argument: the question in the Situational tab, as pickbar.mjs pickBar() places it) }. */
function hud(o = {}) {
  let h = HV.tokenBarHtml(hudModel(o.who ?? "aveline", { rxs: o.rxs ?? [] }));
  for (const g of HV.rxGroups(o.rxs ?? [])) if (g.rows.some(r => r.targets)) { const live = HV.rxGroupHtml(g); if (!h.includes(live)) throw new Error("the live Reactions block was not found in the HUD"); h = h.replace(live, rxGroupHtml2(g, o.design ?? "A")); }
  if (o.bar) {
    if (!/<div class="([^"]*\b)?hb-ask\b[^"]*"><\/div>/.test(h)) throw new Error("the HUD's Situational slot (.hb-ask) was not found empty");
    h = h.replace(/(<div class="(?:[^"]*\b)?hb-ask\b[^"]*">)<\/div>/, `$1<div class="twod12-linebar twod12-pickbar in-hud in-side">${PB.pickBarHtml(o.bar)}</div></div>`);
    h = h.replace(/class="h3-side([^"]*)"/, 'class="h3-side$1 has-sit has-any has-urg" data-rtab="sit"').replace(/class="((?:[^"]*\s)?h3-sit)((?:\s[^"]*)?)"/, 'class="$1$2 on urg"');
  }
  return FA(`<div class="twod12-hud floating is-bar${o.bar ? " asking-side" : ""}"><div class="hud-players"></div><div class="hud-main">${h}</div><div class="hud-ask"></div><div class="hud-hot"></div></div>`);
}
/** The Situational tab alone: the whole HUD is drawn and the frame shows its right end. */
const panel = o => `<div class="crop" data-show=".h3-side">${hud(o)}</div>`;

/* the waiting Reactions (rightHtml's model: hud.mjs fills name, itemUuid, msg, row, cost, lead; the proposal adds ask, halves, targets) */
const rx = (c, o = {}) => ({ name: c.name, itemUuid: `Item.${c.system.slug}`, msg: "m1", row: 0, cost: costOf(c), lead: HV.rxLead(c.system.triggerText, ""), srcName: "Orc Warrior", src: "t-orc", ...o });
const sofRx = (targets, o = {}) => rx(SOF, { ask: "Who takes half?", halves: true, targets, ...o });
const bofRx = (targets, o = {}) => rx(BOF, { ask: "Which ally?", halves: false, targets, row: 1, ...o });

/* ------------------------------------------------------------------ THE PROPOSAL, the chat (the live card, moment.mjs rxCardHtml, then its two changes) */
const R = (i, who, c, o = {}) => ({ i, actorUuid: `A.${who.name}`, name: who.name, img: who.img, disp: who.disp, itemName: c.name, ap: 1, kind: "interrupt", moment: "damage", role: "protect", targetName: "Durgan", answerer: `p-${who.name}`, state: "wait", order: 0, result: "", color: MO.PALETTE?.[i] ?? "#e8b85a", ...o });
const BASE = (label, targets, o = {}) => ({ kind: "strike", label, face: F.orc, target: targets[0], held: targets[0].held, targets, ...o });
const face = (f, s = "s") => MO.faceHtml(f, s);
/** The base slab with every creature the damage waits on (st.base.targets), a line each with its own number. */
function baseMulti(html, st) {
  const b = st.base; if (!(b.targets?.length > 1)) return html;
  const one = html.match(/<div class="rx-it rx-base"[^>]*>.*?<\/div>(?=<\/div>)/); if (!one) throw new Error("the live base slab was not found");
  const pillOf = t => (t.final !== undefined && t.final !== t.held ? `<span class="rx-out dmg"><s>${t.held}</s> ${t.final}</span>` : `<span class="rx-out dmg">${t.held}${st.done ? "" : " held"}</span>`);
  const lines = b.targets.map(t => `<span class="rx-bt">${face(t)}<span class="rx-btn">${esc(t.name)}</span>${pillOf(t)}</span>`).join("");
  return html.replace(one[0], one[0].replace('class="rx-it rx-base"', 'class="rx-it rx-base rx-multi"').replace(/<span class="rx-bw">.*?<\/span><span class="rx-out dmg">[^<]*<\/span>/, `<span class="rx-bw"><b>${esc(b.label)}</b> \u2192 ${b.targets.length} creatures</span>${lines}`));
}
/** A waiting Reaction with a choice of targets (row.targets), in the place of its live row. mine: this user answers it.
 *  A: the live "Pick one" group, a button a target. B: the live row, the check replaced by a button a target. C: the live row ("→ 2 allies"). */
function rowMulti(html, r, design, mine) {
  const live = html.match(new RegExp(`<div class="rx-dl" data-rx-hover="${r.i}".*?</span></div>`)); if (!live) throw new Error(`the live row ${r.i} was not found`);
  const ok = r.targets.filter(t => !t.why), pass = `<button type="button" class="rx-ib rx-pass" data-twod12="rxPass" data-row="${r.i}" aria-label="Pass">${MO.ICON.x()}</button>`, deciding = '<span class="rx-deciding">deciding\u2026</span>';
  const nm = (tail, own = true) => `<span class="rx-nm">${own ? "" : `<b>${esc(r.name)}</b> <span class="rx-tg">\u00b7</span> `}<a class="rx-open" data-twod12="rxOpen" data-row="${r.i}">${esc(r.itemName)}</a> ${r.ap}R <span class="rx-tg">${tail}</span></span>`;
  const dm = t => (t.secret || t.why ? "" : r.halves ? `${t.held} \u2192 ${half(t.held)}` : `${t.held}`);
  let out;
  if (!mine) out = `<div class="rx-dl" data-rx-hover="${r.i}">${face(r, "")}${nm(`\u2192 one of ${ok.length} allies`)}<span class="rx-ctl">${deciding}</span></div>`;
  else if (design === "B") out = `<div class="rx-dl" data-rx-hover="${r.i}">${face(r, "")}${nm("")}<span class="rx-ctl">${ok.map(t => `<button type="button" class="rx-ch" data-twod12="rxUse" data-row="${r.i}" data-target="${esc(t.id)}">${esc(t.name)}</button>`).join("")}${pass}</span></div>`;
  else if (design === "C") out = live[0].replace(/<span class="rx-tg">→ [^<]*<\/span>/, `<span class="rx-tg">\u2192 ${ok.length} allies</span>`).replace(deciding, "");
  else out = `<div class="rx-grp mine" data-actor="${esc(r.actorUuid)}"><div class="rx-gh">${face(r, "")}${nm("\u2192 which ally?")}<span class="rx-ctl">${pass}</span></div><div class="rx-chs rx-crs">${r.targets.map(t => `<button type="button" class="rx-ch rx-cr" data-twod12="rxUse" data-row="${r.i}" data-target="${esc(t.id)}"${t.why ? " disabled" : ""}>${face(t)}<span class="rx-cn">${esc(t.name)}</span><span class="rx-dm">${esc(t.why || dm(t))}</span></button>`).join("")}</div></div>`;
  return html.replace(live[0], out);
}
/** The Reactions message. o: { design, me (the answerer whose client draws it; "gm": the GM) }. */
function rxCard(st, o = {}) {
  let h = MO.rxCardHtml(st);
  for (const r of st.rows) if (r.state === "wait" && r.targets) h = rowMulti(h, r, o.design ?? "A", o.me === r.answerer);
  for (const r of st.rows) if (r.state === "wait" && !r.targets && o.me === r.answerer) h = h.replace(new RegExp(`(data-rx-hover="${r.i}".*?)<span class="rx-deciding">deciding\u2026</span>`), "$1");
  h = baseMulti(h, st);
  if (o.me !== "gm") h = h.replace(/<button type="button" class="rx-hb rx-gm[^>]*>.*?<\/button>/g, "").replace(/<div class="rx-ft rx-gmonly">.*?<\/div>/, "").replace(/<span class="rx-grip"[^>]*>.*?<\/span>/g, "");
  for (const r of st.rows) if (r.state === "wait" && !r.targets && o.me !== r.answerer) h = h.replace(new RegExp(`(data-rx-hover="${r.i}".*?<span class="rx-ctl"[^>]*>)<button.*?</button><button.*?</button>`), "$1");
  return FA(h);
}
const li = html => `<li class="chat-message message flexcol"><div class="message-content">${html}</div></li>`, chat = (...h) => `<ol class="mk-chat">${h.filter(Boolean).map(li).join("")}</ol>`;

/* the moments */
const AVE = "p-Aveline", DNK = "p-Durnik";
const live = (rows, targets, o = {}) => ({ v: 2, id: "x", hold: true, deadline: 42000, now: 0, base: BASE(o.label ?? "Cleaving Arc", targets), rows, ...o.st });
const sofRow = (targets, o = {}) => R(0, F.ave, SOF, { halves: true, targets, ...o }), bofRow = (targets, o = {}) => R(1, F.dnk, BOF, { halves: false, targets, ...o });
const two = [DUR, KAE], three = [DUR, KAE, SYL];
const stTwo = live([sofRow(two)], two), stThree = live([sofRow(three)], three, { label: "Wide Sweep" });
const stOne = live([R(0, F.ave, SOF)], [DUR]);
const KAE_FAR = T(F.kae, { becomes: "Bloodied", why: "No Line of Effect" }), cut = [DUR, SYL, KAE_FAR];
const stCut = live([sofRow(cut)], cut, { label: "Wide Sweep" });
const stBoth = live([sofRow(two), bofRow(two)], two);
const chosen = [sofRow(two, { state: "use", order: 1, targetName: "Kaela", targets: undefined })];
const stChosen = live([...chosen, bofRow(two)], two);
const stReady = live([...chosen, R(1, F.dnk, BOF, { state: "pass" })], two, { st: { ready: true, paused: true, left: 30000, deadline: 0 } });
const WOLF = T(F.wolf, { hideName: true, secret: true });
const stSecret = live([sofRow([DUR, WOLF])], [DUR, WOLF]);

/* the attack's cards and the report under the damage (chatcards.mjs, rxreport.mjs) */
const GM = CC.viewOf({ gm: true });
const dmgCard = rows => CC.cardContent({ kind: "dmg", name: "Cleaving Arc", nl: false, groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: HELD, formula: "1d12+5", dice: [{ faces: 12, results: [10] }], src: "Cleaving Arc" }], riders: [], rows: rows.map((r, n) => n) }], rows }, GM);
const took = (name, n, factor = 1) => ({ name, mods: [], applied: { took: { B: n, M: 0 }, state: "", factor } });
const stDone = { v: 2, id: "done", done: true, hold: true, base: { kind: "strike", label: "Cleaving Arc", face: F.orc, target: F.kae, held: HELD, final: half(HELD) },
  rows: [R(0, F.ave, SOF, { state: "use", order: 1, result: "done", targetName: "Kaela", out: { blocked: HELD - half(HELD), how: "half" } })] };
/** The report with every creature the damage waited on: the trigger's line names them, the last step has a line each. */
function report(st, others, open) {
  let h = reportHtml(st, { open, map: true });
  const names = [...others.map(t => t.name), st.base.target.name];
  for (const [a, b] of [[`<div class="rxr-l2">on ${st.base.target.name}</div>`, `<div class="rxr-l2">on ${names.join(" and ")}</div>`], [`${st.base.held}<small>held</small>`, `${st.base.held} each<small>held</small>`],
    ['<li class="rxr-st rxr-fin"><span class="rxr-mk" aria-label="Result"><i class="fa-solid fa-flag-checkered" aria-hidden="true"></i></span><div class="rxr-b">', `$&${others.map(t => `<div class="rxr-l1">${esc(t.name)} takes <span class="dmg">${t.held}</span></div>`).join("")}`]]) {
    if (!h.includes(a)) throw new Error(`the report's piece was not found: ${a.slice(0, 60)}`); h = h.replace(a, b.replace("$&", a)); }
  return FA(h);
}

/* ------------------------------------------------------------------ the screen: a stand-in map, the HUD under it */
const tok = (key, name, x, y, o = {}) => `<div class="mk-tok${o.pc ? " pc" : ""}${o.num ? " cand" : ""}${o.up ? " up" : ""}" style="left:${x}px;top:${y}px"><img src="data:," data-img="${key}" alt="">${o.num ? `<i class="ring" aria-hidden="true"></i><b class="pin" aria-hidden="true">${o.num}</b>` : ""}<span>${esc(name)}${o.note ? ` <em>${esc(o.note)}</em>` : ""}</span></div>`;
const scene = () => `<div class="scroll" data-end><div class="screen"><div class="mk-map">
${tok("orc", "Orc Warrior", 840, 200)}${tok("durgan", "Durgan", 770, 130, { pc: true, num: 1, note: "15" })}${tok("kaela", "Kaela", 840, 130, { pc: true, num: 2, note: "15", up: true })}${tok("aveline", "Aveline", 560, 200, { pc: true })}${tok("sylwen", "Sylwen", 420, 60, { pc: true })}</div>
${hud({ rxs: [sofRx(two)] })}</div></div>`;

/* ------------------------------------------------------------------ the styles */
const dataUri = f => { const ext = path.extname(f).slice(1), mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : null; };
const CSS_FILES = ["system", "theme", "tokens", "primitives", "cards-chat", "stack", "items-dialogs", "hud", "overlays", "look-classic-tokens", "look-classic"];
let missing = 0;
const cssOf = f => fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8").replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, q, rel) => { const u = dataUri(path.resolve(`${SYSP}styles`, rel.split(/[?#]/)[0])); if (!u) { missing++; return "url(\"data:,\")"; } return `url("${u}")`; });
const SYS_CSS = CSS_FILES.map(cssOf).join("\n");
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  *, *::before, *::after { box-sizing: border-box; }
  html { background: var(--ui-bg); }
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; line-height: 1.45; background: var(--ui-bg); color: var(--ui-ink); }
  .bar { position: sticky; top: 0; z-index: 50; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar > b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; width: auto; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1400px; margin: 0 auto; }
  main > h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; border: 0; color: var(--ui-ink); }
  main h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; border: 0; color: var(--ui-ink); }
  main h3 { font: 600 14px/1.3 "Source Sans 3", sans-serif; margin: 16px 0 2px; color: var(--ui-ink); border: 0; }
  main > p, main > section > p, main li { max-width: 780px; color: var(--ui-mute); margin: 0 0 8px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  main > section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  .row { display: flex; flex-wrap: wrap; gap: 16px 26px; align-items: flex-start; margin: 8px 0 0; }
  figure { margin: 0; max-width: 100%; padding: 6px; } figcaption { font-size: 12.5px; line-height: 1.35; color: var(--ui-mute); margin: 0 0 5px; max-width: 330px; }
  figure.wide figcaption { max-width: 700px; }
  i.mk-fa { display: inline-flex; width: 1.1em; height: 1em; align-items: center; justify-content: center; font-style: normal; }
  i.mk-fa svg { width: 1em; height: 1em; fill: currentColor; }
  /* the HUD laid in the page; a part alone is a frame over the whole HUD */
  .twod12-hud.floating { position: relative !important; left: auto !important; right: auto !important; bottom: auto !important; top: auto !important; transform: none !important; transition: none; width: 1240px; flex: none; }
  .crop { display: flex; align-items: flex-end; overflow: hidden; width: 348px; max-width: 100%; border: 1px solid var(--ui-border); background: var(--ui-bg); }
  .mk-chat { width: 300px; max-width: 100%; list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .mk-chat li { list-style: none; margin: 0; padding: 0; max-width: none; }
  .scroll { overflow-x: auto; width: fit-content; max-width: 100%; border: 1px solid var(--ui-border); }
  .screen { position: relative; width: 1264px; height: 500px; }
  .mk-map { position: absolute; inset: 0; background-color: #4d5648; background-image: linear-gradient(rgba(0,0,0,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.22) 1px, transparent 1px); background-size: 70px 70px; }
  body.theme-light .mk-map { background-color: #8d9485; }
  .mk-tok { position: absolute; display: block; width: 70px; height: 70px; border-radius: 50%; }
  .mk-tok img { display: block; width: 100%; height: 100%; margin: 0; border: 2px solid #1b1b1b; border-radius: 50%; object-fit: cover; }
  .mk-tok.pc img { border-color: #2d5f8a; }
  .mk-tok span { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); white-space: nowrap; font: 600 12px/1.3 "Source Sans 3", sans-serif; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; }
  .mk-tok.up span { top: auto; bottom: calc(100% + 8px); }
  .mk-tok span em { font-style: normal; padding: 0 5px; border-radius: 7px; background: #b8432f; text-shadow: none; }
  .mk-tok.cand .ring { display: block; position: absolute; inset: -6px; border: 3px solid #d9b04e; border-radius: 50%; box-shadow: 0 0 0 5px rgba(217,176,78,.28); }
  .mk-tok.cand .pin { display: block; position: absolute; right: -9px; top: -9px; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 10px; background: #1b1b1b; border: 1px solid #c9a24a; color: #f0d68a; font: 700 12px/18px "Source Sans 3", sans-serif; text-align: center; }
  .screen .twod12-hud.floating { position: absolute !important; left: 12px !important; bottom: 10px !important; }
  * { animation: none !important; }
  @media (max-width: 600px) { main { padding: 6px 10px 30px; } figure { padding: 4px 0; } }
  /* ---- THE PROPOSAL ---- */
${ONE_CSS}`;

/* ------------------------------------------------------------------ the page */
const fig = (id, cap, html, o = {}) => `<figure data-shot="${id}"${o.all ? " data-all" : ""}${o.wide ? ' class="wide"' : ""}><figcaption>${cap}</figcaption>${html}</figure>`;
const row = (...f) => `<div class="row">${f.join("")}</div>`;
const section = (id, title, body) => `<section id="${id}"><h2>${title}</h2>${body}</section>`;
const pick = { icon: "fa-shield-halved", text: `<b>${SOF.name}</b> <span class="lb-tag">${costOf(SOF)}</span>Who takes half?`, cancel: "Back", options: rowsOf(sofRx(two)) };
const atkDone = chat(dmgCard([took("Durgan", HELD), took("Kaela", half(HELD), 0.5)]) + report(stDone, [DUR], false)), atkOpen = chat(dmgCard([took("Durgan", HELD), took("Kaela", half(HELD), 0.5)]) + report(stDone, [DUR], true));
const BODY = `<h1>One Reactions window for an Action with several targets</h1>
<p>Lucas, 2026-12-25: "When shield of faith triggers on a multi-target action, it triggers once per creature hit, we should likely make it trigger once and you choose who you are using it on."</p>
<p>The fight: Aveline Judged the Orc Warrior. Its ${ARC.name} hits Durgan and Kaela for ${HELD} each; Kaela would become Bloodied. ${SOF.name} (${costOf(SOF)}, ${SOF.system.distance} sq., ${SOF.system.targets.toLowerCase()}) halves the damage for one of them: ${HELD} becomes ${half(HELD)}.</p>
${section("today", "Today", `<p>Durgan's damage opens a Reactions message. Aveline answers it before Kaela's damage opens the next one.</p>
${row(fig("today-hud", "The HUD, first message. It never says which ally.", panel({ rxs: [rx(SOF)] })), fig("today-chat", "The chat, first message: Durgan only.", chat(rxCard(stOne, { me: AVE }))))}`)}
${section("designs", "Three designs", `<p>In all three, one message opens before any damage lands and lists each creature with its own number.</p>
<h3>A. Rows</h3><p>The Reaction's line keeps its name, its cost and Pass. Beside them the question; under it a row an ally with the damage waiting on it. A click on a row, or on that ally's token, uses the Reaction on it.</p>
${row(fig("a-hud", "The Situational tab.", panel({ rxs: [sofRx(two)] }), { all: true }), fig("a-chat", "The chat, as Aveline's player sees it.", chat(rxCard(stTwo, { me: AVE })), { all: true }))}
${row(fig("a-map", "On the map: the two allies wear the rows' numbers and the gold ring.", scene(), { wide: true, all: true }))}
<h3>B. Buttons</h3><p>Today's Use button becomes one button an ally. No pictures, no numbers on the tokens. A third ally needs a second line of buttons.</p>
${row(fig("b-hud", "The Situational tab.", panel({ rxs: [sofRx(two)], design: "B" })), fig("b-chat", "The chat: the check becomes one button an ally.", chat(rxCard(stTwo, { me: AVE, design: "B" }))))}
<h3>C. Two steps</h3><p>Today's line stays. Use opens the question built in v0.0.987 (the pick bar), with Back. One more click on every use; the numbers show after Use.</p>
${row(fig("c-hud-1", "Step 1: today's line.", panel({ rxs: [rx(SOF)] })), fig("c-hud-2", "Step 2: the pick bar.", panel({ bar: pick })), fig("c-chat", "The chat, step 1. The check opens A's buttons.", chat(rxCard(stTwo, { me: AVE, design: "C" }))))}`)}
${section("cases", "A, case by case", `
<h3>Three targets</h3>
${row(fig("case-three-hud", "Two rows a line, as the pick bar.", panel({ rxs: [sofRx(three)] }), { all: true }), fig("case-three-chat", "Two buttons a line.", chat(rxCard(stThree, { me: AVE })), { all: true }))}
<h3>One valid target</h3><p>A Strike that hit one ally Aveline can protect looks as it does today.</p>
${row(fig("case-one-hud", "Today's line, from the live code.", panel({ rxs: [rx(SOF)] }), { all: true }), fig("case-one-chat", "Today's row.", chat(rxCard(stOne, { me: AVE })), { all: true }))}
<h3>An ally the Reaction can't reach</h3><p>Kaela is behind the pillar. Her row stays, struck, with the reason, and can't be clicked. The same for "Too far".</p>
${row(fig("case-cut-hud", "Her token wears no number.", panel({ rxs: [sofRx(cut)] }), { all: true }), fig("case-cut-chat", "Her damage still waits in the Stack.", chat(rxCard(stCut, { me: AVE })), { all: true }))}
<h3>Another player's Reaction in the same message</h3><p>Durnik, a second Paladin, has ${BOF.name} (${costOf(BOF)}: "${trig(BOF)}"). Each of them picks once. Both may pick the same ally.</p>
${row(fig("case-both-chat", "Aveline's player: her buttons; Durnik is deciding.", chat(rxCard(stBoth, { me: AVE })), { all: true }), fig("case-both-hud", "Durnik's HUD. His Reaction halves nothing: a row shows the damage waiting.", panel({ who: "durnik", rxs: [bofRx(two)] }), { all: true }), fig("case-both-gm", "The GM: nobody's buttons, the clock, Skip and Cancel.", chat(rxCard(stBoth, { me: "gm" })), { all: true }))}
<h3>After the choice</h3><p>Aveline clicked Kaela. Her block leaves the HUD; her use is on the Stack. Nothing has landed yet.</p>
${row(fig("case-after-chat", "Durnik still decides.", chat(rxCard(stChosen, { me: AVE })), { all: true }), fig("case-after-gm", "Everyone answered: the GM's Begin.", chat(rxCard(stReady, { me: "gm" })), { all: true }))}
<h3>The report under the damage</h3>
${row(fig("case-report", "Closed.", atkDone, { all: true }), fig("case-report-open", "Open: the last step has a line a creature.", atkOpen, { all: true }))}
<h3>What a player may not know</h3><p>The block never names the attacker: its sentence is the card's own Trigger. An allied creature whose name and numbers the player may not see is a picture and a number.</p>
${row(fig("case-secret-hud", "An allied Wolf with a hidden name.", panel({ rxs: [sofRx([DUR, WOLF])] }), { all: true }), fig("case-secret-chat", "The same in the chat, for a player.", chat(rxCard(stSecret, { me: AVE }).replace(/(<span class="rx-cn">)Wolf(<\/span>)/, "$12$2").replace(/(<span class="rx-btn">)Wolf(<\/span><span class="rx-out dmg">)[^<]*/, "$1Creature 2$2held").replace(/aria-label="Wolf"/g, 'aria-label="Creature 2"')), { all: true }))}`)}
${section("pick", "Recommendation: A", `<ul>
<li>One click uses the Reaction; Pass is one click.</li>
<li>The rows and the tokens' numbers are the ones Heckle's question got in v0.0.987.</li>
<li>Each ally's number stands beside its name at the moment of the choice. C shows it one click later.</li>
<li>A struck ally and an ally with a hidden name both have a place. B has a name on a button and nothing else.</li>
</ul>`)}`;
const JS = `(() => {
  const root = document.documentElement, look = { look: "modern", theme: "dark" };
  try { const q = new URLSearchParams(location.search); look.look = q.get("look") || look.look; look.theme = q.get("theme") || look.theme; } catch (e) {}
  const IMG = __IMG__;
  for (const i of document.querySelectorAll("img[data-img]")) i.src = IMG[i.dataset.img];
  const place = () => { for (const c of document.querySelectorAll(".crop[data-show]")) { const el = c.querySelector(c.dataset.show); if (el) c.scrollLeft = Math.max(0, el.getBoundingClientRect().left - c.getBoundingClientRect().left + c.scrollLeft - 6); }
    for (const s of document.querySelectorAll(".scroll[data-end]")) s.scrollLeft = s.scrollWidth; };
  const paint = () => {
    for (const el of [root, document.body]) { el.classList.toggle("theme-dark", look.theme === "dark"); el.classList.toggle("theme-light", look.theme === "light"); }
    root.classList.toggle("look-classic", look.look === "classic");
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(look[b.dataset.set] === b.dataset.v));
    place();
  };
  document.addEventListener("click", ev => { const s = ev.target.closest("[data-set]"); if (s) { look[s.dataset.set] = s.dataset.v; paint(); } });
  window.addEventListener("resize", place);
  paint();
  document.body.dataset.ready = "1";
})();`.replace("__IMG__", JSON.stringify(Object.fromEntries(Object.entries(ART).map(([k, f]) => [k, dataUri(`${SYSP}art/${f}`)]))));
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: one Reactions window</title>
<meta name="claude:search" content="Mockup for a tabletop RPG system on Foundry VTT: when an Action damages several creatures, one Reactions window opens before any damage lands, and a Reaction such as Shield of Faith is offered once with a choice of target. Three designs in the token HUD and the chat message, with cases, in the Modern and Classic looks, dark and light.">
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
`.replace(/src="IMG:([a-z]+)"/g, 'src="data:," data-img="$1"').replace(/src="systems\/twod12\/[^"]*"/g, 'src="data:,"');
if (/<link|src="(?!data:)|url\((?!["']?data:)/.test(html.replace(/<script>[\s\S]*<\/script>/, ""))) console.log("WARNING: the page still asks for a file outside itself");
if (/#[0-9a-f]{3,8}\b/i.test(ONE_CSS)) console.log("WARNING: a hex color in the proposed CSS");
fs.writeFileSync(HERE + "index.html", html);
fs.writeFileSync(HERE + "reaction-one-window.css", ONE_CSS + "\n");
console.log(`wrote index.html ${Math.round(html.length / 1024)} KB, reaction-one-window.css; urls not found: ${missing}; icons with no stand-in: ${[...missingIc].join(" ") || "none"}`);
