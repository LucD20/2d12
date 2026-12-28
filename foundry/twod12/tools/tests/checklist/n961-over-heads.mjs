// foundry/to-test.md, n961-over-heads (v0.0.961): "An area over heads and in empty air".
// Setup: Kaela (level 1), with Sylwen (level 1) and an Ash Acolyte side by side within 6 squares of her. The Acolyte's elevation is 1 square. No wall near them.
// Do: Use Blood Bloom, aim at the corner between the two and press Over heads.  Expect: The bar says "1 Bane". The side view shows Sylwen Below and the Acolyte hit.
// Do: Press R until Level is chosen, then E until the height is 3 squares.  Expect: "In empty air" is ticked, and the bar says "1 Bane".
// Do: Click "In empty air" off, then on again, and press Place.
// Expect: The Bane goes and comes back. The roll window lists "In empty air", and the targets gain 1 Boon.
// The Action's real roll window opens, its Place button asks for the area (template.mjs), and the window comes back with it.
import { mapTable, check, needsEyes, done, aim } from "./_x-c.mjs";
const K = await mapTable();
const kaela = K.actor("Kaela (level 1)"), sylwen = K.actor("Sylwen (level 1)"), acolyte = K.actor("Ash Acolyte");
K.place(kaela, 3, 5); K.place(sylwen, 7, 5); K.place(acolyte, 8, 5).elevation = 1;
await K.startFight([kaela, sylwen, acolyte]); aim(kaela);
const seen = {}, now = () => ({ text: K.bar().text, side: K.side(), where: K.barButton(/^Level/).getAttribute("aria-pressed") === "true" ? "Level" : "", air: K.barButton(/^In empty air/).getAttribute("aria-pressed"), height: K.text(K.bar().el.querySelector(".lb-z").innerHTML) });
let win = "";
await K.play(kaela, K.own(kaela, "Blood Bloom", "action"), { place: true, roll: false, look: w => { K.foldsOpen(w); win = K.winHtml(w); }, at: async () => {
  K.mouse(8, 5); seen.first = now();   // the corner between them (their top one)
  await K.barButton(/^Over heads/).click(); seen.over = now();
  for (let i = 0; i < 3 && now().where !== "Level"; i++) K.key("r"); seen.level = now();
  for (let i = 0; i < 6 && !/^3 sq/.test(now().height); i++) K.key("e"); seen.up = now();
  await K.barButton(/^In empty air/).click(); seen.off = now();
  await K.barButton(/^In empty air/).click(); seen.on = now();
  await K.barButton(/^Place/).click();
} });
check('Over heads: the bar says "1 Bane", which it didn\'t before', /1 Bane$/.test(seen.over.text) && !/Bane/.test(seen.first.text), [seen.first.text, seen.over.text]);
check("the side view: Sylwen Below, the Acolyte hit", /Sylwen ground Below/.test(seen.over.side) && /Ash Acolyte 1 sq\. up Hit/.test(seen.over.side), seen.over.side);
check('R goes back to Level (no Bane), and E raises it 3 squares: "In empty air" is ticked', seen.level.where === "Level" && !/Bane/.test(seen.level.text) && seen.level.air === "false" && seen.up.height === "3 sq. up" && seen.up.air === "true", [seen.level, seen.up]);
check('and the bar says "1 Bane"', /1 Bane$/.test(seen.up.text), seen.up.text);
check("clicked off, the Bane goes; clicked on, it comes back", !/Bane/.test(seen.off.text) && seen.off.air === "false" && /1 Bane$/.test(seen.on.text) && seen.on.air === "true", [seen.off.text, seen.on.text]);
const text = K.text(win).replace(/\s+/g, " ");
check('placed: the roll window comes back and lists "In empty air"', !K.placing() && /In empty air/.test(text), text);
check("and the targets gain 1 Boon", /Targets gain 1 Boon/.test(text) && /Ash Acolyte's ▲1 Your Banes, turned around/.test(text), text.slice(-420));
needsEyes("In Foundry: the bar, its side view and the ticks as they look on the screen.");
done();
