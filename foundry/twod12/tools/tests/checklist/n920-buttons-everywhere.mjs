// foundry/to-test.md, n920-buttons-everywhere (v0.0.920): "The new buttons on every surface".
// 1. Do: On Tobin (level 1), open Get Under Its Skin on the sheet's Actions tab, in the HUD and in its roll dialog, then roll it against an Orc Warrior and look at the chat card; open Tumble too.
//    Expect: Every button inside a text has the chat card's look: the icon in its own cell, the label level with the words around it, nothing cut.
// 2. Do: Click a button's icon, then a button's name.   Expect: The icon uses it and the name opens what it names, as before.
// 3. Do: Look at one of them in Light.   Expect: The same look.
// How: the real sheet, HUD, roll window and chat card on a small page (_x-a.mjs). The look itself (cells, lines, sizes) needs a browser.
import { check, needsEyes, note, done, src } from "./_kit.mjs";
import { world, words, press, settle, target, openWindows, fire, pause } from "./_x-a.mjs";
const W = await world(), { K } = W;
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"); K.place(tob, 0, 0); K.place(orc, 1, 0);
const skin = K.own(tob, "Get Under Its Skin", "action"), tumble = K.own(tob, "Tumble", "action"), chips = el => el?.querySelectorAll("[data-twod12-inline]") ?? [];
/** The button's look, as styles/primitives.css gives it: its icon cell's rule and its name's rule both reach it (their selectors, asked of the real element). */
const css = src("styles/primitives.css"), rule = re => (css.match(re) ?? [""])[0].replace(/\s*\{$/, "").trim();
const CELL = rule(/^\.twod12-type a\.twod12-inline[^{\n]*:is\(i, img, svg\):first-child \{/m), NAME = rule(/^\.twod12-type a\.twod12-inline[^{\n]* \.ti-name \{/m);
const looks = a => !!CELL && !!NAME && a.children[0]?.matches(CELL) && a.querySelector(".ti-name")?.matches(NAME) && !/^\s*$/.test(words(a.querySelector(".ti-name"))) && a.childNodes[0] === a.children[0];
const at = (label, el, want) => check(label, JSON.stringify(chips(el).map(words)) === JSON.stringify(want) && chips(el).every(looks), chips(el).length ? chips(el).map(a => a.outerHTML.replace(/ data-cfg="[^"]*"/, "")) : words(el).slice(0, 200));
const SKIN = ["Provoked 1", "Provoked 2", "Provoked 2", "1 higher"];

console.log("--- 1. every surface");
await tob.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === "Mirror Flicker"))]);
const s = await W.open(tob), row = i => s.element.querySelector(`.tab[data-tab="actions"] [data-item-id="${i.id}"]`);
await press(row(skin).querySelector('[data-action="toggleCard"]')); await settle(60);
at("the sheet's Actions tab: Get Under Its Skin's four buttons, each an icon cell and a name", row(skin).querySelector(".ar-card"), SKIN);
let hud = await W.hud(tob);
const card = async i => { fire(hud.querySelector(`[data-item-id="${i.id}"]`), "contextmenu"); await settle(120); return document.querySelector(".twod12-hudcard"); };
at("the HUD's card of it: the same four", await card(skin), SKIN);
target(orc);
const A = await K.mod("actions"), used = A.useAction(tob, skin); await pause(250);
const win = openWindows("RollWindow")[0];
at("its roll dialog: the same four", win?.element, SKIN);
await press(win.element.querySelector('[data-force="3"]')); await press(win.element.querySelector('.rd-go[data-act="roll"]')); await used;
const msg = K.messages.filter(m => m.getFlag("twod12", "action")?.itemId === skin.id).at(-1), li = await W.chat(msg);
at("its chat card (rolled, Tier 3 forced): Provoked 2", li, ["Provoked 2"]);
await press(hud.querySelector('[data-hud="tab"][data-tab="basic"], [data-hud="tab"][data-k="basic"]')); await settle(250); hud = document.getElementById("twod12-hud");
at("Tumble's card in the HUD: its rolls and movements", await card(tumble), ["Appeal roll", "Instinct roll", "Advance 2", "Evade 2"]);
row(tumble).querySelector('[data-action="useAction"]').click(); await pause(250);
const tw = openWindows("RollWindow")[0]; at("Tumble's window, opened from the sheet", tw?.element, ["Appeal roll", "Instinct roll", "Advance 2"]); await tw?.close();
needsEyes("the cells, the label's line and nothing cut, on the screen; the same in Light");

console.log("--- 2. a click");
const has = () => orc.effects.filter(e => /^Provoked/.test(e.name)).length, clear = async () => { await orc.deleteEmbeddedDocuments("ActiveEffect", orc.effects.map(e => e.id)); };
canvas.tokens.releaseAll(); target(orc); await clear();
const prov = () => chips(document.querySelector(`[data-message-id="${msg.id}"]`))[0];
await press(prov().querySelector("i")); const byIcon = has(); await clear(); await press(prov().querySelector(".ti-name")); const byName = has();
check("a Condition's icon applies it to the creature", byIcon === 1, byIcon);
check("a Condition's name applies it too", byName === 1, byName);
const opened = () => [...foundry.applications.instances.values()].map(x => x.document?.name);
fire(prov(), "contextmenu"); await settle(60);
check("a right-click opens the Condition it names", opened().includes("Provoked"), opened());
// an Effect's button: Mirror Flicker's Banes (added to Tobin; Needling Word's until v0.1.55, now a @Boon)
const word = K.own(tob, "Mirror Flicker", "action"); await press(row(word).querySelector('[data-action="toggleCard"]')); await settle(60);
const fx = () => chips(row(word)).find(a => a.dataset.twod12Inline === "Effect"), name = K.world.byUuid.get(JSON.parse(fx()?.dataset.cfg ?? "{}").uuid)?.name;
await clear(); await press(fx()?.querySelector(".ti-name")); await settle(60);
check("an Effect's name opens the Effect, and gives nothing", !!name && opened().includes(name) && !orc.effects.size, [name, opened()]);
target(); tob.token.object.control(); await press(fx().querySelector("i"));
check("an Effect's icon gives it (to the selected token, from the sheet)", tob.effects.some(e => e.name.startsWith(name)), [name, orc.effects.map(e => e.name), tob.effects.map(e => e.name)]);
note("wrong from the start: \"the name opens what it names\" is an Effect's button only since v0.0.440 and v0.0.453 (twod12.mjs NAMES_ITEM, inline.mjs openChip): on these two cards every button is a Condition, a roll or a movement, whose name uses it as its icon does; a right-click opens its rule");
done();
