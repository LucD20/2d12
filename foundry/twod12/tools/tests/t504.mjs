// Run with: node tools/tests/run.mjs (or node tools/tests/t504.mjs)
// v0.0.746 (the Effect redesign, stage 2: the fact engine beside the old one; final-spec.md section 6): parity, the old matcher = the new test on
// every corpus pair of t501 (t501-corpus.mjs: every shipped rule, ending and Zone row, the book's card rules, the synthetic shapes and their
// contexts). The rule's fields are compiled to terms (fxrules.mjs compileWhen, compileEndsAction, compileRowWhen), each context built by one point's
// fact builder (rulequery.mjs rollFacts, useFacts, damageFacts, rowFacts) and tested by facts.mjs testWhen; "holds" must be the old matcher's true.
// The matchers: filterMatches, matches (filter, from, attrs), afterActionMatches, resistApplies, actionEndMatches, originOk, blockingEffect's lists,
// insideFor, gateWhyNot. Every difference is a named exception below (MEANT, with its reason: final-spec 4.6); anything else fails.
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const CR = await import(ROOTURL + "module/condrules.mjs");
const FA = await import(ROOTURL + "module/facts.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 700)}` : ""}`); };
const actor = (id, o = {}) => ({ id, uuid: `Actor.${id}`, name: id, type: "character", effects: [], statuses: new Set(), items: [], system: { escalation: 1, ...o }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] });
const kaela = actor("kaela"), goblin = actor("goblin"), ogre = actor("ogre");
const BY = { goblin, ogre, orc: actor("orc", { bloodied: true }), wisp: actor("wisp", { strained: true }) };

const UNITS = [
  ...K.ruleHosts().map(h => ({ key: h.key, rules: h.system.rules })),
  ...K.bookRules().map(b => ({ key: b.key, rules: b.rules })),
  ...K.SYNTH_RULES.map(([k, r]) => ({ key: `synth:${k}`, rules: [r] }))
];
const RULES = UNITS.flatMap(u => u.rules.map((r, i) => ({ key: `${u.key}#${i}`, raw: r, r: FR.normRule(r) })));
const ROLLS = K.ROLLS.map(([k, c]) => [k, { ...c, set: new Set(c.traits), from: c.from ? new Set(c.from) : null }]);
const H = (when, facts) => FA.testWhen(when, facts).answer === "holds";
const fx = (origin = "Actor.ogre") => ({ id: "e1", uuid: "Actor.kaela.ActiveEffect.e1", origin, flags: { twod12: {} } });

// Every intended difference: fn -> (key, ctx, old, now) => reason, or "" when it isn't meant.
const MEANT = {
  originOk: (k, c, old, now) => (/no-origin/.test(c) && old && !now ? "4.6 row 1 (decision 8): a rule that names its origin and has none is off" : ""),
  gateWhyNot: (k, c, old, now) => (k === "synth:gate-when-bad#0" && old && !now ? "4.6 row 10: a term that can't be read closes its rule (today it is dropped and the rule is on)" : ""),
  insideFor: (k, c, old, now) => (k.startsWith("synth:row-not-ap1.") && (c === "fire-t1" || c === "none") && old && !now ? "2.6 (4.6 row 10): a number that isn't there (no AP, no context) makes the comparison unknown, so its not is too" : "")
};
const tally = {}, meant = {};
const compare = (fn, key, ctx, old, now) => {
  const t = (tally[fn] ??= { n: 0, diffs: [] });
  t.n++;
  if (!!old === !!now) return;
  const why = MEANT[fn]?.(key, ctx, !!old, !!now);
  if (why) { (meant[fn] ??= new Set()).add(why); return; }
  t.diffs.push([key, ctx, !!old, !!now]);
};

for (const { key, r } of RULES) {
  const c = FR.compileWhen(r);
  // filterMatches (fxrules): the filter, its basic Action included
  if (r.kind === "act") for (const [rk, x] of ROLLS) compare("filterMatches", key, rk, FR.filterMatches(r.filter, x.set, x.basicKey ?? ""), H(c.filter, RQ.rollFacts(kaela, x.set, { basicKey: x.basicKey ?? "" })));
  if (r.kind === "moment") for (const [rk, x] of ROLLS) compare("filterMatches", key, rk, FR.filterMatches(r.filter, x.set, x.basicKey ?? ""), H(c.filter, RQ.useFacts(kaela, x.set, { basicKey: x.basicKey ?? "" })));
  // matches (effects.mjs): filter (no basic), from, attrs; the roll's source traits
  if (r.kind === "act") {
    const terms = [...FR.filterTerms({ ...r.filter, basic: "" }), ...c.from, ...c.attrs];
    for (const [rk, x] of ROLLS) compare("matches", key, rk, FX.matches({ all: r.filter?.all ?? [], any: r.filter?.any ?? [], none: r.filter?.not ?? [], from: r.from ?? [], attrs: r.attrs ?? [] }, x.set, x.from), H(terms, RQ.rollFacts(kaela, x.set, { from: x.from })));
  }
  // afterActionMatches: the filter and the AP paid
  if (r.kind === "moment" && r.trigger === "afterAction") for (const [rk, x] of ROLLS) for (const ap of [0, 1, 2, 3, 4])
    compare("afterActionMatches", key, `${rk}@${ap}`, FR.afterActionMatches(r, { traits: x.traits, ap, basicKey: x.basicKey ?? "" }), H([...c.filter, ...c.minAp], RQ.useFacts(kaela, x.set, { basicKey: x.basicKey ?? "", paid: ap })));
  // resistApplies: the bearer's own Actions (user:is:self) and their traits
  if (r.kind === "value" && r.stat === "resist") for (const [sk, s] of K.RESIST_SRCS)
    compare("resistApplies", key, sk, FR.resistApplies(r, s), H(c.own, RQ.damageFacts(kaela, s ? { originUuid: s.own ? kaela.uuid : "Actor.ogre", traits: s.traits } : null)));
  // originOk: vs origin / not origin over the targets (a "by" rule; an "against" rule's is user:is:origin, through collectBonuses in t501) (origin: per target, decision 6; any target holding it is the old "among them")
  if ((r.kind === "act" || r.kind === "limit") && r.dir !== "against" && (r.vs === "origin" || r.vs === "notorigin" || !r.vs || r.vs === "any")) for (const o of ["", "Actor.ogre"]) for (const [tk, names] of [["none", []], ["goblin", ["goblin"]], ["origin-ogre", ["ogre"]], ["goblin+ogre", ["goblin", "ogre"]], ["bloodied-orc", ["orc"]]]) {
    const ts = names.map(n => BY[n]), base = RQ.hostFacts(RQ.rollFacts(kaela, new Set(["__action", "strike"]), { targets: ts.map(t => t.uuid) }), fx(o), r);
    const now = r.vs === "origin" ? ts.some(t => H(c.vs, RQ.forTarget(base, t))) : H(c.vs, base);
    compare("originOk", key, `${o || "no-origin"}|${tk}`, CR.originOk(r, o, ts.map(t => t.uuid)), now);
  }
  // gateWhyNot: "" (it works) = the gate's terms hold; the context's old keys as facts
  for (const [gk, g] of K.gateCtxs()) {
    const cg = FR.compileWhen(r, { asLine: !!g.targetAsLine }).gate;
    const me = { uuid: "Actor.kaela", bloodied: !!g.selfBloodied, strained: !!g.selfStrained, escalation: Number(g.escalation) || 0, movedSinceStrike: !!g.movedSinceStrike, leftSquare: !g.stayedThisTurn,
      condition: s => [...(g.statuses ?? [])].some(x => x === (FA.toKey("condition", s) || s)), effect: s => [...(g.effectNames ?? [])].some(n => FA.slugOf(n) === s || FA.slugOf(n.replace(/\s*\([^)]*\)\s*$/, "")) === s) };
    const facts = new FA.FactSet("R1", { self: me, target: { uuid: "Actor.goblin", bloodied: !!g.targetBloodied, strained: !!g.targetStrained, condition: () => 0, effect: () => false }, origin: { uuid: "Actor.ogre" } }, { rel: { "self:sees:origin": g.seesOrigin !== false } });
    compare("gateWhyNot", key, gk, !FR.gateWhyNot(r, g), H(cg, facts));
  }
}
// actionEndMatches: an Ends "they use an Action"
const ENDS = [...K.endHosts().map(h => [h.key, h.system.ends]), ...K.bookRules().filter(b => b.ends).map(b => [b.key, b.ends]), ...K.SYNTH_ENDS.map(([k, e]) => [`synth:${k}`, e])];
for (const [key, e] of ENDS) {
  const en = FR.normEnds(e);
  if (!en.action?.on) continue;
  const ce = FR.compileEndsAction(en.action);
  for (const [rk, x] of [...ROLLS, ["only-save", { set: new Set(["__save"]) }], ["only-check", { set: new Set(["__check"]) }], ["only-move", { set: new Set(["move"]) }]])
    for (const rolled of [false, true]) for (const use of [false, true]) for (const [tk, t] of [["no-targets", null], ["goblin", ["Actor.goblin"]], ["ogre", ["Actor.ogre"]]]) {
      const facts = RQ.rollFacts(kaela, x.set, { basicKey: x.basicKey ?? "", targets: t }).with({ aim: en.action.targetUuid ? { uuid: en.action.targetUuid } : null });
      const now = ce.kind === "use" ? use : ce.kind === "roll" ? rolled && H(ce.when, facts) : ce.kind === "leave" ? false : H(ce.when, facts);
      compare("actionEndMatches", key, `${rk}|${rolled}|${use}|${tk}`, BN.actionEndMatches(en.action, x.set, { rolled, use, targetUuids: t }), now);
    }
}
// blockingEffect's lists: a limit rule's block (traits, Basic Actions, Frequencies; the exceptions by key or name)
for (const { key, r } of RULES) {
  if (r.kind !== "limit" || !r.blockActions?.on) continue;
  const c = FR.compileWhen(r);
  const bearer = { ...actor("b"), effects: [{ id: "e", name: "X", origin: "", disabled: false, statuses: new Set(), flags: { twod12: { rules: [r] } }, getFlag(s, k) { return this.flags.twod12[k]; } }] };
  for (const [rk, x] of ROLLS) {
    const old = !!CR.blockingEffect(bearer, { traits: x.set, basicKey: x.basicKey ?? "", name: x.name ?? "", freq: x.freq ?? "" });
    compare("blockingEffect", key, rk, old, !c.off && H(c.block, RQ.useFacts(bearer, x.set, { basicKey: x.basicKey ?? "", name: x.name ?? "", freq: x.freq ?? "" })));
  }
}
// insideFor: a Zone or Aura row's `when` against what placed it
const ROWS = [...K.zoneHosts().map(h => [h.key, h.system.zone.inside]), ...K.SYNTH_ROWS.map(([k, x]) => [`synth:${k}`, x])];
for (const [key, inside] of ROWS) for (const [zk, z] of K.ZONE_CTXS) {
  const old = FR.insideFor(inside, z), x = FR.normInside(inside);
  for (const k of ["heal", "ht", "diff", "guard"]) if (x[k]?.on) compare("insideFor", `${key}.${k}`, zk, old[k].on, H(FR.compileRowWhen(x[k]), RQ.rowFacts(z)));
  x.carries.forEach((cr, i) => { if (cr.on) compare("insideFor", `${key}.carries${i}`, zk, old.carries[i].on, H(FR.compileRowWhen(cr), RQ.rowFacts(z))); });
}

console.log(`--- parity: the old matcher = the new test (${RULES.length} rules, ${ENDS.length} endings, ${ROWS.length} row sets)`);
for (const [fn, t] of Object.entries(tally)) check(`${fn}: ${t.n} pairs answer as the old matcher`, !t.diffs.length, t.diffs.slice(0, 4));
console.log("--- the named exceptions met");
for (const [fn, s] of Object.entries(meant)) for (const w of s) console.log(`  ${fn}: ${w}`);
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
