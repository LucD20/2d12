// foundry/to-test.md, n944-hud-two-weapons (v0.0.944): "Two weapons in hand: each Range once, the main hand first".
// Do: Give Sylwen (level 1) her Dirk in the off hand with the Recurve Bow in the main hand (the Gear tab's 1H buttons), and look at the HUD's Basic
// Attack line.  Expect: It reads "6 / 12 / 18 sq." first, then "1 sq. · thrown 4 / 8 / 12", cut with an ellipsis if the column is narrow, the Action's
// name whole.
// Do: Regrip to swap the hands and look again.  Expect: The Dirk's part comes first.
// Do: Give Tobin (level 1) a second Dirk from the compendium, both in hand, and look at his line.  Expect: It reads "1 sq. · thrown 4 / 8 / 12" once.
import { table, hudHtml, hudLine, arm, check, needsEyes, done, src } from "./_b-table.mjs";
const K = await table();
const LO = await K.mod("loadout"), HA = await K.mod("hands");
const syl = K.actor("Sylwen (level 1)"), basic = a => K.own(a, "Basic Attack", "action"), read = async a => hudLine(K, await hudHtml(K, a), basic(a).id);
const weapon = n => syl.itemTypes.weapon.find(w => w.name === n), hands = a => LO.handSlots(a.itemTypes.weapon).map(s => a.items.get(s.id)?.name ?? "free").join(" / ");
await weapon("Recurve Bow").update(LO.weaponMove("1h", "main")); await weapon("Dirk").update(LO.weaponMove("1h", "off"));
check("the bow is in the main hand, the Dirk in the off hand (the 1H buttons' own update)", hands(syl) === "Recurve Bow / Dirk", hands(syl));
check("the Dirk is listed before the bow on her, so the order below is the hands', not the list's", syl.itemTypes.weapon.findIndex(w => w.name === "Dirk") < syl.itemTypes.weapon.findIndex(w => w.name === "Recurve Bow"));
const one = await read(syl);
check('her line reads "6 / 12 / 18 sq." first, then "1 sq. · thrown 4 / 8 / 12"', one?.dist === "[V] 6 / 12 / 18 sq. · 1 sq. · thrown 4 / 8 / 12", one);
check("the Action's name is whole in the line's HTML", one?.name === "Basic Attack", one);
const css = src("styles/hud.css"), body = sel => { const i = css.indexOf(`\n${sel} {`); return i < 0 ? "" : css.slice(css.indexOf("{", i) + 1, css.indexOf("}", i)); };
const b = body(".twod12-hud .hb-ln > b"), d = body(".twod12-hud .h3-dist");
check("in a narrow column the Distance is what is cut, with an ellipsis; the name doesn't shrink (source text)", /flex:\s*1 0 auto/.test(b) && /flex:\s*0 1 auto/.test(d) && /min-width:\s*0/.test(d) && /overflow:\s*hidden/.test(d) && /text-overflow:\s*ellipsis/.test(d), { b, d });
check("Regrip offers the swap", HA.regripOptions(syl.itemTypes.weapon).some(o => o.action === "swap"), HA.regripOptions(syl.itemTypes.weapon));
await HA.applyRegrip(syl, syl.itemTypes.weapon, "swap");
check("after Regrip the Dirk is in the main hand", hands(syl) === "Dirk / Recurve Bow", hands(syl));
const two = await read(syl);
check("the Dirk's part comes first", two?.dist === "[V] 1 sq. · thrown 4 / 8 / 12 · 6 / 12 / 18 sq.", two);
const tob = K.actor("Tobin (level 1)");
await arm(K, tob, "Dirk", "off");
check("Tobin holds two Dirks", hands(tob) === "Dirk / Dirk", hands(tob));
const three = await read(tob);
check('his line reads "1 sq. · thrown 4 / 8 / 12" once', three?.dist === "[V] 1 sq. · thrown 4 / 8 / 12", three);
needsEyes("Sylwen's line at your HUD's width: the Distance is cut with an ellipsis and \"Basic Attack\" is whole.");
done();
