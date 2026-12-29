// foundry/to-test.md, w949-sylwen-looks (v0.0.949): "What code can't see: Cuir Bouilli's Evade, the Weapon line's width".
// 1. Do: When Sylwen (level 1), in the Cuir Bouilli, evades next to Difficult Terrain.   Expect: The drawn area, the ruler and the Evade's bar agree, and the next drag is refused when too few squares are left.
// 2. Do: With a Dirk and the Recurve Bow in hand, look at the HUD's Basic Attack line.   Expect: The Distance is the part cut, and the Action's name is whole.
// How: the Evade used from the real roll window; the squares move.mjs draws on the map's layer, the cost function it gives Foundry's ruler, its bar's words and
// its own preMoveToken hook, each asked apart. (The compendium's Sylwen wears a Buff Coat: the test puts the Cuir Bouilli on her.)
import { check, needsEyes, note, done, src } from "./_kit.mjs";
import { fight } from "./_b-table.mjs";
import { world, words, press, openWindows, pause, settle } from "./_x-a.mjs";
const W = await world(), { K } = W;
const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"); K.place(syl, 5, 5); K.place(orc, 15, 15);
const coat = syl.itemTypes.armor.map(a => a.name).join();
if (coat !== "Cuir Bouilli") note(`wrong from the start: Sylwen (level 1) wears a ${coat}, not the Cuir Bouilli (tools/content.mjs, her entry): it has to be dropped on her and worn first`);
await (await K.mod("grants")).handleDrop(syl, K.item("Cuir Bouilli")); for (const a of syl.itemTypes.armor) await a.update({ "system.worn": a.name === "Cuir Bouilli" });
// rubble on the two squares east of her: a Foundry region with Difficult Terrain (hand-made data)
const inside = p => [6, 7].includes(Math.floor(p.x / 100)) && Math.floor(p.y / 100) === 5, reg = { id: "r1", name: "Rubble", uuid: "Scene.kitScene.Region.r1", behaviors: [{ type: "difficultTerrain", disabled: false }], testPoint: inside, getFlag() {}, flags: {}, toObject: () => ({}) };
reg.document = reg; K.scene.regions.set(reg.id, reg);
const c = await fight(K, [syl, orc], { hooks: true }); await W.hud(syl);

console.log("--- 1. the Evade");
const use = (await K.mod("actions")).useAction(syl, K.own(syl, "Evade", "action")); await pause(300);
const win = openWindows("RollWindow")[0]; await press(win.element.querySelector('[data-act="ver"][data-ap="2"]')); win.element.querySelector('.rd-go[data-act="roll"]').click(); await pause(500); await settle();
/** The squares drawn on the floor's layer (the area it can stop in), "col,row". */
const drawn = () => { const g = canvas.interface.children.filter(x => x.calls?.some(z => z[0] === "drawRect")).at(-1); return new Set((g?.calls ?? []).filter(z => z[0] === "drawRect").map(z => `${Math.floor(z[1] / 100)},${Math.floor(z[2] / 100)}`)); };
/** What Foundry's ruler asks: the walk's cost function, over the squares from the token to there. */
const ruler = (col, row) => canvas.grid.measurePath([{ x: syl.token.x, y: syl.token.y }, { x: col * 100, y: row * 100 }], { cost: CONFIG.Token.movement.actions.walk.getCostFunction(syl.token.object, {}) }).cost;
const bar = () => document.querySelectorAll(".twod12-linebar").map(words).find(t => /^Evade/.test(t)) ?? "", left = () => Number(/(\d+) squares? left/.exec(bar())?.[1] ?? NaN);
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]], line = () => DIR.flatMap(([a, b]) => [1, 2, 3, 4].map(n => { const x = syl.token.col + a * n, y = syl.token.row + b * n; return { at: `${x},${y}`, cost: ruler(x, y), in: drawn().has(`${x},${y}`) }; }));
const off = () => line().filter(q => q.in !== (q.cost <= left())), refused = async (x, y) => { const n = K.notes.length, at = `${syl.token.col},${syl.token.row}`, ok = await W.drag(syl.token, x, y); return ok === false && at === `${syl.token.col},${syl.token.row}` ? K.notes.slice(n).map(z => z.text).join(" ") : ""; };
check("the Evade of 2 AP (half her Speed of 6): the bar says 3 squares left", left() === 3, bar());
check("the ruler takes the first square of rubble as 1 and the second as 2 more", ruler(6, 5) === 1 && ruler(7, 5) === 3 && ruler(3, 5) === 2, [ruler(6, 5), ruler(7, 5), ruler(3, 5)]);
check("on open ground the drawn area holds what the ruler prices at 3 or less, and no more", !off().some(q => q.at !== "8,5"), off());
check("through the rubble too: the square past it, 4 by the ruler, is not in the drawn area", ruler(8, 5) === 4 && !drawn().has("8,5"), off());
{ const R = await K.mod("moverules"), m = { evading: true, first: true, firstFree: true }; check("Darkness she can't see in stays out of the drawn area, as the drag refuses it; rubble doesn't", R.enterCostOf(m, { dark: true }) === Infinity && R.enterCostOf(m, { region: true }) === 0, [R.enterCostOf(m, { dark: true }), R.enterCostOf(m, { region: true })]); }
const flag = () => c.combatant.getFlag("twod12", "ignoreTerrain"), far = await refused(8, 5);
check("a drag refused for being too far keeps the free square (Lucas, v0.1.25): the ruler still takes the first rubble as 1", /Evade has 3 squares left/.test(far) && flag() === "dt1" && ruler(6, 5) === 1, [far, flag(), ruler(6, 5)]);
const went = await W.drag(syl.token, 6, 5);
check("dragged into the rubble: the bar takes 1, as the ruler said", went && syl.token.col === 6 && left() === 2, [went, syl.token.col, bar()]);
check("the area drawn again, its free square used, agrees with the ruler and the bar", drawn().has("7,5") && !drawn().has("8,5") && !off().length, [left(), off()]);
const again = await W.drag(syl.token, 6, 4), price = ruler(7, 5), second = await refused(7, 5);
check("the next drag into the rubble, 2 by the ruler with 1 left, is refused; she stays", again && price === 2 && left() === 1 && !drawn().has("7,5") && /Evade has 1 square left/.test(second), [again, price, second, syl.token.col, syl.token.row, bar()]);
await use;
needsEyes("the three on the live map (the area's place, the ruler's label)");

console.log("--- 2. the Basic Attack line");
for (const w of syl.itemTypes.weapon) await w.update({ "system.wielded": ["Dirk", "Recurve Bow"].includes(w.name), "system.hand": w.name === "Recurve Bow" ? "off" : "" });
const hud = await W.hud(syl), ln = hud.querySelector(`.hb-ln[data-item-id="${K.own(syl, "Basic Attack", "action").id}"]`);
check("the line writes the name whole, and the two weapons' distances in their own part", words(ln?.querySelector("b")) === "Basic Attack" && words(ln.querySelector(".h3-dist")) === "[V]1 sq. · thrown 4 / 8 / 12 · 6 / 12 / 18 sq." && !ln.querySelector(".h3-dist").contains(ln.querySelector("b")), ln?.outerHTML.slice(0, 500));
// v0.1.25 (the first live run: a HUD 700 px wide gave the Actions 48 px, so the Distance had none): the width the HUD's columns leave the Actions
const css = src("styles/hud.css"), sides = /\.h3-wrap \{[\s\S]*?grid-template-columns: (.+?\)) minmax\(0, 1fr\) (.+?\)) 70px;/.exec(css).slice(1), side = (s, w) => { const c = /^clamp\((\d+)px, ([\d.]+)%, (\d+)px\)$/.exec(s), m = /^minmax\((\d+)px, (\d+)px\)$/.exec(s); return c ? Math.min(Number(c[3]), Math.max(Number(c[1]), (w * c[2]) / 100)) : Number(m[2]); };
const room = w => Math.round(w - 2 - 70 - side(sides[0], w - 2) - side(sides[1], w - 2) - 22);   // 2: the borders; 70: the hotbar; 22: the Actions' own padding
check("a HUD 700 px wide leaves the Actions a whole column (115 px, and 30 more for the Distance)", room(700) >= 145, room(700));
check("from about 900 px the two sides are as wide as before", [900, 1500].every(w => Math.abs(room(w) - (w - 2 - 70 - 260 - 298 - 22)) <= 1), [room(900), room(1500)]);
needsEyes("which part the narrow line cuts");
done();
