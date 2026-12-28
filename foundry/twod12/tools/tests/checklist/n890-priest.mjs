// foundry/to-test.md, n890-priest (v0.0.891): "The Ash Priest: Censer Smoke and Feed the Pyre".
// Do: In combat, have an Ash Priest use Censer Smoke on a 1 Burst holding Thaugrim (level 1), Tirza (level 1) and an Ash Acolyte.
// Expect: Only Thaugrim and Tirza make the Save: Body, DC 14, with no attack roll. The Acolyte (Resistance Fire 2) is left out by itself.
// Do: Roll the Saves.
// Expect: A Tier 1 gives Dazed 1 (an AP lost) and Half-Blinded (EoT), a Tier 2 Half-Blinded (EoT). Nobody takes damage.
// Do: Open the Action's sheet, Area part.
// Expect: "Only a creature that has no Fire Resistance or Immunity".
// Do: Have Durnik Hearthguard (level 1) take that Acolyte Down, and use Feed the Pyre.
// Expect: It is offered. Durnik is Daunted of the priest for 1 round, with no roll.   (1 round: Lucas, 2026-12-21, v0.0.894; the playtest kit's EoT is older)
// Do: Roll with Durnik, now and on his next turn.
// Expect: His Rolls take 1 Bane while he sees the priest, both times.
import { npcKit, check, pause, until, done } from "./_x-e.mjs";
const K = await npcKit();
const pr = K.actor("Ash Priest"), th = K.actor("Thaugrim (level 1)"), tz = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte"), dur = K.actor("Durnik Hearthguard (level 1)");
// a 1 Burst on the corner (8, 5) covers columns 7 and 8 of rows 4 and 5: the two PCs and the Acolyte stand in it, Durnik beside it
await K.start([pr, 4, 5], [th, 8, 5], [tz, 8, 4], [aco, 7, 5], [dur, 7, 6]);
const all = [th, tz, aco, dur, pr], lost = () => all.map(a => a.system.totalDamage ?? 0).join();

// ---- 1: the Area placed by a click on the map
const [smoke] = await K.clicks([[8, 5]], () => K.act(pr, "Censer Smoke", [], 2));
const cc = K.ccOf(smoke), rows = smoke?.getFlag("twod12", "saveCard")?.rows ?? [];
const names = rows.map(r => r.name.split(" ")[0]).sort().join();
const inBurst = game.user.targets.size;
check("Thaugrim and Tirza, and nobody else, are asked for the Save", names === "Thaugrim,Tirza", rows.map(r => r.name));
check("the Acolyte stands in the same Burst and is left out by itself", K.ash.dialogs.at(-1)?.name === "Censer Smoke" && !rows.some(r => /Acolyte/.test(r.name)) && (await K.mod("template")).tokenCells(aco.token.object).some(c => c.i === 5 && c.j === 7), { inBurst });
check("it is a Body Save against DC 14", cc?.saveName === "Body Save" && cc.dc === 14, { save: cc?.saveName, dc: cc?.dc });
check("the priest rolls nothing: the card has no attack roll", cc?.kind === "save" && !(cc.rows ?? []).length && !cc.rolls?.length, { kind: cc?.kind, rows: cc?.rows });

// ---- 2: the Saves
const before = lost(), ap0 = K.flag(th, "ap"), apT = K.flag(tz, "ap"), t1 = await K.save(smoke, th, 1), t2 = await K.save(smoke, tz, 2);
const has = (a, n) => { const e = K.fx(a, n); return e && e.origin === pr.uuid ? e : null; }, eot = e => e?.flags.twod12.duration?.until === "endOfTurn";
check("a Tier 1: Dazed 1 takes 1 AP from Thaugrim at once (4 to 3)", t1?.tier === 1 && ap0 === 4 && K.flag(th, "ap") === 3 && K.messages.some(m => /Thaugrim.* is Dazed 1: loses 1 AP now/.test(K.text(m.content))), { ap0, ap: K.flag(th, "ap"), said: K.messages.slice(-2).map(m => K.text(m.content)) });
check("and he is Half-Blinded (EoT)", eot(has(th, "Half-Blinded")) && th.effects.size === 1, th.effects.map(e => e.name));
check("a Tier 2: Tirza is Half-Blinded (EoT), not Dazed", t2?.tier === 2 && eot(has(tz, "Half-Blinded")) && tz.effects.size === 1 && apT === 4 && K.flag(tz, "ap") === 4, { tier: t2?.tier, ap: K.flag(tz, "ap"), fx: tz.effects.map(e => e.name) });
check("nobody takes damage, and the card has none to roll", lost() === before && !(t1.ccComps ?? []).length && !(t2.ccComps ?? []).length && !K.messages.some(m => K.dmgOf(m)), lost());
await K.endTurn(); await pause(100);   // the priest's turn ends, Thaugrim's begins
check("he starts his turn with the 3 AP left, still Half-Blinded", game.combat.combatant.actor === th && K.flag(th, "ap") === 3 && !!K.fx(th, "Half-Blinded"), { ap: K.flag(th, "ap"), fx: th.effects.map(e => e.name) });
await K.endTurn();
check("EoT: his Half-Blinded ends with his turn", !K.fx(th, "Half-Blinded") && game.combat.combatant.actor === tz && !!K.fx(tz, "Half-Blinded"), th.effects.map(e => e.name));

// ---- 3: the Action's sheet, its own Details tab
{
  const { TwoD12ItemSheet } = await K.mod("item-sheet"), smokeItem = K.own(pr, "Censer Smoke", "action"), sheet = Object.create(TwoD12ItemSheet.prototype);
  Object.defineProperty(sheet, "item", { value: smokeItem }); Object.defineProperty(sheet, "document", { value: smokeItem });
  const says = K.text(await sheet._actionTab());
  check('the sheet\'s Area part: "Only a creature that has no Fire Resistance or Immunity"', /Area\b[\s\S]*Only a creature that has no Fire Resistance or Immunity/.test(says), says.match(/Only a creature[^.]*\./)?.[0] ?? says.slice(0, 300));
}

// ---- 4: Durnik takes the Acolyte Down
await aco.update({ "system.damage.bodyLethal": aco.system.ticksMax - 1 });
K.ash.turnOf(dur); await K.fresh(dur, pr);
const [cut] = await K.act(dur, "Basic Attack", [aco], 3), hit = await K.rollDamage(cut), n = K.messages.length;
await K.applyAll(hit);
const st = await until(() => K.live()[0]), row = st?.rows.find(r => r.itemName === "Feed the Pyre");
check("the Acolyte goes Down, and Feed the Pyre is offered to the priest against Durnik", aco.system.totalDamage >= aco.system.ticksMax && row?.actorUuid === pr.uuid && row.targetActorUuid === dur.uuid && row.state === "wait", { rows: st?.rows.map(r => [r.itemName, r.state, r.targetName]), rx: K.ash.rxLines.slice(-2) });
const windows = K.ash.dialogs.length;
for (const r of st?.rows ?? []) if (r !== row && r.state === "wait") await K.rxClick(st, "rxPass", r.i);
if (row) await K.rxClick(st, "rxUse", row.i);
const fx = await until(() => K.fx(dur, "Daunted"));
check("used: Durnik is Daunted of the priest for 1 round", !!fx && fx.origin === pr.uuid && fx.flags.twod12.duration.until === "rounds" && Number(fx.flags.twod12.duration.rounds) === 1, fx && { origin: fx.origin, duration: fx.flags.twod12.duration });
check("with no roll: the Reaction's card has none", K.messages.slice(n).some(m => K.ccOf(m)?.name === "Feed the Pyre") && K.messages.slice(n).filter(m => K.ccOf(m)?.name === "Feed the Pyre").every(m => !(K.ccOf(m).rows ?? []).length && K.ccOf(m).kind !== "attack" && K.ccOf(m).kind !== "save"), { kinds: K.messages.slice(n).map(m => [K.ccOf(m)?.name, K.ccOf(m)?.kind]), windows: K.ash.dialogs.length - windows });

// ---- 5: his rolls
const bane = async () => (await K.counted(dur, "Shove", pr)).on["Daunted (Ash Priest)"];
check("Durnik's roll now takes 1 Bane from it", await bane() === "▼1");
check("not while he can't see the priest", !(await K.walled(bane)));
K.ash.turnOf(dur); await K.endTurn();
check("his turn over: he is still Daunted (EoT would have ended it here)", !!K.fx(dur, "Daunted"), dur.effects.map(e => e.name));
while (game.combat.combatant.actor !== dur) await K.endTurn();
check("on his next turn his roll takes the Bane again", !!K.fx(dur, "Daunted") && await bane() === "▼1", { round: game.combat.round, fx: dur.effects.map(e => e.name) });
K.ash.turnOf(dur); await K.endTurn();
check("and it is over when that turn ends", !K.fx(dur, "Daunted"), dur.effects.map(e => e.name));
done();
