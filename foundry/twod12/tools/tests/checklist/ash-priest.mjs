// foundry/to-test.md, ash-priest (v0.0.836): "Ash Priest" (a playtest item).
// Do: When the Ash Priest acts: Word of Ash, Choking Smoke on two PCs, its Sermon of Ash Aura on an ally's Save, Feed the Pyre when an Acolyte goes Down.
// Expect: [R] Psychic damage; Half-Blinded (EoT) or Hindered (EoT) on a Tier 3; an ally in the Aura (2 squares) has 1 Boon on its Save; Feed the
// Pyre is offered and rolls Word of Ash on the one who downed the Acolyte.
import { ash, check, needsEyes, stale, done } from "./_ash.mjs";
const K = await ash();
const pr = K.actor("Ash Priest");
const wa = K.own(pr, "Word of Ash", "action")?.system.versions[0];
check("Word of Ash deals [R] Psychic (Resolve pool) on Tiers 2 and 3", !!wa && [...wa.t2, ...wa.t3].every(p => p.pool === "M" && p.subtype === "Ps"), wa && { t2: wa.t2, t3: wa.t3 });
check("its Tier 3 gives Half-Blinded (EoT)", /half-blinded\|eot/.test(wa?.x3 ?? ""), wa?.x3);
if (!/hindered/.test(wa?.x3 ?? "")) stale("\"or Hindered (EoT)\": Word of Ash's Tier 3 now gives only Half-Blinded (EoT).");
if (!K.own(pr, "Choking Smoke")) stale("Choking Smoke: the Priest no longer has it (Censer Smoke took its place in v0.0.890; test n890-priest covers it).");
const ser = K.own(pr, "Sermon of Ash", "feature"), aura = ser?.system.rules?.find(r => r.ruleType === "aura");
const boon = K.world.byUuid.get(aura?.inside?.[0]?.effect?.uuid);
check("Sermon of Ash is a 2-square Aura giving allies (and the Priest) an Effect", aura?.size === 2 && aura.inside[0].affects === "allies" && aura.inside[0].alsoOrigin, aura);
check("that Effect gives 1 Boon on its bearer's Saves", boon?.system?.rules?.some(r => r.ruleType === "rolls" && r.boonsAndBanes?.boons === 1 && r.when?.includes("roll:save")), boon?.system?.rules);
const fp = K.own(pr, "Feed the Pyre", "action");
check("Feed the Pyre is offered when an Ashbound ally goes Down, against the one who downed it", fp?.system.reaction && fp.system.trigger.when.includes("target:becomes:down") && fp.system.reactsTo === "user", fp?.system.trigger);
if (!/Word of Ash/.test(JSON.stringify(fp?.system.versions ?? []))) stale("\"rolls Word of Ash\": since v0.0.890 Feed the Pyre makes the one who downed the Acolyte Daunted of the priest (EoT) with no roll (test n890-priest).");
needsEyes("The Aura's 2 squares on the map and the Boon showing in an ally's Save window; the Reactions message offering Feed the Pyre.");
done();
