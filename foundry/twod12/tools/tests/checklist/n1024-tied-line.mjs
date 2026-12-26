// foundry/tested-by-code.md, n1024-tied-line (v0.1.10): a drag that passes exactly between two squares takes the cheaper one (Lucas, fight 3's second
// play: the Orc Warrior from N8 to J7, 5 squares drawn as 6 through a pew).
import { mapKit, check, done } from "./_a-map.mjs";
const K = await mapKit(), P = await K.mod("pathfind");
const bounds = { minI: 0, minJ: 0, maxI: 15, maxJ: 23 }, a = { i: 7, j: 13 }, b = { i: 6, j: 9 };   // N8 to J7
const pew = new Set(["7,10", "7,11"]), dt = c => (pew.has(`${c.i},${c.j}`) ? 1 : 0);   // K8 and L8
const leg = (from, to, o) => { const opts = { blocked: () => false, enterCost: () => 0, avoidDt: true, ...o }, r = P.findRoute({ from, to, bounds, ...opts }); const g = P.legCells(from, to, r, opts); return { ...g, cost: P.pathCost(g.cells, { ...opts, avoidDt: false }) }; };
const over = P.lineSides(a, b).map(l => l.some(c => pew.has(`${c.i},${c.j}`)));
check("the line has two sides, one over the pew", over.includes(true) && over.includes(false), P.lineSides(a, b));
for (const par0 of [0, 1]) {
  const g = leg(a, b, { enterCost: dt, par0 });
  check(`it costs ${4 + par0}, around the pew (a diagonal already walked: ${par0})`, g.cost === 4 + par0 && !g.cells.some(c => dt(c)), g);
  check("its turns are given to the ruler", g.free === false, g);
}
const back = leg(b, a, { enterCost: dt });
check("the way back too", back.cost === 4 && !back.free && !back.cells.some(c => dt(c)), back);
const open = leg(a, b, {});
check("on open ground your line stays yours", open.free === true && open.cost === 4, open);
const shut = leg(a, b, { blocked: (p, q) => pew.has(`${q.i},${q.j}`) });
check("one side shut: the other, by its turns", !shut.free && shut.cost === 4, shut);
const flat = leg({ i: 7, j: 13 }, { i: 7, j: 9 }, { enterCost: dt });
check("a line with no tie over the pew still goes around", !flat.free && !flat.cells.some(c => dt(c)), flat);
done();
