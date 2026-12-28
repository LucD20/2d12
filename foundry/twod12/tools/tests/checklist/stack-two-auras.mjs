// foundry/to-test.md, stack-two-auras (v0.0.779): "Two allies' same aura count once, without a flicker".
// Setup: Give Aveline (level 1) and Durgan (level 1) the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies).
// Do: Stand Sylwen (level 1) in both and look at her dock.
// Expect: One instance is faint, and her Defense is 1 higher, not 2.
// Do: Walk Aveline away.
// Expect: Nothing flickers in the dock, and the +1 stays.
// On the whole system started (_x-d.mjs): two hand-made Effects (a "+1 Defense, Support" and an Aura that gives it to allies), given to Aveline and
// Durgan; aura.mjs itself puts it on Sylwen. Her dock is the row of icons effects.mjs draws (#twod12-effects); every change of it is noted.
import { bench, check, needsEyes, done } from "./_x-d.mjs";
const T = await bench(), K = T.K, E = await K.mod("effects"), SB = await K.mod("statbreak");
const make = (name, rules) => { const i = new K.MiniItem({ name, type: "effect", img: "icons/svg/aura.svg", system: { rules } }); i.prepare(); game.items.set(i.id, i); return i; };
const gift = make("Steady Ranks", [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", named: "support" }]);
const aura = make("Steady Ranks Aura", [{ ruleType: "aura", size: "2", inside: [{ row: "givesEffect", affects: "allies", effect: { uuid: gift.uuid, name: gift.name } }] }]);
const syl = K.actor("Sylwen (level 1)"), ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior");
await T.fight([syl, 3, 2], [ave, 2, 2], [dur, 4, 2], [orc, 12, 2]); T.aim(syl);
const mine = () => syl.effects.filter(e => e.name === gift.name), dock = () => [...(T.page.getElementById("twod12-effects")?.querySelectorAll(".fx-icon") ?? [])].filter(i => i.getAttribute("aria-label") === gift.name);
const ad = async () => Number(/Armor Defense (\d+)/.exec((await T.hud(syl)).querySelector('[data-hud="statpop"][data-stat="ad"]')?.getAttribute("aria-label"))?.[1]);
const ad0 = await ad(), adNow = () => SB.statBreakdowns(syl).ad.total;   // the number the HUD writes, at any moment
for (const a of [ave, dur]) await E.createEffect(a, aura, E.originInfo(a.uuid));
await T.until(() => mine().length === 2 && dock().length === 2); await T.pause(100);
check("(Sylwen is in both Auras: two instances, one from each ally)", mine().length === 2 && new Set(mine().map(e => e.origin)).size === 2, mine().map(e => e.origin));
check("in her dock one of the two is drawn off (the fx-off class), the other isn't", dock().length === 2 && dock().filter(i => i.classList.contains("fx-off")).length === 1, dock().map(i => i.outerHTML));
const ad2 = await ad();
check("her Defense is 1 higher, not 2 (the HUD's AD)", ad0 > 0 && ad2 === ad0 + 1, [ad0, ad2]);

// Aveline walks away, a square at a time; what is put on or taken off Sylwen, and what her dock shows after each
const seen = [], defs = [], log = []; Hooks.on("createActiveEffect", e => { if (e.parent === syl) log.push(`put on ${e.name}`); }); Hooks.on("deleteActiveEffect", e => { if (e.parent === syl) { log.push(`taken off ${e.name}`); defs.push(adNow()); } });
let on = true; const watch = (async () => { while (on) { seen.push(dock().map(i => (i.classList.contains("fx-off") ? "off" : "on")).join("+")); defs.push(adNow()); await T.pause(3); } })();
for (let col = 1; col >= 0; col--) { await ave.token.move([{ x: col * 100, y: 200 }]); await T.pause(120); }
await ave.token.move([{ x: 0, y: 800 }]); await T.until(() => mine().length === 1 && dock().length === 1); await T.pause(300); on = false; await watch;
const steps = seen.filter((s, i) => s !== seen[i - 1]);
check("Aveline gone: one instance left, and it counts", mine().length === 1 && dock().length === 1 && !dock()[0].classList.contains("fx-off"), dock().map(i => i.outerHTML));
check("nothing flickers: one is taken off, nothing is put back, and the dock is never without a counting one", log.join() === `taken off ${gift.name}` && steps.every(s => s.split("+").includes("on")) && steps.length <= 3, { log, steps });
check("the +1 stays, at every moment of the walk", (await ad()) === ad0 + 1 && defs.length > 50 && defs.every(d => d === ad0 + 1), { now: await ad(), before: ad0, seen: [...new Set(defs)], times: defs.length });
needsEyes("How faint the instance that doesn't count looks beside the other.");
done(); process.exit();
