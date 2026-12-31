// Does the check notice a wrong number? node book/ruler/check/mutate.mjs [--part core|cards|turn|creature|lineup] (all: about 5 minutes; a part: under one)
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
const CORE = [`${X}dist.mjs`, `${X}roll.mjs`, `${X}hit.mjs`, `${X}cases.mjs`, `${X}turn.mjs`, `${X}drop.mjs`, "book/ruler/check/check.mjs", "book/ruler/check/goldens.json", ...["calc", "roundrules", "config", "guard", "weaponrange", "util"].map(n => `${M}${n}.mjs`)];
const K = `${X}cards.mjs`, CARDS = [...["dist", "roll", "hit", "cards", "foundry", "report"].map(n => `${X}${n}.mjs`), `${X}notes.json`, "book/ruler/check/cards.mjs", "book/ruler/check/cards.json"];
const T = `${X}turn.mjs`, V = `${X}verdict.mjs`, R = `${X}prices.json`, D = `${X}drop.mjs`, N = `${X}conditions.mjs`, W = `${X}creature.mjs`, WEIGH = [...CARDS, `${X}cases.mjs`, D, T, V, R, "book/ruler/check/turn.mjs", "book/ruler/check/turn.json"], BEASTS = [...WEIGH, N, W, "book/ruler/check/creature.mjs", "book/ruler/check/creature.json"], G = `${X}lineup.mjs`, F = `${X}facts.mjs`, Y = `${X}say.mjs`, FIGHT = [...BEASTS, G, F, Y, `${X}logs.json`, P, "book/ruler/core/bestiary.mjs", "book/ruler/check/lineup.mjs", "book/ruler/check/lineup.json"];
const text = Object.fromEntries([...CORE, ...CARDS, ...FIGHT, P].map(f => [f, fs.readFileSync(ROOT + f, "utf8")]));

/* ---- the mistakes already seen: [what, file, the line, the broken line] */
const KNOWN = [
  ["an Effect's damage on some Tiers counted as sure", `${X}cards.mjs`, "/\\bTier \\d/.test(before(text, index))", "false"],
  ["a Basic Attack without its [Mod] keeps it", `${X}cards.mjs`, "noMod: p.mod === \"no\"", "noMod: false"],
  ["a Condition the card asks about is one it gives", `${X}cards.mjs`, "if (tag === \"Condition\" && asksAt(text, index)) continue;", ""],
  ["the other damage of a state is left out", `${X}cards.mjs`, "if (state.instead?.[k]) tiers[k]", "if (false) tiers[k]"],
  ["one shot into an Area hits everyone in it", `${X}cards.mjs`, "n > 1 || s.areaCfg?.size ? 1", "n > 1 ? 1"],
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
  ["a Save's ticks not turned over", `${M}roundrules.mjs`, "(save ? 4 - t : t)", "t"],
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
  ["the second creature of a bounce takes it all", K, "s += Math.ceil(x / 2) * p", "s += x * p"],
  ["a fourth Strike", T, "if (play.traits.includes(\"strike\") && state.strikes >= STRIKES_PER_TURN) return \"strikes\";", ""],
  ["a second Strike at full odds", T, "atWillRepeat(before, strike)", "atWillRepeat(strike ? 0 : before, strike)"],
  ["each At-will Strike card has its own count", T, "strike ? state.repeats : state.uses[play.name] ?? 0;", "state.uses[play.name] ?? 0;"],
  ["a Linked Strike is Doomed", T, "r.linked ? none : rep)", "rep)"],
  ["a Round Strike makes the next one Doomed", T, "(strike && atWill ? 1 : 0)", "(strike ? 1 : 0)"],
  ["Charge twice", T, "if (play.frequency !== \"at-will\" && state.uses[play.name]) return \"frequency\";", ""],
  ["the same card's Boons add up", T, "[name]: { to: g.to, boons, lasts", "[name]: { to: g.to, boons: boons + (given[name]?.boons ?? 0), lasts"],
  ["a Boon that is never spent", T, "all.filter(([, g]) => g.lasts || !fits(g) || !own && linkedFits(g))", "all"],
  ["a Boon given on the average Tier", T, "p: s.p * x.odds[t], held", "p: s.p / 3, held"],
  ["Take Aim after moving", T, "return play.still && state.moved ? \"still\" : \"\";", "return \"\";"],
  ["the best turn starts anywhere when it must move", T, "if (start === \"move\" && !script.length && !p.moves || ", "if ("],
  ["an Advance that isn't a move", V, "traits: [\"move\"], rolls: [], moves: true }, charge", "traits: [\"move\"], rolls: [], moves: false }, charge"],
  ["Charge without its Boon", V, "boons: boons + 1 })", "boons })"],
  ["the riders counted in the damage", V, "damage: u.mean, riders", "damage: u.mean + u.worth, riders"],
  ["the band's edges moved", R, "\"high\": 0.35", "\"high\": 0.4"],
  ["every Strike of the turn at full odds, for how long it lasts", D, "for (const b of blows) {", "for (const b of blows.map(() => blows[0])) {"],
  ["exactly 0 Health left is still up", D, "filter(([x]) => x > 0)", "filter(([x]) => x >= 0)"],
  ["two blows shared by two creatures counted twice", K, "max: n > 1 || s.areaCfg?.size ? 1 : base.max, ", ""],
  ["halved damage takes whole ticks from a Minion", `${X}hit.mjs`, "cuts: target.half ? [\"half\"] : []", "cuts: []"],
  ["a Strike at a creature already Down counts", D, "hits += alive;", "hits += 1;"],
  ["ticks as Health", D, "return ticks ? new Map(h.ticks.map((p, n) => [n, p])) : h.dist;", "return h.dist;"],
  ["a second Shake Off or Break Free with no Bane", D, "banes: atWillRepeat(i, false).banes", "banes: 0"],
  ["half a Lingering is half its average", D, "now += still * o.t2 * half", "now += still * o.t2 * whole / 2"],
  ["a point of PC damage is a point of Health", N, "return ((fight.standards + 1) / 2) * enemy / party;", "return 1;"],
  ["the two currencies swapped", N, "toUnit = on === \"pc\" ? E : 1 / E", "toUnit = on === \"pc\" ? 1 / E : E"],
  ["every enemy of the fight stands to its end", N, "return ((fight.standards + 1) / 2) * enemy / party;", "return fight.standards * enemy / party;"],
  ["a creature under fire always acts", N, "least = on === \"pc\" ? 1 : acts", "least = 1"],
  ["Pressed past two Banes", N, "banes: Math.min(2, n)", "banes: n"],
  ["Prone costs the AP and the Bane, not the lesser", N, "return { lost: () => t => Math.min(lostAP(1)(t)", "return { lost: () => t => Math.max(lostAP(1)(t)"],
  ["a held creature that needn't move pays too", N, "t.start !== \"move\" ? 0 : ", "false ? 0 : "],
  ["a turn that ends still held costs nothing more", N, "/ (1 - f.never)", "/ 1"],
  ["a Condition with no price is worth 0", N, "if (!p) return null;", "if (!p) return { pc: { low: 0, high: 0, turns: [] }, npc: { low: 0, high: 0, turns: [] }, note: \"\" };"],
  ["an Encounter Action not net of what it replaces", W, "net: w && w.mean - b.mean", "net: w && w.mean"],
  ["a Minion with 4 AP", W, "[\"minion\", \"grunt\"].includes(me.role)", "[\"grunt\"].includes(me.role)"],
  ["an Encounter Action in every turn", W, "=== \"encounter\" ? out.once", "=== \"encounters\" ? out.once"],
  ["ties go to the enemies", G, "if (x >= y) s += p * q", "if (x > y) s += p * q"],
  ["the count of one order of places", G, "turns[i] += w / m * alive(r * pcs + passed, i)", "turns[i] += w * (j === i ? 1 : 0) * alive(r * pcs + passed, i)"],
  ["the rest of a turn is lost when an enemy drops", G, "to[i + 1].set(full(i + 1), (to[i + 1].get(full(i + 1)) ?? 0) + w)", "void w"],
  ["an Encounter Action every turn", G, "any[i] * (e.once ?? 0)", "turns[i] * (e.once ?? 0)"],
  ["every Minion has its own place", G, "const k = e.squad ? `s${e.squad}` : `#${i}`", "const k = `#${i}`"],
  ["a dead creature's side sends its next one", G, "if (!next) {", "if (next) {"],
  ["squads of three", Y, "Math.ceil(i / 2)", "Math.ceil(i / 3)"],
  ["the Elite's Encounter Action left out", Y, "name === \"elite\" ? c.turns", "name === \"elites\" ? c.turns"],
  ["lines Lucas took off still count", F, "filter(l => l && !l.off)", "filter(l => l)"],
  ["damage on another's turn counted as its own", F, "d.origin?.id === l.own?.id && ", ""],
  ["a roll's Banes forgotten", F, "banes: d.roll.banes", "banes: 0"]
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
  } else if ([G, F, Y].includes(file)) {   // line-ups and logs
    for (const f of new Set(FIGHT)) put(f, f === file ? broken : text[f]);
    for (const l of ["book/cards", "book/rules-src", "foundry", "book/ruler/logs"]) fs.symlinkSync(ROOT + l, path.join(dir, l));
    args = ["book/ruler/check/lineup.mjs", "--first", "--answers", path.join(TMP, "lineup-answers.json")];
  } else if ([D, N, W].includes(file)) {   // creatures and Conditions
    for (const f of new Set(BEASTS)) put(f, f === file ? broken : text[f]);
    for (const l of ["book/cards", "book/rules-src", "foundry"]) fs.symlinkSync(ROOT + l, path.join(dir, l));
    args = ["book/ruler/check/creature.mjs", "--first", "--answers", path.join(TMP, "creature-answers.json")];
  } else if ([T, V, R].includes(file)) {   // the turn and the verdicts: the same links
    for (const f of new Set(WEIGH)) put(f, f === file ? broken : text[f]);
    for (const l of ["book/cards", "book/rules-src", "foundry"]) fs.symlinkSync(ROOT + l, path.join(dir, l));
    args = ["book/ruler/check/turn.mjs", "--first", "--answers", path.join(TMP, "turn-answers.json")];
  } else if (CARDS.includes(file) && !CORE.includes(file)) {   // the cards: on links to Foundry and to the book's files
    for (const f of CARDS) put(f, f === file ? broken : text[f]);
    for (const l of ["book/cards", "book/rules-src", "foundry"]) fs.symlinkSync(ROOT + l, path.join(dir, l));
    args = ["book/ruler/check/cards.mjs", "--first", "--answers", path.join(TMP, "cards-answers.json")];
  } else {
    for (const f of CORE) put(f, f === file ? broken : text[f]);
    args = ["book/ruler/check/check.mjs", "--first", "--answers", path.join(TMP, "answers.json")];
  }
  return new Promise(done => {
    const p = spawn(process.execPath, args, { cwd: dir, stdio: "ignore", timeout: [D, N, W, G, F].includes(file) ? 6000 : 15000 });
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
  const second = spawnSync(process.execPath, [`${ROOT}book/ruler/check/turn.mjs`, "--first", "--save-answers", path.join(TMP, "turn-answers.json")], { encoding: "utf8" });
  if (second.status !== 0) throw new Error(`the turn's check fails before anything is broken: ${second.stdout}${second.stderr}`);
  const third = spawnSync(process.execPath, [`${ROOT}book/ruler/check/creature.mjs`, "--save-answers", path.join(TMP, "creature-answers.json")], { encoding: "utf8" });
  if (third.status !== 0) throw new Error(`the creatures' check fails before anything is broken: ${third.stdout}${third.stderr}`);
  const fourth = spawnSync(process.execPath, [`${ROOT}book/ruler/check/lineup.mjs`, "--first", "--save-answers", path.join(TMP, "lineup-answers.json")], { encoding: "utf8" });
  if (fourth.status !== 0) throw new Error(`the line-ups' check fails before anything is broken: ${fourth.stdout}${fourth.stderr}`);
  const part = process.argv.includes("--part") ? process.argv[process.argv.indexOf("--part") + 1] : "", within = f => !part || ({ core: x => CORE.includes(x) && x !== T && x !== D || x === P, cards: x => CARDS.includes(x) && !CORE.includes(x), turn: x => [T, V, R].includes(x), creature: x => [D, N, W].includes(x), lineup: x => [G, F, Y].includes(x) }[part] ?? (() => { throw new Error(`no such part: ${part}`); }))(f);
  // the unbroken copies must pass, or "caught" would mean nothing
  for (const f of [`${X}dist.mjs`, P, K, T, V, R, D, N, W, G, F, Y].filter(within)) if (await caught(f, text[f])) throw new Error(`the unbroken copy fails its own check (${f})`);
  const known = KNOWN.filter(x => within(x[1])).map(([what, file, from, to]) => { if (text[file].split(from).length !== 2) throw new Error(`"${what}": its line is no longer in ${file} once`); return { what, file, broken: text[file].replace(from, () => to) }; });
  const every = [`${X}dist.mjs`, `${X}roll.mjs`, `${X}hit.mjs`, K, T, V, D, N, W, G, F, `${M}calc.mjs`, `${M}roundrules.mjs`].filter(within).flatMap(f => [...everyChange(f)]);
  const missedKnown = await runAll(known), missed = await runAll(every), share = 1 - missed.length / every.length;
  console.log(`Mistakes already seen: ${known.length - missedKnown.length} of ${known.length} caught.`);
  for (const x of missedKnown) console.log(`  NOT CAUGHT: ${x.what}`);
  console.log(`Every constant, comparison and operator: ${every.length - missed.length} of ${every.length} caught (${(share * 100).toFixed(1)}%).`);
  for (const x of missed) console.log(`  passes: ${x.what}`);
  if (missedKnown.length || share < 0.85) process.exitCode = 1;
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
