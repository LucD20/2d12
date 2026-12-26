// Run with: node tools/tests/run.mjs t750 (build the packs first)
// v0.1.FX (the Effects review, Reviewer A on C16): an Aura or a Zone whose row reads what its own Effect changes ("while its origin has no Fire
// Resistance", giving its origin Fire Resistance). Each refresh would give it, then take it, for ever: a document made and deleted every 250 ms. The
// third give of one Effect to one creature within 3 seconds, with nothing moved, is left off and the GM is told once (util.mjs givesInTurn).
import { lab } from "./fxlab.mjs";
const { K, rule, item, put, say, done, pause } = await lab();
const [Z, AU] = await Promise.all(["zone", "aura"].map(m => K.mod(m)));
const du = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior");
K.place(du, 0, 0); K.place(orc, 1, 0);
let made = 0, taken = 0; const told = [];
Hooks.on("createActiveEffect", e => { if (e.name === "Lab Gift") made++; }); Hooks.on("deleteActiveEffect", e => { if (e.name === "Lab Gift") taken++; });
globalThis.ui = { ...(globalThis.ui ?? {}), notifications: { ...(globalThis.ui?.notifications ?? {}), warn: m => told.push(m) } };
const gift = item("Lab Gift", { rules: [rule("stats", { stat: "resistance", subtype: "Fi", amount: 2 })] });
const gives = (when, o = {}) => ({ row: "givesEffect", affects: "everyone", alsoOrigin: true, effect: { uuid: gift.uuid, name: "Lab Gift" }, when, ...o });
const log = console.log; console.log = (...a) => { if (!/^twod12 \| zones/.test(a[0])) log(...a); };   // the Zone's own trace
const refresh = async (n, f) => { for (let i = 0; i < n; i++) { await f(); await pause(5); } };
const has = a => a.effects.some(e => e.name === "Lab Gift"), start = () => { made = taken = 0; told.length = 0; };

for (const [label, rules] of [["its row asks about its origin", [rule("aura", { size: 5, inside: [gives([{ not: "origin:resists:fire" }])] })]], ["the Aura asks about its bearer", [rule("aura", { size: 5, inside: [gives([])], when: [{ not: "self:resists:fire" }] })]]]) {
  console.log(`--- an Aura that switches itself off: ${label}`);
  start();
  const a = await put(du, item("Lab Aura", { rules }), { origin: du });
  await refresh(12, AU.refreshAuras);
  say("given twice to each of the two, then left off", [made, taken], [4, 4]);
  say("the GM is told once for each creature", [told.length, /Lab Gift.*in turn/.test(told[0] ?? "")], [2, true]);
  await a.delete(); await refresh(1, AU.refreshAuras);
}

console.log("--- an Aura that works is never held back");
{
  start();
  const a = await put(du, item("Lab Aura", { rules: [rule("aura", { size: 1, inside: [gives([])] })] }), { origin: du });
  await refresh(6, AU.refreshAuras);
  say("given once, and it stays", [made, taken, has(orc)], [2, 0, true]);
  for (let i = 0; i < 5; i++) { await orc.token.update({ x: 1200 }); await refresh(1, AU.refreshAuras); await orc.token.update({ x: 100, y: (i % 2) * 100 }); await refresh(1, AU.refreshAuras); }
  say("a creature that walks out and in five times gets it each time", [made, taken, has(orc), told.length], [7, 5, true, 0]);
  await a.delete(); await refresh(1, AU.refreshAuras);
}

console.log("--- the same for a Zone");
{
  start();
  const reg = { id: "lab", name: "Lab", flags: { twod12: { zone: { name: "Lab", inside: [gives([{ not: "origin:resists:fire" }])], cells: ["0,0", "0,1"], originDisposition: 1, originUuid: du.uuid, cause: {} } } }, getFlag(s, k) { return this.flags[s]?.[k]; } };
  K.scene.regions.set(reg.id, reg);
  await refresh(12, Z.refreshZones);
  say("given twice to each, then left off", [made, taken, told.length], [4, 4, 2]);
  K.scene.regions.delete(reg.id); await refresh(1, Z.refreshZones);
}
done();
