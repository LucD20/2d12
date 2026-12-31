// Run with: node tools/tests/run.mjs (or node tools/tests/t432.mjs)
// v0.0.658 (the sheets pass, item 2, phase 3; book, Chapter 11, Folk; Lucas's answers 9 and 14): the nine folk features are cards (book/cards/stage0/
// folk.json), drawn by the book's chapter and built by Foundry from the same file: each with its Frequency, cost and kind, an automation rank, its
// folk's list of three, and the compendium PCs' one feature each (Durgan Stone Blood, Sylwen Light Step, Aveline Push Through, Kaela Never the Same Way
// Twice). Text first: no card carries a rule (their automation goes card by card through EFFECTS-PROTOCOL).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, BOOK = new URL("../../../../book/", import.meta.url);
const M = await import(ROOTURL + "tools/content.mjs");
const file = JSON.parse(fs.readFileSync(new URL("cards/stage0/folk.json", BOOK), "utf8"));
const chapter = fs.readFileSync(new URL("rules-src/11-folk.md", BOOK), "utf8");
const load = fs.readFileSync(new URL("cards/load.mjs", BOOK), "utf8");

console.log("--- the cards");
console.log("structure 2:", file.structure === 2, "| cards:", file.cards.length);
for (const c of file.cards) {
  const d = M.docs.find(x => x.name === c.name && ["action", "feature"].includes(x.type));
  const s = d?.system ?? {};
  console.log(`${c.name} (${c.category}): ${c.frequency ?? "-"} · ${c.cost} | Foundry ${d?.type} ${s.frequency ?? ""}${s.reaction ? ` ${s.reactionKind}` : ""}${d?.type === "action" ? ` ${(s.versions ?? []).map(v => v.ap).join("/")} AP` : ""} | ${s.automation} | rules: ${(s.rules ?? []).length} | in the chapter once: ${chapter.split(`@@CARD:${c.name}@@`).length === 2}`);
}
console.log("Foundry reads folk.json:", /FOUNDRY_FILES = \[.*"folk\.json"/.test(load), "| no prose card left in the chapter:", !/^### (Quick Study|Push Through|Stone Blood|Light Step)$/m.test(chapter));

console.log("--- each folk's three");
const nameOf = u => M.docs.find(d => ["action", "feature"].includes(d.type) && M.uuidOf(d.pack, d.name) === u)?.name ?? "?";
for (const f of M.docs.filter(d => d.type === "folk")) console.log(`${f.name}: ${f.system.features.map(nameOf).join(", ")} | Flavor: ${!!f.system.flavor}`);

console.log("--- the PCs' folk feature");
for (const p of M.pcs ?? []) console.log(`${p.name}: ${p.items.filter(i => i.flags?.twod12?.grantedBy === "folk").map(i => `${i.name} (${i.type})`).join(", ") || "none"}`);
