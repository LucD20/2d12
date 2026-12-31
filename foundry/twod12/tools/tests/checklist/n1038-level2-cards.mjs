// foundry/tested-by-code.md, n1038-level2-cards (v0.1.31): "Level 2's spells, Talents and Features on a creature".
// v0.1.31 (level 2 in Foundry): what the new spells, Talents and Features leave on a creature, played in a fight with the shipped cards: Brittle
// Frost's Weaknesses follow the armor worn; Root Anchor gives Steadiness and a Boon on Body Saves alone; Veiled Cast's Boon is on a [Spell]
// alone; Cutting Feint's Bane is against its origin alone; a spell's Circle is its higher number.
import { magicKit, check, done } from "./_c-magic.mjs";
const K = await magicKit(), E = await K.mod("effects"), RQ = await K.mod("rulequery"), D = await K.mod("defense"), I = await K.mod("inline"), M = await K.mod("magic");
const kaela = K.actor("Kaela (level 1)"), durnik = K.actor("Durnik Hearthguard (level 1)"), orc = K.actor("Orc Warrior");
K.place(kaela, 2, 5); K.place(durnik, 3, 5); K.place(orc, 4, 5); for (const a of [kaela, durnik, orc]) { a.token.isOwner = true; a.token.disposition = a === orc ? -1 : 1; }
await K.fight(kaela, durnik, orc);
const give = async (name, to, from) => { await E.applyEffects([K.item(name, "effects").uuid], [to.uuid], E.originInfo(from.uuid)); const e = [...to.effects].find(x => x.name.startsWith(name)); if (!e) throw new Error(`${name} isn't on ${to.name}`); return e; };
const clear = async a => { for (const e of [...a.effects]) await e.delete(); };
const weak = (a, s) => RQ.resistRulesFor(a).filter(x => x.rule.stat === "weakness" && String(x.rule.subtype).toLowerCase().startsWith(s)).length;

console.log("--- 1. Circle and Affinity");
check("the Circle is the higher number", M.circleOf("Fire 1 • Evocation 1") === 1 && M.circleOf("Fire 2 • Evocation 1") === 2 && M.circleOf("Fire 1 • Evocation 3") === 3 && M.circleOf("") === 0);
check("its words", M.circleTip("Fire 2 • Evocation 1") === "Circle 2. Needs Fire Affinity 2 and Evocation Affinity 1." && M.circleTip("") === "", M.circleTip("Fire 2 • Evocation 1"));

console.log("--- 2. Brittle Frost");
const seen = a => ({ Co: weak(a, "co"), Bl: weak(a, "bl") });
const before = seen(durnik), bare = seen(kaela);
await give("Brittle Frost (Tier 2)", durnik, kaela); await give("Brittle Frost (Tier 2)", kaela, orc);
console.log("  in Plate:", JSON.stringify(before), "->", JSON.stringify(seen(durnik)), "| in Cloth:", JSON.stringify(bare), "->", JSON.stringify(seen(kaela)));
check("Tier 2 in Plate: Blunt, not Cold", JSON.stringify(seen(durnik).Bl) !== JSON.stringify(before.Bl) && JSON.stringify(seen(durnik).Co) === JSON.stringify(before.Co));
check("Tier 2 in Cloth: Cold, not Blunt", JSON.stringify(seen(kaela).Co) !== JSON.stringify(bare.Co) && JSON.stringify(seen(kaela).Bl) === JSON.stringify(bare.Bl));
await clear(durnik); await clear(kaela);

console.log("--- 3. Root Anchor");
const steady = () => D.steadinessOf(durnik).total, s0 = steady(), saveOf = attr => I.saveStartMods(durnik, { attr, traits: [] }, {}, new Set(["strike"])).fx.filter(m => m.match).reduce((n, m) => n + (m.boons || 0), 0);
const b0 = saveOf("body"), m0 = saveOf("mind");
await give("Root Anchor", durnik, kaela);
check("on solid ground: +2 Steadiness", steady() === s0 + 2, [s0, steady()]);
check("1 Boon on Body Saves, none on Mind Saves", saveOf("body") === b0 + 1 && saveOf("mind") === m0, [b0, saveOf("body"), m0, saveOf("mind")]);
await clear(durnik);

console.log("--- 4. The Banes and the Boon on a roll");
const mods = (actor, traits, target) => E.modifierList(actor, new Set(["__action", "__attack", ...traits]), [target]).filter(x => x.match).map(x => x.name ?? x.label);
const has = (list, n) => list.some(x => String(x).startsWith(n));
await give("Cutting Feint (Bane)", orc, durnik);
const vsD = mods(orc, ["strike", "melee"], durnik), vsK = mods(orc, ["strike", "melee"], kaela);
console.log("  against Durnik:", vsD.join(", ") || "-", "| against Kaela:", vsK.join(", ") || "-");
await give("Veiled Cast", kaela, kaela); await (await K.mod("effects")).setValued(kaela.effects.find(e => /^Veiled Cast/.test(e.name)), 1);   // v0.1.37: X
check("Cutting Feint: the Bane is against its origin alone", has(vsD, "Cutting Feint") && !has(vsK, "Cutting Feint"), [vsD, vsK]);
const cast = mods(kaela, ["spell", "power", "__circle:1"], orc), stab = mods(kaela, ["strike", "arms"], orc);
check("Veiled Cast: the Boon is on a [Spell], not on another Action", has(cast, "Veiled Cast") && !has(stab, "Veiled Cast"), [cast, stab]);
done();
