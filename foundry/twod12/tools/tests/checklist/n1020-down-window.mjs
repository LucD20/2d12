// foundry/to-test.md, n1020-down-window (v0.1.7): "The Down window".
// Setup: Durgan in a fight, his damage 1 under his Health Pool.
// Do: Deal him 3 damage and wait for the Dying Table's dice. Expect: The Down window opens after the dice stop, with the Table's result at the top and two columns.
// Do: Click ×, then press Escape. Expect: The window stays.
// Do: Click Keep fighting. Expect: It closes, and Durgan is Desperate and Slowed.
// The damage card, the rules of going Down (down.mjs) and the real window. Dice So Nice is a stand-in that says when its dice have stopped.
// Lethal damage makes a creature Dying, not Desperate (the book, Chapter 4, Going Down): Desperate has its own window, after a Nonlethal hit, with no
// Table. Both are tried here.
import { check, needsEyes, stale, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B, F = "twod12";
const dur = K.actor("Durgan (level 1)"), ave = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior");
K.place(dur, 5, 5); K.place(ave, 5, 8); K.place(orc, 6, 5);
await B.fight([[orc, 20], [dur, 15], [ave, 10]]);
const D = await K.mod("damage"), win = () => $(".application.pw-down"), button = k => $(`[data-k="${k}"]`, win());
const slowed = a => a.effects.filter(e => e.statuses.has("slowed")).map(e => [e.name, e.getFlag(F, "value")]);
await dur.update({ "system.damage.bodyLethal": dur.system.pool - 1 });
check("the Setup: 1 under the Health Pool, and he isn't Down", dur.system.totalDamage === dur.system.pool - 1 && !dur.system.atZero);

// ---- 1: 3 damage; the Table's dice are still rolling until stop()
const rolling = []; game.dice3d = { isEnabled: () => true, showForRoll: async () => true, waitFor3DAnimationByMessageID: id => new Promise(r => rolling.push({ id, stop: r })) };
B.faces.push(9, 6);
const h = D.applyToActor(dur, { B: { l: 3, n: 0 }, M: { l: 0, n: 0 } }, { announce: false });
const table = await B.until(() => K.messages.find(m => /Dying Table/.test(m.content))); await B.until(() => rolling.some(r => r.id === table?.id)); await B.pause(250);
check("the Dying Table is rolled, and while its dice roll there is no window", !!table && rolling.some(r => r.id === table.id) && !win(), { table: !!table, rolling: rolling.length, win: !!win() });
for (const r of rolling) r.stop();
await B.until(win); delete game.dice3d;
const band = /Durgan[^:]*: ([^<]+)/.exec(table?.content ?? "")?.[1]?.trim(), total = table?.rolls?.[0]?.total ?? /= <b>(-?\d+)<\/b>/.exec(table?.content ?? "")?.[1];
check("it opens once they stop", !!win() && /Durgan/.test(text(win())), text(win()));
check("the Table's result is its first line, as the chat's card says it", !!band && text($(".kf-body", win())).startsWith(`You rolled ${total} on the Dying Table: ${band}.`), { band, total, line: text($(".kf-q", win())) });
check("two columns: Fighting and Unconscious", $$(".kf-r.h span", win()).map(text).filter(Boolean).join() === "Fighting,Unconscious" && $$(".kf-r", win()).slice(1).every(r => r.children.length === 3 || (r.children.length === 2 && $(".both", r))), $$(".kf-r", win()).map(r => [...r.children].map(text)));
check("each has its answer under it: Keep fighting, Collapse", $$(".kf-foot button", win()).map(text).join() === "Keep fighting,Collapse", $$(".kf-foot button", win()).map(text));

// ---- 2: the title bar's close, Escape in the window, and Foundry's own Escape (it asks every open window to close)
stale("\"Click ×\": wrong from the start; the window shows none (items-dialogs.css .pw-must hides it, since v0.1.7).");
const w = win(), closing = $('.window-header [data-action="close"]', w); await B.press(closing); await B.pause(30);
check("the title bar's close does nothing", !!closing && win() === w);
$('[data-k="fight"]', w).focus(); const esc = B.key("Escape"); await B.pause(30);
check("Escape does nothing, and goes no further than the window", win() === w && esc.defaultPrevented && esc.stopped);
for (const a of [...foundry.applications.instances.values()]) if (a.element === w) await a.close(); await B.pause(30);
check("asked to close, as Foundry's own Escape does, it stays too", win() === w && !dur.getFlag(F, "downChoice"));

// ---- 3
await B.press(button("fight")); await h; await B.pause(150);
check("Keep fighting closes it", !win());
stale("\"Desperate and Slowed\": wrong from the start; Lethal damage makes him Dying (and Slowed 1); Desperate comes after a Nonlethal hit, whose window shows no Table.");
check("he fights on: Dying, not Unconscious", dur.statuses.has("dying") && !dur.statuses.has("unconscious") && !dur.statuses.has("desperate") && dur.getFlag(F, "downChoice") === "fighting", [...dur.statuses]);
check("and Slowed 1", slowed(dur).length === 1 && slowed(dur)[0][1] === 1 && dur.statuses.has("slowed"), slowed(dur));
// the same with Nonlethal damage: the window of Desperate
await ave.update({ "system.damage.bodyLethal": ave.system.pool - 1 });
const n = K.messages.length, h2 = D.applyToActor(ave, { B: { l: 0, n: 3 }, M: { l: 0, n: 0 } }, { announce: false }); await B.until(win);
check("a Nonlethal hit: its window has Desperate and Unconscious, and no Table is rolled", $$(".kf-r.h span", win()).map(text).filter(Boolean).join() === "Desperate,Unconscious" && !K.messages.slice(n).some(m => /Table/.test(m.content)), text(win()));
await B.press($(".kf-foot button", win())); await h2; await B.pause(150);
check("its Keep fighting leaves her Desperate and Slowed 1", !win() && ave.statuses.has("desperate") && !ave.statuses.has("dying") && slowed(ave)[0]?.[1] === 1, [[...ave.statuses], slowed(ave)]);
needsEyes("The window on the real screen after real dice, in Modern and in Classic.");
done();
