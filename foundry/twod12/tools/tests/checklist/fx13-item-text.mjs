// foundry/to-test.md, fx13-item-text (v0.1.13): "A class's magic, and an item as text".
// Setup: Copy the Witch class and the Action Gap Thrust into the world (Import), and open both.
// 1. Do: Read the Witch's Magic part, then press Edit and set her Paths to 2 and Veil to Always has.   Expect: The numbers and ticks change at once. Done shows 2 Paths, always Veil, and 1 to choose.
// 2. Do: On Gap Thrust press { }, then click "rollLabel" in the list and type a word.   Expect: The line is written and marked in the text. Save turns on.
// 3. Do: Press Save, then change "ap": 1 to "ap": "1".   Expect: It saved. Now its line is red, a message names it, and Save is off.
// 4. Do: Press Revert, then open the Paladin in the compendium and press { }.   Expect: The text can be read and not changed.
// How: the real item sheets on a small page (_x-a.mjs), pressed by their own buttons; the text field typed in as a person does (its value, then its input event).
import { check, needsEyes, done } from "./_kit.mjs";
import { world, words, press, settle, fire } from "./_x-a.mjs";
const W = await world(), { K } = W;
const copy = (name, pack) => { const j = JSON.parse(JSON.stringify(K.rawItem(name, pack))); delete j._id; const it = new K.MiniItem(j); it.prepare(); game.items.set(it.id, it); return it; };

console.log("--- 1. the Witch's Magic part");
const witch = copy("Witch", "classes"), w = await W.open(witch), q = x => w.element.querySelector(x);
/** The Magic part's table as read: { Paths: "...", Schools: "...", Spells: "..." } (Starts with | Always | Chooses). */
const magic = () => Object.fromEntries(w.element.querySelectorAll("table.is-st tr").filter(r => ["Paths", "Schools", "Spells"].includes(words(r.querySelector("th")))).map(r => [words(r.querySelector("th")), r.querySelectorAll("td").map(words).join(" | ")]));
const read = magic(), box = (act, v) => q(`[data-action="magicClick"][data-act="${act}"][data-set="paths"][data-value="${v}"]`), more = () => q('[data-action="magicClick"][data-act="step"][data-set="paths"][data-d="1"]'), n = () => words(more()?.parentElement.querySelector(".n"));
check("read: 1 Path to choose, none always", read.Paths === "1 at rank 1 | \u2014 | 1: any Path", read);
await press(q('[data-action="toggleEdit"]'));
const before = [n(), box("always", "veil")?.checked];
await press(more()); const after1 = n(); await press(box("always", "veil") ?? w.element); await settle();
check("in Edit the Paths' number goes from 1 to 2 at the click", before[0] === "1" && after1 === "2" && n() === "2", [before, after1, n()]);
check("and Veil's Always has is ticked at the click, the other Paths' not", before[1] === false && box("always", "veil").checked && w.element.querySelectorAll('[data-act="always"][data-set="paths"]').filter(b => b.checked).length === 1, [before, box("always", "veil")?.checked]);
check("the class has them", witch.system.magic.paths === 2 && [...witch.system.magic.startPaths].join() === "veil", witch.system.magic);
const doneBtn = q('[data-action="toggleEdit"]'), says = words(doneBtn); await press(doneBtn);
check("Done shows 2 Paths, always Veil, and 1 to choose", says === "Done" && magic().Paths === "2 at rank 1 | Veil | 1: any Path", [says, magic()]);

console.log("--- 2. Gap Thrust as text");
const gap = copy("Gap Thrust", "actions"), g = await W.open(gap), c = x => g.element.querySelector(`[data-itemcode] ${x}`);
await press(g.element.querySelector('.tabbtn[data-tab-target="code"], [data-tab-target="code"]')); await settle(60);
const src = () => c(".cv-src"), save = () => c('[data-cv="save"]'), lines = () => src().value.split("\n"), at = re => lines().findIndex(l => re.test(l)), row = re => g.element.querySelectorAll("[data-itemcode] .cv-l")[at(re)];
const put = v => { src().value = v; fire(src(), "input"); };
check("{ } shows the item as text, nothing changed, Save off", !!src() && JSON.parse(src().value).slug === "gap-thrust" && save().disabled && at(/"rollLabel"/) < 0, src()?.value.slice(0, 200));
const offer = g.element.querySelectorAll('[data-itemcode] [data-cv="add"]').find(b => words(b).includes("rollLabel")); await press(offer ?? g.element);
const caret = src().selectionStart; src().setRangeText("Reach"); fire(src(), "input"); await settle();
check("a click on rollLabel in the list writes its line, the caret between its quotes; the word typed goes there", !!offer && lines()[at(/"rollLabel"/)]?.trim().replace(/,$/, "") === '"rollLabel": "Reach"' && caret > 0, [lines().slice(-8), caret]);
const mark = row(/"rollLabel"/);
check("its line is marked in the text, as the lines the sheet has a field for are not", !!mark?.classList.contains("h") && words(mark.querySelector("b")) === '"rollLabel"' && !row(/"slug"/).classList.contains("h"), mark?.outerHTML);
check("Save turns on", !save().disabled, c(".cv-foot")?.outerHTML.slice(0, 400));

console.log("--- 3. saved, then a mistake");
await press(save()); await settle(60);
check("it saved: the Action has the word, and the text has no changes", gap.system.rollLabel === "Reach" && /No changes/.test(words(c(".cv-foot"))) && at(/"rollLabel": "Reach"/) >= 0, [gap.system.rollLabel, words(c(".cv-foot"))]);
put(src().value.replace(/"ap": 1\b/, '"ap": "1"')); await press(g.element.querySelector(".window-header"));
fire(src(), "keydown", { key: "Escape" }); await settle();
const bad = row(/"ap": "1"/), msg = words(c(".cv-msgs"));
check("the line of \"ap\": \"1\" is marked as the error, and only that one", !!bad?.classList.contains("err") && g.element.querySelectorAll("[data-itemcode] .cv-l.err").length === 1, bad?.outerHTML);
check("a message names it and its line", new RegExp(`Line ${at(/"ap": "1"/) + 1}\\b`).test(msg) && /\bap\b/.test(msg), msg);
check("Save is off, and nothing was written", save().disabled && gap.system.versions[0].ap === 1, words(c(".cv-foot")));

console.log("--- 4. Revert; a compendium's class");
await press(c('[data-cv="revert"]'));
check("Revert puts the saved text back", at(/"ap": 1\b/) >= 0 && at(/"ap": "1"/) < 0 && !g.element.querySelector(".cv-l.err") && save().disabled, words(c(".cv-foot")));
const pal = K.item("Paladin", "classes"), p = await W.open(pal, { editable: false });
const code = p.element.querySelector('[data-action="toggleCode"]');
check("on the locked compendium's sheet { } is a link, which Foundry doesn't switch off with the fields", code?.localName === "a" && !code.disabled && words(code) === "{ }", code?.outerHTML);
await press(code ?? p.element);
await settle(80);
const ps = p.element.querySelector("[data-itemcode] .cv-src");
check("the Paladin's text can be read", !!ps && JSON.parse(ps.value).levels?.length > 0, p.element.querySelector("[data-itemcode]")?.innerHTML.slice(0, 200));
check("and not changed: a read-only field, with no Save, Revert or list to add", ps?.hasAttribute("readonly") && !p.element.querySelector('[data-itemcode] [data-cv="save"], [data-itemcode] [data-cv="revert"], [data-itemcode] [data-cv="add"]'), p.element.querySelector("[data-itemcode] .cv-side")?.innerHTML.slice(0, 300));
needsEyes("the mark and the red line on the screen");
done();
