// foundry/to-test.md, n863-mind-needle-exposed (v0.0.881, Rev 1): "Mind Needle's Strained line lowers the target's Cover". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const FA = await K.mod("facts"), RQ = await K.mod("rulequery");
const t = K.actor("Tirza (level 1)");
await K.learn(t, "Mind Needle");   // v0.0.937: not one of its spells or Talents any more
const r = K.actor("Ragde (level 1)"), gob = K.actor("Goblin Sneak");
const card = await K.card(t, "Mind Needle");
check("the card's Strained line: on Tier 3, a button giving the target Mind Needle (Exposed), its Cover 1 level lower (EoT)", /Strained On Tier 3.*@Effect\[Compendium\.twod12\.effects\.Item\.DxuPLEdpnoqpl8Oz\|who:targets\|on:3\]\{reduced by 1 level\} \(EoT\)/.test(card), card.slice(card.indexOf("Strained"), card.indexOf("Strained") + 250));
const ex = K.item("Mind Needle (Exposed)", "effects"), rule = ex.system.rules[0];
check("Mind Needle (Exposed): rolls against it ignore one Cover level, for its enemies who aren't its origin, until the end of the turn", rule.whoseRolls === "againstThem" && rule.ignores?.oneCoverLevel && rule.when.includes("user:enemy") && JSON.stringify(rule.when).includes('{"not":"user:is:origin"}') && ex.system.ends.duration.until === "endOfTurn", { rule, ends: ex.system.ends });
await K.put(gob, ex, t);
const fx = gob.effects.find(e => e.name.startsWith("Mind Needle (Exposed)"));
check("put on the goblin, its origin is Tirza", fx?.origin === t.uuid, fx?.origin);
needsEyes("Ragde's roll window showing Low Cover (one level lower, naming Mind Needle (Exposed)) and Tirza's own still Medium (the roll's facts about who rolls, on the live roll).");
done();
