// Foundry's own functions a card's price needs, and the documents Foundry builds from the cards. Its modules read Foundry's globals when they load:
// the build script (tools/content.mjs) gives them stand-ins, so it comes first.
const C = await import("../../../foundry/twod12/tools/content.mjs");
const { ruledDice } = await import("../../../foundry/twod12/module/judge.mjs");
const { heatDice, tierSubtype } = await import("../../../foundry/twod12/module/blood.mjs");
const { cardSystem, featureSystem, isAction, loadCards } = await import("../../../foundry/twod12/tools/cardgen.mjs");
const { fromStructure, loadStructure, loadCards: bookFiles } = await import("../../cards/load.mjs");
export { ruledDice, heatDice, tierSubtype };

const { NPC_DEFAULTS, NPC_RANKS, computedCv } = await import("../../../foundry/twod12/module/npcnumbers.mjs");
export { NPC_DEFAULTS, NPC_RANKS, computedCv };

const plain = o => JSON.parse(JSON.stringify(o));

/** What the Ruler prices: { cards: [{ name, npc, owner, type, system }], weapons, classes, creatures }. type: action, feature or talent. */
export function liveCards() {
  const cards = [], creatures = {};
  for (const d of C.docs) if (["action", "feature", "talent"].includes(d.type)) cards.push({ name: d.name, npc: "", owner: d.folder ?? "", type: d.type, system: plain(d.system) });
  for (const a of C.actors) {
    creatures[a.name] = { arms: a.system.arms, power: a.system.power, role: a.system.role, instinct: a.system.attributes?.instinct ?? 0, ad: a.system.armorDef, wd: a.system.wardDef, vigor: a.system.vigor, resolve: a.system.resolve, ticks: a.system.role === "minion" ? a.system.ticks ?? 3 : 0, damage: a.system.damageRating, speed: a.system.speed, cv: a.system.cvTyped || computedCv(a.system.role, { ...a.system, ad: a.system.armorDef, wd: a.system.wardDef }), mods: a.system.dmgMods ?? "", object: !!a.flags?.twod12?.object, items: (a.items ?? []).filter(i => i.type === "weapon").map(i => plain({ id: i._id, name: i.name, system: i.system })) };
    for (const i of a.items ?? []) {
      if (!["action", "feature"].includes(i.type) || i.flags?.twod12?.basic) continue;   // its copies of the Basic Actions are the Basic Actions
      cards.push({ name: i.name, npc: a.name, owner: a.name, type: i.type, system: plain(i.system), weaponId: i.flags?.twod12?.weaponId ?? "" });
    }
  }
  const weapons = C.docs.filter(d => d.type === "weapon").map(d => plain({ name: d.name, system: d.system, techniques: C.CARDS.filter(c => c.weapon === d.name).map(c => c.name) }));
  const classes = Object.fromEntries(C.docs.filter(d => d.type === "class").map(d => [d.name.split(":")[0], { high: d.system.modHigh, low: d.system.modLow, order: d.system.modOrder }]));
  return { cards, weapons, classes, creatures };
}

/** A draft file of cards (book/cards/README.md's Structure) as the documents Foundry would build, before Foundry has them. */
export function draftCards(data, owner = "Draft") {
  return (data.cards ?? []).map(raw => {
    const c = fromStructure({ cost: "Passive", ...raw, structure: 2, _file: "draft" });
    const system = plain(isAction(c) ? cardSystem(c, C.resolveRefs) : featureSystem(c, C.resolveRefs));
    return { name: c.name, npc: "", owner: c.foundry?.folder ?? owner, type: isAction(c) ? "action" : "feature", system, draft: true };
  });
}

/** The cards of the book's live files: [{ name, npc, file }]. */
export function bookCards() {
  const out = [];
  for (const [file, list] of Object.entries(loadStructure())) for (const c of list) out.push({ name: c.name, npc: c.npc ?? "", file });
  for (const c of bookFiles()) if (c._file === "basic-actions.json") out.push({ name: c.name, npc: "", file: c._file });
  return out;
}
