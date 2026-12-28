// foundry/to-test.md, n918-sent-button (v0.0.918): "A button sent from Create Button".
// 1. Do: Open Create Button, write "Body Check, DC 13" and press Send to chat.   Expect: The card has the typed card's button look (the icon in its own small cell).
// 2. Do: Click the button as Tobin (level 1), then close the roll window without rolling.   Expect: The card doesn't change.
// 3. Do: Click it again and roll.   Expect: The button has a tick, and the foot reads "Body Check DC 13" and Tobin.
// 4. Do: Send "Pressed 1" and click it with an Orc Warrior targeted.   Expect: The same button look, and the foot names Orc Warrior.
// How: the real Create Button window (builder.mjs) and Check window (checkwindow.mjs) on a small page (_x-a.mjs), pressed by their own buttons.
import { check, needsEyes, stale, done } from "./_kit.mjs";
import { world, words, press, settle, target, openWindows, type, pause } from "./_x-a.mjs";
const W = await world(), { K } = W;
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"); K.place(tob, 0, 0); K.place(orc, 2, 0);
canvas.tokens.releaseAll(); tob.token.object.control();
const { openBuilder } = await K.mod("builder");
/** What the words send: the window opened, the words written, Send to chat pressed. */
const send = async text => {
  await openBuilder(); await settle();
  const w = openWindows("ButtonBuilder")[0], n = K.messages.length;
  await type(w.element.querySelector("#bb-words"), text); await press(w.element.querySelector('[data-bb="send"]')); await w.close();
  const m = K.messages.length === n + 1 ? K.messages.at(-1) : null; if (m) await W.chat(m); await settle();
  return () => document.querySelector(`[data-message-id="${m?.id}"]`);
};
const foot = li => words(li()?.querySelector(".tm-foot")), chip = li => li()?.querySelector("[data-twod12-inline]"), icon = li => chip(li)?.querySelector(":scope > i");
/** A button's bones, without its words and data: its tag and classes, the icon's cell, the name's. */
const bones = a => [a?.tagName, a?.className, ...(a?.children ?? []).map(c => `${c.tagName}.${c.className.replace(/ fa-[\w-]+/g, "")}`), !!a?.closest(".typedmsg .tm-text")].join(" ");

console.log("--- 1. sent");
const typed = await ChatMessage.create({ content: "<p>@Check[body|dc:13] @Condition[pressed|value:1|to:targets]</p>", speaker: { alias: "GM" } }), tl = await W.chat(typed);
const like = tl.querySelectorAll("[data-twod12-inline]").map(bones), one = await send("Body Check, DC 13");
check("Send to chat posts one card, its button made as a typed card's", words(chip(one)) === "Body Check DC 13" && bones(chip(one)) === like[0] && !!one().querySelector(".btnmsg.typedmsg"), [one()?.innerHTML.slice(0, 500), like]);
needsEyes("the icon in its own small cell, on the screen");

console.log("--- 2. the window closed without a roll");
const before = one().innerHTML; icon(one).click(); await pause(150);
const w1 = openWindows("CheckRollWindow")[0], said = words(w1?.element);
check("the click opens Tobin's Body Check against DC 13", /Body Check/.test(said) && /Tobin/.test(said) && Number(w1?.element.querySelector(".rd-foot input, input")?.value) === 13, [said.slice(0, 200), w1?.element.querySelectorAll("input").map(i => i.outerHTML)]);
await w1.close(); await settle();
check("closed without rolling: the card is as it was", one().innerHTML === before && !foot(one) && K.messages.at(-1).id === one().dataset.messageId, foot(one));

console.log("--- 3. rolled");
icon(one).click(); await pause(150);
await press(openWindows("CheckRollWindow")[0].element.querySelector('[data-act="roll"]')); await settle(60);
check("rolled: a tick in the icon's place", chip(one).classList.contains("used") && icon(one).classList.contains("fa-check") && !one().querySelector(".fa-dice-d20"), chip(one).outerHTML.slice(-160));
check("rolled: the foot reads Body Check DC 13 and Tobin", words(one().querySelector(".tm-foot .k")) === "Body Check DC 13" && words(one().querySelector(".tm-foot .v")) === "Tobin", foot(one));

console.log("--- 4. Pressed 1");
const two = await send("Pressed 1"), look = bones(chip(two));
check("Pressed 1: the same button as a typed card's", words(chip(two)) === "Pressed 1" && look === like[1] && / I\.fa-solid SPAN\.ti-name /.test(look), [look, like[1]]);
canvas.tokens.releaseAll(); target(orc); await press(icon(two) ?? chip(two));
check("clicked with the Orc targeted and no token selected: it is Pressed 1, and the foot names Orc Warrior", orc.effects.some(e => /^Pressed/.test(e.name)) && foot(two) === "Pressed 1Orc Warrior" && icon(two)?.classList.contains("fa-check"), [foot(two), orc.effects.map(e => e.name)]);
const three = await send("Pressed 1"); tob.token.object.control(); await press(icon(three) ?? chip(three));
check("with Tobin's token still selected (from step 2) it goes to Tobin, not to the target", foot(three) === "Pressed 1Tobin" && tob.effects.some(e => /^Pressed/.test(e.name)), foot(three));
stale("wrong from the start: step 4 says only \"with an Orc Warrior targeted\": a sent \"Pressed 1\" goes to the selected token first (v0.0.252, v0.0.849), so Tobin must be unselected before it");
done();
