// Run with: node tools/tests/run.mjs (or node tools/tests/t813.mjs)
// v0.1.87: a card written twice says the same twice. The cards of tools/party1-playtest.mjs build the compendium; the book prints book/cards/stage0/.
// Vicious Swing got its new numbers in the book and kept the old ones in Foundry, and no test was red. Compared: each Tier, Critical and Attack line.
import fs from "node:fs";
const ROOT = new URL("../../", import.meta.url), BOOK = new URL("../../book/cards/stage0/", ROOT);
globalThis.foundry ??= { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks ??= { on() {}, once() {} }; globalThis.CONFIG ??= { statusEffects: [] }; globalThis.game ??= { settings: { get: () => true } };
const { PARTY1_CARDS } = await import(new URL("tools/party1-playtest.mjs", ROOT).href);
const LINES = /^(Tier [123]|Critical|Attack)$/, plain = t => String(t ?? "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\*\*/g, "").trim();
const rows = (c, out = []) => { for (const v of [c, ...(c.versions ?? [])]) for (const b of v.body ?? []) if (LINES.test(b.label ?? "")) out.push(`${b.label}: ${plain(b.text)}`); return out; };
const book = new Map();
const walk = x => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") { if (x.name && rows(x).length) book.set(x.name, x); Object.values(x).forEach(walk); } };
for (const f of fs.readdirSync(BOOK).filter(f => f.endsWith(".json"))) walk(JSON.parse(fs.readFileSync(new URL(f, BOOK), "utf8")));
const twice = PARTY1_CARDS.filter(c => rows(c).length && book.has(c.name)), bad = [];
for (const c of twice) { const a = rows(c), b = rows(book.get(c.name)); if (JSON.stringify(a) !== JSON.stringify(b)) bad.push({ card: c.name, foundry: a.filter(x => !b.includes(x)), book: b.filter(x => !a.includes(x)) }); }
const ok = twice.length > 0 && !bad.length;
console.log(ok ? "ok   every card written twice has the same Tier lines in the book and in Foundry" : "FAIL a card says one thing in the book and another in Foundry " + JSON.stringify(bad, null, 1));
console.log(twice.map(c => c.name).sort().join(", "));
if (!ok) process.exitCode = 1;
