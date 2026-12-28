// foundry/to-test.md, fx10-editor (v0.1.3): "The Effect editor says what doesn't work".
// Setup: Make a world item, an Effect named Home Burn, and open its Effects tab.
// 1. Do: Add a rule: their Rolls deal 1d6 + @origin.powr more Fire damage.   Expect: Under the rule, a line says it can't be read, and names powr.
// 2. Do: Correct it to @origin.pow, press Try it, and pick Kaela (level 1)'s Fire Bolt.   Expect: The line is gone. Try it says the rule applies.
// 3. Do: Make a Feature with a rule that gives Guard 3.   Expect: Under the rule: Guard comes from an Effect, and to put the rule on an Effect the Feature gives.
// How: the real item sheet on a small page (_x-a.mjs), its rules made with the tab's own buttons and fields.
import { check, stale, done } from "./_kit.mjs";
import { world, words, press, settle, type } from "./_x-a.mjs";
const W = await world(), { K } = W;
const make = (t, name) => { const it = new K.MiniItem({ name, type: t, img: "icons/svg/fire.svg", system: {} }); it.prepare(); game.items.set(it.id, it); return it; };
/** The item's sheet open on Details, and what is in its rules tab: q (the first), click, set. */
const edit = async item => { const s = await W.open(item), tab = () => s.element.querySelector(".fr-tab"); await press(s.element.querySelector('.tabbtn[data-tab-target="details"]')); await settle(60);
  return { s, tab, q: x => tab()?.querySelector(x), click: async x => { await press(tab()?.querySelector(x)); await settle(); }, set: (x, v) => type(tab()?.querySelector(x), v), said: () => tab().querySelectorAll(".fl-rule .fl-issue").map(words) }; };
stale("wrong from the start: an item's sheet has no Effects tab; the rules are on its Details tab");
const kae = K.actor("Kaela (level 1)"), other = K.actor("Tobin (level 1)"); K.place(kae, 0, 0); K.place(other, 3, 0);

console.log("--- 1. a name that isn't there");
const burn = make("effect", "Home Burn"), E = await edit(burn);
await E.click('[data-fr="newrule"]'); await E.click('[data-fr="newtype"][data-v="rolls"]'); await E.click('[data-fr="addmenu"]:not([data-ws])'); await E.click('[data-fr="addpart"][data-part="extraDamage"]');
await E.set('[data-fr-in="extraDamage.0.subtype"]', "Fi"); await E.set('[data-fr-in="extraDamage.0.dice"]', "1d6 + @origin.powr");
check("the rule is written on the Effect as asked", JSON.stringify(burn.system.rules.map(({ id, ...r }) => r)) === '[{"ruleType":"rolls","whoseRolls":"theirs","extraDamage":[{"dice":"1d6 + @origin.powr","pool":"B","subtype":"Fi","tiers":[1,2,3]}]}]', burn.system.rules);
check("under the rule one line says it can't be read, and names powr", E.said().length === 1 && /1d6 \+ @origin\.powr/.test(E.said()[0]) && /can't be read \(unknown name powr\)/.test(E.said()[0]), E.said());

console.log("--- 2. corrected, and tried");
await E.set('[data-fr-in="extraDamage.0.dice"]', "1d6 + @origin.pow");
check("corrected: the line is gone, and the rule reads as a sentence", !E.said().length && words(E.q(".fl-rs")).includes("an extra 1d6 + the origin's Power Modifier [V] Fire damage"), [E.said(), words(E.q(".fl-rs"))]);
await E.click('[data-fr="try"]'); await E.set('[data-fl-try="who"]', kae.uuid);
const verdict = () => words(E.q(".fl-verdict"));
check("Try it, on Kaela: the rule applies", /Applies\. It has no test: it always applies\./.test(verdict()) && E.q('[data-fl-try="who"]').value === kae.uuid, verdict());
if (!E.q('[data-fl-try="use"]')) stale("wrong from the start: this rule asks nothing of the Action, so Try it has no Action to pick (fxtry.mjs tryNeeds): Fire Bolt can be picked once the rule says \"only with ...\"");
check("Try it asks for an Action only when the rule asks something of it", !E.q('[data-fl-try="use"]'), words(E.q(".fl-try")));
// the rule made to ask: only their Spells
await E.click('[data-fr="addmenu"]:not([data-ws])'); await E.click('[data-fr="addfam"][data-fam="action:trait"]'); await E.click('[data-fr="pickv"][data-v="spell"]');
const use = () => E.q('[data-fl-try="use"]'), pick = async n => { await E.set('[data-fl-try="use"]', use().options.find(o => words(o).startsWith(n))?.value ?? ""); return verdict(); };
check("with \"only their Spells\" it asks, and Kaela's Fire Bolt applies where her Basic Attack doesn't", !!use() && /Applies\. Every line holds/.test(await pick("Fire Bolt")) && /Doesn't apply/.test(await pick("Basic Attack")), [JSON.stringify(burn.system.rules[0]?.when), verdict()]);

console.log("--- 3. Guard on a Feature");
const guard = make("feature", "Home Guard"), G = await edit(guard);
await G.click('[data-fr="newrule"]'); await G.click('[data-fr="newtype"][data-v="stats"]'); await G.click('[data-ln="p:stat"]'); await G.click('[data-f="stat"][data-v="guard"]'); await G.click('[data-ln="p:amount"]'); await G.set('[data-fr-in="amount"]', "3");
check("the Feature has the rule: Guard 3", guard.system.rules.length === 1 && guard.system.rules[0].stat === "guard" && Number(guard.system.rules[0].amount) === 3, guard.system.rules);
check("under the rule: Guard comes from an Effect", G.said().some(t => /Guard comes from an Effect/.test(t)), G.said());
check("and what to do: put the rule on an Effect the Feature gives", G.said().some(t => /put (this|the) rule on an Effect/i.test(t) && /Feature/.test(t)), G.said());
done();
