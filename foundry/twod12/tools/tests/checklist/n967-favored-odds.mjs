// foundry/tested-by-code.md, n967-favored-odds (v0.0.967): the odds of a roll, against the Ruler's Python referee (book/ruler/check/referee.py).
import { kit, check, done } from "./_kit.mjs";
const K = await kit();
const { tierProbs, critProb } = await K.mod("calc"), { oddsOf } = await K.mod("rolldlg");
const near = (a, b) => Math.abs(a - b) < 1e-5;
for (const [what, dc, state, t1, t2, t3, crit] of [
  ["Favored, needing 25", 25, "favored", 0.6524884, 0.2912326, 0.0562789, 0.0238534],
  ["Favored, needing 11", 11, "favored", 120 / 1728, 0.4050926, 0.5254630, 0.1310282],
  ["Doomed, needing 11", 11, "doomed", 980 / 1728, 0.3665244, 0.0663460, 0.0007478],
  ["normal, needing 11", 11, "", 40 / 144, 65.5 / 144, 38.5 / 144, (4 + 352 / 144) / 144]
]) {
  const p = tierProbs(0, dc, 0, 0, state), c = critProb(0, dc, 0, 0, state);
  check(what, near(p[0], t1) && near(p[1], t2) && near(p[2], t3) && near(c, crit), [...p, c].join(" "));
}
const o = oddsOf({ mod: 0, dc: 25, state: "favored", boons: 0, banes: 0 }, true);
check("the roll window's line", o.join() === "65,29,3,2", o.join());
done();
