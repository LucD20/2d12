// v0.0.345 (Lucas, playtest 4; book, Chapter 2, "The Start of the Encounter"): abilities that happen at the start of an encounter (Mark Quarry,
// more to come, PCs and NPCs) no longer post one message each. When the combat starts, ONE card lists them as a stack in the turn order; the GM
// drags rows to change the order (an ally going later), then clicks Resolve: the rows resolve one at a time in that order (the row's creature uses
// its Action button; the GM marks it done or skipped), and the card says when the first turn begins. Every button stays usable by hand.
// v0.0.346 (Lucas: "ugly; copy the style of the other cards... just the name, a thing to move them in the order, the button for the Action and a
// button to see the Action, like Card; see the Reactions card"): the Reactions card's look (rx2: dark head, face, grip, slabs).
// v0.0.347 (Lucas: "make Resolve automatically trigger the Actions like Reactions does"): Resolve uses each row's Action in turn, on its
// creature's answerer's client (moment.mjs runHere's way), waiting for each; Done / Skip on the row now end a wait by hand.
// The stack lives on the message's flags (twod12.startStack); the content is rebuilt from it on every change. Only the GM changes the order.
import { tokenPic, picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { esc } from "./util.mjs";
import { UI_HEX } from "./config.mjs";
import { setOrder, beginOrder, nextRow, isOver, dragOrder } from "./orderstack.mjs";
const F = "twod12";
const FACE_BG = { "-1": UI_HEX.vig, "0": UI_HEX.border, "1": UI_HEX.ap, "-2": UI_HEX.rx };
const ini = name => { const w = String(name ?? "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? "?").slice(0, 2)).toUpperCase(); };
const face = r => `<span class="rx-av rx-av-m" style="background:${FACE_BG[String(r.disp ?? 0)] ?? FACE_BG[0]}" aria-label="${esc(r.name)}"><b>${esc(ini(r.name))}</b>${r.img ? picHtml(r.img, { framed: true }) : ""}</span>`;   // as moment.mjs faceHtml
const fa = c => `<i class="${c}" aria-hidden="true"></i>`;

/* ---------------------------------------------------------------- pure */

/** A new stack. rows: [{ actorUuid, name, img, disp, source, action, ap, itemId, text }] in the turn order. */
export const newStack = rows => ({ v: 2, rows: rows.map((r, i) => ({ ...r, i, state: "wait" })), order: rows.map((r, i) => i), cur: -1, first: "" });
// v0.0.783 ([Chain]): the order and the walk moved to orderstack.mjs (a [Chain] Action's card walks its links the same way); re-exported here
export { moveRow, setOrder, nextRow } from "./orderstack.mjs";
/** Begin: the first row in the order is now (orderstack.mjs beginOrder; v0.0.783: the button is Begin, was Resolve). */
export const startResolve = beginOrder;
export const resolved = isOver;

/** The card's HTML (Direction 3 Editorial .cc-card; the GM's controls are removed for players when drawn). */
export function stackHtml(st) {
  const by = new Map(st.rows.map(r => [r.i, r])), before = st.cur === -1;
  const slabs = st.order.map((i, n) => {
    const r = by.get(i);
    const mark = r.state === "done" ? `<span class="cc-ts-ok" aria-label="Done">${fa("fa-solid fa-check")}</span>` : r.state === "skip" ? `<span class="ss-skipped" aria-label="Skipped">${fa("fa-solid fa-forward")}</span>` : "";
    const costChip = r.ap !== undefined && r.ap !== "" ? `<span class="ss-ap">${esc(r.ap)} AP</span>` : "";
    const use = r.action ? `<button type="button" class="ui-btn ui-btn-primary ss-use" data-ss="use" data-i="${i}">${esc(r.action)}${costChip ? ` ${costChip}` : ""}</button>` : `<span class="ss-src">${esc(r.source)}</span>`;
    const card = r.itemId ? `<button type="button" class="ui-btn ui-btn-outline ss-card" data-ss="card" data-i="${i}" aria-label="See the card">${fa("fa-regular fa-id-card")}</button>` : "";
    const gm = r.state === "now" ? `<span class="ss-gmb ss-gm"><button type="button" class="ui-btn ui-btn-ok ss-act" data-ss="done" aria-label="Done">${fa("fa-solid fa-check")}</button><button type="button" class="ui-btn ui-btn-outline ss-act" data-ss="skip" aria-label="Skip">${fa("fa-solid fa-forward")}</button></span>` : "";
    const desc = r.desc && r.state !== "done" && r.state !== "skip"
      ? `<div class="cc-effect ss-desc"><div class="cc-fade" data-ss-fade="1"><div class="cc-fade-in">${r.desc}</div><span class="cc-fade-more">More</span></div></div>`
      : "";
    return `<div class="ss-it ${r.state}${n === 0 ? " top" : ""}" data-i="${i}"><div class="ss-row">${before ? `<span class="ss-grip ss-gm" aria-label="Drag to change the order">${fa("fa-solid fa-grip-vertical")}</span>` : ""}<span class="ss-num">${n + 1}</span>${face(r)}<b class="ss-nm">${esc(r.name)}</b>${mark}<span class="ss-btns">${use}${card}${gm}</span></div>${desc}</div>`;
  }).join("");
  const sub = "";   // v0.0.894 (Lucas, Fight 2's notes: "remove 'in order, top first'"): no state line under the title (was "in turn order, top first")
  const foot = before ? `<div class="ss-ft ss-gm"><button type="button" class="ui-btn ui-btn-primary ss-begin" data-ss="begin">${fa("fa-solid fa-play")} Begin</button></div>`
    : resolved(st) ? `<div class="ss-end">${fa("fa-solid fa-flag-checkered")} ${st.first ? `<b>${esc(st.first)}</b>'s turn begins.` : "The first turn begins."}</div>`
      : `<div class="ss-ft ss-busy">${fa("fa-solid fa-spinner fa-spin")} In progress: the top row is used by its creature.</div>`;
  return `<div class="twod12 chat cc startstack"><div class="cc-card cc-m-gold"><div class="cc-head"><span class="cc-name">Start of the Encounter</span>${sub ? `<span class="ss-sub">${sub}</span>` : ""}</div><div class="ss-stk">${slabs}</div>${foot}</div></div>`;
}

/* ---------------------------------------------------------------- Foundry */

const itemDesc = item => String(item?.system?.effect || item?.system?.description || item?.system?.summary || "").trim();
// v0.0.613 (playtest 24, B3: "completely broken"): the row's text is the item's HTML (Judge's description is "<p><b>Judged:</b> ..."); v0.0.605 escaped
// it, so the card showed the tags as text. It is enriched once here (as the trigger cards' text is) and drawn as HTML.
async function richDesc(item) {
  const raw = itemDesc(item);
  if (!raw) return "";
  try { const TE = foundry.applications?.ux?.TextEditor?.implementation; return TE?.enrichHTML ? await TE.enrichHTML(raw, { relativeTo: item }) : raw; } catch (e) { return raw; }
}

/** The combat starts: the "At the start of an encounter" messages of every combatant, in the turn order, as one stack card (none: no card). */
export async function postStartStack(combat) {
  const { messagesFor } = await import("./automation.mjs");
  const { showMarkNudge } = await import("./mark.mjs");
  const rows = [], seen = new Set();
  for (const c of combat.turns ?? [...combat.combatants]) {
    const a = c.actor;
    if (!a || seen.has(a.uuid)) continue;
    seen.add(a.uuid);
    for (const m of messagesFor(a, "encounter")) {
      const item = m.action ? a.items?.find?.(i => i.type === "action" && i.name.toLowerCase() === String(m.action).trim().toLowerCase()) : null;
      // v0.0.633 (I4 slice 2, Lucas's step 6: the book's stack): every Action is a row in the turn order; Resolve asks each in its creature's tab
      if (rows.some(r => r.actorUuid === a.uuid && item && r.itemId === item.id)) continue;
      const text = String(m.text ?? "").replace(/\{name\}/g, a.name).replace(/\{mark\}/g, "?");
      rows.push({ actorUuid: a.uuid, name: String(c.name ?? a.name).replace(/\s*\([^()]*\)\s*$/, "").trim() || a.name,
        img: tokenPic(c.token) || (c.img ?? a.img ?? ""), disp: c.token?.disposition ?? (a.type === "character" ? 1 : -1),
        source: m.source ?? "", action: m.action ?? "", ap: m.action ? Number(m.ap) || 0 : "", asR: !!m.reaction, itemId: item?.id ?? "", text, desc: await richDesc(item) });
    }
  }
  if (!rows.length) return null;
  if (combat?.getFlag?.(F, "startOver")) { try { await combat.unsetFlag(F, "startOver"); } catch (e) { /* gone */ } }   // a new start (a combat started again)
  for (const r of rows) {
    try { showMarkNudge(r.actorUuid, { title: `${r.action || r.source} (${Number(r.ap) || 0} AP)?`, subtitle: "Start of combat" }); } catch (e) { /* no canvas */ }
  }
  const st = { ...newStack(rows), first: combat.combatant?.name ?? "" };
  return ChatMessage.create({ content: stackHtml(st), flags: { [F]: { startStack: st } } });
}

const save = async (msg, st) => {
  if (resolved(st)) {
    st = { ...st, first: game.combat?.combatant?.name ?? st.first };
    try { const { clearMarkNudge } = await import("./mark.mjs"); for (const r of st.rows) clearMarkNudge(r.actorUuid); } catch (e) { /* no canvas */ }
  }
  await msg.update({ content: stackHtml(st), [`flags.${F}.startStack`]: st });
  return st;
};
let running = null;   // { msgId, finish(ok) }: the row now (the GM's Done / Skip end it when nobody answers)

async function gmAct(msg, what, data = {}) {   // msg is reassigned as the card moves to the bottom (v0.0.641)
  let st = msg.getFlag(F, "startStack");
  if (!st || !game.user.isGM) return;
  if (what === "order") return save(msg, setOrder(st, data.ids));
  // v0.0.347 (Lucas: "make Resolve automatically trigger the Actions, like Reactions does"): each row in turn is used by its creature, on its
  // answerer's client (the owner, else the GM), and the next waits for it; Done / Skip on the row now end a wait by hand
  if (what === "done" || what === "skip") {
    if (running?.msgId === msg.id) return running.finish(what === "done");
    return save(msg, nextRow(st, what === "skip"));
  }
  if (what !== "begin" || st.cur !== -1) return;   // v0.0.783 (Lucas, [Chain] Q8 / Q15): Begin, was Resolve
  st = await save(msg, startResolve(st));
  while (st.cur >= 0) {
    const r = st.rows.find(x => x.i === st.cur);
    const ok = await new Promise(resolve => {
      let done = false;
      const finish = v => { if (done) return; done = true; running = null; resolve(!!v); };
      running = { msgId: msg.id, finish };
      runRow(r, msg.id).then(finish, () => finish(false));
    });
    st = await save(msg, nextRow(msg.getFlag(F, "startStack") ?? st, !ok));
    msg = await toBottom(msg, st);   // v0.0.641 (Lucas: "Replace the start of encounter chat card after each action is resolved")
  }
}
/** v0.0.641: pure: is this message the chat's last one? */
export const isLast = (msgs, id) => (msgs ?? []).at(-1)?.id === id;
/** v0.0.641: the card is posted again under what its row posted (a Judge card, a mark line), the old one deleted; already last: kept. */
async function toBottom(msg, st) {
  if (isLast(game.messages?.contents, msg.id)) return msg;
  try {
    const nmsg = await ChatMessage.create({ content: stackHtml(st), speaker: msg.speaker, flags: { [F]: { startStack: st } } });
    await msg.delete();
    return nmsg ?? msg;
  } catch (e) { console.warn("twod12 | start stack", e); return msg; }
}

/** Runs a row's Action on its answerer's client and resolves true when it was used. */
async function runRow(r, msgId) {
  const actor = await actorOfUuid(r.actorUuid);
  if (!actor || !r.action) return false;
  const { answererFor } = await import("./healwin.mjs");
  const who = answererFor(actor);
  if (!who || who.id === game.user.id) return runHere({ actorUuid: r.actorUuid, itemId: r.itemId, action: r.action, ap: r.ap, asR: !!r.asR, source: r.source });
  const reqId = foundry.utils.randomID();
  return new Promise(resolve => {
    pending.set(reqId, resolve);
    game.socket.emit("system.twod12", { type: "ssRun", userId: who.id, reqId, from: game.user.id, msgId, data: { actorUuid: r.actorUuid, itemId: r.itemId, action: r.action, ap: r.ap, asR: !!r.asR, source: r.source } });
  });
}
const pending = new Map();
async function actorOfUuid(u) { try { const d = await fromUuid(u); return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } }
/** On the answerer's client: the row's Action, used free (as its @Use button does), its roll window and target as usual. */
async function runHere(d) {
  const actor = await actorOfUuid(d.actorUuid);
  const item = actor?.items?.get(d.itemId) ?? actor?.items?.find?.(i => i.type === "action" && i.name.toLowerCase() === String(d.action).trim().toLowerCase());
  if (!item) { ui.notifications.warn(`${actor?.name ?? "This creature"} has no Action called "${d.action}".`); return false; }
  // v0.0.633 (I4 slice 2, Lucas's step 6): the row's question opens in its creature's Situational tab (Use / Skip, or "Which creature?" for an
  // Action that marks one); the stack waits for the answer
  const { askMarkAtStart } = await import("./encstart.mjs");
  return !!(await askMarkAtStart(actor, item, { when: "start", ap: Number(d.ap) || 0, asR: d.asR ? true : null }));
}
/** The socket (damage.mjs routes ss* messages addressed to this user here). */
export async function onSocket(data) {
  if (data.type === "ssRun") { let ok = false; try { ok = await runHere(data.data); } catch (e) { console.warn("twod12 | start stack", e); } game.socket.emit("system.twod12", { type: "ssRunDone", userId: data.from, reqId: data.reqId, ok }); return; }
  if (data.type === "ssAsk") return (await import("./encstart.mjs")).onAsk(data.data);   // v0.0.613 (I5): the question in the Situational tab
  if (data.type === "ssOver") return (await import("./encstart.mjs")).onOver(data);
  if (data.type === "ssRunDone") { const r = pending.get(data.reqId); if (r) { pending.delete(data.reqId); r(!!data.ok); } }
}

/** Pure (v0.1.25, Lucas): a player's Action buttons on the card wait for the GM's Begin. */
export const waitsBegin = (st, isGM) => !isGM && st?.cur === -1;
const WAIT_BEGIN = "The Actions open once the GM begins.";
/** A row's Action: used by its creature (the @Use button's logic, free; its owner or the GM), or its card in a window. */
async function rowAct(msg, what, i) {
  const st = msg.getFlag(F, "startStack"), r = st?.rows?.[Number(i)];
  if (!r) return;
  if (what === "use" && waitsBegin(st, game.user.isGM)) return ui.notifications.info(WAIT_BEGIN);
  if (what === "use") return (await import("./freeuse.mjs")).handleUse({ target: r.action, ap: Number(r.ap) || 0, count: 1, actor: r.actorUuid, source: r.source, encStart: true }, { message: msg });
  let actor = null; try { actor = await fromUuid(r.actorUuid); actor = actor?.documentName === "Actor" ? actor : actor?.actor ?? null; } catch (e) { actor = null; }
  const item = actor?.items?.get(r.itemId);
  if (!item) return ui.notifications.warn("That Action is gone.");
  return (await import("./ccdamage.mjs")).openItemCardWindow(item);
}

/** Draws a stack card: the GM's controls work for the GM and are removed for players; the Card buttons work for everyone allowed, the Action's for a player once the GM has begun. */
export function bindStartStack(msg, html) {
  const el = html instanceof HTMLElement ? html : html?.[0];
  const st = msg?.getFlag?.(F, "startStack");
  if (!el || !st) return;
  if (!game.user.isGM) el.querySelectorAll(".ss-gm").forEach(b => b.remove());
  if (waitsBegin(st, game.user.isGM)) {
    el.querySelectorAll('[data-ss="use"]').forEach(b => { b.disabled = true; });
    el.querySelector(".cc-card")?.insertAdjacentHTML("beforeend", `<div class="ss-ft ss-busy">${fa("fa-solid fa-hourglass-half")} ${WAIT_BEGIN}</div>`);
  }
  // v0.0.613 (playtest 24, B3 / B5): no click handler of its own on the "More" fade: twod12.mjs's document-wide one opens every .cc-fade, and a
  // second toggle here closed it again in the same click (More did nothing)
  el.querySelectorAll("[data-ss]").forEach(b => b.addEventListener("click", ev => {
    ev.preventDefault(); ev.stopPropagation();
    const k = b.dataset.ss;
    (k === "use" || k === "card" ? rowAct(msg, k, b.dataset.i) : gmAct(msg, k)).catch(e => console.warn("twod12 | start stack", e));
  }));
  if (game.user.isGM && st.cur === -1) dragRows(msg, el);
}

/** The GM drags the rows (by the grip or the row) to change the order; the new order is saved on drop (v0.0.783: orderstack.mjs dragOrder). */
function dragRows(msg, el) {
  dragOrder(el.querySelector(".ss-stk"), { item: ".ss-it", num: ".ss-num", dragCls: "ss-drag", onDrop: ids => gmAct(msg, "order", { ids }).catch(() => {}) });
}
