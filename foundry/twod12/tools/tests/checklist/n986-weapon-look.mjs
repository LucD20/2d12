// foundry/to-test.md, n986-weapon-look (v0.0.986): "The Weapon line, and the weapon's properties on the card".
// Setup: Sylwen (level 1) wields only her Dirk and Durgan (level 1) two weapons, one of them Thrown, both next to the Orc Warrior. Do it in Modern, then look once in Classic.
// 1. Do: Target the orc with Sylwen, open Basic Attack and click each choice on the Weapon line.   Expect: Nothing is rolled. The window stays in its place and the card follows the choice.
// 2. Do: Choose Dirk, thrown and roll.   Expect: The Dirk is thrown and leaves her hand.
// 3. Do: Click the result on the card, then one of the weapon's properties.   Expect: The rules page opens at that property.
// 4. Do: Open Durgan's Basic Attack and click Thrown in the weapon's column.   Expect: Only that column changes, and its Roll button says (thrown).
// How: the real roll window on a small page (_x-a.mjs), opened from the HUD's AP chip and pressed by its own buttons. (The sheet's stamp
// opens the same line: Lucas, v0.1.25.)
import { check, needsEyes, note, done } from "./_kit.mjs";
import { arm } from "./_kit-chain.mjs";
import { world, words, press, settle, target, openWindows, pause } from "./_x-a.mjs";
const W = await world(), { K } = W;
const syl = K.actor("Sylwen (level 1)"), dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior");
K.place(orc, 5, 5); K.place(syl, 4, 5); K.place(dur, 6, 5);
for (const w of syl.itemTypes.weapon) await w.update({ "system.wielded": w.name === "Dirk", "system.hand": "" });
const dirk = K.own(syl, "Dirk", "weapon"), win = () => openWindows("RollWindow")[0], opens = async a => { target(orc); const hud = await W.hud(a); hud.querySelector(`.hb-ln[data-item-id="${K.own(a, "Basic Attack", "action").id}"] .hb-st`).click(); await pause(300); return win(); };
const ways = () => win()?.element.querySelectorAll('[data-act="use"]') ?? [], choose = async n => { ways().find(b => words(b) === n)?.click(); await pause(300); };
const card = () => { const t = words(win()?.element); return { on: ways().filter(b => b.getAttribute("aria-pressed") === "true").map(words).join(), dist: /Distance: (.*?)Target:/.exec(t)?.[1] ?? "", t2: /Tier 2(.*?)avg/.exec(t)?.[1] ?? "", n: openWindows("RollWindow").length, at: `${win()?.position.left},${win()?.position.top}` }; };

console.log("--- 1. the choices");
await opens(syl); win().setPosition({ left: 333, top: 77 });
const said = K.messages.length, names = ways().map(words), seen = [card()];
for (const n of ["Dirk, thrown", "Fists", "Dirk"]) { await choose(n); seen.push(card()); }
check("the Weapon line has the Dirk, the Dirk thrown and the Fists", names.join(" | ") === "Dirk | Dirk, thrown | Fists", names);
check("a click on each rolls nothing: no message, the Dirk still in hand, one window open", K.messages.length === said && dirk.system.wielded && seen.every(x => x.n === 1), [K.messages.length - said, dirk.system.wielded, seen.map(x => x.n)]);
check("the window drawn for each choice opens where the last one stood", seen.slice(1).every(x => x.at === "333,77"), seen.map(x => x.at));
check("the card follows: the choice pressed, its distance and its damage", seen.map(x => x.on).join(" | ") === "Dirk | Dirk, thrown | Fists | Dirk" && seen.map(x => x.dist).join(" | ") === "1 | Thrown 4 / 8 / 12 | 1 | 1" && new Set(seen.slice(0, 3).map(x => x.t2)).size === 3 && seen[3].t2 === seen[0].t2, seen);
{ // the sheet's stamp of the same Action: the same Weapon line, the Fists too, and each choice stays picked
  await win().close(); const sheet = await W.open(syl), id = K.own(syl, "Basic Attack", "action").id;
  const stamp = sheet.element.querySelectorAll('[data-action="useStamp"]').find(b => b.closest("[data-item-id]")?.dataset.itemId === id); target(orc); await press(stamp); await pause(300);
  const from = ways().map(words); await choose("Fists"); const fists = card().on; await choose("Dirk");
  check("from the sheet's stamp too, the Weapon line has the Fists, and a click picks them (Lucas, v0.1.25)", stamp?.dataset.weaponId === dirk.id && from.join() === names.join() && fists === "Fists" && card().on === "Dirk", [stamp?.dataset.weaponId, from, fists, card().on]);
}
console.log("--- 2. thrown");
await choose("Dirk, thrown"); await press(win().element.querySelector('[data-force="2"]'));
win().element.querySelector('.rd-go[data-act="roll"]').click(); await pause(500); await settle();
const msg = K.messages.filter(m => m.getFlag("twod12", "cc")).at(-1);
check("the Dirk is thrown (Ranged, on its card) and leaves her hand", msg?.getFlag("twod12", "action")?.thrown === true && !dirk.system.wielded && dirk.system.dropped, [msg?.getFlag("twod12", "action")?.thrown, dirk.system.wielded, dirk.system.dropped]);

console.log("--- 3. the properties");
const li = await W.chat(msg), panel = () => li.querySelector('[data-cc-panel="r0"]'), props = () => panel()?.querySelectorAll("[data-cc-book]") ?? [];
const shut = panel()?.classList.contains("open"); await press(li.querySelector('.cc-res-hd[data-cc-toggle="r0"]'));
check("a click on the result opens it, and the Dirk's properties are in it, Thrown first", shut === false && panel().classList.contains("open") && props().map(words).join() === "Thrown,Concealable,Light,Melee", props().map(words));
// the book as a Journal (hand-made data: a page for each property's rule, named as the book's headings)
const shown = []; game.journal = [{ pages: ["Hands", "Properties", "Concealable", "Light (property)", "Thrown"].map((name, i) => ({ id: `p${i}`, name })), sheet: { render: (f, o) => shown.push(o.pageId) } }];
for (const p of props()) await press(p);
check("each property opens the rules page of its rule (hand-made data: the Journal)", shown.join() === "p4,p2,p3,p1", shown);
game.journal = []; await press(props()[0]);
check("with no book in the world, a window names the rule and its chapter", /Thrown is a rule of the book \(Chapter 15\)/.test(words(openWindows("PickWindow")[0]?.element)), openWindows().map(w => words(w.element).slice(0, 200)));
for (const w of openWindows("PickWindow")) await w.close();

console.log("--- 4. two weapons");
const { weapon: off } = await arm(K, dur, "Dirk", "off"); for (const w of dur.itemTypes.weapon) note(`Durgan: ${w.name}, held ${w.system.wielded}`);
await opens(dur);
const cols = () => win()?.inp.dual?.weapons.map(w => ({ name: w.name, thrown: !!w.thrown, text: `${w.mode} ${w.dist} ${JSON.stringify(w.tiers)}` })) ?? [], rolls = () => (win()?.element.querySelectorAll('.rd-go[data-act="roll"]') ?? []).map(words);
const a0 = cols(), r0 = rolls(), n0 = K.messages.length;
win().element.querySelectorAll(`[data-act="thr"][data-id="${off?.id}"]`).find(b => b.dataset.t === "throw")?.click(); await pause(300);
const a1 = cols(), r1 = rolls();
check("Thrown changes the Dirk's column", a0.length === 2 && a0[1].name === "Dirk" && !a0[1].thrown && a1[1]?.thrown && a1[1].text !== a0[1].text, [a0, a1]);
check("and only that one; nothing is rolled", a1[0]?.name === "Arming Sword" && a1[0].text === a0[0].text && K.messages.length === n0 && dur.items.get(off.id).system.wielded, [a0[0], a1[0]]);
check("its Roll button says (thrown), the other's stays", /^Roll · Dirk\b(?!.*thrown)/.test(r0[1]) && /^Roll · Dirk \(thrown\)/.test(r1[1]) && r1[0] === r0[0], [r0, r1]);
await win()?.close();
needsEyes("the window doesn't jump on the screen; the same once in Classic");
done();
