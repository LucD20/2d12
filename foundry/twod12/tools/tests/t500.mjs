// Run with: node tools/tests/run.mjs (or node tools/tests/t500.mjs)
// v0.0.744 (Lucas, on folding Burning Ground (3 AP) into Burning Ground: "Merge"): an inside row's `when` (fxrules.mjs normInside / insideFor). A
// Zone's or an Aura's row (Carries, Heals, Guard, Hazard, Difficult Terrain) may hold terms over the context of the Action that placed or gave it
// (cause:ap 3); the row works only when they hold. Burning Ground is one Effect: its Difficult Terrain row works from the 3 AP Version only.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } };
globalThis.game = { system: { version: "0.0.744" }, settings: { get: () => false } };
const F = await import(ROOTURL + "module/fxrules.mjs");
const pack = (p, f) => JSON.parse(fs.readFileSync(`${ROOT}packs/_source/${p}/${f}`, "utf8"));
const J = x => JSON.stringify(x);

// v0.0.750 (stage 5): the rows are a list (`inside`: { row, affects, alsoOrigin, when, ... }); their terms ask the cause (cause:ap, cause:tier).
console.log("--- 1. the row's `when`: kept only when it has terms (a row doesn't grow a key)");
const a = F.normInside([{ row: "difficultTerrain", affects: "everyone", alsoOrigin: true, when: [{ equals: ["cause:ap", 3] }, { not: { equals: ["cause:tier", 1] } }] }, { row: "heals", affects: "allies", when: [] }]);
console.log("  difficultTerrain.when:", J(a[0].when), "| heals has a when key:", "when" in a[1]);
console.log("  normInside twice is the same:", F.sameData(F.normInside(a), a));
const aura = F.normRule({ id: "r1", ruleType: "aura", size: 2, inside: [{ row: "difficultTerrain", affects: "enemies", when: [{ equals: ["cause:ap", 3] }] }] });
const sp = F.sparseRule(aura);
console.log("  an Aura rule, sparse:", J(sp.inside), "| round trip:", F.sameData(F.normRule(sp), aura));
const none = F.normRule({ id: "r2", ruleType: "aura", size: 2, inside: [{ row: "difficultTerrain", affects: "everyone" }] });
console.log("  no when: the sparse rule names none:", !J(F.sparseRule(none)).includes("when"));

console.log("--- 2. its words");
const bg = pack("effects", "burning-ground.effect.json");
const dt = bg.system.zone.inside.find(r => r.row === "difficultTerrain");
console.log("  Burning Ground's difficultTerrain row:", J(dt));
console.log("  sentence:", F.plainText(F.zoneSentence(bg.system.zone, { originName: "Kaela", action: { area: "1 / 2 Burst" } })));
console.log("  summary:", F.rowSummary(dt), "|", F.normInside([{ row: "givesEffect", affects: "enemies", effect: { uuid: "X" }, when: [{ equals: ["cause:ap", 2] }] }, { row: "givesEffect", affects: "allies", effect: { uuid: "Y" } }]).map(r => F.rowSummary(r, { names: { X: "Marked", Y: "Shielded" } })).join(" ; "));
console.log("  autoHover:", bg.system.autoHover);
console.log("  a not term:", F.plainText(F.insideSentences([{ row: "heals", affects: "allies", amount: "1d4", when: [{ not: { equals: ["cause:ap", 1] } }] }], { originName: "Kaela" }).join(" ")));

console.log("--- 3. insideFor / zoneRows: a row works only when its terms hold for the placing Action's cause");
const zoneOf = cause => ({ name: "Burning Ground", inside: bg.system.zone.inside, ...(cause === undefined ? {} : { cause }) });
for (const [label, cause] of [["3 AP", { actionName: "Burning Ground", ap: 3, traits: ["fire", "spell", "area"] }], ["2 AP", { actionName: "Burning Ground", ap: 2, traits: ["fire"] }],
  ["AP \"3\" (a string)", { ap: "3" }], ["0 AP", { ap: 0 }], ["AP null (unknown)", { ap: null }], ["no AP key", { actionName: "Burning Ground" }], ["no cause", undefined], ["cause null", null]]) {
  const r = F.zoneRows(zoneOf(cause)), ht = r.find(x => x.row === "hazardousTerrain");
  console.log(`  ${label}: Difficult ${r.some(x => x.row === "difficultTerrain")} · Hazard ${!!ht} (${(ht?.damage ?? []).map(d => d.dice + " " + d.subtype).join(", ")})`);
}
const both = F.insideFor([{ row: "givesEffect", affects: "enemies", effect: { uuid: "X" }, when: [{ equals: ["cause:tier", 3] }] }, { row: "gainsGuard", affects: "allies", when: [{ not: { equals: ["cause:ap", 3] } }] }], { tier: 3, ap: 3 });
console.log("  a Tier 3, 3 AP cause:", J(both.map(r => r.row)));
const lower = F.insideFor([{ row: "givesEffect", affects: "enemies", effect: { uuid: "X" }, when: [{ equals: ["cause:tier", 3] }] }], { tier: 2 });
console.log("  a Tier 2 cause:", J(lower.map(r => r.row)));
console.log("  insideFor doesn't change what it reads:", F.sameData(F.normInside(bg.system.zone.inside), bg.system.zone.inside) || J(bg.system.zone.inside));

console.log("--- 4. one Effect: the card's two Versions place it; the (3 AP) Effect is gone");
const files = fs.readdirSync(`${ROOT}packs/_source/effects`);
console.log("  effects named Burning Ground*:", files.filter(f => f.startsWith("burning-ground")).join(", "));
const act = pack("actions", "burning-ground.action.json"), uu = `Compendium.twod12.effects.Item.${bg._id}`;
console.log("  the Versions' Effects:", act.system.versions.map(v => `${v.ap} AP ${v.area ?? ""}`.trim() + ": " + (v.fx?.all ?? []).map(x => (x.uuid === uu ? "Burning Ground" : x.uuid)).join(", ")).join(" | "));
console.log("  no pack, content or card names the (3 AP) Effect:", ![src("tools/content.mjs"), fs.readFileSync(`${ROOT}../../book/cards/stage0/spells.json`, "utf8"),
  ...["actions", "effects", "pcs"].flatMap(p => fs.readdirSync(`${ROOT}packs/_source/${p}`).map(f => fs.readFileSync(`${ROOT}packs/_source/${p}/${f}`, "utf8")))].some(t => t.includes("Burning Ground (3 AP)")));

console.log("--- 5. the readers and the AP's way to the Zone");
const has = (f, s) => src(f).includes(s);
console.log("  template.mjs: the Zone's cause takes the caller's AP, else the card's:", has("module/template.mjs", 'ap: ctx?.ap ?? ctx?.message?.getFlag?.("twod12", "action")?.ap ?? null'));
console.log("  actions.mjs: an Action's area passes its Version's AP (one Version, or the dialog's), the self Zone its own:",
  /startTemplate\([^\n]*ap: placeAp /.test(src("module/actions.mjs")), /startTemplate\([^\n]*ap: version\.ap /.test(src("module/actions.mjs")));
console.log("  zoneRows reads the cause; areafx.mjs and aura.mjs read an Aura's rows through insideFor (no normInside left):",
  has("module/fxrules.mjs", "insideFor(zone?.inside, zone?.cause)"), has("module/areafx.mjs", "insideFor(r.inside, cause)") && !has("module/areafx.mjs", "normInside("),
  has("module/aura.mjs", "insideFor(r.inside, cause)") && !has("module/aura.mjs", "normInside("));
console.log("  the editor: each row's When, read-only (stage 6 edits it):", /whenLine\(row\.when/.test(src("module/fxsheet.mjs")) || /whenLine\(x\.when/.test(src("module/fxsheet.mjs")));
console.log("  no card-name check in module/ (a quoted name):", !/["'`]Burning Ground/.test(["fxrules.mjs", "areafx.mjs", "aura.mjs", "zone.mjs", "fxsheet.mjs"].map(f => src("module/" + f)).join("\n").replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")));
