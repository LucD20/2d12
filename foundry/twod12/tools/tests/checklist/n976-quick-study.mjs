// foundry/to-test.md, n976-quick-study (v0.0.976): "Quick Study: the free Assess, then the lowest Defense".
// Setup: A fight with a new Tirza (level 1) and the Ash Acolyte, on her turn, with the Acolyte targeted.
// Do: Use Quick Study.
// Expect: The Assess window opens at once and costs no AP.
// Do: Get a Tier 2 or 3 and pick a group. Then open Basic Attack against the Acolyte.
// Expect: The window rolls against the Acolyte's lowest Defense and names it.
// On the whole system started (_x-d.mjs): Quick Study used, the Assess roll window and its group window answered by their buttons, then the Basic Attack's window.
import { bench, check, done } from "./_x-d.mjs";
const T = await bench(), K = T.K;
for (const tier of [2, 3]) {
  const tirza = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte");
  await T.fight([tirza, 2, 2], [aco, 3, 2]); T.aim(tirza, aco);
  const ap = T.ap(tirza), r = await T.use(tirza, "Quick Study", w => T.roll(w, tier), {}, async q => { for (const k of ["guard", "weak"].slice(0, tier - 1)) await T.press(`[data-row="group"][data-k="${k}"]`, q.element); await T.press("[data-confirm]", q.element); });
  check(`Tier ${tier}: the Assess window opens at once, with no other window before it`, r.wins.length === 1 && r.wins[0].w.title === "Roll · Assess" && r.asks.every(a => a.before === 1), [r.wins.map(x => x.w.title), r.asks.map(a => a.title)]);
  check(`Tier ${tier}: no AP is spent, by Quick Study or by the Assess`, ap > 0 && T.ap(tirza) === ap, [ap, T.ap(tirza)]);
  // (the window writes a Defense short: "Mi" is its Mind DC, as the roll line and the Defense's own group have it)
  // the lowest of its six Defenses, counted here from its sheet: the Attribute DCs are 11 + the Attribute
  const s = aco.system, all = [["AD", s.armorDC], ["WD", s.wardDC], ...["Body", "Mind", "Appeal", "Instinct"].map(a => [a.slice(0, 2), 11 + s.attributes[a.toLowerCase()]])], low = Math.min(...all.map(x => x[1])), which = all.filter(x => x[1] === low).map(x => x[0]);
  let shown = {};
  await T.use(tirza, "Basic Attack", async w => { shown = { vs: K.text(w.element.querySelector(".rd-term.vs")?.innerHTML), group: K.text(w.element.querySelector('[data-key="g:def"]')?.innerHTML) }; await w.close(); });
  check(`Tier ${tier}: the Basic Attack's window rolls against the Acolyte's lowest Defense (${low})`, low < s.armorDC && new RegExp(`\\bvs ${low}\\b`).test(shown.vs), { shown: shown.vs, all });
  check(`Tier ${tier}: and names it`, which.some(n => shown.vs === `vs ${low} ${n}` && shown.group === `Ash Acolyte's ${n} ${low}`), { ...shown, which });
}
done(); process.exit();
