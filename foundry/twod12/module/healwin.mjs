// v0.0.250 (cards session 3, Lucas): healing is chosen in a window of the system's style, never a Foundry dialog: the Rally window (how many Rally Points
// are left, the heal, the boxes, the split) and the Heal window (@Heal: the same without Rally Points). What a heal does is healboxes.mjs healBoxes: the
// damage past 0, then Grit, then Vigor and Resolve (evenly, unless the player splits it), Lethal before Nonlethal unless they say so.
import { eotWord } from "./fxrules.mjs";   // v0.1.21
import { boxesOf, leftOf, lostOf, healBoxes, BUCKET_KEYS } from "./healthboxes.mjs";
import { esc } from "./util.mjs";

const partsTotal = parts => (parts ?? []).reduce((t, p) => t + (Number(p[0]) || 0), 0);
/** Pure: what a heal does with the window's choices. o: { box, damage, partsFor }; st: { n, toVigor, nonlethal } (null: not chosen). healboxes.mjs healBoxes. */
export const healResult = (o, st) => healBoxes(o.box, o.damage, partsTotal(o.partsFor(st.n)), { toVigor: st.toVigor, nonlethal: st.nonlethal });

/**
 * v0.0.454 (Lucas, playtest 6, D1: "Let's do a complete redesign"; foundry/mockups/pt6, "B for both windows"): the Rally window and the Heal window. One
 * sentence at the top, the Rally Points as the sheet's marks, the boxes as bars (what is left, the part healed lighter), Cancel and Use.
 * The trial of 2026-12-31 (book, Chapter 4, Rally Points): Grit fills first, then Vigor and Resolve, split as chosen ("Change the split"); how much of it
 * is Nonlethal damage is a choice only when some would stay. Pure. o: { name, damage, box, partsFor(n) → [[amount, source]], rally: { max, left (before),
 * top } | null }; st: { n, toVigor, nonlethal, split }.
 */
export function healWinHtml(o, st) {
  const parts = o.partsFor(st.n), total = partsTotal(parts), lost = lostOf(o.box, o.damage), now = leftOf(o.box, o.damage), h = healResult(o, st);
  const sides = h.free > 0 && lost.v > 0 && lost.r > 0 && h.free < lost.v + lost.r, kinds = lost.nl > 0 && lost.nl < lost.all && h.healed < lost.all;
  const r = o.rally, leftAfter = r ? Math.max(0, r.left - st.n) : 0;
  const pips = r ? `<span class="hw2-pips" role="img" aria-label="${leftAfter} of ${r.max} Rally Points left after">${Array.from({ length: r.max }, (_, k) => `<i class="${k < leftAfter ? "on" : k < leftAfter + st.n ? "go" : ""}"></i>`).join("")}</span>` : "";
  const count = r && r.top > 1 ? `<div class="hw2-count"><span class="k">Rally Points to use</span><span class="hw2-seg">${Array.from({ length: r.top }, (_, k) => `<button type="button" data-hw="n" data-v="${k + 1}" class="${k + 1 === st.n ? "on" : ""}" aria-pressed="${k + 1 === st.n}">${k + 1}</button>`).join("")}</span><span class="q">each heals ${o.partsFor(1)[0]?.[0] ?? 0}</span></div>` : "";
  const head = `<div class="hw2-head"><div class="hw2-who"><b>${esc(o.name)}</b> heals <b class="n">${total}</b>${parts.length > 1 ? `<span class="hw2-sum">${parts.map(p => `${p[0]}${p[1] ? ` ${esc(p[1])}` : ""}`).join(" + ")}</span>` : ""}</div>`
    + (r ? `<div class="hw2-rp"><span class="k">Rally Points</span>${pips}<span><b>${leftAfter}</b> of ${r.max} left</span></div>` : "") + "</div>";
  const pct = (n, max) => `${Math.max(0, Math.min(100, (n / Math.max(1, max)) * 100))}%`;
  const bar = (cls, name, max, left, up) => (max > left ? `<div class="hw2-bar ${cls}"><span class="nm">${name}</span><span class="tr"><i class="l" style="width:${pct(left, max)}"></i><i class="h" style="width:${pct(up, max)}"></i></span><span class="nn">${left} &rarr; <b>${left + up}</b> / ${max}</span></div>` : "");
  const row = (k, name, cls, was, n, min, max) => `<div class="hw2-row"><span class="nm ${cls}">${name}</span><span class="was">${was}</span><span class="ar">&rarr;</span><b class="${n ? "chg" : ""}">${k === "nl" ? was - n : was + n}</b><span class="of">${k === "nl" ? "damage" : `of ${k === "v" ? o.box.v : o.box.r}`}</span><span class="hw2-st"><button type="button" data-hw="step" data-k="${k}" data-d="-1" aria-label="Less ${name}"${n <= min ? " disabled" : ""}>&minus;</button><b>${n}</b><button type="button" data-hw="step" data-k="${k}" data-d="1" aria-label="More ${name}"${n >= max ? " disabled" : ""}>+</button></span></div>`;
  const nlMin = Math.max(0, h.healed - (lost.all - lost.nl));
  const rows = `${sides ? row("v", "Vigor", "v", now.v, h.vigor, Math.max(0, h.free - lost.r), Math.min(lost.v, h.free)) + row("r", "Resolve", "r", now.r, h.resolve, Math.max(0, h.free - lost.v), Math.min(lost.r, h.free)) : ""}${kinds ? row("nl", "Nonlethal", "", lost.nl, h.nonlethal, nlMin, Math.min(lost.nl, h.healed)) : ""}`;
  const say = sides ? "Split evenly between Vigor and Resolve." : "Lethal damage goes first.";
  const body = !lost.all ? '<div class="hw2-none">No damage to remove.</div>'
    : `${lost.past ? `<div class="hw2-none">${lost.past} damage past 0${h.past < lost.past ? `: ${h.past} of it goes` : " goes first"}.</div>` : ""}${bar("g", "Grit", o.box.g, now.g, h.grit)}${bar("v", "Vigor", o.box.v, now.v, h.vigor)}${bar("r", "Resolve", o.box.r, now.r, h.resolve)}${sides || kinds ? (st.split ? `<div class="hw2-split">${rows}</div>` : `<div class="hw2-link"><span>${say}</span><button type="button" class="hw2-lk" data-hw="split">Change the split</button></div>`) : ""}`;
  const go = r ? `Use ${st.n} Rally Point${st.n === 1 ? "" : "s"}` : "Heal";
  return `<div class="hw2">${count}${head}<div class="hw2-rows">${body}</div><div class="hw2-foot"><span class="m">${lost.g ? "Grit fills first." : ""}</span><button type="button" class="hw2-b" data-hw="cancel">Cancel</button><button type="button" class="hw2-b go" data-hw="go">${go}</button></div></div>`;
}
const AppV2 = globalThis.foundry?.applications?.api?.ApplicationV2;
class HealWin extends (AppV2 ?? class {}) {
  static DEFAULT_OPTIONS = { classes: ["twod12", "twod12-healwin"], window: { resizable: false }, position: { width: 400, height: "auto" } };
  constructor(o) { super({ window: { title: o.title } }); this.o = o; this.st = o.st; this.done = false; }
  async _renderHTML() { const div = document.createElement("div"); div.innerHTML = healWinHtml(this.o, this.st); return div; }
  _replaceHTML(result, content) {
    const f = content.querySelector(":focus");
    const sel = f?.dataset?.hw ? `[data-hw="${CSS.escape(f.dataset.hw)}"]${f.dataset.k ? `[data-k="${CSS.escape(f.dataset.k)}"]` : ""}${f.dataset.d ? `[data-d="${CSS.escape(f.dataset.d)}"]` : ""}${f.dataset.v ? `[data-v="${CSS.escape(f.dataset.v)}"]` : ""}` : null;
    content.replaceChildren(result);
    if (sel) content.querySelector(sel)?.focus({ preventScroll: true });
  }
  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    this.element.addEventListener("click", ev => {
      const b = ev.target.closest("button[data-hw]");
      if (!b || b.disabled) return;
      const k = b.dataset.hw, st = this.st, o = this.o;
      if (k === "cancel") return this.close();
      if (k === "go") { this.done = true; o.resolve({ n: st.n, plan: planOf(o, st) }); return this.close(); }
      if (k === "split") st.split = true;
      if (k === "n") { st.n = Math.max(1, Number(b.dataset.v) || 1); st.toVigor = st.nonlethal = null; }
      if (k === "step") { const h = healResult(o, st), d = Number(b.dataset.d) || 0; if (b.dataset.k === "nl") st.nonlethal = Math.max(0, h.nonlethal + d); else st.toVigor = Math.max(0, h.vigor + (b.dataset.k === "v" ? d : -d)); }
      this.render();
    });
    this.element.addEventListener("keydown", ev => {
      if (ev.key === "Escape") { ev.preventDefault(); return this.close(); }
      if (ev.key === "Enter" && !ev.target.closest?.("button")) {
        ev.preventDefault();
        this.element.querySelector('button[data-hw="go"]')?.click();
      }
    });
  }
  async close(options) { if (!this.done) { this.done = true; this.o.resolve(null); } return super.close(options); }
}
/** Pure: the choice, worked out again on the creature when it is applied (it may have been hit meanwhile). */
const planOf = (o, st) => ({ total: partsTotal(o.partsFor(st.n)), toVigor: st.toVigor, nonlethal: st.nonlethal });
/** The window: resolves to { n, plan } or null (cancelled). o as healWinHtml's, with title; n the Rally Points first shown. */
export function healWindowFull(o) {
  const n0 = Math.max(1, Number(o.n) || 1), st = { n: n0, toVigor: null, nonlethal: null, split: false };
  if (!AppV2 || typeof document === "undefined") return Promise.resolve({ n: n0, plan: planOf(o, st) });   // no windows (the tests): the default split
  if (typeof globalThis.__twod12Pick === "function") return Promise.resolve({ n: n0, plan: planOf(o, st) });
  return new Promise(resolve => new HealWin({ ...o, st, resolve }).render({ force: true }));
}
/** The Heal window (@Heal) and the old callers: resolves to the plan or null. o: { name, damage, box, total, sub, rally } */
export async function healWindow(o) {
  const res = await healWindowFull({ title: o.rally ? `Rally: ${o.name}` : `Heal: ${o.name}`, name: o.name, damage: o.damage, box: o.box, partsFor: () => (o.parts ?? [[o.total, o.source ?? ""]]), rally: o.rally ? { max: o.rally.max, left: o.rally.left + (o.rally.n ?? 1), top: 1 } : null, n: o.rally?.n ?? 1 });
  return res ? res.plan : null;
}

/**
 * v0.0.454 (Lucas, playtest 6, D1): the heal message, in the system's short line (sysLine, the heart), one fact a line: "Durgan heals 15", what it
 * filled ("6 Grit, 9 Vigor"; h: healBoxes' result), then its parts when it has more than one ("9 + 3 Font of Mercy + 4 Lay On Hands"). Pure.
 * rally: the Rally Points it used and how many are left (a quiet note on the first line), npc: an NPC's heal spends none.
 */
export function healLinesHtml(name, h, parts = [], { rally = null, npc = false } = {}) {
  const healed = Number(h?.healed) || 0, pools = HEAL_ORDER.filter(([k]) => h?.[k]), what = pools.map(([k, l]) => `${h[k]} ${l}`).join(", ") + (h?.nonlethal ? ` (${h.nonlethal} Nonlethal)` : "");
  const note = rally ? ` <small>${npc ? "an NPC: no Rally Point spent" : `${rally.n} Rally Point${rally.n === 1 ? "" : "s"} \u00b7 ${rally.left} left`}</small>` : "";
  const sum = (parts ?? []).filter(p => Number(p[0])).length > 1 ? `<span class="hl-l q">${parts.filter(p => Number(p[0])).map(p => `${p[0]}${p[1] ? ` ${esc(p[1])}` : ""}`).join(" + ")}</span>` : "";
  // v0.0.769 (Lucas on v0.0.767: "repeated parts: 'Aveline heals 17 1 Rally Point · 6 left 17 Vigor'"): one pool healed is named on the first line
  // ("Aveline heals 17 Vigor"); its own line is only for several pools
  const head = pools.length === 1 ? `<b>${healed}</b> ${pools[0][1]}${h.nonlethal ? ` (${h.nonlethal} Nonlethal)` : ""}` : `<b>${healed}</b>`;
  const body = !pools.length ? '<span class="hl-l">no damage to remove</span>' : pools.length > 1 ? `<span class="hl-l">${what}</span>` : "";
  return `<b>${esc(name)}</b> heals ${head}${note}${body}${sum}`;
}
const HEAL_ORDER = [["past", "past 0"], ["grit", "Grit"], ["vigor", "Vigor"], ["resolve", "Resolve"]];
/**
 * The Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks, rule 6): a heal of any size restores 1 tick to a Minion: the plan that removes one
 * point of its damage record (Lethal first, Vigor first). Pure.
 */
export function minionHealPlan(damage = {}) {
  for (const k of ["bodyLethal", "mindLethal", "bodyNonlethal", "mindNonlethal"]) if ((Number(damage?.[k]) || 0) > 0) return { [k]: 1 };
  return {};
}
/** Apply a plan ({ total, toVigor, nonlethal }) to a creature (its owner, or the GM through the socket) and say it in the chat. Returns the amount removed. */
export async function applyHealing(actor, plan, { lead = "", why = "" } = {}) {
  const s = actor.system, upd = {};
  let h = null, healed = 0;
  if (s?.isMinion) for (const [k, v] of Object.entries(minionHealPlan(s.damage))) { upd[`system.damage.${k}`] = Math.max(0, (s.damage[k] ?? 0) - v); healed += v; }   // the Bestiary's rebuild: a Minion's heal is 1 tick, whatever its size
  else { h = healBoxes(boxesOf(s), s.damage, plan.total, plan); healed = h.healed; if (healed) for (const k of BUCKET_KEYS) if (h.damage[k] !== s.damage[k]) upd[`system.damage.${k}`] = h.damage[k]; }
  if (Object.keys(upd).length) {
    if (actor.isOwner) await actor.update(upd);
    else game.socket.emit("system.twod12", { type: "applyDamage", actorUuid: actor.uuid, upd });
  }
  const { sysLine } = await import("./sysmsg.mjs");
  // v0.0.454 (D1): the same lines as a Rally's ("Durgan heals 9", what it removed, what gave it); a lead given by the caller keeps its words
  const short = String(actor.name ?? "").replace(/\s*\(.*$/, "").trim() || actor.name;
  const html = s?.isMinion ? `<b>${esc(short)}</b> regains <b>${healed ? "1 tick" : "no tick"}</b> <small>(a Minion: a heal restores 1 tick)</small>${why ? `<span class="hl-l q">${esc(why)}</span>` : ""}`
    : lead ? `${lead} <b>${healed}</b>${why ? ` <small>${esc(why)}</small>` : ""}` : `${healLinesHtml(short, h, [])}${why ? `<span class="hl-l q">${esc(why)}</span>` : ""}`;
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-hand-holding-medical", html, "healmsg") });
  return healed;
}

/** The user who should answer for a creature: an active owner who is a player, else the active GM, else yourself. */
export function answererFor(actor) {
  const users = game.users?.filter?.(u => u.active) ?? [];
  const owner = users.find(u => !u.isGM && actor.testUserPermission?.(u, "OWNER"));
  return owner ?? users.find(u => u.isGM) ?? game.user;
}

/** A heal of `amount` for a creature: its answerer chooses the split (here when it is you, through the socket when it is another user). */
export async function promptHeal(actor, amount, { source = "", lead = "" } = {}) {
  const who = answererFor(actor);
  if (who?.id !== game.user.id) { game.socket.emit("system.twod12", { type: "healPrompt", userId: who.id, actorUuid: actor.uuid, amount, source, lead }); return; }
  await healHere(actor, amount, { source, lead });
}
export async function healHere(actor, amount, { source = "", lead = "" } = {}) {
  if (actor.system?.isMinion) return applyHealing(actor, {}, { why: source });   // the Bestiary's rebuild: no split to choose
  const plan = await healWindow({ name: String(actor.name ?? "").replace(/\s*\(.*$/, "").trim() || actor.name, damage: actor.system.damage, box: boxesOf(actor.system), total: amount, source, rally: null });
  if (!plan) return;
  await applyHealing(actor, plan, { lead, why: source });
}

/**
 * v0.0.250: the "end one effect" window (@EndEffect): the creature's answerer picks one of its effects to end, or none.
 * which: "eot1" (EoT, or 1 round left: Hallowed Dawn) or "any" (every non-permanent effect: Miraculous Recovery).
 */
export function endableEffects(actor, which = "any") {
  const out = [];
  for (const e of actor?.effects ?? []) {
    const d = e.getFlag?.("twod12", "duration"), rem = Number(e.getFlag?.("twod12", "remaining"));
    const timed = !!eotWord(d?.until) || d?.until === "rounds" || d?.until === "fading";   // v0.0.601: Fading, its value the rounds left
    if (!timed) continue;
    if (which === "eot1" && !(eotWord(d.until) || (d.until === "rounds" && (Number.isFinite(rem) ? rem : d.rounds) <= 1) || (d.until === "fading" && (Number(e.getFlag?.("twod12", "value")) || 1) <= 1))) continue;
    out.push({ id: e.id, name: e.name, dur: eotWord(d.until) ? eotWord(d.until) : d.until === "fading" ? "Fading" : `${Number.isFinite(rem) ? rem : d.rounds} round${(Number.isFinite(rem) ? rem : d.rounds) === 1 ? "" : "s"}` });
  }
  return out;
}
export async function promptEndEffect(actor, which = "any", { source = "" } = {}) {
  const who = answererFor(actor);
  if (who?.id !== game.user.id) { game.socket.emit("system.twod12", { type: "endEffectPrompt", userId: who.id, actorUuid: actor.uuid, which, source }); return; }
  await endEffectHere(actor, which, { source });
}
export async function endEffectHere(actor, which = "any", { source = "" } = {}) {
  const list = endableEffects(actor, which);
  const { sysLine } = await import("./sysmsg.mjs");
  if (!list.length) { await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-wand-magic-sparkles", `<b>${esc(actor.name)}</b> has no effect to end${source ? ` <small>${esc(source)}</small>` : ""}.`, "fxmsg") }); return; }
  const { pickWith } = await import("./pickwindow.mjs");
  const st = { chosen: "" };
  const id = await pickWith({
    title: `End an effect: ${actor.name}`,
    model: () => ({ name: "End one effect", sub: actor.name, icon: "fa-wand-magic-sparkles", stats: [["Effects", String(list.length)]],
      sections: [{ title: which === "eot1" ? "An effect that is EoT or has 1 round left" : "A non-permanent effect", pill: st.chosen ? "1" : "0", done: !!st.chosen, sub: source ? `${esc(source)}: choose one to end, or none.` : "Choose one to end, or none.", rows: [{ key: "fx", label: "", opts: list.map(x => ({ k: x.id, l: `${x.name} (${x.dur})`, on: st.chosen === x.id })) }] }],
      complete: true, message: st.chosen ? `${list.find(x => x.id === st.chosen)?.name} ends.` : "No effect ends.", confirm: st.chosen ? "End it" : "None" }),
    pick: (row, k) => { st.chosen = st.chosen === k ? "" : k; },
    input: () => {},
    result: () => st.chosen
  });
  if (id === null) return;
  const e = id ? actor.effects.get(id) : null;
  if (e) { await e.delete(); await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-wand-magic-sparkles", `<b>${esc(e.name)}</b> ends on <b>${esc(actor.name)}</b>${source ? ` <small>${esc(source)}</small>` : ""}.`, "fxmsg") }); }
}
