// Run with: node tools/tests/run.mjs (or node tools/tests/t602.mjs)
// v0.0.887 (Lucas, 2026-12-20, the Acolyte's spells; "Do as a feature and I think the wisp should also be like it, an auto trigger thing"):
// a Feature that goes off by itself (moment.mjs isAutoFeature), the fact X:resists and a Zone row's terms about the creature it affects
// (Ashfall), and a damage rule about the damage its bearer takes (Anoint in Ash: triggers.mjs matchingTriggers).
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => "id" }, applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { get: () => false }, user: { id: "gm", isGM: true }, users: [], combat: null, messages: { contents: [] } };
globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {};
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const M = await import(ROOTURL + "module/moment.mjs");
const T = await import(ROOTURL + "module/triggers.mjs");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- a Feature that goes off by itself");
const act = sys => ({ system: sys });
const TR = { moment: "stateChange", when: ["target:is:self", "target:becomes:down"] };
check("a trigger on no Reaction goes off by itself", M.isAutoFeature(act({ trigger: TR })) === true);
check("a Reaction, an Action used as one, or no trigger: not", [act({ trigger: TR, reaction: true }), act({ trigger: TR, reactionUse: true }), act({}), act({ trigger: { moment: "" } })].every(i => !M.isAutoFeature(i)));
check("its trigger is no issue; as an Interrupt it is", FR.itemIssues({ trigger: TR, reactsTo: "self" }).length === 0 && FR.itemIssues({ trigger: TR, reactsTo: "self", reactionKind: "interrupt" }).some(x => /can't be an Interrupt/.test(x)));

console.log("--- X:resists (Ashfall)");
const view = yes => ({ uuid: "A.x", resists: s => yes && s === "fire" });
const Z = v => new FA.FactSet("Z", { target: v, cause: null, origin: null, aim: null }, { fills: ["target", "cause", "origin", "aim"] });
check("target:resists:fire holds for a creature with it, fails without", FA.testWhen(["target:resists:fire"], Z(view(true))).answer === "holds" && FA.testWhen(["target:resists:fire"], Z(view(false))).answer === "fails");
check("{ not } is the Zone's: obscured only without it", FA.testWhen([{ not: "target:resists:fire" }], Z(view(false))).answer === "holds" && FA.testWhen([{ not: "target:resists:fire" }], Z(view(true))).answer === "fails");
check("the term is valid, its words read", FA.termIssues("target:resists:fire", { point: "Z" }).length === 0 && /no Fire Resistance or Immunity/.test(FR.whenText([{ not: "target:resists:fire" }])), FR.whenText([{ not: "target:resists:fire" }]));
const mk = dmgMods => ({ uuid: "A.y", system: { dmgMods }, effects: [], items: [] });
check("resistsOf reads the creature's line: Resistance, Immunity; not a Weakness", RQ.resistsOf(mk("Resistance Fire 2"), "fire") && RQ.resistsOf(mk("Resistance Psychic 3, Weakness Holy 3, Immunity Cold"), "cold") && !RQ.resistsOf(mk("Weakness Fire 2"), "fire") && !RQ.resistsOf(mk(""), "fire"));
const rows = [{ row: "obscuringTerrain", affects: "everyone", level: "obscured", when: [{ not: "target:resists:fire" }] }, { row: "difficultTerrain", affects: "everyone", when: [{ atLeast: ["cause:ap", 3] }] }];
const kept = FR.insideFor(rows, { ap: 2 });
check("insideFor keeps a row whose terms are about the creature (read for each one later); a cause term still decides", kept.length === 1 && kept[0].row === "obscuringTerrain", kept);
check("rowTargetTerms gives them", JSON.stringify(FR.rowTargetTerms(kept[0])) === JSON.stringify([{ not: "target:resists:fire" }]));

console.log("--- a damage rule about the damage it takes (Anoint in Ash)");
const rule = { ruleType: "atMoment", moment: "damage", when: ["target:is:self", "damage:subtype:fire"], does: "givesEffect", effect: { uuid: "Fx.catch", name: "Ash Catches" } };
console.log(FR.plainText(FR.sentence(FR.normRule(rule), {})));
check("it is no issue (target:is:self says whose)", FR.ruleIssues(rule).length === 0, FR.ruleIssues(rule));
const anointed = { uuid: "A.t", name: "Lonny", system: { tags: [] }, items: [], effects: [{ id: "e1", name: "Anointed in Ash", rules: [FR.normRule(rule)] }] };
const attacker = { uuid: "A.s", name: "Templar", system: { tags: [] }, items: [], effects: [] };
const hit = sub => T.matchingTriggers(attacker, anointed, [{ sub, total: 5, pool: "B" }]).map(h => h.fxUuid);
check("Fire damage to the bearer gives it the Effect; another subtype doesn't", JSON.stringify(hit("Fi")) === '["Fx.catch"]' && hit("Sl").length === 0, [hit("Fi"), hit("Sl")]);
check("the bearer's own rule isn't read as the dealer's", T.matchingTriggers(anointed, attacker, [{ sub: "Fi", total: 5 }]).length === 0);

// v0.0.889 (Lucas: "Option 2, do on all last stand cards"): a Last Gasp Reaction goes off by itself, and what stops Reactions stops it
{ const { readFileSync } = await import("node:fs"); const m = readFileSync(new URL("../../module/moment.mjs", import.meta.url), "utf8");
  check("a Last Gasp Reaction is used by itself", m.includes("const auto = isAutoFeature(item) || (!!item.system.reaction && isLastGasp(item));"));
  check("its row still passes blockedWhy (Staggered, Frequency, cost)", m.includes("(item.system.reaction ? await blockedWhy(actor, item) : \"\")")); }

console.log("--- an Area's creatures by their terms (v0.0.891, Censer Smoke)");
const W = [{ not: "target:resists:fire" }], area = { size: 1, shape: "burst", within: 6, targets: "all", when: W };
check("Censer Smoke's Area when is no issue", FR.areaWhenIssues({ areaCfg: area }).length === 0 && FR.itemIssues({ areaCfg: area }).length === 0, FR.areaWhenIssues({ areaCfg: area }));
check("a when with no Area, or a term not about the creature, is an issue", FR.areaWhenIssues({ areaCfg: { size: 0, when: W } }).some(x => /without an Area/.test(x)) && FR.areaWhenIssues({ areaCfg: { ...area, when: [{ atLeast: ["cause:ap", 2] }] } }).some(x => /about the creature/.test(x)));
check("its words", /^Only a creature .*no Fire Resistance or Immunity\.$/.test(FR.areaWhenSentence(W)), FR.areaWhenSentence(W));
check("areaTargetFits: in without Fire Resistance, out with it, in with no terms", RQ.areaTargetFits(W, mk("")) && !RQ.areaTargetFits(W, mk("Resistance Fire 2")) && RQ.areaTargetFits([], mk("Resistance Fire 2")));

console.log("--- a movement Reaction that disrupts the movement (v0.0.899, Not One Step)");
const NOS = { reaction: true, trigger: { moment: "movement", when: ["user:enemy", { atMost: ["user:distance", 2] }] }, reactsTo: "user", heldAction: { t3: "disrupt" } };
check("doesAt: a Tier 3 disrupts, a Tier 2 doesn't; each Tier has its own result; none never", M.doesAt(NOS, 3) === "disrupt" && !M.doesAt(NOS, 2) && M.doesAt({ heldAction: { t2: "cancelStretches" } }, 2) === "cancelStretches" && !M.doesAt({}, 3));
check("Not One Step's heldAction is no issue", FR.itemIssues(NOS).length === 0, FR.itemIssues(NOS));
check("an unknown value, or one on a Reaction at another moment, is an issue", FR.itemIssues({ ...NOS, heldAction: { t3: "stops" } }).some(x => /isn't a value here/.test(x)) && FR.itemIssues({ ...NOS, trigger: { moment: "damage", when: ["user:enemy"] } }).some(x => /only a Reaction at a movement/.test(x)));

console.log(fails ? `${fails} FAILED` : "all ok");
