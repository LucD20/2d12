// Run with: node tools/tests/run.mjs (or node tools/tests/t510.mjs)
// v0.0.752 (the Effect redesign, stage 6: the editor as a listing; foundry/mockups/fx-editor/, fx-picker/decisions.md 11):
// a rule's lines in the sentence's order (keyword, words from the sentence's clause, stored name), a run of one keyword shown once, the `when`
// edits (added where the sentence puts it, "or…", "unless", a value, a number, remove), "+ Add" offering only what the rule can read,
// a new rule kept as a draft until it holds what its type needs, and the name search (one result for each name, its places listed).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const X = await import(ROOTURL + "module/fxlines.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, ok, why ? `(${why})` : ""); if (!ok) bad.push(label); };
const say = l => `${l.showKw ? l.kw : "·"} ${l.words}  [${l.stored}]`;

console.log("--- 1. a rule as its listing");
const fire = R.normRule({ id: "f2", ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Item.heat", name: "Heat" },
  effectValue: { how: "raiseBy", amount: 1, max: 5 }, oncePer: "turn",
  when: ["action:trait:fire", "action:trait:spell", { atLeast: ["action:paid", 2] }, { not: "action:with-release" }] });
const lst = X.ruleListing(fire, { names: { "Item.heat": "Heat" } });
for (const l of lst.lines) console.log("  ", say(l));
check("the moment first, then the when lines, then the rest", lst.lines[0].id === "p:moment" && lst.lines.slice(1, 5).every(l => l.id.startsWith("w:")));
check("a run of \"if\" shows it once", lst.lines.slice(1, 4).map(l => l.showKw).join() === "true,false,false");
check("\"unless\" is its own keyword, shown", lst.lines[4].kw === "unless" && lst.lines[4].showKw && lst.lines[4].neg);
check("the words are the sentence's clauses", lst.lines[1].words === "with a [Fire] Action" && !/^while /.test(lst.lines[4].words));
const orRule = R.normRule({ id: "o", ruleType: "rolls", boonsAndBanes: { boons: 1 }, when: [{ or: ["action:trait:fire", "action:trait:cold"] }] });
const ol = X.ruleListing(orRule).lines.filter(l => l.id.startsWith("w:"));
console.log("   an or:", ol.map(say).join(" | "));
check("an \"or\" of one slot is a line for each alternative, \"or\" always shown", ol.length === 2 && ol[1].kw === "or" && ol[1].showKw && ol[1].sub);

console.log("--- 2. the `when` edits");
let w = X.addTerm(["self:bloodied"], "action:trait:fire");
check("a term is added where the sentence puts it (the Action before the bearer)", w[0] === "action:trait:fire" && w[1] === "self:bloodied", JSON.stringify(w));
w = X.addAlt(w, 0, "action:trait:cold");
check("or… makes an or", JSON.stringify(w[0]) === '{"or":["action:trait:fire","action:trait:cold"]}');
w = X.negateAt(w, 1);
check("make it unless", JSON.stringify(w[1]) === '{"not":"self:bloodied"}');
w = X.setValueAt(w, 0, 1, "spell");
check("a value changed in an alternative", w[0].or[1] === "action:trait:spell");
w = X.removeAt(w, 0, 0);
check("an or left with one is that term", w[0] === "action:trait:spell");
w = X.setNumberAt(X.addTerm(w, X.termFor("action:paid", "", { op: "atLeast", n: 2 })), 1, -1, { op: "atMost", n: 3 });
check("a number's word and value", JSON.stringify(w.find(t => t.atMost)) === '{"atMost":["action:paid",3]}', JSON.stringify(w));
check("removing the last term leaves no when", X.removeAt(["self:bloodied"], 0) === undefined);

console.log("--- 3. + Add offers only what the rule can read");
const fam = r => new Set(X.familiesFor(r).slots.flatMap(s => s.fams.map(f => f.key)));
const roll = fam(R.normRule({ ruleType: "rolls", boonsAndBanes: { boons: 1 } })), stat = fam(R.normRule({ ruleType: "stats", stat: "speed", amount: 1 }));
check("a roll's rule offers the Action's traits and the target", roll.has("action:trait") && [...roll].some(k => k.startsWith("target:")));
check("a standing number offers no Action and no target", !stat.has("action:trait") && ![...stat].some(k => k.startsWith("target:")));
check("a flag already in the list isn't offered again", !fam(R.normRule({ ruleType: "stats", stat: "speed", amount: 1, when: ["self:bloodied"] })).has("self:bloodied"));
const fx = X.familiesFor(R.normRule({ ruleType: "stats", stat: "speed", amount: 1 }));
console.log("   a standing rule:", fx.slots.map(s => `${s.title} ${s.fams.length}`).join(", "), "| not offered:", fx.left.length);
const menu = V.fxTabHtml({ host: "effect", name: "T", rules: [{ ...R.defaultRule("stats", { stat: "speed", amount: 1 }), id: "s" }], sel: "s", add: true });
check("the menu lists the parts and the slots (v0.0.761: no \"Not offered here\" note)", menu.includes('data-fr="addpart"') && menu.includes('data-fr="addfam"') && !menu.includes("Not offered here."));
check("the menu offers no family the rule can't read", [...menu.matchAll(/data-fam="([^"]+)"/g)].every(m => stat.has(m[1])));

console.log("--- 4. the editor's markup");
const open = V.fxTabHtml({ host: "feature", name: "Fireblood", rules: [fire], sel: "f2", line: "w:3", names: { "Item.heat": "Heat" } });
check("a closed rule is its sentence; the opened one its lines", V.fxTabHtml({ host: "feature", rules: [fire] }).includes('data-fr="open"') && !V.fxTabHtml({ host: "feature", rules: [fire] }).includes('data-fr="line"') && open.includes('data-fr="line"'));
check("an opened term has or…, make it if/unless and remove", ["wor", "wneg", "wrm"].every(a => open.includes(`data-fr="${a}"`)));
check("a number term opens its number", V.fxTabHtml({ host: "feature", rules: [fire], sel: "f2", line: "w:2" }).includes('data-fr="wnum"'));
check("the grey stored name shows", open.includes('<code class="fl-hint">action:trait:fire</code>'));
check("no new hover texts", !/data-tooltip|title="/.test(open + menu));

console.log("--- 5. a new rule");
check("an empty rule is a draft, with what it needs", X.draftNeeds(R.defaultRule("grants")).startsWith("A Grants rule needs"));
check("a rule that holds its line is stored at once", X.draftNeeds(R.defaultRule("stats", { stat: "speed", amount: 1 })) === "");
const dr = { ...R.defaultRule("limits"), id: "d" };
const dh = V.fxTabHtml({ host: "effect", name: "T", rules: [], draft: dr, sel: "d" });
check("the draft shows, marked not saved", dh.includes("Not saved yet.") && dh.includes('data-rid="d"'));
const t = X.tidyRule(R.normRule({ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, empowered: { amount: 1 } }));
check("a part that no longer applies is cleared", !t.empowered && !!t.boonsAndBanes);

console.log("--- 6. the name search");
const idx = [{ name: "Fire Bolt", place: "World items" }, { name: "Fire Bolt", place: "Kaela" }, { name: "Firestorm", place: "Spells" }, { name: "Shove", place: "Basic" }];
const res = V.searchNames(idx, "fire", "action");
console.log("  ", res.list.map(x => `${x.name} (${x.places.join("; ")}) ${x.fact}`).join(" | "));
check("one result for each name, its places listed", res.list.length === 2 && res.list[0].places.length === 2 && res.list[0].fact === "action:name:fire-bolt");
check("fewer than 2 letters list nothing", V.searchResultsHtml(null) === "");
check("no Dialog in the editor", !/DialogV2|new Dialog\(/.test(fs.readFileSync(new URL("module/fxsheet.mjs", ROOTURL), "utf8")));
console.log("--- 7. (v0.0.753) the Ends and an area's rows as listings, each with its own `when`");
const ends = { duration: { until: "rounds", rounds: 2 }, theyUseAction: { when: ["action:trait:attack", { not: "action:trait:move" }] }, save: { attribute: "body", dc: 13 } };
const el = X.endsLines(ends, { originName: "Ogre Chieftain" });
for (const l of el) console.log("  ", say(l));
check("each ending a line, in the list's order, its own when under it", el.map(l => l.id).join() === "e:duration,e:save,e:theyUseAction,w@ends.theyUseAction:0,w@ends.theyUseAction:1" && el[3].ws === "ends.theyUseAction" && el[3].sub);
check("an ending's when is read when the Action is used", X.whereReads("ends.theyUseAction").points.join() === "U2" && X.whereReads("ends.theyUseAction").host === "effect" && X.whereReads("ends.theyUseAction").readers.length === 1 && X.whereReads("zone.inside.0").host === "zone");
const zf = new Set(X.familiesFor({ when: [] }, X.whereReads("zone.inside.0")).slots.flatMap(x => x.fams.map(f => f.key)));
check("a Zone row's menu offers no Action", ![...zf].some(k => k.startsWith("action:")) && zf.size > 0);
const rows = [{ row: "hazardousTerrain", affects: "enemies", patterns: ["entering"], damage: [{ dice: "1d6", pool: "B" }], when: [{ not: "self:condition:prone" }] }, { row: "heals", affects: "allies", amount: "1d4", alsoOrigin: true }];
const rl = X.rowLines("zone.inside", rows, {});
for (const l of rl) console.log("  ", say(l));
check("each row a line, \"for\" who, its when under it", rl.length === 3 && rl[0].kw === "for" && rl[1].ws === "zone.inside.0" && rl[1].neg && rl[2].words.startsWith("allies and its origin"));
const eh = V.fxTabHtml({ host: "effect", name: "Hex", rules: [], ends, line: "w@ends.theyUseAction:1" });
check("an ending's term opens its edits, scoped to the ending", eh.includes('data-fr="wneg" data-i="1" data-j="-1" data-ws="ends.theyUseAction"'));
const em = V.fxTabHtml({ host: "effect", name: "Hex", rules: [], ends, add: "ends.theyUseAction" });
check("the ending's Only when… offers the Action's families, scoped", em.includes('data-fam="action:trait" data-ws="ends.theyUseAction"'));
const zm = V.fxTabHtml({ host: "effect", name: "Embers", where: "onMap", rules: [], ends: {}, zone: { area: "setHere", inside: rows }, add: "@ends" });
check("a Zone offers its four endings only", ["duration", "originBecomes", "someoneEndsIt", "originPlacesAgain"].every(k => zm.includes(`data-f="ends.${k}"`)) && !zm.includes('data-f="ends.save"'));
check("an empty Ends says it lasts until removed", V.fxTabHtml({ host: "effect", name: "X", rules: [], ends: {} }).includes("Lasts until removed."));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
