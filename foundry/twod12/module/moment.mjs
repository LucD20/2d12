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
import { tokenPic, picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { triggerFor, triggerOptions, HELD_ACTION_AT, OWN_REACTION } from "./fxrules.mjs";   // v0.0.868 (E14): a trigger's option at a moment (its own or one of its `also`)
import { reactionsOffWhy, reactionsOffVs, useBlockedWhy, quietBy } from "./condrules.mjs";   // v0.0.314 (pack AU): Staggered; v0.0.498: Feint Critical
import { tokenDistance } from "./light.mjs";
import { cantMoveWhy } from "./setup.mjs";
import { reachWhy } from "./traitreach.mjs";
import { hasCore, numberOf } from "./rulequery.mjs";
import { spendCant, surgeShort } from "./price.mjs";
import { useFactsOf } from "./rulequery.mjs";
import { counterTop } from "./counter.mjs";   // v0.1.37: @circle
import { threatProfile } from "./flanking.mjs";   // v0.0.303: "a creature you threaten" (Opportunity Attack)
import { isFaded } from "./usage.mjs";
import { answererFor } from "./healwin.mjs";
import { sysLine } from "./sysmsg.mjs";
import { UI_HEX, autoFeatureSys } from "./config.mjs";
import { esc, isDown } from "./util.mjs";
import { absorbGuard, absorbGuardIgnoring } from "./guard.mjs";
import { choicesOf, waitText, listNames, landedWords, keyParts, fightNumbers } from "./together.mjs";   // v0.0.995: one Action's damage on several creatures
import { tokenNameShown } from "./sitnames.mjs";
import { scaleUp, halveSubs } from "./share.mjs";   // v0.0.797-798: halving each subtype once
import { apAuto, offersReactions } from "./autolevel.mjs";   // v0.1.50
import { moveActionOf } from "./moveseq.mjs";   // v0.0.274: once per Move Action
import { damagedLately } from "./once.mjs";
import * as O from "./rxoverlay.mjs";   // v0.0.275 (pack RX-2): the map overlay
import { syncStackPanel, dropStackMoment, registerStackPanel, runningRowOf, liveKeyed } from "./stackpanel.mjs";
import { kindRank as KR, stackOrder as SO } from "./stackorder.mjs";   // v0.0.638: the trigger stack in the turn order   // UI Overhaul Phase 2: Option A LIFO Stack Panel
import { reportHtml, reportRows, putReport, reportState, hostedOf, backButton } from "./rxreport.mjs";   // v0.0.930: a resolved moment's report, under the card that set it off
import { moveKind, isChargeMove, revertRecorded } from "./moveops.mjs";   // v0.0.834: the kind of a move; a recorded movement taken back
import { moveBefore, moveState, isAdvance, terrainFree, terrainMode } from "./movestate.mjs";
import { chosenPoints } from "./movepay.mjs";   // v0.0.989: a movement's own points, without those Foundry adds at a region's edge
import { boxesOf, statesOf } from "./healthboxes.mjs";   // the three boxes (the trial of 2026-12-31)
import { hideStateOf } from "./hide.mjs";   // v0.0.848: the hide map with its "*"
import { turnAt } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
const F = "twod12", SOCKET = "system.twod12";

/** v0.0.771 (the Effect redesign, stage 7b): a Reaction is offered at its trigger ({ moment, when }: fxrules.mjs MOMENT_LIST), read over the moment's
 *  facts (collectTriggered); the old moments (MOMENTS, collectReactions and their settings) left. */
/** Pure (v0.0.683, E6): what this damage made of the creature (before, after: { bloodied, strained }; a Minion's: null), and Down: a Set. */
export function becameSet(before, after, down = false) {
  const out = new Set();
  if (before && after) for (const k of ["bloodied", "strained"]) if (!before[k] && after[k]) out.add(k);
  if (down) out.add("down");
  return out;
}

/* ------------------------------------------------------------------ pure pieces (tests) */
/** Pure: would this damage (after the Guard) take the creature to its Health Pool? */
export function wouldGoDown(actor, a) {
  const s = actor?.system ?? {}, pool = s.handStates ? 0 : Number(s.pool) || 0, now = Number(s.totalDamage) || 0;
  const incoming = (a?.B?.l ?? 0) + (a?.B?.n ?? 0) + (a?.M?.l ?? 0) + (a?.M?.n ?? 0);
  return pool > 0 && incoming > 0 && now < pool && now + incoming >= pool;
}
/**
 * Pure: halve the held damage; returns what was taken off. pools: which (v0.0.771: ["B"] for halveVigor). v0.0.797 (book, Chapter 1; Lucas: "Per
 * subtype"): with a.subs (what each pool's subtype is after Resistance and Weakness: chatcards.mjs afterResist), each subtype is halved on its own
 * (share.mjs scaleUp) and the pool keeps its Lethal / Nonlethal share; without it (damage with no types), each bucket is halved, rounded up.
 */
export function halveHeld(a, pools = ["B", "M"]) {
  let off = 0;
  // v0.0.798 (Lucas: "odd point to the pool with more"): the subtypes of the pools being halved, each once over those pools (halveSubs)
  const sumOf = o => Object.values(o ?? {}).reduce((t, v) => t + (Number(v) || 0), 0);
  const fits = !!a.subs && pools.every(p => sumOf(a.subs[p]) === (Number(a[p].l) || 0) + (Number(a[p].n) || 0));
  const half = fits ? halveSubs(Object.fromEntries(["B", "M"].map(p => [p, pools.includes(p) ? a.subs[p] : {}])), 0.5) : null;
  for (const p of pools) {
    const l = Number(a[p].l) || 0, n = Number(a[p].n) || 0, tot = l + n;
    if (!half || !tot) { for (const k of ["l", "n"]) { const h = scaleUp(a[p][k], 0.5); off += a[p][k] - h; a[p][k] = h; } continue; }
    const now = sumOf(half[p]), nn = Math.min(n, Math.round(now * n / tot));
    off += tot - now; a[p].l = now - nn; a[p].n = nn; a.subs[p] = half[p];
  }
  return off;
}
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
/** Pure: what a Reaction does, from its own data: an attack (a Strike, or used on an enemy), a protection (used on an ally), else a hand. side: the
 *  side of the creature it is used on, seen from its owner. */
export function roleOf(item, side) {
  const traits = item?.system?.traits, strike = !!(traits?.has?.("strike") || (Array.isArray(traits) && traits.includes("strike")));
  if (strike || side === "enemy") return "attack";
  if (side === "ally") return "protect";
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
/** Pure: a face (the token's image in a circle, the initials under it; the name on hover). size: "" (22 px), "s" (16 px), "m" (20 px). */
export const faceHtml = (f, size = "") => `<span class="rx-av${size ? ` rx-av-${size}` : ""}" style="background:${FACE_BG[String(f?.disp ?? 0)] ?? FACE_BG[0]}" aria-label="${esc(f?.name ?? "")}"><b>${esc(f?.ini ?? initials(f?.name))}</b>${f?.img ? picHtml(f.img, { framed: true }) : ""}</span>`;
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
const backBtn = b => (b?.back && !b.back.used ? backButton(b.back, "rx-hb rx-backbtn", ICON.back()) : b?.back?.used ? `<span class="rx-backed" aria-label="${esc(b.back.name)} went back to where their movement started; their movement is refunded">${ICON.back()}</span>` : "");

/** Pure (v0.0.995; mockup reaction-one-window, A): a creature's waiting Reactions when one of them can be used for several creatures: each Reaction's
 *  name and question, then a button a creature (what waits on it, or why it can't be picked). Who doesn't answer it reads "→ one of 2". */
function manyHtml(g, ctl, tg) {
  const r = g[0], nm = x => `<a class="rx-open" data-twod12="rxOpen" data-row="${x.i}">${esc(x.itemName)}</a> ${esc(x.ap)}R`;
  const opts = x => (x.opts ?? [{ targetName: x.targetName, targetImg: x.targetImg, targetDisp: x.targetDisp, targetUuid: x.targetUuid, plain: true }]).map((o, n) => `<button type="button" class="rx-ch rx-cr" data-twod12="rxUse" data-row="${x.i}"${o.plain ? "" : ` data-pick="${n}"`} data-rx-tok="${esc(o.targetUuid)}"${o.why ? " disabled" : ""}>${faceHtml({ name: "", img: o.targetImg, ini: initials(o.targetName), disp: o.targetDisp }, "s")}<span class="rx-ct"><span class="rx-cn">${esc(o.targetName)}</span>${o.plain ? "" : `<span class="rx-dm">${esc(waitText(o))}</span>`}</span></button>`).join("");
  const open = x => (x.opts ? `one of ${x.opts.filter(o => !o.why).length}` : esc(x.targetName));
  return `<div class="rx-grp" data-actor="${esc(r.actorUuid)}">${g.map((x, k) => `<div class="rx-gh">${k ? "" : faceHtml(faceOfRow(r))}<span class="rx-nm">${nm(x)} <span class="rx-tg"><span class="rx-own">${esc(x.opts ? x.ask : `\u2192 ${x.targetName}`)}</span><span class="rx-oth">\u2192 ${open(x)}</span></span>${k ? "" : tg}</span>${ctl(x, `<button type="button" class="rx-ib rx-pass" data-twod12="rxPass" data-row="${x.i}" aria-label="Pass">${ICON.x()}</button>`)}</div><div class="rx-chs rx-crs" data-answerer="${esc(r.answerer)}">${opts(x)}</div>`).join("")}</div>`;
}
/** Pure (v0.0.995): the base slab's line for each creature the damage waits on. */
const baseLines = st => (st.base?.targets ?? []).map(t => { const c = st.base.kind === "landed" ? { cls: "dmg", html: t.down ? "Down" : `${t.dealt} dealt` } : baseChip({ ...st, base: { ...st.base, targets: null, held: t.held, final: t.final } }); return `<span class="rx-bt" data-rx-tok="${esc(t.uuid ?? "")}">${faceHtml(t, "s")}<span class="rx-btn">${esc(t.name)}</span>${c ? pill(c.cls, c.html) : ""}</span>`; }).join("");
function liveHtml(st) {
  const groups = waitingGroups(st.rows), waiting = groups.flat(), kinds = new Set(waiting.map(r => r.kind)), one = kinds.size === 1;
  const ctl = (r, inner) => `<span class="rx-ctl" data-answerer="${esc(r.answerer)}">${inner}<span class="rx-deciding">deciding…</span></span>`;
  const can = groups.map(g => {
    const r = g[0], tg = one ? "" : ` ${kindTag(r.kind)}`;
    if (g.some(x => x.opts)) return manyHtml(g, ctl, tg);   // v0.0.995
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
  const base = `<div class="rx-it rx-base${b.targets ? " rx-multi" : ""}" data-rx-hover="base"${b.face?.actorUuid ? ` data-actor="${esc(b.face.actorUuid)}"` : ""}><span class="rx-sw" style="background:${b.kind === "move" || b.kind === "stand" ? "#ecdcae" : "#e0553b"}"></span>${faceHtml(b.face, "s")}<span class="rx-bw">${baseWords(b)}</span>${b.targets ? baseLines(st) : bc ? pill(bc.cls, bc.html) : ""}${backBtn(b)}</div>`;
  const left = timeLeft(st, st.now ?? Date.now());
  const clock = st.deadline || st.paused ? `<span class="rx-tm${st.paused ? " paused" : ""}" data-twod12="rxPause"${st.paused ? "" : ` data-deadline="${st.deadline}"`} aria-label="${st.paused ? "Paused: click to go on" : "Auto-skip: click to pause"}">${st.paused ? ICON.pause() : ICON.clock()}<span class="rx-left">${clockText(left)}</span></span>` : "";
  // v0.0.282 (Lucas: "a button to cancel the whole thing, just in case"): the GM's Cancel, until it resolves
  const cancel = !st.resolving ? `<button type="button" class="rx-hb rx-gm rx-cancel" data-twod12="rxCancel" aria-label="Cancel the Reactions">${ICON.ban()}</button>` : "";
  const skip = !allAnswered(st.rows) ? `<button type="button" class="rx-hb rx-gm" data-twod12="rxSkip" aria-label="Skip all others">${ICON.skip()}</button>` : "";
  const foot = ready ? `<div class="rx-ft rx-gmonly"><button type="button" class="rx-btn rx-pri" data-twod12="rxBegin">${ICON.play()} Begin</button></div>` : st.resolving ? `<div class="rx-ft rx-busy">${ICON.spin()} Resolving…</div>` : "";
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
/** v0.0.930: can this moment be shown on the map (its tokens' places were kept)? */
export const canPan = st => !!snapshotLayout(st);
export function snapshotSvg(st) {
  const L = snapshotLayout(st);
  if (!L) return "";
  const b = st.base ?? {}, stack = stackOrder(st.rows), drawn = new Map(), parts = [], labels = [], pins = [];
  const tok = (f, dim = false) => { if (!f?.uuid || drawn.has(f.uuid)) return; const p = L.at(f.uuid); if (!p) return; drawn.set(f.uuid, p); const id = `c${drawn.size}${String(st.id).slice(-4)}`; parts.push(`<g${dim ? ' opacity=".6"' : ""}><circle cx="${p.x}" cy="${p.y}" r="${L.r}" fill="${dim ? "#3a3a3a" : (FACE_BG[String(f.disp ?? 0)] ?? FACE_BG[0])}" stroke="#f4eddc" stroke-width="1.5"/><text x="${p.x}" y="${p.y + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">${esc(f.ini ?? initials(f.name))}</text>${f.img ? `<clipPath id="${id}"><circle cx="${p.x}" cy="${p.y}" r="${L.r - 1}"/></clipPath><image href="${esc(f.img)}" x="${p.x - L.r}" y="${p.y - L.r}" width="${L.r * 2}" height="${L.r * 2}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>` : ""}<title>${esc(f.name ?? "")}</title></g>`); };
  const lines = [];
  const hit = b.targets ?? (b.target ? [b.target] : []);   // v0.0.995: every creature its damage waited on
  if (b.kind !== "move" && b.kind !== "stand" && b.face?.uuid) for (const t of hit) { const a = L.at(b.face.uuid), z = t.uuid ? L.at(t.uuid) : null; if (a && z) lines.push(`<path d="M${a.x} ${a.y} Q${Math.round((a.x + z.x) / 2)} ${Math.round(Math.min(a.y, z.y) - 14)} ${z.x} ${z.y}" stroke="#e0553b" stroke-width="3" fill="none"${b.never ? ' stroke-dasharray="3 3" opacity=".6"' : ""}/>`); }
  if ((b.kind === "move") && b.startUuid && b.face?.uuid) { const a = L.at(b.startUuid), z = L.at(b.face.uuid); if (a && z) { lines.push(`<path d="M${a.x} ${a.y} L${z.x} ${z.y}" stroke="#ecdcae" stroke-width="2" stroke-dasharray="4 3" fill="none"/>`); parts.push(`<circle cx="${a.x}" cy="${a.y}" r="${L.r}" fill="#ecdcae" opacity=".35"/>`); } }
  stack.forEach((r, k) => {
    const a = L.at(r.tokenUuid), z = L.at(r.targetUuid), c = outChip(r);
    if (!a || !z) return;
    const spent = !!r.out?.spent;
    lines.push(`<path d="M${a.x} ${a.y} L${z.x} ${z.y}" stroke="${esc(r.color)}" stroke-width="${spent ? 2 : 3}" fill="none"${spent ? ' stroke-dasharray="3 3" opacity=".6"' : ""}/>`);
    pins.push({ uuid: r.tokenUuid, n: k + 1, color: spent ? "#6b5d45" : r.color, tip: `${k + 1}. ${r.itemName}${c ? `: ${c.short}` : ""}` });
  });
  for (const r of stack) tok({ uuid: r.tokenUuid, ...faceOfRow(r) });
  for (const t of hit) tok(t);
  tok(b.face, !!(b.never && b.face));
  // v0.0.279: each reactor carries its place in the stack (a numbered pin in its slab's color at its top right); the results are in the slabs below
  const pinSvg = pins.map(q => { const p = drawn.get(q.uuid) ?? L.at(q.uuid); if (!p) return ""; const x = p.x + L.r * 0.8, y = p.y - L.r * 0.8; return `<g><title>${esc(q.tip)}</title><circle cx="${x}" cy="${y}" r="6.5" fill="${esc(q.color)}" stroke="#1d2738" stroke-width="1"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="9" font-weight="700" fill="#1d2738">${q.n}</text></g>`; }).join("");
  if (st.hold) for (const t of hit) { const bc = baseChip(b.targets ? { ...st, base: { ...b, targets: null, held: t.held, final: t.final } } : st), z = t.uuid ? L.at(t.uuid) : null; if (bc && z) labels.push({ x: z.x, y: Math.max(8, z.y - L.r - 8), bg: bc.cls === "never" ? "#3b4559" : "#b8432f", fg: bc.cls === "never" ? "#ecdcae" : "#fff", text: bc.short }); }
  const lab = labels.map(l => { const w = Math.round(String(l.text).length * 5.6 + 10); return `<g><rect x="${l.x - w / 2}" y="${l.y - 7}" width="${w}" height="14" rx="7" fill="${esc(l.bg)}"/><text x="${l.x}" y="${l.y + 3}" text-anchor="middle" font-size="10" font-weight="700" fill="${l.fg}">${esc(l.text)}</text></g>`; }).join("");
  return `<svg width="${L.W}" height="${L.H}" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true">${lines.join("")}${parts.join("")}${pinSvg}${lab}</svg>`;
}
/** Pure: the message's HTML from its state: the live stack card, or (resolved, with no card to sit under) the report as a line of its own (rxreport.mjs). */
export function rxCardHtml(st) { return st.done ? reportHtml(st, { own: true, map: !!snapshotLayout(st) }) : liveHtml(st); }

/* ------------------------------------------------------------------ the creatures and their Reactions */
const actorOf = d => (d?.documentName === "Actor" ? d : d?.actor ?? null);
const tokenOf = actor => actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;
/** The creatures a moment is about: { actor, token, at (where it is measured from: a token, or a place) }. */
const party = (actor, at = null) => (actor ? { actor, token: tokenOf(actor), at: at ?? tokenOf(actor) } : null);
/** v0.1.9: its name in this fight: "Goblin Sneak 2" when another creature has the same name, numbered as the Encounter Report does (damagelog.mjs). */
export const fightName = p => {
  const n = cleanName(p?.token?.name ?? p?.actor?.name ?? ""), c = globalThis.game?.combat;
  if (!c?.started || [...(c.combatants ?? [])].filter(x => cleanName(x.token?.name ?? x.name) === n).length < 2) return n;
  return fightNumbers(c).get(p.actor?.uuid) ?? n;
};
/** v0.0.275: a face for the message: the token's name and image, its side (the face's color), the token's uuid (the map overlay). */
export const faceOf = p => {
  if (!p?.actor && !p?.token) return null;
  const t = p.token, d = t?.document, name = fightName(p);
  return { name, ini: initials(name), img: tokenPic(d) || (p.actor?.img ?? ""), disp: Number(d?.disposition ?? 0), uuid: d?.uuid ?? p.actor?.uuid ?? "", actorUuid: p.actor?.uuid ?? "" };
};
/** v0.0.775 (Lucas, 2026-12-14; book, Chapter 7, Last Gasp): pure: a Reaction with the Last Gasp trait answers its user's own fall: used while Down
 *  (dying, Unconscious, dead), and its user needn't perceive the creature that took it Down. */
/** v0.0.887: pure: an Action with a trigger that is no Reaction and has no Reaction use: a Feature that goes off by itself (Kindling, Dying Flare). */
export const isAutoFeature = item => autoFeatureSys(item?.system);
export const isLastGasp = item => { const t = item?.system?.traits; return !!(t && (typeof t.has === "function" ? t.has("lastgasp") : [...t].includes("lastgasp"))); };

/** Why this creature can't use this Reaction now ("" when it can): spent, Down, no AP left. */
export async function blockedWhy(actor, item, { downOk = false } = {}) {
  const f = isFaded(actor, item);
  if (f?.faded) return f.why || "spent";
  if (isDown(actor) && !downOk && !isLastGasp(item)) return "Down";
  // v0.0.314 (book, Ch. 8, Staggered (Reactions)); v0.0.749: "Staggered: they can't use a Reaction"; E1: Staggered (Round) blocks a Round Reaction
  { const use = { item, reaction: true }, why = reactionsOffWhy(actor, use) || useBlockedWhy(actor, use); if (why) return why; }
  { const why = cantMoveWhy(item, { prone: hasCore(actor, "lowPosture"), immobilized: hasCore(actor, "forcedMoveLock") }); if (why) return why; }   // v0.1.7 (Slip Away while Prone)
  // v0.1.15: a Version whose price in an Effect can't be paid isn't one it can use
  const vs = item.system?.versions ?? [], paid = vs.filter(v => !spendCant(actor, v));
  if (vs.length && !paid.length) return spendCant(actor, vs[0]).replace(/^N/, "n");
  const can = paid.filter(v => !surgeShort(actor, item, v));   // and one whose Surge can't
  if (paid.length && !can.length) return `needs ${Math.min(...paid.map(v => surgeShort(actor, item, v)))} Surge`;
  try {
    const C = await import("./combat.mjs"), c = game.combat?.started ? C.combatantOf(actor, game.combat) : null;
    if (c) {
      const min = Math.min(...can.map(v => Number(v.ap) || 0));
      // v0.0.938 (book, Chapter 2, A Turn With 0 AP): no Action in that turn, not even a 0R Reaction, but a Last Gasp that costs 0R
      if (C.zeroApTurn(c, game.combat) && !(isLastGasp(item) && !(min > 0))) return "its turn started with 0 AP";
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
/** v0.0.513 (Sneak): is the subject sneaking, and Hidden or Unsensed from Hide to this reactor? */
const sneakHidden = (sj, tk) => {
  try {
    const cb = game.combat?.combatants?.find?.(c => c.actor === sj.actor || c.tokenId === (sj.token?.document?.id ?? sj.token?.id));
    if (!cb?.getFlag?.("twod12", "sneaking")) return false;
    return !!hideStateOf(sj.actor.getFlag?.("twod12", "hide"), tk.document?.id ?? tk.id);   // v0.0.848: "*" read too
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
/** Pure (v0.1.8): does a trigger say it is about its own creature: what it does, or what is done to it? */
/** Pure (v0.1.59): does this trigger name its user as the one who acts (in an `or` too)? */
const saysOwn = when => (Array.isArray(when) ? when : []).some(t => t === "user:is:self" || saysOwn(t?.or) || saysOwn(t?.and));
export const ownTrigger = when => (Array.isArray(when) ? when : []).some(t => t === "user:is:self" || t === "target:is:self" || (Array.isArray(t?.or) && ownTrigger(t.or)));
/** Did one of its Features that go off by themselves bring the event? The card behind it says its Action (a damage card, its name). */
const byAuto = (e, actor) => {
  const f = globalThis.game?.messages?.get?.(e.base?.msgId ?? "")?.flags?.[F], names = [f?.ccDmg?.name, e.base?.action].filter(Boolean);
  return [...(actor.itemTypes?.action ?? [])].some(it => isAutoFeature(it) && (f?.action?.itemId === it.id || names.includes(it.name)));
};
/** The squares to measure a party from (a token, a place, or a movement's squares). */
const placesOf = p => { const w = p?.at ?? p?.token; return Array.isArray(w) ? w : w ? [w] : []; };
/**
 * v0.0.770 (the Effect redesign, stage 7): the Reactions a moment triggers, each Action's `trigger` ({ moment, when }) read over the moment's facts
 * (rulequery.mjs momentFacts, triggerTest), seen by each creature of the combat. ev: { moment, point ("interrupt" | "trigger" | "any"), user (who
 * does it), targets (each creature it is done to), source { traits, direct, tier }, action, weapon (rulequery.mjs momentFacts), damage { pools, subtypes },
 * onlyBecomes (the damage once Guard is counted: only the Reactions that ask what it makes of the creature), noBecomes (the others), filter }; several moments at once:
 * ev.events. A party: { actor, token, at (a token, a place, a movement's squares), becomes, marks, tier }. What stays code (spec section 5): the
 * Distance line, Line of Effect, perceiving the target and the triggering creature, a Sneak's Hide, who may react at all.
 * Returns { rows, blocked, misses } (misses: each watching Reaction left out, with the first term that failed: the console line).
 */
export async function collectTriggered(ev) {
  const rows = [], blocked = [], misses = [], offers = offersReactions();
  const combat = globalThis.game?.combat ?? null;
  if (!combat?.started) return { rows, blocked, misses };
  const events = Array.isArray(ev.events) ? ev.events.map(e => ({ ...ev, ...e, events: undefined })) : [ev];
  const RQ = await import("./rulequery.mjs"), FC = await import("./facts.mjs"), OF = await import("./offer.mjs");
  let SN = null; try { SN = await import("./senses.mjs"); } catch (e) { SN = null; }
  for (const e0 of events) {
    const inUse = (e0.user ? partyIn(combat, e0.user) : true) && (!(e0.targets ?? []).length || (e0.targets ?? []).some(t => partyIn(combat, t)));
    if (!inUse) continue;
    const e = { ...e0, targets: (e0.targets ?? []).filter(t => t?.actor && partyIn(combat, t)) };
    for (const tk of globalThis.canvas?.tokens?.placeables ?? []) {
      const actor = tk.actor;
      if (!actor || !reactsIn(combat, tk)) continue;
      // a Down creature can't use a Reaction, but a Last Gasp one (book, Chapter 2, Your own fall; Chapter 7, Last Gasp: v0.0.775)
      const down = isDown(actor) || tk.combatant?.isDefeated || tk.combatant?.defeated;
      const own = !!e.user?.actor && actor.uuid === e.user.actor.uuid;   // a Reaction answers what another creature does (book, Chapter 2, Reactions)
      for (const item of actor.itemTypes?.action ?? []) {
        const tr = triggerFor(item.system?.trigger, e.moment);   // v0.0.868 (E14): its option at this moment (a trigger's own, or one of its `also`)
        if (!tr) continue;
        // v0.0.887 (Lucas, 2026-12-20: Kindling and Dying Flare "as a feature [...] an auto trigger thing"): a trigger on an Action that is no
        // Reaction (and has no Reaction use) is a Feature that goes off by itself, after the event: no Reaction Point, no question (isAutoFeature)
        // v0.0.889 (Lucas, 2026-12-20: "Option 2, do on all last stand cards"): a Last Gasp Reaction goes off by itself too, but it is still a
        // Reaction: what stops Reactions (Staggered, its Frequency spent, its cost) stops it (blockedWhy below)
        const auto = isAutoFeature(item) || (!!item.system.reaction && isLastGasp(item));
        if (!auto && !(item.system.reaction || item.system.reactionUse)) continue;
        if (!auto && !offers) continue;   // v0.1.50: the table offers no Reactions
        // v0.1.8 (Lucas, the Effects review, 9): one that goes off by itself answers its own creature too, when its trigger says so ("you down an enemy",
        // "you go Down"); never what such a Feature did (two that deal damage when you deal damage would never stop)
        // v0.1.59 (Cleave Through): a Reaction does too, but only when its trigger names its user as the one who acts ("your Action puts an enemy Down")
        if (own && !((auto ? ownTrigger(tr.when) : OWN_REACTION.includes(e.moment) && saysOwn(tr.when)) && !byAuto(e, actor))) continue;
        if (down && !isLastGasp(item)) continue;
        const kind = !auto && item.system.reactionKind === "interrupt" ? "interrupt" : "trigger";
        if (e.point && e.point !== "any" && kind !== e.point) continue;
        if (e.filter && !e.filter.has(`${actor.uuid}|${item.id}`)) continue;
        const when = Array.isArray(tr.when) ? tr.when : [];
        if (e.onlyBecomes && !FC.whenNames(when, "target:becomes")) continue;
        if (e.noBecomes && FC.whenNames(when, "target:becomes")) continue;   // asked once Guard is counted (applyToActor: the second Interrupt)
        const me = tk.document?.disposition;
        const dist = p => (p?.actor?.uuid === actor.uuid ? 0 : Math.min(Infinity, ...placesOf(p).map(w => tokenDistance(tk, w))));
        const party = p => (p?.actor ? { ...p, side: sideOf(me, dispOf(p), p.actor.uuid === actor.uuid), distance: Number.isFinite(dist(p)) ? dist(p) : null } : null);
        const user = party(e.user), targets = e.targets.map(party).filter(Boolean).sort((x, y) => (x.distance ?? 99) - (y.distance ?? 99));
        const userTok = e.user?.token ?? null;
        const rel = { "user:hears:self": () => (userTok && SN?.hears ? !!SN.hears(userTok, tk) : null) };
        const mf = RQ.momentFacts(e.moment, { self: actor, user, targets, action: e.action, weapon: e.weapon, source: e.source, damage: e.damage, applied: e.applied, rel, formula: raw => RQ.numberOf(raw, { actor, fallback: null, ...(String(raw).includes("@circle") ? { circle: counterTop(actor, item) } : {}) }) });
        const hurt = t => ({ "self:damaged:target": () => damagedLately(actor, t.actor) });
        const res = RQ.triggerTest(when, mf, { rel: hurt });
        if (res.answer !== "holds") { misses.push({ actor, item, why: res.miss?.words ?? res.answer }); continue; }
        if (item.system.takesTarget && targets.some(t => t.actor.uuid === actor.uuid)) { misses.push({ actor, item, why: "the Action targets them already" }); continue; }   // v0.1.34 (Interpose: "and not you")
        const self = { actor, token: tk, at: tk, side: null, distance: 0 };
        // v0.0.993 (Lucas: "I want players to be able to toggle when a reaction should be offered"): against the enemy that sets it off; when an ally or
        // the creature itself does, the enemy it is done to (offer.mjs)
        if (!auto) {
          const foe = p => p?.side === "enemy", vs = [user, res.target?.party, ...targets].find(foe) ?? null;
          const no = OF.offerWhy(OF.offerOf(item), OF.offerVs(vs)); if (no) { misses.push({ actor, item, why: no }); continue; }
        }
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
        if (reach && !(tDist <= reach.max && tDist >= reach.min)) { misses.push({ actor, item, why: `${cleanName(target.token?.name ?? target.actor.name)} is farther than its Distance`, far: { moment: e.moment, subject: held ?? user ?? target, target, ev: e } }); continue; }
        const row = { actor, token: tk, item, kind, auto, moment: e.moment, subject: held ?? user ?? target, target, dist: held?.distance ?? user?.distance ?? 0, fall: e.moment === "stateChange" || FC.whenNames(when, "target:becomes"),
          choice: to === "target" || !!item.system.heldDamage, role: roleOf(item, target.side), ev: e };
        // Feint's Critical, and an enemy that triggers no Reactions (Light Step: its movement; Never the Same Way Twice: its Actions): the row is blocked with why
        const trig = e.user?.actor ?? null;
        const feintBy = trig?.uuid && reactionsOffVs(actor, trig.uuid) ? trig : null;
        const quiet = !["turnStart", "turnEnd"].includes(e.moment) && trig?.uuid && user?.side === "enemy" ? quietBy(trig, e.moment === "movement" || e.moment === "entering", !!e.advance) : null;
        // book, A Reaction's Target: Line of Effect to its target; the target and the triggering creature perceived (Q5: not another creature its trigger names);
        // v0.0.775: a Last Gasp Reaction (its own fall: Dying Flare) needs no sight of who downed it (book, Chapter 7, Last Gasp)
        const ownFall = isLastGasp(item);
        if (auto) {
          const aw = (feintBy ? `Feinted: no Reactions vs. ${cleanName(feintBy.name)}` : "") || (quiet ? `${cleanName(quiet.name)}: triggers no Reactions` : "") || (item.system.reaction ? await blockedWhy(actor, item) : "");
          if (aw) blocked.push({ ...row, why: aw }); else rows.push(row);
          continue;
        }
        const why = (feintBy ? `Feinted: no Reactions vs. ${cleanName(feintBy.name)}` : "") || (quiet ? `${cleanName(quiet.name)}: triggers no Reactions` : "")
          || (to === "pick" || to === "group" ? "" : await reachWhy(item.system.traits, tk, target.token ?? null))   // v0.1.7: a [Visual] or [Auditory] Reaction
          || (await reactionSight(tk, to === "pick" || to === "group" ? null : (target.token ?? null), ownFall ? null : userTok)) || await blockedWhy(actor, item);
        if (why) blocked.push({ ...row, why }); else rows.push(row);
      }
    }
  }
  // v0.1.9 (book, Chapter 2: "You can react only once to the same Action"): one who reacted to this Action already isn't asked again
  for (let k = rows.length - 1; k >= 0; k--) if (!rows[k].auto && reactedTo(ev.base?.msgId, rows[k].actor.uuid)) blocked.push({ ...rows.splice(k, 1)[0], why: REACTED });
  rows.sort((x, y) => (kindRank(x) - kindRank(y)) || (x.dist - y.dist));
  // v0.0.772 (stage 7c): several events of one moment (the Effects one Action gives: effectGain) offer a Reaction once
  const once = list => { const seen = new Set(); return list.filter(r => { const k = `${r.actor.uuid}|${r.item.id}|${r.moment}`; if (seen.has(k)) return false; seen.add(k); return true; }); };
  // v0.0.995: the creatures one Action's damage waits on (damageMoments): a Reaction whose trigger holds for several is one row, its user picks which
  if (ev.each) {
    const key = r => `${r.actor.uuid}|${r.item.id}`, tag = (r, why = "") => ({ ...r, key: key(r), at: events.findIndex(e => e.targets?.[0]?.actor?.uuid === r.subject?.actor?.uuid), why });
    // v0.1.9: a Feature that goes off by itself is no question: it goes off for each creature
    const autos = []; for (const r of rows.filter(x => x.auto)) if (!autos.some(o => o.actor === r.actor && o.item === r.item && o.moment === r.moment && o.subject?.actor === r.subject?.actor)) autos.push(r);
    const picked = choicesOf(rows.filter(r => !r.auto).map(r => tag(r)), [...blocked.map(b => tag(b, shortWhy(b.why))), ...misses.filter(m => m.far).map(m => tag({ ...m, ...m.far }, "Too far"))]);
    return { rows: [...autos, ...picked], blocked: once(blocked.filter(b => !picked.some(r => r.key === key(b)))), misses };
  }
  return { rows: once(rows), blocked: once(blocked), misses };
}

/** The turn a moment came in: a lasting area's damage rounds later is no more "the same Action". */
const turnNow = () => { const c = globalThis.game?.combat; return c?.started ? `${c.id}:${c.round}:${turnAt(c)}` : ""; };
const REACTED = "already reacted to this Action";
/** v0.1.9: did this creature react to the Action of this card already? Read from the moments of its cards (the Action's, its damage's): the live ones
 *  here and the reports under them. but: the moment not to count (its own). A Last Gasp goes off by itself: it is never a row. */
export function reactedTo(msgId, actorUuid, but = "") {
  const rootOf = id => { const m = id ? globalThis.game?.messages?.get?.(id) : null; return m?.getFlag?.(F, "ccDmg")?.srcId || id || ""; };
  const root = rootOf(msgId);
  if (!root) return false;
  const now = turnNow(), did = st => st && st.id !== but && !st.cancelled && (st.turn ?? "") === now && st.rows?.some(r => r.actorUuid === actorUuid && r.state === "use" && ["run", "done", "spent"].includes(r.result));
  if ([...live.values(), ...finished.values()].some(L => rootOf(L.st.base?.msgId) === root && did(L.st))) return true;
  return (game.messages?.contents ?? []).slice(-60).some(m => rootOf(m.id) === root && hostedOf(m).some(did));
}

/* ------------------------------------------------------------------ the message and the stack (the client that holds the moment) */
const live = new Map();   // moment id -> { st, msg, resolve, timer }
const finished = new Map();   // v0.0.275: moment id -> { st, msg } once resolved (the damage that lands afterwards is written into it)
const pendingRuns = new Map();
export const timerMinutes = () => {
  try { if (!game.settings.get(F, "reactionTimerOn")) return 0; return Math.max(1, Number(game.settings.get(F, "reactionTimer")) || 1); } catch (e) { return 1; }
};
export function registerReactionSettings() {
  game.settings.register(F, "reactionTimerOn", { name: "Skip unanswered Reactions", hint: "Off: a Reaction waits for an answer, or for the GM.", scope: "world", config: true, type: Boolean, default: false });
  game.settings.register(F, "reactionTimer", { name: "Time to answer a Reaction (minutes)", hint: "Anyone can pause the clock on the Reaction's card.", scope: "world", config: true, type: Number, default: 1, range: { min: 1, max: 60, step: 1 } });
  // v0.0.347 (Lucas, playtest 4): the "No Reactions" line: on or off, and how long it stays (0: it stays)
  game.settings.register(F, "rxNobodyLine", { name: "\"No Reactions\" line in chat", hint: "When a creature had a Reaction but couldn't use it (no AP, or already spent).", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "rxNobodySeconds", { name: "\"No Reactions\" line: seconds shown", hint: "0: it stays.", scope: "world", config: true, type: Number, default: 5 });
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
    const keys = keyParts(ev.key), prev = Promise.all(keys.map(k => opening.get(k)));   // v0.1.9: a moment about several creatures has a key each
    const mine = new Promise(r => { release = r; });
    for (const k of keys) opening.set(k, prev.then(() => mine));
    await prev;
  }
  try {
    const found = await collectTriggered(ev), { rows, blocked } = found;
    // v0.0.771 (stage 7b; proposal section 5, item 10): one console line for every moment: what it offered and why each watching Reaction was left out
    if (rows.length || blocked.length || found.misses.length) console.log(`[twod12 Reactions] ${[ev.moment, ...(ev.events ?? []).map(x => x.moment)].filter(Boolean).join(" + ")}: offered ${rows.map(r => `${r.item.name} (${r.actor.name})`).join(", ") || "none"}${blocked.length ? `; blocked: ${blocked.map(b => `${b.item.name} (${b.actor.name}: ${b.why})`).join(", ")}` : ""}${found.misses.length ? `; left out: ${found.misses.map(m => `${m.item.name} (${m.actor.name}: ${m.why})`).join(", ")}` : ""}`);
    // v0.0.887: a Feature that goes off by itself is used at once, on its owner's client, before the stack is asked (it is no row of it)
    const autos = rows.filter(r => r.auto);
    if (autos.length) { rows.splice(0, rows.length, ...rows.filter(r => !r.auto)); for (const r of autos) await runAuto(r, ev); }
    if (!rows.length) { if (blocked.length) await postNobody(ev.plain ?? ev.lead, blocked); return { used: [] }; }
    const into = ev.key ? [...live.values()].find(L => keyParts(L.st.key).some(k => keyParts(ev.key).includes(k)) && !L.st.done && !L.st.resolving) : null;
    if (into) return joinMoment(into, ev, rows);
    const minutes = timerMinutes(), id = foundry.utils.randomID();
    // v0.0.638 (idea A: an Interrupt goes on top of the Reaction it answers): a moment brought by a Reaction that is resolving is that row's child
    const srcU = ev.user?.actor?.uuid ?? "";
    const here = srcU ? [...live.values()].map(L => ({ st: L.st, r: L.st.rows.find(x => x.result === "run" && x.actorUuid === srcU) })).find(x => x.r) : null;
    const parent = here ? { id: here.st.id, row: here.r.i, host: here.st.host } : srcU ? runningRowOf(srcU) : null;
    const st = {
      v: 2, id, host: game.user.id, hold: !!ev.hold, lead: ev.lead, turn: turnNow(), done: false, resolving: false, ready: false, paused: false, key: ev.key ?? "",
      parent: parent && parent.id !== id ? parent : null,
      base: { ...(ev.base ?? {}), back: ev.back ?? null, ...(isDown(actorOf(docSync(ev.base?.face?.actorUuid))) ? { wasDown: true } : {}) }, deadline: minutes ? Date.now() + minutes * 60000 : 0,
      rows: rows.map((r, i) => rowState(r, i, ev))
    };
    const msg = await ChatMessage.create({ content: rxCardHtml(st), flags: { [F]: { rx: st } } });
    // v0.1.27 (the third live run): its buttons are on the screen from here on, so it takes answers from here on. It did only after the flash below was
    // drawn: a Use pressed at once was lost, its button gone gray, and the stack went on waiting for it
    if (!msg) return { used: [] };   // no message, nobody to answer: nothing waits for it
    const L = { st, msg, resolve: null, timer: null }, over = new Promise(resolve => { L.resolve = resolve; });
    live.set(id, L);
    arm(L);
    if (st.parent) tellParent(st, "open");
    if (release) { release(); release = null; }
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
        if (p && !st.done) emitTriggerCallout(p);
      }
    } catch (e) { /* no fx */ }
    return await over;
  } finally { if (release) release(); }
}
const opening = new Map();   // v0.0.638: event key -> the promise the next moment of that event waits on (two moments opened at once join)
/** v0.0.638: pure: a creature's place in the combat's turns (999 when it has none). */
export function turnIndex(turns, tokenUuid, actorUuid) {
  const k = (turns ?? []).findIndex(c => (tokenUuid && (c?.token?.uuid === tokenUuid || c?.tokenUuid === tokenUuid)) || (!!actorUuid && c?.actor?.uuid === actorUuid));
  return k < 0 ? 999 : k;
}
const HELD_TIERS = ["t1", "t2", "t3"];
/** Pure (v0.1.42): what a chip of the Reaction can ask of the Action it answers (a chip's when:, inline.mjs chipsNow): its traits, was it Overcast, does it roll or ask a Save. */
const heldFacts = a => { const x = useFactsOf(null, a?.item ?? null, a ?? {}).get("action") ?? {}, s = a?.item?.system ?? {}; return { traits: [...new Set([...(s.traits ?? []), ...(a?.traits ?? [])])], ranks: s.ranks ?? "", slug: x.name ?? "", ...Object.fromEntries(["ap", "freq", "reaction", "paid", "moved", "released", "overcast", "rolls"].map(k => [k, x[k] ?? a?.[k] ?? null])) }; };
/** Pure (v0.0.991): a Reaction that rolls nothing and gives no attack to make (Rebuke): no later card is its result. */
export const neverRolls = item => { const vs = item?.system?.versions ?? []; return vs.length > 0 && vs.every(v => v.noTiers && !(v.fx?.all ?? []).length && !/@(?:Use|Effect)\[/.test(`${v.effects ?? ""} ${v.after ?? ""}`)); };
/** Pure (v0.1.6; Lucas: "After Heckle is resolved, one must click Continue"): could this Reaction deal damage, itself or by an attack it lets you make? Without it, its row waits for none. */
export const mayDamage = item => !item?.system?.versions?.length || item.system.versions.some(v => (!v.noTiers && v.t1 === undefined) || [v.t1, v.t2, v.t3].some(t => t?.length) || /@(?:Use|Damage|Save|Roll)\[|\[[VR]\]/.test(`${v.effects ?? ""} ${v.after ?? ""} ${v.x1 ?? ""} ${v.x2 ?? ""} ${v.x3 ?? ""}`));
/** A row of the stack from a Reaction found by collectTriggered. answers (v0.1.42): its Tiers do something to the Action itself, so its Tier 1 is no miss. */
function rowState(r, i, ev) {
  const f = faceOf({ actor: r.actor, token: r.token }) ?? {}, tf = faceOf(r.target) ?? {};
  const row = {
    i, moment: r.moment, actorUuid: r.actor.uuid, name: f.name ?? r.actor.name, img: f.img ?? "", ini: f.ini ?? initials(r.actor.name), disp: f.disp ?? 0, tokenUuid: f.uuid ?? "",
    itemId: r.item.id, itemName: r.item.name, trigger: String(r.item.system.triggerText ?? ""), kind: r.kind, role: r.role ?? "other", ...(r.moment === "actionUse" && HELD_TIERS.some(t => r.item.system.heldAction?.[t]) ? { answers: true } : {}), fall: !!r.fall, noRoll: neverRolls(r.item), dealsNone: !mayDamage(r.item),
    ap: Math.min(...(r.item.system.versions ?? [{ ap: 0 }]).map(v => Number(v.ap) || 0)),
    sourceUuid: (r.ev ?? ev).user?.token?.document?.uuid ?? (r.ev ?? ev).user?.actor?.uuid ?? "",   // v0.0.409: the triggering creature (Shield of Faith's Provoked)
    targetUuid: r.target.token?.document?.uuid ?? r.target.actor.uuid, targetActorUuid: r.target.actor?.uuid ?? "", targetName: fightName(r.target), targetImg: tf.img ?? "", targetDisp: tf.disp ?? 0,
    turn: turnIndex(globalThis.game?.combat?.turns, f.uuid ?? r.token?.document?.uuid, r.actor.uuid),   // v0.0.638: the turn order
    heldTargets: ev.heldTargets ?? [],   // v0.0.684 (E7): the held Action's targets ({ uuid, actorUuid, name }), for the Reaction's vs:held chip
    held: (r.ev ?? ev).action?.item ? { dc: (r.ev ?? ev).action.dc ?? null, circle: (r.ev ?? ev).action.circle ?? null, name: (r.ev ?? ev).action.item?.name ?? "", ...heldFacts((r.ev ?? ev).action) } : null,   // v0.1.37: the held Action's own DC and Circle, for a Reaction that rolls against it
    answerer: answererFor(r.actor)?.id ?? game.user.id, state: "wait", order: 0, result: "", color: "", out: null
  };
  if (!ev.each) return row;
  row.subjectUuid = r.subject?.actor?.uuid ?? "";   // v0.0.995: whose damage it is about
  if (!r.among) return row;
  // v0.0.995: its user picks one of these; until then it has no target
  const cut = { halve: ["B", "M"], halveVigor: ["B"] }[r.item.system.heldDamage] ?? null, sides = new Set(r.among.map(x => x.target?.side));
  const less = heldLessOf(r.item);
  row.ask = cut ? "Who takes half?" : less ? `Who takes ${less} less?` : `Which ${sides.size === 1 ? { ally: "ally", enemy: "enemy" }[[...sides][0]] ?? "creature" : "creature"}?`;
  row.opts = r.among.map(x => optState(x, cut, less));
  return { ...row, ...NO_TARGET };
}
const NO_TARGET = { targetUuid: "", targetActorUuid: "", targetName: "", targetImg: "", targetDisp: 0, subjectUuid: "" };
const cloneHeld = a => ({ B: { ...a.B }, M: { ...a.M }, ...(a.subs ? { subs: structuredClone(a.subs) } : {}) });
/** v0.0.995: what this damage would make of a PC, its Guard counted ("Bloodied", "Strained", "Down"); an NPC's state is not told. */
export function stateWord(actor, a, ig = 0) {
  const s = actor?.system ?? {}, d = s.damage ?? {}, n = k => Number(d[k]) || 0;
  if (!actor || actor.type === "npc" || s.handStates) return "";
  const left = absorbGuardIgnoring(s.guard, cloneHeld(a), ig).a;
  const now = [n("bodyLethal") + n("bodyNonlethal"), n("mindLethal") + n("mindNonlethal")], add = [left.B.l + left.B.n, left.M.l + left.M.n];
  const box = boxesOf(s), was = statesOf(box, now[0], now[1]), will = statesOf(box, now[0] + add[0], now[1] + add[1]);
  if (wouldGoDown(actor, left)) return "Down";
  return [!was.bloodied && will.bloodied ? "Bloodied" : "", !was.strained && will.strained ? "Strained" : ""].filter(Boolean).join(" and ");
}
/** One creature a Reaction can be used for: its target, what waits on it, and what would be left of it (cut: the pools this Reaction halves). */
function optState(x, cut, less = 0) {
  const t = faceOf(x.target) ?? {}, a = x.ev?.held ?? { B: { l: 0, n: 0 }, M: { l: 0, n: 0 } }, b = cloneHeld(a);
  if (cut) halveHeld(b, cut);
  if (less) lowerHeld(b, [{ n: less }]);
  return { targetUuid: x.target.token?.document?.uuid ?? x.target.actor.uuid, targetActorUuid: x.target.actor.uuid, targetName: fightName(x.target), targetImg: t.img ?? "", targetDisp: t.disp ?? 0,
    subjectUuid: x.subject?.actor?.uuid ?? "", why: x.why || "", held: bTotal(a), ...(x.ev?.landed ? { took: x.ev.landed.dealt } : {}), ...(cut || less ? { after: bTotal(b) } : {}), state: x.why ? "" : x.ev?.landed ? x.ev.landed.state : stateWord(x.subject?.actor, b, x.ev?.ig) };
}
/** Pure (v0.0.995): the creature picked for a waiting Reaction becomes its target. n: its place in opts (one that can be picked). False when it can't. */
export function pickOption(r, n) {
  if (!r?.opts) return true;
  const o = Number.isInteger(n) ? r.opts[n] : null;
  if (!o || o.why) return false;
  for (const k of Object.keys(NO_TARGET)) r[k] = o[k];
  return true;
}
/** v0.0.638: a later moment of the same event joins the live stack: its rows are added (waiting), the stack waits for them, and its caller
 *  gets the stack's result when the whole stack resolves. */
function joinMoment(L, ev, rows) {
  const st = L.st, have = new Set(st.rows.map(r => `${r.actorUuid}|${r.itemId}`));
  // v0.0.771: a Reaction already in the stack (Judge's 0R from the Down and from its mark ending) isn't added twice
  for (const r of rows) { const k = `${r.actor.uuid}|${r.item.id}`; if (have.has(k)) continue; have.add(k); st.rows.push(rowState(r, st.rows.length, ev)); }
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
  else if (finished.has(id)) rewrite(L);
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
    if (!mayAnswer || r.state !== "wait" || (choice === "use" && !pickOption(r, extra.pick)) || !answerGroup(st.rows, i, choice)) return;   // v0.0.275: once per triggering Action: one Use answers the creature's group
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
  for (const r of st.rows) if (r.state === "use") r.was = "use";   // v0.0.930: the report still names what was on the stack
  skipAll(st.rows);
  st.done = true; st.cancelled = true; st.resolving = false; st.resolvedAt = Date.now(); st.closed = "Cancelled by the GM.";
  live.delete(st.id);
  try { O.dropOverlay(st.id); } catch (e) { /* no canvas */ }
  try { dropStackMoment(st.id); } catch (e) { /* no DOM */ }
  if (!deleted) { if (reportRows(st).length) await settle(st, L.msg); else await redraw(L); }
  if (st.parent) tellParent(st, "done");
  L.resolve({ id: "", used: [], cancelled: true });
}
function arm(L) {
  if (L.timer) clearTimeout(L.timer);
  L.timer = L.st.deadline && !L.st.paused ? setTimeout(() => hostAnswer(L.st.id, -1, "timeout", game.user.id), Math.max(0, L.st.deadline - Date.now())) : null;
}
const docSync = uuid => { if (!uuid) return null; try { return fromUuidSync(uuid); } catch (e) { return null; } };
/** v0.0.275: the triggering creature dropped (the book: an invalid target; the others still lose the AP). */
const sourceDown = st => { const u = st.base?.face?.actorUuid; const a = u ? actorOf(docSync(u)) : null; return st.base.wasDown ? ["unconscious", "dead"].some(k => a?.statuses?.has?.(k)) : isDown(a); };   // v0.1.42: a Desperate creature acts at 0: it hasn't gone Down
/** v0.0.638 (Lucas, 2026-12-03, idea A, default 10): pure: is this row spent because the triggering creature dropped (or its held damage never
 *  lands)? Only a Reaction aimed at the triggering creature of an Action that creature is still making (a Strike or a damage held, a movement,
 *  a Strike made); never one about a creature that went Down (selfDowned, markedDown, a landed damage, a turn's end). */
export const STILL_MAKING = ["strike", "damage", "down", "move", "stand", "against"];
export function spentByDrop(st, r, srcDown) {
  const b = st?.base ?? {};
  if (!r || b.keepDown || r.fall || !STILL_MAKING.includes(b.kind)) return false;   // v0.0.771: a Reaction to a creature going Down (its trigger names it)
  const src = b.face?.actorUuid;
  if (!src) return false;
  const aimed = r.targetActorUuid ? r.targetActorUuid === src : [b.face?.uuid, src].includes(r.targetUuid);
  return aimed && (!!b.never || !!srcDown);
}
/** v0.0.275: where the tokens stand when it resolves (the resolved message's snapshot). */
function freezePositions(st) {
  const pos = {}, put = uuid => { const d = docSync(uuid), t = d?.object ?? actorOf(d)?.getActiveTokens?.()[0]; if (t?.center) pos[uuid] = { x: Math.round(t.center.x), y: Math.round(t.center.y) }; };
  for (const r of st.rows) if (r.state === "use") { put(r.tokenUuid); put(r.targetUuid); }
  put(st.base?.face?.uuid); put(st.base?.target?.uuid); for (const t of st.base?.targets ?? []) put(t.uuid);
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
    const data = { actorUuid: r.actorUuid, itemId: r.itemId, targetUuid: r.targetUuid, targetName: r.targetName, sourceUuid: r.sourceUuid ?? "", notEngagedBy: r.moment === "entering" ? r.targetUuid : "", heldTargets: r.heldTargets ?? [], held: r.held ?? null };
    // v0.0.275 (the book, Chapter 2): the triggering creature dropped before this one resolved: its Reaction is spent (the AP lost), nothing is rolled
    // v0.0.637 (Fable's reading of the stack, 2026-12-03): not when the moment is about a creature that went Down on purpose (base.keepDown: the mark
    // fell, Judge's 0R; a Dying Flare with no attacker): its "triggering creature" is the fallen one, and the Reaction was spent with nothing asked
    if (spentByDrop(st, r, sourceDown(st))) {
      if (st.hold) st.base.never = true;
      let res = { ok: false }; try { res = who === game.user.id ? await runHere({ ...data, spend: true }) : await runRemote(who, { ...data, spend: true }); } catch (e) { console.warn("twod12 | Reaction", e); }
      r.result = "spent"; r.out = { spent: true, paid: !!res.ok };
      used.push({ moment: r.moment, actorUuid: r.actorUuid, itemId: r.itemId, ok: false, spent: true });
      continue;
    }
    // v0.1.9: two moments open at once: what another one spent since this was offered, it can't use again (no AP is paid)
    const late = await lateWhy(st, r);
    if (late) {
      r.result = "failed"; used.push({ moment: r.moment, actorUuid: r.actorUuid, itemId: r.itemId, ok: false });
      try { await ChatMessage.create({ content: sysLine("fa-hourglass-end", nobodyLine([{ actor: { name: r.name }, item: { name: r.itemName }, why: late }]), "rxnote") }); } catch (e) { /* no chat */ }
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
    if (!res.skipped && r.role === "attack" && !r.dealsNone && res.ok && Number(res.tier) !== 1 && !r.landed) { r.waitLand = true; await redraw(L); }
    // (the GM's Continue on a row that ran only stops the waiting: it was used)
    if (!res.skipped) { const w = await waitKids(L, r, skipped); if (w.skipped && !res.ok) res = { ...res, skipped: true }; }
    r.waitLand = false;
    L.skipRun = null;
    r.result = res.skipped ? "skipped" : res.ok ? "done" : "failed";
    // v0.0.275: what it did, for the resolved message (the tier its roll card shows, a creature it took Down); nothing guessed
    const tgt = actorOf(docSync(r.targetUuid));
    r.out = { tier: Number(res.tier) || 0, crit: !!res.crit, down: r.role === "attack" && isDown(tgt) };
    // v0.0.899 (Lucas, 2026-12-21, Not One Step: "build the movement stop"), v0.1.42 (Eclipse): what this Tier does to the Action it answers (heldAction): a
    // movement ends here; an Action about to be used is its user's to stop (actions.mjs, by heldDoes)
    let does = "";
    if (res.ok && HELD_ACTION_AT.includes(r.moment)) {
      let it = null; try { const d = await fromUuid(r.actorUuid); it = (d?.documentName === "Actor" ? d : d?.actor)?.items?.get?.(r.itemId) ?? null; } catch (e) { it = null; }
      does = doesAt(it?.system, r.out.tier); if (does === "cancelStretches" && r.held?.overcast === false) does = "";   // it had none
      if (r.moment === "actionUse") { if (does) r.out.does = does; }
      else if (does === "disrupt") { try { r.out.disrupted = await disruptMove(st, it); } catch (e) { console.warn("twod12 | a disrupted movement", e); } }
    }
    used.push({ moment: r.moment, actorUuid: r.actorUuid, itemId: r.itemId, ok: !!res.ok, subjectUuid: r.subjectUuid ?? "", targetUuid: r.targetUuid ?? "", tokenUuid: r.tokenUuid ?? "", less: Number(res.less) || 0, ...(does ? { does } : {}) });
  }
  if (st.hold && st.base?.face?.actorUuid && sourceDown(st)) st.base.never = true;
  st.resolving = false; st.done = true; st.resolvedAt = Date.now(); st.at = -1;
  if (st.parent) tellParent(st, "done");
  freezePositions(st);
  // v0.0.392 (Lucas: "When no reaction is taken, just remove the reaction chat message to unclutter the chat")
  try { dropStackMoment(st.id, st); } catch (e) { /* no DOM */ }
  if (!st.rows.some(r => r.state === "use")) {
    try { (await import("./enclog.mjs")).logReactionMoment(st); } catch (e) { /* no log */ }
    try { await L.msg?.delete(); } catch (e) { console.warn("twod12 | Reactions message", e); }
    live.delete(st.id); finished.set(st.id, { st, msg: null });
    if (finished.size > 20) finished.delete(finished.keys().next().value);
    L.resolve({ id: st.id, used, never: !!st.base?.never });
    return;
  }
  const F2 = await settle(st, L.msg);
  L.msg = F2.msg;
  try { (await import("./enclog.mjs")).logReactionMoment(st); } catch (e) { /* no log */ }
  live.delete(st.id);
  // what a Reaction set on another creature (a Guard, a reduction) comes back through the GM: a moment for it to arrive before the damage lands
  if (used.some(u => u.ok)) await new Promise(r => setTimeout(r, 500));
  L.resolve({ id: st.id, used, never: !!st.base?.never });
  if (st.base?.back?.resume) offerMoveResume(st);
}
/** v0.1.9: why a Reaction answered "Use" can't be used any more as it resolves ("" when it can): this Action was answered already, it is spent, no AP. */
async function lateWhy(st, r) {
  if (reactedTo(st.base?.msgId, r.actorUuid, st.id)) return REACTED;
  const actor = actorOf(docSync(r.actorUuid)), item = actor?.items?.get?.(r.itemId);
  if (!item?.system?.reaction) return "";
  // its user going Down since (another Reaction's damage) is not asked here: the book decides them together
  try { return await blockedWhy(actor, item, { downOk: true }); } catch (e) { return ""; }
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
 * info: { final, blocked (Guard and reductions gained while it was held), cuts: [{ uuid, name, v, how }], never }.
 */
export async function noteLanded(ids, info = {}) {
  for (const id of [ids].flat().filter(Boolean)) {
    const F2 = finished.get(id);
    if (!F2) continue;
    const st = F2.st, b = st.base ?? (st.base = {});
    if (info.never) b.never = true;
    const mine = b.targets?.find(t => t.actorUuid === info.actorUuid) ?? null;   // v0.0.995: one of the creatures it waited on
    if (Number.isFinite(info.final)) { if (mine) mine.final = info.final; else if (!b.targets) b.final = info.final; }
    // v0.0.930: what each Reaction took off (a half, a shared damage, its reduction): damage.mjs names each one's creature and Action
    const rows = st.rows.filter(r => r.state === "use" && r.result === "done" && (!b.targets || r.subjectUuid === info.actorUuid));
    for (const c of info.cuts ?? []) {
      const r = rows.find(x => x.actorUuid === c.uuid && x.itemName === c.name) ?? rows.find(x => x.actorUuid === c.uuid);
      if (r && c.v > 0) r.out = { ...(r.out ?? {}), blocked: (Number(r.out?.blocked) || 0) + c.v, ...(c.how ? { how: c.how } : {}) };
    }
    const prot = rows.filter(r => r.role === "protect" && !(r.out?.blocked > 0));
    const off = Number(info.blocked) || 0;
    if (prot.length === 1 && off > 0) prot[0].out = { ...(prot[0].out ?? {}), blocked: off };   // a Guard it gave: nobody else's in this moment
    for (const r of st.rows) if (r.state === "use" && r.role === "attack" && r.out && !r.out.spent && isDown(actorOf(docSync(r.targetUuid)))) r.out.down = true;
    await rewrite(F2);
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
    if (r.state !== "use" || r.role !== "attack" || r.noRoll || r.out?.spent || r.out?.tier || r.actorUuid !== a.actorUuid) continue;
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
/** The report written again where it stands: under its card (hostId), or as its own line. */
async function rewrite(F2) {
  if (F2?.hostId) { await putReport(F2.hostId, F2.st); return; }
  if (!F2?.msg?.update) return;   // v0.0.463: its message is gone
  try { await F2.msg.update({ content: rxCardHtml(F2.st), [`flags.${F}.rx`]: F2.st }); } catch (e) { console.warn("twod12 | Reactions message", e); }
}
/** v0.0.930 (Lucas: "Put it under the attack's card"): the resolved moment's report goes under the card that set it off (base.msgId), and the
 *  moment's own message goes; with no such card it is that message, at the bottom of the chat. */
async function settle(st, msg) {
  const hostId = st.base?.msgId && await putReport(st.base.msgId, st) ? st.base.msgId : "";
  if (hostId) { try { await msg?.delete(); } catch (e) { console.warn("twod12 | Reactions message", e); } }
  const F2 = { st, hostId, msg: hostId ? null : await toBottom(msg, st) };
  finished.set(st.id, F2);
  if (finished.size > 20) finished.delete(finished.keys().next().value);
  return F2;
}
/** v0.0.932: the damage of a card was undone or changed for this creature (ccdamage.mjs): the reports about it say so (applied again, it gets its own). */
export async function undoReports(msg, actorUuid) {
  for (const st0 of hostedOf(msg)) {
    const several = st0.base?.targets;
    if (st0.base?.undone || !(several ?? [st0.base?.target]).some(t => t?.actorUuid === actorUuid && !t.undone) || !["strike", "damage", "down", "landed"].includes(st0.base.kind)) continue;
    const st = finished.get(st0.id)?.st ?? foundry.utils.deepClone(st0);
    if (several) for (const t of st.base.targets) if (t.actorUuid === actorUuid) t.undone = true;
    if (!several || st.base.targets.every(t => t.undone)) st.base.undone = true;
    await putReport(msg.id, st);
  }
}
/** v0.0.930: pure: is this new Action card the one a held moment was waiting for (Heckle, Shield Wall: they answer before the Action's roll)? */
export function answersCard(st, action, now = Date.now()) {
  const b = st?.base ?? {};
  return !!(st?.done && !st.closed && !b.never && !b.msgId && b.itemId && action?.actorUuid && action.actorUuid === b.face?.actorUuid && action.itemId === b.itemId && now - (st.resolvedAt ?? 0) < 5 * 60000);
}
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
    // v0.0.930: the Action a moment held is out: its report moves under that card
    // v0.0.932: not when nobody used one; and a card posted again (a [Chain] card moved to the bottom) carries its reports: they are found there
    for (const id of Object.keys(msg.getFlag(F, "rxr") ?? {})) { const F2 = finished.get(id); if (F2?.hostId) F2.hostId = msg.id; }
    for (const F2 of finished.values()) if (F2.msg && !F2.hostId && answersCard(F2.st, ac)) {
      F2.st.base.msgId = msg.id;
      setTimeout(async () => { const own = F2.msg; if (!await putReport(msg.id, F2.st)) return; F2.hostId = msg.id; F2.msg = null; try { await own?.delete(); } catch (e) { /* gone */ } }, 300);
    }
    for (const F2 of finished.values()) {
      const hits = lateTier(F2.st, msg);
      if (!hits.length) continue;
      for (const h of hits) { h.r.out = { ...(h.r.out ?? {}), tier: h.tier, crit: h.crit }; if (h.r.result === "failed") h.r.result = "done"; }
      // v0.0.278: under the roll card that gave the result
      setTimeout(async () => { if (F2.hostId) await rewrite(F2); else F2.msg = await toBottom(F2.msg, F2.st); }, 300);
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
/** v0.0.887: a Feature that goes off by itself (isAutoFeature): used on its owner's client (the GM's for an NPC), with no question. */
async function runAuto(r, ev) {
  const st = rowState(r, 0, ev), who = game.users.get(st.answerer)?.active ? st.answerer : (answererFor(r.actor)?.id ?? game.user.id);
  const data = { actorUuid: st.actorUuid, itemId: st.itemId, targetUuid: st.targetUuid, targetName: st.targetName, sourceUuid: st.sourceUuid, notEngagedBy: "", heldTargets: st.heldTargets, held: st.held ?? null, byItself: true };
  try { return who === game.user.id ? await runHere(data) : await runRemote(who, data); } catch (e) { console.warn("twod12 | a Feature that goes off by itself", e); return { ok: false }; }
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
  if (item.system.reactsTo === "pick") {
    if (item.system.marksTarget) { const { askMarkAtStart } = await import("./encstart.mjs"); return { ok: !!(await askMarkAtStart(actor, item, { when: "down", ap: ap0, asR: true })) }; }
    const { useAction } = await import("./actions.mjs");
    return { ok: (await useAction(actor, item, rxUse ? { asReaction: true, free: ap0 === 0, ap: ap0 } : {})) === true };
  }
  // v0.0.543 (Lucas, playtest 13: Dying Flare "glitched, targeting the Wisp"): a Reaction about its owner (the triggering creature is itself) is not
  // aimed at its owner: its targets are its Area's (or none), so the user's targets are cleared instead
  // v0.0.736 (Rooted Line: "You and each ally within your Reach"): "Used on: you and each ally within N": the user's targets become its owner and
  // every creature of its side within N, whoever the moment is about (v0.0.771: N is the distance its trigger says: groupRange)
  const group = item.system.reactsTo === "group";
  if (group) {
    try {
      const me = tokenOf(actor), toks = groupTargets(me, globalThis.canvas?.tokens?.placeables ?? [], await groupRange(item, actor), tokenDistance);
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
    ok = (await useAction(actor, item, { triggerUuid: data.sourceUuid || "", notEngagedBy: data.notEngagedBy || "", heldTargets: data.heldTargets ?? [], held: data.held ?? null, ...(selfRx && item.system.reactsTo === "target" ? { onSelf: true } : {}), ...(data.byItself ? { skipDialog: true, byItself: true } : {}), ...(rxUse ? { asReaction: true, free: ap0 === 0, ap: ap0 } : {}) })) === true;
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
  const less = Math.max(0, ...fresh.map(m => m.getFlag?.(F, "action") ?? m.flags?.[F]?.action).filter(a => a?.actorUuid === actor.uuid && a.itemId === item.id).map(a => Number(a.cut) || 0));   // v0.1.34: a stretch's own damage cut
  return { ok, tier, crit, less };
}
/** v0.0.771 (stage 7b): how far a "you and each ally" Reaction reaches: the distance its trigger says of the ally (an atMost on target:distance, a
 *  number or a formula: "reach"), else its Distance line; 0: none. */
export async function groupRange(item, actor) {
  const find = t => (Array.isArray(t) ? t.map(find).find(x => x !== undefined) : t && typeof t === "object" ? (t.atMost?.[0] === "target:distance" ? t.atMost[1] : find(t.or ?? t.and ?? (t.not !== undefined ? [t.not] : []))) : undefined);
  const raw = find(triggerOptions(item?.system?.trigger).map(o => o.when));
  if (raw !== undefined) { if (typeof raw === "number") return raw; try { return Math.max(0, Number((await import("./rulequery.mjs")).numberOf(String(raw), { actor })) || 0); } catch (e) { return 0; } }
  return distanceReach(item, actor)?.max ?? 0;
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
  if (data.type === "rxAnswer") return hostAnswer(data.id, data.row, data.choice, data.from, { ids: data.ids, pick: data.pick });
  if (data.type === "rxReport") { if (game.user.isGM) await putReport(data.msgId, data.st); return; }   // v0.0.930: a report under a card its user can't change
  if (data.type === "rxBackMark") return markBack(data.msgId, data.resume ?? null);
  if (data.type === "rxKid") return noteKid(data.id, data.row, data.kid ?? {});   // v0.0.638: a child moment opened or resolved
  if (data.type === "rxMarkDown") { const m = actorOf(await fromUuid(data.markerUuid)), f = actorOf(await fromUuid(data.fallenUuid)); if (m && f) await markedDownMoment(m, f, { here: true, kind: data.kind ?? "" }); return; }
  if (data.type === "rxRun") { let res = { ok: false }; try { res = await runHere(data.data); } catch (e) { console.warn("twod12 | Reaction", e); } game.socket.emit(SOCKET, { type: "rxRunDone", userId: data.from, reqId: data.reqId, ok: res.ok, tier: res.tier ?? 0, crit: !!res.crit, less: res.less ?? 0 }); return; }
  if (data.type === "rxRunDone") { const r = pendingRuns.get(data.reqId); if (r) { pendingRuns.delete(data.reqId); r({ ok: !!data.ok, tier: Number(data.tier) || 0, crit: !!data.crit, less: Number(data.less) || 0 }); } }
}
/** Sends a choice to the client that holds the moment (or answers it here). */
function send(st, choice, row = -1, extra = {}) {
  if (st.host === game.user.id) return hostAnswer(st.id, row, choice, game.user.id, extra);
  if (!game.users.get(st.host)?.active) return ui.notifications.warn("Its host has left: it can't be answered.");
  game.socket.emit(SOCKET, { type: "rxAnswer", userId: st.host, id: st.id, row, choice, from: game.user.id, ...extra });
}
/** A click on the message: Use, Pass (the row's owner), Skip all others and Resolve (the GM), the clock (the GM or one who answers a row):
 *  sent to the client that holds the moment. The Action's name opens its sheet; Move back is done by the clicker; the fold and the snapshot are local. */
export async function rxClick(msg, b, ev = null) {
  const st = reportState(msg, b);
  if (!st) return;
  const k = b.dataset.twod12, row = Number(b.dataset.row ?? -1);
  if (k === "rxPan") return panTo(st);
  if (k === "rxOpen") return openRowItem(st.rows[row]);
  if (k === "rxBack") return moveBack(msg, st, !!(ev ?? globalThis.event)?.shiftKey);
  if (st.done) return;
  const choice = { rxCancel: "cancel", rxUse: "use", rxPass: "pass", rxPassAll: "passAll", rxSkip: "skipAll", rxUp: "up", rxDown: "down", rxPause: "pause", rxBegin: "resolve" }   /* v0.0.783 (Lucas, [Chain] Q8): the button is Begin, was Resolve */[k];
  if (!choice) return;
  await send(st, choice, row, b.dataset.pick !== undefined ? { pick: Number(b.dataset.pick) } : {});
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
/** v0.1.42 (Eclipse, Not One Step): pure: what this Reaction's Tier does to the Action it answers (system.heldAction: "disrupt", "cancelStretches"; "": nothing). */
export const doesAt = (sys, tier) => sys?.heldAction?.[`t${Number(tier) || 0}`] || "";
/** Pure: what the Reactions used at "an Action would be used" did to it, together: to disrupt it counts over cancelling its stretches. */
export const heldDoes = res => { const all = (res?.used ?? []).filter(u => u.ok).map(u => u.does); return all.includes("disrupt") ? "disrupt" : all.includes("cancelStretches") ? "cancelStretches" : ""; };
/**
 * v0.0.899 (book, Chapter 2, Disrupting Actions: "a disrupted movement ends in the square the creature was in"): the mover goes back to the square
 * where the Reaction came (the moment's Move back square, with no square refunded) and its movement ends (movestate.mjs "ended"). In another creature's
 * space it goes back to the last square of its path where it could have ended (Chapter 3; the audit, R2-003). Returns true when done.
 */
export function lastEndable(path, at, taken = () => false) {
  const list = path ?? [], i = list.findIndex(p => Math.abs(p.x - at.x) <= 1 && Math.abs(p.y - at.y) <= 1);
  if (i < 0) return at;
  for (let k = i; k > 0; k--) if (!taken(list[k])) return { x: list[k].x, y: list[k].y };
  return { x: list[0].x, y: list[0].y };   // where it started: always its own
}
export async function disruptMove(st, item) {
  const b = st.base?.back ?? st.back;
  if (!b || b.used) return false;
  let doc = null; try { doc = await fromUuid(b.tokenUuid); } catch (e) { doc = null; }
  if (!doc) return false;
  b.used = true;
  const { creaturesIn } = await import("./corners.mjs"), { deadTok } = await import("./move.mjs"), T = await import("./template.mjs"), w = Math.max(1, Math.round(doc.width || 1)), h = Math.max(1, Math.round(doc.height || 1));
  const taken = sq => { const tl = T.cellAt({ x: sq.x + 2, y: sq.y + 2 }); for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) if (creaturesIn({ i: tl.i + i, j: tl.j + j }, [doc.id]).some(t => !deadTok(t))) return true; return false; };
  const to = lastEndable(st.base?.path, { x: b.x, y: b.y }, taken);
  if (Math.abs((doc.x ?? 0) - to.x) > 1 || Math.abs((doc.y ?? 0) - to.y) > 1) await doc.update({ x: to.x, y: to.y }, { twod12Move: "undo", animate: true });
  try { const { clearMoveUndo } = await import("./move.mjs"); await clearMoveUndo(doc.id); } catch (e) { /* no move module */ }
  const c = game.combat?.combatants?.get?.(b.combatantId) ?? game.combat?.combatants?.find?.(x => x.tokenId === doc.id);
  if (c) { try { const { endMoveState, stopsOf } = await import("./movestate.mjs"); await endMoveState(c, "ended", { [`flags.${F}.stops`]: stopsOf(c) + 1 }); } catch (e) { console.warn("twod12 | a disrupted movement", e); } }
  try { await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(cleanName(doc.name))}</b>'s movement is disrupted by ${esc(item?.name ?? "a Reaction")}: it ends here.`, "rxnote") }); } catch (e) { /* no chat */ }
  return true;
}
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
  const cost = whole ? (b.totalCost ?? (b.total || steps)) : (chosen ? chosen.cost : b.cost) ?? steps;   // v0.1.25: what those squares had cost
  const to = whole ? (b.start ?? { x: b.x, y: b.y }) : (chosen ? { x: chosen.x, y: chosen.y } : { x: b.x, y: b.y });
  // v0.0.498 (Pass 3): reset Foundry V14's movement ruler/history for this drag and clear Ctrl+Z undo stack
  // v0.0.881 (the Ash Cult report: the Ash Priest's Advance logged twice "from N7"): the move's Encounter Log line, read before its undo entry goes
  let logId = "";
  try { const { peekMoveUndo, undoEntries } = await import("./move.mjs"); const list = undoEntries?.(doc.id) ?? []; logId = (list.findLast?.(e => b.movementId && e.movementId === b.movementId) ?? peekMoveUndo(doc.id))?.enclogId ?? ""; } catch (e) { logId = ""; }
  try { const { clearMoveUndo } = await import("./move.mjs"); await clearMoveUndo(doc.id); } catch (e) { /* no move module */ }
  // v0.0.834: Foundry's recorded movement is taken back the way Ctrl+Z takes it (moveops.mjs revertRecorded)
  const res = await revertRecorded(doc, b.movementId, b.histLen), reverted = res !== undefined && res !== false;
  if (!whole || !reverted || Math.abs((doc.x ?? 0) - to.x) > 1 || Math.abs((doc.y ?? 0) - to.y) > 1) {
    await doc.update({ x: to.x, y: to.y }, { twod12Move: "undo", animate: !reverted });
  }
  // all the way back: the line is off ("Moved back"); part of the way: it keeps the squares moved and ends where the creature now stands
  if (logId) { try { const E = await import("./enclog.mjs"); if (whole) E.patchLine(logId, { off: true, why: "Moved back" }); else { const left = Math.max(0, Math.round((Number(b.totalCost ?? b.total) || 0) - (Number(cost) || 0))); E.patchLine(logId, left > 0 ? { "d.n": left, "d.to": E.tokenSquare(doc, to) } : { off: true, why: "Moved back" }); } } catch (e) { console.warn("twod12 | Move back's log line", e); } }
  const c = game.combat?.combatants?.get?.(b.combatantId);
  if (c && b.flags) {
    const now = Object.fromEntries(Object.keys(b.flags).map(k => [k, Number(c.getFlag(F, k)) || 0]));
    // v0.0.453 (Lucas, playtest 6: "Rewinding movement in the Reactions chat card doesn't refund movement"): a move that bought an Advance (1 AP)
    // during the drag had more free squares after it than before, so nothing came back. All the way back: the AP and the squares as before; part
    // of the way: what the squares gone back had cost returns as free movement (the AP stay spent)
    // v0.0.462 (Lucas, checklist v0.0.459: "If I move twice ... 'back to where it started' refund all the movement, not only the last"): all the way
    // back restores the movement as before only when this drag bought its Advance (its AP); otherwise it gives back this drag's squares alone
    const flags = whole && (Number(now.ap) || 0) < (Number(b.flags.ap) || 0) ? { ...b.flags } : backRefund(b.flags, now, cost);
    if (!apAuto()) delete flags.ap;   // v0.1.50: AP kept by hand stay as they are
    flags.diagPar = keptDiagonals(b, whole ? 0 : steps, st.base?.path);   // v0.0.969: the diagonals still walked this turn
    try { await c.update(Object.fromEntries(Object.entries(flags).map(([k, v]) => [`flags.${F}.${k}`, v]))); } catch (e) { console.warn("twod12 | movement refund", e); }
  }
  const resume = !whole && steps > 0 ? planMoveResume(st.base?.path ?? [], to, steps) : null;
  if (msg?.id) await markBack(msg.id, resume ? { ...resume, tokenUuid: b.tokenUuid, combatantId: b.combatantId, name: b.name } : null);
}
/**
 * v0.0.969 (Lucas, playtest: the Wolf's 7 squares were charged 8 after a Move back): pure: the turn's diagonal count (diagPar, 0 or 1) once the
 * mover went back: what it was before the movement (b.flags), plus the diagonals of the part it keeps. steps: the squares gone back (0: all the
 * way); path: the movement's squares (top-left points, the start first).
 */
export function keptDiagonals(b, steps = 0, path = []) {
  const was = Math.trunc(Number(b?.flags?.diagPar)) || 0, pts = steps > 0 ? (path ?? []).slice(0, Math.max(1, (path ?? []).length - Math.round(steps))) : [];
  return (was + pts.filter((p, k) => k > 0 && p.x !== pts[k - 1].x && p.y !== pts[k - 1].y).length) % 2;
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
    return;
  }
  el.querySelectorAll(".rx-ctl, .rx-chs").forEach(c => {
    const r = st.rows.find(x => x.answerer === c.dataset.answerer) ?? { answerer: c.dataset.answerer };
    if (answersHere(st, r, game.user)) c.querySelectorAll(".rx-deciding").forEach(d => d.remove());
    else { c.querySelectorAll("button").forEach(b => b.remove()); if (c.classList.contains("rx-chs")) c.remove(); }
  });
  for (const x of el.querySelectorAll("[data-rx-tok]")) { const d = docSync(x.dataset.rxTok); if (d && !tokenNameShown(d)) x.querySelectorAll(".rx-cn, .rx-btn, .rx-dm").forEach(n => { n.textContent = ""; }); }   // v0.0.995: a name this user may not see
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
/** v0.0.930: the card a damage comes from (its message, the Action's name): from.msgId, from.name. */
const cardOf = from => ({ ...(from?.msgId ? { msgId: from.msgId } : {}), ...(from?.name ? { action: from.name } : {}) });
const bTotal = a => a.B.l + a.B.n + a.M.l + a.M.n;
const nameOf = p => esc(fightName(p));
async function sourceOf(from) {
  if (!from?.uuid) return null;
  let d = null; try { d = await fromUuid(from.uuid); } catch (e) { d = null; }
  return party(actorOf(d));
}
/** v0.0.275: what takes damage first on a creature (its Guard): a Reaction that adds to it shows here. */
export const protectionOf = actor => Number(actor?.system?.guard) || 0;
/**
 * Pure (v0.0.771, stage 7b): the source of a damage, as the facts read it: the Action's traits (a Strike's "strike"), "direct" (the Action itself
 * deals it: not a Zone, an Aura, a Lingering it left, nor the part a Reaction shared off: Q2) and its Tier. from: { uuid, strike, tier, traits, direct }.
 */
export const damageSource = (from, shared = false) => ({ traits: [...new Set([...(from?.traits ?? []), ...(from?.strike ? ["strike"] : [])])], direct: !!from && !shared && from.direct !== false, tier: Number(from?.tier) || 0 });
/** Pure (v0.0.771): the pools a damage takes (B Vigor, M Resolve). */
export const poolsOf = a => [...(a.B.l + a.B.n > 0 ? ["B"] : []), ...(a.M.l + a.M.n > 0 ? ["M"] : [])];
/** Pure (v0.1.3, C8): the damage types a damage deals, its Resistances counted ("Fi"; a.subs: chatcards.mjs afterResist), or null: it doesn't say them. */
export const subtypesOf = a => (a?.subs ? [...new Set(["B", "M"].flatMap(p => Object.entries(a.subs[p] ?? {}).filter(([k, n]) => k && Number(n) > 0).map(([k]) => k)))] : null);
/**
 * The damage is about to land (applyToActor): the Interrupts of the moment damage (stage 7b), held until answered. Q1 (Lucas, 2026-12-14): only when
 * some of it would reach the Health (the Guard counted: reaches); the Reactions that ask what it would make of the creature are
 * asked once Guard is counted (becomesMoment). What a used one does to it is its heldDamage (halve, halveVigor, shareHalf, shareHalfUnresisted) and its heldLess. from: { uuid (the
 * creature dealing it), strike, tier, traits, direct }. Resolves to { half, halfBy, vigorHalf, vigorBy, id, gained, never, split, less }.
 */
export async function damageMoment(actor, a, from, reaches, { shared = false, gate = null } = {}) {
  if (!reaches) { if (gate) await gate(null); return {}; }
  const before = protectionOf(actor), one = { actor, a, from, shared };
  let end = null;   // v0.0.995: its protection as the question ends, before the damage of the creatures ahead of it lands
  const res = gate ? await gate(one, () => { end = protectionOf(actor); }) : await oneDamage(one), prot = end ?? protectionOf(actor);
  return { ...(await heldOf(res)), id: res.id ?? "", gained: res.id ? Math.max(0, prot - before) : 0, never: !!res.never };
}
/** v0.0.995: what several creatures' damage waits for, asked once (together.mjs): one moment, each creature its own event, so a Reaction reads its trigger
 *  for each of them and its user picks one. Resolves an answer for each entry ({ actor, a, from, shared }), with the Reactions used for it. */
export async function damageMoments(all) {
  const list = all.filter(x => party(x.actor)), none = { used: [] };
  if (list.length < 2) { const one = list[0] ? await oneDamage(list[0]) : none; return all.map(x => (x === list[0] ? one : none)); }
  const user = await sourceOf(list[0].from), from = list[0].from, subs = list.map(x => party(x.actor));
  const names = listNames(subs.map(p => `<b>${nameOf(p)}</b>`)), plain = user ? `<b>${nameOf(user)}</b>'s ${from?.strike ? "Strike" : "damage"} would damage ${names}` : `${names} would take damage`;
  const targets = subs.map((p, k) => ({ ...faceOf(p), held: bTotal(list[k].a) }));
  const base = { kind: from?.strike ? "strike" : "damage", label: from?.strike ? "Strike" : "Damage", face: faceOf(user ?? subs[0]), target: { name: `${list.length} creatures` }, targets, held: targets.reduce((n, t) => n + t.held, 0), ...cardOf(from) };
  const events = list.map((x, k) => ({ moment: "damage", targets: [subs[k]], source: damageSource(x.from, x.shared), damage: { pools: poolsOf(x.a), subtypes: subtypesOf(x.a) }, held: x.a, ig: x.from?.ig ?? 0 }));
  const res = await openMoment({ each: true, moment: "damage", events, point: "interrupt", noBecomes: true, user, hold: true, plain, lead: plain, base });
  return all.map(x => (!list.includes(x) ? none : { ...res, used: (res.used ?? []).filter(u => u.subjectUuid === x.actor.uuid) }));
}
async function oneDamage({ actor, a, from, shared }) {
  const user = await sourceOf(from), subject = party(actor);
  if (!subject) return { used: [] };
  const plain = user ? `<b>${nameOf(user)}</b>'s ${from?.strike ? "Strike" : "damage"} would damage <b>${nameOf(subject)}</b>` : `<b>${nameOf(subject)}</b> would take damage`;
  const base = { kind: from?.strike ? "strike" : "damage", label: from?.strike ? "Strike" : "Damage", face: faceOf(user ?? subject), target: faceOf(subject), held: bTotal(a), ...cardOf(from) };
  return openMoment({ moment: "damage", point: "interrupt", noBecomes: true, user, targets: [subject], source: damageSource(from, shared), damage: { pools: poolsOf(a), subtypes: subtypesOf(a) }, hold: true, plain, lead: plain, base });
}
/** Pure (v0.1.32): how much a used Interrupt lowers the damage it holds (`heldLess`; v0.1.87: its formula reads the item's owner). */
export const heldLessOf = item => (item?.system?.heldLess ? Math.max(0, numberOf(item.system.heldLess, { actor: item.actor })) : 0);
/**
 * Pure (v0.1.32; book, Chapter 4, Guard, "The order"): the held buckets lowered by each of these reductions, one after the other (they add up), changed
 * in place. less: [{ uuid, name, n }]; first: the pool lowered first (the damaged creature's choice). Returns [{ uuid, name, n, v (what it took off) }].
 */
export function lowerHeld(a, less, first = "B") {
  return (less ?? []).map(x => { const r = absorbGuard(x.n, a, 0, first); a.B = r.a.B; a.M = r.a.M; return { ...x, v: r.taken }; });
}
/**
 * v0.1.34 (Interpose: "The Action targets you instead of them"): who takes a target's place in the Action held (a used Interrupt with takesTarget):
 * [{ from (the target's token uuid), token, actor, name, n (its heldLess) }]. actions.mjs useAction puts them in.
 */
export async function takersOf(res) {
  const out = [];
  for (const u of (res?.used ?? []).filter(x => x.ok)) {
    const actor = actorOf(await fromUuid(u.actorUuid).catch(() => null)), it = actor?.items?.get?.(u.itemId), token = docSync(u.tokenUuid)?.object ?? tokenOf(actor);
    if (it?.system?.takesTarget && token && u.targetUuid) out.push({ from: u.targetUuid, token, actor, name: it.name, n: Number(u.less) || heldLessOf(it) });
  }
  return out;
}
/** Pure (v0.1.34): what an Action's card says its damage to this creature is lowered by (`heldLess` on its action flag), as lowerHeld reads it. */
export const cardLess = (action, actorUuid) => (action?.heldLess ?? []).filter(x => x.actorUuid === actorUuid && x.n > 0).map(x => ({ uuid: x.actorUuid, name: x.name, n: x.n }));
/** The same from the message a damage comes from (the Action's card, or its damage's). */
export function lessOnCard(from, actor) {
  if (!from?.msgId || from.direct === false) return [];
  const m = game.messages?.get?.(from.msgId), src = m?.getFlag?.(F, "ccDmg")?.srcId;
  return cardLess(m?.getFlag?.(F, "action"), actor.uuid).concat(src && src !== from.msgId ? cardLess(game.messages.get(src)?.getFlag?.(F, "action"), actor.uuid) : []);
}
/** What the used Interrupts do to the damage they hold (each Reaction's heldDamage; the first of each kind). */
async function heldOf(res) {
  let split = null, halfBy = "", vigorBy = "", halfUuid = "", vigorUuid = "";
  const less = [];
  for (const u of (res?.used ?? []).filter(x => x.ok)) {
    let it = null; try { const d = await fromUuid(u.actorUuid); it = (d?.documentName === "Actor" ? d : d?.actor)?.items?.get?.(u.itemId) ?? null; } catch (e) { it = null; }
    const h = it?.system?.heldDamage;
    if (h === "halve" && !halfBy) { halfBy = it.name; halfUuid = u.actorUuid ?? ""; }   // v0.0.885: who halved it (the Encounter Log credits it)
    if (h === "halveVigor" && !vigorBy) { vigorBy = it.name; vigorUuid = u.actorUuid ?? ""; }
    if (["shareHalf", "shareHalfUnresisted"].includes(h) && !split) split = { actorUuid: u.actorUuid, by: it.name, unresisted: h === "shareHalfUnresisted", less: u.less || heldLessOf(it) };
    else if (u.less || heldLessOf(it)) less.push({ uuid: u.actorUuid ?? "", name: it.name, n: u.less || heldLessOf(it) });
  }
  return { half: !!halfBy, halfBy, halfUuid, vigorHalf: !!vigorBy, vigorBy, vigorUuid, split, less };
}
/**
 * v0.0.771 (stage 7b): the damage, once the Guard is counted, would make the creature Bloodied, Strained or Down (becomes): the Interrupts of the
 * moment damage whose terms ask that (an ally's damage that would put it Down; v0.0.775: its own fall is a Last Gasp Trigger, after it). Nothing is saved by it (the old "would go Down" stop left with the old moments).
 */
export async function becomesMoment(actor, a, from, becomes, subtypes = subtypesOf(a)) {
  if (!becomes?.size) return {};
  const user = await sourceOf(from), subject = party(actor);
  if (!subject) return {};
  const words = [...becomes].map(w => (w === "down" ? "go Down" : `become ${w[0].toUpperCase()}${w.slice(1)}`)).join(" and ");
  const plain = `<b>${nameOf(subject)}</b> would ${words}`;
  const base = { kind: "down", label: from?.strike ? "Strike" : "Damage", face: faceOf(user ?? subject), target: faceOf(subject), held: bTotal(a), ...cardOf(from) };
  const res = await openMoment({ moment: "damage", point: "interrupt", onlyBecomes: true, user, targets: [{ ...subject, becomes }], source: damageSource(from), damage: { pools: poolsOf(a), subtypes }, hold: true, plain, lead: `${plain} (${bTotal(a)} damage)`, base });
  return { id: res.id ?? "", never: !!res.never, less: (await heldOf(res)).less };   // v0.1.32: "would go Down": the damage lowered (Death's Reprieve)
}
/** v0.0.347: the id of the latest of the last few messages that matches (the card a Trigger answers), or "". */
function lastCardId(test) { const list = game.messages?.contents ?? []; for (let k = list.length - 1; k >= Math.max(0, list.length - 8); k--) { try { if (test(list[k])) return list[k].id; } catch (e) { /* next */ } } return ""; }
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
/**
 * The damage landed (applyToActor): the Triggers of the moment damage (some of it reached the Health: dealt > 0; Q1) and of stateChange (it made
 * the creature Bloodied or Strained, or put it Down), one stack (v0.0.771, stage 7b: one event, its moments together). extra: { pools, subtypes, state, before }.
 */
export function landedMoment(actor, dealt, from, wentDown, extra = {}) { landedMoments([{ actor, dealt, from, wentDown, extra }]); }
/** v0.1.9 (Lucas: "two reaction windows appears at once since a few goblins died at the same time", "Build one window"): what one Action's damage did to
 *  several creatures (ccdamage.mjs applyRows), once all of it landed: one moment, each creature its own events, so a Reaction is offered once. all: landedMoment's arguments. */
export function landedMoments(all) {
  for (const uuid of new Set(all.map(x => x.from?.uuid).filter(Boolean))) (async () => { try { const s = await sourceOf({ uuid }); if (s?.actor?.uuid) sourceLanded(s.actor.uuid); } catch (e) { /* no source */ } })();   // v0.0.639: even 0 (all of it stopped)
  const list = all.map(x => ({ ...x, becomes: becameSet(x.extra?.before, x.extra?.state, !!x.wentDown), subject: party(x.actor) })).filter(x => x.subject && (x.dealt > 0 || x.becomes.size));
  if (!list.length) return;
  (async () => {
    const from = list[0].from, user = await sourceOf(from), subject = list[0].subject;
    const dmgMsgId = from?.msgId || lastCardId(m => !!(m.getFlag?.(F, "ccDmg") || m.getFlag?.(F, "dmgCard")));
    // a creature hit twice is one line: what it took in all
    const hit = []; for (const x of list) { const h = hit.find(o => o.actor === x.actor); if (h) { h.dealt += x.dealt; h.down ||= !!x.wentDown; for (const b of x.becomes) h.became.add(b); } else hit.push({ actor: x.actor, subject: x.subject, dealt: x.dealt, down: !!x.wentDown, became: new Set(x.becomes) }); }
    const events = list.flatMap(x => {
      const h = hit.find(o => o.actor === x.actor), pools = Object.entries(x.extra?.pools ?? {}).filter(([, n]) => Number(n) > 0).map(([k]) => k), damage = { pools, subtypes: x.extra?.subtypes ?? null };
      const e = { targets: [{ ...x.subject, becomes: x.becomes }], source: damageSource(x.from), damage, landed: { dealt: h.dealt, state: h.down ? "Down" : [...h.became].map(b => b[0].toUpperCase() + b.slice(1)).join(" and ") } };
      return [...(x.dealt > 0 ? [{ ...e, moment: "damage" }] : []), ...(x.becomes.size ? [{ ...e, moment: "stateChange" }] : [])];
    });
    const several = hit.length > 1, downs = hit.filter(h => h.down), all1 = downs.length === hit.length;
    const plain = hit.every(h => !h.dealt && !h.down) ? hit.map(h => `<b>${nameOf(h.subject)}</b> is ${[...h.became].map(b => b[0].toUpperCase() + b.slice(1)).join(" and ")}`).join(", ") : landedWords(hit.map(h => ({ name: `<b>${nameOf(h.subject)}</b>`, dealt: h.dealt, down: h.down }))) + (user && !all1 ? ` from <b>${nameOf(user)}</b>` : "");
    const base = { kind: "landed", label: all1 ? "Down" : from?.strike ? "Strike" : "Damage", face: faceOf(user ?? subject), ...cardOf(from), msgId: dmgMsgId, ...(downs.length && !user ? { keepDown: true } : {}),
      ...(several ? { target: { name: `${hit.length} creatures` }, targets: hit.map(h => ({ ...faceOf(h.subject), dealt: h.dealt, down: h.down })) } : { target: faceOf(subject), dealt: hit[0].dealt }) };
    // v0.0.638 (Lucas, 2026-12-03, idea A: "one stack per event"): a Down's stack has its key (Judge's 0R on a fallen mark joins it: markedDownMoment)
    await openMoment({ each: several, events, point: "trigger", user, targets: [], source: damageSource(from), plain, lead: plain, base, ...(downs.length ? { key: downs.map(h => `down:${h.actor.uuid}`).join(" ") } : {}) });
  })().catch(e => console.warn("twod12 | Reactions", e));
}
/**
 * v0.0.535 (book, Chapter 2, Ends Its Turn): a creature ended its turn, after everything at its end (combat.mjs calls it once the AP are regained):
 * the Triggers of the moment turnEnd (Slip Away, Backhand: an enemy within 1). Nothing waits on it.
 */
export async function endTurnMoment(actor) {
  if (!actor) return;
  const user = party(actor);
  if (!user?.token) return;
  const plain = `<b>${nameOf(user)}</b> ends their turn`;
  const base = { kind: "turnend", label: "Ends its turn", face: faceOf(user) };
  await openMoment({ moment: "turnEnd", point: "trigger", user, targets: [], plain, lead: plain, base });
}
/** v0.1.8 (Lucas, the Effects review, 10; book, Chapter 2, What a Reaction Responds To): a creature started its turn, after everything at its start (combat.mjs
 *  startTurn): the Triggers of the moment turnStart ("an enemy starts its turn next to you"). Nothing waits on it. */
export async function startTurnMoment(actor) {
  const user = actor ? party(actor) : null;
  if (!user?.token) return;
  const plain = `<b>${nameOf(user)}</b> starts their turn`;
  await openMoment({ moment: "turnStart", point: "trigger", user, targets: [], plain, lead: plain, base: { kind: "turnstart", label: "Starts its turn", face: faceOf(user) } });
}
/**
 * v0.0.736 (Rooted Line): a creature would be moved by Forced Movement (move.mjs pushOne, before its Steadiness is read, so an Effect a Reaction puts
 * on it counts): the Interrupts of the moment forcedMovement. by: the token moving it (none, itself or an area: no user); msg: the card of the
 * Action that moves it (its traits).
 */
export async function forcedMoveMoment(token, { by = null, label = "Moved", n = 0, msg = null } = {}) {
  const actor = token?.actor;
  if (!actor || !game.combat?.started) return { used: [] };
  const target = { actor, token, at: token };
  const user = by?.actor && by.actor.uuid !== actor.uuid ? { actor: by.actor, token: by, at: by } : null;
  const what = `${label}${n ? ` ${n}` : ""}`;
  const plain = `<b>${nameOf(target)}</b> would be ${esc(what)}${user ? ` by <b>${nameOf(user)}</b>` : ""}`;
  const base = { kind: "use", label: what, ...(msg?.id ? { msgId: msg.id } : {}), face: faceOf(user ?? target), target: faceOf(target) };
  const traits = msg?.getFlag?.(F, "action")?.traits ?? [];
  return openMoment({ moment: "forcedMovement", point: "interrupt", hold: true, user, targets: [target], source: { traits: Array.isArray(traits) ? traits : [], direct: true }, plain, lead: plain, base });
}
/**
 * v0.0.736 (Unbound Mind): a creature would make a Save against an Action (inline.mjs, the Save card's two rolls, before the modifiers are read): the
 * Interrupts of the moment save. fromUuid: the Action's user; traits: the Action's traits; label: "Mind Save".
 */
export async function saveMoment(actor, { fromUuid: by = "", traits = [], label = "Save", msgId = "" } = {}) {
  if (!actor || !game.combat?.started) return { used: [] };
  const target = party(actor);
  if (!target) return { used: [] };
  const src = by ? await sourceOf({ uuid: by }) : null;
  const user = src?.actor && src.actor.uuid !== actor.uuid ? src : null;
  const plain = `<b>${nameOf(target)}</b> would make a ${esc(label)}${user ? ` against <b>${nameOf(user)}</b>` : ""}`;
  const base = { kind: "use", label, ...(msgId ? { msgId } : {}), face: faceOf(user ?? target), target: faceOf(target) };
  return openMoment({ moment: "save", point: "interrupt", hold: true, user, targets: [target], source: { traits: Array.isArray(traits) ? traits : [...(traits ?? [])], direct: true }, plain, lead: plain, base });
}
/**
 * v0.0.772 (stage 7c; proposal section 4.3, decision 81 "A"): a creature would gain these Effects (createEffect, applyEffects: one Action's at
 * once), before any is put on: the Interrupts of the moment effectGain (Push Through), held until answered. gains: effects.mjs gainView each.
 * A used one does its heldEffects: preventOne (one of those its trigger holds for; several: its user picks) or preventAll. Returns the indices kept off.
 */
export async function effectGainMoment(actor, gains, { by = "", traits = [], direct = true } = {}) {
  const out = new Set();
  if (!actor || !game.combat?.started || !(gains ?? []).length) return out;
  const target = party(actor);
  if (!target) return out;
  const src = by ? await sourceOf({ uuid: by }) : null;
  const user = src?.actor && src.actor.uuid !== actor.uuid ? src : null;
  const names = gains.map(g => g.name).filter(Boolean).join(", ");
  const plain = `<b>${nameOf(target)}</b> would gain <b>${esc(names)}</b>${user ? ` from <b>${nameOf(user)}</b>` : ""}`;
  const base = { kind: "use", label: "Effect", face: faceOf(user ?? target), target: faceOf(target) };
  const source = { traits: Array.isArray(traits) ? traits : [...(traits ?? [])], direct };
  const res = await openMoment({ events: gains.map(g => ({ moment: "effectGain", applied: g })), point: "interrupt", hold: true, user, targets: [target], source, plain, lead: plain, base });
  const RQ = await import("./rulequery.mjs");
  for (const u of (res?.used ?? []).filter(x => x.ok)) {
    let d = null; try { d = await fromUuid(u.actorUuid); } catch (e) { d = null; }
    const who = d?.documentName === "Actor" ? d : d?.actor, it = who?.items?.get?.(u.itemId) ?? null, h = it?.system?.heldEffects;
    if (!it || !h) continue;
    const side = sideOf(tokenOf(who)?.document?.disposition, dispOf(target), who.uuid === actor.uuid);
    const held = gains.map((g, k) => k).filter(k => RQ.triggerTest(triggerFor(it.system.trigger, "effectGain")?.when ?? [], RQ.momentFacts("effectGain", { self: who, user, targets: [{ ...target, side, distance: 0 }], source, applied: gains[k] })).answer === "holds");
    if (h === "preventAll") { for (const k of held) out.add(k); continue; }
    let k = held[0];
    if (held.length > 1) {
      const { pickOne } = await import("./pickwindow.mjs");
      const pick = await pickOne({ title: `${it.name}: ${cleanName(who.name)}`, text: "Which effect does it stop?", options: held.map(i => ({ k: String(i), l: gains[i].name })) });
      if (pick !== null && pick !== undefined) k = Number(pick);
    }
    if (k !== undefined) out.add(k);
  }
  if (out.size) {
    try { const { sysLine } = await import("./sysmsg.mjs"); await ChatMessage.create({ content: sysLine("fa-hand", `<b>${nameOf(target)}</b> doesn't gain <b>${esc([...out].map(k => gains[k].name).join(", "))}</b>`) }); } catch (e) { /* no chat (tests) */ }
  }
  return out;
}
/** v0.0.633 (I4 slice 2): the creature a marker marked went Down (mark.mjs, the active GM, after the mark ended): its Reactions whose trigger names
 *  the creature it marked (Judge's 0R: stateChange, "target:mark:judge"), offered to that marker alone (a Trigger), in the Down's stack. */
export async function markedDownMoment(marker, fallen, { here = false, kind = "" } = {}) {
  const target = party(fallen), me = party(marker);
  if (!target || !me) return;
  // v0.0.638 (idea A: "one stack per event"): the Down's stack may be held by another client (the one that applied the damage): it is asked there
  if (!here) {
    await new Promise(ok => setTimeout(ok, 400));
    const other = liveKeyed(`down:${target.actor?.uuid ?? ""}`);
    if (other && other.host !== game.user.id && game.users.get(other.host)?.active) { game.socket.emit(SOCKET, { type: "rxMarkDown", userId: other.host, markerUuid: marker.uuid, fallenUuid: fallen.uuid, kind }); return; }
  }
  const { whenNames } = await import("./facts.mjs");
  const keys = new Set((marker.itemTypes?.action ?? []).filter(i => (w => w && whenNames(w, "target:mark"))(triggerFor(i.system?.trigger, "stateChange")?.when) && (i.system.reaction || i.system.reactionUse)).map(i => `${marker.uuid}|${i.id}`));
  if (!keys.size) return;
  const plain = `<b>${nameOf(target)}</b>, the creature <b>${nameOf(me)}</b> marked, goes Down`;
  const base = { kind: "markdown", label: "Mark fell", face: faceOf(target), keepDown: true };
  // the mark just ended: its kinds are given (the creature it marked, as the facts read it)
  const marks = new Set(["marked", ...(kind ? [String(kind)] : [])]);
  const res = await openMoment({ moment: "stateChange", point: "trigger", user: null, targets: [{ ...target, becomes: new Set(["down"]), marks }], filter: keys, plain, lead: plain, base, key: `down:${target.actor?.uuid ?? ""}` });   // v0.0.638: the Down's stack
  if (!(res?.used ?? []).some(u => u.ok)) { try { (await import("./mark.mjs")).clearMarkNudge(marker.uuid); } catch (e) { /* no canvas */ } }
}
/** An Action's roll got its Tiers (useAction, after its card): the Triggers of the moment actionRoll (Slip Aside: a [Strike] gets a Tier 1 or 2
 *  against you). tiers, crits: each target's Tier and Critical (by token or actor uuid); use: the roll's Action (rulequery.mjs momentFacts: { item,
 *  traits, ap, weapon }). A Trigger: nothing waits. */
export function strikeMoment(actor, targets, { tiers = {}, crits = {}, name = "", slug = "", msgId = "", use = {} } = {}) {   // v0.0.781: slug, the rules' name (actionSlugOf)
  (async () => {
    const list = [];
    for (const t of targets ?? []) {
      let d = null; try { d = await fromUuid(t.uuid); } catch (e) { d = null; }
      const p = party(actorOf(d));
      if (!p || p.actor.uuid === actor.uuid) continue;
      list.push({ ...p, tier: Number(tiers[t.uuid] ?? tiers[p.actor.uuid] ?? 0) || null, crit: crits[t.uuid] ?? crits[p.actor.uuid] });
    }
    if (!list.length) return;
    const user = party(actor), plain = `<b>${nameOf(user)}</b> rolls ${esc(name || "an Action")} against <b>${list.map(nameOf).join(", ")}</b>`;
    const tf = faceOf(list[0]), base = { kind: "against", msgId: msgId || lastCardId(m => m.getFlag?.(F, "action")?.actorUuid === actor.uuid), label: name || "Strike", face: faceOf(user), target: list.length > 1 ? { ...tf, name: list.map(s => cleanName(s.token?.name ?? s.actor.name)).join(", ") } : tf };
    await openMoment({ moment: "actionRoll", point: "trigger", user, targets: list, action: { ...use, name: slug || name }, weapon: use.weapon, plain, lead: plain, base });
  })().catch(e => console.warn("twod12 | Reactions", e));
}
/** v0.0.684 (E7, Heckle): an Action would be used (actions.mjs useAction, its AP paid, before its roll): the Interrupts of the moment actionUse
 *  (Heckle; v0.0.748 Shield Wall: a [Strike] against an ally), held until answered. heldTargets: its targets ({ uuid, actorUuid, name }), carried
 *  to the Reaction's use; use: what this use is (rulequery.mjs momentFacts: { version, traits, ap, paid, moved, weapon }), the rest from the item;
 *  v0.1.37: dc (its Action DC) and circle go to the Reaction's use (rowState held).
 *  Resolves to openMoment's result ({ used: [] } with none). */
export async function useMoment(actor, item, { heldTargets = [], use = {} } = {}) {
  const user = party(actor);
  if (!user) return { used: [] };
  const targets = [];
  for (const t of heldTargets) { let d = null; try { d = await fromUuid(t.uuid || t.actorUuid); } catch (e) { d = null; } const p = party(actorOf(d)); if (p && p.actor.uuid !== actor.uuid) targets.push(p); }
  const plain = `<b>${nameOf(user)}</b> would use <b>${esc(item?.name ?? "an Action")}</b>${targets.length ? ` against <b>${targets.map(nameOf).join(", ")}</b>` : ""}`;
  // v0.0.932: an earlier use of this Action that never got its card keeps its own line: this use's card is not its
  for (const F2 of finished.values()) if (F2.st.base?.itemId && F2.st.base.itemId === item?.id && F2.st.base.face?.actorUuid === actor.uuid) F2.st.base.itemId = "";
  const t0 = heldTargets[0], base = { kind: "use", label: item?.name ?? "Action", itemId: item?.id ?? "", face: faceOf(user), target: t0 ? { name: heldTargets.length > 1 ? heldTargets.map(t => cleanName(t.name)).join(", ") : cleanName(t0.name) } : null };
  return openMoment({ moment: "actionUse", point: "interrupt", hold: true, user, targets, action: { item, ...use }, weapon: use.weapon, heldTargets, plain, lead: plain, base });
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
 * square"): pure: the square of the path where the Reaction comes, the last one it could. v0.0.771 (stage 7b): rows: [{ moment ("movement": it
 * leaves the square; "entering": it would enter it), holds (square => does the Reaction's trigger hold with the mover there), name }]. A movement
 * Reaction comes on a square the mover leaves; an entering one on the square before the first one it would enter. Returns an index into path.
 */
export function backSquareIndex(path, rows) {
  return Math.max(0, ...backSquareIndices(path, rows));
}
/** v0.0.280 (Lucas: pick the square in the bottom bar): pure: every square of the path where one of the Reactions could come (path indices, last first). */
export function backSquareIndices(path, rows) {
  return [...backSquareBy(path, rows).keys()].sort((a, b) => b - a);
}
/** v0.0.591 (the Situational tab, G5 Move back, Lucas's batch 3): the same squares, each with the names of the Reactions that could come there
 *  (a row's name), as a Map: index -> [names]. Pure. */
export function backSquareBy(path, rows) {
  const by = new Map(), add = (i, r) => { if (!by.has(i)) by.set(i, []); const nm = String(r.name ?? ""); if (nm && !by.get(i).includes(nm)) by.get(i).push(nm); };
  for (const r of rows) {
    const holds = typeof r.holds === "function" ? r.holds : () => false;
    if (r.moment === "movement") for (let i = 0; i < path.length - 1; i++) { if (holds(path[i])) add(i, r); }
    if (r.moment === "entering") { const i = path.findIndex((p, k) => k > 0 && holds(p)); if (i > 0) add(i - 1, r); }
  }
  return by;
}
/** v0.0.280: pure: the bottom bar's choices for Move back: each possible square (the last one first), then where the movement started. */
export function backChoices(back) {
  const total = Math.max(1, Number(back?.total) || 1), list = (back?.squaresAt ?? []).filter(s => s.idx > 0 && s.idx < total + 1);
  // v0.0.591 (the Situational tab, G5 Move back, batch 3): a square is named by the Reaction that could come there ("Rebuke · 3 sq.")
  const opts = list.map(s => ({ id: `i${s.idx}`, idx: s.idx, x: s.x, y: s.y, steps: total - s.idx, cost: s.cost ?? total - s.idx, label: s.by ? `${s.by} \u00b7 ${total - s.idx} sq.` : `${total - s.idx} sq. back`, tip: `Back to this square (the Reaction comes here): ${s.cost ?? total - s.idx} sq. refunded` }));
  opts.push({ id: "start", idx: 0, x: back?.start?.x, y: back?.start?.y, steps: total, cost: back?.totalCost ?? total, label: "Where it started", tip: `Back to where this movement started: all ${back?.totalCost ?? total} sq. refunded` });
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
/** A creature moved (not an Evade, not a Forced Movement): the moments movement (the squares it left) and entering (the squares it entered). */
// v0.0.535 (book, Chapter 2, Moving Within N Squares): standing up leaves no square, so it triggers no movement moment
export function moveMoment(doc, origin, dest, { stand = false, before = null, waypoints = null, advance = true } = {}) {   // advance (F2-006): it is an Advance, not a Charge or a Crawl
  if (stand) return;
  (async () => {
    const actor = doc?.actor;
    if (!actor || !game.combat?.started) return;
    const cbt = game.combat.combatants?.find?.(x => x.tokenId === doc.id);
    if (isInertMover(actor, cbt, doc)) return;   // v0.0.495: moving a dead/defeated/unconscious token never triggers Reactions
    const size = { width: doc.width, height: doc.height, elevation: doc.elevation };
    const fromAt = { ...size, x: origin?.x ?? doc.x, y: origin?.y ?? doc.y }, toAt = { ...size, x: dest?.x ?? doc.x, y: dest?.y ?? doc.y };
    // v0.0.274 (Lucas; the book: "You can react only once to the same Action"): once per Reaction for each Move Action (a new Advance offers again)
    const turn = `${doc.id}|${game.combat.round}|${turnAt(game.combat)}|${moveActionOf(cbt?.id)}`;
    // v0.0.277 (Lucas: the trigger "didn't happen" when the mover walked past and away): the squares it left and the squares it entered along its
    // whole path, not only where it started and stopped
    const gsz = globalThis.canvas?.grid?.size ?? 100;
    const sqs = movePlaces(waypoints?.length ? waypoints : [fromAt, toAt], gsz, size);
    const left = sqs.length > 1 ? sqs.slice(0, -1) : [fromAt], entered = sqs.length > 1 ? sqs.slice(1) : [toAt];
    const tok = doc.object ?? tokenOf(actor);
    const ev = { events: [{ moment: "movement", user: { actor, token: tok, at: left } }, { moment: "entering", user: { actor, token: tok, at: entered } }], point: "any", advance };
    const paidTo = origin && before?.flags ? backPrices(await import("./move.mjs"), doc, sqs, before) : null;   // v0.1.25: read now, before the creature moves again
    const { rows, blocked } = await collectTriggered(ev);
    const keyOf = r => `${turn}|${r.actor.uuid}|${r.item.id}`;
    const fresh = r => { const k = keyOf(r); if (usedOn.has(k) || pendingOn.has(k)) return false; pendingOn.add(k); return true; };
    const freshBlocked = r => { const k = keyOf(r); if (usedOn.has(k) || offered.has(k)) return false; offered.add(k); return true; };
    const open = rows.filter(fresh), keep = new Set([...open, ...blocked.filter(freshBlocked)].map(r => `${r.actor.uuid}|${r.item.id}`));
    if (!keep.size) { for (const r of open) pendingOn.delete(keyOf(r)); return; }
    const name = esc(cleanName(doc.name ?? actor.name)), plain = `<b>${name}</b> moves`;
    // v0.0.273 (Lucas): Move back: to where this movement started, with the movement it had then (the squares since are refunded)
    // v0.0.279 (Lucas): to the last square where a Reaction offered could come (Shift+click: where this movement started), its share refunded
    // v0.0.771 (stage 7b): a square is one where the Reaction's trigger holds with the mover on it (squareHolds)
    const RQ = await import("./rulequery.mjs");
    const holdsAt = r => sq => squareHolds(RQ, r, actor, tok, sq);
    const byIdx = sqs.length < 2 ? new Map() : backSquareBy(sqs, open.map(r => ({ moment: r.moment, holds: holdsAt(r), name: r.item?.name ?? "" })));
    const idxs = [...byIdx.keys()].sort((a, b) => b - a);
    const idx = idxs[0] ?? 0;
    const at = sqs[idx] ?? fromAt, steps = Math.max(0, sqs.length - 1 - idx), total = Math.max(1, sqs.length - 1);
    const back = origin ? { name: cleanName(doc.name ?? doc.actor?.name ?? ""), tokenUuid: doc.uuid, x: at.x, y: at.y, start: { x: fromAt.x, y: fromAt.y }, steps, total, ...(paidTo ? { cost: paidTo(idx), totalCost: paidTo(0) } : {}), combatantId: before?.combatantId ?? "", flags: before?.flags ?? null, movementId: before?.movementId ?? "", histLen: Number(before?.histLen) || 0, squares: idx ? steps : tokenDistance(fromAt, toAt), squaresAt: idxs.slice(0, 8).map(i => ({ idx: i, x: sqs[i].x, y: sqs[i].y, ...(paidTo ? { cost: paidTo(i) } : {}), by: (byIdx.get(i) ?? []).join(", ") })) } : null;
    // v0.0.275: the base slab ("Moves N sq.", Move back on it) and the path for the map overlay (the squares, the ghost where it started)
    const gs = globalThis.canvas?.grid?.size ?? 100, face = faceOf({ actor, token: tok }) ?? {};
    const base = { kind: "move", face: { ...face, uuid: doc.uuid }, squares: tokenDistance(fromAt, toAt), path: pathSquares(waypoints?.length ? waypoints : [fromAt, toAt], gs, doc.width || 1, doc.height || 1), start: { x: fromAt.x, y: fromAt.y, w: doc.width || 1, h: doc.height || 1 } };
    if (back && idx) base.backAt = { x: at.x, y: at.y, w: (doc.width || 1) * gs, h: (doc.height || 1) * gs };
    let res = { used: [] };
    try { res = await openMoment({ ...ev, filter: keep, back, plain, lead: plain, base }); }
    finally { for (const r of open) pendingOn.delete(keyOf(r)); }
    for (const u of res.used ?? []) if (u.ok || u.spent) usedOn.add(`${turn}|${u.actorUuid}|${u.itemId}`);
  })().catch(e => console.warn("twod12 | Reactions", e));
}
/**
 * v0.1.25 (Lucas: Move back gives back what the squares cost): the squares a path (top-left points) costs an Advance, as planMove prices one: its
 * length, its Difficult Terrain (not with `ignoring`: a Crawl), the creatures dragged, the turn's diagonal count before it (par). 0: not measured. MV: move.mjs.
 */
export function pathCost(MV, doc, pts, { par = 0, ignoring = false } = {}) {
  if (!(pts?.length > 1)) return 0;
  const own = MV.ownLeg(doc, pts), base = MV.legSquares({ ownDist: own.distance, ownCost: own.cost, unit: Number(canvas.grid?.distance) || 1, ignoring }).squares;
  if (!(base > 0)) return 0;
  let drag = 0; try { drag = MV.moverOf(doc).drag * (pts.length - 1); } catch (e) { drag = 0; }
  return Math.round((base + drag + MV.diagonalStep(par, MV.diagonalsOn(pts)).extra) * 100) / 100;
}
/** v0.1.25 (Lucas: Move back partway gives back what the squares cost, 5 for 3 with Difficult Terrain; it gave 1 a square): what the squares walked
 *  from the path's square i to its end had cost: the whole path's price less the kept part's. */
function backPrices(MV, doc, sqs, before) {
  const o = { par: Number(before.flags?.diagPar) || 0, ignoring: !!before.crawl };
  let whole = 0; try { whole = pathCost(MV, doc, sqs, o); } catch (e) { console.warn("twod12 | Move back's price", e); }
  if (!(whole > 0)) return null;   // not measured: one for each square, as before
  return i => Math.max(sqs.length - 1 - i, whole - (i > 0 ? pathCost(MV, doc, sqs.slice(0, i + 1), o) : 0));
}
/** v0.0.771: does a movement Reaction's trigger hold with the mover on this square (its distance from the reactor there; the rest as found)? */
function squareHolds(RQ, r, actor, tok, sq) {
  try {
    const user = { actor, token: tok, side: sideOf(r.token?.document?.disposition, dispOf({ token: tok }), false), distance: tokenDistance(r.token, sq) };
    // v0.0.868 (E14): the Distance line too (Opportunity Attack's Weapon: the weapon's Reach), as collectTriggered reads it
    const rch = (r.item.system?.reactsTo ?? "user") === "user" ? distanceReach(r.item, r.actor) : null;
    if (rch && !(user.distance <= rch.max && user.distance >= rch.min)) return false;
    const mf = RQ.momentFacts(r.moment, { self: r.actor, user, formula: raw => RQ.numberOf(raw, { actor: r.actor }) });
    return RQ.triggerTest(triggerFor(r.item.system?.trigger, r.moment)?.when ?? [], mf).answer === "holds";
  } catch (e) { return false; }
}
const moving = new Map();   // token id -> { forced, evading }, on the client that moves it
export function registerMomentHooks() {
  try { O.registerOverlayHooks(); } catch (e) { console.warn("twod12 | Reaction overlay", e); }   // v0.0.275: the map overlay
  try { registerStackPanel({ answer: (st, choice, row, extra) => send(st, choice, row, extra), openItem: openRowItem, moveBack: (msgId, st, toStart) => moveBack(game.messages?.get?.(msgId) ?? null, st, toStart) }); /* v0.0.588: Move back on the stack */ } catch (e) { console.warn("twod12 | Stack panel", e); }   // UI Overhaul Phase 2: Option A LIFO Stack Panel
  registerLateResults();   // v0.0.276: an attack rolled after its slab resolved (Opportunity Attack's Weapon Attack) still gets its chip
  Hooks.on("preMoveToken", (doc, movement, operation) => {
    try {
      const kind = moveKind(operation);
      if (kind === "lean" || kind === "undo" || movement?.method === "undo") return;
      const c = game.combat?.combatants?.find?.(x => x.tokenId === doc.id);
      // v0.0.273: the movement it has before this move (Move back refunds it)
      const flags = c ? moveBefore(c) : null;   // v0.0.834: the same snapshot the undo entry holds (movestate.mjs)   // v0.0.453: its AP too (a drag that bought an Advance)
      const histLen = Array.isArray(doc.movementHistory) ? doc.movementHistory.length : 0;
      // v0.0.834 (Lucas, 2026-12-17: a Charge's movement offers movement Reactions like any Move Action): only Forced Movement is "forced"; the
      // creature's own move along a line ("own": a Charge, Lay On Hands' Advance) was, so the Reaction windows offered nothing
      moving.set(doc.id, { forced: kind === "forced", evading: Number(c?.getFlag?.(F, "evadeMove")) > 0, advance: !isChargeMove(operation) && isAdvance(moveState(c)), before: { crawl: terrainFree(terrainMode(c?.getFlag?.(F, "ignoreTerrain"))), combatantId: c?.id ?? "", flags, histLen, movementId: movement?.id ?? "" } });
    } catch (e) { /* not tracked */ }
  });
  Hooks.on("moveToken", (doc, movement) => {
    const m = moving.get(doc.id);
    if (!m) return;   // moved by another client: that client offers the moment
    // v0.0.277: a movement Foundry splits into several updates (waypoints still pending) keeps its entry for the next part
    if (!movement?.pending?.waypoints?.length) moving.delete(doc.id);
    if (m.forced || m.evading || !movement?.origin || !movement?.destination) return;
    const wp = chosenPoints(movement);   // v0.0.989: not the points Foundry adds at a region's edge
    const before = m.before ? { ...m.before, movementId: movement?.id || m.before.movementId || "" } : null;
    moveMoment(doc, movement.origin, movement.destination, { before, waypoints: wp.length ? [movement.origin, ...wp] : null, advance: m.advance });
  });
}
