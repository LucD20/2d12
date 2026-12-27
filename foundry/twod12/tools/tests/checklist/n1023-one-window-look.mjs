// foundry/to-test.md, n1023-one-window-look (v0.1.9): "One Reactions window when several creatures fall".
// Setup: A fight with Kaela and four Goblin Sneaks, two of them next to each other and 1 tick from Down.
// Do: Put both Down with one Blood Bloom. Expect: One Reactions window names both and asks each other goblin once, by its number. An arrow goes to each fallen goblin.
// Do: Hover each row of the window. Expect: The goblin with that number lights up on the map.
// The real Blood Bloom: the Area placed on the map, Roll all and Damage on its card. (n1022-one-fall-window has the rules of it.)
import { check, needsEyes, done } from "./_kit.mjs";
import { world, drawn } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
const kae = K.actor("Kaela (level 1)"), gob = [1, 2, 3, 4].map(() => K.actor("Goblin Sneak"));
K.place(kae, 5, 5); [[8, 5], [9, 5], [8, 1], [8, 10]].forEach(([x, y], i) => K.place(gob[i], x, y));
await B.fight([[kae, 20], ...gob.map((g, i) => [g, 15 - i])]);
const MO = await K.mod("moment"), { useAction } = await K.mod("actions"), nums = gob.map(g => MO.fightName({ actor: g, token: g.token.object }));
for (const g of gob.slice(0, 2)) await g.update({ "system.damage.bodyLethal": g.system.pool - 1 });
check("the Setup: two goblins side by side, 1 tick from Down, and four numbers", gob.slice(0, 2).every(g => !g.system.atZero && g.system.ticks - g.system.totalDamage === 1) && nums.every(n => /^Goblin Sneak [1-4]$/.test(n)) && new Set(nums).size === 4, nums);
kae.token.object.control(); await B.hud(500);

// ---- 1: Blood Bloom on the two
const bar = () => $(".twod12-areabar"), at = { x: 900, y: 560 };   // the corner between the two
useAction(kae, K.own(kae, "Blood Bloom", "action"), {}); await B.press(await B.until(() => $('.rolldlg [data-act="place"]'))); await B.until(bar);
for (const f of [...(canvas.stage.lis.pointermove ?? [])]) f({ getLocalPosition: () => at }); await B.pause(40); await B.mapClick(at); await B.until(() => !bar()); await B.pause(100);
await B.press($('.rolldlg [data-act="roll"]'));
const chat = s => $$(`.chat-log ${s}`).at(-1);
await B.until(() => chat('[data-twod12="saveRollAll"]')); await B.press(chat('[data-twod12="saveRollAll"]')); await B.until(() => chat('[data-twod12="ccSaveDamage"]'));
await B.press(chat('[data-twod12="ccSaveDamage"]'));
await B.until(() => B.live()[0], 4000); await B.hud(400);
const stack = () => $("#twod12-stack") ?? document.createElement("div"), rows = () => $$(".st-row", stack());
check("Blood Bloom puts both Down, and no other", gob.map(g => !!g.system.atZero).join() === "true,true,false,false", gob.map(g => [g.system.totalDamage, g.system.pool]));
check("one Reactions window", B.live().length === 1 && $$(".st-moment", stack()).length === 1, B.live().map(x => x.lead));
check("its head names both", text($(".st-ev", stack())) === `${nums[0]} and ${nums[1]} go Down`, text($(".st-ev", stack())));
const shriek = rows().filter(r => /Goblin Shriek/.test(text(r)));
check("each other goblin is asked once, by its number", shriek.length === 2 && shriek.map(r => nums.slice(2).filter(n => text(r).includes(n)).join()).sort().join() === nums.slice(2).sort().join(), rows().map(text));
/** The arrows on the map: where each curve begins and ends, as the overlay draws them (its halo under it is the same curve). */
const mid = a => a.token.object.center, far = (p, a) => Math.hypot(p.x - mid(a).x, p.y - mid(a).y), whose = p => [kae, ...gob].sort((a, b) => far(p, a) - far(p, b))[0];
const arrows = () => { const d = drawn(), out = []; d.forEach((o, i) => { if (o.op === "quadraticCurveTo" && d[i - 1]?.op === "moveTo") out.push({ from: { x: d[i - 1].args[0], y: d[i - 1].args[1] }, to: { x: o.args[2], y: o.args[3] } }); }); return out; };
const hits = arrows().map(a => (whose(a.from) === kae && far(a.to, whose(a.to)) < 60 ? gob.indexOf(whose(a.to)) : -1));
check("an arrow goes from Kaela to each fallen goblin, and to no other", [...new Set(hits)].sort().join() === "0,1", { hits, arrows: arrows() });

// ---- 2: the rows, one after the other
/** The ring round a creature on the map: the width and the strength of its line. */
const ring = a => { const d = drawn(), i = d.findIndex(o => o.op === "drawCircle" && Math.hypot(o.at.x + o.args[0] - mid(a).x, o.at.y + o.args[1] - mid(a).y) < 1 && o.args[2] > 40); return i < 1 ? null : { wide: d[i - 1].args[0], strong: d[i - 1].args[2] }; };
const asked = gob.slice(2), rest = asked.map(ring), seen = [];
for (const r of shriek) { const g = asked.find(x => text(r).includes(MO.fightName({ actor: x, token: x.token.object }))), other = asked.find(x => x !== g); B.over(r); await B.pause(60); seen.push({ on: ring(g), off: ring(other), of: g && gob.indexOf(g) + 1 }); B.out(r); await B.pause(60); }
check("before it, both goblins asked have the same ring", rest.every(Boolean) && rest[0].strong === rest[1].strong && rest[0].wide === rest[1].wide, rest);
check("the row under the mouse: the goblin with its number has a wider ring, and the other one's fades", seen.length === 2 && seen.every(x => x.on && x.off && x.on.strong === 1 && x.on.wide > rest[0].wide && x.off.strong < 0.5), seen);
check("the mouse gone, both are as before", JSON.stringify(asked.map(ring)) === JSON.stringify(rest), asked.map(ring));
await B.dismiss();
needsEyes("The arrows and the light on the real map, in Modern and in Classic.");
done();
