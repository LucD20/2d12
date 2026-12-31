// Is a card in its band? A PC's card in two figures: a use (against a Basic Attack with its weapon) and a turn (the best turn with it, against the best
// without). Damage is exact; what the riders are worth is prices.json's, printed apart. A thing with no price is named, so a verdict says when it is a floor.
import fs from "node:fs";
import { dice, mean } from "./dist.mjs";
import { hit } from "./hit.mjs";
import { rollOdds } from "./roll.mjs";
import { CLASS_WEAPON, TARGET, bare, classOf, modsOf, noteKey, params, priceCard, reachOf, rollOf } from "./cards.mjs";
import { bestTurn, turnOf } from "./turn.mjs";

export const readPrices = () => JSON.parse(fs.readFileSync(new URL("./prices.json", import.meta.url), "utf8"));
const CAP = s => s[0].toUpperCase() + s.slice(1);
const V = (dice, sub = "Sl") => [{ pool: "V", sub, dice }];

/* ------------------------------------------------------------------ riders */
/** What one text gives, priced: { worth, items: [[name, worth, from]], open: [names with no price] }. always: the text happens whatever the case. */
export function ridersIn(text, prices, { always = true } = {}) {
  const out = { worth: 0, items: [], open: [] };
  for (const [, tag, body] of String(text ?? "").matchAll(/@(Condition|Move)\[([^\]]*)\]/g)) {
    const p = params(body), key = body.split("|")[0], n = tag === "Move" ? Number(p.distance) : Number(p.value) || 0;
    const name = p.dmg ? `Lingering ${p.dmg}` : `${CAP(key)}${p.x ? ` (${CAP(p.x)})` : ""}${n ? ` ${n}` : ""}`, r = prices.riders[p.x ? `${key} (${p.x})` : key];
    if (tag === "Move" && ["advance", "charge"].includes(key)) continue;   // your own way: the turn counts it (moves)
    if (!r || !always) { out.open.push(always ? name : `${name}, which depends`); continue; }
    if (r.first && !(n > 0)) throw new Error(`a distance it can't price: ${name}`);
    const worth = r.dice ? r.dice * mean(dice(p.dmg)) : r.first ? r.first + r.each * (n - 1) : n ? r.flat && key !== "hindered" ? r.flat : r.each * n : r.flat ?? r.each;
    out.worth += worth; out.items.push([name, worth, r.from, { key: p.x ? `${key} (${p.x})` : key, n: n || 1, dice: p.dmg ?? "" }]);
  }
  return out;
}
const DEPENDS = /\b(if|when|while|unless|instead|or|can|each time|on a tier|once)\b/i;
/** A Version's riders by Tier, in the shape turn.mjs reads: { worth: { t1, t2, t3, crit, all }, items, open }. */
function versionRiders(s, v, prices) {
  const out = { worth: {}, items: [], open: [] };
  for (const [k, where, text] of [["t1", "Tier 1", v.x1], ["t2", "Tier 2", v.x2], ["t3", "Tier 3", v.x3], ["crit", "Critical", v.critical], ["all", "Setup", s.setup], ["all", "Effect", v.effects]]) {
    const x = ridersIn(text, prices, { always: !DEPENDS.test(bare(text).replace(/@\w+\[[^\]]*\](\{[^}]*\})?/g, "")) });
    for (const [n, w, f, is] of x.items) out.items.push({ at: k, where, name: n, worth: w, from: f, is });
    out.open.push(...x.open.map(n => `${n} (${where})`));
  }
  // the same condition doesn't stack (Chapter 2): one the card gives whatever the Tier isn't given again by a Tier, nor a Tier 3's by its Critical
  out.items = out.items.filter(i => i.at === "all" || !out.items.some(o => o !== i && o.name === i.name && (o.at === "all" || i.at === "crit" && o.at === "t3")));
  for (const i of out.items) out.worth[i.at] = (out.worth[i.at] ?? 0) + i.worth;
  return out;
}

/* ------------------------------------------------------------------ plays */
const FREQ = { atwill: "at-will", turn: "turn", round: "round", encounter: "encounter", daily: "encounter" };
const traitsOf = (s, v, weapon) => { const t = [...(s.traits ?? []), ...(v.modeTraits ?? [])]; if (t.includes("weapon") && weapon) t.push(...["melee", "ranged"].filter(x => weapon.system.traits.includes(x) && !t.includes("melee") && !t.includes("ranged"))); return t; };
const rollCase = (kind, against, mod, target, x) => (kind === "save" ? { kind: "save", mod, save: target.save, own: x } : { kind: "odds", mod, dc: kind === "attribute" ? 11 + target.save : target.dc, ...x });

/**
 * One Version in one state as a play of the turn, on n creatures. Riders on every creature hit.
 * Returns { play, riders, state, label, each: [[what, damage each time]], weapon }.
 */
export function playsOf(card, { live, notes, prices, target = TARGET, creatures = 1, weapon = "", mod = null }) {
  const s = card.system, note = notes[noteKey(card)] ?? {}, own = prices.cards[card.name] ?? {}, out = [];
  const p = priceCard(card, { live, notes, target, weapon, mod });
  if (p.errors.length || p.unread) throw new Error(`${card.name}: ${p.errors[0] ?? p.unread}`);
  for (const [vi, v] of s.versions.entries()) {
    const rows = p.rows.filter(r => r.version === vi), rolls = rows.filter(r => ["attack", "attribute", "save"].includes(r.kind)), uses = rows.filter(r => r.kind === "uses"), each = rows.filter(r => r.kind === "each");
    const riders = versionRiders(s, v, prices), gives = note.gives, w = live.weapons.find(x => x.name === rows.find(r => r.weapon)?.weapon), n = Math.min(creatures, reachOf(s, v));
    const guard = (s.rules ?? []).some(r => r.ignoresGuard === "all");
    const moves = /@Move\[(advance|charge)\|distance:(speed|[5-9])\b/.test(`${s.setup ?? ""} ${v.effects ?? ""}`);
    const bareRoll = () => { const r = rollOf(s, v); if (!r.kind) return []; const m = modsOf(card, live); return [{ kind: r.kind, against: r.against, mod: mod ?? (r.uses === "arms" ? m.arms : r.uses === "power" ? m.power : 2), tiers: {}, state: "", odds: null, one: 0 }]; };
    for (const row of rolls.length ? rolls : uses.length ? [null] : bareRoll().concat(null).slice(0, 1)) {
      const list = [], share = row?.half ? 1 + (creatures > 1 ? row.half / row.one : 0) : n;
      if (row) {
        const x = { boons: (note.boons ?? 0) + (own.target?.boons ?? 0), banes: note.banes ?? 0 };
        let crit = [];
        if (row.tiers.critUse) crit = plain(live, notes, row.weapon, { target, mod: row.mod }).rolls;
        const worth = { ...riders.worth };
        if (guard) for (const [k, d] of Object.entries(pastGuard(row, rollCase(row.kind, row.against, row.mod, target, x), prices))) worth[k] = (worth[k] ?? 0) + d;
        list.push({ roll: rollCase(row.kind, row.against, row.mod, target, x), tiers: { t1: row.tiers.t1 ?? [], t2: row.tiers.t2 ?? [], t3: row.tiers.t3 ?? [], crit: row.tiers.crit ?? [] }, onCrit: crit, times: share, worth });
        if (guard) riders.items.push({ at: "guard", where: "Special", name: "ignores Guard", worth: null, from: prices.guard.from });
      }
      for (const u of uses) for (let i = 0; i < u.use.times; i++) list.push({ ...plain(live, notes, u.weapon, { target, mod: u.mod, name: u.use.name, boons: (u.use.boons ?? 0) + (own.target?.boons ?? 0), banes: u.use.banes ?? 0 }).rolls[0], ...(u.use.noMod ? { tiers: u.tiers } : {}), linked: true });
      const play = { name: card.name, ap: v.ap, frequency: !v.ap && s.frequency === "atwill" ? "turn" : FREQ[s.frequency] ?? (s.frequency ? "" : "at-will"), traits: traitsOf(s, v, w), rolls: list, sure: each.filter(e => e.against === "sure damage").flatMap(e => e.damages), moves, still: !!own.still };
      if (!row) { play.worth = riders.worth.all ?? 0; riders.open.push(...riders.items.filter(i => i.at !== "all").map(i => `${i.name} (${i.where}), its roll unknown`)); }
      if (gives) play.gives = gives;
      out.push({ play, riders, state: [v.mode ? CAP(v.mode) : "", row?.state].filter(Boolean).join(", "), weapon: w?.name ?? "", each: each.filter(e => e.against !== "sure damage").map(e => [e.against, e.one]), reach: reachOf(s, v) });
    }
  }
  return out;
}
/** Ignoring Guard: what each Tier gets past the target's Guard, times the share of Strikes that meet one. */
function pastGuard(row, c, prices) {
  const g = prices.guard, o = rollOdds(c), at = (tiers, guard) => hit({ odds: o, tiers, target: { guard } }).byTier, a = at(row.tiers, 0), b = at(row.tiers, g.guard);
  return Object.fromEntries(["t1", "t2", "t3"].map(k => [k, (a[k].mean - b[k].mean) * g.share]));
}

/** A Basic Attack as a play: the plain PC's. */
function plain(live, notes, weapon, { target, mod, name = "Basic Attack", boons = 0, banes = 0 }) {
  const card = live.cards.concat(live.all ?? []).find(c => c.type === "action" && !c.npc && c.name === name), p = priceCard(card, { live, notes, target, weapon, mod });
  if (p.errors.length || p.rows.length !== 1) throw new Error(`${name}: ${p.errors[0] ?? "it isn't one roll"}`);
  const r = p.rows[0], w = live.weapons.find(x => x.name === r.weapon);
  return { name, ap: card.system.versions[0].ap, frequency: FREQ[card.system.frequency], traits: traitsOf(card.system, {}, w), rolls: [{ roll: rollCase(r.kind, r.against, r.mod, target, { boons, banes }), tiers: r.tiers, traits: traitsOf(card.system, {}, w) }] };
}

/* ------------------------------------------------------------------ the plain PC's turn */
/** The three turns an AP is priced on (rebuild-plan.md, section 3). Charging: an enemy in reach and another far enough to Charge. */
export const TURNS = [["standing", "any", false], ["charging", "any", true], ["must move", "move", false]];
export function plainPlays(live, notes, weapon, { target = TARGET, mod = 2, boons = 0 } = {}) {
  const ba = plain(live, notes, weapon, { target, mod, boons }), w = live.weapons.find(x => x.name === weapon);
  if (!w) throw new Error(`no weapon called "${weapon}"`);
  const linked = { ...plain(live, notes, weapon, { target, mod, boons: boons + 1 }).rolls[0], linked: true };
  return { attack: ba, advance: { name: "Advance", ap: 1, frequency: "at-will", traits: ["move"], rolls: [], moves: true }, charge: w.system.traits.includes("melee") ? { name: "Charge", ap: 2, frequency: "round", traits: ["move", "strike"], rolls: [linked], moves: true } : null };
}
/** The plain PC's best turn in each case, with 4 AP and with 3: [{ name, full, less, script }]. */
export function plainTurns(live, notes, weapon, opts = {}) {
  const p = plainPlays(live, notes, weapon, opts), go = (ap, start, charge) => { const plays = [p.attack, p.advance, ...(charge && p.charge ? [p.charge] : [])], b = bestTurn({ ap, plays, start }); return { mean: b.mean, script: b.script.map(i => plays[i].name) }; };
  const row = (name, start, charge) => { const full = go(4, start, charge), less = go(3, start, charge); return { name, full: full.mean, less: less.mean, script: full.script }; };
  return [...TURNS.filter(t => !t[2] || p.charge).map(t => row(...t)), ...(p.charge ? [row("must Charge to reach", "move", true)] : [])];
}

/* ------------------------------------------------------------------ the verdict */
const isTechnique = c => c.system.category === "Weapon Technique";
/** Everything on one PC card: { name, rows: [...], open, needs, reaction } (blow: what a Reaction takes off a Standard's Strike). */
export function verdict(card, opts) {
  const { live, notes, prices, target = TARGET, weapon = "", mod = null } = opts;
  if (card.npc) throw new Error(`${card.npc}: ${card.name}: a creature's Actions are on its sheet (cli.mjs creature)`);
  if (card.type !== "action") throw new Error(`${card.name}: a ${card.type} changes other Actions; it has no use of its own to weigh`);
  const s = card.system, note = notes[noteKey(card)] ?? {}, technique = isTechnique(card), own = prices.cards[card.name] ?? {}, out = { name: card.name, technique, top: own.top ?? "", frequency: s.frequency, needs: (note.needs ?? []).filter(n => !["turn", "none"].includes(n) && !(n === "blow" && note.blow)), why: note.why ?? "", rows: [] };
  if (note.blow) out.blow = blow(note.blow, { live, notes, prices, target, mod: mod ?? 2, card });
  if (technique && out.blow) {   // a Reaction takes the same band, against the Standard's 2 AP Round Action (Lucas, 2026-12-18)
    const w = live.weapons.find(x => x.techniques.includes(card.name)); if (!w) throw new Error(`${card.name}: no weapon has this Technique`);
    const base = plain(live, notes, w.name, { target, mod: mod ?? 2 }), baseUse = turnOf({ ap: 99, plays: [base], script: [0] }).mean;
    out.blow = { ...out.blow, weapon: w.name, baseUse, over: out.blow.round / baseUse - 1, verdict: placed(out.blow.round / baseUse - 1, prices.band, own.top) };
  }
  if (s.reaction) { out.reaction = true; return out; }
  if (s.frequency === "none") return out;   // an Out-of-Combat Spell: minutes to cast, no turn to weigh
  const many = Math.max(...s.versions.map(v => reachOf(s, v))) > 1 || /@Bounce/.test(JSON.stringify(s.versions));
  const at = n => playsOf(card, { live, notes, prices, target, weapon, mod, creatures: n }), lists = (many ? [2, 1, 3] : [1]).map(n => [n, at(n)]);
  lists[0][1].forEach((x, i) => {
    const w = x.weapon || weapon || CLASS_WEAPON[classOf(card)] || "Longsword", shield = live.weapons.find(y => y.name === w)?.system.traits.includes("shield"), hand = shield ? prices.partner.weapon : w, boons = own.target?.boons ?? 0;
    const b = plainPlays(live, notes, hand, { target, mod: mod ?? 2, boons }), one = play => turnOf({ ap: 99, plays: [play], script: [0] });
    const baseUse = one(shield ? plain(live, notes, w, { target, mod: mod ?? 2, banes: own.offHand ? 1 : 0 }) : b.attack).mean;
    const row = { ap: x.play.ap, state: x.state, weapon: x.weapon, hand, frequency: x.play.frequency, riders: x.riders, each: x.each, plays: x.play, creatures: {}, baseUse };
    for (const [n, list] of lists) {
      const play = list[i].play, u = one(play);
      // the Boons it gives: what the Basic Attack after it gains
      const both = p => turnOf({ ap: 99, plays: [p, b.attack], script: [0, 1] }).mean, next = play.gives ? both(play) - both({ ...play, gives: null }) : 0;
      row.creatures[n] = { damage: u.mean, riders: u.worth, next, use: u.mean + u.worth + next, turns: play.ap > 4 || !play.frequency ? [] : TURNS.filter(t => !t[2] || b.charge).map(([name, start, charge]) => {
        const plays = [b.attack, b.advance, ...(charge ? [b.charge] : [])], base = bestTurn({ ap: 4, plays, start }).mean, bare0 = p => ({ ...p, worth: 0, rolls: p.rolls.map(r => ({ ...r, worth: {} })) });
        const mine = play.name === "Charge" && !charge ? null : bestTurn({ ap: 4, plays: [play, ...plays.filter(p => p.name !== play.name)], start, must: play.name }), dry = mine && bestTurn({ ap: 4, plays: [bare0(play), ...plays.filter(p => p.name !== play.name)], start, must: play.name });
        return { name, base, damage: dry?.mean ?? null, whole: mine ? mine.mean + mine.worth : null, script: mine?.script.map(k => (k ? plays.filter(p => p.name !== play.name)[k - 1].name : play.name)) ?? [] };
      }) };
    }
    const head = row.creatures[lists[0][0]];
    if (technique) {   // a Technique of more than 1 AP: on the turn, as Lucas judged Hammer Then Beak (2026-12-18)
      row.over = row.ap > 1 ? head.turns[0].whole / head.turns[0].base - 1 : head.use / baseUse - 1; row.overOn = row.ap > 1 ? "a turn" : "a use";
      row.verdict = placed(row.over, prices.band, own.top);
    }
    out.rows.push(row);
  });
  return out;
}
/** Where a share over the Basic Attack sits. A circumstance (top): at the band's top or a little over (Lucas, 2026-12-18), so over isn't a fault. */
export const placed = (over, band, top = "") => (over < band.low - 1e-9 ? "under" : over > band.high + 1e-9 ? (top ? "over (a circumstance)" : "over") : "in");

/* ------------------------------------------------------------------ a blow on a PC */
/** A Standard's two Strikes (Chapter 14: its Basic attack's dice; its 2 AP Round Action "about 15 / 23½", here 9 + 1d10! and 17 + 1d12). */
export const STANDARD = { basic: { t1: [], t2: V("1 + 1d10!"), t3: V("7 + 1d12!"), crit: V("1d10!") }, round: { t1: [], t2: V("9 + 1d10!"), t3: V("17 + 1d12"), crit: [] } };
export const standardPlays = (dc = 13, mod = 2) => [{ name: "Basic attack", ap: 1, frequency: "at-will", traits: ["strike"], rolls: [{ roll: { kind: "odds", mod, dc }, tiers: STANDARD.basic }] },
  { name: "Round Action", ap: 2, frequency: "round", traits: ["strike"], rolls: [{ roll: { kind: "odds", mod, dc }, tiers: STANDARD.round }] }, { name: "Advance", ap: 1, frequency: "at-will", traits: ["move"], rolls: [], moves: true }];
/** What a card takes off one of a Standard's Strikes on a PC with Armor Defense 13. b: { ad, guard, less, arms, half, doomed }. */
export function blow(b, { mod = 2 } = {}) {
  const takes = tiers => { const plainHit = hit({ odds: rollOdds({ mod: 2, dc: 13 }), tiers }).mean; return plainHit - hit({ odds: rollOdds({ mod: 2, dc: 13 + (b.ad ?? 0), doomed: !!b.doomed }), tiers, target: { guard: b.guard ?? 0, less: (b.less ?? 0) + (b.arms ? mod : 0), half: !!b.half } }).mean; };
  return { round: takes(STANDARD.round), basic: takes(STANDARD.basic), only: b.only ?? "" };
}

/* ------------------------------------------------------------------ weapons */
/** Each finished weapon's worth: a Basic Attack with it, and its properties in the same unit: [{ name, lines: [[label, worth, from]], damage, total }]. */
export function weaponWorth({ live, notes, prices, target = TARGET, mod = 2 }) {
  const P = prices.weapons, o = rollOdds({ mod, dc: target.dc }), shown = o.t2 + o.t3, KNOWN = ["melee", "ranged", "projectile", "twohanded", "puncture", "vicious"];
  return live.weapons.map(w => {
    const s = w.system, t = s.traits, lines = [], put = (label, key) => lines.push([label, P[key].perHit ? P[key].perHit * shown : P[key].worth, P[key].from]);
    const r = priceCard(live.cards.find(c => c.type === "action" && !c.npc && c.name === "Basic Attack"), { live, notes, target, weapon: w.name, mod }).rows[0];
    if (t.includes("ranged")) put(`Ranged ${s.range}`, "ranged"); else if (s.hands === 1) put("One hand", "one hand");
    if (t.includes("ranged") && Number(String(s.range).split("/")[0]) >= 8) put("Range 8 or more", "long range");
    if ((s.subtypes ?? []).length > 1) put(`${s.subtypes.length} subtypes`, "second subtype");
    for (const x of t.filter(y => !KNOWN.includes(y))) { if (!P[x]) throw new Error(`${w.name}: no price for the property "${x}"`); put(CAP(x), x); }
    // Vicious is in the Basic Attack's damage; the old table showed it apart, so it is here too
    const dry = t.includes("vicious") ? priceCard(live.cards.find(c => c.type === "action" && !c.npc && c.name === "Basic Attack"), { live: { ...live, weapons: live.weapons.map(y => (y === w ? { ...w, system: { ...s, traits: t.filter(z => z !== "vicious") } } : y)) }, notes, target, weapon: w.name, mod }).rows[0].one : r.one;
    if (dry !== r.one) lines.push(["Vicious", r.one - dry, "exact"]);
    if (s.puncture?.amount) { const g = prices.guard, at = less => hit({ odds: r.odds, tiers: r.tiers, target: { guard: Math.max(0, g.guard - less) } }).mean; lines.push([`Puncture ${s.puncture.amount} (${CAP(s.puncture.material)})`, (at(s.puncture.amount) - at(0)) * g.share, g.from]); }
    return { name: w.name, lines, damage: dry, total: dry + lines.reduce((n, l) => n + l[1], 0) };
  });
}
