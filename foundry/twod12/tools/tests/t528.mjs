// Run with: node tools/tests/run.mjs (or node tools/tests/t528.mjs; `--freeze` writes t528-frozen.json again, `--diffs` prints every difference)
// v0.0.771 (P1, archive/foundry-plans/p1-plan.md section 4: "every roll knows its Action"): the no-change test. Written on v0.0.770's code before P1 was built:
// every shipped `rolls` rule (packs/_source and book/cards, t501-corpus.mjs) is asked over a fixed corpus of rolls (each Basic Action's card roll,
// the chips' rolls of Tumble, Rouse, Assess and Shake Off, a Body Save, a Mind Check, a Save from a Spell), on its own side (theirs: the roller's
// facts, with and without a target; againstThem: the target's facts). The answers are frozen in t528-frozen.json; P1 may change only the MEANT
// ones (the old Buff Coat's Tumble Boon starts to count on Tumble's chip roll). Also: Grab's and Feint's `againstThem` rules hold on their card
// rolls (the audit's claim), and a renamed Basic Action keeps its key's name (C8, C9).
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FA = await import(ROOTURL + "module/facts.mjs");
const RS = await import(ROOTURL + "module/rollsource.mjs");
const BD = await import(ROOTURL + "module/basic-data.mjs");
const E = await import(ROOTURL + "module/effects.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");
const FROZEN = new URL("./t528-frozen.json", import.meta.url);

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const actor = (id, effects = []) => ({ id, uuid: `Actor.${id}`, name: id, type: "character", effects, statuses: new Set(), items: [], itemTypes: {}, system: { escalation: 0, attributes: { body: 2, mind: 1, appeal: 0, instinct: 1 } }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] });
const fxOf = (id, name, rules) => { const fl = { rules: rules.map(r => FR.normRule(r)) }; return { id, name, disabled: false, statuses: new Set(), origin: "", flags: { twod12: fl }, getFlag: (s, k) => fl[k] }; };
const me = actor("kaela"), goblin = actor("goblin"), bearer = actor("orc");
const noFx = { id: "e", name: "X", origin: "", flags: { twod12: {} }, getFlag() { return undefined; } };

/* ---------------------------------------------------------------- the corpus of rolls, built as the code builds them */
const SYS = me.system;
// a card's roll: actions.mjs (rollTraits of its traits, its roll source, its name); an item stands in for the Basic Action (its basic flag)
const itemOf = (key, name = null) => ({ type: "action", name: name ?? BD.BASIC_ACTIONS[key].name, flags: { twod12: { basic: key } }, getFlag(s, k) { return this.flags.twod12[k]; }, system: { traits: new Set(BD.BASIC_ACTIONS[key].traits), vs: BD.BASIC_ACTIONS[key].vs, versions: [], slug: "" } });
const cardTraits = item => RS.rollTraits(item.system.traits, RS.rollSource(SYS, item.system), FA.actionSlugOf(item));
// a chip's roll: inline.mjs doCheck / handleShakeOff, its chip as the enricher gives it on the card (P1: the card's Action stamped on it)
const chipCfg = (kind, text, item) => { const cfg = IN.parseInline(kind, text); return IN.stampChip ? IN.stampChip(kind, cfg, item) : cfg; };
const chipTraits = (kind, cfg, key) => (RS.chipTraits ? RS.chipTraits(kind, cfg, key)
  : kind === "ShakeOff" ? new Set([key, "__save"]) : new Set([...(cfg.traits ?? []), key, kind === "Save" ? "__save" : cfg.rollKind === "action" ? "__attr" : "__check"]));
const ROLLS = {};
for (const key of Object.keys(BD.BASIC_ACTIONS)) { const it = itemOf(key); if (RS.rollSource(SYS, it.system).kind) ROLLS[`card:${key}`] = { traits: cardTraits(it) }; }
for (const [key, kind, text, attr] of [["tumble", "Check", "appeal|roll:action|dc:targets", "appeal"], ["tumble", "Check", "instinct|roll:action|dc:targets", "instinct"], ["rouse", "Check", "appeal|roll:action", "appeal"], ["rouse", "Check", "instinct|roll:action", "instinct"], ["assess", "Check", "mind", "mind"], ["assess", "Check", "instinct", "instinct"], ["shakeOff", "ShakeOff", "save", "body"]])
  ROLLS[`chip:${key}:${attr}`] = { traits: chipTraits(kind, chipCfg(kind, text, itemOf(key)), attr) };
ROLLS["sheet:body-save"] = { traits: new Set(["body", "__save"]) };
ROLLS["sheet:mind-check"] = { traits: new Set(["mind", "__check"]) };
ROLLS["save:from-spell"] = { traits: new Set(["mind", "__save"]), from: new Set(["__action", "spell", "magical", "mind"]) };

/* ---------------------------------------------------------------- every shipped rolls rule, its answer on each roll */
const RULES = [...K.ruleHosts().map(h => ({ key: h.key, rules: h.system.rules })), ...K.bookRules().map(b => ({ key: b.key, rules: b.rules }))]
  .flatMap(u => u.rules.map((r, i) => [`${u.key}#${i}`, FR.normRule(r)])).filter(([, r]) => r.ruleType === "rolls");
const ans = {};
for (const [rk, r] of RULES) for (const [ck, c] of Object.entries(ROLLS)) {
  if (r.whoseRolls === "againstThem") { ans[`${rk}|${ck}|against`] = RQ.testRule(r, RQ.againstFacts(bearer, me, c.traits, { from: c.from ?? null }), noFx, ["roll"]).answer; continue; }
  const f = RQ.rollFacts(me, c.traits, { from: c.from ?? null, targets: [goblin.uuid] });
  ans[`${rk}|${ck}|none`] = RQ.testRule(r, f, noFx, ["roll"]).answer;
  ans[`${rk}|${ck}|goblin`] = RQ.testRule(r, RQ.forTarget(f, goblin), noFx, ["roll", "target"]).answer;
}
if (process.argv.includes("--freeze") || !fs.existsSync(FROZEN)) fs.writeFileSync(FROZEN, JSON.stringify(ans, null, 0).replace(/,"/g, ',\n"') + "\n");
const frozen = JSON.parse(fs.readFileSync(FROZEN, "utf8"));
// MEANT (p1-plan.md 3.1): the old Buff Coat's "+1 Boon on Break Free and Tumble" counts on Tumble's chip rolls once they carry Tumble's name
// P2 (v0.0.772, p2-plan C11): Gothic Harness's own Stealth Bane left the item (its category's Noisy gives it: t529); its answers are gone
// The rules session of 2026-12-15: the Fists Basic Action left the book (its answers are gone) and the Climb Basic Action came (its answers are new)
// v0.0.793 (the armor pass): the 17 armors replaced the old ones (Buff Coat, Gambeson, Brigandine, Gothic Harness): every armor's answers are new or gone
const ARMORS = /^weapons:(Buff Coat|Arming Doublet|Cuir Bouilli|Gambeson|Brigandine|Lamellar|Almain Rivet|Coat of Plates|Reiver's Jack|Hauberk|Corslet|Field Harness|Gothic Harness|Milanese Harness|Foot Combat Harness|Lancer's Harness|Maximilian Harness)#/;
const GONE = k => ARMORS.test(k) || /\|card:(fists|climb)\|/.test(k) || /^(features|book:stage0\/bestiary\.json):Climb#/.test(k)   // v0.0.791: the Climb Feature is new (its Favored rule's answers)
  || /^(actions|book:stage0\/gear\.json|pcs-item|npcs-item):Gap Thrust#/.test(k)   // v0.0.852 (M4): Gap Thrust's ignoresGuard is a rule now (its answers are new)
  || /^(actions|pcs-item):Mind Needle#/.test(k)
  || /^conditions:Deafened#/.test(k)   // v0.1.4: a new Condition (its answers are new)
  || /^effects:Follow-Through \(Boon\)#/.test(k)   // v0.0.936: a new Effect (its answers are new)
  || /^(effects:(Root Anchor|Wind Ward|Veiled Cast|Eclipse \(Banes\)|Hearthward \(Boon\)|Cutting Feint \(Bane\)|False Omen \(Bane\)|Frays of Sleep \(No Evade\)|Iron Grit \(Boon\))|(actions|book:stage0\/spells\.json|pcs-item):Earth Uppercut)#/.test(k)   // v0.1.31: the new spells (their answers are new)
  || /^(actions|book:stage0\/spells\.json|pcs-item):(Eclipse|Veil Wall)#/.test(k)   // v0.1.47: their own rule asks for their stretch (action:stretch)
  || /^(effects:Mind Needle \(Exposed\)|(actions|pcs-item):Vicious Swing|(features|pcs-item):Feed on Misery|effects:Frays of Sleep( \((2 rounds|1 round)\))?)#/.test(k);   // v0.0.863 (E1 to E3): new rules, their answers new   // v0.0.862 (Party 1): Mind Needle ignores Low Cover, a rule about itself (its answers are new)
const MEANT = k => /Buff Coat#1\|chip:tumble:/.test(k) || /^conditions:Blinded#2\|/.test(k) || GONE(k);   // v0.0.815: Blinded's new rule
const diffs = Object.keys({ ...frozen, ...ans }).filter(k => frozen[k] !== ans[k]);
console.log(`--- ${RULES.length} shipped rolls rules over ${Object.keys(ROLLS).length} rolls: ${Object.keys(ans).length} answers, ${Object.values(ans).filter(a => a === "holds").length} hold`);
console.log("rolls:", Object.keys(ROLLS).join(", "));
const meant = diffs.filter(MEANT), other = diffs.filter(k => !MEANT(k));
console.log("meant differences:", meant.filter(k => !GONE(k)).map(k => `${k}: ${frozen[k]} -> ${ans[k]}`).join("; ") || "none", `| gone or new (old armors, the armor pass, Fists, Climb): ${meant.filter(GONE).length} answers`);
check("no other answer moved", other.length === 0, other.slice(0, 8).map(k => `${k}: ${frozen[k]} -> ${ans[k]}`));
if (process.argv.includes("--diffs")) for (const k of diffs) console.log(" ", k, frozen[k], "->", ans[k]);

/* ---------------------------------------------------------------- the target's rules on a card roll (the audit's claim) and the renamed Basic Action */
const bane = (id, name, action) => fxOf(id, name, [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, when: [`action:name:${action}`] }]);
const lines = (roller, traits, targets) => E.modifierList(roller, traits, targets).filter(m => m.match && m.banes).map(m => m.name);
const orcG = actor("Orc Warrior", [bane("g1", "Hauberk", "grab")]), orcF = actor("Orc Captain", [bane("f1", "Coat of Plates", "feint")]);
console.log("Grab's card roll against a creature whose rule names Grab:", lines(me, cardTraits(itemOf("grab")), [orcG]).join(", ") || "none");
console.log("Feint's card roll against a creature whose rule names Feint:", lines(me, cardTraits(itemOf("feint")), [orcF]).join(", ") || "none");
console.log("Shove's card roll against both:", lines(me, cardTraits(itemOf("shove")), [orcG, orcF]).join(", ") || "none");
check("Grab and Feint: the target's againstThem rule holds on their card rolls", lines(me, cardTraits(itemOf("grab")), [orcG]).length === 1 && lines(me, cardTraits(itemOf("feint")), [orcF]).length === 1);
console.log("a Grab renamed Iron Grip, its roll's name:", [...cardTraits(itemOf("grab", "Iron Grip"))].find(t => t.startsWith("__name:")), "| the Bane:", lines(me, cardTraits(itemOf("grab", "Iron Grip")), [orcG]).join(", ") || "none");
if (fails) { console.log(`${fails} failed`); process.exit(1); }
