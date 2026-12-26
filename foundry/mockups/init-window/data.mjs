// The mockup's made-up creatures, in the shape initwindow.mjs creatureOf() gives (the 14 are g7.mjs's), plus what the map needs: x, y in squares
// from the map's corner, size in squares, far (left out when the map is centered), nameHidden (its token shows players no name).
const FX0 = { boons: 0, banes: 0, fav: false, doom: false, favBy: [], doomBy: [], exh: 0, chips: [], sources: [] };
export const ART = { aveline: "pcs/aveline.png", durgan: "pcs/durgan.png", kaela: "pcs/kaela.webp", sylwen: "pcs/sylwen.webp", orc: "npcs/orc-warrior.png", ogre: "npcs/ogre-chieftain.png",
  goblin: "npcs/goblin-sneak.png", wisp: "npcs/grave-wisp.png", guard: "npcs/pyre-guard.png", priest: "npcs/ash-priest.png", wolf: "npcs/wolf.png" };
/** A picture's address: the art folder, or the data URI build.mjs put in standalone.html. */
export const pic = k => globalThis.IW_ART?.[k] ?? `../../twod12/art/${ART[k]}`;
const mk = o => ({ hidden: false, rolled: null, set: {}, pc: false, npc: true, disp: -1, base: o.name.replace(/\s+\d+$/, ""), actorId: o.name.replace(/\s+\d+$/, ""), size: 1, ...o, fx: { ...FX0, ...(o.fx ?? {}) }, img: pic(o.art) });
const pc = o => mk({ pc: true, npc: false, disp: 1, actorId: "", ...o });
const GOB = { body: 1, mind: 0, appeal: 0, instinct: 2 }, WOLF = { body: 2, mind: -1, appeal: 0, instinct: 3 }, ORC = { body: 2, mind: 0, appeal: 0, instinct: 1 };
const many = (base, art, mods, spots, o = {}) => spots.map(([x, y], i) => mk({ id: `${art}${i + 1}`, name: `${base} ${i + 1}`, base, art, mods, x, y, ...o }));
const minions = (base, art, mods, spots) => many(base, art, mods, spots, { role: "minion", minion: `${art}|${base}` });
const AVE = { id: "ave", name: "Aveline", art: "aveline", owner: "Krysta", mods: { body: 1, mind: 2, appeal: 3, instinct: 0 } };
const KAE = { id: "kae", name: "Kaela", art: "kaela", owner: "Dave", mods: { body: 0, mind: 1, appeal: 0, instinct: 3 } };
const DUR = { id: "dur", name: "Durgan", art: "durgan", owner: "Tobin", mods: { body: 3, mind: 0, appeal: 1, instinct: 1 } };
const OGR = { id: "ogr", name: "Ogre Chieftain", art: "ogre", role: "elite", size: 2, mods: { body: 4, mind: 0, appeal: 1, instinct: 1 } };

export const SCENES = {
  5: () => [
    pc({ ...AVE, x: 11, y: 9 }), pc({ ...KAE, x: 9, y: 11 }), pc({ ...DUR, x: 12, y: 11 }),
    ...many("Orc Warrior", "orc", ORC, [[15, 8], [16, 11]], { role: "standard" })
  ],
  14: () => [
    pc({ ...AVE, x: 11, y: 8, set: { boons: 1 } }), pc({ ...KAE, x: 9, y: 11, set: { fav: true, who: "gm" } }),
    pc({ ...DUR, x: 12, y: 10, rolled: 17, rolledAttr: "instinct", rolledBy: "Tobin" }),
    mk({ id: "grd", name: "Town Guard", art: "guard", ally: true, disp: 1, x: 9, y: 7, mods: { body: 2, mind: 0, appeal: 1, instinct: 1 }, dying: "Dying", set: { last: true } }),
    mk({ id: "orc", name: "Orc Warrior", art: "orc", role: "standard", x: 14, y: 9, mods: ORC, fx: { exh: 1, chips: ["Exhausted 1: −1"] } }),
    ...minions("Goblin Sneak", "goblin", GOB, [[13, 5], [18, 9], [15, 4], [14, 12], [16, 13], [19, 11]]),
    mk({ id: "wsp", name: "Grave Wisp", art: "wisp", role: "standard", nameHidden: true, x: 17, y: 6, mods: { body: 0, mind: 3, appeal: 0, instinct: 2 }, set: { attr: "mind", banes: 1 } }),
    mk({ ...OGR, x: 20, y: 6, rolled: 15, rolledAttr: "instinct", rolledBy: "GM" }),
    mk({ id: "hid", name: "Lurking Shade", art: "priest", role: "standard", disp: -2, hidden: true, far: true, x: 28, y: 3, mods: GOB })
  ],
  22: () => [
    pc({ ...AVE, x: 11, y: 8 }), pc({ ...KAE, x: 9, y: 10 }), pc({ ...DUR, x: 12, y: 10 }),
    pc({ id: "syl", name: "Sylwen", art: "sylwen", owner: "Mara", x: 9, y: 7, mods: { body: 0, mind: 1, appeal: 1, instinct: 2 }, fx: { chips: ["Exhausted 1: −1"], exh: 1 } }),
    ...minions("Goblin Sneak", "goblin", GOB, [[13, 4], [18, 9], [16, 12], [15, 5], [14, 13], [19, 10], [16, 4], [12, 5]]),
    ...minions("Dire Wolf", "wolf", WOLF, [[10, 13], [17, 7], [11, 14], [18, 6]]),
    ...many("Orc Warrior", "orc", ORC, [[14, 8], [14, 10], [16, 9], [15, 7]], { role: "standard" }),
    mk({ ...OGR, x: 20, y: 7 }),
    mk({ id: "pri", name: "Ash Priest", art: "priest", role: "standard", far: true, x: 27, y: 11, mods: { body: 0, mind: 3, appeal: 2, instinct: 1 } })
  ]
};
export const COLS = 32, ROWS = 18, SQ = 64;
