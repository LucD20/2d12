// Small shared pieces of the Ash Cult tests (n889-kindling, n887-*, n890-priest, n892-templar, ash-*): on top of _kit-ash.mjs.
import { ashKit } from "./_kit-ash.mjs";
export * from "./_kit.mjs";
const F = "twod12";
export async function ash() {
  const K = await ashKit();
  const CC = await K.mod("chatcards"), CD = await K.mod("ccdamage"), AC = await K.mod("actioncard");
  /** What a creature keeps of these damage parts after its Resistance / Weakness / Immunity (the chat card's own math: dmgModsOf + afterResist). */
  K.after = (actor, comps) => { const mods = CD.dmgModsOf(actor); const a = CC.afterResist(comps, mods); return { B: a.B, M: a.M, lines: CC.dmgModsFor(comps, mods).map(x => x.label), mods }; };
  /** The card as text (actioncard.mjs buildSoloCard on the creature's own item). */
  K.card = async (actor, name) => { const it = K.own(actor, name); if (!it) throw new Error(`${actor.name} has no ${name}`); return K.text(await AC.buildSoloCard(it, { actor })); };
  return K;
}
