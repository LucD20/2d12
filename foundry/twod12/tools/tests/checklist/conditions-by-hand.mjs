// foundry/to-test.md, conditions-by-hand (v0.1.52): "Conditions, Bloodied and Down by hand".
// Setup: Aveline (level 1) and an Orc Warrior in a fight; "Conditions and Effects" and "Bloodied, Strained and Down" off.
// Do: Hit the Orc Warrior with Thwart Cut and apply the damage. Expect: The orc has no Pressed. Under the card: "Orc Warrior: Pressed 2".
// Do: Click that "Pressed 2" twice. Expect: The orc is Pressed 2, once. The line shows a check.
// Do: Deal the orc damage past its Vigor, then past its whole Health Pool. Expect: No Bloodied, no skull, no Down window.
// Do: Set Bloodied from the token's palette. Expect: The token, the sheet and the HUD say Bloodied.
// Do: Switch "Bloodied, Strained and Down" on again. Expect: The orc's sheet and HUD say Down, from the damage it has (by its word, Dead: npc-down-word.mjs).
// What v152-conditions-states.mjs answers (the data) is not asked again: here the same goes through the chat's card, the palette, the HUD and the switch's own setting.
import { check, needsEyes, done } from "./_kit.mjs";
import { switches } from "./_x-g.mjs";
const B = await switches(), { K, $, $$, text } = B, F = "twod12";
const HB = await K.mod("healthbar"), US = await K.mod("usage"), MA = await K.mod("mastery"), SP = await K.mod("statuspal"), CD = await K.mod("ccdamage"), D = await K.mod("damage");
const ave = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"); K.place(ave, 8, 9); K.place(orc, 9, 9);
const fight = await B.fight([[ave, 20], [orc, 10]]), cut = ave.items.find(i => i.name === "Thwart Cut");
check("(the Setup) Aveline (level 1)'s HUD and sheet don't list Thwart Cut: it is locked before 10 Longsword Mastery, and she has 0", MA.techniqueState(ave, cut) === "locked" && US.listHidden(ave, cut), MA.techniqueState(ave, cut));
await ave.setFlag(F, "mastery", { longsword: { name: "Longsword", value: 10 } });
check("with 10 they do", MA.techniqueState(ave, cut) === "ok" && !US.listHidden(ave, cut), MA.techniqueState(ave, cut));
await game.settings.set(F, "autoConditions", false); await game.settings.set(F, "autoStates", false);
const LAND = cut.system.versions[0], names = a => [...a.effects].map(e => e.name).join(), of = (a, n) => [...a.effects].filter(e => e.name.startsWith(n));
check("Thwart Cut's Tier 2 gives Pressed 2", /\{Pressed 2\}/.test(LAND.x2), LAND.x2);

// ---- 1: the hit, by the card's own path
const cond = LAND.x2.match(/@Condition\[[^\]]*\]\{[^}]*\}/)[0], group = { tier: 2, comps: [{ pool: "B", sub: "Sl", total: 3, formula: "3" }], conds: [cond] };
const m = await CD.postCcDamage({ actor: ave, title: "Thwart Cut", originUuid: ave.token.uuid, originMod: 2, strike: true, save: false, traits: [...cut.system.traits], groups: [group], targets: [{ uuid: orc.token.uuid, name: orc.token.name, tier: 2, g: 0 }] });
await B.until(() => $(`.chat-message[data-message-id="${m.id}"] .follow`));
const li = () => $(`.chat-message[data-message-id="${m.id}"]`), line = () => $(".follow .fl-line", li());
check("the damage lands, and the orc has no Pressed", orc.system.totalDamage === 3 && !of(orc, "Pressed").length, [orc.system.totalDamage, names(orc)]);
check("under the card: \"Orc Warrior: Pressed 2\"", text(line()) === "Orc Warrior: Pressed 2" && $$(".follow .fl-line", li()).length === 1 && $(".message-content", li()).lastElementChild.classList.contains("follow"), text(line()));

// ---- 2: a double click on the chip in the chat
const chip = $('[data-twod12="byHand"]', line());
check("\"Pressed 2\" is what can be clicked", text(chip) === "Pressed 2", text(chip));
await B.twice(chip);
const pressed = of(orc, "Pressed");
check("clicked twice, the orc is Pressed 2, once, by Aveline", pressed.length === 1 && pressed[0].getFlag(F, "value") === 2 && pressed[0].origin === ave.uuid, pressed.map(e => [e.getFlag(F, "value"), e.origin]));
check("the line shows a check, with nothing left to click", !!$(".fa-check", line()) && !$("a", line()) && text(line()).startsWith("Orc Warrior: Pressed 2"), line()?.innerHTML);

// ---- 3: damage with no state
const deal = async (n, nl = 0) => { await D.applyToActor(orc, { B: { l: n, n: nl }, M: { l: 0, n: 0 } }, { announce: false, from: { uuid: ave.uuid } }); await B.pause(200); };
const STATES = ["bloodied", "strained", "dead", "dying", "shattered", "unconscious"], onToken = () => HB.planHealthBar(orc.system, orc.statuses, 100, true).overlay?.label ?? "";
const hud = () => B.tagOf(orc);
const asks = () => $$(".application").filter(w => /pickwin|pw-down/.test(w.className)).map(w => text($(".window-title", w))).join();
const plain = async () => ({ on: STATES.filter(k => orc.statuses.has(k)).join(), token: onToken(), hud: await hud(), skull: !!B.comb(fight, orc).isDefeated, windows: asks() }), none = p => Object.values(p).every(v => !v);
await deal(orc.system.bdt + 1 - orc.system.totalDamage); const p1 = await plain();
check("past its Vigor: no Bloodied anywhere, no window", orc.system.vigorLeft === 0 && none(p1), p1);
const half = Math.max(orc.system.lethal, Math.ceil((orc.system.pool + 2) / 2)); await deal(half - orc.system.lethal, half); const p2 = await plain();   // a tie: with the switch on, a window asks the GM
check("past its whole Health Pool, as much Lethal as Nonlethal: no skull, no Down window", orc.system.hpLeft <= 0 && orc.system.lethal === orc.system.nonlethal && none(p2), p2);
await deal(2); check("(2 more Lethal, for what follows)", orc.system.lethal > orc.system.nonlethal, [orc.system.lethal, orc.system.nonlethal]);

// ---- 4: the palette as Foundry's Token HUD draws it, grouped by the system
const el = document.createElement("div"); el.id = "token-hud";
el.innerHTML = `<div class="palette status-effects active">${CONFIG.statusEffects.map(x => `<img class="effect-control" src="${x.img}" data-status-id="${x.id}">`).join("")}</div>`;
document.body.append(el); SP.groupPalette({ document: orc.token, object: orc.token.object, element: el }, el);
await B.press($('[data-status-row="bloodied"]', el)); await B.pause(250); const h4 = await hud();
check("Bloodied, clicked in the palette: the orc has it, once", of(orc, "Bloodied").length === 1 && orc.system.bloodied, names(orc));
check("the token and the HUD say Bloodied", onToken() === "Bloodied" && h4 === "Bloodied", [onToken(), h4]);

// ---- 5: on again
await game.settings.set(F, "autoStates", true); await B.pause(300); const h5 = $(".hb-tag.down", await B.hud());
check("the switch on again: it is Down from the damage it has, Dead by the sheet's words", orc.system.atZero === true && /^Dead/.test(orc.system.zeroState), [orc.system.atZero, orc.system.zeroState]);
check("the HUD marks it as Down, and says Dead, as the token does", text(h5) === "Dead" && onToken() === "Dead" && orc.statuses.has("dead"), [text($("#twod12-hud .hb-tag")), onToken()]);
needsEyes("the sheet's Conditions and Down box, and that all of it is easy to read (live-tests/recipes-g.mjs)");
done();
