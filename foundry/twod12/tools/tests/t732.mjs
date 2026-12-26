// Run with: node tools/tests/run.mjs t732 (build the packs first)
// v0.1.FX (Effects review C3, H12, H13): the check reads the values. It read a rule's keys and conditions only, so "stat": "sped" passed and gave
// "+1 to every Defense", { "boon": 1 } gave nothing, "@origin.powr" counted 0, with no word. (1) Each wrong value is one issue, with its reason. (2) The
// same for Ends, "if it's applied again" and a Zone. (3) No false alarm: every shipped item (the packs and book/cards) and 20,000 rules written right.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const mod = m => import(new URL(`../../module/${m}.mjs`, import.meta.url).href);
const R = await mod("fxrules"), C = await mod("fxcode"), { TWOD12 } = await mod("config");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 900)}` : ""}`); };
const theirs = o => ({ ruleType: "rolls", whoseRolls: "theirs", ...o }), stat = (s, o) => ({ ruleType: "stats", stat: s, ...o });
const me = ["user:is:self"];

console.log("--- 1. one wrong value, one issue");
const WRONG = [
  stat("sped", { amount: 1, countsAs: "bonus" }),
  { ruleType: "atMoment", moment: "movement", does: "damage", dice: "1d6", when: me },
  { ruleType: "atMoment", moment: "turnEnd", does: "heals", dice: "1d4", when: me },
  { ruleType: "aura", size: 2, inside: [{ row: "difficultTerrain", affects: "enemies" }, { row: "dificultTerrain", affects: "enemies" }] },
  { ruleType: "aura", size: 2, inside: [{ row: "difficultTerrain", affect: "enemies" }] },
  theirs({ boonsAndBanes: { boon: 1 } }), theirs({ boonsAndBanes: { boons: 9 } }), theirs({ empowered: { amount: 3 } }),
  theirs({ extraDamage: [{ dice: "1d6", tier: 3 }] }), theirs({ extraDamage: [{ dice: "1d6", tiers: 3 }] }), theirs({ extraDamage: [{ dice: "1d6", tiers: [3, 4] }] }),
  theirs({ extraDamage: [{ dice: "banana + 2x" }] }), theirs({ extraDamage: [{ dice: "1d4 + @origin.powr" }] }), theirs({ lessDamage: { dice: "1d6 +" } }),
  { ruleType: "rolls", whoseRolls: "againstThem", extraDamage: [{ dice: "[Boons]d4" }] },
  theirs({ ignores: { conditions: "dazed" } }),
  stat("guard", { amount: "@origin.powr" }), stat("guard", { amount: "2 +" }), stat("speed", { amount: "1d4", countsAs: "bonus" }),
  stat("resistance", { subtype: "Fire", amount: 3 }), stat("frequencyUses", { frequency: "daily" }), stat("defense", { defense: "armour", amount: 1, countsAs: "bonus" }),
  { ruleType: "grants", effect: "Goaded" }, { ruleType: "limits", movement: "notAllowed" }, { ruleType: "changesAction", what: "traits", gains: "strike, spel" },
  { ruleType: "senses", givesSense: { name: "Smell", range: 6, perceivesAs: "clear", needs: "scent" } },
  { ruleType: "limits", cantWillinglyMove: true, when: [{ atLeast: ["self:guard", "@self.pwo"] }] },
  { ruleType: "limits", cantWillinglyMove: true, when: ["self:condition:chillz"] }
];
for (const r of WRONG) { const i = R.ruleIssues(r, { host: "effect" }); check(`${JSON.stringify(r)}\n       ${i.join("\n       ") || "(nothing)"}`, i.length === 1, i); }
const typed = JSON.stringify(WRONG[0], null, 2), res = C.checkCode(typed, { host: "effect" });
check("the code view: an error on its line, so it can't be saved", res.rule === null && res.errors.length === 1 && res.errors[0].line === 3, res);

console.log("--- 2. Ends, if it's applied again, a Zone");
const said = R.itemIssues({ ends: { duration: "endOfTurn", save: { attribute: "bod", dc: 13 }, untilRest: true, theyUseAction: { lastThroughIt: true } }, ifAppliedAgain: { stacking: "add" }, zone: { shape: "circle", size: "@origin.pwo", inside: [{ row: "heals", affects: "allies", amount: "1d4 + x" }] } }, { host: "effect" });
for (const x of said) console.log(`     ${x}`);
check("one each", said.length === 8, said.length);

console.log("--- 3. no false alarm");
const files = [], walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const u = new URL(f.name + (f.isDirectory() ? "/" : ""), d); if (f.isDirectory()) walk(u); else if (f.name.endsWith(".json")) files.push(u); } };
walk(new URL("../../packs/_source/", import.meta.url)); walk(new URL("../../../../book/cards/", import.meta.url));
const bad = []; let read = 0;
/** Every object that holds rules, Ends or a Zone, wherever it is in a file (a card file holds its Effects beside its card). */
const scan = (o, at, host = "effect") => {
  if (Array.isArray(o)) return o.forEach(x => scan(x, at, host));
  if (!o || typeof o !== "object") return;
  const t = ["effect", "feature", "talent", "action", "weapon", "armor", "gear", "folk"].includes(o.type) ? o.type : host;
  if ((Array.isArray(o.rules) && o.rules.some(r => r?.ruleType)) || o.ends || o.zone?.inside) { read++; for (const x of R.itemIssues({ rules: Array.isArray(o.rules) ? o.rules : [], ends: o.ends, ifAppliedAgain: o.ifAppliedAgain, zone: o.zone }, { host: t })) if (!/^rule \d+: an empty when/.test(x)) bad.push(`${at}: ${x}`); }
  for (const [k, v] of Object.entries(o)) if (v && typeof v === "object" && k !== "regions") scan(v, at, t);   // a scene's Regions are Zones already placed, not items
};
for (const f of files) scan(JSON.parse(fs.readFileSync(f, "utf8")), f.href.split("/").at(-1));
check(`every shipped item (${read > 200 ? "more than 200 places with rules or Ends" : read})`, read > 200 && !bad.length, bad);

let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = l => l[Math.floor(rnd() * l.length)], may = (p = 0.5) => rnd() < p, some = (p, o) => (may(p) ? o : {});
const E = () => pick([{ uuid: "Compendium.x.1", name: "Flow" }, { name: "Flow" }]), subs = Object.keys(TWOD12.subtypes).filter(Boolean), dice = () => pick(["1d6", "2d4!", "@origin.pow", "3", "1d6! + 2", "floor(@self.level/2)d6"]);
const num = () => pick([0, 1, -2, 3, "@origin.pow + 1", "ceil(level/2)", "@value*2", "min(body, 3)"]), bb = () => ({ ...some(.5, { boons: 2 }), ...some(.5, { banes: 1 }), ...some(.3, { favored: true }), ...some(.3, { named: pick(["field", "pressure", "support", "item"]) }), ...some(.3, { timesValue: true }) });
const RULES = {
  rolls: () => { const w = pick(["theirs", "againstThem"]); return { whoseRolls: w, ...some(.6, { boonsAndBanes: bb() }), ...some(.3, { empowered: {} }), ...some(.4, { extraDamage: [{ dice: w === "theirs" ? pick([dice(), "[Boons]d4!", "2[D]", "1d4 + [Mod]", "(@value)d4", "1d6 + @cause.tier"]) : pick([dice(), "[Mod]"]), pool: pick(["B", "M"]), subtype: pick(["", "W", ...subs]), tiers: pick([[1, 2, 3], [3], [3, 2]]), ...some(.3, { effect: E() }), ...some(.3, { asAction: true }) }] }), ...some(.2, { lessDamage: { dice: dice() } }), ...some(.3, { ignores: { lowCover: may(), rangeBanes: pick(["", "one", "all"]), conditions: pick([[], ["prone", "Daunted"]]) } }), ...some(.2, { ignoresGuard: pick(["all", true, 5]) }), ...some(.3, { oncePer: "round" }), ...some(.3, { nextRollOnly: may() }) }; },
  stats: () => { const s = pick(["defense", "speed", "guard", "rally", "attributes", "frequencyUses", "resistance", "immunity", "surgeStart", "overcastRank", "sizeRank", "material", "coverGiven"]); return { stat: s, ...(["immunity", "frequencyUses", "material", "coverGiven"].includes(s) ? {} : { amount: s === "attributes" ? pick([1, "-@value"]) : s === "overcastRank" ? 1 : s === "rally" ? pick(["power + 2", "signature modifier", "[Mod]"]) : num() }), ...(s === "defense" ? { defense: pick(["every", "armor", "body"]), countsAs: pick(["bonus", "increase", "setTo"]) } : s === "speed" ? { countsAs: pick(["bonus", "atMost"]), ...some(.4, { minimum: pick([0, 3]) }) } : ["resistance", "immunity"].includes(s) ? { subtype: pick(subs) } : s === "attributes" ? { attributes: ["body", "mind"] } : s === "frequencyUses" ? { frequency: pick(["round", "encounter"]) } : s === "material" ? { material: pick(Object.keys(TWOD12.armorMaterials)) } : s === "coverGiven" ? { coverLevel: "low" } : {}) }; },
  actionPoints: () => ({ how: pick(["moreAtTurnStart", "regainsLess", "losesNow"]), amount: pick([1, 0, "@value"]), ...some(.3, { timesValue: true }) }),
  atMoment: () => ({ moment: "turnEnd", does: "damage", dice: dice(), ...some(.5, { pool: pick(["B", "M", ""]) }), ...some(.5, { subtype: pick(subs) }), ...some(.3, { oncePer: pick(["turn", "encounter"]) }) }),
  grants: () => (may() ? { effect: E(), ...some(.5, { effectValue: pick([{ how: "halfLevel", amount: 1 }, { how: "raiseBy", amount: 2, max: 3 }, { how: "raiseTo", amount: 2, max: 0 }]) }) } : { action: E(), actionAs: "uses", useCount: 2, apCost: 0, ...some(.5, { damageSubtype: "Fi" }), ...some(.5, { tierRiders: [{ tiers: [3], text: "x", onCritical: may() }] }) }),
  changesAction: () => pick([{ what: "startingMastery", masteryProperty: "projectile", masteryValue: 3, masteryCount: 1 }, { what: "distance", setTo: "10 squares" }, { what: "distance", plus: 3 }, { what: "traits", gains: "ranged, Strike" }, { what: "useOption", options: "unfailing", oncePer: "rest" }, { what: "toll", ap: 1, orSquares: 1, orEffect: E() }, { what: "surgeCost", amount: -1, oncePer: "turn" }, { what: "rollChoice", modifier: "signature", always: true }]),
  limits: () => ({ ...some(.5, { blocksActions: may() }), ...some(.4, { movement: { direction: "awayFromOrigin", is: "notAllowed" } }), ...some(.4, { movementMode: { mode: "climb", is: "native" } }), ...some(.3, { ignoresDrawbacks: ["bulky"] }) }),
  senses: () => ({ ...some(.4, { sight: "obscured" }), ...some(.4, { perceivedShift: -1, perceivedBy: "allies" }), ...some(.4, { light: { bright: 0, dim: 6, ...some(.5, { animation: { type: "torch" } }) } }), ...some(.4, { givesSense: { name: "Tremor", range: 5, perceivesAs: "obscured", needs: pick(["ground", "none", ""]) } }) }),
  aura: () => ({ size: pick([1, "reach", "@origin.pow"]), drawn: may(), inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: may(), effect: E() }, pick([{ row: "heals", affects: "everyone", amount: pick(["1d4", 2]) }, { row: "gainsGuard", affects: "allies" }, { row: "hazardousTerrain", affects: "enemies", patterns: ["turn", "entering"], damage: [{ dice: "1d6", pool: "B", subtype: "Fi" }] }, { row: "obscuringTerrain", affects: "everyone", level: "hidden", directions: ["in"] }])] }),
  coreBehavior: () => ({ behavior: pick(Object.keys(R.CORE_BEHAVIORS)) })
};
const alarms = new Map();
for (const [t, make] of Object.entries(RULES)) for (let i = 0; i < 2000; i++) { const r = { ruleType: t, ...make(), ...some(.3, { when: ["self:bloodied", { atLeast: ["self:guard", "body + 1"] }] }) }; for (const x of R.ruleIssues(r, { host: "effect" })) if (/isn't a value|isn't read here|is read as|can't be read \(|can't be read$|is a list|are read|nothing answers/.test(x) && !/split this rule/.test(x)) alarms.set(`${t} ${x}`, r); }
check("20,000 rules written right, as a person writes them (not the stored form)", !alarms.size, [...alarms].slice(0, 6));
console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
