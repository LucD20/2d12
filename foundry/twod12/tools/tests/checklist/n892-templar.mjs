// foundry/to-test.md, n892-templar (v0.0.892): "The Ash Templar: Fire, Daunted, the shield and the burning ring".
// Do: In combat, have an Ash Templar hit Thaugrim (level 1) with Searing Cut and Brand of Dread until one lands a Tier 3; then have Tirza (level 1)
// Strike an Ash Acolyte within 2 squares of the Templar; then have the Templar use Pyre Burst with Thaugrim and the Acolyte next to it, and end
// Thaugrim's next turn in the ring.
// Expect: Searing Cut's damage is Fire. Brand of Dread's Tier 3 also makes Thaugrim Daunted of the templar (EoT). Tirza's Strike opens the Reactions
// message with Shield the Faithful; used, the Templar takes the rounded-up half and the Acolyte the rest. Pyre Burst's Tier 1 is [V] 13 + 2d12 Fi;
// its 1 Emanation then becomes a fire Zone (2 rounds) that hits nobody on the spot; Thaugrim takes [V] 2 Fi at his turn's end inside, the Ashbound 0
// (Resistance Fire 2).
import { ash, check, needsEyes, done } from "./_ash.mjs";
const K = await ash();
const SH = await K.mod("share"), FA = await K.mod("facts");
const tem = K.actor("Ash Templar"), aco = K.actor("Ash Acolyte"), th = K.actor("Thaugrim (level 1)");
const sc = K.own(tem, "Searing Cut", "action").system.versions[0];
check("Searing Cut's damage is Fire on every Tier that deals damage, and its Critical", [...sc.t2, ...sc.t3].every(p => p.subtype === "Fi") && /Fi/.test(sc.critical), { t2: sc.t2, t3: sc.t3, crit: sc.critical });
const bd = K.own(tem, "Brand of Dread", "action").system.versions[0];
check("Brand of Dread's Tier 3 adds Daunted of the templar (EoT) (its Tier 3 button)", /@Condition\[daunted\|eot\]/.test(bd.x3) && /of the templar/.test(bd.x3), bd.x3);
const daunted = K.item("Daunted", "conditions");
check("Daunted: 1 Bane on its bearer's rolls while it sees its origin", daunted?.system?.rules?.some(r => r.ruleType === "rolls" && r.boonsAndBanes?.banes === 1 && r.when?.includes("self:sees:origin")), daunted?.system?.rules);
const sf = K.own(tem, "Shield the Faithful", "action");
const w = sf.system.trigger?.when ?? [];
check("Shield the Faithful: an Interrupt on an enemy's direct [Strike] damaging an Ashbound ally within 2 squares", sf.system.reaction && sf.system.reactionKind === "interrupt" && sf.system.trigger.moment === "damage" && ["source:trait:strike", "source:direct", "user:enemy", "target:ally", "target:tag:ashbound"].every(t => w.includes(t)) && w.some(t => t?.atMost?.[0] === "target:distance" && t.atMost[1] === 2), sf.system.trigger);
check("the Acolyte is Ashbound", [...(aco.system.tags ?? [])].includes("ashbound"), [...(aco.system.tags ?? [])]);
check("used, it splits the damage: Half to you (rounded up)", sf.system.heldDamage === "shareHalf", sf.system.heldDamage);
const split = SH.splitComps([{ pool: "B", total: 7, sub: "Sl", subtype: "Sl", formula: "7" }]);
check("7 damage: the Templar takes 4, the Acolyte 3 (share.mjs splitComps)", split.first[0]?.total === 4 && split.rest[0]?.total === 3, split);
const pb = K.own(tem, "Pyre Burst", "action").system.versions[0];
check("Pyre Burst's Tier 1 is [V] 13 + 2d12 Fi", pb.t1.length === 1 && pb.t1[0].pool === "B" && pb.t1[0].dice.replace(/\s/g, "") === "2d12+13" && pb.t1[0].subtype === "Fi", pb.t1);
check("then its 1 Emanation becomes [HT: Turn] [V] 2 Fi for 2 rounds, placed at once (quick), not on entering", /@Template\[emanation\|distance:1\|at:self\|self:yes\|ht:turn\|htdamage:\[V\] 2 Fi\|rounds:2\|quick:yes\]/.test(pb.after), pb.after);
const two = [{ pool: "B", total: 2, sub: "Fi", subtype: "Fi" }];
check("at a turn's end inside: Thaugrim keeps [V] 2 Fi, the Ashbound 0 (Resistance Fire 2)", K.after(th, two).B === 2 && K.after(aco, two).B === 0 && K.after(tem, two).B === 0);
needsEyes("That the Reactions message opens on Tirza's Strike and Shield the Faithful appears in it (the trigger's terms are checked, not the live moment).");
needsEyes("That the ring is placed after the Save cards and hits nobody on the spot, and that Thaugrim's turn end inside it posts the damage.");
done();
