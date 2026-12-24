// The verdicts, the turn and the weapons as text: node book/ruler/cli.mjs verdict | turn | weapons
import fs from "node:fs";
import { NEEDS, TARGET, noteKey } from "./cards.mjs";
import { draftCards, liveCards } from "./foundry.mjs";
import { readNotes } from "./report.mjs";
import { FIGHTS, NOT_PRICED, PCS, actsShare, exchange, helps, modelled, oneBoon, sides, worthOf } from "./conditions.mjs";
import { creature, creatures } from "./creature.mjs";
import { fightFacts, readFights, tierCount } from "./facts.mjs";
import { count, goFirst, orders } from "./lineup.mjs";
import { NPC_RANKS } from "./foundry.mjs";
import { encounterScore } from "../../../foundry/twod12/module/roundrules.mjs";
import { bestTurn } from "./turn.mjs";
import { TURNS, plainPlays, plainTurns, readPrices, standardPlays, verdict, weaponWorth } from "./verdict.mjs";

const n2 = x => (Math.round(x * 100 + Number.EPSILON) / 100).toFixed(2), pc = x => { const n = Math.round(x * 100); return `${n < 0 ? "−" : "+"}${Math.abs(n)}%`; };
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map(r => `| ${r.join(" | ")} |`)];
const tag = f => `[${f}]`;
/** What every command reads. */
export function sources(draft = "") {
  const live = liveCards(); if (draft) live.cards = [...live.cards, ...draftCards(JSON.parse(fs.readFileSync(draft, "utf8")), "Draft")];
  return { live, notes: readNotes(), prices: readPrices() };
}
const counted = r => { const h = Object.values(r.creatures)[0]; return Object.values(r.creatures).some(c => c.use > 1e-9) || h.turns.some(t => t.whole !== null && t.whole > t.base + 1e-9); };
const headOf = r => r.creatures[2] ?? r.creatures[1];
const cell = t => (t.whole === null ? "can't" : `${pc(t.damage / t.base - 1)}${Math.abs(t.whole - t.damage) > 0.005 ? ` / ${pc(t.whole / t.base - 1)}` : ""}`);
const scriptOf = t => t.script.reduce((l, n) => { const last = l[l.length - 1]; if (last?.[0] === n) last[1]++; else l.push([n, 1]); return l; }, []).map(([n, k]) => (k > 1 ? `${k} × ${n}` : n)).join(", ");

export function verdicts({ card = "", who = "", draft = "", target = TARGET, weapon = "", mod = null } = {}) {
  const src = sources(draft), low = s => String(s).toLowerCase(), out = { done: [], skipped: [], errors: [] };
  const list = src.live.cards.filter(c => (!draft || c.draft) && (!card || low(c.name).includes(low(card))) && (!who || low(c.owner).includes(low(who)) || (c.system.traits ?? []).includes(low(who))) && (card || draft || !c.npc));
  if (!list.length) throw new Error(`no live card for ${[card, who].filter(Boolean).map(x => `"${x}"`).join(" of ") || "that"}`);
  for (const c of list) {
    if (c.type !== "action") { out.skipped.push([noteKey(c), "it changes other Actions, and has no use of its own"]); continue; }
    if (c.npc) { out.skipped.push([noteKey(c), "a creature's Action: `cli.mjs creature`"]); continue; }
    try { const v = verdict(c, { ...src, target, weapon, mod }); v.owner = c.owner; out.done.push(v); } catch (e) { out.errors.push([noteKey(c), e.message]); }
  }
  return { ...out, prices: src.prices, side: sides(src.live, src.notes) };
}

export function sayVerdicts(d, { target = TARGET, full = false } = {}) {
  const L = [], { prices } = d, techniques = d.done.filter(v => v.technique), rest = d.done.filter(v => !v.technique && v.rows.some(counted)), blows = d.done.filter(v => v.blow), none = d.done.filter(v => !v.blow && !v.rows.some(counted));
  if (d.errors.length) L.push(`**${d.errors.length} NOT WEIGHED (an error):**`, "", ...d.errors.map(([n, e]) => `- ${n}: ${e}`), "");
  L.push(`Against Defense ${target.dc}, or +${target.save} in the Attribute. **Damage** is exact. **Riders** are the prices of 2026-12-18 and Chapter 14's, mostly guesses, apart from the damage. A turn is 4 AP: the best turn with the card against the best without it. "a / b": on damage alone / with its riders.`, "");
  const turns = r => TURNS.map(([n]) => { const t = headOf(r).turns.find(x => x.name === n); return t ? cell(t) : "no Charge"; }), name = (v, r) => v.name + (r.state ? ` (${r.state})` : ""), dear = r => (headOf(r).turns.length ? "" : "not on a 4 AP turn");
  if (techniques.some(v => v.rows.length)) L.push(`## Weapon Techniques: the band is ${pc(prices.band.low)} to ${pc(prices.band.high)}`, "", ...table(["Technique", "Weapon", "AP", "Damage", "Riders", "A use", "Basic Attack", "Over it", "In the band?", ...TURNS.map(t => `Turn: ${t[0]}`)],
    techniques.flatMap(v => v.rows.map(r => { const h = headOf(r); return [name(v, r), r.weapon, r.ap, n2(h.damage), n2(h.riders + h.next), n2(h.use), n2(r.baseUse), `${pc(r.over)}${r.overOn === "a turn" ? " (a turn)" : ""}`, `**${r.verdict}**`, ...turns(r)]; }))), "");
  for (const v of techniques.filter(x => x.blow)) L.push(`**${v.name}** (a Reaction) keeps ${n2(v.blow.round)} off a Standard's Round Action, against ${n2(v.blow.baseUse)} for a Basic Attack with the ${v.blow.weapon}: ${pc(v.blow.over)}, **${v.blow.verdict}**. Off its Basic attack: ${n2(v.blow.basic)} (${pc(v.blow.basic / v.blow.baseUse - 1)}).`, "");
  const again = techniques.filter(v => v.rows.length && v.rows[0].ap === 1).map(v => [v, modelled(d.side, v.rows[0])]).filter(([, m]) => m.changed.length);
  if (again.length) L.push("The band was decided with the prices above. With the Conditions' prices from `cli.mjs conditions` (a normal fight), from the least they can be worth to the most:", "", ...again.map(([v, m]) => `- **${v.name}:** ${pc(m.low)} to ${pc(m.high)} (${[...new Set(m.changed)].join(", ")}${m.kept.length ? `; at their old price: ${[...new Set(m.kept)].join(", ")}` : ""}).`), "");
  const tops = techniques.filter(v => v.top); if (tops.length) L.push("A card with a circumstance sits at the band's top or a little over:", "", ...tops.map(v => `- **${v.name}:** ${v.top}.`), "");
  if (rest.length) L.push("## Other cards: no band is decided for them", "", ...table(["Card", "AP", "How often", "Creatures", "Damage", "Riders", "A use", ...TURNS.map(t => `Turn: ${t[0]}`), "Yardstick"],
    rest.flatMap(v => v.rows.filter(counted).map(r => { const h = headOf(r), many = !!r.creatures[2]; return [name(v, r), r.ap, r.frequency || "at-will", many ? "2" : "1", n2(h.damage), n2(h.riders + h.next), n2(h.use), ...(dear(r) ? [dear(r), "", ""] : turns(r)), r.hand]; }))), "");
  if (blows.length) L.push("## What takes a blow", "", "Off one Strike of a Standard (its 2 AP Round Action, about 15 / 23½; its Basic attack) on a PC with Armor Defense 13.", "", ...table(["Card", "Off a Round Action", "Off a Basic attack", "Which"], blows.map(v => [v.name, n2(v.blow.round), n2(v.blow.basic), v.blow.only])), "");
  if (full) for (const v of d.done) for (const r of v.rows) L.push(...inFull(v, r));
  const open = [...techniques, ...rest].filter(v => v.rows.some(r => r.riders.open.length || r.each.length) || v.needs.length);
  if (open.length) L.push("## The words behind the numbers", "", "A rider in the Riders column is counted here, even where the card's note calls it not priced. The rest isn't, so these cards are worth more than their numbers.", "", ...open.map(v => `- **${v.name}:** ${[...new Set(v.rows.flatMap(r => [...r.each.map(([w, x]) => `${n2(x)} each time (${w})`), ...r.riders.open]))].concat(v.needs.filter(n => ["fight", "map", "healing"].includes(n)).map(n => `needs ${NEEDS[n]}`)).join("; ")}`.replace(/([^:*])$/, "$1.") + (v.why ? ` ${v.why}` : "")), "");
  if (none.length || d.skipped.length) L.push(`Nothing here to weigh yet: ${[...none.map(v => v.name), ...d.skipped.map(([n]) => n)].join(", ")}.`, "");
  return L.join("\n");
}
function inFull(v, r) {
  const L = [`### ${v.name}${r.state ? `, ${r.state}` : ""} (${r.ap} AP)`, ""];
  for (const [n, h] of Object.entries(r.creatures).sort((a, b) => a[0] - b[0])) L.push(`- On ${n === "1" ? "one creature" : `${n} creatures`}: damage ${n2(h.damage)}, riders ${n2(h.riders)}${h.next ? `, its Boons on the next Basic Attack ${n2(h.next)}` : ""}.`);
  for (const i of r.riders.items) L.push(`- ${i.name} (${i.where})${i.worth === null ? "" : `: ${n2(i.worth)}`} ${tag(i.from)}`);
  for (const t of headOf(r).turns) L.push(`- ${t.name}: ${t.whole === null ? "it can't be used" : `${n2(t.damage)} on damage, ${n2(t.whole)} with riders, against ${n2(t.base)} (${scriptOf(t)})`}.`);
  return [...L, ""];
}

/** The plain PC's turn, what an AP is worth, and a Standard's turn. */
export function sayTurns({ weapon = "", target = TARGET, mod = 2 } = {}) {
  const { live, notes } = sources(), names = weapon ? [live.weapons.find(w => w.name.toLowerCase() === weapon.toLowerCase())?.name ?? weapon] : live.weapons.map(w => w.name);
  const rows = names.flatMap(w => plainTurns(live, notes, w, { target, mod }).map(t => [w, t.name, scriptOf(t), n2(t.full), n2(t.less), n2(t.full - t.less)]));
  const std = start => n2(bestTurn({ ap: 4, plays: standardPlays(target.dc), start }).mean);
  return [`# The plain PC's turn, +${mod} against Defense ${target.dc}`, "", "Raw damage of the best turn of Basic Attacks. The last column is what losing 1 AP costs it.", "",
    "- **standing:** an enemy is in reach.", "- **charging:** an enemy is in reach, and another is far enough to Charge.", "- **must move:** it must Advance first, and can't Charge.", "- **must Charge to reach:** no enemy is in reach, and one can be Charged.", "",
    ...table(["Weapon", "Turn", "Best", "4 AP", "3 AP", "1 AP is worth"], rows), "", `**A Standard** (Chapter 14's reference turn) against Armor Defense ${target.dc}: ${std("any")} standing, ${std("move")} when it moves.`, ""].join("\n");
}

export function sayWeapons({ target = TARGET, mod = 2 } = {}) {
  const { prices, ...src } = sources(), list = weaponWorth({ ...src, prices, target, mod });
  return [`# What each finished weapon is worth, +${mod} against Defense ${target.dc}`, "", "The unit: the damage of one Basic Attack. Its properties are turned into that unit; the tag says where each number comes from.", "",
    ...table(["Weapon", "Basic Attack", "Properties", "Total"], list.map(w => [w.name, n2(w.damage), w.lines.map(([l, x, f]) => `${l} ${n2(x)} ${tag(f)}`).join("; "), `**${n2(w.total)}**`])), "",
    "The prices:", "", ...Object.entries(prices.weapons).map(([k, p]) => `- ${k}: ${p.perHit ? `${p.perHit} on Tiers 2 and 3` : n2(p.worth)} ${tag(p.from)} ${p.why}`), `- guard, for Puncture: ${tag(prices.guard.from)} ${prices.guard.why}`, ""].join("\n");
}

/* ------------------------------------------------------------------ Conditions and creatures */
export const PRICED = [["Vulnerable 1", "vulnerable", {}, 3], ["Vulnerable 2", "vulnerable", { n: 2 }, 6], ["Pressed 1", "pressed", {}, null], ["Pressed 2", "pressed", { n: 2 }, null], ["Dazed 1 or Slowed 1", "dazed", {}, 3], ["Dazed 2 or Slowed 2", "dazed", { n: 2 }, 6], ["Grabbed", "grabbed", {}, 6], ["Prone", "prone", {}, 4], ["Immobilized", "immobilized", {}, 2.5],
  ["Provoked 1", "provoked", {}, 1], ["Daunted", "daunted", {}, null], ["Half-Blinded", "half-blinded", {}, 1], ["Blinded", "blinded", {}, null], ["Exhausted 1", "exhausted", {}, null], ["Imperiled", "imperiled", {}, null], ["Staggered (Round)", "staggered (round)", {}, null],
  ["Lingering 1d10", "lingering", { dice: "1d10" }, 9], ["Lingering 1d4", "lingering", { dice: "1d4" }, null], ["Lingering 3", "lingering", { dice: "3" }, null]];
const span = x => (n1(x.high) === n1(x.low) ? n1(x.high) : `${n1(x.low)} to ${n1(x.high)}`), n1 = x => (Math.round(x * 10 + Number.EPSILON) / 10).toFixed(1);
export function sayConditions({ weapon = "Longsword", save = 1 } = {}) {
  const { live, notes } = sources(), side = sides(live, notes, { weapon, save }), rows = on => PRICED.map(([name, key, x, book]) => { const w = FIGHTS.map(f => worthOf(side, key, { ...x, fight: f })); return [name, ...(on === "pc" ? [book ?? ""] : []), ...w.map(y => span(y[on])), w[0].note]; });
  const E = FIGHTS.map(f => n2(exchange(side, f)));
  return ["# What a Condition is worth", "", `The victim's best turn is worked out again with the Condition on it. Raw dice, a ${weapon} at +2 and a Standard at +2 against Defense 13, +${save} on Saves; the attackers' part counts one round.`, "",
    `**The three fights** are the book's: ${FIGHTS.map(f => `${f.name} ${f.standards}`).join(", ")} Standards against ${PCS} PCs.`, "",
    `**One point of PC damage saves the party ${E[0]} / ${E[1]} / ${E[2]} Health** (${FIGHTS.map(f => f.name).join(" / ")}): it brings the next kill closer, with that many enemies still striking. So a PC losing a Strike costs the party less than the Strike's damage, and a creature losing one is worth more to the party than the same damage dealt to it.`, "",
    "## On a PC, in Health the party loses", "", "From the turn it matters least to, with the enemies spread over the party, to the turn it matters most to, with all of them on that PC. **Book** is Chapter 14's table.", "",
    ...table(["Condition", "Book", ...FIGHTS.map(f => f.name), ""], rows("pc")), "",
    "## On a creature, in PC damage", "", `What you would have to deal instead. The least: only one PC strikes it, and it acts ${Math.round(actsShare(side) * 100)}% of the time, because the whole party is dropping it. The most: it surely acts, or all ${PCS} PCs strike it.`, "",
    ...table(["Condition", ...FIGHTS.map(f => f.name), ""], rows("npc")), "",
    "## Losing 1 AP", "", ...table(["Who", "Turn", "Damage lost"], ["pc", "npc"].flatMap(k => side[k].turns.map(t => [side[k].name, t.name, n2(bestTurn({ ap: 4, plays: t.plays, start: t.start }).mean - bestTurn({ ap: 3, plays: t.plays, start: t.start }).mean)]))), "",
    "## One Boon, and Doomed", "", ...table(["On", "1 Boon adds", "Doomed takes"], oneBoon(side).map(([n, a, b]) => [n, n2(a), n2(b)])), "",
    `**Quickened 1** adds ${[...new Set(helps(side, "quickened").map(([, x]) => n2(x)))].join(" or ")} damage to a PC who only has Basic Attacks: the 3 Strikes are already there at 4 AP. It pays for a PC with Actions that aren't Strikes.`, "",
    `**Not priced:** ${Object.entries(NOT_PRICED).map(([k, w]) => `${k[0].toUpperCase()}${k.slice(1)} (${w})`).join("; ")}.`, ""].join("\n");
}

export function sayCreatures({ name = "", weapon = "Longsword", target = TARGET } = {}) {
  const src = sources(), all = creatures(src.live), low = name.toLowerCase(), list = all.filter(n => n.toLowerCase().includes(low));
  if (!list.length) throw new Error(`no creature called "${name}": ${all.join(", ")}`);
  const L = [`# ${name && list.length === 1 ? creature(list[0], src).name : "The creatures"}`, "", `Raw dice against Defense ${target.dc} and +${target.save} on Saves. **Turn:** the most damage its AP can deal, on one creature and, for an Action that takes two or an Area, on two. **To drop it:** turns of one PC with a ${weapon}, three Basic Attacks each. **Once a fight:** what its Encounter Action adds over the Actions the same AP would pay for, on two creatures. The CV is the book's; these stand beside it.`, ""];
  const sheets = list.map(n => creature(n, src, { weapon, target })), turn = (c, n, w) => c.turns.find(t => t.n === n && t.where === w), pair = (c, w) => { const a = n1(turn(c, 1, w).damage), b = n1(turn(c, 2, w).damage); return a === b ? a : `${a} / ${b}`; };
  const once = c => { const x = c.once.filter(o => o.n === 2 && o.net !== null).map(o => o.net); return x.length ? `+${n1(Math.min(...x))} to +${n1(Math.max(...x))}` : c.rank === "Elite" ? "its card's" : ""; };
  L.push(...table(["Creature", "CV", "Turn, standing (1 / 2 creatures)", "Turn, moving", "To drop it: Strikes", "PC turns", "Once a fight"], sheets.map(c => [c.name, c.cv, pair(c, "standing"), pair(c, "must move"), n1(c.falls[0].hits), n1(c.falls[0].turns), once(c)])), "");
  if (low) for (const c of sheets) L.push(...sheet(c));
  return L.join("\n");
}
function sheet(c) {
  const L = [`## ${c.name}`, "", `${c.rank}, CV ${c.cv}. ${c.ticks ? `${c.ticks} ticks` : `Health ${c.health}`}. Armor Defense ${c.ad}, Ward Defense ${c.wd}. ${c.ap} AP.${c.mods ? ` ${c.mods} (not counted).` : ""}`, ""];
  L.push(...table(["Turn", "Creatures", "Damage", "With riders", "What it does", "1 AP is worth"], c.turns.filter(t => t.n < 3 || t.damage > c.turns.find(u => u.n === 2 && u.where === t.where).damage + 0.005).map(t => [t.where, t.n, n2(t.damage), n2(t.whole), scriptOf(t), n2(t.ap)])), "");
  if (c.once.length) L.push("Once a fight, net of what the same AP would have done:", "", ...table(["Action", "Turn", "Creatures", "One use", "Net"], c.once.map(o => [o.name, o.where, o.n, n2(o.use), o.net === null ? "can't" : n2(o.net)])), "");
  L.push(...table(["To drop it", "Strikes", "PC turns", ...[1, 2, 3, 4].map(n => `Down by turn ${n}`)], c.falls.map(f => [`${f.against} ${f.dc}`, n2(f.hits), n2(f.turns), ...f.by.slice(0, 4).map(p => `${Math.round(p * 100)}%`)])), "");
  if (c.reactions.length) L.push("Reactions, each paid from its next turn:", "", ...c.reactions.map(r => `- **${r.name}** (${r.ap}R, ${r.frequency}): ${r.each === null ? "no damage of its own" : `${n2(r.each)} each time`}. ${r.why}`), "");
  if (c.asks.length) L.push("Counted as if it can always use them:", "", ...c.asks.map(([n, a]) => `- **${n}:** ${a}`), "");
  if (c.left.length) L.push(`Not in its turn: ${c.left.map(([n, w]) => `${n} (${w})`).join(", ")}.`, "");
  return L;
}

/* ------------------------------------------------------------------ line-ups and logs */
/** Chapter 14's common line-ups, with the scores it prints. */
export const BOOK_LINEUPS = [["2 standard", 19], ["2 standard, 1 grunt", 27], ["1 standard, 2 grunt, 3 minion", 32], ["2 standard, 2 grunt", 36], ["3 standard", 38], ["1 elite, 2 grunt", 42], ["1 elite, 1 standard", 44], ["3 standard, 1 grunt", 48], ["3 standard, 2 grunt", 61], ["1 elite, 2 grunt, 3 minion", 62], ["4 standard", 63], ["2 elite", 75]];
export const PC_HEALTH = 45.5;   // the mean Health of Lucas's two level 1 parties (182 for four)
/** "3 standard, Ash Priest" -> the names, one for each creature. */
export function readLineup(text, live) {
  const all = creatures(live), low = x => x.toLowerCase(), out = [];
  for (const part of text.split(",").map(x => x.trim()).filter(Boolean)) {
    const [, n, name] = /^(?:(\d+)\s*(?:x\s+)?)?(.+)$/.exec(part), found = all.filter(a => [low(name), low(name).replace(/s$/, "")].includes(low(a)));
    if (found.length !== 1) throw new Error(`no creature called "${name}": ${all.join(", ")}`);
    for (let i = 0; i < Number(n ?? 1); i++) out.push(found[0]);
  }
  if (!out.length || out.length > 12) throw new Error("a line-up has 1 to 12 creatures"); return out;
}
/**
 * A line-up as the count takes it. targets: how many creatures an Action that can take several takes (1 or 2). Its turn is the one where it must move.
 * An Elite's Encounter Action: the live creature's own, net; a rank's default, one more turn of its own (Chapter 14).
 */
export function lineup(names, src, { weapon = "Longsword", targets = 1, sheets = new Map(), mod = 1 } = {}) {
  const seen = {};
  return names.map(name => {
    const c = sheets.get(`${name}|${weapon}`) ?? creature(name, src, { weapon }); sheets.set(`${name}|${weapon}`, c);
    const a = plainPlays(src.live, src.notes, weapon, { target: { ...TARGET, dc: c.ad } }).attack.rolls[0], again = { ...a, roll: { ...a.roll, doomed: true } }, i = seen[name] = (seen[name] ?? 0) + 1;
    const turn = c.turns.find(t => t.n === targets && t.where === "must move").damage, rank = !!NPC_RANKS[name], nets = c.once.filter(o => o.n === targets && o.where === "must move").map(o => o.net ?? 0);
    return { name, cv: c.cv, minion: !!c.ticks, size: c.ticks ? c.ticks : 1000 + c.health, ...(c.ticks ? { ticks: c.ticks, squad: `${name} ${Math.ceil(i / 2)}` } : { health: c.health }), damage: turn, once: rank ? (name === "elite" ? c.turns.find(t => t.n === 1 && t.where === "must move").damage : 0) : Math.max(0, ...nets), turn: [a, again, again], initiative: rank ? mod : src.live.creatures[name].instinct ?? 0 };
  });
}
const rollsOf = list => [...new Map(list.map((e, i) => [e.squad ?? i, e.initiative])).values()];
/** The share of the party's Health a line-up takes: smallest first, biggest first, and the mean of every order. */
export function taken(list, { pcs = 4, health = PC_HEALTH, next = false, mod = 1, first = goFirst({ pcs: Array(pcs).fill(mod), enemies: rollsOf(list) }) } = {}) {
  const share = l => count({ pcs, first, next, enemies: l }).damage / (pcs * health), up = [...list].sort((a, b) => a.size - b.size);
  return { small: share(up), big: share([...up].reverse()), first, mean: () => { const all = orders(up.map(e => e.name)); return all.length > 720 ? null : all.reduce((s, o) => s + share(o.map(i => up[i])), 0) / all.length; } };
}
const p0 = x => `${Math.round(x * 100)}`, both = t => (p0(t.small) === p0(t.big) ? p0(t.small) : `${p0(t.small)} to ${p0(t.big)}`), scoreOf = (list, pcs) => encounterScore(list.map(e => ({ cv: e.cv, minion: e.minion })), pcs);
const RULES = "**Counted:** whole turns, overkill, a Minion's ticks and squads, Initiative, an Elite's Encounter Action. **Left out:** PCs who go Down (so a high number is too low), the map, Reactions, healing, Guard, Resistances and riders. Both sides deal raw dice and always have someone to strike.";
export function sayLineups({ text = "", pcs = 4, health = PC_HEALTH } = {}) {
  const src = sources(), sheets = new Map(), at = (names, weapon, x = {}, y = {}) => taken(lineup(names, src, { weapon, sheets, ...x }), { pcs, health, ...y });
  if (!text) {
    const rows = BOOK_LINEUPS.map(([t]) => { const names = readLineup(t, src.live), l = lineup(names, src, { sheets }), s = scoreOf(l, pcs); return [t.replace(/(\d+) ([a-z])(\w*)/g, (_, n, a, b) => `${n} ${a.toUpperCase()}${b}${n > 1 ? "s" : ""}`), s.score, s.band, both(at(names, "Longsword")), both(at(names, "Arming Sword")), both(at(names, "Hunting Bow"))]; });
    return ["# The common line-ups", "", `The share of the party's Health they take, in percent: ${pcs} PCs of ${health} Health who only make Basic Attacks. "a to b": the smallest enemies killed first, then the biggest first.`, "", RULES, "", ...table(["Enemies", "Score", "", "4 Longswords", "4 Arming Swords", "4 Hunting Bows"].map(h => h.replace("4 ", `${pcs} `)), rows), ""].join("\n");
  }
  const names = readLineup(text, src.live), one = lineup(names, src, { sheets }), s = scoreOf(one, pcs), t = at(names, "Longsword"), L = [`# ${text}`, "", `Against ${pcs} PCs of ${health} Health. The book's score: **${s.score}, ${s.band}**. Below: the percent of the party's Health it takes.`, "", RULES, ""];
  const row = (what, x, y) => [what, ...["Longsword", "Arming Sword", "Hunting Bow"].flatMap(w => { const r = at(names, w, x, y); return [p0(r.small), p0(r.big)]; })];
  L.push(...table(["", "Longswords, smallest first", "biggest first", "Arming Swords, smallest first", "biggest first", "Hunting Bows, smallest first", "biggest first"], [row("Its Actions take one creature"), row("Its Actions take two", { targets: 2 }), row("The PCs go first", {}, { first: 1 }), row("The enemies go first", {}, { first: 0 }), row("A dead creature's side sends its next one", {}, { next: true })]), "");
  const m = t.mean(), r = count({ pcs, first: t.first, enemies: [...one].sort((a, b) => a.size - b.size) }); if (m !== null) L.push(`In any order, with Longswords: ${p0(m)}.`, "");
  L.push(`The PCs go first ${p0(t.first)}% of the time (every PC at Instinct +1). With Longswords and the smallest first, the last enemy drops in round ${n1(r.rounds)}.`, "");
  L.push(...table(["Killed in this order", "Turns it gets", "Its turn", "Once a fight"], [...one].sort((a, b) => a.size - b.size).map((e, i) => [e.name, n2(r.turns[i]), n1(e.damage), e.once ? n1(e.once) : ""])), "");
  return L.join("\n");
}

const RANK = { minion: "Minions", grunt: "Grunts", standard: "Standards", elite: "Elites" };
export function sayFacts() {
  const src = sources(), fights = readFights().map(f => fightFacts(f, src.live)), rolls = fights.flatMap(f => f.rolls), L = ["# What the logs say", "", `${fights.length} fights, every one at level 1 with four PCs, on versions from v0.0.606 to v0.0.966. Cards and creatures changed between them.`, ""], sheets = new Map(), pct = x => `${Math.round(x * 100)}%`;
  const sheet = {}, raw = t => (sheet[t.who] ??= creature(t.who, src).turns.find(x => x.n === 1 && x.where === "must move").damage);
  L.push("## The Tiers of single rolls", "", "Expected: each roll's own Modifier, DC, Boons and Banes. Only rolls against one creature, Saves left out.", "");
  L.push(...table(["Who", "Rolls", "Tier 1", "expected", "Tier 2", "expected", "Tier 3", "expected"], [["PCs", "pc"], ["Enemies", "npc"]].map(([n, k]) => { const t = tierCount(rolls.filter(r => r.side === k)); return [n, t.n, ...[0, 1, 2].flatMap(i => [pct(t.seen[i] / t.n), pct(t.due[i] / t.n)])]; })), "");
  L.push("## A turn", "", "Damage that reached a foe's Health on the creature's own turn. **Raw:** the same creatures' turn on the Ruler's sheet, where they must move and strike one creature.", "");
  const turns = fights.flatMap(f => f.turns), kind = t => (t.side === "pc" ? "PCs" : RANK[src.live.creatures[t.who]?.role]), mean = (l, f) => l.reduce((x, t) => x + f(t), 0) / l.length;
  L.push(...table(["Who", "Turns", "Damage", "Raw", "Ticks removed", "AP spent", "AP on moving", "Turns with a move"], ["PCs", ...Object.values(RANK)].map(k => { const l = turns.filter(t => kind(t) === k); return [k, l.length, n1(mean(l, t => t.damage)), k === "PCs" ? "25.2 (a Longsword's)" : n1(mean(l, raw)), k === "PCs" ? n1(mean(l, t => t.ticks)) : "", n1(mean(l, t => t.ap)), n1(mean(l, t => t.move)), pct(mean(l, t => (t.move > 0 ? 1 : 0)))]; })), "");
  const foes = turns.filter(t => t.side !== "pc"); L.push(`All the enemies together land **${pct(foes.reduce((x, t) => x + t.damage, 0) / foes.reduce((x, t) => x + raw(t), 0))}** of their raw dice. The rest goes to turns with no one in reach, Guard and Resistance, Actions that deal no damage, and chance.`, "");
  L.push("## Creatures caught by one Action", ""); const areas = fights.flatMap(f => f.areas);
  L.push(...table(["Who", "Uses", "Creatures a use", "An Area", "\"Up to two\""], [["PCs", "pc"], ["Enemies", "npc"]].map(([n, k]) => { const l = areas.filter(a => a.side === k), of = f => { const x = l.filter(f); return x.length ? `${n1(mean(x, a => a.foes))} (${x.length})` : ""; }; return [n, l.length, n1(mean(l, a => a.foes)), of(a => a.reach === Infinity), of(a => a.reach === 2)]; })), "");
  L.push("## The fights", "", "Health taken, in percent. **The count** goes from Longswords with the smallest killed first to Hunting Bows with the biggest first, with today's creatures: a wide range, so it can only be contradicted from outside.", "");
  L.push(...table(["Fight", "Taken", "Score", "The count", "Rounds"], fights.map(f => { const l = w => lineup(f.enemies, src, { weapon: w, sheets }), opts = { pcs: f.pcs, health: f.pool / f.pcs }; return [f.name, Math.round(f.a.party.takenPct), scoreOf(l("Longsword"), f.pcs).score, `${p0(taken(l("Longsword"), opts).small)} to ${p0(taken(l("Hunting Bow"), opts).big)}`, f.rounds]; })), "");
  return L.join("\n");
}
