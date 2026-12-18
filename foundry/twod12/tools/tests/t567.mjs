// Run with: node tools/tests/run.mjs (or node tools/tests/t567.mjs)
// v0.0.843 (the Lean redesign; Lucas, checklist on v0.0.835: "Lets rework it so it looks more intuitive and easy to click", his pick "B with A
// visual"): the bar's two states (the four corners as on the map with what each changes, then one line with Change), the numpad keys, the
// cover counted as if from a corner not picked yet (cover.mjs coverBetween's `from`), the bar waiting behind other questions, and the wiring.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.foundry = { utils: {}, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true, targets: new Set() }, settings: { get: () => null } };
globalThis.canvas = { ready: true, grid: { isSquare: true, size: 100 }, tokens: { placeables: [] } };
const LB = await import(new URL("module/leanbar.mjs", ROOTURL));
const CV = await import(new URL("module/cover.mjs", ROOTURL));
const strip = h => String(h).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");

console.log("--- the bar open: the four corners as on the map");
const open = LB.leanBarHtml({ name: "Aveline", corner: "", open: true, rows: { br: { why: LB.cornerWhy([{ name: "Goblin", before: 4, after: 0 }]) }, tr: { dim: true } } });
console.log(strip(open));
console.log("order tl tr bl br:", [...open.matchAll(/data-corner="(\w+)"/g)].map(m => m[1]).join(" "), "| keys:", [...open.matchAll(/<kbd>(\d)<\/kbd>/g)].map(m => m[1]).join(" "));
console.log("the closed corner dim (still a button, not off):", /class="lb-corner dim" data-corner="tr"/.test(open) && !/disabled/.test(open), "| Stop Leaning, no Change:", /data-lean="stop"/.test(open) && !/data-lean="change"/.test(open));
console.log("Change pressed: the corner picked is marked:", /class="lb-corner on" data-corner="br" aria-pressed="true"/.test(LB.leanBarHtml({ corner: "br", open: true })));
console.log("--- folded after a pick");
const fold = LB.leanBarHtml({ name: "Aveline", corner: "br", open: false });
console.log(strip(fold));
console.log("no corners:", !/data-corner/.test(fold), "| Change and Stop Leaning:", /data-lean="change"/.test(fold) && /data-lean="stop"/.test(fold));
console.log("--- what a corner changes");
console.log(JSON.stringify([LB.cornerWhy([]), LB.cornerWhy([{ name: "Goblin", before: 4, after: 0 }]), LB.cornerWhy([{ name: "", before: 2, after: 3 }, { name: "Orc", before: 1, after: 0 }, { name: "Wolf", before: 4, after: 2 }])]));
console.log("--- the keys");
const k = (code, tagName = "CANVAS", more = {}) => LB.keyCorner({ code, target: { tagName }, ...more });
console.log("numpad 7 9 1 3:", [k("Numpad7"), k("Numpad9"), k("Numpad1"), k("Numpad3")].join(" "), "| digit 7:", k("Digit7"), "| numpad 5:", k("Numpad5"), "| in a text field:", k("Numpad7", "INPUT"), "| with Ctrl:", k("Numpad7", "CANVAS", { ctrlKey: true }), "| in a contenteditable:", k("Numpad3", "DIV", { target: { tagName: "DIV", isContentEditable: true } }));

console.log("--- the cover as if from a corner (coverBetween's from)");
// a wall on x = 300 from the top down to y = 400, the bottom-right corner of Aveline's square (200..300, 300..400); the Goblin two squares right
const wall = (a, b) => { if ((a.x - 300) * (b.x - 300) > 0 || a.x === b.x) return false; const y = a.y + (b.y - a.y) * (300 - a.x) / (b.x - a.x); return y >= 0 && y <= 400; };
const tok = (id, x, y, fx = []) => ({ id, name: id, document: { id, x, y, width: 1, height: 1, flags: {}, getFlag() { return undefined; } }, actor: { effects: fx, items: [] } });
const av = tok("Aveline", 200, 300), gob = tok("Goblin", 400, 300);
const lv = from => CV.coverBetween(av, gob, { blockedFn: wall, others: [], from })?.label;
console.log("not Leaning:", lv(null), "| from the center:", lv("center"), "| from bottom-right:", lv("br"), "| from top-right:", lv("tr"), "| from bottom-left:", lv("bl"));
console.log("the origin from bottom-right is past the corner:", JSON.stringify(CV.coverBetween(av, gob, { blockedFn: wall, others: [], from: "br" }).origin));

console.log("--- wired");
const hud = src("module/hud.mjs"), main = src("module/twod12.mjs"), lean = src("module/lean.mjs"), bar = src("module/leanbar.mjs"), css = src("styles/overlays.css");
console.log("registered:", main.includes("registerLeanBar();"), "| the bar waits behind any question:", hud.includes('b.classList.contains("twod12-leanbar")'));
console.log("brackets: a box 0.56 of a square, gold, hover previews:", lean.includes("const HIT = 0.56") && lean.includes("GOLD_HI : GOLD") && lean.includes('g.on("pointerover", () => ui.preview?.(d, k))') && !lean.includes("0xb05aa0"));
console.log("the center mark goes home:", lean.includes("leanHome(d);"), "| the old notice gone:", !lean.includes("click a corner of your square"));
console.log("Stop Leaning removes the condition:", bar.includes("deleteEffects(a, ids)"), "| Escape not bound:", !/Escape/.test(bar));
console.log("CSS: no hex in the bar's rules:", !/#[0-9a-f]{3,8}\b/i.test(css.slice(css.indexOf("v0.0.843 (the Lean redesign"), css.indexOf("lb-corner.dim") + 80)));
