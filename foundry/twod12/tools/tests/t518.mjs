// Run with: node tools/tests/run.mjs (or node tools/tests/t518.mjs; node tools/tests/t518.mjs --freeze rewrites t518-frozen.json)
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
const NAMED = {
  "Drop & Absorb|dw-strike-self-vigor": "it is offered (its Vigor test now reads the pools: proposal 3, Drop & Absorb)",
  "Shield Wall|use-strike-adj-ally": "only while you have Raised Shield (the card)",
  "Shield Wall|use-strike-ally2-shield": "an ally anywhere in your Reach (its Distance line), not only adjacent",
  "Bulwark of Faith|dw-strike-ally-guarded": "Q1: not when Guard and reductions take all of it",
  "Shield of Faith|dw-strike-ally-guarded": "Q1",
  "Stone Blood|ld-lingering-self": "Q2: a Lingering's damage isn't the Action damaging",
  "Catch the Blade|ld-lingering-self": "Q2", "Steel Rebound|ld-lingering-self": "Q2",
  "Bear the Blow|dw-lingering-bound": "Q2",
  "Take the Opening|ld-allystrike-t3-guard": "Q1: a Tier 3 wholly on Guard",
  "Heckle|use-enemy-round-deaf": "hearing is a term of its trigger: not offered (the console line says why), no longer a \"No Reactions\" note",
  "Rooted Line|fm-enemy-pushes-ally-3": "within your Reach, as the card (the frozen answer had no Reach: the data model worked its formula out, these stand-ins don't)",
  "Goblin Shriek|ld-goblin-down-far": "Q5: the 6 squares are to the triggering creature, not the fallen goblin"
};

const P = t => ({ actor: t.actor, token: t, at: t });
const sq = ([x, y]) => ({ x: x * 100, y: y * 100, width: 1, height: 1 });
const short = r => `${r.target?.token?.name ?? r.target?.actor?.name ?? "?"}`;
const answer = o => (o.rows.length ? `offered on ${o.rows.map(short).join(",")}` : o.blocked.length ? `blocked (${o.blocked.map(b => b.why).join(", ")})` : "no");

/** v0.0.769's events, as its openers built them (damageMoment, downMoment, landedMoment, strikeMoment, useMoment, moveMoment...). */
async function oldAnswer(ev, T, item) {
  const user = ev.who ? P(T[ev.who]) : null, tgt = ev.target ? P(T[ev.target]) : null;
  const c = M.collectReactions;
  switch (ev.kind) {
    case "turnEnd": return c({ kinds: ["enemyEndsTurn"], subjects: [user], source: user, only: "trigger" });
    case "move": {
      const pts = ev.path.map(sq), left = pts.slice(0, -1), entered = pts.slice(1);
      return c({ kinds: ["enemyCloser", "enemyMoves", "enemyAway", "enemyAdjacent", "enemyEnters"], subjects: [{ ...user, at: pts.at(-1) }], source: null, at: { enemyMoves: left, enemyCloser: entered, enemyAway: left, enemyAdjacent: entered, enemyEnters: entered },
        adjacent: tk => entered.some(e => tokenDistance(e, tk) <= 1), closer: () => false, away: tk => pts.some((q, i) => i > 0 && tokenDistance(q, tk) > tokenDistance(pts[i - 1], tk)) });
    }
    case "use": {
      if (ev.reaction) return { rows: [], blocked: [] };   // a Reaction's use is never held (actions.mjs useAction)
      const a = await c({ kinds: ["wouldUse"], subjects: [user], source: user, only: "interrupt", freq: ev.freq });
      if (!ev.traits.includes("strike")) return a;
      const b = await c({ kinds: ["wouldStrike"], subjects: ev.targets.map(k => P(T[k])).filter(p => p.actor !== user.actor), source: user, only: "interrupt" });
      return { rows: [...a.rows, ...b.rows], blocked: [...a.blocked, ...b.blocked] };
    }
    case "roll": {
      const t12 = ev.targets.filter(k => [1, 2].includes(ev.tiers[k])).map(k => P(T[k]));
      return t12.length ? c({ kinds: ["strikeTier12"], subjects: t12, source: user }) : { rows: [], blocked: [] };
    }
    case "dmgWould": {
      const kinds = [...(ev.strike ? ["strikeDamage"] : []), ...(ev.reaches ? ["allyDamage"] : []), "boundDamage"];
      return c({ kinds, subjects: [tgt], source: user, only: "interrupt" });
    }
    case "downWould": return c({ kinds: ["wouldDown", "selfDown"], subjects: [tgt], source: user, only: "interrupt" });
    case "landed": {
      const tier = Number(ev.tier) || 0, dealt = ev.dealt;
      const pools = { B: ev.pools.includes("B") ? dealt : 0, M: ev.pools.includes("M") ? dealt : 0 };
      const kinds = [...(dealt > 0 && ev.strike ? ["strikeDamage"] : []), ...(dealt > 0 ? ["allyDamage", "selfDamage"] : []), ...(ev.wentDown ? ["wouldDown", "allyDown"] : []),
        ...(ev.strike && ((dealt > 0 && M.becameState(ev.before, ev.after)) || tier >= 3) ? ["allyStrikeState"] : [])];
      const a = await c({ kinds, subjects: [tgt], source: user, only: "trigger", pools, state: ev.after ?? null, before: ev.before ?? null, traits: ev.traits, tier });
      return a;
    }
    case "forced": return c({ kinds: ["wouldForcedMove"], subjects: [tgt], source: user, only: "interrupt", traits: ev.traits });
    case "save": return c({ kinds: ["wouldSave"], subjects: [tgt], source: user, only: "interrupt", traits: ev.traits });
    case "markDown": return c({ kinds: ["markedDown"], subjects: [tgt], source: null, only: "trigger", filter: new Set([`${T.R.actor.uuid}|${item.id}`]) });
  }
  return { rows: [], blocked: [] };
}
/** The same events in the one list of moments (the openers from 7b). */
async function newAnswer(ev, T, item) {
  const user = ev.who ? P(T[ev.who]) : null, tgt = ev.target ? P(T[ev.target]) : null;
  const c = M.collectTriggered, src = { traits: ev.traits ?? [], direct: !!ev.direct, tier: ev.tier ?? 0 };
  const merge = (a, b) => ({ rows: [...a.rows, ...b.rows], blocked: [...a.blocked, ...b.blocked] });
  switch (ev.kind) {
    case "turnEnd": return c({ moment: "turnEnd", point: "trigger", user });
    case "move": { const pts = ev.path.map(sq); return c({ events: [{ moment: "movement", user: { ...user, at: pts.slice(0, -1) } }, { moment: "entering", user: { ...user, at: pts.slice(1) } }], point: "any" }); }
    case "use": return ev.reaction ? { rows: [], blocked: [] } : c({ moment: "actionUse", point: "interrupt", user, targets: ev.targets.map(k => P(T[k])), action: { traits: ev.traits, frequency: ev.freq, reaction: !!ev.reaction } });
    case "roll": return c({ moment: "actionRoll", point: "trigger", user, targets: ev.targets.map(k => ({ ...P(T[k]), tier: ev.tiers[k] })), action: { traits: ev.traits } });
    case "dmgWould": return ev.reaches ? c({ moment: "damage", point: "interrupt", user, targets: [tgt], source: src, damage: { pools: ev.pools } }) : { rows: [], blocked: [] };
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
const frozenUrl = new URL("t518-frozen.json", import.meta.url), freeze = process.argv.includes("--freeze");
const now = {}, parity = {};
for (const it of reactions) {
  for (const ev of CORPUS) {
    const item = asItem(it);
    if (it.system.moment) {   // v0.0.769's fields: the freeze
      const T = scene(ev, item);
      now[`${it.name}|${ev.id}`] = answer(await oldAnswer(ev, T, item));
    }
    const tr = TRIGGERS[it.name];
    if (!tr) continue;
    const item2 = asItem(it);
    Object.assign(item2.system, { trigger: { moment: tr[0], when: tr[1] }, reactsTo: tr[2] });
    const T2 = scene(ev, item2);
    parity[`${it.name}|${ev.id}`] = answer(await newAnswer(ev, T2, item2));
  }
}
if (freeze) { fs.writeFileSync(frozenUrl, JSON.stringify(now, null, 1) + "\n"); console.log("frozen:", Object.keys(now).length); }
const frozen = JSON.parse(fs.readFileSync(frozenUrl, "utf8"));
console.log("answers frozen:", Object.keys(frozen).length, "| offered somewhere:", Object.values(frozen).filter(v => v.startsWith("offered")).length);
if (Object.keys(now).length) console.log("v0.0.769's readers still answer as frozen:", Object.keys(frozen).every(k => frozen[k] === now[k]));
const diffs = Object.keys(frozen).filter(k => parity[k] !== undefined && parity[k] !== frozen[k]);
const unnamed = diffs.filter(k => !NAMED[k]);
console.log("triggers read by the fact engine: every Reaction:", reactions.every(r => TRIGGERS[r.name]), "| answers:", Object.keys(parity).length);
console.log("the named changes only:", unnamed.length === 0, "| each named change happens:", Object.keys(NAMED).every(k => diffs.includes(k)));
for (const k of diffs) console.log(`  ${NAMED[k] ? "named" : "UNNAMED"} ${k}: ${frozen[k]} -> ${parity[k]}${NAMED[k] ? ` (${NAMED[k]})` : ""}`);
for (const k of Object.keys(NAMED).filter(k => !diffs.includes(k))) console.log(`  MISSING named change ${k}: ${frozen[k]}`);
if (unnamed.length) process.exitCode = 1;
