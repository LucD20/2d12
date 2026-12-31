// Run with: node tools/tests/run.mjs (or node tools/tests/t609.mjs)
// v0.0.909 (Lucas, 2026-12-22: "Check all compendium PCs [...] See which ones aren't legal"): each pregen against its class and folk, from the packs
// (build them first): the Attribute increases the class offers, its granted cards, its choices, one folk feature, 3 skill points (2 at most in one
// skill), the Modifiers' order, no Combat Talent at level 1 (one at level 2), and the Mastery it starts with.
import fs from "node:fs";
const dir = new URL("../../packs/_source/", import.meta.url).pathname, docs = {}, pcs = [];
for (const p of fs.readdirSync(dir)) for (const f of fs.readdirSync(dir + p)) { if (!f.endsWith(".json")) continue; const j = JSON.parse(fs.readFileSync(`${dir}${p}/${f}`)); docs[j._id] = j; if (p === "pcs" && j.type === "character") pcs.push(j); }
const nm = u => docs[String(u).split(".").pop()]?.name ?? u, FOLK = { Dwarf: { body: 1, mind: 1, instinct: 1, appeal: -1 }, Elf: { mind: 1, appeal: 1, instinct: 1, body: -1 } };
for (const pc of pcs.sort((a, b) => a.name.localeCompare(b.name))) {
  const fl = i => i.flags?.twod12 ?? {}, cls = pc.items.find(i => i.type === "class"), folk = pc.items.find(i => i.type === "folk"), open = [], bad = [];
  const secs = cls.system.levels[0].sections, at = fl(cls).classAttrs[1], a = { body: 0, mind: 0, appeal: 0, instinct: 0 };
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
  const m = Object.values(fl(pc).mastery ?? {}).filter(v => v.value).map(v => `${v.name} ${v.value}`).join(", ");
  console.log(`${pc.name}: ${Object.entries(a).map(([k, v]) => `${k} ${v}`).join(", ")} | Mastery: ${m || "none"} | not legal: ${bad.join("; ") || "nothing"} | still open: ${open.join("; ") || "nothing"}`);
}
