// foundry/to-test.md, n971-follow-through (v0.0.971): "Follow-Through by itself".
// Setup: A fight with a new Thaugrim (level 1) and an Orc Warrior next to him, on his turn.
// Do: Trip the orc until a Tier 2 or 3.
// Expect: Thaugrim gets Follow-Through with no button pressed. The card says "Follow-Through" beside the orc's name.
// Do: Use Basic Attack on the orc.
// Expect: The window counts 1 Boon from Follow-Through.
// On the whole system started (_x-d.mjs): the real roll windows and the card as the chat draws it; the Tier is forced (the roll itself isn't what is asked).
import { bench, check, done } from "./_x-d.mjs";
const T = await bench(), K = T.K, FT = "Follow-Through (Boon)";
for (const tier of [2, 3]) {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior");
  await T.fight([th, 2, 2], [orc, 3, 2]); T.aim(th, orc);
  const trip = await T.use(th, "Trip", w => T.roll(w, tier)), msg = trip.msgs.find(m => m.flags.twod12?.cc) ?? null, li = msg ? await T.post(msg) : null, target = li?.querySelector(".cc-ftgt");
  check(`Trip, a Tier ${tier}: Thaugrim gets Follow-Through with no button pressed`, msg?.flags.twod12.action.tier === tier && T.names(th).join() === FT, T.names(th));
  check(`Trip, a Tier ${tier}: the card says Follow-Through beside the orc's name`, K.text(target?.querySelector(".cc-tname")?.textContent) === "Orc Warrior" && K.text(target?.querySelector(".cc-fapp")?.innerHTML) === "Follow-Through", target?.outerHTML);
  let line = null, sum = "";
  await T.use(th, "Basic Attack", async w => {
    await T.unfold(w); line = T.line(w, FT); sum = K.text(w.element.querySelector(".rd-term.give")?.innerHTML); await w.close();
  });
  check(`after a Tier ${tier}, the Basic Attack's window counts 1 Boon from Follow-Through`, line?.on && line.amount === "▲1" && sum.includes(FT), { line, sum });
}
done(); process.exit();
