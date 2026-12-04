// Run with: node tools/tests/run.mjs (or node tools/tests/t437.mjs)
// v0.0.663 (the sheets pass, item 3; book, Chapter 11, Skill Talents; book/skills-design.md): the four Skill Talents as Talent cards
// (the Build tab names the row "Skill Talent": pcsheet.mjs)
// (book/cards/stage0/skill-talents.json): the book's words, group "skill", their skill(s) as the theme, the Tier lines as a list; each PC has theirs
// (from the packs: build them first); the card face (buildSoloCard): "Skill Talent" on the title line, a Skill(s) line, the text as Passive.
const ROOTURL = new URL("../../", import.meta.url).href;
const enrichHTML = async t => String(t ?? "").replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, b, l) => l ?? b);
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML } } } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: {} };
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined } }; globalThis.fromUuid = async () => null;
const fs = await import("node:fs");
const AC = await import(ROOTURL + "module/actioncard.mjs");
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const book = fs.readFileSync(new URL("../../book/rules-src/18-skills.md", ROOTURL), "utf8");
const file = JSON.parse(fs.readFileSync(new URL("../../book/cards/stage0/skill-talents.json", ROOTURL), "utf8"));
for (const c of file.cards) {
  const lines = c.body.map(l => l.text.replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, "$1"));
  const inBook = lines.every(l => book.replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, "$1").includes(l)) && book.includes(c.flavor);
  console.log(`${c.name}: ${c.talent.theme} | ${c.body.map(l => l.label).join(", ")} | the book's words: ${inBook}`);
}
const pcs = {};
for (const f of fs.readdirSync(new URL("packs/_source/pcs/", ROOTURL))) { const j = JSON.parse(fs.readFileSync(new URL(`packs/_source/pcs/${f}`, ROOTURL))); pcs[j.name] = j; }
for (const n of Object.keys(pcs).sort()) {
  const ts = pcs[n].items.filter(i => i.type === "talent" && i.system.group === "skill");
  console.log(`${n}: ${ts.map(t => `${t.name} (${t.system.theme}, ${t.system.automation}, playtest flag: ${!!t.flags?.twod12?.playtest})`).join("; ") || "none"}`);
}
const asItem = d => ({ id: d._id, name: d.name, type: d.type, img: d.img, getFlag: () => undefined, system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: [] } });
for (const [who, n] of [["Durgan (level 1)", "Strong Back"], ["Sylwen (level 1)", "Hidden Ways"]]) {
  const it = pcs[who].items.find(i => i.name === n), h = await AC.buildSoloCard(asItem(it));
  console.log(`--- ${n}'s card:`, strip(h));
  console.log("  paragraphs:", (it.system.description.match(/<p>/g) ?? []).length, "| Tier lines:", (it.system.description.match(/<li>/g) ?? []).length, "| no hover text:", !/data-tooltip|\stitle="/.test(h));
}
const ps = fs.readFileSync(new URL("module/pcsheet.mjs", ROOTURL), "utf8");
console.log("the Build tab's row says Skill Talent:", ps.includes('it.system?.group === "skill" ? "Skill Talent"'), "| the Skills tab shows group skill:", ps.includes('a.itemTypes.talent.filter(i => i.system?.group === "skill")'));
