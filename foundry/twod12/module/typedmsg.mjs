// v0.0.916 (Lucas, 2026-12-22, on the mockup foundry/mockups/typed-chat-cards: "Build C and 1"): a message typed in chat that holds chips (@Condition,
// @Save, @Damage...) is drawn as a card of the system: its text as typed, the chips in it, a first line alone as the title band, and a foot that lists
// each chip used and who it went to. A typed message with no chip stays Foundry's own. The message's text is never rewritten: only its drawing.
import { esc } from "./util.mjs";
import { cardHead, cardVars } from "./config.mjs";
import { SYS_COLOR } from "./sysmsg.mjs";

const F = "twod12", CHIP = "a[data-twod12-inline]";

/** Pure: is a first line alone a title? Short, no chip in it, and not a sentence (it doesn't end as one). */
export const isTitleLine = (text, hasChip = false) => { const t = String(text ?? "").trim(); return !hasChip && !!t && t.length <= 48 && !/[.,;:!?\u2026]$/.test(t); };

/** Pure: the record of the used chips ({ [key]: { label, names, none } }) with one more use: names add up (each once); "no target" only until it is used. */
export function noteUse(used, key, { label = "", names = [], none = false } = {}) {
  const old = used?.[key] ?? { label, names: [], none: false }, all = [...new Set([...(old.names ?? []), ...names.filter(Boolean)])];
  if (!all.length && !none) return used ?? {};
  return { ...(used ?? {}), [key]: { label: label || old.label, names: all, none: !all.length } };
}
/** Pure: the foot's rows, in the order of the chips. */
export function footHtml(used) {
  const rows = Object.entries(used ?? {}).filter(([, u]) => u?.names?.length || u?.none).sort(([a], [b]) => Number(a) - Number(b));
  return rows.length ? `<div class="tm-foot">${rows.map(([, u]) => `<div class="tm-row${u.names?.length ? "" : " none"}"><span class="k">${esc(u.label)}</span><span class="v">${u.names?.length ? u.names.map(n => `<b>${esc(n)}</b>`).join(", ") : "no target"}</span></div>`).join("")}</div>` : "";
}

/** The nodes of the first line, when it stands alone (a block of its own, or what comes before the first <br>) and something follows it; else null. */
function firstLine(box) {
  const nodes = [...box.childNodes].filter(n => n.nodeType !== 8 && (n.nodeType !== 3 || n.textContent.trim()));
  const block = n => n?.nodeType === 1 && /^(P|DIV|H[1-6])$/.test(n.tagName);
  if (nodes.length === 1 && block(nodes[0])) return firstLine(nodes[0]);
  if (block(nodes[0])) {
    const br = !/^H/.test(nodes[0].tagName) ? firstLine(nodes[0]) : null;
    return br ?? (nodes.length > 1 ? { nodes: [nodes[0]], heading: /^H/.test(nodes[0].tagName) } : null);
  }
  const i = nodes.findIndex(n => n.nodeName === "BR");
  return i > 0 && i < nodes.length - 1 ? { nodes: nodes.slice(0, i), after: nodes[i] } : null;
}

/** v0.0.918 (Lucas: "i dont think it worked"): the card that Create Button sends (builder.mjs buttonCard) is drawn the same; it keeps its own title. */
const sentCard = box => { const c = box?.querySelector(":scope > .twod12.chat.btnmsg"); return c?.querySelector(CHIP) ? c : null; };
/** Is this a typed message with chips? One of the system's own cards or lines, or a roll's box, is not. */
const isTyped = box => !!box?.querySelector(CHIP) && !box.querySelector(".twod12.chat, .dice-roll, .cc-card");

/** renderChatMessageHTML: the card around a typed message's text (only its drawing), for each viewer, from the message's flag typedUsed. */
export function drawTyped(msg, html) {
  const box = (html?.[0] ?? html)?.querySelector?.(".message-content");
  const sent = sentCard(box);
  if (!sent && !isTyped(box)) return false;
  const used = msg?.getFlag?.(F, "typedUsed") ?? {}, doc = box.ownerDocument;
  let title = "";
  const line = sent ? null : firstLine(box);
  if (line) {
    const text = line.nodes.map(n => n.textContent).join("").trim(), chip = line.nodes.some(n => n.nodeType === 1 && (n.matches(CHIP) || n.querySelector(CHIP)));
    if (line.heading ? text && !chip : isTitleLine(text, chip)) { title = text; for (const n of [...line.nodes, line.after]) n?.remove(); }
  }
  const card = sent ?? doc.createElement("div");
  if (sent) {
    const lead = sent.querySelector(".sm-lead");
    sent.classList.add("typedmsg");
    lead.className = "tm-text";
    lead.insertAdjacentHTML("afterend", footHtml(used));
  } else {
    card.className = "twod12 chat action sysmsg typedmsg";
    card.style.cssText = cardVars(SYS_COLOR);
    card.innerHTML = `${title ? cardHead(title, "", "") : ""}<div class="tm-text"></div>${footHtml(used)}`;
    card.querySelector(".tm-text").append(...box.childNodes);
  }
  // a Save's second half (its Save card) is the same chip: one key, one row
  let key = -1;
  for (const a of card.querySelectorAll(CHIP)) {
    const second = a.classList.contains("chatbtn") && !!a.closest(".twod12-inline-group");
    if (!second) key++;
    a.dataset.typed = String(Math.max(0, key));
    const u = used[a.dataset.typed];
    if (!u || second) continue;
    a.classList.add(u.names?.length ? "used" : "none");
    const i = u.names?.length ? a.querySelector(":scope > i, :scope > img, :scope > svg") : null;
    if (i) { const t = doc.createElement("i"); t.className = "fa-solid fa-check"; i.replaceWith(t); }
  }
  if (!sent) box.replaceChildren(card);
  return true;
}

/** The label a chip's row has: its words, without the icon. */
export const labelOf = a => { const g = a.closest(".twod12-inline-group")?.querySelector(CHIP) ?? a; return (g.querySelector(".ti-name")?.textContent ?? g.textContent ?? "").trim(); };
/** Who a chip went to, told by its handler (inline.mjs wentTo): put in the click's ctx; {} for a chip outside a typed message. */
export const typedCtx = a => (a?.dataset?.typed === undefined ? {} : { went: { names: [], none: false } });
/** After the click: what the handler told goes on the message (nothing when its window was closed). */
export async function typedDone(a, msg, ctx) {
  const w = ctx?.went;
  if (!w || !msg || (!w.names.length && !w.none)) return;
  await saveUse(msg, a.dataset.typed, { label: labelOf(a), names: w.names, none: w.none });
}
/** Pure: "Tobin (level 1)" is Tobin; a token's number stays ("Orc Warrior (2)"). */
export const plainName = n => String(n ?? "").replace(/\s*\((?!\d+\))[^()]*\)\s*$/, "").trim() || String(n ?? "");
let queue = Promise.resolve();
/** The use written on the message by its author or the GM; anyone else asks the GM (socket typedUse). One at a time: two clicks don't lose one. */
export function saveUse(msg, key, use) {
  use = { ...use, names: (use.names ?? []).map(n => plainName(n)) };
  if (!msg?.canUserModify?.(game.user, "update")) { if (game.users?.activeGM) game.socket.emit("system.twod12", { type: "typedUse", messageId: msg?.id ?? "", key: String(key), use }); return Promise.resolve(); }
  queue = queue.then(async () => {
    const old = msg.getFlag(F, "typedUsed") ?? {}, next = noteUse(old, String(key), use);
    if (JSON.stringify(next) !== JSON.stringify(old)) await msg.setFlag(F, "typedUsed", next);
  }).catch(e => console.warn("twod12 | a chip's use", e));
  return queue;
}
/** The GM's client writes another user's use (damage.mjs registerSocket). */
export const onTypedUse = data => { const m = game.messages?.get(data.messageId); return m && data.use ? saveUse(m, String(data.key), { label: String(data.use.label ?? ""), names: [data.use.names ?? []].flat().map(String), none: !!data.use.none }) : null; };
