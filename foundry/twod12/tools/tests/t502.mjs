// Run with: node tools/tests/run.mjs (or node tools/tests/t502.mjs; `--freeze` rewrites t502-frozen.json, only from v0.0.744's readers unchanged)
// v0.0.745 (the Effect redesign, stage 1: the freeze; final-spec.md 2.5, "Performance"): the time of one roll with 5 targets and 20 rules, read by
// today's readers: the roll dialog's list (modifierList with the dropped ones), the Empowered steps, the extra damage of each Tier on each target,
// what doesn't apply (bonusesNotNow) and the range Bane's ignore. The median of many runs is frozen in t502-frozen.json (ms, on the machine that
// froze it). Stage 3's target is the frozen time plus 20%, measured on one machine; here the test prints no number (machines differ) and fails
// only past 5 times the frozen time (a gross slowdown). The numbers: node tools/tests/t502.mjs --show.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const FROZEN = new URL("./t502-frozen.json", import.meta.url);

let seq = 0;
const host = name => K.shippedHosts().find(h => h.name === name && Array.isArray(h.system.rules));
const asEffect = (h, origin = "Actor.ogre") => {
  const id = `fx${++seq}`, tw = { rules: h.system.rules.map(r => FR.normRule(r)), ends: FR.normEnds(h.system.ends ?? {}), value: 2, ...(/:aim\b/.test(JSON.stringify(h.system.rules)) ? { aimUuid: "Actor.t1" } : {}) };
  return { id, uuid: `A.${id}`, name: h.name, origin, disabled: false, statuses: new Set(h.pack === "conditions" ? [h.name.toLowerCase().replace(/\s+/g, "-")] : []), flags: { twod12: tw }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } };
};
const actor = (id, effects, o = {}) => {
  const fx = [...effects]; fx.get = i => fx.find(e => e.id === i);
  const statuses = new Set(); for (const e of fx) for (const s of e.statuses) statuses.add(s);
  return { id, uuid: `Actor.${id}`, name: id, type: "character", effects: fx, statuses, items: [], itemTypes: {}, system: { escalation: 2, ...o }, flags: { twod12: {} },
    getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; }, getActiveTokens: () => [] };
};
// The roller's 20 rules (its own Rolls, its damage, its ignores) and 5 targets with Conditions on them (rules on rolls against them)
const MINE = ["Take Aim", "Pressed", "Provoked", "Daunted", "Boss Punch (Boon)", "Feint (Boon)", "Needling Word (Boon)", "Heckle (Doomed)", "Hide (Tier 3)", "Unbound Mind",
  "Dirty Fighting", "Shifting Aim", "Gang Up", "Empowered", "Imperiled"];
const { AIMED } = await import("./_aimed.mjs"), mine = MINE.map(n => host(n) ?? (/\(Boon\)$/.test(n) ? { ...AIMED, name: n } : null)).filter(Boolean);   // v0.1.52: the three aimed Boons are no Effect items any more; their shape stays in this roll
const nRules = mine.reduce((t, h) => t + h.system.rules.length, 0);
const roller = actor("kaela", mine.map(h => asEffect(h)));
const TONS = [["Prone"], ["Vulnerable"], ["Prone", "Vulnerable"], ["Grabbed"], []];
const targets = TONS.map((cs, i) => actor(`t${i + 1}`, cs.map(n => asEffect(host(n), "Actor.kaela")), { bloodied: i === 1 }));
const traits = new Set(["__action", "__name:aimed-shot", "strike", "ranged", "weapon", "projectile", "__light", "__attack", "instinct"]);
const oneRoll = () => {
  const list = FX.modifierList(roller, traits, targets, null, { withDropped: true });
  const steps = FX.damageSteps(roller, traits, targets[0]);
  let n = list.length + steps.empowered.length;
  for (const t of targets) for (const tier of [1, 2, 3]) n += BN.collectBonuses(roller, traits, tier, { target: t, mod: 2, boons: 1 }).length;
  n += BN.bonusesNotNow(roller, traits).length + AU.ignoredBy(roller, "rangeBane", traits).length;
  return n;
};
const time = () => {
  for (let i = 0; i < 50; i++) oneRoll();   // warm up
  const runs = [];
  for (let k = 0; k < 15; k++) { const t0 = performance.now(); for (let i = 0; i < 40; i++) oneRoll(); runs.push((performance.now() - t0) / 40); }
  runs.sort((a, b) => a - b);
  return runs[Math.floor(runs.length / 2)];
};
const ms = time(), answer = oneRoll();
console.log(`one roll: ${targets.length} targets, ${nRules} rules on the roller and ${targets.reduce((t, a) => t + a.effects.length, 0)} Conditions on the targets; ${answer} entries in its lists`);
if (process.argv.includes("--freeze")) { fs.writeFileSync(FROZEN, `${JSON.stringify({ ms: Math.round(ms * 1000) / 1000, entries: answer, node: process.version, frozenAt: "v0.0.744 readers" }, null, 1)}\n`); console.log("frozen", ms); process.exit(0); }
const frozen = JSON.parse(fs.readFileSync(FROZEN, "utf8"));
if (process.argv.includes("--show")) console.log(`now ${ms.toFixed(3)} ms, frozen ${frozen.ms} ms (${frozen.node}); stage 3's target: ${(frozen.ms * 1.2).toFixed(3)} ms`);
// v0.0.750 (stage 5, 4.6 row 8): Shifting Aim's rule now shows its n/a chip ("they haven't moved since their last Strike this turn"): one entry more
const MEANT_EXTRA = 1;
const ok = ms <= frozen.ms * 5 && answer === frozen.entries + MEANT_EXTRA;
console.log(`${ok ? "ok  " : "FAIL"} the same lists (${frozen.entries} entries, and Shifting Aim's n/a chip) and no gross slowdown (under 5 times the frozen time)`);
if (!ok) process.exit(1);
