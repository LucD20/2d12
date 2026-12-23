// Group 1: the combat strip and the Turn dock. The strip is carousel.mjs renderCarousel() itself on a stand-in combat (made-up creatures);
// the dock and the end-of-turn card are turndock.mjs dockModel / dockHtml / endCardHtml on made-up Turn Log lines.
import { THEME, IMG, A, surface, ready, icons, art } from "./lib.mjs";
const CAR = await import("../../../twod12/module/carousel.mjs");
const D = await import("../../../twod12/module/turndock.mjs");
const F = "twod12";
const mk = (id, name, img, o = {}) => {
  const flags = { ap: o.ap ?? 4, rap: 0, frozen: !!o.frozen, acted: !!o.acted, moveLeft: o.move ?? 0, init: o.init ?? {}, ...o.flags };
  const actor = { type: o.pc ? "character" : "npc", uuid: `Actor.${id}`, isOwner: true, system: { atZero: !!o.down, apPerTurn: o.base ?? 4, speed: 5 }, items: [], effects: [], appliedEffects: [], statuses: new Set(), getFlag: () => undefined, name };
  return { id, name, img, tokenId: `t${id}`, token: { disposition: o.d ?? (o.pc ? 1 : -1), texture: { src: img }, object: null, id: `t${id}` }, actor, initiative: o.i ?? null, isDefeated: !!o.dead, hidden: !!o.hidden, isOwner: true, flags: { [F]: flags }, getFlag: (s, k) => flags[k] };
};
function combat(list, { started = true, round = 2, turn = 1 } = {}) {
  const combatants = Object.assign([...list], { get: id => list.find(c => c.id === id) });
  return { id: "c1", started, round, turn, turns: list, combatants, combatant: started ? list[turn] : null, getFlag: () => undefined };
}
const squad = { init: { squad: "g1" } };
const FIGHT = [
  mk("ka", "Kaela", IMG.kaela, { pc: true, i: 21, ap: 2, acted: true }),
  mk("av", "Aveline", IMG.aveline, { pc: true, i: 19, ap: 3, move: 5 }),
  mk("or", "Orc Warrior", IMG.orc, { i: 17, ap: 4 }),
  mk("g1", "Goblin Sneak 1", IMG.goblin, { i: 16, ap: 3, base: 3 }),
  mk("g2", "Goblin Sneak 2", IMG.goblin, { i: 16, ap: 3, base: 3, ...{ flags: squad } }),
  mk("du", "Durgan", IMG.durgan, { pc: true, i: 15, ap: 3, frozen: true }),
  mk("wo", "Wolf", `${A}npcs/wolf.png`, { i: 13, ap: 4, d: 0 }),
  mk("og", "Ogre Chieftain", IMG.ogre, { i: 12, ap: 0, dead: true, down: true }),
  mk("sy", "Sylwen", IMG.sylwen, { pc: true, i: 9, ap: 4 }),
  mk("gw", "Grave Wisp", `${A}npcs/grave-wisp.png`, { i: 7, ap: 4, hidden: true })
];
FIGHT[4].getFlag = (s, k) => (k === "init" ? { squad: "g1" } : FIGHT[4].flags[F][k]);
/** renderCarousel() writes #twod12-carousel into <body>; the mockup moves the element into its box and lets it flow there. */
function strip(id, caption, cmb, { gm = true, targets = [], waiting = [] } = {}) {
  game.combat = cmb; game.user.isGM = gm; game.user.targets = new Set(targets.map(t => ({ id: `t${t}` })));
  game.messages.contents = waiting.length ? [{ getFlag: () => ({ done: false, rows: waiting.map(w => ({ state: "wait", actorUuid: `Actor.${w}` })) }) }] : [];
  document.getElementById("twod12-carousel")?.remove();
  CAR.renderCarousel();
  const el = document.getElementById("twod12-carousel"), box = surface(id, caption, "", { cls: "mk-strip" });
  el.removeAttribute("id"); el.classList.add("mk-carousel"); el.dataset.was = "twod12-carousel"; el.style.cssText = ""; box.append(el); el.innerHTML = icons(art(el.innerHTML)); el.id = "twod12-carousel";
  el.id = ""; return el;
}
const strips = [];
try {
  strips.push(strip("strip-gm", "Combat strip, the GM's view. Kaela has acted; Aveline is acting; the Orc is targeted and has a Reaction waiting; two Goblins in a squad; Durgan frozen; a neutral Wolf; the Ogre down; a hidden Wisp", combat(FIGHT), { targets: ["or"], waiting: ["or"] }));
  strips.push(strip("strip-pl", "Combat strip, a player's view while the encounter is prepared (the Orc has not rolled initiative)", combat([FIGHT[1], { ...FIGHT[2], initiative: null }, FIGHT[0], FIGHT[8], FIGHT[3]], { started: false }), { gm: false }));
  strips.push(strip("strip-prep", "Combat strip, the GM's round card before the combat begins", combat([FIGHT[1], FIGHT[2]], { started: false })));
} catch (e) { console.error(e); surface("strip-err", "the strip did not draw", `<pre class="mk-err">${String(e.stack ?? e)}</pre>`); }
// several strips on one page: each keeps the live id (the CSS is written on it)
for (const el of strips) el.id = "twod12-carousel";
// the GM's AP float (carousel.mjs ensureFloat's markup, copied: it is not exported)
surface("apfloat", "The GM's AP buttons under a plate (markup copied from carousel.mjs ensureFloat)", '<div id="twod12-apfloat" style="display:flex;position:static"><button type="button" data-tc="apminus" aria-label="Remove 1 AP">&minus;</button><span class="af-lbl">AP</span><button type="button" data-tc="applus" aria-label="Add 1 AP">+</button><span class="af-sep"></span><button type="button" data-tc="raptog" class="on" aria-label="Toggle Reaction AP">R</button></div>');

const L = (k, n, b, a, o = {}) => ({ k, n, b, a, s: ["act", "move", "react"].includes(k) ? Math.max(0, b - a) : 0, ...o });
const regain = L("regain", "AP regained", 0, 4, { rd: 1, full: 4, at: "1:0", t: 10 }), ow1 = L("react", "Overwatch", 4, 3, { at: "2:0", tn: "Orc Warrior", t: 20 });
const start = L("start", "Turn start", 3, 3, { q: 0, full: 4, at: "2:1", t: 30 }), mark = L("act", "Mark Quarry", 3, 2, { at: "2:1", t: 40 });
const adv = L("move", "Advance", 2, 1, { at: "2:1", t: 50, live: true, g: 6 }), rebuke = L("react", "Rebuke", 4, 3, { at: "2:1", t: 55 });
const ticks = [{ name: "Frightened", on: "Kaela", step: "tick", rem: 1 }, { name: "Hindered", on: "Goblin Sneak 1", step: "end", rem: 0 }];
const on = [{ name: "Guard 2", badge: "until her turn", guard: true }, { name: "Frightened", badge: "2 rd" }];
const m = D.dockModel({ who: "Kaela", round: 2, lines: [regain, ow1, start, mark, adv], reacts: [{ who: "Orc Warrior", line: rebuke }], live: { sq: 2.5, of: 6 }, ticks, on, ap: 1 });
const endM = D.dockModel({ who: "Kaela", round: 2, lines: [regain, ow1, start, mark, { ...adv, live: false, sq: 4 }, L("react", "Overwatch", 1, 0, { at: "2:1", t: 60 })], reacts: [{ who: "Orc Warrior", line: rebuke }], ticks, on, ap: 0, regain: L("regain", "AP regained", 0, 4, { rd: 2 }) });
const dock = (html) => `<div id="twod12-dock" class="mk-dock">${html}</div>`;
const row = surface("dock", "Turn dock: folded, and open while an Advance is under way", `<div class="mk-row">${dock(D.dockHtml(m, false))}${dock(D.dockHtml(m, true))}</div>`);
void row; void THEME;
await ready();
