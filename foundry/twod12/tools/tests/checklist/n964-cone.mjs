// foundry/to-test.md, n964-cone (v0.0.964): "An Action with a Cone".
// Setup: Kaela (level 1), with Sylwen (level 1) 1 square in front of her and an Ash Acolyte 2 squares behind Sylwen. No wall near them. Open the Details tab of Kaela's Blood Bloom.
// Do: Under An Area, set Shape to Cone. In the Version, set the Area's Size to 5.  Expect: The card reads "Area: Cone 5", with no Distance.
// Do: Use Blood Bloom and move the mouse around Kaela.
// Expect: The Cone turns with the mouse and always starts at one square next to her. Straight, its rows are 1, 3, 5, 7 and 3 squares.
// Do: Aim it at the two and press Place.  Expect: Both have a gold ring while you aim. The roll window lists both under "Their Saves".
// Do: Set Shape back to Burst and Size to 2.  Expect: The card reads "2 Burst" and has its Distance again.
// The Details tab is the sheet's own (actionsheet.mjs actionTabHtml, wireActionTab): its buttons are pressed and it is drawn again from the Action.
import { mapTable, pageOf, check, needsEyes, done, aim } from "./_x-c.mjs";
const K = await mapTable();
const AS = await K.mod("actionsheet"), AC = await K.mod("actioncard");
const kaela = K.actor("Kaela (level 1)"), sylwen = K.actor("Sylwen (level 1)"), acolyte = K.actor("Ash Acolyte");
K.place(kaela, 10, 10); K.place(sylwen, 11, 10); K.place(acolyte, 13, 10);
const bloom = K.own(kaela, "Blood Bloom", "action");
const card = async () => K.text(await AC.buildSoloCard(bloom, { actor: kaela })).replace(/\s+/g, " ");
/** Presses one of the tab's buttons: the tab drawn from the Action as it is, wired as the sheet wires it. */
const press = async sel => { const box = pageOf(AS.actionTabHtml({ sys: bloom.system })); AS.wireActionTab({ item: bloom, render() {} }, box); const b = box.querySelector(sel); if (!b) throw new Error(`the Details tab has no ${sel}`); await b.click(); };
const size = () => Number(K.text(pageOf(AS.actionTabHtml({ sys: bloom.system })).querySelector('[data-f="v.@size"]').closest(".fr-step").querySelector(".v").innerHTML));
const shape = s => press(`[data-as="set"][data-f="system.areaCfg.shape"][data-v="${s}"]`);
const sizeTo = async n => { for (let i = 0; i < 12 && size() !== n; i++) await press(`[data-f="v.@size"][data-d="${size() < n ? 1 : -1}"]`); };

const was = await card();
await shape("cone"); await sizeTo(5);
const cone = await card();
check('Shape Cone, Size 5: the card reads "Area: Cone 5"', /Area: Cone 5\b/.test(cone), cone.slice(0, 400));
check("with no Distance, which it had before", /Distance:/.test(was) && !/Distance:/.test(cone), [was.slice(0, 300), cone.slice(0, 300)]);

// ---- used, the mouse going around her
aim(kaela);
const rows = (cells, dx) => { const n = {}; for (const c of cells) { const [x, y] = c.split(",").map(Number), k = Math.abs(dx ? x - 10 : y - 10); n[k] = (n[k] ?? 0) + 1; } return Object.keys(n).map(Number).sort((a, b) => a - b).map(k => n[k]).join(", "); };
const around = [[14.5, 10.5, 1, 0], [10.5, 14.5, 0, 1], [6.5, 10.5, -1, 0], [10.5, 6.5, 0, -1], [14.5, 14.5, 1, 1], [6.5, 6.5, -1, -1]], shots = [];
let rings = "", colors = [], win = "";
await K.play(kaela, bloom, { place: true, roll: false, look: w => { K.foldsOpen(w); win = K.winHtml(w); }, at: async () => {
  for (const [x, y, dx, dy] of around) { K.mouse(x, y); const cells = K.painted(); shots.push({ to: `${dx},${dy}`, has: cells.includes(`${10 + dx},${10 + dy}`), own: cells.includes("10,10"), n: cells.length, toward: cells.every(c => { const [a, b] = c.split(",").map(Number); return (dx ? (a - 10) * dx > 0 : true) && (dy ? (b - 10) * dy > 0 : true); }), rows: rows(cells, dx) }); }
  K.mouse(12.5, 10.5); rings = K.rings().map(r => r.join()).sort().join(" "); colors = K.ringColors();
  await K.barButton(/^Place/).click();
} });
check("the Cone turns with the mouse: every way, all its squares are on that side of her", shots.every(s => s.toward && s.n > 0), shots);
check("it always starts at the square next to her, never at her own", shots.every(s => s.has && !s.own), shots);
check("straight, its rows are 1, 3, 5, 7 and 3 squares", shots.slice(0, 4).every(s => s.rows === "1, 3, 5, 7, 3"), shots.map(s => s.rows));
const { GOLD } = await K.mod("mapmark");
check("aimed at the two: one ring around each, in the map's gold", rings === "11.5,10.5 13.5,10.5" && colors.length === 2 && colors.every(h => h === GOLD && h === 0xd2a75a), [rings, colors]);
const text = K.text(win).replace(/\s+/g, " "), saves = text.slice(text.indexOf("Their Saves"));
check('placed, the roll window lists both under "Their Saves"', /Their Saves/.test(text) && /Sylwen/.test(saves) && /Ash Acolyte/.test(saves), saves.slice(0, 400));

await shape("burst"); await sizeTo(2);
const again = await card();
check('back to Burst and Size 2: "2 Burst", with its Distance', /Area: 2 Burst\b/.test(again) && /Distance: 8/.test(again) && again === was, again.slice(0, 400));
needsEyes("In Foundry: the Details tab on the screen, the Cone and the rings drawn on the map, and the roll window coming back.");
done();
