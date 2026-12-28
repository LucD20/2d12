// foundry/to-test.md, n977-assess (v0.0.977): "Assess: one window, one card, and Other".
// Setup: The same fight, with the Ash Acolyte targeted.
// Do: Use Assess until you get a Tier 2 or 3.
// Expect: The window opens only after the dice stop, and shows the Acolyte's picture, the Tier and six groups.
// Do: Pick Other, write a question and press Learn.
// Expect: The roll's own card shows the question, with a field for your answer.
// Do: Write an answer and press Enter.
// Expect: The answer takes the field's place in the card.
// Do: Assess the Acolyte again and pick Guard; then Assess it a third time.
// Expect: The third window shows Guard as Known, with its numbers.
// On the whole system started (_x-d.mjs): the group window and the card's field are the real ones, pressed and typed in. The dice are a stand-in for Dice So
// Nice (game.dice3d) that is held until the test lets it go: what the window waits for is rollanim.mjs whenRevealed, on that promise. Two places wait on it,
// the use itself (actions.mjs, before a Tier's Effects) and Assess's own (assess.mjs assessAfterRoll): each is tried. Then the system's own roll animation runs.
import { bench, check, needsEyes, done, Ev, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const tirza = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte");
await T.fight([tirza, 2, 2], [aco, 4, 2]); T.aim(tirza, aco);
const groups = q => [...q.element.querySelectorAll('[data-row="group"]')].map(b => ({ k: b.dataset.k, name: b.querySelector(".pw-otitle").textContent, sub: b.querySelector(".pw-osub").textContent, tag: b.querySelector(".pw-otag")?.textContent ?? "", off: b.disabled }));
const type = async (el, text, key = "") => { if (!el) return; el.value = text; el.dispatchEvent(new Ev("input")); if (key) el.dispatchEvent(new Ev("keydown", { key })); await T.pause(60); };
const assess = (tier, answer) => { game.combat.combatant.setFlag(F, "ap", 4); return T.use(tirza, "Assess", w => T.roll(w, tier), {}, answer); };

// 1. the window waits for the dice; what it shows. 2. Other: a question.
let stop = null, held = 0, stopped = false, first = null, waited = null; const asked = new Promise(r => { stop = r; });
game.dice3d = { isEnabled: () => true, showForRoll: async () => true, waitFor3DAnimationByMessageID: () => { held++; return asked; } };
const going = assess(2, async q => { first = { early: !stopped, html: q.element.querySelector(".window-content").innerHTML, img: q.element.querySelector("img")?.src ?? "", tier: q.element.querySelector(".as-tier")?.textContent ?? "", groups: groups(q) };
  await T.press('[data-k="other"]', q.element); await type(q.element.querySelector(".as-q"), "Does it fear water?"); await T.press("[data-confirm]", q.element); });
await T.until(() => held > 0, 3000); await T.pause(120);
waited = { held, open: !!T.win("Assess") || !!first }; stopped = true; stop(); const r1 = await going;
check("while the dice still roll, no group window is open; it opens when they stop", waited.held > 0 && !waited.open && first?.early === false && r1.asks.length === 1, [waited, first?.early]);
delete game.dice3d;
check("the window shows the Acolyte's picture and the Tier", first?.img === aco.img && !!aco.img && first.tier === "Tier 2", [first?.img, aco.img, first?.tier]);
check("and six groups", first?.groups.length === 6 && first.groups.map(g => g.name).join() === "Hurts,Guard,Weak spot,Danger,Last Gasp,Other" && first.groups.every(g => !g.off), first?.groups);
const msg = r1.msgs.find(m => m.getFlag(F, "cc")?.assess) ?? null; let li = msg ? await T.post(msg) : null;
check("one card, the roll's own, shows the question", r1.msgs.length === 1 && K.text(li?.querySelector(".cc-assess")?.innerHTML).includes("Does it fear water?"), r1.msgs.map(m => K.text(m.content)));
check("with a field for the GM's answer", li?.querySelector(".cc-assess .as-gm input.as-q")?.getAttribute("placeholder") === "Your answer", li?.querySelector(".cc-assess")?.outerHTML?.slice(-600));

// 3. the answer
await type(li?.querySelector(".as-gm input.as-q"), "Yes, it is afraid of it", "Enter"); li = msg ? await T.post(msg) : null;
check("Enter: the answer takes the field's place in the card", !!li && !li.querySelector(".as-gm") && /Does it fear water\?.*Yes, it is afraid of it/s.test(K.text(li.querySelector(".cc-assess")?.innerHTML)), li?.querySelector(".cc-assess")?.outerHTML?.slice(-500));

// 4. Guard, then a third time
await assess(2, async q => { await T.press('[data-k="guard"]', q.element); await T.press("[data-confirm]", q.element); });
let third = [];
await assess(2, async q => { third = groups(q); await q.close(); });
const g = third.find(x => x.k === "guard");
check("the third window shows Guard as Known", g?.tag === "Known" && g.off === true, third);
check("with its numbers", g?.sub === `AD ${aco.system.armorDC}, WD ${aco.system.wardDC}` && aco.system.armorDC > 0, g);

// 5. Assess's own wait, the use's left out: its last part alone, with the dice of a card still rolling
{ let end = null, up = false; const rolling = new Promise(r => { end = r; }); game.dice3d = { waitFor3DAnimationByMessageID: () => rolling };
  const last = (await K.mod("assess")).assessAfterRoll(tirza, aco, 2, { label: "Mind", total: 15, dc: 13 }, r1.msgs[0]).then(() => { up = true; });
  await T.pause(120); const early = !!T.win("Assess") || up; end(); const w = await T.until(() => T.win("Assess"), 1500);
  check("Assess's own part waits for them too, by itself", !early && !!w, { early, opened: !!w }); await w?.close(); await last; delete game.dice3d; }
// the system's own roll animation, which runs here with nothing to draw on: a Tier 3
{ K.setting("rollAnim", true); let ran = false, at = null; const bar = () => !!T.page.querySelector(".ra-anchor"), look = setInterval(() => { ran ||= bar(); }, 20);
  await assess(3, async q => { at = { running: bar(), tier: q.element.querySelector(".as-tier")?.textContent }; await q.close(); }); clearInterval(look); K.setting("rollAnim", false);
  check("with the system's own roll animation: the window opens once it is over, and says Tier 3", ran && at?.running === false && at.tier === "Tier 3", [ran, at]); }
needsEyes("The window after Dice So Nice's own 3D dice.");
done(); process.exit();
