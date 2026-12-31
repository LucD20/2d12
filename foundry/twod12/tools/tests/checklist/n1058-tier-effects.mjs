// foundry/tested-by-code.md, n1058-tier-effects (v0.1.65; Lucas: "Yes" to the merge): what a Tier gives is a link in its text; the lists by Tier are gone.
// Each of the five Save spells is cast for real (the window, the Save card, the creature's Save), with the Tier's dice fixed.
import { magicKit, aim, use, check, done } from "./_c-magic.mjs";
const K = await magicKit(), I = await K.mod("inline"), raw = K.raw?.actions ?? [];
const t = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte"), orc = K.actor("Orc Warrior");
K.place(t, 5, 5); K.place(aco, 5, 7); K.place(orc, 8, 5);
const c = await K.fight(t, aco, orc);
let round = 1;
const names = a => [...a.effects].map(e => e.name).filter(n => /Brittle|Siphon|Borrowed|Crooked|Anointed/.test(n)).sort();
const len = (a, n) => [...a.effects].find(e => e.name.startsWith(n))?.flags?.twod12?.duration ?? {};
const DICE = { 1: [1, 2], 2: [6, 7], 3: [12, 11] };
const cast = async (who, name, want) => {
  for (const a of [t, aco, orc]) { const ids = [...a.effects].filter(e => /Brittle|Siphon|Borrowed|Crooked|Anointed/.test(e.name)).map(e => e.id); if (ids.length) await a.deleteEmbeddedDocuments("ActiveEffect", ids); }
  await K.round(c, ++round); await c.update({ turn: Math.max(0, c.turns.findIndex(x => x.actor === who)) }); aim(who, orc);
  let k = 0; const dice = DICE[want]; Object.defineProperty(K.ash, "face", { get: () => dice[k++ % dice.length], configurable: true });
  let it = K.own(who, name, "action");
  if (!it) { const src = raw.find(x => x.name === name); [it] = await who.createEmbeddedDocuments("Item", [structuredClone(src)]); }
  const r = await use(K, who, it, { tier: 2 }), msg = r.msgs.find(m => m.getFlag("twod12", "saveCard"));
  await I.saveRollAll(msg); await K.ash.settle();
  return msg.getFlag("twod12", "saveCard")?.rows?.[0]?.result?.tier ?? 0;
};
for (const [who, name, mine] of [[t, "Brittle Frost", []], [t, "Hollow Siphon", []], [t, "Borrowed Pace", ["Borrowed Pace (Pace)"]], [t, "Crooked Step", []], [aco, "Anoint in Ash", []]]) {
  const g = await cast(who, name, 1);
  check(`${name}, Tier 1: the target has 1 Effect of it, the caster ${mine.length ? "their own" : "none"}`, g === 1 && names(orc).length === 1 && names(who).join() === mine.join(), { tier: g, orc: names(orc), caster: names(who) });
  if (name === "Anoint in Ash") check("until the end of the turn", len(orc, "Anointed").until === "endOfTurn", len(orc, "Anointed"));
  else check("for 2 rounds", len(orc, name).until === "rounds" && Number(len(orc, name).rounds) === 2, len(orc, name));
  if (who === t) {
    const g2 = await cast(who, name, 2);
    check(`${name}, Tier 2: the same, for ${name === "Crooked Step" ? 1 : 2} round(s)`, g2 === 2 && names(orc).length === 1 && names(who).join() === mine.join() && Number(len(orc, name).rounds) === (name === "Crooked Step" ? 1 : 2), { tier: g2, orc: names(orc), caster: names(who), len: len(orc, name) });
  }
  const g3 = await cast(who, name, 3);
  check(`${name}, Tier 3: ${name === "Crooked Step" ? "only the shorter one" : "nothing"}`, g3 === 3 && names(orc).join() === (name === "Crooked Step" ? "Crooked Step (Stumble)" : "") && !names(who).length, { tier: g3, orc: names(orc), caster: names(who) });
}
// "Give Effects and Conditions automatically" off: Borrowed Pace's own bonus is offered to Tirza by its full name
const { holdChip } = await K.mod("byhand"), B = K.own(t, "Borrowed Pace", "action").system.versions[0], P = [...B.x1.matchAll(/@Effect\[([^\]]+)\]/g)].map(m => m[1]), before = game.messages.size;
for (const inner of P) await holdChip("Effect", inner, { targets: [{ uuid: orc.uuid, name: orc.name }], actor: t }, I.parseInline("Effect", inner));
const held = [...game.messages].slice(before).flatMap(m => m.getFlag("twod12", "jobs") ?? []);
check("by hand: one for the orc, one for Tirza", held.map(j => `${j.name} > ${j.to}`).join("; ") === "Borrowed Pace > Orc Warrior; Borrowed Pace (Pace) > Tirza", held.map(j => [j.name, j.to]));
const { ActionData } = await K.mod("data"), keys = Object.keys(ActionData.defineSchema().versions.element.fields.fx.fields);
check("a Version has one list of Effects", keys.join() === "all", keys);
done();
