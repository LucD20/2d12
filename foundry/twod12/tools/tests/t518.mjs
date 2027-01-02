// Run with: node tools/tests/run.mjs (or node tools/tests/t518.mjs). v0.0.771 (stage 7b): the old readers left; the frozen answers stay the measure
// v0.0.770 (the Effect redesign, stage 7a: the freeze; foundry/mockups/fx-redesign/stage7-proposal.md section 6): every shipped Reaction over the
// corpus of t518-corpus.mjs, as v0.0.769's code offered it (t518-frozen.json), and the parity: the same Reactions written as triggers
// ({ moment, when }, reactsTo), read by the fact engine (moment.mjs collectTriggered), answer as frozen except the named changes of the proposal's
// section 5 (Lucas, 2026-12-14: "Yes to all default"; Q5 "Triggering enemy").
import fs from "node:fs";
import { CORPUS, scene, shippedReactions, asItem, ROOTURL } from "./t518-corpus.mjs";
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [{ id: "prone", name: "Prone" }] };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => "id", escapeHTML: s => s } };
globalThis.Hooks = { on() {}, once() {} };
const users = [{ id: "gm", isGM: true, active: true }];
globalThis.game = { settings: { get: () => false }, user: users[0], users: Object.assign([...users], { get: id => users.find(u => u.id === id) }), socket: { emit() {} }, combat: null, messages: { contents: [] } };
globalThis.canvas = { ready: true, grid: { size: 100, isSquare: true }, tokens: { placeables: [] }, walls: { placeables: [] } };
globalThis.game.combat = { started: true, get combatants() { return canvas.tokens.placeables.map(t => ({ tokenId: t.id, actor: t.actor })); } };
globalThis.fromUuidSync = () => null; globalThis.fromUuid = async () => null;
const M = await import(ROOTURL + "module/moment.mjs");
const { tokenDistance } = await import(ROOTURL + "module/light.mjs");

import { TRIGGERS } from "./t518-triggers.mjs";
/** The proposal's section 5: the answers that change, by Reaction and event (why). */
// v0.0.793 (the armor pass): the armor Reactions (Drop & Absorb, Slip Aside, Catch the Blade, Steel Rebound) left the game: their named changes are gone.
const NAMED = {
  "Shield Wall|use-strike-adj-ally": "only while you have Raised Shield (the card)",
  "Shield Wall|use-strike-ally2-shield": "an ally anywhere in your Reach (its Distance line), not only adjacent",
  "Bulwark of Faith|dw-strike-ally-guarded": "Q1: not when Guard and reductions take all of it",
  "Shield of Faith|dw-strike-ally-guarded": "Q1",
  "Stone Blood|ld-lingering-self": "Q2: a Lingering's damage isn't the Action damaging",
  "Bear the Blow|dw-lingering-bound": "Q2",
  "Take the Opening|ld-allystrike-t3-guard": "Q1: a Tier 3 wholly on Guard",
  "Heckle|use-enemy-round-deaf": "hearing is a term of its trigger: not offered (the console line says why), no longer a \"No Reactions\" note",
  "Rooted Line|fm-enemy-pushes-ally-3": "within your Reach, as the card (the frozen answer had no Reach: the data model worked its formula out, these stand-ins don't)",
  "Goblin Shriek|ld-goblin-down-far": "Q5: the 6 squares are to the triggering creature, not the fallen goblin",
  "Dying Flare|down-self": "v0.0.775 (Lucas, 2026-12-14): a Last Gasp Trigger once the wisp is Down, not an Interrupt before the damage (t525)"
};

const P = t => ({ actor: t.actor, token: t, at: t });
const sq = ([x, y]) => ({ x: x * 100, y: y * 100, width: 1, height: 1 });
const short = r => `${r.target?.token?.name ?? r.target?.actor?.name ?? "?"}`;
const answer = o => (o.rows.length ? `offered on ${o.rows.map(short).join(",")}` : o.blocked.length ? `blocked (${o.blocked.map(b => b.why).join(", ")})` : "no");

/** The events in the one list of moments, as the openers build them (v0.0.771, stage 7b: damageMoment, becomesMoment, landedMoment, strikeMoment...). */
async function newAnswer(ev, T, item) {
  const user = ev.who ? P(T[ev.who]) : null, tgt = ev.target ? P(T[ev.target]) : null;
  const c = M.collectTriggered, src = { traits: ev.traits ?? [], direct: !!ev.direct, tier: ev.tier ?? 0 };
  const merge = (a, b) => ({ rows: [...a.rows, ...b.rows], blocked: [...a.blocked, ...b.blocked] });
  switch (ev.kind) {
    case "turnEnd": return c({ moment: "turnEnd", point: "trigger", user });
    case "move": { const pts = ev.path.map(sq); return c({ events: [{ moment: "movement", user: { ...user, at: pts.slice(0, -1) } }, { moment: "entering", user: { ...user, at: pts.slice(1) } }], point: "any" }); }
    case "use": return ev.reaction ? { rows: [], blocked: [] } : c({ moment: "actionUse", point: "interrupt", user, targets: ev.targets.map(k => P(T[k])), action: { traits: ev.traits, frequency: ev.freq, reaction: !!ev.reaction } });
    case "roll": return c({ moment: "actionRoll", point: "trigger", user, targets: ev.targets.map(k => ({ ...P(T[k]), tier: ev.tiers[k] })), action: { traits: ev.traits } });
    case "dmgWould": return ev.reaches ? c({ moment: "damage", point: "interrupt", noBecomes: true, user, targets: [tgt], source: src, damage: { pools: ev.pools } }) : { rows: [], blocked: [] };
    case "downWould": return c({ moment: "damage", point: "interrupt", onlyBecomes: true, user, targets: [{ ...tgt, becomes: new Set(["down"]) }], source: src, damage: { pools: ["B"] } });
    case "landed": {
      const becomes = new Set([...(ev.wentDown ? ["down"] : []), ...["bloodied", "strained"].filter(k => !ev.before?.[k] && ev.after?.[k])]);
      const t = { ...tgt, becomes };
      const a = ev.dealt > 0 ? await c({ moment: "damage", point: "trigger", user, targets: [t], source: src, damage: { pools: ev.pools } }) : { rows: [], blocked: [] };
      return becomes.size ? merge(a, await c({ moment: "stateChange", point: "trigger", user, targets: [t], source: src, damage: { pools: ev.pools } })) : a;
    }
    case "forced": return c({ moment: "forcedMovement", point: "interrupt", user, targets: [tgt], source: src });
    case "save": return c({ moment: "save", point: "interrupt", user, targets: [tgt], source: src });
    case "markDown": return c({ moment: "stateChange", point: "trigger", user: null, targets: [{ ...tgt, becomes: new Set(["down"]), marks: new Set(["judge", "marked"]) }], filter: new Set([`${T.R.actor.uuid}|${item.id}`]) });
  }
  return { rows: [], blocked: [] };
}

const reactions = shippedReactions();
console.log("shipped Reactions:", reactions.length, reactions.map(r => r.name).join(", "));
const frozenUrl = new URL("t518-frozen.json", import.meta.url);
const parity = {}, same = [];
// v0.0.772 (stage 7c): a Reaction offered since the freeze (no answer frozen for it; its own test)
// v0.0.862 (automating Party 1): Living Stone's Interrupt and Opportunity Attack are offered now (their sentences: t524)
const SINCE = { "Push Through": "v0.0.772, effectGain (t520)", "Living Stone": "v0.0.862, damage (t524)", "Opportunity Attack": "v0.0.862, movement (t524)", "Eclipse": "v0.1.31, actionUse (t524)", "Mirror Flicker": "v0.1.31, actionUse (t524)", "Stone Aegis": "v0.1.31, damage (t524)", "Interpose": "v0.1.31, actionUse (t524)", "Cleave Through": "v0.1.59, stateChange, its own Action (n1054)" };
for (const it of reactions) {
  if (SINCE[it.name]) { console.log(`  new since the freeze: ${it.name} (${SINCE[it.name]})`); continue; }
  // v0.0.771 (stage 7b): the shipped Reactions carry their triggers (book/cards, tools/cardgen.mjs): the same as the parity's of 7a
  const tr = TRIGGERS[it.name], s = it.system;
  same.push(!!tr && JSON.stringify(s.trigger) === JSON.stringify({ moment: tr[0], when: tr[1] }) && s.reactsTo === tr[2] && (s.heldDamage || undefined) === (it.name === "Shield of Faith" ? undefined : tr[3]));   // v0.1.86 (Lucas, 2027-01-02): Shield of Faith lowers the damage (heldLess), no longer half
  if (!same.at(-1)) console.log("  NOT AS IN t518-triggers:", it.name, JSON.stringify([s.trigger, s.reactsTo, s.heldDamage]));
  for (const ev of CORPUS) {
    const item = asItem(it);
    const T = scene(ev, item);
    parity[`${it.name}|${ev.id}`] = answer(await newAnswer(ev, T, item));
  }
}
const frozen = JSON.parse(fs.readFileSync(frozenUrl, "utf8"));
console.log("answers frozen (v0.0.769's code):", Object.keys(frozen).length, "| offered somewhere:", Object.values(frozen).filter(v => v.startsWith("offered")).length);
console.log("the shipped triggers are the parity's:", same.every(Boolean), same.length);
const diffs = Object.keys(frozen).filter(k => parity[k] !== undefined && parity[k] !== frozen[k]);
const unnamed = diffs.filter(k => !NAMED[k]);
console.log("the shipped triggers read by the fact engine: answers:", Object.keys(parity).length);
console.log("the named changes only:", unnamed.length === 0, "| each named change happens:", Object.keys(NAMED).every(k => diffs.includes(k)));
for (const k of diffs) console.log(`  ${NAMED[k] ? "named" : "UNNAMED"} ${k}: ${frozen[k]} -> ${parity[k]}${NAMED[k] ? ` (${NAMED[k]})` : ""}`);
for (const k of Object.keys(NAMED).filter(k => !diffs.includes(k))) console.log(`  MISSING named change ${k}: ${frozen[k]}`);
if (unnamed.length || !same.every(Boolean)) process.exitCode = 1;
