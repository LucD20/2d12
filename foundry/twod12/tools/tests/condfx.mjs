// v0.0.741 (the Effects engine, Stage 5): a test's applied Condition as Foundry holds it. A runtime reader asks a Condition's rules, never its
// status id (t498), so a test creature that has a Condition carries its Effect: the status id, its full rules (from packs/_source/conditions;
// build the packs first) and its value. Call after the test has set its Foundry stand-ins: const C = await condKit();
import fs from "node:fs";
export async function condKit() {
  const RQ = await import(new URL("../../module/rulequery.mjs", import.meta.url).href);
  const dir = new URL("../../packs/_source/conditions/", import.meta.url);
  const docs = fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(new URL(f, dir), "utf8")));
  const byId = new Map(docs.map(d => [d.name.toLowerCase().replace(/\s+/g, "-"), d]));
  let n = 0;
  const rules = id => (byId.has(id) ? RQ.itemRules(byId.get(id).system ?? {}, "effect") : []);
  /** The applied Condition `id` (flags: more of its twod12 flags, e.g. { value: 2, actionDc: 15 }). */
  const fx = (id, flags = {}, extra = {}) => {
    const tw = { rules: rules(id), ...flags };
    return { id: `cfx${++n}`, name: byId.get(id)?.name ?? id, disabled: false, origin: null, statuses: new Set([id]), flags: { twod12: tw },
      getFlag: (s, k) => (s === "twod12" ? tw[k] : undefined), ...extra };
  };
  /** A creature's effects for these status ids: a ruled Condition gets its Effect; a bare status (unconscious, dead...) a bare entry. */
  const effects = (ids, flags = {}) => (ids ?? []).map(id => (byId.has(id) ? fx(id, flags[id] ?? {}) : { id: `cfx${++n}`, name: id, disabled: false, statuses: new Set([id]), flags: {}, getFlag: () => undefined }));
  return { rules, fx, effects, has: id => byId.has(id) };
}
