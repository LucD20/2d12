// Run with: node tools/tests/run.mjs (or node tools/tests/t385.mjs)
// Playtest 24, I4 (mockup A, "the ledger", foundry/mockups/pt24/breakdown/) and B16: the chat card's damage breakdown, one line a source
// (chatcards.mjs sourceLines / sourceLedgerHtml): each source named (the weapon's [W], the Action's own dice, Reload Shot, the Critical, the heat
// dice), the weapon's flat number on its line, an exploded die one die with its rolls tied, "Modifier" for [Mod], the pool's total under a rule;
// the Critical's box goes once its dice are in the breakdown. The comps carry their name and term (actions.mjs resolveInstance, rollDamage).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) }, applications: { api: { ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } } };
globalThis.game = { settings: { get: () => false } }; globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { statusEffects: [] };
const CC = await import(ROOTURL + "module/chatcards.mjs");
const txt = h => String(h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const show = groups => groups.map(g => `${g.pool} ${g.sub || "-"} ${g.total}: ${g.lines.map(l => `${l.name}${l.term ? ` ${l.term}` : ""} = ${l.flat ? `${l.flat} + ` : ""}${l.chains.map(c => c.rolls.map(r => `${r.v}${r.ex ? "!" : ""}`).join(">")).join(" ") || "-"} -> ${l.mod ? (l.v >= 0 ? "+" : "") : ""}${l.v}${l.crit ? " (crit)" : ""}`).join(" | ")}`).join(" || ");

console.log("--- exploded dice: Foundry appends an explosion's roll after the term's own dice");
console.log("1d4!: 4! then 2:", JSON.stringify(CC.diceChains({ results: [4, 2], ex: [true, false] })));
console.log("3d6!: 4, 6! then 3, 2 (Foundry's order 4, 6!, 2, 3):", JSON.stringify(CC.diceChains({ results: [4, 6, 2, 3], ex: [false, true, false, false] })));
console.log("a chain of two explosions (8!, 8!, then 1) beside a 5:", JSON.stringify(CC.diceChains({ results: [8, 5, 8, 1], ex: [true, false, true, false] })));
console.log("no explosion:", JSON.stringify(CC.diceChains({ results: [3, 1] })), "| none rolled:", JSON.stringify(CC.diceChains({})));

console.log("--- Sylwen's Basic Attack, a Critical, with a Reload Shot (screenshot 1)");
const sylwen = [
  { pool: "B", sub: "Pi", kind: "W", formula: "1d4!+2", total: 3, dice: [{ faces: 4, results: [1], ex: [false] }], src: "Hunting Bow", term: "1[W]", name: "Hunting Bow" },
  { pool: "B", sub: "Pi", kind: "D", formula: "1d4!", total: 1, dice: [{ faces: 4, results: [1], ex: [false] }], src: "Hunting Bow", term: "1[D]", name: "Basic Attack" },
  { pool: "B", sub: "Pi", kind: "D", formula: "1d4!", total: 5, dice: [{ faces: 4, results: [4, 2], ex: [true, false] }], src: "Reload Shot", label: "Reload Shot", term: "1[D]", name: "Reload Shot" },
  { pool: "B", sub: "Pi", kind: "A", formula: "", total: 2, dice: [], label: "Modifier" },
  { pool: "B", sub: "Pi", kind: "D", formula: "1d10!", total: 4, dice: [{ faces: 10, results: [4], ex: [false] }], label: "Critical", crit: true }];
const sl = CC.sourceLines(sylwen, "Basic Attack");
console.log(show(sl));
const sh = CC.sourceLedgerHtml(sl);
console.log("lines:", [...sh.matchAll(/<div class="cc-sln[^"]*">[\s\S]*?<\/b><\/div>/g)].map(m => txt(m[0])).join(" | "));
console.log("the sum under a rule:", txt(sh.match(/<div class="cc-ssum">[\s\S]*?<\/div>/)?.[0]), "| the Critical's line in gold:", /class="cc-sln crit"><span class="cc-sname">Critical/.test(sh), "| the exploded die tied:", (sh.match(/class="cc-schain"/g) ?? []).length, "with its count", txt(sh.match(/<span class="cc-scnt">[^<]*<\/span>/)?.[0]));
console.log("the column adds up to the total:", sl[0].lines.reduce((a, l) => a + l.v, 0) === sl[0].total, "| no 'Base', no 'Arms':", !/Base|Arms/.test(sh));

console.log("--- B16: Heartfire at Tier 2 with 1 heat die (screenshot 2): the Tier's own die and the heat dice are two lines");
const heart = [
  { pool: "B", sub: "Fi", kind: "D", formula: "1d8! + 2", total: 4, dice: [{ faces: 8, results: [2], ex: [false] }], term: "1d8!", at: 2, name: "Heartfire" },
  { pool: "B", sub: "Fi", kind: "D", formula: "1d8!", total: 5, dice: [{ faces: 8, results: [5], ex: [false] }], src: "Heat dice", label: "Heat dice", term: "1d8!", name: "Heat dice" }];
console.log(show(CC.sourceLines(heart, "Heartfire")));

console.log("--- two pools, an untyped flat bonus, Empowered, a comp rolled before I4 (no name, no term)");
console.log(show(CC.sourceLines([
  { pool: "B", sub: "Sl", kind: "W", formula: "1d4!+6", total: 9, dice: [{ faces: 4, results: [3] }], src: "Longsword", emp: 0 },
  { pool: "B", sub: "", total: 2, dice: [], label: "Heavy Blows" },
  { pool: "B", sub: "Sl", kind: "E", formula: "1d6!", total: 4, dice: [{ faces: 6, results: [4] }], label: "Empowered", emp: 4 },
  { pool: "M", sub: "Ho", kind: "D", formula: "3d6!", total: 14, dice: [{ faces: 6, results: [4, 6, 2, 3], ex: [false, true, false, false] }] }], "Smite")));

console.log("--- the card");
const dmg = { kind: "dmg", name: "Basic Attack", groups: [{ tier: 3, crit: true, comps: sylwen, rows: [] }], rows: [] };
const card = CC.attackCardHtml({ kind: "attack", name: "Basic Attack", critHtml: "[V] 1d10!", rows: [{ name: "Orc Warrior", uuid: "t1", total: 36, dc: 13, dcLabel: "AD", d1: [6], d2: [6], boonFaces: [], baneFaces: [], sources: [], mods: [], tier: 3, base: 3, crit: true, doubles: true }], outcomes: {}, dmg });
const before = CC.attackCardHtml({ kind: "attack", name: "Basic Attack", critHtml: "[V] 1d10!", rows: [{ name: "Orc Warrior", uuid: "t1", total: 36, dc: 13, dcLabel: "AD", d1: [6], d2: [6], boonFaces: [], baneFaces: [], sources: [], mods: [], tier: 3, base: 3, crit: true, doubles: true }], outcomes: {} });
console.log("the breakdown on the attack card:", card.includes('class="cc-spool"'), "| the Critical's box: before the damage", before.includes("cc-critbox"), "| once its dice are in the breakdown", card.includes("cc-critbox"));
console.log("the damage message too:", CC.damageCardHtml(dmg).includes('class="cc-spool"'), "| the old per-instance blocks are gone:", !/class="cc-inst"/.test(card + CC.damageCardHtml(dmg)) && !src("module/chatcards.mjs").includes("const instBlock"));
console.log("--- the comps carry their name and term (actions.mjs)");
const A = src("module/actions.mjs");
console.log("[W] / [D] / dice terms:", A.includes('term: `${Number(inst.wCount) || 1}[W]`') && A.includes('term: `${Number(inst.dCount) || 1}[D]`, own: true') && A.includes("term: String(dice), own: true"),
  "| a [Mod] written with dice is its own line (at):", A.includes("inst.dice && inst.useAt ? { at: Number(ctx.attrVal) || 0 }"),
  "| the Action's own dice take its name:", A.includes("name: r.inst.source || (c.own ? item.name : c.label || c.src || item.name)"),
  "| [Mod] is \"Modifier\":", A.includes('label: "Modifier" });   // v0.0.283') && !A.includes('String(f.attrLabel || "Modifier").replace('));
