// foundry/to-test.md, n916-typed-card (v0.0.917): "A typed message with buttons is a card".
// Setup: As the GM, with Aveline (level 1), Orc Warrior and Goblin Sneak on the map, and a player connected if you can.
// 1. Do: Type in chat: "Collapsing ceiling", a new line (Shift+Enter), "Each creature takes @Damage[2d6 Bl|to:targets], then is @Condition[pressed|value:1|to:targets]."
//    Expect: A card with a gold left edge and no Foundry box around it. "Collapsing ceiling" is its title and the buttons are in the sentence. Your name, the time and the trash bin are in its top line.
// 2. Do: Click the Pressed icon with nobody targeted.   Expect: "no target" shows at the foot.
// 3. Do: Click it with the Orc and the Goblin targeted, then again on Aveline (a connected player clicks one too).
//    Expect: The button gets a tick, and the foot lists Orc Warrior, Goblin Sneak and Aveline, on every screen.
// 4. Do: Look at the card in Light.   Expect: It reads as well.
// 5. Do: Click the trash bin.   Expect: The card is deleted.
// 6. Do: Type a message with no button.   Expect: It looks as Foundry draws it.
// How: the system started by its own twod12.mjs on a small page (_x-a.mjs); the message goes through its renderChatMessageHTML hooks in their order, and a
// click goes to the listener twod12.mjs puts on the document.
import { check, needsEyes, done } from "./_kit.mjs";
import { world, words, press, settle, target } from "./_x-a.mjs";
const W = await world(), { K } = W, C = '[data-twod12-inline="Condition"]';
const av = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak");
K.place(av, 0, 0); K.place(orc, 2, 0); K.place(gob, 4, 0);
const names = a => a.effects.map(e => e.name).join();

console.log("--- 1. typed");
const typed = await ChatMessage.create({ content: "<p>Collapsing ceiling<br>Each creature takes @Damage[2d6 Bl|to:targets], then is @Condition[pressed|value:1|to:targets].</p>", speaker: { alias: "Gamemaster" } });
await W.chat(typed); await settle();
const li = () => document.querySelector(`[data-message-id="${typed.id}"]`), card = () => li().querySelector(".typedmsg"), foot = () => words(card()?.querySelector(".tm-foot"));
check("the first line is the card's title, and is no longer in its text", words(card()?.querySelector(".ahead b")) === "Collapsing ceiling" && !/Collapsing/.test(words(card()?.querySelector(".tm-text"))), li().innerHTML.slice(0, 300));
check("the two buttons are in the sentence, in their places", words(card()?.querySelector(".tm-text")) === "Each creature takes 2d6 Blunt, then is Pressed 1." && card().querySelectorAll(".tm-text a[data-twod12-inline]").length === 2, words(card()));
const top = card()?.querySelector(".tw-top");
check("the name, the time and the trash bin are in the card's own top line", words(top?.querySelector(".tw-who")) === "Gamemaster" && !!top.querySelector(".message-timestamp") && !!top.querySelector('[data-action="deleteMessage"]') && !li().querySelector(".message-header .message-metadata"), li().innerHTML.slice(0, 400));
check("the message is marked as framed by the system's card", li().classList.contains("tw-framed"), li().className);
needsEyes("the gold left edge, and no Foundry box on the screen");

console.log("--- 2. nobody targeted");
target(); await press(card().querySelector(`${C} i`));
check("no target at the foot, and no tick", foot() === "Pressed 1no target" && !card().querySelector(".fa-check"), foot());

console.log("--- 3. targeted");
target(orc, gob); await press(card().querySelector(`${C} i`));
check("the Orc and the Goblin are Pressed, and the button has a tick", /Pressed/.test(names(orc)) && /Pressed/.test(names(gob)) && !!card().querySelector(`${C}.used > i.fa-check`), [names(orc), names(gob), card().querySelector(C).outerHTML.slice(-120)]);
// a player's click: the message isn't theirs to write, so their client asks the GM's (the socket), and the GM's client writes it
const isGM = game.user.isGM;
typed.canUserModify = () => false; game.user.isGM = false;
target(av); await press(card().querySelector(`${C} i`));
delete typed.canUserModify; game.user.isGM = isGM;
const ask = W.sent.find(d => d.type === "typedUse");
check("a player's click asks the GM to write it", ask?.messageId === typed.id && ask.use?.names?.join() === "Aveline" && foot() === "Pressed 1Orc Warrior, Goblin Sneak", [ask, foot()]);
await W.hear(ask ?? {});
check("the GM's client writes it: the foot lists Orc Warrior, Goblin Sneak and Aveline", foot() === "Pressed 1Orc Warrior, Goblin Sneak, Aveline", foot());
needsEyes("the same foot on a connected player's screen");
needsEyes("4: the card in Light; 5: Foundry's own delete");

console.log("--- 6. no button");
const plain = await ChatMessage.create({ content: "<p>Collapsing ceiling<br>Run!</p>", speaker: { alias: "Gamemaster" } }), pl = await W.chat(plain);
check("a message with no button keeps Foundry's own frame and text", !pl.classList.contains("tw-framed") && !pl.querySelector(".twod12") && pl.querySelector(".message-content").innerHTML === plain.content && !!pl.querySelector(".message-header .message-metadata"), pl.outerHTML.slice(0, 400));
done();
