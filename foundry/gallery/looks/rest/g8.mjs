// Group 8: the Encounter Log (enclog.mjs EncounterLog, its Summary and Turn Log tabs) and the Damage Report (damagelog.mjs DamageReport), each
// drawn by the window's own _renderHTML on a made-up combat; and the window that ends an encounter (escalation.mjs askEncounterEnd's pick window).
import { draw, ready, win, SETTINGS } from "./lib2.mjs";
const mkC = (tid, aid, name, type, disp, pool, dmg = 0) => ({ id: `c_${tid}`, tokenId: tid, actorId: aid, name, token: { id: tid, name, disposition: disp },
  actor: { id: aid, uuid: `Actor.${aid}`, name, type, system: { pool, bdt: Math.ceil(pool * 0.65), mdt: Math.floor(pool * 0.35), damage: { bodyLethal: dmg, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 } } } });
const who = (id, name) => ({ id, name }), OC = who("t_oc", "Ogre Chieftain"), AV = who("t_av", "Aveline"), DU = who("t_du", "Durgan"), G1 = who("t_g1", "Goblin Sneak");
const log = [
  { id: "l1", r: 1, t: 0, own: OC, k: "act", who: OC, d: { name: "Overhead Smash", ap: 2, tg: [{ ...AV, tier: 3 }], roll: { dice: [8, 9], mod: 3, total: 20, dc: 14, def: "AD" } } },
  { id: "l2", r: 1, t: 0, own: OC, k: "rx", who: DU, d: { action: "Shield of Faith", trigger: "Ally takes damage", outcome: "used", detail: "reduced 6" } },
  { id: "l3", r: 1, t: 0, own: OC, k: "dmg", who: AV, d: { n: 12, v: 12, r: 0, raw: 18, reducedBy: 6, reducedSource: DU, reducedNote: "Shield of Faith −6", origin: OC, text: "12 Vigor" } },
  { id: "l4", r: 1, t: 0, own: OC, k: "push", who: OC, d: { target: AV, mode: "Pushed", n: 0, note: "hits a wall" } },
  { id: "l5", r: 1, t: 0, own: OC, k: "rx", who: AV, d: { action: "Rebuke", trigger: "Collision damage", outcome: "passed", collision: true } },
  { id: "l6", r: 1, t: 0, own: OC, k: "state", who: AV, d: { state: "Bloodied", by: "[V]", cardLine: "Overhead Smash: Push 3" } },
  { id: "l6b", r: 1, t: 0, own: OC, k: "turn", who: OC, d: { apSpent: 4, apMax: 4, apKept: 0, guard: 0, strikes: 1 } },
  { id: "l7", r: 1, t: 1, own: AV, k: "act", who: AV, d: { name: "Smite", ap: 2, tg: [{ ...OC, tier: 3, crit: true }], roll: { dice: [11, 11], mod: 2, total: 25, dc: 14, def: "AD", crit: true, critDie: "1d10!=9", critType: "[R] Ho" } } },
  { id: "l8", r: 1, t: 1, own: AV, k: "dmg", who: OC, d: { n: 24, v: 10, r: 14, raw: 24, reducedBy: 0, origin: AV, text: "10 Vigor, 14 Resolve" } },
  { id: "l9", r: 1, t: 1, own: AV, k: "turn", who: AV, d: { apSpent: 3, apMax: 4, apKept: 1, guard: 2, strikes: 1 } },
  { id: "l10", r: 1, t: 2, own: DU, k: "act", who: DU, d: { name: "Weapon Attack", ap: 1, tg: [{ ...G1, tier: 2 }], roll: { dice: [5, 8], mod: 3, total: 16, dc: 13, def: "AD" } } },
  { id: "l11", r: 1, t: 2, own: DU, k: "dmg", who: G1, d: { n: 9, v: 9, r: 0, raw: 9, reducedBy: 0, origin: DU, text: "9 Vigor" } },
  { id: "l12", r: 1, t: 2, own: DU, k: "turn", who: DU, d: { apSpent: 4, apMax: 4, apKept: 0, guard: 0, strikes: 1 } },
  { id: "l13", r: 2, t: 0, own: OC, k: "act", who: OC, d: { name: "Sweep", ap: 2, tg: [{ ...DU, tier: 1 }, { ...AV, tier: 2 }], roll: { dice: [3, 6], mod: 3, total: 12, dc: 15, def: "AD" } } },
  { id: "l14", r: 2, t: 0, own: OC, k: "dmg", who: AV, d: { n: 7, v: 7, r: 0, raw: 7, reducedBy: 0, origin: OC, text: "7 Vigor" } }
];
const turns = [mkC("t_oc", "oc", "Ogre Chieftain", "npc", -1, 110, 24), mkC("t_av", "av", "Aveline (Human Paladin, Smite)", "character", 1, 38, 19), mkC("t_du", "du", "Durgan (Dwarf Paladin, Lay On Hands)", "character", 1, 42, 0), mkC("t_g1", "g1", "Goblin Sneak", "npc", -1, 10, 9), mkC("t_g2", "g2", "Goblin Sneak", "npc", -1, 10, 0)];
const dmgl = { a: { o: "Actor.av", on: "Aveline", a: 24, r: 1, t: 1 }, b: { o: "Actor.du", on: "Durgan", a: 9, r: 1, t: 2 }, c: { o: "Actor.oc", on: "Ogre Chieftain", a: 12, r: 1, t: 0 }, d: { o: "Actor.oc", on: "Ogre Chieftain", a: 7, r: 2, t: 0 }, e: { o: "Actor.g1", on: "Goblin Sneak", a: 3, r: 1, t: 3, al: true }, f: { o: "Actor.g2", on: "Goblin Sneak", a: 4, r: 1, t: 4 } };
const combat = { id: "cmb1", started: true, round: 2, turn: 0, turns, combatants: turns, getFlag: (s, k) => (k === "encl" ? Object.fromEntries(log.map((x, i) => [x.id, { ...x, s: i }])) : k === "dmgl" ? dmgl : undefined) };
turns.find = Array.prototype.find.bind(turns);
game.combat = combat; game.combats = [combat]; SETTINGS.encArchive = [];
const EL = await import("../../../twod12/module/enclog.mjs"), DL = await import("../../../twod12/module/damagelog.mjs"), PW = await import("../../../twod12/module/pickwindow.mjs");
const body = async (App, set = {}) => { const a = new App(); Object.assign(a, set); return (await a._renderHTML()).outerHTML; };
await draw("el-sum", "Encounter Log, Summary: the source and Copy buttons, the tabs, four figures, the Health table with its bars, the Tier bars, the Watchlist", async () => win("Encounter Log", "twod12 enclog-app", await body(EL.EncounterLog), { w: 860 }));
await draw("el-log", "Encounter Log, Turn Log: the filters, each round's turns, the roll's arithmetic under an Action", async () => win("Encounter Log", "twod12 enclog-app", await body(EL.EncounterLog, { tab: "log" }), { w: 860 }));
await draw("el-mx", "Encounter Log, Per-Round", async () => win("Encounter Log", "twod12 enclog-app", await body(EL.EncounterLog, { tab: "matrix" }), { w: 860 }));
await draw("el-ex", "Encounter Log, Export", async () => win("Encounter Log", "twod12 enclog-app", await body(EL.EncounterLog, { tab: "export" }), { w: 860 }));
await draw("dr", "Damage Report: one row per creature that dealt damage, the bar under its total, damage to allies apart", async () => win("Damage Report", "twod12 dmgreport-win", await body(DL.DamageReport), { w: 540 }));
// escalation.mjs askEncounterEnd: its call to the pick window, with the same words (copied: the function opens the window itself)
const now = 2, pips = Array.from({ length: 4 }, (_, i) => `<i class="pw-mpip${i < now ? " on" : ""}"></i>`).join("");
const end = { name: "The encounter ends", sub: `Momentum ${now} / 4`, icon: "fa-fire", compact: true, complete: false, confirm: "Confirm", message: "How did the encounter end for the party?",
  leadHtml: `<div class="pw-mombar"><span>Party Momentum</span><span class="pw-mpips">${pips}</span><b>${now} / 4</b></div>`, html: '<div class="pw-logbar"><button type="button" class="pw-logbtn" data-pwact="copylog"><i class="fa-solid fa-copy" aria-hidden="true"></i> Copy Encounter Log (archived)</button></div>',
  sections: [{ title: "", choices: [{ k: "overcome", l: "Overcome", sub: "Winning a fight, negotiation, sneak, or Challenge → Momentum 3", tag: "+1", icon: "fa-trophy", cls: "good", on: true }, { k: "retreat", l: "Retreat", sub: "The party withdraws and loses all its Momentum", tag: "→ 0", icon: "fa-person-running", cls: "warn" }, { k: "none", l: "Neither", sub: "No change (a test, or the encounter pauses)", tag: "Stay 2", icon: "fa-pause" }] }] };
await draw("end", "The encounter ends (escalation.mjs, in the pick window): the Momentum bar, Copy Encounter Log, three ways", () => win("The encounter ends", "twod12 classwin pickwin", `<div class="cw">${PW.pickWindowHtml(end)}</div>`, { w: 520 }));
await ready();
