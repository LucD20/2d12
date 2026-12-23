// foundry/to-test.md, n938-zero-ap (v0.0.938): "A turn that starts with 0 AP".
// Setup: A combat with a Grave Wisp and Sylwen (level 1).
// Do: Set the wisp's AP to 0, start its turn, and on that turn make it Down with damage.  Expect: Dying Flare still goes off.
// Do: Start Sylwen's turn with 0 AP and try an Action.  Expect: She can use none.
// Do: Give her a chance to react.  Expect: Her Reactions are refused with "its turn started with 0 AP".
import { table, fight, endTurn, until, pause, aim, use, check, needsEyes, done } from "./_b-table.mjs";
const K = await table();
const C = await K.mod("combat"), DM = await K.mod("damage"), MO = await K.mod("moment");
// left out of the test's lines: the system's "[twod12 Reactions]" console lines, and the movement squares it can't draw with no canvas
const log = console.log, warn = console.warn;
const quiet = async f => { console.log = () => {}; console.warn = (...a) => { if (!/could not draw the movement area/.test(a[0])) warn(...a); }; try { return await f(); } finally { console.log = log; console.warn = warn; } };
K.setting("rxNobodyLine", true); K.setting("rxNobodySeconds", 0);
canvas.interface.addChild = o => o;
const orc = K.actor("Orc Warrior"), wisp = K.actor("Grave Wisp"), syl = K.actor("Sylwen (level 1)");
K.place(orc, 0, 0); K.place(wisp, 5, 5); K.place(syl, 6, 5);
const c = await quiet(() => fight(K, [orc, wisp, syl], { hooks: true })), cw = c.getCombatantByActor(wisp), cs = c.getCombatantByActor(syl);
await C.setAP(cw, 0, "edited"); await C.setAP(cs, 0, "edited");   // the tracker's AP box

// 1. the wisp
await quiet(() => endTurn(c));
check("the wisp's turn has started with 0 AP (combat.mjs's own turn start)", c.combatant === cw && C.getAP(cw) === 0 && C.zeroApTurn(cw, c), cw.flags.twod12);
const flare = K.own(wisp, "Dying Flare", "action");
// Dying Flare's Area is confirmed on the map, which the kit has not: with no square grid the system rolls it without placing (actions.mjs), so the
// use itself is the real one
canvas.grid.isSquare = false;
globalThis.__twod12RollDialog = (inp, RD, o) => { const st = RD.newState(inp, o.state); st.forceTier = 1; return { ...RD.result(inp, st), state: st }; };
let n = K.messages.length;
await quiet(async () => { await DM.applyToActor(wisp, { B: { l: wisp.system.pool, n: 0 }, M: { l: 0, n: 0 } }, { from: { uuid: syl.uuid } }); await until(() => K.messages.length > n); await pause(30); });
canvas.grid.isSquare = true; globalThis.__twod12RollDialog = undefined;
const cards = K.messages.slice(n).filter(m => m.flags?.twod12?.action?.itemId === flare.id || /^Dying Flare/.test(K.text(m.content)));
check("damage makes it Down on that turn, and Dying Flare goes off by itself: its card is posted, nothing refuses it", wisp.system.atZero && c.combatant === cw && cards.length === 1 && !K.notes.some(x => /0 AP/.test(x.text)), { atZero: wisp.system.atZero, said: K.messages.slice(n).map(m => K.text(m.content).slice(0, 120)), notes: K.notes });
check("because it is a Last Gasp Reaction that costs 0R (book, Chapter 2, A Turn With 0 AP: the exception)", MO.isLastGasp(flare) && flare.system.versions.every(v => v.ap === 0));

// 2. Sylwen, next in the order; the wisp's turn ending beside her is also her chance to react (Slip Away)
n = K.messages.length;
await quiet(async () => { await endTurn(c); await until(() => K.messages.slice(n).some(m => /No Reactions/.test(m.content)), 1500); });
check("Sylwen's turn has started with 0 AP", c.combatant === cs && C.zeroApTurn(cs, c), cs.flags.twod12);
const line = K.messages.slice(n).map(m => K.text(m.content).replace(/\s+/g, " ")).find(t => /No Reactions/.test(t)) ?? "";
aim(syl, orc);
const moved = []; Hooks.on("updateCombatant", (x, ch) => { const f = ch?.flags?.twod12 ?? {}; if (x === cs && (Number(f.evadeMove) > 0 || Number(f.freeMove) > 0)) moved.push({ evadeMove: f.evadeMove, freeMove: f.freeMove }); });
const tried = [];
for (const a of syl.itemTypes.action.filter(i => !i.system.reaction)) {
  K.notes.length = 0; moved.length = 0; const ap = C.getAP(cs), before = K.messages.length;
  await quiet(() => use(K, syl, a, { tier: 2, opts: { rdState: { ap: a.system.versions[0].ap } } }));
  tried.push({ name: a.name, ap: a.system.versions[0].ap, used: K.messages.length > before || C.getAP(cs) !== ap, why: K.notes.map(x => x.text).join(" | "), gave: [...moved] });
}
const zero = "Sylwen (level 1) started this turn with 0 AP and can't take an Action.";
check(`none of her ${tried.length} Actions is used: no card, no AP spent, each refused with its reason`, tried.length > 25 && tried.every(t => !t.used && t.why), tried.filter(t => t.used || !t.why));
check("her Weapon Actions are refused for the 0 AP, and so are the 0 AP ones (Light Step, Release)", ["Basic Attack", "Quick Shots", "Light Step", "Release", "Advance", "Evade"].every(x => tried.find(t => t.name === x)?.why === zero), tried.filter(t => t.why !== zero).map(t => [t.name, t.why]));
const free = tried.filter(t => t.gave.length);
// red at v0.0.947: actions.mjs useAction runs the Setup (runSetups) before it asks zeroApTurn, so Circling Shot's Evade 1 is granted, then the shot is refused
check("and none of them gives her a movement before it is refused (an Action's Setup)", !free.length, free);

// 3. her Reactions
const rx = syl.itemTypes.action.filter(i => i.system.reaction), whys = [];
for (const i of rx) whys.push([i.name, await MO.blockedWhy(syl, i)]);
check('her Reactions are refused with "its turn started with 0 AP"', rx.length > 0 && whys.every(([, w]) => w === "its turn started with 0 AP"), whys);
check("the chance itself (the wisp ending its turn beside her): the chat's line says so for Slip Away", /Slip Away.*its turn started with 0 AP/.test(line), line);
needsEyes("Dying Flare's Area shown around the wisp and the Saves it asks; the warning when she clicks an Action, and that dragging her token is refused too.");
done();
