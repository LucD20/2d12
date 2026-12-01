// Run with: node tools/tests/run.mjs (or node tools/tests/t353.mjs)
// v0.0.604 (magic's playtest kit; the book, Sorcerer: Fire Bloodline and Chapter 10, trials): Fireblood's stacks, Stoke's release and its lapse,
// Heartfire's heat dice, Unburnt (blood.mjs); Surge (roundrules.mjs, escalation.mjs); the class, its cards and Kaela's pregen (content.mjs).
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, callAll() {} }; globalThis.CONFIG = {}; globalThis.Combat = class {};
globalThis.game = { settings: { get: () => false }, user: { isActiveGM: true, isGM: true }, combat: null };
globalThis.ui = { notifications: { warn() {}, info() {} } };
globalThis.ChatMessage = { create: async () => ({}), getSpeaker: () => ({}) };
const ROOTURL = new URL("../../", import.meta.url).href;
const B = await import(ROOTURL + "module/blood.mjs");
const R = await import(ROOTURL + "module/roundrules.mjs");
const hook = { kind: "bloodStacks", name: "Fireblood", traits: ["fire", "spell"], minAp: 2, start: 1, max: 3, sub: "Fi" };
const FS = ["power", "ranged", "strike", "fire", "spell", "evocation"];

console.log("--- Fireblood (the book: 1 at the start, +1 once a turn on a [Fire, Spell] Action of 2 AP or more, at most 3)");
let st = B.bloodState(null, "c1", 1);
console.log("start of an encounter:", st.n, "| another combat's state starts again:", B.bloodState({ combat: "old", n: 3 }, "c1", 1).n, "| outside a combat:", B.bloodState({ combat: "c1", n: 2 }, "", 1).n);
let u = B.bloodUse(st, { traits: FS, ap: 2, turnKey: "c1:1:0", hook });
console.log("Heartfire (2 AP) in round 1: heat", u.heat, "| gained", u.gained, "| now", u.state.n);
const again = B.bloodUse(u.state, { traits: FS, ap: 2, turnKey: "c1:1:0", hook });
console.log("a second 2 AP Fire spell the same turn: gained", again.gained, "| now", again.state.n);
console.log("Fire Bolt (1 AP): gained", B.bloodUse(u.state, { traits: FS, ap: 1, turnKey: "c1:2:0", hook }).gained, "| a Weapon Strike: heat", B.bloodUse(u.state, { traits: ["arms", "strike"], ap: 2, turnKey: "c1:2:0", hook }).heat);
st = u.state; for (const k of ["c1:2:0", "c1:3:0", "c1:4:0"]) st = B.bloodUse(st, { traits: FS, ap: 2, turnKey: k, hook }).state;
console.log("at most 3:", st.n);

console.log("--- Stoke (1 AP: the next [Fire, Spell] this turn takes 1dE a stack, the stacks go; unused: 1 lost)");
console.log("no stack, nothing to release:", B.bloodStoke({ ...st, n: 0 }, "c1:5:0"));
const sk = B.bloodStoke(st, "c1:5:0");
const rel = B.bloodUse(sk, { traits: FS, ap: 2, turnKey: "c1:5:0", hook });
console.log("Stoke then Heartfire: release", rel.release, "| heat", rel.heat, "| gained (none on a release)", rel.gained, "| left", rel.state.n);
console.log("Stoke then a Weapon Strike (no release): release", B.bloodUse(sk, { traits: ["arms", "strike"], ap: 1, turnKey: "c1:5:0", hook }).release);
const lapse = B.bloodTurnEnd(sk, "c1:5:0");
console.log("Stoke and no Fire spell by the end of the turn: lost", lapse.lost, "| left", lapse.state.n, "| a turn with no Stoke loses nothing:", B.bloodTurnEnd(st, "c1:5:0").lost);
console.log("the released dice (3 stacks at Escalation 3):", JSON.stringify(B.releaseDice(3, 3, "Fi", "Stoke")), "| at Escalation 1:", B.releaseDice(2, 1)[0].dice);
console.log("Heartfire's heat dice: Tier 1", B.heatDice(2, 1).length, "| Tier 2", B.heatDice(2, 2, "Fi")[0].dice, B.heatDice(2, 2, "Fi")[0].subtype, "| none held", B.heatDice(0, 3).length);

console.log("--- Unburnt (Immunity to your own [Fire, Spell] damage)");
const hk = [{ kind: "ownImmune", traits: ["fire", "spell"] }];
console.log("own Fire spell:", B.ownImmune(hk, { self: true, traits: FS }), "| another's Fire spell:", B.ownImmune(hk, { self: false, traits: FS }), "| own weapon:", B.ownImmune(hk, { self: true, traits: ["arms", "weapon"] }), "| no hook:", B.ownImmune([], { self: true, traits: FS }));

console.log("--- Surge (Chapter 10: your Escalation at the start, +1 each round after the first, +1 a raise, gone at the end)");
console.log("start at Escalation 1 / 5:", R.surgeStart(1), R.surgeStart(5), "| a round:", R.surgeAfterRound(2), "| Unconscious:", R.surgeAfterRound(2, { unconscious: true }), "| a Critical 3 -> 4:", R.surgeOnRaise(2, 3, 4), "| at 6 (no raise):", R.surgeOnRaise(2, 6, 6), "| spend 2 of 3:", R.surgeSpend(3, 2), "| 4 of 3:", R.surgeSpend(3, 4));
const E = await import(ROOTURL + "module/escalation.mjs");
const pc = (name, esc, surge, statuses = []) => { const a = { name, type: "character", system: { escalation: esc, surge }, statuses: new Set(statuses), effects: [], getFlag: () => undefined, update: async u => { for (const [k, v] of Object.entries(u)) if (k.startsWith("system.")) a.system[k.slice(7)] = v; } }; return a; };
const kai = pc("Kai", 1, 0), nari = pc("Nari", 6, 4), lonny = pc("Lonny", 2, 1, ["unconscious"]);
await E.startAtOne({ combatants: [{ actor: kai }, { actor: nari }], setFlag: async () => {} }, { momentum: 0 });
console.log("start (Momentum 0): Kai Escalation", kai.system.escalation, "Surge", kai.system.surge, "| Nari Surge", nari.system.surge);
nari.system.escalation = 6;
const combat = { started: true, round: 2, combatants: [{ actor: kai }, { actor: nari }, { actor: lonny }], getFlag: () => 0, setFlag: async () => {} };
await E.gainForRound(combat);
console.log("round 2: Kai Surge", kai.system.surge, "| Nari at 6 still gains:", nari.system.surge, "| Lonny (Unconscious):", lonny.system.surge);
await E.raiseEscalation(kai, "gm", { combat: null, label: "test" });
console.log("the GM's raise: Kai Escalation", kai.system.escalation, "Surge", kai.system.surge);
await E.resetAfterCombat({ combatants: [{ actor: kai }] });
console.log("the end: Kai Surge", kai.system.surge);

console.log("--- the class, its cards, Kaela");
const C = await import(ROOTURL + "tools/content.mjs");
const doc = (t, n) => C.docs.find(d => d.type === t && d.name === n);
const cls = doc("class", "Sorcerer: Fire Bloodline").system;
console.log("class: Health", cls.healthHigh, "/", cls.healthLow, "| Rally", cls.rallyMod, "| Speed", cls.speedMod, "| armor", cls.armorTraining, "| level 1:", cls.levels[0].sections.map(s => `${s.title}${s.pick > 1 ? ` (${s.pick})` : ""}`).join(", "));
console.log("Fireblood hooks:", JSON.stringify(doc("feature", "Fireblood").system.hooks), "| Unburnt:", JSON.stringify(doc("feature", "Unburnt").system.hooks));
const act = n => doc("action", n).system;
console.log("Stoke: bloodRelease", act("Stoke").bloodRelease, act("Stoke").frequency, act("Stoke").versions[0].ap, "AP", [...act("Stoke").traits].join(","));
console.log("Heartfire:", act("Heartfire").ranks, "| dice rule", act("Heartfire").versions[0].diceRule, "| Overcast after:", JSON.stringify(act("Heartfire").linesAfter), "| lines:", act("Heartfire").lines.map(l => l.label).join(","));
console.log("Blood Bloom:", act("Blood Bloom").ranks, [...act("Blood Bloom").traits].join(","), "| Fire Bolt:", act("Fire Bolt").ranks, act("Fire Bolt").frequency, "| Burning Ground:", JSON.stringify(act("Burning Ground").areaCfg));
const bg = doc("effect", "Burning Ground").system;
console.log("Burning Ground's Zone: ht", JSON.stringify(bg.zone.inside.ht.list), bg.zone.inside.ht.who, "| ends:", bg.ends.time.rounds, "rounds, recast", bg.ends.recast.on);
const FX = await import(ROOTURL + "module/fxrules.mjs");
console.log("its Ends sentence:", FX.zoneEndsSentence(bg.ends, { originName: "Kaela" }));
const kaela = C.pcs.find(p => p.name.startsWith("Kaela"));
console.log(kaela.name, "| level", kaela.system.level, "| items:", kaela.items.filter(i => ["feature", "action", "weapon", "armor", "class"].includes(i.type) && !i.flags?.twod12?.basic && i.name !== "Fists").map(i => i.name).join(", "));
