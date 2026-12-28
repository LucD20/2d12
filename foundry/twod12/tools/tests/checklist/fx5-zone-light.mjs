// foundry/to-test.md, fx5-zone-light (v0.0.750, Rev 2): "Once: a placed Zone and an applied light follow their edits".
// Do: Once, while Kaela (level 1)'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save.
// Expect: The area takes the new row at once (its squares, origin and rounds stay).
// Do: Once, while Aveline (level 1)'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
// Expect: The token's light grows to 3 squares of Bright light.
// The editors are the system's (item-sheet.mjs, fxsheet.mjs, fxapplied.mjs): the Details tab is drawn on a small page and its own buttons are pressed;
// the window around it is not here. Every press saves (there is no Save button).
import { MiniItem, Node_, mapTable, check, stale, needsEyes, done, pause, until, aim, endTurn } from "./_x-c.mjs";
const K = await mapTable();
const FS = await K.mod("fxsheet"), FA = await K.mod("fxapplied"), { TwoD12ItemSheet } = await K.mod("item-sheet");
const kaela = K.actor("Kaela (level 1)"), aveline = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"); K.place(kaela, 5, 5); K.place(aveline, 11, 5); const o = K.place(orc, 12, 5);
await K.startFight([kaela, aveline, orc]);

// ---- an Item's window: its document, its Details tab drawn and wired as the window does it (item-sheet.mjs _onRender)
let opened = null, applied = null;   // applied: the Item that an applied Effect's editor opens on (Foundry's window keeps it as its document)
const proto = TwoD12ItemSheet.prototype;
Object.defineProperty(proto, "document", { configurable: true, get() { return this.doc ?? applied; } }); Object.defineProperty(proto, "item", { configurable: true, get() { return this.document; } });
proto.render = async function () { opened = this; this.page ??= new Node_("div"); this.page.innerHTML = await this._fxTab(); FS.wireFxTab(this, this.page); this.ready = true; return this; };
Item.implementation = class extends MiniItem { constructor(data) { super(data); applied = this; } updateSource(d) { const all = this.toObject(); foundry.utils.mergeObject(all, d); this.name = all.name; this.system._load(all.system); } };
game.items.importFromCompendium = async (pack, id, over) => { const it = new MiniItem({ ...K.item("Burning Ground", "effects").toObject(), ...over, _id: "copyInTheWorld" }); game.items.set(it.id, it); it.sheet = Object.assign(Object.create(proto), { doc: it }); return it; };
const press = async sel => { const b = opened.page.querySelector(sel); if (!b) throw new Error(`the editor has no ${sel}: ${K.text(opened.page.innerHTML).slice(0, 400)}`); await b.click(); await pause(60); };

// ---- the placed Zone (2 AP: burning, no Difficult Terrain)
await K.play(kaela, K.own(kaela, "Burning Ground", "action"), { ap: 2, at: () => { K.mouse(9, 9); K.clickMap(9, 9); } });
const zone = () => { const { region: g, cells, remaining } = K.zones()[0], z = g.flags.twod12.zone; return { cells: cells.join(" "), rounds: remaining, origin: z.originUuid, always: z.inside.filter(r => r.row === "difficultTerrain" && !r.when).length }; };
const price = () => K.ruler(o, [[7, 8], [8, 8], [9, 8]]).cost, was = zone(), free = price();
Hooks.callAll("renderRegionConfig", { document: K.zones()[0].region, close() {} }); await until(() => opened?.ready);
check("a double-click on the Zone (its Region's window) opens its Effect, Burning Ground", opened?.document?.name === "Burning Ground" && /Hazardous Terrain/.test(K.text(opened.page.innerHTML)), opened && K.text(opened.page.innerHTML).slice(0, 300));
await press('[data-fr="addmenu"][data-ws="@rows:zone.inside"]'); await press('[data-fr="addrow"][data-v="difficultTerrain"]'); await until(() => zone().always);
const now = zone(), dear = price();
check("a Difficult Terrain row added: the area on the map has it at once, and the ruler asks the orc 1 more for each of its squares", !was.always && now.always === 1 && free === 2 && dear === 4, [was, now, free, dear]);
check("its squares, its origin and its rounds stay", was.cells === "8,8 8,9 9,8 9,9" && now.cells === was.cells && now.origin === kaela.uuid && now.rounds === 2 && was.rounds === 2, [was, now]);

// ---- the light on a creature
await endTurn(game.combat); aim(aveline, orc);
await K.play(aveline, K.own(aveline, "Smite", "action"), { ap: 3 });
const fx = orc.effects.find(e => e.name === "Afterglow"), light = () => [o.light.bright, o.light.dim].join(), before = light();
opened = null; FA.openApplied(fx); await until(() => opened?.ready);
await press('[data-fr="open"][data-rid="r1"]'); await press('[data-fr="line"][data-ln="p:light"]');
await press('[data-fr="step"][data-f="light.bright"][data-d="1"]'); await until(() => light() !== before);
check("Smite's light on the creature it hit, edited to Bright 3: its token's light is 3 squares of Bright light at once", before === "2,4" && light() === "3,5" && orc.effects.some(e => e.id === fx.id), [before, light()]);
stale("Wrong from the start: Smite's light is Afterglow since v0.0.613: Bright 2 (not 1), on the creature hit (its dock, not Aveline's).");
needsEyes("In Foundry: the double-click on the area, the Effect opened from the dock, and the light on the screen.");
done();
