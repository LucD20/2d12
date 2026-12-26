// Run with: node tools/tests/run.mjs (or node tools/tests/t364.mjs)
// v0.0.604 (magic's playtest kit; the book, Sorcerer: Fire Bloodline and Chapter 10, trials): Fireblood's stacks, Stoke's release and its lapse,
// Heartfire's heat dice, Unburnt (blood.mjs); Surge (roundrules.mjs, escalation.mjs); the class, its cards and Kaela's pregen (content.mjs).
// v0.0.612 (the merge with the Effects line; Sorcerer S31): the same scenes on the rules[] model: Fireblood is a valued Effect given by the Feature's
// two `moment` rules (encStart; afterAction), Stoke and the heat dice read it, Unburnt is an Immunity limited to its bearer's own [Fire, Spell] Actions.
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const turnHooks = [];
globalThis.Hooks = { on(name, fn) { if (name === "combatTurnChange") turnHooks.push(fn); }, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {};
globalThis.game = { settings: { get: () => false }, user: { id: "u", isActiveGM: true, isGM: true }, users: [], combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
const warns = [];
globalThis.ui = { notifications: { warn: t => warns.push(t), info() {} } };
const chat = [];
globalThis.ChatMessage = { create: async d => { chat.push(String(d.content ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()); return {}; }, getSpeaker: () => ({}) };
const ROOTURL = new URL("../../", import.meta.url).href;
const B = await import(ROOTURL + "module/blood.mjs");
const R = await import(ROOTURL + "module/roundrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const CCD = await import(ROOTURL + "module/ccdamage.mjs");
const C = await import(ROOTURL + "tools/content.mjs");
const doc = (t, n) => C.docs.find(d => d.type === t && d.name === n);
Object.assign(globalThis.game, { user: { id: "u", isActiveGM: true, isGM: true }, users: [], socket: { emit() {} }, settings: { get: () => false } });   // content.mjs sets its own game
const FS = ["power", "ranged", "strike", "spell"];

// Kaela as the system sees her: her Features carry their rules; the compendium's Fireblood Effect answers their uuid
const fbFeature = doc("feature", "Fireblood"), ubFeature = doc("feature", "Unburnt"), fbEffect = doc("effect", "Fireblood");
const fbUuid = fbFeature.system.rules.find(r => r.ruleType === "atMoment" && r.moment === "actionUse").effect.uuid;
const fbItem = { uuid: fbUuid, name: fbEffect.name, img: fbEffect.img, type: "effect", system: fbEffect.system };
globalThis.fromUuid = async u => (u === fbUuid ? fbItem : null);
const mkActor = (name, feats) => {
  const effs = []; let seq = 1; const flags = {};
  const wrap = d => { const e = { ...d, id: `e${seq++}`, disabled: false, getFlag: (ns, k) => e.flags?.[ns]?.[k], update: async u => { for (const [k, v] of Object.entries(u)) { if (k === "name") e.name = v; else if (k.startsWith("flags.twod12.")) e.flags.twod12[k.slice(13)] = v; } }, delete: async () => { const i = effs.indexOf(e); if (i >= 0) effs.splice(i, 1); } }; return e; };
  const items = feats.map((f, i) => ({ id: `f${i}`, uuid: `Actor.${name}.Item.f${i}`, name: f.name, type: "feature", system: f.system, getFlag: () => undefined }));
  const a = { id: name, uuid: `Actor.${name}`, name, type: "character", isOwner: true, system: { escalation: 3, powerMod: 2, attributes: {} }, statuses: new Set(), items, itemTypes: { feature: items },
    get effects() { return Object.assign(effs, { get: id => effs.find(x => x.id === id) }); },
    getFlag: (ns, k) => flags[k], setFlag: async (ns, k, v) => { flags[k] = v; },
    async createEmbeddedDocuments(type, docs) { const made = docs.map(d => wrap(JSON.parse(JSON.stringify(d)))); effs.push(...made); return made; },
    async deleteEmbeddedDocuments(type, ids) { for (const id of ids) { const i = effs.findIndex(x => x.id === id); if (i >= 0) effs.splice(i, 1); } } };
  return a;
};
const kaela = mkActor("Kaela", [fbFeature, ubFeature]);
globalThis.fromUuidSync = u => (u === kaela.uuid ? kaela : null);
const fight = { started: true, id: "c1", round: 1, turn: 0, combatant: null, combatants: Object.assign([{ id: "k", actor: kaela }], { get: id => (id === "k" ? { actor: kaela } : null) }) };
globalThis.game.combat = fight;
const spell = (name, ap, traits = FS, extra = {}) => ({ name, system: { traits: new Set(traits), ...(traits === FS ? { ranks: "Fire 1 • Evocation 1" } : {}), ...extra }, getFlag: () => undefined });
const STOKED = "Compendium.twod12.effects.Item.stoked";   // v0.0.616: the release readied is the Stoked Effect its Version gives (fx.all), as actions.mjs applies it
const giveVersionFx = async item => { for (const v of item.system.versions ?? []) for (const x of v.fx?.all ?? []) await kaela.createEmbeddedDocuments("ActiveEffect", [{ name: "Stoked", flags: { twod12: { effectUuid: x.uuid, appliedRound: fight.round, appliedTurn: fight.turn } } }]); };
const use = async (item, ap) => { const blood = await B.bloodOnUse(kaela, item, ap, fight); if (item.system.bloodRelease && B.bloodStacks(kaela) > 0) await giveVersionFx(item); const got = await AU.applyAfterActionMoments(kaela, item, ap, { released: Number(blood?.release) > 0, combat: fight }); await B.bloodSpend(kaela, blood); return { release: blood?.release ?? 0, heat: blood?.heat ?? 0, gained: got.length > 0, source: blood?.source ?? "" }; };
const stacks = () => B.bloodStacks(kaela), names = () => kaela.effects.map(e => e.name).join(", ") || "none";
const turn = (round, t = 0) => { fight.round = round; fight.turn = t; };

console.log("--- Fireblood (the book: 1 at the start, +1 once a turn on a [Fire, Spell] Action of 2 AP or more, at most 3)");
console.log("no Effect yet:", stacks(), "| the stacks rule:", B.stackRule(kaela)?.rule.moment, "from", B.stackRule(kaela)?.effect.name, "| a creature without the Feature:", B.stackRule(mkActor("Durgan", [])));
await AU.applyEncounterStartEffects(kaela);
const fx0 = B.stackEffect(kaela);
console.log("start of an encounter:", names(), "| value", stacks(), "| its origin is Kaela:", fx0.origin === kaela.uuid, "| ends:", JSON.stringify({ time: RQ.effectEnds(fx0).duration?.until ?? null, originDown: !!RQ.effectEnds(fx0).originBecomes?.includes("down") }), "| ends with the encounter:", RQ.endsWithEncounter(fx0));
let u = await use(spell("Heartfire", 2), 2);
console.log("Heartfire (2 AP) in round 1: heat", u.heat, "| gained", u.gained, "| now", stacks(), `(${names()})`);
u = await use(spell("Blood Bloom", 2), 2);
console.log("a second 2 AP Fire spell the same turn: gained", u.gained, "| now", stacks());
turn(2);
console.log("Fire Bolt (1 AP): gained", (await use(spell("Fire Bolt", 1), 1)).gained, "| a Weapon Strike: heat", (await use(spell("Dagger", 2, ["arms", "strike"]), 2)).heat, "| now", stacks());
for (const r of [2, 3, 4, 5]) { turn(r); await use(spell("Heartfire", 2), 2); }
console.log("at most 3:", stacks(), `(${names()})`, "| no HUD row (v0.0.612):", typeof B.stackResource);
console.log("the chat said each gain:", chat.filter(t => /has Fireblood/.test(t)).length, "|", chat.find(t => /has Fireblood 2/.test(t)));

console.log("--- Stoke (1 AP: the next [Fire, Spell] this turn takes 1dE a stack, the stacks go; unused: 1 lost)");
const stoke = Object.assign(spell("Stoke", 1, ["sorcerer"], { bloodRelease: true, versions: [{ ap: 1, fx: { all: [{ uuid: STOKED }] } }] }), { type: "action" });
kaela.items.push(stoke);
const durgan = mkActor("Durgan", []);
console.log("no stacks rule, nothing happens:", await B.bloodOnUse(durgan, stoke, 1, fight));
turn(6);
await use(stoke, 1);
console.log("Stoke readies it (the Stoked Effect, v0.0.616):", names(), "| its state:", JSON.stringify((({ stoked, name }) => ({ stoked, name }))(B.stokedState(kaela, fight))), "| the dice shown before rolling:", JSON.stringify(B.bloodTiers(B.bloodPreview(kaela, spell("Heartfire", 2), fight), doc("action", "Heartfire").system.versions[0])[1]?.[0]?.source), "|", chat.at(-1));
u = await use(spell("Dagger", 1, ["arms", "strike"]), 1);
console.log("Stoke then a Weapon Strike (no release): release", u.release, "| still", stacks());
u = await use(spell("Heartfire", 2), 2);
console.log("Stoke then Heartfire: release", u.release, "from", u.source, "| heat", u.heat, "| gained (none on a release)", u.gained, "| left", stacks(), `(${names()})`, "| the release is spent (Stoked gone):", !B.stokedEffect(kaela));
warns.length = 0; await use(stoke, 1);
console.log("no stack, nothing to release:", warns[0]);
u = await use(spell("Blood Bloom", 2), 2);
console.log("a 2 AP Fire spell later that turn (the gain wasn't spent by the release): gained", u.gained, "| now", stacks());
turn(7); await use(spell("Heartfire", 2), 2);
turn(8); await use(stoke, 1);
globalThis.Hooks = { on(name, fn) { if (name === "combatTurnChange") turnHooks.push(fn); }, once() {}, callAll() {} };   // content.mjs sets its own
B.registerBloodHooks();

await turnHooks[0](fight, { combatantId: "k", round: 8, turn: 0 });
console.log("Stoke and no Fire spell by the end of the turn: now", stacks(), "|", chat.at(-1));
const before = stacks(); await turnHooks[0](fight, { combatantId: "k", round: 9, turn: 0 });
console.log("a turn with no Stoke loses nothing:", stacks() === before);
console.log("pure: release / heat", JSON.stringify(B.bloodUse(3, { stoked: "t", turnKey: "t", matches: true })), JSON.stringify(B.bloodUse(3, { stoked: "", turnKey: "t", matches: true })), JSON.stringify(B.bloodUse(3, { stoked: "t", turnKey: "t", matches: false })), "| the lapse:", JSON.stringify(B.bloodTurnEnd(3, "t", "t")), JSON.stringify(B.bloodTurnEnd(3, "", "t")));
console.log("the released dice (3 stacks at Escalation 3):", JSON.stringify(B.releaseDice(3, 3, "Fi", "Stoke")), "| at Escalation 1:", B.releaseDice(2, 1)[0].dice);
console.log("Heartfire's heat dice: Tier 1", B.heatDice(2, 1).length, "| Tier 2", B.heatDice(2, 2, "Fi")[0].dice, B.heatDice(2, 2, "Fi")[0].subtype, "| none held", B.heatDice(0, 3).length, "| the subtype is the Tier's own:", B.tierSubtype(doc("action", "Heartfire").system.versions[0].t2), JSON.stringify(B.tierSubtype([])));

console.log("--- Unburnt (Immunity to your own [Fire, Spell] damage)");
const { spellMarks } = await import(ROOTURL + "module/rollsource.mjs"), FIRE = spellMarks("Fire 1 • Evocation 1");   // v0.1.FX: what a card keeps: its traits and these marks (t677 casts them)
const imm = src => CCD.dmgModsOf(kaela, src).immune.join(",") || "none";
console.log("own Fire spell:", imm({ originUuid: kaela.uuid, traits: [...FS, ...FIRE] }), "| another's Fire spell:", imm({ originUuid: "Actor.Orc", traits: [...FS, ...FIRE] }), "| own weapon:", imm({ originUuid: kaela.uuid, traits: ["arms", "weapon"] }), "| no damage in hand (the sheet's lines):", imm(null), "| without the Feature:", CCD.dmgModsOf(durgan, { originUuid: durgan.uuid, traits: [...FS, ...FIRE] }).immune.length);
const comps = [{ pool: "B", sub: "Fi", total: 7 }];
console.log("her own Burning Ground on her (7 Fi): the row's mods", JSON.stringify(CCD.rowPreview(comps, kaela, { originUuid: kaela.uuid, traits: ["area", "focus", "spell", ...FIRE] }).mods.map(m => [m.kind, m.v])), "| an Orc's fire:", JSON.stringify(CCD.rowPreview(comps, kaela, { originUuid: "Actor.Orc", traits: ["area", "focus", "spell", ...FIRE] }).mods));

globalThis.game.combat = null;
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
const cls = doc("class", "Sorcerer: Fire Bloodline").system;
console.log("class: Health", cls.healthHigh, "/", cls.healthLow, "| Rally", cls.rallyMod, "| Speed", cls.speedMod, "| level 1:", cls.levels[0].sections.map(s => `${s.title}${s.pick > 1 ? ` (${s.pick})` : ""}`).join(", "));
const FXR = await import(ROOTURL + "module/fxrules.mjs");
const brief = r => Object.fromEntries(["ruleType", "moment", "when", "does", "effectValue", "oncePer", "stat", "amount", "subtype", "countsAs"].filter(k => r[k] !== undefined).map(k => [k, r[k]]));
console.log("Fireblood's rules:", JSON.stringify(fbFeature.system.rules.map(brief)), "| no hooks left:", fbFeature.system.hooks === undefined && ubFeature.system.hooks === undefined);
console.log("Fireblood says:", FXR.plainText(FXR.hoverCardText(fbFeature.system.rules, {}, { host: "feature", names: { [fbUuid]: "Fireblood" } })).replace(/\s*Lasts until removed\.$/, ""));
console.log("Unburnt's rule:", JSON.stringify(ubFeature.system.rules.map(brief)), "| says:", FXR.plainText(FXR.sentence(ubFeature.system.rules[0])));
console.log("the Fireblood Effect: valued", fbEffect.system.hasValue, "| rules", fbEffect.system.rules.length, "| folder", fbEffect.folder ?? fbEffect._folder ?? "", "| hover:", fbEffect.system.autoHover);
const act = n => doc("action", n).system;
console.log("Stoke: bloodRelease", act("Stoke").bloodRelease, act("Stoke").frequency, act("Stoke").versions[0].ap, "AP", [...act("Stoke").traits].join(","));
console.log("Heartfire:", act("Heartfire").ranks, "| dice rule", act("Heartfire").versions[0].diceRule, "| Overcast after:", JSON.stringify(act("Heartfire").overcast), "| lines:", act("Heartfire").lines.map(l => l.label).join(","));
console.log("Blood Bloom:", act("Blood Bloom").ranks, [...act("Blood Bloom").traits].join(","), "| Fire Bolt:", act("Fire Bolt").ranks, act("Fire Bolt").frequency, "| Burning Ground:", JSON.stringify(act("Burning Ground").areaCfg));
const bg = doc("effect", "Burning Ground").system;
console.log("Burning Ground's Zone: ht", JSON.stringify(bg.zone.inside), "| ends:", bg.ends.duration?.rounds, "rounds, places again", !!bg.ends.originPlacesAgain);
const FX = FXR;
console.log("its Ends sentence:", FX.zoneEndsSentence(bg.ends, { originName: "Kaela" }));
const pregen = C.pcs.find(p => p.name.startsWith("Kaela"));
console.log(pregen.name, "| level", pregen.system.level, "| items:", pregen.items.filter(i => ["feature", "action", "weapon", "armor", "class"].includes(i.type) && !i.flags?.twod12?.basic && i.name !== "Fists").map(i => i.name).join(", "));
