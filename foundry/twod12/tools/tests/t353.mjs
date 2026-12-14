// Run with: node tools/tests/run.mjs (or node tools/tests/t353.mjs)
// Pack 0 (Effects Unification Parity Snapshot): locks the current runtime behavior of every active Condition, Effect, Feature,
// Ruled Action (Judge), stacking rule, and duration clock before the unified direct-rules overhaul begins.
const ROOTURL = new URL("../../", import.meta.url).href;
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, isActiveGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null };
globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.canvas = { ready: false, tokens: { placeables: [] } };
globalThis.fromUuidSync = () => null;

const { docs, actors: npcDocs } = await import(ROOTURL + "tools/content.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const SP = await import(ROOTURL + "module/speedmods.mjs");
const CB = await import(ROOTURL + "module/combat.mjs");
const CR = await import(ROOTURL + "module/condrules.mjs");
const CN = await import(ROOTURL + "module/conditions.mjs");
const MV = await import(ROOTURL + "module/move.mjs");
const SN = await import(ROOTURL + "module/senses.mjs");
const CF = await import(ROOTURL + "module/config.mjs");
const ES = await import(ROOTURL + "module/escalation.mjs");
const ST = await import(ROOTURL + "module/states.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");
const AC = await import(ROOTURL + "module/actions.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");

const docOf = (pack, name) => docs.find(d => d.pack === pack && d.name === name);

// Build a realistic ActiveEffect stand-in from a compendium Effect/Condition doc (canonical Pack 2 flags)
let fxSeq = 0;
function makeEffect(doc, { value = null, statusId = null, origin = null, disabled = false, duration = null, bleed = null, x = null } = {}) {
  const sys = foundry.utils.deepClone(doc.system ?? {});
  const rules = x ? FR.chosenBlock(RQ.itemRules(sys, "effect"), x).rules : RQ.itemRules(sys, "effect");
  const ends = RQ.itemEnds(sys);
  if (duration) { if (duration.until) ends.duration = { until: duration.until, ...(duration.until === "rounds" ? { rounds: duration.rounds || 1 } : {}) }; else delete ends.duration; }
  const again = FR.normIfAppliedAgain(sys.ifAppliedAgain ?? {});
  const grants = RQ.grantsFromRules(rules);
  const fl = {
    rules, ends, ifAppliedAgain: again,
    ...(grants.length ? { grants } : {}),
    duration: ends.duration ? { until: ends.duration.until, rounds: ends.duration.rounds ?? 1 } : { until: "", rounds: 1 },
    ...(value !== null ? { value, baseName: doc.name } : {}),
    ...(bleed ? { bleed } : {})
  };
  const statuses = new Set(statusId ? [statusId] : []);
  const id = `fx${++fxSeq}`;
  return {
    id,
    name: value !== null ? `${doc.name} ${value}` : doc.name,
    origin: origin ?? null,
    disabled,
    statuses,
    flags: { twod12: fl },
    getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; }
  };
}

function makeActor(name, { uuid = `Actor.${name}`, effects = [], items = [], exhausted = 0, bloodied = false, strained = false, escalation = 1, apPerTurn = 4, senses = {} } = {}) {
  const fxList = [...effects];
  fxList.get = id => fxList.find(e => e.id === id);
  const statuses = new Set();
  for (const e of fxList) if (!e.disabled) for (const s of e.statuses ?? []) statuses.add(s);
  const itemList = [...items];
  const itemTypes = { feature: [], talent: [], action: [], weapon: [], armor: [], gear: [] };
  for (const it of itemList) (itemTypes[it.type] ??= []).push(it);
  return {
    id: name, uuid, name, type: "character",
    effects: fxList, statuses, items: itemList, itemTypes,
    system: { exhausted, bloodied, strained, escalation, apPerTurn, senses, speed: 5, attributes: { body: 2, mind: 1, appeal: 2, instinct: 1 } },
    flags: { twod12: {} },
    getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; }
  };
}

const byUuid = new Map();
globalThis.fromUuidSync = u => byUuid.get(u) ?? null;

const sumMods = (actor, traits, targets = [], from = null) => {
  const list = FX.modifierList(actor, new Set(traits), targets, from ? new Set(from) : null);
  const matched = list.filter(m => m.match);
  const r = FX.resolveModifiers(actor, matched.map(m => m.id));
  return `${r.boons}B/${r.banes}N${r.favored ? " FAV" : ""}${r.doomed ? " DOOM" : ""} [${matched.map(m => m.name).join(", ")}]`;
};

console.log("=== 1. CONDITIONS PARITY ===");
const ogre = makeActor("Ogre");
const goblin = makeActor("Goblin");
byUuid.set(ogre.uuid, ogre);
byUuid.set(goblin.uuid, goblin);

// Vulnerable 2 + Vulnerable 1 (highest only)
{
  const vul = docOf("conditions", "Vulnerable");
  const t = makeActor("TargetVul", { effects: [makeEffect(vul, { value: 2, statusId: "vulnerable" }), makeEffect(vul, { value: 1, statusId: "vulnerable" })] });
  byUuid.set(t.uuid, t);
  const a = makeActor("Attacker");
  console.log("Vulnerable 2+1 vs attack:", sumMods(a, ["melee", "strike"], [t]));
  const sv = IN.saveExtraMods({}, { bane: 2, why: "Vulnerable 2" });
  console.log("Vulnerable 2 save extra:", sv.map(x => `${x.name}:${x.banes}N`).join(","));
}

// Pressed 2
{
  const prs = docOf("conditions", "Pressed");
  const a = makeActor("A", { effects: [makeEffect(prs, { value: 2, statusId: "pressed" })] });
  console.log("Pressed 2 strike:", sumMods(a, ["strike"]), "| check:", sumMods(a, ["body", "__check"]));
}

// Riled 2, Winded 1 (v0.0.672: an Attribute lower, for everything it sets)
{
  const AM = await import(ROOTURL + "module/attrmods.mjs");
  const base = { body: 2, mind: 1, appeal: 0, instinct: 1 };
  const a = makeActor("A", { effects: [makeEffect(docOf("conditions", "Riled"), { value: 2, statusId: "riled" }), makeEffect(docOf("conditions", "Winded"), { value: 1, statusId: "winded" })] });
  console.log("Riled 2 + Winded 1 on", JSON.stringify(base), "->", JSON.stringify(AM.applyAttrDeltas(base, AM.attrMods(a))));
}

// Daunted (seen vs unseen)
{
  const dnt = docOf("conditions", "Daunted");
  const a = makeActor("A", { effects: [makeEffect(dnt, { statusId: "daunted", origin: ogre.uuid })] });
  ES.setSeenGate(() => true);
  console.log("Daunted seen:", sumMods(a, ["strike"]), "| needsOrigin:", CR.needsOrigin(dnt.system));
  ES.setSeenGate(() => false);
  console.log("Daunted unseen:", sumMods(a, ["strike"]));
  ES.setSeenGate(() => true);
}

// Provoked 2 (vs other, vs origin, vs both)
{
  const tnt = docOf("conditions", "Provoked");
  const a = makeActor("A", { effects: [makeEffect(tnt, { value: 2, statusId: "provoked", origin: ogre.uuid })] });
  console.log("Provoked 2 vs other:", sumMods(a, ["strike"], [goblin]), "| vs origin:", sumMods(a, ["strike"], [ogre]), "| vs both:", sumMods(a, ["strike"], [ogre, goblin]));
}

// Prone
{
  const prn = docOf("conditions", "Prone");
  const t = makeActor("TargetProne", { effects: [makeEffect(prn, { statusId: "prone" })] });
  byUuid.set(t.uuid, t);
  const a = makeActor("Attacker");
  console.log("Prone melee against:", sumMods(a, ["melee", "strike"], [t]), "| ranged against:", sumMods(a, ["ranged", "strike"], [t]));
}

// Empowered
{
  const emp = docOf("conditions", "Empowered");
  const a = makeActor("A", { effects: [makeEffect(emp, { statusId: "empowered" })] });
  console.log("Empowered damageSteps:", FX.damageSteps(a, new Set(["strike"])).empowered.length);
}

// Hindered & Immobilized
{
  const hin = docOf("conditions", "Hindered");
  const imm = docOf("conditions", "Immobilized");
  const aH = makeActor("AH", { effects: [makeEffect(hin, { statusId: "hindered" })] });
  const aI = makeActor("AI", { effects: [makeEffect(imm, { statusId: "immobilized" })] });
  console.log("Hindered speed(5):", SP.applySpeedMods(aH, 5), "| Immobilized speed(5):", SP.applySpeedMods(aI, 5));
  console.log("Immobilized push unrolled/below/beat:", MV.heldMoveOutcome({ rolls: false, dc: 14 }).moved, MV.heldMoveOutcome({ rolls: true, total: 13, dc: 14 }).moved, MV.heldMoveOutcome({ rolls: true, total: 14, dc: 14 }).moved);
}

// Quickened 2, Slowed 2, Dazed 2, Staggered, Imperiled, Exhausted 2
{
  const qck = docOf("conditions", "Quickened");
  const slw = docOf("conditions", "Slowed");
  const stg = docOf("conditions", "Staggered");
  const imp = docOf("conditions", "Imperiled");
  const aQ = makeActor("AQ", { effects: [makeEffect(qck, { value: 2, statusId: "quickened" })] });
  const aS = makeActor("AS", { effects: [makeEffect(slw, { value: 2, statusId: "slowed" })] });
  const aStg = makeActor("AStg", { effects: [makeEffect(stg, { statusId: "staggered", x: "reactions" })] });
  const aImp = makeActor("AImp", { effects: [makeEffect(imp, { statusId: "imperiled" })] });
  const aExh = makeActor("AExh", { exhausted: 2 });
  console.log("Quickened 2 apMax/regain:", CB.apMax({ actor: aQ }), CB.apPerTurn({ actor: aQ }));
  console.log("Slowed 2 apMax/regain:", CB.apMax({ actor: aS }), CB.apPerTurn({ actor: aS }));
  console.log("Dazed 2 split(4)/(1):", JSON.stringify(CR.dazeSplit(4, 2)), JSON.stringify(CR.dazeSplit(1, 2)));
  console.log("Staggered reactionsOff:", CR.reactionsOff(aStg));
  console.log("Imperiled doom/slowed:", CF.doomStatus(aImp), CB.slowedOf(aImp));
  console.log("Exhausted 2 mods/speed(5):", sumMods(aExh, ["strike"]), "|", SP.applySpeedMods(aExh, 5, { minus: 2 }));
}

// Lingering (bleed)
{
  const lng = docOf("conditions", "Lingering");
  const fx = makeEffect(lng, { statusId: "bleed", bleed: { dmg: "1d10", sub: "Pi", attrs: ["body", "instinct"], dc: 13 } });
  const b = CR.bleedOf(fx);
  const halved = CN.halveComps([{ total: 7 }, { total: 2 }]).map(c => c.total);
  console.log("Lingering:", b.dmg, b.sub, CR.bleedPool(b.pool, b.attrs), b.dc, "| halve(7,2):", halved.join(","));
}

// Blinded & Half-Blinded
{
  const bld = docOf("conditions", "Blinded");
  const hb = docOf("conditions", "Half-Blinded");
  const mkTok = (id, actor) => ({ id, actor, document: { id, x: 0, y: 0, width: 1, height: 1, disposition: 1, elevation: 0 }, center: { x: 50, y: 50 } });
  const obsB = mkTok("o1", makeActor("ObsB", { effects: [makeEffect(bld, { statusId: "blinded" })] }));
  const obsH = mkTok("o2", makeActor("ObsH", { effects: [makeEffect(hb, { statusId: "half-blinded" })] }));
  const tgt = mkTok("t1", makeActor("Tgt"));
  console.log("Blinded perceive:", SN.perceive(obsB, tgt, { loe: true }).level, "| Half-Blinded perceive:", SN.perceive(obsH, tgt, { loe: true }).level);
}

console.log("=== 2. ACTIVE EFFECTS & ZONES PARITY ===");
{
  const ta = docOf("effects", "Take Aim");
  const a = makeActor("ArcherTA", { effects: [makeEffect(ta)] });
  console.log("Take Aim ranged strike:", sumMods(a, ["ranged", "strike"]), "| ignoreRange:", AU.ignoredBy(a, "rangeBane", new Set(["ranged", "strike"])).length);
  const sa = docOf("effects", "Slip Away (Interact)");
  const saFx = makeEffect(sa);
  console.log("Slip Away grant:", JSON.stringify(saFx.getFlag("twod12", "grants").map(g => ({ spec: g.spec, ap: g.ap, wait: g.wait }))));
  for (const zn of ["Consecrated Ground", "Covering Fire", "Crack the Ground"]) {
    const z = docOf("effects", zn);
    console.log("Zone", zn, "where:", z.system.where, "ends:", FR.zoneEndsSentence(z.system.ends), "inside:", (z.system.zone?.inside ?? []).map(r => r.row).join(","));
  }
}

console.log("=== 3. ACTIVE FEATURES & JUDGE PARITY ===");
{
  const ft = name => { const d = docOf("features", name); return { id: name, name, type: "feature", system: foundry.utils.deepClone(d.system), flags: {}, getFlag() { return undefined; } }; };
  const judgeDoc = docOf("actions", "Judge");
  const judgeItem = { id: "judge", name: "Judge", type: "action", system: foundry.utils.deepClone(judgeDoc.system), flags: {}, getFlag() { return undefined; } };
  const orcCornered = npcDocs.find(a => a.name === "Orc Warrior").items.find(i => i.name === "Cornered");
  const wispDrifting = npcDocs.find(a => a.name === "Grave Wisp").items.find(i => i.name === "Drifting");

  const pal = makeActor("Aveline", { items: [ft("Sworn Blade"), ft("Kindled Wrath"), judgeItem] });
  const arc = makeActor("Sylwen", { items: [ft("Shifting Aim"), ft("Steady Draw"), ft("Thrill of the Kill")] });
  const orcB = makeActor("OrcB", { bloodied: true, items: [orcCornered] });
  const orcH = makeActor("OrcH", { bloodied: false, items: [orcCornered] });

  console.log("Sworn Blade basicLine:", JSON.stringify(AC.mergeBasicStateLines({}, HK.actionLineRules(pal, { system: {}, flags: { twod12: { basic: "basicWeaponAttack" } } }))));
  console.log("Steady Draw extraD(T3 preStrained):", AC.strainedExtraD(HK.actionLineRules(arc, { system: {}, flags: { twod12: { basic: "basicWeaponAttack" } } }), 3, [{ uuid: "t1" }], ["t1"]).length, "| 2dE(T2,esc1):", AC.steadyDice(2, 2, 1, "Steady Draw")[0]?.dice);
  const oldCombat = game.combat;
  game.combat = { started: true, id: "c1", round: 1, turn: 0 };
  const arcMoved = { ...arc, getFlag: (s, k) => (s === "twod12" && k === "moveState" ? { key: "c1:1:0", moved: true } : undefined) };
  // v0.0.750 (stage 5): Shifting Aim and Cornered are rules with a `when`, read by modifierList (strikeHookChipsFor and stateBoonChips are gone)
  const chips = (a, traits, re) => FX.modifierList(a, new Set([...traits, "__action"]), []).filter(m => re.test(m.name) && m.match !== false);
  console.log("Shifting Aim moved:", chips(arcMoved, ["ranged", "strike"], /Shifting Aim/).map(c => `${c.boons}B(field:${c.bb === "field"})`).join(","));
  game.combat = oldCombat;
  console.log("Cornered bloodied/healthy:", chips(orcB, ["body", "__name:shove"], /Cornered/).length, chips(orcH, ["body", "__name:shove"], /Cornered/).length);
  console.log("Drifting hook:", MV.isDrifting(makeActor("Wisp", { items: [wispDrifting] })) ? "drift" : "");
  console.log("Escalation hooks pal/arc:", ST.escHooksOf(pal).map(h => `${ST.hookSite(h)}:${h.source}`).join(","), "|", ST.escHooksOf(arc).map(h => `${ST.hookSite(h)}:${h.source}`).join(","));
  console.log("Judge messages enc/markDown:", AU.messagesFor(pal, "encounter").length, AU.messagesFor(pal, "markDown").map(m => `rx:${!!m.reaction}`).join(","), "(v0.0.633: the markDown one is a Reaction to the moment markedDown)");
}

console.log("=== 4. STACKING & DURATION CLOCKS ===");
console.log("stackValued normal (v0.0.779: each keeps its own; the new 2 for 1 round is not covered by a 1 for 3):", JSON.stringify(FX.stackValued({ type: "rounds", value: 2, rounds: 1 }, [{ type: "rounds", value: 1, remaining: 3 }])));
console.log("stackValued fading higher/lower:", JSON.stringify(FX.stackValued({ type: "fading", value: 2 }, [{ type: "fading", value: 3 }])), JSON.stringify(FX.stackValued({ type: "fading", value: 3 }, [{ type: "fading", value: 2 }])));
const fadingFl = { duration: { until: "fading", rounds: 2 }, value: 2, remaining: 2, anchorSlot: 15, appliedRound: 1, appliedTurn: 0, baseName: "Vulnerable" };
const step = FX.durationStep(fadingFl, { id: "c1", initiative: 15, lastOfSlot: true, shared: false }, { round: 2, turn: 0 }, {});
const rem = FX.leftAfterTick(fadingFl);
console.log("fading durationStep:", step, "| rem:", rem, "| tickUpdate:", JSON.stringify(FX.tickUpdate(fadingFl, rem, 2, "Vulnerable")));
