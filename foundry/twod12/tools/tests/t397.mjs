// Run with: node tools/tests/run.mjs (or node tools/tests/t397.mjs)
// v0.0.614 (Lucas's checklist on v0.0.612): fx-guard-effects: a Guard Effect shows its Guard left on the Turn dock's "On" rows and on the Alt
// line, as a valued effect shows its value; fx-stage0-rules ("ActiveEffect … does not exist!"): deleteEffects deletes only the effects still on
// the creature, and one gone between the check and the call doesn't sink the rest; every bulk delete of ActiveEffects in module/ goes through it.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
globalThis.foundry = { utils: {} }; globalThis.game = { settings: { get: () => false } }; globalThis.Hooks = { on() {}, once() {} };
const { deleteEffects } = await import(ROOTURL + "module/util.mjs");
const { onRows } = await import(ROOTURL + "module/turndock.mjs");
const { condWord } = await import(ROOTURL + "module/condline.mjs");

console.log("dock rows:", JSON.stringify(onRows([
  { name: "Cinder Mantle", flags: { guardLeft: 4, duration: { until: "rounds", rounds: 1 }, remaining: 1 } },
  { name: "Lay On Hands", flags: { guardLeft: 8 } },
  { name: "Vulnerable 1", flags: { value: 1 } },
  { name: "Slowed", flags: { value: 2 } },
  { name: "Prone", flags: {} }
], { guard: 8 }).map(r => `${r.name}${r.badge ? ` [${r.badge}]` : ""}`)));
console.log("Alt line:", ["Cinder Mantle|4|", "Vulnerable 1||1", "Slowed||2"].map(x => { const [name, g, v] = x.split("|"); return condWord({ name, flags: { twod12: { guardLeft: g ? Number(g) : undefined, value: v ? Number(v) : undefined } } }); }).join(" · "));

// a creature whose effects go as they are deleted; "gone" is deleted by another path between the check and the call
const mk = ids => { const m = new Map(ids.map(id => [id, { id }])); const calls = [];
  return { calls, effects: m, async deleteEmbeddedDocuments(type, list) { calls.push([...list]); const miss = list.find(id => !m.has(id)); if (miss) throw new Error(`ActiveEffect "${miss}" does not exist!`); list.forEach(id => m.delete(id)); return list; } }; };
const a = mk(["e1", "e2"]);
console.log("only those still there:", JSON.stringify(await deleteEffects(a, ["e1", "e1", "x9", { id: "e2" }])), JSON.stringify(a.calls), "left:", [...a.effects.keys()].length);
const b = mk(["e1", "e2", "e3"]); const orig = b.deleteEmbeddedDocuments.bind(b); let first = true;
b.deleteEmbeddedDocuments = async (t, list) => { if (first) { first = false; b.effects.delete("e2"); } return orig(t, list); };
console.log("one gone in between:", JSON.stringify(await deleteEffects(b, ["e1", "e2", "e3"])), "calls:", JSON.stringify(b.calls), "left:", [...b.effects.keys()].length);
console.log("nothing to delete, no call:", JSON.stringify(await deleteEffects(mk([]), ["zz"])));
let other = null; try { await deleteEffects({ effects: new Map([["e1", {}]]), deleteEmbeddedDocuments: async () => { throw new Error("permission denied"); } }, ["e1"]); } catch (e) { other = e.message; }
console.log("another error still throws:", other);

const raw = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs") && f !== "util.mjs").filter(f => fs.readFileSync(ROOT + "module/" + f, "utf8").includes('deleteEmbeddedDocuments("ActiveEffect"'));
console.log("bulk ActiveEffect deletes outside deleteEffects:", raw.length ? raw.join(", ") : "none");
if (raw.length || a.effects.size || b.effects.size || other !== "permission denied") throw new Error("t397");
