// Run with: node tools/tests/run.mjs (or node tools/tests/t609.mjs)
// v0.0.909 (Lucas, 2026-12-22: "Check all compendium PCs [...] See which ones aren't legal"): each pregen against its class and folk, from the packs
// (build them first): the Attribute increases the class offers, its granted cards, its choices, one folk feature, 3 skill points (2 at most in one
// skill), the Modifiers' order, no Combat Talent at level 1 (one at level 2), and the Mastery it starts with. v0.1.81: it fails when one isn't legal.
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = new URL("../../packs/_source/", import.meta.url).pathname, docs = {}, pcs = [];
for (const p of fs.readdirSync(dir)) for (const f of fs.readdirSync(dir + p)) { if (!f.endsWith(".json")) continue; const j = JSON.parse(fs.readFileSync(`${dir}${p}/${f}`)); docs[j._id] = j; if (p === "pcs" && j.type === "character") pcs.push(j); }
const nm = u => docs[String(u).split(".").pop()]?.name ?? u, FOLK = { Dwarf: { body: 1, mind: 1, instinct: 1, appeal: -1 }, Elf: { mind: 1, appeal: 1, instinct: 1, body: -1 } };
for (const pc of pcs.sort((a, b) => a.name.localeCompare(b.name))) {
  const fl = i => i.flags?.twod12 ?? {}, cls = pc.items.find(i => i.type === "class"), folk = pc.items.find(i => i.type === "folk"), open = [], bad = [];
  const secs = cls.system.levels.slice(0, pc.system.level).flatMap(l => l.sections), at = fl(cls).classAttrs[1], a = { body: 0, mind: 0, appeal: 0, instinct: 0 };
  for (const [k, v] of Object.entries(FOLK[folk.name] ?? Object.fromEntries(folk.system.chosen.map(k => [k, 1])))) a[k] += v;
  for (const k of at) a[k] += 1;
  const [p, q] = secs.filter(s => s.kind === "attr").flatMap(s => s.pairs).map(x => [x.a, x.b].filter(Boolean)), [x, y] = at;
  if (at.length !== 2 || x === y || !((p.includes(x) && q.includes(y)) || (p.includes(y) && q.includes(x)))) bad.push(`class Attributes ${at}`);
  for (const s of secs.filter(s => s.kind !== "attr" && s.kind !== "groups")) {
    const got = pc.items.filter(i => fl(i).classSection === s.id);
    if (s.mode === "granted" && s.kind === "items") { if (s.items.some(u => !got.some(i => i.name === nm(u)))) bad.push(`${s.title} missing`); }
    else if (got.length > s.pick) bad.push(`${s.title} ${got.length} of ${s.pick}`); else if (got.length < s.pick) open.push(`${s.title} ${got.length} of ${s.pick}`);
  }
  const ff = pc.items.filter(i => fl(i).grantedBy === "folk"), sk = Object.values(pc.system.skills), c = cls.system;
  if (ff.filter(i => !i.flags?.twod12?.folkAlways).length !== 1 || !folk.system.features.some(u => nm(u) === ff[0].name)) bad.push("folk feature");
  if (sk.reduce((n, v) => n + v, 0) !== 3 || sk.some(v => v > 2)) bad.push("skill points");
  if (c.modOrder !== "either" && c.modOrder !== c.modPriority) bad.push("Modifiers");
  if (pc.items.filter(i => i.type === "talent" && i.system.group === "combat").length !== (pc.system.level >= 2 ? 1 : 0)) bad.push("a Combat Talent");
  // v0.1.81: the Mastery is the class's starting one (10 from level 2) in the weapon chosen for it, 0 elsewhere; an empty slot is not legal
  const lv = pc.system.level, starts = pc.items.flatMap(i => (i.system?.rules ?? []).filter(r => r.what === "startingMastery").map(r => ({ v: lv >= 2 ? Math.max(10, r.masteryValue) : r.masteryValue, on: [fl(pc).startMastery?.[i._id] ?? []].flat(), n: r.masteryCount ?? 1 })));
  for (const s of starts) if (s.on.length !== s.n) open.push("the starting Mastery's weapon");
  for (const v of Object.values(fl(pc).mastery ?? {})) { const want = Math.max(0, ...starts.filter(s => s.on.includes(v.name)).map(s => s.v)); if (Number(v.value) !== want) bad.push(`Mastery ${v.value} with ${v.name}, not ${want}`); }
  assert.deepEqual([bad, open], [[], []], `${pc.name} is legal, with every choice made`);
  const m = Object.values(fl(pc).mastery ?? {}).filter(v => v.value).map(v => `${v.name} ${v.value}`).join(", ");
  console.log(`${pc.name}: ${Object.entries(a).map(([k, v]) => `${k} ${v}`).join(", ")} | Mastery: ${m || "none"} | not legal: ${bad.join("; ") || "nothing"} | still open: ${open.join("; ") || "nothing"}`);
}
// v0.1.81: the starting Mastery by the level the character is made at, and the Orc Warrior's Either Hand (the javelin's own switch)
const { startingMasteryAt: at } = await import("../../module/roundrules.mjs"), orc = Object.values(docs).find(d => d.name === "Orc Warrior" && d.items);
assert.deepEqual([at(5, 1), at(10, 1), at(5, 2), at(10, 2), at(0, 2), at(15, 3)], [5, 10, 10, 10, 0, 15], "the starting Mastery at each level");
assert.ok(orc.items.some(i => i.name === "Either Hand") && orc.items.find(i => i.name === "Barbed Javelin").system.noOffhandBane === true, "the javelin takes no off-hand Bane");
