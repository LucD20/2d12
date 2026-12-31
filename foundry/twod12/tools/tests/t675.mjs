// Run with: node tools/tests/run.mjs t675 (build the packs first)
// v0.1.3 (the Effects review, C4, C5, R9, R19, R33): one builder of an Action's facts (rulequery.mjs useFactsOf). The registry (facts.mjs REGISTRY)
// says at which reading points a fact about the Action or its weapon can be asked; this test asks each of them through every real reader of a use:
// where the term holds, where it fails, and its `not`. A fact a reader can't know closes both. Before, each reader built its own set, and forgot some
// ("your Fire spells cost 1 AP" never held; "Actions that aren't Reactions cost 0 AP" made every Reaction free).
// A new fact, or a new reader that forgets one, fails here: give it a case, or a reason.
import fs from "node:fs";
import { homebrew } from "./_homebrew.mjs";
import { check, done, ROOT } from "./checklist/_kit.mjs";

const H = await homebrew(), { K, R, rule } = H;
const X = await K.mod("facts"), Q = await K.mod("rulequery"), HK = await K.mod("hooks"), CR = await K.mod("condrules"), U = await K.mod("usage"), MV = await K.mod("move"), MO = await K.mod("moment");
const FAMILIES = [...X.REGISTRY.values()];
const fams = point => FAMILIES.filter(f => ["action", "weapon"].includes(f.subject) && (f.points ?? []).includes(point));
const J = JSON.stringify, flat = when => { const t = R.normRule({ ruleType: "limits", blocksActions: true, when }).when ?? []; return J(t) === J(when); };

/* ---- the two Actions, and what each fact answers on them */
const c = K.actor("Kaela (level 1)");
const V = ap => ({ ap, tiers: true }), base = { distance: "5", vs: "body" };
const ember = H.own(c, "action", "HB Ember", { ...base, traits: ["spell", "attack"], ranks: "Fire 1 • Evocation 1", frequency: "round", reaction: true, versions: [V(2)] });
const plain = H.own(c, "action", "HB Plain", { ...base, traits: ["weapon", "strike"], frequency: "atwill", versions: [V(1)] });
const wide = H.own(c, "action", "HB Wide", { ...base, traits: ["spell"], ranks: "Fire 1", frequency: "atwill", versions: [V(1), V(3)] });
ember.viaAction = "HB Card";
// each family: a term; its answer on Ember, on Plain, and on Wide read before a Version is chosen (null: nobody knows it, so the term and its `not` close)
const TERMS = {
  "action:trait": ["action:trait:spell", true, false, true], "action:path": ["action:path:fire", true, false, true], "action:school": ["action:school:evocation", true, false, false],
  "action:name": ["action:name:hb-ember", true, false, false], "action:ap": [{ atLeast: ["action:ap", 2] }, true, false, null], "action:circle": [{ atMost: ["action:circle", 1] }, true, null, true],
  "action:frequency": ["action:frequency:round", true, false, false], "action:reaction": ["action:reaction", true, false, false],
  "action:stretch": ["action:stretch:1", false, false, false],
  "action:via": ["action:via:hb-card", true, false, false], "action:chosen": ["action:chosen:host", true, false, false],
  // the weapon: Ember and Wide use none (a thing that isn't there: no), Plain is a [Weapon] Action read without its weapon
  "weapon:property": ["weapon:property:light", false, null, false], "weapon:is": ["weapon:is:host", false, null, false]
};
const REASONS = { "action:targets": "the use's own (U2, R1, R2)", "action:paid": "the use's own (U2)", "action:moved-user": "the use's own (U2)", "action:overcast": "the use's own (U2)", "action:rolls": "the use's own (U2, else what the Version writes)", "action:damaged": "the use's own (U2, once its results land)", "action:affected": "the use's own (U2, once its results land)", "action:with-release": "the use's own (U2)", "action:tier": "the roll's own (R2)" };
check("every fact about an Action or its weapon has a case here", FAMILIES.filter(f => ["action", "weapon"].includes(f.subject) && !TERMS[f.key] && !REASONS[f.key]).length === 0, FAMILIES.map(f => f.key).filter(k => /^(action|weapon):/.test(k) && !TERMS[k] && !REASONS[k]));
check("the terms are read as written", Object.values(TERMS).every(([t]) => flat([t]) && flat([{ not: t }])));

/** A reader, asked one rule: the rule on a homebrew Feature of the creature (its chosen Action: Ember), then taken off. */
const feature = H.own(c, "feature", "HB Rule", { rules: [] });
feature.system.chosenId = ember.id; feature.flags.twod12 = { ...(feature.flags.twod12 ?? {}), chosenId: ember.id };
const withRule = (r, ask) => { feature.system.rules = [r]; try { return ask(); } finally { feature.system.rules = []; } };
const list = [["Ember", ember, 1], ["Plain", plain, 2], ["Wide", wide, 3]];
function reader(name, make, ask, { items = list, terms = TERMS, known = {} } = {}) {
  const wrong = []; let n = 0;
  for (const f of fams("U1")) {
    const row = terms[f.key]; if (!row) continue;
    for (const [label, item, col] of items) {
      const is = (known[f.key] ?? {})[label] !== undefined ? known[f.key][label] : row[col], got = t => withRule(rule(...make([t])), () => !!ask(item));
      const yes = got(row[0]), no = got({ not: row[0] }); n += 2;
      if (yes !== (is === true)) wrong.push(`${label}: ${J(row[0])} ${yes ? "holds" : "fails"}`);
      if (no !== (is === false)) wrong.push(`${label}: not ${J(row[0])} ${no ? "holds" : "fails"}`);
    }
  }
  check(`${name}: ${n} questions`, !wrong.length, wrong);
}

console.log("--- the readers of a use, one rule at a time: each fact, and its not");
const ap = (item, i = 0) => item.system.versions[i], VER = { "action:ap": { Wide: false } };   // read with the Version chosen: Wide's first costs 1 AP
reader("What it costs (AP)", w => ["changesAction", { what: "apCost", toAp: 0, when: w }], i => HK.effectiveAp(c, i, ap(i)) === 0, { known: VER });
reader("What it costs (Surge)", w => ["changesAction", { what: "surgeCost", amount: 1, when: w }], i => HK.effectiveSurge(c, i, ap(i)).cost > HK.effectiveSurge(c, i, ap(i)).base, { known: VER });
reader("Its distance (before a Version is chosen)", w => ["changesAction", { what: "distance", amount: 2, when: w }], i => HK.actionChangesFor(c, i).distance.length);
reader("One more use of its Frequency", w => ["stats", { stat: "frequencyUses", frequency: "round", amount: 1, when: w }], i => U.freqMoreOf(c, i).has("round"));
reader("They can't use it", w => ["limits", { blocksActions: true, when: w }], i => CR.useBlockedWhy(c, { item: i }));
reader("They can't use it, its Version chosen", w => ["limits", { blocksActions: true, when: w }], i => CR.useBlockedWhy(c, { item: i, version: ap(i) }), { known: VER });
reader("The HUD leaves it out", w => ["limits", { blocksActions: true, when: [...w, { not: "self:effect:hb-gate" }] }], i => U.gateHidden(c, i));
reader("It crosses Difficult Terrain", w => ["limits", { ignoresDifficultTerrain: true, when: w }], i => MV.actionTerrain(c, i.name, i) === "dt");

check("a movement hands its Action to that reader", fs.readFileSync(`${ROOT}/module/move.mjs`, "utf8").includes("actionTerrain(actor, actName, actionItemOf(ctx, actor))"));
{
  // dragging the token is the Advance too: the drag answers as the button does (movepay.mjs advanceBlockedBy reads the Advance's whole facts)
  const MP = await K.mod("movepay"), adv = a => Q.basicActionOf(a, "advance");
  for (const [words, when] of [["Actions of 1 AP or less", [{ atMost: ["action:ap", 1] }]], ["anything but Reactions", [{ not: "action:reaction" }]], ["At-will Actions", ["action:frequency:at-will"]], ["Actions of 2 AP or more", [{ atLeast: ["action:ap", 2] }]]]) {
    const a = K.actor("Thaugrim (level 1)"); await H.put(a, H.effect("HB Dazed", [H.rule("limits", { blocksActions: true, when })]), a);
    const button = !!CR.useBlockedWhy(a, { item: adv(a) }), drag = !!MP.advanceBlockedBy(Q.rulesOfType(a, "limits"), a);
    check(`they can't use ${words}: the Advance's button and its drag agree`, button === drag, { button, drag });
  }
}

console.log("--- the readers of one Basic Action: the Advance's toll, the Evade's squares");
const basicTerms = (name, trait) => ({ ...Object.fromEntries(Object.entries(TERMS).map(([k, [t]]) => [k, [t, false]])), "action:name": [`action:name:${name}`, true], "action:trait": trait ? [`action:trait:${trait}`, true] : ["action:trait:move", false], "action:frequency": ["action:frequency:at-will", true], "action:circle": [TERMS["action:circle"][0], null] });
reader("The Advance's toll", w => ["changesAction", { what: "toll", dice: "1d6", orSquares: 1, when: w }], () => HK.tollFor(c, { traits: ["move"], basicKey: "advance" }), { items: [["Advance", null, 1]], terms: basicTerms("advance", "move") });
reader("The Evade's squares", w => ["changesAction", { what: "evadeSquares", squares: 1, when: w }], () => HK.evadeBonus(c) > 0, { items: [["Evade", null, 1]], terms: { ...basicTerms("evade", ""), "action:ap": [{ atLeast: ["action:ap", 2] }, null] } });

console.log("--- a Reaction: the block names it, and the rest of the rule is asked too");
const riposte = H.own(c, "action", "HB Riposte", { ...base, traits: ["weapon", "strike", "melee"], frequency: "round", reaction: true, versions: [V(1)] }), shot = H.own(c, "action", "HB Snap Shot", { ...base, traits: ["ranged"], frequency: "encounter", reaction: true, versions: [V(0)] });
const step = H.own(c, "action", "HB Side Step", { ...base, traits: ["move"], frequency: "round", reaction: true, versions: [V(1)] });
const offs = when => withRule(rule("limits", { blocksActions: true, when }), () => [...[riposte, shot, step].map(i => (CR.reactionsOffWhy(c, { item: i }) ? 1 : 0)), CR.reactionsOffWhy(c) ? 1 : 0].join(" "));
for (const [label, when, want] of [["Reactions", ["action:reaction"], "1 1 1 1"], ["[Melee] Reactions", ["action:reaction", "action:trait:melee"], "1 0 0 0"], ["Reactions or [Move] Actions", [{ or: ["action:reaction", "action:trait:move"] }], "1 1 1 1"],
  ["Round Reactions", ["action:reaction", "action:frequency:round"], "1 0 1 0"], ["Reactions, except [Ranged]", ["action:reaction", { not: "action:trait:ranged" }], "1 0 1 0"], ["[Move] Actions", ["action:trait:move"], "0 0 0 0"]])
  check(`${label}: a [Melee, Strike] one, a [Ranged] one, a [Move] one, any`, offs(when) === want, offs(when));
{
  const why = async (i, when) => { feature.system.rules = [rule("limits", { blocksActions: true, when })]; try { return await MO.blockedWhy(c, i); } finally { feature.system.rules = []; } };
  const all = []; for (const when of [["action:reaction", "action:trait:melee"], [{ atLeast: ["action:ap", 1] }, "action:trait:move"], ["action:trait:strike", { not: "action:reaction" }]]) all.push([await why(riposte, when), await why(shot, when), await why(step, when)].map(x => x || "free").join(" | "));
  console.log("the Reactions prompt (moment.mjs blockedWhy):"); all.forEach(l => console.log(`  ${l}`));
}

console.log("--- useFactsOf at each point: what the caller gives, what the item says, what stays unknown");
const ans = (facts, t) => ({ holds: "yes", fails: "no", unknown: "?" }[X.testWhen([t], Q.hostFacts(facts, { id: "hf", passive: true, hostWeaponId: "w1", hostChosenId: ember.id })).answer]);
const sword = { id: "w1", type: "weapon", system: { traits: new Set(["melee", "light"]) } }, club = { id: "w2", type: "weapon", system: { traits: new Set(["melee"]) } };
const told = { paid: 2, released: true, moved: true, overcast: true, rolls: true, damagedEnemies: 2, affectedEnemies: 2, tier: 3, crit: true, targets: ["Actor.a"], weapon: sword };
const OWN = { "action:paid": { atLeast: ["action:paid", 2] }, "action:with-release": "action:with-release", "action:moved-user": "action:moved-user", "action:overcast": "action:overcast", "action:rolls": "action:rolls", "action:damaged": { atLeast: ["action:damaged", 2] }, "action:affected": { atLeast: ["action:affected", 2] }, "action:tier": { atLeast: ["action:tier", 3] }, "roll:critical": "roll:critical" };
if (Q.useFactsOf) for (const [point, opts] of [["U1", {}], ["U2", {}], ["R1", { roll: true }], ["R2", { roll: true }]]) {
  const say = (item, o) => { const f = Q.useFactsOf(c, item, { ...opts, point, ...o }); return [...fams(point), ...(point === "R2" ? [{ key: "roll:critical" }] : [])].filter(x => x.key !== "action:targets").map(x => { const t = TERMS[x.key]?.[0] ?? OWN[x.key]; return `${x.key} ${ans(f, t)}/${ans(f, { not: t })}`; }).join(", "); };
  console.log(`${point}, Ember, nothing said: ${say(ember, {})}`);
  console.log(`${point}, Ember, all said: ${say(ember, told)}`);
  console.log(`${point}, Plain, said no (0, "", false), with a weapon that isn't Light: ${say(plain, { ap: 0, paid: 0, released: false, moved: false, overcast: false, rolls: false, damagedEnemies: 0, affectedEnemies: 0, tier: 0, crit: false, freq: "", reaction: false, weapon: club })}`);
  console.log(`${point}, no Action known: ${say(null, {})}`);
} else check("useFactsOf", false, "not there");

console.log("--- who builds an Action's facts by hand: each has a reason (a new one: call useFactsOf)");
const ALLOW = { "rulequery.mjs": "the builders themselves; targetMeets takes a set of traits", "effects.mjs": "a roll, from its trait set", "actionrows.mjs": "the roll row of a card, from its trait set", "bonus.mjs": "a roll's damage, from its trait set and what its reader says of the roll (damageRollFacts)",
  "automation.mjs": "a roll, from its trait set (batches 2 and 4)",
  "blood.mjs": "only the Action terms of a stack rule", "checkrecipes.mjs": "a check in the world" };
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[\s;{}(),])\/\/[^\n]*/g, "$1"), seen = new Map();
for (const f of fs.readdirSync(`${ROOT}/module`).filter(f => f.endsWith(".mjs")).sort()) { const n = (strip(fs.readFileSync(`${ROOT}/module/${f}`, "utf8")).match(/\b(?:useFacts|rollFacts)\(/g) ?? []).length; if (n) seen.set(f, n); }
check("no module outside the list", [...seen.keys()].every(f => ALLOW[f]), [...seen.keys()].filter(f => !ALLOW[f]));
check("the list has no dead line", Object.keys(ALLOW).every(f => seen.has(f)), Object.keys(ALLOW).filter(f => !seen.has(f)));
check("the standing facts have one builder too (standingFacts)", !/new FactSet\("S"/.test(strip(fs.readFileSync(`${ROOT}/module/rulequery.mjs`, "utf8"))));
console.log("calls:", [...seen].map(([f, n]) => `${f} ${n}`).join(", "));
done();
