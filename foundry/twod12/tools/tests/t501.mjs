// Run with: node tools/tests/run.mjs (or node tools/tests/t501.mjs; `--freeze` rewrites t501-frozen.json, only from v0.0.744's readers unchanged)
// v0.0.745 (the Effect redesign, stage 1: the freeze; foundry/mockups/fx-redesign/final-spec.md section 6, "Frozen before any reader changes"):
// what today's readers answer for every corpus pair (t501-corpus.mjs: every shipped rule, ending, Zone row and Reaction field, the book's card
// rules, synthetic shapes, the contexts of facts/engine-map.md section 4). Answers: filterMatches (both copies; bonus.mjs's through collectBonuses),
// matches, afterActionMatches, resistApplies, actionEndMatches, originOk, blockingEffect, insideFor, gateWhyNot, saveRowMods. Lists: modifierList
// (with and without the dropped ones), collectBonuses for each Tier, bonusesNotNow, ignoredBy, basicLineRules, effectiveAp, offersOf. Words:
// sentence, endsSentence, gateClause, hoverCardText (v0.0.749, stage 4: replaced by the words table Lucas approved; t506 compares every shipped
// rule, ending and row with it, 4.6 row 9). Every later difference must be a named
// exception here with its reason (MEANT); anything else fails. Answers are interned (frozen.table) and keyed by names.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const CR = await import(ROOTURL + "module/condrules.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");

const freeze = process.argv.includes("--freeze");
const FROZEN = new URL("./t501-frozen.json", import.meta.url);
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 600)}` : ""}`); };

/* ---------------------------------------------------------------- the stand-ins: creatures and applied Effects */
let seq = 0;
const VALUED = new Set(["Pressed", "Provoked", "Vulnerable", "Riled", "Winded", "Dazed", "Quickened", "Slowed", "Raised Shield", "Empowered"]);
const slugOf = n => String(n).toLowerCase().replace(/\s+/g, "-");
/** One host applied as an Effect (as effects.mjs createEffect holds it): its rules normalized, its ends, an origin, a context; vs:target aimed at the Goblin. */
const asEffect = (u, { origin = "Actor.ogre", value = 2 } = {}) => {
  const rules = (u.rules ?? []).map(r => FR.normRule(r)).map(r => (r.vs === "target" && !r.targetUuid ? { ...r, targetUuid: "Actor.goblin" } : r));
  const tw = { rules, ends: FR.normEnds(u.ends ?? {}), lifecycle: FR.normLifecycle(u.lifecycle ?? {}), context: { ap: 2, tier: 3, traits: ["fire"] }, ...(VALUED.has(u.name) ? { value, baseName: u.name } : {}) };
  const id = `fx${++seq}`;
  return { id, uuid: `Actor.x.ActiveEffect.${id}`, name: VALUED.has(u.name) ? `${u.name} ${value}` : u.name, origin, disabled: false,
    statuses: new Set(u.pack === "conditions" ? [slugOf(u.name)] : []), flags: { twod12: tw }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } };
};
const makeActor = (id, name, effects = [], { escalation = 1, bloodied = false, strained = false, flags = {} } = {}) => {
  const fx = [...effects]; fx.get = i => fx.find(e => e.id === i);
  const statuses = new Set(); for (const e of fx) for (const s of e.statuses ?? []) statuses.add(s);
  return { id, uuid: `Actor.${id}`, name, type: "character", effects: fx, statuses, items: [], itemTypes: { feature: [], talent: [], action: [], weapon: [], armor: [], gear: [] },
    system: { escalation, bloodied, strained, apPerTurn: 4, senses: {}, speed: 5, attributes: { body: 2, mind: 1, appeal: 2, instinct: 1 }, skills: {} },
    flags: { twod12: { ...flags } }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; },
    getActiveTokens: () => [{ document: { uuid: `Scene.s.Token.${id}` } }] };
};
const goblin = makeActor("goblin", "Goblin Sneak"), orc = makeActor("orc", "Orc Warrior", [], { bloodied: true });
const ogre = makeActor("ogre", "Ogre Chieftain"), wisp = makeActor("wisp", "Grave Wisp", [], { strained: true });
const BY = { goblin, orc, ogre, wisp };
const targetsOf = names => names.map(n => BY[n]);
const bearer = (effects, o = {}) => makeActor("kaela", "Kaela", effects, { flags: { quarry: { uuid: "Scene.s.Token.goblin" } }, ...o });

/* ---------------------------------------------------------------- the corpus */
const UNITS = [
  ...K.ruleHosts().map(h => ({ key: h.key, name: h.name, pack: h.pack, rules: h.system.rules, ends: h.system.ends, lifecycle: h.system.lifecycle })),
  ...K.bookRules().map(b => ({ key: b.key, name: b.name, pack: "book", rules: b.rules, ends: b.ends })),
  ...K.SYNTH_RULES.map(([k, r]) => ({ key: `synth:${k}`, name: k, pack: "synth", rules: [r] })),
  ...[["staggered-reactions", { kind: "limit", noReactions: "all" }], ["staggered-trait", { kind: "limit", blockActions: { on: true, traits: ["strike"] } }]].map(([k, r]) => ({ key: `synth:${k}`, name: k, pack: "synth", rules: [r] }))
];
const RULES = UNITS.flatMap(u => u.rules.map((r, i) => ({ key: `${u.key}#${i}`, unit: u, raw: r, r: FR.normRule(r) })));
const ENDS = [
  ...K.endHosts().map(h => [h.key, h.system.ends]),
  ...K.bookRules().filter(b => b.ends).map(b => [b.key, b.ends]),
  ...K.SYNTH_ENDS.map(([k, e]) => [`synth:${k}`, e])
];
const ROWS = [...K.zoneHosts().map(h => [h.key, h.system.zone.inside]), ...K.SYNTH_ROWS.map(([k, x]) => [`synth:${k}`, x])];
const ROLLS = K.ROLLS.map(([k, c]) => [k, { ...c, set: new Set(c.traits), from: c.from ? new Set(c.from) : null }]);
const TGT = [["none", []], ["goblin", ["goblin"]], ["origin-ogre", ["ogre"]], ["goblin+ogre", ["goblin", "ogre"]], ["bloodied-orc", ["orc"]]];

/* ---------------------------------------------------------------- what today's readers answer */
const ans = {};   // fn -> unit or rule key -> { ctxKey: answer string }
const put = (fn, key, ctx, v) => { ((ans[fn] ??= {})[key] ??= {})[ctx] = typeof v === "string" ? v : JSON.stringify(v ?? null); };
const tryIt = f => { try { return f(); } catch (e) { return `THROWS ${e.message}`; } };
const fxIds = s => String(s).replace(/fx\d+/g, "fx");   // an Effect's running id is not an answer

console.log("--- answers");
for (const { key, r } of RULES) {
  if (r.kind === "act" || r.kind === "moment") for (const [rk, c] of ROLLS) put("filterMatches", key, rk, FR.filterMatches(r.filter, c.set, c.basicKey ?? ""));
  if (r.kind === "act") for (const [rk, c] of ROLLS) put("matches", key, rk, FX.matches({ all: r.filter?.all ?? [], any: r.filter?.any ?? [], none: r.filter?.not ?? [], from: r.from ?? [], attrs: r.attrs ?? [] }, c.set, c.from));
  if (r.kind === "moment" && r.trigger === "afterAction") for (const [rk, c] of ROLLS) for (const ap of [0, 1, 2, 3, 4]) put("afterActionMatches", key, `${rk}@${ap}`, FR.afterActionMatches(r, { traits: c.traits, ap, basicKey: c.basicKey ?? "" }));
  if (r.kind === "value" && r.stat === "resist") for (const [sk, s] of K.RESIST_SRCS) put("resistApplies", key, sk, FR.resistApplies(r, s));
  if (r.kind === "act" || r.kind === "limit") for (const o of ["", "Actor.ogre"]) for (const [tk, t] of TGT) put("originOk", key, `${o || "no-origin"}|${tk}`, CR.originOk(r, o, targetsOf(t).map(a => a.uuid)));
  for (const [gk, g] of K.gateCtxs()) put("gateWhyNot", key, gk, tryIt(() => FR.gateWhyNot(r, g)));
  put("gateClause", key, "-", tryIt(() => FR.gateClause(r.gate, {})));
  put("gateClause", key, "origin", tryIt(() => FR.gateClause(r.gate, { originName: "Ogre Chieftain" })));
  for (const [ck, ctx] of [["plain", {}], ["effect", { host: "effect", originName: "Ogre Chieftain" }], ["feature", { host: "feature" }]]) put("sentence", key, ck, tryIt(() => FR.sentence(r, ctx)));
}
for (const [key, e] of ENDS) {
  const en = FR.normEnds(e);
  put("endsSentence", key, "-", FR.endsSentence(en, {})); put("endsSentence", key, "origin", FR.endsSentence(en, { originName: "Ogre Chieftain" }));
  if (!en.action?.on) continue;
  for (const [rk, c] of [...ROLLS, ["only-save", { set: new Set(["__save"]) }], ["only-check", { set: new Set(["__check"]) }], ["only-move", { set: new Set(["move"]) }]])
    for (const rolled of [false, true]) for (const use of [false, true]) for (const [tk, t] of [["no-targets", null], ["goblin", ["Actor.goblin"]], ["ogre", ["Actor.ogre"]]])
      put("actionEndMatches", key, `${rk}|${rolled ? "rolled" : "-"}|${use ? "use" : "-"}|${tk}`, BN.actionEndMatches(en.action, c.set, { rolled, use, targetUuids: t }));
}
const rowsOn = x => [...x.carries.map(c => `carry:${c.on ? 1 : 0}`), ...["heal", "ht", "diff", "guard"].map(k => `${k}:${x[k].on ? 1 : 0}`)].join(" ");
for (const [key, inside] of ROWS) for (const [zk, z] of K.ZONE_CTXS) put("insideFor", key, zk, rowsOn(FR.insideFor(inside, z)));
// saveRowMods: a Save card's row for a creature with each shipped Condition (Vulnerable 1 to 3), no point (no canvas: Cover is not read here)
const CONDS = K.ruleHosts().filter(h => h.pack === "conditions");
for (const h of CONDS) for (const v of VALUED.has(h.name) ? [1, 3] : [2]) {
  const a = makeActor(`s${seq}`, "Saver", [asEffect({ ...h, rules: h.system.rules, ends: h.system.ends }, { value: v })]);
  put("saveRowMods", h.key, `v${v}`, IN.saveRowMods({ actor: a }, null));
}
// blockingEffect: a creature with each limit rule, for each use
for (const u of UNITS) {
  if (!u.rules.some(r => FR.normRule(r).kind === "limit")) continue;
  const a = bearer([asEffect(u)]);
  for (const [rk, c] of ROLLS) put("blockingEffect", u.key, rk, CR.blockingEffect(a, { traits: c.set, basicKey: c.basicKey ?? "", name: c.name ?? "", freq: c.freq ?? "" })?.name ?? null);
}

console.log("--- lists");
const modLine = m => fxIds([m.id, m.name, m.match ? 1 : 0, `${m.boons}/${m.banes}`, m.favored ? "F" : "", m.doomed ? "D" : "", m.bb ?? "", m.naWhy ?? "", m.predicate ?? "", m.text ?? "", m.where ?? "", m.lasts ?? "", m.once ? "once" : "", m.spend ? "spend" : ""].join("|"));
const bonusLine = b => fxIds([b.effect, b.dmg, b.pool, b.sub, b.against ? "against" : "", b.once ? "once" : "", b.spend ? "spend" : "", b.perBoon ? "perBoon" : ""].join("|"));
const has = (u, f) => u.rules.some(r => f(FR.normRule(r)));
for (const u of UNITS) {
  const fx = asEffect(u), me = bearer([fx]), bloodied = bearer([asEffect(u)], { bloodied: true, escalation: 3 });
  const onGoblin = makeActor("goblin", "Goblin Sneak", [asEffect(u, { origin: "Actor.kaela" })]);
  const plain = bearer([]);
  if (has(u, r => r.kind === "act" && (r.bb?.on))) for (const [rk, c] of ROLLS) for (const [tk, t] of TGT) for (const wd of [false, true]) {
    put("modifierList", u.key, `${rk}|${tk}|${wd ? "dropped" : "-"}`, FX.modifierList(me, c.set, targetsOf(t), c.from, { withDropped: wd }).map(modLine));
    put("modifierList:against", u.key, `${rk}|${tk}|${wd ? "dropped" : "-"}`, FX.modifierList(plain, c.set, [onGoblin, ...targetsOf(t).filter(x => x !== goblin)], c.from, { withDropped: wd }).map(modLine));
  }
  if (has(u, r => r.kind === "act" && r.dmg?.on)) {
    for (const [rk, c] of ROLLS) {
      for (const tier of [1, 2, 3]) for (const [tk, t] of [["none", null], ["goblin", goblin], ["ogre", ogre]]) {
        put("collectBonuses", u.key, `${rk}|t${tier}|${tk}`, BN.collectBonuses(me, c.set, tier, { target: t, mod: 2, boons: 1 }).map(bonusLine));
        put("collectBonuses:against", u.key, `${rk}|t${tier}|${tk}`, BN.collectBonuses(tk === "ogre" ? ogre : plain, c.set, tier, { target: onGoblin, mod: 2, boons: 1 }).map(bonusLine));
      }
      put("bonusesNotNow", u.key, rk, BN.bonusesNotNow(me, c.set).map(b => fxIds(JSON.stringify({ ...b, srcUuid: undefined }))));
    }
  }
  if (has(u, r => r.kind === "act" && r.ign?.on)) for (const [rk, c] of ROLLS) for (const rule of ["rangeBane", "engagedSelf", "engagedTarget", "coverLower", "coverHigher", "daunted", "prone"])
    put("ignoredBy", u.key, `${rk}|${rule}`, (l => [...l, l.all ? "ALL" : ""])(AU.ignoredBy(me, rule, c.set)));
  if (has(u, r => r.kind === "modact")) {
    for (const b of ["basicWeaponAttack", "shove", "breakFree"]) for (const [ak, a] of [["esc1", me], ["esc3-bloodied", bloodied]]) put("basicLineRules", u.key, `${b}|${ak}`, HK.basicLineRules(a, b).map(x => `${x.item.name}|${x.rule.mode}|${x.rule.targetBasic}`));
    for (const [ik, it] of [["leaning", { system: {}, flags: { twod12: { basic: "leaning" } } }], ["judge", { system: { markKind: "judge" }, flags: { twod12: { basic: "" } } }], ["shove", { system: {}, flags: { twod12: { basic: "shove" } } }]])
      for (const ap of [1, 2]) for (const [ak, a] of [["esc1", me], ["esc3-bloodied", bloodied]]) put("effectiveAp", u.key, `${ik}|${ap}|${ak}`, HK.effectiveAp(a, it, { ap }));
  }
  for (const [ak, a] of [["esc1", me], ["esc3-bloodied", bloodied]]) put("offersOf", u.key, ak, RQ.offersOf(a).map(o => `${o.name}|${o.uuid}|${o.causes.map(c => `${c.name}:${c.kind}`).join(",")}`));
  put("hoverCardText", u.key, "-", tryIt(() => FR.hoverCardText(u.rules, u.ends ?? {}, {})));
  put("hoverCardText", u.key, "origin", tryIt(() => FR.hoverCardText(u.rules, u.ends ?? {}, { originName: "Ogre Chieftain" })));
}
// the Reactions' moment fields, as data (stage 7 reads them; frozen so a rename is seen)
for (const h of K.reactionHosts()) put("reactionFields", h.key, "-", K.momentFields(h.system));

/* ---------------------------------------------------------------- intern, freeze or compare */
const table = [], index = new Map();
const idx = s => { if (!index.has(s)) { index.set(s, table.length); table.push(s); } return index.get(s); };
const packed = {};
for (const [fn, byKey] of Object.entries(ans)) {
  packed[fn] = { ctx: [...new Set(Object.values(byKey).flatMap(o => Object.keys(o)))], keys: {} };
  for (const [k, o] of Object.entries(byKey)) packed[fn].keys[k] = packed[fn].ctx.map(c => (c in o ? idx(o[c]) : -1)).join(",");
}
const count = Object.values(ans).reduce((t, byKey) => t + Object.values(byKey).reduce((s, o) => s + Object.keys(o).length, 0), 0);
console.log(`corpus: ${UNITS.length} hosts and shapes, ${RULES.length} rules, ${ENDS.length} endings, ${ROWS.length} row sets, ${K.reactionHosts().length} Reactions | ${ROLLS.length} roll contexts | ${count} answers, ${table.length} distinct`);
console.log(`shipped: ${K.ruleHosts().length} hosts with ${K.ruleHosts().reduce((t, h) => t + h.system.rules.length, 0)} rules; ${K.endHosts().reduce((t, h) => t + K.endParts(h.system.ends).length, 0)} ending parts on ${K.endHosts().length} hosts; ${K.zoneHosts().reduce((t, h) => t + K.zoneRowsOf(h.system.zone.inside).length, 0)} rows on ${K.zoneHosts().length} Zones`);
if (freeze) { fs.writeFileSync(FROZEN, JSON.stringify({ table, answers: packed }) + "\n"); console.log("frozen", count); process.exit(0); }
const frozen = JSON.parse(fs.readFileSync(FROZEN, "utf8"));

// Every intended difference, with its reason: fn -> (key, ctx, old, now) => the reason (truthy) when the difference is meant (final-spec 4.6).
// v0.0.747 (stage 3, the readers move): the named exceptions only; each reason is printed once below.
const NAMES_AN_ACTION = /^(npcs:Cornered|book:stage0\/bestiary\.json:Cornered|synth:act-basic-shove(-strike)?)$/;
const NAMES_A_CREATURE = /^(effects:(Boss Punch|Feint|Needling Word) \(Boon\)|effects:Heckle \(Doomed\)|synth:act-vs-target)$/;
const NO_ACTION = /^(save-|shake-off|check-|initiative)/;
const MEANT = {
  modifierList: (k, c, old, now) => (NAMES_AN_ACTION.test(k) ? "4.6 row 8 (decision 8b): a rule that names an Action (Cornered) shows an n/a chip on the other rolls, and its own chip on that Action (no longer hooks.mjs stateBoonChips)"
    : NAMES_A_CREATURE.test(k) && /only against/.test(now ?? "") ? "4.6 row 8: a rule aimed at a creature the roll isn't against (Feint (Boon) with another target) shows an n/a chip with its reason"
      : /^(effects:Hide \(Tier 3\)|synth:act-vs-origin)$/.test(k) ? "4.6 row 2 (decision 6): Hide (Tier 3)'s Bane goes on the hider's line only, one entry for that target"
        : /^(conditions:Provoked|synth:act-vs-notorigin)$/.test(k) && NO_ACTION.test(c) ? "2.6: a Save or a Check has no Action, so \"whose targets include its origin\" is unknown there (in play they have no targets)" : ""),
  saveRowMods: (k, c, old, now) => { const a = JSON.parse(old), b = JSON.parse(now ?? "{}"); return a.boon === b.boon && a.bane === b.bane && a.favored === b.favored && a.why.join() === b.why.join() ? "4.6 row 7 (decision 5b): the Save's row reads the saver's \"rolls against them\" rules turned around (Vulnerable from its rule, no longer its status): the same numbers, the entry is the rule's" : ""; },
  reactionFields: k => (/^actions:(Catch the Blade|Steel Rebound|Shield Wall)$/.test(k) ? "v0.0.748 (Lucas on v0.0.747): Catch the Blade and Steel Rebound trigger when a [Melee, Strike] Action damages you (selfDamage); Shield Wall's Interrupt is held before the Strike's roll (wouldStrike)" : ""),
  insideFor: (k, c) => (k === "synth:row-not-ap1" && /^(none|fire-t1)$/.test(c) ? "2.6 (4.6 row 10): a row that asks \"not for 1 AP\" of a context with no AP is unknown, so off (it was on)" : "")
};
// v0.0.749 (stage 4, 4.6 row 9): the words are the table's (t506); an entry whose only difference is its words (an n/a chip's reason, the rule's
// sentence, an extra damage's why) is meant. A list keeps its entries, their order and every other field.
const WORDS = new Set(["sentence", "endsSentence", "gateClause", "hoverCardText"]);
const modFields = line => { const p = String(line).split("|"), f = p.slice(-13); return [p.slice(0, -13).join("|"), ...f]; };
const sameBut = (a, b, skip) => a.length === b.length && a.every((x, i) => skip.includes(i) || x === b[i]);
const wordsOnly = {
  modifierList: (old, now) => { const a = JSON.parse(old), b = JSON.parse(now ?? "[]"); return a.length === b.length && a.every((x, i) => sameBut(modFields(x), modFields(b[i]), [7, 9])); },
  bonusesNotNow: (old, now) => { const a = JSON.parse(old), b = JSON.parse(now ?? "[]"); return a.length === b.length && a.every((x, i) => JSON.stringify({ ...JSON.parse(x), why: 0 }) === JSON.stringify({ ...JSON.parse(b[i]), why: 0 })); }
};
wordsOnly["modifierList:against"] = wordsOnly.modifierList;
for (const [fn, f] of Object.entries(wordsOnly)) { const was = MEANT[fn]; MEANT[fn] = (k, c, old, now) => was?.(k, c, old, now) || (f(old, now) ? "4.6 row 9 (decision 8c, v0.0.749): the n/a reasons and the sentences are the words table's (t506)" : ""); }
const meantSeen = new Set();
console.log("--- parity with v0.0.744's readers (frozen)");
for (const fn of [...new Set([...Object.keys(frozen.answers), ...Object.keys(packed)])]) {
  if (WORDS.has(fn)) { console.log(`--   ${fn}: replaced by the words table (t506; 4.6 row 9)`); continue; }
  const F = frozen.answers[fn], N = packed[fn];
  if (!F || !N) { check(`${fn}: in both`, false, { frozen: !!F, now: !!N }); continue; }
  const diffs = [];
  for (const k of new Set([...Object.keys(F.keys), ...Object.keys(N.keys)])) {
    const fo = (F.keys[k] ?? "").split(","), no = (N.keys[k] ?? "").split(",");
    F.ctx.forEach((c, i) => {
      const old = fo[i] === undefined || fo[i] === "" || fo[i] === "-1" ? undefined : frozen.table[Number(fo[i])];
      const j = N.ctx.indexOf(c), nv = j < 0 || no[j] === undefined || no[j] === "" || no[j] === "-1" ? undefined : table[Number(no[j])];
      const why = old !== nv && MEANT[fn]?.(k, c, old, nv);
      if (why) meantSeen.add(`${fn}: ${why}`);
      else if (old !== nv) diffs.push([k, c, old, nv]);
    });
    N.ctx.forEach((c, j) => { if (!F.ctx.includes(c) && no[j] !== "-1" && no[j] !== undefined) diffs.push([k, c, undefined, table[Number(no[j])]]); });
  }
  if (process.argv.includes("--diffs")) for (const d of diffs) console.log("DIFF", fn, JSON.stringify(d).slice(0, 1500));
  check(`${fn}: ${Object.keys(F.keys).length} keys x ${F.ctx.length} contexts answer as frozen`, !diffs.length, diffs.slice(0, 3));
}
console.log("--- the named exceptions met (final-spec 4.6)");
for (const w of [...meantSeen].sort()) console.log(`  ${w}`);
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
