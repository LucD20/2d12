// Run with: node tools/tests/run.mjs (or node tools/tests/t504.mjs; `--diffs` prints every difference)
// v0.0.750 (the Effect redesign, stage 5: the breaking version; final-spec.md section 6): the old matchers are gone, so their frozen answers
// (t501-frozen.json, written by v0.0.744's readers on every corpus pair of t501-corpus.mjs) are the measure. Each pair is asked again in the new
// shapes: the rule's `when` cut into its groups (fxrules.mjs whenGroups: filter, from, vs, minAp, gate), each context built by one point's fact
// builder (rulequery.mjs rollFacts, useFacts, damageFacts, hostFacts; fxrules.mjs insideFor) and tested by facts.mjs testWhen ("holds" = the old
// true; for gateWhyNot, "" = open). The matchers: filterMatches, matches, afterActionMatches, resistApplies, originOk, gateWhyNot,
// actionEndMatches (bonus.mjs actionEndHolds), insideFor. Every difference is a named exception (MEANT, with its reason: final-spec 4.6).
// v0.0.746 (stage 2) compared the old matcher with the new test here, both live; t501 compares the readers' lists.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const FA = await import(ROOTURL + "module/facts.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 700)}` : ""}`); };
const actor = (id, o = {}) => ({ id, uuid: `Actor.${id}`, name: id, type: "character", effects: [], statuses: new Set(), items: [], system: { escalation: 1, ...o }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] });
const kaela = actor("kaela");
const BY = { goblin: actor("goblin"), ogre: actor("ogre"), orc: actor("orc", { bloodied: true }), wisp: actor("wisp", { strained: true }) };
const H = (when, facts) => FA.testWhen(when, facts).answer === "holds";
const fx = (origin = "Actor.ogre", aim = "") => ({ id: "e1", uuid: "Actor.kaela.ActiveEffect.e1", origin, flags: { twod12: aim ? { aimUuid: aim } : {} }, getFlag(s, k) { return this.flags.twod12[k]; } });

/* ---------------------------------------------------------------- the corpus in the new shapes, keyed as frozen */
const UNITS = [
  ...K.ruleHosts().map(h => ({ key: h.key, rules: h.system.rules })),
  ...K.bookRules().map(b => ({ key: b.key, rules: b.rules })),
  ...K.SYNTH_RULES.filter(([, r]) => r).map(([k, r]) => ({ key: `synth:${k}`, rules: [r] })),
  // t501's own two (the frozen answers hold them): a block of every Reaction, a block of every Strike
  ...[["staggered-reactions", { ruleType: "limits", blocksActions: true, when: ["action:reaction"] }], ["staggered-trait", { ruleType: "limits", blocksActions: true, when: ["action:trait:strike"] }]].map(([k, r]) => ({ key: `synth:${k}`, rules: [r] }))
];
// Immobilized's r2 became two rules (4.1): the frozen #1 is the new #1 (the block; the drag is the new #2, cantWillinglyMove, no predicate); #2.. are #3..
const newIndex = (unit, i) => (/(^|:)Immobilized$/.test(unit) && i >= 2 ? i + 1 : i);
const RULE = new Map();
for (const u of UNITS) u.rules.forEach((r, i) => RULE.set(`${u.key}#${i}`, FR.normRule(r)));
const ruleOf = key => { const m = /^(.*)#(\d+)$/.exec(key); return m ? RULE.get(`${m[1]}#${newIndex(m[1], Number(m[2]))}`) ?? null : null; };
const ENDS = new Map([...K.endHosts().map(h => [h.key, h.system.ends]), ...K.bookRules().filter(b => b.ends).map(b => [b.key, b.ends]), ...K.SYNTH_ENDS.map(([k, e]) => [`synth:${k}`, e])].map(([k, e]) => [k, FR.normEnds(e)]));
const ROWS = new Map([...K.zoneHosts().map(h => [h.key, h.system.zone.inside]), ...K.SYNTH_ROWS.map(([k, x]) => [`synth:${k}`, x])]);
const ROLLS = Object.fromEntries([...K.ROLLS, ["only-save", { traits: ["__save"] }], ["only-check", { traits: ["__check"] }], ["only-move", { traits: ["move"] }]].map(([k, c]) => [k, { ...c, set: new Set(c.traits), from: c.from ? new Set(c.from) : null }]));
const GATES = Object.fromEntries(K.gateCtxs());
const RESIST = Object.fromEntries(K.RESIST_SRCS);
const ZONES = Object.fromEntries(K.ZONE_CTXS);
const TGT = { none: [], goblin: ["goblin"], "origin-ogre": ["ogre"], "goblin+ogre": ["goblin", "ogre"], "bloodied-orc": ["orc"] };
const G = r => FR.whenGroups(r?.when ?? []);
const originTerms = l => l.filter(t => JSON.stringify(t).includes("origin"));

/* ---------------------------------------------------------------- each matcher, asked in the new shapes */
const ASK = {
  filterMatches: (r, c) => { const x = ROLLS[c]; return H(G(r).filter, (r.ruleType === "atMoment" ? RQ.useFacts : RQ.rollFacts)(kaela, x.set, { basicKey: x.basicKey ?? "", name: x.name ?? "" })); },
  matches: (r, c) => { const x = ROLLS[c], g = G(r); return H([...g.filter, ...g.from], RQ.rollFacts(kaela, x.set, { from: x.from, basicKey: x.basicKey ?? "", name: x.name ?? "" })); },
  afterActionMatches: (r, c) => { const [rk, ap] = c.split("@"), x = ROLLS[rk], g = G(r); return H([...g.filter, ...g.minAp, ...g.release], RQ.useFacts(kaela, x.set, { basicKey: x.basicKey ?? "", name: x.name ?? "", paid: Number(ap), released: false, point: "U2" })); },
  resistApplies: (r, c) => { const s = RESIST[c], g = G(r); return H([...g.from, ...g.vs], RQ.damageFacts(kaela, s ? { originUuid: s.own ? kaela.uuid : "Actor.ogre", traits: s.traits } : null)); },
  originOk: (r, c) => {
    const [o, tk] = c.split("|"), ts = TGT[tk].map(n => BY[n]), vs = originTerms(G(r).vs);
    if (!vs.length) return true;   // no term names the origin: nothing to ask
    const set = new Set(["__action", "strike"]), e = fx(o === "no-origin" ? "" : o);
    // against the bearer (whoseRolls againstThem): the targets are who rolls; none rolls, nothing is against them
    if (r.whoseRolls === "againstThem") return ts.some(t => H(vs, RQ.hostFacts(RQ.againstFacts(kaela, t, set), e, r)));
    const base = RQ.hostFacts(RQ.rollFacts(kaela, set, { targets: ts.map(t => t.uuid) }), e, r);
    return vs.some(t => JSON.stringify(t).includes("target:")) ? ts.some(t => H(vs, RQ.forTarget(base, t))) : H(vs, base);
  },
  gateWhyNot: (r, c) => {
    const g = GATES[c];
    const me = { uuid: "Actor.kaela", bloodied: !!g.selfBloodied, strained: !!g.selfStrained, escalation: Number(g.escalation) || 0, movedSinceStrike: !!g.movedSinceStrike, leftSquare: !g.stayedThisTurn,
      condition: s => [...(g.statuses ?? [])].some(x => x === (FA.toKey("condition", s) || s)), effect: s => [...(g.effectNames ?? [])].some(n => FA.slugOf(n) === s || FA.slugOf(n.replace(/\s*\([^)]*\)\s*$/, "")) === s) || [...(g.statuses ?? [])].includes(s) };
    const facts = new FA.FactSet("R1", { self: me, target: { uuid: "Actor.goblin", bloodied: !!g.targetBloodied, strained: !!g.targetStrained, condition: () => 0, effect: () => false }, origin: { uuid: "Actor.ogre" } }, { rel: { "self:sees:origin": g.seesOrigin !== false } });
    // the old gate's fields: the bearer's, its origin's and the target's state (a damage or a tag term is its moment's, not the gate's)
    return H(G(r).gate.filter(t => [...FA.termSubjects(t)].every(x => ["self", "origin", "target"].includes(x)) && !/:tag:/.test(JSON.stringify(t))), facts);
  },
  actionEndMatches: (en, c) => {
    const [rk, rolled, use, tk] = c.split("|"), x = ROLLS[rk], t = tk === "goblin" ? ["Actor.goblin"] : tk === "ogre" ? ["Actor.ogre"] : null;
    const aimed = JSON.stringify(en).includes(":aim");
    return BN.actionEndHolds(en, RQ.rollFacts(kaela, x.set, { basicKey: x.basicKey ?? "", targets: t }), { rolled: rolled === "rolled", use: use === "use" }, aimed ? fx("Actor.ogre", "Actor.goblin") : null);
  },
  insideFor: (list, c) => {
    const all = FR.normInside(list), kept = new Set(FR.insideFor(list, ZONES[c]).map(r => JSON.stringify(r)));
    const on = row => (kept.has(JSON.stringify(row)) ? 1 : 0), kind = k => all.some(r => r.row === k && on(r)) ? 1 : 0;
    return [...all.filter(r => r.row === "givesEffect").map(r => `carry:${on(r)}`), `heal:${kind("heals")}`, `ht:${kind("hazardousTerrain")}`, `diff:${kind("difficultTerrain")}`, `guard:${kind("gainsGuard")}`].join(" ");
  }
};
const SUBJECT = { actionEndMatches: k => ENDS.get(k) ?? null, insideFor: k => ROWS.get(k) ?? null };
const asBool = (fn, v) => (fn === "gateWhyNot" ? v === "" : fn === "insideFor" ? v : v === "true");

/* ---------------------------------------------------------------- the named exceptions */
// The book's cards that the spec takes out of rules (4.7: Armor of Faith and Blade and Bow are by hand now); an empty block (nothing) is no rule.
const GONE = /^(book:[^:]+:Test Card (03|09)#|synth:block-empty#)/;
const NAMES_AN_ACTION = /^(npcs:Cornered|npcs-item:Cornered|book:stage0\/bestiary\.json:Cornered|synth:act-basic-shove(-strike)?)#/;
// v0.0.771 (stage 7b): the old named moments became a moment and terms (Thrill, Kindled Wrath, Mark Quarry: stateChange with whose mark and what it
// becomes; Swing and a Miss: actionRoll with the enemy's Tier 1 Strike at the bearer): those terms are the moment's, read when it opens, not a roll's
const MOVED = /:(Thrill( of the Kill)?|Kindled Wrath|Test Card 74|Test Card 119|Test Card 65|Swing and a Miss)#/;
const MEANT = {
  "*": (k, c, old, now) => (k === "effects:Cinder Mantle#1" ? "v0.1.31 (level 2's review): the Guard is an Effect of its own" : now === undefined && GONE.test(k) ? "4.7: Armor of Faith and Blade and Bow are by hand (automationNote); an empty block was nothing, so it is no rule"
    : now === undefined && /^weapons:Gothic Harness#[123]$/.test(k) ? "P2 (v0.0.772, p2-plan C11): Gothic Harness's Speed −1, Stealth Bane and Resistance Slash 1 left the item: its category gives them (Bulky, Noisy, Heavy armor's Slash 2; t529)"
    : MOVED.test(k) && old && !now ? "7b: a moment's terms (who, whose mark, what it becomes) are read when the moment opens, not on a roll" : ""),
  filterMatches: (k, c, old, now) => (k === "synth:act-roll#0" && !old && now ? "2.2: a rule with no term holds on every roll (the frozen contexts lacked the old `__roll` marker the roller added)"
    : /^synth:act-attrs-/.test(k) && old && !now ? "2.2: the attribute is a term of the `when` now (the old filterMatches left `attrs` to a later step)" : ""),
  matches: (k, c, old, now) => (k === "synth:act-roll#0" && !old && now ? "2.2: a rule with no term holds on every roll (the frozen contexts lacked the old `__roll` marker the roller added)" : NAMES_AN_ACTION.test(k) ? "4.6 row 8 (decision 8b): a rule that names an Action (Cornered's Shove) is tested on every roll's list: the other rolls don't hold it" : ""),
  originOk: (k, c, old, now) => (/no-origin/.test(c) && old && !now ? "4.6 row 1 (decision 8): a rule that names its origin and has none is off"
    : ruleOf(k)?.whoseRolls === "againstThem" && /\+/.test(c) && !old && now ? "decision 6: against the bearer, each one who rolls is asked alone (the old list asked whether any of them was the origin)" : ""),
  gateWhyNot: (k, c, old, now) => (k === "synth:gate-when-bad#0" && old && !now ? "4.6 row 10: a term that can't be read closes its rule (it was dropped and the rule on)"
    : ruleOf(k)?.cardLine && !old && now ? "2.3: a Basic Action line's card line is its rule's cardLine, not a test (the line is chosen by the target's state on the card)"
    : GATES[c]?.targetAsLine && old && !now ? "decision 6: a target's state is tested once per target (the old gate left it open when the card drew it as a line)" : ""),
  insideFor: (k, c, old, now) => (k === "synth:row-not-ap1" && /^(none|fire-t1)$/.test(c) ? "2.6 (4.6 row 10): a number that isn't there (no AP, no cause) makes the comparison unknown, so its not is too" : ""),
  actionEndMatches: (k, c, old, now) => (k === "synth:end-action-roll-not" && old && !now ? "2.5: \"their next roll that isn't a Strike\" honors its not (the old `__roll` won over it)"
    : /^(effects:Unbound Mind|synth:end-action-save)$/.test(k) && /\|-\|/.test(c) && old && !now ? "2.5: a Save is always rolled: theyRoll needs the roll (the corpus pairs a Save with 'not rolled', which never happens)"
    : /^effects:Heckle \(Doomed\)$/.test(k) && !ROLLS[c.split("|")[0]]?.set.has("__action") && old && !now ? "2.5: a Save or a Check targets no one: \"your next roll against the one it is aimed at\" is an Action's roll (the corpus gave them targets)" : /^(effects|book:[^:]+):(Boss Punch|Feint|Needling Word) \(Boon\)$|^effects:Heckle \(Doomed\)$/.test(k) && /\|ogre$|\|no-targets$/.test(c) && old && !now ? "4.6 row 3 (decision 6): an aimed ending ends only on a use against its creature (action:targets:aim; in play the applied Effect holds it)" : ""),
};

/* ---------------------------------------------------------------- compare */
const frozen = JSON.parse(fs.readFileSync(new URL("./t501-frozen.json", import.meta.url), "utf8"));
const meantSeen = new Set();
console.log("--- parity: the frozen matcher (v0.0.744) = the new test");
for (const fn of Object.keys(ASK)) {
  const F = frozen.answers[fn], diffs = [];
  let n = 0;
  for (const [k, list] of Object.entries(F.keys)) {
    const subject = SUBJECT[fn] ? SUBJECT[fn](k) : ruleOf(k), idx = list.split(",");
    F.ctx.forEach((c, i) => {
      if (idx[i] === "-1" || idx[i] === undefined) return;
      n++;
      const old = asBool(fn, frozen.table[Number(idx[i])]), now = subject ? ASK[fn](subject, c) : undefined;
      if (old === now) return;
      const why = MEANT["*"](k, c, old, now) || MEANT[fn]?.(k, c, old, now);
      if (why) meantSeen.add(`${fn}: ${why}`); else diffs.push([k, c, old, now]);
    });
  }
  if (process.argv.includes("--diffs")) for (const d of diffs) console.log("DIFF", fn, JSON.stringify(d));
  check(`${fn}: ${n} pairs answer as frozen`, !diffs.length, diffs.slice(0, 4));
}
console.log("--- the named exceptions met (final-spec 4.6)");
for (const w of [...meantSeen].sort()) console.log(`  ${w}`);
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
