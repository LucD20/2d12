// Run with: node tools/tests/run.mjs (or node tools/tests/t802.mjs)
// Pack old cards (Lucas, 2026-12-31: "These old cards keep getting in the way appearing from unknown places"): the old cards are text in
// archive/old-cards/ and nothing else. This alarm goes red when one of their names (names.txt there) is again the name of a card, an item or a
// creature, when a place that kept them comes back, or when something outside the tests reads the tests' made-up cards.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), REPO = fileURLToPath(new URL("../../../../", import.meta.url));
globalThis.foundry ??= { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks ??= { on() {}, once() {} }; globalThis.CONFIG ??= { statusEffects: [] }; globalThis.Combat ??= class {}; globalThis.game ??= { settings: { get: () => true } };
const C = await import(ROOTURL + "tools/content.mjs"), read = f => fs.readFileSync(REPO + f, "utf8"), json = f => JSON.parse(read(f));
const OLD = new Set(read("archive/old-cards/names.txt").split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith("#")));
let fails = 0;
const check = (name, bad) => { if (bad.length) fails++; console.log(`${bad.length ? "FAIL" : "ok  "} ${name}${bad.length ? `: ${[...new Set(bad)].slice(0, 12).join("; ")} (the old text: archive/old-cards/; a new card with that name on purpose: delete its line in names.txt)` : ""}`); };
/** The names in a list of cards, items or creatures, theirs inside too (a creature's items, a card's inline Actions). */
const names = list => (list ?? []).flatMap(x => [x?.name, ...names(x?.items), ...names(x?.inline)]).filter(Boolean);
const old = (list, where) => names(list).filter(n => OLD.has(n)).map(n => `${n} (${where})`);

check("the list can be read", OLD.size > 100 && OLD.has("Mark Quarry") ? [] : ["names.txt"]);
check("the alarm rings for a card, an item in a creature and an inline Action", old([{ name: "Mark Quarry" }, { name: "Orc", items: [{ name: "Avenge Kin" }] }, { name: "X", inline: [{ name: "Beacon's Step" }] }], "x").length === 3 ? [] : ["it doesn't"]);
const files = ["", "stage0/"].flatMap(d => fs.readdirSync(REPO + "book/cards/" + d).filter(f => f.endsWith(".json") && f !== "structure.json").map(f => `book/cards/${d}${f}`));
check("the card files", files.flatMap(f => old(json(f).cards, f)));
const st = json("book/cards/structure.json");
check("the book's cards (structure.json)", old(Array.isArray(st) ? st : Object.values(st.cards ?? st), "structure.json"));
check("what the compendiums are built from (content.mjs)", [...old(C.docs, "compendium"), ...old(C.actors, "creature"), ...old(C.pcs, "pregen")]);
const TALENTS = json("book/cards/stage0/combat-talents.json").cards.filter(c => c.talent).map(c => c.name);   // an Action a Talent gives (Tempest Strike) is no Talent of its own
check(`every Combat Talent is a Talent in the compendium (${TALENTS.length})`, TALENTS.length && TALENTS.every(n => C.docs.some(d => d.type === "talent" && d.name === n)) ? [] : TALENTS.filter(n => !C.docs.some(d => d.type === "talent" && d.name === n)));
const PACKS = ROOT + "packs/_source/", built = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? built(`${d}${f.name}/`) : f.name.endsWith(".json") ? old([JSON.parse(fs.readFileSync(d + f.name, "utf8"))], `packs: ${f.name}`) : []);
check("the built compendiums", fs.existsSync(PACKS) ? built(PACKS) : []);
check("the chapters place none", fs.readdirSync(REPO + "book/rules-src").filter(f => f.endsWith(".md")).flatMap(f => [...read(`book/rules-src/${f}`).matchAll(/^@@CARD:(.+?)@@/gm)].map(m => m[1].trim()).filter(n => OLD.has(n)).map(n => `${n} (${f})`)));
// pt6 keeps two (Commandment, Spotter): its page is the record of a decision about them
check("the mockups' sample characters", ["group3", "hud3", "sheets"].flatMap(m => old(Object.values(json(`foundry/mockups/${m}/actors.json`)), m)));
check("the places that kept them stay gone", ["book/cards/set-aside", "book/cards/paladin.json", "book/cards/archer.json", "book/cards/bestiary.json", "foundry/deprecated/compendium", "book/ruler/classes", "book/ruler/catalogue"].filter(f => fs.existsSync(REPO + f)));
check("the archive is text", fs.readdirSync(REPO + "archive/old-cards").filter(f => !/\.(md|txt)$/.test(f)));
const code = d => fs.readdirSync(REPO + d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? (/^(tests|packs|node_modules)$/.test(f.name) ? [] : code(`${d}${f.name}/`)) : /\.(mjs|py)$/.test(f.name) ? [`${d}${f.name}`] : []);
check("nothing outside the tests reads the made-up cards or the archive", ["foundry/twod12/module/", "foundry/twod12/tools/", "book/ruler/"].flatMap(code).concat(["book/build_rules.py", "book/cards.py", "book/rules_tools.py", "book/cards/load.mjs"]).filter(f => /made-up-cards|_made-up|(readFileSync|import|open)\([^)\n]*old-cards/.test(read(f))));
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
