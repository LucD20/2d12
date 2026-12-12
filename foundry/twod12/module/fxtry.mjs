// v0.0.755 (the Effect redesign, stage 6: Try it; foundry/mockups/fx-editor/ screen 7, its choices 11 and 12; fx-picker/decisions.md 11.3, 11.4).
// Pure (the tests load it); imports facts.mjs and fxlines.mjs only. fxsheet.mjs draws it; the sheet builds the subjects from the creatures picked.
//   - each `when` line answered over the facts of the creature and the Action picked: holds, fails or unknown, with what was read;
//   - a line that can't be read here can be set by hand (holds, fails, unknown); "the AP it cost" is the printed AP, changeable by hand;
//   - the verdict: "Applies", "Doesn't apply" (the first line that fails), "Unknown: it doesn't apply" (a rule works only when every line holds).
import { FactSet, testTerm, termWords, whyWords, termSubjects, parseFact } from "./facts.mjs";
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
/** What was read for one term, in words. */
function readWords(t, answer, facts, { other = "" } = {}) {
  const f = leaf(t), p = f ? parseFact(f) : null, A = facts.get("action");
  if (answer === "unknown") return p && ["target", "user"].includes(p.subject) && !facts.get(p.subject) ? "no creature picked: it can't be read" : p && ["target", "user"].includes(p.subject) && !other ? "no token: it isn't known" : "it can't be known here";
  if (p?.family?.key === "action:trait" && A) return `${A.display || "the Action"} has [${[...(A.traits ?? [])].map(cap).join(", ")}]`;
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
    const h = hand[id], a = testTerm(t, facts);
    const f = leaf(t), isPaid = f === "action:paid";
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
  else if (unk.length) verdict = { answer: "unknown", head: "Unknown: it doesn't apply.", words: `${unk.length === 1 ? "One line" : `${cap(["", "one", "two", "three", "four", "five"][unk.length] ?? String(unk.length))} lines`} can't be read here. Set ${unk.length === 1 ? "it" : "them"} by hand to finish the test${other ? "" : ", or pick a token on the scene"}.` };
  else verdict = { answer: "holds", head: "Applies.", words: tops.length ? `Every line holds${tops.some(x => x.id.endsWith(".0")) ? " (an “or” needs one of its lines)" : ""}.` : "It has no test: it always applies." };
  return { lines, verdict, needs: tryNeeds(r) };
}
