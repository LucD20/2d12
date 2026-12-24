// The verdicts, the turn and the weapons as text: node book/ruler/cli.mjs verdict | turn | weapons
import fs from "node:fs";
import { NEEDS, TARGET, noteKey } from "./cards.mjs";
import { draftCards, liveCards } from "./foundry.mjs";
import { readNotes } from "./report.mjs";
import { bestTurn } from "./turn.mjs";
import { TURNS, plainTurns, readPrices, standardPlays, verdict, weaponWorth } from "./verdict.mjs";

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
    if (c.npc) { out.skipped.push([noteKey(c), "a creature's Actions are weighed in pack 4"]); continue; }
    try { const v = verdict(c, { ...src, target, weapon, mod }); v.owner = c.owner; out.done.push(v); } catch (e) { out.errors.push([noteKey(c), e.message]); }
  }
  return { ...out, prices: src.prices };
}

export function sayVerdicts(d, { target = TARGET, full = false } = {}) {
  const L = [], { prices } = d, techniques = d.done.filter(v => v.technique), rest = d.done.filter(v => !v.technique && v.rows.some(counted)), blows = d.done.filter(v => v.blow), none = d.done.filter(v => !v.blow && !v.rows.some(counted));
  if (d.errors.length) L.push(`**${d.errors.length} NOT WEIGHED (an error):**`, "", ...d.errors.map(([n, e]) => `- ${n}: ${e}`), "");
  L.push(`Against Defense ${target.dc}, or +${target.save} in the Attribute. **Damage** is exact. **Riders** are the prices of 2026-12-18 and Chapter 14's, mostly guesses, apart from the damage. A turn is 4 AP: the best turn with the card against the best without it. "a / b": on damage alone / with its riders.`, "");
  const turns = r => TURNS.map(([n]) => { const t = headOf(r).turns.find(x => x.name === n); return t ? cell(t) : "no Charge"; }), name = (v, r) => v.name + (r.state ? ` (${r.state})` : ""), dear = r => (headOf(r).turns.length ? "" : "not on a 4 AP turn");
  if (techniques.some(v => v.rows.length)) L.push(`## Weapon Techniques: the band is ${pc(prices.band.low)} to ${pc(prices.band.high)}`, "", ...table(["Technique", "Weapon", "AP", "Damage", "Riders", "A use", "Basic Attack", "Over it", "In the band?", ...TURNS.map(t => `Turn: ${t[0]}`)],
    techniques.flatMap(v => v.rows.map(r => { const h = headOf(r); return [name(v, r), r.weapon, r.ap, n2(h.damage), n2(h.riders + h.next), n2(h.use), n2(r.baseUse), `${pc(r.over)}${r.overOn === "a turn" ? " (a turn)" : ""}`, `**${r.verdict}**`, ...turns(r)]; }))), "");
  for (const v of techniques.filter(x => x.blow)) L.push(`**${v.name}** (a Reaction) keeps ${n2(v.blow.round)} off a Standard's Round Action, against ${n2(v.blow.baseUse)} for a Basic Attack with the ${v.blow.weapon}: ${pc(v.blow.over)}, **${v.blow.verdict}**. Off its Basic attack: ${n2(v.blow.basic)} (${pc(v.blow.basic / v.blow.baseUse - 1)}).`, "");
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
