// foundry/tested-by-code.md, n974-wall-engaged (v0.0.974): a wall stops Engaged and Flanking (Lucas, 2026-12-24: "Walls stop both").
import { mapKit, aim, use, check, done } from "./_a-map.mjs";
const K = await mapKit();
const E = await K.mod("engaged"), F = await K.mod("flanking"), C = await K.mod("cover");
const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), dur = K.actor("Durgan (level 1)"), ave = K.actor("Aveline (level 1)");
const at = (a, x, y) => { if (a.token) Object.assign(a.token, { x: x * 100, y: y * 100 }); else K.place(a, x, y); };   // a second place() would leave the first token
at(syl, 5, 5); at(orc, 6, 5); at(dur, 0, 9); at(ave, 11, 9);
const T = a => a.token.object, shot = syl.itemTypes.action.find(i => /recurve|basic attack|weapon attack|shot/i.test(i.name));
const doomed = async () => { aim(syl, orc); return JSON.stringify((await use(K, syl, shot, { tier: null })).lines.filter(l => /engaged/i.test(JSON.stringify(l)))); };
check("side by side in the open: Engaged, both ways", E.isEngaged(T(syl)) && E.isEngaged(T(orc)));
const open = await doomed();
K.wall(6, 4, 6, 7);
check("a wall between them: neither is Engaged", !E.isEngaged(T(syl)) && !E.isEngaged(T(orc)));
check("nor threatened by the orc", !F.threatMap().threatens(T(orc), T(syl)));
// flanking: Durgan and Aveline on opposite sides of the orc; the wall is on Durgan's side, then taken away
at(dur, 5, 5); at(syl, 0, 0); at(ave, 7, 5);
let f = F.flankingFor(T(ave), T(orc));
check("a partner behind the wall gives no Flanking, and the reason says so", f.boons === 0 && /Durgan[^;]*: no Line of Effect to it/.test(F.flankingWhyNot(T(ave), T(orc))), F.flankingWhyNot(T(ave), T(orc)));
check("and Durgan himself: no Line of Effect", /no Line of Effect/.test(F.flankingWhyNot(T(dur), T(orc))), F.flankingWhyNot(T(dur), T(orc)));
K.map.walls.length = 0;
f = F.flankingFor(T(ave), T(orc));
check("the wall gone: they flank, 1 Boon", f.flankers.length === 1 && f.raw === 1, f);
K.wall(6, 5.5, 6, 7);
check("a wall that covers half of the side: still Engaged and threatened", E.isEngaged(T(dur)) && F.threatMap().threatens(T(dur), T(orc)));
check("a creature in the way blocks nothing", C.hasLoE(T(syl), T(ave)));
check("a token that isn't on the map blocks nothing", C.hasLoE({ id: "x" }, null));
K.map.walls.length = 0; at(dur, 0, 9); at(ave, 11, 9); at(syl, 5, 5);
check("Sylwen's shot in the open names Engaged in its window", /engaged/i.test(open) && (await doomed()) === open, [E.isEngaged(T(syl)), await doomed()]);
const shut = async () => { K.wall(6, 4, 6, 7); return doomed(); };
check("the wall back: her window has no Engaged", !/engaged/i.test(await shut()));
done();
