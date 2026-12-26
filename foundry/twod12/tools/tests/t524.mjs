// Run with: node tools/tests/run.mjs (or node tools/tests/t524.mjs)
// v0.0.774 (the Effect redesign, stage 7d: the Reaction editor; stage7-proposal.md section 6): the Action sheet's Reaction section as a listing
// (fxreaction.mjs, fxlines.mjs TRIGGER_LINES): the trigger's sentence and its lines frozen for every shipped Reaction; a trigger edited and saved
// round-trips (Durgan's Rebuke, "within 2" to 3, then offered at 3); "+ Only when…" offers only what the moment reads (each offered family's term
// has no issue there); the code view shows the stored text, refuses a key a trigger hasn't with its line, Save off until fixed; each edit writes
// only its own path.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => "id1", escapeHTML: s => s } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { get: () => false }, user: { id: "gm", isGM: true }, users: Object.assign([], { get: () => null }), socket: { emit() {} }, combat: null, messages: { contents: [] } };
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, ok, why ? `(${why})` : ""); if (!ok) bad.push(label); };
const R = await import(ROOTURL + "module/fxrules.mjs"), X = await import(ROOTURL + "module/fxlines.mjs"), C = await import(ROOTURL + "module/fxcode.mjs");
const RX = await import(ROOTURL + "module/fxreaction.mjs"), RQ = await import(ROOTURL + "module/rulequery.mjs"), AS = await import(ROOTURL + "module/actionsheet.mjs");

console.log("--- 1. every shipped Reaction: its sentence and its lines (frozen)");
const dir = ROOT + "packs/_source/actions/", rxs = [];
for (const f of fs.readdirSync(dir).sort()) { const d = JSON.parse(fs.readFileSync(dir + f, "utf8")); if (d.system?.trigger?.moment) rxs.push(d); }
check("the shipped Reactions read", rxs.length >= 14, String(rxs.length));
for (const d of rxs) {
  const L = X.triggerListing(d.system);
  console.log(`${d.name}: ${L.sentence}`);
  console.log(`   ${L.lines.map(l => `${l.showKw ? `[${l.kw}] ` : ""}${l.words}`).join(" | ")}`);
}
check("a Reaction with no moment says so", X.triggerListing({ reaction: true }).sentence === "Used by hand: no moment offers it.");

console.log("--- 2. Durgan's Rebuke: render, \"within 2\" to 3, save");
const durgan = JSON.parse(fs.readFileSync(ROOT + "packs/_source/pcs/durgan-level-1.pc.json", "utf8"));
const rebuke = durgan.items.find(i => i.name === "Rebuke" && i.type === "action"), sys = structuredClone(rebuke.system);
check("Durgan has Rebuke, stored as the plan says", JSON.stringify(sys.trigger) === JSON.stringify({ moment: "movement", when: ["user:enemy", { atMost: ["user:distance", 2] }] }));
const st = {};
RX.reactionEdit(sys, { fr: "line", ln: "w@trigger:1" }, st);
const html = RX.reactionHtml(sys, st);
const plus = /<button type="button" data-fr="wnum" data-d="1" data-i="(\d+)" data-j="(-?\d+)" data-ws="trigger"/.exec(html);
check("the distance line opened shows its number and its +", !!plus && html.includes('<span class="v">2</span>') && html.includes("the creature is within 2 squares"));
const upd = RX.reactionEdit(sys, { fr: "wnum", d: "1", i: plus[1], j: plus[2], ws: "trigger" }, st);
console.log("   the update:", JSON.stringify(upd));
check("the edit writes the trigger only, whole", JSON.stringify(Object.keys(upd)) === '["system.trigger"]');
const saved = { ...sys, trigger: upd["system.trigger"] };
check("the stored trigger equals the expected one", JSON.stringify(saved.trigger) === JSON.stringify({ moment: "movement", when: ["user:enemy", { atMost: ["user:distance", 3] }] }));
check("the listing reads it as a sentence", X.triggerListing(saved).sentence === "An enemy within 3 squares moves.", X.triggerListing(saved).sentence);
const me = { documentName: "Actor", uuid: "Actor.dur", name: "Durgan", system: {}, statuses: new Set() };
const orc = d => ({ actor: { uuid: "Actor.orc", name: "Orc Warrior", system: {}, statuses: new Set() }, side: "enemy", distance: d });
const offered = (tr, d) => RQ.triggerTest(tr.when, RQ.momentFacts("movement", { self: me, user: orc(d) })).answer;
console.log("   an Orc Warrior moving from 3 squares: before", offered(sys.trigger, 3), "| after", offered(saved.trigger, 3), "| from 4 after", offered(saved.trigger, 4));
check("offered at 3 after, not before", offered(saved.trigger, 3) === "holds" && offered(sys.trigger, 3) === "fails" && offered(saved.trigger, 4) === "fails");

console.log("--- 3. each edit writes only its own path");
const show = u => JSON.stringify(u);
console.log("   Interrupt:", show(RX.reactionEdit(sys, { fr: "set", f: "reactionKind", v: "interrupt" }, {})));
console.log("   moment entering:", show(RX.reactionEdit(sys, { fr: "set", f: "trigger.moment", v: "entering" }, {})));
console.log("   no moment:", show(RX.reactionEdit(sys, { fr: "set", f: "trigger.moment", v: "__none" }, {})));
console.log("   used on you:", show(RX.reactionEdit(sys, { fr: "set", f: "reactsTo", v: "self" }, {})));
console.log("   card line:", show(RX.reactionEdit(sys, { fr: "set", f: "triggerText", v: "An enemy within 3 squares of you moves." }, {})));
console.log("   a key no line owns:", show(RX.reactionEdit(sys, { fr: "set", f: "versions", v: "x" }, {})));
check("the moment keeps its terms", JSON.stringify(RX.reactionEdit(sys, { fr: "set", f: "trigger.moment", v: "entering" }, {})["system.trigger"].when) === JSON.stringify(sys.trigger.when));
// v0.0.793: Drop & Absorb left with the armor Reactions; Bear the Blow is the shipped Interrupt that holds damage
const absorb = rxs.find(d => d.name === "Bear the Blow").system, absorb0 = { ...absorb, heldDamage: "" };
const parts = s => X.triggerParts(s).offered.map(l => l.key).join(",");
console.log("   + Add offers (Bear the Blow, nothing held):", parts(absorb0), "| Rebuke:", parts(sys) || "nothing", "| Push Through:", parts({ ...rxs.find(d => d.name === "Push Through").system, heldEffects: "" }));
check("held lines: an Interrupt's, at its moment; a movement Reaction is offered disruptsMove (v0.0.899)", parts(absorb0) === "heldDamage" && parts(sys) === "disruptsMove");
console.log("   add / remove:", show(RX.reactionEdit(absorb0, { fr: "addpart", part: "heldDamage" }, {})), show(RX.reactionEdit(absorb, { fr: "rmpart", part: "heldDamage" }, {})));

console.log("--- 4. \"+ Add › Only when…\": what each moment offers has no issue there");
const sample = k => { const v = X.valuesFor(k)[0]?.[0] ?? "x"; return X.termFor(k, v); };
const wrong = [];
for (const [mk, m] of Object.entries(R.MOMENT_LIST)) {
  if (!m.interrupt && m.trigger === false) { console.log(`   ${mk}: not offered (nothing opens it)`); continue; }   // v0.1.3 (H6)
  const fams = X.triggerFamilies({ reaction: true, trigger: { moment: mk } }).slots.flatMap(s => s.fams);
  for (const f of fams) { const t = f.roles ? `${f.key}:${f.roles[0]}` : sample(f.key); const is = R.triggerIssues({ moment: mk, when: [t] }, { kind: m.interrupt ? "interrupt" : "trigger" }); if (is.length) wrong.push(`${mk} ${JSON.stringify(t)}: ${is[0]}`); }
  console.log(`   ${mk}: ${fams.length} families`);
}
check("no offered term is refused", !wrong.length, wrong.slice(0, 4).join("; "));
check("a role its moment lacks: not offered, and refused", !X.triggerFamilies({ trigger: { moment: "movement" } }).slots.some(s => s.fams.some(f => f.key.startsWith("target:"))) && R.triggerIssues({ moment: "movement", when: ["target:ally"] }).length > 0);
const st2 = {};
RX.reactionEdit(sys, { fr: "addfam", fam: "user:tag" }, st2);
console.log("   a Tag picked:", JSON.stringify(st2.pick), "| then goblin:", show(RX.reactionEdit(sys, { fr: "pickv", v: "goblin" }, st2)));
console.log("   a flag added:", show(RX.reactionEdit(sys, { fr: "addfam", fam: "user:bloodied" }, {})));

console.log("--- 5. the code view");
const code = C.triggerToCode(sys.trigger);
console.log(code);
const res0 = C.checkTrigger(code, { stored: code });
check("the stored text reads back, unchanged: Save off", JSON.stringify(res0.trigger) === JSON.stringify(sys.trigger) && !res0.changed && !res0.errors.length);
const badText = code.replace('"moment": "movement",', '"moment": "movement",\n  "within": 3,');
const res1 = C.checkTrigger(badText, { stored: code });
console.log("   a bad key:", JSON.stringify(res1.errors));
check("a bad key is refused with its line", !res1.trigger && res1.errors[0]?.line === 3 && /"within" isn't a key/.test(res1.errors[0].text));
const v1 = RX.reactionHtml(sys, { code: true, codeText: badText });
check("Save is off while it is refused", /data-fr="codesave" disabled/.test(v1) && v1.includes("Line 3"));
const fixed = code.replace("2]", "3]"), st3 = { code: true, codeText: fixed };
const v2 = RX.reactionHtml(sys, st3);
check("fixed: Save on, and it saves the trigger whole", !/data-fr="codesave" disabled/.test(v2) && JSON.stringify(RX.reactionEdit(sys, { fr: "codesave" }, st3)) === JSON.stringify({ "system.trigger": saved.trigger }));
const res2 = C.checkTrigger(code.replace("user:enemy", "target:enemy"), { stored: code });
check("a term its moment can't read is refused", !res2.trigger && res2.errors.length > 0, res2.errors[0]?.text);

console.log("--- 6. the Action sheet draws it");
const tab = AS.actionTabHtml({ sys: { ...sys, traits: [...(sys.traits ?? [])] }, rx: {} });
check("the Reaction section is the listing", tab.includes('class="rx" data-rx') && tab.includes("An enemy within 2 squares moves.") && !tab.includes('name="@moment"') && !tab.includes('name="system.heldDamage"'));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
