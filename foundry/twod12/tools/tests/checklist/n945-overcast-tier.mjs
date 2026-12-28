// foundry/to-test.md, n945-overcast-tier (v0.0.945): "Blood Bloom's +2 Surge".
// Setup: In combat, give Kaela (level 1) Fire 2 and enough Surge, and target two Orc Warriors.
// Do: Use Blood Bloom and open Overcast in the roll dialog.
// Expect: The stretch shows a Lingering button, never "@Condition[...".
// Do: Hover the Lingering button and click it.
// Expect: The click doesn't choose the stretch.
// Do: Choose +2 Surge.
// Expect: The dialog's Tier 1 line also shows Lingering; Tiers 2 and 3 don't.
// Do: Cast.
// Expect: 2 Surge are spent.
// Do: Roll the Saves and apply the damage.
// Expect: An orc with a Tier 1 takes the damage and gets Lingering without another click. An orc with a Tier 2 or 3 doesn't get it.
// Run on the whole system started (_x-d.mjs): the real roll window, the area placed by a click on the map, the real Save card, its own buttons.
// The setup's "enough Surge" needs more than Surge: in a fight a PC spends at most its Escalation level - 1 on stretches (roundrules.mjs stretchCap), so 3 or more.
import { bench, check, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const kaela = K.actor("Kaela (level 1)"), orcs = ["Orc one", "Orc two", "Orc three"].map(name => K.actor("Orc Warrior", { name }));
await kaela.update({ "system.magic": { paths: { fire: 2 }, schools: { evocation: 1 } } });
await T.fight([kaela, 2, 2], [orcs[0], 6, 2], [orcs[1], 7, 2], [orcs[2], 7, 3]);
await kaela.update({ "system.escalation": 3, "system.surge": 4 });
T.aim(kaela, ...orcs);

const line = w => w.element.querySelector('[data-act="overcast"][data-kind="path"]')?.closest(".rd-line"), tier = (w, n) => K.text([...w.element.querySelectorAll(".rdc-l")].map(e => e.outerHTML).find(h => K.text(h).startsWith(`Tier ${n}`)));
let pushed = null, before = [], after = [], stretch = "", raw = "", chosen = "", given = [], afterChip = null, chip = null;
const r = await T.use(kaela, "Blood Bloom", async (w, n) => {
  if (n > 1) return w.close();
  await T.press('button[data-key="g:overcast"]', w.element);
  raw = w.element.innerHTML; stretch = line(w)?.innerHTML ?? ""; chip = line(w)?.querySelector(".twod12-inline") ?? null; before = [1, 2, 3].map(t => tier(w, t));
  await T.press(chip); afterChip = [...w.st.overcast.path];
  await T.press(line(w)?.querySelector("button.rd-ltog")); pushed = [...w.st.overcast.path]; after = [1, 2, 3].map(t => tier(w, t));
  chosen = w.element.innerHTML; given = [1, 2, 3].map(t => [...[...w.element.querySelectorAll(".rdc-l")].find(e => K.text(e.outerHTML).startsWith(`Tier ${t}`))?.querySelectorAll("a.twod12-inline") ?? []].filter(a => a.dataset.twod12Inline === "Condition").map(a => K.text(a.innerHTML)));
  w.element.querySelector("button.rd-go")?.click(); await T.map(7, 3);
});
check("the stretch has a Lingering button", chip?.localName === "a" && chip.dataset.twod12Inline === "Condition" && /Lingering/.test(chip.textContent), stretch.slice(0, 500));
check('the open roll window never shows "@Condition[", before the stretch is chosen or after', [raw, chosen].every(h => h.length > 500 && !h.includes("@Condition[")), [raw, chosen].map(h => h.slice(Math.max(0, h.indexOf("@Condition[") - 80)).slice(0, 200)));
check("a click on the Lingering button doesn't choose the stretch", !!chip && afterChip?.length === 0, afterChip);
check("a click on the stretch chooses it", pushed?.join() === "path:0", pushed);
check("chosen, Tier 1's line also has a Lingering button, after its damage", !/Lingering/.test(before[0]) && /2d4! \+ 2 Fi.*Lingering/.test(after[0]) && given[0]?.length === 1 && /^Lingering/.test(given[0][0]), { before: before[0], after: after[0], given });
check("chosen, the lines of Tiers 2 and 3 have no Lingering", /1d4! \+ 2 Fi/.test(after[1]) && /Vigor 2 Fi/.test(after[2]) && !/Lingering/.test(after[1] + after[2]), after.slice(1));
check("the cast spends 2 Surge (4 becomes 2)", kaela.system.surge === 2, kaela.system.surge);

const msg = r.msgs.find(m => m.getFlag(F, "saveCard")) ?? null;
T.dice(1, 2, 6, 7, 11, 9);   // with Instinct +1 against DC 13: 4, 14, 21
if (msg) { await T.press(T.button("Roll all", await T.post(msg)), undefined, 300); T.dice(1); await T.press(T.button("Damage", await T.post(msg)), undefined, 300); }
const tiers = (msg?.getFlag(F, "saveCard")?.rows ?? []).map(x => x.result?.tier), hurt = orcs.map(o => o.system.damage.bodyLethal), ling = orcs.map(o => o.effects.filter(e => e.statuses.has("lingering")).length);
check("(the three orcs' Saves are a Tier 1, 2 and 3)", tiers.join() === "1,2,3", tiers);
check("the orc on Tier 1 takes the damage, and has Lingering with no other click", hurt[0] === 4 && ling[0] === 1, { hurt, ling });
check("the orcs on Tiers 2 and 3 take theirs and don't get Lingering", hurt[1] === 3 && hurt[2] === 2 && ling[1] === 0 && ling[2] === 0, { hurt, ling });
needsEyes("The Lingering button under the mouse in the real window (Foundry's hover).");
done(); process.exit();
