// Small shared pieces of Ragde's tests (the Kineticist): the kit, Ragde, his item's Versions by Mode, an Effect from the compendium by uuid.
import { kit } from "./_kit.mjs";
export * from "./_kit.mjs";
export async function rag() {
  const K = await kit();
  const E = await K.mod("effects"), AC = await K.mod("actioncard");
  K.byUuid = u => K.world.byUuid.get(u) ?? null;
  K.version = (actor, name, mode) => K.own(actor, name, "action").system.versions.find(v => !mode || v.mode === mode || String(v.ap) === String(mode));
  K.fxOf = v => (v?.fx?.all ?? []).map(f => K.byUuid(f.uuid)).filter(Boolean);
  K.put = async (actor, fx, from = actor, over = null) => { const before = new Set(actor.effects.map(e => e.id)); await E.createEffect(actor, fx, from ? E.originInfo(from.uuid) : null, over); return actor.effects.filter(e => !before.has(e.id)); };
  K.card = async (actor, name) => K.text(await AC.buildSoloCard(K.own(actor, name, "action") ?? K.own(actor, name), { actor }));
  return K;
}
