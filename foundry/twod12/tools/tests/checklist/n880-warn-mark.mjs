// foundry/to-test.md, n880-warn-mark (v0.0.915): "A card used against its Requirement shows a red ⚠". (Do / Expect: see foundry/to-test.md.)
// The Mattock is Thaugrim's, not Aveline's: he uses Raven's Beak here. On the whole system started (_x-d.mjs): the real window and card.
import { bench, check, stale, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, RB = "Raven's Beak";
const owners = K.actorNames().map(n => K.actor(n)).filter(a => K.own(a, RB, "action")).map(a => a.name);
stale("Aveline (level 1) holds a Longsword; the Mattock and its Raven's Beak are Thaugrim (level 1)'s.");
check("(who has Raven's Beak today: Thaugrim)", owners.join() === "Thaugrim (level 1)", owners);
const beak = async prone => {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"); await T.fight([th, 2, 2], [orc, 3, 2]); if (prone) await K.give(orc, "Prone"); T.aim(th, orc);
  let warns = []; const r = await T.use(th, RB, async w => { warns = [...w.element.querySelectorAll(".rd-warn")].map(x => x.textContent.trim()); await T.roll(w, 2); });
  const msg = r.msgs.find(m => m.getFlag(F, "cc")) ?? null, li = msg ? await T.post(msg) : null, name = li?.querySelector(".cc-head .cc-name"), marks = [...(li?.querySelectorAll(".cc-warn") ?? [])];
  return { warns, li, marks, name, next: name?.nextElementSibling ?? null };
};
const up = await beak(false), why = up.warns.find(w => /isn't Prone \(its Requirement\)/.test(w)) ?? "";
check("(the window warns: the orc isn't Prone)", !!why, up.warns);
check("the card has one ⚠, right after its name", up.marks.length === 1 && up.next === up.marks[0] && up.marks[0].classList.contains("fa-triangle-exclamation"), up.li?.querySelector(".cc-head")?.outerHTML);
check("with the reason as its hover text", up.marks[0]?.getAttribute("data-tooltip") === why && !!why, [up.marks[0]?.getAttribute("data-tooltip"), why]);
const down = await beak(true);
check("against a Prone orc: no ⚠, and no warning in the window", !!down.li && down.marks.length === 0 && !down.warns.length, { warns: down.warns, head: down.li?.querySelector(".cc-head")?.outerHTML });
needsEyes("The ⚠ small, dull red and easy to see beside the name, in dark and in light, and its reason shown on hover.");
done(); process.exit();
