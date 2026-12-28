// foundry/to-test.md, n977-assess (v0.0.977): "Assess: one window, one card, and Other". (Do / Expect: see foundry/to-test.md.)
// On the whole system started (_x-d.mjs): the group window and the card's field are the real ones, pressed and typed in. The dice are a stand-in for Dice So
// Nice (game.dice3d) that is held until the test lets it go: what the window waits for is rollanim.mjs whenRevealed, on that promise.
import { bench, check, needsEyes, done, Ev, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const tirza = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte");
await T.fight([tirza, 2, 2], [aco, 4, 2]); T.aim(tirza, aco);
const groups = q => [...q.element.querySelectorAll('[data-row="group"]')].map(b => ({ k: b.dataset.k, name: b.querySelector(".pw-otitle").textContent, sub: b.querySelector(".pw-osub").textContent, tag: b.querySelector(".pw-otag")?.textContent ?? "", off: b.disabled }));
const type = async (el, text, key = "") => { if (!el) return; el.value = text; el.dispatchEvent(new Ev("input")); if (key) el.dispatchEvent(new Ev("keydown", { key })); await T.pause(60); };
const assess = (tier, answer) => { game.combat.combatant.setFlag(F, "ap", 4); return T.use(tirza, "Assess", w => T.roll(w, tier), {}, answer); };

// 1. the window waits for the dice; what it shows. 2. Other: a question.
let stop = null, held = 0, first = null, waited = null; const asked = new Promise(r => { stop = r; });
game.dice3d = { isEnabled: () => true, showForRoll: async () => true, waitFor3DAnimationByMessageID: () => { held++; return asked; } };
const going = assess(2, async q => { first = { html: q.element.querySelector(".window-content").innerHTML, img: q.element.querySelector("img")?.src ?? "", tier: q.element.querySelector(".as-tier")?.textContent ?? "", groups: groups(q) };
  await T.press('[data-k="other"]', q.element); await type(q.element.querySelector(".as-q"), "Does it fear water?"); await T.press("[data-confirm]", q.element); });
await T.until(() => held > 0, 3000); await T.pause(120);
waited = { held, open: !!T.win("Assess") }; stop(); const r1 = await going; delete game.dice3d;
check("while the dice still roll, no group window is open; it opens when they stop", waited.held > 0 && !waited.open && r1.asks.length === 1, waited);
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
needsEyes("The window after Dice So Nice's own dice (or the system's roll animation).");
done(); process.exit();
