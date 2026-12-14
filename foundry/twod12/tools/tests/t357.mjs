// Run with: node tools/tests/run.mjs (or node tools/tests/t357.mjs)
// Pack 3 (v0.0.607): Stage 0 canonical rules & Feature.hooks retirement, unified Details tab across all 8 item hosts,
// spatial unification (repeatable carries[], Guard-only Aura, reload-safe seedInside, unified Zone HT in areafx.mjs),
// and deletion of the 6 retired legacy files (hazard.mjs, fxdetails.mjs, condnum.mjs, settingsmigrate.mjs, settings.hbs, preds.hbs).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
class Base { constructor(o) { this.options = o; } }
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), mergeObject: (a, b) => ({ ...a, ...b }), escapeHTML: s => String(s ?? "") } });
const api = deep(), sheets = deep(), apps = deep();
api.HandlebarsApplicationMixin = C => C; sheets.ItemSheetV2 = Base; apps.api = api; apps.sheets = sheets; foundry.applications = apps;
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "RegionDocument", "JournalEntry", "Scene", "Application", "FormApplication", "CombatTracker", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [] };
globalThis.canvas = { ready: true, grid: { size: 100, getOffset: ({ x, y }) => ({ i: Math.floor(y / 100), j: Math.floor(x / 100) }) }, tokens: { placeables: [] } };
globalThis.game = { items: [], packs: [], settings: { get() { return false; } }, user: { isGM: true, id: "gm" }, i18n: { localize: s => s }, combat: null };
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;

const { TwoD12ItemSheet } = await import(ROOTURL + "module/item-sheet.mjs");
const C = await import(ROOTURL + "tools/content.mjs");
globalThis.game = { items: [], packs: [], settings: { get() { return false; } }, user: { isGM: true, id: "gm" }, i18n: { localize: s => s }, combat: null };
const HK = await import(ROOTURL + "module/hooks.mjs");
const MV = await import(ROOTURL + "module/move.mjs");
const MS = await import(ROOTURL + "module/mastery.mjs");
const ST = await import(ROOTURL + "module/states.mjs");
const AU = await import(ROOTURL + "module/aura.mjs");
const AF = await import(ROOTURL + "module/areafx.mjs");
const ZN = await import(ROOTURL + "module/zone.mjs");
const FS = await import(ROOTURL + "module/fxsheet.mjs");

console.log("--- 1. Stage 0 canonical rules & Feature.hooks retirement");
const stage0Files = ["bestiary.json", "paladin.json", "archer.json", "gear.json"];
const stage0Legacy = stage0Files.filter(f => {
  const txt = fs.readFileSync(ROOT + "../../book/cards/stage0/" + f, "utf8");
  return /"hooks"\s*:|"settings"\s*:/.test(txt);
});
console.log("stage0 JSON files with legacy hooks/settings:", stage0Legacy.length ? stage0Legacy.join(",") : "none");

const byName = (n, t) => C.allDocs.find(d => d.name === n && (!t || d.type === t)) ?? C.actors.flatMap(a => a.items ?? []).find(i => i.name === n && (!t || i.type === t));
const checkCards = ["Judge", "Sworn Blade", "Kindled Wrath", "Shifting Aim", "Steady Draw", "Thrill of the Kill", "Cornered", "Drifting", "Armor of Faith", "Roving Judgment", "Lean and Loose", "Blade and Bow", "Fleet", "Divine Vigil", "Bow Mastery"];
// v0.0.750 (final-spec 4.7): Armor of Faith's and Blade and Bow's rules left the card files (no reader for "a Reaction used", no fact for the last
// Strike's traits): their automationNote says what the players do, until those are built
const ruleless = new Set(["Armor of Faith", "Blade and Bow"]);
const badCards = checkCards.filter(n => {
  if (ruleless.has(n)) { const d = byName(n); return !d || d.system?.rules?.length || !/^Not automated yet/.test(d.system?.automationNote ?? ""); }
  const d = byName(n);
  return !d || !(d.system?.rules?.length > 0) || (d.system?.hooks?.length > 0) || (d.system?.settings?.length > 0);
});
console.log("all 15 canonical Stage 0 / class cards carry rules[] and zero hooks/settings:", badCards.length === 0, badCards.join(","));

const mkActor = (items, sys = {}) => ({ type: "character", uuid: "Actor.a", system: { escalation: 6, bloodied: false, powerMod: 2, ...sys }, items, effects: [] });
const rv = byName("Roving Judgment", "feature"), ll = byName("Lean and Loose", "feature"), af = byName("Armor of Faith", "feature");
const sb = byName("Sworn Blade", "feature"), sd = byName("Steady Draw", "feature"), fl = byName("Fleet", "feature");
const dr = byName("Drifting", "feature"), co = byName("Cornered", "feature"), sa = byName("Shifting Aim", "feature"), kw = byName("Kindled Wrath", "feature"), tk = byName("Thrill of the Kill", "feature");
console.log("effectiveAp Roving Judgment (Judge 1 AP -> 0):", HK.effectiveAp(mkActor([rv]), { name: "Judge", system: { markKind: "judge" }, getFlag: () => "" }, { ap: 1 }),
  "| Lean and Loose (Leaning 1 AP -> 0):", HK.effectiveAp(mkActor([ll]), { system: {}, getFlag: () => "leaning" }, { ap: 1 }));
console.log("basicLineRules Sworn Blade + Steady Draw:", HK.actionLineRules(mkActor([sb, sd]), { system: {}, flags: { twod12: { basic: "basicWeaponAttack" } } }).map(x => `${x.item.name}:${HK.lineState(x.rule)}:${HK.spendDeCount(x.rule)}`).join(", "));
// v0.0.763 (Lucas: "Build it so a card line works on any Action"): a card line whose `when` names Smite is on Smite's card, not the Basic Attack's
const sbSmite = { ...sb, system: { ...sb.system, rules: (sb.system.rules ?? []).map(r => ({ ...r, when: ["action:name:smite"] })) } };
const onCard = it => HK.actionLineRules(mkActor([sbSmite]), it).length;
console.log("actionLineRules on Smite:", onCard({ name: "Smite", system: {}, flags: { twod12: { basic: "" } } }), "| on the Basic Attack:", onCard({ name: "Basic Attack", system: {}, flags: { twod12: { basic: "basicWeaponAttack" } } }));
// v0.0.767 (Lucas on v0.0.765: the line didn't show on Smite): a Feature's after-Tier line is on every Version's block (Smite's 2 AP and 3 AP)
{
  const CM = await import(ROOTURL + "module/cardmodel.mjs");
  const sm = byName("Smite", "action"), smItem = { id: "Smite", name: "Smite", type: "action", getFlag: () => "", flags: { twod12: { basic: "" } }, system: { ...sm.system, traits: new Set(sm.system.traits ?? []), versions: sm.system.versions ?? [] } };
  const m = CM.cardModel(smItem, { actor: mkActor([sbSmite]) });
  console.log("Smite's Versions with the Strained line:", m.versions.map(v => `${v.ap} AP ${(v.resolved ?? v.lines).filter(l => l.label === "Strained").length}`).join(", "));
}
console.log("evadeBonus Fleet:", HK.evadeBonus(mkActor([fl])), "| isDrifting:", MV.isDrifting(mkActor([dr])), "| non-drifting:", MV.isDrifting(mkActor([])));
// v0.0.750 (stage 5): Cornered is a rule with a `when` (stateBoonChips is gone; modifierList reads it)
{ const RQ = await import(ROOTURL + "module/rulequery.mjs"); const cr = (co.system.rules ?? [])[0]; const h = b => RQ.ruleHolds(cr, RQ.rollFacts(mkActor([co], { bloodied: b }), new Set(["body", "__action"]), { name: "Shove" }));
  console.log("Cornered's when (bloodied Shove / healthy):", h(true), "/", h(false)); }
console.log("startMasteryOf Shifting Aim:", MS.startMasteryOf(mkActor([sa])).map(m => `${m.from}:${m.trait}:${m.value}`).join(","), "| escHooksOf Kindled Wrath + Thrill:", ST.escHooksOf(mkActor([kw, tk])).map(h => `${ST.hookSite(h)}:${h.source}`).join(","));

console.log("--- 2. Unified Details tab across all 8 item hosts & clean data.mjs / saveUpdate");
const dt = src("module/data.mjs");
console.log("data.mjs rulesFields() on all 8 hosts:", (dt.match(/rulesFields\(\)/g) ?? []).length === 8,
  "| legacy fields gone:", !dt.includes("settingsField") && !dt.includes("modifiersField") && !dt.includes("hooks: new ArrayField") && !dt.includes("defenses: new ArrayField") && !dt.includes("properties: str()"));
const hosts = ["effect", "feature", "talent", "weapon", "armor", "gear", "folk"];
const tabResults = [];
for (const h of hosts) {
  const sh = Object.create(TwoD12ItemSheet.prototype);
  Object.defineProperty(sh, "item", { value: { type: h, name: `Test ${h}`, system: { rules: [], rulesOn: true, ends: {}, ifAppliedAgain: {}, zone: {}, where: "onCreature" }, uuid: `Item.${h}`, getFlag: () => null } });
  const html = await sh._fxTab();
  tabResults.push(`${h}:${html.includes("fr-box") || html.includes("fr-")}`);
}
console.log("_fxTab renders for all 7 non-action hosts:", tabResults.join(" "), "| Action mounts rulesTab:", src("module/item-sheet.mjs").includes("rulesTab: await this._fxTab()"));
const saved = FS.saveUpdate([], { duration: { until: "endOfTurn" } }, "effect", {}, null, "onCreature", null, { stacking: "replace" });
console.log("saveUpdate canonical keys only:", Object.keys(saved).sort().join(", "), "| no legacy keys:", ["system.settings", "system.conditions", "system.linked", "system.expireOn", "system.noReactions"].every(k => !(k in saved)));

console.log("--- 3. Spatial unification (repeatable carries[], Guard-only Aura, reload-safe seedInside, unified Zone HT)");
const threeCarryAura = { ruleType: "aura", size: 2, inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { uuid: "Item.fx1", name: "Bless" } }, { row: "givesEffect", affects: "enemies", effect: { uuid: "Item.fx2", name: "Dread" } }, { row: "givesEffect", affects: "everyone", effect: { uuid: "Item.fx3", name: "Glow" } }], outlineColor: "#d4a62a", fillColor: "#d4a62a" };
const guardOnlyAura = { ruleType: "aura", size: 2, inside: [{ row: "gainsGuard", affects: "allies", alsoOrigin: true, amount: 3 }], outlineColor: "#3fb68b", fillColor: "#3fb68b" };
const tokAura = {
  id: "t1", x: 0, y: 0, document: { id: "t1", x: 0, y: 0, width: 1, height: 1, disposition: 1 },
  actor: { uuid: "Actor.pal", system: {}, effects: [{ id: "e1", name: "Triple", disabled: false, flags: { twod12: { rules: [threeCarryAura] } }, getFlag: (s, k) => k === "rules" ? [threeCarryAura] : undefined }, { id: "e2", name: "Ward", disabled: false, flags: { twod12: { rules: [guardOnlyAura] } }, getFlag: (s, k) => k === "rules" ? [guardOnlyAura] : undefined }], items: [] }
};
const srcs = AU.sourcesOf([tokAura]);
console.log("aura.sourcesOf emits 3 carries + 1 draw-only Guard aura:", srcs.length, srcs.map(s => s.aura.fxUuid || "(draw-only)").join(", "));
canvas.tokens.placeables = [tokAura];
const areas = AF.areasNow({ regions: [] }, { fresh: true });
console.log("areasNow includes Guard-only Aura:", areas.length, areas.map(a => `${a.name}:guard=${a.rows.some(r => r.row === "gainsGuard")}`).join(","));
canvas.tokens.placeables = [];

const zPlan = ZN.zonePlan(
  [{ id: "z1", zone: { name: "Sanctum", cells: ["1,1"], originUuid: "Actor.pal", originDisposition: 1, inside: threeCarryAura.inside } }],
  [
    { id: "ally", disposition: 1, actorUuid: "Actor.ally", cells: [{ i: 1, j: 1 }] },
    { id: "foe", disposition: -1, actorUuid: "Actor.foe", cells: [{ i: 1, j: 1 }] }
  ]
);
console.log("zonePlan repeatable carries[]: ally gets", [...(zPlan.get("ally")?.values() ?? [])].map(x => x.rule.fxUuid).sort().join("+"), "| foe gets", [...(zPlan.get("foe")?.values() ?? [])].map(x => x.rule.fxUuid).sort().join("+"));

const htScene = {
  regions: [{ id: "r1", getFlag: (s, k) => k === "zone" ? { name: "Fire", cells: ["2,2"], inside: [{ row: "hazardousTerrain", affects: "everyone", patterns: ["entering", "turn"], damage: [{ dice: "1d6", pool: "B", subtype: "Fi" }] }] } : null }],
  tokens: [{ id: "tokIn", x: 200, y: 200, width: 1, height: 1, actor: { uuid: "Actor.g" } }, { id: "tokOut", x: 0, y: 0, width: 1, height: 1, actor: { uuid: "Actor.h" } }]
};
const seeded = AF.seedInside(htScene);
console.log("reload-safe seedInside: tokIn seeded", seeded.get("tokIn")?.has("z|r1"), "| tokOut empty", seeded.get("tokOut")?.size === 0, "| hazardIn (2,2)/(0,0):", AF.hazardIn([{ i: 2, j: 2 }], htScene), AF.hazardIn([{ i: 0, j: 0 }], htScene));
const sj = JSON.parse(src("system.json")), en = JSON.parse(src("lang/en.json"));
console.log("RegionBehavior hazard removed from system.json & en.json:", !("hazard" in sj.documentTypes.RegionBehavior) && !("hazard" in en.TYPES.RegionBehavior),
  "| template.mjs uses zone outline/fill color:", src("module/template.mjs").includes("zone?.outlineColor || zone?.fillColor"));

console.log("--- 4. All 6 retired legacy files deleted & zero stray references");
const retired = ["module/hazard.mjs", "module/fxdetails.mjs", "module/condnum.mjs", "module/settingsmigrate.mjs", "templates/parts/settings.hbs", "templates/parts/preds.hbs"];
console.log("retired files deleted:", retired.every(f => !fs.existsSync(ROOT + f)), retired.filter(f => fs.existsSync(ROOT + f)).join(",") || "all 6 gone");
const stripComments = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const allCode = [...fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs")).map(f => "module/" + f), "templates/item-sheet.hbs", "templates/actor-sheet-pc.hbs"];
const stray = allCode.filter(f => /hazard\.mjs|fxdetails\.mjs|condnum\.mjs|settingsmigrate\.mjs|parts\/settings\.hbs|parts\/preds\.hbs/.test(stripComments(src(f))));
console.log("stray imports/references in module/ and templates/:", stray.length ? stray.join(",") : "none");
