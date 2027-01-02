// foundry/to-test.md, w949-ragde-looks (v0.0.949): "What code can't see: Heat Haze's uses and Saves".
// Do: When Ragde (level 1) uses Heat Haze a second time in an encounter.
// Expect: The first use had no "Used this encounter" warning, the second has it.
// Do: When he places it with "You too" on.
// Expect: He gets his own Save on the map.
// On the whole system started (_x-d.mjs): Heat Haze from its real window, the area bar's "You too" pressed, the Save rolled from the card.
import { bench, check, needsEyes, note, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, HH = "Heat Haze";
const start = async orcCol => { const r = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"); await T.fight([r, 2, 2], [orc, orcCol, 2]); T.aim(r); await T.mode(r, "Channel Elements", "Fire Gate"); T.aim(r); return { r, orc }; };
const warns = w => K.text(w.element.querySelector(".rd-warns")?.innerHTML), warned = w => /Used this encounter/.test(warns(w));
/** The 1 AP used: what its window warns of; "You too" on, or not. */
const one = async (a, you) => { let warn = null, says = "", mine = null; T.aim(a);
  const r = await T.use(a, HH, async (w, n) => { if (n > 1) return w.close(); warn = warned(w); says = warns(w); w.element.querySelector("button.rd-go")?.click(); await T.until(() => T.bar()?.querySelector(".lb-you"), 2000); if (you) await T.press(T.bar()?.querySelector(".lb-you")); await T.press(T.bar()?.querySelector(".lb-main"), undefined, 200); });
  const msg = r.msgs.find(m => m.getFlag(F, "saveCard")) ?? null; mine = (msg?.getFlag(F, "saveCard").rows ?? []).map(x => x.name); return { warn, says, rows: mine, msg }; };

const { r } = await start(12), first = await one(r, true);
check('its first use: no "Used this encounter" warning', first.warn === false && !!first.msg && first.says === "", { says: first.says });
{ // an Unfailing Action's Tier 1: used this turn, its Frequency kept (usage.mjs markUsed)
  const U = await K.mod("usage"), it = r.items.find(x => x.type === "action" && x.system.frequency === "encounter" && x.name !== HH), why = () => U.isFaded(r, it).why, w0 = why();
  await U.markUsed(r, it, { keepFrequency: true, thisTurn: false }); const w1 = why(); await U.markUsed(r, it, { keepFrequency: true }); const w2 = why();
  check("an Unfailing Tier 1 still blocks the turn, and keeps its Frequency", w0 === "" && w1 === "" && w2 === "Used this turn", [it?.name, w0, w1, w2]); await U.unmarkUsed(r, it);
}
check('with "You too" on, alone in the area, he gets his own Save on the card', first.rows.join() === "Ragde (level 1)", first.rows);
const tier = first.msg ? await T.save(first.msg, 1, 2, "Ragde (level 1)") : 0;
check("and he can roll it", tier === 1, tier);
await T.end(); await T.end(); let again = null; T.aim(r); await T.use(r, HH, async w => { again = warned(w); await w.close(); });
check("its second use, on a later turn, has the warning", again === true, again);
const s2 = await start(3), both = await one(s2.r, true);
check('with "You too" on and an orc in the area too, each has a Save', both.rows.length === 2 && both.rows.includes("Ragde (level 1)"), { rows: both.rows, why: "actions.mjs, the several-targets loop: the user is left out unless areaSet.self, and the bar's \"You too\" doesn't reach it" });

needsEyes("His Save asked on the map, on his player's screen.");
done(); process.exit();
