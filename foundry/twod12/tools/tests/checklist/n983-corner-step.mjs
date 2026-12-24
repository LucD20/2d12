// foundry/tested-by-code.md, n983-corner-step (v0.0.983): a diagonal is shut by its own corner point, not by the corner of the square it leaves
// (Lucas, 2026-12-24, Sylwen in the Burnt Chapel: the ruler went up, then right).
import { mapKit, check, done } from "./_a-map.mjs";
const K = await mapKit();
const M = await K.mod("move"), P = await K.mod("pathfind");
const syl = K.actor("Sylwen (level 1)"); K.place(syl, 7, 9);
const get = game.settings.get.bind(game.settings); let on = true;
game.settings.get = (s, k) => (k === "ownMoveCorners" ? on : get(s, k));
const shut = (i, j) => M.moveRulesFor(syl.token.object, null, { i: 9, j: 7 }).blocked({ i: 9, j: 7 }, { i, j });
const route = () => P.findRoute({ from: { i: 9, j: 7 }, to: { i: 8, j: 8 }, bounds: { minI: 0, minJ: 0, maxI: 11, maxJ: 11 }, blocked: M.moveRulesFor(syl.token.object, null, { i: 9, j: 7 }).blocked });
K.wall(7, 7, 7, 11);   // the chapel's west wall, along her square's left side
check("up and right along the wall is open", !shut(8, 8));
check("down and right too", !shut(10, 8));
check("the route is the one diagonal", route()?.length === 2, route());
check("up and left goes through the wall: shut", shut(8, 6));
K.map.walls.length = 0; K.wall(8, 9, 10, 9);   // a wall that ends at the corner point between (9,7) and (8,8)
check("a wall that ends at the diagonal's corner shuts it", shut(8, 8));
check("the other diagonals stay open", !shut(10, 8) && !shut(8, 6));
check("the route goes around that corner", route()?.length === 3, route());
on = false;
check("with \"No cutting wall corners\" off, our rule adds nothing", !M.moveRulesFor(syl.token.object, null, { i: 9, j: 7 }).blocked({ i: 9, j: 7 }, { i: 10, j: 8 }));
game.settings.get = get;
done();
