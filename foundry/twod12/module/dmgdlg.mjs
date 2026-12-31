// v0.0.764 (Lucas, 2026-12-14, the damage window: foundry/mockups/damage-window/notes.md and his answers): the chat card's Damage button opens a
// window, the roll window's sibling (dmgwindow.mjs draws it; rolldlg.mjs's lines, groups and result box). Pure: the model (what the window shows
// and what the roll gets) and its HTML; no Foundry here, so the tests load it. actions.mjs damageInput builds inp, rollDamage reads dmgChoices().
//
// inp: {
//   name, by: { name, img }, multi (several targets: an "Each target" block a creature),
//   targets: [{ uuid ("" with no target), name, img, tier, crit, head: [{ pool, t, sub }] (the Tier's damage, as the card writes it) }],
//   parts: { uuid: [{ id, kind ("fixed" | "auto"), pool, sub, t ("1d4!+2"), name, src, text, effect (an automatic Effect's name) }] },
//   notes: { uuid: [{ name ("Resistance Fire 3"), t ("−3"), text }] } (Resistance and Weakness; empty when hidden from this user),
//   extras: [{ id, kind ("once" | "steady" | "crit"), key (the once key), name, src, pool, sub, t, per: { uuid: t } (each target's own amount),
//     one (it goes to one target: the line asks which; v0.1.43), cost ("once a round"), ap (AP it costs), warn ("used this round already"), text, on (ticked at first), kinds: [{ pool, sub }] (an open die's types) }],
//   emp: { auto (the roll window had it), free (not used this turn), kinds: [{ pool, sub }], to: [uuid] } | null,
//   subs: [[key, name]] (the damage types a typed line can take)
// }
// state: { off: { effect: true }, x: { id: bool }, emp: { on, to, kind }, critKind, hand: [{ dice, pool, sub, name }], fold: { key: true } }
import { picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { esc, wash } from "./util.mjs";
import { subStyle } from "./chatcards.mjs";
import { EMPOWERED_DIE } from "./roundrules.mjs";

export const EMP_DICE = `1d${EMPOWERED_DIE}!`;
const kindKey = k => `${k?.pool === "M" ? "M" : "B"}|${k?.sub ?? ""}`;
const POOL_NAME = { B: "Vigor", M: "Resolve" };

/** The window's first state: nothing optional ticked but the Critical's extra (free) and an Empowered die the roll window already had. */
export function newDmgState(inp) {
  const x = {};
  for (const e of inp.extras ?? []) x[e.id] = !!e.on;
  const emp = inp.emp ?? null;
  return { off: {}, x, emp: { on: !!(emp?.auto && emp?.free), to: emp?.to?.[0] ?? "", kind: emp?.kinds?.[0] ? kindKey(emp.kinds[0]) : "" }, critKind: 0, hand: [], fold: {} };
}

/* ------------------------------------------------------------------ the dice */
/** Pure: a dice text typed by hand, made plain ("d6" -> "1d6", "2d4! + 1"), or "" when it is not one. */
export function handDice(s) {
  const t = String(s ?? "").trim().replace(/\s+/g, "").toLowerCase();
  if (!t || !/^[+-]?(\d*d\d+!?|\d+)([+-](\d*d\d+!?|\d+))*$/.test(t)) return "";
  return t.replace(/^\+/, "").replace(/(^|[+-])d(\d)/g, "$11d$2").replace(/([+-])/g, " $1 ").trim();
}
/** Pure: the terms of an instance added up: ["1d4!+2", "+2", "1d6", "+ 1d6"] -> "1d4! + 2d6 + 4". Words that are no dice are kept as written. */
export function sumDice(terms = []) {
  const dice = new Map(), words = [];
  let flat = 0;
  for (const raw of terms) {
    const s = String(raw ?? "").replace(/−/g, "-").replace(/\s+/g, "");
    if (!s) continue;
    const re = /([+-]?)(\d*)d(\d+)(!?)|([+-]?)(\d+)/gy;
    let m, used = 0, ok = true;
    const got = [];
    re.lastIndex = 0;
    while (used < s.length) {
      re.lastIndex = used; m = re.exec(s);
      if (!m) { ok = false; break; }
      got.push(m); used = re.lastIndex;
    }
    if (!ok) { words.push(String(raw).replace(/^\+\s*/, "").trim()); continue; }
    for (const g of got) {
      if (g[3]) { const k = `d${g[3]}${g[4]}`, n = (Number(g[2]) || 1) * (g[1] === "-" ? -1 : 1); dice.set(k, (dice.get(k) ?? 0) + n); }
      else flat += (Number(g[6]) || 0) * (g[5] === "-" ? -1 : 1);
    }
  }
  const out = [...dice].filter(([, n]) => n).map(([k, n]) => `${n}${k}`);
  out.push(...words);
  if (flat) out.push(String(Math.abs(flat)));
  let s = out.join(" + ");
  if (flat < 0) s = s.replace(new RegExp(`\\+ ${Math.abs(flat)}$`), `− ${Math.abs(flat)}`);
  return s || "0";
}
const plusOf = t => { const v = String(t ?? "").replace(/^\+\s*/, ""); return /^[−-]/.test(v) ? v : `+${v}`; };

/** A term after the first: "+ 2", "− 1". */
const termOf = t => { const v = String(t ?? "").replace(/^\+\s*/, "").trim(); return /^[−-]/.test(v) ? `− ${v.replace(/^[−-]\s*/, "")}` : `+ ${v}`; };

/* ------------------------------------------------------------------ the model */
const extraOn = (e, st) => !!st.x?.[e.id];
const critKindOf = (inp, st, e) => (e?.kinds?.length ? e.kinds[Math.min(Number(st.critKind) || 0, e.kinds.length - 1)] : null);
const empKindOf = (inp, st) => (inp.emp?.kinds ?? []).find(k => kindKey(k) === st.emp?.kind) ?? inp.emp?.kinds?.[0] ?? { pool: "B", sub: "" };
const empTo = (inp, st) => (inp.multi ? (inp.emp?.to ?? []).includes(st.emp?.to) ? st.emp.to : inp.emp?.to?.[0] ?? "" : inp.targets?.[0]?.uuid ?? "");
/** v0.1.43: an extra for one target only (a rule's oneTarget): the creatures it fits, and the one it goes to: the one picked, else the first. */
const extraFits = e => Object.keys(e.per ?? {}).filter(u => e.per[u]);
const extraTo = (e, st) => { const l = extraFits(e), w = st.to?.[e.id]; return l.includes(w) ? w : l[0] ?? ""; };
/** A once-a-round extra's amount on one target ("" when it deals nothing there). */
const extraAmount = (e, uuid, st) => (e.one && e.per && extraTo(e, st) !== uuid ? "" : e.per && uuid in e.per ? e.per[uuid] ?? "" : e.t ?? "");
/** The "It goes to" buttons: k says whose choice it is (dmgClick). */
const goesTo = (k, uuids, on, ts) => ({ label: "It goes to", k, opts: uuids.map(u => ({ v: u, label: ts.find(x => x.uuid === u)?.name ?? "?", on: u === on })) });
/** The hand lines that are dice (the others are shown with their reason and not rolled). */
export const handLines = st => (st.hand ?? []).map(h => ({ ...h, dice: handDice(h.dice) })).filter(h => h.dice);

/** Every contribution to one target's damage, in order: [{ pool, sub, t, name }] (what the result box adds up). */
export function contributions(inp, st, tg) {
  const u = tg?.uuid ?? "", out = [];
  for (const p of inp.parts?.[u] ?? []) if (p.kind === "fixed" || !st.off?.[p.effect]) out.push({ pool: p.pool, sub: p.sub, t: p.t, name: p.name });
  for (const e of inp.extras ?? []) {
    if (!extraOn(e, st)) continue;
    if (e.kind === "crit") {
      if (!tg?.crit || !e.t) continue;
      const k = critKindOf(inp, st, e);
      out.push({ pool: e.pool || k?.pool || "B", sub: e.sub || k?.sub || "", t: e.t, name: "Critical" });
    } else { const t = extraAmount(e, u, st); if (t) out.push({ pool: e.pool, sub: e.sub, t, name: e.name }); }
  }
  if (inp.emp && st.emp?.on && empTo(inp, st) === u) { const k = empKindOf(inp, st); out.push({ pool: k.pool, sub: k.sub, t: EMP_DICE, name: "Empowered" }); }
  for (const h of handLines(st)) out.push({ pool: h.pool === "M" ? "M" : "B", sub: h.sub ?? "", t: h.dice, name: `${h.name || "Extra damage"}, by hand` });
  return out;
}
/** The result box: one instance a pool and a damage type (and a target with several): [{ who, img, pool, sub, terms: [{ big, small }], total }]. */
export function instances(inp, st) {
  const out = [];
  for (const tg of inp.targets?.length ? inp.targets : [{ uuid: "", name: "" }]) {
    const by = new Map();
    for (const c of contributions(inp, st, tg)) {
      const k = kindKey(c);
      if (!by.has(k)) by.set(k, { who: inp.multi ? tg.name : "", img: inp.multi ? tg.img ?? "" : "", pool: c.pool === "M" ? "M" : "B", sub: c.sub ?? "", list: [] });
      by.get(k).list.push(c);
    }
    for (const g of by.values()) out.push({ who: g.who, img: g.img, pool: g.pool, sub: g.sub, terms: g.list.map((c, i) => ({ big: i ? termOf(c.t) : String(c.t).replace(/^\+\s*/, ""), small: c.name })), total: sumDice(g.list.map(c => c.t)) });
  }
  return out;
}
/** What is spent on Roll damage: the once-a-round and once-an-encounter extras ticked, and the AP paid (none when there is none left). */
export function spends(inp, st) {
  const on = (inp.extras ?? []).filter(e => e.kind !== "crit" && extraOn(e, st));
  return { names: on.map(e => e.name), ap: on.reduce((n, e) => n + (e.warn === "no AP left" ? 0 : Number(e.ap) || 0), 0) };
}
/** What the roll gets (actions.mjs rollDamage's `win`). */
export function dmgChoices(inp, st) {
  const ex = inp.extras ?? [], crit = ex.find(e => e.kind === "crit");
  return {
    off: Object.keys(st.off ?? {}).filter(k => st.off[k]),
    extras: ex.filter(e => e.kind === "once" && extraOn(e, st)).map(e => e.key),
    to: Object.fromEntries(ex.filter(e => e.kind === "once" && e.one && e.per && extraOn(e, st)).map(e => [e.key, extraTo(e, st)])),   // v0.1.43
    steady: ex.some(e => e.kind === "steady" && extraOn(e, st)),
    crit: crit ? { apply: extraOn(crit, st), kind: critKindOf(inp, st, crit) } : null,
    emp: inp.emp ? { on: !!st.emp?.on, to: empTo(inp, st), kind: st.emp?.on ? empKindOf(inp, st) : null } : null,
    hand: handLines(st).map(h => ({ dice: h.dice, pool: h.pool === "M" ? "M" : "B", sub: h.sub ?? "", name: h.name || "Extra damage" }))
  };
}

/** One target's lines: its Tier's parts (fixed grey, an automatic Effect tickable), then Resistance and Weakness as notes. */
function partLines(inp, st, u, first = true) {
  const parts = (inp.parts?.[u] ?? []).map((p, i) => ({ id: p.kind === "auto" ? `auto:${p.effect}` : `fx:${u}:${i}`, act: p.kind === "auto" ? "auto" : "", data: p.effect ?? "",
    state: p.kind === "fixed" ? "fixed" : st.off?.[p.effect] ? "off" : "on", amt: { pool: p.pool, sub: p.sub, t: first && i === 0 ? String(p.t) : plusOf(p.t) }, name: p.name, src: p.src ?? "", text: p.text ?? "" }));
  const notes = (inp.notes?.[u] ?? []).map((n, i) => ({ id: `note:${u}:${i}`, state: "note", amt: { t: n.t }, name: n.name, src: "", text: n.text ?? "" }));
  return [...parts, ...notes];
}
/** The ledger: [{ id, title, desc, add, lines, subs: [{ uuid, name, img, right, lines }], empty }]. */
export function dmgLedger(inp, st) {
  const ts = inp.targets ?? [], out = [];
  if (!inp.multi) {
    const u = ts[0]?.uuid ?? "";
    out.push({ id: "dmg", title: "The damage", desc: "", lines: partLines(inp, st, u), empty: "Nothing on this Tier." });
  } else {
    const subs = ts.map(tg => {
      const lines = partLines(inp, st, tg.uuid);
      for (const e of inp.extras ?? []) if (e.kind === "once" && extraOn(e, st)) { const t = extraAmount(e, tg.uuid, st); if (t) lines.push({ id: `xt:${e.id}:${tg.uuid}`, state: "fixed", amt: { pool: e.pool, sub: e.sub, t: plusOf(t) }, name: e.name, src: "", text: "" }); }
      if (inp.emp && st.emp?.on && empTo(inp, st) === tg.uuid) { const k = empKindOf(inp, st); lines.push({ id: `emp:${tg.uuid}`, state: "fixed", amt: { pool: k.pool, sub: k.sub, t: plusOf(EMP_DICE) }, name: "Empowered", src: "", text: "" }); }
      return { uuid: tg.uuid, name: tg.name, img: tg.img ?? "", right: `Tier ${tg.tier}${tg.crit ? ", Critical" : ""}`, lines };
    });
    out.push({ id: "each", title: "Each target", desc: "", lines: [], subs });
  }
  const lines = [];
  for (const e of inp.extras ?? []) {
    const on = extraOn(e, st), k = e.kind === "crit" ? critKindOf(inp, st, e) : null;
    const pick = e.kind === "crit" && (e.kinds ?? []).length > 1 ? { label: "Its type", k: "critKind", opts: e.kinds.map((x, i) => ({ v: String(i), pool: x.pool, label: subWord(x.sub), on: i === (Number(st.critKind) || 0) })) } : null;
    const t = e.per && inp.multi ? "" : e.t;
    lines.push({ id: e.id, act: "x", data: e.id, state: on ? "on" : "choice", amt: { pool: e.pool || k?.pool || "B", sub: e.sub || k?.sub || "", t: t ? plusOf(t) : "" }, name: e.name, src: e.src ?? "", cost: e.cost ?? "", ap: Number(e.ap) || 0,
      text: [e.per && inp.multi ? Object.entries(e.per).filter(([, v]) => v).map(([u, v]) => `${ts.find(x => x.uuid === u)?.name ?? "?"}: ${v}`).join(", ") : "", e.text ?? ""].filter(Boolean).join(". "), warn: e.warn ?? "", pick: on && e.one && e.per && extraFits(e).length > 1 ? goesTo(`to:${e.id}`, extraFits(e), extraTo(e, st), ts) : pick });
  }
  if (inp.emp && st.emp?.on) {
    const k = empKindOf(inp, st), picks = [];
    if (inp.multi && (inp.emp.to ?? []).length > 1) picks.push(goesTo("empTo", inp.emp.to, empTo(inp, st), ts));
    if ((inp.emp.kinds ?? []).length > 1) picks.push({ label: "It joins", k: "empKind", opts: inp.emp.kinds.map(x => ({ v: kindKey(x), pool: x.pool, label: subWord(x.sub), on: kindKey(x) === kindKey(k) })) });
    lines.push({ id: "emp", act: "emp", data: "", state: "on", amt: { pool: k.pool, sub: k.sub, t: plusOf(EMP_DICE) }, name: "Empowered", src: inp.emp.auto ? "from the roll" : "by hand", text: "", warn: inp.emp.free ? "" : "used this turn already", picks });
  }
  out.push({ id: "extras", title: "Extras", desc: "", add: { emp: !!inp.emp, empOn: !!st.emp?.on }, lines, hand: st.hand ?? [], empty: "" });   // v0.0.802 (Lucas: remove "No extras")
  for (const g of out) g.open = !st.fold?.[`g:${g.id}`];
  return out;
}
const subWord = s => s || "Untyped";

/* ------------------------------------------------------------------ the HTML */
const poolIcon = p => (p === "M" ? '<i class="dti dti-r rd-pr" aria-hidden="true"></i><span class="rd-sr">Resolve</span>' : '<i class="dti dti-v rd-pv" aria-hidden="true"></i><span class="rd-sr">Vigor</span>');
const subB = s => (s ? ` <b class="rd-sub" style="${subStyle(s)}">${esc(s)}</b>` : "");
const amtHtml = a => (a?.t ? `${a.pool ? poolIcon(a.pool) : ""} ${esc(a.t)}${subB(a.sub)}` : "");
const chev = '<svg class="rd-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg>';
const cImg = (img, cls = "rd-cimg") => (img ? picHtml(img, { cls }) : "");
const pickHtml = p => `<span class="dw-pick"><span class="dw-pickl">${esc(p.label)}</span><span class="rd-vers" role="group" aria-label="${esc(p.label)}">${p.opts.map(o => `<button type="button" data-act="pick" data-k="${esc(p.k)}" data-v="${esc(o.v)}" aria-pressed="${!!o.on}">${o.pool ? `${poolIcon(o.pool)} ` : ""}${esc(o.label)}</button>`).join("")}</span></span>`;
export function dwLineHtml(l) {
  const live = !!l.act, tag = live ? "button" : "div";
  const cost = l.cost || l.ap ? `<span class="dw-cost">${l.ap ? `<b>${l.ap} AP</b>${l.cost ? " · " : ""}` : ""}${esc(l.cost ?? "")}</span>` : "";
  const two = [l.warn ? `<span class="dw-warn">${esc(l.warn[0].toUpperCase() + l.warn.slice(1))}.</span>` : "", l.text ? esc(String(l.text).replace(/([^.!?])$/, "$1.")) : ""].filter(Boolean).join(" ");
  const picks = [...(l.pick ? [l.pick] : []), ...(l.picks ?? [])].map(pickHtml).join("");
  return `<div class="rd-line ${l.state}${live ? " live" : ""}${l.warn ? " warned" : ""}"><${tag}${live ? ` type="button" data-act="${l.act}" data-id="${esc(l.data)}" aria-pressed="${l.state === "on"}"` : ""} class="rd-ltog"><span class="rd-box" aria-hidden="true"></span><span class="rd-amt dmg">${amtHtml(l.amt)}</span><span class="rd-l1"><span class="rd-lname">${esc(l.name)}</span>${l.src ? ` <span class="rd-lsrc">${esc(l.src)}</span>` : ""}${cost}</span></${tag}>${two ? `<span class="rd-l2"><span class="rd-l2in">${two}</span></span>` : ""}${picks}</div>`;
}
/** A line typed by hand: its dice, its pool, its type, a name; the cross takes it away. */
const handHtml = (inp, h, i) => {
  const bad = String(h.dice ?? "").trim() && !handDice(h.dice);
  return `<div class="rd-line on dw-hand${bad ? " warned" : ""}"><div class="rd-ltog"><span class="rd-box" aria-hidden="true"></span><span class="rd-amt dmg"><input type="text" data-hand="dice" data-i="${i}" value="${esc(h.dice ?? "")}" placeholder="1d6" aria-label="Dice"></span><span class="rd-l1"><span class="rd-vers" role="group" aria-label="Pool">${["B", "M"].map(p => `<button type="button" data-act="hpool" data-i="${i}" data-v="${p}" aria-pressed="${(h.pool === "M" ? "M" : "B") === p}">${poolIcon(p)} ${POOL_NAME[p]}</button>`).join("")}</span><select data-hand="sub" data-i="${i}" aria-label="Damage type">${(inp.subs ?? []).map(([k, n]) => `<option value="${esc(k)}"${k === (h.sub ?? "") ? " selected" : ""}>${esc(n)}</option>`).join("")}</select><input type="text" class="dw-name" data-hand="name" data-i="${i}" value="${esc(h.name ?? "")}" placeholder="Its name" aria-label="Its name on the card"><button type="button" class="dw-x" data-act="rmhand" data-i="${i}" aria-label="Remove"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></span></div>${bad ? '<span class="rd-l2"><span class="rd-l2in"><span class="dw-warn">Not dice (1d6, 2d4!, 1d8 + 2): not rolled.</span></span></span>' : ""}</div>`;
};
const star = '<svg class="rd-pip rd-sym" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1l1.6 4.4L13 7l-4.4 1.6L7 13l-1.6-4.4L1 7l4.4-1.6z" fill="currentColor"/></svg>';
const addRowHtml = a => `<div class="rd-addrow" role="group" aria-label="Add by hand">${a.emp ? `<button type="button" class="rd-qb" data-act="emp" aria-pressed="${!!a.empOn}">${star}Empowered</button>` : ""}<button type="button" class="rd-qb dw-add" data-act="addhand">+ Extra damage</button></div>`;
const headHtml = inp => {
  const tier = tg => `<div class="rdc-l rdc-tier t${tg.tier}${tg.crit ? " crit" : ""}"><b>${tg.crit ? "Critical" : `Tier ${tg.tier}`}</b><span>${tg.name ? `${cImg(tg.img)}<span class="dw-tn">${esc(tg.name)}</span>` : ""}${(tg.head ?? []).map(p => `<span class="rdc-pv ${p.pool === "M" ? "r" : "v"}">${poolIcon(p.pool)} ${esc(p.t)}${subB(p.sub)}</span>`).join(' <span class="rd-psep">+</span> ')}</span></div>`;
  return `<div class="rd-card"><div class="rdc-head"><h1 class="rd-name">${esc(inp.name)}</h1><span class="rdc-cost">${cImg(inp.by?.img, "dw-by")}${esc(inp.by?.name ?? "")}</span></div><div class="rdc-tiers">${(inp.targets ?? []).filter(t => t.tier).map(tier).join("")}</div></div>`;
};
export function resultBoxHtml(inp, st) {
  const list = instances(inp, st);
  if (!list.length) return '<div class="rd-res"><div class="rd-rline"><div class="rd-who">No damage to roll.</div></div></div>';
  const term = t => `<span class="rd-term"><b>${esc(t.big)}</b>${t.small ? `<small>${esc(t.small)}</small>` : ""}</span>`;
  return `<div class="rd-res">${list.map(x => `<div class="rd-rline${wash(x.pool === "M" ? "resolve" : "vigor")}"><div class="rd-who">${x.who ? `${cImg(x.img)}${esc(x.who)} <span class="dw-wsep">·</span> ` : ""}<span class="dw-inst ${x.pool === "M" ? "r" : "v"}">${poolIcon(x.pool)} ${POOL_NAME[x.pool]}</span> <span class="dw-wsub">${esc(subName(inp, x.sub))}</span></div><div class="rd-sum">${x.terms.map(term).join("")}<span class="rd-term tot"><b>= ${esc(x.total)}${subB(x.sub)}</b></span></div></div>`).join("")}</div>`;
}
const subName = (inp, s) => (inp.subs ?? []).find(([k]) => k === s)?.[1] ?? (s || "Untyped");
/** The footer's words: what Roll damage spends. */
export function spendText(inp, st) {
  const s = spends(inp, st);
  if (!s.names.length) return "";
  const n = s.names.map(x => `<b>${esc(x)}</b>`), list = n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n.at(-1)}` : n[0];
  return `Uses ${list}${s.ap ? ` · pays <b>${s.ap} AP</b>` : ""}`;
}
export const hasBadHand = st => (st.hand ?? []).some(h => String(h.dice ?? "").trim() && !handDice(h.dice));
export const canRollDmg = (inp, st) => instances(inp, st).length > 0 && !hasBadHand(st);
export function goLabel(inp, st) { const ap = spends(inp, st).ap; return `Roll damage${ap ? ` · ${ap} AP` : ""}`; }
export function dmgHtml(inp, st) {
  const groups = dmgLedger(inp, st).map(g => {
    const head = `<button type="button" class="rd-gh" data-act="grp" data-key="g:${g.id}" aria-expanded="${g.open}">${chev}<b>${esc(g.title)}</b><span class="rd-gd">${esc(g.desc ?? "")}</span></button>`;
    if (!g.open) return `<div class="rd-grp">${head}</div>`;
    const subs = (g.subs ?? []).map(s => `<div class="rd-gsub open"><div class="rd-gsubh">${cImg(s.img)}<b>${esc(s.name)}</b><span class="rd-gsd">${esc(s.right)}</span></div>${s.lines.map(dwLineHtml).join("")}</div>`).join("");
    const hand = (g.hand ?? []).map((h, i) => handHtml(inp, h, i)).join("");
    const body = `${g.add ? addRowHtml(g.add) : ""}${g.lines.map(dwLineHtml).join("")}${hand}${subs}${!g.lines.length && !subs && !hand && g.empty ? `<div class="rd-lnone">${esc(g.empty)}</div>` : ""}`;
    return `<div class="rd-grp open">${head}${body}</div>`;
  }).join("");
  const bar = `<footer class="rd-bar"><span class="rd-foot-live" role="status">${spendText(inp, st)}</span><span class="rd-bar-act"><button type="button" class="rd-go" data-act="roll"${canRollDmg(inp, st) ? "" : " disabled"}>${esc(goLabel(inp, st))}</button></span></footer>`;
  return `<div class="rd-body rd-cardbody">${headHtml(inp)}<section class="rd-roll rd-ledger">${groups}</section>${resultBoxHtml(inp, st)}</div>${bar}`;
}

/* ------------------------------------------------------------------ the clicks (the window calls these; pure on the state) */
export function dmgClick(inp, st, act, d = {}) {
  if (act === "grp") st.fold[d.key] = !st.fold[d.key];
  else if (act === "auto") st.off[d.id] = !st.off[d.id];
  else if (act === "x") st.x[d.id] = !st.x[d.id];
  else if (act === "emp") st.emp.on = !st.emp.on;
  else if (act === "addhand") st.hand.push({ dice: "", pool: "B", sub: inp.subs?.[0]?.[0] ?? "", name: "" });
  else if (act === "rmhand") st.hand.splice(Number(d.i) || 0, 1);
  else if (act === "hpool") { const h = st.hand[Number(d.i)]; if (h) h.pool = d.v === "M" ? "M" : "B"; }
  else if (act === "pick" && d.k === "critKind") st.critKind = Number(d.v) || 0;
  else if (act === "pick" && String(d.k).startsWith("to:")) (st.to ??= {})[d.k.slice(3)] = d.v;
  else if (act === "pick" && d.k === "empTo") st.emp.to = d.v;
  else if (act === "pick" && d.k === "empKind") st.emp.kind = d.v;
  return st;
}
export function dmgField(st, field, i, value) { const h = st.hand[Number(i)]; if (h && ["dice", "name", "sub"].includes(field)) h[field] = String(value ?? ""); return st; }
