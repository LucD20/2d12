// v0.0.754 (the Effect redesign, stage 6: the code view; foundry/mockups/fx-editor/ screen 2, fx-picker/decisions.md 11.6 and 11.7).
// Pure (the tests load it); imports fxrules.mjs, fxlines.mjs and facts.mjs only; fxsheet.mjs draws it.
//   - a rule as its stored text, one listing line to a line, in the listing's order (`ruleType`, the heads said first, `when`, the rest); no `id`;
//   - the check as typed: refused (Save off) when the text doesn't read as a rule, a key its type doesn't have, an invalid term or one the rule
//     can't read; a warning (it saves) when a name's slug answers to nothing yet; each with its line;
//   - the completion under the cursor: only what the rule can read there, each with its words;
//   - Save: the keys in the listing's order (decision 11.6); the type changes here only (11.7).
import * as R from "./fxrules.mjs";
import * as X from "./fxlines.mjs";
import { REGISTRY } from "./facts.mjs";

const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const one = v => JSON.stringify(v).replace(/([,:])(?=["{[\d-]|true|false|null)/g, "$1 ").replace(/^\{(?=")/, "{ ").replace(/(["\d\]e])\}$/, "$1 }");

/** The listing's order of a rule's keys: ruleType, the heads said first, when, then the lines in their order (each line's paths); anything else last. */
export function keyOrder(r) {
  const lines = X.TYPE_LINES[r?.ruleType] ?? [], pre = lines.filter(l => l.pre).flatMap(l => l.paths), rest = lines.filter(l => !l.pre).flatMap(l => l.paths);
  return ["ruleType", ...pre, "when", ...rest];
}
/** The rule with its keys in the listing's order (the editor keeps its `id` first, out of the text). */
export function ordered(r) {
  if (!isObj(r)) return r;
  const out = {}, order = keyOrder(r);
  if (r.id !== undefined) out.id = r.id;
  for (const k of order) if (r[k] !== undefined) out[k] = r[k];
  for (const k of Object.keys(r)) if (!(k in out)) out[k] = r[k];
  return out;
}
/** A rule as the code view writes it: one key a line, a `when` one term a line, the rest of a value on its key's line. */
export function ruleToCode(rIn) {
  const r = ordered(R.sparseRule(rIn)), keys = Object.keys(r).filter(k => k !== "id");
  const lines = ["{"];
  keys.forEach((k, n) => {
    const end = n === keys.length - 1 ? "" : ",";
    if (k === "when" && Array.isArray(r.when) && r.when.length) {
      lines.push(`  "when": [`);
      r.when.forEach((t, i) => lines.push(`    ${one(t)}${i === r.when.length - 1 ? "" : ","}`));
      lines.push(`  ]${end}`);
    } else lines.push(`  ${JSON.stringify(k)}: ${one(r[k])}${end}`);
  });
  lines.push("}");
  return lines.join("\n");
}

/** v0.0.774 (stage 7d): a Reaction's trigger as the code view writes it: { moment, when }, a `when` one term a line. */
export function triggerToCode(trIn) {
  const tr = X.sparseTrigger(trIn) ?? {}, keys = Object.keys(tr), lines = ["{"];
  keys.forEach((k, n) => {
    const end = n === keys.length - 1 ? "" : ",";
    if (k === "when") { lines.push(`  "when": [`); tr.when.forEach((t, i) => lines.push(`    ${one(t)}${i === tr.when.length - 1 ? "" : ","}`)); lines.push(`  ]${end}`); }
    else lines.push(`  ${JSON.stringify(k)}: ${one(tr[k])}${end}`);
  });
  lines.push("}");
  return lines.join("\n");
}
/**
 * v0.0.774: the check of a trigger's text as typed (fxrules triggerIssues: a key that isn't a trigger's, a moment that isn't one, a term its moment
 * can't read): { trigger (null when refused), errors, warnings, changed }. ctx: kind ("interrupt" | "trigger"), known, stored.
 */
export function checkTrigger(text, ctx = {}) {
  const out = { trigger: null, errors: [], warnings: [], changed: ctx.stored !== undefined && text.trim() !== String(ctx.stored).trim() };
  let v;
  try { v = JSON.parse(text); } catch (e) { out.errors.push({ line: parseLine(text, e), text: "Not a trigger yet." }); return out; }
  if (!isObj(v)) { out.errors.push({ line: 1, text: "a trigger is an object: { moment, when }" }); return out; }
  for (const x of R.triggerIssues(v, { kind: ctx.kind ?? "trigger", host: "action", known: ctx.known ?? null, auto: !!ctx.auto })) {
    const warn = /^warning: /.test(x), t = x.replace(/^warning: /, "");
    (warn ? out.warnings : out.errors).push({ line: issueLine(text, t), text: warn ? warnText(t) : t });
  }
  if (!out.errors.length) out.trigger = X.sparseTrigger(v);
  return out;
}

/** A warning in the code views: a name that answers to nothing yet may do so later; any other says all there is to say. */
export const warnText = t => (/^it is on an Action/.test(t) ? `${t}.` : `${t}. It saves as written and matches nothing until one does.`);
/** The line (1-based) a position in the text is on. */
const lineAt = (text, pos) => text.slice(0, Math.max(0, pos)).split("\n").length;
/** The first line that holds this text ("ruleType", a term), or 0. */
const lineOf = (text, needle) => { const i = text.indexOf(needle); return i < 0 ? 0 : lineAt(text, i); };
/** Where a JSON.parse error points (V8 writes "at position N", newer "line L column C"). */
export function parseLine(text, err) {
  const m = /position (\d+)/.exec(err.message), lc = /line (\d+) column/.exec(err.message);
  return lc ? Number(lc[1]) : m ? lineAt(text, Number(m[1])) : text.split("\n").length;
}
/** The line an issue speaks of: the key or the term it names in quotes, else 0 (the whole rule). */
export function issueLine(text, msg) {
  for (const q of msg.match(/"[^"]+"|\([a-z]+:[^)]+\)/g) ?? []) { const n = lineOf(text, q.startsWith("(") ? q.slice(1, -1) : q); if (n) return n; }
  const k = /its head (\w+)|its (\w+) isn't written/.exec(msg);
  return k ? lineOf(text, `"${k[1] ?? k[2]}"`) : 0;
}

/**
 * The check of the text as typed: { rule (parsed, the `id` put back; null when it can't be read), errors: [{ line, text }], warnings: [{ line, text }],
 * changed (it differs from the stored rule) }. ctx: host, known ({ name, effect, tag }: Sets of slugs, for the warnings), id, stored (the rule's text).
 */
export function checkCode(text, ctx = {}) {
  const out = { rule: null, errors: [], warnings: [], changed: ctx.stored !== undefined && text.trim() !== String(ctx.stored).trim() };
  let v;
  try { v = JSON.parse(text); } catch (e) { out.errors.push({ line: parseLine(text, e), text: "Not a rule yet." }); return out; }
  if (!isObj(v)) { out.errors.push({ line: 1, text: "a rule is an object: { … }" }); return out; }
  if ("id" in v) { out.errors.push({ line: lineOf(text, `"id"`), text: "the editor keeps the rule's id: leave it out" }); }
  for (const x of R.ruleIssues(v, { host: ctx.host ?? "effect", known: ctx.known ?? null, self: ctx.self ?? "", rung: !!ctx.rung })) {
    const warn = /^warning: /.test(x), t = x.replace(/^warning: /, "");
    (warn ? out.warnings : out.errors).push({ line: issueLine(text, t), text: warn ? warnText(t) : t });
  }
  if (!out.errors.length) out.rule = ordered({ ...(ctx.id ? { id: ctx.id } : {}), ...v });
  return out;
}

/* ------------------------------------------------------------------ the completion */
const TYPE_WORDS = Object.fromEntries(X.TYPE_LIST.map(([k, n]) => [k, n]));
/**
 * What the completion lists at a place in the text: { from (where the typed word starts), word, list: [{ insert, label, words, note }] }.
 * After `"ruleType": "` the ten types; inside a term's string, the families this rule can read (a family set once and not twice is left out),
 * then after `subject:property:` its values. rule: the rule as last read (the stored one when the text can't be read yet).
 */
export function completions(text, pos, { rule = null, host = "effect", ws = "" } = {}) {
  const before = text.slice(0, pos), q = before.lastIndexOf('"');
  if (q < 0 || (before.slice(0, q).match(/"/g) ?? []).length % 2) return null;   // not inside a string
  const word = before.slice(q + 1);
  if (/"ruleType"\s*:\s*$/.test(before.slice(0, q))) {
    return { from: q + 1, word, list: X.TYPE_LIST.filter(([k]) => k.startsWith(word)).map(([k, , d]) => ({ insert: k, label: k, words: `${TYPE_WORDS[k]}: ${d}` })) };
  }
  const prev = before.slice(0, q).trimEnd().slice(-1), w = before.lastIndexOf('"when"');
  if (!/^[a-z]*(:[a-zA-Z0-9-]*){0,2}$/.test(word) || !"[,:".includes(prev) || w < 0) return null;
  const inside = before.slice(w);
  if ((inside.match(/\[/g) ?? []).length <= (inside.match(/\]/g) ?? []).length) return null;   // past the when's closing bracket
  const parts = word.split(":");
  if (parts.length === 3) {
    const F = REGISTRY.get(`${parts[0]}:${parts[1]}`);
    if (!F) return { from: q + 1, word, list: [] };
    return { from: q + 1, word, list: X.valuesFor(F.key).filter(([s]) => s.startsWith(parts[2])).slice(0, 40).map(([s, l]) => ({ insert: `${F.key}:${s}`, label: `${F.key}:${s}`, words: l })) };
  }
  const r = isObj(rule) && rule.ruleType ? rule : { when: [] }, wr = ws ? X.whereReads(ws, host) : null;
  const fams = X.familiesFor(r, wr ?? { host }).slots.flatMap(s => s.fams);
  const list = fams.filter(f => f.key.startsWith(word) || (parts.length === 2 && f.key.startsWith(`${parts[0]}:${parts[1]}`))).map(f => {
    const F = REGISTRY.get(f.key), more = F.values !== null && F.type !== "number";
    return { insert: more ? `${f.key}:` : f.key, label: `${f.key}${more ? ":…" : ""}`, words: f.menu.replace(/…$/, ""), note: F.type === "number" ? "a number" : "" };
  });
  return { from: q + 1, word, list };
}
