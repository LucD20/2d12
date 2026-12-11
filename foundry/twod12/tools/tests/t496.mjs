// Run with: node tools/tests/run.mjs (or node tools/tests/t496.mjs)
// v0.0.739 (the Effects engine, Stage 3): one formula resolver (module/formula.mjs). Every old evaluator is now a wrapper of resolve: evalFormula
// (fxrules), evalSpeed (speedmods), evalStat (automation), evalExpr (refs) and the per-creature Rally heal (inline.mjs). Parity: t496-frozen.json
// holds what the five old evaluators gave (frozen before the code changed); each row must give the same, except the rows listed as widened
// (formulas the old readers refused that now read). Then @value, @self, @context, has( ), numberOf, and no `Function(` left in module/ but calc.mjs.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => true }, time: { worldTime: 0 }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [] };
const actorFull = { name: "Kaela", system: { powerMod: 3, weaponMod: 1, signatureMod: 3, attributes: { body: 1, mind: 2, appeal: 0, instinct: 1 }, stage: 1, level: 2, moveSpeed: 5, speed: 6, pool: 20, rallyHeal: 4, reach: 1 }, items: [{ name: "Battering Charge" }], effects: [{ name: "Rimebrand (2)" }] };
const actorBare = { name: "Bare", system: { attributes: {} }, items: [], effects: [] };
const FORMULA = ["", "0", "1", "-1", "2", "+3", "2 + @origin.pow", "@origin.pow", "1 + @origin.pow", "@target.body*2", "floor(@target.body / 2)", "ceil(@target.body ÷ 2) × 2",
  "floor(@origin.pow/2)", "ceil(7/2)", "7/2", "2x3", "2×3", "6÷4", "3 − 1", "(1+2)*3", "-(-2)", "0.5*3", "@target.stage", "@origin.sig + @origin.wpn", "@target.mind - @target.appeal",
  "@target.instinct", "@origin.zzz", "@origin.speed", "@origin.pow + banana", "1d6", "min(1,2)", "max(2,3)", "1/0", "2 +", "abc", "floor(", "()", "2--1", "3(2)"];
const DICE = ["", "1d6", "1d4", "1", "1d6 + @origin.pow", "2d6! + @origin.pow", "1d8!", "[Boons]d4!", "!1d8", "1dd6", "abc", "floor(1d6/2)", "@origin.zzz", "3d6 × 2"];
const SPEED = ["floor(speed/2)", "0", "-1", "2", "speed", "walk+1", "move*2", "ceil(speed*0.5)", "min(speed, 3)", "max(2,floor(speed/2))", "round(speed/4)", "abs(-2)", "FLOOR(Speed/2)",
  "@origin.pow", "speed/0", "", "abc", "2x3", "speed+2*has(Battering Charge)", "speed - 1.5", "(speed+1)/2"];
const STAT = ["power + 2", "signature", "ceil(level/2)", "3", "alert(1)", "Power Modifier", "[mod]", "@origin.pow + 1", "weapon*2", "7/2", "-7/2", "stage", "pow", "", "abc", "body+mind+appeal+instinct", "max(power, weapon)"];
const EXPR = ["speed", "1", "floor(speed/2)", "3", "speed+2*has(Battering Charge)", "has(Battering Charge)", "has(Rimebrand)", "has(Nothing)", "max(2,floor(speed/2))", "walk/2", "move/2", "body+1",
  "pow+2", "power", "wpn", "weapon", "sig", "stage", "min(speed, 3)", "-5", "7/2", "hp", "hp/4", "rally", "reach", "level", "level+walk/2", "zzz", "", "speed/0", "1/3", "(walk+1)*2", "abs(-3)", "round(2.5)"];
const RALLY = [["rp*2", 0, 0], ["rp*3", 0, 0], ["rp*2", 2, 1], ["rp + pow", 3, 1], ["rp/3", 0, 0], ["rp*mod", 3, 2], ["rp*2.5", 0, 0]];
const FX = await import(ROOTURL + "module/fxrules.mjs"), RF = await import(ROOTURL + "module/refs.mjs"), SM = await import(ROOTURL + "module/speedmods.mjs"), AU = await import(ROOTURL + "module/automation.mjs");
const FM = await import(ROOTURL + "module/formula.mjs"), RQ = await import(ROOTURL + "module/rulequery.mjs");
const frozen = JSON.parse(fs.readFileSync(new URL("./t496-frozen.json", import.meta.url), "utf8"));
const vals = { origin: FX.refValues(actorFull), target: FX.refValues(actorFull) }, bare = { origin: FX.refValues(actorBare), target: FX.refValues(actorBare) };
const rally = (f, pow, mod, rp) => FM.resolve(f, { vars: { rp, pow, mod } }, { round: "round", min: 0 }).value;   // inline.mjs amountFor
const now = {
  formula: FORMULA.map(f => [f, FX.evalFormula(f, vals), FX.evalFormula(f, bare)]),
  dice: DICE.map(f => [f, FX.evalFormula(f, vals, { dice: true })]),
  speed: SPEED.map(f => [f, SM.evalSpeed(f, 6), SM.evalSpeed(f, 5)]),
  stat: STAT.map(f => [f, AU.evalStat(f, actorFull), AU.evalStat(f, actorBare)]),
  expr: EXPR.map(f => [f, RF.evalExpr(f, actorFull), RF.evalExpr(f, actorBare)]),
  rally: RALLY.map(([f, pow, mod]) => [f, pow, mod, [0, 4, 7].map(rp => rally(f, pow, mod, rp))])
};
// What the old readers refused and the one resolver reads (one grammar and one name table for all): table.formula.
const WIDENED = new Set(["formula:@origin.speed", "formula:min(1,2)", "formula:max(2,3)", "formula:2--1", "speed:2x3", "stat:stage", "stat:pow"]);
const num = x => (x && typeof x === "object" ? { ok: x.ok, value: x.value } : x);   // a number and whether it read (error words may differ)
let same = 0;
for (const [table, rows] of Object.entries(now)) {
  rows.forEach((row, i) => {
    const old = frozen[table][i], key = `${table}:${row[0]}`;
    if (old[0] !== row[0]) throw new Error(`the case table moved at ${key}`);
    const a = JSON.stringify(old.slice(1).map(num)), b = JSON.stringify(row.slice(1).map(num));
    if (a === b) { same++; return; }
    if (!WIDENED.has(key)) throw new Error(`parity broken at ${key}: ${a} -> ${b}`);
    console.log(`widened ${key}: ${a} -> ${b}`);
  });
}
console.log(`parity: ${same} rows give what the old evaluators gave, ${WIDENED.size} widened`);
const rv = FX.refValues(actorFull);
console.log("refValues keeps the old names:", frozen.refValues.every((o, i) => { const n = FX.refValues([actorFull, actorBare, null][i]); return Object.entries(o).every(([k, v]) => n[k] === v); }), "| and reads the whole table:", Object.keys(rv).length === FM.NAME_KEYS.length);

console.log("--- the new names");
const R = (f, scope, o) => JSON.stringify(FM.resolve(f, scope, o));
const me = FM.valuesOf(actorFull);
console.log("@value:", R("@value * 2", { value: 3 }), R("@value", {}));
console.log("@self:", R("@self.pow + @self.speed", { self: me }), "| bare names read @self:", R("floor(speed/2) + pow", { self: me }), "| no self:", R("speed", {}));
console.log("@context:", R("@context.tier + 1", { context: { tier: 3 } }), "| missing, zero:", R("@context.ap", { context: {} }), "| missing, fail:", R("@context.ap", { context: {} }, { missing: "fail" }));
console.log("has( ):", R("2*has(Battering Charge) + has(Nothing)", { has: n => RF.hasNamed(actorFull, n) }), "| no creature:", R("has(X)", {}));
console.log("aliases:", ["pow", "power", "wpn", "weapon", "sig", "signature"].map(k => `${k}=${me[k]}`).join(" "));
console.log("rounding:", ["none", "ceil", "trunc", "round"].map(r => `${r} ${FM.resolve("7/2", {}, { round: r }).value}/${FM.resolve("-7/2", {}, { round: r }).value}`).join(", "), "| min 0:", FM.resolve("-3", {}, { min: 0 }).value);
console.log("errors:", ["@origin.zzz", "@foo.pow", "1d6", "2 +", "floor(1,2)", "a$b", "1/0"].map(f => `${f}: ${FM.resolve(f, { origin: me }).error}`).join(" | "));
console.log("words:", FX.formulaWords("@value * 2 + @self.pow + @context.tier + @origin.speed"));

console.log("--- numberOf (rulequery): the bearer, the origin, the value");
const giver = { name: "Giver", documentName: "Actor", system: { powerMod: 5, attributes: {} }, items: [], effects: [] };
globalThis.fromUuidSync = u => (u === "Actor.giver" ? giver : null);
const fx = { name: "Mantle", origin: "Actor.giver", flags: { twod12: { value: 2 } } };
console.log("origin from the effect:", RQ.numberOf("2 + @origin.pow", { actor: actorFull, effect: fx }), "| given origin:", RQ.numberOf("2 + @origin.pow", { actor: actorFull, effect: fx, origin: actorFull }),
  "| @value from the effect:", RQ.numberOf("@value * 3", { actor: actorFull, effect: fx }), "| given:", RQ.numberOf("@value", { actor: actorFull, value: 4 }),
  "| target:", RQ.numberOf("@target.body + @self.mind", { actor: actorFull }), "| trunc:", RQ.numberOf("7/2", { actor: actorFull }), "| fallback:", RQ.numberOf("1d6", { actor: actorFull, fallback: 1 }),
  "| context:", RQ.numberOf("@context.tier", { actor: actorFull, context: { tier: 3 } }));

console.log("--- no Function( left");
const left = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs") && f !== "calc.mjs").filter(f => /(?<![\w.])Function\(/.test(fs.readFileSync(ROOT + "module/" + f, "utf8")));
console.log("files with Function( outside calc.mjs:", left.length ? left.join(", ") : "none");
if (left.length) throw new Error("Function( is back");
console.log("oldFormula gone:", !fs.readdirSync(ROOT + "module").some(f => fs.readFileSync(ROOT + "module/" + f, "utf8").includes("oldFormula")));
