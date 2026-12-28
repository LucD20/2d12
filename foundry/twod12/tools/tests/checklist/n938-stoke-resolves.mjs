// foundry/to-test.md, n938-stoke-resolves (v0.0.938): "Stoke's stacks go when the spell resolves".
// Setup: In a combat, Kaela (level 1) at 2 Fireblood stacks.
// Do: Use Stoke, then Fire Bolt on an Orc Warrior, and watch her token's Effects while the roll plays.
// Expect: Stoked goes when Fire Bolt is used; Fireblood 2 goes when its card is out.
// Do: Roll the damage.
// Expect: It has 2d8! more, and Kaela gains no stack.
// On the whole system started (_x-d.mjs): Stoke and Fire Bolt used from their windows; what goes and what is posted is noted in the order in which it happens.
import { bench, check, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, EF = await K.mod("effects");
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
await T.fight([kaela, 2, 2], [orc, 5, 2]);
await EF.bumpValued(kaela.effects.find(e => e.name === "Fireblood 1"), 1);
T.aim(kaela, orc); await T.use(kaela, "Stoke", w => T.roll(w));
check("(Kaela has 2 Fireblood stacks and is Stoked)", T.names(kaela).join() === "Fireblood 2,Stoked", T.names(kaela));
const log = []; let on = false;
Hooks.on("deleteActiveEffect", e => { if (on && e.parent === kaela) log.push(`gone: ${e.name}`); });
Hooks.on("createActiveEffect", e => { if (on && e.parent === kaela) log.push(`new: ${e.name}`); });
Hooks.on("updateActiveEffect", e => { if (on && e.parent === kaela) log.push(`changed: ${e.name}`); });
Hooks.on("createChatMessage", m => { if (on && m.getFlag(F, "cc")) log.push(`card: ${m.getFlag(F, "cc").name}`); });
on = true;
const r = await T.use(kaela, "Fire Bolt", async w => { log.push(`window: ${T.names(kaela).join()}`); await T.roll(w, 2); }), msg = r.msgs.find(m => m.getFlag(F, "cc")) ?? null;
const at = x => log.indexOf(x);
check("Stoked goes when Fire Bolt is used, before its card", at("window: Fireblood 2,Stoked") === 0 && at("gone: Stoked") > 0 && at("gone: Stoked") < at("card: Fire Bolt"), log);
check("Fireblood 2 stays until its card is out, then goes", at("card: Fire Bolt") > 0 && at("gone: Fireblood 2") > at("card: Fire Bolt"), log);
T.dice(3, 5, 2);
const n0 = K.messages.length; if (msg) await T.press(T.button("Damage", await T.post(msg)), undefined, 150);
const w = T.windows()[0]; if (w) await T.press(w.element.querySelector('[data-act="roll"], button.dg-go, button.rd-go, [data-confirm]'), undefined, 250);
const d = msg?.getFlag(F, "ccDmg") ?? K.messages.slice(n0).map(m => m.getFlag(F, "ccDmg")).find(Boolean), comps = (d?.groups ?? []).flatMap(g => g.comps ?? []).map(c => c.formula);
check("the damage has 2d8! more than Fire Bolt's own 1d8!", comps.filter(f => f === "2d8!").length === 1 && comps.filter(f => f === "1d8!").length === 1, { comps, d });
check("Kaela gains no stack", !T.names(kaela).some(n => /Fireblood|Stoked/.test(n)) && !log.some(l => /^new|^changed/.test(l)), { names: T.names(kaela), log });
needsEyes("The two icons leaving the token while the roll's animation plays.");
done(); process.exit();
