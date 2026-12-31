// v0.0.879 (E10 of foundry/party1-auto-plan.md, Borrowed Pace; Lucas, 2026-12-19: "Build both", the copy lasts "Same as hers"): the moment
// effectGain for an Effect's own rules (atMoment). When a creature gains an Effect, every other creature on the scene whose atMoment rule of that
// moment holds (its `when` over the moment's facts: target is the creature gaining it, applied is the Effect; target:is:origin names the rule's
// own origin) does what it says. copiesApplied: it gains the same Effect, with the same duration (the same over). A copy is never copied again.
import { giveFx } from "./byhand.mjs";   // v0.1.52
import { esc } from "./util.mjs";
import { rulesOfType, momentFacts, hostFacts, triggerTest } from "./rulequery.mjs";

/** Pure over the facts: the { holder, rule, effect } whose effectGain rule holds when `gainer` gains `applied` (effects.mjs gainView). */
export function copiesFor(holders, gainer, applied) {
  const out = [];
  for (const h of holders ?? []) {
    if (!h || h === gainer || h.uuid === gainer?.uuid) continue;
    for (const { rule: r, effect: e } of rulesOfType(h, "atMoment")) {
      if (r.moment !== "effectGain" || r.does !== "copiesApplied") continue;
      const mf = momentFacts("effectGain", { self: h, targets: [{ actor: gainer }], applied });
      const res = triggerTest(r.when ?? [], { facts: hostFacts(mf.facts, e, r), targets: mf.targets });
      if (res.answer === "holds") out.push({ holder: h, rule: r, effect: e });
    }
  }
  return out;
}

/** After `gainer` gained `item` (effects.mjs createEffect): the copies. over.copied marks a copy (it isn't copied again). */
export async function afterEffectGained(gainer, item, origin, over = null, extra = {}) {
  if (over?.copied || !gainer || !item?.uuid || !globalThis.canvas?.ready) return 0;
  const { gainView } = await import("./effects.mjs");
  const holders = [...new Map((canvas.tokens?.placeables ?? []).filter(t => t.actor).map(t => [t.actor.uuid, t.actor])).values()];
  let n = 0;
  for (const c of copiesFor(holders, gainer, gainView(item, over, extra))) {
    const same = { ...(over ?? {}) }; delete same.gainAsked;   // asked again for the holder
    await giveFx([item.uuid], [c.holder.uuid], origin, { ...same, copied: true }, { lead: `<b>${esc(c.effect?.name ?? "")}</b>:` });
    n++;
  }
  return n;
}
