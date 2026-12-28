// foundry/to-test.md, n1014-fight-2-signs (v0.1.6): "The AP diamond and the Demoralize sign".
// Setup: A fight with Durgan and two Orc Warriors within 5 squares.
// Do: On Durgan's turn, look at the turn order over the HUD. Expect: Each AP number stands upright on a blue diamond, like the AP pips. (Here: each picture has its number. The diamond is CSS.)
// Do: Demoralize one orc, then target it again. Expect: A small round Demoralize sign, struck through, stands on its token.
// Do: Target the other orc instead. Expect: No sign on either.
// The Action is pressed on the HUD, its small question and its roll window are the real ones; the sign is read from what is drawn on the token.
import { check, needsEyes, done } from "./_kit.mjs";
import { world, objects, drawn } from "./_x-b.mjs";
const B = await world(), { K, C, $, $$, text } = B;
B.rect("#twod12-hud", { left: 0, top: 700, width: 1600, height: 200 });
const dur = K.actor("Durgan (level 1)"), orcs = [0, 1].map(() => K.actor("Orc Warrior"));
K.place(dur, 5, 5); K.place(orcs[0], 8, 5); K.place(orcs[1], 8, 7);
const c = await B.fight([[dur, 20], [orcs[0], 15], [orcs[1], 10]]);
dur.token.object.control(); await B.hud(500);

// ---- 1: the numbers on the pictures (the acting creature's own AP are pips in its line)
{
  await C.setAP(B.comb(c, orcs[1]), 2, "edited"); await B.hud(500);
  const pics = $$("#twod12-hud .gl-r2 > .gl-p"), nums = pics.map(p => [c.combatants.get(p.dataset.id).actor, text($(".gl-ap", p))]);
  check("on Durgan's turn each picture after his has its creature's AP number", c.combatant.actor === dur && nums.length === 2 && nums.every(([a, n]) => n === String(C.getAP(B.comb(c, a)))) && nums[1][1] === "2", nums.map(x => [x[0].name, x[1]]));
}
// ---- 2: Demoralize, from the HUD
/** The sign on this creature's token: a disc, the Demoralize picture and one bar across it. */
const sign = a => { const g = B.onToken(a), sp = objects(g).filter(o => /terror\.svg$/.test(o.src ?? "")), d = drawn(g), disc = d.filter(o => o.op === "drawCircle"), from = d.find(o => o.op === "moveTo"), to = d.find(o => o.op === "lineTo"); return { n: sp.length, disc: disc.map(o => o.args), bar: from && to ? [from.args, to.args] : null, at: disc[0]?.at, size: sp[0]?.width }; };
const target = a => a.token.object.setTarget(true);
target(orcs[0]); await B.hud(500);
check("before it: no sign on the target", !sign(orcs[0]).n && !sign(orcs[1]).n);
await B.press($('[data-hud="tab"][data-tab="basic"]')); await B.hud(80);
await B.press($(`#twod12-hud .hb-mid [data-item-id="${K.own(dur, "Demoralize", "action").id}"]`));
const ask = await B.until(() => $(".application.pickwin"), 1500);
if (ask) { await B.press($(".pa-opt", ask)); const yes = $(".application.pickwin [data-confirm]"); if (yes) await B.press(yes); }
const roll = await B.until(() => $(".application.rolldlg [data-act=roll]"), 2500);
check("Demoralize opens its roll window, against the orc", !!roll && /Demoralize/.test(text($(".application.rolldlg"))), text($(".application.rolldlg")).slice(0, 200));
await B.press(roll); await B.until(() => K.messages.some(m => m.getFlag("twod12", "cc")?.name === "Demoralize"), 2500); await B.pause(300); await B.dismiss();
check("it is used on that orc", K.messages.some(m => { const x = m.getFlag("twod12", "cc"); return x?.name === "Demoralize" && x.rows?.length === 1; }), K.messages.map(m => m.getFlag("twod12", "cc")?.name));
orcs[0].token.object.setTarget(false); const none = sign(orcs[0]).n; target(orcs[0]); await B.pause(30);
const s = sign(orcs[0]);
check("targeted again: one Demoralize sign on its token", s.n === 1 && none === 0, s);
check("it is round: a disc behind the picture, and the picture fits in it", s.disc.length === 1 && s.disc[0][0] === 0 && s.disc[0][1] === 0 && s.size > 0 && s.size < 2 * s.disc[0][2], s);
check("small: less than half a square wide", s.disc.length === 1 && s.disc[0][2] * 2 < 50, s.disc);
check("struck through: a bar from one side of it to the other, over its middle", !!s.bar && s.bar[0][0] < 0 && s.bar[1][0] > 0 && s.bar[0][1] === -s.bar[1][1] && s.bar[0][0] === -s.bar[1][0], s.bar);
check("at the top of the token, in its middle", s.at?.x === 50 && Math.abs(s.at.y) < 20, s.at);
// ---- 3
target(orcs[1]); await B.pause(30);
check("the other orc targeted instead: no sign on it", game.user.targets.size === 1 && !sign(orcs[1]).n, sign(orcs[1]));
check("and none on the first", !sign(orcs[0]).n, sign(orcs[0]));
needsEyes("The diamond, its blue and the number on it, and the sign on the real token, in Modern and in Classic.");
done();
