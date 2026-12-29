// foundry/to-test.md, fx10-trail-light (v0.1.3): "Cinder Stride's Trail, and a light that ends".
// Setup: A fight with Kaela (level 1) and an Orc Warrior. Drop the Action Cinder Stride (Actions compendium) on Kaela.
// Do: Use Cinder Stride with Kaela and move 4 squares.  Expect: The squares left behind burn, for 2 rounds.
// Do: Move the orc into the Trail, then to another of its squares.  Expect: It takes 2 Fire damage, once a round.
// Do: Drop the Effect Afterglow (Effects compendium) on the orc, then play until it runs out.
// Expect: Its token sheds light while Afterglow lasts, then none.
// Do: Drop Afterglow on the orc again, then delete it from its sheet.  Expect: The token is dark again at once.
// The Action, the movement, the Zone, the turns and the light run through the system's own hooks; Foundry's scene, tokens and dice are the kit's.
import { mapTable, check, needsEyes, done, pause, until, use, aim, endTurn } from "./_x-c.mjs";
const K = await mapTable();
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), k = K.place(kaela, 5, 5), o = K.place(orc, 7, 8);
const c = await K.startFight([kaela, orc]);
const stride = await K.drop(kaela, "Cinder Stride", "actions");
check("Cinder Stride dropped on Kaela is one of her Actions", stride?.type === "action" && kaela.items.has(stride.id));

/** Uses Cinder Stride and moves along these squares, then ends the movement with its bar's own End move button. */
const run = async (...squares) => {
  await K.openHud(kaela); aim(kaela); await use(K, kaela, stride, { tier: 2 }); await pause(150);
  const m = await K.drag(k, ...squares), before = K.zones().length;
  await K.page.querySelectorAll(".twod12-linebar button").find(b => /End move/.test(b.textContent))?.click(); await until(() => K.zones().length > before); await pause(60);
  return { ...m, before };
};
// v0.1.25 (Lucas's own Foundry: a move of two pieces lost its first one, "8,8"): from the moment she has free squares, the Trail is there to take them
const armed = [], co = K.co(kaela), upd = co.update; co.update = async function (ch, ...a) { const r = await upd.call(this, ch, ...a); if (Number(this.getFlag("twod12", "freeMove")) > 0 && armed.length < 1) armed.push(!!this.getFlag("twod12", "trail")); return r; };
const ran = await run([7, 5], [9, 7]), trail = K.zones()[0];   // 2 east, then 2 diagonally
co.update = upd; check("the Trail is armed before the free squares are given", armed.join() === "true", armed);
check("4 squares moved without an Advance's AP, and nothing burns until the movement ends", ran.why === "" && K.at(k) === "9,7" && ran.before === 0 && K.flag(kaela, "ap") === 2, [ran, K.flag(kaela, "ap")]);
check("the squares left behind burn: the one she started in and the ones she crossed, not the one she stands in", trail?.name === "Cinder Stride" && trail.cells.join(" ") === "5,5 6,5 7,5 8,6", trail?.cells);
await endTurn(c); await pause(100);

// ---- the orc's turn: in, then to another of its squares; then out and in again in the next round
let n = K.messages.length;
await K.drag(o, [6, 6], [6, 5]); await pause(100);
let hit = K.damageCards(n);
check("the orc enters the Trail: one card of 2 Fire damage on it, from Kaela", hit.length === 1 && hit[0].hits === "V 2 Fi" && hit[0].rows.map(r => r.name).join() === "Orc Warrior" && hit[0].origin === kaela.uuid, hit.map(x => [x.name, x.hits, x.rows]));
const was = orc.system.vigorLeft; await K.apply(hit[0].msg);
check("applied, it takes 2", was - orc.system.vigorLeft === 2, [was, orc.system.vigorLeft]);
n = K.messages.length;
await K.drag(o, [7, 5]); await pause(100);
check("another of its squares: no more that round", !K.damageCards(n).length && K.at(o) === "7,5", K.damageCards(n).map(x => x.name));
await K.drag(o, [7, 4]); const out = K.at(o); await K.drag(o, [7, 5]); await pause(100);
check("it leaves the Trail and comes back in the same round: no more either", out === "7,4" && K.at(o) === "7,5" && c.round === 1 && !K.damageCards(n).length, [out, K.at(o), c.round, K.damageCards(n).map(x => x.name)]);
await endTurn(c); await pause(100);
check("nor at the end of its turn there", !K.damageCards(n).length, K.damageCards(n).map(x => x.name));
check("the Trail is still there in round 2", c.round === 2 && K.zones().length === 1, [c.round, K.zones().map(z => z.remaining)]);
await endTurn(c); await pause(100); n = K.messages.length;
await K.drag(o, [7, 4]); await K.drag(o, [7, 5]); await pause(100);
check("in round 2 it takes it again, once", K.damageCards(n).length === 1, K.damageCards(n).length);
const alive = []; for (let i = 0; i < 4 && K.zones().length; i++) { alive.push(`${c.round}:${c.combatant.name}`); await endTurn(c); await pause(100); }
check("it burns until the end of Kaela's turn in round 3, 2 rounds after she left it", !K.zones().length && alive.join() === "2:Orc Warrior,3:Kaela (level 1)", [alive, K.zones().map(z => z.remaining)]);

// ---- the light
const light = () => [o.light.bright, o.light.dim].join(), dark = light();
await K.dropOnToken(o, "Afterglow"); await until(() => light() !== dark);
check("with Afterglow the orc's token sheds light: Bright 2, Dim 2 more", dark === "0,0" && light() === "2,4", [dark, light()]);
const lit = []; for (let i = 0; i < 6 && orc.effects.some(e => e.name === "Afterglow"); i++) { lit.push(light()); await endTurn(c); await pause(100); }
check("it stays lit every turn while Afterglow lasts, then it has none", lit.length > 0 && lit.every(l => l === "2,4") && !orc.effects.some(e => e.name === "Afterglow") && light() === dark, [lit, light()]);
const again = await K.dropOnToken(o, "Afterglow"); await until(() => light() !== dark); const on = light();
await again.delete(); await pause(60);   // the sheet's trash bin deletes the Effect's document
check("Afterglow deleted from its sheet: the token is dark again at once", on === "2,4" && light() === dark && !orc.effects.size, [on, light()]);

// ---- the same Trail with the other diagonals (up and right, down and left)
await K.co(kaela).update({ "flags.twod12.ap": 4, "flags.twod12.diagPar": 0 }); c.turn = 0; c.round += 2; await pause(100);
K.put(k, 15, 15); await run([13, 17]);
const back = K.zones().at(-1);
check("a Trail down and to the left holds only the squares she stood in", back?.cells.join(" ") === "14,16 15,15", back?.cells);
needsEyes("In Foundry: the burning squares' look, the token's light on the screen, and Foundry's own pieces of the movement.");
done();
