// foundry/to-test.md, n936-weaponmaster (v0.0.936): "Follow-Through and the Weaponmaster's lines". (Do / Expect: see foundry/to-test.md.)
// The real roll windows and cards (_d-window.mjs), the card's own "1 Boon" chip through inline.mjs, the Tier forced (no dice luck).
import { check, note, done } from "./_kit.mjs";
import { winKit } from "./_d-window.mjs";
import { aim, actionOf } from "./_kit-chain.mjs";
const K = await winKit();
const A = await K.mod("actions"), I = await K.mod("inline");
const FT = "Follow-Through (Boon)", names = a => a.effects.map(e => e.name);
const scene = async () => {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak");
  K.stage([th, 0, 0], [orc, 1, 0], [gob, 0, 1]);
  for (const c of K.combat(th, orc, gob).combatants) await c.setFlag("twod12", "ap", 3);
  return { th, orc, gob };
};
/** An Action used at a creature: what the window shows of Follow-Through, and the card. tier null: the window is closed. */
const useAt = async (th, name, at, tier) => {
  aim(th, at);
  let lines = [];
  const r = await K.useWin(th, actionOf(th, name), w => { lines = K.ledger(w).flatMap(g => g.lines ?? []).filter(l => l.name === FT); if (tier) { w.st.forceTier = tier; K.press(w, K.rollButtons(w)[0]); } });
  const msg = r.msgs.find(m => m.flags.twod12?.cc) ?? null;
  return { lines, on: lines.filter(l => l.state === "on").map(l => l.amount), msg, boons: (msg?.flags.twod12.cc.rows[0].sources ?? []).filter(s => s.name === FT).reduce((n, s) => n + s.boons, 0) };
};
const CHIP = /@Effect\[([^\]]*)\]\{1 Boon\}/, LINE = /Follow-Through: on Tier 2 or 3, @Effect\[[^\]]*\]\{1 Boon\} and 1d4! more damage/;
const pressBoon = msg => I.handleInline("Effect", I.parseInline("Effect", CHIP.exec(msg.content)[1]), { message: msg });
const damage = async msg => { const i = await A.damageInput(msg); return Object.values(i.parts).flat().filter(p => p.name === FT).map(p => p.t).join(); };

for (const t of [2, 3]) {
  const { th, orc } = await scene(), trip = await useAt(th, "Trip", orc, t);
  check(`Trip, a Tier ${t}: the card has Follow-Through's line with its "1 Boon" button`, trip.msg?.flags.twod12.action.tier === t && CHIP.test(trip.msg.content) && LINE.test(K.text(trip.msg.content)), K.text(trip.msg?.content));
  await pressBoon(trip.msg);
  check("pressed: Thaugrim gets Follow-Through (Boon), aimed at the orc", names(th).join() === FT && th.effects.find(e => e.name === FT).flags.twod12.aimUuid === orc.uuid && !names(orc).includes(FT), [names(th), names(orc)]);
}
for (const t of [1, 2, 3]) {
  const { th, orc } = await scene(); await pressBoon((await useAt(th, "Trip", orc, 2)).msg);
  const hit = await useAt(th, "Basic Attack", orc, t), more = await damage(hit.msg);
  check(`Basic Attack on the orc, a Tier ${t}: it has its 1 Boon, in the window and on the card`, hit.on.includes("▲1") && hit.boons === 1, [hit.lines, hit.boons]);
  check(t === 1 ? "a Tier 1: no 1d4! more" : `a Tier ${t}: 1d4! more damage`, more === (t === 1 ? "" : "1d4!"), more);
  if (t !== 2) continue;
  await A.rollDamage(hit.msg);
  const next = await useAt(th, "Basic Attack", orc, null);
  check("the next Basic Attack's window doesn't count it any more", !next.on.length, next.lines.map(l => `${l.state} ${l.amount} ${l.name}`));
  const second = await useAt(th, "Basic Attack", orc, 2);
  check("the next Basic Attack rolls without it, and by then it is gone", second.boons === 0 && (await damage(second.msg)) === "" && !names(th).includes(FT), [second.boons, names(th)]);
}
{
  const { th, orc, gob } = await scene(); await pressBoon((await useAt(th, "Trip", orc, 2)).msg);
  const hit = await useAt(th, "Basic Attack", gob, 2);
  check("Trip the orc, press it, hit the goblin: there is no Boon (and no 1d4!)", !hit.on.length && hit.boons === 0 && (await damage(hit.msg)) === "", [hit.lines, hit.boons]);
  await A.rollDamage(hit.msg);
  const back = await useAt(th, "Basic Attack", orc, null);
  check("the orc again: the window doesn't offer the lost Boon", !back.on.length, back.lines.map(l => `${l.state} ${l.amount} ${l.name}`));
  const roll = await useAt(th, "Basic Attack", orc, 2);
  check("the orc again: the roll hasn't it, and by then it is gone", roll.boons === 0 && !names(th).includes(FT), [roll.boons, names(th)]);
}
note("The tripped orc is Prone, so the window counts 2 Boons in all: Follow-Through's 1 and Prone's 1.");
done();
