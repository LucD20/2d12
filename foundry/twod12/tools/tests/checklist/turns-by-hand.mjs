// foundry/to-test.md, turns-by-hand (v0.1.54): "Turns, Escalation and areas by hand".
// Setup: Kaela (level 1), Tobin (level 1) and an Orc Warrior in a fight, in round 1; "Boons and Banes", "Turn start and end", "Escalation" and "Auras and Zones" off.
// Do: Give Kaela Lingering and Pressed 2 until the end of her turn, then end her turn. Expect: Her End of Turn card has a line: "Kaela: Lingering, Pressed 2 ends". Each click does its part and shows a check.
// Do: Go to round 2 and click the line. Expect: "Round 2: Escalation +1". The click raises everyone by 1.
// Do: Use Tobin's Hearthward, then walk Kaela in and out. Expect: One line names her. The click gives the Effect, and it stays when she leaves.
// Do: Attack the orc with a flanking ally. Expect: Flanking is in the roll window, not ticked.
// v154-turns-areas.mjs has the switches themselves (the data, on and off). Here: the real card in the chat and its words, a double click on each chip, a real new round, the
// compendium's own Hearthward (Durgan (level 2)'s: no Tobin has it), and the roll window of a real attack with a flanking ally.
import { check, needsEyes, done } from "./_kit.mjs";
import { switches } from "./_x-g.mjs";
const B = await switches(), { K, $, $$, text } = B, F = "twod12";
const E = await K.mod("effects"), Z = await K.mod("zone"), T = await K.mod("template"), A = await K.mod("actions");
const kae = K.actor("Kaela (level 1)"), tob = K.actor("Tobin (level 1)"), dur = K.actor("Durgan (level 2)"), orc = K.actor("Orc Warrior");
K.place(kae, 6, 13); K.place(tob, 10, 9); K.place(dur, 14, 12); K.place(orc, 11, 9);
for (const k of ["autoBoons", "autoTurns", "autoEscalation", "autoZones"]) await game.settings.set(F, k, false);
const c = await B.fight([[kae, 40], [tob, 30], [dur, 20], [orc, 10]]), of = (a, n) => [...a.effects].filter(e => e.name.startsWith(n)), hurt = a => a.system.totalDamage;
const words = l => l.map(w => w.words), origin = E.originInfo(orc.uuid);

// ---- 1: the end of Kaela's turn
check("(the Setup) it is Kaela's turn, in round 1", c.combatant.actor === kae && c.round === 1, [c.combatant.name, c.round]);
await E.createEffect(kae, K.item("Pressed", "conditions"), origin, { value: 2, duration: { until: "endOfTurn", rounds: 1 } });
await E.createEffect(kae, K.item("Lingering", "conditions"), origin, { bleed: { dmg: "4", pool: "B", sub: "" } });
let n = K.messages.length, was = hurt(kae); await B.next(c); await B.until(() => B.waiting(n).length); await B.pause(150);
let w = B.waiting(n); const li = w[0]?.el.closest(".chat-message");
check("her End of Turn card has one line, hers: Lingering, and Pressed 2 ends", w.length === 1 && /End of Kaela/.test(text(li)) && /^Kaela: /.test(w[0].words) && w[0].chips.map(text).join() === "Lingering,Pressed 2 ends", { lines: words(w), card: text(li).slice(0, 120) });
check("nothing has happened by itself", hurt(kae) === was && of(kae, "Pressed").length === 1 && of(kae, "Lingering").length === 1, [hurt(kae) - was, [...kae.effects].map(e => e.name)]);
await B.twice(w[0].chips[1]); w = B.waiting(n);
check("a click ends Pressed, and shows a check; Lingering still waits", !of(kae, "Pressed").length && w[0].given === 1 && w[0].chips.map(text).join() === "Lingering" && hurt(kae) === was, { words: words(w), given: w[0].given });
await B.twice(w[0].chips[0]); await B.until(() => hurt(kae) > was); await B.pause(200); w = B.waiting(n);
check("a click on Lingering deals its 4, once, and shows its check", hurt(kae) === was + 4 && w[0].given === 2 && !w[0].chips.length, { dealt: hurt(kae) - was, given: w[0].given });

// ---- 2: round 2
const pcs = [kae, tob, dur], esc = () => pcs.map(a => a.system.escalation), e0 = esc(); n = K.messages.length; while (c.round < 2) await B.next(c);
await B.until(() => B.waiting(n).some(x => /Escalation/.test(x.words))); await B.pause(100); w = B.waiting(n).filter(x => /Escalation/.test(x.words));
check("round 2: one line, \"Round 2: Escalation +1\", and nobody is raised", words(w).join() === "Round 2: Escalation +1" && esc().join() === e0.join(), { lines: words(w), esc: esc() });
await B.twice(w[0].chips[0]); w = B.waiting(n).filter(x => /Escalation/.test(x.words));
check("two clicks raise everyone by 1, once, and the line has its check", esc().every((v, i) => v === e0[i] + 1) && w[0].given === 1 && !w[0].chips.length, { from: e0, to: esc() });

// ---- 3: the compendium's Hearthward around Durgan
const has = a => a.itemTypes.action.some(i => i.name === "Hearthward");
check("(the Setup) Tobin (level 1) has no Hearthward; Durgan (level 2) has", !has(tob) && has(dur));
const { zone } = await Z.zoneOf(dur.items.find(i => i.name === "Hearthward").system.versions), cells = []; for (let i = 11; i <= 13; i++) for (let j = 13; j <= 15; j++) cells.push(`${i},${j}`);
const area = { ...zone, cells, originDisposition: 1, originUuid: dur.uuid }, region = { id: "hearth0000000001", name: "Hearthward", parent: K.scene, flags: { [F]: { zone: area } }, getFlag(s, k) { return this.flags[s]?.[k]; }, levels: null, elevation: {}, shapes: [], behaviors: [], toObject() { return { _id: this.id, flags: foundry.utils.deepClone(this.flags) }; } };
const walk = async (a, x, y) => { await B.drag(a, x, y); await Z.refreshZones(); await B.pause(150); }, hers = () => B.waiting(n).filter(x => /Kaela/.test(x.words));
await Z.refreshZones(); n = K.messages.length; K.scene.regions.set(region.id, region); await Z.refreshZones(); await B.pause(150);
check("placed, no line names Kaela, who is outside", T.tokenCells(kae.token).length > 0 && !hers().length, words(hers()));
await walk(kae, 14, 13); w = hers(); check("she walks in: one line names her, and she has nothing yet", w.length === 1 && /^Hearthward: Kaela: Hearthward \(Boon\)$/.test(w[0].words) && !of(kae, "Hearthward").length, words(w));
await walk(kae, 13, 13); check("a step inside asks nothing more", hers().length === 1, words(hers()));
await B.twice(hers()[0].chips[0]); check("a click gives her the Effect, once, with its check", of(kae, "Hearthward").length === 1 && hers()[0].given === 1, [...kae.effects].map(e => e.name));
await walk(kae, 6, 13); check("she walks out and keeps it", of(kae, "Hearthward").length === 1 && hers().length === 1, [...kae.effects].map(e => e.name));

// ---- 4: a flanking ally
await walk(dur, 12, 9); while (c.combatant.actor !== tob) await B.next(c); tob.token.object.control(); orc.token.object.setTarget(true);
A.useAction(tob, tob.items.find(i => i.name === "Basic Attack")).catch(e => console.log("useAction:", e.message)); const win = await B.until(() => $(".application.rolldlg"));
const line = () => $$(".rd-line", win).find(l => /^Flanking/.test(text($(".rd-lname", l)))); for (const g of $$('.rd-gh[aria-expanded="false"]', win)) if (!line()) { await B.press(g); await B.pause(30); }
check("Flanking is in the roll window, not ticked", !!line() && line().classList.contains("off") && $(".rd-ltog", line()).getAttribute("aria-pressed") === "false", line()?.outerHTML.slice(0, 200) ?? text(win).slice(0, 200));
await B.press($(".rd-ltog", line())); await B.pause(30); check("a click ticks it", !!line()?.classList.contains("on"), line()?.className);
needsEyes("that the lines are easy to read and press on the screen, Hearthward placed and walked into on the real map (live-tests/recipes-g.mjs)");
done();
