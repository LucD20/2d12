// foundry/to-test.md, n953-ah-line-cone (v0.0.958): "Line, Cone and Over heads in Area height".
// Setup: As GM, open Area height (2d12 Tools) and select no token.
// Do: Press Line, and + until the size is 8.
// Expect: A Line starts at a player's character. The list says who it hits.
// Do: In the window's map, press on the Ash Acolyte and drag to Tirza (level 1).  Expect: The Line now starts at the Acolyte and hits Tirza.
// Do: Press Cone, set the size to 5 and drag around the Acolyte.
// Expect: The Cone turns with the mouse: 1, 3, 5, 7, 3 squares in front, or 5, 4, 4, 3, 1 on a corner.
// Do: Set Tirza's elevation to 3 squares, 2 squares in front of the Acolyte, and aim the Cone at her.  Expect: She is "Above", on the list and in the side view.
// Do: Set her elevation back to 0 and press Over heads.
// Expect: "1 Bane" shows beside it. She is "Below", and the Cone on the map is only a dashed outline.
// The window's own listeners (areaheight.mjs _onFirstRender) take the presses and the drags, on the HTML it drew; only its frame on the screen is left out.
import { mapTable, check, needsEyes, done, pause } from "./_x-c.mjs";
const K = await mapTable();
const AH = await K.mod("areaheight"), P = await K.mod("areapics");
const tirza = K.actor("Tirza (level 1)"), sylwen = K.actor("Sylwen (level 1)"), acolyte = K.actor("Ash Acolyte");
const a = K.place(acolyte, 11, 6), t = K.place(tirza, 4, 6), s = K.place(sylwen, 4, 10);
for (const x of [t, s, a]) x.isOwner = true;

// ---- the window, as the 2d12 Tools button opens it (AreaHeightWindow.open), its element ours
const w = new AH.AreaHeightWindow(), el = K.page.createElement("div"); el.innerHTML = '<div class="window-content"></div>'; K.page.body.append(el);
w.element = el; await w._renderHTML(); w._onRender(); w._onFirstRender();
const btn = act => el.querySelector(`[data-ah-act="${act}"]`), press = async act => { await btn(act)?.click(); await pause(30); };
/** The mouse at this point of the map (in squares), in the window's map picture; on: the creature drawn there. */
const at = (x, y) => ({ clientX: (x - w.u.frame.x) * P.CELL + P.AXIS, clientY: (y - w.u.frame.y) * P.CELL, button: 0 });
const mapPic = () => el.querySelector('[data-ah-pic="map"]'), creature = id => mapPic().querySelector(`[data-ah-cre="${id}"]`);
const drag = async (from, ...to) => { await (from?.on ?? mapPic()).fire("pointerdown", at(from.x, from.y)); for (const [x, y] of to) K.page.defaultView.fire("pointermove", at(x, y)); await pause(30); };
const drop = async () => { K.page.defaultView.fire("pointerup", {}); await pause(30); };
const rows = () => el.querySelectorAll(".ah-rows .ah-row").map(r => K.text(r.innerHTML).replace(/\s+/g, " "));
const start = () => w.R.creatures.find(c => c.eye)?.name ?? "";

await press("shape:line"); for (let i = 0; i < 12 && w.u.n < 8; i++) await press("n+");
check("Line at size 8 with no token selected: it starts at a player's character", w.u.shape === "line" && w.u.n === 8 && /^(Tirza|Sylwen)$/.test(start()) && !canvas.tokens.controlled.length, [w.u.n, start()]);
await drag({ x: 5, y: 6 }, [11.5, 6.5]); await drop();
check("the list says who it hits", rows().length === 1 && /Ash Acolyte.*Hit$/.test(rows()[0]), rows());
await drag({ x: 11.5, y: 6.5, on: creature(a.id) }, [9.5, 6.5], [4.5, 6.5]); await drop();
check("pressed on the Acolyte and dragged to Tirza: the Line starts at the Acolyte and hits her", start() === "Ash Acolyte" && rows().some(r => /Tirza.*Hit$/.test(r)), [start(), rows()]);

// ---- the Cone around it
await press("shape:cone"); while (w.u.n > 5) await press("n-"); while (w.u.n < 5) await press("n+");
/** The Cone's squares counted by how far they are from the Acolyte: along the way it points, or by column on a corner. */
const byRow = dir => { const n = {}; for (const c of w.R.reach) { const k = Math.abs(dir.x ? c.x - (11 - w.u.frame.x) : c.y - (6 - w.u.frame.y)); n[k] = (n[k] ?? 0) + 1; } return Object.keys(n).map(Number).sort((x, y) => x - y).map(k => n[k]).join(", "); };
K.scene.tokens.delete(s.id); K.put(a, 11, 6);
w.u.frame = { x: 4, y: 2 }; w.u.moved = true; w.read(); w.draw();
const turned = [];
await drag({ x: 8.5, y: 6.5 });
for (const [x, y, dx, dy] of [[8.5, 6.5, -1, 0], [11.5, 3.5, 0, -1], [14.5, 6.5, 1, 0], [11.5, 9.5, 0, 1], [8.5, 9.5, -1, 1]]) { K.page.defaultView.fire("pointermove", at(x, y)); await pause(30); turned.push({ want: `${dx},${dy}`, dir: `${w.R.st.dir.x},${w.R.st.dir.y}`, rows: byRow(w.R.st.dir) }); }
await drop();
check("the Cone turns with the mouse: left, up, right, down, then a corner", turned.every(x => x.dir === x.want), turned);
check("straight, its rows are 1, 3, 5, 7, 3 squares", turned[0].rows === "1, 3, 5, 7, 3", turned[0]);
check("on a corner they are 5, 4, 4, 3, 1", turned[4].rows === "5, 4, 4, 3, 1", turned[4]);

// ---- its height
const side = () => el.querySelector('[data-ah-pic="side"]').innerHTML;
const aimAtHer = async () => { await drag({ x: 9.5, y: 6.5 }, [9.5, 6.5]); await drop(); };
K.put(t, 9, 6); await t.update({ elevation: 3 }); await pause(120); await aimAtHer();
const above = { rows: rows(), sideHas: el.querySelector(`[data-ah-pic="side"] [data-ah-cre="${t.id}"]`) !== null, status: w.R.creatures.find(c => c.id === t.id) };
check('Tirza 3 squares up, 2 in front: the list says "Above"', above.rows.length === 1 && /Tirza.*Above$/.test(above.rows[0]), above.rows);
check("and the side view draws her above the Cone, 3 up", above.sideHas && above.status?.status === "above" && above.status.z === 3, above.status);
const gold = () => w.R.ground.length, level = mapPic().innerHTML;
await t.update({ elevation: 0 }); await pause(120);
const back = rows(), filled = gold();
await press("over:1");
const beside = K.text(btn("over:1").closest(".ah-grp").innerHTML).replace(/\s+/g, " ");
check('Over heads: "1 Bane" shows beside its button', /Under feet\s*1 Bane$/.test(beside) && btn("over:1").getAttribute("aria-pressed") === "true", beside);
check('back on the ground she was hit, and over heads she is "Below"', /Tirza.*Hit$/.test(back[0]) && rows().length === 1 && /Tirza.*Below$/.test(rows()[0]), [back, rows()]);
const now = mapPic().innerHTML, GOLD = 'fill="#a88540"', dashed = /<path d="[^"]+" fill="none" stroke="#e6c67c" stroke-width="2" stroke-dasharray="7 5">/;
check("the Cone on the map: squares filled before, now none, only a dashed outline of its 19", filled > 0 && level.includes(GOLD) && !dashed.test(level) && gold() === 0 && !now.includes(GOLD) && dashed.test(now) && w.R.reach.length === 19, [filled, gold(), w.R.reach.length]);
needsEyes("In Foundry: the window as it opens from the 2d12 Tools, its pictures and the drag as they look.");
done();
