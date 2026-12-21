// foundry/to-test.md, n889-kindling (v0.0.889): "A Last Gasp Reaction goes off by itself: Kindling".
// Do: In combat, have Thaugrim (level 1) take an Ash Acolyte Down; then walk Tirza (level 1) into the square where it fell, and walk an Ash
// Priest through it. Then give a second Acolyte Staggered (Reactions) (Effect panel) and take it Down.
// Expect: No Reactions window asks about Kindling: its card posts by itself and the acolyte's square becomes a fire Zone (2 rounds). Tirza takes
// [V] 2 Fi on entering; the Priest takes 0 (Resistance Fire 2). The Staggered Acolyte's Kindling doesn't happen: the chat says "No Reactions:
// Ash Acolyte's [Kindling]: Staggered…". Kindling reads Encounter · 0R on its sheet, HUD and card; Assess's Danger line says "a 0R Reaction".
import { ash, check, needsEyes, done, src } from "./_ash.mjs";
const K = await ash();
const M = await K.mod("moment"), AS = await K.mod("assess");
const aco = K.actor("Ash Acolyte"), aco2 = K.actor("Ash Acolyte"), tirza = K.actor("Tirza (level 1)"), priest = K.actor("Ash Priest");
const kin = K.own(aco, "Kindling", "action");
check("the Acolyte has Kindling, a Last Gasp Reaction with a trigger on its own fall", !!kin && M.isLastGasp(kin) && kin.system.reaction && kin.system.trigger?.moment === "stateChange" && kin.system.trigger.when.includes("target:becomes:down"), kin?.system);
check("moment.mjs uses a Last Gasp Reaction by itself (no Reactions window) (source text)", src("module/moment.mjs").includes("const auto = isAutoFeature(item) || (!!item.system.reaction && isLastGasp(item));"));
check("a Last Gasp Reaction isn't blocked by its user being Down", await M.blockedWhy(aco, kin) === "", await M.blockedWhy(aco, kin));
const zone = String(kin.system.versions[0].after ?? "");
check("its card's after step places the fire Zone on its square: [HT: Entering] [V] 2 Fi, 2 rounds, at once (quick)", /@Template\[emanation\|distance:0\|at:self\|ht:entering\|htdamage:\[V\] 2 Fi\|rounds:2\|quick:yes\]/.test(zone), zone);
const two = [{ pool: "B", total: 2, sub: "Fi", subtype: "Fi" }];
const onTirza = K.after(tirza, two), onPriest = K.after(priest, two);
check("entering: Tirza keeps [V] 2 Fi, the Priest 0 (Resistance Fire 2) (the chat card's damage math)", onTirza.B === 2 && onPriest.B === 0 && onPriest.lines.some(l => /Resistance Fire/.test(l)), { onTirza, onPriest: { B: onPriest.B, lines: onPriest.lines } });
// the Staggered (Reactions) Acolyte
await K.give(aco2, "Staggered", { value: 1, rounds: 1 }).catch(() => []);
let why = await M.blockedWhy(aco2, K.own(aco2, "Kindling", "action"));
if (!why) { const fx = K.itemsNamed("Staggered (Reactions)")[0]; if (fx) { const E = await K.mod("effects"); await E.createEffect(aco2, fx, null); why = await M.blockedWhy(aco2, K.own(aco2, "Kindling", "action")); } }
check("Staggered (Reactions) blocks Kindling", /Staggered/i.test(why), { why, effects: aco2.effects.map(e => e.name) });
const line = K.text(M.nobodyLine([{ actor: aco2, item: K.own(aco2, "Kindling", "action"), why }]));
check('the chat line reads (tags taken out as spaces) "No Reactions: Ash Acolyte\'s [Kindling]: Staggered…"', /^No Reactions: Ash Acolyte ?'s \[Kindling\]: Staggered/.test(line), line);
const card = await K.card(aco, "Kindling");
check("Kindling's card reads Encounter and 0R", /Encounter/.test(card) && /\b0R\b/.test(card) && !/0 AP/.test(card), card.slice(0, 300));
const list = aco.itemTypes.action.filter(i => !i.getFlag("twod12", "basic")).map(i => ({ name: i.name, uuid: i.uuid, frequency: i.system.frequency, ap: Math.max(0, ...i.system.versions.map(v => Number(v.ap) || 0)), reaction: !!i.system.reaction, lastGasp: M.isLastGasp(i) }));
const next = AS.dangerNext(list, []);
check("Assess's first Danger is Kindling, said as \"a 0R Reaction\" (assess.mjs's order and words, its list rebuilt as actionList does)", next?.name === "Kindling" && next.reaction && next.ap === 0, next);
needsEyes("That no Reactions window shows, the card posts by itself, and the fire Zone appears on the fallen acolyte's square on the map.");
needsEyes("That Tirza's and the Priest's moves into the square deal the damage (the Zone's entering trigger on the live map).");
needsEyes("Kindling's Encounter · 0R on the sheet and the HUD (the card's text is checked).");
done();
