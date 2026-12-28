// foundry/to-test.md, n963-combat-window (v0.0.963): "The Combat window and before the fight".
// Setup: The same scene, as the GM, in the Classic look. End the encounter, then open the Combat tab. (The same scene: n964-cone's, just before it: Kaela, Sylwen and an Ash Acolyte.)
// Do: Press New Encounter, add the three tokens and press Init. Expect: Momentum 0 to 4, Init 3 and Begin are at the top. Init opens the Initiative window.
// Do: Right-click the Combat icon in the sidebar. Expect: The same list opens in a window with the bronze frame. Only our list shows, with nothing of Foundry's above or below it.
// Do: Drag the window's corner to make it larger. Expect: It resizes, and the list fills it.
// Do: Begin, then change the AP in the window. Expect: The sidebar's tab changes too.
// Foundry's own part (its New Encounter, its window) is a stand-in here; what the system puts in it is real, with the Initiative window and the system's Combat.
import { check, needsEyes, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world({ settings: { look: "classic" } }), { K, C, $, $$, text } = B, F = "twod12";
const kae = K.actor("Kaela (level 1)"), syl = K.actor("Sylwen (level 1)"), ash = K.actor("Ash Acolyte"), three = [kae, syl, ash];
[[kae, 5, 5], [syl, 6, 5], [ash, 8, 5]].forEach(([a, x, y]) => K.place(a, x, y));
const ended = await B.fight([[kae, 20], [ash, 10]]), trk = B.tracker(), list = t => t.list() ?? document.createElement("i"), head = t => $(".ct-head", list(t)), rowsOf = t => $$(".ct-c", list(t)).map(e => e.dataset.combatantId);
await B.press($('[data-tc="end"]', trk.list())); await B.hud(300);
check("the Setup: Classic, the encounter ended, and the tab offers New Encounter", document.documentElement.classList.contains("look-classic") && !game.combat && game.combats.length === 0 && text($(".ct-none [data-ct=\"encnew\"]", trk.list())) === "New Encounter", text(trk.list()));

// ---- 1: Foundry's own button makes the encounter: ours presses it
let made = 0; const own = document.createElement("button"); own.dataset.action = "createCombat"; own.addEventListener("click", async () => { made++; const c = await B.fight([], { begin: false }); Hooks.callAll("createCombat", c, {}, "gm"); }); $(".combat-tracker-header", trk.el).append(own);
await B.press($('.ct-none [data-ct="encnew"]', trk.list())); await B.hud(300);
const c = game.combat; check("New Encounter makes one encounter, not begun", made === 1 && !!c && c !== ended && !c.started && /Encounter 1 of 1/.test(text(head(trk))), text(trk.list()));
for (const a of three) { const x = await B.join(c, a); Hooks.callAll("createCombatant", x, {}, "gm"); } c.setupTurns(); await B.hud(300);
const btn = (t, s) => $(s, head(t));
check("Momentum 0 to 4 are at the top", text($(".ct-mow", head(trk))) === "Momentum" && $$('[data-ct="momentum"]', head(trk)).map(text).join() === "0,1,2,3,4", text(head(trk)));
check("Init 3 and Begin are at the top", text(btn(trk, '[data-tc="init"]')) === "Init 3" && text(btn(trk, '[data-tc="begin"]')) === "Begin", text(head(trk)));
await B.press($$('[data-ct="momentum"]', head(trk))[2]); await B.hud(200);
check("a click on one of them sets the Momentum, and it is the one marked", game.settings.get(F, "momentum") === 2 && $$('[data-ct="momentum"].on', head(trk)).map(text).join() === "2", $$('[data-ct="momentum"].on', head(trk)).map(text));
B.press(btn(trk, '[data-tc="init"]')); const app = await B.until(() => [...foundry.applications.instances.values()].find(a => /Init/.test(a.constructor.name)), 2000);
check("Init opens the Initiative window, with the three", !!app && /Initiative/.test(app.title) && three.every(a => text(app.element).includes(a.name.replace(" (level 1)", ""))), app && [app.title, text(app.element).slice(0, 300)]);

// ---- 2: the window Foundry pops out
const pop = B.tracker({ popout: true }), hostOf = t => t.list()?.parentElement;
check("the same list opens in the window: the same top, the same creatures", !!pop.list() && text(head(pop)) === text(head(trk)) && rowsOf(pop).length === 3 && rowsOf(pop).join() === rowsOf(trk).join(), [rowsOf(pop), rowsOf(trk)]);
check("the window's inside has the class that hides Foundry's parts and gives Classic's frame", hostOf(pop)?.classList.contains("window-content") && hostOf(pop).classList.contains("twod12-trk") && hostOf(pop).querySelectorAll(":scope > *").length === 3, hostOf(pop)?.className);
// ---- 3
check("the system asks Foundry for a resizable window of the Combat tab", CONFIG.ui.combat.DEFAULT_OPTIONS.window.resizable === true && CONFIG.ui.combat.DEFAULT_OPTIONS.window.title === "Combat", CONFIG.ui.combat.DEFAULT_OPTIONS.window);
check("it opens 420 wide, and the docked tab keeps its own size", pop.app.place?.width === 420 && trk.app.place === null, [pop.app.place, trk.app.place]);

// ---- 4: Begin, and the AP in the window
for (const [a, n] of [[kae, 18], [syl, 14], [ash, 9]]) await c.updateEmbeddedDocuments("Combatant", [{ _id: B.comb(c, a).id, initiative: n }]); await app?.close(); await B.hud(300);
await B.press(btn(pop, '[data-tc="begin"]')); await B.hud(400);
check("Begin, pressed in the window, begins the fight on both", c.started && !$(".ct-prep", pop.list()) && !$(".ct-prep", trk.list()) && /Round 1/.test(text(head(pop))) && /Round 1/.test(text(head(trk))), [text(head(pop)), text(head(trk))]);
const id = B.comb(c, syl).id, row = t => $(`.ct-c[data-combatant-id="${id}"]`, t.list()), pips = t => $$(".hm-ap i.on", row(t)).length;
await B.press(row(pop)); await B.pause(60);   // the row's tools open in the window alone
check("a click on Sylwen's row opens its tools in the window, not in the tab", !!$(".ct-tools", row(pop)) && !$(".ct-tools", row(trk)) && pips(pop) === 4 && pips(trk) === 4, [pips(pop), pips(trk)]);
await B.press($('[data-ct="ap-"]', row(pop))); await B.hud(300);
check("1 AP less in the window: the sidebar's tab has it too", C.getAP(B.comb(c, syl)) === 3 && pips(pop) === 3 && pips(trk) === 3, [C.getAP(B.comb(c, syl)), pips(pop), pips(trk)]);
{ const f = $('input[data-ct="ap"]', row(pop)); f.value = "1"; f.dispatchEvent(new B.Ev("change")); await B.hud(300); }
check("a number typed there does the same", C.getAP(B.comb(c, syl)) === 1 && pips(pop) === 1 && pips(trk) === 1, [C.getAP(B.comb(c, syl)), pips(pop), pips(trk)]);
needsEyes("The bronze frame, nothing of Foundry's around the list, and the list filling the window as it grows.");
done();
