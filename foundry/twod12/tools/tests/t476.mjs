// v0.0.721: Knives, Armor redesign (Architecture A + C), Shields weapon group, and rebuilt pregens.
class F { constructor(o) { this.o = o; } }
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F, ObjectField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
const { TWOD12, weaponSubtypes, weaponSubtypeLabel } = await import("../../module/config.mjs");
const { deriveDefenses } = await import("../../module/data.mjs");
const { parseWeaponText, weaponSystemData } = await import("../../module/gen.mjs");
const { rowPreview } = await import("../../module/ccdamage.mjs");
const { BASIC_ACTIONS } = await import("../../module/basic-data.mjs");
const { docs, pcs } = await import("../content.mjs");

const byName = (type, name) => docs.find(d => d.type === type && d.name === name);

// 1. Knives pass
console.log("weapon groups:", TWOD12.weaponGroups.knives, TWOD12.weaponGroups.shields, "| traits:", TWOD12.weaponTraits.concealable, TWOD12.weaponTraits.tool, TWOD12.weaponTraits.shield);
const kukri = byName("weapon", "Kukri"), dirk = byName("weapon", "Dirk"), arming = byName("weapon", "Arming Sword"), longsword = byName("weapon", "Longsword");
console.log("knives:", kukri?.name, weaponSubtypeLabel(kukri), "|", dirk?.name, weaponSubtypeLabel(dirk), "| swords:", weaponSubtypeLabel(arming), "/", weaponSubtypeLabel(longsword));
const gap = byName("action", "Gap Thrust"), hack = byName("action", "Hacking Draw");
console.log("knife techniques:", hack?.name, hack?.system?.automation, "|", gap?.name, gap?.system?.automation, "ignoresGuard:", (gap?.system?.rules ?? []).find(r => r.ruleType === "rolls")?.ignoresGuard ?? "none");   // v0.0.852 (M4): a rule about itself

// ignoresGuard skips Guard in rowPreview
const guarded = { system: { guard: 5, reduceNext: 0 }, effects: [], itemTypes: { armor: [], weapon: [], feature: [], talent: [] } };
const comps = [{ pool: "B", sub: "Pi", total: 8 }];
const pNorm = rowPreview(comps, guarded, { ignoresGuard: false });
const pIgn = rowPreview(comps, guarded, { ignoresGuard: true });
console.log("ignoresGuard preview:", pNorm.mods.some(m => m.kind === "guard" && m.v), "->", pIgn.mods.some(m => m.kind === "guard" && m.v));

// 2. Armor pass (Architecture A + C)
const classes = ["Paladin", "Scoundrel", "Archer", "Sorcerer: Fire Bloodline"].map(n => `${n}:${byName("class", n)?.system?.defensePoints}`);
console.log("class Defense points (v0.0.800):", classes.join(", "));
const unarmoredPal = { parent: { type: "character", itemTypes: { armor: [] } }, powerMod: 2, ward: 0 };
deriveDefenses(unarmoredPal, "heavy", { ad: 3, wd: 0 });
console.log("unarmored Paladin:", unarmoredPal.armorDC, "untrained:", unarmoredPal.armorUntrained);

const armors = ["Gambeson", "Buff Coat", "Brigandine", "Gothic Harness"].map(n => {
  const a = byName("armor", n);
  return `${a?.name}(${a?.system?.category}, rules:${a?.system?.rules?.length}, acts:${a?.system?.actions?.length}, drawbacks:${(TWOD12.armorCategories[a?.system?.category]?.drawbacks ?? []).join("/") || "none"})`;
});
console.log("armors:", armors.join(" | "));

// 3. Rebuilt pregens
for (const p of pcs) {
  const ar = p.items.find(i => i.type === "armor" && i.system?.worn);
  const react = p.items.find(i => i.type === "action" && i.flags?.twod12?.armorId === ar?._id);
  const w = p.items.find(i => i.type === "weapon" && i.system?.wielded);
  console.log("pregen:", p.name, "| weapon:", w?.name, "| armor:", ar?.name, "| reaction:", react?.name ?? "none");
}

// 4. Shields pass
const buckler = byName("weapon", "Buckler"), rshield = byName("weapon", "Round Shield");
const boss = byName("action", "Boss Punch"), swall = byName("action", "Shield Wall");
console.log("shields:", buckler?.name, "shieldValue:", buckler?.system?.shieldValue, "|", rshield?.name, "shieldValue:", rshield?.system?.shieldValue);
console.log("shield techniques:", boss?.name, "noOffhandBane:", !!boss?.system?.noOffhandBane, "|", swall?.name, "trigger:", JSON.stringify(swall?.system?.trigger));
console.log("Raise Shield basic:", !!BASIC_ACTIONS.raiseShield, BASIC_ACTIONS.raiseShield?.name, "| parsed shield:", weaponSystemData(parseWeaponText("buckler: light, melee, shield 1, blunt, 0/1d4/1d4+1")).shieldValue, "| subtypes:", weaponSubtypes(dirk).join("/"));
