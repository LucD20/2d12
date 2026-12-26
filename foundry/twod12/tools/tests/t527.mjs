// Run with: node tools/tests/run.mjs (or node tools/tests/t527.mjs)
// v0.0.771 (P1, archive/foundry-plans/p1-plan.md section 4: "every roll knows its Action"): a chip's roll carries its card's Action. (a) The parse (action:<name>),
// the enricher's stamp (inline.mjs stampChip: the card's Action and its traits but the Attributes; @ShakeOff is Shake Off's), the roll's traits
// (rollsource.mjs chipTraits), the event (rulequery.mjs eventOf: a named Check or Save has an `action`), no issue for roll:save beside an action
// term. (b) The rules: the roller's own (`theirs`) and the target's (`againstThem`: one line on each creature whose rule holds, Lucas's Q2), a
// Tumble's Appeal roll is no Instinct roll, the chip's creatures are its roll's targets (C6; a vs: Check against several stays as before, P1b).
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const RS = await import(ROOTURL + "module/rollsource.mjs");
const BD = await import(ROOTURL + "module/basic-data.mjs");
const E = await import(ROOTURL + "module/effects.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const actor = (id, effects = []) => ({ id, uuid: `Actor.${id}`, name: id, type: "character", effects, statuses: new Set(), items: [], itemTypes: {}, system: { escalation: 0, attributes: { body: 2, mind: 1, appeal: 0, instinct: 1 } }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] });
const fxOf = (id, name, rules) => { const fl = { rules: rules.map(r => FR.normRule(r)) }; return { id, name, disabled: false, statuses: new Set(), origin: "", flags: { twod12: fl }, getFlag: (s, k) => fl[k] }; };
const itemOf = (key, o = {}) => ({ type: "action", name: BD.BASIC_ACTIONS[key].name, flags: { twod12: { basic: key } }, getFlag(s, k) { return this.flags.twod12[k]; }, system: { traits: new Set(BD.BASIC_ACTIONS[key].traits), slug: "" }, ...o });
const chip = (kind, text, item, attr) => RS.chipTraits(kind, IN.stampChip(kind, IN.parseInline(kind, text), item), attr);
const noFx = { id: "e", name: "X", origin: "", flags: { twod12: {} }, getFlag() { return undefined; } };
const me = actor("Sylwen");

console.log("--- (a) the chip, its roll, the event");
const p1 = IN.parseInline("Check", "reflex|dc:10|action:shove"), p0 = IN.parseInline("Check", "reflex|dc:10");
console.log("action:shove ->", p1.action, "| none written: has an action key", "action" in p0, "| action:Shake Off ->", IN.parseInline("Check", "body|action:Shake Off").action);
check("the parse", p1.action === "shove" && !("action" in p0));
const so = IN.parseInline("ShakeOff", "save");
console.log("@ShakeOff[save] anywhere:", so.action, JSON.stringify(so.actionOf));
const st = IN.stampChip("Check", IN.parseInline("Check", "appeal|roll:action|dc:targets"), itemOf("tumble"));
console.log("Tumble's chip, stamped:", st.action, JSON.stringify(st.actionOf), "| written action:aid kept:", IN.stampChip("Check", IN.parseInline("Check", "appeal|action:aid"), itemOf("tumble")).action);
console.log("not stamped: a @Save chip", "action" in IN.stampChip("Save", IN.parseInline("Save", "body"), itemOf("shove")), "| a Feature's text", "action" in IN.stampChip("Check", IN.parseInline("Check", "body"), { ...itemOf("shove"), type: "feature" }), "| no item", "action" in IN.stampChip("Check", IN.parseInline("Check", "body"), null));
console.log("a @Move chip on Charge's card:", IN.stampChip("Move", IN.parseInline("Move", "charge|distance:speed+2"), itemOf("charge")).action);
const tumbleA = chip("Check", "appeal|roll:action|dc:targets", itemOf("tumble"), "appeal"), aidA = chip("Check", "appeal|roll:action", itemOf("rouse"), "appeal");
const shake = RS.chipTraits("ShakeOff", so, "body"), bodySave = new Set(["body", "__save"]);
console.log("Tumble's Appeal roll:", [...tumbleA].join(","), "| Shake Off's Save:", [...shake].join(","), "| a @Save chip with action: written:", [...RS.chipTraits("Save", IN.parseInline("Save", "body|action:shove"), "body")].join(","));
const ev = t => RQ.eventOf(new Set(t)).action;
console.log("eventOf: __check + __name:tumble", ev(["__check", "__name:tumble", "instinct"])?.name, "| __save + __name:shake-off", ev(["__save", "__name:shake-off"])?.name, "| bare __check", ev(["__check"]), "| bare __save", ev(["__save"]), "| a named Check has no weapon", RQ.eventOf(new Set(["__check", "__name:x", "weapon"])).weapon);
check("a named Check or Save has its Action; a bare one none", ev(["__check", "__name:tumble"])?.name === "tumble" && ev(["__save", "__name:shake-off"])?.name === "shake-off" && ev(["__check"]) === null && ev(["__save"]) === null);
const gamb = { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 2 }, when: ["roll:save", "action:name:shake-off"] };
console.log("an armor's rule roll:save + action:name:shake-off, its issues:", JSON.stringify(FR.ruleIssues(gamb, { host: "armor" })));
check("no issue", FR.ruleIssues(gamb, { host: "armor" }).length === 0);

console.log("--- (b) the rules");
const theirs = when => FR.normRule({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when });
const holds = (when, traits) => RQ.testRule(theirs(when), RQ.rollFacts(me, traits), noFx, ["roll"]).answer;
console.log("theirs action:name:tumble: Tumble's roll", holds(["action:name:tumble"], tumbleA), "| Rouse's", holds(["action:name:tumble"], aidA));
console.log("theirs action:name:shake-off: Shake Off's Save", holds(["action:name:shake-off"], shake), "| a Body Save", holds(["action:name:shake-off"], bodySave));
console.log("a [Move] Action rule on Tumble's roll (the card's traits):", holds(["action:trait:move"], tumbleA), "| Tumble's Appeal roll answers roll:attribute:instinct", holds(["roll:attribute:instinct"], tumbleA), "| roll:attribute:appeal", holds(["roll:attribute:appeal"], tumbleA));
check("the roller's rules", holds(["action:name:tumble"], tumbleA) === "holds" && holds(["action:name:tumble"], aidA) !== "holds" && holds(["action:name:shake-off"], shake) === "holds" && holds(["action:name:shake-off"], bodySave) !== "holds" && holds(["roll:attribute:instinct"], tumbleA) !== "holds");
const bane = (id, name) => fxOf(id, name, [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, when: ["action:name:tumble"] }]);
const orc = actor("Orc Warrior", [bane("c1", "Coat of Plates")]), durgan = actor("Durgan"), ogre = actor("Ogre", [bane("c2", "Coat of Plates")]);
const lines = (traits, ts) => E.modifierList(me, traits, ts).filter(m => m.match && m.banes).map(m => `${m.name} ${m.banes}`);
console.log("Tumble past the Orc Warrior:", lines(tumbleA, [orc]).join(", "), "| past Durgan:", lines(tumbleA, [durgan]).join(", ") || "none", "| Rouse with the Orc Warrior targeted:", lines(aidA, [orc]).join(", ") || "none");
console.log("Tumble past the Orc Warrior and the Ogre (each creature's own rule counts):", lines(tumbleA, [orc, ogre]).join(", "));
check("one line a creature whose rule holds", lines(tumbleA, [orc]).length === 1 && lines(tumbleA, [orc, ogre]).length === 2 && !lines(tumbleA, [durgan]).length);
const cr = (cfg, n) => IN.chipRollTargets(cfg, [orc, ogre].slice(0, n)).map(a => a.name).join(", ") || "none";
console.log("the chip's creatures as its roll's targets: dc:targets", cr(IN.parseInline("Check", "appeal|roll:action|dc:targets"), 2), "| vs: one", cr(IN.parseInline("Check", "mind|vs:instinct"), 1), "| vs: two (P1b)", cr(IN.parseInline("Check", "mind|vs:instinct"), 2), "| dc:12", cr(IN.parseInline("Check", "mind|dc:12"), 2));

console.log("--- C9: the slug field (Lucas: \"you can have Smite always be 'action:smite', even if you rename it\")");
const FA = await import(ROOTURL + "module/facts.mjs"), fs = await import("node:fs");
const smite = { type: "action", name: "God's Light", flags: { twod12: {} }, getFlag() { return undefined; }, system: { traits: new Set(["strike"]), slug: "smite" } };
console.log("Smite renamed God's Light:", FA.actionSlugOf(smite), "| its slug blank:", FA.actionSlugOf({ ...smite, system: { slug: "" } }), "| a Grab named Iron Grip with a slug:", FA.actionSlugOf(itemOf("grab", { name: "Iron Grip", system: { traits: new Set(), slug: "other" } })));
const godT = RS.rollTraits(smite.system.traits, null, FA.actionSlugOf(smite));
console.log("its roll answers action:name:smite:", holds(["action:name:smite"], godT), "| its chip:", IN.stampChip("Check", IN.parseInline("Check", "body"), smite).action);
check("a renamed Action keeps its slug", FA.actionSlugOf(smite) === "smite" && holds(["action:name:smite"], godT) === "holds");
const shipped = JSON.parse(fs.readFileSync(new URL("../../packs/_source/actions/smite.action.json", import.meta.url), "utf8"));
console.log("the compendium's Smite carries its slug:", shipped.system.slug);
const fx = { id: "x", name: "Watchful Eye", disabled: false, statuses: new Set(), flags: { twod12: { slug: "hunter-s-focus" } }, getFlag(s, k) { return this.flags.twod12[k]; } };
console.log("an Effect renamed Watchful Eye, applied with its slug: self:effect:hunter-s-focus", FA.testWhen(["self:effect:hunter-s-focus"], RQ.rollFacts(actor("Kaela", [fx]), new Set(["__check"]))).answer);
if (fails) { console.log(`${fails} failed`); process.exit(1); }
