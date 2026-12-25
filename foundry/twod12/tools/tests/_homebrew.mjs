// What a homebrewer makes, for a test: an Effect, a Feature or an Action written for the test (never a card), on a creature of the compendiums, in the
// checklist's kit (checklist/_kit.mjs: the real modules and data models, no Foundry).
//   const H = await homebrew();  const { K } = H;
//   H.rule(ruleType, keys)          a rule with an id
//   H.effect(name, rules, system)   an Effect item in the world; H.put(actor, item, origin, over) puts it on a creature through effects.mjs createEffect
//   H.own(actor, type, name, system) a Feature, an Action, a weapon... in the creature's items (its data prepared again)
//   H.issues(system, host)          what the check says of it
import { table } from "./checklist/_b-table.mjs";
let seq = 0;
export async function homebrew() {
  const K = await table(), R = await K.mod("fxrules"), E = await K.mod("effects");
  const id = p => `${p}${String(++seq).padStart(16 - p.length, "0")}`;
  const H = {
    K, R, E,
    rule: (ruleType, o = {}) => ({ id: `r${++seq}`, ruleType, ...o }),
    effect(name, rules, system = {}) {
      const it = new K.MiniItem({ _id: id("hbfx"), name, type: "effect", img: "x.svg", system: { rules, ...system }, flags: {} }); it.prepare(); game.items.set(it.id, it); return it;
    },
    async put(actor, item, origin = null, over = null, extra = {}) {
      const before = new Set(actor.effects.map(e => e.id));
      await E.createEffect(actor, item, origin ? (origin.actorUuid ? origin : E.originInfo(origin.uuid)) : null, over, extra);
      return actor.effects.filter(e => !before.has(e.id))[0] ?? null;
    },
    own(actor, type, name, system = {}, flags = {}) {
      const it = new K.MiniItem({ _id: id("hbit"), name, type, img: "x.svg", system, flags }, { parent: actor }); actor.items.set(it.id, it); actor.prepare(); return it;
    },
    issues: (system, host = "effect") => R.itemIssues(system, { host })
  };
  return H;
}
