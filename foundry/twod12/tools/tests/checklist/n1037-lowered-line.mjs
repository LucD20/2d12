// foundry/tested-by-code.md, n1037-lowered-line (v0.1.28): a hit lowered to 0 keeps its line in the Encounter Log, and what the Effect took off counts as
// reduced (Lucas, fight 4: an Orc Warrior's Tier 2 on Tirza, under Frays of Sleep, had no damage line).
import { bench, check, done } from "./_x-d.mjs";
const T = await bench(), K = T.K, EL = await K.mod("enclog");
const orc = K.actor("Orc Warrior"), tirza = K.actor("Tirza (level 1)"), gob = K.actor("Goblin Sneak");
const c = await T.fight([orc, 2, 2], [tirza, 3, 2], [gob, 2, 3]);
c.started ??= true;
const frays = K.own(tirza, "Frays of Sleep").system.versions[0].fx.t2[0].uuid;
const hurt = a => a.system.totalDamage, lines = () => EL.logOf(c).filter(e => e.k === "dmg");
const strike = async (face, target = tirza) => {
  const n = lines().length, was = hurt(target);
  T.aim(orc, target); await T.use(orc, "Hamstringing Axe", w => T.roll(w, 2)); T.dice(face);
  const msg = K.messages.findLast(m => m.getFlag?.("twod12", "action")?.itemId || m.getFlag?.("twod12", "action")); await T.damage(msg); await T.until(() => lines().length > n, 600);
  return { took: hurt(target) - was, new: lines().slice(n), text: lines().slice(n).map(e => EL.lineText(e)) };
};
const plain = await strike(1);
check("with no Effect: 1 + 1 on the die, 2 damage, nothing reduced", plain.took === 2 && plain.new.length === 1 && plain.new[0].d.raw === 2 && !plain.new[0].d.reducedBy, plain);
await (await K.mod("effects")).applyEffects([frays], [orc.token.uuid], (await K.mod("effects")).originInfo(tirza.token.uuid));
const zero = await strike(1), z = zero.new[0]?.d ?? {};
check("under Frays of Sleep the same hit deals 0: it has its line", zero.took === 0 && zero.new.length === 1 && z.n === 0, zero);
check("the line says the raw damage and what took it off", z.raw === 2 && z.reducedBy === 2 && /Frays of Sleep/.test(z.reducedNote) && /takes 0 damage \(raw 2, Frays of Sleep.*−2\)/.test(zero.text[0] ?? ""), zero);
check("Tirza is credited with it, as with any reduction", z.reducedSource?.actorUuid === tirza.uuid && z.cards === 2, z);
const some = await strike(5), s = some.new[0]?.d ?? {};
check("a bigger hit: 6 raw, 3 less, 3 taken", some.took === 3 && some.new.length === 1 && s.n === 3 && s.raw === 6 && s.reducedBy === 3, some);
// the log's totals
const st = EL.computeEncounterStats(EL.logOf(c), EL.creaturesOf?.(c) ?? [{ id: tirza.token.id, actorUuid: tirza.uuid, name: "Tirza", side: "pc", maxHp: 40 }]), row = [...st.pcs, ...st.npcs].find(x => /Tirza/.test(x.name));
check("the report: 10 raw, 5 reduced", row?.rawTaken === 10 && row?.reducedTaken === 5, row);
// a Minion's hit its Guard took whole
const n = lines().length;
await EL.logDamageCard({ origin: orc, target: gob, raw: 0, ticks: 0, ticksFrom: 5 });
check("a Minion's hit stopped whole has its line: 0 ticks", lines().length === n + 1 && /0 ticks \(of 5 damage\)/.test(EL.lineText(lines().at(-1))), lines().at(-1));
await EL.logDamageCard({ origin: orc, target: gob, raw: 0 });
check("no damage at all: still no line", lines().length === n + 1);
done(); process.exit();
