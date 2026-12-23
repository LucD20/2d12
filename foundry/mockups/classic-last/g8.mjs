// Group 8: the Reactions report (Lucas, 2026-12-23: "Put it under the attack's card"). One report, closed by default, opening step by step. It sits
// right after the chat card that set the Reactions off (the attack's card, the damage card); a moment with no card (a movement) is one thin chat
// line that opens the same way. reportHtml() below is the proposed renderer: it reads only what a resolved moment's state holds today (rows, out,
// base: module/moment.mjs), except the fields the README lists under "needs data". Each state is drawn inside a stretch of chat made with the
// system's own card functions (chatcards.mjs, preview.mjs soloChatHtml, ticker.mjs), so the report can be judged against what chat already says.
import { draw, ready, IMG, item } from "./lib2.mjs";
const CC = await import("../../twod12/module/chatcards.mjs"), TK = await import("../../twod12/module/ticker.mjs"), PV = await import("../../twod12/module/preview.mjs"), AC = await import("../../twod12/module/actioncard.mjs"), SP = await import("../../twod12/module/stackpanel.mjs");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fa = n => `<i class="fa-solid fa-${n}" aria-hidden="true"></i>`;
const face = f => (f?.img ? `<img class="rxr-face" src="${esc(f.img)}" alt="">` : "");

/* ---- the proposed renderer (pure: a resolved moment's state in, HTML out) ---- */
// WHEN a Reaction answered, from the two fields its row already stores: row.moment (what happened) and row.kind ("interrupt": before it; "trigger": after it).
const WHEN = { "damage:interrupt": "before the damage", "damage:trigger": "after the damage", "stateChange:interrupt": "before it goes Down", "stateChange:trigger": "as it went Down", "actionRoll:trigger": "after the attack roll", "actionUse:interrupt": "before the Action",
  "movement:interrupt": "as it left the Square", "movement:trigger": "as it left the Square", "entering:interrupt": "before it entered the Square", "entering:trigger": "as it entered the Square", "forcedMovement:interrupt": "before the forced movement", "save:interrupt": "before the Save", "effectGain:interrupt": "before the effect", "turnEnd:trigger": "at the end of the turn" };
const when = r => WHEN[`${r.moment}:${r.kind}`] ?? (r.kind === "interrupt" ? "before it" : "after it");
const order = st => st.rows.filter(r => r.state === "use").sort((a, b) => a.order - b.order);
/** What came of one Reaction, in words: { cls, html }. Never a bare "…": with nothing recorded it says "Used". */
function resultOf(r, st) {
  const o = r.out ?? {};
  if (st?.cancelled) return { cls: "off", html: "Cancelled" };
  if (o.spent) return { cls: "off", html: `${Number(r.ap) || 0}R spent<small>no effect</small>` };
  if (r.result === "failed") return { cls: "off", html: "Not used" };
  if (r.result === "skipped") return { cls: "off", html: "Skipped" };
  const parts = [];
  if (o.tier) parts.push(`Tier ${o.tier}${o.crit ? " Crit" : ""}`);
  if (o.blocked > 0) parts.push(`&minus;${o.blocked}`);
  const small = [o.down ? "Down" : "", o.disrupted ? "movement stopped" : ""].filter(Boolean).join(", ");
  if (!parts.length && !small) return { cls: "off", html: "Used" };
  return { cls: o.blocked > 0 ? "cut" : "", html: `${parts.join(", ") || small}${parts.length && small ? `<small>${small}</small>` : ""}` };
}
/** How the trigger ended, in words (what baseChip says today as "14 (struck) 10", "never lands", "2 hits"). */
function endingOf(st) {
  const b = st.base ?? {}, tn = esc(b.target?.name ?? b.face?.name ?? ""), used = order(st);
  if (st.cancelled) return { short: "Reactions cancelled", long: b.held ? `${tn} takes <span class="dmg">${b.held}</span>, as rolled` : "It goes on as it was" };
  if (b.never) return { short: `${esc(b.label)} never lands`, long: `${esc(b.label)} never lands`, why: `${esc(b.face?.name)} went Down first` };
  if (st.hold && b.held) {
    if (b.final === undefined || b.final === null) return { short: `${b.held} held`, long: `${tn} would take <span class="dmg">${b.held}</span>` };
    return b.final === b.held ? { short: `${tn} takes <b class="dmg">${b.final}</b>`, long: `${tn} takes <span class="dmg">${b.final}</span>`, why: "nothing was taken off" }
      : { short: `${tn} takes <b class="dmg">${b.final}</b>, not ${b.held}`, long: `${tn} takes <span class="dmg">${b.final}</span>, not ${b.held}`, why: `${b.held} &minus; ${b.held - b.final}` };
  }
  if (used.some(r => r.out?.disrupted)) return { short: "Movement stopped", long: `${esc(b.face?.name)}'s movement stops`, why: b.kind === "move" ? `it ends where the Reaction caught it` : "" };
  const atk = used.filter(r => r.role === "attack" && !r.out?.spent && r.result !== "failed");
  if (atk.length && atk.every(r => r.out?.down || r.out?.tier)) { const n = atk.filter(r => r.out?.down || (r.out?.tier ?? 0) >= 2).length, down = atk.find(r => r.out?.down); return { short: `${n} hit${n === 1 ? "" : "s"}${down ? `, ${esc(down.targetName)} Down` : ""}`, long: `${n} of ${atk.length} Reaction attack${atk.length === 1 ? "" : "s"} hit`, why: down ? `${esc(down.targetName)} is Down` : "" }; }
  if (b.dealt) return { short: `${b.dealt} dealt`, long: `${tn} took <span class="dmg">${b.dealt}</span>` };
  return { short: "", long: b.kind === "move" ? `${esc(b.face?.name)} moves on` : `${esc(b.label ?? "It")} goes on` };
}
const triggerWords = b => (b.kind === "move" ? `moves ${Number(b.squares) || 0} sq.` : b.kind === "stand" ? "stands up" : "");
/** The report. opts.own: it has no card to sit under, so its closed line also names the trigger. opts.open: drawn open. opts.owner: the mover's owner sees Move back. */
export function reportHtml(st, { own = false, open = false, owner = true, map = true } = {}) {
  const b = st.base ?? {}, used = order(st), end = endingOf(st), n = used.length;
  const act = b.kind === "move" || b.kind === "stand" ? `<span>${triggerWords(b)}</span>` : `<span class="rxr-act">${esc(b.label)}</span>`;
  const trg = `<li class="rxr-st rxr-trig"><span class="rxr-mk" aria-label="Trigger">${fa("play")}</span><div class="rxr-b"><div class="rxr-l1">${face(b.face)}<b class="rxr-who">${esc(b.face?.name)}</b> ${act}</div>${b.target?.name && b.kind !== "move" ? `<div class="rxr-l2">on ${esc(b.target.name)}</div>` : ""}</div>${st.hold && b.held ? `<span class="rxr-res dmg">${b.held}<small>held</small></span>` : ""}</li>`;
  const step = (r, k, kid = false) => { const res = resultOf(r, st), gone = !!st.cancelled || !!r.out?.spent || r.result === "failed" || r.result === "skipped";
    return `<li class="rxr-st${gone ? " gone" : ""}${kid ? " kid" : ""}" data-twod12="rxOpen" data-row="${r.i}" aria-label="${esc(r.itemName)}: open the Action">${kid ? `<span class="rxr-mk">${fa("arrow-turn-up")}</span>` : `<span class="rxr-num">${k + 1}</span>`}<div class="rxr-b"><div class="rxr-l1">${face(r)}<b class="rxr-who">${esc(r.name)}</b> <span class="rxr-act">${esc(r.itemName)}</span> <span class="rxr-cost">${Number(r.ap) || 0}R</span></div><div class="rxr-l2">${when(r)}${r.targetName && r.targetName !== r.name ? `, on ${esc(r.targetName)}` : ""}</div></div><span class="rxr-res ${res.cls}">${res.html}</span></li>${(r.kids ?? []).map(x => step(x, 0, true)).join("")}`; };
  const fin = `<li class="rxr-st rxr-fin"><span class="rxr-mk" aria-label="Result">${fa("flag-checkered")}</span><div class="rxr-b"><div class="rxr-l1">${end.long}</div>${end.why ? `<div class="rxr-l2">${end.why}</div>` : ""}</div></li>`;
  const back = b.back && !b.back.used && owner ? `<button type="button" class="rxr-btn rxr-back" data-twod12="rxBack" aria-label="Move ${esc(b.back.name)} back ${b.back.squares} sq., refunded">${fa("rotate-left")}Move back</button>` : b.back?.used ? `<span class="rxr-note">${esc(b.back.name)} went back</span>` : "";
  const ft = map || back ? `<div class="rxr-ft">${st.closed ? `<span class="rxr-note">${esc(st.closed)}</span>` : ""}${back}${map ? `<button type="button" class="rxr-btn" data-twod12="rxPan" aria-label="Show it on the map">${fa("map-location-dot")}Show on map</button>` : ""}</div>` : "";
  const lead = own ? `<span class="rxr-trg"><b>${esc(b.face?.name)}</b> ${b.kind === "move" || b.kind === "stand" ? triggerWords(b) : `${esc(b.label)}${b.target?.name ? ` &rarr; ${esc(b.target.name)}` : ""}`}</span>` : "";
  return `<details class="twod12 chat rxr${own ? " rxr-line" : ""}" data-rx-chain="${esc(st.id)}"${open ? " open" : ""}><summary>${fa("bolt").replace('class="', 'class="rxr-ico ')}${lead}<span class="rxr-n">${n} Reaction${n === 1 ? "" : "s"}</span>${end.short ? `<span class="rxr-end">${end.short}</span>` : ""}${own && b.back && !b.back.used && owner ? back.replace("rxr-btn rxr-back", "rxr-btn rxr-back rxr-insum") : ""}<span class="rxr-chev">&#9654;</span></summary><ol class="rxr-steps">${trg}${used.map((r, k) => step(r, k)).join("")}${fin}</ol>${ft}</details>`;
}

/* ---- the states (made up; the names are the system's own PCs, NPCs and Reaction cards) ---- */
const F = { ave: { name: "Aveline", img: IMG.aveline, disp: 1 }, dur: { name: "Durgan", img: IMG.durgan, disp: 1 }, kae: { name: "Kaela", img: IMG.kaela, disp: 1 }, syl: { name: "Sylwen", img: IMG.sylwen, disp: 1 }, orc: { name: "Orc Warrior", img: IMG.orc, disp: -1 }, ogre: { name: "Ogre Chieftain", img: IMG.ogre, disp: -1 }, gob: { name: "Goblin Sneak 2", img: IMG.goblin, disp: -1 } };
const R = (i, who, itemName, target, o = {}) => ({ i, actorUuid: who.name, name: who.name, img: who.img, itemName, ap: 1, kind: "interrupt", moment: "damage", role: "protect", targetName: target.name, state: "use", order: i + 1, result: "done", out: {}, ...o });
const ST = { v: 2, done: true, rows: [] };
const cut = { ...ST, id: "cut", hold: true, base: { kind: "strike", label: "Overhead Smash", face: F.ogre, target: F.ave, held: 14, final: 7 }, rows: [R(0, F.dur, "Shield of Faith", F.ave, { out: { blocked: 7 } })] };
const three = { ...ST, id: "three", base: { kind: "against", label: "Stab", face: F.gob, target: F.syl }, rows: [
  R(0, F.ave, "Rebuke", F.gob, { kind: "trigger", moment: "actionRoll", role: "", out: {} }),
  R(1, F.kae, "Snap Shot", F.gob, { kind: "trigger", moment: "actionRoll", role: "attack", out: { tier: 3, down: true } }),
  R(2, F.syl, "Take the Opening", F.gob, { kind: "trigger", moment: "actionRoll", role: "attack", result: "spent", out: { spent: true, paid: true } })] };
const move = { ...ST, id: "move", base: { kind: "move", face: F.orc, squares: 4, back: { name: "Orc Warrior", squares: 2, tokenUuid: "t" } }, rows: [R(0, F.kae, "Opportunity Attack", F.orc, { moment: "movement", kind: "trigger", role: "attack", out: { tier: 2 } })] };
const stop = { ...ST, id: "stop", base: { kind: "move", face: F.orc, squares: 5 }, rows: [R(0, F.dur, "Not One Step", F.orc, { moment: "entering", kind: "interrupt", role: "attack", out: { tier: 3, disrupted: true } })] };
const never = { ...ST, id: "never", hold: true, base: { kind: "use", label: "Overhead Smash", face: F.ogre, target: F.ave, never: true }, rows: [
  R(0, F.kae, "Snap Shot", F.ogre, { moment: "actionUse", role: "attack", out: { tier: 3, crit: true, down: true } }), R(1, F.dur, "Shield Wall", F.ave, { moment: "actionUse", result: "spent", out: { spent: true, paid: true } })] };
const bare = { ...ST, id: "bare", base: { kind: "against", label: "Reckless Charge", face: F.orc, target: F.kae }, rows: [R(0, F.dur, "Bulwark of Faith", F.kae, { kind: "trigger", moment: "actionRoll", out: {} })] };

/* ---- the chat around it ---- */
const li = html => `<li class="chat-message message flexcol"><div class="message-content">${html}</div></li>`, chat = (...h) => `<ol id="chat-log" class="mk-chat">${h.filter(Boolean).map(li).join("")}</ol>`;
const pair = (cap1, a, cap2, b, more = "") => `<div class="mk-row"><div><div class="mk-cap2">${cap1}</div>${a}</div><div><div class="mk-cap2">${cap2}</div>${b}</div>${more}</div>`;
const GM = CC.viewOf({ gm: true });
const arow = (name, total, dc, tier, o = {}) => ({ name, uuid: name, total, dc, dcLabel: "AD", tier, base: tier, crit: false, doubles: false, d1: [7], d2: [total - 7 - 3 > 12 ? 12 : Math.max(1, total - 10)], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: 3, label: "Arms" }], ...o });
const atkCard = (name, cost, target, total, dc, tier, out) => CC.cardContent({ kind: "attack", name, freq: "atwill", cost, traitsHtml: "", tline: { targets: "One creature", dist: "Weapon", names: [target] }, hasDamage: true, outcomes: out ?? { 1: { parts: [], riders: [] }, 2: { parts: [{ pool: "B", t: "2d6", sub: "Bl" }], riders: [] }, 3: { parts: [{ pool: "B", t: "3d6", sub: "Bl" }], riders: ["Prone"] } }, rows: [arow(target, total, dc, tier)] }, GM);
const dmgCard = (name, target, total, took, state = "") => CC.cardContent({ kind: "dmg", name, nl: false, groups: [{ tier: 2, comps: [{ pool: "B", sub: "Bl", total, formula: "2d6", dice: [{ faces: 6, results: [5, 6] }], src: name }], riders: [], rows: [0] }], rows: [{ name: target, mods: [], applied: took === null ? null : { took: { B: took, M: 0 }, state, factor: 1 } }] }, GM);
const tick = (who, name, before, after) => TK.tickerHtml(who, [TK.makeLine("act", name, before, after, 4)]);
const solo = async name => PV.soloChatHtml(await AC.buildSoloCard(item(name)));
const both = (st, o) => [reportHtml(st, o), reportHtml(st, { ...o, open: true })];

{ const [c, o] = both(cut), pre = [tick("Ogre Chieftain", "Overhead Smash", 4, 2), atkCard("Overhead Smash", "2 AP", "Aveline", 17, 14, 2), await solo("Shield of Faith")], d = dmgCard("Overhead Smash", "Aveline", 14, 7);
  await draw("cut", "1. One Reaction cut the damage (a held damage: the report sits under the damage card). Chat, top to bottom: the Turn Log line, the attack's card, the Reaction's own card, the damage card with the report", () => pair("Closed", chat(...pre, d + c), "Open", chat(...pre, d + o))); }
{ const [c, o] = both(three), a = atkCard("Stab", "1 AP", "Sylwen", 15, 13, 2), post = [await solo("Rebuke"), atkCard("Snap Shot", "1R", "Goblin Sneak 2", 21, 12, 3)];
  await draw("three", "2. Three Reactions in order, one with a Tier, one spent without effect (after an attack roll: the report sits under the attack's card; the Reactions' own cards follow it in chat)", () => pair("Closed", chat(tick("Goblin Sneak 2", "Stab", 4, 3), a + c, ...post), "Open", chat(tick("Goblin Sneak 2", "Stab", 4, 3), a + o, ...post))); }
{ const [c, o] = both(move, { own: true }), post = [atkCard("Opportunity Attack", "1R", "Orc Warrior", 16, 14, 2)], mv = TK.tickerHtml("Orc Warrior", [TK.makeLine("move", "Advance", 4, 3, 4)]);
  await draw("move", "3. A movement (no card to sit under: one thin chat line that opens the same way; Move back and Show on map are in its foot). The third: what the mover's owner sees once it went back", () => pair("Closed", chat(mv, c, ...post), "Open", chat(mv, o, ...post), `<div><div class="mk-cap2">Open, after Move back</div>${chat(mv, reportHtml({ ...move, base: { ...move.base, back: { ...move.base.back, used: true } } }, { own: true, open: true }), ...post)}</div>`)); }
{ const [c, o] = both(stop, { own: true }), post = [atkCard("Not One Step", "1R", "Orc Warrior", 22, 14, 3)], mv = TK.tickerHtml("Orc Warrior", [TK.makeLine("move", "Advance", 4, 3, 4)]);
  await draw("stop", "4a. A movement a Reaction stopped", () => pair("Closed", chat(mv, c, ...post), "Open", chat(mv, o, ...post))); }
{ const [c, o] = both(never, { own: true }), post = [atkCard("Snap Shot", "1R", "Ogre Chieftain", 24, 14, 3)];
  await draw("never", "4b. An Action that never happened (its user went Down before it: it has no card, so the report is its own line and names the Action)", () => pair("Closed", chat(tick("Ogre Chieftain", "Overhead Smash", 4, 2), c, ...post), "Open", chat(tick("Ogre Chieftain", "Overhead Smash", 4, 2), o, ...post))); }
{ const [c, o] = both(bare), a = atkCard("Reckless Charge", "2 AP", "Kaela", 18, 15, 2), post = [await solo("Bulwark of Faith")];
  await draw("bare", "5. No recorded result (the Reaction rolled nothing and took nothing off): the step says \"Used\", the closed line only counts", () => pair("Closed", chat(a + c, ...post), "Open", chat(a + o, ...post))); }
{ const cancelled = { ...cut, id: "can", cancelled: true, base: { ...cut.base, final: undefined }, rows: cut.rows.map(r => ({ ...r, result: "", out: {} })) }, d = dmgCard("Overhead Smash", "Aveline", 14, 14);
  await draw("cancel", "6. The GM cancelled the Reactions: the damage lands as rolled", () => pair("Closed", chat(d + reportHtml(cancelled)), "Open", chat(d + reportHtml(cancelled, { open: true })))); }
await draw("today", "Today, for comparison: the list the system writes under a card (stackpanel.mjs chainSummaryHtml) and the separate resolved card (moment.mjs doneHtml: folded, then unfolded), from the same states", async () => { const MO = await import("../../twod12/module/moment.mjs");
  const col = r => MO.PALETTE?.[r.i] ?? "#f0b54a", fix = st => ({ ...st, rows: st.rows.map(r => ({ ...r, color: col(r), targetImg: Object.values(F).find(f => f.name === r.targetName)?.img ?? "", targetDisp: -1 })) });
  const un = h => h.replace('class="twod12 chat rx2 rx-done"', 'class="twod12 chat rx2 rx-done open"');
  return `<div class="mk-row">${chat(atkCard("Stab", "1 AP", "Sylwen", 15, 13, 2) + SP.chainSummaryHtml(three))}${chat(MO.rxCardHtml(fix(cut)), un(MO.rxCardHtml(fix(cut))))}${chat(MO.rxCardHtml(fix(move)), un(MO.rxCardHtml(fix(move))))}</div>`; });
await ready();
