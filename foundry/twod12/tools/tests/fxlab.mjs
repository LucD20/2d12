// v0.1.FX (the Effects review): a homebrew item on a table. The checklist kit (its creatures, map, fights and turns) with a short way to write an
// Effect or a Feature by hand, put it on a creature through effects.mjs createEffect, and end turns as Foundry does. Not a test by itself:
//   const L = await lab();  const ward = L.item("Ward", { rules: [L.rule("stats", { stat: "speed", amount: 1 })] });  await L.put(orc, ward, { origin: kaela });
import { table, fight, pause, until } from "./checklist/_b-table.mjs";
export async function lab() {
  const K = await table();
  const [E, RQ, R] = await Promise.all(["effects", "rulequery", "fxrules"].map(m => K.mod(m)));
  let n = 0, fails = 0;
  const rule = (ruleType, o = {}) => ({ id: `lab${++n}`, ruleType, ...o });
  /** A homebrew item of the world (an Effect by default). */
  const item = (name, sys = {}, type = "effect", flags = {}) => {
    const it = new K.MiniItem({ _id: `lab${String(++n).padStart(13, "0")}`, name, type, img: "icons/svg/aura.svg", system: { rules: [], ...sys }, flags });
    it.prepare(); game.items.set(it.id, it); return it;
  };
  /** Puts it on a creature; returns the applied Effect (null: it wasn't made). */
  const put = async (actor, it, { origin = null, over = null, cause = null, extra = {} } = {}) => {
    const had = new Set(actor.effects.map(e => e.id));
    await E.createEffect(actor, it, origin ? { ...E.originInfo(origin.uuid), ...(cause ? { cause } : {}) } : null, over, extra);
    return actor.effects.find(e => !had.has(e.id)) ?? null;
  };
  /** The next turn, as Foundry V14 plays it with Skip Defeated on: a Defeated creature's place is passed over in one step. */
  const next = async c => {
    const prior = { round: c.round, turn: c.turn, combatantId: c.combatant.id, tokenId: c.combatant.tokenId };
    do { c.turn += 1; if (c.turn >= c.turns.length) { c.turn = 0; c.round += 1; } } while (c.combatant?.defeated);
    Hooks.callAll("combatTurnChange", c, prior, {});
    await pause(40);
  };
  const say = (label, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}: ${JSON.stringify(got)}${ok ? "" : ` (should be ${JSON.stringify(want)})`}`); return ok; };
  const done = () => { console.log(fails ? `${fails} FAILED` : "all ok"); setTimeout(() => process.exit(fails ? 1 : 0), 300); };
  const names = a => a.effects.map(e => e.name);
  return { K, E, RQ, R, rule, item, put, next, say, done, names, fight: (actors, o) => fight(K, actors, o), pause, until };
}
