// v0.0.992 (Lucas, 2026-12-25: "Mockup a new 'apply effect' window [...] better, faster and more intuitive"; his pick, design C of
// foundry/mockups/apply-condition: "it disappears if you click anywhere else"): a click on a condition in the Token HUD puts it on at once with its
// defaults, and a strip beside the token corrects it: each button changes the condition that is on; Undo takes it off. A condition with a source
// (Daunted, Provoked, Grabbed) asks the source first, one that takes AP at once (Dazed) its value, a chosen one already on (Staggered) what it names.
// The state is always read from the Effect itself (stateOf), so the strip never says what is not on the creature.
import { condChoices, condShort, overOf } from "./conditions.mjs";
import { needsOrigin, hasBleed } from "./condrules.mjs";
import { itemRules } from "./rulequery.mjs";
import { chosenBlock, chosenOptions, normRule, hoverCardText } from "./fxrules.mjs";
import { esc, firstName } from "./util.mjs";
import { tokenPic, picHtml } from "./tokenpic.mjs";
import { tokenNameShown } from "./sitnames.mjs";
import { markTokens, onMap } from "./mappick.mjs";
import { hudTopAt } from "./hudtop.mjs";
const F = "twod12";

/* ------------------------------------------------------------------ pure */
/** Pure: what a condition must be told before it goes on: "origin" (its source), "value" (it takes AP at once, a correction would come too late),
 *  "x" (a chosen one already on: which other), or "" (it goes on at once). */
export function askedFirst(sys, { add = false } = {}) {
  if (needsOrigin(sys)) return "origin";
  const rs = itemRules(sys, "effect");
  if (sys?.hasValue && rs.some(r => r.ruleType === "actionPoints" && r.how === "losesNow")) return "value";
  return add && condChoices(sys).chosen ? "x" : "";
}
/** Pure: a condition's state when it is put on with no choice made. */
export const freshState = (sys, o = {}) => { const ch = condChoices(sys); return { value: 1, valued: ch.valued && !ch.optional, dur: ch.dur, rounds: ch.rounds, x: "reactions", origin: "", ...o }; };
const UNTIL = { endOfTurn: "eot", endOfEncounter: "encounter", fading: "fading", rounds: "rounds", sleep: "sleep" };
/** Pure: the state of an applied one, from its flags. */
export function stateOf(fx) {
  const g = k => fx?.getFlag?.(F, k), v = Number(g("value")), until = g("duration")?.until ?? "", label = g("chosenLabel");
  return { value: Math.max(1, v || 1), valued: g("value") != null, dur: until ? UNTIL[until] ?? "" : "own", rounds: Math.max(1, Number(g("remaining")) || 1),
    x: chosenOptions().find(([, l]) => l === label)?.[0] ?? "reactions", origin: String(fx?.origin ?? "") };
}
/** Pure: a rule with the value worked in ("1 Bane times its value" at 2: "2 Banes"). */
export function atValue(rIn, v) {
  const r = JSON.parse(JSON.stringify(rIn)), n = Math.max(1, Number(v) || 1);
  if (r.boonsAndBanes?.timesValue) { const b = r.boonsAndBanes; b.boons = (b.boons ?? 0) * n; b.banes = (b.banes ?? 0) * n; delete b.timesValue; }
  if (r.timesValue && Number.isFinite(Number(r.amount))) { r.amount = Number(r.amount) * n; delete r.timesValue; }
  return r;
}
const onSpeed = r => r.ruleType === "stats" && r.stat === "speed", offers = r => r.ruleType === "grants" && r.actionAs === "offer";
/** Pure: what it does as it is now, in the system's own words, from its rules (so an edited condition says what it does too). speed: the creature's
 *  Speed now, said in the place of a rule on Speed; what the Situational tab offers (Stand) shows there. */
export function condDoes(sys, st, originName = "its source", speed = null) {
  const valued = !!(sys?.hasValue && st.valued), about = t => t === "cause:valued" ? true : t?.not === "cause:valued" ? false : null;
  const all = chosenBlock(itemRules(sys, "effect"), st.x).rules.map(normRule), said = speed != null && all.some(onSpeed);
  const rules = all.filter(r => !offers(r) && !(said && onSpeed(r)))
    .filter(r => (r.when ?? []).every(t => about(t) === null || about(t) === valued))
    .map(r => atValue({ ...r, when: (r.when ?? []).filter(t => about(t) === null) }, st.value));
  return [said ? `Its Speed is ${speed} now.` : "", hoverCardText(rules, {}, { originName, host: "effect" }).replace(/\s*Lasts until removed\.$/, "")].filter(Boolean).join(" ");
}
const btn = (f, v, label, o = {}) => `<button type="button" class="ac-b" data-f="${f}" data-v="${esc(v)}"${o.on === undefined ? "" : ` aria-pressed="${!!o.on}"`}${o.off ? " disabled" : ""}${o.aria ? ` aria-label="${esc(o.aria)}"` : ""}>${label}</button>`;
export const acRow = (key, label, inner, cls = "") => `<div class="ac-row${cls}" data-row="${key}"><span class="ac-l">${esc(label)}</span><div class="ac-opts">${inner}</div></div>`;
export const acBtn = btn;
const nums = (f, open, now, on, word) => Array.from({ length: open || now > 5 ? Math.max(10, now) : 5 }, (_, i) => btn(f, i + 1, i + 1, { on: on && now === i + 1, aria: word(i + 1) })).join("")
  + (open || now > 5 ? "" : `<button type="button" class="ac-b" data-more="${f}" aria-label="${f === "value" ? "Values" : "Rounds"} 6 to 10">6+</button>`);
const FIRST_X = ["reactions", "round", "encounter", "spell"];
/** Pure: a creature's button: its picture, its number (the same on its token while it is asked) and its name where this user may see it. */
export const whoBtn = (c, on, num = true) => btn("origin", c.id, `${picHtml(c.img)}${num || c.hideName ? `<b class="n">${esc(c.num)}</b>` : ""}${c.hideName ? "" : ` ${esc(c.name)}`}`, { on, aria: c.hideName ? `Creature ${c.num}` : c.name });
/**
 * Pure: the strip. m: { name, sys, st, who (the creature), ask ("" once it is on), edit (opened again: Remove and Close), creatures: [{ id, uuid, name,
 * img, num, hideName }], more: { value, rounds, x }, speed (its Speed now, a condition that changes it) }.
 */
export function stripHtml(m) {
  const { sys, st, ask = "", more = {} } = m, ch = condChoices(sys), rows = [];
  const cs = m.creatures ?? [], src = cs.find(c => c.uuid === st.origin), srcName = src ? (src.hideName ? `creature ${src.num}` : src.name) : "its source";
  const values = () => acRow("value", "Value", (ch.optional ? btn("value", 0, "None", { on: !st.valued }) : "") + nums("value", more.value, st.value, !ask && st.valued, n => `Value ${n}`));
  const names = () => { const all = chosenOptions(), open = more.x; return acRow("x", "Names", all.filter(([k]) => open || FIRST_X.includes(k) || (!ask && k === st.x)).map(([k, l]) => btn("x", k, esc(l), { on: !ask && st.x === k })).join("") + (open ? "" : '<button type="button" class="ac-b" data-more="x">Other trait</button>')); };
  const origins = () => acRow("origin", "By", cs.map(c => whoBtn(c, !ask && c.uuid === st.origin, !!ask)).join(""), ask ? " need" : "");
  if (ask) {
    const q = { origin: "by whom?", value: "how much?", x: "what else?" }[ask], does = ask === "value" ? "It takes effect at once." : "";
    return `<p class="ac-head">${esc(`${m.name}: ${q}`)}</p>${{ origin: origins, value: values, x: names }[ask]()}${does ? `<p class="ac-fx">${does}</p>` : ""}`;
  }
  if (ch.valued) rows.push(values());
  if (ch.chosen) rows.push(names());
  if (needsOrigin(sys)) rows.push(origins());
  const d = (k, l, off) => btn("dur", k, esc(l), { on: st.dur === k, off });
  rows.push(acRow("dur", "Lasts", d("own", ch.own || "until removed") + d("eot", "EoT") + d("encounter", "EoE") + (ch.valued ? d("fading", "Fading", !st.valued) : "")));
  rows.push(acRow("rounds", "Rounds", nums("rounds", more.rounds, st.dur === "rounds" ? st.rounds : 1, st.dur === "rounds", n => `${n} round${n === 1 ? "" : "s"}`)));
  const foot = m.edit ? '<button type="button" class="ac-b" data-act="remove">Remove</button><button type="button" class="ac-b" data-act="close">Close</button>' : '<button type="button" class="ac-b" data-act="undo">Undo</button>';
  return `<p class="ac-head">${esc(`${condShort(m.name, st, ch)} is on ${m.who}`)}</p>${rows.join("")}<p class="ac-fx">${esc(condDoes(sys, st, srcName, m.speed))}</p><div class="ac-foot">${foot}</div>`;
}
/** Pure: the state after a button. */
export function stateAfter(st, f, v) {
  const n = { ...st };
  if (f === "value") { if (Number(v) === 0) { n.valued = false; if (n.dur === "fading") n.dur = "own"; } else { n.valued = true; n.value = Number(v); } } else if (f === "rounds") { n.dur = "rounds"; n.rounds = Number(v); } else n[f] = v;
  return n;
}
/** Pure: the strip's place. token, pal (the open palette, or null): client rects; the strip stands on the token's side away from the palette, else past
 *  the palette, else inside the window. w, h: its size; W: the window's width; bottom: the lowest it may reach (the HUD's top). */
export function stripPlace({ token, pal = null, w, h, W, bottom, gap = 10, pad = 8 }) {
  const right = pal ? pal.left + pal.right < token.left + token.right : true, both = { left: Math.min(token.left, pal?.left ?? token.left), right: Math.max(token.right, pal?.right ?? token.right) };
  const tries = right ? [token.right + gap, both.left - gap - w, both.right + gap] : [token.left - gap - w, both.right + gap, both.left - gap - w];
  const x = tries.find(l => l >= pad && l + w <= W - pad) ?? Math.max(pad, Math.min(W - pad - w, tries[0]));
  return { left: Math.round(x), top: Math.round(Math.max(pad, Math.min(bottom - pad - h, token.top))) };
}

/* ------------------------------------------------------------------ the strip on the screen */
let open = null;
/** Close the strip (its question unanswered: null). */
export function closeStrip() { const o = open; if (!o) return; open = null; o.end(); }
const tokOf = actor => actor?.token?.object ?? globalThis.canvas?.hud?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;
const rectOf = el => { const r = el?.getBoundingClientRect?.(); return r && r.width > 0 && r.height > 0 ? r : null; };
/** The token on screen with the Token HUD's buttons beside it. */
function tokenRect(tok) {
  const z = canvas.stage?.scale?.x || 1, p = canvas.clientCoordinatesFromCanvas({ x: tok.document.x, y: tok.document.y });
  const r = { left: p.x, top: p.y, right: p.x + (tok.w ?? 100) * z, bottom: p.y + (tok.h ?? 100) * z };
  if (globalThis.canvas?.hud?.token?.object === tok) for (const c of document.querySelectorAll("#token-hud .col")) { const q = rectOf(c); if (q && q.width < 200) { r.left = Math.min(r.left, q.left); r.right = Math.max(r.right, q.right); } }
  return r;
}
/** The other creatures on the map, the nearest first, numbered. */
function creaturesFor(actor) {
  const me = tokOf(actor), far = t => (me ? Math.hypot(t.center.x - me.center.x, t.center.y - me.center.y) : 0);
  return (globalThis.canvas?.tokens?.placeables ?? []).filter(t => t.actor && t.actor.uuid !== actor.uuid && t.visible !== false).sort((a, b) => far(a) - far(b))
    .map((t, i) => ({ id: t.id, uuid: t.actor.uuid, name: t.document?.name ?? t.name, img: tokenPic(t) || t.actor.img, num: i + 1, hideName: !tokenNameShown(t), tok: t }));
}
/** Show a strip. o: { actor, html(), click(f, v), act(name), marks: the creatures to mark, or null, on(id): "hot" for one that is chosen, pick(id),
 *  asking, end(), label, over: a client rect to stand above (a HUD line), else beside the creature's token } -> { draw(), mark(creatures) } */
export function showStrip(o) {
  closeStrip();
  const tok = tokOf(o.actor), el = document.createElement("div");
  el.className = "twod12 twod12-ac ac-after"; el.setAttribute("role", "group"); el.setAttribute("aria-label", o.label ?? "Condition");
  document.body.append(el);
  let marks = null, hot = "";
  const place = () => {
    try {
      if (o.over) { const r = el.getBoundingClientRect(); el.style.left = `${Math.round(Math.max(8, Math.min(o.over.left, window.innerWidth - r.width - 8)))}px`; el.style.top = `${Math.round(Math.max(8, o.over.top - r.height - 4))}px`; return; }
      const r = el.getBoundingClientRect(), hud = rectOf(document.querySelector(".twod12-hud:not([hidden])"));
      const at = left => stripPlace({ token: tokenRect(tok), pal: rectOf(document.querySelector("#token-hud .twod12-statuspal.active")), w: r.width, h: r.height, W: window.innerWidth, bottom: left == null ? window.innerHeight : hudTopAt(hud, left, left + r.width) ?? window.innerHeight });
      const p = at(at(null).left); el.style.left = `${p.left}px`; el.style.top = `${p.top}px`;
    } catch (e) { el.style.left = "50%"; el.style.top = "30%"; }
  };
  const draw = () => { const f = document.activeElement?.closest?.(".ac-after") ? document.activeElement.dataset : null; el.innerHTML = o.html(); place(); if (f?.f) el.querySelector(`[data-f="${f.f}"][data-v="${CSS.escape(f.v)}"]`)?.focus({ preventScroll: true }); };
  const down = ev => {
    if (el.contains(ev.target)) return;
    const hit = marks?.hitAt(ev);
    if (hit && ev.button === 0) { ev.preventDefault(); ev.stopImmediatePropagation(); return o.pick(hit); }
    if (o.asking && ev.button !== 0 && onMap(ev)) return;   // the map can be moved to find the source
    closeStrip();
  };
  const move = ev => { if (!marks) return; const h = marks.hitAt(ev) ?? ev.target.closest?.(".ac-after [data-f=\"origin\"]")?.dataset.v ?? ""; if (h !== hot) { hot = h; marks.redraw(); for (const b of el.querySelectorAll('[data-f="origin"]')) b.classList.toggle("hover", b.dataset.v === hot); } };
  const key = ev => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); closeStrip(); } };
  el.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b || b.disabled) return;
    if (b.dataset.more) { o.more(b.dataset.more); return draw(); }
    if (b.dataset.act) return o.act?.(b.dataset.act);
    if (b.dataset.f) o.click(b.dataset.f, b.dataset.v);
  });
  el.addEventListener("contextmenu", ev => ev.preventDefault());
  document.addEventListener("pointerdown", down, true); document.addEventListener("pointermove", move, true); window.addEventListener("keydown", key, true);
  const pan = Hooks.on("canvasPan", place), gone = Hooks.on("canvasTearDown", closeStrip);
  const mark = list => { marks?.close(); marks = list?.length ? markTokens(list, id => (id === hot || o.on?.(id) === "hot" ? "hot" : "")) : null; };
  open = { draw, mark, end: () => {
    document.removeEventListener("pointerdown", down, true); document.removeEventListener("pointermove", move, true); window.removeEventListener("keydown", key, true);
    Hooks.off("canvasPan", pan); Hooks.off("canvasTearDown", gone); marks?.close(); el.remove(); o.end?.();
  } };
  draw();
  mark(o.marks);
  return open;
}
const onScreen = actor => typeof document !== "undefined" && !!document.body?.append && !!globalThis.canvas?.ready && !!tokOf(actor);

/** What is asked before a condition goes on: { over, origin } (origin null: the creature itself), or null (clicked away: nothing is put on). */
export async function askFirst(item, actor, { add = false } = {}) {
  const sys = item?.system ?? {}, ask = askedFirst(sys, { add }), ch = condChoices(sys), st = freshState(sys);
  const answer = s => ({ over: overOf(s, ch), origin: ask === "origin" ? s.origin : null });
  if (!ask) return answer(st);
  if (!onScreen(actor)) { if (ask !== "origin") return answer(st); const { askOrigin } = await import("./conditions.mjs"); const o = await askOrigin(item, [actor]); return o ? answer({ ...st, origin: o }) : null; }
  const cs = ask === "origin" ? creaturesFor(actor) : [];
  if (ask === "origin" && !cs.length) { ui.notifications.warn(`${item.name} needs an origin: no other token on the map.`); return null; }
  return new Promise(resolve => {
    const more = {}; let got = null;
    const take = (f, v) => { got = answer(stateAfter(st, f, f === "origin" ? cs.find(c => c.id === v)?.uuid ?? "" : v)); closeStrip(); };
    showStrip({ actor, asking: true, marks: cs.map(c => ({ tok: c.tok, num: c.num })), html: () => stripHtml({ name: item.name, sys, st, who: firstName(actor.name), ask, creatures: cs, more }),
      more: k => { more[k] = true; }, click: take, pick: id => take("origin", id), end: () => resolve(got) });
  });
}

/** The strip of a condition that is on (fx). edit: opened again with Shift. */
export function openStrip(actor, fx, item, { edit = false } = {}) {
  const sys = item?.system ?? {};
  if (!fx || hasBleed(sys) || askedFirst(sys) === "value" || !onScreen(actor)) return null;
  const cs = needsOrigin(sys) ? creaturesFor(actor) : [], more = {}, ch = condChoices(sys);
  let now = fx, busy = Promise.resolve();
  const said = () => condShort(item.name, stateOf(now), ch), first = said();
  const change = (f, v) => {
    busy = busy.then(async () => {
      const E = await import("./effects.mjs"), st = stateAfter(stateOf(now), f, f === "origin" ? cs.find(c => c.id === v)?.uuid ?? "" : v);
      if (f === "origin") {   // another source: the condition is put on again from it (what it brings with it too)
        const had = new Set(actor.effects.map(e => e.id)), old = now;
        now = null; await old.delete();
        await E.applyEffects([item.uuid], [actor.uuid], E.originInfo(st.origin), overOf(st, ch));
        now = actor.effects.find(e => !had.has(e.id) && e.getFlag(F, "effectUuid") === item.uuid) ?? null;
        if (!now) return closeStrip();
      } else await E.amendEffect(now, item, overOf(st, ch));
      if (open === mine) mine.draw();
    }).catch(e => console.warn("twod12 | the condition strip", e));
  };
  const del = Hooks.on("deleteActiveEffect", e => { if (now && e.id === now.id) closeStrip(); });
  const mine = showStrip({ actor, marks: null, html: () => stripHtml({ name: item.name, sys, st: stateOf(now), who: firstName(actor.name), edit, creatures: cs, more, speed: actor.system?.moveSpeed ?? actor.system?.speed }),
    more: k => { more[k] = true; }, click: change, pick: () => {}, act: k => { const e = now; closeStrip(); if (k !== "close") e?.delete(); },
    end: () => { Hooks.off("deleteActiveEffect", del); busy.then(async () => { try { if (now && actor.effects.get?.(now.id) && said() !== first) (await import("./enclog.mjs")).logCondition(now); } catch (e) { /* no log */ } }); } });
  return mine;
}
/** Shift+click in the palette: the strip of a condition that is on. false: it has none (a bare status, Lingering, one that ends at once). */
export async function reopenStrip(actor, id) {
  const { appliesOf } = await import("./rulequery.mjs"), { conditionItem } = await import("./effects.mjs");
  const mine = [...actor.effects].filter(e => !e.disabled && e.statuses?.has?.(id) && e.getFlag?.(F, "effectUuid") && !e.getFlag?.(F, "linkedTo")), fx = appliesOf(mine) ?? mine[0];
  const item = fx ? await conditionItem(id) : null;
  return !!(item && openStrip(actor, fx, item, { edit: true }));
}
