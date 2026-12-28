// foundry/to-test.md, fx10-own-fire (v0.1.3): "Kaela's own Fire doesn't hurt her".
// Do: When Kaela (level 1) stands in her own Blood Bloom.
// Expect: Its damage card shows Fire as Immune on her row, and Apply deals her nothing.
// On the whole system started (_x-d.mjs): Blood Bloom placed over Kaela by a click on the map, alone and then with an orc in it too; the Saves and the
// damage from the card's own buttons, the Apply on her row pressed.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const run = async withOrc => {
  const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
  await T.fight([kaela, 2, 2], [orc, withOrc ? 4 : 12, 2]); T.aim(kaela);
  let aimed = [];
  const r = await T.use(kaela, "Blood Bloom", async w => { w.element.querySelector("button.rd-go")?.click(); await T.map(3, 3); aimed = [...game.user.targets].map(t => t.name).sort(); }), msg = r.msgs.find(m => m.getFlag(F, "saveCard")) ?? null, rows = (msg?.getFlag(F, "saveCard").rows ?? []).map(x => x.name).sort();
  T.dice(1, 2);   // a Tier 1 for each: 2d4! + 2 Fire
  const press = async b => { if (b) await T.press(b, undefined, 300); };
  if (msg) { await press(T.button("Roll all", await T.post(msg)) ?? (await T.post(msg)).querySelector('[data-twod12="saveRoll"]')); const w = T.windows().find(x => / Save: /.test(x.title)); if (w) await press(w.element.querySelector("button.rd-go")); T.dice(1); await press(T.button("Damage", await T.post(msg))); }
  const li = msg ? await T.post(msg) : null, mine = [...(li?.querySelectorAll(".cc-trow") ?? [])].find(x => x.textContent.includes("Kaela")) ?? (withOrc ? null : li?.querySelector(".cc-card")), undo = mine?.querySelector('[data-twod12="ccUndo"]');
  if (undo) await press(undo);   // applied by itself: taken back, then Apply pressed by hand
  const again = msg ? await T.post(msg) : null, apply = [...(again?.querySelectorAll('[data-twod12="ccApply"]') ?? [])][0] ?? null; await press(apply);
  return { kaela, orc, aimed, rows, text: K.text(mine?.innerHTML), applied: !!apply, d: msg?.getFlag(F, "ccDmg") };
};
const hurt = a => Object.values(a.system.damage).reduce((x, y) => x + y, 0);
const alone = await run(false);
check("(Kaela is alone in her Blood Bloom, and it deals 4 Fire on her Tier)", alone.rows.join() === "Kaela (level 1)" && alone.d?.groups?.[0]?.comps.reduce((n, c) => n + c.total, 0) === 4, [alone.rows, alone.d?.groups]);
check("the damage card shows her Immunity to the Fire on her row (Immunity Fire −4, Takes 0)", /Immunity Fire −4 Takes 0/.test(alone.text), alone.text);
check("Apply deals her nothing", alone.applied && hurt(alone.kaela) === 0, { applied: alone.applied, hurt: hurt(alone.kaela) });
const both = await run(true);
check("with an orc in it too, the area takes them both, and each has a row on the card", both.aimed.length === 2 && both.rows.length === 2, { targeted: both.aimed, rows: both.rows, why: "module/actions.mjs, the several-targets loop: it leaves the user out unless areaSet.self, an Emanation's setting" });
done(); process.exit();
