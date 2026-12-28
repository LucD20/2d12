// foundry/to-test.md, w949-ragde-looks (v0.0.949): "What code can't see: Heat Haze's uses and Saves". (Do / Expect: see foundry/to-test.md.)
// On the whole system started (_x-d.mjs): Heat Haze from its real window, the area bar's "You too" pressed, the Save rolled from the card.
// The 0 AP is stopped by the test after 2.5 seconds (T.ends): today it never ends by itself (bugs: split.mjs noAreaView, actions.mjs useAction).
import { bench, check, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, HH = "Heat Haze";
const start = async orcCol => { const r = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"); await T.fight([r, 2, 2], [orc, orcCol, 2]); T.aim(r); await T.mode(r, "Channel Elements", "Fire Gate"); T.aim(r); return { r, orc }; };
const pick = (w, ap) => T.press(`[data-act="ver"][data-ap="${ap}"]`, w.element), warned = w => /Used this encounter/.test(w.element.querySelector(".rd-warns")?.textContent ?? "");
const smoke = a => T.names(a).some(n => n.startsWith("Heat Haze (Smoke)"));
const zero = a => T.ends(() => T.use(a, HH, async w => { await pick(w, 0); await T.roll(w); }));
/** The 1 AP used: does its window warn; "You too" on, or not. */
const one = async (a, you) => { let warn = null, mine = null; T.aim(a);
  const r = await T.use(a, HH, async (w, n) => { if (n > 1) return w.close(); await pick(w, 1); warn = warned(w); w.element.querySelector("button.rd-go")?.click(); await T.until(() => T.bar()?.querySelector(".lb-you"), 2000); if (you) await T.press(T.bar()?.querySelector(".lb-you")); await T.press(T.bar()?.querySelector(".lb-main"), undefined, 200); });
  const msg = r.msgs.find(m => m.getFlag(F, "saveCard")) ?? null; mine = (msg?.getFlag(F, "saveCard").rows ?? []).map(x => x.name); return { warn, rows: mine, msg }; };

const { r } = await start(12), ended = await zero(r);
check("Heat Haze's 0 AP, used first, puts the smoke on him", ended && smoke(r), { endedByItself: ended, effects: T.names(r), why: "useAction asks itself again for ever: the view of the 0 AP Version says noAreaAp: 0, and actions.mjs reads !item.noAreaAp as \"not a view yet\"" });
const first = await one(r, true);
check('the 1 AP\'s first use has no "Used this encounter" warning', first.warn === false && !!first.msg, first.warn);
check('with "You too" on, alone in the area, he gets his own Save on the card', first.rows.join() === "Ragde (level 1)", first.rows);
const tier = first.msg ? await T.save(first.msg, 1, 2, "Ragde (level 1)") : 0;
check("and he can roll it", tier === 1, tier);
await T.end(); await T.end(); let again = null; T.aim(r); await T.use(r, HH, async w => { await pick(w, 1); again = warned(w); await w.close(); });
check("the 1 AP's second use, on a later turn, has the warning", again === true, again);
const s2 = await start(3), both = await one(s2.r, true);
check('with "You too" on and an orc in the area too, each has a Save', both.rows.length === 2 && both.rows.includes("Ragde (level 1)"), { rows: both.rows, why: "actions.mjs, the several-targets loop: the user is left out unless areaSet.self, and the bar's \"You too\" doesn't reach it" });

// another creature's turn: the smoke switched off with the 0 AP
const s3 = await start(12); await K.give(s3.r, "Heat Haze (Smoke)", { origin: s3.r }); const on = smoke(s3.r); await T.end();
const titles = []; const off = await T.ends(async () => { const u = await T.use(s3.r, HH, async w => { await pick(w, 0); await T.roll(w); }, { rdState: { ap: 0 } }, async q => { titles.push(q.title); await q.close(); }); });
check('on another creature\'s turn the 0 AP switches the smoke off, with no "not your turn" question', on && off && !smoke(s3.r) && !titles.some(t => /not your turn/.test(t)), { on, endedByItself: off, smoke: smoke(s3.r), titles });
needsEyes("His Save asked on the map, on his player's screen.");
done(); process.exit();
