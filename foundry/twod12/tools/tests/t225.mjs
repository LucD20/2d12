// Run with: node tools/tests/run.mjs (or node tools/tests/t225.mjs)
// v0.0.327 PACK ZONE (Lucas's design: archive/mockups/zone-prototype.html, option A; the brief's "Zone (placed on the map)" section): the shared
// "what it does inside" rows (Aura and Zone), the Zone's sentence and Ends, Who resolution, the Hazard's turn-cycle limit, the preview's footprints,
// the view, and Consecrated Ground (its real card).
// v0.0.750 (the Effect redesign, stage 5; final-spec 2.10): an area's `inside` is a list of rows ({ row, affects, alsoOrigin, ... }); Ends by their new names.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const say = (z, ctx = {}) => R.plainText(R.zoneSentence(z, { originName: "Nari", ...ctx }));
const rows = (...l) => R.normInside(l);

console.log("--- each row alone, every Who and the origin");
for (const affects of ["allies", "enemies", "everyone"]) for (const alsoOrigin of [false, true]) {
  const o = alsoOrigin ? { alsoOrigin } : {};
  console.log(`${affects}${alsoOrigin ? " + origin" : ""}:`, R.insideSentences(rows({ row: "givesEffect", affects, ...o, effect: { uuid: "X" } }), { originName: "Nari", names: { X: "Consecrated" } }).map(R.plainText).join(" "),
    "|", R.insideSentences(rows({ row: "heals", affects, ...o, amount: "1d4" }), { originName: "Nari" }).map(R.plainText).join(" "),
    "|", R.insideSentences(rows({ row: "difficultTerrain", affects, ...o }), { originName: "Nari" }).map(R.plainText).join(" "));
}
console.log(R.insideSentences(rows({ row: "hazardousTerrain", affects: "everyone", damage: [{ dice: "1d8", pool: "B", subtype: "Fi" }, { dice: "1d4", pool: "M", subtype: "Ps" }], effect: { uuid: "B" } }), { originName: "Nari", names: { B: "Burning" } }).map(R.plainText).join(" "));
console.log(R.insideSentences(rows({ row: "hazardousTerrain", affects: "enemies", alsoOrigin: true, patterns: ["movement"], damage: [{ dice: "1d6", pool: "B" }] }), { originName: "Nari" }).map(R.plainText).join(" "));
console.log("summaries:", rows({ row: "givesEffect", affects: "enemies", effect: { uuid: "X" } }, { row: "heals", affects: "allies" }, { row: "hazardousTerrain", affects: "enemies", damage: [{ dice: "1d8", subtype: "Fi" }] }, { row: "difficultTerrain", affects: "enemies" }).map(r => R.rowSummary(r, { names: { X: "Consecrated" } })).join(" | "));
console.log("averages: 1d4", R.diceAvg("1d4"), "| 2d6 + 1", R.diceAvg("2d6 + 1"), "| 1d4 + @origin.pow", R.diceAvg("1d4 + @origin.pow"));

console.log("--- the Zone's sentence and Ends (the book's Chapter 3 fire example; Consecrated Ground's real card)");
const fire = { area: "setHere", shape: "emanation", size: "2", inside: [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, damage: [{ dice: "1d8", pool: "B", subtype: "Fi" }] }] };
console.log(say(fire), R.zoneEndsSentence({ duration: { until: "rounds", rounds: 2 } }, { originName: "Drak" }));
const cg = { area: "fromAction", inside: [{ row: "givesEffect", affects: "enemies", effect: { uuid: "C" } }, { row: "heals", affects: "allies", amount: "1d4" }] };
console.log(say(cg, { names: { C: "Consecrated Ground (1 Bane)" }, action: { area: "2 / 3 Emanation" } }), R.zoneEndsSentence({ duration: { until: "rounds", rounds: 3 } }, { originName: "Nari" }));
console.log([["burst", "2"], ["line", "4"], ["emanation", "@origin.pow"]].map(([shape, size]) => R.zoneAreaText({ area: "setHere", shape, size })).join(" | "));
for (const e of [{}, { duration: { until: "endOfEncounter" } }, { originBecomes: ["down"] }, { someoneEndsIt: { who: "origin", ap: 1 } }, { someoneEndsIt: { who: "originOrCreatureInReach", ap: 2 } }, { duration: { until: "rounds", rounds: 1 }, originBecomes: ["down"], someoneEndsIt: { who: "origin", ap: 1 } }, { originPlacesAgain: true }])
  console.log(R.zoneEndsSentence(e, { originName: "Nari" }));

console.log("--- Who resolution (a neutral counts as an enemy; the origin only through alsoOrigin)");
console.log(["ally", "enemy", "neutral", "origin"].map(k => `${k}: ${["allies", "enemies", "everyone"].map(affects => `${affects} ${R.rowReaches({ row: "heals", affects }, { originDisposition: 1, disposition: { ally: 1, enemy: -1, neutral: 0, origin: 1 }[k], isOrigin: k === "origin" })}`).join(", ")}`).join(" | "));
console.log("the origin with alsoOrigin:", R.rowReaches({ row: "heals", affects: "allies", alsoOrigin: true }, { isOrigin: true }), "| no row:", R.rowReaches(null, { disposition: 1 }));

console.log("--- an Aura's rows; a placed Zone's rows");
const aura = R.normRule({ ruleType: "aura", size: 2, inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { uuid: "W" } }] });
console.log("an Aura's rows:", JSON.stringify(aura.inside), "| twice:", JSON.stringify(R.normRule(aura)) === JSON.stringify(aura));
console.log("a placed Zone's rows, for its cause:", JSON.stringify(R.zoneRows({ inside: [{ row: "heals", affects: "allies", amount: "1d4" }, { row: "givesEffect", affects: "enemies", effect: { uuid: "C" }, when: [{ atLeast: ["cause:ap", 3] }] }], cause: { ap: 2 } }).map(r => r.row)));

console.log("--- Hazard: Entering and Turn share one hit per turn-cycle; Movement each time");
const { htMayHit, entered } = R;
console.log("entering, hit this cycle:", htMayHit("entering", [2, 1], { round: 2, turn: 3, own: 1 }), "| turn after an entering hit this cycle:", htMayHit("turn", [2, 1], { round: 2, turn: 1, own: 1 }), "| next cycle:", htMayHit("turn", [2, 1], { round: 3, turn: 1, own: 1 }), "| movement:", htMayHit("movement", [2, 1], { round: 2, turn: 1, own: 1 }));
console.log("entered:", JSON.stringify(entered(new Set(["a"]), new Set(["a", "b"]))));
console.log("patterns: none written", R.htPatterns({}).join("+"), "| movement only", R.htPatterns({ patterns: ["movement"] }).join("+"));

console.log("--- the preview's footprints (Set here)");
console.log("Emanation 1, 2:", R.previewCells("emanation", 1).cells.size, R.previewCells("emanation", 2).cells.size, "| Burst 1, 2:", R.previewCells("burst", 1).cells.size, R.previewCells("burst", 2).cells.size, "| Line 4:", R.previewCells("line", 4).cells.size);

console.log("--- the view");
const m = { host: "effect", name: "Consecrated Ground", rules: [R.defaultRule("senses", { light: { bright: 1, dim: 2 } })], where: "onMap", originName: "Nari", canPlace: true, zone: cg, ends: { duration: { until: "rounds", rounds: 3 } },
  zoneAction: { name: "Consecrated Ground", cost: "2/3 AP", freq: "Daily", area: "2 / 3 Emanation", dist: "10 sq." }, items: { C: { name: "Consecrated Ground (1 Bane)", type: "effect" } } };
const h = V.fxTabHtml(m), hc = V.fxTabHtml({ ...m, where: "onCreature" });
console.log("on the map: the sections:", ["Where it is", "The area", "What it does inside", "On the map", "Ends"].every(t => h.includes(`<h3>${t}`)), "| no rule list:", !h.includes("fl-what"), "| the Action's card:", /Area: 2 \/ 3 Emanation · Distance: 10 sq\./.test(h));
const hE = V.fxTabHtml({ ...m, add: "@ends" });   // v0.0.753: a Zone's "+ Add an ending" offers its four, no Save and no Action of its own
console.log("the Zone's Ends: no Save and no They use an Action offered:", !hE.includes('data-f="ends.save"') && !hE.includes('data-f="ends.theyUseAction"'), "| Someone uses an Action:", hE.includes('data-f="ends.someoneEndsIt"'), "| no EoT:", !h.includes('data-v="endOfTurn"'));
console.log("the tip:", /<b>Consecrated Ground<\/b> 2 \/ 3 Emanation\. Enemies inside gain Consecrated Ground \(1 Bane\)\. Allies inside heal 1d4 at the start of each of their turns\. Lasts 3 rounds\./.test(h));
console.log("on a creature: the rule list, and the Zone's settings kept:", hc.includes("fl-what") && !hc.includes("<h3>The area"), "| Set here has the preview and Place on the map:", /fr-zpv/.test(V.fxTabHtml({ ...m, zone: { ...cg, area: "setHere" } })) && /data-fr="placeZone"/.test(V.fxTabHtml({ ...m, zone: { ...cg, area: "setHere" } })));
const all4 = R.normRule({ ruleType: "aura", id: "a4", size: 2, inside: Object.keys(R.ROW_KINDS).map(row => ({ row, affects: "allies" })) });
const ah = V.fxTabHtml({ host: "effect", name: "Beacon", rules: [all4], sel: "a4", line: "row:inside.0" });   // v0.0.753: each row a line
console.log("the Aura pane: a row of each kind, each with its Who and 'And this creature itself':", Object.keys(R.ROW_KINDS).every((k, i) => ah.includes(`data-ln="row:inside.${i}"`)) && ah.includes('data-f="inside.0.affects"'), ah.includes("And this creature itself"), "| + a row:", ah.includes('data-ws="@rows:inside"'));
const up = V.saveUpdate([], { duration: { until: "rounds", rounds: 3 } }, "effect", { C: "Consecrated Ground (1 Bane)" }, cg, "onMap", { area: "2 / 3 Emanation" });
console.log("a save writes the Zone and its hover text:", JSON.stringify(up["system.zone"]), "|", up["system.autoHover"]);
