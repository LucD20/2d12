// foundry/to-test.md, ash-acolyte (v0.0.881): "Ash Acolyte and Wolf" (a playtest item).
// Do: When an Ash Acolyte acts, look at its ticks and its squad.
// Expect: It has 3 ticks and acts in squads of 2.
// Do: When an Acolyte loses a tick.
// Expect: "−1 Tick" floats over it.
// Do: When it uses Ember Toss.
// Expect: It deals Resolve damage.
// Do: When a Wolf uses Bite.
// Expect: The card has the Evade 1 button, and Prone on a Tier 3.
// Do: When it uses Pounce, press "Advances".
// Expect: The Wolf moves on any path.
// Do: When an Acolyte is Pushed into the ravine of The Sunken Road.
// Expect: Nothing automatic: the ravine is the GM's, and a Minor enemy pushed in dies.
import { npcKit, check, note, pause, until, done, chipsIn } from "./_x-e.mjs";
const K = await npcKit();
const acos = [1, 2, 3, 4, 5, 6].map(n => K.actor("Ash Acolyte", { name: `Ash Acolyte ${n}` })), dur = K.actor("Durnik Hearthguard (level 1)"), wolf = K.actor("Wolf"), aco = acos[0];
await K.start([dur, 9, 5], [acos[0], 6, 5], [acos[1], 6, 6], [acos[2], 6, 7], [acos[3], 6, 8], [acos[4], 1, 6], [acos[5], 1, 7], [wolf, 8, 9]);
const c = game.combat, at = a => c.combatants.find(x => x.actor === a);

// ---- 1: ticks, squads
check("an Ash Acolyte has 3 ticks", aco.system.isMinion && aco.system.ticksMax === 3 && aco.system.ticksLeft === 3, { max: aco.system.ticksMax, left: aco.system.ticksLeft });
// six tokens of one creature (six, not four: squads of 3 would split four in 2 and 2 as well), as they are dragged from the Actors tab: each Acolyte's
// combatant is made to point at the same world actor (hand-made data)
for (const a of acos) { at(a).actorId = acos[0].id; at(a).initiative = null; }
for (const [i, a] of acos.entries()) { a.token.name = `Ash Acolyte ${i + 1}`; a.name = a.token.name; }   // v0.1.25: each named after its own token, as in the first live run, where no squad came
const IW = await K.mod("initwindow");
// three put together by the GM in the Initiative window (the setting its Build Squad writes), as the window's own functions read them
const IM = await K.mod("initmodel"), trio = acos.slice(0, 3); for (const a of trio) await at(a).update({ "flags.twod12.init": { sqId: "gm1" } });
const warned = IM.squadsOf(IW.creaturesOf(c)).filter(s => s.length === 3).flatMap(IM.warnsOf);
check("three in one squad: the Initiative window's warning says the rule is up to 2", warned.join() === "3 in this squad: the rule is up to 2", warned);
for (const a of trio) await at(a).update({ "flags.twod12.init": null });
K.dice = [3, 4, 9, 6, 2, 3]; await IW.rollCreatures(c, acos.map(a => at(a).id)); K.dice = [];
const rolled = acos.map(a => at(a).initiative), by = new Map(); rolled.forEach((n, i) => by.set(n, [...(by.get(n) ?? []), i + 1]));
const card = K.text(K.lastCard());
check("Initiative for six of them (hand-made data): three rolls, three squads of 2 on its card", new Set(rolled).size === 3 && (card.match(/Ash Acolyte \d \+ \d(?! \+)/g) ?? []).length === 3, { rolled, card: card.slice(0, 300) });
check("each squad of 2 at one place of the order", by.size === 3 && [...by.values()].every(l => l.length === 2), rolled);

// ---- 2: a lost tick
await K.floating();
const syl = K.actor("Sylwen (level 1)"); K.place(syl, 5, 5); syl.token.disposition = 1; c.add(syl); await at(syl).update({ "flags.twod12.ap": 4 });
/** Sylwen's Darting Blade on that Acolyte, applied: what floats over it. */
const cut = async tier => { K.ash.turnOf(syl); await K.fresh(syl); K.floats.length = 0; const [m] = await K.act(syl, "Darting Blade", [aco], tier); await K.applyAll(await K.rollDamage(m)); return (await K.floated()).filter(x => x.kind === "damage"); };
let f = await cut(1);
check("a Tier 1 that deals damage takes 1 of its 3 ticks", aco.system.ticksLeft === 2, aco.system.ticksLeft);
check('"−1 Tick" is sent to float over that Acolyte, and no other number', f.length === 1 && f[0].text === "−1 Tick" && f[0].on === "Ash Acolyte 1", K.floats.map(x => [x.on, x.text]));
await aco.update({ "system.damage.bodyLethal": 0 });
f = await cut(2);
check('a Tier 2 takes two: "−2 Ticks"', aco.system.ticksLeft === 1 && f.map(x => x.text).join() === "−2 Ticks", f);
await aco.update({ "system.damage.bodyLethal": 0 }); await syl.token.update({ x: 0, y: 0 }, { twod12Move: "undo" });

// ---- 3: Ember Toss
K.ash.turnOf(aco); await K.fresh(aco);
await dur.token.update({ x: 700, y: 500 }, { twod12Move: "undo" });
const [toss] = await K.act(aco, "Ember Toss", [dur], 2); await K.applyAll(await K.rollDamage(toss));
check("Ember Toss, applied: Durnik loses Resolve and no Vigor", K.resolveLost(dur) === 1 && K.vigorLost(dur) === 0, dur.system.damage);

// ---- 4: the Wolf's Bite
await wolf.token.update({ x: 800, y: 500 }, { twod12Move: "undo" }); K.ash.turnOf(wolf); await K.fresh(wolf);
const evade = m => K.chips(m).filter(x => x.kind === "Move" && x.cfg.kind === "evade"), flags = () => Number(K.flag(wolf, "evadeMove")) || 0;
const [two] = await K.act(wolf, "Bite", [dur], 2), d2 = await K.rollDamage(two);
if (!evade(two).length) note("wrong from the start: Bite's card has no Evade 1 button; when its damage lands, the Evade 1 starts by itself (actions.mjs applyAfterHtml: a button only for a Version with no Tiers)");
check("its damage rolled and not applied: no Evade yet", !!d2 && flags() === 0, flags());
K.applyAll(d2); await until(flags, 1000);
check("a Bite that lands gives the Wolf its Evade 1, by itself, once the damage is applied", flags() === 1, flags());
check("a Tier 2 doesn't make Durnik Prone", !dur.statuses.has("prone"));
await at(wolf).update({ "flags.twod12.evadeMove": 0 }); await K.fresh(wolf);
const [three] = await K.act(wolf, "Bite", [dur], 3), prone = K.chips(three).filter(x => x.cfg.cond === "prone");
check("a Tier 3's card has the Prone button", prone.length === 1 && prone[0].label === "Prone", K.chips(three).map(x => x.label));
K.applyAll(await K.rollDamage(three)); await until(() => dur.statuses.has("prone"), 1000);
check("and its damage, applied, makes Durnik Prone", dur.statuses.has("prone"), dur.effects.map(e => e.name));
await at(wolf).update({ "flags.twod12.evadeMove": 0 }); await K.fresh(wolf);
const [miss] = await K.act(wolf, "Bite", [dur], 1); await pause(900);
check("a Bite that misses gives the Evade 1 too, by a button or by itself (Hit and Run: after the wolf uses Bite)", evade(miss).length === 1 || flags() === 1, { chips: K.chips(miss), evadeMove: flags() });

// ---- 5: Pounce
await wolf.token.update({ x: 500, y: 200 }, { twod12Move: "undo" }); await at(wolf).update({ "flags.twod12.evadeMove": 0 }); await K.fresh(wolf);
const seen = {}, corner = [[5, 2], [5, 4], [8, 4]];   // two squares down, three to the side: not a straight line
await K.paged(() => K.act(wolf, "Pounce", [dur], 2).catch(e => { seen.error = e.message; }), async bar => {
  if (!/Continue/.test(bar.inner)) return;
  seen.bar = K.text(bar.inner); seen.free = K.flag(wolf, "freeMove"); seen.ap = K.flag(wolf, "ap");
  seen.why = await K.drag(wolf, corner); seen.left = K.flag(wolf, "freeMove"); seen.apAfter = K.flag(wolf, "ap"); seen.at = [wolf.token.col, wolf.token.row];
  K.press(bar, ".lb-go");
});
check("using Pounce starts its Setup's Advance, up to the Wolf's Speed (7)", /Advances up to their Speed/.test(seen.bar ?? "") && seen.free === 7, seen);
check("a path with a corner is let through, paid with that Advance's squares and no AP", seen.why === "" && seen.left === 2 && seen.apAfter === seen.ap && seen.at?.join() === "8,4", seen);
const say = await K.mod("actioncard").then(async AC => AC.buildSoloCard(K.own(wolf, "Pounce", "action"), { actor: wolf })), adv = chipsIn(say).find(x => x.kind === "Move");
await at(wolf).update({ "flags.twod12.freeMove": 0 }); await K.fresh(wolf); canvas.tokens.releaseAll(); wolf.token.object.control();
if (adv) { const IN = await K.mod("inline"); await IN.handleInline(adv.kind, adv.cfg, { actor: wolf, token: wolf.token.object }); }
check('the card\'s "Advances" button, pressed, gives the same Advance', /Advances/.test(adv?.label ?? "") && K.flag(wolf, "freeMove") === 7, { chip: adv, free: K.flag(wolf, "freeMove") });

// ---- 6: the ravine
const map = K.raw.scenes.find(s => /Sunken Road/.test(s.name)), hole = (map?.regions ?? []).filter(r => /ravine/i.test(r.name));
check("the ravine of The Sunken Road is a plain Region: no behavior and no Zone acts on who enters", hole.length === 1 && !hole[0].behaviors.length && !hole[0].flags?.twod12, hole.map(r => ({ n: r.name, b: r.behaviors, f: r.flags })));
const [ravine] = await K.scene.createEmbeddedDocuments("Region", [{ name: hole[0]?.name, behaviors: hole[0]?.behaviors, flags: hole[0]?.flags, shapes: [{ type: "rectangle", x: 100, y: 1000, width: 200, height: 200 }] }]);
const poor = acos[3], before = K.messages.length, from = { x: 600, y: 800 }, to = { x: 100, y: 1000 };
await poor.token.update(to, { twod12Move: "forced" });   // then the hook that Foundry calls for a movement, which the Zones read
Hooks.callAll("moveToken", poor.token, { id: "pushed", method: "api", origin: from, destination: to, passed: { waypoints: [to], distance: 5, cost: 5 }, pending: { waypoints: [], distance: 0, cost: 0 } }, { twod12Move: "forced" }, game.user); await pause(300);
check("an Acolyte forced into it: nothing happens by itself (no damage, no Effect, no card)", !!ravine && poor.system.ticksLeft === 3 && !poor.effects.size && K.messages.length === before, { left: poor.system.ticksLeft, fx: poor.effects.map(e => e.name), said: K.messages.slice(before).map(m => K.text(m.content)) });
done();
