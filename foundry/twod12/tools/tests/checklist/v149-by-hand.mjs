// foundry/tested-by-code.md, v149-by-hand (v0.1.49): "AP, movement and Reactions by hand" (the first sign in window's new switches).
// Setup: Aveline and an Orc Warrior in a fight, on the Orc's turn.
// Do: Switch AP off and use an Action, then a Reaction.  Expect: Nothing is taken and nothing is asked; the + and the - still work.
// Do: Switch Movement off and drag past an enemy, twice the Speed.  Expect: The token goes; no AP and no squares are spent. An Evade's squares are still counted.
// Do: Switch Offer Reactions off.  Expect: Nobody is offered a Reaction.
import { mapTable, check, done, pause } from "./_x-c.mjs";
const K = await mapTable(), F = "twod12";
const CB = await K.mod("combat"), MM = await K.mod("moment"), MV = await K.mod("move"), AL = await K.mod("autolevel");
AL.registerAutomationSettings();
for (const k of ["autoAp", "autoMovement", "offerReactions"]) { (game.settings.settings ??= new Map()).set(`${F}.${k}`, { default: true }); K.setting(k, true); }
const orc = K.actor("Orc Warrior"), ave = K.actor("Aveline (level 1)"), o = K.place(orc, 10, 10), a = K.place(ave, 13, 10);
await K.startFight([orc, ave]);
const cb = CB.combatantOf(orc), ca = CB.combatantOf(ave), ap = c => CB.getAP(c), full = ap(cb);
// ---- AP
check("AP on: an Action of 2 takes 2", (await CB.spendAP(orc, 2, "Test", { quiet: true })) === true && ap(cb) === full - 2, [full, ap(cb)]);
K.setting("autoAp", false);
check("AP off: an Action of 9 goes ahead with no question and takes nothing", (await CB.spendAP(orc, 9, "Test")) === true && ap(cb) === full - 2, ap(cb));
const rap = CB.getRAP(ca), apA = ap(ca);
check("a Reaction takes neither its Reaction Point nor AP", (await CB.spendAP(ave, 1, "Test", { reaction: true })) === true && CB.getRAP(ca) === rap && ap(ca) === apA, [rap, CB.getRAP(ca)]);
await CB.setAP(cb, full - 1, "edited"); check("the + and the - still set them", ap(cb) === full - 1, ap(cb));
const one = await K.drag(o, [10, 11]); await pause(50);
check("AP off, Movement on: a drag still counts its squares, and takes no AP", one.why === "" && ap(cb) === full - 1 && Number(K.flag(orc, "moveLeft")) > 0, [one, ap(cb), K.flag(orc, "moveLeft")]);
// ---- movement
K.setting("autoAp", true); K.setting("autoMovement", false); await cb.update({ [`flags.${F}.moveLeft`]: 0 });
const far = await K.drag(o, [11, 11], [12, 10], [13, 10], [14, 10], [15, 10], [16, 10], [17, 10], [18, 10], [19, 10], [20, 10], [21, 10]); await pause(50);
check("Movement off: 11 squares through an enemy's space, no refusal, nothing spent", far.why === "" && K.at(o) === "21,10" && ap(cb) === full - 1 && !Number(K.flag(orc, "moveLeft")), [far, K.at(o), ap(cb)]);
await cb.update({ [`flags.${F}.evadeMove`]: 2 });
await K.drag(o, [22, 10]); await pause(50); const e1 = Number(K.flag(orc, "evadeMove"));
await K.drag(o, [23, 10], [24, 10], [25, 10]); await pause(50);
check("an Evade's squares are still counted, and a longer drag only ends it", e1 === 1 && !Number(K.flag(orc, "evadeMove")) && ap(cb) === full - 1 && K.at(o) === "25,10", [e1, K.flag(orc, "evadeMove"), ap(cb), K.at(o)]);
check("the drag's area shows no Advance", MV.dragRangeSquares(cb).squares === 0, MV.dragRangeSquares(cb));
K.setting("autoMovement", true);
check("Movement on again: it does", MV.dragRangeSquares(cb).squares > 0, MV.dragRangeSquares(cb));
// ---- Reactions
// Push Through: it answers a Daunted, Dazed 1, Exhausted 1 or Slowed 1 about to land on her
const offered = async () => { const r = await MM.collectTriggered({ moment: "effectGain", applied: { condition: k => (k === "dazed" ? 1 : 0), rounds: 1 }, point: "interrupt", user: { actor: orc, token: o.object }, targets: [{ actor: ave, token: a.object }], source: { traits: [], direct: true } }); return { rows: r.rows.map(y => y.item.name), blocked: r.blocked.length, misses: r.misses.map(m => `${m.item.name}: ${m.why}`) }; };
await ave.itemTypes.action.find(i => i.name === "Push Through").setFlag(F, "offer", { mode: "always" });
const yes = await offered(); K.setting("offerReactions", false); const no = await offered();
check("Offer Reactions on: Aveline is offered one; off: nobody is, and no \"No Reactions\" line", yes.rows.join() === "Push Through" && !no.rows.length && !no.blocked, [yes, no]);
done();
