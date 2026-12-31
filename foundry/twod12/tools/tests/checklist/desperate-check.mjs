// foundry/tested-by-code.md, desperate-check (v0.1.62; book, Chapter 4, Going Down and Desperate): Nonlethal damage at the full Grit.
// Setup: Durgan in a fight, his Health but a little gone to Lethal damage.
// Do: Take him Down with Nonlethal damage under his full Grit, keep fighting, end his turn. Expect: Desperate, and no Check.
// Do: Bring the Nonlethal damage to his full Grit. Expect: The window asks again; keep fighting asks for no Check.
// Do: End his turn. Expect: A Body Check; on a Tier 2 he may fall; on a Tier 1 he is Unconscious.
// Do: Deal Lethal damage to a Desperate creature at its full Grit. Expect: Dying, no longer Desperate.
import { check, needsEyes, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
const dur = K.actor("Durgan (level 1)"), ave = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior");
K.place(dur, 5, 5); K.place(ave, 5, 8); K.place(orc, 6, 5);
await B.fight([[orc, 20], [dur, 15], [ave, 10]]);
const D = await K.mod("damage"), W = await K.mod("down"), win = () => $(".application.pw-down"), button = k => $(`[data-k="${k}"]`, win());
const checks = from => K.messages.slice(from).filter(m => /Check \(Desperate/.test(m.content)).length, hit = (a, l, n) => D.applyToActor(a, { B: { l, n }, M: { l: 0, n: 0 } }, { announce: false });
const grit = dur.system.grit, pool = dur.system.pool;

// ---- under the full Grit
await dur.update({ "system.damage.bodyLethal": pool - (grit - 6) });
let n = K.messages.length, h = hit(dur, 0, grit - 6); await B.until(win);
check("Down under the full Grit: the window says where the Checks begin", text(win()).includes(`At ${grit}, your full Grit (now ${grit - 6})`) && /No Check/.test(text(win())), text(win()));
await B.press(button("desperate")); await h; await B.pause(100);
await W.endOfTurn(dur, { force: true }); await B.pause(50);
check("Desperate, and no Check at the end of the turn", dur.statuses.has("desperate") && !checks(n) && !win(), [[...dur.statuses], checks(n)]);

// ---- it reaches the full Grit
n = K.messages.length; h = hit(dur, 0, 6); await B.until(win);
check("at the full Grit the window asks again, with the Check in it", text(win()).includes(`(${grit}) reached your full Grit (${grit})`) && /Body Check/.test(text(win())) && !checks(n), text(win()));
await B.press(button("desperate")); await h; await B.pause(100);
check("keep fighting: Desperate, and that damage asked for no Check", dur.statuses.has("desperate") && !dur.statuses.has("unconscious") && !checks(n));

// ---- the end of the turn, then more Nonlethal damage: Tier 2, then Tier 1
B.faces.push(9, 6); n = K.messages.length; h = W.endOfTurn(dur, { force: true }); await B.until(win);
check("the end of the turn: one Body Check; on a Tier 2 he stays up and may fall", checks(n) === 1 && /Tier 2\. No effect/.test(text(win())), text(win()));
await B.press(button("desperate")); await h; await B.pause(100);
check("he stays up", dur.statuses.has("desperate") && !dur.statuses.has("unconscious"));
B.faces.push(1, 2); n = K.messages.length; h = hit(dur, 0, 2); await h; await B.pause(150);
check("more Nonlethal damage: a Check at once; a Tier 1 is Unconscious, no longer Desperate, with no window and no Table", checks(n) === 1 && dur.statuses.has("unconscious") && !dur.statuses.has("desperate") && !win() && !K.messages.slice(n).some(m => /Dying Table|Shattered Table/.test(m.content)), [[...dur.statuses], checks(n)]);

// ---- a Lethal blow takes her Down with the Nonlethal damage at her full Grit: the choice, not Dying; then a Lethal hit
await ave.update({ "system.damage.bodyNonlethal": ave.system.grit, "system.damage.bodyLethal": ave.system.pool - ave.system.grit - 1 });
h = hit(ave, 3, 0); await B.until(win);
check("Down by a Lethal blow, the Nonlethal damage at the full Grit: the same choice", $$(".kf-foot button", win()).map(text).join() === "Keep fighting,Fall Unconscious" && !ave.statuses.has("dying"), text(win()));
await B.press(button("desperate")); await h; await B.pause(100);
n = K.messages.length; h = hit(ave, 4, 0); await B.until(win);
check("Lethal damage while Desperate: Dying, and the Dying Table; no Check to stay up", ave.statuses.has("dying") && !ave.statuses.has("desperate") && K.messages.slice(n).some(m => /Dying Table/.test(m.content)) && !checks(n), [...ave.statuses]);
await B.press(button("fight")); await h;
needsEyes("The windows on the real screen, after real dice.");
done();
