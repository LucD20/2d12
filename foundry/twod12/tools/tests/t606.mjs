// Run with: node tools/tests/run.mjs (or node tools/tests/t606.mjs)
// The one Choices window's locks (module/choiceswin.mjs; the mockup foundry/mockups/build-choices, part 3), from the packs (build them first):
// before the first class level is confirmed every choice is a button, with Cancel and Save choices; after, text and see-only rows, the footer's
// one sentence and Close; the GM alone still changes the folk, by the Folk window's own locks; a level above 1 is see-only; a built character's
// picks read back from its cards; the wiring (the Build tab's button, a class dropped on a sheet).
const R = new URL("../../", import.meta.url).href;
const enrichHTML = async t => String(t ?? "");
const F = class { constructor(...a) { this.a = a; } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F, ObjectField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML } } } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: {} };
const fs = await import("node:fs");
const dir = new URL("packs/_source/", R).pathname, byUuid = {};
const asItem = (u, d) => ({ id: d._id, uuid: u, name: d.name, type: d.type, img: d.img, flags: d.flags ?? {}, getFlag: (s, k) => d.flags?.[s]?.[k], toObject: () => JSON.parse(JSON.stringify(d)), system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: d.system.versions ?? [] } });
for (const p of ["actions", "features", "classes"]) for (const f of fs.readdirSync(dir + p)) { const j = JSON.parse(fs.readFileSync(dir + p + "/" + f)); if (j.system) byUuid[`Compendium.twod12.${p}.Item.${j._id}`] = asItem(`Compendium.twod12.${p}.Item.${j._id}`, j); }
const all = Object.values(byUuid);
globalThis.fromUuid = async u => byUuid[u] ?? null;
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined, isGM: false }, items: [], packs: [{ documentName: "Item", getIndex: async () => all.map(d => ({ _id: d.uuid, type: d.type, system: d.system })), getDocument: async u => byUuid[u] }] };
const CH = await import(R + "module/choiceswin.mjs"), CW = await import(R + "module/createwin.mjs");
const actorOf = (file, { level, keep = () => true } = {}) => {
  const j = JSON.parse(fs.readFileSync(dir + "pcs/" + file)), items = j.items.map(d => asItem(`Actor.${j._id}.Item.${d._id}`, d)).filter(keep), t = {};
  for (const i of items) (t[i.type] ??= []).push(i);
  return { name: j.name, type: "character", system: { ...j.system, level: level ?? j.system.level }, items, itemTypes: new Proxy(t, { get: (o, k) => o[k] ?? [] }) };
};
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/&middot;/g, "·").replace(/&minus;/g, "−").replace(/\s+/g, " ").trim();
const foot = h => strip(h.split("<footer")[1].replace(/^[^>]*>/, "")), acts = h => [...new Set([...h.matchAll(/data-cr="([a-z]+)"/g)].map(m => m[1]))].sort().join(" ");
// the view's locks
for (const [label, o] of [["a player, before level 1", { built: false, chooses: true }], ["a player, after", { built: true, chooses: true }], ["the GM, after", { built: true, chooses: true, gm: true }], ["the GM, a folk with nothing to choose", { built: true, chooses: false, gm: true }], ["a player, level 2", { built: true, chooses: true, level: 2 }]]) {
  const v = CH.choicesView(o);
  console.log(`${label}: steps ${v.steps.join(" / ")} | class and level ${v.see ? "see-only" : "buttons"} | folk's choices ${v.folkSee ? "text" : "buttons"} | folk feature ${v.featSee ? "see-only" : "chosen here"} | may click: ${["step", "open", "fold", "hpick", "hside", "feat", "attr", "pick", "gmode", "tal", "hand"].filter(a => CH.choicesAllows(v, a)).join(" ")}`);
}
// Ragde, built: see-only
const ragde = actorOf("ragde-level-1.pc.json");
let g = await CH.gatherChoices(ragde, { level: 1 });
console.log("--- Ragde (a player): opens on step", g.st.step + 1, "| folk", g.src.folks[0]?.name, "| class", g.src.classes[0]?.name, "| picks:", JSON.stringify(Object.fromEntries(Object.entries(g.st.picks).map(([k, v]) => [k, v.map(u => byUuid[u]?.name ?? u)]))));
for (const step of [0, 1, 2]) { const h = CH.choicesHtml(g.src, { ...g.st, step }, g.v); console.log(`step ${step + 1}: clicks left: ${acts(h)} | ${foot(h)}`); if (step === 2) console.log(strip(h.split('<div class="stage')[1].split("<footer")[0].replace(/<div class="ol-card">[\s\S]*$/, "")).replace(/^[^>]*> /, "")); }
// what the window says is open equals the Build tab's count for that level (outline.mjs buildOutline, as pcsheet.mjs calls it)
const OL = await import(R + "module/outline.mjs");
const tabOpen = (a, L) => { const cls = a.itemTypes.class[0], cards = a.items.filter(i => ["action", "feature", "talent"].includes(i.type)), filled = new Set(cards.map(i => i.flags?.twod12?.slot).filter(Boolean)), slots = [];
  cls.system.levels.forEach((l, k) => { if (k + 1 <= a.system.level) for (const x of l.sections ?? []) if (x.kind === "talent") for (let n = 0; n < Math.max(1, x.pick || 1); n++) if (!filled.has(`class:${k + 1}:${x.id}:${n}`)) slots.push(`class:${k + 1}:${x.id}:${n}`); });
  return OL.buildOutline({ level: a.system.level, levels: cls.system.levels, picks: cls.getFlag("twod12", "classPicks") ?? {}, emptySlots: slots, items: cards.map(i => ({ id: i.id, type: i.type, flags: i.flags?.twod12 ?? {}, row: {} })) }).levels.find(l => l.n === L)?.open ?? 0; };
console.log("Ragde, level 1: the Build tab says", tabOpen(ragde, 1), "open | the window says", g.v.openCount, "(Talent slots:", g.v.openSlots + ")");
const h1 = CH.choicesHtml(g.src, { ...g.st, step: 1 }, g.v);
console.log("the Class step as text:", strip(h1.split('<div class="stage')[1].split("<footer")[0]).replace(/^[^>]*> /, ""));
const before = JSON.stringify(g.st.picks);
console.log("a see-only window refuses a choice:", !CH.choicesAllows(g.v, "pick") && !CH.choicesAllows(g.v, "gmode") && !CH.choicesAllows(g.v, "feat"), "| no Save:", !/data-cr="save"/.test(h1), "| picks untouched:", before === JSON.stringify(g.st.picks));
game.user.isGM = true; g = await CH.gatherChoices(ragde, { level: 1 });
const hg = CH.choicesHtml(g.src, { ...g.st, step: 0 }, g.v);
console.log("--- Ragde (the GM), Folk step: clicks:", acts(hg), "|", foot(hg), "| Level 1 stays see-only:", !/data-cr="(pick|gmode|ggroup|tal)"/.test(CH.choicesHtml(g.src, { ...g.st, step: 2 }, g.v)));
game.user.isGM = false;
// a class dropped on a sheet that has a folk: every choice a button
const bare = actorOf("ragde-level-1.pc.json", { keep: i => i.type === "folk" || i.flags?.twod12?.grantedBy === "folk" });
const kin = all.find(d => d.type === "class" && d.name === "Kineticist");
g = await CH.gatherChoices(bare, { cls: kin });
let st = g.st;
console.log("--- the Kineticist dropped on a Human: opens on step", st.step + 1, "| built:", g.v.built, "| Skill Talents offered:", g.src.talents.length, "| missing:", CW.crMissing(g.src, st, g.v).map(m => `${m[0] + 1}:${m[1]}`).join("; "));
for (const step of [0, 1, 2]) { const h = CH.choicesHtml(g.src, { ...st, step }, g.v); console.log(`step ${step + 1}: clicks: ${acts(h)} | ${foot(h)}`); }
st = CW.crQuick(g.src, st);
console.log("after Quick build's choices: missing:", CW.crMissing(g.src, st, g.v).map(m => m[1]).join("; ") || "nothing", "| Save choices on:", !/data-cr="save" disabled/.test(CH.choicesHtml(g.src, st, g.v)), "| the result gives:", CW.crClassResult(g.src, st).grant.map(x => byUuid[x.uuid]?.name).join(", "));
// a folk with no class yet
g = await CH.gatherChoices(bare, {});
console.log("--- a folk and no class: opens on step", g.st.step + 1, "| Class step:", strip(CH.choicesHtml(g.src, { ...g.st, step: 1 }, g.v).split('<div class="stage')[1].split("<footer")[0]).replace(/^[^>]*> /, ""), "| missing:", CW.crMissing(g.src, g.st, g.v).map(m => m[1]).join("; ") || "nothing");
// a level above 1: see-only, with what is still open
const av = actorOf("aveline-level-1.pc.json", { level: 2 });
g = await CH.gatherChoices(av, { level: 2 });
console.log("--- Aveline at level 2:", g.v.steps.join(" / "), "| open Talent slots:", g.v.openSlots, "| a choice not made:", g.v.openPicks, "|", foot(CH.choicesHtml(g.src, g.st, g.v)));
g = await CH.gatherChoices(av, { level: 9 });
console.log("Aveline at level 2: the Build tab says", tabOpen(av, 2), "open at level 2 and", tabOpen(av, 1), "at level 1 | the window says", (await CH.gatherChoices(av, { level: 2 })).v.openCount, "and", (await CH.gatherChoices(av, { level: 1 })).v.openCount, "|", foot(CH.choicesHtml(...(x => [x.src, x.st, x.v])(await CH.gatherChoices(av, { level: 1 })))));
console.log("a level she has not reached opens her own:", g.v.level);
// picks read back from the cards when the record is missing
const P = CH.picksOf({ levels: [{ sections: [{ id: "d", kind: "groups", title: "Doors", pick: 1, modes: [{ id: "two", groups: 2 }, { id: "one", groups: 1 }], groups: [{ id: "n", name: "North", grants: ["g1"], items: ["i1", "i2"] }, { id: "s", name: "South", grants: ["g2"], items: ["i3"] }] }, { id: "h", kind: "items", mode: "choice", items: ["a", "b"] }, { id: "f", kind: "items", mode: "granted", items: ["z"] }] }] }, 1, {},
  [{ flags: { classLevel: 1, classSection: "d", classGroup: "n" }, source: "g1" }, { flags: { classLevel: 1, classSection: "d", classGroup: "n" }, source: "i2" }, { flags: { classLevel: 1, classSection: "h" }, source: "b" }, { flags: { classLevel: 1, classSection: "f" }, source: "z" }, { flags: { classLevel: 2, classSection: "h" }, source: "a" }]);
console.log("picks from the cards:", JSON.stringify(P));
const cw = fs.readFileSync(new URL("module/classwindow.mjs", R), "utf8"), sh = fs.readFileSync(new URL("module/actor-sheets.mjs", R), "utf8"), ch = fs.readFileSync(new URL("module/choiceswin.mjs", R), "utf8");
console.log("wiring: the Build tab's button:", sh.includes('openChoices: CharacterSheet.openChoices') || /openChoices/.test(sh), "| a dropped class opens it:", cw.includes("chooseFirstLevel(actor, item"), "| the folk is saved through its own locks:", ch.includes("folkLockReason(") && ch.includes("folkFeatureLock(") && ch.includes("applyFolkChoices("), "| no default dialog:", !/DialogV2|Dialog\.(confirm|prompt)/.test(ch), "| no hover text:", !/data-tooltip|title=/.test(ch));
