// v0.0.261 (Lucas, cards session 5): a Reaction with a moment (system.moment) is offered by itself when the moment comes.
// v0.0.272 (pack RX, Lucas's design): the Reactions pass. When a moment comes (a damage about to land, a Strike, a movement), ONE chat message
// lists every Reaction it triggered: a row per creature and Reaction, with Use / Pass for its owner (the system's card, sysCard). The GM has
// "Skip all others"; an auto-skip timer (a world setting, on by default, 1 minute since v0.0.273, paused with a click on the clock) counts down on the message. Nothing lands until every row
// is answered or skipped. The rows used form a stack: they resolve last in, first out (the message shows the order); each is run by its owner's
// client as its card runs today, against the triggering creature. An Interrupt holds the damage until answered; a Trigger is offered after the
// moment and holds nothing. A moment that Reactions watch but none can answer (spent, no AP, Down) posts a one-line note.
// The moments are settings of each Reaction (Moment, Within, You too, Used on): no code here names a card.
// v0.0.275 (pack RX-2, Lucas's design): the message is a stack card (faces, "pick one" groups, slabs in their map colors), a map overlay shows
// it while it is open (rxoverlay.mjs), and once resolved the same message is edited in place into one line that unfolds (a snapshot, the frozen stack).
import { actionSlugOf } from "./facts.mjs";   // v0.0.771 (P1, C8 + C9): the name rules know an Action by
import { reactionsOffWhy, reactionsOffVs, useBlockedWhy, quietBy } from "./condrules.mjs";   // v0.0.314 (pack AU): Staggered; v0.0.498: Feint Critical
import { tokenDistance } from "./light.mjs";
import { threatProfile } from "./flanking.mjs";   // v0.0.303: "a creature you threaten" (Opportunity Attack)
import { isFaded } from "./usage.mjs";
import { answererFor } from "./healwin.mjs";
import { sysLine } from "./sysmsg.mjs";
import { UI_HEX } from "./config.mjs";
import { esc } from "./util.mjs";
import { moveActionOf } from "./moveseq.mjs";   // v0.0.274: once per Move Action
import * as O from "./rxoverlay.mjs";   // v0.0.275 (pack RX-2): the map overlay
import { syncStackPanel, dropStackMoment, registerStackPanel, chainSummaryHtml, runningRowOf, liveKeyed } from "./stackpanel.mjs";
import { kindRank as KR, stackOrder as SO } from "./stackorder.mjs";   // v0.0.638: the trigger stack in the turn order   // UI Overhaul Phase 2: Option A LIFO Stack Panel
const F = "twod12", SOCKET = "system.twod12";

/** The moments. who: the side of the creature the moment is about, seen from the Reaction's owner. */
export const MOMENTS = {
  wouldDown: { who: "ally", damage: true },
  strikeDamage: { who: "ally", damage: true },
  strikeAgainst: { who: "ally" },
  enemyCloser: { who: "enemy", move: true, closer: true },
  enemyMoves: { who: "enemy", move: true },
  enemyAway: { who: "enemy", move: true, away: true },
  enemyAdjacent: { who: "enemy", move: true, adjacent: true },   // v0.0.411 (pack F3, Slip Away, Snap Shot): it would enter a square adjacent to the owner   // v0.0.409 (pack F2, Rebuke): the mover ends a step farther from the Reaction's owner
  allyDamage: { who: "ally", damage: true },
  // pack TALENTS-PT (Bear the Blow: "An Action would damage your Bound Ally"): an Action's damage would land on the creature this one marked with
  // that kind (mark.mjs markOf: the Bound Ally), whether or not it reaches its Health
  boundDamage: { who: "ally", damage: true, mark: "bound" },
  // the Bestiary's rebuild (2026-11-25; general settings, never a card's name):
  //   selfDamage: the Reaction's owner takes damage (a Trigger); its settings momentPool ("B" Vigor / "M" Resolve: that pool must take some) and
  //     momentState ("bloodied" / "strained": the owner must be in it once the damage is written, the blow that puts it there counting): Blood for Blood
  selfDamage: { who: "self", damage: true },
  //   selfDown: the owner itself would go Down (an Interrupt; the damage then lands: nothing is saved): Dying Flare
  selfDown: { who: "self", damage: true },
  //   allyDown: an ally goes Down (a Trigger), within momentRange, with the Tag momentTag when it names one: Shriek and Scatter
  allyDown: { who: "ally", tag: true },
  //   enemyEnters: an enemy entered a square adjacent to the owner (a Trigger that never moves it back: the mover goes on with what it has left): Backhand
  enemyEnters: { who: "enemy", move: true, adjacent: true, noBack: true },
  // v0.0.535 (the Reactions rebuilt, Lucas 2026-11-27; book, Chapter 2, Ends Its Turn): an enemy ends its turn within momentRange (1: adjacent), after
  // everything at the end of that turn (its AP regained: combat.mjs regainAtTurnEnd calls endTurnMoment): Slip Away, Backhand
  enemyEndsTurn: { who: "enemy", turnEnd: true },   // v0.0.734: turnEnd, a turn ending is no Action (Never the Same Way Twice can't silence it)
  // v0.0.535 (Dying Flare: "Trigger: The wisp's damage reaches its Health Pool"): the owner's own damage reached its Pool (a Trigger, after the
  // damage); the owner is Down then, and still offered it (downOk)
  selfDowned: { who: "self", downOk: true },
  // v0.0.633 (I4 slice 2, Lucas's step 4: Judge's 0R "Trigger: the creature you Judged goes Down"): the creature this one marked goes Down (a Trigger;
  // mark.mjs opens it for the marker alone, after the mark ended); on either side
  markedDown: { who: "any" },
  // v0.0.683 (E6, the Scoundrel's Take the Opening: "An ally's [Strike] Action makes the target Bloodied or Strained"): an enemy within N takes damage
  // from an ally's [Strike] and this damage makes it Bloodied or Strained (it wasn't before: becameState); momentState says which ("" either). A
  // Trigger; the subject is the enemy, the source the ally (sourceSide)
  allyStrikeState: { who: "enemy", damage: true, sourceSide: "ally", became: true },
  // v0.0.684 (E7, the Scoundrel's Heckle: "The target would use a Round or Encounter Action (not a Reaction)"): an enemy within N would use an
  // Action (an Interrupt: actions.mjs useAction holds it after its AP are paid, before its roll). The Reaction's momentFreq lists the Frequencies
  // it answers (none: any); the held Action's targets go to the Reaction's use (heldTargets: an @Effect chip's vs:held)
  wouldUse: { who: "enemy", use: true },
  // v0.0.724 (Armor pass audit): Armor Reactions triggered by Strike outcome on the wearer (Buff Coat: Slip Aside; Brigandine: Catch the Blade; Gothic Harness: Steel Rebound)
  strikeTier12: { who: "self" },
  meleeStrikeHit: { who: "self" },
  // v0.0.736 (Lucas: Rooted Line's "Interrupt: A target would be moved by Forced Movement"): an ally within N (momentSelf: you too) would be Pushed,
  // Pulled or Slid (move.mjs pushOne holds it before its Steadiness is read; a Reposition is no Forced Movement). The source is the creature moving it
  wouldForcedMove: { who: "ally" },
  // v0.0.736 (Lucas: Unbound Mind's "Interrupt: You would make a Save against a [Magical] Action"): the owner would roll a Save against an Action
  // (inline.mjs, the Save card, before the roll); momentTraits are the Action's traits; the source is its user
  wouldSave: { who: "self" },
  // v0.0.748 (Lucas on v0.0.747, Shield Wall: "says 'target', meaning would be before the roll, best to say: A creature uses a Strike Action..."):
  // a creature uses a [Strike] Action against an ally within N (an Interrupt: actions.mjs useAction holds it with the would-use moment, its AP paid,
  // before its roll); the subject is the ally, the source the Strike's user
  wouldStrike: { who: "ally" }
};
/** Pure (v0.0.684, E7): does a Reaction that lists these Frequencies (momentFreq; empty: any) answer an Action of this one? */
/** Pure (v0.0.729, Stone Blood): does the triggering Action have every trait the Reaction lists (momentTraits; empty: any)? An event that
 *  names no traits (null: not an Action's damage) meets no list. */
export const traitsOk = (list, traits) => !(Array.isArray(list) && list.filter(Boolean).length) || (Array.isArray(traits) && list.filter(Boolean).every(t => traits.includes(t)));
export const freqOk = (list, freq) => !(Array.isArray(list) && list.length) || list.includes(String(freq ?? ""));
/** Pure (v0.0.683, E6): did this damage make the creature Bloodied / Strained? before, after: { bloodied, strained } (damage.mjs); which: "bloodied",
 *  "strained", "either" or "" (either). A creature with no state (a Minion: null) never becomes one. */
export function becameState(before, after, which = "") {
  if (!before || !after) return false;
  const b = k => !before[k] && !!after[k];
  return which === "bloodied" ? b("bloodied") : which === "strained" ? b("strained") : b("bloodied") || b("strained");
}

/* ------------------------------------------------------------------ pure pieces (tests) */
/** Pure: would this damage (after the Guard) take the creature to its Health Pool? */
export function wouldGoDown(actor, a) {
  const s = actor?.system ?? {}, pool = Number(s.pool) || 0, now = Number(s.totalDamage) || 0;
  const incoming = (a?.B?.l ?? 0) + (a?.B?.n ?? 0) + (a?.M?.l ?? 0) + (a?.M?.n ?? 0);
  return pool > 0 && incoming > 0 && now < pool && now + incoming >= pool;
}
/** Pure: the damage is cut so the total stops 1 under the Pool (lethal first, then nonlethal); returns what was cut. */
export function capAtPool(actor, a) {
  const s = actor?.system ?? {}, pool = Number(s.pool) || 0, now = Number(s.totalDamage) || 0;
  const incoming = a.B.l + a.B.n + a.M.l + a.M.n;
  let cut = Math.max(0, now + incoming - (pool - 1)), left = cut;
  for (const [p, k] of [["B", "l"], ["M", "l"], ["B", "n"], ["M", "n"]]) { const take = Math.min(a[p][k], left); a[p][k] -= take; left -= take; if (!left) break; }
  a.momentCut = cut;
  return cut;
}
/** Pure: halve the held damage (rounded up, as the Half button does); returns what was taken off. */
export function halveHeld(a) {
  let off = 0;
  for (const p of ["B", "M"]) for (const k of ["l", "n"]) { const h = Math.ceil(a[p][k] / 2); off += a[p][k] - h; a[p][k] = h; }
  return off;
}
/** Pure: is the subject on the side the moment wants, seen from the Reaction's owner? (you count only with "You too") */
export function sideOk(who, ownerDisp, subjectDisp, isSelf, self) {
  if (who === "self") return !!isSelf;   // the Bestiary's rebuild: a moment about the owner itself
  if (who === "any") return !isSelf;   // v0.0.633: markedDown
  if (isSelf) return who === "ally" && !!self;
  const o = Number(ownerDisp ?? 0), s = Number(subjectDisp ?? 0);
  return who === "ally" ? o === s : o * s < 0;
}
/** Pure: a Reaction's Distance in squares ("5"), or 0 (Weapon, Reach, none: not checked here). */
export const squaresOf = d => (/^\d+$/.test(String(d ?? "").trim()) ? Number(d) : 0);
/** Pure: Interrupts always resolve before Triggers (0 vs 1). v0.0.638: the order lives in stackorder.mjs (the turn order, then the GM's drag). */
const kindRank = KR;
/** Pure: the order the used rows resolve in: Interrupts before Triggers, then the GM's order, else the turn order (v0.0.638; was last in, first out). */
export const stackOrder = SO;
/** Pure: every row is answered (used, passed or skipped). */
export const allAnswered = rows => rows.every(r => r.state !== "wait");
/** Pure: "9:41" for the time left. */
export const clockText = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
/** Pure: Skip all others: every row still waiting is skipped (v0.0.274, Lucas: the GM's own rows too; v0.0.272 kept them waiting). */
export function skipOthers(rows) { return skipAll(rows); }
/** Pure: the timer ran out: every row still waiting is skipped. */
export function skipAll(rows) { let n = 0; for (const r of rows) if (r.state === "wait") { r.state = "skip"; n++; } return n; }
/** Pure: a row is answered (Use puts it on the stack: its place is the next number). false when it can't be (not waiting). */
export function answerRow(rows, i, choice) {
  const r = rows[i];
  if (!r || r.state !== "wait") return false;
  if (choice === "use") r.state = "use"; else r.state = "pass";   // v0.0.638: its place is the turn order until the GM drags
  return true;
}

/** v0.0.273 (Lucas): pure: a used row resolves one place earlier ("up") or later ("down"): it swaps its stack number with its neighbour's. Interrupts stay ahead of Triggers. */
export function moveInStack(rows, i, dir) {
  const stack = stackOrder(rows), k = stack.findIndex(r => r.i === i), j = k + (dir === "up" ? -1 : 1);
  if (k < 0 || j < 0 || j >= stack.length) return false;
  if (kindRank(stack[k]) !== kindRank(stack[j])) return false;
  stack.forEach((r, n) => { r.order = n + 1; });   // v0.0.638: the order shown becomes the GM's, then the two swap
  [stack[k].order, stack[j].order] = [stack[j].order, stack[k].order];
  return true;
}
/** Pure: may this user pause the timer: the GM, or one who answers a row of the message (v0.0.275: the order and Resolve are the GM's). */
export const mayManage = (st, user) => !!user && (user.isGM || st.rows.some(r => r.answerer === user.id));
/** Pure: the time left on the message (paused: what was left when it was paused). */
export const timeLeft = (st, now = Date.now()) => (st.paused ? st.left ?? 0 : (st.deadline || 0) - now);

/* ------------------------------------------------------------------ v0.0.275 (pack RX-2, Lucas's design 2026-11-07): the stack card */
// The live card: a navy header (the clock; the GM's Skip all others), "Can react" (one row per creature, a "pick one" group when a creature has
// several Reactions to this Action), and the Stack (the triggering Action as the dark base slab, every Use a slab on top in its map color).
// Resolved, the same message becomes one line (faces in resolve order, a result chip) that unfolds into a map snapshot above the frozen stack.
export const PALETTE = O.PALETTE;
/** Pure: the color of the n-th Reaction used (in the order they were used). */
export const colorFor = n => PALETTE[((n % PALETTE.length) + PALETTE.length) % PALETTE.length];
/** Pure: two letters for a face with no image ("Bandit Thug" BT, "Nari" NA). */
/** v0.0.276 (Lucas): pure: a token's name without the build in parentheses ("Archer 1 (Double Shot, Marksman)" is "Archer 1"). */
export const cleanName = n => String(n ?? "").replace(/\s*\([^()]*\)\s*$/, "").trim() || String(n ?? "");
export const initials = name => { const w = String(name ?? "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? "?").slice(0, 2)).toUpperCase(); };
const FACE_BG = { "-1": UI_HEX.vig, "0": UI_HEX.border, "1": UI_HEX.ap, "-2": UI_HEX.rx };
/** Pure: what a Reaction does, from its own data: an attack (a Strike, or used on the attacker or an enemy), a protection (used on an ally), else a hand. */
export function roleOf(item, def) {
  const traits = item?.system?.traits, strike = !!(traits?.has?.("strike") || (Array.isArray(traits) && traits.includes("strike")));
  if (strike || item?.system?.momentTarget === "source" || def?.who === "enemy") return "attack";
  if (def?.who === "ally") return "protect";
  return "other";
}
// v0.0.276 (Lucas: the icon buttons were empty): Foundry cleans a chat message's content and drops <svg>, so the icons are Font Awesome
const fa = (name, extra = "") => () => `<i class="rx-i ${name}${extra ? ` ${extra}` : ""}" aria-hidden="true"></i>`;
export const ICON = {
  check: fa("fa-solid fa-check"), x: fa("fa-solid fa-xmark"), clock: fa("fa-regular fa-clock"), pause: fa("fa-solid fa-pause"),
  skip: fa("fa-solid fa-forward-fast"), grip: fa("fa-solid fa-grip-vertical"), play: fa("fa-solid fa-play"), down: fa("fa-solid fa-chevron-down"),
  up: fa("fa-solid fa-chevron-up"), sword: fa("fa-solid fa-burst"), move: fa("fa-solid fa-person-running"), shield: fa("fa-solid fa-shield-halved"),
  arrow: fa("fa-solid fa-crosshairs"), ban: fa("fa-solid fa-ban"), map: fa("fa-solid fa-map-location-dot"), hand: fa("fa-solid fa-hand"), back: fa("fa-solid fa-rotate-left"), spin: fa("fa-solid fa-spinner", "fa-spin")
};
const roleIcon = role => (role === "attack" ? ICON.arrow() : role === "protect" ? ICON.shield() : ICON.hand());
/** Pure: a face (the token's image in a circle, the initials under it; the name on hover). size: "" (22 px), "s" (16 px), "m" (20 px). */
export const faceHtml = (f, size = "") => `<span class="rx-av${size ? ` rx-av-${size}` : ""}" style="background:${FACE_BG[String(f?.disp ?? 0)] ?? FACE_BG[0]}" aria-label="${esc(f?.name ?? "")}"><b>${esc(f?.ini ?? initials(f?.name))}</b>${f?.img ? `<img src="${esc(f.img)}" alt="">` : ""}</span>`;
const kindTag = k => `<span class="rx-tag">${k === "interrupt" ? "Interrupt" : "Trigger"}</span>`;
const pill = (cls, html) => `<span class="rx-out ${cls}">${html}</span>`;
const faceOfRow = r => ({ name: r.name, img: r.img, ini: r.ini, disp: r.disp });

/**
 * Pure: Use on one option answers the creature's whole group (its other options are passed: once per triggering Action); Pass passes that
 * option alone (v0.0.756, Lucas: "when I clicked to pass Steel Rebound, it also automatically passed Stone blood"); "passAll" passes the group
 * (the old chat card's "Pick one" header). false when it can't be.
 */
export function answerGroup(rows, i, choice) {
  const r = rows[i];
  if (!r || r.state !== "wait") return false;
  const mates = rows.filter(x => x.actorUuid === r.actorUuid && x.state === "wait");
  if (choice === "use") {
    r.state = "use";   // v0.0.638: the turn order places it (stackorder.mjs)
    r.color = colorFor(rows.filter(x => x.state === "use").length - 1);
    for (const m of mates) if (m !== r) m.state = "pass";
  } else if (choice === "passAll") for (const m of mates) m.state = "pass";
  else r.state = "pass";
  return true;
}
/** Pure: the GM dragged the slabs: ids are the used rows from the top (resolves first) down. false when the list isn't the stack or puts a Trigger ahead of an Interrupt. */
export function setStackOrder(rows, ids) {
  const used = rows.filter(r => r.state === "use");
  if (!Array.isArray(ids) || ids.length !== used.length || new Set(ids).size !== ids.length || !ids.every(i => used.some(r => r.i === i))) return false;
  const byId = new Map(used.map(r => [r.i, r]));
  let seenTrigger = false;
  for (const id of ids) {
    if (kindRank(byId.get(id)) === 1) seenTrigger = true;
    else if (seenTrigger) return false;
  }
  ids.forEach((i, k) => { byId.get(i).order = k + 1; });   // v0.0.638: 1 resolves first
  return true;
}
/** Pure: the rows still waiting, a group per creature (in the order they came). */
export function waitingGroups(rows) {
  const g = new Map();
  for (const r of rows) if (r.state === "wait") { if (!g.has(r.actorUuid)) g.set(r.actorUuid, []); g.get(r.actorUuid).push(r); }
  return [...g.values()];
}

/** Pure: a resolved slab's result chip ({ cls, text, short } or null when nothing can be read). */
export function outChip(r) {
  const o = r.out ?? {};
  if (o.spent) return { cls: "spent", text: `${r.ap}R spent`, short: "spent" };
  if (r.result === "failed") return { cls: "spent", text: "not used", short: "not used" };
  if (r.role === "attack") {
    if (o.down) return { cls: "hit", text: "Down", short: "Down" };
    if (o.tier) return { cls: "hit", text: o.tier >= 2 ? `T${o.tier} hit` : `T${o.tier}`, short: `T${o.tier}` };
    return null;
  }
  if (o.blocked > 0) return { cls: "blk", text: `−${o.blocked}`, short: `−${o.blocked}` };
  if (o.tier && r.role !== "protect") return { cls: "hit", text: `T${o.tier}`, short: `T${o.tier}` };
  if (o.tier && r.role === "protect") return { cls: "blk", text: `T${o.tier}`, short: `T${o.tier}` };
  return null;
}
/** Pure: the base slab's chip: the held damage struck and the final one, "never lands", the hits of the stack (a movement), or the damage dealt. */
export function baseChip(st) {
  const b = st.base ?? {};
  if (st.cancelled) return st.hold && b.held ? { cls: "dmg", html: `${b.held}`, short: `${b.held}` } : null;   // v0.0.282: it lands as it was
  if (b.never) return { cls: "never", html: "never lands", short: "never lands" };
  if (st.hold && b.held) {
    if (b.final === undefined || b.final === null) return { cls: "dmg", html: `${b.held} held`, short: `${b.held} held` };
    return b.final === b.held ? { cls: "dmg", html: `${b.final}`, short: `${b.final}` } : { cls: "dmg", html: `<s>${b.held}</s> ${b.final}`, short: `${b.held} → ${b.final}` };
  }
  const atk = st.rows.filter(r => r.state === "use" && r.role === "attack" && !r.out?.spent && r.result !== "failed");
  // v0.0.276: "N hits" only once every attack's result is known (an Opportunity Attack's Weapon Attack is clicked after its slab resolves)
  if (atk.length && st.done && atk.every(r => r.out?.down || r.out?.tier)) { const n = atk.filter(r => r.out?.down || (r.out?.tier ?? 0) >= 2).length; return { cls: "hit", html: `${n} hit${n === 1 ? "" : "s"}`, short: `${n} hit${n === 1 ? "" : "s"}` }; }
  if (b.dealt) return { cls: "dmg", html: `${b.dealt} dealt`, short: `${b.dealt} dealt` };
  return null;
}
/** The base slab's words: "Strike → Krysta", "Moves 4 sq.", "Stands up". */
const baseWords = b => (b.kind === "move" ? `<b>Moves</b> ${Number(b.squares) || 0} sq.` : b.kind === "stand" ? "<b>Stands up</b>" : `<b>${esc(b.label || "Strike")}</b>${b.target?.name ? ` → ${esc(b.target.name)}` : ""}`);
const baseIcon = b => (b.kind === "move" || b.kind === "stand" ? ICON.move() : ICON.sword());
const backBtn = b => (b?.back && !b.back.used ? `<button type="button" class="rx-hb rx-backbtn" data-twod12="rxBack" data-tooltip="${b.back.start && b.back.steps < b.back.total ? `Move ${esc(b.back.name)} back, the squares refunded. Shift+click: back to the start` : `Move ${esc(b.back.name)} back ${b.back.squares} sq., refunded`}" aria-label="Move ${esc(b.back.name)} back">${ICON.back()}</button>` : b?.back?.used ? `<span class="rx-backed" aria-label="${esc(b.back.name)} went back to where its movement started; its movement is refunded">${ICON.back()}</span>` : "");

function liveHtml(st) {
  const groups = waitingGroups(st.rows), waiting = groups.flat(), kinds = new Set(waiting.map(r => r.kind)), one = kinds.size === 1;
  const ctl = (r, inner) => `<span class="rx-ctl" data-answerer="${esc(r.answerer)}">${inner}<span class="rx-deciding">deciding…</span></span>`;
  const can = groups.map(g => {
    const r = g[0], tg = one ? "" : ` ${kindTag(r.kind)}`;
    if (g.length === 1) return `<div class="rx-dl" data-rx-hover="${r.i}" data-actor="${esc(r.actorUuid)}">${faceHtml(faceOfRow(r))}<span class="rx-nm"><a class="rx-open" data-twod12="rxOpen" data-row="${r.i}">${esc(r.itemName)}</a> ${esc(r.ap)}R <span class="rx-tg">→ ${esc(r.targetName)}</span>${tg}</span>${ctl(r, `<button type="button" class="rx-ib rx-use" data-twod12="rxUse" data-row="${r.i}" aria-label="Use">${ICON.check()}</button><button type="button" class="rx-ib rx-pass" data-twod12="rxPass" data-row="${r.i}" aria-label="Pass">${ICON.x()}</button>`)}</div>`;
    const same = g.every(x => x.targetName === r.targetName);
    return `<div class="rx-grp" data-actor="${esc(r.actorUuid)}"><div class="rx-gh">${faceHtml(faceOfRow(r))}<span class="rx-nm"><span class="rx-own"><b>Pick one</b></span><span class="rx-oth"><b>${esc(r.name)}</b> <span class="rx-tg">· ${g.length} options</span></span>${same ? ` <span class="rx-tg">→ ${esc(r.targetName)}</span>` : ""}${tg}</span>${ctl(r, `<button type="button" class="rx-ib rx-pass" data-twod12="rxPassAll" data-row="${r.i}" aria-label="Pass">${ICON.x()}</button>`)}</div><div class="rx-chs" data-answerer="${esc(r.answerer)}">${g.map(x => `<button type="button" class="rx-ch" data-twod12="rxUse" data-row="${x.i}" data-rx-hover="${x.i}">${esc(x.itemName)} ${esc(x.ap)}R</button>`).join("")}</div></div>`;
  }).join("");
  const stack = stackOrder(st.rows), ready = st.ready && !st.resolving;
  const slabs = stack.map((r, k) => {
    const run = r.result === "run" ? `<span class="rx-run">${ICON.spin()}</span>` : r.result === "done" ? `<span class="rx-ok">${ICON.check(12)}</span>` : "";
    return `<div class="rx-it${k === 0 ? " top" : ""}" data-row="${r.i}" data-rx-hover="${r.i}" data-actor="${esc(r.actorUuid)}">${ready ? `<span class="rx-grip" aria-label="Drag to change the order">${ICON.grip()}</span>` : ""}${st.ready ? `<span class="rx-num">${k + 1}</span>` : ""}<span class="rx-sw" style="background:${esc(r.color)}"></span>${faceHtml(faceOfRow(r), "s")}<b>${esc(r.itemName)}</b> <span class="rx-tg">→ ${esc(r.targetName)}</span>${run}</div>`;
  }).join("");
  const b = st.base ?? {}, bc = baseChip(st);
  const base = `<div class="rx-it rx-base" data-rx-hover="base"${b.face?.actorUuid ? ` data-actor="${esc(b.face.actorUuid)}"` : ""}><span class="rx-sw" style="background:${b.kind === "move" || b.kind === "stand" ? "#ecdcae" : "#e0553b"}"></span>${faceHtml(b.face, "s")}<span class="rx-bw">${baseWords(b)}</span>${bc ? pill(bc.cls, bc.html) : ""}${backBtn(b)}</div>`;
  const left = timeLeft(st, st.now ?? Date.now());
  const clock = st.deadline || st.paused ? `<span class="rx-tm${st.paused ? " paused" : ""}" data-twod12="rxPause"${st.paused ? "" : ` data-deadline="${st.deadline}"`} aria-label="${st.paused ? "Paused: click to go on" : "Auto-skip: click to pause"}">${st.paused ? ICON.pause() : ICON.clock()}<span class="rx-left">${clockText(left)}</span></span>` : "";
  // v0.0.282 (Lucas: "a button to cancel the whole thing, just in case"): the GM's Cancel, until it resolves
  const cancel = !st.resolving ? `<button type="button" class="rx-hb rx-gm rx-cancel" data-twod12="rxCancel" aria-label="Cancel the Reactions">${ICON.ban()}</button>` : "";
  const skip = !allAnswered(st.rows) ? `<button type="button" class="rx-hb rx-gm" data-twod12="rxSkip" aria-label="Skip all others">${ICON.skip()}</button>` : "";
  const foot = ready ? `<div class="rx-ft rx-gmonly"><button type="button" class="rx-btn rx-pri" data-twod12="rxResolve">${ICON.play()} Resolve</button></div>` : st.resolving ? `<div class="rx-ft rx-busy">${ICON.spin()} Resolving…</div>` : "";
  return `<div class="twod12 chat rx2" data-rx="${esc(st.id)}"><div class="rx-hd"><span class="rx-ttl">Reactions</span>${clock}${skip}${cancel}</div>${can ? `<div class="rx-sec">Can react${one && waiting.length ? ` ${kindTag(waiting[0].kind)}` : ""}</div>${can}` : ""}<div class="rx-sec">Stack</div><div class="rx-stk">${slabs}${base}</div>${foot}</div>`;
}

/** Pure: the snapshot's layout (about 258 × 110): the tokens, the lines and the labels, from the positions frozen when it resolved. */
export function snapshotLayout(st, W = 258, H = 110) {
  // v0.0.278 (Lucas: the snapshot was empty): the positions are a list ([{ u, x, y }]): a uuid as an object key ("Scene.x.Token.y") is split
  // into nested objects when Foundry saves the flags. An object (tests, older states) is still read.
  const raw = st.snap?.pos ?? {}, pos = Array.isArray(raw) ? Object.fromEntries(raw.map(p => [p.u, p])) : raw, gs = st.snap?.gs || 100, pts = Object.values(pos).filter(p => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  if (!pts.length) return null;
  // v0.0.279 (Lucas: "the chat image is still off"): closer in (adjacent tokens were tiny and their labels piled up)
  const minX = Math.min(...pts.map(p => p.x)) - gs * 0.6, maxX = Math.max(...pts.map(p => p.x)) + gs * 0.6, minY = Math.min(...pts.map(p => p.y)) - gs * 0.6, maxY = Math.max(...pts.map(p => p.y)) + gs * 0.6;
  const k = Math.min(W / Math.max(1, maxX - minX), H / Math.max(1, maxY - minY), 0.6), ox = (W - (maxX - minX) * k) / 2, oy = (H - (maxY - minY) * k) / 2;
  const at = uuid => (pos[uuid] ? { x: Math.round(ox + (pos[uuid].x - minX) * k), y: Math.round(oy + (pos[uuid].y - minY) * k) } : null);
  const r = Math.max(7, Math.min(14, gs * k * 0.42));
  return { W, H, r, at, k, center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 } };
}
export function snapshotSvg(st) {
  const L = snapshotLayout(st);
  if (!L) return "";
  const b = st.base ?? {}, stack = stackOrder(st.rows), drawn = new Map(), parts = [], labels = [], pins = [];
  const tok = (f, dim = false) => { if (!f?.uuid || drawn.has(f.uuid)) return; const p = L.at(f.uuid); if (!p) return; drawn.set(f.uuid, p); const id = `c${drawn.size}${String(st.id).slice(-4)}`; parts.push(`<g${dim ? ' opacity=".6"' : ""}><circle cx="${p.x}" cy="${p.y}" r="${L.r}" fill="${dim ? "#3a3a3a" : (FACE_BG[String(f.disp ?? 0)] ?? FACE_BG[0])}" stroke="#f4eddc" stroke-width="1.5"/><text x="${p.x}" y="${p.y + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">${esc(f.ini ?? initials(f.name))}</text>${f.img ? `<clipPath id="${id}"><circle cx="${p.x}" cy="${p.y}" r="${L.r - 1}"/></clipPath><image href="${esc(f.img)}" x="${p.x - L.r}" y="${p.y - L.r}" width="${L.r * 2}" height="${L.r * 2}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>` : ""}<title>${esc(f.name ?? "")}</title></g>`); };
  const lines = [];
  if (b.kind !== "move" && b.kind !== "stand" && b.face?.uuid && b.target?.uuid) { const a = L.at(b.face.uuid), z = L.at(b.target.uuid); if (a && z) lines.push(`<path d="M${a.x} ${a.y} Q${Math.round((a.x + z.x) / 2)} ${Math.round(Math.min(a.y, z.y) - 14)} ${z.x} ${z.y}" stroke="#e0553b" stroke-width="3" fill="none"${b.never ? ' stroke-dasharray="3 3" opacity=".6"' : ""}/>`); }
  if ((b.kind === "move") && b.startUuid && b.face?.uuid) { const a = L.at(b.startUuid), z = L.at(b.face.uuid); if (a && z) { lines.push(`<path d="M${a.x} ${a.y} L${z.x} ${z.y}" stroke="#ecdcae" stroke-width="2" stroke-dasharray="4 3" fill="none"/>`); parts.push(`<circle cx="${a.x}" cy="${a.y}" r="${L.r}" fill="#ecdcae" opacity=".35"/>`); } }
  stack.forEach((r, k) => {
    const a = L.at(r.tokenUuid), z = L.at(r.targetUuid), c = outChip(r);
    if (!a || !z) return;
    const spent = !!r.out?.spent;
    lines.push(`<path d="M${a.x} ${a.y} L${z.x} ${z.y}" stroke="${esc(r.color)}" stroke-width="${spent ? 2 : 3}" fill="none"${spent ? ' stroke-dasharray="3 3" opacity=".6"' : ""}/>`);
    pins.push({ uuid: r.tokenUuid, n: k + 1, color: spent ? "#6b5d45" : r.color, tip: `${k + 1}. ${r.itemName}${c ? `: ${c.short}` : ""}` });
  });
  for (const r of stack) tok({ uuid: r.tokenUuid, ...faceOfRow(r) });
  tok(b.target); tok(b.face, !!(b.never && b.face));
  // v0.0.279: each reactor carries its place in the stack (a numbered pin in its slab's color at its top right); the results are in the slabs below
  const pinSvg = pins.map(q => { const p = drawn.get(q.uuid) ?? L.at(q.uuid); if (!p) return ""; const x = p.x + L.r * 0.8, y = p.y - L.r * 0.8; return `<g><title>${esc(q.tip)}</title><circle cx="${x}" cy="${y}" r="6.5" fill="${esc(q.color)}" stroke="#1d2738" stroke-width="1"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="9" font-weight="700" fill="#1d2738">${q.n}</text></g>`; }).join("");
  const bc = baseChip(st);
  if (bc && b.target?.uuid && st.hold) { const z = L.at(b.target.uuid); if (z) labels.push({ x: z.x, y: Math.max(8, z.y - L.r - 8), bg: bc.cls === "never" ? "#3b4559" : "#b8432f", fg: bc.cls === "never" ? "#ecdcae" : "#fff", text: bc.short }); }
  const lab = labels.map(l => { const w = Math.round(String(l.text).length * 5.6 + 10); return `<g><rect x="${l.x - w / 2}" y="${l.y - 7}" width="${w}" height="14" rx="7" fill="${esc(l.bg)}"/><text x="${l.x}" y="${l.y + 3}" text-anchor="middle" font-size="10" font-weight="700" fill="${l.fg}">${esc(l.text)}</text></g>`; }).join("");
  return `<svg width="${L.W}" height="${L.H}" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true">${lines.join("")}${parts.join("")}${pinSvg}${lab}</svg>`;
}
/** v0.0.279: the target as a small face in the frozen stack (its name on hover; the name was cut off beside a chip); older rows keep the name. */
const tgtFace = (r, size = "s") => (r.targetImg !== undefined ? faceHtml({ name: r.targetName, img: r.targetImg, ini: initials(r.targetName), disp: r.targetDisp }, size) : `<span class="rx-tg">${esc(r.targetName)}</span>`);
function doneHtml(st) {
  const stack = stackOrder(st.rows), b = st.base ?? {}, bc = baseChip(st);
  const line = `<div class="rx-line" data-twod12="rxFold" aria-label="Unfold"><span class="rx-okc">${ICON.check()}</span>${faceHtml(b.face, "m")}<span class="rx-ic">${baseIcon(b)}</span>${b.target?.name && b.kind !== "move" && b.kind !== "stand" ? faceHtml(b.target, "m") : ""}<span class="rx-dot">·</span>${st.cancelled ? `<span class="rx-tg">${ICON.ban()} cancelled</span>` : stack.length ? stack.map(r => `${faceHtml(faceOfRow(r), "m")}<span class="rx-ic${r.out?.spent ? " gone" : ""}">${roleIcon(r.role)}</span>`).join("") : `<span class="rx-tg">${esc(st.closed ? "closed" : "no Reactions")}</span>`}${bc ? pill(bc.cls, bc.html) : ""}<button type="button" class="rx-ib rx-fold" data-twod12="rxFold" aria-label="Unfold">${ICON.down()}</button></div>`;
  // v0.0.281 (Lucas: "just Ally T1/2/3/not used vs Target is enough, clicking opens the Action that was used"): one short row per slab
  const slabs = stack.map((r, k) => { const c = outChip(r), gone = !!r.out?.spent; return `<div class="rx-it rx-res${gone ? " gone" : ""}" data-row="${r.i}" data-actor="${esc(r.actorUuid)}" data-twod12="rxOpen" aria-label="${esc(r.itemName)}: open the Action"><span class="rx-num" style="background:${esc(r.color || "#2f6b3a")}">${k + 1}</span>${faceHtml(faceOfRow(r), "m")}${pill(c?.cls ?? "none", esc(c?.short ?? "\u2026"))}<span class="rx-vs">vs</span>${tgtFace(r, "m")}</div>`; }).join("");
  const base = `<div class="rx-it rx-base${b.never ? " gone" : ""}">${faceHtml(b.face, "m")}<span class="rx-bw">${b.never ? `<s>${baseWords(b).replace(/<\/?b>/g, "")}</s>` : baseWords(b)}</span>${bc ? pill(bc.cls, bc.html) : ""}${backBtn(b)}</div>`;
  const note = st.closed ? `<div class="rx-note">${esc(st.closed)}</div>` : "";
  return `<div class="twod12 chat rx2 rx-done" data-rx="${esc(st.id)}">${line}<div class="rx-full"><div class="rx-hd"><span class="rx-ttl">Reactions</span><span class="rx-okh">${ICON.check(12)} Resolved</span>${snapshotLayout(st) ? `<button type="button" class="rx-hb rx-replay" data-twod12="rxPan" aria-label="Show it on the map">${ICON.map()}</button>` : ""}<button type="button" class="rx-hb rx-fold" data-twod12="rxFold" aria-label="Fold">${ICON.up()}</button></div><div class="rx-stk">${slabs}${base}</div>${note}</div></div>`;
}
/** Pure: the message's HTML from its state: the live stack card, or (resolved) the one line that unfolds. */
export function rxCardHtml(st) { return st.done ? doneHtml(st) : liveHtml(st); }

/* ------------------------------------------------------------------ the creatures and their Reactions */
const actorOf = d => (d?.documentName === "Actor" ? d : d?.actor ?? null);
const tokenOf = actor => actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;
/** The creatures a moment is about: { actor, token, at (where it is measured from: a token, or a place) }. */
const party = (actor, at = null) => (actor ? { actor, token: tokenOf(actor), at: at ?? tokenOf(actor) } : null);
/** v0.0.275: a face for the message: the token's name and image, its side (the face's color), the token's uuid (the map overlay). */
export const faceOf = p => {
  if (!p?.actor && !p?.token) return null;
  const t = p.token, d = t?.document, name = cleanName(t?.name ?? p.actor?.name ?? "");
  return { name, ini: initials(name), img: d?.texture?.src ?? p.actor?.img ?? "", disp: Number(d?.disposition ?? 0), uuid: d?.uuid ?? p.actor?.uuid ?? "", actorUuid: p.actor?.uuid ?? "" };
};
const isDown = actor => !!(actor?.system?.atZero || actor?.statuses?.has?.("unconscious") || actor?.statuses?.has?.("dead"));

/** Why this creature can't use this Reaction now ("" when it can): spent, Down, no AP left. */
export async function blockedWhy(actor, item, { downOk = false } = {}) {
  const f = isFaded(actor, item);
  if (f?.faded) return f.why || "spent";
  if (isDown(actor) && !downOk) return "Down";
  { const why = reactionsOffWhy(actor); if (why) return why; }   // v0.0.314 (book, Ch. 8, Staggered (Reactions)); v0.0.749: "Staggered: they can't use a Reaction"
  { const why = useBlockedWhy(actor, { traits: item.system?.traits ?? new Set(), name: actionSlugOf(item), freq: item.system?.frequency ?? "" });   // E1: Staggered (Round) blocks a Round Reaction
    if (why) return why; }
  try {
    const C = await import("./combat.mjs"), c = game.combat?.started ? C.combatantOf(actor, game.combat) : null;
    if (c) {
      const min = Math.min(...(item.system.versions ?? []).map(v => Number(v.ap) || 0));
      if (Number.isFinite(min) && min > 0 && C.getAP(c) + C.getRAP(c) < min) return `no AP left (it costs ${min}R)`;
    }
  } catch (e) { /* no combat module (tests) */ }
  return "";
}

/**
 * v0.0.410 (pack F2; book, A Reaction's Target): pure: why a Reaction can't be used for what it sees, or "". loeTarget: Line of Effect to its target;
 * seeTarget / seeSource: how you perceive the target and the triggering creature ("clear", "obscured", "hidden", "unsensed"; null: no such creature).
 * Hidden is enough; Unsensed is not.
 */
export function reactionSightWhy({ loeTarget = true, seeTarget = "clear", seeSource = null, targetName = "the target", sourceName = "the triggering creature" } = {}) {
  if (!loeTarget) return `no Line of Effect to ${targetName}`;
  if (seeTarget === "unsensed") return `${targetName} is Unsensed to you`;
  if (seeSource === "unsensed") return `${sourceName} is Unsensed to you`;
  return "";
}
/** The token-side of reactionSightWhy (cover.mjs, senses.mjs): the reactor's token, the target's, the triggering creature's (or null). */
async function reactionSight(tk, targetTok, sourceTok) {
  try {
    if (!tk || !targetTok?.document) return "";
    const { coverBetween } = await import("./cover.mjs"), { perceive } = await import("./senses.mjs");
    const self = targetTok === tk || targetTok.id === tk.id;
    const loeTarget = self || !coverBetween(tk, targetTok)?.noLoE;
    const seeTarget = self ? "clear" : perceive(tk, targetTok, { loe: loeTarget }).level;
    const src = sourceTok?.document && sourceTok.id !== tk.id && sourceTok.id !== targetTok.id ? sourceTok : null;
    const seeSource = src ? perceive(tk, src, { loe: !coverBetween(tk, src)?.noLoE }).level : null;
    return reactionSightWhy({ loeTarget, seeTarget, seeSource, targetName: targetTok.name, sourceName: src?.name });
  } catch (e) { return ""; }   // no map (tests): nothing to check
}

/**
 * The Reactions a moment triggers. ev: { kinds, subjects: [{ actor, token, at }] (nearest first wins), source: { actor, token } | null,
 * closer: (ownerToken) => bool (an enemy that moved closer to that creature's side), only: "interrupt" | "trigger" | "" }.
 * Returns { rows: [{ actor, token, item, kind, subject, target, dist }], blocked: [the same, with why] }.
 */
/** v0.0.513 (Sneak): is the subject sneaking, and Hidden or Unsensed from Hide to this reactor? */
const sneakHidden = (sj, tk) => {
  try {
    const cb = game.combat?.combatants?.find?.(c => c.actor === sj.actor || c.tokenId === (sj.token?.document?.id ?? sj.token?.id));
    if (!cb?.getFlag?.("twod12", "sneaking")) return false;
    const st = sj.actor.getFlag?.("twod12", "hide")?.[tk.document?.id ?? tk.id];
    return st === "hidden" || st === "unsensed";
  } catch (e) { return false; }
};
/** v0.0.588. Pure: is this token a creature of the combat (its own combatant)? */
export function reactsIn(combat, tk) {
  const id = tk?.id ?? tk?.document?.id;
  return !!id && [...(combat?.combatants ?? [])].some(c => c.tokenId === id);
}
/**
 * v0.0.616 (Lucas, 2026-12-03: "Out of combat creatures shouldnt trigger reactions of creatures in combat"; book, Chapter 2, Reactions: "for a
 * creature that isn't part of it, no Reaction triggers"). Pure: is this party ({ actor, token }) a creature of the combat? Its token's combatant,
 * or (no token on the map) a combatant of its actor.
 */
export function partyIn(combat, p) {
  if (!p) return false;
  if (p.token && reactsIn(combat, p.token)) return true;
  const list = [...(combat?.combatants ?? [])];
  if (p.token && (p.token.id ?? p.token.document?.id)) return false;
  return !!p.actor && list.some(c => c.actor === p.actor || (c.actorId && c.actorId === p.actor.id));
}
/** v0.0.616. Pure: the event's subjects that are in the combat, or null when its source or every subject is outside it (no Reaction at all). */
export function eventSubjectsIn(combat, ev) {
  if (ev?.source && !partyIn(combat, ev.source)) return null;
  const all = (ev?.subjects ?? []).filter(Boolean);
  const kept = all.filter(sj => partyIn(combat, sj));
  return all.length && !kept.length ? null : kept;
}
export async function collectReactions(ev) {
  const rows = [], blocked = [];
  // v0.0.588 (Lucas, playtest 19: "Make it so out of combat creatures dont trigger reactions", then "both"): no Reactions without a started combat,
  // and only from creatures in it (reactsIn)
  const combat = globalThis.game?.combat ?? null;
  if (!combat?.started) return { rows, blocked };
  const inSubjects = eventSubjectsIn(combat, ev);
  if (!inSubjects) return { rows, blocked };
  ev = { ...ev, subjects: inSubjects };
  for (const tk of globalThis.canvas?.tokens?.placeables ?? []) {
    const actor = tk.actor;
    if (!actor) continue;
    if (!reactsIn(combat, tk)) continue;
    // v0.0.535: a moment about the owner going Down (selfDowned: Dying Flare) is offered to a creature that is Down, and only that one
    const downNow = isDown(actor) || tk.combatant?.isDefeated || tk.combatant?.defeated;
    if (downNow && !ev.kinds.some(k => MOMENTS[k]?.downOk)) continue;   // v0.0.493: defeated/down tokens never trigger Reactions; v0.0.343: a token the GM hid on the map reacts too
    if (ev.source?.actor && actor.uuid === ev.source.actor.uuid) continue;   // never a Reaction to your own Strike or move
    for (const item of actor.itemTypes?.action ?? []) {
      const k = item.system?.moment, def = MOMENTS[k];
      if (!def || !(item.system.reaction || item.system.reactionUse) || !ev.kinds.includes(k)) continue;   // v0.0.633: or its cheapest Version as a Reaction (Judge 0R)
      if (downNow && !def.downOk) continue;
      const kind = item.system.reactionKind === "interrupt" ? "interrupt" : "trigger";
      if (ev.only && kind !== ev.only) continue;
      if (ev.filter && !ev.filter.has(`${actor.uuid}|${item.id}`)) continue;
      if (def.closer && ev.closer && !ev.closer(tk)) continue;
      if (def.away && ev.away && !ev.away(tk)) continue;
      // the Bestiary's rebuild (2026-11-25): the pool that took damage, the owner's state after it, the subject's Tag (settings on the Reaction)
      const P = item.system.momentPool, S = item.system.momentState, T = String(item.system.momentTag ?? "").trim();
      if (P && !((Number(ev.pools?.[P]) || 0) > 0)) continue;
      // v0.0.683 (E6), v0.0.719 (Take the Opening): a moment that asks that the damage made its subject Bloodied/Strained, or was a Tier 3 Strike
      if (def.became) { if (!becameState(ev.before, ev.state, S) && !(Number(ev.tier) >= 3)) continue; }
      else if (S && !(ev.state ? ev.state[S] : actor.system?.[S])) continue;
      if (T && def.tag) { const { hasTag } = await import("./config.mjs"); if (!(ev.subjects ?? []).some(sj => hasTag(sj?.actor, T))) continue; }
      if (def.use && !freqOk(item.system.momentFreq, ev.freq)) continue;
      if (!traitsOk(item.system.momentTraits, ev.traits)) continue;   // v0.0.729 (Stone Blood: "A [Melee, Strike] Action damages you")   // v0.0.684 (E7): a Round or Encounter Action only (Heckle)
      if (def.adjacent && ev.adjacent && !ev.adjacent(tk)) continue;   // v0.0.411: entered a square adjacent to this creature   // v0.0.409: moved away from this creature
      // v0.0.339 (the review of the Mithril cards, section 2): a Reaction an effect with an Aura brings (Beacon's Step) reaches as far as that Aura
      const auraOf = await (async () => {
        const e = item.getFlag?.("twod12", "inlineOf") ? actor.effects?.get?.(item.getFlag("twod12", "inlineOf")) : null;
        if (!e) return 0;
        const { effectRules } = await import("./rulequery.mjs");
        const ar = effectRules(e).find(r => r.ruleType === "aura");
        if (!ar) return 0;
        const n = Number(ar.size);
        if (Number.isFinite(n) && n > 0) return Math.trunc(n);
        const { numberOf } = await import("./rulequery.mjs");
        return Math.max(0, numberOf(ar.size || "0", { actor, origin: actor }));
      })();
      const range = auraOf || Number(item.system.momentRange) || 0;
      // v0.0.303 (Lucas; book, Opportunity Attack): "a creature you threaten": within your threat (your melee weapon's Range, not the adjacent squares of a Long one)
      const thr = item.system.momentThreat ? threatProfile(actor) : null;
      if (thr && thr.max <= 0) continue;
      let hit = null;
      let marked = null;
      if (def.mark) { try { marked = (await import("./mark.mjs")).markOf(actor, def.mark)?.uuid ?? ""; } catch (e) { marked = ""; } if (!marked) continue; }
      for (const sj of ev.subjects ?? []) {
        if (!sj?.actor) continue;
        if (marked !== null && ![sj.token?.document?.uuid, sj.token?.uuid, sj.actor?.uuid].includes(marked)) continue;   // pack TALENTS-PT: only the creature it marked
        const isSelf = sj.actor.uuid === actor.uuid;
        if (!sideOk(def.who, tk.document?.disposition, sj.token?.document?.disposition ?? sj.disposition, isSelf, item.system.momentSelf)) continue;
        // v0.0.513 (the Hide package; book, Sneak): a Sneak's movement triggers no Reaction from a creature it is Hidden (or Unsensed) to from Hide
        if (def.move && !isSelf && sneakHidden(sj, tk)) continue;
        const where = (def.move && ev.at?.[k]) || sj.at || sj.token;
        // v0.0.277 (Lucas: a movement's Reaction sometimes wasn't offered): a movement is measured on every square of its path (an array)
        const dist = isSelf ? 0 : Array.isArray(where) ? Math.min(Infinity, ...where.map(w => tokenDistance(tk, w))) : where ? tokenDistance(tk, where) : Infinity;
        if (range && dist > range) continue;
        if (thr) { const ds = isSelf ? [] : (Array.isArray(where) ? where : where ? [where] : []).map(w => tokenDistance(tk, w)).filter(d => d >= thr.min && d <= thr.max); if (!ds.length) continue; }
        if (!hit || dist < hit.dist) hit = { sj, dist };
      }
      if (!hit) continue;
      // v0.0.426 (the audit; book, Shield of Faith, Bulwark of Faith: "An enemy's [Strike] Action would damage the target"): not an ally's Strike
      if (k === "strikeDamage" && ev.source?.actor && !sideOk("enemy", tk.document?.disposition, ev.source.token?.document?.disposition ?? ev.source.disposition, false)) continue;
      // v0.0.683 (E6, Take the Opening: "An ally's [Strike] Action"): the source must be on that side of the owner (never the owner: skipped above)
      if (def.sourceSide && !(ev.source?.actor && sideOk(def.sourceSide, tk.document?.disposition, ev.source.token?.document?.disposition ?? ev.source.disposition, false))) continue;
      // v0.0.535 (Shield of Faith: "The creature you Judged would damage the target"): the triggering creature must be the one this creature marked
      const MK = String(item.system.momentMarked ?? "").trim();
      if (MK) {
        const trigC = def.move || def.who === "enemy" && !ev.source?.actor ? hit.sj : ev.source;
        let m = ""; try { m = (await import("./mark.mjs")).markOf(actor, MK)?.uuid ?? ""; } catch (e) { m = ""; }
        if (!m || !trigC || ![trigC.token?.document?.uuid, trigC.token?.uuid, trigC.actor?.uuid].includes(m)) continue;
      }
      const target = item.system.momentTarget === "source" && ev.source?.actor ? ev.source : hit.sj;
      const sq = squaresOf(item.system.distance);   // a Distance in squares limits how far the target can be (Rebuke: 5 sq.)
      // v0.0.426 (the audit: Rebuke wasn't offered when the enemy ended its move more than 3 squares away): a movement's target is measured on the
      // squares the movement used (hit.dist), not where it stopped
      const tDist = def.move && target === hit.sj ? hit.dist : (target.token ? tokenDistance(tk, target.token) : 0);
      if (sq && target.token && target.token !== tk && tDist > sq && item.system.momentTarget !== "pick") continue;   // v0.0.633: a creature picked later
      const row = { actor, token: tk, item, kind, moment: k, subject: hit.sj, target, dist: hit.dist, role: roleOf(item, def) };
      // v0.0.498 (Pass 3): Feint Critical blocks the target from using Reactions against the feinter until end of feinter's turn
      // v0.0.520 (the cleanup audit, B2-019; book, Feint's Critical): only a Reaction for which the feinter is the triggering creature (the mover of a
      // movement, the source of a Strike or a damage)
      const trig = def.move || !ev.source?.actor ? hit.sj?.actor : ev.source.actor;
      const feintBy = trig?.uuid && reactionsOffVs(actor, trig.uuid) ? trig : null;
      // v0.0.734 (the Effects audit): an enemy whose Effect makes it trigger no Reactions (Light Step: its movement; Never the Same Way Twice: its
      // Actions); a turn ending is no Action. The row is blocked with the reason, as Feint's
      const trigSide = def.move || !ev.source?.actor ? hit.sj : ev.source;
      const quiet = !def.turnEnd && trig?.uuid && trig.uuid !== actor.uuid && sideOk("enemy", tk.document?.disposition, trigSide?.token?.document?.disposition ?? trigSide?.disposition, false) ? quietBy(trig, !!def.move) : null;
      // v0.0.410 (book, A Reaction's Target): Line of Effect to the target, and the target and the triggering creature perceived (Hidden is enough)
      const why = (feintBy ? `Feinted: no Reactions vs. ${cleanName(feintBy.name)}` : "") || (quiet ? `${cleanName(quiet.name)}: triggers no Reactions` : "") || (await reactionSight(tk, item.system.momentTarget === "pick" ? null : (target.token ?? null), def.downOk ? null : (ev.source?.token ?? null))) || await blockedWhy(actor, item, { downOk: !!def.downOk });
      // v0.0.684 (E7, Heckle's "One creature that can hear you"): the Reaction's target must hear its user (senses.mjs hears: its Hearing range, not
      // Deaf, no thick wall); a setting of the Reaction (momentHears), never its name
      let deafWhy = "";
      if (!why && item.system.momentHears && target.token && target.token !== tk) { try { if (!(await import("./senses.mjs")).hears(target.token, tk)) deafWhy = `${cleanName(target.token.name)} can't hear you`; } catch (e) { deafWhy = ""; } }
      if (why || deafWhy) blocked.push({ ...row, why: why || deafWhy }); else rows.push(row);
    }
  }
  rows.sort((x, y) => (kindRank(x) - kindRank(y)) || (x.dist - y.dist));
  return { rows, blocked };
}

/* ------------------------------------------------------------------ v0.0.770 (stage 7): a Reaction's trigger, read with the facts */
/**
 * Pure: how far a Reaction's Distance line reaches, as for any Action (stage7-proposal.md section 3): a number of squares, Reach (the creature's),
 * Weapon (for a [Melee] Action its threat: threatProfile's { min, max }). null: no limit here ("", self, a ranged Weapon: its range is read when used).
 */
export function distanceReach(item, actor, { threat = threatProfile } = {}) {
  const d = String(item?.system?.distance ?? "").trim().toLowerCase();
  const n = d.match(/^(\d+)/);
  if (n) return { min: 0, max: Number(n[1]) };
  if (d === "reach") return { min: 0, max: Math.max(1, Number(actor?.system?.reach) || 1) };
  const tr = item?.system?.traits, melee = !!(tr?.has?.("melee") || (Array.isArray(tr) && tr.includes("melee")));
  if (d === "weapon" && melee) { const t = threat(actor); return t ? { min: Number(t.min) || 0, max: Number(t.max) || 0 } : null; }
  return null;
}
/** Pure: a creature's side as seen from the reactor (dispositions): "ally", "enemy" or null (itself, a neutral one). */
export const sideOf = (myDisp, theirDisp, same = false) => { if (same) return null; const o = Number(myDisp ?? 0), s = Number(theirDisp ?? 0); return o && s ? (o === s ? "ally" : o * s < 0 ? "enemy" : null) : null; };
const dispOf = p => Number(p?.token?.document?.disposition ?? p?.token?.disposition ?? p?.disposition ?? 0);
/** The squares to measure a party from (a token, a place, or a movement's squares). */
const placesOf = p => { const w = p?.at ?? p?.token; return Array.isArray(w) ? w : w ? [w] : []; };
/**
 * v0.0.770 (the Effect redesign, stage 7): the Reactions a moment triggers, each Action's `trigger` ({ moment, when }) read over the moment's facts
 * (rulequery.mjs momentFacts, triggerTest), seen by each creature of the combat. ev: { moment, point ("interrupt" | "trigger" | "any"), user (who
 * does it), targets (each creature it is done to), source { traits, direct, tier }, action { traits, frequency, reaction, name }, damage { pools },
 * onlyBecomes (the damage once Guard is counted: only the Reactions that ask what it makes of the creature), filter }; several moments at once:
 * ev.events. A party: { actor, token, at (a token, a place, a movement's squares), becomes, marks, tier }. What stays code (spec section 5): the
 * Distance line, Line of Effect, perceiving the target and the triggering creature, a Sneak's Hide, who may react at all.
 * Returns { rows, blocked, misses } (misses: each watching Reaction left out, with the first term that failed: the console line).
 */
export async function collectTriggered(ev) {
  const rows = [], blocked = [], misses = [];
  const combat = globalThis.game?.combat ?? null;
  if (!combat?.started) return { rows, blocked, misses };
  const events = Array.isArray(ev.events) ? ev.events.map(e => ({ ...ev, ...e, events: undefined })) : [ev];
  const RQ = await import("./rulequery.mjs"), FC = await import("./facts.mjs");
  let SN = null; try { SN = await import("./senses.mjs"); } catch (e) { SN = null; }
  for (const e0 of events) {
    const inUse = (e0.user ? partyIn(combat, e0.user) : true) && (!(e0.targets ?? []).length || (e0.targets ?? []).some(t => partyIn(combat, t)));
    if (!inUse) continue;
    const e = { ...e0, targets: (e0.targets ?? []).filter(t => t?.actor && partyIn(combat, t)) };
    for (const tk of globalThis.canvas?.tokens?.placeables ?? []) {
      const actor = tk.actor;
      if (!actor || !reactsIn(combat, tk)) continue;
      if (isDown(actor) || tk.combatant?.isDefeated || tk.combatant?.defeated) continue;   // a Down creature can't use a Reaction (book, Chapter 2, Your own fall)
      if (e.user?.actor && actor.uuid === e.user.actor.uuid) continue;   // a Reaction answers what another creature does (book, Chapter 2, Reactions)
      for (const item of actor.itemTypes?.action ?? []) {
        const tr = item.system?.trigger;
        if (!tr || typeof tr !== "object" || tr.moment !== e.moment || !(item.system.reaction || item.system.reactionUse)) continue;
        const kind = item.system.reactionKind === "interrupt" ? "interrupt" : "trigger";
        if (e.point && e.point !== "any" && kind !== e.point) continue;
        if (e.filter && !e.filter.has(`${actor.uuid}|${item.id}`)) continue;
        const when = Array.isArray(tr.when) ? tr.when : [];
        if (e.onlyBecomes && !FC.whenNames(when, "target:becomes")) continue;
        const me = tk.document?.disposition;
        const dist = p => (p?.actor?.uuid === actor.uuid ? 0 : Math.min(Infinity, ...placesOf(p).map(w => tokenDistance(tk, w))));
        const party = p => (p?.actor ? { ...p, side: sideOf(me, dispOf(p), p.actor.uuid === actor.uuid), distance: Number.isFinite(dist(p)) ? dist(p) : null } : null);
        const user = party(e.user), targets = e.targets.map(party).filter(Boolean).sort((x, y) => (x.distance ?? 99) - (y.distance ?? 99));
        const userTok = e.user?.token ?? null;
        const rel = { "user:hears:self": () => (userTok && SN?.hears ? !!SN.hears(userTok, tk) : null) };
        const mf = RQ.momentFacts(e.moment, { self: actor, user, targets, action: e.action, source: e.source, damage: e.damage, applied: e.applied, rel, formula: raw => RQ.numberOf(raw, { actor }) });
        const hurt = t => ({ "self:damaged:target": () => { const h = t.actor?.getFlag?.("twod12", "hurtBy"); return !!h && (h.by ?? []).includes(actor.uuid); } });
        const res = RQ.triggerTest(when, mf, { rel: hurt });
        if (res.answer !== "holds") { misses.push({ actor, item, why: res.miss?.words ?? res.answer }); continue; }
        const self = { actor, token: tk, at: tk, side: null, distance: 0 };
        const held = res.target ? (res.target.party ?? (res.target.uuid === actor.uuid ? self : null)) : null;
        const to = item.system.reactsTo ?? "user";
        // pick (Judge) and group (Rooted Line) are aimed when used (runHere); the row shows the creature its trigger held for
        const target = to === "target" ? held : to === "user" ? (user ?? null) : to === "self" ? self : (held ?? user ?? self);
        if (!target?.actor) { misses.push({ actor, item, why: `no creature to use it on (${to})` }); continue; }
        // v0.0.513 (book, Sneak): a Sneak's movement triggers no Reaction from a creature it is Hidden (or Unsensed) to from Hide
        if ((e.moment === "movement" || e.moment === "entering") && e.user && sneakHidden(e.user, tk)) continue;
        // the Distance line, read as for any Action (the creature it is used on)
        const reach = to === "user" || to === "target" ? distanceReach(item, actor) : null;
        const tDist = target.actor.uuid === actor.uuid ? 0 : (to === "user" && user ? user.distance : dist(target));
        if (reach && !(tDist <= reach.max && tDist >= reach.min)) { misses.push({ actor, item, why: `${cleanName(target.token?.name ?? target.actor.name)} is farther than its Distance` }); continue; }
        const row = { actor, token: tk, item, kind, moment: e.moment, subject: held ?? user ?? target, target, dist: held?.distance ?? user?.distance ?? 0, fall: e.moment === "stateChange" || FC.whenNames(when, "target:becomes"),
          role: item.system?.traits?.has?.("strike") || target.side === "enemy" ? "attack" : target.side === "ally" ? "protect" : "other" };
        // Feint's Critical, and an enemy that triggers no Reactions (Light Step: its movement; Never the Same Way Twice: its Actions): the row is blocked with why
        const trig = e.user?.actor ?? null;
        const feintBy = trig?.uuid && reactionsOffVs(actor, trig.uuid) ? trig : null;
        const quiet = e.moment !== "turnEnd" && trig?.uuid && user?.side === "enemy" ? quietBy(trig, e.moment === "movement" || e.moment === "entering") : null;
        // book, A Reaction's Target: Line of Effect to its target; the target and the triggering creature perceived (Q5: not another creature its trigger names)
        const why = (feintBy ? `Feinted: no Reactions vs. ${cleanName(feintBy.name)}` : "") || (quiet ? `${cleanName(quiet.name)}: triggers no Reactions` : "")
          || (await reactionSight(tk, to === "pick" || to === "group" ? null : (target.token ?? null), userTok)) || await blockedWhy(actor, item);
        if (why) blocked.push({ ...row, why }); else rows.push(row);
      }
    }
  }
  rows.sort((x, y) => (kindRank(x) - kindRank(y)) || (x.dist - y.dist));
  return { rows, blocked, misses };
}

/* ------------------------------------------------------------------ the message and the stack (the client that holds the moment) */
const live = new Map();   // moment id -> { st, msg, resolve, timer }
const finished = new Map();   // v0.0.275: moment id -> { st, msg } once resolved (the damage that lands afterwards is written into it)
const pendingRuns = new Map();
export const timerMinutes = () => {
  try { if (!game.settings.get(F, "reactionTimerOn")) return 0; return Math.max(1, Number(game.settings.get(F, "reactionTimer")) || 1); } catch (e) { return 1; }
};
export function registerReactionSettings() {
  game.settings.register(F, "reactionTimerOn", { name: "Auto-skip unanswered Reactions", hint: "On: a Reaction nobody answers is skipped when the time runs out. Off: it waits for an answer or the GM.", scope: "world", config: true, type: Boolean, default: false });
  game.settings.register(F, "reactionTimer", { name: "Auto-skip delay (minutes)", hint: "Anyone can pause the clock on the card.", scope: "world", config: true, type: Number, default: 1, range: { min: 1, max: 60, step: 1 } });
  // v0.0.347 (Lucas, playtest 4): the "No Reactions" line: on or off, and how long it stays (0: it stays)
  game.settings.register(F, "rxNobodyLine", { name: "Show \"No Reactions\" notice in chat", hint: "A chat line when nobody could react (no AP, or the Reaction spent).", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "rxNobodySeconds", { name: "\"No Reactions\" notice duration (seconds)", hint: "0: it stays.", scope: "world", config: true, type: Number, default: 5 });
  try { O.registerOverlaySetting(); } catch (e) { console.warn("twod12 | Reaction overlay", e); }   // v0.0.275: "Reaction map overlay" (client)
}

/** v0.0.347: pure: the short reason ("no AP left (it costs 1R)" -> "no AP"). */
export const shortWhy = w => String(w ?? "").replace(/^no AP left.*$/i, "no AP").replace(/\s*\([^()]*\)\s*$/, "");
/** v0.0.347: pure: "No Reactions: <b>Sylwen</b>'s [Overwatch]: no AP" (several joined by ";"). */
export const nobodyLine = blocked => `No Reactions: ${blocked.map(b => `<b>${esc(cleanName(b.actor.name))}</b>'s [${esc(b.item.name)}]: ${esc(shortWhy(b.why))}`).join("; ")}`;
/**
 * The note when Reactions watch the moment but none can answer. v0.0.347 (Lucas, playtest 4): condensed, for everyone, a setting to turn it
 * off, and it deletes itself after a few seconds (a setting; 0: it stays). It was a long line whispered to the GM and the owners.
 */
async function postNobody(plain, blocked) {
  let on = true, secs = 5;
  try { on = game.settings.get(F, "rxNobodyLine") !== false; secs = Math.max(0, Number(game.settings.get(F, "rxNobodySeconds")) || 0); } catch (e) { /* defaults */ }
  if (!on || !blocked.length) return;
  const m = await ChatMessage.create({ content: sysLine("fa-hourglass-end", nobodyLine(blocked), "rxnote") });
  if (m && secs > 0) setTimeout(() => { try { if (game.messages.get(m.id)) m.delete(); } catch (e) { /* gone */ } }, secs * 1000);
}

/**
 * A moment comes: the message with its rows (or the note), and, once every row is answered or skipped, the stack resolved.
 * ev.base: the triggering Action's slab ({ kind: "strike" | "damage" | "down" | "landed" | "against" | "move" | "stand", label, face, target, held, dealt, squares, path, start }).
 * Resolves to { id, used: [{ moment, actorUuid, itemId, ok }], never } when the stack is done (an Interrupt's caller waits for it; a Trigger's doesn't).
 */
export async function openMoment(ev) {
  if (!globalThis.canvas?.ready || !globalThis.game?.users) return { used: [] };
  // v0.0.638 (Lucas, 2026-12-03, idea A: "one stack per event"): the moments one event opens (a creature goes Down: its own Dying Flare, the allies'
  // and enemies' "goes Down" Triggers, Judge's 0R on the fallen mark) share ev.key: the later ones join the live stack instead of opening their own
  let release = null;
  if (ev.key) {
    const prev = opening.get(ev.key);
    const mine = new Promise(r => { release = r; });
    opening.set(ev.key, (prev ?? Promise.resolve()).then(() => mine));
    if (prev) await prev;
  }
  try {
    const { rows, blocked } = await collectReactions(ev);
    if (!rows.length) { if (blocked.length) await postNobody(ev.plain ?? ev.lead, blocked); return { used: [] }; }
    const into = ev.key ? [...live.values()].find(L => L.st.key === ev.key && !L.st.done && !L.st.resolving) : null;
    if (into) return joinMoment(into, ev, rows);
    const minutes = timerMinutes(), id = foundry.utils.randomID();
    // v0.0.638 (idea A: an Interrupt goes on top of the Reaction it answers): a moment brought by a Reaction that is resolving is that row's child
    const srcU = ev.source?.actor?.uuid ?? "";
    const here = srcU ? [...live.values()].map(L => ({ st: L.st, r: L.st.rows.find(x => x.result === "run" && x.actorUuid === srcU) })).find(x => x.r) : null;
    const parent = here ? { id: here.st.id, row: here.r.i, host: here.st.host } : srcU ? runningRowOf(srcU) : null;
    const st = {
      v: 2, id, host: game.user.id, hold: !!ev.hold, lead: ev.lead, done: false, resolving: false, ready: false, paused: false, key: ev.key ?? "",
      parent: parent && parent.id !== id ? parent : null,
      base: { ...(ev.base ?? {}), back: ev.back ?? null }, deadline: minutes ? Date.now() + minutes * 60000 : 0,
      rows: rows.map((r, i) => rowState(r, i, ev))
    };
    const msg = await ChatMessage.create({ content: rxCardHtml(st), flags: { [F]: { rx: st } } });
    try {
      const { calloutFromDoc, emitTriggerCallout } = await import("./triggerfx.mjs");
      for (const r of rows.slice(0, 3)) {
        const reactUuid = r.actor?.uuid ?? "";
        const doc = r.item ?? { name: r.name, img: r.img, type: "action", system: { description: "" } };
        const p = calloutFromDoc(doc, {
          kind: "rx",
          kicker: `${r.actor?.name ?? "Creature"} · Reaction`,
          actorUuid: reactUuid,
          targetUuid: srcU,
          tether: reactUuid && srcU && reactUuid !== srcU ? [reactUuid, srcU] : null
        });
        if (p) emitTriggerCallout(p);
      }
    } catch (e) { /* no fx */ }
    if (st.parent) tellParent(st, "open");
    return await new Promise(resolve => {
      const L = { st, msg, resolve, timer: null };
      live.set(id, L);
      arm(L);
      if (release) { release(); release = null; }
    });
  } finally { if (release) release(); }
}
const opening = new Map();   // v0.0.638: event key -> the promise the next moment of that event waits on (two moments opened at once join)
/** v0.0.638: pure: a creature's place in the combat's turns (999 when it has none). */
export function turnIndex(turns, tokenUuid, actorUuid) {
  const k = (turns ?? []).findIndex(c => (tokenUuid && (c?.token?.uuid === tokenUuid || c?.tokenUuid === tokenUuid)) || (!!actorUuid && c?.actor?.uuid === actorUuid));
  return k < 0 ? 999 : k;
}
/** A row of the stack from a Reaction found by collectReactions. */
function rowState(r, i, ev) {
  const f = faceOf({ actor: r.actor, token: r.token }) ?? {}, tf = faceOf(r.target) ?? {};
  return {
    i, moment: r.moment, actorUuid: r.actor.uuid, name: f.name ?? r.actor.name, img: f.img ?? "", ini: f.ini ?? initials(r.actor.name), disp: f.disp ?? 0, tokenUuid: f.uuid ?? "",
    itemId: r.item.id, itemName: r.item.name, trigger: String(r.item.system.trigger ?? ""), kind: r.kind, role: r.role ?? "other", lands: r.item.system.momentSplit === "lands",
    ap: Math.min(...(r.item.system.versions ?? [{ ap: 0 }]).map(v => Number(v.ap) || 0)),
    sourceUuid: ev.source?.token?.document?.uuid ?? ev.source?.actor?.uuid ?? "",   // v0.0.409: the triggering creature (Shield of Faith's Provoked)
    targetUuid: r.target.token?.document?.uuid ?? r.target.actor.uuid, targetActorUuid: r.target.actor?.uuid ?? "", targetName: cleanName(r.target.token?.name ?? r.target.actor.name), targetImg: tf.img ?? "", targetDisp: tf.disp ?? 0,
    turn: turnIndex(globalThis.game?.combat?.turns, f.uuid ?? r.token?.document?.uuid, r.actor.uuid),   // v0.0.638: the turn order
    heldTargets: ev.heldTargets ?? [],   // v0.0.684 (E7): the held Action's targets ({ uuid, actorUuid, name }), for the Reaction's vs:held chip
    answerer: answererFor(r.actor)?.id ?? game.user.id, state: "wait", order: 0, result: "", color: "", out: null
  };
}
/** v0.0.638: a later moment of the same event joins the live stack: its rows are added (waiting), the stack waits for them, and its caller
 *  gets the stack's result when the whole stack resolves. */
function joinMoment(L, ev, rows) {
  const st = L.st, n = st.rows.length;
  for (const [k, r] of rows.entries()) st.rows.push(rowState(r, n + k, ev));
  st.ready = false;
  if (ev.base?.keepDown) st.base.keepDown = true;
  const before = L.resolve;
  return new Promise(resolve => {
    L.resolve = res => { before(res); resolve(res); };
    redraw(L);
  });
}
/** v0.0.638: tell the stack a child moment (an Interrupt on a resolving Reaction) opened or resolved: the parent's row waits for it and keeps its lines. */
function tellParent(st, op) {
  const p = st.parent;
  if (!p?.id) return;
  const kid = { id: st.id, op, rows: op === "done" ? stackOrder(st.rows).map(r => ({ name: r.name, itemName: r.itemName, kind: r.kind, result: r.result, out: r.out ?? null })) : [] };
  if (p.host === game.user.id || !p.host) return noteKid(p.id, p.row, kid);
  if (game.users.get(p.host)?.active) game.socket.emit(SOCKET, { type: "rxKid", userId: p.host, id: p.id, row: p.row, kid });
}
/** On the stack's host: a child moment opened (its row waits) or resolved (its lines go under the row for the record). */
function noteKid(id, row, kid) {
  const L = live.get(id) ?? finished.get(id);
  const r = L?.st?.rows?.find(x => x.i === row);
  if (!r) return;
  if (kid.op === "landed") { r.landed = true; if (live.has(id)) L.kidWake?.(); return; }   // v0.0.638: its damage landed
  r.kidsOpen = (r.kidsOpen ?? []).filter(x => x !== kid.id);
  if (kid.op === "open") r.kidsOpen.push(kid.id);
  else if (kid.rows?.length) r.kids = [...(r.kids ?? []), ...kid.rows];
  if (live.has(id)) { redraw(L); L.kidWake?.(); }
  else if (finished.has(id) && L.msg?.update) rewrite(L);
}
async function redraw(L) {
  try { await L.msg.update({ content: rxCardHtml(L.st), [`flags.${F}.rx`]: L.st }); } catch (e) { console.warn("twod12 | Reactions message", e); }
}
/** On the holding client: an answer (Use / Pass), the GM's Skip all others, the order (the GM's drag), the clock, Resolve, or the timer. */
export async function hostAnswer(id, i, choice, fromId, extra = {}) {
  const L = live.get(id);
  // v0.0.638 (idea A, default 5): while it resolves, the GM's Skip passes the row being resolved (it stops waiting on it and its Interrupts)
  if (L && L.st.resolving && choice === "skipRun" && game.users?.get?.(fromId)?.isGM) { L.skipRun?.(); return; }
  if (!L || L.st.done || L.st.resolving) return;
  const st = L.st, from = game.users?.get?.(fromId);
  if (choice === "cancel" || choice === "deleted") { if (choice === "cancel" ? !from?.isGM : fromId !== game.user.id) return; return cancelMoment(L, choice === "deleted"); }
  if (choice === "timeout") skipAll(st.rows);
  else if (choice === "skipAll") { if (!from?.isGM) return; skipOthers(st.rows); }
  else if (choice === "pause") {   // v0.0.273: the GM or anyone who answers a row here
    if (!mayManage(st, from)) return;
    if (st.paused) { st.paused = false; st.deadline = Date.now() + Math.max(1000, st.left ?? 0); arm(L); } else if (st.deadline) { st.paused = true; st.left = Math.max(0, st.deadline - Date.now()); if (L.timer) clearTimeout(L.timer); L.timer = null; }
    return redraw(L);
  } else if (["up", "down", "order", "resolve"].includes(choice)) {
    // v0.0.275 (Lucas): the reactors decide the order (opposed: the GM decides); the GM drags the slabs and clicks Resolve
    if (!from?.isGM) return;
    if (choice === "order") { if (setStackOrder(st.rows, extra.ids)) await redraw(L); return; }
    if (choice !== "resolve") { if (moveInStack(st.rows, i, choice)) await redraw(L); return; }
    if (!allAnswered(st.rows)) return;
  } else {
    const r = st.rows[i];
    if (!r) return;
    const mayAnswer = fromId === r.answerer || !!from?.isGM;   // its owner; v0.0.274 (Lucas): the GM can answer any row
    if (!mayAnswer || !answerGroup(st.rows, i, choice)) return;   // v0.0.275: once per triggering Action: one Use answers the creature's group
  }
  if (!allAnswered(st.rows)) return redraw(L);
  // v0.0.273 (Lucas): with two Reactions or more on the stack, it waits for Resolve (the order can be changed first; the timer resolves it too)
  // v0.0.638 (idea A, default 8): the timer only skips the rows not answered: it never resolves two Reactions or more without Resolve
  if (stackOrder(st.rows).length > 1 && !st.ready && choice !== "resolve") { st.ready = true; if (L.timer) clearTimeout(L.timer); L.timer = null; return redraw(L); }
  if (L.timer) clearTimeout(L.timer);
  await resolveStack(L);
}
/**
 * v0.0.282 (Lucas): the whole moment is called off (the GM's Cancel, or its message deleted: it went on resolving when the timer ran out):
 * nothing resolves, the triggering Action goes on as if nobody reacted (a held damage lands as it was). The message says so (unless deleted).
 */
async function cancelMoment(L, deleted = false) {
  const st = L.st;
  if (L.timer) clearTimeout(L.timer);
  L.timer = null;
  skipAll(st.rows);
  st.done = true; st.cancelled = true; st.resolving = false; st.closed = "Cancelled by the GM.";
  live.delete(st.id);
  try { O.dropOverlay(st.id); } catch (e) { /* no canvas */ }
  try { dropStackMoment(st.id); } catch (e) { /* no DOM */ }
  if (!deleted) await redraw(L);
  if (st.parent) tellParent(st, "done");
  L.resolve({ id: "", used: [], cancelled: true });
}
function arm(L) {
  if (L.timer) clearTimeout(L.timer);
  L.timer = L.st.deadline && !L.st.paused ? setTimeout(() => hostAnswer(L.st.id, -1, "timeout", game.user.id), Math.max(0, L.st.deadline - Date.now())) : null;
}
const docSync = uuid => { if (!uuid) return null; try { return fromUuidSync(uuid); } catch (e) { return null; } };
/** v0.0.275: the triggering creature dropped (the book: an invalid target; the others still lose the AP). */
const sourceDown = st => { const u = st.base?.face?.actorUuid; return !!u && isDown(actorOf(docSync(u))); };
/** v0.0.638 (Lucas, 2026-12-03, idea A, default 10): pure: is this row spent because the triggering creature dropped (or its held damage never
 *  lands)? Only a Reaction aimed at the triggering creature of an Action that creature is still making (a Strike or a damage held, a movement,
 *  a Strike made); never one about a creature that went Down (selfDowned, markedDown, a landed damage, a turn's end). */
/** v0.0.640 (Lucas, 2026-12-03: "The killing blow should land anyway. Exception of the rule so it should be noted down in the Dying Flare"): pure:
 *  a Reaction used whose Damage setting is "lands" (momentSplit "lands": Dying Flare) lets the held damage land even if the triggering creature
 *  went Down before it (the book's "if it still can" does not stop it). */
export const landsAnyway = st => (st?.rows ?? []).some(r => r.state === "use" && r.lands);
export const STILL_MAKING = ["strike", "damage", "down", "move", "stand", "against"];
export function spentByDrop(st, r, srcDown) {
  const b = st?.base ?? {};
  if (!r || b.keepDown || ["selfDown", "selfDowned", "markedDown"].includes(r.moment) || !STILL_MAKING.includes(b.kind)) return false;
  const src = b.face?.actorUuid;
  if (!src) return false;
  const aimed = r.targetActorUuid ? r.targetActorUuid === src : [b.face?.uuid, src].includes(r.targetUuid);
  return aimed && (!!b.never || !!srcDown);
}
/** v0.0.275: where the tokens stand when it resolves (the resolved message's snapshot). */
function freezePositions(st) {
  const pos = {}, put = uuid => { const d = docSync(uuid), t = d?.object ?? actorOf(d)?.getActiveTokens?.()[0]; if (t?.center) pos[uuid] = { x: Math.round(t.center.x), y: Math.round(t.center.y) }; };
  for (const r of st.rows) if (r.state === "use") { put(r.tokenUuid); put(r.targetUuid); }
  put(st.base?.face?.uuid); put(st.base?.target?.uuid);
  const s = st.base?.start, gs = globalThis.canvas?.grid?.size ?? 100;
  if (s) { pos.start = { x: Math.round(s.x + (s.w ?? 1) * gs / 2), y: Math.round(s.y + (s.h ?? 1) * gs / 2) }; st.base.startUuid = "start"; }
  st.snap = { pos: Object.entries(pos).map(([u, p]) => ({ u, x: p.x, y: p.y })), gs, scene: globalThis.canvas?.scene?.id ?? "" };
}
/** Every row answered: the used ones resolve last in, first out, each on its owner's client, then the moment's caller goes on. */
async function resolveStack(L) {
  const st = L.st, used = [];
  st.resolving = true;
  const order = stackOrder(st.rows);
  for (const r of order) {
    const who = game.users.get(r.answerer)?.active ? r.answerer : (answererFor(fromUuidSync(r.actorUuid))?.id ?? game.user.id);
    // v0.0.428 (the audit: a Snap Shot rolled before Move back was Doomed by the mover itself): "would enter a square adjacent to you" is answered
    // before the mover enters, so the mover doesn't Engage the reactor for that roll
    const data = { actorUuid: r.actorUuid, itemId: r.itemId, targetUuid: r.targetUuid, targetName: r.targetName, sourceUuid: r.sourceUuid ?? "", notEngagedBy: r.moment === "enemyAdjacent" ? r.targetUuid : "", heldTargets: r.heldTargets ?? [] };
    // v0.0.275 (the book, Chapter 2): the triggering creature dropped before this one resolved: its Reaction is spent (the AP lost), nothing is rolled
    // v0.0.637 (Fable's reading of the stack, 2026-12-03): not when the moment is about a creature that went Down on purpose (base.keepDown: the mark
    // fell, Judge's 0R; a Dying Flare with no attacker): its "triggering creature" is the fallen one, and the Reaction was spent with nothing asked
    if (spentByDrop(st, r, sourceDown(st))) {
      if (st.hold && !landsAnyway(st)) st.base.never = true;
      let res = { ok: false }; try { res = who === game.user.id ? await runHere({ ...data, spend: true }) : await runRemote(who, { ...data, spend: true }); } catch (e) { console.warn("twod12 | Reaction", e); }
      r.result = "spent"; r.out = { spent: true, paid: !!res.ok };
      used.push({ moment: r.moment, actorUuid: r.actorUuid, itemId: r.itemId, ok: false, spent: true });
      continue;
    }
    r.result = "run"; st.at = r.i; await redraw(L);
    let res = { ok: false };
    // v0.0.638 (idea A, default 5): the GM's Skip stops waiting on this row
    const skipped = new Promise(done => { L.skipRun = () => done({ ok: false, skipped: true }); });
    try { res = await Promise.race([who === game.user.id ? runHere(data) : runRemote(who, data), skipped]); } catch (e) { console.warn("twod12 | Reaction", e); }
    // v0.0.638 (idea A: "an Interrupt goes on top of the Reaction it answers [...] then the stack goes on"): the row waits for the moments it brought
    // v0.0.638: an attack whose damage is still to come (its card waits on a roll or on Apply) keeps its row until that damage lands or the GM
    // clicks Continue, so an Interrupt on it ("Shield of Faith on Blood for Blood's Strike") goes under it
    // v0.0.639 (Lucas, checklist on v0.0.638, stack-interrupt-under: "the reactions window closes [...] it could be prettier"): also the last one
    if (!res.skipped && r.role === "attack" && res.ok && Number(res.tier) !== 1 && !r.landed) { r.waitLand = true; await redraw(L); }
    // (the GM's Continue on a row that ran only stops the waiting: it was used)
    if (!res.skipped) { const w = await waitKids(L, r, skipped); if (w.skipped && !res.ok) res = { ...res, skipped: true }; }
    r.waitLand = false;
    L.skipRun = null;
    r.result = res.skipped ? "skipped" : res.ok ? "done" : "failed";
    // v0.0.275: what it did, for the resolved message (the tier its roll card shows, a creature it took Down); nothing guessed
    const tgt = actorOf(docSync(r.targetUuid));
    r.out = { tier: Number(res.tier) || 0, crit: !!res.crit, down: r.role === "attack" && isDown(tgt) };
    used.push({ moment: r.moment, actorUuid: r.actorUuid, itemId: r.itemId, ok: !!res.ok });
  }
  if (st.hold && st.base?.face?.actorUuid && sourceDown(st) && !landsAnyway(st)) st.base.never = true;
  st.resolving = false; st.done = true; st.resolvedAt = Date.now(); st.at = -1;
  if (st.parent) tellParent(st, "done");
  freezePositions(st);
  // v0.0.392 (Lucas: "When no reaction is taken, just remove the reaction chat message to unclutter the chat")
  try { dropStackMoment(st.id); } catch (e) { /* no DOM */ }
  if (!st.rows.some(r => r.state === "use")) {
    try { (await import("./enclog.mjs")).logReactionMoment(st); } catch (e) { /* no log */ }
    try { await L.msg?.delete(); } catch (e) { console.warn("twod12 | Reactions message", e); }
    live.delete(st.id); finished.set(st.id, { st, msg: null });
    if (finished.size > 20) finished.delete(finished.keys().next().value);
    L.resolve({ id: st.id, used, never: !!st.base?.never });
    return;
  }
  // UI Overhaul Phase 2 (Option A): attach resolved chain in-place on triggering Attack/Damage cards (no delete-and-repost churn);
  // standalone moments (e.g. movement reactions) still finalize their resolved card at the bottom via toBottom.
  const attached = ["against", "landed"].includes(st.base?.kind) && st.base?.msgId && !st.base?.never
    ? await attachReactionChain(st.base.msgId, st)
    : false;
  if (attached) {
    try { await L.msg?.delete(); } catch (e) { console.warn("twod12 | Reactions message", e); }
    L.msg = null;
  } else {
    L.msg = await toBottom(L.msg, st);
  }
  try { (await import("./enclog.mjs")).logReactionMoment(st); } catch (e) { /* no log */ }
  live.delete(st.id);
  finished.set(st.id, { st, msg: L.msg });
  if (finished.size > 20) finished.delete(finished.keys().next().value);
  // what a Reaction set on another creature (a Guard, a reduction) comes back through the GM: a moment for it to arrive before the damage lands
  if (used.some(u => u.ok)) await new Promise(r => setTimeout(r, 500));
  L.resolve({ id: st.id, used, never: !!st.base?.never });
  if (st.base?.back?.resume) offerMoveResume(st);
}
/** v0.0.638: a row waits for the moments it brought (an Interrupt on its Strike), until each is resolved or the GM skips. A moment its run opened
 *  has said so before the run's answer comes (the same client, or the same client's socket, in order). */
async function waitKids(L, r, skipped) {
  while ((r.kidsOpen ?? []).length || (r.waitLand && !r.landed)) {
    const out = await Promise.race([new Promise(ok => { L.kidWake = ok; }), skipped]);
    L.kidWake = null;
    if (out?.skipped) return { skipped: true };
  }
  return {};
}
/**
 * v0.0.275: the held damage landed (damage.mjs): its result goes into the resolved message(s): the final damage, what the Reactions'
 * protection took off (given to the slab when one protection was used; with several it can't be told apart, so no chip), the Downs.
 * info: { final, blocked, cut, never }.
 */
export async function noteLanded(ids, info = {}) {
  for (const id of [ids].flat().filter(Boolean)) {
    const F2 = finished.get(id);
    if (!F2) continue;
    const st = F2.st, b = st.base ?? (st.base = {});
    if (info.never) b.never = true;
    if (Number.isFinite(info.final)) b.final = info.final;
    const prot = st.rows.filter(r => r.state === "use" && r.result === "done" && r.role === "protect");
    const off = (Number(info.blocked) || 0) + (Number(info.cut) || 0);
    if (prot.length === 1 && off > 0) prot[0].out = { ...(prot[0].out ?? {}), blocked: off };
    for (const r of st.rows) if (r.state === "use" && r.role === "attack" && r.out && !r.out.spent && isDown(actorOf(docSync(r.targetUuid)))) r.out.down = true;
    if (!F2.msg?.update) continue;   // v0.0.463 (Lucas's console: "Cannot read properties of null (reading 'update')"): its message is gone (deleted, or a Judge question with no card)
    try { await F2.msg.update({ content: rxCardHtml(st), [`flags.${F}.rx`]: st }); } catch (e) { console.warn("twod12 | Reactions message", e); }
  }
}
/**
 * v0.0.276 (Lucas: Opportunity Attack's hits weren't logged): a Reaction whose card only offers its attack (a Weapon Attack button) rolls after
 * its slab resolved. On the client that holds the resolved message, a later roll card of that creature (within a few minutes) gives the
 * slab its tier, and a target that goes Down gives it "Down"; the message is edited again. Pure part: which rows a card answers.
 */
export function lateTier(st, card, now = Date.now()) {
  const a = card?.flags?.[F]?.action ?? card?.getFlag?.(F, "action");
  if (!a || !st?.done || now - (st.resolvedAt ?? 0) > 5 * 60000) return [];
  const tier = Number(a.tier) || 0;
  if (!tier && !(a.results ?? []).some(x => x.tier)) return [];
  const hits = [];
  for (const r of st.rows) {
    if (r.state !== "use" || r.role !== "attack" || r.out?.spent || r.out?.tier || r.actorUuid !== a.actorUuid) continue;
    const row = (a.results ?? []).find(x => x.uuid === r.targetUuid);
    hits.push({ r, tier: Number(row?.tier ?? tier) || 0, crit: !!(row?.crit ?? a.crit) });
    break;   // one card answers one slab
  }
  return hits;
}
/** v0.0.278: the message posted again at the bottom of the chat (its old copy deleted); in place when it is already the last one. */
async function toBottom(msg, st) {
  const last = game.messages?.contents?.at?.(-1);
  if (!msg || last?.id === msg.id) { try { await msg?.update({ content: rxCardHtml(st), [`flags.${F}.rx`]: st }); } catch (e) { console.warn("twod12 | Reactions message", e); } return msg; }
  let nmsg = msg;
  try {
    // v0.0.347 (Lucas, playtest 4: "leave a 'Reaction used' line, to know where the Reaction chain started"): the first move leaves a short line
    // where it was (later moves remove the copy, as before)
    nmsg = await ChatMessage.create({ content: rxCardHtml(st), flags: { [F]: { rx: st } } });
    // v0.0.418 (Lucas, playtest 5, C4: "Remove 'Reactions: Durgan uses Shield of Faith -> Sylwen'"): no line left behind any more (usedBarHtml kept, unused)
    await msg.delete();
  } catch (e) { console.warn("twod12 | Reactions message", e); try { await msg.update({ content: rxCardHtml(st), [`flags.${F}.rx`]: st }); } catch (x) { /* */ } return msg; }
  return nmsg ?? msg;
}
/** v0.0.347: pure: the line left where the Reactions started: "Reactions: Aveline uses Rebuke → Orc Warrior" (or "none used"). */
export function usedLine(st) {
  const used = stackOrder(st.rows ?? []);   // in the order they resolved (top first)
  return used.length ? `Reactions: ${used.map(r => `<b>${esc(cleanName(r.name))}</b> uses ${esc(r.itemName)}${r.targetName ? ` → ${esc(cleanName(r.targetName))}` : ""}`).join("; ")}.` : "Reactions: none used.";
}
/** v0.0.348 (Lucas: "it should look more unique, like the Reactions' title bar"): the line as the Reactions card's dark title bar. */
export const usedBarHtml = st => `<div class="twod12 chat rx2 rxused"><div class="rx-hd"><i class="fa-solid fa-bolt" aria-hidden="true"></i><span class="rx-ttl">Reactions</span><span class="rxu-txt">${usedLine(st).replace(/^Reactions:\s*/, "").replace(/\.$/, "")}</span></div></div>`;
async function rewrite(F2) { if (!F2?.msg) return; try { await F2.msg.update({ content: rxCardHtml(F2.st), [`flags.${F}.rx`]: F2.st }); } catch (e) { console.warn("twod12 | Reactions message", e); } }
export function registerLateResults() {
  // v0.0.282 (Lucas: "deleting the message does nothing, after the countdown it resolves even if deleted"): deleting it cancels the moment
  Hooks.on("deleteChatMessage", msg => {
    const st = msg?.getFlag?.(F, "rx"), L = st?.id ? live.get(st.id) : null;
    if (L && L.msg?.id === msg.id && !L.st.resolving && !L.st.done) hostAnswer(st.id, -1, "deleted", game.user.id);   // not the copy deleted when it moves to the bottom
  });
  Hooks.on("createChatMessage", msg => {
    // v0.0.639: a row waiting on its attack's damage: the attack's card failed (Tier 1 on its target): nothing to wait for
    const ac = msg?.getFlag?.(F, "action");
    if (ac?.actorUuid) for (const L of live.values()) for (const r of L.st.rows) if (r.waitLand && !r.landed && r.actorUuid === ac.actorUuid && missedOn(ac, r.targetUuid)) noteKid(L.st.id, r.i, { op: "landed" });
    if (!finished.size || !msg?.getFlag?.(F, "action")) return;
    for (const F2 of finished.values()) {
      const hits = lateTier(F2.st, msg);
      if (!hits.length) continue;
      for (const h of hits) { h.r.out = { ...(h.r.out ?? {}), tier: h.tier, crit: h.crit }; if (h.r.result === "failed") h.r.result = "done"; }
      // v0.0.278: under the roll card that gave the result
      setTimeout(async () => { F2.msg = await toBottom(F2.msg, F2.st); }, 300);
      return;
    }
  });
  Hooks.on("updateActor", actor => {
    if (!finished.size || !isDown(actor)) return;
    for (const F2 of finished.values()) {
      let changed = false;
      for (const r of F2.st.rows) if (r.state === "use" && r.role === "attack" && !r.out?.spent && !r.out?.down && actorOf(docSync(r.targetUuid))?.uuid === actor.uuid) { r.out = { ...(r.out ?? {}), down: true }; changed = true; }
      if (changed) rewrite(F2);
    }
  });
}
function runRemote(userId, data) {
  const reqId = foundry.utils.randomID();
  return new Promise(resolve => {
    pendingRuns.set(reqId, resolve);
    game.socket.emit(SOCKET, { type: "rxRun", userId, reqId, from: game.user.id, data });
  });
}
/** Pure: the tier of the roll the Reaction just made, from the cards it posted (the last one with a result; its row for that target). */
export function tierFromCards(cards, actorUuid, targetUuid = "") {
  for (const m of [...cards].reverse()) {
    const a = m?.getFlag?.(F, "action") ?? m?.flags?.[F]?.action;
    if (!a || a.actorUuid !== actorUuid) continue;
    const row = (a.results ?? []).find(x => x.uuid === targetUuid);
    const tier = Number(row?.tier ?? a.tier) || 0;
    if (tier) return { tier, crit: !!(row?.crit ?? a.crit) };
  }
  return { tier: 0, crit: false };
}
/** Pure (v0.0.613, B4): the @Use tag of a Reaction's Linked Action when its effect text starts with it (no other chip before it), else "". */
export function linkedUseTag(item) {
  const text = (item?.system?.versions ?? []).map(v => String(v?.effects ?? "")).join(" ");
  const first = /@(\w+)\[([^\]]*)\]/.exec(text);
  return first && first[1] === "Use" ? first[2] : "";
}
/** v0.0.272 (pack RX): on, while a Reaction runs for a held damage (runHere): an Action it uses that waits for that damage says so (actions.mjs). */
export const heldRun = { on: false };
/** On the owner's client: the Reaction is used as its card is, against the triggering creature; a Reaction whose card brings granted uses
 *  makes its first one at once (the Weapon Attack), before the held damage lands.
 *  v0.0.275: data.spend: only its AP is paid (the triggering creature dropped first); the tier of its roll is sent back. */
export async function runHere(data) {
  const actor = actorOf(await fromUuid(data.actorUuid)), item = actor?.items?.get(data.itemId), tdoc = await fromUuid(data.targetUuid);
  if (!actor || !item) return { ok: false };
  if (data.spend) {
    const ap = Math.min(...(item.system.versions ?? [{ ap: 0 }]).map(v => Number(v.ap) || 0));
    try { const C = await import("./combat.mjs"); return { ok: ap > 0 ? (await C.spendAP(actor, ap, item.name, { reaction: true, quiet: true })) !== false : true }; } catch (e) { return { ok: false }; }
  }
  // v0.0.633 (I4 slice 2, Judge's 0R): an Action whose cheapest Version is its Reaction use; "Used on: a creature you pick": an Action that marks
  // asks "Which creature?" in the Situational tab (encstart.mjs), any other is used with the user's own targets
  const rxUse = !item.system.reaction && !!item.system.reactionUse, ap0 = Math.min(...(item.system.versions ?? [{ ap: 0 }]).map(v => Number(v.ap) || 0));
  if (item.system.momentTarget === "pick") {
    if (item.system.marksTarget) { const { askMarkAtStart } = await import("./encstart.mjs"); return { ok: !!(await askMarkAtStart(actor, item, { when: "down", ap: ap0, asR: true })) }; }
    const { useAction } = await import("./actions.mjs");
    return { ok: (await useAction(actor, item, rxUse ? { asReaction: true, free: ap0 === 0, ap: ap0 } : {})) === true };
  }
  // v0.0.543 (Lucas, playtest 13: Dying Flare "glitched, targeting the Wisp"): a Reaction about its owner (the triggering creature is itself) is not
  // aimed at its owner: its targets are its Area's (or none), so the user's targets are cleared instead
  // v0.0.736 (Rooted Line: "You and each ally within your Reach"): "Used on: you and each ally within N": the user's targets become its owner and
  // every creature of its side within its Within (momentRange), whoever the moment is about
  const group = item.system.momentTarget === "group";
  if (group) {
    try {
      const me = tokenOf(actor), toks = groupTargets(me, globalThis.canvas?.tokens?.placeables ?? [], Number(item.system.momentRange) || 0, tokenDistance);
      for (const t of [...(game.user.targets ?? [])]) t.setTarget(false, { user: game.user, releaseOthers: false, groupSelection: false });
      for (const t of toks) t.setTarget(true, { user: game.user, releaseOthers: false, groupSelection: false });
    } catch (e) { console.warn("twod12 | a group Reaction's targets", e); }
  }
  const selfRx = !group && actorOf(tdoc)?.uuid === actor.uuid;
  const tok = selfRx || group ? null : (tdoc?.object ?? tokenOf(actorOf(tdoc)));
  if (tok) tok.setTarget(true, { user: game.user, releaseOthers: true, groupSelection: false });
  else if (selfRx) { try { for (const t of [...(game.user.targets ?? [])]) t.setTarget(false, { user: game.user, releaseOthers: false, groupSelection: false }); } catch (e) { /* no map */ } }
  const before = new Set((game.messages?.contents ?? []).slice(-30).map(m => m.id));
  heldRun.on = true;
  let ok = false;
  try {
    const { useAction } = await import("./actions.mjs");
    ok = (await useAction(actor, item, { triggerUuid: data.sourceUuid || "", notEngagedBy: data.notEngagedBy || "", heldTargets: data.heldTargets ?? [], ...(rxUse ? { asReaction: true, free: ap0 === 0, ap: ap0 } : {}) })) === true;
    if (ok) {
      const card = game.messages.contents.slice(-8).reverse().find(m => !before.has(m.id) && m.getFlag?.(F, "grantCard")?.actorUuid === actor.uuid);   // the card this use just posted
      const g = card?.getFlag(F, "grantCard")?.effects?.[0];
      // v0.0.540 (Lucas, checklist v0.0.539, rx-slipaway: "The Interact Action Roll Dialog opens as soon as you click to use the reaction"): a grant
      // set to wait (grantWait) stays on the HUD's Situational tab until clicked
      const waits = !!(g && (actor.effects.get(g.id)?.getFlag?.(F, "grants") ?? [])[g.index ?? 0]?.wait);
      if (g && !waits) {
        if (tok) tok.setTarget(true, { user: game.user, releaseOthers: true, groupSelection: false });
        await (await import("./freeuse.mjs")).useGrant(card, g.id, g.index);
      }
      // v0.0.613 (playtest 24, B4: Goblin Shriek "only posts Jeer to the chat; it should grant the use (1A)"): a Reaction whose effect is a Linked
      // Action (its text's first chip is an @Use: "the goblin uses Jeer (1A) against the target") makes it at once on the triggering creature, as
      // a granted use does above; a Reaction with a step before it (Blood for Blood's Advance) keeps the card's button
      else if (!g) {
        const tag = linkedUseTag(item);
        const own = !tag ? null : (game.messages?.contents ?? []).slice(-8).reverse().find(m => !before.has(m.id) && (m.getFlag?.(F, "action") ?? m.flags?.[F]?.action)?.actorUuid === actor.uuid);
        if (tag && own) {
          if (tok) tok.setTarget(true, { user: game.user, releaseOthers: true, groupSelection: false });
          const { parseInline } = await import("./inline.mjs");
          await (await import("./freeuse.mjs")).handleUse(parseInline("Use", tag), { message: own });
        }
      }
    }
  } finally { heldRun.on = false; }
  const fresh = (game.messages?.contents ?? []).slice(-12).filter(m => !before.has(m.id));
  // v0.0.281 (Lucas: two Opportunity Attacks read "not used"): its card was posted, so it was used, whatever useAction returned
  if (!ok && fresh.some(m => (m.getFlag?.(F, "action") ?? m.flags?.[F]?.action)?.actorUuid === actor.uuid)) ok = true;
  const { tier, crit } = tierFromCards(fresh, actor.uuid, tdoc?.uuid ?? "");
  return { ok, tier, crit };
}
/** v0.0.736. Pure: the creatures a "you and each ally within N" Reaction is used on: its owner's token first, then each other token of the same side
 *  (disposition) with a creature, within range of it (dist(a, b) in squares). */
export function groupTargets(me, toks, range, dist) {
  if (!me) return [];
  const side = Number(me.document?.disposition ?? me.disposition ?? 0);
  const others = (toks ?? []).filter(t => t && t !== me && t.id !== me.id && t.actor && Number(t.document?.disposition ?? t.disposition ?? 0) === side && dist(me, t) <= range);
  return [me, ...others];
}
/** The socket (damage.mjs routes the rx messages here). */
export async function onSocket(data) {
  if (data.type === "rxAnswer") return hostAnswer(data.id, data.row, data.choice, data.from, { ids: data.ids });
  if (data.type === "rxBackMark") return markBack(data.msgId, data.resume ?? null);
  if (data.type === "rxKid") return noteKid(data.id, data.row, data.kid ?? {});   // v0.0.638: a child moment opened or resolved
  if (data.type === "rxMarkDown") { const m = actorOf(await fromUuid(data.markerUuid)), f = actorOf(await fromUuid(data.fallenUuid)); if (m && f) await markedDownMoment(m, f, { here: true }); return; }
  if (data.type === "rxRun") { let res = { ok: false }; try { res = await runHere(data.data); } catch (e) { console.warn("twod12 | Reaction", e); } game.socket.emit(SOCKET, { type: "rxRunDone", userId: data.from, reqId: data.reqId, ok: res.ok, tier: res.tier ?? 0, crit: !!res.crit }); return; }
  if (data.type === "rxRunDone") { const r = pendingRuns.get(data.reqId); if (r) { pendingRuns.delete(data.reqId); r({ ok: !!data.ok, tier: Number(data.tier) || 0, crit: !!data.crit }); } }
}
/** Sends a choice to the client that holds the moment (or answers it here). */
function send(st, choice, row = -1, extra = {}) {
  if (st.host === game.user.id) return hostAnswer(st.id, row, choice, game.user.id, extra);
  if (!game.users.get(st.host)?.active) return ui.notifications.warn("Its host has left: it can't be answered.");
  game.socket.emit(SOCKET, { type: "rxAnswer", userId: st.host, id: st.id, row, choice, from: game.user.id, ...extra });
}
const unfolded = new Set();   // v0.0.275: the resolved messages this client unfolded (per viewer, never saved)
/** A click on the message: Use, Pass (the row's owner), Skip all others and Resolve (the GM), the clock (the GM or one who answers a row):
 *  sent to the client that holds the moment. The Action's name opens its sheet; Move back is done by the clicker; the fold and the snapshot are local. */
export async function rxClick(msg, b, ev = null) {
  const st = msg?.getFlag?.(F, "rx");
  if (!st) return;
  const k = b.dataset.twod12, row = Number(b.dataset.row ?? -1);
  if (k === "rxFold") { const el = b.closest(".rx2"); const open = !unfolded.has(msg.id); if (open) unfolded.add(msg.id); else unfolded.delete(msg.id); el?.classList.toggle("open", open); return; }
  if (k === "rxPan") return panTo(st);
  if (k === "rxOpen") return openRowItem(st.rows[row]);
  if (k === "rxBack") return moveBack(msg, st, !!(ev ?? globalThis.event)?.shiftKey);
  if (st.done) return;
  const choice = { rxCancel: "cancel", rxUse: "use", rxPass: "pass", rxPassAll: "passAll", rxSkip: "skipAll", rxUp: "up", rxDown: "down", rxPause: "pause", rxResolve: "resolve" }[k];
  if (!choice) return;
  await send(st, choice, row);
  if (b.tagName === "BUTTON") b.disabled = true;
}
/** v0.0.275: a click on the snapshot shows that spot on the map. */
function panTo(st) {
  const c = snapshotLayout(st)?.center;
  if (!c || !globalThis.canvas?.ready) return;
  if (st.snap?.scene && canvas.scene?.id !== st.snap.scene) return ui.notifications.info("That happened on another scene.");
  // v0.0.281 (Lucas: drop the chat's grid): the moment is drawn again on the real map, where everyone stood when it resolved
  if (O.replayOverlay(st, { label: baseChip(st)?.short ?? "" })) canvas.animatePan({ x: c.x, y: c.y, duration: 400 });
}
/** v0.0.273 (Lucas): the Action's name on a row opens its sheet. */
async function openRowItem(r) {
  if (!r) return;
  let actor = null; try { actor = actorOf(await fromUuid(r.actorUuid)); } catch (e) { actor = null; }
  const item = actor?.items?.get(r.itemId);
  if (!item) return ui.notifications.warn("That Action is gone.");
  if (!item.testUserPermission?.(game.user, "LIMITED") && !game.user.isGM) return ui.notifications.warn(`You can't see ${actor.name}'s Actions.`);
  item.sheet.render(true);
}
/** v0.0.273 (Lucas): Move back: the mover goes back to the square its movement left (the trigger), its movement as it was before (refunded). */
async function moveBack(msg, st, toStart = false) {
  const b = st.base?.back ?? st.back;
  if (!b || b.used) return;
  let doc = null; try { doc = await fromUuid(b.tokenUuid); } catch (e) { doc = null; }
  if (!doc) return ui.notifications.warn("That token is gone.");
  if (!doc.isOwner) return ui.notifications.warn(`Only ${doc.name}'s owner or the GM can move it back.`);
  // v0.0.280 (Lucas): the square is picked in the bottom bar (or on the map): every square where the Reaction could come, the last first, and
  // where it started; Shift+click goes straight to the start. A single possible square needs no bar.
  let pick = null;
  const choices = backChoices(b);
  if (!toStart && b.start && choices.length > 2) {
    let T = null; try { T = await import("./template.mjs"); } catch (e) { T = null; }
    const cellsAt = c => { if (!T?.cellAt || !Number.isFinite(c.x)) return null; const tl = T.cellAt({ x: c.x + 2, y: c.y + 2 }), out = []; for (let a = 0; a < Math.max(1, Math.round(doc.height || 1)); a++) for (let k = 0; k < Math.max(1, Math.round(doc.width || 1)); k++) out.push({ i: tl.i + a, j: tl.j + k }); return out; };
    const { pickBar } = await import("./pickbar.mjs");
    // v0.0.591 (the Situational tab, G5 Move back, Lucas's batch 3): the creature the title, "Move back" its tag, one sentence; the options a 2 x 2
    // grid of equal buttons, Cancel its last cell
    const id = await pickBar({ icon: "fa-rotate-left", grid: true, text: `<b>${esc(b.name)}</b> <span class="lb-tag">Move back</span>Back to which square?`, options: choices.map(c => ({ id: c.id, label: c.label, tip: c.tip, cells: cellsAt(c) ?? undefined })) });
    if (!id) return;
    pick = choices.find(c => c.id === id) ?? null;
  }
  const chosen = toStart ? choices.at(-1) : (pick ?? null);
  const steps = chosen ? chosen.steps : b.steps, whole = toStart || !b.start || !b.total || steps >= b.total;
  const to = whole ? (b.start ?? { x: b.x, y: b.y }) : (chosen ? { x: chosen.x, y: chosen.y } : { x: b.x, y: b.y });
  // v0.0.498 (Pass 3): reset Foundry V14's movement ruler/history for this drag and clear Ctrl+Z undo stack
  try { const { clearMoveUndo } = await import("./move.mjs"); clearMoveUndo(doc.id); } catch (e) { /* no move module */ }
  let reverted = false;
  const moveId = String(b.movementId ?? "");
  const hist = Array.isArray(doc.movementHistory) ? doc.movementHistory : [];
  if (typeof doc.revertRecordedMovement === "function" && hist.length > (Number(b.histLen) || 0) && (moveId || (Number(b.histLen) || 0) === 0)) {
    try {
      const res = await doc.revertRecordedMovement(moveId || undefined);
      reverted = res !== false;
    } catch (e) { console.warn("twod12 | revertRecordedMovement (Move back)", e); }
  }
  if (!whole || !reverted || Math.abs((doc.x ?? 0) - to.x) > 1 || Math.abs((doc.y ?? 0) - to.y) > 1) {
    await doc.update({ x: to.x, y: to.y }, { twod12Forced: true, twod12Undo: true, animate: !reverted });
  }
  const c = game.combat?.combatants?.get?.(b.combatantId);
  if (c && b.flags) {
    const now = Object.fromEntries(Object.keys(b.flags).map(k => [k, Number(c.getFlag(F, k)) || 0]));
    // v0.0.453 (Lucas, playtest 6: "Rewinding movement in the Reactions chat card doesn't refund movement"): a move that bought an Advance (1 AP)
    // during the drag had more free squares after it than before, so nothing came back. All the way back: the AP and the squares as before; part
    // of the way: the squares gone back return as free movement (the AP stay spent)
    // v0.0.462 (Lucas, checklist v0.0.459: "If I move twice ... 'back to where it started' refund all the movement, not only the last"): all the way
    // back restores the movement as before only when this drag bought its Advance (its AP); otherwise it gives back this drag's squares alone
    const flags = whole && (Number(now.ap) || 0) < (Number(b.flags.ap) || 0) ? b.flags : backRefund(b.flags, now, whole ? (b.total || steps) : steps);
    try { await c.update(Object.fromEntries(Object.entries(flags).map(([k, v]) => [`flags.${F}.${k}`, v]))); } catch (e) { console.warn("twod12 | movement refund", e); }
  }
  const resume = !whole && steps > 0 ? planMoveResume(st.base?.path ?? [], to, steps) : null;
  if (msg?.id) await markBack(msg.id, resume ? { ...resume, tokenUuid: b.tokenUuid, combatantId: b.combatantId, name: b.name } : null);
}
/** Pure: splits a movement path at the square returned to by Move Back so the remaining planned path stays visible and resumable after the Stack resolves. */
export function planMoveResume(path = [], to = null, steps = 0) {
  const n = Math.max(0, Math.round(Number(steps) || 0));
  if (!Array.isArray(path) || path.length < 2 || !to || n <= 0) return null;
  let k = path.findIndex(sq => Math.hypot((Number(sq?.x) || 0) - (Number(to.x) || 0), (Number(sq?.y) || 0) - (Number(to.y) || 0)) <= 4);
  if (k < 0) k = Math.max(0, path.length - 1 - n);
  const remainingPath = path.slice(k);
  if (remainingPath.length < 2) return null;
  return { spentPath: path.slice(0, k + 1), remainingPath, steps: n, dest: remainingPath[remainingPath.length - 1] };
}
/** After a movement Reaction Stack resolves, if the mover stepped back partway and can still move, offer Continue (N sq) or Change movement. */
async function offerMoveResume(st) {
  const res = st?.base?.back?.resume;
  if (!res?.dest || !res.steps) return;
  let doc = null; try { doc = await fromUuid(res.tokenUuid); } catch (e) { doc = null; }
  if (!doc?.isOwner) return;
  const a = doc.actor;
  if (a?.statuses?.has?.("dead") || a?.statuses?.has?.("immobilized") || a?.statuses?.has?.("grabbed") || a?.system?.down) return;
  try {
    const { pickBar } = await import("./pickbar.mjs");
    const choice = await pickBar({
      icon: "fa-shoe-prints",
      text: `<b>${esc(res.name || doc.name)}</b> <span class="lb-tag">${res.steps} sq left</span>Finish your movement, or change it?`,
      options: [
        { id: "continue", label: `Continue (${res.steps} sq)` },
        { id: "change", label: "Change movement" }
      ]
    });
    if (choice === "continue") {
      await doc.update({ x: res.dest.x, y: res.dest.y }, { animate: true });
    }
  } catch (e) { console.warn("twod12 | offerMoveResume", e); }
}
/** The message of that moment says the mover went back: its author writes it; through the socket otherwise (v0.0.275: one message, edited in place). */
async function markBack(msgId, resume = null) {
  const m = game.messages?.get?.(msgId), st = m?.getFlag?.(F, "rx");
  const b = st?.base?.back ?? st?.back;
  if (!b || b.used) return;
  const mark = s => {
    const patch = resume ? { used: true, resume } : { used: true };
    if (s.base?.back) s.base.back = { ...s.base.back, ...patch };
    if (s.back) s.back = { ...s.back, ...patch };
    return s;
  };
  const L = live.get(st.id) ?? finished.get(st.id);
  if (L) mark(L.st);
  const nst = L?.st ?? mark(foundry.utils.deepClone(st));
  try { O.syncOverlay(nst); syncStackPanel(nst, m.id); } catch (e) { /* no canvas/DOM */ }
  if (m.isAuthor || (game.user.isGM && !m.author?.active)) { try { await m.update({ content: rxCardHtml(nst), [`flags.${F}.rx`]: nst }); } catch (e) { /* not ours */ } }
  else if (m.author?.id) game.socket.emit(SOCKET, { type: "rxBackMark", userId: m.author.id, msgId: m.id, resume });
}
/** Pure: may this user answer this row from the card (its owner; the GM for a creature whose player has left). */
// v0.0.277 (Lucas: "the GM should not get deciding…, the GM should be able to pick"): the GM answers every row (as v0.0.274)
export const answersHere = (st, r, user) => !!user && !!r && (r.answerer === user.id || !!user.isGM);
/** Chat hook: Use and Pass only for the row's owner (the others see "deciding…"), Skip all others, the grips and Resolve only for the GM;
 *  the hover previews the line on the map, the GM drags the slabs; the timer ticks; the map overlay follows the message. */
export function rxRender(msg, html) {
  const st = msg?.getFlag?.(F, "rx");
  if (!st) return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el?.querySelectorAll) return;
  if (st.v !== 2) return oldRender(st, el);   // a message from before v0.0.275
  try { O.syncOverlay(st); } catch (e) { /* no canvas */ }
  try { syncStackPanel(st, msg.id); } catch (e) { /* no DOM */ }
  const hostMsg = el.closest?.(".chat-message") ?? el;
  if (hostMsg?.classList) hostMsg.classList.toggle("twod12-rx-live-hidden", !st.done);
  el.querySelectorAll(".rx-av img").forEach(img => img.addEventListener("error", () => img.remove(), { once: true }));
  if (st.done) {
    const card = el.querySelector(".rx2");
    if (card && unfolded.has(msg.id)) card.classList.add("open");
    const mini = el.querySelector(".rx-mini");   // a message from v0.0.276 to v0.0.280: its snapshot box (v0.0.281: the map button replaces it)
    if (mini && !mini.firstElementChild) { try { mini.innerHTML = snapshotSvg(st); } catch (e) { console.warn("twod12 | Reactions snapshot", e); } }
    if (st.base?.back && !st.base.back.used) { const doc = docSync(st.base.back.tokenUuid); if (!doc?.isOwner) el.querySelectorAll('[data-twod12="rxBack"]').forEach(b => b.remove()); }
    return;
  }
  el.querySelectorAll(".rx-ctl, .rx-chs").forEach(c => {
    const r = st.rows.find(x => x.answerer === c.dataset.answerer) ?? { answerer: c.dataset.answerer };
    if (answersHere(st, r, game.user)) c.querySelectorAll(".rx-deciding").forEach(d => d.remove());
    else { c.querySelectorAll("button").forEach(b => b.remove()); if (c.classList.contains("rx-chs")) c.remove(); }
  });
  el.querySelectorAll(".rx-grp").forEach(g => g.classList.toggle("mine", !!g.querySelector(".rx-chs")));
  if (!game.user.isGM) el.querySelectorAll(".rx-gm, .rx-gmonly, .rx-grip").forEach(b => b.remove());
  if (!mayManage(st, game.user)) el.querySelectorAll(".rx-tm").forEach(t => { delete t.dataset.twod12; delete t.dataset.tooltip; t.removeAttribute("aria-label"); });
  const b = st.base?.back;
  if (b && !b.used) { const doc = docSync(b.tokenUuid); if (!doc?.isOwner) el.querySelectorAll('[data-twod12="rxBack"]').forEach(x => x.remove()); }
  el.querySelectorAll("[data-rx-hover]").forEach(h => {
    const row = h.dataset.rxHover === "base" ? "base" : Number(h.dataset.rxHover);
    h.addEventListener("mouseenter", () => O.setHover(st.id, row));
    h.addEventListener("mouseleave", () => O.setHover(null));
  });
  if (game.user.isGM && st.ready && !st.resolving) dragSlabs(st, el);
  ticker();
}
/** v0.0.275: the GM drags the Reaction slabs (not the base) to change the order; the map's pins follow while dragging, the order is sent on drop. */
function dragSlabs(st, el) {
  const box = el.querySelector(".rx-stk");
  if (!box) return;
  const slabs = () => [...box.querySelectorAll(".rx-it[data-row]")];
  const ids = () => slabs().map(s => Number(s.dataset.row));
  const rowOf = s => st.rows?.find?.(r => r.i === Number(s?.dataset?.row)) ?? null;
  const validOrder = list => {
    let seenTrigger = false;
    for (const id of list) {
      if (kindRank(st.rows?.find?.(r => r.i === id)) === 1) seenTrigger = true;
      else if (seenTrigger) return false;
    }
    return true;
  };
  const renumber = () => slabs().forEach((s, k) => { const n = s.querySelector(".rx-num"); if (n) n.textContent = String(k + 1); s.classList.toggle("top", k === 0); });
  let dragged = null, start = "", snapshot = [];
  for (const s of slabs()) {
    s.draggable = true;
    s.addEventListener("dragstart", e => { e.stopPropagation(); dragged = s; snapshot = slabs(); start = ids().join(","); s.classList.add("rx-drag"); try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "twod12-rx"); } catch (x) { /* */ } });
    s.addEventListener("dragend", e => {
      e.stopPropagation(); s.classList.remove("rx-drag");
      const now = ids();
      dragged = null; O.previewOrder(st.id, null);
      // v0.0.495: if DOM order somehow violates Interrupt-before-Trigger, snap back to starting DOM order instead of leaving a stale illegal visual state
      if (!validOrder(now)) {
        const base = box.querySelector(".rx-base");
        for (const node of snapshot) box.insertBefore(node, base ?? null);
        renumber();
        return;
      }
      if (now.join(",") !== start) send(st, "order", -1, { ids: now });
    });
  }
  box.addEventListener("dragover", e => {
    if (!dragged) return;
    e.preventDefault(); e.stopPropagation();
    const over = e.target.closest?.(".rx-it[data-row]");
    if (!over || over === dragged) return;
    // v0.0.495 (Lucas fix-rx-order-dead): Triggers can never be dragged above Interrupts (nor Interrupts below Triggers)
    if (kindRank(rowOf(dragged)) !== kindRank(rowOf(over))) return;
    const r = over.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
    box.insertBefore(dragged, after ? over.nextSibling : over);
    renumber(); O.previewOrder(st.id, ids());
  });
  box.addEventListener("drop", e => { if (dragged) { e.preventDefault(); e.stopPropagation(); } });
}
/** The look of a message from before v0.0.275 (its buttons by who may click them). */
function oldRender(st, el) {
  el.querySelectorAll('button[data-twod12="rxUse"], button[data-twod12="rxPass"]').forEach(b => { const r = st.rows[Number(b.dataset.row)]; if (!(r && (r.answerer === game.user.id || game.user.isGM))) b.remove(); });
  if (!game.user.isGM) el.querySelectorAll(".rx-gm").forEach(b => b.remove());
  if (!mayManage(st, game.user)) { el.querySelectorAll(".rx-move, .rx-go").forEach(b => b.remove()); el.querySelectorAll(".rx-timer").forEach(t => { delete t.dataset.twod12; delete t.dataset.tooltip; t.removeAttribute("aria-label"); }); }
  ticker();
}
let ticking = null;
function ticker() {
  if (ticking || typeof document === "undefined") return;
  ticking = setInterval(() => {
    const els = document.querySelectorAll(".rx-tm[data-deadline], .rx-timer[data-deadline], .st-tm[data-deadline]");
    if (!els.length) { clearInterval(ticking); ticking = null; return; }
    els.forEach(e => { const s = e.querySelector(".rx-left"); if (s) s.textContent = clockText(Number(e.dataset.deadline) - Date.now()); });
  }, 1000);
}
/** At ready: a message this client was holding when it reloaded can't be answered any more; it is closed. */
export async function closeStale() {
  for (const m of game.messages?.contents?.slice(-60) ?? []) {
    const st = m.getFlag?.(F, "rx");
    if (!st || st.done || st.host !== game.user.id || live.has(st.id)) continue;
    skipAll(st.rows); st.done = true; st.resolving = false; st.closed = "Closed: the page was reloaded.";
    try { await m.update({ content: st.v === 2 ? rxCardHtml(st) : m.content, [`flags.${F}.rx`]: st }); } catch (e) { /* not ours */ }
  }
}

/* ------------------------------------------------------------------ the moments themselves */
const bTotal = a => a.B.l + a.B.n + a.M.l + a.M.n;
const nameOf = p => esc(cleanName(p?.token?.name ?? p?.actor?.name ?? ""));
async function sourceOf(from) {
  if (!from?.uuid) return null;
  let d = null; try { d = await fromUuid(from.uuid); } catch (e) { d = null; }
  return party(actorOf(d));
}
/** v0.0.275: what is waiting on a creature to take damage first (a reduction, a Guard): a Reaction that adds to it shows here. */
export const protectionOf = actor => { const s = actor?.system ?? {}; return (Number(s.reduceNext) || 0) + (Number(s.guard) || 0); };
/**
 * The damage is about to land (applyToActor): "a Strike would damage an ally" (a Strike's damage card) and "an ally takes damage" (when some of
 * it would reach the Health: the Guard and a reduction are counted). The Interrupts hold it; the answer may halve it (momentSplit "halve").
 * from: { uuid (the creature dealing it), strike }. Resolves to { half, halfBy, id, gained (what the Reactions added to the protection), never }.
 */
export async function damageMoment(actor, a, from, reaches, { shared = false } = {}) {
  // pack TALENTS-PT: an Action's damage (it has a creature dealing it) brings "would damage your Bound Ally"; not a part already split off (shared)
  const kinds = [...(from?.strike ? ["strikeDamage"] : []), ...(reaches ? ["allyDamage"] : []), ...(from?.uuid && !shared ? ["boundDamage"] : [])];
  if (!kinds.length) return {};
  const source = await sourceOf(from), subject = party(actor), before = protectionOf(actor);
  const plain = source ? `<b>${nameOf(source)}</b>'s ${from?.strike ? "Strike" : "damage"} would damage <b>${nameOf(subject)}</b>` : `<b>${nameOf(subject)}</b> would take damage`;
  const base = { kind: from?.strike ? "strike" : "damage", label: from?.strike ? "Strike" : "Damage", face: faceOf(source ?? subject), target: faceOf(subject), held: bTotal(a) };
  const res = await openMoment({ kinds, subjects: [subject], source, only: "interrupt", hold: true, plain, lead: plain, base });
  // pack TALENTS-PT: a Reaction used whose setting momentSplit is "half" (Bear the Blow) splits the held damage with its user (share.mjs)
  // v0.0.535 (Shield of Faith: "The target takes half of that damage"): momentSplit "halve": the held damage is halved, rounded up (damage.mjs halveHeld,
  // before the reductions and the Guard; the Resistance is already counted in it)
  let split = null, halveBy = "";
  for (const u of (res.used ?? []).filter(x => x.ok)) {
    let it = null; try { const d = await fromUuid(u.actorUuid); it = (d?.documentName === "Actor" ? d : d?.actor)?.items?.get?.(u.itemId) ?? null; } catch (e) { it = null; }
    if (it?.system?.momentSplit === "halve" && !halveBy) halveBy = it.name;
    if (it?.system?.momentSplit === "half" && !split) split = { actorUuid: u.actorUuid, by: it.name, mode: "half" };
  }
  return { half: !!halveBy, halfBy: halveBy, id: res.id ?? "", gained: res.id ? Math.max(0, protectionOf(actor) - before) : 0, never: !!res.never, split };
}
/** The damage would take the creature to its Pool: the "would go Down" Interrupts. Resolves to { saved (one was used: the damage stops 1 under the Pool), id, never }. */
export async function downMoment(actor, a, from) {
  const source = await sourceOf(from), subject = party(actor);
  const plain = `<b>${nameOf(subject)}</b> would go Down`;
  const base = { kind: "down", label: from?.strike ? "Strike" : "Damage", face: faceOf(source ?? subject), target: faceOf(subject), held: bTotal(a) };
  // the Bestiary's rebuild: and the owner's own "would go Down" (selfDown: Dying Flare), which saves nothing
  const res = await openMoment({ kinds: ["wouldDown", "selfDown"], subjects: [subject], source, only: "interrupt", hold: true, plain, lead: `${plain} (${bTotal(a)} damage)`, base });
  return { saved: (res.used ?? []).some(u => u.ok && u.moment === "wouldDown"), id: res.id ?? "", never: !!res.never };
}
/** The damage landed: the Triggers of the damage moments (they hold nothing). */
/** v0.0.347: the id of the latest of the last few messages that matches (the card a Trigger answers), or "". */
function lastCardId(test) { const list = game.messages?.contents ?? []; for (let k = list.length - 1; k >= Math.max(0, list.length - 8); k--) { try { if (test(list[k])) return list[k].id; } catch (e) { /* next */ } } return ""; }
/** UI Overhaul Phase 2 (Option A): appends/updates a resolved Reaction chain block in-place on the triggering Chat card (zero repost churn). */
export async function attachReactionChain(msgId, st) {
  const m = msgId ? game.messages?.get?.(msgId) : null;
  const block = chainSummaryHtml(st);
  if (!m || !block || (!m.isOwner && !game.user?.isGM)) return false;
  const cur = String(m.content ?? "");
  const re = new RegExp(`<div class="twod12-rx-chain" data-rx-chain="${String(st.id ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[\\s\\S]*?<\\/div>`);
  const next = re.test(cur) ? cur.replace(re, block) : `${cur}${block}`;
  try { await m.update({ content: next }); return true; } catch (e) { console.warn("twod12 | attachReactionChain", e); return false; }
}
/** v0.0.639: pure: an Action card's result on this target is Tier 1 (a failure: no damage to wait for). */
export function missedOn(action, targetUuid) {
  const row = (action?.results ?? []).find(x => x.uuid === targetUuid) ?? ((action?.results ?? []).length ? null : action);
  return Number(row?.tier) === 1;
}
/** v0.0.638: a damage from this creature landed: the row it is resolving in a stack (its attack's damage) can go on. */
export function sourceLanded(actorUuid) {
  if (!actorUuid) return;
  for (const L of live.values()) { const r = L.st.rows.find(x => x.result === "run" && x.actorUuid === actorUuid); if (r) return noteKid(L.st.id, r.i, { op: "landed" }); }
  const p = runningRowOf(actorUuid);
  if (p?.host && p.host !== game.user.id && game.users.get(p.host)?.active) game.socket.emit(SOCKET, { type: "rxKid", userId: p.host, id: p.id, row: p.row, kid: { op: "landed" } });
}
export function landedMoment(actor, dealt, from, wentDown, extra = {}) {
  // the Bestiary's rebuild (2026-11-25): "you take damage" (selfDamage, with the pools it took and the state after: extra.pools, extra.state) and
  // "an ally goes Down" (allyDown)
  const tier = Number(from?.tier) || 0;
  const kinds = [...(dealt > 0 && from?.strike ? ["strikeDamage"] : []), ...(dealt > 0 ? ["allyDamage", "selfDamage"] : []), ...(wentDown ? ["wouldDown", "allyDown"] : []),
    ...(from?.strike && ((dealt > 0 && becameState(extra.before, extra.state)) || tier >= 3) ? ["allyStrikeState"] : [])];   // v0.0.683 (E6), v0.0.719 (Take the Opening): made Bloodied/Strained or Tier 3
  (async () => { try { const s = await sourceOf(from); if (s?.actor?.uuid) sourceLanded(s.actor.uuid); } catch (e) { /* no source */ } })();   // v0.0.639: even 0 (all of it stopped)
  if (!kinds.length) return;
  // v0.0.638: a Down opens one stack (selfDowned and the landed Triggers share its key); any other damage opens the landed Triggers alone.
  (async () => {
    const source = await sourceOf(from), subject = party(actor);
    const dmgMsgId = lastCardId(m => !!(m.getFlag?.(F, "ccDmg") || m.getFlag?.(F, "dmgCard")));
    if (wentDown) {
      const downPlain = `<b>${nameOf(subject)}</b>'s damage reaches its Health Pool`;
      const downBase = { kind: "landed", label: "Down", face: faceOf(source ?? subject), target: faceOf(subject), dealt, msgId: dmgMsgId, ...(source ? {} : { keepDown: true }) };
      // v0.0.638 (Lucas, 2026-12-03, idea A: "one stack per event"): its own Reactions (Dying Flare) and everyone's "goes Down" Triggers (and Judge's
      // 0R on a fallen mark, markedDownMoment) are one stack: the same key; they open together, the later ones join (they no longer wait in turn)
      const key = `down:${subject?.actor?.uuid ?? ""}`;
      const plain = `<b>${nameOf(subject)}</b> goes Down`;
      const base = { kind: "landed", label: "Down", face: faceOf(source ?? subject), target: faceOf(subject), dealt, msgId: dmgMsgId };
      await Promise.all([
        openMoment({ kinds: ["selfDowned"], subjects: [subject], source, only: "trigger", plain: downPlain, lead: downPlain, base: downBase, key }),
        openMoment({ kinds, subjects: [subject], source, only: "trigger", plain, lead: plain, base, pools: extra.pools ?? null, state: extra.state ?? null, before: extra.before ?? null, traits: from?.traits ?? null, tier, key })
      ]);
      return;
    }
    const plain = `<b>${nameOf(subject)}</b> takes <b>${dealt}</b> damage${source ? ` from <b>${nameOf(source)}</b>` : ""}`;
    const base = { kind: "landed", label: from?.strike ? "Strike" : "Damage", face: faceOf(source ?? subject), target: faceOf(subject), dealt, msgId: dmgMsgId };
    await openMoment({ kinds, subjects: [subject], source, only: "trigger", plain, lead: plain, base, pools: extra.pools ?? null, state: extra.state ?? null, before: extra.before ?? null, traits: from?.traits ?? null, tier });
  })().catch(e => console.warn("twod12 | Reactions", e));
}
/**
 * v0.0.535 (the Reactions rebuilt; book, Chapter 2, Ends Its Turn): a creature ended its turn, after everything at its end (combat.mjs calls it once
 * the AP are regained): the Triggers "an enemy ends its turn within N" (Slip Away, Backhand: N 1, adjacent). Nothing waits on it.
 */
export async function endTurnMoment(actor) {
  if (!actor) return;
  const subject = party(actor);
  if (!subject?.token) return;
  const plain = `<b>${nameOf(subject)}</b> ends its turn`;
  const base = { kind: "turnend", label: "Ends its turn", face: faceOf(subject) };
  await openMoment({ kinds: ["enemyEndsTurn"], subjects: [subject], source: subject, only: "trigger", plain, lead: plain, base });
}
/**
 * v0.0.736 (Rooted Line): a creature would be moved by Forced Movement (move.mjs pushOne, before its Steadiness is read, so an Effect a Reaction puts
 * on it counts): the "would be moved by Forced Movement" Interrupts. by: the token moving it (none, itself or an area: no source); label "Pushed";
 * msg: the card of the Action that moves it (its traits).
 */
export async function forcedMoveMoment(token, { by = null, label = "Moved", n = 0, msg = null } = {}) {
  const actor = token?.actor;
  if (!actor || !game.combat?.started) return { used: [] };
  const subject = { actor, token, at: token };
  const source = by?.actor && by.actor.uuid !== actor.uuid ? { actor: by.actor, token: by, at: by } : null;
  const what = `${label}${n ? ` ${n}` : ""}`;
  const plain = `<b>${nameOf(subject)}</b> would be ${esc(what)}${source ? ` by <b>${nameOf(source)}</b>` : ""}`;
  const base = { kind: "use", label: what, face: faceOf(source ?? subject), target: faceOf(subject) };
  const traits = msg?.getFlag?.(F, "action")?.traits ?? null;
  // v0.0.748 (Lucas on v0.0.747, rooted-line: "It didnt trigger"; not reproduced from the code): a console line names what was found and why
  // each Reaction that watches this moment was left out, as Judge's (markedDownMoment)
  try {
    const found = await collectReactions({ kinds: ["wouldForcedMove"], subjects: [subject], source, only: "interrupt", traits: Array.isArray(traits) ? traits : null });
    const watching = (globalThis.canvas?.tokens?.placeables ?? []).flatMap(t => (t.actor?.itemTypes?.action ?? []).filter(i => i.system?.moment === "wouldForcedMove").map(i => `${t.name}: ${i.name} (in the combat: ${reactsIn(game.combat, t)}, Within ${Number(i.system.momentRange) || 0}, distance ${t === token ? 0 : tokenDistance(t, token)})`));
    console.log(`[twod12 wouldForcedMove] ${actor.name} would be ${what}: offered ${found.rows.map(r => `${r.item.name} (${r.actor.name})`).join(", ") || "none"}${found.blocked.length ? `; blocked: ${found.blocked.map(b => `${b.item.name} (${b.why})`).join(", ")}` : ""}; watching: ${watching.join("; ") || "none"}`);
  } catch (e) { console.warn("twod12 | wouldForcedMove diagnostic", e); }
  return openMoment({ kinds: ["wouldForcedMove"], subjects: [subject], source, only: "interrupt", hold: true, traits: Array.isArray(traits) ? traits : null, plain, lead: plain, base });
}
/**
 * v0.0.736 (Unbound Mind): a creature would make a Save against an Action (inline.mjs, the Save card's two rolls, before the modifiers are read): the
 * "you would make a Save" Interrupts. fromUuid: the Action's user; traits: the Action's traits; label: "Mind Save".
 */
export async function saveMoment(actor, { fromUuid: by = "", traits = [], label = "Save" } = {}) {
  if (!actor || !game.combat?.started) return { used: [] };
  const subject = party(actor);
  if (!subject) return { used: [] };
  const source = by ? await sourceOf({ uuid: by }) : null;
  const src = source?.actor && source.actor.uuid !== actor.uuid ? source : null;
  const plain = `<b>${nameOf(subject)}</b> would make a ${esc(label)}${src ? ` against <b>${nameOf(src)}</b>` : ""}`;
  const base = { kind: "use", label, face: faceOf(src ?? subject), target: faceOf(subject) };
  return openMoment({ kinds: ["wouldSave"], subjects: [subject], source: src, only: "interrupt", hold: true, traits: Array.isArray(traits) ? traits : [...(traits ?? [])], plain, lead: plain, base });
}
/** v0.0.633 (I4 slice 2): the creature a marker marked went Down (mark.mjs, the active GM, after the mark ended): its Reactions to "the creature you
 *  marked goes Down" (Judge's 0R), offered to that marker alone (a Trigger). */
export async function markedDownMoment(marker, fallen, { here = false } = {}) {
  const subject = party(fallen), me = party(marker);
  if (!subject || !me) return;
  // v0.0.638 (idea A: "one stack per event"): the Down's stack may be held by another client (the one that applied the damage): it is asked there
  if (!here) {
    await new Promise(ok => setTimeout(ok, 400));
    const other = liveKeyed(`down:${subject.actor?.uuid ?? ""}`);
    if (other && other.host !== game.user.id && game.users.get(other.host)?.active) { game.socket.emit(SOCKET, { type: "rxMarkDown", userId: other.host, markerUuid: marker.uuid, fallenUuid: fallen.uuid }); return; }
  }
  const keys = new Set((marker.itemTypes?.action ?? []).filter(i => i.system?.moment === "markedDown" && (i.system.reaction || i.system.reactionUse)).map(i => `${marker.uuid}|${i.id}`));
  if (!keys.size) return;
  const plain = `<b>${nameOf(subject)}</b>, the creature <b>${nameOf(me)}</b> marked, goes Down`;
  const base = { kind: "markdown", label: "Mark fell", face: faceOf(subject), keepDown: true };
  // v0.0.635 (the checklist on v0.0.634, rejudge-situational: "it didnt trigger the judge"): the picked creature's Reaction is not checked against
  // the fallen one (its sight, its Distance); a console line names what was found, and the token's "Mark fell" nudge goes when nothing is used
  let found = { rows: [], blocked: [] };
  try { found = await collectReactions({ kinds: ["markedDown"], subjects: [subject], source: null, only: "trigger", filter: keys }); } catch (e) { /* reported below */ }
  console.log(`[twod12 markedDown] ${marker.name}: ${found.rows.map(r => r.item.name).join(", ") || "no Reaction"}${found.blocked.length ? `; blocked: ${found.blocked.map(b => `${b.item.name} (${b.why})`).join(", ")}` : ""}`);
  const res = await openMoment({ kinds: ["markedDown"], subjects: [subject], source: null, only: "trigger", filter: keys, plain, lead: plain, base, key: `down:${subject.actor?.uuid ?? ""}` });   // v0.0.638: the Down's stack
  if (!(res?.used ?? []).some(u => u.ok)) { try { (await import("./mark.mjs")).clearMarkNudge(marker.uuid); } catch (e) { /* no canvas */ } }
}
/** A Strike was made (useAction, after its card): "a Strike is made against an ally" + Armor Reaction moments (strikeTier12, meleeStrikeHit). A Trigger: nothing waits. */
export function strikeMoment(actor, targets, { melee = false, tiers = {} } = {}) {
  (async () => {
    const subjects = [], t12 = [], meleeHit = [];
    for (const t of targets ?? []) {
      let d = null; try { d = await fromUuid(t.uuid); } catch (e) { d = null; }
      const p = party(actorOf(d));
      if (!p || p.actor.uuid === actor.uuid) continue;
      subjects.push(p);
      const tr = Number(tiers[t.uuid] ?? tiers[p.actor.uuid] ?? 0);
      if (tr === 1 || tr === 2) t12.push(p);
      if (melee && (tr === 2 || tr === 3)) meleeHit.push(p);
    }
    if (!subjects.length) return;
    const source = party(actor), plain = `<b>${nameOf(source)}</b> makes a Strike against <b>${subjects.map(nameOf).join(", ")}</b>`;
    const tf = faceOf(subjects[0]), base = { kind: "against", msgId: lastCardId(m => m.getFlag?.(F, "action")?.actorUuid === actor.uuid), label: "Strike", face: faceOf(source), target: subjects.length > 1 ? { ...tf, name: subjects.map(s => cleanName(s.token?.name ?? s.actor.name)).join(", ") } : tf };
    await openMoment({ kinds: ["strikeAgainst"], subjects, source, plain, lead: plain, base });
    if (t12.length) await openMoment({ kinds: ["strikeTier12"], subjects: t12, source, plain, lead: plain, base });
    if (meleeHit.length) await openMoment({ kinds: ["meleeStrikeHit"], subjects: meleeHit, source, plain, lead: plain, base });
  })().catch(e => console.warn("twod12 | Reactions", e));
}
/** v0.0.684 (E7, Heckle): an Action would be used (actions.mjs useAction, its AP paid, before its roll): the "would use an Action" Interrupts of
 *  the creatures around its user (wouldUse), held until answered. freq: the Action's Frequency (a Reaction's momentFreq filters on it);
 *  heldTargets: its targets ({ uuid, actorUuid, name }), carried to the Reaction's use. Resolves to openMoment's result ({ used: [] } with none). */
export async function useMoment(actor, item, { freq = "", heldTargets = [] } = {}) {
  const subject = party(actor);
  if (!subject) return { used: [] };
  const plain = `<b>${nameOf(subject)}</b> would use <b>${esc(item?.name ?? "an Action")}</b>`;
  const t0 = heldTargets[0], base = { kind: "use", label: item?.name ?? "Action", face: faceOf(subject), target: t0 ? { name: heldTargets.length > 1 ? heldTargets.map(t => cleanName(t.name)).join(", ") : cleanName(t0.name) } : null };
  const res = await openMoment({ kinds: ["wouldUse"], subjects: [subject], source: subject, only: "interrupt", hold: true, freq, heldTargets, plain, lead: plain, base });
  // v0.0.748 (Shield Wall: "A creature uses a [Strike] Action against the target"): a Strike is held once more for the Interrupts of its targets' allies
  if (item?.system?.traits?.has?.("strike") && heldTargets.length) {
    const subjects = [];
    for (const t of heldTargets) { let d = null; try { d = await fromUuid(t.uuid || t.actorUuid); } catch (e) { d = null; } const p = party(actorOf(d)); if (p && p.actor.uuid !== actor.uuid) subjects.push(p); }
    if (subjects.length) {
      const sp = `<b>${nameOf(subject)}</b> uses <b>${esc(item.name)}</b> against <b>${subjects.map(nameOf).join(", ")}</b>`;
      const sb = { kind: "use", label: item.name, face: faceOf(subject), target: faceOf(subjects[0]) };
      const r2 = await openMoment({ kinds: ["wouldStrike"], subjects, source: subject, only: "interrupt", hold: true, plain: sp, lead: sp, base: sb });
      return { ...res, used: [...(res?.used ?? []), ...(r2?.used ?? [])] };
    }
  }
  return res;
}
/** Pure: did the mover come closer to any of these creatures (each { from, to }: its distance before and after)? */
export const cameCloser = pairs => pairs.some(p => p.to < p.from);
/** v0.0.520 (the cleanup audit, B1-038; book, Chapter 3, Moving closer): pure: judged square by square: did a step of the path enter a square nearer
 *  to the creature than the square it came from? path: the squares in order (the first where it started); dist(square) its distance. */
export const closerStep = (path, dist) => (path ?? []).some((q, i) => i > 0 && dist(q) < dist(path[i - 1]));
/** v0.0.275: pure: the squares a movement went through (top-left corners in pixels), from its waypoints, along straight steps (40 at most). */
export function pathSquares(points, gs, w = 1, h = 1) {
  const out = [], seen = new Set(), add = (x, y) => { const k = `${x},${y}`; if (!seen.has(k) && out.length < 40) { seen.add(k); out.push({ x, y, w: w * gs, h: h * gs }); } };
  const pts = (points ?? []).filter(p => Number.isFinite(p?.x) && Number.isFinite(p?.y)).map(p => ({ x: Math.round(p.x / gs) * gs, y: Math.round(p.y / gs) * gs }));
  for (let k = 0; k < pts.length; k++) {
    if (!k) { add(pts[0].x, pts[0].y); continue; }
    const a = pts[k - 1], b = pts[k], n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / gs;
    for (let s = 1; s <= n; s++) add(Math.round((a.x + (b.x - a.x) * s / n) / gs) * gs, Math.round((a.y + (b.y - a.y) * s / n) / gs) * gs);
  }
  return out;
}
/** v0.0.277: pure: the places of a movement's squares (as tokenDistance reads them: x, y in pixels and the token's size). */
export const movePlaces = (points, gs, size = {}) => pathSquares(points, gs, size.width || 1, size.height || 1).map(p => ({ x: p.x, y: p.y, width: size.width || 1, height: size.height || 1, elevation: size.elevation ?? 0 }));
/**
 * v0.0.279 (Lucas: "if I refuse a reaction after one square, it doesn't trigger again on other squares"; "make it trigger on the last possible
 * square"): pure: the square of the path where the Reaction comes, the last one it could: an "enemy moves" Reaction (would leave a square) on
 * the last square the mover left within its reach, a "moves closer" one on the last square it entered that is within reach and nearer.
 * rows: [{ moment, range (0: any) }]; dist(row, square), nearer(row, square). Returns an index into path (0: where it started).
 */
export function backSquareIndex(path, rows, dist, nearer = () => true) {
  return Math.max(0, ...backSquareIndices(path, rows, dist, nearer));
}
/** v0.0.280 (Lucas: pick the square in the bottom bar): pure: every square of the path where one of the Reactions could come (path indices, last first). */
export function backSquareIndices(path, rows, dist, nearer = () => true) {
  return [...backSquareBy(path, rows, dist, nearer).keys()].sort((a, b) => b - a);
}
/** v0.0.591 (the Situational tab, G5 Move back, Lucas's batch 3): the same squares, each with the names of the Reactions that could come there
 *  (a row's name), as a Map: index -> [names]. Pure. */
export function backSquareBy(path, rows, dist, nearer = () => true) {
  const by = new Map(), add = (i, r) => { if (!by.has(i)) by.set(i, []); const nm = String(r.name ?? ""); if (nm && !by.get(i).includes(nm)) by.get(i).push(nm); };
  for (const r of rows) {
    const out = { add: i => add(i, r) };
    const range = Number(r.range) || Infinity, min = Number(r.min) || 0;   // v0.0.303: min, a threat that doesn't reach adjacent squares (a Long weapon)
    if (r.moment === "enemyMoves") for (let i = 0; i < path.length - 1; i++) { const d = dist(r, path[i]); if (d <= range && d >= min) out.add(i); }
    if (r.moment === "enemyCloser") for (let i = 1; i < path.length; i++) { if (dist(r, path[i]) <= range && nearer(r, path[i])) out.add(i); }
    // v0.0.409 (Rebuke): "moves away from you": the step that took it farther, from a square within reach (it comes back to that square)
    // v0.0.411 (Slip Away, Snap Shot): "would enter a square adjacent to you": it comes back to the square before the first adjacent one
    if (r.moment === "enemyAdjacent") { const i = path.findIndex((p, k) => k > 0 && dist(r, p) <= 1); if (i > 0) out.add(i - 1); }
    if (r.moment === "enemyAway") for (let i = 1; i < path.length; i++) { const d0 = dist(r, path[i - 1]); if (d0 <= range && dist(r, path[i]) > d0) out.add(i - 1); }
  }
  return by;
}
/** v0.0.280: pure: the bottom bar's choices for Move back: each possible square (the last one first), then where the movement started. */
export function backChoices(back) {
  const total = Math.max(1, Number(back?.total) || 1), list = (back?.squaresAt ?? []).filter(s => s.idx > 0 && s.idx < total + 1);
  // v0.0.591 (the Situational tab, G5 Move back, batch 3): a square is named by the Reaction that could come there ("Rebuke · 3 sq.")
  const opts = list.map(s => ({ id: `i${s.idx}`, idx: s.idx, x: s.x, y: s.y, steps: total - s.idx, label: s.by ? `${s.by} \u00b7 ${total - s.idx} sq.` : `${total - s.idx} sq. back`, tip: `Back to this square (the Reaction comes here): ${total - s.idx} sq. refunded` }));
  opts.push({ id: "start", idx: 0, x: back?.start?.x, y: back?.start?.y, steps: total, label: "Where it started", tip: `Back to where this movement started: all ${total} sq. refunded` });
  return opts;
}
/** v0.0.279: pure: Move back's refund when the mover goes back only part of the way: each kind of movement gets back its share of what this move spent. */
/** Pure (v0.0.453): part of the way back: the squares return to the pool the move took them from last (an Advance's squares, bought with AP
 *  during the drag or left from one; else the free squares; else an Evade's), the AP stay spent. */
export function backRefund(before, now, steps) {
  const b = k => Number(before?.[k]) || 0, n = k => Number(now?.[k]) || 0, back = Math.max(0, Number(steps) || 0);
  if (n("ap") < b("ap")) return { moveLeft: Math.round((n("moveLeft") + back) * 100) / 100 };   // an Advance bought in this drag: its squares come back, the AP stay spent
  // v0.0.462: never more than it had before this drag (a refund of an earlier drag's squares was possible)
  if (n("moveLeft") !== b("moveLeft")) return { moveLeft: Math.round(Math.min(b("moveLeft"), n("moveLeft") + back) * 100) / 100 };
  if (b("freeMove") > n("freeMove")) return { freeMove: Math.min(b("freeMove"), n("freeMove") + back) };
  if (b("evadeMove") > n("evadeMove")) return { evadeMove: Math.min(b("evadeMove"), n("evadeMove") + back) };
  return {};
}
export function partialRefund(before, now, part) {
  const out = {};
  for (const k of Object.keys(before ?? {})) { const b = Number(before[k]) || 0, n = Number(now?.[k]) || 0; out[k] = b > n ? Math.round((n + (b - n) * part) * 100) / 100 : n; }
  return out;
}
const offered = new Set();   // a Reaction that couldn't answer (blocked) is noted once per Move Action
const usedOn = new Set();    // v0.0.279: once per triggering Action means once USED: a Pass offers it again on the next square of the same Move Action
const pendingOn = new Set(); // v0.0.279: a Reaction already waiting on an open message isn't offered twice   // once per Move Action: a Reaction is offered once for each Move Action of the same mover
/** Pure (v0.0.495, fix-rx-order-dead): is this creature dead, defeated, or Unconscious (moving its body should not trigger combat Reactions)? */
export const isInertMover = (actor, cbt = null, doc = null) => !!(cbt?.isDefeated || cbt?.defeated || actor?.statuses?.has?.("dead") || actor?.statuses?.has?.("unconscious") || doc?.hasStatusEffect?.("dead") || (actor?.type === "npc" && isDown(actor)));
/** A creature moved (not an Evade, not a Forced Movement): "an enemy moves closer" and "an enemy moves (or stands up)". */
// v0.0.535 (book, Chapter 2, Moving Within N Squares): standing up leaves no square, so it triggers no movement moment (kinds [] when stand)
export function moveMoment(doc, origin, dest, { stand = false, before = null, waypoints = null } = {}) {
  (async () => {
    const actor = doc?.actor;
    if (!actor || !game.combat?.started) return;
    const cbt = game.combat.combatants?.find?.(x => x.tokenId === doc.id);
    if (isInertMover(actor, cbt, doc)) return;   // v0.0.495: moving a dead/defeated/unconscious token never triggers Reactions
    const size = { width: doc.width, height: doc.height, elevation: doc.elevation };
    const fromAt = { ...size, x: origin?.x ?? doc.x, y: origin?.y ?? doc.y }, toAt = { ...size, x: dest?.x ?? doc.x, y: dest?.y ?? doc.y };
    // v0.0.274 (Lucas; the book: "You can react only once to the same Action"): once per Reaction for each Move Action (a new Advance offers again)
    const turn = `${doc.id}|${game.combat.round}|${game.combat.turn}|${moveActionOf(cbt?.id)}`;
    const sideToks = disp => (canvas.tokens?.placeables ?? []).filter(t => t.actor && Number(t.document.disposition ?? 0) === Number(disp ?? 0) && t.document.id !== doc.id);
    // v0.0.277 (Lucas: the trigger "didn't happen" when the mover walked past and away): the squares it left (Opportunity Attack: "would leave a
    // square") and the squares it entered (Overwatch: "moves closer": any square nearer than where it started) along its whole path, not only
    // where it started and stopped
    const gsz = globalThis.canvas?.grid?.size ?? 100;
    const sqs = movePlaces(waypoints?.length ? waypoints : [fromAt, toAt], gsz, size);
    const left = stand ? [fromAt] : (sqs.length > 1 ? sqs.slice(0, -1) : [fromAt]), entered = sqs.length > 1 ? sqs.slice(1) : [toAt];
    const ev = {
      kinds: stand ? [] : ["enemyCloser", "enemyMoves", "enemyAway", "enemyAdjacent", "enemyEnters"], subjects: [party(actor, toAt)], source: null, at: { enemyMoves: left, enemyCloser: entered, enemyAway: left, enemyAdjacent: entered, enemyEnters: entered },
      adjacent: tk => entered.some(e => tokenDistance(e, tk) <= 1),
      closer: tk => sideToks(tk.document.disposition).some(s => closerStep(sqs.length > 1 ? sqs : [fromAt, toAt], q => tokenDistance(q, s))),   // v0.0.520 (B1-038): square by square
      // v0.0.409 (Rebuke): a step of its path that ends farther from this creature than the square it left
      away: tk => sqs.length > 1 ? sqs.some((q, i) => i > 0 && tokenDistance(q, tk) > tokenDistance(sqs[i - 1], tk)) : tokenDistance(toAt, tk) > tokenDistance(fromAt, tk)
    };
    const { rows, blocked } = await collectReactions(ev);
    const keyOf = r => `${turn}|${r.actor.uuid}|${r.item.id}`;
    const fresh = r => { const k = keyOf(r); if (!stand && (usedOn.has(k) || pendingOn.has(k))) return false; pendingOn.add(k); return true; };
    const freshBlocked = r => { const k = keyOf(r); if (!stand && (usedOn.has(k) || offered.has(k))) return false; offered.add(k); return true; };
    const open = rows.filter(fresh), keep = new Set([...open, ...blocked.filter(freshBlocked)].map(r => `${r.actor.uuid}|${r.item.id}`));
    if (!keep.size) { for (const r of open) pendingOn.delete(keyOf(r)); return; }
    const name = esc(cleanName(doc.name ?? actor.name)), plain = stand ? `<b>${name}</b> stands up` : `<b>${name}</b> moves`;
    // v0.0.273 (Lucas): Move back: to where this movement started, with the movement it had then (the squares since are refunded)
    // v0.0.279 (Lucas): to the last square where a Reaction offered could come (Shift+click: where this movement started), its share refunded
    const nearer = (r, sq) => { const i = sqs.indexOf(sq), prev = i > 0 ? sqs[i - 1] : fromAt; return sideToks(r.token.document.disposition).some(s => tokenDistance(sq, s) < tokenDistance(prev, s)); };   // v0.0.520 (B1-038): nearer than the square it came from
    const byIdx = stand || sqs.length < 2 ? new Map() : backSquareBy(sqs, open.map(r => { const t = r.item.system.momentThreat ? threatProfile(r.actor) : null; return { moment: r.moment, range: t ? t.max : (Number(r.item.system.momentRange) || 0), min: t ? t.min : 0, token: r.token, name: r.item?.name ?? "" }; }), (r, sq) => tokenDistance(r.token, sq), nearer);
    const idxs = [...byIdx.keys()].sort((a, b) => b - a);
    const idx = idxs[0] ?? 0;
    const at = sqs[idx] ?? fromAt, steps = Math.max(0, sqs.length - 1 - idx), total = Math.max(1, sqs.length - 1);
    // the Bestiary's rebuild: a movement whose Reactions all leave the mover where it is (enemyEnters: Backhand) has no Move back
    const noBack = open.length > 0 && open.every(r => MOMENTS[r.moment]?.noBack);
    const back = !stand && origin && !noBack ? { tokenUuid: doc.uuid, x: at.x, y: at.y, start: { x: fromAt.x, y: fromAt.y }, steps, total, combatantId: before?.combatantId ?? "", flags: before?.flags ?? null, movementId: before?.movementId ?? "", histLen: Number(before?.histLen) || 0, squares: idx ? steps : tokenDistance(fromAt, toAt), squaresAt: idxs.slice(0, 12).map(i => ({ idx: i, x: sqs[i].x, y: sqs[i].y, by: (byIdx.get(i) ?? []).join(", ") })), name: cleanName(doc.name ?? actor.name), used: false } : null;
    // v0.0.275: the base slab ("Moves N sq.", Move back on it) and the path for the map overlay (the squares, the ghost where it started)
    const gs = globalThis.canvas?.grid?.size ?? 100, face = faceOf({ actor, token: doc.object ?? tokenOf(actor) }) ?? {};
    const base = stand ? { kind: "stand", face } : { kind: "move", face: { ...face, uuid: doc.uuid }, squares: tokenDistance(fromAt, toAt), path: pathSquares(waypoints?.length ? waypoints : [fromAt, toAt], gs, doc.width || 1, doc.height || 1), start: { x: fromAt.x, y: fromAt.y, w: doc.width || 1, h: doc.height || 1 } };
    if (back && idx) base.backAt = { x: at.x, y: at.y, w: (doc.width || 1) * gs, h: (doc.height || 1) * gs };
    let res = { used: [] };
    try { res = await openMoment({ ...ev, filter: keep, back, plain, lead: plain, base }); }
    finally { for (const r of open) pendingOn.delete(keyOf(r)); }
    for (const u of res.used ?? []) if (u.ok || u.spent) usedOn.add(`${turn}|${u.actorUuid}|${u.itemId}`);
  })().catch(e => console.warn("twod12 | Reactions", e));
}
const moving = new Map();   // token id -> { forced, evading }, on the client that moves it
export function registerMomentHooks() {
  try { O.registerOverlayHooks(); } catch (e) { console.warn("twod12 | Reaction overlay", e); }   // v0.0.275: the map overlay
  try { registerStackPanel({ answer: (st, choice, row, extra) => send(st, choice, row, extra), openItem: openRowItem, moveBack: (msgId, st, toStart) => moveBack(game.messages?.get?.(msgId) ?? null, st, toStart) }); /* v0.0.588: Move back on the stack */ } catch (e) { console.warn("twod12 | Stack panel", e); }   // UI Overhaul Phase 2: Option A LIFO Stack Panel
  registerLateResults();   // v0.0.276: an attack rolled after its slab resolved (Opportunity Attack's Weapon Attack) still gets its chip
  Hooks.on("preMoveToken", (doc, movement, operation) => {
    try {
      if (operation?.twod12Lean || movement?.method === "undo") return;
      const c = game.combat?.combatants?.find?.(x => x.tokenId === doc.id);
      // v0.0.273: the movement it has before this move (Move back refunds it)
      const flags = c ? { freeMove: Number(c.getFlag(F, "freeMove")) || 0, evadeMove: Number(c.getFlag(F, "evadeMove")) || 0, moveLeft: Number(c.getFlag(F, "moveLeft")) || 0, ap: Number(c.getFlag(F, "ap")) || 0 } : null;   // v0.0.453: its AP too (a drag that bought an Advance)
      const histLen = Array.isArray(doc.movementHistory) ? doc.movementHistory.length : 0;
      moving.set(doc.id, { forced: !!operation?.twod12Forced, evading: Number(c?.getFlag?.(F, "evadeMove")) > 0, before: { combatantId: c?.id ?? "", flags, histLen, movementId: movement?.id ?? "" } });
    } catch (e) { /* not tracked */ }
  });
  Hooks.on("moveToken", (doc, movement) => {
    const m = moving.get(doc.id);
    if (!m) return;   // moved by another client: that client offers the moment
    // v0.0.277: a movement Foundry splits into several updates (waypoints still pending) keeps its entry for the next part
    if (!movement?.pending?.waypoints?.length) moving.delete(doc.id);
    if (m.forced || m.evading || !movement?.origin || !movement?.destination) return;
    const wp = movement.passed?.waypoints ?? null;
    const before = m.before ? { ...m.before, movementId: movement?.id || m.before.movementId || "" } : null;
    moveMoment(doc, movement.origin, movement.destination, { before, waypoints: wp?.length ? [movement.origin, ...wp] : null });
  });
}
