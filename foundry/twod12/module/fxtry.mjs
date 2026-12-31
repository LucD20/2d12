// v0.0.755 (the Effect redesign, stage 6: Try it; foundry/mockups/fx-editor/ screen 7, its choices 11 and 12; fx-picker/decisions.md 11.3, 11.4).
// Pure (the tests load it); imports facts.mjs and fxlines.mjs only. fxsheet.mjs draws it; the sheet builds the subjects from the creatures picked.
//   - each `when` line answered over the facts of the creature and the Action picked: holds, fails or unknown, with what was read;
//   - a line that can't be read here can be set by hand (holds, fails, unknown); "the AP it cost" is the printed AP, changeable by hand;
//   - the verdict: "Applies", "Doesn't apply" (the first line that fails), "Can't tell yet" (v0.0.915, was "Unknown: it doesn't apply"; a rule works only when every line holds).
// v0.0.757 (Lucas on v0.0.756: "Sworn Blade 'try it' fails. Same with Low Blow"): with no Action picked yet, a line on the Action is unknown
//   ("no Action picked"), never "fails" (it read "Any Action but Basic Attack"); the sheet picks the Action a rule names (action:name:x) itself.
import { FactSet, testTerm, termWords, whyWords, termSubjects, parseFact, slugLabel } from "./facts.mjs";
import * as X from "./fxlines.mjs";

const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const bare = s => String(s ?? "").replace(/^, ?/, "").replace(/^(while|whose|with|that|once|after) /, "");
const leaf = t => (typeof t === "string" ? t : isObj(t) && t.not !== undefined ? leaf(t.not) : isObj(t) ? (["atLeast", "atMost", "equals"].map(k => (Array.isArray(t[k]) ? t[k][0] : null)).find(Boolean) ?? null) : null);

/** What a rule's `when` needs picked: an Action (a term on action / weapon), another creature (a term on target / user). */
export function tryNeeds(rIn) {
  const s = new Set();
  for (const t of Array.isArray(rIn?.when) ? rIn.when : []) for (const x of termSubjects(t)) s.add(x);
  return { action: s.has("action") || s.has("weapon"), other: s.has("target") || s.has("user") };
}
/** The Actions a rule's `when` names (action:name:<slug>, not under a "not"): Try it picks the first the creature has. */
export function namedActions(rIn) {
  const out = [];
  const walk = t => {
    if (typeof t === "string") { const m = /^action:name:(.+)$/.exec(t); if (m && !out.includes(m[1])) out.push(m[1]); }
    else if (isObj(t) && t.not === undefined) for (const k of ["or", "and"]) if (Array.isArray(t[k])) t[k].forEach(walk);
  };
  (Array.isArray(rIn?.when) ? rIn.when : []).forEach(walk);
  return out;
}
const ON_ACTION = new Set(["action", "weapon"]);
/**
 * v0.0.915 (Lucas, Fireblood's Try it: four lines unknown until an Action was picked): does every line of the rule on the Action hold for this one?
 * ev: { action, weapon } (rulequery.mjs eventOf). False when the rule has no such line: any Action would do, so none is picked for it.
 */
export function fitsAction(rIn, ev = {}) {
  const lines = (Array.isArray(rIn?.when) ? rIn.when : []).filter(t => { const s = [...termSubjects(t)]; return s.length && s.every(x => ON_ACTION.has(x)); });
  if (!lines.length || !ev.action) return false;
  const sub = { action: { ...ev.action, paid: ev.action.paid ?? ev.action.ap ?? null }, ...(ev.weapon ? { weapon: ev.weapon } : {}) };
  const facts = new FactSet(X.pointsOf(rIn)[0], sub, { fills: Object.keys(sub) });
  return lines.every(t => testTerm(t, facts) === "holds");
}
// v0.0.757 (the same class: Gothic Harness, Unbound Mind, Unburnt read "fails"): what Try it never picks (the roll, what it comes from, the
// damage, what gave the Effect) is unknown, set by hand, never "fails"
const NOT_PICKED = { roll: "the roll", source: "what the roll or the damage comes from", damage: "the damage", cause: "what gave the Effect" };
/** What was read for one term, in words. */
function readWords(t, answer, facts, { other = "" } = {}) {
  const f = leaf(t), p = f ? parseFact(f) : null, A = facts.get("action");
  if (answer === "unknown" && p && ON_ACTION.has(p.subject) && !A) return "no Action picked: pick the one they use";
  if (answer === "unknown" && p && NOT_PICKED[p.subject] && !facts.get(p.subject)) return `Try it doesn't pick ${NOT_PICKED[p.subject]}: set it by hand`;
  if (answer === "unknown") return p && ["target", "user"].includes(p.subject) && !facts.get(p.subject) ? "no creature picked: it can't be read" : p && ["target", "user"].includes(p.subject) && !other ? "no token: it isn't known" : "it can't be known here";
  if (p?.family?.key === "action:trait" && A) return `${A.display || "the Action"} has [${[...(A.traits ?? [])].map(cap).join(", ")}]`;
  if (p?.family?.key === "action:path" && A) return `${A.display || "the Action"} has Path ${[...(A.paths ?? [])].map(cap).join(", ") || "none"}`;
  if (p?.family?.key === "action:school" && A) return `${A.display || "the Action"} has School ${[...(A.schools ?? [])].map(cap).join(", ") || "none"}`;
  if (p?.family?.key === "action:name" && A) return A.name === p.value ? `they use ${A.display || slugLabel("name", p.value)}` : `${A.display || "the Action"} isn't ${slugLabel("name", p.value)}`;
  if (p?.family?.key === "action:circle" && A) return A.circle ? `it is Circle ${A.circle}` : "it isn't magic";   // v0.1.37
  if (p?.family?.key === "action:rolls" && A && A.rolls !== null) return A.rolls ? "it has a roll or a Save" : "it has no roll and no Save";   // v0.1.42
  if (p?.family?.key === "action:ap" && A) return `printed ${A.ap ?? "?"} AP`;
  if (p?.family?.key === "action:frequency" && A) return `it is ${A.frequency ? `a ${cap(A.frequency)}` : "no"} Action`;
  if (p?.family?.key === "action:with-release" && A) return A.withRelease ? "a release went into it" : "no release is readied";
  if (p?.family?.key === "action:reaction" && A) return A.reaction ? "it is a Reaction" : "it isn't a Reaction";
  const neg = isObj(t) && t.not !== undefined, base = neg ? t.not : t, baseHolds = neg ? answer === "fails" : answer === "holds";
  return cap(bare(baseHolds ? termWords(base) : whyWords(base)));
}
/**
 * Try a rule: { lines: { id: { answer, read, hand, canHand, paid } }, verdict: { answer, head, words } }. subjects: the facts' subjects ({ self, user,
 * target, action, weapon }: the views rulequery.mjs builds); hand: { lineId: "holds" | "fails" | "unknown" }; paid: the AP it cost (null: printed);
 * other: the other creature's name when it is a token on the scene ("" when picked from the sidebar).
 */
export function tryRule(rIn, { subjects = {}, hand = {}, paid = null, other = "", names = null } = {}) {
  const r = rIn ?? {}, pts = X.pointsOf(r), sub = { ...subjects };
  if (sub.action) sub.action = { ...sub.action, paid: paid ?? sub.action.ap ?? null };
  const facts = new FactSet(pts[0], sub, { fills: Object.keys(sub) });
  const lines = {}, listed = X.ruleListing(r, { names }).lines, numOf = id => listed.findIndex(l => l.id === id) + 1;
  const answerOf = (t, id) => {
    const f = leaf(t), isPaid = f === "action:paid", p = f ? parseFact(f) : null;
    const notPicked = p && ((ON_ACTION.has(p.subject) && !sub.action) || (NOT_PICKED[p.subject] && !sub[p.subject]));
    const h = hand[id], a = notPicked ? "unknown" : testTerm(t, facts);
    lines[id] = { answer: h ?? a, read: readWords(t, a, facts, { other }), hand: !!h, canHand: !!h || a === "unknown", paid: isPaid && sub.action ? sub.action.paid : null };
    return h ?? a;
  };
  const tops = [];
  (Array.isArray(r.when) ? r.when : []).forEach((t, i) => {
    if (isObj(t) && Array.isArray(t.or) && X.termSlot(t)) {
      const alts = t.or.map((x, j) => answerOf(x, `w:${i}.${j}`));
      tops.push({ id: `w:${i}.0`, answer: alts.includes("holds") ? "holds" : alts.includes("unknown") ? "unknown" : "fails" });
    } else tops.push({ id: `w:${i}`, answer: answerOf(t, `w:${i}`) });
  });
  const bad = tops.find(x => x.answer === "fails" || x.answer === "invalid"), unk = tops.filter(x => x.answer === "unknown");
  let verdict;
  if (bad) verdict = { answer: "fails", head: "Doesn't apply.", words: `Line ${numOf(bad.id)} fails: ${lines[bad.id]?.read ?? "it can't be read"}.` };
  else if (unk.length) {
    const many = `${unk.length === 1 ? "One line" : `${cap(["", "one", "two", "three", "four", "five"][unk.length] ?? String(unk.length))} lines`} can't be read here.`, it = unk.length === 1 ? "it" : "them";
    const noAct = !sub.action && unk.some(x => /^no Action picked/.test(lines[x.id]?.read ?? ""));
    verdict = { answer: "unknown", head: "Can't tell yet.", words: noAct ? `${many} Pick the Action they use, or set ${it} by hand.` : `${many} Set ${it} by hand to finish the test${other || !unk.some(x => /^no (token|creature)/.test(lines[x.id]?.read ?? "")) ? "" : ", or pick a token on the scene"}.` };
  }
  else verdict = { answer: "holds", head: "Applies.", words: tops.length ? `Every line holds${tops.some(x => x.id.endsWith(".0")) ? " (an “or” needs one of its lines)" : ""}.` : "It has no test: it always applies." };
  return { lines, verdict, needs: tryNeeds(r) };
}
