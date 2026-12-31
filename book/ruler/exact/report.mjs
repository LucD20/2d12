// The report on the cards: node book/ruler/cli.mjs cards [name] [--who Paladin] [--def 13] [--save 1] [--mod 2] [--weapon Mattock] [--unread] [--draft file.json] [--json]
// Made each time it is asked for, never kept in a file, so it can't be older than the cards.
import fs from "node:fs";
import { bookCards, draftCards, liveCards } from "./foundry.mjs";
import { EASY, HARD, NEEDS, TARGET, noteKey, onTargets, priceAll, priceCard } from "./cards.mjs";

export const NOTES = new URL("./notes.json", import.meta.url);
export const readNotes = () => JSON.parse(fs.readFileSync(NOTES, "utf8")).notes;
const n2 = x => (x === null || x === undefined ? "" : (Math.round(x * 100 + Number.EPSILON) / 100).toFixed(2)), pct = x => `${(x * 100).toFixed(1)}%`, sign = x => (x < 0 ? `−${-x}` : `+${x}`);
const UNFINISHED = /\(Playtest\)/i, KIND = { action: "", feature: "Feature", talent: "Talent" };
const full = c => (c.npc ? `${c.npc}: ` : "") + c.name;

/** What is on one side only: the book's card files against Foundry's documents. A Talent's own Action has no card of its own name in the book. */
export function presence(live, book = bookCards()) {
  const key = c => `${c.npc}|${c.name}`, inF = new Set(live.cards.map(key)), inB = new Set(book.map(key)), basic = new Set(book.filter(b => !b.npc).map(b => b.name));
  return { bookOnly: book.filter(b => !inF.has(key(b))), foundryOnly: live.cards.filter(c => !inB.has(key(c)) && !(c.npc && basic.has(c.name))) };
}

/** Everything the report says, as data. */
export function build({ who = "", card = "", draft = "", ...opts } = {}) {
  const live = liveCards(), notes = readNotes();
  if (draft) live.cards = [...live.cards, ...draftCards(JSON.parse(fs.readFileSync(draft, "utf8")), "Draft")];
  const low = s => String(s).toLowerCase(), wanted = c => (!who || low(c.npc || c.owner).includes(low(who)) || (c.system.traits ?? []).includes(low(who))) && (!card || low(full(c)).includes(low(card))) && (!draft || c.draft);
  const list = live.cards.filter(wanted);
  if (!list.length) throw new Error(`no live card for ${[card, who].filter(Boolean).map(x => `"${x}"`).join(" of ")}`);
  const cards = priceAll({ ...live, cards: list, all: live.cards }, { notes, ...opts });
  const stale = Object.keys(notes).filter(k => !live.cards.some(c => noteKey(c) === k));
  return { cards, stale, weapons: live.weapons, live, notes, ...presence(live) };
}

/** A row's cells: what it is, what it rolls against, one, two, three creatures, the easy and the hard target, a Modifier 1 lower. */
function cells(c, r) {
  const what = [r.label, r.state].filter(Boolean).join(", "), many = r.max > 1 || r.half;
  const nums = many ? [1, 2, 3].map(n => (n > r.max && !r.half ? "" : r.half && n === 3 ? "" : n2(onTargets(r, n)))) : [n2(r.one), "", ""];
  if (many) nums[1] = `**${nums[1]}**`; else nums[0] = `**${nums[0]}**`;
  const n = many ? 2 : 1, k = r.one ? onTargets(r, n) / r.one : 1;
  const by = r.kind === "each" ? `each time: ${r.against.replace("Hazardous Terrain", "HT")}` : `+${r.mod} vs. ${r.against}`;
  return [full(c) + (what ? ` (${what})` : ""), r.ap ?? "", by, r.weapon, ...nums, r.easy === undefined ? "" : `${n2(r.easy * k)} to ${n2(r.hard * k)}`, r.low === null || r.low === undefined ? "" : n2(r.low * k)];
}
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map(r => `| ${r.join(" | ")} |`)];

export function markdown(d, opts = {}) {
  const { cards } = d, L = [], priced = cards.filter(c => c.rows.length), wrong = cards.filter(c => c.errors.length), unread = cards.filter(c => c.unread), bare = cards.filter(c => !c.rows.length && !c.errors.length && !c.unread);
  const target = opts.target ?? TARGET;
  L.push("# What each card deals", "");
  if (wrong.length || unread.length) L.push(`**${wrong.length} CARD${wrong.length === 1 ? "" : "S"} WITH AN ERROR, ${unread.length} UNREAD.** Their numbers can't be used until they are looked at:`, "", ...wrong.flatMap(c => c.errors.map(e => `- **Error, ${full(c)}:** ${e}`)), ...unread.map(c => `- **Unread, ${full(c)}:** ${c.unread} (print ${c.print})`), "");
  L.push(`${cards.length} cards: ${priced.length} with a price, ${bare.length} with none (listed below with the reason)${wrong.length || unread.length ? `, ${new Set([...wrong, ...unread]).size} wrong or unread` : ""}.`, "",
    `**The numbers** are the average damage of one use, misses, Criticals and exploding dice counted, before Guard, Resistance and Cover. The target: Defense ${target.dc}, or ${sign(target.save)} in the Attribute for a Save or an Attribute DC. The user: a level 1 PC of the card's class, or the creature itself. No other Boon, Bane or Doomed roll. **Bold** is the number to compare: one creature, or two for an Area and for "up to two" and "up to three". "Easy to hard": Defense ${EASY.dc} and Attribute ${sign(EASY.save)}, to Defense ${HARD.dc} and Attribute ${sign(HARD.save)}. "On the +1": the same card for a PC who put the +1 on that Modifier, where the class lets the player choose.`, "");
  const groups = new Map();
  for (const c of priced) { const k = c.npc || c.owner || "Weapon Techniques"; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c); }
  for (const [k, list] of groups) {
    L.push(`## ${k}${UNFINISHED.test(k) ? ": unfinished, its numbers can change" : ""}`, "", ...table(["Card", "AP", "Rolls", "Weapon", "1", "2", "3", "Easy to hard", "On the +1"], list.flatMap(c => c.rows.map(r => cells(c, r)))), "");
    const more = list.filter(c => c.riders.length || c.why); if (more.length) L.push("Not in these numbers:", "", ...more.map(c => `- **${c.name}:** ${[c.riders.length ? `${c.riders.join(", ")}.` : "", c.why].filter(Boolean).join(" ")}`), "");
  }
  if (bare.length) {
    L.push("## Cards with no price, and what one would need", "");
    for (const need of Object.keys(NEEDS)) { const list = bare.filter(c => (c.needs[0] ?? "none") === need); if (list.length) L.push(`**It needs ${NEEDS[need]}:**`, "", ...list.map(c => `- ${full(c)}${KIND[c.type] ? ` (${KIND[c.type]})` : ""}: ${[c.riders.length ? `${c.riders.join(", ")}.` : "", c.why].filter(Boolean).join(" ")}`), ""); }
  }
  if (!opts.part) {
    L.push("## On one side only", "", `- **In the book's files, not in Foundry (${d.bookOnly.length}):** ${d.bookOnly.map(full).join(", ") || "none"}.`, `- **In Foundry, not in the book's files (${d.foundryOnly.length}):** ${d.foundryOnly.map(full).join(", ") || "none"}.`);
    if (d.stale.length) L.push(`- **Notes for cards that no longer exist:** ${d.stale.join(", ")}.`);
    L.push("");
  }
  return L.join("\n");
}

/** One card in full: each row's Tiers with their odds and dice, and the words behind the note. */
export function detail(c, card) {
  const L = [`## ${full(c)}`, ""];
  for (const e of c.errors) L.push(`- **Error:** ${e}`);
  if (c.unread) L.push(`- **Unread:** ${c.unread}`);
  for (const r of c.rows) {
    L.push(`**${[`${r.ap ?? "no"} AP`, r.label, r.state].filter(Boolean).join(", ")}**${r.weapon ? `, ${r.weapon}` : ""}: ${n2(r.one)} on one creature${r.max > 1 ? `, ${n2(onTargets(r, 2))} on two${r.max > 2 ? `, ${n2(onTargets(r, 3))} on three` : ""}` : r.half ? `, ${n2(onTargets(r, 2))} with a second` : ""}`);
    const say = l => l.map(x => `[${x.pool}] ${x.dice} ${x.sub}`).join(" + ") || "nothing";
    if (r.kind === "each") L.push(`- ${r.against}: ${r.damages.length ? say(r.damages) : ["t1", "t2", "t3"].filter(k => r.tiers[k].length).map(k => `Tier ${k[1]}, ${say(r.tiers[k])}`).join("; ")}`);
    else { L.push(`- +${r.mod} against ${r.against}`); const o = r.odds; for (const [k, t, p] of [["Tier 1", "t1", o.t1], ["Tier 2", "t2", o.t2], ["Tier 3", "t3", o.t3]]) L.push(`- ${k} (${pct(p)}): ${say(r.tiers[t])}`); if (r.tiers.crit.length || r.tiers.critUse) L.push(`- Critical (${pct(o.crit)}, on top of Tier 3): ${r.tiers.critUse ? `a use of ${r.tiers.critUse.name}` : say(r.tiers.crit)}`); }
    L.push("");
  }
  if (c.riders.length) L.push(`Gives: ${c.riders.join(", ")}.`, "");
  if (c.why) L.push(`Note: ${c.why}`, "");
  for (const n of c.needs) if (n !== "none") L.push(`- Needs ${NEEDS[n]}`);
  if (c.words.length) L.push("", `Words read by a person (print ${c.print}):`, ...c.words.map(w => `- ${w}`), "");
  return L.join("\n");
}

/** Basic Attack with each weapon the book has. */
export function weaponTable(d, opts) {
  const basic = d.live.cards.find(c => c.type === "action" && !c.npc && c.name === "Basic Attack");
  return ["## Basic Attack with each weapon", "", ...table(["Weapon", "AP", "Rolls", "", "1", "2", "3", "Easy to hard", "On the +1"], d.weapons.map(w => { const r = priceCard(basic, { live: d.live, notes: d.notes, ...opts, weapon: w.name }).rows[0]; return [w.name, ...cells({ name: "", npc: "" }, r).slice(1).map((x, i) => (i === 2 ? "" : x))]; })), ""].join("\n");
}
