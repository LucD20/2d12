// foundry/to-test.md, n936-fundamentals (v0.0.936): "Press the Advantage and Second Wind".
// Setup: Drop Press the Advantage and Second Wind (Features compendium) on Thaugrim (level 1).
// Do: Hit an Orc Warrior with Basic Attack until a Tier 2 and a Tier 3.
// Expect: The card offers Push 1 on the Tier 2 and Push 2 on the Tier 3.
// Do: Press the Push.
// Expect: Thaugrim is offered to follow in a straight line, no farther than the orc went.
// Do: Use Steel Yourself for 1 AP.
// Expect: Its card has the line Second Wind with Guard 3 and Guard 4.
// Do: Press Guard 3.
// Expect: He has Guard 3.
// On the whole system started (_x-d.mjs): the two Features dropped as a drop does, the card's own Push pressed, the squares clicked on the map.
import { bench, check, needsEyes, done } from "./_x-d.mjs";
const T = await bench(), K = T.K, G = await K.mod("grants");
const setup = async () => {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior");
  await T.fight([th, 2, 2], [orc, 3, 2]);
  for (const n of ["Press the Advantage", "Second Wind"]) await G.handleDrop(th, K.item(n, "features"));
  T.aim(th, orc); return { th, orc };
};
const at = a => `${a.token.col},${a.token.row}`, line = (li, name) => [...li.querySelectorAll(".cc-line")].find(x => x.querySelector("b")?.textContent.startsWith(name)) ?? null;
/** A Basic Attack on this Tier, the Tier's Push pressed, the orc sent to this column; then Follow pressed, and a click on this square. */
const push = async (tier, col, click) => {
  const { th, orc } = await setup(), r = await T.use(th, "Basic Attack", w => T.roll(w, tier)), msg = r.msgs.find(m => m.flags.twod12?.cc), li = await T.post(msg), row = line(li, "Press the Advantage");
  const chips = [...(row?.querySelectorAll('[data-twod12-inline="Move"]') ?? [])], text = K.text(row?.innerHTML);
  await T.press(chips[tier - 2]); await T.until(() => T.placing(), 1500); const pushBar = K.text(T.bar()?.innerHTML); await T.map(col + 0.5, 2.5); await T.until(() => /was Pushed/.test(msg.content), 1500); await T.pause(60);
  const li2 = await T.post(msg), follow = [...li2.querySelectorAll('[data-twod12-inline="Move"]')].find(x => /Follow/.test(x.textContent)) ?? null, went = at(orc);
  await T.press(follow); await T.until(() => T.placing(), 1500); const bar = K.text(T.bar()?.innerHTML);
  if (T.placing()) await T.map(...click); await T.pause(250);
  return { text, pushBar, words: chips.map(c => K.text(c.innerHTML)), says: K.text(li2.innerHTML), follow: K.text(follow?.innerHTML), bar, went, th: at(th) };
};
const t2 = await push(2, 4, [3.5, 2.5]), t3 = await push(3, 5, [4.5, 2.5]), short = await push(3, 4, [3.5, 3.5]);
check("the card offers Push 1 on a Tier 2", /On a Tier 2, you can Push the target 1/.test(t2.text) && /Pushed up to 1 square Away/.test(t2.pushBar) && t2.went === "4,2" && /was Pushed 1 by/.test(t2.says), t2);
check("the card offers Push 2 on a Tier 3", /On a Tier 3, you can Push them 2/.test(t3.text) && /Pushed up to 2 squares Away/.test(t3.pushBar) && t3.went === "5,2" && /was Pushed 2 by/.test(t3.says), t3);
check("the Push pressed, Thaugrim is offered to follow in a straight line, and he goes", t3.follow === "Follow (Advance 2)" && /in a straight line toward the target/.test(t3.bar) && t3.th === "4,2", t3);
check("no farther than the orc went: pushed 1 of its 2, the offer is 1", short.went === "4,2" && short.follow === "Follow (Advance 1)" && t2.follow === "Follow (Advance 1)", { short, t2: t2.follow });
check("a click on a square beside the line doesn't take him off it", /in a straight line toward the target/.test(short.bar) && ["2,2", "3,2"].includes(short.th), short);

const { th } = await setup(), before = Number(th.system.guard) || 0;
await th.update({ "system.damage.bodyLethal": 5 });
const s = await T.use(th, "Steel Yourself", w => T.roll(w)), msg = s.msgs.find(m => m.flags.twod12?.cc) ?? s.msgs[0], li = await T.post(msg), sw = line(li, "Second Wind"), chips = [...(sw?.querySelectorAll('[data-twod12-inline="Guard"]') ?? [])];
check("Steel Yourself's card has the line Second Wind, with Guard 3 and Guard 4 to press", chips.map(c => K.text(c.innerHTML)).join() === "Guard 3,Guard 4" && /Guard 4 on the 2 AP Version/.test(K.text(sw.innerHTML)), sw?.outerHTML);
await T.press(chips[0], undefined, 250);
check("Guard 3 pressed: he has Guard 3", before === 0 && Number(th.system.guard) === 3, [before, th.system.guard, T.names(th), th.effects.map(e => e.flags?.twod12?.guard)]);
needsEyes("In Foundry: the bar that offers to follow, and Thaugrim's token moving along the line on the map.");
done(); process.exit();
