// Run with: node tools/tests/run.mjs t745
// v0.1.13 (the Effects review, pack 3): { }, an item as text (24; itemcode.mjs, itemkeys.mjs); the Magic part of the Class sheet (23; classsheet.mjs);
// the warning of a rule on an Action that names another Action (25).
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import fs from "node:fs";
const H = await homebrew(), { K, R } = H, C = await K.mod("itemcode"), KEYS = await K.mod("itemkeys"), S = await K.mod("classsheet"), D = await K.mod("data"), FC = await K.mod("fxcode"), M = await K.mod("magic");
const MODELS = { action: "ActionData", feature: "FeatureData", talent: "TalentData", weapon: "WeaponData", armor: "ArmorData", gear: "GearData", effect: "EffectData", folk: "FolkData", class: "ClassData" };
const F = foundry.data.fields, ROOT = Object.fromEntries(Object.entries(MODELS).map(([t, m]) => [t, C.nodeOf(new F.SchemaField(D[m].defineSchema()), F)]));

console.log("--- every key of the schema has a field on its sheet, or words in itemkeys.mjs");
const V = "versions[].", L = "levels[].sections[].", list = s => s.trim().split(/\s+/);
// read by hand from the sheets: a new key goes here when its sheet has a field for it, else to itemkeys.mjs HIDDEN
const SHOWN = {
  action: [...list(`description slug category level traits targets distance requirements triggerText reaction reactionKind trigger reactsTo heldDamage heldLess takesTarget heldAction.t1 heldAction.t2 heldAction.t3 heldEffects chainStops castingTime reactionUse reqFlank flavor setup
    areaCfg.size areaCfg.shape areaCfg.within areaCfg.targets areaCfg.center areaCfg.keep areaCfg.rounds areaCfg.withinRange areaCfg.when prerequisites vs frequency escalation overcast.school overcast.stretches marksTarget markKind
    basicAttack basicRating weaponUse weaponNeeds automation automationNote rules`), ...list("ap surge spends.uuid spends.name spends.amount chooseX noTiers areaSize areaRounds t1 t2 t3 x1 x2 x3 critical effects after fx.all").map(k => V + k)],
  feature: list("description hover flavor actions slug category level talents escalationPassive automation automationNote rules"),
  talent: list("description hover flavor level frequency slug traits actions choiceLabel choiceCount choiceOptions rules group prereqs prereqMode automation automationNote theme"),
  weapon: list("description traits subtype puncture.amount puncture.material range reach thrownRange weaponGroup masteryGroup damage.t1 damage.t2 damage.t3 actions rules"),
  armor: list("description category material bonus ward worn rules"), gear: list("description quantity weight cost use rules"),
  effect: list("description slug hoverText isCondition negative hasValue valueOptional maxValue appliedToUser keepsAfterEncounter automation automationNote rules ends ifAppliedAgain where zone"),
  folk: list("description attributes.body attributes.mind attributes.appeal attributes.instinct pickTwo vigor resolve pickHealth speed reach size steadiness flavor features arts rules"),
  class: [...list(`description rallyMod speedMod healthHigh healthLow stepHigh1 stepLow1 stepHigh2 stepLow2 stepHigh3 stepLow3 modHigh modLow modOrder flavor
    magic.paths magic.schools magic.pathsFrom magic.schoolsFrom magic.startPaths magic.startSchools magic.pathOnly`), ...list("id title mode pick items pairs").map(k => L + k)]
};
const paths = (o, pre = "") => Object.entries(o).flatMap(([k, n]) => { const p = pre + k; return n.t === "o" && k !== "stateLines" && !/^damage\.t/.test(p) ? paths(n.k, `${p}.`) : n.t === "l" && n.of.t === "o" && ["versions", "levels", "sections"].includes(k) ? paths(n.of.k, `${p}[].`) : [p]; });
for (const t of Object.keys(MODELS)) {
  const all = paths(ROOT[t].k), has = new Set([...SHOWN[t], ...Object.keys(KEYS.HIDDEN[t]), ...Object.keys(KEYS.KEPT[t] ?? {}), ...Object.keys(KEYS.OLD[t] ?? {})]);
  check(`${t}: ${all.length} keys`, all.every(p => has.has(p)) && [...has].every(p => all.includes(p)), { "in neither": all.filter(p => !has.has(p)), "not in the schema": [...has].filter(p => !all.includes(p)) });
}

console.log("--- every shipped item, as text and back");
{
  const SRC = new URL("../../packs/_source/", import.meta.url), docs = [];
  (function walk(u) { for (const f of fs.readdirSync(u, { withFileTypes: true })) { if (f.isDirectory()) walk(new URL(`${f.name}/`, u)); else if (f.name.endsWith(".json")) { const j = JSON.parse(fs.readFileSync(new URL(f.name, u), "utf8")); for (const x of [j, ...(j.items ?? [])]) if (ROOT[x.type] && x.system) docs.push(x); } } })(SRC);
  // v0.1.31: a [Chain] whose links are Attacks can't be chained yet (foundry-backlog.md, LEVEL 2, the extensions): Arc Lightning is rolled a target at a time
  const KNOWN = { "Arc Lightning": /a card roll can't be chained yet/ }, known = [];
  const said = [], changed = [], warned = [];
  for (const d of docs) {
    const root = ROOT[d.type], text = C.itemToCode(d.system, d.type, root), r = C.checkItem(text, d.type, root, { name: d.name });
    if (r.errors.length && KNOWN[d.name]?.test(r.errors[0].text)) { known.push(d.name); continue; }
    if (r.errors.length) { said.push(`${d.name}: ${r.errors[0].text}`); continue; }
    if (r.warnings.length) warned.push(`${d.name}: ${r.warnings[0].text}`);
    const u = Object.keys(C.codeUpdate(r.value, d.system, d.type, root)).filter(k => !(k === "system.rules" && (d.system.rules ?? []).some(x => !x.id)));
    if (u.length) changed.push(`${d.name}: ${u.join()}`);
  }
  check("more than 900 of them, no error", docs.length > 900 && !said.length, [docs.length, said.slice(0, 5)]);
  check("saved with nothing typed: nothing is written", !changed.length, changed.slice(0, 5));
  check("the known gap is still there (delete it from KNOWN when it is built)", known.length === Object.keys(KNOWN).length, known);
  console.log("  warnings:", [...new Set(warned)].slice(0, 6).join(" | ") || "none");
}

console.log("--- the check");
const act = { category: "Test", traits: ["melee"], versions: [{ ap: 1 }] }, code = (o, t = "action", ctx = {}) => C.checkItem(typeof o === "string" ? o : JSON.stringify(o, null, 2), t, ROOT[t], ctx);
const first = r => (r.errors[0] ? `Line ${r.errors[0].line}: ${r.errors[0].text}` : r.warnings[0] ? `warning, line ${r.warnings[0].line}: ${r.warnings[0].text}` : "ok");
for (const [w, o, t] of [["a whole Action", act], ["a key misspelled", { ...act, noOfHandBane: true }], ["in a Version", { versions: [{ ap: 1, surg: 2 }] }], ["a text for a number", { versions: [{ ap: "2" }] }], ["half an AP", { versions: [{ ap: 1.5 }] }],
  ["a value outside the list", { ...act, frequency: "hourly" }], ["a trait that isn't one", { traits: ["meelee"] }], ["a list written as one value", { traits: "melee" }], ["what the system writes", { autoHover: "x" }], ["an old key", { repertoire: [] }, "class"],
  ["not read as JSON", '{\n  "category": "x",\n  "level" 2\n}'], ["the same key twice", '{\n  "category": "x",\n  "category": "y"\n}'], ["a key that does nothing", { ...act, engagedOk: true }],
  ["a rule's own issue, on its line", { rules: [{ id: "a", ruleType: "stats", stat: "sizeRank", amount: 1 }, { id: "b", ruleType: "stats", stat: "sizeRank", amount: 1, wen: [] }] }, "feature"], ["two rules with one id", { rules: [{ id: "a", ruleType: "stats", stat: "sizeRank", amount: 1 }, { id: "a", ruleType: "stats", stat: "sizeRank", amount: 2 }] }, "feature"],
  ["a key named as an object's own", { constructor: 1 }]]) console.log(`  ${w}: ${first(code(o, t))}`);

console.log("--- Save");
{
  const root = ROOT.action, stored = { category: "Test", level: 2, special: "x", trigger: { moment: "damage" }, autoHover: "old", versions: [{ ap: 1, surge: 1 }] };
  const up = C.codeUpdate({ category: "Test", versions: [{ ap: 2 }], rules: [{ ruleType: "stats", stat: "sizeRank", amount: 1 }] }, stored, "action", root);
  check("a key taken out goes back to its default", up["system.special"] === "" && up["system.level"] === ROOT.action.k.level.d && up["system.versions"][0].surge === 0, up);
  check("a key left as it was isn't written, nor what the system keeps", !("system.category" in up) && !("system.autoHover" in up), Object.keys(up));
  check("a map of keys is replaced whole (its old keys go)", "system.trigger" in up && !JSON.stringify(up["system.trigger"]).includes("damage"), up["system.trigger"]);
  check("a new rule gets an id", !!up["system.rules"][0].id, up["system.rules"]);
  const cl = C.codeUpdate({ levels: [{ sections: [{ title: "New", kind: "items" }] }] }, {}, "class", ROOT.class);
  check("a class's new section gets an id", !!cl["system.levels"][0].sections[0].id);
}

console.log("--- what it offers");
{
  const text = '{\n  "frequency": "e",\n  ""\n}', at = s => text.indexOf(s) + s.length, a = C.offersAt(text, at('"frequency": "e'), "action", ROOT.action), b = C.offersAt(text, at('\n  ""') - 1, "action", ROOT.action);
  check("a value's list, by what is typed", a.list.map(x => x.label).join() === "encounter", a.list);
  const k = C.keysFor("action", ROOT.action, "", ["frequency"]);
  check("the keys with no field come first, with their words", k[0].label === "ranks" && k[0].words && k[0].hidden && !k.some(x => ["frequency", "autoHover", "area"].includes(x.label)), k.slice(0, 2));
  check("a key's place offers keys", b?.list.length > 10);
  const html = C.itemCodeHtml({ type: "action", root: ROOT.action, name: "Test", text: '{\n  "special": "x"\n}', stored: "{\n}", locked: false });
  check("the list: what is written, what can be added, Save on", /data-cv="go" data-line="2"><b>special/.test(html) && /data-key="ranks"/.test(html) && !/data-key="special"/.test(html) && /data-cv="save">/.test(html));
  const shut = C.itemCodeHtml({ type: "action", root: ROOT.action, name: "Test", text: "{\n}", stored: "{\n}", locked: true });
  check("a locked compendium: read only, no Save, nothing to add", /readonly/.test(shut) && !/data-cv="(save|add)"/.test(shut));
}

console.log("--- the Magic part of the Class sheet");
{
  const raw = n => K.rawItem(n, "classes").system, txt = h => h.replace(/<[^>]+>/g, " ").replace(/&mdash;/g, "-").replace(/\s+/g, " ").trim();
  const part = (sys, edit = false) => { const h = S.classHtml(S.classModel(sys, { name: "X", edit, canEdit: true })), i = h.indexOf('<h2 class="is-h">Magic'); return i < 0 ? "none" : h.slice(i, h.indexOf('<h2 class="is-h">By Stage')); };
  for (const n of ["Sorcerer: Fire Bloodline", "Witch", "Kineticist", "Paladin"]) console.log(`  ${n}: ${txt(part(raw(n)))}`);
  console.log(`  Kineticist, Edit: ${txt(part(raw("Kineticist"), true))}`);
  let sys = raw("Paladin"); const go = o => { sys = { ...sys, ...S.magicClick(sys, o) }; return M.classMagicPlan(sys); }, spells = () => sys.levels[0].sections.filter(s => s.kind === "magic");
  const before = JSON.stringify(sys.levels);
  check("Paladin, Edit: None is lit, no list", /class="on"[^>]*data-value="none"/.test(part(sys, true)) && !part(sys, true).includes("mg-col"));
  let p = go({ act: "kind", value: "both" });
  check("turned on: 1 Path, 1 School, any of them, a Spells section of 2", p.pathBudget === 1 && p.schoolBudget === 1 && p.pathsFrom.length === M.PATH_KEYS.length && spells().length === 1 && spells()[0].pick === 2, p);
  check("the Magic step reads it", M.magicStepPlan(sys)?.spellBudget === 2);
  p = go({ act: "always", set: "paths", value: "veil" }); p = go({ act: "always", set: "paths", value: "fire" });
  check("two it always has: the number grows to 2", p.pathBudget === 2 && p.fixedPaths.join() === "fire,veil", p);
  p = go({ act: "can", set: "paths", value: "fire" });
  check("one it can't choose isn't one it always has", p.fixedPaths.join() === "veil" && !p.pathsFrom.includes("fire") && !sys.magic.pathsFrom.includes("fire"));
  p = go({ act: "can", set: "paths", value: "fire" });
  check("every one again: none is named", sys.magic.pathsFrom.length === 0);
  for (const k of M.PATH_KEYS) p = go({ act: "can", set: "paths", value: k });
  check("the last one stays, and the number with it", p.pathsFrom.length === 1 && p.pathBudget === 1, p);
  go({ act: "step", set: "spells", d: "1" });
  check("Spells: 3", spells()[0].pick === 3);
  p = go({ act: "step", set: "schools", d: "-1" });
  check("a School fewer: not below 1 (Paths only is the button for that)", p.schoolBudget === 1);
  p = go({ act: "kind", value: "path" });
  check("Paths only: no School", p.pathOnly && p.schoolBudget === 0 && !part(sys, true).includes('data-set="schools"'));
  go({ act: "kind", value: "none" });
  check("None: the class as it was", M.classMagicPlan(sys) === null && JSON.stringify(sys.levels) === before);
  sys = raw("Kineticist"); go({ act: "kind", value: "none" }); p = go({ act: "kind", value: "path" });
  check("a class with Gates: None and back, no Spells section made", p.pathOnly && !spells().length && !part(sys, true).includes("Paths and Schools"), sys.magic);
}

console.log("--- a rule on an Action that names another Action");
{
  const rule = w => ({ id: "a", ruleType: "stats", stat: "sizeRank", amount: 1, when: w }), is = (w, self = "gap-thrust", host = "action") => R.ruleIssues(rule(w), { host, self }).filter(x => /read only for that Action/.test(x));
  console.log("  Gap Thrust, only with Assess:", is(["action:name:assess"]).join());
  check("its own name, either of two with its own, or not another: no warning", !is(["action:name:gap-thrust"]).length && !is([{ or: ["action:name:assess", "action:name:gap-thrust"] }]).length && !is([{ not: "action:name:assess" }]).length);
  check("on a Feature: no warning", !is(["action:name:assess"], "", "feature").length);
  const r = FC.checkCode('{\n  "ruleType": "stats",\n  "stat": "sizeRank",\n  "amount": 1,\n  "when": ["action:name:assess"]\n}', { host: "action", self: "gap-thrust" });
  check("the rule's { } says it too, and saves", r.rule && r.warnings.length === 1 && r.warnings[0].line === 5, [r.errors, r.warnings]);
}
console.log("--- the Class sheet's Escalation line speaks to you (v0.1.14)");
{
  const L = n => S.hookLine([K.rawItem(n, "features").system]);
  check("a Strike misses you; an enemy you damaged", L("Swing and a Miss") === "An enemy misses you with a Strike" && L("Thrill of the Kill") === "An enemy you damaged since the start of your most recent turn goes Down", [L("Swing and a Miss"), L("Thrill of the Kill")]);
}
done();
