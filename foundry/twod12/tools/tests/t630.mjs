// Run with: node tools/tests/run.mjs (or node tools/tests/t630.mjs)
// v0.0.941 (Lucas, 2026-12-23: "an alternative initiative view [...] in the situational bar space, as a new tab"; design C of foundry/mockups/init-tab):
// the Order tab of the HUD's right pane. hudview.mjs rightHtml draws it from an order model; sideView keeps the tab the player chose; orderPaneHtml
// is the list (v0.0.966, design A: "build A, I think i will change to it"): the acting row first and open, one row for each creature; the client setting
// turnOrder decides strip or tab; carousel.mjs shares its state and handlers with the tab; look-classic.css only paints (the enamel ring over the
// portraits, no green or red border, on purpose).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.foundry = { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) }, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true }, settings: { get: () => null }, i18n: { localize: s => s } };
const HV = await import(new URL("module/hudview.mjs", ROOTURL));
const sq = ap => HV.marksHtml({ ap, max: 4, slowed: 0, rap: 0, rapMax: 0, strikes: 0, showStrikes: false });
const rows = [
  { id: "a", name: "Aveline", img: "a.png", init: 19, side: 1, acting: true, marks: sq(4), marksKind: "turn", move: { n: 5, evade: false } },
  { id: "o", name: "Orc Warrior", img: "o.png", init: 17, side: -1, targeted: true, marks: sq(4), marksKind: "react" },
  { id: "d", name: "Durgan", img: "d.png", init: 15, side: 1, rxw: true, marks: sq(2), marksKind: "react" },
  { id: "g", name: "Ogre Chieftain", img: "g.png", init: 14, side: -1, hidden: true, marks: sq(4), marksKind: "react" },
  { id: "k", name: "Kaela", img: "k.png", init: 12, side: 1, swapok: true, marks: sq(1), marksKind: "react" },
  { id: "s", name: "Sylwen", img: "s.png", init: 11, side: 1, acted: true, marks: sq(4), marksKind: "react" },
  { id: "g1", name: "Goblin Sneak 1", img: "g1.png", init: null, side: -1, squadPos: "sq-start", marks: sq(2), marksKind: "react" }
];
const o = { started: true, round: 2, gm: true, canAct: true, swapping: false, swapWhy: "", unrolled: 0, hasSnap: true, rows };
const count = (h, re) => (h.match(re) ?? []).length;

console.log("--- the pane (design A)");
const h = HV.orderPaneHtml(o);
console.log("Round and the GM's buttons:", h.includes('<small>Round</small> <b>2</b>'), ["prev", "reset", "end"].every(k => h.includes(`data-tc="${k}"`)), "| no Init / Begin once started:", !h.includes('data-tc="init"') && !h.includes('data-tc="begin"'));
console.log("Aveline first, open: Acting, her marks, then Move and Swap with their words, Next in the head line (v0.0.998):", /class="it-list" data-first="a"><div class="it-row it-c d1 act[^"]*" data-hud="orderpick" data-id="a"/.test(h), h.includes('<span class="it-side tp-band">Acting</span>'),
  h.includes('<span>Move</span> <b>5</b> sq'), /class="tp-swap" data-hud="ordertc" data-tc="swap"[^>]*><i class="fa-solid fa-right-left"><\/i> Swap<\/button>/.test(h), /data-tc="prev"[^>]*>(?:(?!<button).)*<\/button><button[^>]*data-tc="next"[^>]*>Next <i/.test(h));
console.log("every creature has a row, one only is open:", count(h, /class="it-row /g), count(h, /class="it-act2"/g), "| each side as a word:", [...h.matchAll(/it-side tp-band">([^<]*)</g)].map(m => m[1]).join(" "));
console.log("a row: seal, portrait, name, badges, squares:", /class="it-row it-c dm1 targeted[^"]*" data-hud="orderpick" data-id="o"><span class="tp-seal">17<\/span><span class="it-por"><img src="o.png" alt=""><\/span><span class="it-name">Orc Warrior<\/span><span class="tp-tgt"/.test(h),
  "| the waiting Reaction, the hidden one, the swap badge, the acted one:", h.includes('data-id="d"><span class="tp-seal">15</span><span class="it-por"><img src="d.png" alt=""></span><span class="it-name">Durgan</span><span class="tp-rxw"'), /it-row it-c dm1 gmhid/.test(h), /it-row it-c d1 swapok/.test(h), /it-row it-c d1 acted/.test(HV.orderPaneHtml(o, true)));
const all = h;
console.log("no initiative: a dashed seal, the row noinit, the squad's class kept:", all.includes('<span class="tp-seal none" aria-label="No initiative yet">&ndash;</span>'), /it-row it-c dm1 noinit sq-start/.test(all));
console.log("hover texts on the head line's buttons only (v0.0.998):", !h.includes("title=") && !/data-tooltip/.test(h.replace(/<button type="button" class="tc-btn[^>]*>/g, "")), "| every button type=button:", count(h, /<button /g) === count(h, /<button type="button"/g));
const prep = HV.orderPaneHtml({ ...o, started: false, round: 0, unrolled: 2, rows: rows.map(r => ({ ...r, acting: false, acted: false, move: null })) });
console.log("Prep: Init 2, Begin and End; the order itself, no row open:", prep.includes("<small>Prep</small>"), prep.includes('data-tc="init"') && prep.includes("Init 2"), prep.includes('data-tc="begin"'), [...prep.matchAll(/data-id="(\w+)"/g)].map(m => m[1]).join(" "), !prep.includes("it-act2"));
const player = HV.orderPaneHtml({ ...o, gm: false, canAct: false });
console.log("a player who is not acting: no GM buttons, no Next:", !player.includes("it-gm"), !player.includes('data-tc="next"'), "| a swapping player sees the cancel icon:", HV.orderPaneHtml({ ...o, swapping: true }).includes('class="tp-swap on"'));
console.log("an empty encounter:", HV.orderPaneHtml({ ...o, rows: [] }).includes("No creatures in the encounter"), "| no model at all:", HV.orderPaneHtml(null).includes("No creatures"));

const mid = HV.orderPaneHtml({ ...o, rows: rows.map(r => ({ ...r, acting: r.id === "g", acted: ["a", "o", "d"].includes(r.id) })) });
console.log("up next first, who acted at the end:", [...mid.matchAll(/class="it-row [^>]*data-id="(\w+)"/g)].map(m => m[1]).join(" "));

console.log("--- the right pane and its tabs");
const r = HV.rightHtml({ order: o, view: "init", tiles: [] });
console.log("the third tab with the count, the pane, the side's class and view:", r.includes('class="h3-rt h3-rt-init" role="tab" data-hud="rtab" data-rtab="init" aria-selected="true">Order<span class="h3-rcnt">7</span>'), r.includes('<div class="h3-pane h3-p-init">'), r.includes("has-init"), r.includes('data-rtab="init"'));
const r0 = HV.rightHtml({ tiles: [] });
console.log("without the setting: no Order tab, nothing else changed:", !r0.includes("h3-rt-init") && !r0.includes("h3-p-init") && !r0.includes("has-init"), r0.includes('data-rtab="empty"'));
console.log("the party strip's state: the pane with the strip class:", HV.rightHtml({ order: o, view: "init", strip: true }).includes('class="h3-side it-sside has-init has-any"'), HV.partyStripHtml({ cards: [], side: "<i>X</i>" }).endsWith("<i>X</i></div>"));
console.log("sideView: the chosen tab while it has content:", HV.sideView({ hasSit: true, hasTgt: true, hasInit: true, view: "init" }), HV.sideView({ hasSit: true, hasInit: true, view: "sit" }), HV.sideView({ hasTgt: true, hasInit: true, view: "tgt" }),
  "| else Target, Situational, Order, empty:", HV.sideView({ hasSit: true, hasTgt: true, hasInit: true, view: "" }), HV.sideView({ hasSit: true, hasInit: true, view: "" }), HV.sideView({ hasInit: true, view: "tgt" }), HV.sideView({}));

console.log("--- the wiring");
const hud = src("module/hud.mjs"), car = src("module/carousel.mjs"), main = src("module/twod12.mjs"), ui = src("module/settingsui.mjs"), css = src("styles/hud.css"), cl = src("styles/look-classic.css");
console.log("the setting, client, strip by default, listed in the settings window:", main.includes('game.settings.register("twod12", "turnOrder", {') && main.includes('scope: "client"') && main.includes('choices: { strip: "At the top of the screen", tab: "In the HUD" }, default: "strip"'), /"hudHotbar",\s*"turnOrder",\s*"carousel"/.test(ui));
console.log("the strip is not drawn in tab mode and the HUD redraws instead:", car.includes('if (!combat || !show || orderMode() === "tab") {') && car.includes("redrawOrder();"), "| the model shares the strip's state:", car.includes("export function orderModel({ every = false } = {})") && car.includes("const s = stripState(combat, { every });") && car.includes("const { gm, started, cur, list, baseSt, squadPosAt, unrolled, hasSnap } = stripState(combat);"));
console.log("the strip's handlers are the tab's:", car.includes("export async function plateClick(combat, id,") && car.includes("export async function tcClick(combat, k, id") && car.includes("export function orderClick(kind, id,"), hud.includes('if (kind === "orderpick") return CAR?.orderClick("row", b.dataset.id, { swapok: b.classList.contains("swapok"), shiftKey: ev.shiftKey, dbl: ev.detail >= 2 });') && hud.includes('if (kind === "ordertc") return CAR?.orderClick("tc", b.dataset.tc);'));
console.log("the rows light their token and take the GM's AP buttons:", hud.includes("el.addEventListener(\"mouseenter\", () => CAR?.plateEnter(el, game.combat, ap));") && hud.includes("bindOrder(main);"), "| the tab is remembered; urgent pulls Situational as before:", hud.includes('st.view = ["sit", "tgt", "init"].includes(b.dataset.rtab) ? b.dataset.rtab : "tgt"; st.rview = st.view;') && hud.includes('const v = sideView({ hasSit: has, hasTgt, hasInit: side.classList.contains("has-init"), view: st.view });'));
console.log("the HUD follows the combat in tab mode:", hud.includes('|| orderMode() === "tab") renderHud(); });') && hud.includes('for (const h of ["createCombatant", "deleteCombatant"]) Hooks.on(h, () => { if (orderMode() === "tab") renderHud(); });'), "| the party strip gets the pane:", hud.includes('side: order ? rightHtml({ order, view: "init", strip: true }) : ""'));
{ // the list keeps its place through a redraw, until another creature stands first
  const HUD = await import(new URL("module/hud.mjs", ROOTURL)), page = (first, top) => { const l = { dataset: { first }, scrollTop: top }; return { l, querySelector: () => l }; };
  const at = HUD.orderPlace(page("a", 44)), same = page("a", 0), next = page("o", 0);
  HUD.orderPlace(same, at); HUD.orderPlace(next, at);
  console.log("the list's place after a redraw, the same turn / the next one:", same.l.scrollTop, next.l.scrollTop, "| it scrolls:", /\.twod12-hud \.it-list \{[^}]*overflow-y: auto/.test(css));
}
console.log("Classic: the enamel ring over the portraits:", cl.includes("html.look-classic :is(.twod12-hud, .twod12-ctw) .h3-init .it-por::before { content: \"\"; position: absolute; inset: 0; pointer-events: none; border-radius: 50%; box-shadow: var(--clr-enamel); }"),
  "| no green or red border rule for the Classic portraits:", !/look-classic[^\n]*\.h3-init \.d1 \.it-por img/.test(cl) && !/look-classic[^\n]*\.h3-init \.dm1 \.it-por img/.test(cl));
console.log("the chosen Order tab stays on another creature; only the urgent pulls Situational, then Order comes back:", hud.includes('st.view = st.rview === "init" ? "init" : "main"') && hud.includes('if (st.view === "sit" && (!has || (toOrder && !urg))) st.view = st.rview;'));
console.log("hover bound once per redraw:", (hud.match(/if \(setMain\(main, [^\n]*\) bindOrder\(main\);/g) ?? []).length, "| Strikes on every row; in the Combat tab on the acting one alone:", car.includes("marksOf(combat, c, current, every ? current : s.started)"), "| the strip while the HUD is hidden:", car.includes('game.settings.get(F, "hudShow") !== false ? "tab" : "strip"'));
globalThis.Combat = class {}; globalThis.Hooks.callAll = () => {};
const C = await import(new URL("module/carousel.mjs", ROOTURL)), box = { left: 1200, right: 1390, top: 980, bottom: 1001, width: 190, height: 21 };
console.log("the AP buttons: under a plate, beside a row, inside the screen:", JSON.stringify([C.floatPlace(box, 80, 26, 1500, 1035), C.floatPlace(box, 80, 26, 1500, 1035, "right"), C.floatPlace({ ...box, top: 1015 }, 80, 26, 1420, 1035, "right")]));
