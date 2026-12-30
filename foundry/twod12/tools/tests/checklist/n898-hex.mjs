// foundry/to-test.md, n898-hex (v0.0.942): "Lay a Hex at 1 AP, the hex seal, the HT tooltip".
// Setup: In a combat with Tirza (level 1) and an Ash Acolyte.
// Do: Use Lay a Hex.
// Expect: It costs 1 AP. Tirza's own token shows no seal.
// Do: Use Crooked Step on the Acolyte until it fails its Save.
// Expect: While the curse lasts, the Acolyte's token shows a violet seal with Tirza's picture, like Judge's mark. It goes when the curse ends.
// Do: Read Crooked Step's Tier 3.
// Expect: "Its next [Move] Action costs 1 extra square to start (EoT)."
// Do: Have an Ash Acolyte go Down (Kindling) and hover its burning square.
// Expect: The tooltip says "Hazardous Terrain [HT: Entering]".
// On the whole system started (_x-d.mjs): the Actions from their windows, the seals as mark.mjs draws them (the calls it makes), Kindling after a real
// hit that takes the Acolyte Down, the area's tooltip as zonetip.mjs writes it under the mouse.
import { bench, check, note, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, VIOLET = 0x9a6ad6;
const tirza = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte");
await T.fight([tirza, 2, 2], [aco, 4, 2]); T.aim(tirza, aco);
const ap = T.ap(tirza); await T.use(tirza, "Lay a Hex", w => T.roll(w));
check("Lay a Hex costs 1 AP", ap === 4 && T.ap(tirza) === 3 && T.names(tirza).includes("Lay a Hex"), [ap, T.ap(tirza), T.names(tirza)]);
check("Tirza's own token shows no seal", T.seals(tirza).length === 0, T.seals(tirza));
T.aim(tirza, aco); const bare = T.seals(aco).length;
const cast = await T.use(tirza, "Crooked Step", w => T.roll(w)), msg = cast.msgs.find(m => m.getFlag(F, "saveCard")), tier = msg ? await T.save(msg, 1, 2) : 0, s = T.seals(aco);
check("the Save failed, one violet seal is on the Acolyte's token, six-sided, and none on hers", tier === 1 && bare === 0 && s.length === 1 && s[0].back[0].points === 6 && s[0].back[0].stroke === VIOLET && !T.seals(tirza).length, { tier, s });
check("the seal has Tirza's picture", !!tirza.prototypeToken.texture.src && s[0]?.pic === tirza.prototypeToken.texture.src, s[0]?.pic);
let while_ = true, ends = 0; for (; ends < 8 && T.names(aco).some(n => /Crooked Step/.test(n)); ends++) { while_ &&= T.seals(aco).length === 1; await T.end(); }
check("the seal stays while the curse lasts, and goes when it ends", while_ && ends > 1 && ends < 8 && T.seals(aco).length === 0, { ends, left: T.names(aco), seals: T.seals(aco).length });
const t3 = K.text(msg?.content).split("T3 ")[1]?.split("–")[0] ?? K.text(cast.wins[0]?.html).split("Tier 3 ")[1];
note(`Older than the code (v0.1.14): Crooked Step's Tier 3 now reads "The target's next movement with an Action costs 1 extra square to start (EoT)."`);
check("Crooked Step's Tier 3: the target's next movement with an Action costs 1 extra square to start (EoT)", /The target's next movement with an Action costs 1 extra square to start \(EoT\)/.test(K.text(cast.wins[0]?.html)), t3);

const th = K.actor("Thaugrim (level 1)"), fallen = K.actor("Ash Acolyte");
await T.fight([th, 2, 2], [fallen, 3, 2]); T.aim(th, fallen);
const hit = await T.use(th, "Basic Attack", w => T.roll(w, 3)); await T.damage(hit.msgs.find(m => m.getFlag(F, "cc")));
await T.until(() => T.win("Use · Kindling"), 2000); await T.press(T.win("Use · Kindling")?.element.querySelector("button.rd-go"), undefined, 300); await T.until(() => K.scene.regions.size, 2000);
await T.over(3.5, 2.5); const tip = T.page.querySelector(".twod12-zonetip");
check('a fallen Acolyte\'s burning square, the mouse over it: the tooltip says "Hazardous Terrain [HT: Entering]"', fallen.system.atZero && tip?.style.display !== "none" && K.text(tip?.innerHTML).includes("Hazardous Terrain [HT: Entering]"), [fallen.system.atZero, tip?.outerHTML]);
await T.over(9.5, 9.5);
check("(the mouse elsewhere: no tooltip)", tip?.style.display === "none", tip?.style.display);
needsEyes("In Foundry: the violet seal drawn on the Acolyte's token and gone when the curse ends, none on Tirza's, and the square's tooltip under the mouse.");
done(); process.exit();
