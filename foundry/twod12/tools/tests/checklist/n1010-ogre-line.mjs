// foundry/tested-by-code.md, n1010-ogre-line (v0.1.6): a large creature's Line starts at the square of its space its user picks (Lucas, 2026-12-26: "this line should allow to hit Sylwen right?").
import { mapKit, check, done } from "./_a-map.mjs";
const K = await mapKit(), T = await K.mod("template"), S = await K.mod("sitframe");
const ogre = K.actor("Ogre Chieftain"), tob = K.actor("Tobin (level 1)"), syl = K.actor("Sylwen (level 1)");
const o = K.place(ogre, 5, 5), t = K.place(tob, 4, 5), s = K.place(syl, 2, 6);   // his screenshot: Tobin beside its upper row, Sylwen 3 squares away in its lower row
const at = (j, i) => ({ x: j * 100 + 50, y: i * 100 + 50 }), cells = c => c.cells.map(q => `${q.j},${q.i}`).join(" ");
const near = T.lineCompute(o.object, 3, at(2, 6));
check("the Ogre is 2 squares wide, and aimed at Sylwen its Line starts at the nearest square: her row alone", cells(near) === "4,6 3,6 2,6", cells(near));
check("it may start at either square of that side, never at the far ones", near.starts.map(c => `${c.x},${c.y}`).join(" ") === "5,5 5,6", near.starts);
const up = T.lineCompute(o.object, 3, at(2, 6), "left", { x: 5, y: 5 });
check("started at the upper one: Tobin's square, then Sylwen's", cells(up) === "4,5 3,6 2,6", cells(up));
check("the placed area keeps the same squares", T.lineCellsFromFlag(up.line, o.object).map(q => `${q.j},${q.i}`).join(" ") === cells(up), up.line);
const away = T.lineCompute(o.object, 3, at(9, 5), "left", { x: 5, y: 5 });
check("a square the new aim doesn't allow is dropped for the nearest", away.line.origin.x === 6, away.line);
check("a Medium creature has one start", T.lineCompute(t.object, 3, at(1, 5)).starts.length === 1);
const html = x => S.areaBarHtml(S.areaBarModel({ shape: "line", n: 3, placed: true, count: "1 enemy", tie: false, ...x }));
check("the bar's button: Start: 1/2, off with one, absent for a Medium creature", /lb-start">Start: 1\/2</.test(html({ starts: 2, startAt: 0 })) && /lb-start" disabled>Start: 1\/1</.test(html({ starts: 1, startAt: 0 })) && !/lb-start/.test(html({})), html({ starts: 2, startAt: 0 }));
done();
