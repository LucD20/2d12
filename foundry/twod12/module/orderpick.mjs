// v0.0.842 (Lucas, checklist on v0.0.835: "Moving a creature with forced movement should ask the order"): the order of several creatures, asked
// before they are resolved one at a time. It is [Chain]'s order list (chainrun.mjs, chatcards.mjs chainRowHtml: drag a row, the arrows, remove)
// in a pick window (pickwindow.mjs): the same pure stack (orderstack.mjs moveRow, setOrder, dragOrder), the same row. Nothing is stored: the
// answer is the order, and the caller resolves it. First user: Forced Movement against several creatures (forcedmove.mjs pushFlow).
import { picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { moveRow, setOrder, dragOrder } from "./orderstack.mjs";
import { esc } from "./util.mjs";

/* ---------------------------------------------------------------- pure */

/** The stack of an order not begun yet (orderstack.mjs): rows [{ name, img, note }] in the order given. */
export const newOrder = rows => ({ cur: -1, order: (rows ?? []).map((r, i) => i), rows: (rows ?? []).map((r, i) => ({ i, name: r?.name ?? "?", img: r?.img ?? "", note: r?.note ?? "" })) });
/** A row leaves the order (the rows after it close up). */
export const dropRow = (st, i) => ({ ...st, order: st.order.filter(x => x !== Number(i)) });
/** A click on a row's button ("up:2", "down:2", "rm:2"): the stack after it. */
export function orderAct(st, act) {
  const [what, i] = String(act ?? "").split(":");
  if (what === "up" || what === "down") return moveRow(st, Number(i), what === "up" ? -1 : 1);
  if (what === "rm") return dropRow(st, Number(i));
  return st;
}
/** The rows in their order. */
export const orderedRows = st => { const by = new Map(st.rows.map(r => [r.i, r])); return st.order.map(i => by.get(i)).filter(Boolean); };
const fai = c => `<i class="fa-solid ${c}" aria-hidden="true"></i>`;
/** The list's HTML: one row a creature (grip, place, picture, name, its note, earlier, later, remove). verb: what removing means ("Don't move"). */
export function orderListHtml(st, { verb = "Remove" } = {}) {
  const rows = orderedRows(st), n = rows.length;
  const btn = (icon, label, act, cls, off) => `<button type="button" class="pw-ord-btn ${cls}" data-pwact="ord:${act}" aria-label="${esc(label)}"${off ? " disabled" : ""}>${fai(icon)}</button>`;
  const row = (r, k) => `<div class="pw-ord-it" data-i="${r.i}"><span class="pw-ord-grip" aria-label="Drag ${esc(r.name)} to change the order">${fai("fa-grip-vertical")}</span><span class="pw-ord-num">${k + 1}</span>`
    + `<span class="pw-ord-av">${r.img ? picHtml(r.img, { framed: true }) : ""}</span><span class="pw-ord-name">${esc(r.name)}</span>${r.note ? `<span class="pw-ord-note">${esc(r.note)}</span>` : ""}`
    + `<span class="pw-ord-ctl">${btn("fa-chevron-up", `Move ${r.name} earlier`, `up:${r.i}`, "mv", k === 0)}${btn("fa-chevron-down", `Move ${r.name} later`, `down:${r.i}`, "mv", k === n - 1)}${btn("fa-xmark", `${verb} ${r.name}`, `rm:${r.i}`, "rm", false)}</span></div>`;
  return `<div class="pw-ord">${rows.map(row).join("")}</div>`;
}

/* ---------------------------------------------------------------- Foundry: the window */

/**
 * Ask the order. o: { title, name, sub, icon, text, rows: [{ name, img, note }], confirm ("Begin"), verb, count(n) → the footer's words }.
 * Resolves the rows' indexes in the order chosen (a removed row is left out; [] when all were removed), or null (Cancel or closed).
 */
export async function askOrder(o = {}) {
  let st = newOrder(o.rows);
  const { pickWith } = await import("./pickwindow.mjs");
  return pickWith({
    title: o.title ?? o.name ?? "The order", compact: true, width: 440,
    model: () => ({ name: o.name ?? "The order", sub: o.sub ?? "", icon: o.icon ?? "fa-list-ol", sections: [{ title: "", sub: o.text ?? "", html: orderListHtml(st, { verb: o.verb ?? "Remove" }) }],
      message: o.count ? o.count(st.order.length) : `${st.order.length}, top first`, confirm: o.confirm ?? "Begin" }),
    action: act => { if (!String(act).startsWith("ord:")) return false; st = orderAct(st, String(act).slice(4)); return true; },
    // after each draw: the rows can be dragged (the stack takes the new order; the arrows' ends are set again without a redraw, the drag's row is live)
    live: (field, value, el) => {
      if (field) return;
      const box = el?.querySelector?.(".pw-ord");
      if (!box || box.dataset.bound) return;
      box.dataset.bound = "1";
      dragOrder(box, { item: ".pw-ord-it", num: ".pw-ord-num", dragCls: "drag", onDrop: ids => {
        st = setOrder(st, ids);
        const its = [...box.querySelectorAll(".pw-ord-it")];
        its.forEach((s, k) => { const mv = s.querySelectorAll(".pw-ord-btn.mv"); if (mv[0]) mv[0].disabled = k === 0; if (mv[1]) mv[1].disabled = k === its.length - 1; });
      } });
    },
    result: () => [...st.order]
  });
}
