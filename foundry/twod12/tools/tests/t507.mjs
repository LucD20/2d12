// Run with: node tools/tests/run.mjs (or node tools/tests/t507.mjs)
// v0.0.750 (the Effect redesign, stage 5: the breaking version; final-spec.md 2.5, 2.6 and section 6): the check over every shipped item, with no
// allowlist. fxrules.mjs itemIssues reads each item of packs/_source (build the packs first) and its embedded items: its rules, its Ends' endings
// that hold a `when`, its Zone's rows. Zero issues, warnings included: every action:name, effect and tag slug a shipped `when` names answers to a
// shipped Action, Effect or creature Tag (a slug nothing answers to is a warning, 2.6).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const FR = await import(new URL("../../module/fxrules.mjs", import.meta.url).href);
const FA = await import(new URL("../../module/facts.mjs", import.meta.url).href);

const files = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".json")) files.push(p); } };
walk(ROOT + "packs/_source");
const items = [];
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const it of [d, ...(d.items ?? [])]) if (it?.system && it.type) items.push({ it, actor: d.items ? d.name : "" });
}
const tags = new Set();
for (const f of files) { const d = JSON.parse(fs.readFileSync(f, "utf8")); for (const t of d.system?.tags ?? []) tags.add(FA.toSlug("tag", t)); }
for (const t of (await import(new URL("../../module/config.mjs", import.meta.url).href)).TWOD12.defaultTags) tags.add(FA.toSlug("tag", t));
const known = {
  name: new Set(items.filter(x => x.it.type === "action").map(x => FA.toSlug("name", x.it.name))),
  effect: new Set([...items.filter(x => x.it.type === "effect").map(x => FA.toSlug("effect", x.it.name)), ...(globalThis.CONFIG.statusEffects ?? []).map(s => FA.toSlug("effect", s.name ?? s.id))]),
  tag: tags
};
const withRules = items.filter(x => (x.it.system.rules ?? []).length || x.it.system.ends || (x.it.system.zone?.inside ?? []).length);
const bad = [];
for (const { it, actor } of withRules) for (const i of FR.itemIssues(it.system, { host: it.type, known })) bad.push(`${actor ? actor + " / " : ""}${it.name} (${it.type}): ${i}`);
console.log("items read:", items.length > 300, "| with rules, Ends or rows:", withRules.length > 50, "| known Action names, Effects:", known.name.size > 50, known.effect.size > 20);
const planted = FR.itemIssues({ rules: [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:name:no-such-action"] }] }, { host: "feature", known });
console.log("the check is not blind: a planted slug nothing answers to:", JSON.stringify(planted));
console.log("issues over every shipped item (no allowlist):", bad.length);
for (const b of bad) console.log("  " + b);
