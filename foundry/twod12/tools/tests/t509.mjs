// Run with: node tools/tests/run.mjs (or node tools/tests/t509.mjs)
// v0.0.750 (the Effect redesign, stage 5; final-spec.md 2.3 rule 11): every shipped `when` holds its terms in the sentence's order: what is rolled
// or used (action, source, roll, weapon), the other creature (target, user, action:targets), the damage, the bearer (self), the origin, the cause.
// A compound is placed by its first fact. The normalizer never reorders, so the stored order is the editor's; this reads packs/_source (build the
// packs first): every rule's `when`, every Aura and Zone row's, and the endings theyUseAction and theyRoll.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SLOT = { action: 0, source: 0, roll: 0, weapon: 0, target: 1, user: 1, damage: 2, self: 3, origin: 4, cause: 5 };
const firstFact = t => (typeof t === "string" ? t : t?.not !== undefined ? firstFact(t.not) : Array.isArray(t?.or) ? firstFact(t.or[0]) : Array.isArray(t?.and) ? firstFact(t.and[0]) : ["atLeast", "atMost", "equals"].map(k => t?.[k]?.[0]).find(Boolean) ?? "");
const slotOf = t => { const f = firstFact(t); return f.startsWith("action:targets:") ? 1 : SLOT[f.split(":")[0]] ?? 9; };
const inOrder = when => when.every((t, i) => !i || slotOf(when[i - 1]) <= slotOf(t));

const files = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".json")) files.push(p); } };
walk(ROOT + "packs/_source");
const whens = [];
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const it of [d, ...(d.items ?? [])]) {
    const s = it?.system; if (!s) continue;
    (s.rules ?? []).forEach((r, i) => {
      if (Array.isArray(r.when)) whens.push([`${it.name} rule ${i + 1}`, r.when]);
      (r.inside ?? []).forEach((row, j) => Array.isArray(row.when) && whens.push([`${it.name} rule ${i + 1} row ${j + 1}`, row.when]));
    });
    if (Array.isArray(s.trigger?.when)) whens.push([`${it.name} trigger`, s.trigger.when]);   // v0.0.771 (stage 7b): a Reaction's trigger too
    (s.zone?.inside ?? []).forEach((row, j) => Array.isArray(row.when) && whens.push([`${it.name} zone row ${j + 1}`, row.when]));
    for (const k of ["theyUseAction", "theyRoll"]) if (Array.isArray(s.ends?.[k]?.when)) whens.push([`${it.name} ending ${k}`, s.ends[k].when]);
  }
}
const bad = whens.filter(([, w]) => !inOrder(w));
console.log("shipped whens read:", whens.length > 30, "| with two terms or more:", whens.filter(([, w]) => w.length > 1).length > 10);
console.log("every one in the sentence's order:", bad.length === 0);
for (const [where, w] of bad) console.log("  " + where + ": " + JSON.stringify(w));
console.log("the check is not blind: [self:bloodied, action:trait:strike] is out of order:", !inOrder(["self:bloodied", "action:trait:strike"]), "| a compound by its first fact:", inOrder([{ not: "action:trait:strike" }, { or: ["target:is:origin", "target:is:aim"] }, { atLeast: ["self:escalation", 1] }]));
