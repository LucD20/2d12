// Run with: node tools/tests/run.mjs t679 (build the packs first)
// v0.1.FX (the Effects review, R10, C6): what a creature's Rolls ignore (Cover, the Range and Engaged Banes, a Condition) and "flanks with any ally" ask
// their terms about the target too, and about the Action's name, Path and weapon. Before, "Their Rolls ignore Low cover, against a Bloodied target" ignored
// it against every target, and Gang Up with a term flanked always. The roll window of real uses: its Banes, each rule on a homebrew Feature.
import { homebrew } from "./_homebrew.mjs";
import { aim, use } from "./checklist/_kit-chain.mjs";
import { check, done } from "./checklist/_kit.mjs";
const H = await homebrew(), { K, R } = H, AU = await K.mod("automation"), E = await K.mod("effects"), FL = await K.mod("flanking"), I = await K.mod("inline"), { setAP } = await K.mod("combat");
const J = JSON.stringify;
const me = K.actor("Kaela (level 1)"), hurt = K.actor("Orc Warrior", { name: "Hurt Orc" }), hale = K.actor("Orc Warrior", { name: "Hale Orc" }), wolves = [K.actor("Wolf", { name: "Wolf A" }), K.actor("Wolf", { name: "Wolf B" })];
const allies = [K.actor("Durgan (level 1)"), K.actor("Aveline (level 1)")];
// 10 squares away each (a Hunting Bow's far range), a wolf in the way (Low cover), an ally beside it (Engaged with another)
K.place(me, 5, 5); K.place(hurt, 15, 5); K.place(wolves[0], 10, 5); K.place(allies[0], 16, 5); K.place(hale, 5, 15); K.place(wolves[1], 5, 10); K.place(allies[1], 5, 16);
const fight = K.combat(me, hurt, hale, ...wolves, ...allies); await setAP(fight.combatants.contents[0], 4);
await hurt.update({ "system.damage.bodyLethal": hurt.system.bdt });
check("one orc is Bloodied, the other isn't", hurt.system.bloodied && !hale.system.bloodied);
const f = H.own(me, "feature", "HB Rule", { rules: [] });
const withRule = async (o, ask, on = f) => { const r = H.rule("rolls", { whoseRolls: "theirs", ...o }); const bad = R.ruleIssues(r, { host: on.type }); if (bad.length) check("the check accepts the rule", false, bad); on.system.rules = [r]; try { return await ask(); } finally { on.system.rules = []; } };
const base = { targets: "One creature", vs: "armor", versions: [{ ap: 1, t2: [{ pool: "B", dice: "1d4", subtype: "Fi" }] }] };
const bolt = H.own(me, "action", "HB Bolt", { ...base, distance: "30", traits: ["power", "ranged", "spell", "strike"], ranks: "Fire 1" }), wave = H.own(me, "action", "HB Wave", { ...base, targets: "Two creatures", distance: "30", traits: ["power", "ranged", "spell", "strike"], ranks: "Water 1" });
for (const w of me.itemTypes.weapon) w.system.wielded = false;
const bow = H.own(me, "weapon", "HB Bow", { ...structuredClone(K.item("Hunting Bow", "weapons").system), wielded: true });
const shot = H.own(me, "action", "HB Shot", { ...base, distance: "Weapon", traits: ["ranged", "weapon", "strike"] }), volley = H.own(me, "action", "HB Volley", { ...base, targets: "Two creatures", distance: "Weapon", traits: ["ranged", "weapon", "strike"] });
/** What the roll window counts against these creatures (its model's chips that start on): "Low cover vs. Hurt Orc". */
const lines = async (item, ...at) => { aim(me, ...at); const r = await use(K, me, item, { tier: null }); return r.inp.chips.filter(c => c.start === "on" && c.kind !== "boon").map(c => `${c.label}${at.find(a => a.uuid === c.scope) ? ` vs. ${at.find(a => a.uuid === c.scope).name}` : ""}`).sort(); };
const has = (l, re) => l.filter(n => re.test(n)).join(" + ") || "none";
const BLOODIED = ["target:bloodied"];
/** A rule against a Bloodied target: gone against the Bloodied orc, there against the other, and its `not` the reverse. */
const bothWays = async (label, o, item, re) => {
  const got = {}, none = has(await lines(item, hurt), re);
  for (const [k, when] of [["is", BLOODIED], ["not", [{ not: "target:bloodied" }]]]) got[k] = await withRule({ ...o, when }, async () => [has(await lines(item, hurt), re), has(await lines(item, hale), re)]);
  check(`${label}, against a Bloodied target`, none !== "none" && got.is[0] === "none" && got.is[1] !== "none" && got.not[0] !== "none" && got.not[1] === "none", { without: none, ...got });
};
console.log("--- one target");
await bothWays("their Rolls ignore Low cover", { ignores: { lowCover: true } }, bolt, /cover/);
await bothWays("their target's Cover counts one level lower", { ignores: { oneCoverLevel: true } }, bolt, /cover/);
await bothWays("their Rolls ignore the Range Banes", { ignores: { rangeBanes: "all" } }, shot, /range/i);
await bothWays("their Rolls ignore the Bane of an Engaged target", { ignores: { engagedTargetBane: true } }, bolt, /^Engaged with/);

console.log("--- two targets of one roll: each its own");
for (const [label, o, item, re] of [["Low cover", { ignores: { lowCover: true } }, wave, /cover/], ["the Range Banes", { ignores: { rangeBanes: "all" } }, volley, /range/i], ["the Engaged target's Bane", { ignores: { engagedTargetBane: true } }, wave, /^Engaged with/]]) {
  const was = await lines(item, hurt, hale), now = await withRule({ ...o, when: BLOODIED }, () => lines(item, hurt, hale));
  check(`${label}: off the Bloodied orc's line, on the other's`, /Hurt Orc/.test(has(was, re)) && /Hale Orc/.test(has(was, re)) && !/Hurt Orc/.test(has(now, re)) && /Hale Orc/.test(has(now, re)), { was: has(was, re), now: has(now, re) });
}

console.log("--- the Action's name, Path and weapon");
for (const [label, when, item, other, on] of [["with their HB Bolt", ["action:name:hb-bolt"], bolt, wave], ["with a Fire spell", ["action:path:fire"], bolt, wave], ["with this weapon (a rule on the bow)", ["weapon:is:host"], shot, bolt, bow]]) {
  const r = await withRule({ ignores: { engagedTargetBane: true }, when }, async () => [has(await lines(item, hurt), /^Engaged with/), has(await lines(other, hurt), /^Engaged with/)], on);
  check(label, r[0] === "none" && r[1] !== "none", r);
}

console.log("--- a Bane of the whole roll (you are Engaged, a Condition): the rule must hold for each target");
await wolves[0].token.update({ x: 600, y: 500 });   // the wolf beside Kaela
const whole = async (o, item, re) => withRule({ ...o, when: BLOODIED }, async () => [[hurt], [hale], [hurt, hale]].reduce(async (p, at) => [...await p, has(await lines(item, ...at), re) === "none"], Promise.resolve([])));
check("You are Engaged (Doomed)", J(await whole({ ignores: { engagedBane: true } }, wave, /^You are Engaged/)) === J([true, false, false]), await whole({ ignores: { engagedBane: true } }, wave, /^You are Engaged/));
await H.put(me, K.item("Pressed", "conditions"));
const conds = at => E.modifierList(me, new Set(["power", "ranged", "strike"]), at).filter(m => /Pressed/.test(m.name) && m.match).length;
{ const got = await withRule({ ignores: { conditions: ["pressed"] }, when: BLOODIED }, () => [[hurt], [hale], [hurt, hale], []].map(at => conds(at))); check("their Pressed: only against the Bloodied orc", conds([hurt]) === 1 && J(got) === J([0, 1, 1, 1]), got); }

console.log("--- a Save Action's own Cover (its target's Save)");
{
  const save = t => I.saveRowMods(t.token, null, [], { user: me, actionTraits: ["ranged", "save", "spell", "__path:fire"], fromYou: true }).why.join();
  await wolves[0].token.update({ x: 1000, y: 500 });
  const was = [save(hurt), save(hale)], now = await withRule({ ignores: { lowCover: true }, when: BLOODIED }, () => [save(hurt), save(hale)]);
  check("Low cover gives no Boon to the Bloodied orc's Save", was.every(w => /cover/i.test(w)) && !/cover/i.test(now[0]) && /cover/i.test(now[1]), { was, now });
}

console.log("--- flanks with any ally");
{
  // Kaela beside each orc with a dagger, the ally of that orc not opposite her
  H.own(me, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
  const near = async (orc, x, y) => { await me.token.update({ x: x * 100, y: y * 100 }); const [a, b] = [me, orc].map(t => t.token.object); return ["melee", "spell"].map(t => FL.flankingMod(a, b, { traits: new Set(["strike", "melee", t]) })?.boons ?? 0); };
  const at = async () => [await near(hurt, 15, 4), await near(hale, 4, 15)];   // Durgan is east of one orc, Aveline south of the other
  check("no rule: no Flanking", J(await at()) === J([[0, 0], [0, 0]]));
  check("Gang Up's own rule, no term: always", J(await withRule({ flanksWithAnyAlly: true }, at)) === J([[1, 1], [1, 1]]), await withRule({ flanksWithAnyAlly: true }, at));
  check("against a Bloodied target", J(await withRule({ flanksWithAnyAlly: true, when: BLOODIED }, at)) === J([[1, 1], [0, 0]]), await withRule({ flanksWithAnyAlly: true, when: BLOODIED }, at));
  check("with a [Spell] Action", J(await withRule({ flanksWithAnyAlly: true, when: ["action:trait:spell"] }, at)) === J([[0, 1], [0, 1]]), await withRule({ flanksWithAnyAlly: true, when: ["action:trait:spell"] }, at));
  await withRule({ flanksWithAnyAlly: true, when: [{ not: "action:trait:spell" }] }, () => check("with no roll in hand (the map's overlay) a term about the Action closes it, its not too", !FL.flanksWithAny(me, null, hurt)));
}
done();
