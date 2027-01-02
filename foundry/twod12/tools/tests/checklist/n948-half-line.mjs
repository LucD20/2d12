// foundry/to-test.md, n948-half-line (v0.0.948): 'No "turned away" line'.
// Do: Attack an ally of Durgan (level 1) and answer with his Shield of Faith.
// Expect: The damage is 4 less and the Reactions report says it. No separate chat line says "takes half of the damage".
// Durgan has Rebuke, not Shield of Faith; Aveline and Durnik have it, against a creature they Judged. On the whole system started (_x-d.mjs): the hit,
// the Reactions message's own Use, then every message of the chat.
import { bench, check, note, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, SF = "Shield of Faith";
const pcs = K.actorNames().filter(n => /\(level 1/.test(n)).map(n => K.actor(n)).filter(a => K.own(a, SF, "action")).map(a => a.name);
note("Wrong from the start (v0.0.948): Durgan (level 1) has Rebuke; Shield of Faith is Aveline's and Durnik's, and it answers only a creature they Judged.");
check("(who has Shield of Faith today: Aveline and Durnik, not Durgan)", pcs.sort().join() === "Aveline (level 1),Durnik Hearthguard (level 1)", pcs);
for (const who of ["Aveline (level 1)", "Durnik Hearthguard (level 1)"]) {
  const pal = K.actor(who), ally = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior");
  await T.fight([pal, 2, 2], [orc, 4, 3], [ally, 4, 2]); T.aim(pal, orc);
  await T.use(pal, "Judge", w => T.roll(w)); await T.end(); T.aim(orc, ally);
  const n0 = K.messages.length, hit = await T.use(orc, "Basic Attack", w => T.roll(w, 2)), msg = hit.msgs.find(m => m.getFlag(F, "cc"));
  const going = T.damage(msg, false); const rx = await T.until(() => K.messages.slice(n0).find(m => /data-twod12="rxUse"/.test(m.content)), 3000);
  const full = Number(/(\d+) held/.exec(K.text(rx?.content))?.[1]) || 0;
  await T.press((rx ? await T.post(rx) : null)?.querySelector('[data-twod12="rxUse"]') ?? null); const w = await T.until(() => T.win(`Use · ${SF}`), 2500); if (w) await T.roll(w);
  await going; await T.until(() => ally.system.damage.bodyLethal > 0, 3000); await T.pause(300);
  const took = ally.system.damage.bodyLethal, li = await T.post(msg), report = K.text(li.innerHTML), all = []; for (const m of K.messages.slice(n0)) all.push({ self: m === msg, text: await T.card(m) });
  check(`${who}'s: the damage is 4 less (v0.1.87; it was half)`, full > 1 && took === Math.max(0, full - 4), { full, took });
  check(`${who}'s: the Reactions report on the hit's card says it`, new RegExp(`Shield of Faith 1R before the damage, on Sylwen −${full - took}`).test(report) && report.includes(`Sylwen takes ${took} , not ${full}`), report.slice(-420));
  check(`${who}'s: no chat line says "takes half of the damage"`, all.length >= 2 && !all.some(m => /takes half of the damage/i.test(m.text)) && all.filter(m => !m.self).every(m => m.text.startsWith(SF)), all.map(m => m.text.slice(0, 120)));
}
done(); process.exit();
