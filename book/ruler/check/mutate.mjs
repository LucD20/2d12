// Does the check notice a wrong number? node book/ruler/check/mutate.mjs [--list]
// It breaks a copy of the code (never the code itself) and runs the checks on it: first every mistake already seen, each of which must be caught,
// then every constant, comparison and operator of the exact core and of the Foundry functions it calls, one at a time (85% must be caught; the ones
// that pass are printed, to be read: a change that alters no number is fine, a gap in the cases is not).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { grid, referee } from "./check.mjs";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url)), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "ruler-mutate-"));
const X = "book/ruler/exact/", M = "foundry/twod12/module/", P = "book/ruler/core/playtest.mjs";
const CORE = [`${X}dist.mjs`, `${X}roll.mjs`, `${X}hit.mjs`, `${X}cases.mjs`, "book/ruler/check/check.mjs", "book/ruler/check/goldens.json", ...["calc", "roundrules", "config", "guard", "weaponrange", "util"].map(n => `${M}${n}.mjs`)];
const K = `${X}cards.mjs`, CARDS = [...["dist", "roll", "hit", "cards", "foundry", "report"].map(n => `${X}${n}.mjs`), `${X}notes.json`, "book/ruler/check/cards.mjs", "book/ruler/check/cards.json"];
const text = Object.fromEntries([...CORE, ...CARDS, P].map(f => [f, fs.readFileSync(ROOT + f, "utf8")]));

/* ---- the mistakes already seen: [what, file, the line, the broken line] */
const KNOWN = [
  ["a Save's Tiers turned over", `${X}roll.mjs`, "return { ...o, save: true }", "return { ...o, t1: o.t3, t3: o.t1, save: true }"],
  ["the user's Doomed makes the Save Doomed", `${X}roll.mjs`, "favored: !!(t.favored || target.favored || against.doomed)", "favored: !!(target.favored || against.doomed), doomedToo: 1"],
  ["the user's Boons are Banes on the Save", `${X}roll.mjs`, "(against.boons ?? 0)", "(against.boons ?? 0) + (own.boons ?? 0)"],
  ["a Vulnerable target saves better", `${X}roll.mjs`, "(target.boons ?? 0) + (against.banes ?? 0)", "(target.boons ?? 0) + (against.boons ?? 0)"],
  ["three dice explode only twice", `${M}calc.mjs`, "const c = chain(4);", "const c = chain(2);"],
  ["Favored Doubles only on the dice kept", `${M}calc.mjs`, "doubles: a === b || a === c || b === c", "doubles: trio[keep[0]].f === trio[keep[1]].f"],
  ["an exploding die counts its highest face whole", `${X}dist.mjs`, "base += sides - 1", "base += sides"],
  ["a die explodes only once", `${X}dist.mjs`, "p > TINY; base", "p > 1 / sides ** 3; base"],
  ["every damage die explodes", `${X}dist.mjs`, "die(Number(sides), ex === \"!\")", "die(Number(sides), true)"],
  ["damage it can't read is 0", `${X}dist.mjs`, "throw new Error(`can't read the damage \"${expr}\"`)", "return point(0)"],
  ["Guard taken off the average", `${X}hit.mjs`, "mapped(dealt, x => Math.max(0, x - (target.less ?? 0) - guard))", "point(Math.max(0, mean(dealt) - (target.less ?? 0) - guard))"],
  ["a Critical row in place of the Tier 3", `${X}hit.mjs`, "[...(tiers.t3 ?? []), ...(odds.save", "[...(odds.save"],
  ["Criticals counted twice", `${X}hit.mjs`, "odds.t3 - odds.crit", "odds.t3"],
  ["a Save card with a Critical row", `${X}hit.mjs`, "odds.save ? [] : tiers.crit ?? []", "tiers.crit ?? []"],
  ["Resistance on each damage, not on the subtype", `${X}hit.mjs`, "bySub.set(sub, add(bySub.get(sub) ?? point(0), dice(expr, opts)))", "bySub.set(sub, add(bySub.get(sub) ?? point(0), mapped(dice(expr, opts), x => Math.max(0, x - (target.resist?.[sub] ?? 0)))))"],
  ["halving before Resistance", `${X}hit.mjs`, "const y = Math.max(0, x - (resist[sub] ?? 0)) + (weak[sub] ?? 0);", "const y = Math.max(0, (half ? Math.ceil(x / 2) : x) - (resist[sub] ?? 0)) + (weak[sub] ?? 0); half = false;"],
  ["half rounded down", `${X}hit.mjs`, "Math.ceil(y / 2)", "Math.floor(y / 2)"],
  ["a Weakness on damage never dealt", `${X}hit.mjs`, "if (!x || immune", "if (immune"],
  ["a Save's ticks not turned over", `${M}roundrules.mjs`, "return save ? 4 - t : t;", "return t;"],
  ["a file it can't read is an empty fight", P, "if (enc.error) throw new Error(enc.error);", ""],
  ["any text is a fight", P, "} catch { throw new Error(\"not JSON.", "} catch { data = {}; void (\"not JSON."],
  ["a party with no Health is 0%", P, "return `${c.name} has no Health Pool`;", "ids.add(c.id);"],
  ["an ally's hit counted as an enemy's", P, "? \"allies\" : \"enemies\"", "? \"enemies\" : \"enemies\""],
  ["self damage counted as an ally's", P, "if (d.origin.id === target.id) return \"self\";", ""],
  ["a correction counted as a hit", P, "if (d.manual) return \"hand\";", ""],
  ["lines removed from the log still count", P, "(enc.log ?? []).filter(e => !e?.off)", "(enc.log ?? [])"],
  ["the ground's damage of a Tier left out", K, "if (tag === \"Template\" && p.htdamage)", "if (tag === \"Templates\" && p.htdamage)"],
  ["a flat damage read as 0", K, ": m[5] ?? m[6];", ": m[5] ?? null;"],
  ["the heat dice left out", K, "if (v.diceRule === \"heat\")", "if (v.diceRule === \"cold\")"],
  ["\"up to three\" counted as one creature", K, "return n ?? 1;", "return 1;"],
  ["an Area on any number of creatures is one", K, "!v.noArea) return Infinity;", "!v.noArea) return 1;"],
  ["a [Split] card's Power mode against Armor (Rime Strike, 2026-12-24)", K, "uses = split ? split : t.has", "uses = t.has"],
  ["the Critical row dropped", K, "if (/^\\[[VR]\\]/.test(row))", "if (false)"],
  ["the Basic Attack of a Critical dropped", K, "if (tag === \"Use\") tiers.critUse", "if (tag === \"Used\") tiers.critUse"],
  ["[Mod] on Tier 1 too", K, "if (adds && n >= 2", "if (adds && n >= 1"],
  ["[Mod] left out of a Basic Attack", K, "const adds = !s.structure", "const adds = !!s.structure"],
  ["Vicious left out", K, "traits.includes(\"vicious\")", "traits.includes(\"viciously\")"],
  ["an Attribute DC taken as the Defense", K, "roll.kind === \"attribute\" ? 11 + target.save : target.dc", "target.dc"],
  ["every spell on the low Modifier", K, "{ arms: k.low, power: k.high, either: false }", "{ arms: k.high, power: k.low, either: false }"],
  ["a weapon that doesn't fit the card", K, "const own = live.weapons.find(w => w.techniques.includes(card.name));", "const own = null;"],
  ["a reworded card keeps its old note", K, "note?.print !== words.print", "!note"],
  ["an error in a card is swallowed", K, "out.errors.push(`${v.ap} AP", "void (`${v.ap} AP"],
  ["words that speak of damage pass with no answer", `${X}notes.json`, "\"print\":\"0e832411c4\"", "\"print\":\"0000000000\""],
  ["a live card dropped", `${X}foundry.mjs`, "i.flags?.twod12?.basic", "i.flags?.twod12?.weaponId"],
  ["Features dropped", `${X}foundry.mjs`, "if ([\"action\", \"feature\", \"talent\"].includes(d.type))", "if ([\"action\", \"talent\"].includes(d.type))"],
  ["the second creature of a bounce takes it all", K, "s += Math.ceil(x / 2) * p", "s += x * p"]
];

/* ---- every constant, comparison and operator */
const FUNCTIONS = { [`${M}calc.mjs`]: ["function chain", "export function bbResolve", "export function saveTurned", "export function keepThree", "export function tierOf", "function keptDice", "export function tierProbs"], [`${M}roundrules.mjs`]: ["export function ticksRemoved"] };
/** The text with comments, strings and regular expressions blanked (same length), so only code is changed. */
const blank = s => s.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/\^?[^\s/](?:\\.|[^/\\\n])*\/[a-z]*(?=[.)\],;])/g, m => m.replace(/[^\n]/g, " "));
const SWAP = { "===": ["!=="], "!==": ["==="], "<=": ["<"], ">=": [">"], "<": ["<="], ">": [">="], "+": ["-"], "-": ["+"], "*": ["/"], "/": ["*"], "&&": ["||"], "||": ["&&"], "Math.max": ["Math.min"], "Math.min": ["Math.max"], "Math.ceil": ["Math.floor"], "true": ["false"], "false": ["true"] };
function* everyChange(file) {
  const src = text[file], code = blank(src);
  const spans = FUNCTIONS[file] ? FUNCTIONS[file].map(f => { const a = src.indexOf(f); if (a < 0) throw new Error(`${file}: ${f} is gone`); return [a, src.indexOf("\n}\n", a) + 2]; }) : [[0, src.length]];
  for (const m of code.matchAll(/===|!==|<=|>=|=>|\+\+|--|\+=|-=|\/=|\*\*|&&|\|\||\?\?|Math\.(?:max|min|ceil)|\btrue\b|\bfalse\b|(?<![\w.$])\d+(?:e-\d+)?|[<>+\-*/]/g)) {
    if (!spans.some(([a, b]) => m.index >= a && m.index < b) || /^import/.test(src.slice(src.lastIndexOf("\n", m.index) + 1))) continue;
    const to = /^\d+$/.test(m[0]) ? [String(Number(m[0]) + 1), ...(Number(m[0]) > 0 ? [String(Number(m[0]) - 1)] : [])] : SWAP[m[0]] ?? [];
    for (const t of to) {
      const line = src.slice(0, m.index).split("\n").length, a = src.lastIndexOf("\n", m.index) + 1, col = m.index - a;
      yield { what: `${path.basename(file)}:${line}: ${src.slice(Math.max(a, m.index - 30), m.index)}[${m[0]} -> ${t}]${src.slice(m.index + m[0].length, m.index + 25).split("\n")[0]}`, file, broken: src.slice(0, m.index) + t + src.slice(m.index + m[0].length), col };
    }
  }
}

/* ---- running one broken copy */
let n = 0;
function caught(file, broken) {
  const dir = path.join(TMP, String(n++));
  const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  let args;
  if (file === P) {   // the analyzer: the whole self-test, on links to the rest
    fs.cpSync(`${ROOT}book/ruler`, path.join(dir, "book/ruler"), { recursive: true, filter: s => !/ruler\/(sim|maps|rework|classes|catalogue)$/.test(s) });
    for (const l of ["book/cards", "book/rules-src", "foundry"]) fs.symlinkSync(ROOT + l, path.join(dir, l));
    put(P, broken); args = ["book/ruler/test.mjs"];
  } else if (CARDS.includes(file) && !CORE.includes(file)) {   // the cards: on links to Foundry and to the book's files
    for (const f of CARDS) put(f, f === file ? broken : text[f]);
    for (const l of ["book/cards", "book/rules-src", "foundry"]) fs.symlinkSync(ROOT + l, path.join(dir, l));
    args = ["book/ruler/check/cards.mjs", "--first", "--answers", path.join(TMP, "cards-answers.json")];
  } else {
    for (const f of CORE) put(f, f === file ? broken : text[f]);
    args = ["book/ruler/check/check.mjs", "--first", "--answers", path.join(TMP, "answers.json")];
  }
  return new Promise(done => {
    const p = spawn(process.execPath, args, { cwd: dir, stdio: "ignore", timeout: 15000 });
    p.on("close", code => { fs.rmSync(dir, { recursive: true, force: true }); done(code !== 0); });
  });
}
async function runAll(list) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, os.availableParallelism() - 1)) }, async () => { while (i < list.length) { const x = list[i++]; if (!await caught(x.file, x.broken)) out.push(x); } }));
  return out;
}

try {
  fs.writeFileSync(path.join(TMP, "answers.json"), JSON.stringify(referee(grid())));
  const first = spawnSync(process.execPath, [`${ROOT}book/ruler/check/cards.mjs`, "--save-answers", path.join(TMP, "cards-answers.json")], { encoding: "utf8" });
  if (first.status !== 0) throw new Error(`the cards' check fails before anything is broken: ${first.stdout}${first.stderr}`);
  // the unbroken copies must pass, or "caught" would mean nothing
  for (const f of [`${X}dist.mjs`, P, K]) if (await caught(f, text[f])) throw new Error(`the unbroken copy fails its own check (${f})`);
  const known = KNOWN.map(([what, file, from, to]) => { if (text[file].split(from).length !== 2) throw new Error(`"${what}": its line is no longer in ${file} once`); return { what, file, broken: text[file].replace(from, () => to) }; });
  const every = [`${X}dist.mjs`, `${X}roll.mjs`, `${X}hit.mjs`, K, `${M}calc.mjs`, `${M}roundrules.mjs`].flatMap(f => [...everyChange(f)]);
  const missedKnown = await runAll(known), missed = await runAll(every), share = 1 - missed.length / every.length;
  console.log(`Mistakes already seen: ${known.length - missedKnown.length} of ${known.length} caught.`);
  for (const x of missedKnown) console.log(`  NOT CAUGHT: ${x.what}`);
  console.log(`Every constant, comparison and operator: ${every.length - missed.length} of ${every.length} caught (${(share * 100).toFixed(1)}%).`);
  for (const x of missed) console.log(`  passes: ${x.what}`);
  if (missedKnown.length || share < 0.85) process.exitCode = 1;
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
