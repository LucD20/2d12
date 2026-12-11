// Run with: node tools/tests/run.mjs (or node tools/tests/t500.mjs)
// v0.0.744 (Lucas, on folding Burning Ground (3 AP) into Burning Ground: "Merge"): an inside row's `when` (fxrules.mjs normInside / insideFor). A
// Zone's or an Aura's row (Carries, Heals, Guard, Hazard, Difficult Terrain) may hold terms over the context of the Action that placed or gave it
// (context:ap:3); the row works only when they hold. Burning Ground is one Effect: its Difficult Terrain row works from the 3 AP Version only.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } };
globalThis.game = { system: { version: "0.0.744" }, settings: { get: () => false } };
const F = await import(ROOTURL + "module/fxrules.mjs");
const pack = (p, f) => JSON.parse(fs.readFileSync(`${ROOT}packs/_source/${p}/${f}`, "utf8"));
const J = x => JSON.stringify(x);

console.log("--- 1. the row's `when`: normalized, kept only when it has terms (a Zone's rows don't grow a key)");
const a = F.normInside({ diff: { on: true, who: "all", self: true, when: ["context:ap:3", "nonsense", { not: "context:tier:1" }] }, heal: { on: true, when: [] } });
console.log("  diff.when:", J(a.diff.when), "| heal has a when key:", "when" in a.heal, "| ht has one:", "when" in a.ht);
const c = F.normInside({ carries: [{ on: true, who: "enemies", fx: "X", when: ["context:ap:2"] }, { on: true, who: "allies", fx: "Y" }] });
console.log("  a carry's when:", J(c.carry.when), J(c.carries[0].when), "| the second carry has none:", !("when" in c.carry2));
console.log("  normInside twice is the same:", F.sameData(F.normInside(a), a), F.sameData(F.normInside(c), c));
const aura = F.normRule({ kind: "aura", id: "r1", size: "2", inside: { diff: { on: true, who: "enemies", when: ["context:ap:3"] } } });
const sp = F.sparseRule(aura);
console.log("  an Aura rule, sparse:", J(sp.inside), "| round trip:", F.sameData(F.normRule(sp), aura));
const none = F.normRule({ kind: "aura", id: "r2", size: "2", inside: { diff: { on: true } } });
console.log("  no when: the sparse rule names none:", !J(F.sparseRule(none)).includes("when"));

console.log("--- 2. its words");
const bg = pack("effects", "burning-ground.effect.json");
console.log("  Burning Ground's zone.inside.diff:", J(bg.system.zone.inside.diff));
console.log("  sentence:", F.plainText(F.zoneSentence(bg.system.zone, { originName: "Kaela", action: { area: "1 / 2 Burst" } })));
console.log("  summary:", F.insideSummary(bg.system.zone.inside, "diff"), "|", F.insideSummary(c, "carries", { names: { X: "Marked", Y: "Shielded" } }));
console.log("  autoHover:", bg.system.autoHover);
console.log("  a not term:", F.plainText(F.insideSentences({ heal: { on: true, who: "allies", formula: "1d4", when: [{ not: "context:ap:1" }] } }, { originName: "Kaela" }).join(" ")));

console.log("--- 3. insideFor / zoneRows: the row works only when its terms hold for the placing Action's context");
const zoneOf = ctx => ({ name: "Burning Ground", rows: bg.system.zone.inside, ...(ctx === undefined ? {} : { ctx }) });
for (const [label, ctx] of [["3 AP", { action: "Burning Ground", ap: 3, traits: ["fire", "spell", "area"] }], ["2 AP", { action: "Burning Ground", ap: 2, traits: ["fire"] }],
  ["AP \"3\" (a string)", { ap: "3" }], ["0 AP", { ap: 0 }], ["AP null (unknown)", { ap: null }], ["no AP key", { action: "Burning Ground" }], ["no ctx", undefined], ["ctx null", null]]) {
  const r = F.zoneRows(zoneOf(ctx));
  console.log(`  ${label}: Difficult ${r.diff.on} · Hazard ${r.ht.on} (${r.ht.list.map(d => d.dice + " " + d.sub).join(", ")}) · when kept ${J(r.diff.when)}`);
}
const both = F.insideFor({ carry: { on: true, fx: "X", when: ["context:tier:3"] }, guard: { on: true, when: [{ not: "context:ap:3" }] } }, { tier: 3, ap: 3 });
console.log("  a Tier 3, 3 AP context: carry", both.carry.on, J(both.carries.map(x => x.on)), "· guard (not 3 AP)", both.guard.on);
const lower = F.insideFor({ carry: { on: true, fx: "X", when: ["context:tier:3"] } }, { tier: 2 });
console.log("  a Tier 2 context: carry", lower.carry.on, J(lower.carries.map(x => x.on)));
console.log("  insideFor doesn't change what it reads:", F.sameData(F.normInside(bg.system.zone.inside), bg.system.zone.inside) || J(bg.system.zone.inside.diff));
console.log("  a legacy Zone (rules, no rows) as before:", J(F.zoneRows({ rules: [{ who: "enemies", fxUuid: "U" }] }).carries.map(x => [x.who, x.fx, x.on])));

console.log("--- 4. one Effect: the card's two Versions place it; the (3 AP) Effect is gone");
const files = fs.readdirSync(`${ROOT}packs/_source/effects`);
console.log("  effects named Burning Ground*:", files.filter(f => f.startsWith("burning-ground")).join(", "));
const act = pack("actions", "burning-ground.action.json"), uu = `Compendium.twod12.effects.Item.${bg._id}`;
console.log("  the Versions' Effects:", act.system.versions.map(v => `${v.ap} AP ${v.area ?? ""}`.trim() + ": " + (v.fx?.all ?? []).map(x => (x.uuid === uu ? "Burning Ground" : x.uuid)).join(", ")).join(" | "));
console.log("  no pack, content or card names the (3 AP) Effect:", ![src("tools/content.mjs"), fs.readFileSync(`${ROOT}../../book/cards/stage0/spells.json`, "utf8"),
  ...["actions", "effects", "pcs"].flatMap(p => fs.readdirSync(`${ROOT}packs/_source/${p}`).map(f => fs.readFileSync(`${ROOT}packs/_source/${p}/${f}`, "utf8")))].some(t => t.includes("Burning Ground (3 AP)")));

console.log("--- 5. the readers and the AP's way to the Zone");
const has = (f, s) => src(f).includes(s);
console.log("  template.mjs: the Zone's ctx takes the caller's AP, else the card's:", has("module/template.mjs", 'ap: ctx?.ap ?? ctx?.message?.getFlag?.("twod12", "action")?.ap ?? null'));
console.log("  actions.mjs: an Action's area passes its Version's AP (one Version, or the dialog's), the self Zone its own:",
  has("module/actions.mjs", "actUuid: item.uuid, ap: placeAp }"), has("module/actions.mjs", "{ token: selfToken, ap: version.ap }"));
console.log("  zoneRows reads the ctx; areafx.mjs and aura.mjs read an Aura's rows through insideFor (no normInside left):",
  has("module/fxrules.mjs", "return insideFor(zone.rows, zone.ctx)"), has("module/areafx.mjs", "insideFor(r.inside, context)") && !has("module/areafx.mjs", "normInside("),
  has("module/aura.mjs", "insideFor(r.inside, context)") && !has("module/aura.mjs", "normInside("));
console.log("  the editor: each row's Only control and its handler:", has("module/fxsheet.mjs", '["Only", insideWhenRows(`${base}.when`, row.when)]'), has("module/fxsheet.mjs", "[data-fr-iwhen]"));
console.log("  no card-name check in module/ (a quoted name):", !/["'`]Burning Ground/.test(["fxrules.mjs", "areafx.mjs", "aura.mjs", "zone.mjs", "fxsheet.mjs"].map(f => src("module/" + f)).join("\n").replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")));
