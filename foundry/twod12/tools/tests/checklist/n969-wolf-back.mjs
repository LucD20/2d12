// foundry/to-test.md, n969-wolf-back (v0.0.969): "Move back, then the same way again".
// Setup: A fight with a Wolf on its turn. Difficult Terrain on two squares diagonal to it.
// Do: Advance through both squares and on, 7 squares in all, with an odd number of diagonals. Note the squares left.  Expect: The movement uses exactly 7.
// Do: Open its report, press Move back, then walk the same way.  Expect: The same 7, with no second Advance. Move back shows only in the open report.
// Do: Place an area over a token and point at that token.  Expect: The area's tooltip shows.
// The report comes with a Reaction to the movement: Durgan (level 1) answers with Rebuke. The moment, its card, its report and Move back are moment.mjs's.
import { mapTable, pageOf, check, needsEyes, done, pause, until, aim } from "./_x-c.mjs";
const K = await mapTable();
const MO = await K.mod("moment");
const wolf = K.actor("Wolf"), durgan = K.actor("Durgan (level 1)"), kaela = K.actor("Kaela (level 1)");
const w = K.place(wolf, 5, 5), d = K.place(durgan, 3, 5); K.place(kaela, 12, 14);
K.pew(6, 6, 1, 1); K.pew(7, 7, 1, 1);
await K.startFight([wolf, durgan, kaela]); MO.registerMomentHooks();
await K.own(durgan, "Rebuke", "action").unsetFlag("twod12", "offer");
const way = [[6, 6], [7, 7], [8, 8], [9, 8]];   // three diagonals (1 + 1, 2 + 1, 1), then one straight: 7
const state = () => ({ at: K.at(w), ap: K.flag(wolf, "ap"), left: Number(K.flag(wolf, "moveLeft")) || 0 }), ap0 = K.flag(wolf, "ap");
const reaction = () => K.messages.findLast(m => m.flags.twod12?.rx);
const click = async (el, more = {}) => { await MO.rxClick(reaction(), el, { shiftKey: false, ...more }); await pause(150); };
/** The Wolf walks the way, Durgan answers with Rebuke and its damage is applied: the movement's report. */
const walk = async () => {
  const moved = await K.dragWhole(w, ...way), after = state(); await until(reaction);
  globalThis.__twod12RollDialog = (inp, RD, o) => RD.result(inp, RD.newState(inp, o?.state ?? null));
  const n = K.messages.length; MO.rxClick(reaction(), pageOf(reaction().content).querySelector('[data-twod12="rxUse"]'), {});
  await until(() => K.damageCards(n).length); await K.apply(K.damageCards(n)[0].msg); await until(() => pageOf(reaction().content).querySelector("details.rxr"));
  globalThis.__twod12RollDialog = undefined;
  return { moved, after, report: pageOf(reaction().content).querySelector("details.rxr") };
};

const first = await walk();
check("7 squares through both, with 3 diagonals: the movement uses exactly 7 of the Wolf's Speed 7", wolf.system.moveSpeed === 7 && first.moved.why === "" && first.after.at === "9,8" && first.after.ap === ap0 - 1 && first.after.left === 0, [first.moved, first.after, ap0]);
const back = '[data-twod12="rxBack"]';
check("on the card's HTML, Move back is inside the report, not on its closed line", !!first.report.querySelector(back) && !first.report.querySelector("summary").querySelector(back) && !first.report.hasAttribute("open"), first.report.outerHTML.slice(0, 300));
await click(first.report.querySelector(back));
const home = state();
check("Move back: the Wolf is where it started, its AP and squares as before", home.at === "5,5" && home.ap === ap0 && home.left === 0, home);
const again = await K.dragWhole(w, ...way);
check("the same way again uses the same 7, with no second Advance", again.why === "" && state().at === "9,8" && state().ap === ap0 - 1 && state().left === 0, [again, state()]);

// ---- (past the Expect; Lucas, v0.1.25: it gives back what the squares had cost) where Rebuke could also come one square later: Move back stops there, partway
await K.co(wolf).update({ "flags.twod12.ap": ap0, "flags.twod12.moveLeft": 0, "flags.twod12.diagPar": 0 }); for (const e of [...wolf.effects]) await e.delete();
K.put(w, 5, 5); K.put(d, 4, 5); game.combat.round += 1; await K.co(durgan).update({ "flags.twod12.ap": 4, "flags.twod12.rap": 1 }); await K.own(durgan, "Rebuke", "action").unsetFlag("twod12", "used");
(await K.mod("moveseq")).newMoveAction(K.co(wolf).id);
for (const m of [...K.messages]) await m.delete();
const second = await walk(); await click(second.report.querySelector(back));
const part = state(), rest = way.slice(way.findIndex(q => q.join() === part.at) + 1);
check("Move back partway, 3 squares that had cost 5 (Difficult Terrain and a second diagonal): 5 come back, the AP stays spent", part.at === "6,6" && part.left === 5 && part.ap === ap0 - 1, part);
await K.dragWhole(w, ...rest);
check("and the rest of the same way uses them up, with no second Advance", state().at === "9,8" && state().ap === ap0 - 1 && state().left === 0, state());

// ---- the tooltip
const free = await K.zoneTip(9.5, 8.5);
game.combat.turn = game.combat.turns.findIndex(c => c.actor === kaela); aim(kaela);
await K.play(kaela, K.own(kaela, "Burning Ground", "action"), { ap: 2, at: () => { K.mouse(9, 9); K.clickMap(9, 9); } });
const tip = await K.zoneTip(9.5, 8.5);
check("an area placed over the Wolf's token: pointing there shows the area's tooltip", K.zones()[0]?.cells.includes(K.at(w)) && free === "" && /Burning Ground/.test(tip) && /Everyone/.test(tip), [K.zones().map(z => z.cells), free, tip]);
needsEyes("In Foundry: the tooltip with the mouse on the token itself (its own hover too), and the report as it opens and closes.");
done();
