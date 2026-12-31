// foundry/to-test.md, fx12-while-it-holds (v0.1.8): "Actions and lights that follow their rule".
// Setup: A fight with Tobin (level 1) and an Orc Warrior. Make two world items: a Feature named Home Rage and a piece of gear named Home Lantern, "Gives its rules while" on Held.
// 1. Do: On Home Rage add a rule: gives, drop the Action Cinder Stride, "The Action", only when Bloodied. Drop the Feature on Tobin.
//    Expect: The rule says "They have the Action Cinder Stride, while they're Bloodied." Tobin doesn't have the Action.
// 2. Do: Damage Tobin until he is Bloodied.   Expect: Cinder Stride is in the Granted area of his sheet, from Home Rage.
// 3. Do: Heal him.   Expect: It is gone.
// 4. Do: On Home Lantern add a rule: Senses, Token light. Drop it on Tobin and hold it.   Expect: His token sheds light.
// 5. Do: Put the lantern away.   Expect: His token is dark again.
// How: the real sheets on a small page (_x-a.mjs): the rules made with the tab's buttons and a drop, his Vigor changed by a click on its bar, the lantern
// held from its Where menu. The light is the one written on the token's document; the lit squares need the canvas.
import { check, needsEyes, done } from "./_kit.mjs";
import { fight } from "./_b-table.mjs";
import { world, words, press, settle, type, pause, fire, dropOn } from "./_x-a.mjs";
const W = await world(), { K } = W;
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"); K.place(tob, 0, 0); K.place(orc, 5, 0);
await fight(K, [tob, orc], { hooks: true }); await pause(100);
const make = (t, name) => { const it = new K.MiniItem({ name, type: t, img: "icons/svg/aura.svg", system: {} }); it.prepare(); game.items.set(it.id, it); return it; };
const edit = async item => { const s = await W.open(item); await press(s.element.querySelector('.tabbtn[data-tab-target="details"]')); await settle(60); const q = x => s.element.querySelector(`.fr-tab ${x}`); return { s, q, click: async x => { await press(q(x)); await settle(); }, says: () => words(q(".fl-rs p")) }; };
const sheet = await W.open(tob), stride = K.item("Cinder Stride", "actions"), has = () => tob.itemTypes.action.some(i => i.name === "Cinder Stride");

console.log("--- 1. Home Rage");
const rage = make("feature", "Home Rage"), R = await edit(rage);
await R.click('[data-fr="newrule"]'); await R.click('[data-fr="newtype"][data-v="grants"]'); await R.click('[data-ln="p:grant"]');
await dropOn(R.q('[data-fr-drop="effect"]') ?? R.q(".fl-rule"), stride);
await R.click('[data-f="actionAs"][data-v="known"]'); await R.click('[data-fr="addmenu"]:not([data-ws])'); await R.click('[data-fr="addfam"][data-fam="self:bloodied"]');
check("the rule says it", R.says() === "They have the Action Cinder Stride, while they're Bloodied." && !R.s.element.querySelector(".fl-issue"), [R.says(), R.s.element.querySelectorAll(".fl-issue").map(words)]);
await dropOn(sheet.element.querySelector('.tab[data-tab="actions"]'), rage);
check("Tobin has Home Rage and not the Action", !!K.own(tob, "Home Rage", "feature") && !tob.system.bloodied && !has(), [tob.items.map(i => i.name).filter(n => /Rage|Cinder/.test(n)), tob.system.bloodied]);

console.log("--- 2. Bloodied");
const bar = () => { const b = sheet.element.querySelector("twod12-health"); if (!b.querySelector(".hs-hit")) b.innerHTML = '<i class="hs-hit" data-pool="body"></i>'; return b.querySelector(".hs-hit"); };   // drawn only in a browser
for (let i = 0; i < 12 && !tob.system.bloodied; i++) { fire(bar(), "contextmenu", { ctrlKey: true }); await settle(60); }
await settle(150);
const granted = () => sheet.element.querySelectorAll('.tab[data-tab="actions"] .ar').filter(r => /from Home Rage/.test(words(r))), head = r => { let x = r; while (x && !/^Granted/.test(words(x.parentElement))) x = x.parentElement; return !!x; };
check("Bloodied, he has Cinder Stride", tob.system.bloodied && has(), [tob.system.bloodied, tob.itemTypes.action.map(i => i.name).slice(0, 4)]);
check("it is in the Granted area of his sheet, from Home Rage", granted().length === 1 && /Cinder Stride/.test(words(granted()[0])) && head(granted()[0]) && /^Granted/.test(words(sheet.element.querySelector('.tab[data-tab="actions"]'))), words(sheet.element.querySelector('.tab[data-tab="actions"]')).slice(0, 200));

console.log("--- 3. healed");
for (let i = 0; i < 12 && tob.system.bloodied; i++) { fire(bar(), "click", { ctrlKey: true }); await settle(60); }
await settle(150);
check("healed, the Action is gone, from him and from his sheet", !tob.system.bloodied && !has() && !granted().length, [tob.system.bloodied, has(), granted().map(words)]);

console.log("--- 4. Home Lantern");
const lantern = make("gear", "Home Lantern"), L = await edit(lantern);
await type(L.s.element.querySelector('[name="system.use"]'), "held"); await L.click('[data-fr="newrule"]'); await L.click('[data-fr="newtype"][data-v="senses"]'); await L.click('[data-fr="addmenu"]:not([data-ws])'); await L.click('[data-fr="addpart"][data-part="light"]');
await dropOn(sheet.element.querySelector('.tab[data-tab="items"]'), lantern);
const mine = K.own(tob, "Home Lantern", "gear"), lit = () => { const l = tob.token.light ?? {}; return `${l.bright ?? 0}/${l.dim ?? 0}`; };
await press(sheet.element.querySelector('.tabbtn[data-tab-target="items"]'));
const where = () => sheet.element.querySelector(`.inv-row[data-item-id="${mine?.id}"] [data-action="whereMenu"]`), choose = async label => { where()?.click(); await pause(80); await press(sheet.element.querySelectorAll(".inv-menu button").find(x => words(x) === label) ?? sheet.element); await settle(150); };
check("carried, it sheds nothing", mine?.system.use === "held" && words(where()) === "Carried" && lit() === "0/0", [mine?.system.use, words(where()), lit()]);
await choose("Hold it");
check("held, his token sheds light: Bright 1, Dim 2 more, as its rule says", words(where()) === "Held" && lit() === "1/3" && /Bright light in a 1 Emanation and Dim light 2 squares further/.test(L.says()), [words(where()), tob.token.light, L.says()]);

console.log("--- 5. put away");
await choose("Put it away");
check("put away, his token is dark again", words(where()) === "Carried" && lit() === "0/0", [words(where()), tob.token.light]);
needsEyes("the light on the map");
done();
