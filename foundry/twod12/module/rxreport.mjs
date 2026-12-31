// v0.0.930 (Lucas, 2026-12-23: "lets remake the 'reaction report/log'", "Put it under the attack's card"; drawn in foundry/mockups/classic-last): the
// report of a resolved Reaction moment. Closed: how many Reactions, how the trigger ended. Open, step by step: what set it off, each Reaction (who,
// what, its cost, when, on whom, what came of it), the ending. It sits under the triggering Action's or damage's own chat card: that message keeps
// the moment's state in flags.twod12.rxr[<moment id>] and each client draws it after the content. A moment with no card (a movement) is one line of
// its own (moment.mjs writes it as that message's content, its state in flags.twod12.rx).
import { picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { esc } from "./util.mjs";
import { stackOrder } from "./stackorder.mjs";
import { listNames } from "./together.mjs";
const F = "twod12", SOCKET = "system.twod12";
const fa = (n, cls = "") => `<i class="fa-solid fa-${n}${cls ? ` ${cls}` : ""}" aria-hidden="true"></i>`;
const plainName = n => String(n ?? "").replace(/\s*\([^()]*\)\s*$/, "").trim() || String(n ?? "");   // "Aveline (Human Paladin)" is Aveline
const nm = n => esc(plainName(n));
const face = f => (f?.img ? picHtml(f.img, { cls: "rxr-face" }) : "");

/** When a Reaction answered, from its row: the moment, and whether it interrupts it ("interrupt") or follows it ("trigger"). */
export const WHEN = {
  "damage:interrupt": "before the damage", "damage:trigger": "after the damage", "stateChange:interrupt": "before it goes Down", "stateChange:trigger": "after the damage",
  "actionUse:interrupt": "before the Action", "actionRoll:trigger": "after the attack roll", "movement:interrupt": "as it left the Square", "movement:trigger": "as it left the Square",
  "entering:interrupt": "before it entered the Square", "entering:trigger": "as it entered the Square", "forcedMovement:interrupt": "before the Forced Movement",
  "save:interrupt": "before the Save", "effectGain:interrupt": "before the Effect", "turnEnd:trigger": "at the end of the turn", "turnStart:trigger": "at the start of the turn"
};
const whenOf = r => (r.fall ? "as it went Down" : WHEN[`${r.moment}:${r.kind}`] ?? (r.kind === "interrupt" ? "before it" : "after it"));
const DOES = { disrupt: "disrupted", cancelStretches: "stretches cancelled" };   // v0.1.42: what its Tier did to the Action (moment.mjs doesAt)
const HOW = { half: "half", halfVigor: "half the Vigor", share: "shared" };

/** Pure: the Reactions the report lists, in the order they resolved (a cancelled moment: the ones that were on the stack). */
export const reportRows = st => (st?.cancelled ? (st.rows ?? []).filter(r => r.was === "use").sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : stackOrder(st?.rows ?? []));
/** Pure: what came of one Reaction: { cls, html }. With nothing recorded it says "Used". */
export function resultOf(r, cancelled = false) {
  const o = r?.out ?? {};
  if (cancelled) return { cls: "off", html: "Cancelled" };
  if (o.spent) return { cls: "off", html: "Spent<small>no effect</small>" };
  if (r?.result === "skipped") return { cls: "off", html: "Skipped" };
  if (r?.result === "failed") return { cls: "off", html: "Not used" };
  const main = [o.tier ? `Tier ${o.tier}${o.crit ? " Crit" : ""}` : "", o.blocked > 0 ? `&minus;${o.blocked}` : ""].filter(Boolean).join(", ");
  const small = [HOW[o.how] ?? "", o.down ? "Down" : "", o.disrupted ? "movement stopped" : "", o.does ? DOES[o.does] ?? "" : ""].filter(Boolean).join(", ");
  if (!main && !small) return { cls: "off", html: "Used" };
  return { cls: o.blocked > 0 ? "cut" : "", html: main ? `${main}${small ? `<small>${small}</small>` : ""}` : small };
}
/** Pure: how the trigger ended: { short (the closed line), long, why }. */
export function endingOf(st) {
  const b = st?.base ?? {}, tgt = nm(b.target?.name ?? b.face?.name ?? ""), act = esc(b.action || b.label || "It"), used = reportRows(st);
  const dmg = n => `<span class="dmg">${n}</span>`;
  if (st?.cancelled && b.targets && st.hold) return { short: "Reactions cancelled", long: `${b.targets.map(t => `${nm(t.name)} takes ${dmg(t.held)}`).join(", ")}, as rolled` };
  if (st?.cancelled) return { short: "Reactions cancelled", long: b.held ? `${tgt} takes ${dmg(b.held)}, as rolled` : "It goes on as it was" };
  if (b.undone) return { short: "undone", long: "The damage was undone" };
  if (st?.closed) return { short: "closed", long: esc(st.closed) };
  if (b.never) return { short: `${act} never lands`, long: `${act} never lands`, why: `${nm(b.face?.name)} went Down first` };
  if (st?.hold && b.targets) {   // v0.0.995: several creatures' damage: a line each
    const lines = b.targets.map(t => (t.undone ? `${nm(t.name)}: undone` : !Number.isFinite(t.final) ? `${nm(t.name)} would take ${dmg(t.held)}` : `${nm(t.name)} takes ${dmg(t.final)}${t.final === t.held ? "" : `, not ${t.held}`}`));
    const cut = b.targets.map((t, k) => ({ t, k })).filter(({ t }) => !t.undone && Number.isFinite(t.final) && t.final !== t.held);
    const why = cut.map(({ t }) => { const off = used.filter(r => r.subjectUuid === t.actorUuid).map(r => Number(r.out?.blocked) || 0).filter(n => n > 0), rest = t.held - t.final - off.reduce((x, y) => x + y, 0); return rest < 0 ? "" : `${nm(t.name)}: ${[t.held, ...off, ...(rest ? [`${rest} (Guard or a reduction)`] : [])].join(" &minus; ")}`; }).filter(Boolean).join("; ");
    return { short: cut.length ? cut.map(({ k }) => lines[k]).join("; ") : `${b.targets.length} creatures`, long: lines[0], more: lines.slice(1), why };
  }
  if (st?.hold && b.held) {
    if (!Number.isFinite(b.final)) return { short: `${b.held} held`, long: `${tgt} would take ${dmg(b.held)}` };
    if (b.final === b.held) return { short: `${tgt} takes ${dmg(b.final)}`, long: `${tgt} takes ${dmg(b.final)}`, why: "nothing was taken off" };
    const cuts = used.map(r => Number(r.out?.blocked) || 0).filter(n => n > 0), rest = b.held - b.final - cuts.reduce((x, y) => x + y, 0);
    return { short: `${tgt} takes ${dmg(b.final)}, not ${b.held}`, long: `${tgt} takes ${dmg(b.final)}, not ${b.held}`,
      why: rest >= 0 ? [b.held, ...cuts, ...(rest ? [`${rest} (Guard or a reduction)`] : [])].join(" &minus; ") : "" };
  }
  if (used.some(r => r.out?.disrupted)) return { short: "Movement stopped", long: `${nm(b.face?.name)}'s movement stops`, why: "it ends where the Reaction caught it" };
  if (used.some(r => r.out?.does === "disrupt")) return { short: `${act} disrupted`, long: `${act} is disrupted`, why: "what was spent on it stays spent" };   // v0.1.42
  if (used.some(r => r.out?.does === "cancelStretches")) return { short: "Stretches cancelled", long: `${act} goes on without its Overcast stretches`, why: "their Surge stays spent" };
  const atk = used.filter(r => r.role === "attack" && !r.answers && !r.out?.spent && !["failed", "skipped"].includes(r.result));
  if (atk.length && atk.every(r => r.out?.down || r.out?.tier)) {
    const n = atk.filter(r => r.out?.down || r.out.tier >= 2).length, down = atk.find(r => r.out?.down), hits = n ? `${n} hit${n === 1 ? "" : "s"}` : "no hit";
    return { short: `${hits}${down ? `, ${nm(down.targetName)} Down` : ""}`, long: atk.length === 1 ? `The Reaction ${n ? "hit" : "missed"}` : `${n} of ${atk.length} Reactions hit`, why: down ? `${nm(down.targetName)} is Down` : "" };
  }
  if (b.kind === "landed" && b.targets) { const l = b.targets.map(t => `${nm(t.name)} ${t.undone ? "undone" : t.down ? "is Down" : `took ${dmg(t.dealt ?? 0)}`}`); return { short: "", long: l[0], more: l.slice(1) }; }   // v0.1.9
  if (b.kind === "landed") return b.label === "Down" ? { short: "", long: `${tgt} is Down` } : { short: "", long: `${tgt} took ${dmg(b.dealt ?? 0)}` };
  if (b.kind === "markdown") return { short: "", long: `${nm(b.face?.name)} is Down` };
  if (b.kind === "turnend") return { short: "", long: "The turn is over" };
  if (b.kind === "turnstart") return { short: "", long: "The turn goes on" };
  return { short: "", long: ["move", "stand"].includes(b.kind) ? `${nm(b.face?.name)} moves on` : `${act} goes on` };
}
/** Pure: the "Move back" button of a movement's moment (the live card's and the report's): one step back, Shift+click to its start. */
export const backButton = (bk, cls, inner) => `<button type="button" class="${cls}" data-twod12="rxBack" data-tooltip="${bk.start && bk.steps < bk.total ? `Move ${esc(bk.name)} back, the squares refunded. Shift+click: back to the start` : `Move ${esc(bk.name)} back ${bk.squares} sq., refunded`}" aria-label="Move ${esc(bk.name)} back">${inner}</button>`;
const doing = b => ({ move: `moves ${Number(b.squares) || 0} sq.`, stand: "stands up", turnend: "ends its turn", markdown: "goes Down" })[b.kind] ?? "";
/** Pure: the report's HTML. own: it has no card to sit under, so its closed line names the trigger too. map: the moment can be shown on the map. */
export function reportHtml(st, { own = false, open = false, map = false } = {}) {
  const b = st?.base ?? {}, used = reportRows(st), end = endingOf(st), n = used.length, does = doing(b), act = esc(b.action || b.label || "");
  const onWhom = b.target?.name && !does && plainName(b.target.name) !== plainName(b.face?.name);
  const held = st?.hold && b.held ? `<span class="rxr-res dmg">${b.targets ? (b.targets.every(t => t.held === b.targets[0].held) ? `${b.targets[0].held} each` : b.targets.map(t => t.held).join(", ")) : b.held}<small>held</small></span>` : "";
  const trig = `<li class="rxr-st rxr-trig"><span class="rxr-mk" aria-label="Trigger">${fa("play")}</span><div class="rxr-b"><div class="rxr-l1">${face(b.face)}<b class="rxr-who">${nm(b.face?.name)}</b> <span>${does || act}</span></div>${onWhom ? `<div class="rxr-l2">on ${b.targets ? listNames(b.targets.map(t => nm(t.name))) : nm(b.target.name)}</div>` : ""}</div>${held}</li>`;
  const step = (r, k, kid = false) => {
    const res = resultOf(r, !!st.cancelled && !kid), gone = !!st.cancelled || !!r.out?.spent || ["failed", "skipped"].includes(r.result);
    const line2 = kid ? "" : [whenOf(r), r.targetName && plainName(r.targetName) !== plainName(r.name) ? `on ${nm(r.targetName)}` : ""].filter(Boolean).join(", ");
    return `<li class="rxr-st${gone ? " gone" : ""}${kid ? " kid" : ""}"${kid ? "" : ` data-twod12="rxOpen" data-row="${Number(r.i)}" aria-label="${esc(r.itemName)}: open the Action"`}>${kid ? `<span class="rxr-mk">${fa("arrow-turn-up")}</span>` : `<span class="rxr-num">${k + 1}</span>`}<div class="rxr-b"><div class="rxr-l1">${face(r)}<b class="rxr-who">${nm(r.name)}</b> <span class="rxr-act">${esc(r.itemName)}</span>${Number.isFinite(Number(r.ap)) && !kid ? ` <span class="rxr-cost">${Number(r.ap)}R</span>` : ""}</div>${line2 ? `<div class="rxr-l2">${line2}</div>` : ""}</div><span class="rxr-res ${res.cls}">${res.html}</span></li>`;
  };
  const steps = used.map((r, k) => step(r, k) + (r.kids ?? []).map(x => step(x, 0, true)).join("")).join("");
  const fin = `<li class="rxr-st rxr-fin"><span class="rxr-mk" aria-label="Result">${fa("flag-checkered")}</span><div class="rxr-b"><div class="rxr-l1">${end.long}</div>${(end.more ?? []).map(x => `<div class="rxr-l1">${x}</div>`).join("")}${end.why ? `<div class="rxr-l2">${end.why}</div>` : ""}</div></li>`;
  const back = b.back && !b.back.used ? cls => backButton(b.back, `rxr-btn rxr-back${cls}`, `${fa("rotate-left")}Move back`) : null;
  const note = b.back?.used && !used.some(r => r.out?.disrupted) ? `<span class="rxr-note">${nm(b.back.name)} went back</span>` : "";
  const foot = back || note || map ? `<div class="rxr-ft">${note}${back ? back("") : ""}${map ? `<button type="button" class="rxr-btn" data-twod12="rxPan">${fa("map-location-dot")}Show on map</button>` : ""}</div>` : "";
  const lead = own ? `<span class="rxr-trg"><b>${nm(b.face?.name)}</b> ${does || `${act}${onWhom ? ` &rarr; ${nm(b.target.name)}` : ""}`}</span>` : "";
  return `<details class="twod12 chat rxr${own ? " rxr-line" : ""}" data-rx-chain="${esc(st?.id ?? "")}"${open ? " open" : ""}><summary>${fa("bolt", "rxr-ico")}${lead}<span class="rxr-n">${n || "No"} Reaction${n === 1 ? "" : "s"}</span>${end.short ? `<span class="rxr-end">${end.short}</span>` : ""}<span class="rxr-chev" aria-hidden="true">&#9654;</span></summary><ol class="rxr-steps">${trig}${steps}${fin}</ol>${foot}</details>`;
}

/** Pure: the states a message carries for the reports under its card, the first resolved first. */
export const hostedOf = msg => Object.values(msg?.getFlag?.(F, "rxr") ?? msg?.flags?.[F]?.rxr ?? {}).filter(s => s?.id).sort((a, b) => (a.resolvedAt ?? 0) - (b.resolvedAt ?? 0));
/** The state a click on a report is about: the one under the card, or the message's own moment. */
export const reportState = (msg, el) => { const id = el?.closest?.(".rxr")?.dataset?.rxChain; return (id && hostedOf(msg).find(s => s.id === id)) || msg?.getFlag?.(F, "rx") || null; };
/** Writes a moment's state on the card it belongs to (each moment under its own key, so two never overwrite each other); a card this user can't
 *  change is written by the GM. False when there is no such card or nobody who may write it. */
export async function putReport(msgId, st) {
  const m = msgId ? game.messages?.get?.(msgId) : null;
  if (!m || !st?.id) return false;
  if (m.isOwner || game.user?.isGM) { try { await m.update({ [`flags.${F}.rxr.${st.id}`]: st }); return true; } catch (e) { console.warn("twod12 | the Reactions report", e); return false; } }
  const gm = game.users?.activeGM;
  if (!gm) return false;
  game.socket.emit(SOCKET, { type: "rxReport", userId: gm.id, msgId, st });
  return true;
}

const opened = new Set();   // the reports this client opened (never saved): a message drawn again keeps them open
/** Chat render: the reports under a card, and every report's small behavior (its fold kept, a button on the closed line doesn't fold it, Move back
 *  only for the mover's owner). mapOf(st): can it be shown on the map. */
export function renderReports(msg, html, mapOf = () => false) {
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el?.querySelectorAll) return;
  const list = hostedOf(msg);
  if (list.length) {
    const box = el.querySelector(".message-content") ?? el;
    if (!box.querySelector(":scope > .rxr")) box.insertAdjacentHTML("beforeend", list.map(st => reportHtml(st, { map: mapOf(st) })).join(""));
  }
  for (const d of el.querySelectorAll("details.rxr")) {
    const id = d.dataset.rxChain, back = d.querySelector(".rxr-back") ? reportState(msg, d)?.base?.back : null;
    if (opened.has(id)) d.open = true;
    d.addEventListener("toggle", () => { if (d.open) opened.add(id); else opened.delete(id); });
    d.querySelectorAll("summary button").forEach(b => b.addEventListener("click", ev => ev.preventDefault()));
    d.querySelectorAll("img").forEach(i => i.addEventListener("error", () => i.remove(), { once: true }));
    if (back) { let doc = null; try { doc = fromUuidSync(back.tokenUuid); } catch (e) { doc = null; } if (!doc?.isOwner) d.querySelectorAll(".rxr-back").forEach(b => b.remove()); }
  }
}
