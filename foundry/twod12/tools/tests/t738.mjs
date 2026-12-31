// Run with: node tools/tests/run.mjs t738 (build the packs first). The table of every reader: SWEEP=table node tools/tests/t738.mjs [name]
// v0.1.3 (Effects review H10, M7, M3a, H6, H18, R15, R18): "accepted, but does nothing" is over. Every term of the vocabulary (facts.mjs REGISTRY: one
// value for each fact, the three comparisons with 2, and the `not` of each) is written on a rule of each type and moment, on a trigger, an ending, an
// area's row and a Chain's stop, and the real reader is run in five worlds (2 of everything, none of it, 3 with a Critical, 3 far away, a roll against
// oneself). (1) What the check accepts, the reader can meet, or it is in LEFT with its reason. (2) What the check refuses (fxrules.mjs readersOf), the
// reader never meets: no false alarm. A new fact, a new reader or a reader told more of what happens is a line here and in readersOf.
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
import { check, done } from "./checklist/_kit.mjs";

const VALUES = { trait: ["spell"], path: ["fire"], school: ["evocation"], affinity: ["fire"], mark: ["marked"], frequency: ["round"], property: ["light"], pool: ["vitality"], subtype: ["fire"], attribute: ["body"], skill: ["stealth"], armor: ["heavy"], material: ["mail"], condition: ["prone", "any"] };
const OPEN = { "action:name": "hb-act", "action:via": "hb-card", "action:stretch": "1", "self:tag": "undead", "target:tag": "undead", "user:tag": "undead" };
function terms(X) {
  const out = [];
  for (const f of X.REGISTRY.values()) {
    if (f.type === "number") { for (const op of ["atLeast", "atMost", "equals"]) out.push({ [op]: [f.key, 2] }); continue; }
    if (f.values === null) { out.push(f.key); continue; }
    const vals = f.values === "roles" ? f.only ?? X.ROLES : f.values === "closed" ? f.closed : f.values === "open" ? [OPEN[f.key] ?? "hb-flow"] : [...VALUES[f.values] ?? [], ...(f.any && f.values !== "condition" ? ["any"] : [])];
    if (!vals.length) throw new Error(`the sweep has no value for ${f.key} (${f.values})`);
    for (const v of vals) out.push(`${f.key}:${v}`);
    if (f.numeric) for (const op of ["atLeast", "atMost", "equals"]) out.push({ [op]: [`${f.key}:${f.values === "affinity" ? "fire" : "dazed"}`, 2] });
  }
  return out.flatMap(t => [t, { not: t }]);
}

async function sweeper() {
  const H = await homebrew(), { K, R, E } = H; await winKit();
  const X = await K.mod("facts"), G = await K.mod("escalation"), Q = await K.mod("rulequery"), A = await K.mod("actions");
  (await K.mod("mapfacts")).registerMapFacts();
  const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
  (await K.mod("pickwindow")).PickWindow.prototype.render = function () { queueMicrotask(() => { this.done = true; this.o.resolve(this.o.options?.[0]?.k ?? true); }); return this; };   // a question on the way: its first answer
  let W = { n: 2 };   // the world in hand: what the map answers
  G.setSeenGate(() => W.n > 0); Q.setOutpacedReader(() => W.n > 0); G.setGroundGate(() => W.n > 0); G.setMapGate("engaged", () => W.n > 0); G.setMapGate("flanks", (a, b) => a !== b && W.n > 0);
  const until = R.normEnds({ duration: { until: "endOfEncounter" } }), F = "twod12";
  const ae = (name, x = {}, o = {}) => ({ name, img: "x.svg", ...o, flags: { [F]: { ends: until, rules: [], ...x } } });
  /** Everything a fact asks of a creature: n of it, or none of it. */
  const state = async (a, n) => {
    const t = `${game.combat.id}:${game.combat.round}:${game.combat.turn}`;
    await a.update({ "system.useEscalation": true, "system.escalation": n, "system.magic.paths.fire": n, "system.surge": 9, "system.tags": n ? ["undead"] : [], "system.senses.hearing": n ? 10 : 0 });
    for (const i of a.itemTypes.armor ?? []) i.system.worn = false;
    H.own(a, "armor", "HB Mail", { ...structuredClone(mail.system), category: n ? "heavy" : "light", material: n ? "mail" : "cloth", worn: true });
    const fx = n ? [ae("HB Flow"), ae("Prone", { source: { isCondition: true } }, { statuses: ["prone"] }), ae(`Dazed ${n}`, { value: n, source: { isCondition: true } }, { statuses: ["dazed"] }), ae("HB Fireproof", { rules: [{ id: "r", ruleType: "stats", stat: "resistance", subtype: "Fi", amount: 1 }] })] : [];
    if (fx.length) await a.createEmbeddedDocuments("ActiveEffect", fx);
    if (n) await K.hurt(a, n === 3 ? "strained" : "bloodied");   // both is Down
    await a.update({ "system.guard": n });
    await a.setFlag(F, "moveState", { key: n ? t : "", moved: n > 0, left: n > 0 });
    a.prepare();
  };
  const mail = K.item("Hauberk", "weapons");
  /** b: who has the rules ("me": a PC; "foe"). Returns { me, foe, third, bearer, other, c }. */
  const scene = async (w, { bearer = "me", all = false } = {}) => {
    W = w; for (const e of [...game.user.targets]) e.setTarget(false);
    const me = K.actor("Kaela (level 1)"), foe = K.actor("Orc Warrior"), third = K.actor("Orc Warrior"), s = { me, foe, third };
    for (const a of [me, foe]) for (const i of [...a.items]) if (["feature", "talent", "folk", "armor", "gear"].includes(i.type) && i.system.rules?.length) i.system.rules = [];
    K.stage([me, 0, 0], [foe, w.n || 1, 0], [third, 0, 5]);
    s.c = await fight(K, [me, foe, third]); s.bearer = s[bearer]; s.other = bearer === "me" ? foe : me;
    if (!w.n) { s.c.turn = 2; foe.token.disposition = me.token.disposition; }   // none of it: nobody's turn, and the other one is an ally
    else if (bearer === "foe") s.c.turn = 1;
    for (const a of [me, foe]) await state(a, w.n);
    await state(third, all ? w.n : 0);
    if (w.n) for (const [a, b] of [[me, foe], [foe, me]]) (a.flags[F] ??= {}).quarry = { uuid: b.token.uuid, name: b.name, kind: "" };   // as written: no ring drawn
    if (w.n) for (const a of [me, foe]) await a.createEmbeddedDocuments("ActiveEffect", [me, foe].map(g => ae("HB Hex", { source: { negative: true }, cause: { originUuid: g.uuid, actionName: "HB Act", tier: 2, ap: 2, traits: ["spell"] } }, { origin: g.uuid })));   // v0.1.40: X:negative-effect:spell, from each of them
    if (w.n) for (const a of [me, foe, third]) (a.flags[F] ??= {}).hurtBy = { by: [me, foe, third].map(x => ({ uuid: x.uuid, at: `${s.c.id}:${s.c.round}:${s.c.turn}` })) };
    for (const x of s.c.combatants) await x.setFlag(F, "ap", 9);
    s.from = !w.n ? third : w.n === 3 && !w.far ? s.bearer : s.other;
    return s;
  };
  /** One Effect for each rule ("HB#0", "HB#1"...), from s.from and aimed at it, put on by an Action of n AP on its Tier n. */
  const rulesOn = async (s, rules, w, x = {}) => {
    const cause = { originUuid: s.from.uuid, actionName: "HB Act", tier: w.n || 1, ap: w.n || 1, traits: w.n ? ["spell", "__path:fire", "__school:evocation"] : ["strike"] };
    await s.bearer.createEmbeddedDocuments("ActiveEffect", rules.map((r, i) => ae(`HB#${i}#`, { rules: Array.isArray(r) ? r : [r], cause, aimUuid: s.from.uuid, source: { negative: false }, ...(w.n ? { value: w.n } : {}), ...x }, { origin: s.from.uuid })));
  };
  /** The rules (by number) for which ask() says yes when each is the only one on. */
  const oneByOne = async (s, n, ask) => {
    const mine = [...s.bearer.effects].filter(e => /^HB#/.test(e.name)), out = new Set();
    for (const e of mine) e.disabled = true;
    for (const e of mine) { e.disabled = false; if (await ask(s, n)) for (const i of nums(e.name)) out.add(i); e.disabled = true; }
    for (const e of mine) e.disabled = false;
    return out;
  };
  const nums = v => new Set([...String(typeof v === "string" ? v : JSON.stringify(v ?? "")).matchAll(/HB#(\d+)#/g)].map(m => Number(m[1])));
  return { H, K, R, E, X, Q, A, G, scene, rulesOn, nums, ae, oneByOne };
}

const S = await sweeper(), { H, K, R, X, Q, A, oneByOne } = S, J = JSON.stringify, nums = S.nums;
const T = terms(X), only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const mod = K.mod, [I, RS, AU, B, HK, D, SP, US, CR, ST, EC, TR, CD, BL] = await Promise.all(["inline", "rollsource", "automation", "bonus", "hooks", "defense", "speedmods", "usage", "condrules", "states", "effectcopy", "triggers", "ccdamage", "flanking"].map(mod)), E = S.E, SV = await mod("split"), ON = await mod("once");
const dmg = (dice, subtype) => [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype }], V = (ap, d) => [{ ap, t1: d, t2: d, t3: d }];
const base = { targets: "One creature", vs: "armor", distance: "6" };
/** The Actions of the user: a Fire spell (2 AP, or 3), a Light weapon's Strike with Body (1 AP). */
const acts = (s, n) => {
  const u = s.me; for (const w of u.itemTypes.weapon) w.system.wielded = false;
  const spell = H.own(u, "action", "HB Act", { ...base, traits: ["power", "ranged", "spell"], ranks: `Fire ${s.w?.far ? 1 : n || 1} • Evocation 1`, frequency: "round", versions: V(n || 1, dmg("4", "Fi")) });
  const dirk = H.own(u, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
  const cut = H.own(u, "action", "HB Cut", { ...base, traits: ["body", "melee", "strike", "weapon"], distance: "Weapon", frequency: "atwill", versions: V(1, dmg("4", "Pi")) });
  const step = H.own(u, "action", "HB Step", { ...base, targets: "You", vs: "", distance: "", traits: ["move"], frequency: "atwill", versions: [{ ap: 2, noTiers: true, effects: "x" }] });
  const parry = H.own(u, "action", "HB Parry", { ...base, traits: ["body", "light"], frequency: "atwill", reaction: true, versions: V(1, []) });
  return { spell, dirk, cut, step, parry, via: SV.viaView(spell, "HB Card") };
};
const useAt = async (s, item, tier, opts = {}, to = s.foe) => { aim(s.me, to); s.c.combatants.contents.forEach(x => { (x.flags.twod12 ??= {}).ap = 9; }); const r = await K.useWin(s.me, item, w => { w.st.forceTier = tier; K.press(w, K.rollButtons(w)[0]); }, opts); await pause(5); return r; };
const cardOf = r => r.msgs.find(m => m.flags.twod12?.action) ;
const plays = n => (n ? [["spell", n === 3 ? 4 : 2, { via: "HB Card", rdState: { overcast: { school: [], path: ["path:0"] } } }]] : [["cut", 1, {}]]);
const cells = [];
/** name; make(when): the rule; worlds: [{ n, bearer, run }]: run(s, n) uses the real reader and says the rules that held, a Set for each time it read them. */
const cell = (name, make, worlds, o = {}) => cells.push({ name, make, worlds, base0: o.base ?? [], host: o.host ?? "effect", ...o });
const W3 = (run, o = {}) => [{ n: 2 }, { n: 0 }, { n: 3 }, { n: 3, far: true }, { n: 2, own: true }].map(w => ({ ...w, run, ...o, ...(w.own ? { bearer: "me" } : {}) }));   // own: the bearer rolls against itself
const rule = (ruleType, x) => when => ({ id: "r1", ruleType, ...x, ...(when?.length ? { when } : {}) });
/* ---- a roll: the ledger of the roll (its Boons), of a Save, of a Check */
const roll = (x, whose) => rule("rolls", { whoseRolls: whose, ...x });
const boonsOf = m => { const rd = m.flags.twod12.rd; return nums([rd.shared, ...rd.creatures].flatMap(x => [...x.boons, ...(x.banes ?? [])]).map(b => b.name)); };
const saveOf = (a, n) => nums(I.saveStartMods(a, { attr: n ? "body" : "mind", traits: [] }, {}, new Set(n ? ["spell", "__path:fire", "__school:evocation"] : ["strike"])).fx.filter(m => m.match).map(m => m.name));
const checkOf = (a, n, at = []) => { const cfg = { attr: n ? "body" : "mind", skill: n ? "stealth" : "", dcTargets: at.length > 0 }; return nums(E.modifierList(a, new Set([...RS.chipTraits("Check", cfg, cfg.attr), ...(n ? ["__skill:stealth"] : [])]), I.chipRollTargets(cfg, at), null).filter(m => m.match).map(m => m.name)); };
const rolled = (read, extra = null) => async (s, n) => { const a = acts(s, n), out = []; for (const [k, tier, o] of plays(n)) { const m = cardOf(await useAt(s, a[k], tier, o, s.aimed = s.own && k === "spell" ? s.me : s.foe)); await again(s); out.push(await read(m, s, n)); } if (extra) out.push(...await extra(s, n)); return out; };
const again = async s => { for (const a of [s.me, s.foe]) if (s.w.n) await a.setFlag("twod12", "moveState", { key: `${s.c.id}:${s.c.round}:${s.c.turn}`, moved: true, left: true }); };
const setOf = m => new Set(m.flags.twod12.action.igTraits), at = (s, m) => ({ target: s.aimed, targets: [s.aimed], tier: Number(m.flags.twod12.action.tier ?? m.flags.twod12.action.results?.[0]?.tier) || null, ap: m.flags.twod12.action.ap, crit: !!m.flags.twod12.action.crit });
const them = { bearer: "foe" };
cell("rolls: Boons", roll({ boonsAndBanes: { boons: 1 } }, "theirs"), W3(rolled(boonsOf, (s, n) => [saveOf(s.me, n), checkOf(s.me, n)])));
cell("rolls against them: Boons", roll({ boonsAndBanes: { boons: 1 } }, "againstThem"), W3(rolled(boonsOf, (s, n) => [checkOf(s.me, n, [s.bearer])]), them));
// the Saves against its own [Save] Action (v0.1.37): asked once, as the Action is used
cell("rolls: Saves against their Actions", roll({ boonsAndBanes: { banes: 1 } }, "savesAgainstThem"), W3((s, n) => { const a = acts(s, n); return (n ? [a.spell, a.via, a.step] : [a.cut, a.parry]).map(it => { const src = RS.rollSource(s.me.system, it.system); return nums(E.savesAgainst(s.me, RS.rollTraits([...it.system.traits, ...Q.itemIdMarks(it), ...(n ? ["__stretch:1"] : [])], src, X.actionSlugOf(it)), { ap: n || 1, targets: [s.own ? s.me : s.foe] }).map(m => m.name)); }); }));
cell("rolls: Empowered", roll({ empowered: { amount: 1 } }, "theirs"), W3(rolled((m, s) => nums(E.damageSteps(s.me, setOf(m), s.aimed, { targets: [s.aimed], ap: m.flags.twod12.action.ap }).empowered.map(x => x.name)))));
cell("rolls: extra damage", roll({ extraDamage: [{ dice: "1", pool: "B", tiers: [1, 2, 3] }] }, "theirs"), W3(rolled(m => nums((m.flags.twod12.action.bonuses ?? []).map(b => b.effect)))));
cell("rolls against them: extra damage", roll({ extraDamage: [{ dice: "1", pool: "B", tiers: [1, 2, 3] }] }, "againstThem"), W3(rolled(m => nums((m.flags.twod12.action.bonuses ?? []).map(b => b.effect))), them));
cell("rolls: less damage", roll({ lessDamage: { dice: "1" } }, "theirs"), W3(rolled(async m => { await A.rollDamage(m); return nums(game.messages.get(m.id).flags.twod12.ccDmg.groups.flatMap(g => g.riders)); })));
cell("rolls: ignores Guard", roll({ ignoresGuard: 1 }, "theirs"), W3(rolled((m, s, n) => oneByOne(s, n, () => B.guardIgnoredBy(s.me, setOf(m), s.aimed, at(s, m))))));
cell("rolls: ignores Cover", roll({ ignores: { lowCover: true } }, "theirs"), W3(rolled((m, s) => nums(AU.coverIgnored(s.me, "low", setOf(m), null, m.flags.twod12.action.name ?? "", s.aimed)))));
cell("rolls: ignores a Bane", roll({ ignores: { rangeBanes: "one" } }, "theirs"), W3(rolled((m, s) => nums([...AU.ignoredBy(s.me, "rangeBane", setOf(m), s.aimed)]))));
cell("rolls: ignores a condition", roll({ ignores: { conditions: ["daunted"] } }, "theirs"), W3(rolled((m, s) => nums([...AU.ignoredBy(s.me, "daunted", setOf(m), [s.aimed], { ap: m.flags.twod12.action.ap })]), (s, n) => [nums([...AU.ignoredBy(s.me, "daunted", new Set([n ? "body" : "mind", "__save"]), [], { ap: null })]), nums([...AU.ignoredBy(s.me, "daunted", new Set([n ? "body" : "mind", "__check", ...(n ? ["__skill:stealth"] : [])]), [], { ap: null })])])));
cell("rolls: raises its Cover", roll({ raisesOwnCover: true }, "theirs"), W3(s => [nums([...AU.ignoredBy(s.me, "coverHigher", new Set())])]));
cell("rolls: flanks with any ally", roll({ flanksWithAnyAlly: true }, "theirs"), W3(rolled((m, s, n) => oneByOne(s, n, () => BL.flanksWithAny(s.me, setOf(m), s.aimed)))));
cell("rolls: a note", roll({ showsNote: { title: "x", text: "y" } }, "theirs"), W3(s => ["body", "mind"].map(k => nums(E.notesFor(s.me, k).map(x => x.name)))), { base: ["roll:attribute:body"] });
cell("rolls against them: ignores Cover", roll({ ignores: { oneCoverLevel: true } }, "againstThem"), W3(rolled((m, s) => nums(AU.coverLoweredOn(s.aimed, s.me, setOf(m)))), them));

/* ---- the numbers: a Defense at a roll (computeDC), Steadiness, the Speed of an Action, the others */
const stat = x => rule("stats", x), R1 = v => (v ? new Set([0]) : new Set());
const each = (s, n, ask) => oneByOne(s, n, ask), both = async (s, n, ask) => { const a = acts(s, n), out = []; for (const it of n ? [a.via, a.step, a.parry] : [a.cut]) out.push(await each(s, n, () => ask(it, s, n))); return out; };
cell("stats: a Defense", stat({ stat: "defense", defense: "armor", amount: 1, countsAs: "increase" }), W3((s, n) => { const a = acts(s, n); return [a.via, a.cut, a.parry].map(it => nums(D.computeDC(it, s.bearer, "", { kind: "weapon", mod: 1 }, s.me).effects)); }, them));
cell("stats: Steadiness", stat({ stat: "defense", defense: "steadiness", amount: 1, countsAs: "increase" }), W3(s => [nums(D.steadinessOf(s.bearer, { user: s.me }).parts)], them));
cell("stats: Speed", stat({ stat: "speed", amount: 9, countsAs: "increase" }), W3(async (s, n) => { const a = acts(s, n); const MV = await mod("move"); return Promise.all([a.spell, a.cut, a.step, a.parry].map(it => each(s, n, () => MV.moveDistance(I.stampChip("Move", I.parseInline("Move", "advance|distance:speed"), it), s.me) > 5))); }));
cell("stats: Size Rank", stat({ stat: "sizeRank", amount: 1 }), W3((s, n) => { const a = acts(s, n); return Promise.all([a.via, a.cut, a.parry].map(it => each(s, n, () => Q.sizeRankAgainst(s.bearer, s.me, [...it.system.traits], { item: it }) !== Number(s.bearer.system.size ?? 3)))); }, them));
const RANKS = (await mod("config")).parseSpellRanks("Fire 2 • Evocation 2");
cell("stats: Overcast Rank", stat({ stat: "overcastRank", amount: 1 }), W3((s, n) => both(s, n, it => J(Q.overcastRanks(s.me, it, RANKS)) !== J(RANKS))));
cell("stats: Uses of a Frequency", stat({ stat: "frequencyUses", frequency: "round" }), W3((s, n) => both(s, n, it => US.freqMoreOf(s.me, it).size > 0)));
const srcs = (s, n) => (n ? [{ originUuid: s.me.uuid, traits: ["spell", "__path:fire", "__school:evocation"], tier: n, pools: ["B"], subtypes: ["Fi"] }, { originUuid: s.foe.uuid, traits: [], tier: 1, pools: ["B"], subtypes: ["Fi"] }] : [{ originUuid: s.me.uuid, traits: ["strike"], tier: 1, pools: ["M"], subtypes: ["Pi"] }]).map(x => CD.damageSrc(x, x.pools.map((p, i) => ({ total: 3, pool: p, sub: x.subtypes[i] })))).map((x, i) => x);
cell("stats: a Resistance", stat({ stat: "resistance", subtype: "Co", amount: 1 }), W3((s, n) => srcs(s, n).map(x => nums(Q.resistRulesFor(s.bearer, x).map(y => y.effect.name))), them));
/* ---- the bearer alone: every one of these is read through rulequery.mjs rulesOfType */
const alone = type => s => [nums(Q.rulesOfType(s.me, type).map(x => x.effect.name))];
cell("stats: the sheet's numbers", stat({ stat: "rally", amount: 1 }), W3(alone("stats")));
cell("stats: Surge at an encounter's start", stat({ stat: "surgeStart", amount: 1 }), W3(s => [nums(HK.startSurgeOf(s.me, 5).why)]));
cell("senses", rule("senses", { givesSense: { name: "x", range: 5 } }), W3(alone("senses")));
cell("limits: a movement, a Reaction", rule("limits", { cantWillinglyMove: true }), W3(alone("limits")));
cell("Auras", rule("aura", { size: "3", inside: [{ row: "difficultTerrain" }] }), W3(alone("aura")));
cell("behaviors", rule("coreBehavior", { behavior: "lowPosture" }), W3(alone("coreBehavior")));
cell("actionPoints: more or fewer", rule("actionPoints", { how: "moreAtTurnStart", amount: 1 }), W3(alone("actionPoints")));
cell("actionPoints: lost now", rule("actionPoints", { how: "losesNow", amount: 1 }), W3(alone("actionPoints")));
/* ---- what an Action does or costs */
const change = x => rule("changesAction", x);
cell("changesAction: apCost", change({ what: "apCost", toAp: 0 }), W3((s, n) => both(s, n, it => HK.effectiveAp(s.me, it, it.system.versions[0]) === 0)));
cell("changesAction: surgeCost", change({ what: "surgeCost", amount: 1 }), W3((s, n) => { const a = acts(s, n); return [a.via, a.cut, a.step, a.parry].map(it => nums(HK.effectiveSurge(s.me, it, it.system.versions[0], {}).changes)); }));
cell("changesAction: rollChoice", change({ what: "rollChoice", modifier: "signature" }), W3((s, n) => both(s, n, it => HK.rollChoicesFor(s.me, it).length)));
cell("changesAction: rollChoice of a Defense", change({ what: "rollChoice", defense: "instinct" }), W3((s, n) => both(s, n, it => HK.rollAgainstFor(s.me, it, [s.own ? s.me : s.foe]).length)));
cell("changesAction: useOption", change({ what: "useOption", options: ["unfailing"], oncePer: "rest" }), W3((s, n) => both(s, n, it => !!HK.useOptionFor(s.me, it))));
cell("changesAction: distance", change({ what: "distance", plus: 1 }), W3((s, n) => both(s, n, it => HK.actionChangesFor(s.me, it).distance.length)));
cell("changesAction: traits", change({ what: "traits", gains: ["fear"] }), W3((s, n) => both(s, n, it => HK.actionChangesFor(s.me, it).traits.length)));
cell("changesAction: chargeLine", change({ what: "chargeLine", minSquares: 2 }), W3((s, n) => both(s, n, it => HK.chargeLineFor(s.me, it).min)));
cell("changesAction: toll", change({ what: "toll", dice: "1d6", orSquares: 1 }), W3((s, n) => Promise.all(["advance", "charge", "safeMovement"].map(k => each(s, n, () => !!HK.tollFor(s.me, { traits: k === "safeMovement" ? [] : ["move"], basicKey: k }))))));
cell("changesAction: evadeSquares", change({ what: "evadeSquares", squares: 1 }), W3((s, n) => [each(s, n, () => HK.evadeBonus(s.me) > 0)]));
cell("changesAction: actionText", change({ what: "actionText", effectsText: "x" }), W3((s, n) => { const a = acts(s, n); return [a.via, a.cut, a.step, a.parry].map(it => nums(A.talentModsFor(s.me, it).map(x => x.talent))); }));
cell("changesAction: actionLine", change({ what: "actionLine", cardLine: "strainedBefore", extraDice: 1, extraDiceTier: 2 }), W3((s, n) => { const a = acts(s, n); return [[a.via, null], [a.cut, a.dirk], [a.step, null], [a.parry, null]].map(([it, w]) => nums(HK.actionLineRules(s.me, it, w).map(x => x.item.name))); }));
/* ---- limits about an Action */
cell("limits: blocks Actions", rule("limits", { blocksActions: true }), W3((s, n) => { const a = acts(s, n); return Promise.all([[a.via, null], [a.cut, a.dirk], [a.step, null], [a.parry, null]].map(([it, w]) => each(s, n, () => !!CR.useBlockedWhy(s.me, { item: it, weapon: w, version: it.system.versions[0] })))); }));
cell("limits: Difficult Terrain", rule("limits", { ignoresDifficultTerrain: true }), W3(async (s, n) => { const a = acts(s, n), MV = await mod("move"); return [nums(Q.rulesOfType(s.me, "limits").filter(x => !X.termClass || !(x.rule.when ?? []).some(t => X.termClass(t) !== "now")).map(x => x.effect.name)), ...await Promise.all([a.via, a.cut, a.step, a.parry].map(it => each(s, n, () => !!MV.actionTerrain(s.me, X.actionSlugOf(it), it))))]; }));
/* ---- inside an area, a Chain, an Area of an Action */
const row = x => rule("aura", x), standIn = s => [s.me, s.foe, s.third].map(a => a);
const Cause = (s, n) => ({ actionName: "HB Act", tier: n || 1, ap: n || 1, traits: n ? ["spell", "__path:fire", "__school:evocation"] : ["strike"], ...(n ? { value: n } : {}) });
const placed = (name, mk) => cells.push({ name, base0: [], host: "zone", issues: when => R.itemIssues({ zone: { size: 3, inside: [{ row: "difficultTerrain", ...(when.length ? { when } : {}) }] } }, { host: "effect" }), rows: true, worlds: W3((s, n) => mk(s, n)) });
placed("a row of a Zone or an Aura", (s, n) => [s.foe, s.me].map(a => new Set(s.terms.flatMap((t, i) => (Q.areaTargetFits([t], a, Cause(s, n), s.from.uuid) ? [i] : [])))));
cells.push({ name: "an Action's Area", base0: [], issues: when => R.itemIssues({ area: "x", areaCfg: { ...(when.length ? { when } : {}) } }, { host: "action" }), rows: true, worlds: W3(s => [s.foe, s.me].map(a => new Set(s.terms.flatMap((t, i) => (Q.areaTargetFits([t], a, null, s.me.uuid) ? [i] : []))))) });
/* ---- moments */
const mom = x => rule("atMoment", x), GOT = { uuid: "HB.fx", name: "HB Got" };
const FX = new Map(), old = globalThis.fromUuid, oldS = globalThis.fromUuidSync, fxItem = i => FX.get(i) ?? FX.set(i, H.effect(`HB#${i}#`, [])).get(i);
globalThis.fromUuidSync = u => (/^HB\.fx\.\d+$/.test(u) ? fxItem(Number(u.slice(6))) : oldS(u)); globalThis.fromUuid = async u => (/^HB\.fx\.\d+$/.test(u) ? fxItem(Number(u.slice(6))) : old(u));
const fxFor = (r, i) => { for (const k of ["effect", "orEffect"]) if (r[k]) r[k] = { uuid: `HB.fx.${i}`, name: `HB#${i}#` }; if (r.message) r.message.text = `HB#${i}#`; return r; };
const gives = (moment, x = {}) => mom({ moment, does: "givesEffect", effect: GOT, ...x });
const got = async (s, run) => { const a = s.bearer, before = new Set([...a.effects].map(e => e.id)); await run(); const now = [...a.effects].filter(e => !before.has(e.id)); const out = nums(now.map(e => e.name)); await a.deleteEmbeddedDocuments("ActiveEffect", now.map(e => e.id)); return out; };
const M0 = { fix: fxFor }, MS = { ...M0, base: ["user:is:self"] };
cell("atMoment: turnStart givesEffect", gives("turnStart"), W3(async s => [await got(s, () => AU.applyTurnStartEffects(s.me))]), MS);
cell("atMoment: turnStart postsMessage", mom({ moment: "turnStart", does: "postsMessage", message: { text: "x" } }), W3(s => [nums(AU.messagesFor(s.me, "turn").map(x => x.source))]), MS);
cell("atMoment: turnEnd damage", mom({ moment: "turnEnd", does: "damage", dice: "1", pool: "B" }), W3(s => [nums(CR.turnEndDamageOf(s.me, [...s.me.effects]).map(x => x.effect.name))]), MS);
cell("atMoment: encounterStart givesEffect", gives("encounterStart"), W3(async s => [await got(s, () => AU.applyEncounterStartEffects(s.me))]), M0);
cell("atMoment: encounterStart postsMessage", mom({ moment: "encounterStart", does: "postsMessage", message: { text: "x" } }), W3(s => [nums(AU.messagesFor(s.me, "encounter").map(x => x.source))]), M0);
const hurts = (s, n) => (n ? [{ from: { traits: ["spell", "__path:fire", "__school:evocation"], strike: false, tier: n }, comps: [{ pool: "B", sub: "Fi", total: 3 }] }] : [{ from: { traits: ["strike"], strike: true, tier: 1, direct: false }, comps: [{ pool: "M", sub: "Pi", total: 3 }] }]);
const MM = await mod("moment");
const dealt = (who, whom) => (s, n) => hurts(s, n).flatMap(h => whom(s).map(t => nums(TR.matchingTriggers(who(s), t, h.comps, { from: MM.damageSource(h.from) }).map(x => x.source))));
cell("atMoment: damage givesEffect (it deals)", gives("damage"), W3(dealt(s => s.me, s => [s.foe, s.third]), { all: true }), { ...M0, base: ["user:is:self"] });
cell("atMoment: damage givesEffect (it takes)", gives("damage"), W3((s, n) => [...dealt(q => q.foe, q => [q.me])(s, n), ...dealt(q => q.third, q => [q.me])(s, n)], { all: true }), { ...M0, base: ["target:is:self"] });
const become = n => new Set(n ? ["bloodied", "strained", "down"] : []);
// v0.1.8: the one reader of a state change: each creature's, the bearer's own too; hurt: who damaged it
const states = does => W3((s, n) => [s.foe, s.third, s.me].flatMap(a => (n === 3 ? [["Down"]] : n ? [["Bloodied", "Strained"], ["Down"]] : [["Strained"], ["Bloodied"]]).map(words => {
  (a.flags.twod12 ??= {}).hurtBy = { by: n ? [{ uuid: s.me.uuid, at: ON.onceNow("round", s.c) }] : [] };
  const out = nums(ST.stateHits(a, words, s.c).filter(x => x.bearer === s.me && x.does === does).map(x => x.effect.name)); delete a.flags.twod12.hurtBy; return out; })), { all: true });
for (const [does, x] of Object.entries({ raisesEscalation: {}, givesEffect: { effect: GOT }, postsMessage: { message: { text: "x" } }, offersAction: { action: { uuid: "HB.act", name: "HB Act" } } })) cell(`atMoment: stateChange ${does}`, mom({ moment: "stateChange", does, ...x }), states(does), does === "raisesEscalation" ? {} : M0);
for (const [m, w, b] of [["turnStart", "turn", ["user:is:self"]], ["encounterStart", "encounter", []]]) cell(`atMoment: ${m} offersAction`, mom({ moment: m, does: "offersAction", action: { uuid: "HB.act", name: "HB Act" } }), W3(s => [nums(AU.messagesFor(s.me, w).map(x => x.source))]), { base: b });
const usedAll = (s, n) => { const a = acts(s, n); return n ? [[a.spell, {}], [a.step, {}], [a.parry, { asReaction: true }]] : [[a.cut, {}]]; };
cell("atMoment: actionUse givesEffect", gives("actionUse"), W3(async (s, n) => { const out = []; for (const [it, o] of usedAll(s, n)) out.push(await got(s, () => useAt(s, it, n || 1, { via: n ? "HB Card" : "", ...o }, s.own && it.name === "HB Act" ? s.me : s.foe))); if (n) out.push(nums(AU.afterUseRules(s.me, acts(s, n).spell, "givesEffect", { released: true, overcast: true, paid: n }).map(x => x.effect.name))); return out; }), MS);
cell("atMoment: actionUse damage", mom({ moment: "actionUse", does: "damage", dice: "1", pool: "B" }), W3(async (s, n) => { const out = []; for (const [it, o] of usedAll(s, n)) { const r = await useAt(s, it, n || 1, { via: n ? "HB Card" : "", ...o }, s.own && it.name === "HB Act" ? s.me : s.foe); out.push(nums(JSON.stringify(r.msgs.filter(m => m.flags?.twod12?.ccDmg && !m.flags.twod12.action).map(m => m.flags.twod12.ccDmg)))); } if (n) out.push(nums(AU.afterUseRules(s.me, acts(s, n).spell, "damage", { released: true, overcast: true, paid: n }).map(x => x.effect.name))); return out; }), MS);
cell("atMoment: actionRoll givesEffect", gives("actionRoll"), W3(async (s, n) => { const a = acts(s, n), out = []; for (const [k, t, o] of plays(n)) out.push(await got(s, () => useAt(s, a[k], t, o, s.own && k === "spell" ? s.me : s.foe))); return out; }), { ...M0, base: ["user:is:self"] });
// v0.1.35: the bearer's own use and roll; the enemies it damaged or affected are known here alone
cell("atMoment: actionUse raisesEscalation", mom({ moment: "actionUse", does: "raisesEscalation" }), W3((s, n) => usedAll(s, n).map(([it, o]) => nums(AU.afterUseRules(s.me, n ? Object.assign(Object.create(it), { viaAction: "HB Card" }) : it, "raisesEscalation", { released: n > 0, moved: n > 0, overcast: n > 0, damagedEnemies: n, affectedEnemies: n, paid: n, reaction: !!o.asReaction, weapon: n ? null : acts(s, n).dirk, on: A.partiesOf ? A.partiesOf(s.me, [], [s.own ? s.me : s.foe]) : [{ actor: s.own ? s.me : s.foe, uuid: (s.own ? s.me : s.foe).uuid, ...(ST.seenBy(s.me, s.own ? s.me : s.foe) ?? {}) }] }).map(x => x.effect.name)))), { base: ["user:is:self"] });
cell("atMoment: actionRoll raisesEscalation (its own roll)", mom({ moment: "actionRoll", does: "raisesEscalation" }), W3((s, n) => { const a = acts(s, n), it = n ? Object.assign(Object.create(a.spell), { viaAction: "HB Card" }) : a.cut, on = s.own && n ? s.me : s.foe; return [nums(AU.ownRollRaises(s.me, it, [{ actor: on, ...(ST.seenBy(s.me, on) ?? {}), tier: n === 3 ? 3 : n || 1, crit: n === 3 }], { traits: RS.rollTraits(it.system.traits, RS.rollSource(s.me.system, it.system), X.actionSlugOf(it)), released: n > 0, moved: n > 0, paid: n, weapon: n ? null : a.dirk }).map(x => x.effect.name))]; }), { base: ["user:is:self"] });
cell("atMoment: actionRoll raisesEscalation", mom({ moment: "actionRoll", does: "raisesEscalation" }), W3((s, n) => { const a = acts(s, n), it = n ? a.spell : a.cut, RSrc = RS.rollSource(s.me.system, it.system); return [[it, n === 3 ? 4 : n ? 2 : 1]].map(([i, t]) => nums(A.escalationAtRoll(s.foe, s.c, { user: s.me, ...(ST.seenBy(s.foe, s.me) ?? {}), tier: Math.min(3, t), crit: t === 4, use: { item: n ? Object.assign(Object.create(i), { viaAction: "HB Card" }) : i, traits: RS.rollTraits(i.system.traits, RSrc, X.actionSlugOf(i)), ap: i.system.versions[0].ap, weapon: n ? null : a.dirk, reaction: false, released: n > 0, moved: n > 0 } }).map(x => x.effect.name))); }, them));
/** An Effect as it is applied: a Condition (Prone; Dazed, with its value), or one with no Condition. */
const gain = (name, n) => E.gainView({ name, type: "effect", system: { isCondition: ["Prone", "Dazed"].includes(name), hasValue: name === "Dazed", rules: [] }, uuid: "x", getFlag: () => null, flags: {} }, { value: name === "Dazed" ? n || 1 : undefined, duration: { until: "rounds", rounds: n || 1 } }, {});
const GAINS = n => (n ? ["Dazed", "Prone", "HB Flow"] : ["HB Else"]).map(k => gain(k, n));
cell("atMoment: effectGain copiesApplied", mom({ moment: "effectGain", does: "copiesApplied" }), W3((s, n) => [s.foe, s.third].flatMap(a => GAINS(n).map(g => nums(EC.copiesFor([s.me], a, g).map(x => x.effect.name)))), { all: true }));

/* ---- grants */
const act1 = { uuid: "HB.act", name: "HB Act" };
cell("grants: an Action offered", rule("grants", { action: act1, actionAs: "offer" }), W3(s => [nums(Q.offersOf(s.me).flatMap(o => o.causes.map(c => c.name)))]));
/* ---- what stops a [Chain] */
cells.push({ name: "a Chain's stop", base0: [], issues: when => R.itemIssues({ traits: ["chain", "save"], chainStops: when }, { host: "action" }), rows: true, worlds: W3((s, n) => { const a = acts(s, n); return [a.spell, a.parry].flatMap(item => [s.foe, s.me].map(t => { const f = Q.chainLinkFacts({ user: s.me, target: t, tier: n || 1, action: { item, ap: n || 1, traits: [...item.system.traits, ...(n ? ["__via:HB Card"] : [])] }, roll: { kind: n ? "save" : "check", attr: n ? "body" : "mind", crit: n > 2 } }); return new Set(s.terms.flatMap((x, i) => (Q.chainStopHolds([x], f) ? [i] : []))); })); }) });
/* ---- Reactions and Features that go off by themselves: each moment as its opener asks it (moment.mjs) */
const P = a => ({ actor: a, token: a.token, at: a.token });
const OPENS = {
  turnEnd: ["trigger", s => [{ user: P(s.foe) }, { user: P(s.third) }]],
  actionRoll: ["trigger", (s, n) => rollEv(s, n)], actionUse: ["interrupt", (s, n) => [...rollEv(s, n), ...(n ? [] : rollEv(s, n).slice(0, 1).map(e => ({ ...e, action: { ...e.action, rolls: false } })))]],   // v0.1.42: one with no roll and no Save too
  damage: ["interrupt trigger", (s, n, kind) => pairs(s).flatMap(([u, t]) => hurts(s, n).flatMap(h => { const src = MM.damageSource(h.from), damage = { pools: h.comps.map(c => c.pool), subtypes: h.comps.map(c => c.sub) }, becomes = n === 3 ? new Set(["down"]) : n ? new Set(["bloodied", "strained"]) : new Set();
    return kind === "interrupt" ? [{ user: u, targets: [t], source: src, damage, noBecomes: true }, { user: u, targets: [{ ...t, becomes: n ? becomes : new Set(["bloodied"]) }], source: src, damage, onlyBecomes: true }, ...(n ? [] : [{ user: u, targets: [{ ...t, becomes: new Set(["down"]) }], source: src, damage, onlyBecomes: true }])] : [{ user: u, targets: [{ ...t, becomes }], source: src, damage }]; }))],
  stateChange: ["trigger", (s, n) => [...[...pairs(s), [P(s.me), P(s.foe)]].flatMap(([u, t]) => hurts(s, n).map(h => ({ user: u, targets: [{ ...t, becomes: n === 3 ? new Set(["down"]) : n ? new Set(["bloodied", "strained"]) : new Set(["down"]) }], source: MM.damageSource(h.from), damage: { pools: h.comps.map(c => c.pool), subtypes: h.comps.map(c => c.sub) } }))), ...(n ? [{ user: null, targets: [{ ...P(s.foe), becomes: new Set(["down"]), marks: new Set(["marked"]) }] }] : [])]],
  movement: ["interrupt trigger", s => [{ user: P(s.foe) }, { user: P(s.third) }]], entering: ["interrupt trigger", s => [{ user: P(s.foe) }, { user: P(s.third) }]],
  forcedMovement: ["interrupt", (s, n) => pairs(s).map(([user, t]) => ({ user, targets: [t], source: { traits: n ? ["spell", "__path:fire", "__school:evocation"] : [], direct: true } }))],
  save: ["interrupt", (s, n) => pairs(s).map(([user, t]) => ({ user, targets: [t], source: { traits: n ? ["spell", "__path:fire", "__school:evocation"] : [], direct: true } }))],
  effectGain: ["interrupt", (s, n) => pairs(s).flatMap(([user, t]) => GAINS(n).map(applied => ({ user, targets: [t], source: { traits: n ? ["spell", "__path:fire", "__school:evocation"] : [], direct: n > 0 }, applied })))],
  turnStart: ["trigger", s => [{ user: P(s.foe) }, { user: P(s.third) }]], encounterStart: ["", () => []]
};
const pairs = s => [[P(s.foe), P(s.me)], [P(s.foe), P(s.third)], [P(s.third), P(s.foe)]];
const rollEv = (s, n) => { const f = s.foe, u = s.third, mk = who => { const it = H.own(who, "action", n ? "HB Act" : "HB Cut", { ...base, traits: n ? ["power", "ranged", "spell"] : ["body", "melee", "strike", "weapon"], ranks: n ? `Fire ${s.w?.far ? 1 : n} • Evocation 1` : "", frequency: n ? "round" : "atwill", versions: V(n || 1, dmg("4", "Fi")) }), v = n ? SV.viaView(it, "HB Card") : it, dirk = H.own(who, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
  const src = RS.rollSource(who.system, it.system); return { item: v, traits: RS.rollTraits(it.system.traits, src, X.actionSlugOf(it)), version: it.system.versions[0], ap: n || 1, paid: n || 1, moved: n > 0, released: n > 0, overcast: n > 0, weapon: n ? null : dirk, name: X.actionSlugOf(it) }; };
  const party1 = (a, t) => ({ ...P(a), tier: t, crit: n === 3 }), t = n || 1;
  return [[f, [s.me]], [f, [s.me, s.third]], [u, [s.foe, s.me]], [f, [s.third]], [u, [s.foe]]].map(([who, l]) => { const a = mk(who); return { user: P(who), targets: l.map(x => party1(x, t)), action: a, weapon: a.weapon }; }); };
for (const [moment, [kinds, evs]] of Object.entries(OPENS)) for (const kind of ["interrupt", "trigger"]) cells.push({ name: `a Reaction (${kind}) at ${moment}`, base0: [], issues: when => R.triggerIssues({ moment, ...(when.length ? { when } : {}) }, { kind, host: "action" }), own: true, kind, moment,
  worlds: W3(async (s, n) => { if (!kinds.includes(kind)) return []; const out = []; for (const e of evs(s, n, kind)) { const f = await MM.collectTriggered({ moment, point: kind, targets: [], ...e }); out.push(nums([...f.rows, ...f.blocked].map(r => r.item.name).join(" "))); } return out; }, { all: true }) });
/* ---- endings */
const ending = (name, k, run) => cells.push({ name, base0: [], issues: when => R.itemIssues({ rules: [], ends: { [k]: { ...(when.length ? { when } : {}) } } }, { host: "effect" }), ends: k, worlds: W3(run) });
const gone = async (s, run) => { const mine = () => new Set([...s.me.effects].filter(e => /^HB#/.test(e.name)).map(e => e.name)), was = mine(); await run(); await pause(5); const now = mine(); return nums([...was].filter(x => !now.has(x)).join(" ")); };
const uses = (s, n) => plays(n).map(([k, t, o]) => [k, t, o]);
const spend = (s, set, o) => gone(s, () => B.expireOnUse(s.me, set, new Set(), o));
ending("ends: they use an Action", "theyUseAction", async (s, n) => { const a = acts(s, n), out = []; for (const [k, t, o] of [...(n ? [["parry", 1, { asReaction: true }], ["step", 1, {}]] : []), ...plays(n)]) out.push(await gone(s, () => useAt(s, a[k], t, o, s.own && k === "spell" ? s.me : s.foe))); if (n) out.push(await spend(s, new Set(["spell"]), { use: true, item: a.spell, released: true, overcast: true })); return out; });
// a Save and a Check as inline.mjs gives them: their traits, the Action a Save is made against, the skill
ending("ends: they roll", "theyRoll", async (s, n) => { const a = acts(s, n), out = [], key = n ? "body" : "mind"; for (const [k, t, o] of plays(n)) out.push(await gone(s, () => useAt(s, a[k], t, o, s.own && k === "spell" ? s.me : s.foe)));
  out.push(await spend(s, new Set(["__save", key]), { rolled: true, from: new Set(n ? ["spell", "__path:fire", "__school:evocation"] : ["strike"]), tier: n || 1, crit: false }));
  out.push(await spend(s, new Set([...RS.chipTraits("Check", { attr: key }, key), ...(n ? ["__skill:stealth"] : [])]), { rolled: true, tier: n || 1, crit: n === 3 })); return out; });

/* ---- the sweep */
/** What a check says of a term: "" (accepted), "never" (its reader can't meet it), "point" (not a term of this reading point), "whole" (the rule itself). */
const verdict = (c, t) => { const l = c.issues([...c.base0, t]).filter(x => !x.startsWith("warning")); return !l.length ? "" : l.some(x => /can't be read|isn't an? /.test(x)) ? "point" : l.some(x => /(is never known|never holds|never does|is known only)/.test(x)) ? "never" : "whole"; };
/** The pairs that are accepted and never met, with why the check says nothing. */
const LEFT = { 'atMoment: actionRoll raisesEscalation: "user:is:self"': "with it the rule is about its own roll: the line above",
  'changesAction: toll: {"not":{"atMost":["action:ap",2]}}': "the number, not the fact: an Advance costs 1 AP and a Charge 2" };
/** A refused `not` that holds only because nobody told the reader: it would hold against the very thing it leaves out ("not from a Spell", from one). */
const UNTOLD = [
  [/: \{"not":"(weapon:is|action:chosen):host"\}$/, "an Effect is no weapon and chose nothing: only a weapon's or a Feature's own rule asks it"],
  [/^stats: Steadiness: \{"not":"(action|source|roll|weapon):/, "a Forced Movement doesn't say its Action"], [/^stats: Speed: \{"not":"action:via:/, "a movement doesn't say the card it was used from"],
  [/^atMoment: stateChange \w+: \{"not":"(source|damage):/, "the damage behind a state change isn't told"], [/^atMoment: effectGain copiesApplied: \{"not":"source:/, "what gave the Effect isn't told"],
  [/^rolls: ignores a condition: \{"not":"source:/, "what a Save is made against isn't told there"], [/^changesAction: actionLine: \{"not":"roll:attribute:/, "a card's line is written before the roll"]
];
const rowsOut = [], dead = [], alarms = [], kept = [], whole = new Map();
for (const c of cells) {
  if (only && !only.test(c.name)) continue;
  c.issues ??= when => R.ruleIssues(c.make(when), { host: "effect" });
  const said = new Map(T.map(t => [t, verdict(c, t)])), list = T.filter(t => ["", "never"].includes(said.get(t))), ok = list.filter(t => !said.get(t));
  if (!ok.length) { whole.set(c.name, c.issues([...c.base0, "self:bloodied"])[0]); rowsOut.push([c.name, 0, 0, 0]); continue; }
  const fired = new Set(), wrong = new Set(), notOf = new Map(list.map((t, i) => [i, list.findIndex(x => J(x) === J(t.not ?? { not: t }))]));
  for (const w of c.worlds) {
    const s = await S.scene(w, { bearer: w.bearer ?? "me", all: !!w.all });
    s.own = w.own; s.w = w; s.terms = list;
    if (c.own) list.forEach((t, i) => H.own(s.me, "action", `HB#${i}#`, { ...base, traits: [], targets: "You", distance: "", vs: "", reaction: true, reactionKind: c.kind, frequency: "atwill", reactsTo: "self", trigger: { moment: c.moment, when: [...c.base0, t] }, versions: V(1, []) }));
    else if (c.ends) { await S.rulesOn(s, list.map(() => []), w); for (const e of s.me.effects) { const i = [...nums(e.name)][0]; if (i !== undefined) e.flags.twod12.ends = R.normEnds({ duration: { until: "endOfEncounter" }, [c.ends]: { when: [list[i]] } }); } }
    else if (!c.rows) await S.rulesOn(s, list.map((t, i) => (c.fix ?? (x => x))(structuredClone({ ...c.make([...c.base0, t]), id: `r${i}` }), i)), w);
    // a refused term may hold only where its reader never asks it: then its `not` holds too, in the same event
    for (const e of await Promise.all(await w.run(s, w.n))) for (const i of e) { fired.add(i); if (said.get(list[i]) && !e.has(notOf.get(i))) wrong.add(i); }
  }
  const nv = ok.filter(t => !fired.has(list.indexOf(t))).map(J), left = nv.filter(t => LEFT[`${c.name}: ${t}`]);
  dead.push(...nv.filter(t => !left.includes(t)).map(t => `${c.name}: ${t}`)); alarms.push(...[...wrong].map(i => `${c.name}: ${J(list[i])}`).filter(x => { const u = UNTOLD.find(([re]) => re.test(x)); if (u) u[2] = (u[2] ?? 0) + 1; return !u; })); kept.push(...left.map(t => `${c.name}: ${t}`));
  rowsOut.push([c.name, ok.length, nv.length, list.length - ok.length]);
}
check("every term the check accepts can hold where it is read", !dead.length, dead);
check("no term it refuses there ever holds (no false alarm)", !alarms.length, alarms);
if (process.env.SWEEP === "alarms") for (const x of alarms) console.log("ALARM", x);
if (process.env.SWEEP === "table") for (const [n, a, v, x] of rowsOut) console.log(`| ${n} | ${a} | ${v} | ${x} |`);
if (!only) {
  check("each pair left has a reason, and each reason is needed", kept.length === Object.keys(LEFT).length && UNTOLD.every(u => u[2]), { kept, unused: UNTOLD.filter(u => !u[2]).map(u => u[1]) });
  console.log("--- accepted, never met"); for (const [k, why] of Object.entries(LEFT)) console.log(`  ${k}: ${why}`);
  console.log("--- a `not` that is refused, though it would hold"); for (const [, why] of UNTOLD) console.log(`  ${why}`);
  console.log("--- a rule refused whole"); for (const [n, why] of whole) console.log(`  ${n}: ${why}`);
}
done();
