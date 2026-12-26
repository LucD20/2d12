// v0.0.739 (the Effects engine, Stage 3): one formula resolver. Every number written as a formula (an Effect's value, an AP amount, an area's size,
// a chip's distance, a Rally heal) is read here: a tokenizer and a small recursive-descent parser, no code built from text. Pure (tests load it directly).
// The names a formula reads are REFERENCES below (one table, refs.mjs re-exports it: pow/power, wpn/weapon, sig/signature are aliases).
// The values of a creature a formula can read (one table, v0.0.739: moved from refs.mjs), and that text can refer to, e.g. @Move[evade|distance:walk/2] (half your Walk). Results round up.
export const REFERENCES = {
  // Your Speed as it is now: with Hindered, Exhausted and the like (the book's "Speed"), not the base Speed of your Folk and Class.
  speed: { label: "Speed (your movement)", get: a => a.system.moveSpeed ?? a.system.speed },
  walk: { label: "Speed (old name)", get: a => a.system.moveSpeed ?? a.system.speed },
  move: { label: "Speed (old name)", get: a => a.system.moveSpeed ?? a.system.speed },
  body: { label: "Body", get: a => a.system.attributes?.body },
  mind: { label: "Mind", get: a => a.system.attributes?.mind },
  appeal: { label: "Appeal", get: a => a.system.attributes?.appeal },
  instinct: { label: "Instinct", get: a => a.system.attributes?.instinct },
  level: { label: "Level", get: a => a.system.level },
  weapon: { label: "Arms Modifier", get: a => a.system.weaponMod },
  // v0.0.358: the names the Effect sheet's formulas use, so a chip's number options read them too (near:pow+2, value:stage)
  wpn: { label: "Arms Modifier", get: a => a.system.weaponMod },
  power: { label: "Power Modifier", get: a => a.system.powerMod ?? a.system.magicMod },
  pow: { label: "Power Modifier", get: a => a.system.powerMod ?? a.system.magicMod },
  sig: { label: "Signature Modifier", get: a => a.system.signatureMod },
  signature: { label: "Signature Modifier", get: a => a.system.signatureMod },
  stage: { label: "Stage", get: a => a.system.stage },
  hp: { label: "Health Pool", get: a => a.system.pool },
  rally: { label: "HP healed by a Rally Point", get: a => a.system.rallyHeal },
  reach: { label: "Reach", get: a => Math.max(1, Number(a.system.reach) || 1) }   // v0.0.736 (Rooted Line: "each ally within your Reach")
};

/** The functions a formula may call, with how many arguments each takes ([min, max]). */
const FUNCS = { floor: [Math.floor, 1, 1], ceil: [Math.ceil, 1, 1], round: [Math.round, 1, 1], abs: [Math.abs, 1, 1], min: [Math.min, 1, 9], max: [Math.max, 1, 9] };
export const FORMULA_FUNCS = Object.keys(FUNCS);
/** The names a formula reads from a creature (@origin.pow, @self.speed, or bare `speed` where the reader allows it). */
export const NAME_KEYS = Object.keys(REFERENCES);
const DICE_RE = /\d\s*d\s*\d/i;

/** A creature's values by name (NaN where it has none): the scope of @origin., @target. and @self. */
export function valuesOf(actor) {
  const out = {};
  for (const k of NAME_KEYS) { let v = NaN; try { v = actor ? Number(REFERENCES[k].get(actor)) : NaN; } catch (e) { v = NaN; } out[k] = v; }
  return out;
}

/** "2 + @origin.pow" -> tokens. Throws a reader's message when a character can't be read. */
function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(src.slice(i));
    if (num) { out.push({ t: "num", v: Number(num[0]) }); i += num[0].length; continue; }
    if ("+-*/(),".includes(c)) { out.push({ t: c }); i++; continue; }
    if (c === "×") { out.push({ t: "*" }); i++; continue; }
    if (c === "÷") { out.push({ t: "/" }); i++; continue; }
    if (c === "−") { out.push({ t: "-" }); i++; continue; }
    if ((c === "x" || c === "X") && /^\s*[\d(@]/.test(src.slice(i + 1))) { out.push({ t: "*" }); i++; continue; }   // 2x3 (the old evalFormula read it)
    const ref = /^@([a-z]+)(?:\.([a-z_][a-z0-9_]*))?/i.exec(src.slice(i));
    if (ref) { out.push({ t: "ref", w: ref[1].toLowerCase(), k: (ref[2] ?? "").toLowerCase() }); i += ref[0].length; continue; }
    const id = /^[a-z_][a-z0-9_]*/i.exec(src.slice(i));
    if (id) {
      const name = id[0].toLowerCase();
      i += id[0].length;
      if (name === "has" && src.slice(i).trimStart().startsWith("(")) {   // has(Battering Charge): the name is plain text up to ")"
        const open = src.indexOf("(", i), close = src.indexOf(")", open);
        if (close < 0) throw new Error("has( ) is not closed");
        out.push({ t: "has", name: src.slice(open + 1, close).trim() }); i = close + 1; continue;
      }
      out.push({ t: "id", name }); continue;
    }
    throw new Error(`it can't read "${c}"`);
  }
  return out;
}

/**
 * Read a formula. scope: { vars: { name: number } (bare names, first), self, origin, target (value maps, valuesOf), value (@value), cause
 * ({ tier, ap, ... }: @cause.k), has (name => bool) }. opts: { round: "none" | "ceil" | "trunc" | "round", min, missing: "zero" | "fail" (a known
 * name with no value: 0, or the formula fails) }. Returns { ok, value, error }; a formula that fails has value 0. Dice: see diceText.
 */
export function resolve(text, scope = {}, { round = "none", min = null, missing = "zero" } = {}) {
  const src = String(text ?? "").trim();
  if (!src) return { ok: true, value: 0, error: "" };
  if (DICE_RE.test(src)) return { ok: false, value: 0, error: "dice are only for damage" };
  let toks;
  try { toks = tokenize(src); } catch (e) { return { ok: false, value: 0, error: e.message }; }
  let p = 0;
  const fail = m => { throw new Error(m); };
  const known = (v, what) => (Number.isFinite(v) ? v : missing === "zero" ? 0 : fail(`no value for ${what}`));
  const fromMap = (map, k, what) => {
    if (!k) fail(`${what} needs a name (${what}.pow)`);
    if (!NAME_KEYS.includes(k)) fail(`unknown name ${k}`);
    if (!map) fail(`no ${what} here`);
    return known(Number(map[k]), `${what}.${k}`);
  };
  const atom = () => {
    const tk = toks[p++];
    if (!tk) fail("it doesn't read as a formula");
    if (tk.t === "num") return tk.v;
    if (tk.t === "-") return -atom();
    if (tk.t === "+") return +atom();
    if (tk.t === "(") { const v = sum(); if (toks[p++]?.t !== ")") fail("it doesn't read as a formula"); return v; }
    if (tk.t === "has") { if (typeof scope.has !== "function") fail("has( ) needs a creature"); return scope.has(tk.name) ? 1 : 0; }
    if (tk.t === "ref") {
      if (tk.w === "value") { if (tk.k) fail("@value takes no name"); if (scope.value === undefined || scope.value === null) fail("no @value here"); return known(Number(scope.value), "@value"); }
      if (tk.w === "cause") { if (!tk.k) fail("@cause needs a name (@cause.tier)"); return known(Number(scope.cause?.[tk.k]), `@cause.${tk.k}`); }   // v0.0.750 (stage 5): was @context
      if (["self", "origin", "target"].includes(tk.w)) return fromMap(scope[tk.w], tk.k, `@${tk.w}`);
      fail(`unknown @${tk.w}`);
    }
    if (tk.t === "id") {
      if (Object.hasOwn(FUNCS, tk.name)) {
        const [fn, lo, hi] = FUNCS[tk.name], args = [];
        if (toks[p++]?.t !== "(") fail(`${tk.name}( ) needs ( )`);
        if (toks[p]?.t !== ")") { args.push(sum()); while (toks[p]?.t === ",") { p++; args.push(sum()); } }
        if (toks[p++]?.t !== ")") fail("it doesn't read as a formula");
        if (args.length < lo || args.length > hi) fail(`${tk.name}( ) takes ${lo === hi ? lo : `${lo} or more`}`);
        return fn(...args);
      }
      if (scope.vars && Object.hasOwn(scope.vars, tk.name)) return known(Number(scope.vars[tk.name]), tk.name);
      if (scope.self && NAME_KEYS.includes(tk.name)) return known(Number(scope.self[tk.name]), tk.name);
      fail(`unknown name ${tk.name}`);
    }
    fail("it doesn't read as a formula");
  };
  const product = () => { let v = atom(); while (toks[p]?.t === "*" || toks[p]?.t === "/") { const op = toks[p++].t, r = atom(); v = op === "*" ? v * r : v / r; } return v; };
  const sum = () => { let v = product(); while (toks[p]?.t === "+" || toks[p]?.t === "-") { const op = toks[p++].t, r = product(); v = op === "+" ? v + r : v - r; } return v; };
  let v;
  try { v = sum(); if (p < toks.length) fail("it doesn't read as a formula"); } catch (e) { return { ok: false, value: 0, error: e.message }; }
  if (!Number.isFinite(v)) return { ok: false, value: 0, error: "not a number" };
  if (round === "ceil") v = Math.ceil(v - 1e-9);
  else if (round === "trunc") v = Math.trunc(v);
  else if (round === "round") v = Math.round(v);
  if (min !== null && min !== undefined) v = Math.max(min, v);
  return { ok: true, value: v, error: "" };
}

/**
 * A damage formula ("1d6 + @origin.pow", "2d6!"): the @ names become numbers and the dice stay, for the roller. Returns { ok, value (the text), error }.
 * scope: as resolve (origin, target, self); a known name with no value is 0.
 */
export function diceText(text, scope = {}) {
  const src = String(text ?? "").trim();
  if (!src) return { ok: true, value: "", error: "" };
  let bad = "";
  const subst = src.replace(/@(origin|target|self)\.(\w+)/gi, (m, w, k0) => {
    const k = k0.toLowerCase();
    if (!NAME_KEYS.includes(k)) { bad = `unknown name ${k0}`; return "0"; }
    const v = Number(scope?.[w.toLowerCase()]?.[k]); return String(Number.isFinite(v) ? v : 0);
  });
  if (bad) return { ok: false, value: "0", error: bad };
  const norm = subst.replace(/[×x](?=\s*[\d(@])/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (!/^[\d\s+\-*/().d!]*$/i.test(norm.replace(/floor|ceil/g, "")) || /d\s*d/i.test(norm) || /(?<!\d)!/.test(norm)) return { ok: false, value: "0", error: "not a damage formula" };
  return { ok: true, value: norm.replace(/\s+/g, " "), error: "" };
}

/* ------------------------------------------------------------------ is it written right? (v0.1.FX: C3, H12; fxrules.mjs ruleIssues, facts.mjs termIssues) */
const ANY = Object.fromEntries(NAME_KEYS.map((k, i) => [k, 3 + i])), ANY_SCOPE = { self: ANY, origin: ANY, target: ANY, value: 2, cause: { tier: 2, ap: 2 }, has: () => true };
/** What is wrong with a formula's writing ("unknown name pwo"), "" when it reads: every name has a value here, so only the writing is judged. */
export function formulaIssue(text) {
  const r = resolve(text, ANY_SCOPE, { missing: "fail" });
  return r.ok || r.error === "not a number" ? "" : r.error;
}
/** The words of a formula that can't be read: `"2 +" can't be read`, `"@self.pwo" can't be read (unknown name pwo)`; "" when why is "". */
export const cantRead = (text, why) => (why ? `"${text}" can't be read${/doesn't read as/.test(why) ? "" : ` (${why})`}` : "");
/** The same for damage dice. marks: what its reader fills in first ("mod" [Mod], "boons" [Boons], "d" [D]; bonus.mjs), and the names with a value there. */
export function diceIssue(text, marks = []) {
  let s = String(text ?? "");
  for (const m of marks) s = m === "d" ? s.replace(/\d*\s*\[d\]/gi, "1d6") : s.replace(new RegExp(`\\[${m}\\]`, "gi"), "2");
  if (marks.length) s = s.replace(/@value\b|@cause\.(?:tier|ap)\b/gi, "2");
  const r = diceText(s, ANY_SCOPE);
  return r.ok ? formulaIssue(r.value.replace(/(?:\d+|(\)))?\s*d\s*\d+!?/gi, (m, p) => (p ? ")" : "2"))) : r.error;
}

/* ------------------------------------------------------------------ a formula in words (v0.1.FX: moved from fxrules.mjs) */
const REF_NAMES = { pow: "Power Modifier", wpn: "Arms Modifier", sig: "Signature Modifier", body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", stage: "Stage" };
const refWord = k => REF_NAMES[k] ?? (REFERENCES[k] ? REFERENCES[k].label.replace(/\s*\(.*\)\s*$/, "") : k);
const CAUSE_WORDS = { tier: "Tier", ap: "AP spent" };
/** "@origin.pow + 2" -> "the origin's Power Modifier + 2" (sentences); @self.k "its ...", @value "the value", @cause.tier "the Tier". */
export const formulaWords = t => String(t ?? "").replace(/@(origin|target)\.(\w+)/g, (m, w, k) => `the ${w}'s ${refWord(k)}`).replace(/@self\.(\w+)/g, (m, k) => `its ${refWord(k)}`)
  .replace(/@value\b/g, "the value").replace(/@cause\.(\w+)/g, (m, k) => `the ${CAUSE_WORDS[k] ?? k}`).replace(/\*/g, "×").replace(/\//g, "÷");
const BARE_RE = new RegExp(`(?<![.@\\w])(${NAME_KEYS.join("|")})\\b`, "g");
/** v0.1.FX (H13): the number a term compares with, in words: 3 as it is, "body + 1" as "their Body + 1" (a bare name is the bearer's). */
export const numberWords = n => (typeof n === "number" ? n : formulaWords(String(n ?? "").replace(BARE_RE, (m, k) => `their ${refWord(k)}`)));
