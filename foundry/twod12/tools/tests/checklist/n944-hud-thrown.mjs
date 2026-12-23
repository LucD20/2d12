// foundry/to-test.md, n944-hud-thrown (v0.0.944): "The Weapon line's name beside a Thrown weapon's Range".
// Setup: Select Kaela (level 1) (her Dirk in hand).
// Do: In the Token HUD's Actions tab, look at the Weapon group's Basic Attack line.  Expect: It reads "Basic Attack" then "[V] 1 sq. · thrown 4 / 8 / 12".
// Do: Hover it.  Expect: Its stamps show and nothing moves.
// Do: Open her sheet's Actions tab and look at the Basic Attack row's Distance.  Expect: It still reads "Weapon (1 sq., thrown 4 / 8 / 12 sq.)".
import { table, hudHtml, hudLine, sheetOf, check, needsEyes, done, src } from "./_b-table.mjs";
const K = await table();
const kaela = K.actor("Kaela (level 1)"), ba = K.own(kaela, "Basic Attack", "action");
check("her Dirk is in hand", kaela.itemTypes.weapon.some(w => w.name === "Dirk" && w.system.wielded));
const html = await hudHtml(K, kaela), line = hudLine(K, html, ba.id);
check("the HUD, as hud.mjs draws it, has her Basic Attack in the Weapon group", !!line && html.indexOf(line.html) > html.search(/class="hb-gw">Weapon</) && html.search(/class="hb-gw">Weapon</) >= 0, html.length);
check('the line reads "Basic Attack" then "[V] 1 sq. · thrown 4 / 8 / 12"', line?.name === "Basic Attack" && line.dist === "[V] 1 sq. · thrown 4 / 8 / 12" && line.html.indexOf("<b>") < line.html.indexOf("h3-dist"), line);
check('the line holds its stamp ("1 AP") after the Distance', /h3-dist[\s\S]*class="hb-sts"><button[^>]*data-ap="1"[^>]*>1 AP</.test(line?.html ?? ""), line?.html);
// the hover is CSS alone: the stamps keep their room (in the flow, no shrink) and only their visibility changes
const css = src("styles/hud.css"), body = sel => { const i = css.indexOf(`\n${sel} {`); return i < 0 ? "" : css.slice(css.indexOf("{", i) + 1, css.indexOf("}", i)); };
const rest = body(".twod12-hud .hb-ln:not(.pass) > .hb-sts"), over = body(".twod12-hud .hb-ln:not(.pass):is(:hover, :has(:focus-visible)) > .hb-sts"), hover = body(".twod12-hud .hb-ln:hover");
check("a hover changes only the stamps' visibility and the line's color: they keep their own room (source text)", /visibility:\s*hidden/.test(rest) && /flex:\s*none/.test(rest) && !/position:\s*absolute|display:\s*none/.test(rest) && over.trim() === "visibility: visible;" && /^\s*background:[^;]*;\s*$/.test(hover), { rest, over, hover });
// the sheet's row, from the sheet's own model
const P = await K.mod("pcsheet"), model = await P.pcModel(await sheetOf(K, kaela), {});
const row = model.sections.flatMap(s => s.rows).find(r => r.id === ba.id);
check('her sheet\'s Basic Attack row still reads "Weapon (1 sq., thrown 4 / 8 / 12 sq.)" (pcsheet.mjs pcModel: the row\'s Distance and its bar\'s)', row?.dist === "Weapon (1 sq., thrown 4 / 8 / 12 sq.)" && row.bar.dist === row.dist, row && { dist: row.dist, bar: row.bar?.dist });
needsEyes("Hovering the line: its AP stamp appears and nothing in the HUD moves; the name isn't cut in your column's width.");
done();
