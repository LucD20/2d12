// foundry/to-test.md, n863-feed-on-misery (v0.0.863): "Feed on Misery adds 1d8! once a round". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const B = await K.mod("bonus");
const t = K.actor("Tirza (level 1)");
await K.learn(t, "Mind Needle");   // v0.0.937: not one of its spells or Talents any more
const mn = K.own(t, "Mind Needle", "action"), v = mn.system.versions[0];
const riled = K.actor("Goblin Sneak"), plain = K.actor("Goblin Sneak");
const E = await K.mod("effects"), by = (a, actionName, traits) => ({ ...E.originInfo(a.uuid), cause: { actionName, tier: 2, ap: 1, traits } });
await K.give(riled, "Riled", { value: 1, rounds: 1, origin: by(t, "Hexing Stare", ["spell", "witch"]) });
const traits = [...mn.system.traits];
const on = B.collectBonuses(t, traits, 2, { target: riled, version: v }), off = B.collectBonuses(t, traits, 2, { target: plain, version: v });
const fom = on.find(x => /Feed on Misery/.test(x.effect ?? x.name ?? ""));
check("Mind Needle on a Riled goblin: Feed on Misery adds 1d8! [R] Psychic (bonus.mjs collectBonuses, the spell's own pool and subtype)", !!fom && /1d8!/.test(fom.dmg ?? fom.dice ?? JSON.stringify(fom)) && (fom.pool === "M") && /Ps/.test(fom.sub ?? fom.subtype ?? ""), on);
check("on a goblin with no condition: nothing", !off.some(x => /Feed on Misery/.test(x.effect ?? x.name ?? "")), off);
const w2 = K.actor("Tirza (level 1)"), hit = async (name, origin) => { const g = K.actor("Goblin Sneak"); await K.give(g, name, { value: name === "Riled" ? 1 : undefined, rounds: 1, origin }); return B.collectBonuses(t, traits, 2, { target: g, version: v }).some(x => /Feed on Misery/.test(x.effect ?? x.name ?? "")); };
check("v0.1.40: not for another Witch's hex, nor for a condition from one of Tirza's Actions that isn't [Witch]", !(await hit("Riled", by(w2, "Hexing Stare", ["spell", "witch"]))) && !(await hit("Riled", by(t, "Basic Attack", ["strike"]))));
check("Crooked Step's curse: only once Lay a Hex made it [Witch]", !(await hit("Crooked Step", by(t, "Crooked Step", ["spell"]))) && (await hit("Crooked Step", by(t, "Crooked Step", ["spell", "witch"]))));
const rule = K.own(t, "Feed on Misery", "feature").system.rules[0];
check("once a round (its rule)", rule.oncePer === "round", rule);
needsEyes("That the second hit in the same round gets no 1d8! (the round's use is marked by the live roll), and the damage card listing it.");
done();
