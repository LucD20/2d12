// Run with: node tools/tests/run.mjs (or node tools/tests/t519.mjs)
// v0.0.770 (the Effect redesign, stage 7a; stage7-proposal.md sections 2 and 4): the one list of moments (fxrules.mjs MOMENT_LIST). Every moment's
// point can read the roles it claims; its facts (rulequery.mjs momentFacts) fill them; a term naming a role its moment lacks is refused
// (triggerIssues: "split this rule"); an Interrupt before a moment that has none is refused; the new facts (source:direct, self:damaged:target,
// the R facts' points) answer.
globalThis.CONFIG = { statusEffects: [] };
const ROOTURL = new URL("../../", import.meta.url).href;
const R = await import(ROOTURL + "module/fxrules.mjs");
const FA = await import(ROOTURL + "module/facts.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const { TRIGGERS } = await import("./t518-triggers.mjs");

console.log("--- the moments");
console.log("12 moments:", Object.keys(R.MOMENT_LIST).join(", "));
for (const [k, m] of Object.entries(R.MOMENT_LIST)) {
  const can = FA.POINTS[m.point] ?? [], roles = m.roles.filter(x => x !== "applied");
  const mf = RQ.momentFacts(k, { self: null });
  console.log(`${k}: point ${m.point}, Interrupt ${m.interrupt ? "yes" : "no"} | its point reads its roles: ${roles.every(x => can.includes(x))} | its facts fill them: ${m.roles.every(x => mf.facts.fills.has(x))}`);
}
console.log("--- the check");
const iss = (tr, kind) => R.triggerIssues(tr, { kind });
console.log("a target term at a movement:", iss({ moment: "movement", when: ["target:ally"] }, "trigger")[0]);
console.log("a damage term at the end of a turn:", iss({ moment: "turnEnd", when: ["damage:pool:vigor"] }, "trigger")[0]);
console.log("an Interrupt before a turn ends:", iss({ moment: "turnEnd", when: ["user:enemy"] }, "interrupt")[0]);
console.log("an unknown moment:", iss({ moment: "enemyMoves" })[0], "| a stray key:", iss({ moment: "damage", when: ["target:is:self"], range: 2 })[0]);
const bad = Object.entries(TRIGGERS).filter(([, t]) => iss({ moment: t[0], when: t[1] }, t[0] === "turnEnd" || t[0] === "actionRoll" || t[0] === "stateChange" ? "trigger" : "interrupt").length);
console.log("the 21 Reactions' triggers have no issue:", bad.length === 0, bad.map(([n]) => n).join(", "));
console.log("--- the new facts");
const me = { uuid: "Actor.me", system: {}, statuses: new Set(), effects: [] }, foe = { uuid: "Actor.foe", system: {}, statuses: new Set(), effects: [] };
const dmg = (direct, hurt) => RQ.momentFacts("damage", { self: me, user: { actor: foe, side: "enemy", distance: 2 }, targets: [{ actor: foe, side: "enemy", distance: 2, becomes: new Set(["down"]) }], source: { traits: ["strike"], direct, tier: 3 }, damage: { pools: ["B"] } });
const t = (w, d, h = false) => RQ.triggerTest(w, dmg(d), { rel: () => ({ "self:damaged:target": () => h }) }).answer;
console.log("source:direct: the Action's own damage", t(["source:direct"], true), "| a Lingering's", t(["source:direct"], false));
console.log("self:damaged:target: they damaged it", t(["self:damaged:target", "target:becomes:down"], true, true), "| they didn't", t(["self:damaged:target"], true, false));
console.log("the R facts read at their moment: user:enemy", t(["user:enemy"], true), "| target:ally", t(["target:ally"], true), "| within 2", t([{ atMost: ["user:distance", 2] }], true), "| source:tier 3", t([{ equals: ["source:tier", 3] }], true));
console.log("target:becomes on the bearer itself reads (Dying Flare):", RQ.triggerTest(["target:is:self", "target:becomes:down"], RQ.momentFacts("damage", { self: me, targets: [{ actor: me, becomes: new Set(["down"]) }] })).answer);
console.log("whenNames finds a family inside a compound:", FA.whenNames([{ or: ["target:becomes:bloodied", { equals: ["source:tier", 3] }] }], "target:becomes"), FA.whenNames(["target:is:self"], "target:becomes"));
