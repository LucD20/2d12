// Run with: node tools/tests/run.mjs (or node tools/tests/t423.mjs)
// v0.0.649 (the roll dialog, option D, step 5; Lucas, 2026-12-04, the form approved): fxrules.mjs gateWhyNot says why a rule's gate is closed, for
// each gate option; ruleActive is its negation and equals the old ruleActive (a frozen copy here) on every rule of the compendium, under every
// context tried; the opt-in options exist and default off; a dropped rule is drawn as "Doesn't apply" and not sent in fx (v0.0.652: unless switched on by hand, t426).
globalThis.foundry ??= { utils: {} };
const ROOTURL = new URL("../../", import.meta.url).href;
const F = await import(ROOTURL + "module/fxrules.mjs");
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const C = await import(ROOTURL + "tools/content.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
// the old ruleActive (v0.0.648), frozen
function oldActive(ruleIn, ctx = {}) {
  const r = ruleIn?.gate ? ruleIn : F.normRule(ruleIn), g = F.normGate(r.gate, r);
  if (g.minEsc > 0 && (Number(ctx.escalation) || 0) < g.minEsc) return false;
  if (g.sees && ctx.seesOrigin === false) return false;
  if (g.selfState === "bloodied" && !ctx.selfBloodied) return false;
  if (g.selfState === "strained" && !ctx.selfStrained) return false;
  if (!ctx.targetAsLine && /^bloodied/.test(g.targetState) && !ctx.targetBloodied) return false;
  if (!ctx.targetAsLine && /^strained/.test(g.targetState) && !ctx.targetStrained) return false;
  if (!ctx.targetAsLine && /^either/.test(g.targetState) && !ctx.targetBloodied && !ctx.targetStrained) return false;   // v0.0.678 (E9): either state
  if (g.turnMove === "movedSinceStrike" && !ctx.movedSinceStrike) return false;
  if (g.turnMove === "stayedThisTurn" && !ctx.stayedThisTurn) return false;
  if (g.turnMove === "alternatedStrike" && !ctx.alternatedStrike) return false;
  const hasC = nm => { const k = nm.toLowerCase(); if (ctx.statuses?.has?.(k)) return true; for (const n of ctx.effectNames ?? []) if (String(n).toLowerCase().startsWith(k)) return true; return false; };
  if (g.hasCond && !hasC(g.hasCond)) return false;
  if (g.lacksCond && hasC(g.lacksCond)) return false;
  return true;
}
console.log("--- each gate option, closed, in words");
const cases = [
  [{ minEsc: 2 }, { escalation: 1 }], [{ sees: true }, { seesOrigin: false, originName: "Ogre Chieftain" }], [{ selfState: "bloodied" }, {}], [{ selfState: "strained" }, {}],
  [{ targetState: "bloodied" }, {}], [{ targetState: "strainedBefore" }, {}], [{ turnMove: "movedSinceStrike" }, {}], [{ turnMove: "stayedThisTurn" }, {}], [{ turnMove: "alternatedStrike" }, {}],
  [{ hasCond: "Hidden" }, {}], [{ lacksCond: "Prone" }, { statuses: new Set(["prone"]) }]
];
for (const [gate, ctx] of cases) { const r = { kind: "act", gate }; console.log(`  ${JSON.stringify(gate)}: "${F.gateWhyNot(r, ctx)}" | active: ${F.ruleActive(r, ctx)}`); }
console.log("open gates say nothing:", F.gateWhyNot({ kind: "act", gate: { minEsc: 2 } }, { escalation: 3 }) === "" && F.gateWhyNot({ kind: "act" }, {}) === "", "| a Basic line's Target state is not a test:", F.gateWhyNot({ kind: "act", gate: { targetState: "strained" } }, { targetAsLine: true }) === "");

console.log("--- ruleActive equals the old one on every rule of the compendium");
const rules = [];
const take = d => { for (const r of d?.system?.rules ?? []) rules.push(r); for (const e of d?.effects ?? []) for (const r of e?.system?.rules ?? []) rules.push(r); };
for (const d of C.docs) take(d);
for (const a of C.actors ?? []) for (const it of a.items ?? []) take(it);
const ctxs = [{}, { escalation: 6, seesOrigin: true, selfBloodied: true, selfStrained: true, targetBloodied: true, targetStrained: true, movedSinceStrike: true, stayedThisTurn: true, alternatedStrike: true, statuses: new Set(["prone", "hidden"]), effectNames: ["Judged"] },
  { escalation: 1, seesOrigin: false }, { targetAsLine: true }, { escalation: 3, statuses: new Set(["prone"]) }];
let diff = 0, gated = 0;
for (const r of rules) { if (F.hasGate(F.normRule(r).gate)) gated++; for (const ctx of ctxs) if (F.ruleActive(r, ctx) !== oldActive(r, ctx) || F.ruleActive(r, ctx) !== !F.gateWhyNot(r, ctx)) diff++; }
console.log("rules:", rules.length > 50, "| with a gate:", gated > 0, "| differences:", diff);

console.log("--- the opt-in options");
console.log("rulesOfKind withInactive, off by default:", /if \(opts\.withInactive\) \{[\s\S]*?inactive: true, why/.test(src("module/rulequery.mjs")) && /\} else if \(!ruleActive\(rule, \{ \.\.\.baseCtx, seesOrigin: sees \}\)\) return;/.test(src("module/rulequery.mjs")));
console.log("modifierList withDropped, off by default:", src("module/effects.mjs").includes("export function modifierList(actor, traits, targetActors = [], from = null, { withDropped = false } = {})"));
const callers = ["module/actions.mjs", "module/inline.mjs", "module/cardview.mjs", "module/rollinput.mjs"].map(f => `${f.split("/")[1]}:${(src(f).match(/withDropped: true/g) ?? []).length}`);
console.log("only the roll dialog and the Check window ask (v0.0.653: actions.mjs askRoll for the Check window):", callers.join(" "));

console.log("--- a dropped rule in the dialog: drawn, never sent");
const v = { ap: 1, cost: "1 AP", traits: [], meta: { vs: "AD" }, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } } };
const inp = { name: "Smite", ap: 1, versions: [v], roll: { mod: 2, name: "Signature" }, creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }],
  chips: [{ id: "fx1:0", fx: "fx1:0", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Daunted", start: "na", why: "you don't see Ogre Chieftain now", where: "on you" }] };
const st = RD.newState(inp); st.fold["g:roll"] = true; RD.toggleChip(st, inp.chips[0]);
const line = RD.ledger(inp, st)[0].lines[0];
console.log("line:", line.state, "|", line.text, "| not a button:", /<div class="rd-line na"><div class="rd-ltog">/.test(RD.dialogHtml(inp, st)), "| sent:", RD.result(inp, st).fx.includes("fx1:0"));
