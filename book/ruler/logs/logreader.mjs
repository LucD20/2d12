// The log reader (Lucas, 2026-12-14: step 1 of the new SIM): numbers from a table fight's Encounter Log, read from the JSON that Foundry's
// Encounter Log copies (its JSON button) or from an archived encounter. It needs the squares the log writes since v0.0.712 ("pos" lines at a
// round's start, "from"/"to" on moves and pushes); a log from before that gives the AP and the attacks, not the distances.
//
//   node book/ruler/logs/logreader.mjs fight.json [more.json ...]        the report, one section a fight and the totals by side
//   node book/ruler/logs/logreader.mjs fight.json --json                  the same numbers as JSON
//   node book/ruler/logs/logreader.mjs fight.json --map out.txt           the fight's map (v0.0.757+) as a SIM map file, P/N where round 1 began
//   (an export that carries "actions", the Encounter Log's per-Action rows, adds an Actions table summed over the fights: uses, AP, tiers, damage)
//   node book/ruler/logs/logreader.mjs --self-test                        the reader checked against a made-up fight
//
// What it measures, per creature: AP spent and AP spent on movement (a move line's ap), squares moved and squares a turn, squares pushed,
// attacks by target, and "ranged while Engaged": an attack made at a target 2 or more squares away while an enemy that is up stands next to the
// attacker. That last one is an approximation: a reach weapon counts as ranged, and height ("2 up") is not read.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

/* ------------------------------------------------------------------ squares */
const colNum = s => { let n = 0; for (const ch of s) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };   // A = 0, Z = 25, AA = 26 (enclog.mjs colLetters)
/** "E4" -> { c0: 4, r0: 3, c1: 4, r1: 3, up: 0 }; "F6-G7 (2 up)" -> a 2 x 2 footprint, up 2. null when unreadable. */
export function parseSquare(s) {
  const m = String(s ?? "").trim().toUpperCase().match(/^([A-Z]+)(\d+)(?:-([A-Z]+)(\d+))?(?:\s*\((\d+)\s+(UP|DOWN)\))?$/);
  if (!m) return null;
  const c0 = colNum(m[1]), r0 = Number(m[2]) - 1, c1 = m[3] ? colNum(m[3]) : c0, r1 = m[4] ? Number(m[4]) - 1 : r0;
  return { c0: Math.min(c0, c1), r0: Math.min(r0, r1), c1: Math.max(c0, c1), r1: Math.max(r0, r1), up: m[5] ? Number(m[5]) * (m[6] === "UP" ? 1 : -1) : 0 };
}
/** Squares between two footprints, counted as the grid counts a diagonal (1): 1 = next to each other, 0 = overlapping. */
export function gap(a, b) {
  const dx = Math.max(0, a.c0 - b.c1, b.c0 - a.c1), dy = Math.max(0, a.r0 - b.r1, b.r0 - a.r1);
  return Math.max(dx, dy);
}

/* ------------------------------------------------------------------ input */
/** The fights in a parsed file: an exported JSON, an archived encounter, or the archive's list. [{ title, outcome, log, creatures, map }] */
export function fightsOf(data) {
  const one = x => ({ title: x.title ?? x.label ?? "Encounter", outcome: x.outcome ?? "", log: Array.isArray(x.log) ? x.log : [], creatures: Array.isArray(x.creatures) ? x.creatures : [], map: x.mapStart ?? x.map ?? null, actions: Array.isArray(x.actions) ? x.actions : [] });
  if (Array.isArray(data)) return data.filter(x => x && Array.isArray(x.log)).map(one);
  return data && Array.isArray(data.log) ? [one(data)] : [];
}

/* ------------------------------------------------------------------ reading one fight */
export function readFight({ title = "Encounter", log = [], creatures = [] } = {}) {
  const lines = log.filter(e => e && !e.off);
  const side = new Map(creatures.map(c => [c.id, c.side === "pc" ? "pc" : "npc"]));
  const name = new Map(creatures.map(c => [c.id, c.name]));
  const pos = new Map(), down = new Set();
  const stat = new Map();
  const S = (id, nm) => {
    if (!id) return null;
    if (nm && !name.has(id)) name.set(id, nm);
    if (!stat.has(id)) stat.set(id, { id, turns: 0, ap: 0, moveAp: 0, moved: 0, moves: 0, pushed: 0, attacks: 0, onTargets: {}, rangedEngaged: 0, unknownSquares: 0, endEngaged: 0 });
    return stat.get(id);
  };
  const enemies = id => [...pos.keys()].filter(o => o !== id && !down.has(o) && side.has(o) && side.has(id) && side.get(o) !== side.get(id));
  const engaged = id => { const p = pos.get(id); return !!p && enemies(id).some(o => gap(p, pos.get(o)) === 1); };
  let squares = false, rounds = 0;
  for (const e of lines) {
    rounds = Math.max(rounds, Number(e.r) || 0);
    const who = e.who?.id ?? "", d = e.d ?? {};
    if (e.k === "pos") { for (const x of d.list ?? []) { const p = parseSquare(x.sq); if (p && x.who?.id) { pos.set(x.who.id, p); S(x.who.id, x.who.name); squares = true; } } continue; }
    if (e.k === "turn") { const s = S(who, e.who?.name); if (s) { s.turns++; s.ap += Number(d.apSpent) || 0; if (engaged(who)) s.endEngaged++; } continue; }
    if (e.k === "move") {
      const s = S(who, e.who?.name); if (!s) continue;
      s.moves++; s.moved += Number(d.n) || 0; s.moveAp += Number(d.ap) || 0;
      const p = parseSquare(d.to); if (p) { pos.set(who, p); squares = true; }
      continue;
    }
    if (e.k === "push") {
      const t = d.target?.id; const s = S(t, d.target?.name); if (s) s.pushed += Number(d.n) || 0;
      const p = parseSquare(d.to); if (t && p) { pos.set(t, p); squares = true; }
      continue;
    }
    if (e.k === "down") { if (who) down.add(who); continue; }
    if (e.k === "up") { down.delete(who); continue; }
    if (e.k === "act" && Array.isArray(d.tg) && d.tg.length) {
      const s = S(who, e.who?.name); if (!s) continue;
      const foes = d.tg.filter(t => t?.id && t.id !== who && (!side.has(t.id) || !side.has(who) || side.get(t.id) !== side.get(who)));
      if (!foes.length) continue;
      s.attacks++;
      for (const t of foes) { const nm = t.name ?? name.get(t.id) ?? t.id; s.onTargets[nm] = (s.onTargets[nm] ?? 0) + 1; }
      const p = pos.get(who), far = foes.map(t => pos.get(t.id));
      if (!p || far.some(q => !q)) { s.unknownSquares++; continue; }
      if (engaged(who) && far.some(q => gap(p, q) >= 2)) s.rangedEngaged++;
    }
  }
  const rows = [...stat.values()].filter(s => side.has(s.id) || s.turns || s.attacks || s.moves).map(s => ({
    ...s, name: name.get(s.id) ?? s.id, side: side.get(s.id) ?? "?",
    movePerTurn: s.turns ? Math.round(s.moved / s.turns * 10) / 10 : 0,
    moveApShare: s.ap ? Math.round(s.moveAp / s.ap * 100) : 0
  }));
  return { title, rounds, squares, rows };
}

/** Totals by side over one or more fights. */
export function totals(fights) {
  const out = {};
  for (const f of fights) for (const r of f.rows) {
    const t = out[r.side] ??= { turns: 0, ap: 0, moveAp: 0, moved: 0, pushed: 0, attacks: 0, rangedEngaged: 0, unknownSquares: 0, endEngaged: 0 };
    for (const k of Object.keys(t)) t[k] += r[k] ?? 0;
  }
  for (const t of Object.values(out)) { t.movePerTurn = t.turns ? Math.round(t.moved / t.turns * 10) / 10 : 0; t.moveApShare = t.ap ? Math.round(t.moveAp / t.ap * 100) : 0; }
  return out;
}

/** The Encounter Log's per-Action rows (its JSON "actions", enclog.mjs actionStats) summed over fights, one row per creature, Action and AP. */
export function actionTotals(fights) {
  const out = new Map(), N = ["uses", "apSpent", "rolls", "t1", "t2", "t3", "crit", "hits", "dealt", "raw", "igHits", "igAll", "igN"];
  for (const f of fights) for (const a of f.actions ?? []) {
    const key = `${a.who}|${a.name}|${a.ap ?? ""}`;
    let t = out.get(key);
    if (!t) out.set(key, t = { who: a.who, name: a.name, ap: a.ap ?? null, card: a.card ?? null, fights: 0, named: {}, ...Object.fromEntries(N.map(k => [k, 0])) });
    t.fights++;
    for (const k of N) t[k] += Number(a[k]) || 0;
    for (const [n, v] of Object.entries(a.named ?? {})) t.named[n] = (t.named[n] ?? 0) + (Number(v) || 0);
  }
  return [...out.values()].map(t => ({ ...t, perUse: t.uses ? Math.round(t.dealt / t.uses * 10) / 10 : 0, perAp: t.apSpent ? Math.round(t.dealt / t.apSpent * 10) / 10 : null }));
}
const cardCell = c => (c ? [c.traits?.length ? `[${c.traits.join(", ")}]` : "", c.freq ?? "", c.tech ? "Technique" : "", c.weapon ?? ""].filter(Boolean).join(" · ") : "-");

/* ------------------------------------------------------------------ writing */
const SIDE = { pc: "PCs", npc: "NPCs", "?": "Unknown side" };
export function report(fights) {
  const out = [];
  for (const f of fights) {
    out.push(`## ${f.title} (${f.rounds} round${f.rounds === 1 ? "" : "s"})`, "");
    if (!f.squares) out.push("This log has no squares (it is from before v0.0.712, or the scene is gridless): distances and \"ranged while Engaged\" are not read.", "");
    out.push("| Creature | Side | Turns | AP | AP on movement | Squares moved | Squares a turn | Pushed | Attacks | Ranged while Engaged | Turns ending Engaged | Most attacked |", "|---|---|---|---|---|---|---|---|---|---|---|---|");
    for (const r of [...f.rows].sort((a, b) => (a.side === b.side ? 0 : a.side === "pc" ? -1 : 1))) {
      const top = Object.entries(r.onTargets).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([n, k]) => `${n} ${k}`).join(", ");
      out.push(`| ${r.name} | ${SIDE[r.side] ?? r.side} | ${r.turns} | ${r.ap} | ${r.moveAp} (${r.moveApShare}%) | ${r.moved} | ${r.movePerTurn} | ${r.pushed} | ${r.attacks} | ${f.squares ? r.rangedEngaged : "-"}${r.unknownSquares && f.squares ? ` (${r.unknownSquares} unread)` : ""} | ${f.squares ? r.endEngaged : "-"} | ${top} |`);
    }
    out.push("");
  }
  const t = totals(fights);
  out.push(`## Totals (${fights.length} fight${fights.length === 1 ? "" : "s"})`, "", "| Side | Turns | AP on movement | Squares a turn | Attacks | Ranged while Engaged | Turns ending Engaged |", "|---|---|---|---|---|---|---|");
  for (const [k, v] of Object.entries(t)) out.push(`| ${SIDE[k] ?? k} | ${v.turns} | ${v.moveAp} of ${v.ap} (${v.moveApShare}%) | ${v.movePerTurn} | ${v.attacks} | ${v.rangedEngaged} | ${v.endEngaged} |`);
  const acts = actionTotals(fights);
  if (acts.length) {
    out.push("", `## Actions (${fights.length} fight${fights.length === 1 ? "" : "s"})`, "", "| Creature | Action | Card | Uses | AP | T1/T2/T3/Crit | Dealt (raw) | A use | An AP | Guard ignored | Named parts |", "|---|---|---|---|---|---|---|---|---|---|---|");
    for (const a of acts.sort((x, y) => x.who.localeCompare(y.who) || y.dealt - x.dealt)) {
      const ig = a.igHits ? `${a.igHits} hit${a.igHits === 1 ? "" : "s"}${a.igAll ? ` (${a.igAll} all)` : ""}${a.igN ? `, ${a.igN} Guard` : ""}` : "-";
      const named = Object.entries(a.named).map(([n, v]) => `${n} ${v}`).join(", ") || "-";
      out.push(`| ${a.who} | ${a.name}${a.ap != null ? ` (${a.ap} AP)` : ""} | ${cardCell(a.card)} | ${a.uses} | ${a.apSpent} | ${a.rolls ? `${a.t1}/${a.t2}/${a.t3}/${a.crit}` : "-"} | ${a.dealt} (${a.raw}) | ${a.perUse} | ${a.perAp ?? "-"} | ${ig} | ${named} |`);
    }
  }
  out.push("", "\"Ranged while Engaged\" counts an attack at a target 2 or more squares away while an enemy that is up stands next to the attacker: a reach weapon counts too, and height is not read.");
  return out.join("\n");
}

/** Is this wall drawn by the grid already: all of it inside squares filled by "#"? (A pillar's four sides; a wall on a square's edge isn't.) */
const inFilled = (g, [x0, y0, x1, y1]) => {
  const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 8)), inside = v => { const f = v - Math.floor(v); return f > 1e-6 && f < 1 - 1e-6; };
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (!inside(x) || !inside(y) || g[Math.floor(y) + 1]?.[Math.floor(x) + 1] !== "#") return false; }
  return true;
};
/** The fight's map (exported by v0.0.757+) as a SIM map file (book/ruler/maps), with P and N on the squares where round 1 began, and a `;wall` line for each wall the squares can't draw. */
export function simMap(fight) {
  const g = fight.map?.grid;
  if (!Array.isArray(g) || !g.length) return "";
  const grid = g.map(l => [...l]);
  const first = (fight.log ?? []).find(e => e?.k === "pos" && !e.off);
  const side = new Map((fight.creatures ?? []).map(c => [c.id, c.side === "pc" ? "P" : "N"]));
  for (const x of first?.d?.list ?? []) {
    const p = parseSquare(x.sq), ch = side.get(x.who?.id); if (!p || !ch) continue;
    for (let r = p.r0; r <= p.r1; r++) for (let c = p.c0; c <= p.c1; c++) if (grid[r + 1]?.[c + 1] === ".") grid[r + 1][c + 1] = ch;
  }
  return [`; ${fight.title} (from the Encounter Log)`, ...(fight.map.walls ?? []).filter(w => !inFilled(g, w)).map(w => `;wall ${w.slice(0, 4).join(" ")} ${w[4] ?? "ms"}`), ...grid.map(l => l.join(""))].join("\n") + "\n";
}

/* ------------------------------------------------------------------ self-test */
export function selfTest() {
  const bad = [], check = (label, ok) => { console.log(`${label}:`, ok); if (!ok) bad.push(label); };
  check("squares: E4", JSON.stringify(parseSquare("E4")) === JSON.stringify({ c0: 4, r0: 3, c1: 4, r1: 3, up: 0 }));
  check("squares: a large creature with height", JSON.stringify(parseSquare("F6-G7 (2 up)")) === JSON.stringify({ c0: 5, r0: 5, c1: 6, r1: 6, up: 2 }));
  check("squares: AA1 is column 26", parseSquare("AA1").c0 === 26 && parseSquare("Z1").c0 === 25);
  check("squares: unreadable is null", parseSquare("") === null && parseSquare("somewhere") === null);
  check("gap: next to, diagonal, overlapping, two away", gap(parseSquare("B2"), parseSquare("C3")) === 1 && gap(parseSquare("B2"), parseSquare("B2")) === 0 && gap(parseSquare("B2"), parseSquare("D2")) === 2 && gap(parseSquare("F6-G7"), parseSquare("H8")) === 1);
  const W = (id, name) => ({ id, name });
  const K = W("k", "Kaela"), A = W("a", "Aveline"), G = W("g", "Goblin"), O = W("o", "Ogre");
  const fight = {
    title: "Test", creatures: [{ ...K, side: "pc" }, { ...A, side: "pc" }, { ...G, side: "npc" }, { ...O, side: "npc" }],
    map: { grid: ["#######", "#.....#", "#..#..#", "#.....#", "#######"] },
    log: [
      { r: 1, k: "pos", who: null, d: { list: [{ who: K, sq: "A1" }, { who: A, sq: "B3" }, { who: G, sq: "E1" }, { who: O, sq: "E3" }] } },
      { r: 1, t: 0, own: K, k: "move", who: K, d: { mode: "Advance", n: 2, ap: 1, from: "A1", to: "C1" } },
      { r: 1, t: 0, own: K, k: "act", who: K, d: { name: "Fire Darts", ap: 2, tg: [{ ...G, tier: 2 }] } },
      { r: 1, t: 0, own: K, k: "turn", who: K, d: { apSpent: 3, apMax: 4 } },
      { r: 1, t: 1, own: G, k: "move", who: G, d: { mode: "Advance", n: 1, ap: 1, from: "E1", to: "D1" } },
      { r: 1, t: 1, own: G, k: "act", who: G, d: { name: "Spear", ap: 1, tg: [{ ...K, tier: 1 }] } },
      { r: 1, t: 1, own: G, k: "turn", who: G, d: { apSpent: 2, apMax: 3 } },
      { r: 1, t: 2, own: K, k: "act", who: K, d: { name: "Shove", ap: 1, tg: [{ ...G, tier: 2 }] } },
      { r: 1, t: 2, own: K, k: "push", who: K, d: { target: G, mode: "Push", n: 1, from: "D1", to: "E1" } },
      { r: 2, t: 0, own: K, k: "act", who: K, d: { name: "Fire Darts", ap: 2, tg: [{ ...O, tier: 3 }] } },
      { r: 2, t: 0, own: K, k: "act", who: K, d: { name: "Fire Darts", ap: 2, tg: [{ ...O, tier: 3 }] }, off: true },
      { r: 2, t: 0, own: K, k: "turn", who: K, d: { apSpent: 2, apMax: 4 } },
      { r: 2, t: 1, own: A, k: "act", who: A, d: { name: "Rally", tg: [{ ...K, tier: 2 }] } },
      { r: 2, t: 2, own: O, k: "down", who: O, d: {} }
    ]
  };
  const f = readFight(fight), k = f.rows.find(r => r.id === "k"), g = f.rows.find(r => r.id === "g");
  check("Kaela: 2 turns, 5 AP, 1 on movement (20%)", k.turns === 2 && k.ap === 5 && k.moveAp === 1 && k.moveApShare === 20);
  check("Kaela: 2 squares moved, 1 a turn", k.moved === 2 && k.movePerTurn === 1);
  check("Kaela: 3 attacks (a struck-out line is not read), 2 on the Goblin, 1 on the Ogre", k.attacks === 3 && k.onTargets.Goblin === 2 && k.onTargets.Ogre === 1);
  check("Kaela: no ranged attack while Engaged (her Shove pushed the Goblin to E1, 2 squares off, before she shot the Ogre)", k.rangedEngaged === 0);
  check("the Goblin: pushed 1, back at E1", g.pushed === 1);
  check("Aveline's Rally on an ally is not an attack", (f.rows.find(r => r.id === "a")?.attacks ?? 0) === 0);
  const f2 = readFight({ ...fight, log: fight.log.filter(e => e.k !== "push") });
  check("without the push, the Goblin stays next to her: the Ogre shot is ranged while Engaged", f2.rows.find(r => r.id === "k").rangedEngaged === 1);
  check("the Goblin's turn ended next to Kaela", f2.rows.find(r => r.id === "g").endEngaged === 1);
  check("a log with no squares says so", !readFight({ ...fight, log: fight.log.filter(e => e.k !== "pos").map(e => ({ ...e, d: { ...e.d, to: undefined } })) }).squares);
  const t = totals([f2]);
  check("totals by side", t.pc.attacks === 3 && t.npc.attacks === 1 && t.pc.rangedEngaged === 1);
  const map = simMap(fight).split("\n");
  check("the SIM map: title, border, P and N where round 1 began", map[0].startsWith("; Test") && map[2] === "#P...N#" && map[4] === "#.P..N#");
  check("the input: an exported JSON, an archived entry and the archive's list", fightsOf({ title: "a", log: [] }).length === 1 && fightsOf({ label: "b", log: [] })[0].title === "b" && fightsOf([{ log: [] }, { log: [] }, null]).length === 2 && fightsOf({}).length === 0);
  check("the report reads", /\| Kaela \| PCs \| 2 \| 5 \| 1 \(20%\)/.test(report([f])) && /## Totals \(1 fight\)/.test(report([f])));
  const AC = { who: "Kaela", name: "Greatpick Swing", ap: null, card: { traits: ["Melee", "Strike"], freq: "At-will", weapon: "Greatpick: Puncture 3 (Mail), Vicious" }, uses: 2, apSpent: 4, rolls: 2, t1: 0, t2: 1, t3: 1, crit: 1, hits: 2, dealt: 14, raw: 16, igHits: 1, igAll: 0, igN: 3, named: { Vicious: 4 } };
  const at = actionTotals([{ actions: [AC] }, { actions: [{ ...AC, uses: 1, apSpent: 2, dealt: 4, raw: 4, igHits: 0, igN: 0, named: {} }] }, { actions: [] }]);
  check("actions: summed over fights, a use and an AP", at.length === 1 && at[0].fights === 2 && at[0].uses === 3 && at[0].dealt === 18 && at[0].perUse === 6 && at[0].perAp === 3 && at[0].named.Vicious === 4 && at[0].igN === 3);
  check("actions: the report's table, and none without them", /\| Kaela \| Greatpick Swing \| \[Melee, Strike\] · At-will · Greatpick: Puncture 3 \(Mail\), Vicious \| 3 \| 6 \|/.test(report([{ ...f, actions: [AC] }, { ...f, actions: [{ ...AC, uses: 1, apSpent: 2 }] }])) && !/## Actions/.test(report([f])));
  check("the input keeps the actions", fightsOf({ log: [], actions: [AC] })[0].actions.length === 1 && fightsOf({ log: [] })[0].actions.length === 0);
  console.log(bad.length ? `FAILED: ${bad.join(" | ")}` : "all pass");
  return bad.length === 0;
}

/* ------------------------------------------------------------------ command line */
if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) process.exit(selfTest() ? 0 : 1);
  const mapAt = args.indexOf("--map"), mapOut = mapAt >= 0 ? args[mapAt + 1] : null;
  const files = args.filter((a, i) => !a.startsWith("--") && (mapAt < 0 || i !== mapAt + 1));
  if (!files.length) { console.log("Usage: node book/ruler/logs/logreader.mjs fight.json [more.json ...] [--json] [--map out.txt] | --self-test"); process.exit(1); }
  const raw = files.flatMap(f => fightsOf(JSON.parse(fs.readFileSync(f, "utf8"))));
  if (!raw.length) { console.log("No Encounter Log found in these files (the JSON button of the Encounter Log, or an archived encounter)."); process.exit(1); }
  const read = raw.map(x => ({ ...readFight(x), actions: x.actions }));
  if (mapOut) { const text = simMap(raw[0]); if (text) { fs.writeFileSync(mapOut, text); console.log(`Map written: ${mapOut}`); } else console.log("This fight has no map (exported before v0.0.757, or the scene is gridless)."); }
  console.log(args.includes("--json") ? JSON.stringify({ fights: read, totals: totals(read), actions: actionTotals(read) }, null, 2) : report(read));
}
