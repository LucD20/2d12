// Run with: node tools/tests/run.mjs t744
// v0.1.10 (the Effects review, pack 3): a class's magic from its own data, never its name (23); an @Effect chip that carries its length (22).
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
const H = await homebrew(), { K } = H, M = await K.mod("magic"), I = await K.mod("inline"), B = await K.mod("builder");
const names = o => Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
const all = M.PATH_KEYS.length, allS = M.SCHOOL_KEYS.length;

console.log("--- a class's magic (23)");
{
  const sp = (uuid, ranks) => ({ uuid, name: uuid, ranks, parsed: M.parseSpellRanksFull(ranks) });
  const spells = [sp("a", "Astral 1 • Enchantment 1"), sp("b", "Veil 1 • Thaumaturgy 1"), sp("c", "Fire 1 • Evocation 1")];
  const warlock = { name: "Warlock", system: { magic: { paths: 2, schools: 1, pathsFrom: ["astral", "veil"], startPaths: ["veil"], schoolsFrom: ["enchantment", "evocation"] }, levels: [{ sections: [{ id: "w", kind: "magic", pick: 2, items: [], quick: ["a"] }] }] } };
  const plan = M.magicStepPlan(warlock);
  check("a homebrew Warlock has a Magic step: 2 Paths, 1 School, 2 spells", plan && [plan.pathBudget, plan.schoolBudget, plan.spellBudget].join() === "2,1,2", plan);
  const step = (st, k, w, d = 1) => M.stepMagicRank(plan, st, k, w, d, spells);
  let st = M.initMagicState(plan);
  check("it starts with Veil, and can't give it up", names(st.paths) === "veil 1" && names(step(st, "path", "veil", -1).paths) === "veil 1");
  check("Fire isn't one it can open", names(step(st, "path", "fire").paths) === "veil 1");
  check("each opens at rank 1: Veil doesn't go to 2", names(step(st, "path", "veil").paths) === "veil 1");
  st = step(step(st, "path", "astral"), "school", "enchantment");
  check("Astral and Enchantment open", names(st.paths) === "astral 1, veil 1" && names(st.schools) === "enchantment 1", st);
  const html = M.magicPaneHtml(plan, st, spells, {});
  check("the step lists only what it can open", ["path", "school"].map(k => [...html.matchAll(new RegExp(`data-v="${k}" data-w="(\\w+)" data-x="-1"`, "g"))].map(m => m[1]).join()).join(" | ") === "astral,veil | enchantment,evocation");
  const q = M.quickMagicState(plan, null, spells);
  check("Quick build opens what its Quick build spells need", names(q.paths) === "astral 1, veil 1" && names(q.schools) === "enchantment 1" && q.spells[0] === "a", q);
  const open = M.classMagicPlan({ system: { magic: { paths: 1, schools: 1 } } });
  check("none named: every Path and every School", open.pathsFrom.length === all && open.schoolsFrom.length === allS);
  check("one spell for each rank when the class has no Spells section", M.magicStepPlan({ system: { magic: { paths: 1, schools: 2 }, levels: [] } }).spellBudget === 3);
  check("a class told to open 3 of the 2 it can: 2", M.classMagicPlan({ system: { magic: { paths: 3, pathsFrom: ["fire", "earth"] } } }).pathBudget === 2);
  check("a Witch Hunter with no magic gets none", M.magicStepPlan({ name: "Witch Hunter", system: { magic: { paths: 0, schools: 0 }, levels: [] } }) === null && M.classMagicPlan({ name: "Witch Hunter", system: {} }) === null);
  check("more it always has than its number: the number grows", M.classMagicPlan({ system: { magic: { paths: 0, startPaths: ["fire"] } } }).pathBudget === 1);
  for (const [n, want] of [["Sorcerer: Fire Bloodline", "1/1 fire"], ["Witch", "1/2 "], ["Kineticist", "0/0 "], ["Paladin", "null"], ["Archer", "null"], ["Scoundrel", "null"], ["Weaponmaster", "null"]]) {
    const p = M.classMagicPlan(K.rawItem(n)); check(`${n}: ${want}`, (p ? `${p.pathBudget}/${p.schoolBudget} ${p.fixedPaths.join()}` : "null") === want, p);
  }
  const quick = n => { const c = K.rawItem(n), P = M.magicStepPlan(c); return M.quickMagicState(P, null, P.quick.map(u => { const d = globalThis.fromUuidSync?.(u); return sp(u, d?.system?.ranks ?? ""); })); };
  console.log("  Quick build:", ["Sorcerer: Fire Bloodline", "Witch"].map(n => { const q = quick(n); return `${n}: ${names(q.paths)}; ${names(q.schools)}`; }).join(" | "));
}

console.log("--- an @Effect chip's length (22)");
{
  const fx = H.effect("HB Chill", [H.rule("stats", { stat: "speed", amount: -1 })], { hasValue: true, ends: { duration: { until: "rounds", rounds: 1 } } });
  const orc = () => K.actor("Orc Warrior"), me = K.actor("Kaela (level 1)");
  const put = async (opts, ctx = {}) => {
    const t = orc(); await I.applyConditionChip(`@Effect[${fx.uuid}|who:targets${opts}]`, { targets: [{ uuid: t.uuid, name: t.name }], actor: me, ...ctx });
    const e = t.effects.find(x => x.flags.twod12?.effectUuid === fx.uuid), d = e?.flags.twod12.duration; return d ? `${d.until}${d.until === "rounds" || d.until === "fading" ? ` ${d.rounds}` : ""}` : "none";
  };
  for (const [opts, want] of [["", "rounds 1"], ["|rounds:2", "rounds 2"], ["|3", "rounds 3"], ["|eot", "endOfTurn"], ["|rounds:eot", "endOfTurn"], ["|eoe", "endOfEncounter"], ["|value:2|fading", "fading 2"], ["|value:2", "rounds 1"], ["|rounds:0", "rounds 1"], ["|rounds:stage+2", "rounds 2"]]) {
    const got = await put(opts); check(`"${opts || "as the Effect says"}": ${want}`, got === want, got);
  }
  check("Echo adds its round to the chip's length", (await put("|rounds:2", { echo: 1 })) === "rounds 3");
  const c = o => I.parseInline("Condition", o);
  check("a condition's length reads as before", c("prone|eot").dur === "eot" && c("hindered|rounds:2").rounds === 2 && c("hindered|2").rounds === 2 && c("vulnerable|value:2|fading").dur === "fading" && c("hindered|rounds:stage").exprs.rounds === "stage");
  const cmd = o => B.buildCommand({ type: "effect", fxUuid: "Item.x", fxName: "Chill", ...o });
  check("Create Button writes it", cmd({}) === "@Effect[Item.x]{Chill}" && cmd({ cdur: "rounds", crounds: 2 }) === "@Effect[Item.x|rounds:2]{Chill}" && cmd({ cdur: "eot" }) === "@Effect[Item.x|eot]{Chill}", cmd({ cdur: "eot" }));
}
done();
