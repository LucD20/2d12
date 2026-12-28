// foundry/to-test.md, w949-tirza-looks (v0.0.949): "What code can't see: Hold the Hex's window, Borrowed Pace on the map".
// Do: When Tirza (level 1) uses Hold the Hex on a creature under two of her Actions.
// Expect: The "Which Action?" window lists both, and the card names what it extended.
// Do: When Borrowed Pace is on a creature faster than her, drag them both.
// Expect: Her ruler has 1 more square of Speed, and its Speed is the same as hers.
// Do: When Mind Needle's Strained line lowered a creature's Cover, open Ragde (level 1)'s roll at it.
// Expect: His window shows the Cover one level lower.
// On the whole system started (_x-d.mjs): the curses given by their real Saves, the real windows. Mind Needle is given to Tirza here (she no longer has it).
import { bench, check, stale, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, { speedFor } = await K.mod("speedmods"), DM = await K.mod("damage");
const cast = async (who, name, d1, d2) => { const r = await T.use(who, name, w => T.roll(w)), msg = r.msgs.find(m => m.getFlag(F, "saveCard")); return msg ? T.save(msg, d1, d2) : 0; };

// 1. Hold the Hex on a creature under two of her [Witch] Actions
{
  const tirza = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte");
  await T.fight([tirza, 2, 2], [aco, 4, 2]); T.aim(tirza, aco);
  await T.use(tirza, "Lay a Hex", w => T.roll(w)); T.aim(tirza, aco); const t1 = await cast(tirza, "Crooked Step", 1, 2);
  await T.end(); await T.end(); T.aim(tirza, aco); const t2 = await cast(tirza, "Hexing Stare", 1, 2);
  let ask = null; const left = (n, on = aco) => on.effects.find(e => e.getFlag(F, "cause")?.actionName === n)?.getFlag(F, "remaining"), was = left("Crooked Step"), was2 = left("Hexing Stare");
  T.aim(tirza, aco); const r = await T.use(tirza, "Hold the Hex", w => T.roll(w), {}, async q => { ask = { title: q.title, q: q.element.querySelector(".pa-q")?.textContent, rows: [...q.element.querySelectorAll(".pa-t")].map(x => x.textContent) }; await T.press([...q.element.querySelectorAll(".pa-opt")][1]); });   // the second of the two
  await T.pause(150);
  const text = (await Promise.all(r.msgs.map(m => T.card(m)))).join(" ");
  stale('Older than the code: the window\'s words changed in v0.0.987: "Extend what which Action gave, by 1 round?", where it was titled "Which Action?".');
  check("one window asks which Action's, and lists both", t1 === 1 && t2 === 1 && r.asks.length === 1 && /which Action/i.test(ask?.q) && ask.rows.join() === "Crooked Step,Hexing Stare", { t1, t2, ask });
  const said = text.split("more ▾").at(-1), its = aco.effects.find(e => e.getFlag(F, "cause")?.actionName === "Hexing Stare")?.name ?? "(no Effect of Hexing Stare)";
  check("the second one picked: that Action's Effect gains the round, and the first's doesn't", left("Hexing Stare") === was2 + 1 && left("Crooked Step") === was, { was, was2, now: [left("Crooked Step"), left("Hexing Stare")] });
  check("the card names what it extended", said.includes(`${its} +1 round`) && !/Crooked Step/.test(said), { said, its });
}
// 2. Borrowed Pace on a faster creature
{
  const tirza = K.actor("Tirza (level 1)"), wolf = K.actor("Wolf");
  await T.fight([tirza, 2, 2], [wolf, 5, 2]); T.aim(tirza, wolf);
  const s0 = speedFor(tirza), w0 = speedFor(wolf), t = await cast(tirza, "Borrowed Pace", 3, 4), s1 = speedFor(tirza), w1 = speedFor(wolf);
  check("(the wolf is faster than her, and Borrowed Pace is on it)", w0 > s0 && [1, 2].includes(t) && T.names(wolf).some(n => /^Borrowed Pace/.test(n)), [s0, w0, t]);
  check("the Speed counted for her movement is 1 more", s1 === s0 + 1, [s0, s1]);
  check("the wolf's is the same as hers", w1 === s1, [w1, s1]);
}
// 3. Mind Needle's Strained line, then Ragde's roll at the same creature
{
  const tirza = K.actor("Tirza (level 1)"), ragde = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"); await K.learn(tirza, "Mind Needle");
  await T.fight([ragde, 2, 5], [tirza, 2, 2], [gob, 4, 5], [orc, 7, 5]);
  await T.mode(ragde, "Channel Elements", "Fire Gate"); await T.end();   // then it is Tirza's turn, and his roll window opens on her turn
  const cover = async () => { T.aim(ragde, orc); let got = null; await T.use(ragde, "Elemental Blast (Fire)", async w => { await T.unfold(w); got = { cover: [...w.element.querySelectorAll(".rd-line")].filter(l => /cover/i.test(l.querySelector(".rd-lname")?.textContent)).map(l => ({ on: l.classList.contains("on") || l.classList.contains("fixed"), text: K.text(l.innerHTML) })), sum: K.text(w.element.querySelector(".rd-sum")?.innerHTML) }; await w.close(); }, {}, async q => T.press(T.button("Use it anyway", q.element))); return got; };
  stale("Wrong from the start (v0.0.949): Tirza (level 1) hasn't had Mind Needle since v0.0.937; it is given to her here.");
  const before = await cover();
  await DM.applyToActor(orc, { B: { l: 0, n: 0 }, M: { l: orc.system.mdt, n: 0 } }, { announce: false });
  T.aim(tirza, orc); const r = await T.use(tirza, "Mind Needle", w => T.roll(w, 3)); await T.damage(r.msgs.find(m => m.getFlag(F, "cc")));
  const after = await cover();
  const low = x => x?.cover.length === 1 && x.cover[0].on ? x.cover[0].text : x?.cover.length ? "several" : "none";
  check("(a goblin stands in the way: Ragde's window has Low cover, 1 Bane; the orc then is Strained, and a Tier 3 leaves Mind Needle's Effect on it)", /▼1 Low cover/.test(low(before)) && T.names(orc).includes("Strained") && T.names(orc).some(n => /^Mind Needle \(Exposed\)/.test(n)), [before, T.names(orc)]);
  check("Ragde's window then shows the Cover one level lower (Low cover → No cover), and its Bane is gone", !!after && after.cover.some(c => c.on && /Low cover → No cover/.test(c.text)) && !after.cover.some(c => /▼1/.test(c.text)) && /Low cover/.test(before.sum) && !/Low cover/.test(after.sum), { before, after });
}
needsEyes("The ruler drawn on the map while they are dragged.");
done(); process.exit();
