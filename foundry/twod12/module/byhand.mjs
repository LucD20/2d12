// v0.1.52 (Lucas, 2026-12-31: "Build Conditions and Effects with Bloodied / Strained / Down"): the setting "Conditions and Effects" is off: what an Action, its
// damage, a Save or a rule would give by itself is held, and written under its card (no card: a line of its own) as the creature's name and a chip. A click
// on the chip gives it exactly as it would have landed: the same origin, cause, value and length. A held thing is a job, kept on the message:
//   { id, k: "fx", u, t, origin, over, name, to, grant }     effects.mjs applyEffects (grant: its granted uses go on the card, freeuse.mjs)
//   { id, k: "create", u, t, origin, over, extra, name, to } effects.mjs createEffect
//   { id, k: "rule", rule, u, t, origin, times, opts, name, to } automation.mjs giveFromRule (its value is worked out at the click)
//   { id, k: "chip", kind, inner, ctx, name, to }            a chip of the card's text, for its own targets (inline.mjs handleInline)
// v0.1.54, the other switches ("Go for it", 2026-12-31): what a turn's start and end would do, a round's Escalation, and what a Zone or an Aura gives:
//   { id, k: "end", u, t: [actor], name, to }               an Effect whose time is up: deleted
//   { id, k: "turn", what: bleed | bleedHalf | check | heal, t: [actor], c (the combatant, heal), name, to }
//   { id, k: "round", combat, name }                         escalation.mjs raiseForRound; the GM's
import { conditionsAuto } from "./autolevel.mjs";
import { esc } from "./util.mjs";
const F = "twod12", SOCKET = "system.twod12";
export const GIVES = new Set(["Condition", "Effect", "Boon"]);

const uid = () => globalThis.foundry?.utils?.randomID?.(8) ?? Math.random().toString(36).slice(2, 10);
const actorAt = async u => { try { const d = await fromUuid(u); return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } };
/** A name as the chat writes it, its sheet's parenthesis dropped ("Aveline (level 1)"); a creature by its token's. */
const bare = n => String(n ?? "").replace(/\s*\([^()]*\)\s*$/, "");
const who = a => bare(a?.token?.name || a?.getActiveTokens?.(true, true)?.[0]?.name || a?.name);
const nameAt = async u => { try { const d = await fromUuid(u); return bare(d?.name); } catch (e) { return ""; } };
const plain = x => (x === undefined || x === null ? null : JSON.parse(JSON.stringify(x)));
const cap = s => String(s ?? "").replace(/^./, c => c.toUpperCase());

/** Pure: a job's chip. */
export const jobChip = j => `<a class="twod12-inline" role="button" tabindex="0" data-twod12="byHand" data-job="${esc(j.id)}">${esc(j.name)}</a>`;
/** Pure: a line of jobs: "Orc Warrior: [Pressed 2] [Hindered]", the creatures that get the same ones once. lead: what gives them (a rule's). */
export function jobsLine(jobs, lead = "") {
  const by = new Map();
  for (const j of jobs) by.set(j.to ?? "", [...(by.get(j.to ?? "") ?? []), j]);
  return `${lead ? `${lead} ` : ""}${[...by].map(([to, l]) => `${to ? `<b>${esc(to)}</b>: ` : ""}${l.map(jobChip).join(" ")}`).join("; ")}`;
}
/** Pure: a message's jobs, on its follow-up lines and its own. */
export const jobsOf = msg => [...(msg?.getFlag?.(F, "follow") ?? []).flatMap(l => l.jobs ?? []), ...(msg?.getFlag?.(F, "jobs") ?? [])];

async function post(msg, jobs, lead = "", actor = null, { gm = false } = {}) {
  if (!jobs.length) return;
  const html = jobsLine(jobs, lead), card = msg?.id && globalThis.game?.messages?.get?.(msg.id) ? msg : null;
  if (card) return (await import("./followup.mjs")).addFollow(card, { icon: "fa-hand-pointer", html, jobs });
  const { sysLine } = await import("./sysmsg.mjs");
  return ChatMessage.create({ ...(gm ? { whisper: ChatMessage.getWhisperRecipients("GM").map(u => u.id) } : {}), ...(actor ? { speaker: ChatMessage.getSpeaker({ actor }) } : {}), content: sysLine("fa-hand-pointer", html), flags: { [F]: { jobs } } });
}

/** The jobs of these Effects on these creatures (an Effect "applied to its user" goes to its origin; one on the map is its Zone's: none). */
async function fxJobs(uuids, targets, origin, over, grant = false) {
  const { isMapEffect } = await import("./effects.mjs"), out = [];
  for (const x of uuids) {   // v0.1.63: or { uuid, duration }
    const u = x?.uuid ?? x, own1 = x?.duration ? { ...(over ?? {}), duration: x.duration } : over;
    let item = null; try { item = await fromUuid(u); } catch (e) { item = null; }
    if (!item || isMapEffect(item)) continue;
    const own = item.system?.appliedToUser && !over?.toTarget;
    if (own && !origin?.actorUuid) continue;
    out.push({ id: uid(), k: "fx", u, t: [...(targets ?? [])], origin: plain(origin), over: plain(own1), name: `${item.name}${over?.value ? ` ${over.value}` : ""}`, to: (await Promise.all((own ? [origin.actorUuid] : targets ?? []).map(nameAt))).filter(Boolean).join(", "), ...(grant ? { grant: true } : {}) });
  }
  return out;
}
/** What an Action or its damage gives by itself: applyEffects, or held on its card. msg: the card (or null); grant: see above. Returns whether it was given. */
export async function giveFx(uuids, targets, origin, over = null, { msg = null, grant = false, lead = "" } = {}) {
  if (!uuids?.length) return true;
  if (conditionsAuto()) { await (await import("./effects.mjs")).applyEffects(uuids, targets, origin, over); return true; }
  await post(msg, await fxJobs(uuids, targets, origin, over, grant), lead);
  return false;
}
/** Holds one creature's Effect made with createEffect's own extra (Raise Shield). */
export async function holdCreate(actor, item, origin, over, extra, msg = null) {
  await post(msg, [{ id: uid(), k: "create", u: item.uuid, t: [actor.uuid], origin: plain(origin), over: plain(over), extra: plain(extra), name: `${item.name}${over?.value ? ` ${over.value}` : ""}`, to: who(actor) }], "", actor);
}
/** Offers one creature these Conditions, a chip each, on a line of its own, whatever the settings say (the Breaking Point: breaking.mjs). list: [[name, value]]. */
export async function offerConditions(actor, list, lead) {
  const { conditionItem } = await import("./effects.mjs"), jobs = [];
  for (const [name, value] of list) { const item = await conditionItem(name); if (item) jobs.push({ id: uid(), k: "create", u: item.uuid, t: [actor.uuid], origin: null, over: value ? { value } : null, extra: {}, name: `${item.name}${value ? ` ${value}` : ""}`, to: "" }); }
  await post(null, jobs, lead, actor);
}
/** Holds what a rule gives its creature. why: "after Fire Bolt"; e: the rule's bearer (its Feature, Talent or Effect). */
export async function holdRule(rule, fx, to, origin, { times = 1, opts = {}, msg = null, why = "", e = null, value } = {}) {
  const src = String(e?.name ?? ""), lead = `${src && src !== fx.name ? `<b>${esc(src)}</b>` : ""}${why ? ` (${esc(why)})` : ""}`.trim();
  await post(msg, [{ id: uid(), k: "rule", rule: plain(rule), u: fx.uuid, t: [to.uuid], origin: plain(origin), times, opts: plain(opts) ?? {}, name: `${fx.name}${value ? ` ${value}` : ""}`, to: who(to) }], lead ? `${lead}:` : "", to);
}
/** Pure: a turn's part held: its creature and what it does. */
export const turnJob = (what, actor, name, o = {}) => ({ id: uid(), k: "turn", what, t: [actor.uuid], name, to: who(actor), ...o });
/** Pure: an Effect (or a Zone) whose time is up. x: effects.mjs pendingSteps. */
export const endJob = x => ({ id: uid(), k: "end", u: x.doc.uuid, t: x.doc.parent?.documentName === "Actor" ? [x.doc.parent.uuid] : [], name: `${x.name} ends`, to: x.doc.parent?.documentName === "Actor" ? who(x.doc.parent) : bare(x.on) });
/** What a turn's end holds, on its End of Turn card. */
export const postHeld = (card, jobs) => post(card, jobs);
/** The heals and the Guard of the areas it starts its turn in. */
export async function holdHeals(c) {
  const names = (await import("./areafx.mjs")).healsAtStart(c?.token);
  if (names.length) await post(null, [turnJob("heal", c.actor, names.join(", "), { c: c.uuid })], "Turn start:", c.actor, { gm: !!c.token.hidden });
}
/** A new round's Escalation. */
export const holdRound = combat => post(null, [{ id: uid(), k: "round", combat: combat.uuid ?? combat.id, name: "Escalation +1" }], `<b>Round ${combat.round}</b>:`);
/** What Zones and Auras would give the creatures that entered: [{ source, hidden, job: createEffect's arguments }]; a line for each area, a hidden creature's to the GM alone. */
export async function holdAreas(list) {
  const by = new Map();
  for (const x of list) { const k = `${x.hidden ? 1 : 0}|${x.source}`; by.set(k, [...(by.get(k) ?? []), x]); }
  for (const l of by.values()) await post(null, l.map(({ job: [actor, item, origin, over, extra] }) => ({ id: uid(), k: "create", u: item.uuid, t: [actor.uuid], origin: plain(origin), over: plain(over), extra: plain(extra), name: item.name, to: who(actor) })), l[0].source && l.some(x => x.job[1].name !== l[0].source) ? `<b>${esc(l[0].source)}</b>:` : "", null, { gm: l[0].hidden });
}
/** Pure: what a chip gives, in words ("Pressed 2"). */
export const chipName = (kind, cfg, label = "") => label || (kind === "Condition" ? `${cap(cfg.cond)}${cfg.value ? ` ${cfg.value}` : ""}` : kind === "Boon" ? `${Math.abs(Number(cfg.n) || 1)} ${Number(cfg.n) < 0 ? "Bane" : "Boon"}${Math.abs(Number(cfg.n) || 1) === 1 ? "" : "s"}` : "Effect");
/** Holds a chip of the card's text, for the targets it has now. */
export async function holdChip(kind, inner, ctx, cfg, label = "") {
  let name = chipName(kind, cfg, label), item = null;
  if (kind === "Effect") try { item = await fromUuid(cfg.uuid); } catch (e) { item = null; }
  if (kind === "Effect" && !label) name = `${item?.name || name}${cfg.value ? ` ${cfg.value}` : ""}`;
  const targets = (ctx.targets ?? []).filter(t => !cfg.crit || t.crit !== false).map(t => ({ uuid: t.uuid, name: t.name ?? "", ...(t.tier === undefined ? {} : { tier: t.tier }), ...(t.crit === undefined ? {} : { crit: !!t.crit }) }));
  if (ctx.targets?.length && !targets.length) return;
  // who gets it: its targets, unless the chip says another (you, an ally: asked at the click; the creature that set the Reaction off)
  const theirs = kind === "Condition" ? cfg.to !== "trigger" : kind === "Effect" ? (cfg.side || cfg.who === "targets") : kind === "Boon" && !cfg.self && cfg.vs !== "target";
  const mine = ctx.actor && ((kind === "Boon" && !theirs) || !!item?.system?.appliedToUser);   // v0.1.55: Feint's Boon is its user's; v0.1.65: so is an Effect placed on them (Borrowed Pace's bonus)
  const to = mine ? who(ctx.actor) : theirs ? (await Promise.all(targets.map(async t => t.name || nameAt(t.uuid)))).filter(Boolean).join(", ") : "";
  const keep = Object.fromEntries(["attrVal", "tier", "cause", "echo", "safe", "source", "save", "heldTargets"].filter(k => ctx[k] !== undefined && ctx[k] !== null).map(k => [k, plain(ctx[k])]));
  await post(ctx.message ?? null, [{ id: uid(), k: "chip", kind, inner, ctx: { ...keep, targets, actor: ctx.actor?.uuid ?? "" }, name, to }], "", ctx.actor ?? null);
}

/** A click on a held chip: given now, once, by the GM or a user who owns the creature it goes to or comes from. */
const running = new Set();
export async function giveJob(msg, id) {
  const j = jobsOf(msg).find(x => x.id === id);
  if (!j || j.done || running.has(id)) return false;
  running.add(id);   // before anything is waited for: a double click is one
  try { return await giveNow(msg, j, id); } finally { running.delete(id); }
}
async function giveNow(msg, j, id) {
  const from = await actorAt(j.k === "chip" ? j.ctx.actor : j.origin?.actorUuid), on = await actorAt((j.t ?? j.ctx?.targets?.map(t => t.uuid) ?? [])[0]);
  if (!game.user.isGM && !(j.k === "fx" || j.k === "chip" ? from?.isOwner || on?.isOwner : on?.isOwner)) { ui.notifications.warn(`Only the GM or ${(from ?? on)?.name ?? "its creature"}'s owner can apply it.`); return false; }
  const E = await import("./effects.mjs");
  if (j.k === "round") {
    if (!game.user.isActiveGM) { ui.notifications.warn("Only the GM can raise it."); return false; }
    const id = String(j.combat).split(".").pop(), cb = game.combat?.id === id ? game.combat : game.combats?.get?.(id);
    if (cb) await (await import("./escalation.mjs")).raiseForRound(cb);
  } else if (j.k === "end") {
    let d = null; try { d = await fromUuid(j.u); } catch (e) { d = null; }
    if (d && !E.gone(d)) await d.delete();   // removed by hand already: only the check is left
  } else if (j.k === "turn") {
    if (!on) return false;
    if (j.what === "check") await (await import("./down.mjs")).endOfTurn(on, { force: true });
    else if (j.what === "heal") await (await import("./areafx.mjs")).healAtTurnStart(await fromUuid(j.c));
    else await (await import("./conditions.mjs")).bleedAtTurnEnd(on, { onlyHalf: j.what === "bleedHalf" });
  } else if (j.k === "fx") {
    await E.applyEffects([j.u], j.t, j.origin, j.over);
    if (j.grant && from) { try { await (await import("./freeuse.mjs")).attachGrantCard(msg, from, [j.u]); } catch (e) { console.warn("twod12 | granted uses", e); } }
  } else if (j.k === "chip") {
    const { handleInline, parseInline } = await import("./inline.mjs"), went = { names: [], none: false };
    await handleInline(j.kind, parseInline(j.kind, j.inner), { ...j.ctx, targets: j.ctx.targets.length ? j.ctx.targets : undefined, actor: from, message: msg, went });
    if (!j.ctx.targets.length && !went.names.length) return false;   // nobody was picked: it still waits
  } else {
    const item = await fromUuid(j.u);
    if (!on || !item) return false;
    if (j.k === "create") await E.createEffect(on, item, j.origin, j.over, j.extra ?? {});
    else { const { giveFromRule, giveOwn } = await import("./automation.mjs"); if (Object.keys(j.opts ?? {}).length) await giveFromRule(j.rule, item, on, j.origin, j.opts); else await giveOwn(j.rule, item, on, j.origin, j.times); }
  }
  await markJob(msg, id);
  return true;
}
/** A click on a chip in the card's text that is also held: what waits is given, to the creatures it waits for. Returns whether there was any. */
export async function giveSame(msg, kind, cfg) {
  const { parseInline } = await import("./inline.mjs"), same = JSON.stringify(cfg);
  const list = jobsOf(msg).filter(j => !j.done && ((j.k === "chip" && j.kind === kind && JSON.stringify(parseInline(kind, j.inner)) === same) || (j.k === "fx" && kind === "Effect" && cfg?.uuid === j.u)));
  for (const j of list) await giveJob(msg, j.id);
  return list.length > 0;
}
/** The job is done, on the message (a user who can't change it asks the GM). */
export async function markJob(msg, id) {
  if (!msg) return;
  if (!(msg.isOwner || game.user.isGM)) { game.socket?.emit(SOCKET, { type: "jobDone", msgId: msg.id, id }); return; }
  const done = l => l.map(j => (j.id === id ? { ...j, done: true } : j));
  if ((msg.getFlag(F, "jobs") ?? []).some(j => j.id === id)) return msg.setFlag(F, "jobs", done(msg.getFlag(F, "jobs")));
  return (await import("./followup.mjs")).changeFollow(msg, list => list.map(l => (l.jobs ? { ...l, jobs: done(l.jobs) } : l)));
}
/** A card has new targets: what still waits for a creature no longer on it goes. */
export async function dropHeld(msg, uuids) {
  const gone = j => !j.done && (j.k === "chip" ? j.ctx.targets.length && !j.ctx.targets.some(t => uuids.includes(t.uuid)) : j.k === "fx" && j.t.length && j.t.every(u => u !== j.origin?.actorUuid) && !j.t.some(u => uuids.includes(u)));
  if (!jobsOf(msg).some(gone)) return;
  await (await import("./followup.mjs")).changeFollow(msg, list => list.filter(l => !l.jobs?.length || !l.jobs.every(gone)));
}
/** Chat render: a chip already given is plain text with a check. */
export function renderJobs(msg, html) {
  const jobs = jobsOf(msg); if (!jobs.length) return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  for (const a of el?.querySelectorAll?.('[data-twod12="byHand"]') ?? []) if (jobs.find(j => j.id === a.dataset.job)?.done) { const s = document.createElement("span"); s.innerHTML = `${esc(a.textContent)} <i class="fa-solid fa-check" aria-label="given"></i>`; a.replaceWith(s); }
}
