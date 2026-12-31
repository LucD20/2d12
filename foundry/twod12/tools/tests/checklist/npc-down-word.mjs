// foundry/tested-by-code.md, npc-down-word (v0.1.81): an NPC at 0 dies or falls Unconscious (book, Chapter 4, NPCs Going Down): the HUD, the sheet and the token say the same word, never Dying or Shattered.
// Setup: An Orc Warrior in a fight, selected.
// Do: Kill it with Vigor damage, heal it, then kill it with Resolve damage. Expect: The HUD, the sheet and the token say Dead both times.
// Do: Fill another's Health Pool with as much Lethal as Nonlethal damage. Expect: A window asks. Until it is answered all three say "Dead or Unconscious", then what the GM chose.
// Do: With "Bloodied, Strained and Down" off, fill a third one's Health Pool, then switch it on. Expect: It is Dead, on its token and in the turns too. One that sleeps with health left
//     stays as it was. Nothing is asked, marked or posted for a creature that isn't on the map.
// The ribbon is the one healthbar.mjs draws on the token; the sheet's word is downState's, which pcsheet.mjs prints as it is (its box: live-tests/recipes-g.mjs, conditions-by-hand).
import { check, done } from "./_kit.mjs";
import { switches } from "./_x-g.mjs";
const B = await switches(), { K, $, $$, text } = B, F = "twod12", D = await K.mod("damage"), SM = await K.mod("sheetmodel");
const ave = K.actor("Aveline (level 1)"); K.place(ave, 8, 9);
const orc = (name, x) => { const a = K.actor("Orc Warrior", { name }); if (x) K.place(a, x, 9); return a; };
const one = orc("Orc One", 9), two = orc("Orc Two", 12), three = orc("Orc Three", 14), asleep = orc("Orc Asleep", 16), tie = orc("Orc Tie", 18), four = orc("Orc Four", 20);
const fight = await B.fight([[ave, 20], [one, 10], [two, 9], [three, 8], [asleep, 7], [tie, 6], [four, 5]]);
foundry.canvas.containers.PreciseText = PIXI.Text;   // Foundry's text object: the page's stand-in for one
const ribbon = a => { const t = a.token.object; Hooks.callAll("refreshToken", t); return B.words(B.onToken(a)).map(w => w.text).join(); };
const says = async a => ({ hud: await B.tagOf(a), sheet: SM.downState(a.system, a.statuses, true).state ?? "", token: ribbon(a) }), all = (o, w) => Object.values(o).every(x => x === w);
const deal = async (a, v, r, vn = 0) => { await D.applyToActor(a, { B: { l: v, n: vn }, M: { l: r, n: 0 } }, { announce: false }); await B.pause(250); };
const asks = () => $$(".application.pickwin").filter(w => /: Down$/.test(text($(".window-title", w)))), skull = a => !!B.comb(fight, a).isDefeated, pool = one.system.pool, half = Math.ceil(pool / 2);

// ---- the words, with the switch on
await deal(one, pool + 2, 0); const a = await says(one);
check("killed by Vigor damage: the HUD, the sheet and the token say Dead", one.statuses.has("dead") && all(a, "Dead"), a);
await one.update({ "system.damage.bodyLethal": 0, "system.damage.mindLethal": 0 }); await B.pause(250); const up = await says(one);
check("healed: none of them says a word", !one.statuses.has("dead") && all(up, ""), up);
await deal(one, 0, pool + 2); const b = await says(one);
check("killed by Resolve damage: Dead, never Shattered", one.statuses.has("dead") && one.system.dominant === "Mind" && all(b, "Dead"), b);
await deal(two, half, 0, half); const c = await says(two);
check("as much Lethal as Nonlethal: one window asks, and until then all three say \"Dead or Unconscious\"", asks().length === 1 && /Orc Two/.test(text(asks()[0])) && all(c, "Dead or Unconscious"), { windows: asks().length, ...c });
await B.press($('[data-k="unconscious"]', asks()[0])); await B.pause(300); const d = await says(two);
check("the GM's answer is the word", two.statuses.has("unconscious") && !asks().length && all(d, "Unconscious"), d);

// ---- the switch off, then on
await game.settings.set(F, "autoStates", false); await asleep.toggleStatusEffect("unconscious", { active: true });
await deal(asleep, 1, 0); await deal(three, pool + 2, 0); await deal(four, pool + 2, 0); await deal(tie, half, 0, half); await four.toggleStatusEffect("dead", { active: true }); await B.pause(200);
const n3 = await says(three), n4 = await says(four);
check("off: nothing marks one at 0", !three.statuses.has("dead") && !three.system.atZero && all(n3, "") && !skull(three) && !asks().length, n3);
check("off: marked Dead by hand, all three say Dead", all(n4, "Dead"), n4);
const world = orc("Orc In The Sidebar"), worldTie = orc("Orc Tie In The Sidebar"); await deal(world, 5, 0, pool); await deal(worldTie, half, 0, half);
const told = K.messages.length, sleepy = [...asleep.statuses].sort().join();
game.user.isActiveGM = false; await game.settings.set(F, "autoStates", true); await B.pause(300);
check("on again, on a page that isn't the active GM's: it writes nothing", !three.statuses.has("dead") && !asks().length, [...three.statuses]);
game.user.isActiveGM = true; await game.settings.set(F, "autoStates", false); await game.settings.set(F, "autoStates", true); await B.pause(400); const on = await says(three);
check("on again: the one at 0 is Dead, and out of the turns", three.statuses.has("dead") && all(on, "Dead") && skull(three), on);
check("one that sleeps with health left stays as it was", [...asleep.statuses].sort().join() === sleepy && asleep.statuses.has("unconscious") && !asleep.system.atZero && !skull(asleep), [...asleep.statuses]);
check("equal damage on the map: one window asks, for that one", asks().length === 1 && /^Orc Tie: Down/.test(text(asks()[0])), asks().map(text));
check("the ones that aren't on the map: not marked, nothing asked", !["dead", "unconscious"].some(k => world.statuses.has(k) || worldTie.statuses.has(k)), [[...world.statuses], [...worldTie.statuses]]);
check("nothing was posted in the chat", K.messages.length === told, K.messages.slice(told).map(m => String(m.content).slice(0, 120)));
if (asks()[0]) await B.press($("[data-cancel]", asks()[0]));
done();
