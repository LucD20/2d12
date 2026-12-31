// The checks on the cards' prices: node book/ruler/check/cards.mjs [--first] [--answers FILE] [--save-answers FILE]   (--first: stops at the first miss, on fewer targets: mutate.mjs)
// 1. values worked out by hand (cards.json); 2. nothing dropped, silent or unread; 3. every card, Version, state and use against the second reader
// (bookcards.py: the book's own card files, read in Python without a look at this code), on five targets and both Modifiers. Any miss: exit code 1.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dice, mean } from "../exact/dist.mjs";
import { onTargets, priceCard, readDamage } from "../exact/cards.mjs";
import { liveCards } from "../exact/foundry.mjs";
import { presence, readNotes } from "../exact/report.mjs";

const HERE = fileURLToPath(new URL("./", import.meta.url)), arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ""; };
const file = JSON.parse(fs.readFileSync(`${HERE}cards.json`, "utf8")), quick = process.argv.includes("--first"), bad = [];
const stop = () => { console.log(`FAILED (${bad.length}):\n${bad.slice(0, 25).map(b => `  ${b}`).join("\n")}`); process.exit(1); };
const miss = line => { bad.push(line); if (quick) stop(); };
const near = (a, b) => Math.abs(a - b) <= 1e-5, avg = list => list.reduce((n, d) => n + mean(dice(d.dice, { esc: 1 })), 0);
const value = s => { if (!/^[\d\s.()+\-*/]+$/.test(s)) throw new Error(`not arithmetic: ${s}`); return Function(`"use strict";return (${s})`)(); };
const full = c => (c.npc ? `${c.npc}: ` : "") + c.name;

const live = liveCards(), notes = readNotes(), price = (c, o = {}) => priceCard(c, { live, notes, ...o });

/* ---- 1. by hand */
for (const g of file.goldens) {
  const c = live.cards.find(x => x.name === g.card && x.npc === (g.npc ?? "") && x.type !== "talent");
  if (!c) { miss(`by hand: ${g.card} isn't a live card`); continue; }
  const p = price(c, { ...(g.target ? { target: g.target } : {}), mod: g.mod ?? null, weapon: g.weapon ?? "" }), row = p.rows.find(r => r.version === (g.version ?? 0) && (g.state === undefined || r.state === g.state) && (g.against === undefined || r.against === g.against));
  const got = row ? onTargets(row, g.creatures ?? 1) : NaN;
  if (!near(got, value(g.expect))) miss(`by hand: ${full(p)}${g.state ? ` (${g.state})` : ""}: ${got}, wanted ${value(g.expect)}${p.errors.length ? ` (${p.errors[0]})` : ""}`);
}

/* ---- 2. nothing dropped, silent or unread */
const priced = live.cards.map(c => price(c));
for (const p of priced) {
  const known = file.knownErrors[p.name];
  if (known && !p.errors.length) miss(`${full(p)} has no error now: take it out of cards.json's knownErrors`);
  if (!known) for (const e of p.errors) miss(`${full(p)}: ${e}`);
  if (p.unread) miss(`${full(p)}: ${p.unread} (node book/ruler/cli.mjs cards --unread)`);
  if (!p.rows.length && !p.needs.length && !p.errors.length) miss(`${full(p)}: no price and no reason`);
  for (const r of p.rows) {
    if (!(r.one > 0)) miss(`${full(p)}: a price of ${r.one}`);
    if (r.easy !== undefined && !(r.easy > r.one && r.one > r.hard)) miss(`${full(p)}: a harder target doesn't lower it: ${r.easy}, ${r.one}, ${r.hard}`);
    if (r.low !== null && r.low !== undefined && !(r.low < r.one)) miss(`${full(p)}: a lower Modifier doesn't lower it`);
  }
}
for (const [k, [riders, needs]] of Object.entries(file.riders)) {
  const p = priced.find((x, i) => full(x) === k && live.cards[i].type === "action"), got = p && JSON.stringify([p.riders, [...p.needs].sort()]);
  if (got !== JSON.stringify([riders, needs])) miss(`${k} gives ${got}, wanted ${JSON.stringify([riders, needs])}`);
}
// the columns beside the headline are the prices they say; "on the +1" only where the class lets the player choose
for (const [name, npc, low] of [["Basic Attack", "", true], ["Word of Radiance", "", true], ["Charge", "", true], ["Heartfire", "", false], ["Vicious Swing", "", false], ["Pitch Pot", "Pyre Guard", false]]) {
  const c = live.cards.find(x => x.name === name && x.npc === npc && x.type === "action"), one = o => price(c, o).rows[0].one, r = price(c).rows[0];
  if (r.easy !== one({ target: { dc: 11, save: -1 } }) || r.hard !== one({ target: { dc: 15, save: 3 } }) || r.one !== one({ target: { dc: 13, save: 1 } })) miss(`${name}: the easy or the hard column isn't Defense 11 or 15`);
  if (low ? !near(r.low, one({ mod: 1 })) : r.low !== null) miss(`${name}: "on the +1" is ${r.low}`);
}
// made-up cards: what must be refused, and what must be noticed
const made = (name, change) => { const c = structuredClone(live.cards.find(x => x.name === name && !x.npc && x.type === "action")); change(c.system, c); return price(c); };
const refused = (what, p) => { if (!p.errors.length) miss(`${what} went by with no error`); }, unread = (what, p) => { if (!p.unread) miss(`${what} went by unread`); };
refused("a damage with no pool the Ruler knows", made("Fire Bolt", s => { s.versions[0].t2[0].pool = "X"; }));
refused("a damage with no subtype", made("Fire Bolt", s => { s.versions[0].t2[0].subtype = ""; }));
refused("a damage it can't read", made("Fire Bolt", s => { s.versions[0].t2[0].dice = "1d8!x"; }));
refused("a Critical row it can't read", made("Fire Bolt", s => { s.versions[0].critical = "[V] 1d8! Zz"; }));
refused("an unknown dice rule", made("Fire Bolt", s => { s.versions[0].diceRule = "frost"; }));
refused("\"up to seven creatures\"", made("Fire Bolt", s => { s.targets = "Up to seven creatures"; }));
refused("a Save with no Attribute", made("Word of Radiance", s => { s.vs = ""; }));
refused("ground damage it can't read", made("Burning Ground", s => { s.versions[0].effects = "[HT: Turn]: [V] some Fi."; }));
refused("an Action that isn't there", made("Quick Shots", s => { s.versions[0].critical = "@Use[Slow Shots|ap:0]"; }));
refused("a roll with no Modifier", made("Drawing Light", s => { s.traits = s.traits.filter(t => t !== "power"); }));
refused("an empty card", made("Fire Bolt", (s, c) => { c.name = "Blank"; Object.assign(s, { versions: [{ ap: 1 }], lines: [], description: "", special: "", stateLines: {}, overcast: null }); }));
unread("a reworded card", made("Rouse", s => { s.special = `${s.special} It also takes less damage.`; }));
unread("a new card's words", made("Rouse", (s, c) => { c.name = "New Rouse"; }));
const nadziak = [price(live.cards.find(c => c.name === "Hammer Then Beak" && c.type === "action")), price(live.cards.find(c => c.name === "Basic Attack" && !c.npc), { weapon: "Nadziak" })].map(p => p.rows[0].one);
if (!near(nadziak[0], 2 * nadziak[1])) miss(`Hammer Then Beak isn't two Basic Attacks: ${nadziak.join(" and ")}`);
const pair = price(live.cards.find(c => c.name === "Hammer Then Beak" && c.type === "action")).rows[0]; if (!near(onTargets(pair, 2), pair.one)) miss("Hammer Then Beak: its two blows counted twice on two creatures");
if (made("Heartfire", s => { s.traits = [...s.traits.filter(t => t !== "power"), "signature"]; }).rows[0].mod !== 2) miss("a [Signature] Action isn't on the higher Modifier");
for (const [text, want] of [["[V] 1[W] + 1[D] + [Mod]", "V Sl 9 + 1d6!, V Sl 1d6!, V Sl 2"], ["[V] 2[W]", "V Sl 18 + 2d6!"], ["[V] 1d4! Pi + [R] 2 Ps", "V Pi 1d4!, R Ps 2"], ["[R] 1 + 1d6 Ho", "R Ho 1, R Ho 1d6"], ["[V] your Power Modifier Fi", "V Fi 5"]]) {
  const got = readDamage(text, { weapon: live.weapons.find(w => w.name === "Longsword"), isWeapon: true, mod: 2, arms: 2, power: 5 }).map(d => `${d.pool} ${d.sub} ${d.dice}`).join(", ");
  if (got !== want) miss(`"${text}" read as ${got}, wanted ${want}`);
}
// the roll each card prints ("Arms vs. Armor Defense", "Save: Instinct"), straight from the book's files
const printed = {}, walk = (o, name) => { if (Array.isArray(o)) o.forEach(x => walk(x, name)); else if (o && typeof o === "object") { const n = o.name && o.body ? `${o.npc ? `${o.npc}: ` : ""}${o.name}` : name; if (["Attack", "Save"].includes(o.label)) (printed[n] ??= new Set()).add(o.label === "Save" ? `${o.text} Save` : o.text.replace(" Defense", "")); Object.values(o).forEach(x => walk(x, n)); } };
for (const f of fs.readdirSync(new URL("../../cards/stage0/", import.meta.url)).filter(f => f.endsWith(".json"))) walk(JSON.parse(fs.readFileSync(new URL(`../../cards/stage0/${f}`, import.meta.url), "utf8")), "");
let rolls = 0; const apart = new Set();
for (const p of priced) for (const r of p.rows.filter(r => ["attack", "attribute", "save"].includes(r.kind))) if (printed[full(p)]) {
  rolls++; const here = r.kind === "save" ? r.against : `${r.uses[0].toUpperCase()}${r.uses.slice(1)} vs. ${r.against}`;
  const agrees = [...printed[full(p)]].some(x => x === here); if (file.knownRolls[full(p)] && !agrees) apart.add(full(p));
  if (!agrees && !file.knownRolls[full(p)]) miss(`${full(p)} rolls "${here}" here and prints "${[...printed[full(p)]].join(" / ")}"`);
}
for (const k of Object.keys(file.knownRolls)) if (!apart.has(k)) miss(`${k} rolls what it prints now: take it out of cards.json's knownRolls`);
if (rolls < 60) miss(`only ${rolls} rolls could be compared with the book's files`);
const sides = presence(live), names = l => l.map(full).sort().join(", "), wasThere = l => [...l].sort().join(", ");
if (names(sides.bookOnly) !== wasThere(file.bookOnly)) miss(`the cards only in the book changed: ${names(sides.bookOnly)}`);
if (names(sides.foundryOnly) !== wasThere(file.foundryOnly)) miss(`the cards only in Foundry changed: ${names(sides.foundryOnly)}`);

/* ---- 3. the second reader */
const TARGETS = [{ dc: 13, save: 1 }, { dc: 11, save: -1 }, { dc: 15, save: 3 }, { dc: 12, save: 0 }, { dc: 14, save: 2 }].slice(0, quick ? 3 : 5), asked = [];   // [what, request, check]
const ask = (what, request, check) => asked.push({ what, request, check });
const same = (what, got, want) => { if (!near(got, want)) miss(`the second reader: ${what}: ${got} here, ${want} there`); };
/** The request for one card's Version: the card, its user, its target. */
const request = (r, name, npc, version, tgt, extra = {}) => ({ card: name, ...(npc ? { npc } : {}), version, ...(r.weapon && !npc ? { weapon: r.weapon } : {}), mod: r.mod, arms: r.arms, power: r.power, ...(r.kind === "save" ? { save: tgt.save } : { dc: r.against.endsWith(" DC") ? 11 + tgt.save : tgt.dc }), ...extra });
let compared = 0;
for (const card of live.cards.filter(c => c.type === "action")) for (const [ti, tgt] of TARGETS.entries()) for (const mod of card.npc || ti ? [null] : quick ? [null, 1] : [null, 0, 1, 3]) {
  const p = price(card, { target: tgt, mod });
  for (const r of p.rows) {
    const what = `${full(p)} ${r.ap} AP ${r.state} (${r.against}, +${r.mod}, ${tgt.dc} / ${tgt.save})`;
    if (r.kind === "each") {
      if (ti || mod !== null || notes[full(p)]?.each) continue;   // its note's own damage: checked by hand above
      ask(what, { card: p.name, ...(p.npc ? { npc: p.npc } : {}), version: r.version, mod: 2, arms: 2, power: 2, ...(card.system.traits.includes("save") ? { save: 1 } : { dc: 13 }) }, a => { const theirs = [...(a.damages ?? []), ...Object.values(a.later ?? {}).flat()]; if (!theirs.some(d => near(avg([d]), avg([r.damages[0]])) && d.pool === r.damages[0].pool && d.sub === r.damages[0].sub) && !near(avg(theirs), r.one)) miss(`the second reader: ${what}: ${r.one} here, ${JSON.stringify(theirs)} there`); });
    } else if (r.kind === "uses") {
      ask(what, request({ ...r, kind: "attack", arms: r.mod, power: r.mod }, r.use.name, r.use.npc, 0, tgt, { boons: r.use.boons ?? 0, banes: r.use.banes ?? 0 }), a => same(what, r.one, (a.mean - (r.use.noMod ? (r.odds.t2 + r.odds.t3) * r.mod : 0)) * r.use.times));   // noMod: the Basic Attack without its [Mod], on Tiers 2 and 3
    } else if (r.stateData?.instead) {
      continue;   // its note's other damage (Hoarfrost): checked by hand above
    } else {
      const s = r.stateData ?? {}, more = s.more ? (r.odds.t1 + r.odds.t2 + r.odds.t3) * s.more : 0;   // Vicious Swing: 2 more on every Tier, all three deal damage
      ask(what, request(r, p.name, p.npc, r.version, tgt, s.more ? {} : s), a => {
        const use = r.tiers.critUse; let extra = 0;
        if (use) { const b = price(live.cards.find(c => c.name === use.name && !c.npc && c.type === "action"), { target: tgt, weapon: r.weapon, mod }); extra = r.odds.crit * b.rows[0].one; if (!a.linked?.includes(use.name)) miss(`the second reader: ${what}: no ${use.name} on its Critical there`); }
        same(what, r.one, a.mean + extra + more);
        if (ti || mod !== null || s.more) return;
        for (const k of ["t1", "t2", "t3", "crit"]) for (const pool of ["V", "R"]) for (const sub of new Set([...r.tiers[k], ...a.tiers[k]].map(d => d.sub))) {
          const of = l => avg(l.filter(d => d.pool === pool && d.sub === sub)); same(`${what} ${k} [${pool}] ${sub}`, of(r.tiers[k]), of([...a.tiers[k], ...(k === "crit" && a.vicious ? [a.vicious] : [])]));
        }
        for (const l of Object.values(a.later ?? {}).flat()) if (!p.riders.some(x => x.includes(`${l.dice} ${l.sub}`))) miss(`the second reader: ${what}: ${l.dice} ${l.sub} later, not listed here`);
      });
    }
    compared++;
  }
}
const keyOf = q => JSON.stringify(q), saved = arg("--answers") ? JSON.parse(fs.readFileSync(arg("--answers"), "utf8")) : null;
const python = (args, input) => { const r = spawnSync("python3", ["-I", `${HERE}bookcards.py`, ...args], { input, encoding: "utf8", maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`the second reader stopped: ${r.stderr || r.error}`); return JSON.parse(r.stdout); };
const list = saved?.list ?? python(["--list"], "");
// a Version with Tiers and no price here must deal nothing there either
for (const c of list) for (const [i, v] of c.versions.entries()) {
  const p = priced.find(x => x.name === c.card && x.npc === (c.npc ?? "") && x.type === "action"), card = p && live.cards[priced.indexOf(p)];
  if (!v.tiers || !p || p.errors.length || p.rows.some(r => r.version === i)) continue;
  ask(`${full(p)} ${v.label}`, { card: c.card, ...(c.npc ? { npc: c.npc } : {}), file: c.file, version: i, ...(v.weapon ? { weapon: "Longsword" } : {}), mod: 2, arms: 2, power: 2, ...(card.system.traits.includes("save") ? { save: 1 } : { dc: 13 }) }, a => { if (a.mean !== 0) miss(`the second reader: ${full(p)} ${v.label} deals ${a.mean} there and has no price here`); });
}
const wanted = new Map(asked.map(a => [keyOf(a.request), a.request]));
let answers = saved?.answers;
if (!answers) { const got = python([], JSON.stringify([...wanted.values()])); answers = Object.fromEntries([...wanted.keys()].map((k, i) => [k, got[i]])); }
for (const { what, request: q, check } of asked) { const a = answers[keyOf(q)]; if (!a) miss(`${what}: another question than before`); else if (a.error) miss(`the second reader: ${what}: ${a.error}`); else check(a); }
if (arg("--save-answers")) fs.writeFileSync(arg("--save-answers"), JSON.stringify({ answers, list }));
if (bad.length) stop();
console.log(`the cards: ok (${file.goldens.length} values by hand; ${priced.length} cards: ${priced.filter(p => p.rows.length).length} priced, ${Object.keys(file.knownErrors).length} known error, the rest with a reason; ${compared} prices against the second reader)`);
