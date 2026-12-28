// foundry/to-test.md, n979-npc-hands-magic (v0.0.979): "An NPC's hands, Spells tab and who knows a spell".
// Setup: Import a new Orc Warrior and Ash Priest and place them with Kaela (level 1) in a combat. Give the Orc's token its turn.
// 1. Do: On the Orc's HUD, click a hand tile and draw the Spear into the off hand.   Expect: The menu opens above the tile. The Spear is drawn for 1 AP, and only this token changes.
// 2. Do: Open the Orc's Loot tab.   Expect: Each weapon says its hand, and the Spear's line says 2 Banes. The Where menu opens and works.
// 3. Do: On the Ash Priest's Builder tab, add a Path and raise it with +.   Expect: The Spells tab shows the new rank.
// 4. Do: Cast Fire Bolt with Kaela and open "Who knows the spell" under its card.   Expect: The Ash Priest knows the Path, Fire. The Orc knows nothing.
// How: the real HUD, sheets, roll window and chat card on a small page (_x-a.mjs), pressed by their own buttons.
import { check, needsEyes, done } from "./_kit.mjs";
import { fight } from "./_b-table.mjs";
import { world, words, press, settle, target, openWindows, pause, type } from "./_x-a.mjs";
const W = await world(), { K } = W;
const orc = K.actor("Orc Warrior"), pri = K.actor("Ash Priest"), kae = K.actor("Kaela (level 1)"); K.place(orc, 5, 5); K.place(pri, 7, 5); K.place(kae, 5, 9);
const c = await fight(K, [orc, pri, kae], { hooks: true }); await pause(300);
const ap = () => c.turns[0].getFlag("twod12", "ap"), arms = a => a.itemTypes.weapon.filter(w => w.system.wielded).map(w => `${w.name}${w.system.hand ? ` ${w.system.hand}` : ""}`).join();

console.log("--- 1. the hand tile");
const hud = await W.hud(orc); await settle(200);
document.querySelector('#twod12-hud [data-hud="hands"][data-hand="off"]').click(); await pause(120);
const menu = document.querySelector(".hud-hmenu");
check("a click on the off hand's tile opens its menu, which offers the Spear for 1 AP", /^Free hand Off hand/.test(words(menu)) && words(menu?.querySelector('button[data-k^="draw:"]')) === "Draw the SpearInteract 1 AP", words(menu));
const ap0 = ap(), others = [arms(pri), arms(kae)].join("|"); await press(menu?.querySelector('button[data-k^="draw:"]') ?? hud); await settle(200);
check("the Spear is in the Orc's off hand, beside the Handaxe, for 1 AP", arms(orc) === "Handaxe,Spear off" && ap0 - ap() === 1, [arms(orc), ap0, ap()]);
check("no other creature's hands changed", [arms(pri), arms(kae)].join("|") === others, [arms(pri), arms(kae)]);
needsEyes("the menu above the tile; another token of the same Orc stays as it was (Foundry's unlinked tokens)");

console.log("--- 2. the Loot tab");
const s = await W.open(orc); await press(s.element.querySelector('.tabbtn[data-tab-target="loot"]'));
const line = n => { const w = K.own(orc, n, "weapon"); return s.element.querySelectorAll(`.tab[data-tab="loot"] [data-item-id="${w.id}"]`).find(e => e.querySelector('[data-action="whereMenu"]')); }, where = n => line(n)?.querySelector('[data-action="whereMenu"]');
check("each weapon says its hand: the Handaxe the main hand, the Spear the off hand", words(where("Handaxe")) === "Main hand" && words(where("Spear")) === "Off hand", [words(where("Handaxe")), words(where("Spear"))]);
check("the Spear's line says 2 Banes, the Handaxe's none", /2 Banes/.test(words(line("Spear"))) && !/Bane/.test(words(line("Handaxe"))), [words(line("Spear")).slice(0, 200), words(line("Handaxe")).slice(0, 200)]);
where("Spear").click(); await pause(120);
const wm = s.element.querySelector(".inv-menu"), stow = wm?.querySelector('button[data-k^="stow:"]');
check("the Where menu opens, with what can be done with the Spear", words(wm).startsWith("Spear") && !!stow && !!wm.querySelector('button[data-k^="drop:"]'), words(wm));
const ap1 = ap(); await press(stow ?? where("Spear")); await settle(150);
check("and it works: stowed for 1 AP, its line says so", arms(orc) === "Handaxe" && ap1 - ap() === 1 && words(where("Spear")) === "On you" && !s.element.querySelector(".inv-menu"), [arms(orc), ap1, ap(), words(where("Spear"))]);

console.log("--- 3. the Ash Priest's ranks");
const p = await W.open(pri), tab = t => p.element.querySelector(`.tab[data-tab="${t}"]`), ranks = () => words(tab("spells"));
const before = /Paths (.*?) Schools/.exec(ranks())?.[1];
await press(p.element.querySelector('.tabbtn[data-tab-target="builder"]'));
await type(tab("builder").querySelector('select.mg-add[data-fam="paths"]'), "death"); await settle(100);
const chip = () => tab("builder").querySelector('.mg-chip[data-fam="paths"][data-key="death"]');
check("Add a Path gives it Death, rank 1", words(chip()?.querySelector("b")) === "1" && /Death1/.test(ranks()), [words(tab("builder")).slice(0, 100), before]);
await press(chip()?.querySelector('[data-action="nbRankStep"][data-d="1"]') ?? p.element); await settle(100);
check("+ raises it, and the Spells tab shows rank 2; Fire keeps its rank", /Death2/.test(ranks()) && /Fire1/.test(ranks()) && !/Death\d/.test(before), [before, /Paths (.*?) Schools/.exec(ranks())?.[1]]);
await press(p.element.querySelector('.tabbtn[data-tab-target="spells"]'));
check("the Spells tab opens", p.element.querySelectorAll(".tab.active").map(t => t.dataset.tab).join() === "spells");

console.log("--- 4. who knows the spell");
c.turn = 2; target(orc); const kh = await W.hud(kae), bolt = K.own(kae, "Fire Bolt", "action");
const use = (await K.mod("actions")).useAction(kae, bolt); await pause(350);
const w = openWindows("RollWindow")[0]; await press(w.element.querySelector('[data-force="2"]')); w.element.querySelector('.rd-go[data-act="roll"]').click(); await use; await settle(150);
const msg = K.messages.filter(m => m.getFlag("twod12", "action")?.itemId === bolt.id).at(-1), li = await W.chat(msg), fold = li.querySelector(".cc-knowf");
const row = n => words(fold?.querySelectorAll(".ck-row").find(r => words(r).startsWith(n)));
check("Fire Bolt's card has the fold, closed, under it", /^Who knows the spell/.test(words(fold?.querySelector("summary"))) && !fold.open && li.querySelector(".twod12.chat.cc").lastElementChild === fold, words(li).slice(-200));
check("the Ash Priest knows the Path, Fire", row("Ash Priest") === "Ash PriestPath: Fire", words(fold));
check("the Orc knows nothing", row("Orc Warrior") === "Orc Warriornothing", words(fold));
const gm = game.user.isGM; game.user.isGM = false; const seen = await W.chat(msg); game.user.isGM = gm;
check("a player's card has no such fold", !seen.querySelector(".cc-knowf") && !!seen.querySelector(".cc-card"), words(seen).slice(-100));
done();
