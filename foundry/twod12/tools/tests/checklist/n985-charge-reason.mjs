// foundry/tested-by-code.md, n985-charge-reason (v0.0.985): why an enemy can't be Charged is read from the line (Lucas, 2026-12-25: "No straight line?").
import { mapKit, check, done } from "./_a-map.mjs";
const K = await mapKit(), P = await K.mod("chargepick");
const orc = K.actor("Orc Warrior"), syl = K.actor("Sylwen (level 1)"), o = K.place(orc, 10, 10), s = K.place(syl, 8, 13);
const c = K.combat(orc, syl).combatants.contents?.[0] ?? [...game.combat.combatants][0];
// Foundry's own measure as the system sets it (every second diagonal 2); the kit counts each diagonal 1
canvas.grid.measurePath = pts => { let d = 0, g = 0; for (let i = 1; i < pts.length; i++) { const x = Math.round(Math.abs(pts[i].x - pts[i - 1].x) / 100), y = Math.round(Math.abs(pts[i].y - pts[i - 1].y) / 100), m = Math.min(x, y); d += Math.max(x, y) + Math.floor((g + m) / 2) - Math.floor(g / 2); g += m; } return { distance: d, cost: d, spaces: d }; };
/** The label the real picker writes for Sylwen, standing dx, dy squares from the orc. */
async function label(dx, dy, { max = 5, stopRange = 1 } = {}) {
  await s.update({ x: (10 + dx) * 100, y: (10 + dy) * 100 });
  await c.setFlag("twod12", "charge", { min: 3, max, stopRange });
  const n = K.map.els.length;
  if (!P.openChargePicker(c, o)) return "not opened";
  const bar = K.map.els.slice(n).find(e => /chargebar/.test(e.className ?? "")), html = bar?.querySelector(".lb-opts")?.innerHTML ?? "";
  return ["Too close", "Too far", "No straight line"].find(w => html.includes(w)) ?? (html.includes("lb-opt") ? "ok" : `no row: ${html.slice(0, 200)}`);
}
const is = async (text, want, ...a) => { const got = await label(...a); check(`${text}: ${want}`, got === want, got); };
await is("his picture, 2 left and 3 down: 2 squares on a clear line", "Too close", -2, 3);
await is("next to it", "Too close", 1, 0);
await is("4 straight: 3 squares", "ok", 4, 0);
await is("3 diagonals: 3 squares", "ok", 3, 3);
await is("6 straight: 5 squares", "ok", 6, 0);
await is("7 straight: 6 squares, Speed 5", "Too far", 7, 0);
await is("4 diagonals: 4 squares, the last step costs 2", "ok", 4, 4);
await is("4 across and 4 down, Speed 4: 4 squares", "ok", 4, 4, { max: 4 });
await is("5 and 5: 6 squares, Speed 5", "Too far", 5, 5);
await is("2 across and 6 down: 6 squares, Speed 5", "Too far", 2, 6);
await is("2 diagonals", "Too close", 2, 2);
K.map.walls.length = 0; K.wall(11, 9, 11, 12);
await is("a wall beside it", "No straight line", 5, 0);
K.map.walls.length = 0;
done();
