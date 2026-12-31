// foundry/to-test.md, ash-priest (v0.0.836, Rev 2): "Ash Priest" (a playtest item).
// Do: When the Ash Priest uses Word of Ash.
// Expect: It deals [R] Psychic damage, and Half-Blinded (EoT) on a Tier 3.
// Do: When an ally within 2 squares of it (its Sermon of Ash Aura) makes a Save.
// Expect: The ally has 1 Boon on the Save.
import { npcKit, check, pause, until, done } from "./_x-e.mjs";
const K = await npcKit();
const pr = K.actor("Ash Priest"), dur = K.actor("Durnik Hearthguard (level 1)"), near = K.actor("Ash Acolyte", { name: "Near Acolyte" }), far = K.actor("Ash Acolyte", { name: "Far Acolyte" }), caster = K.actor("Ash Templar"), foe = K.actor("Tirza (level 1)");
await K.start([pr, 5, 5], [dur, 9, 5], [near, 7, 5], [far, 5, 8], [caster, 8, 8], [foe, 3, 5]);   // Tirza, an enemy, stands as near to the priest as the near Acolyte

// ---- 1: Word of Ash, used and applied
const speak = async tier => { const r0 = K.resolveLost(dur), v0 = K.vigorLost(dur), [m] = await K.act(pr, "Word of Ash", [dur], tier), d = await K.rollDamage(m); await K.applyAll(d); return { sub: K.dmgOf(d).groups[0].comps.map(c => `${c.pool} ${c.sub}`).join(), r: K.resolveLost(dur) - r0, v: K.vigorLost(dur) - v0 }; };
const two = await speak(2);
check("Tier 2: its damage is Psychic and lands on Resolve, nothing on Vigor", two.sub === "M Ps" && two.r === 2 && two.v === 0, two);   // every die rolls 1: 1 + 1d8!
check("a Tier 2 gives no Half-Blinded", !K.fx(dur, "Half-Blinded"), dur.effects.map(e => e.name));
const three = await speak(3), hb = K.fx(dur, "Half-Blinded");
check("Tier 3: [R] Psychic again (6 + 1d8!)", three.sub === "M Ps" && three.r === 7 && three.v === 0, three);
check("and Durnik is Half-Blinded (EoT) by the priest", !!hb && hb.origin === pr.uuid && hb.flags.twod12.duration.until === "endOfTurn", dur.effects.map(e => [e.name, e.flags.twod12.duration]));
K.ash.turnOf(dur); await K.endTurn();
check("it ends with his turn", !K.fx(dur, "Half-Blinded"), dur.effects.map(e => e.name));

// ---- 2: the Aura (its Effect comes and goes as tokens move) and an ally's Save
const { refreshAuras } = await K.mod("aura");
await refreshAuras(); await pause(50);
const sermon = a => !!K.fx(a, "Sermon of Ash"), who = () => [near, far, dur, caster, foe].filter(sermon).map(a => a.name);
check("the Aura covers the ally at 2 squares, not the one at 3, nor the enemy at 2", who().join() === "Near Acolyte", who());
/** This creature rolls a Save: the far Acolyte (the near one, when it is the far one's) uses Anoint in Ash on it. */
const saver = async target => { const src = target === far ? near : far; await K.fresh(src); K.ash.turnOf(src); const [m] = await K.act(src, "Anoint in Ash", [target], 2); await K.save(m, target, 2); return K.saveWindow; };
const w1 = await saver(near);
check("the near ally's Save window counts 1 Boon, from Sermon of Ash", w1?.mods.some(m => /^Sermon of Ash/.test(m.name) && m.boons === 1 && !m.banes), w1);
const row = K.messages.findLast(m => m.getFlag("twod12", "saveCard"))?.getFlag("twod12", "saveCard").rows[0].result?.row;
check("and the Save is rolled with it", JSON.stringify(row ?? {}).includes("Sermon of Ash"), row);
const w0 = await saver(foe);
check("the enemy at 2 squares has no Boon on its Save", !!w0 && !w0.mods.some(m => /Sermon/.test(m.name) || m.boons), w0);
const w2 = await saver(far);
check("the ally at 3 squares has none", !!w2 && !w2.mods.some(m => /Sermon/.test(m.name)), w2);
await far.token.update({ x: 500, y: 700 }); await until(() => sermon(far), 1500);
const w3 = await saver(far);
check("moved within 2 squares, it has it", w3?.mods.some(m => /^Sermon of Ash/.test(m.name) && m.boons === 1), w3);
done();
