// v0.0.783 ([Chain]; Lucas, 2026-12-15: "You target X amount, click to use the Action. It send to the chat, with all targets. GM or player can
// organize the order. Then click Begin and the player (or GM if player isnt on) get the roll dialog, in order. For this one, Tier 1 stops
// the chain."; the book, Chapter 7, Chain; the plan archive/foundry-plans/chain-plan.md 4.1, 4.2, 4.5 and its "Decided" list).
// A [Chain] Action used against 2 or more creatures stores its links on its own card (flags.twod12.chainRun); chatcards.mjs chainBlockHtml draws
// them for each viewer. Before Begin the card's author, an owner of its creature or the GM reorders them (drag or arrows), removes one or targets
// again; Begin (the GM's alone since v0.1.25) locks the order and walks the links one at a time, top first: each link is the user's roll against that creature (the roll kind:
// a dc:targets Check chip, inline.mjs doCheck with vsCreature), on the user's answerer's client (healwin.mjs answererFor: an active player owner, else the
// GM). After each link its Tier goes on its row and the card's stop (system.chainStops, `when` terms: rulequery.mjs chainStopHolds) is read; the
// card is posted again at the bottom. A link whose creature died or left is skipped (gone); a closed window leaves the row current (Roll, and Skip
// for the GM); the GM can stop the chain. The state is the flag, never memory: a reload mid-chain resumes from the card's Roll.
// v0.0.784 (the Save kind; plan 4.2 step 4; Lucas: Q4 a saver's own Save can be a Critical, Q12 the damage rolled per Tier as the book says): a
// [Chain, Save] Action's links are its targets' Saves on its Save card (inline.mjs saveCard, rows never re-indexed: a link finds its row by its
// token). Each link is that creature's Save window (inline.mjs saveRoll, with its would-Save Interrupts) on the saver's answerer's client; the
// result goes on the Save card as any Save's (storeSaveResult), then on the link's row, and the stop is read over it (roll:critical, the saver's).
import { tokenPic } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { beginOrder, advance, moveRow, setOrder, dragOrder } from "./orderstack.mjs";
import { chainSentence } from "./fxrules.mjs";
import { TWOD12 } from "./config.mjs";

const F = "twod12";

/* ---------------------------------------------------------------- pure */

/**
 * The chain at a use. links: [{ uuid (the token's), actorUuid, name, img }] in the order targeted; chips: [{ attr, label, src }] (the card's
 * dc:targets Check chips: with several, one is picked before Begin). kind "roll" (the user rolls against each) or "save" (each creature saves: v0.0.784). ap, via (v0.1.3): the
 * AP of the Version used and the Action whose card it was used from, for what stops it.
 */
export function newChain({ id = "", kind = "roll", actorUuid = "", userName = "", itemId = "", logId = "", move = false, stops = [], chips = [], links = [], ap = null, via = "" } = {}) {
  const st = Array.isArray(stops) ? stops : [];
  return { v: 1, id, kind, actorUuid, userName, itemId, logId, move: !!move, ap, via, stops: st, rule: chainSentence(st), chips, attr: "", label: "", src: "", holder: "", rev: 0, stoppedBy: "", cur: -1,
    order: links.map((l, i) => i), rows: links.map((l, i) => ({ i, uuid: l.uuid ?? "", actorUuid: l.actorUuid ?? "", name: l.name ?? "?", img: l.img ?? "", state: "wait", tier: null, total: null, dc: null, crit: false })) };
}
/** Before Begin: the creatures targeted now; the kept ones keep their place, the new ones go last. After Begin: unchanged. */
export function retargetChain(ch, links = []) {
  if (ch?.cur !== -1 || !links.length) return ch;
  const byUuid = new Map(ch.rows.map(r => [r.uuid, r])), now = new Set(links.map(l => l.uuid));
  const kept = ch.order.map(i => ch.rows.find(r => r.i === i)).filter(r => r && now.has(r.uuid));
  let next = Math.max(-1, ...ch.rows.map(r => r.i)) + 1;
  const added = links.filter(l => !byUuid.has(l.uuid) || !kept.includes(byUuid.get(l.uuid))).map(l => ({ i: next++, uuid: l.uuid ?? "", actorUuid: l.actorUuid ?? "", name: l.name ?? "?", img: l.img ?? "", state: "wait", tier: null, total: null, dc: null, crit: false }));
  const rows = [...kept, ...added];
  return { ...ch, rows, order: rows.map(r => r.i) };
}
/** Before Begin: a creature leaves the chain (the order closes up). */
export const removeLink = (ch, i) => (ch?.cur !== -1 ? ch : { ...ch, order: ch.order.filter(x => x !== Number(i)) });
/** v0.1.25 (Lucas: the player picks the Attribute before the GM's Begin). Before Begin: the k-th chip is picked. */
export const pickChip = (ch, k) => (ch?.cur !== -1 || !ch.chips?.[Number(k)] ? ch : { ...ch, pick: Number(k) });
/** Begin with the k-th chip (its Attribute, chosen once: Lucas, Q5): the first link is now; the order is locked. */
export function beginChain(ch, k = 0, userId = "") {
  if (ch?.cur !== -1 || !ch.order.length) return ch;
  const c = (ch.chips ?? [])[Number(k) || 0] ?? {};
  return beginOrder({ ...ch, attr: c.attr ?? "", label: c.label ?? "", src: c.src ?? "", holder: userId });
}
/** After a link: its result on its row; stops: the card's stop held (the rows after it are never reached) or the next link is now. */
export function linkDone(ch, i, res = {}, stops = false) {
  if (ch?.cur !== Number(i)) return ch;
  const out = { tier: Number(res.tier) || null, total: res.total ?? null, dc: res.dc ?? null, crit: !!res.crit };
  if (!stops) return advance(ch, "done", out);
  const k = ch.order.indexOf(ch.cur), after = new Set(ch.order.slice(k + 1));
  return { ...ch, cur: -2, rows: ch.rows.map(r => (r.i === ch.cur ? { ...r, ...out, state: "stop" } : after.has(r.i) ? { ...r, state: "left" } : r)) };
}
/** The link now is skipped: by rule (its creature is gone) or by the GM. */
export const skipLink = (ch, why = "skip") => (ch?.cur >= 0 ? advance(ch, why === "gone" ? "gone" : "skip") : ch);
/** The GM stops the chain: the link now and those after it are never reached. */
export function stopChain(ch) {
  if (!(ch?.cur >= 0)) return ch;
  const k = ch.order.indexOf(ch.cur), rest = new Set(ch.order.slice(k));
  return { ...ch, cur: -2, stoppedBy: "gm", rows: ch.rows.map(r => (rest.has(r.i) ? { ...r, state: "left" } : r)) };
}
/** The Encounter Log's words for how a chain ended ("2 of 4, stopped at Orc Warrior", "4 of 4"); "" while it runs. */
export function chainOutcome(ch) {
  if (ch?.cur !== -2) return "";
  const rows = ch.order.map(i => ch.rows.find(r => r.i === i)).filter(Boolean), n = rows.length;
  const reached = rows.filter(r => ["done", "stop"].includes(r.state)).length, stop = rows.find(r => r.state === "stop");
  const gone = rows.filter(r => r.state === "gone" || r.state === "skip").map(r => `${r.name} skipped${r.state === "gone" ? " (gone)" : ""}`);
  const head = stop ? `${rows.indexOf(stop) + 1} of ${n}, stopped at ${stop.name}` : ch.stoppedBy ? `stopped by the GM after ${reached} of ${n}` : `${reached} of ${n}`;
  return [head, ...gone].join("; ");
}
/** The link's words for its roll ("link 2 of 4"). */
export const linkWords = (ch, i) => `link ${ch.order.indexOf(Number(i)) + 1} of ${ch.order.length}`;
/** The Check chips of a card's text that roll against the targets' DCs (dc:targets): [{ attr, label, src }], in the text's order. */
export function chainChipsIn(texts, attrs = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" }) {
  const out = [], seen = new Set();
  for (const t of texts ?? []) for (const m of String(t ?? "").matchAll(/@Check\[([^\]]*)\]/g)) {
    const src = m[1], attr = src.split("|")[0].trim().toLowerCase();
    if (!/\|\s*dc\s*:\s*targets\b/i.test(src) || seen.has(attr)) continue;
    seen.add(attr); out.push({ attr, label: attrs[attr] ?? attr, src });
  }
  return out;
}

/* ---------------------------------------------------------------- Foundry: the use */

const tokenLink = t => ({ uuid: t.document?.uuid ?? "", actorUuid: t.actor?.uuid ?? "", name: t.name ?? t.actor?.name ?? "?", img: tokenPic(t) || (t.actor?.img ?? "") });
/** The creatures a chain is made of: the user's targets now (else the selected tokens), never the user itself. */
function linksNow(actorUuid, selfUuid = "") {
  const ok = t => t?.actor && t.actor.uuid !== actorUuid && (!selfUuid || t.document?.uuid !== selfUuid);
  const tg = [...(game.user?.targets ?? [])].filter(ok);
  return (tg.length ? tg : (canvas?.tokens?.controlled ?? []).filter(ok)).map(tokenLink);
}
/** v0.0.784: a link from a creature the card already lists ({ uuid, name }: a Save card's row), never the user itself. */
function docLink(t) {
  let d = null; try { d = t?.uuid ? fromUuidSync(t.uuid) : null; } catch (e) { d = null; }
  const a = d?.documentName === "Actor" ? d : d?.actor ?? null;
  return { uuid: t?.uuid ?? "", actorUuid: a?.uuid ?? "", name: t?.name ?? d?.name ?? a?.name ?? "?", img: tokenPic(d) || (a?.img ?? "") };
}
/** At a use (actions.mjs useAction): a [Chain] Action against 2 or more creatures gets its chain (null otherwise: the card is today's).
 *  targets (v0.0.784, a Save Action): the creatures its Save card lists, so that its rows and the links are the same creatures. */
export function chainAtUse({ actor, item, version, selfToken = null, traits = null, targets = null } = {}) {
  const tr = traits ?? item?.system?.traits ?? new Set();
  if (!(tr.has?.("chain") || (Array.isArray(tr) && tr.includes("chain")))) return null;
  const links = Array.isArray(targets) ? targets.map(docLink).filter(l => l.uuid && l.actorUuid !== actor?.uuid && l.uuid !== selfToken?.document?.uuid) : linksNow(actor?.uuid ?? "", selfToken?.document?.uuid ?? "");
  if (links.length < 2) return null;
  const sys = item?.system ?? {}, isSave = tr.has?.("save") || (Array.isArray(tr) && tr.includes("save"));
  const chips = isSave ? [] : chainChipsIn([...(sys.lines ?? []).map(l => l?.text), sys.special, version?.effects], TWOD12.attributes);
  return newChain({ id: foundry.utils?.randomID?.() ?? String(Date.now()), kind: isSave ? "save" : "roll", actorUuid: actor?.uuid ?? "", userName: String(actor?.name ?? "").replace(/\s*\([^()]*\)\s*$/, ""),
    itemId: item?.id ?? "", ap: version?.ap ?? null, via: item?.viaAction ?? "", move: tr.has?.("move") || (Array.isArray(tr) && tr.includes("move")), stops: sys.chainStops ?? [], chips, links });
}

/* ---------------------------------------------------------------- Foundry: the card's state */

/** The message that holds a chain now (it moves to the bottom after each link). */
export const chainMsg = id => (game.messages?.contents ?? []).findLast?.(m => m.getFlag?.(F, "chainRun")?.id === id) ?? null;
const stateOf = id => chainMsg(id)?.getFlag?.(F, "chainRun") ?? null;
async function actorOfUuid(u) { try { const d = u ? await fromUuid(u) : null; return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } }
const isLast = id => (game.messages?.contents ?? []).at(-1)?.id === id;
/** On a client that may write the message: the card drawn again from its model and the state; bottom: posted again under what the link posted. */
async function writeHere(msg, ch, bottom = false) {
  const CC = await import("./chatcards.mjs"), cc = msg.getFlag(F, "cc");
  const content = cc ? CC.cardContent({ ...cc, chain: ch }) : msg.content;
  if (bottom && !isLast(msg.id)) {
    try {
      const data = msg.toObject();
      for (const k of ["_id", "timestamp", "author", "user"]) delete data[k];
      data.content = content;
      data.flags = { ...(data.flags ?? {}), [F]: { ...(data.flags?.[F] ?? {}), chainRun: ch } };
      delete data.flags[F].rollAnim;   // the card posted again never plays its dice again
      const nmsg = await ChatMessage.create(data);
      await msg.delete();
      return nmsg;
    } catch (e) { console.warn("twod12 | chain: the card to the bottom", e); }
  }
  await msg.update({ content, [`flags.${F}.chainRun`]: ch });
  return msg;
}
const begun = new Set();   // v0.1.25: the chains this client (the GM's) began, known before the card holds it
/** Saves the chain's state (its author or the GM writes; anyone else asks the GM) and waits until the card holds it. */
async function saveChain(ch, { bottom = false } = {}) {
  ch = { ...ch, rev: (Number(ch.rev) || 0) + 1 };
  const msg = chainMsg(ch.id);
  if (!msg) return ch;
  // v0.1.25: before Begin a player's change goes through the GM too, whose client drops one that crosses the Begin (it would unbegin the chain)
  if (msg.isOwner && (game.user.isGM || ch.cur !== -1 || !game.users?.activeGM)) { await writeHere(msg, ch, bottom); return ch; }
  if (!game.users?.activeGM) { ui.notifications.warn("No GM is connected to update this card."); return ch; }
  game.socket.emit("system.twod12", { type: "crWrite", ch, bottom });
  for (let t = 0; t < 40 && (Number(stateOf(ch.id)?.rev) || 0) < ch.rev; t++) await new Promise(r => setTimeout(r, 100));
  return ch;
}
/** The Encounter Log: the use's line gains how the chain ended (plan 4.5). */
async function logEnd(ch) {
  if (!ch?.logId || ch.cur !== -2) return;
  try { const { patchLine } = await import("./enclog.mjs"); if (game.combat?.started) await patchLine(ch.logId, { "d.chain": chainOutcome(ch) }); } catch (e) { /* no log */ }
}

/* ---------------------------------------------------------------- Foundry: the walk */

const driving = new Set(), cancel = new Map(), pending = new Map();
/** Is the link's creature still there and alive? (a deleted token or a dead creature: gone; book, Chapter 7: no longer a legal target.) */
function liveTarget(r) {
  let d = null; try { d = r.uuid ? fromUuidSync(r.uuid) : null; } catch (e) { d = null; }
  if (!d && r.actorUuid && !r.uuid) { try { d = fromUuidSync(r.actorUuid); } catch (e) { d = null; } }
  const a = d?.documentName === "Actor" ? d : d?.actor ?? null;
  if (!a) return null;
  const dead = a.statuses?.has?.("dead") || d?.hasStatusEffect?.("dead") || d?.combatant?.isDefeated;
  return dead ? null : a;
}
/** Pure (v0.0.784): a Save card's row for a link's creature (by its token, else its name); -1 when the card has none. The rows keep their idx. */
export function saveRowOf(st, r) {
  const rows = st?.rows ?? [];
  const k = rows.findIndex(x => x?.uuid && x.uuid === r?.uuid);
  return k >= 0 ? k : r?.uuid ? -1 : rows.findIndex(x => x?.name === r?.name);
}
/** Pure (v0.0.784): a Save card row's result as a link's: the saver's Tier, total, DC and its own Critical (Q4), the Save's Attribute. */
export const saveLinkResult = (res, cfg = {}) => (res ? { tier: Number(res.tier) || null, total: res.total ?? null, dc: res.row?.dc ?? res.dc ?? cfg?.dc ?? null, crit: !!(res.crit ?? res.row?.crit), attr: cfg?.attr ?? "" } : null);
/** One link on its answerer's client: { tier, total, dc, crit }, null (the window closed, nobody answered) or { gone } (a Save card with no row
 *  for it). A roll link is the user's roll: the user's answerer; a Save link (v0.0.784) is the creature's own Save: the saver's answerer. */
async function rollLink(ch, r, saver = null, opts = {}) {
  const save = ch.kind === "save";
  const who0 = save ? (saver ?? await actorOfUuid(r.actorUuid)) : await actorOfUuid(ch.actorUuid);
  if (!who0) return null;
  const { answererFor } = await import("./healwin.mjs");
  const who = answererFor(who0), data = { kind: save ? "save" : "roll", id: ch.id, actorUuid: ch.actorUuid, itemId: ch.itemId, src: ch.src, targetUuid: r.uuid || r.actorUuid, link: linkWords(ch, r.i) };
  if (!who || who.id === game.user.id) return save ? saveHere(data, opts) : rollHere(data);
  const reqId = foundry.utils.randomID();
  return new Promise(resolve => {
    pending.set(reqId, resolve);
    cancel.set(ch.id, () => { pending.delete(reqId); resolve(null); });
    game.socket.emit("system.twod12", { type: "crRun", userId: who.id, from: game.user.id, reqId, data });
  });
}
/** On the answerer's client: the chip's roll window against the link's creature (its DC, its rules, "link 2 of 4" in the title). */
async function rollHere(d) {
  const user = await actorOfUuid(d.actorUuid), target = await actorOfUuid(d.targetUuid);
  if (!user || !target) return null;
  const item = user.items?.get?.(d.itemId) ?? null;
  const IN = await import("./inline.mjs");
  const cfg = IN.stampChip("Check", IN.parseInline("Check", d.src), item), out = {};
  const tier = await IN.handleInline("Check", cfg, { message: chainMsg(d.id), roller: user, vsCreature: target, chainLink: d.link, out });
  return Number(tier) > 0 ? { tier: Number(tier), total: out.total ?? null, dc: out.dc ?? null, crit: !!out.crit } : null;
}
/**
 * v0.0.784: on the saver's answerer's client: that creature's Save window on the chain's Save card (inline.mjs saveRoll: its would-Save
 * Interrupts, its dialog, its result stored as any Save's), then its result read back from the card. A link whose row is rolled already reads it.
 * opts.saveRoll: how the window is opened (a test passes its own).
 */
export async function saveHere(d, { saveRoll = null } = {}) {
  const msg = chainMsg(d.id), st = msg?.getFlag?.(F, "saveCard");
  if (!st) return null;
  const idx = saveRowOf(st, { uuid: d.targetUuid });
  if (idx < 0) return { gone: true };
  const now = () => chainMsg(d.id)?.getFlag?.(F, "saveCard")?.rows?.[idx]?.result ?? null;
  if (!now()) {
    const sent = await (saveRoll ?? (await import("./inline.mjs")).saveRoll)(msg, idx);
    for (let t = 0; sent && t < 50 && !now(); t++) await new Promise(r => setTimeout(r, 100));   // a player's result reaches the card through the GM
  }
  return saveLinkResult(now(), st.cfg);
}
/** v0.0.784: a link's answer, from the socket (crRunDone) or a test. */
export function linkReply(reqId, res) { const r = pending.get(reqId); if (r) { pending.delete(reqId); r(res ?? null); } }
/** Walks the chain from its link now until it ends, a window closes or another client takes it over. Runs on one client at a time per chain.
 *  roll: how a link is rolled (rollLink; a test passes its own); saveRoll: how a Save link's window opens here (inline.mjs saveRoll; a test's own). */
export async function driveChain(id, { roll = rollLink, saveRoll = null } = {}) {
  if (driving.has(id)) return;
  driving.add(id);
  try {
    let ch = stateOf(id);
    for (let guard = 0; ch && ch.cur >= 0 && guard < 100; guard++) {
      const r = ch.rows.find(x => x.i === ch.cur);
      const target = r ? liveTarget(r) : null;
      if (!target) { ch = await saveChain(skipLink(ch, "gone")); continue; }
      const res = await roll(ch, r, target, saveRoll ? { saveRoll } : {});
      cancel.delete(id);
      if (!res) return;   // the row stays current: Roll opens its window again, the GM can Skip it
      if (res.gone) { const n0 = stateOf(id); if (!n0 || n0.cur !== r.i) return; ch = await saveChain(skipLink(n0, "gone")); continue; }   // v0.0.784: no Save row for it
      const now = stateOf(id);
      if (!now || now.cur !== r.i) return;   // the GM skipped or stopped it meanwhile
      const { chainLinkFacts, chainStopHolds } = await import("./rulequery.mjs");
      const user = await actorOfUuid(ch.actorUuid), item = user?.items?.get?.(ch.itemId);
      const facts = chainLinkFacts({ user, target, tier: res.tier, action: { item, ap: ch.ap ?? null, traits: [...(item?.system?.traits ?? []), ...(ch.via ? [`__via:${ch.via}`] : [])] }, roll: { kind: ch.kind === "save" ? "save" : "check", attr: res.attr ?? ch.attr ?? "", crit: !!res.crit } });
      ch = await saveChain(linkDone(now, r.i, res, chainStopHolds(ch.stops, facts)), { bottom: true });
    }
    if (ch?.cur === -2) await logEnd(ch);
  } finally { driving.delete(id); }
}

/* ---------------------------------------------------------------- Foundry: the card's controls */

/** Who may order and roll a chain: the card's author, an owner of its creature, the GM (who alone begins it: v0.1.25). */
async function mayOrder(msg, ch) { return game.user.isGM || msg.isAuthor || !!(await actorOfUuid(ch.actorUuid))?.isOwner; }
/** v0.0.784: on a Save chain the owner of the creature whose Save is now may also click its Roll (its window opens again). */
async function maySave(ch) { const r = ch?.kind === "save" ? ch.rows.find(x => x.i === ch.cur) : null; return !!r && !!(await actorOfUuid(r.actorUuid))?.isOwner; }
async function act(msg, what, el = null, ids = null) {
  const ch = msg.getFlag(F, "chainRun");
  if (!ch || !((await mayOrder(msg, ch)) || (what === "roll" && (await maySave(ch))))) return;
  const i = Number(el?.closest?.(".chn-it")?.dataset.i);
  if (what === "up" || what === "down") return saveChain(moveRow(ch, i, what === "up" ? -1 : 1));
  if (what === "rm") return saveChain(removeLink(ch, i));
  if (what === "order") return saveChain(setOrder(ch, ids));
  if (what === "pick") return saveChain(pickChip(ch, el?.dataset?.k));
  if (what === "retarget") {
    const me = await actorOfUuid(ch.actorUuid);
    if (ch.kind === "save" && ch.cur === -1) await (await import("./inline.mjs")).retargetSave(msg);   // v0.0.784: the Save card's rows follow (found by token, never by place)
    return saveChain(retargetChain(ch, linksNow(ch.actorUuid, me?.getActiveTokens?.()[0]?.document?.uuid ?? "")));
  }
  if (what === "begin") {   // one Begin: the second click finds the chain begun and does nothing; v0.1.25 (Lucas): the GM's alone
    if (ch.cur !== -1 || !game.user.isGM || begun.has(ch.id)) return;
    const many = (ch.chips ?? []).length > 1, k = many ? ch.pick : 0;
    if (many && !ch.chips[k]) return ui.notifications.info(`${ch.userName || "Its user"} picks the Attribute first.`);
    const go = beginChain(ch, k, game.user.id);
    if (go === ch) return;
    begun.add(ch.id);
    try { await saveChain(go); } catch (e) { begun.delete(ch.id); throw e; }
    return driveChain(ch.id);
  }
  if (what === "roll") {   // the row now's window again (a closed window, a player who left): this client walks on
    cancel.get(ch.id)?.(); cancel.delete(ch.id);
    for (let t = 0; t < 20 && driving.has(ch.id); t++) await new Promise(r => setTimeout(r, 50));
    return driveChain(ch.id);
  }
  if (!game.user.isGM) return;
  if (what === "skip") { cancel.get(ch.id)?.(); const nx = await saveChain(skipLink(ch)); if (nx.cur === -2) return logEnd(nx); for (let t = 0; t < 20 && driving.has(ch.id); t++) await new Promise(r => setTimeout(r, 50)); return driveChain(ch.id); }
  if (what === "stop") { cancel.get(ch.id)?.(); return logEnd(await saveChain(stopChain(ch))); }
}
/** Chat hook (after twod12.mjs ccRender has drawn the card for this viewer): the chain's buttons and, before Begin, its drag. */
export function bindChainCard(msg, html) {
  const el = html instanceof HTMLElement ? html : html?.[0], ch = msg?.getFlag?.(F, "chainRun");
  const card = ch ? el?.querySelector?.(".cc-card.chn") : null;
  if (!card) return;
  card.querySelectorAll("[data-chn]").forEach(b => b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); act(msg, b.dataset.chn, b).catch(e => console.warn("twod12 | chain", e)); }));
  if (ch.cur === -1 && card.querySelector(".chn-grip")) dragOrder(card.querySelector(".chn-rows"), { item: ".chn-it", num: ".chn-num", dragCls: "chn-drag", onDrop: ids => act(msg, "order", null, ids).catch(() => {}) });
}
/** The sockets: a link rolled on its answerer's client (crRun / crRunDone), a write asked of the GM (crWrite). */
export function registerChainSocket() {
  import("./socket.mjs").then(({ registerSocketHandler }) => {
    registerSocketHandler("crRun", async d => {
      if (d.userId !== game.user.id) return;
      let res = null; try { res = d.data?.kind === "save" ? await saveHere(d.data) : await rollHere(d.data); } catch (e) { console.warn("twod12 | chain", e); }
      game.socket.emit("system.twod12", { type: "crRunDone", userId: d.from, reqId: d.reqId, res });
    });
    registerSocketHandler("crRunDone", d => { if (d.userId === game.user.id) linkReply(d.reqId, d.res); });
    registerSocketHandler("crWrite", async d => { const msg = d?.ch?.id ? chainMsg(d.ch.id) : null; if (msg && !(d.ch.cur === -1 && (begun.has(d.ch.id) || stateOf(d.ch.id)?.cur !== -1))) await writeHere(msg, d.ch, !!d.bottom); }, { gmOnly: true });
  }).catch(() => {});
}
