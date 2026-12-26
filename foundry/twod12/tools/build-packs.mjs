// Writes packs/_source/<pack>/*.json from tools/content.mjs and compiles packs/<pack> (LevelDB) with the Foundry CLI.
//   npm install @foundryvtt/foundryvtt-cli        (once, outside of the system folder)
//   node tools/build-packs.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docs, actors, pcs, PACKS, SYSTEM, idOf } from "./content.mjs";
// v0.0.738 (the engine, Stage 2): items store their rules, Ends and Lifecycle sparse (only what differs from the defaults); content.mjs keeps them whole
const { sparseSystem } = await import("../module/fxrules.mjs");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = JSON.parse(fs.readFileSync(path.join(root, "system.json"), "utf8")).version;
const stats = { systemId: SYSTEM, systemVersion: version, coreVersion: "14", createdTime: null, modifiedTime: null, lastModifiedBy: null };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// v0.0.771 (P1, C9; Lucas: "We take the original name as the default [...] so you can have Smite always be 'action:smite', even if you rename it"):
// every shipped Action, Feature, Talent and Effect carries its original name's slug (system.slug), so a renamed copy keeps it for the rules
const SLUGGED = new Set(["action", "feature", "talent", "effect"]);
const withSlug = (type, name, system) => (system && SLUGGED.has(type) && !system.slug ? { ...system, slug: slug(String(name ?? "").replace(/^\s*Effect:\s*/i, "")) } : system);


// v0.0.728: the compendiums' folders. A class's, a Folk's, a spell's School, a weapon's Group (the book's weapon table, Chapter 15), each under
// its kind; the colors are the kinds' (muted, white text reads on them), a class keeps its own color under Class.
const CLASSES = ["Archer", "Paladin", "Scoundrel", "Sorcerer"], FOLKS = ["Human", "Dwarf", "Elf"];
const SCHOOLS = ["conjuration", "abjuration", "enchantment", "evocation", "alteration", "thaumaturgy"];
const TOP_ORDER = ["Basic Actions", "Class", "Folk", "Spells", "Weapons", "Weapon Techniques", "Armor", "Talents", "General", "Hiding", "Bestiary"];
const COLORS = { "Basic Actions": "#3e5560", Class: "#4f3b63", Folk: "#3f5a3a", Spells: "#2f4868", Weapons: "#6a4a2c", "Weapon Techniques": "#6a4a2c", Armor: "#4c4c52", Talents: "#6b5a28", General: "#4a4f45", Hiding: "#35404a", Bestiary: "#5e2f2f",
  Archer: "#3f5e3a", Paladin: "#7a6326", Scoundrel: "#6a2f35", Sorcerer: "#8a4320" };
// v0.0.731 (Lucas on v0.0.729: "The compenidum says Sorcerer but it should be 'Sorcerer (Fire)'"): a folder's shown name, where it isn't its key
const FOLDER_NAMES = { Sorcerer: "Sorcerer (Fire)" };
const colorOf = fp => COLORS[fp.at(-1)] ?? COLORS[fp[0]] ?? null;
const GROUPS = (() => {
  const out = {};
  try {
    const md = fs.readFileSync(path.join(root, "..", "..", "book", "rules-src", "15-gear.md"), "utf8");
    for (const line of md.split("\n")) { const m = line.match(/^\|\s*([^|]+?)\s*\|\s*(Swords|Knives|Shields|Picks|Axes|Hammers|Polearms|Bows|Crossbows|Firearms|Unarmed)\s*\|/); if (m) out[m[1]] = m[2]; }
  } catch (e) { throw new Error("book/rules-src/15-gear.md is missing: the weapon folders come from it. " + e.message); }
  return out;
})();
const catWord = d => String(d.system?.category ?? "").split(" ")[0];
function folderPath(d) {
  const f = d.folder ?? "", w = catWord(d), traits = d.system?.traits ?? [];
  if (d.type === "armor") return ["Armor"];
  if (d.type === "weapon") return GROUPS[d.name] ? ["Weapons", GROUPS[d.name]] : ["Weapons"];
  if (d.type === "class") return ["Class"];
  if (d.type === "folk") return ["Folk"];
  if (CLASSES.includes(f)) return ["Class", f];
  if (f === "Feature" && CLASSES.includes(w)) return ["Class", w];
  if (f === "Folk") return FOLKS.includes(w) ? ["Folk", w] : ["Folk"];
  if (f === "Spells") { const sc = SCHOOLS.find(x => traits.includes(x)); return sc ? ["Spells", sc[0].toUpperCase() + sc.slice(1)] : ["Spells"]; }
  if (/^Talent/.test(f)) return ["Talents"];
  if (f === "Basic Action Effects") return ["Basic Actions"];
  if (!f && /Weapon Technique/.test(d.system?.category ?? "")) return ["Weapon Techniques"];
  return f ? [f] : [];
}

fs.rmSync(path.join(root, "packs"), { recursive: true, force: true });
const counts = {};
for (const [pack, def] of Object.entries(PACKS)) {
  const dir = path.join(root, "packs", "_source", pack);
  fs.mkdirSync(dir, { recursive: true });
  const mine = (pack === "npcs" || pack === "pcs" || pack === "scenes") ? [] : docs.filter(d => d.pack === pack);
  // v0.0.728 (Lucas: "Organize the compendiums. Put some color on the folders, do folder like 'Class -> Archer, Paladin...', 'Folk -> Human,
  // Elf...', 'Spells -> Evocation...', 'Weapons -> Sword, Knife...'"): each document's folder is a path (folderPath), every folder colored by its top
  const paths = new Map();   // "A/B" -> [A, B]
  for (const d of mine) { const fp = folderPath(d); d._fp = fp; for (let k = 1; k <= fp.length; k++) paths.set(fp.slice(0, k).join("/"), fp.slice(0, k)); }
  [...paths.values()].sort((a, b) => a.length - b.length || a.join("/").localeCompare(b.join("/"))).forEach((fp, i) => {
    const key = fp.join("/"), _id = idOf("Folder", `${pack}:${key}`), parent = fp.length > 1 ? idOf("Folder", `${pack}:${fp.slice(0, -1).join("/")}`) : null;
    const sort = (TOP_ORDER.indexOf(fp[0]) + 1 || TOP_ORDER.length + 1) * 1000000 + (i + 1) * 100;
    fs.writeFileSync(path.join(dir, `_folder-${slug(key)}.json`), JSON.stringify({ _id, _key: `!folders!${_id}`, name: FOLDER_NAMES[fp.at(-1)] ?? fp.at(-1), type: "Item", folder: parent, sorting: "a", sort, color: colorOf(fp), description: "", flags: {}, _stats: stats }, null, 2));
  });
  mine.forEach((d, i) => {
    const _id = idOf("Item", d.name);
    const folder = d._fp.length ? idOf("Folder", `${pack}:${d._fp.join("/")}`) : null;
    const doc = { _id, _key: `!items!${_id}`, name: d.name, type: d.type, img: d.img, folder, sort: (i + 1) * 100000, system: sparseSystem(withSlug(d.type, d.name, d.system)), effects: [], flags: d.flags ?? {}, ownership: { default: 0 }, _stats: stats };
    fs.writeFileSync(path.join(dir, `${slug(d.name)}.${d.type}.json`), JSON.stringify(doc, null, 2));
  });
  counts[pack] = mine.length;
  const people = pack === "npcs" ? actors : (pack === "pcs" ? pcs : null);
  if (people) {
    people.forEach((a, i) => {
      const _id = idOf("Actor", a.name);
      const items = a.items.map((it, k) => ({ ...it, ...(it.system ? { system: sparseSystem(withSlug(it.type, it.name, it.system)) } : {}), _key: `!actors.items!${_id}.${it._id}`, sort: (k + 1) * 100000, _stats: stats }));
      const isPc = pack === "pcs";
      const token = isPc
        ? { name: a.token || a.name, texture: { src: a.img }, disposition: 1, actorLink: true, sight: { enabled: true }, detectionModes: [{ id: "hearing", enabled: true, range: null }], displayBars: 50, lockRotation: true, ...(a.tokenRing ? { ring: { enabled: true, subject: { texture: a.img, scale: 1 } } } : {}) }   // v0.0.837: a cut-out picture is the Dynamic Token Ring's subject (Durnik, Tirza, Ragde)
        : { name: a.name, texture: { src: a.img }, disposition: -1, actorLink: false, sight: { enabled: true, ...(a.system?.senses?.darksight ? { range: 1000, visionMode: "darkvision" } : { range: 0, visionMode: "basic" }) }, displayBars: 50, lockRotation: true, ...(a.tokenExtra ?? {}), ...((a.system?.size ?? 3) >= 4 ? { width: a.system.size - 2, height: a.system.size - 2 } : {}) };   // v0.0.435: a Large NPC is 2 x 2 (Chapter 3, Size)   // v0.0.346 (Lucas): bars always shown, to everyone
      const doc = { _id, _key: `!actors!${_id}`, name: a.name, type: isPc ? "character" : "npc", img: a.img, folder: null, sort: (i + 1) * 100000, system: a.system, items, effects: [], flags: a.flags ?? {}, ownership: { default: 0 }, prototypeToken: token, _stats: stats };
      fs.writeFileSync(path.join(dir, `${slug(a.name)}.${isPc ? "pc" : "npc"}.json`), JSON.stringify(doc, null, 2));
    });
    counts[pack] = people.length;
  }
}

// v0.0.836: the Playtest Scenes (tools/scenes.mjs, from tools/scenes/layouts.json; the pictures in art/scenes/)
{
  const { sceneDocs } = await import("./scenes.mjs");
  const dir = path.join(root, "packs", "_source", "scenes"), list = sceneDocs(stats);
  for (const d of list) fs.writeFileSync(path.join(dir, `${slug(d.name)}.scene.json`), JSON.stringify(d, null, 2));
  counts.scenes = list.length;
}

let compilePack;
try { ({ compilePack } = await import("@foundryvtt/foundryvtt-cli")); }
catch (e) { console.error("Install the Foundry CLI first: npm install @foundryvtt/foundryvtt-cli"); process.exit(1); }
for (const pack of Object.keys(PACKS)) {
  await compilePack(path.join(root, "packs", "_source", pack), path.join(root, "packs", pack), { log: false });
  console.log(`packs/${pack}: ${counts[pack]} items`);
}
