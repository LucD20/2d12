// foundry/to-test.md, fx11-worn-clock (v0.1.5): "Worn gear, and rounds by the clock".
// Setup: No combat running. Make a world item, a piece of gear named Home Boots, and drop it on Tobin (level 1). Open the one on his sheet.
// 1. Do: Set "Gives its rules while" to Worn. On its Effects tab add a rule: Speed, 1, an increase.   Expect: The Inventory's Gear line has a button that says Carried. His Speed hasn't changed.
// 2. Do: Press the button and choose Wear it.   Expect: It says Worn, and his Speed is 1 higher.
// 3. Do: Change it to Held and hold it, then look at the hands in his Inventory.   Expect: The rule still counts. The hand tiles don't show the boots (a known gap).
// 4. Do: Give an Orc Warrior Blinded for 2 rounds, then move the game's clock 10 seconds.   Expect: Its time shows 1 round left. 10 seconds more end it.
// How: the real sheets on a small page (_x-a.mjs): the gear dropped, its fields, buttons and menu pressed; the clock moved by the system's World Clock.
import { check, stale, done } from "./_kit.mjs";
import { world, words, press, settle, type, pause, dropOn } from "./_x-a.mjs";
const W = await world(), { K } = W;
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"); K.place(tob, 0, 0); K.place(orc, 5, 0);
const item = new K.MiniItem({ name: "Home Boots", type: "gear", img: "icons/svg/item-bag.svg", system: {} }); item.prepare(); game.items.set(item.id, item);
const sheet = await W.open(tob); await dropOn(sheet.element.querySelector('.tab[data-tab="items"]'), item);
const boots = K.own(tob, "Home Boots", "gear"), gear = await W.open(boots);
await press(sheet.element.querySelector('.tabbtn[data-tab-target="items"]'));
const inv = () => sheet.element.querySelector('.tab[data-tab="items"]'), where = () => inv().querySelector(`.inv-row[data-item-id="${boots.id}"] [data-action="whereMenu"]`);
/** His Speed: the number his sheet prints, and the one he moves by. */
const speed = () => [Number(/Speed (\d+)|Speed(\d+)/.exec(words(sheet.element.querySelector(".window-content")))?.slice(1).find(Boolean)), tob.system.moveSpeed].join("/");
const choose = async label => { where()?.click(); await pause(60); const b = sheet.element.querySelectorAll(".inv-menu button").find(x => words(x) === label); const said = words(sheet.element.querySelector(".inv-menu")); await press(b ?? inv()); await settle(60); return b ? said : `no "${label}" in: ${said}`; };
const field = (x, v) => type(gear.element.querySelector(x), v), tab = x => gear.element.querySelector(`.fr-tab ${x}`);

stale("wrong from the start: an item's sheet has no Effects tab; the rules are on its Details tab");
console.log("--- 1. Worn, and a rule");
const s0 = speed();
await press(gear.element.querySelector('.tabbtn[data-tab-target="details"]')); await field('[name="system.use"]', "worn");
await press(tab('[data-fr="newrule"]')); await press(tab('[data-fr="newtype"][data-v="stats"]')); await press(tab('[data-ln="p:stat"]')); await press(tab('[data-f="stat"][data-v="speed"]')); await settle(60);
const r = boots.system.rules[0];
// Speed is picked; the amount 1 and "an increase" are what a new rule gets by itself
check("the boots on his sheet have the use Worn and the rule Speed +1", boots.system.use === "worn" && boots.system.rules.length === 1 && r.stat === "speed" && Number(r.amount) === 1 && r.countsAs === "bonus", [boots.system.use, boots.system.rules]);
check("the Inventory's Gear line has a button that says Carried", words(where()) === "Carried", words(inv()).slice(-200));
check("carried, his Speed hasn't changed", s0 === "5/5" && speed() === s0, [s0, speed()]);

console.log("--- 2. worn");
const m2 = await choose("Wear it");
check("its menu has Wear it; pressed, the button says Worn", words(where()) === "Worn" && boots.system.inUse === true, [m2, words(where())]);
check("worn, his Speed is 1 higher", speed() === "6/6", speed());

console.log("--- 3. held");
await field('[name="system.use"]', "held"); await settle(60);
const between = `${words(where())} ${speed()}`, m3 = words(where()) === "Held" ? "already held" : await choose("Hold it");
check("changed to Held and held, the button says Held and the rule still counts", words(where()) === "Held" && speed() === "6/6", [between, m3, words(where()), speed()]);
const hud = await W.hud(tob), tiles = hud.querySelectorAll('[data-hud="hands"]').map(b => b.getAttribute("aria-label").split(". Click")[0]);
check("the HUD's two hand tiles show the Dirk and a free hand, not the boots (the known gap)", tiles.join(" | ") === "Main hand: Dirk | Off hand: Free (Fists)", tiles);
if (!sheet.element.querySelector("[data-hand-tile]")) stale("wrong from the start: the Inventory has no hand tiles (they left the sheet in v0.0.443; each weapon has a Where button instead): the two tiles are the HUD's");
await choose("Put it away");
check("put away, his Speed is as before", speed() === "5/5" && words(where()) === "Carried", [speed(), words(where())]);
const m4 = await choose("Hold it");
check("its menu has Hold it; pressed, the button says Held and the rule counts again", words(where()) === "Held" && boots.system.inUse === true && speed() === "6/6", [m4, words(where()), speed()]);

console.log("--- 4. rounds by the clock");
const [blind] = await K.give(orc, "Blinded", { rounds: 2 }), os = await W.open(orc), { moveClock } = await K.mod("clock");
const line = () => words(os.element.querySelector(`[data-effect-id="${blind?.id}"]`)), here = () => orc.effects.some(e => e.id === blind?.id), t0 = game.time.worldTime;
check("the Orc is Blinded, 2 rounds", /Blinded/.test(line()) && /2 rounds/.test(line()) && !game.combat, line());
await moveClock(10); await settle(80);
check("10 seconds later its time shows 1 round left", game.time.worldTime === t0 + 10 && here() && /\b1 round\b/.test(line()), [game.time.worldTime - t0, line()]);
await moveClock(10); await settle(80);
check("10 seconds more end it", !here() && !orc.statuses.has("blinded"), [here(), line()]);
done();
