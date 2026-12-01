// The Turn tracker mockups (playtest 19).  node build.mjs [shoot]   (in foundry/mockups/turn-tracker/)
// "Today" = the dock and the End of Turn line drawn by the system's own pure functions (turndock.mjs dockModel / dockHtml / endCardHtml,
// ticker.mjs makeLine, fed the lines combat.mjs setAP and move.mjs write) and styled by the system's stylesheets in system.json's order.
// "A", "B", "C" = the three designs, markup written here (classes .tt-*), styled by tracker.css (tokens of styles/tokens.css only).
// Writes index.html with only the stylesheet rules the page uses (Chromium says which match), fonts from Google Fonts, then checks that
// every Today figure draws the same with the trimmed CSS as with the full CSS, in both themes, and looks at the page at 1400 and 420 px.
// "shoot": also mockup-dark.png and mockup-light.png (2x). Nothing under foundry/twod12 is changed.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const ST = join(HERE, "../../twod12/styles/");
const MOD = join(HERE, "../../twod12/module/");
const FONTS = join(HERE, "../../../book/rules-assets/");
const TMP = mkdtempSync(join(process.env.TT_TMP ?? tmpdir(), "turntracker-"));
const { dockModel, dockHtml, endCardHtml, onRows } = await import("file://" + MOD + "turndock.mjs");
const { makeLine } = await import("file://" + MOD + "ticker.mjs");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ================================================================ TODAY: the system's own functions, fed as the code feeds them
   Kaela, round 2. At the end of her round 1 turn she regained 4 AP; in Orc Warrior's turn she used Overwatch (1R): 3 left for her turn.
   Her turn: Mark Quarry (1 AP), Advance (1 AP, 4 squares; Orc Warrior reacts with Rebuke), then Overwatch (1R) on her own turn when
   Goblin Sneak 1 slips away. 0 AP left. */
const R0 = { b: 0, a: 0 };   // combat.mjs setAP always passes a Reaction Point line ({ b: getRAP, a: getRAP }): 0 since v0.0.535
const L = {
  start: makeLine("start", "Turn start", 3, 3, 4, R0),          // startTurn: setAP(c, have + quickened, "start of turn"): from 3 to 3, "+0"
  mark: makeLine("act", "Mark Quarry", 3, 2, 4, R0),
  advLive: { ...makeLine("move", "Advance", 2, 1, 4), live: true, g: 6 },   // move.mjs logLive (no Reaction Point line)
  adv: { ...makeLine("move", "Advance", 2, 1, 4), sq: 4 },               // move.mjs logMoveDone
  over: makeLine("react", "Overwatch", 1, 0, 4, R0),              // setAP on her own turn with reaction: true
  regain: makeLine("start", "AP regained", 0, 4, 4, R0),          // regainAtTurnEnd: setAP(c, 4, "end of turn"): a "start" line, which resets the log
};
const rebuke = { who: "Orc Warrior", line: makeLine("react", "Rebuke", 3, 2, 4, R0) };   // the Orc's own Turn Log line, stamped with Kaela's turn
const slip = { who: "Goblin Sneak 1", line: makeLine("react", "Slip Away", 3, 3, 3, R0) };
const fx = [
  { name: "Frightened", disabled: false, flags: { duration: { type: "rounds", rounds: 2 }, remaining: 2 } },
  { name: "Hunter's Focus", disabled: false, flags: {} },
];
const on = onRows(fx, { guard: 3, apGuard: 0 });
const ticks = [{ name: "Frightened", on: "Kaela", step: "tick", rem: 1 }, { name: "Hindered", on: "Goblin Sneak 1", step: "end", rem: 0 }];
const M = (lines, { ap, reacts = [], live = null } = {}) => dockModel({ who: "Kaela", round: 2, lines, reacts, live, ticks, on, apGuard: 0, ap, rap: 0, max: 4, rapMax: 0 });
const mStart = M([L.start], { ap: 3 });
const mMove = M([L.start, L.mark, L.advLive], { ap: 1, reacts: [rebuke], live: { sq: 2.5 } });
const mAfter = M([L.start, L.mark, L.adv, L.over], { ap: 0, reacts: [rebuke, slip] });
// the End of Turn line, both ways the code can read it (turndock.mjs postTurnEnd and combat.mjs regainAtTurnEnd both run on combatTurnChange)
const mEndRegain = M([L.regain], { ap: 4 });   // the regain's update landed first: the log is only "AP regained +4", the pips are next turn's 4
const mEndRows = M([L.start, L.mark, L.adv, L.over], { ap: 0, reacts: [rebuke, slip] });
const durganEnd = dockModel({ who: "Durgan", round: 2, lines: [makeLine("start", "AP regained", 1, 4, 4, R0)], ticks: [], on: [], ap: 4, rap: 0, max: 4, rapMax: 0 });

const SHIELD = '<i class="fa-solid fa-shield-halved"></i>';
const today = {
  folded: dockHtml(mStart, false),
  start: dockHtml(mStart, true),
  move: dockHtml(mMove, true),
  after: dockHtml(mAfter, true),
  endRegain: endCardHtml(mEndRegain),
  endRows: endCardHtml(mEndRows),
  durgan: endCardHtml(durganEnd),
};
const dockT = html => `<div class="twod12-dockwrap">${html}</div>`;
const msgT = (html, open = false) => `<li class="chat-message message flexcol cm"><div class="message-content">${open ? html.replace("<details ", "<details open ") : html}</div></li>`;

/* ================================================================ THE DESIGNS: one scenario, drawn three ways */
const S = {
  who: "Kaela", round: 2, regained: 4, start: 3,
  before: [{ n: "Overwatch", c: 1, turn: "Orc Warrior's turn" }],
};
// the steps of her turn, in order; who: another creature's Reaction (not paid from her AP)
const E = {
  mark: { k: "act", n: "Mark Quarry", c: 1 },
  advLive: { k: "move", n: "Advance", c: 1, sq: 2.5, of: 6, live: true },
  adv: { k: "move", n: "Advance", c: 1, sq: 4, of: 6 },
  rebuke: { k: "other", who: "Orc Warrior", n: "Rebuke", c: "1R" },
  slip: { k: "other", who: "Goblin Sneak 1", n: "Slip Away", c: "0R" },
  over: { k: "react", n: "Overwatch", c: 1 },
};
const TICKS = [{ n: "Frightened", on: "Kaela", txt: "2 → 1 rd", done: "1 rd left" }, { n: "Hindered", on: "Goblin Sneak 1", txt: "ends", done: "ended", end: true }];
const ON = [{ n: "Frightened", b: "2 rd" }, { n: "Hunter's Focus", b: "" }, { n: "Guard 3", guard: true }];
const ICON = { act: "✦", move: "➤", react: "↺", other: "↺", start: "◆" };
const left = (start, steps) => start - steps.filter(s => s.k !== "other").reduce((t, s) => t + s.c, 0);
const nm = s => s.k === "move" ? `${s.n} ${s.sq}${s.live ? ` of ${s.of}` : ""} sq` : (s.k === "other" ? `${s.who}: ${s.n}` : s.n);
const cost = s => s.k === "react" ? `−${s.c}R` : (s.k === "other" ? s.c : `−${s.c}`);
const chev = (end = false) => `<span class="tt-chev">${end ? "▶" : "▲"}</span>`;
const liveDot = '<span class="tt-live" aria-label="Still moving"></span>';
const whyStart = st => st.before?.length
  ? `${st.regained} regained at the end of round ${st.round - 1}; ${st.before.map(b => `${b.n} (${b.c}R) in ${b.turn}`).join(", ")}`
  : (st.zero ?? `${st.regained} regained at the end of round ${st.round - 1}`);
const sections = ({ who = "Kaela", done = false, ticks = TICKS, onList = ON } = {}) =>
  (ticks.length ? `<div class="tt-sec">${done ? "When the turn ended" : "At the end of this turn"}</div>${ticks.map(t => `<div class="tt-r tt-x"><span class="tt-ic">⏳</span><span class="tt-nm">${esc(t.n)} <span class="tt-on">on ${esc(t.on)}</span></span><span class="tt-bd${t.end ? " end" : ""}">${esc(done ? t.done : t.txt)}</span></div>`).join("")}` : "")
  + (onList ? `<div class="tt-sec">On ${esc(who)}</div>${onList.map(o => `<div class="tt-r tt-x"><span class="tt-ic${o.guard ? " gd" : ""}">${o.guard ? SHIELD : "●"}</span><span class="tt-nm${o.guard ? " gd" : ""}">${esc(o.n)}</span>${o.b ? `<span class="tt-bd">${esc(o.b)}</span>` : "<span></span>"}</div>`).join("")}` : "");
const regainRow = (n, why = "") => `<div class="tt-sec">After the turn</div><div class="tt-r tt-x"><span class="tt-ic ap">◆</span><span class="tt-nm">Regained <b class="tt-apn">${n} AP</b> for the next turn${why ? ` <span class="tt-on">(${esc(why)})</span>` : ""}</span><span></span></div>`;
const frame = (cls, head, body, open) => `<div class="twod12 tt ${cls}${open ? " open" : ""}"><div class="tt-hd">${head}</div>${open && body ? `<div class="tt-body">${body}</div>` : ""}</div>`;
const endFrame = (cls, head, body, open) => `<div class="twod12 tt tt-end ${cls}${open ? " open" : ""}"><div class="tt-hd">${head}</div>${open ? `<div class="tt-body">${body}</div>` : ""}</div>`;
const title = (who, round) => `<span class="tt-ttl">${esc(who)}'s Turn</span><span class="tt-rd">Round ${round}</span>`;

/* ---- A: the count. Numbers only: each line says what it cost and what is left after it. */
const A = {
  rows(st, steps, done = false) {
    let n = st.start;
    const head = `<div class="tt-r tt-colh"><span></span><span></span><span class="tt-c">AP</span><span class="tt-lf">left</span></div>`;
    const first = `<div class="tt-r tt-first"><span class="tt-ic ap">◆</span><span class="tt-nm">Started with ${st.start} AP<small>${esc(whyStart(st))}</small></span><span class="tt-c"></span><span class="tt-lf">${st.start}</span></div>`;
    const rows = steps.map(s => {
      if (s.k === "other") return `<div class="tt-r tt-oth"><span class="tt-ic rx">${ICON.other}</span><span class="tt-nm">${esc(nm(s))} <span class="tt-on">(its ${esc(s.c)})</span></span><span class="tt-c"></span><span class="tt-lf"></span></div>`;
      n -= s.c;
      const live = s.live && !done;
      return `<div class="tt-r${live ? " now" : ""}"><span class="tt-ic ${s.k === "move" ? "mv" : s.k === "react" ? "rx" : "ap"}">${ICON[s.k]}</span><span class="tt-nm">${esc(nm(s))}${live ? liveDot : ""}</span><span class="tt-c">${cost(s)}</span><span class="tt-lf">${n}</span></div>`;
    }).join("");
    return `<div class="tt-led">${head}${first}${rows}</div>`;
  },
  dock(st, steps, open, { onList = ON, ticks = TICKS } = {}) {
    const n = left(st.start, steps);
    const sum = st.start === 0 ? `<span class="tt-sum"><b class="tt-apn">0 AP</b>, no Action</span>` : `<span class="tt-sum"><b class="tt-apn">${n}</b> of ${st.start} AP left</span>`;
    return frame("tA", `${title(st.who, st.round)}<span class="tt-sp">${sum}${chev()}</span>`, this.rows(st, steps) + sections({ who: st.who, onList, ticks }), open);
  },
  end(st, steps, open, { regain = 4, why = "", ticks = TICKS, onList = ON } = {}) {
    const spent = st.start - left(st.start, steps), lost = left(st.start, steps);
    const sum = `<span class="tt-sum">${spent} of ${st.start} AP spent${lost ? ` · <span class="tt-lost">${lost} lost</span>` : ""}</span>`;
    return endFrame("tA", `<span class="tt-ttl">End of ${esc(st.who)}'s Turn</span><span class="tt-sp">${sum}${chev(true)}</span>`,
      this.rows(st, steps, true) + sections({ who: st.who, done: true, ticks, onList }) + regainRow(regain, why), open);
  },
};

/* ---- B: the AP bar. The AP regained at the end of the last turn as one bar; each spent AP is named by what spent it, in order. */
const B = {
  bar(st, steps, { small = false, done = false, lostLbl = "lost" } = {}) {
    const segs = [];
    for (const b of st.before ?? []) segs.push({ cls: "pre", lbl: b.n, sub: "before", span: b.c });
    for (const s of steps) if (s.k !== "other") segs.push({ cls: s.k === "move" ? `mv${s.live && !done ? " live" : ""}` : (s.k === "react" ? "rx" : "sp"), lbl: s.k === "move" ? `${s.n} ${s.sq}${s.live && !done ? `/${s.of}` : ""} sq` : s.n, ic: ICON[s.k], span: s.c });
    const n = left(st.start, steps);
    for (let i = 0; i < n; i++) segs.push({ cls: done ? "lost" : "left", lbl: done ? lostLbl : "", span: 1 });
    const tot = Math.max(st.regained, segs.reduce((t, s) => t + s.span, 0));
    return `<div class="tt-bar${small ? " sm" : ""}" style="grid-template-columns:repeat(${tot},1fr)">${segs.map(s => `<span class="tt-seg ${s.cls}" style="grid-column:span ${s.span}">${small ? "" : `<span>${esc(s.lbl)}</span>`}</span>`).join("")}</div>`;
  },
  others(steps) {
    const o = steps.filter(s => s.k === "other");
    return o.length ? `<div class="tt-sec">Other creatures' Reactions</div>${o.map(s => `<div class="tt-r tt-x"><span class="tt-ic rx">${ICON.other}</span><span class="tt-nm">${esc(nm(s))}</span><span class="tt-bd">${esc(s.c)}</span></div>`).join("")}` : "";
  },
  note(st) { return `<div class="tt-note">${st.start === 0 ? esc(st.zero) : `Started with <b class="tt-apn">${st.start} AP</b>${st.before?.length ? `: ${esc(st.before.map(b => `${b.n} (${b.c}R) was paid in ${b.turn}`).join(", "))}.` : "."}`}</div>`; },
  dock(st, steps, open, { onList = ON, ticks = TICKS } = {}) {
    const n = left(st.start, steps);
    const sum = st.start === 0 ? `<span class="tt-sum"><b class="tt-apn">0 AP</b></span>` : `<span class="tt-sum"><b class="tt-apn">${n}</b> left</span>`;
    return `<div class="twod12 tt tB${open ? " open" : ""}"><div class="tt-hd">${title(st.who, st.round)}<span class="tt-sp">${sum}${chev()}</span></div>${this.bar(st, steps)}${open ? `<div class="tt-body">${this.note(st)}${this.others(steps)}${sections({ who: st.who, onList, ticks })}</div>` : ""}</div>`;
  },
  end(st, steps, open, { regain = 4, why = "", ticks = TICKS, onList = ON } = {}) {
    const lost = left(st.start, steps);
    return `<div class="twod12 tt tt-end tB${open ? " open" : ""}"><div class="tt-hd"><span class="tt-ttl">End of ${esc(st.who)}'s Turn</span><span class="tt-sp">${open ? "" : this.bar(st, steps, { small: true, done: true })}${lost ? `<span class="tt-sum"><span class="tt-lost">${lost} lost</span></span>` : ""}${chev(true)}</span></div>${open ? `${this.bar(st, steps, { done: true })}<div class="tt-body">${this.note(st)}${this.others(steps)}${sections({ who: st.who, done: true, ticks, onList })}${regainRow(regain, why)}</div>` : ""}</div>`;
  },
};

/* ---- C: the pips, corrected. Today's layout; the pips count this turn's AP only (no Reaction Point, no "+0"). */
const pips = (n, of, spentNow = 0) => `<span class="tt-pips">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? "on" : (i < n + spentNow ? "sp" : "")}"></i>`).join("")}</span>`;
const C = {
  rows(st, steps, done = false) {
    let n = st.start;
    const first = `<div class="tt-r tt-first"><span class="tt-ic ap">◆</span><span class="tt-nm">Started with ${st.start} AP<small>${esc(whyStart(st))}</small></span>${st.start ? pips(n, st.start) : "<span></span>"}</div>`;
    return first + steps.map(s => {
      if (s.k === "other") return `<div class="tt-r tt-oth"><span class="tt-ic rx">${ICON.other}</span><span class="tt-nm">${esc(nm(s))} <span class="tt-on">(its ${esc(s.c)})</span></span><span></span></div>`;
      n -= s.c;
      const live = s.live && !done;
      return `<div class="tt-r${live ? " now" : ""}"><span class="tt-ic ${s.k === "move" ? "mv" : s.k === "react" ? "rx" : "ap"}">${ICON[s.k]}</span><span class="tt-nm">${esc(nm(s))} <span class="tt-cst">${cost(s)}</span>${live ? liveDot : ""}</span>${pips(n, st.start, s.c)}</div>`;
    }).join("");
  },
  dock(st, steps, open, { onList = ON, ticks = TICKS } = {}) {
    const n = left(st.start, steps);
    const sum = st.start === 0 ? `<span class="tt-sum"><b class="tt-apn">0 AP</b></span>` : `${pips(n, st.start)}<span class="tt-sum"><b class="tt-apn">${n}</b>/${st.start}</span>`;
    return frame("tC", `${title(st.who, st.round)}<span class="tt-sp">${sum}${chev()}</span>`, `<div class="tt-led">${this.rows(st, steps)}</div>` + sections({ who: st.who, onList, ticks }), open);
  },
  end(st, steps, open, { regain = 4, why = "", ticks = TICKS, onList = ON } = {}) {
    const n = left(st.start, steps);
    const sum = `${pips(0, st.start, st.start - n)}${n ? `<span class="tt-sum"><span class="tt-lost">${n} lost</span></span>` : ""}`;
    return endFrame("tC", `<span class="tt-ttl">End of ${esc(st.who)}'s Turn</span><span class="tt-sp">${sum}${chev(true)}</span>`,
      `<div class="tt-led">${this.rows(st, steps, true)}</div>` + sections({ who: st.who, done: true, ticks, onList }) + regainRow(regain, why), open);
  },
};

const DURGAN = { who: "Durgan", round: 2, regained: 4, start: 4, before: [] };
const DURGAN_STEPS = [{ k: "act", n: "Judge", c: 1 }, { k: "act", n: "Smite", c: 2 }];
const SNEAK = { who: "Goblin Sneak 2", round: 2, regained: 3, start: 0, before: [], zero: "Dazed 3 in Durgan's turn took the 3 AP it had regained (a Minion); then Dazed ended." };
const steps = {
  start: [], mark: [E.mark], move: [E.mark, E.advLive, E.rebuke], after: [E.mark, E.adv, E.rebuke, E.slip, E.over],
};

/* ================================================================ the page */
const fig = (cap, html, cls = "") => `<figure class="fig ${cls}"><figcaption>${cap}</figcaption><div class="col">${html}</div></figure>`;
const dockFig = (cap, html) => fig(cap, `<div class="ttwrap">${html}</div><div class="inp">Chat input</div>`, "dockfig");
const msgFig = (cap, html) => fig(cap, `<ol class="log">${html}</ol>`, "msgfig");
const msg = html => `<li class="cm"><div class="message-content">${html}</div></li>`;
const fade = `<li class="cm fade"><div class="cmh">Orc Warrior</div><div class="cmt">Rebuke → Kaela: Tier 1, 4 Vigor damage.</div></li>`;

const todaySec = `
<section id="today"><h2>Today (v0.0.588), exact</h2>
<p class="lead">Drawn by the system's own functions (<code>turndock.mjs</code> <code>dockHtml</code> / <code>endCardHtml</code>, <code>ticker.mjs</code> <code>makeLine</code>), fed the lines <code>combat.mjs</code> <code>setAP</code> and <code>move.mjs</code> write, with the system's stylesheets. Only the chat column around them is a stand-in. Kaela, round 2: she regained 4 AP at the end of round 1, used Overwatch (1R) in Orc Warrior's turn, so her turn starts with 3. She uses Mark Quarry (1 AP), Advances 4 squares (Orc Warrior reacts with Rebuke), then uses Overwatch (1R) when Goblin Sneak 1 slips away. 0 AP left.</p>
<div class="figs">
${dockFig("Folded, at her turn's start", dockT(today.folded))}
${dockFig("Unfolded, at her turn's start", dockT(today.start))}
${dockFig("Unfolded, Advance under way", dockT(today.move))}
${dockFig("Unfolded, after Overwatch on her turn", dockT(today.after))}
${msgFig("End of Turn line, folded (likely)", fade + msgT(today.endRegain))}
${msgFig("End of Turn line, opened (likely: the regain wrote first)", msgT(today.endRegain, true))}
${msgFig("End of Turn line, opened (if it read the turn first)", msgT(today.endRows, true))}
${msgFig("Durgan's End of Turn line (1 AP left, regained to 4)", msgT(today.durgan, true))}
</div></section>`;

const wrong = `
<section id="wrong"><h2>What today shows that is wrong now</h2>
<ol class="wrong">
<li><b>The pips read as AP kept.</b> The header and every row draw 4 pips (the old "most AP"), filled for the AP left. On the End of Turn line the header pips are the AP <i>after</i> the regain (4 filled), so a turn that spent everything reads "4 kept". Since v0.0.535 nothing is kept: the AP left are lost.</li>
<li><b>"Turn start +0" (or "+1" while Quickened)</b> opens every turn: the old regain at the turn's start, now always +0. The AP are regained at the <i>end</i> of a turn.</li>
<li><b>"AP regained +4" is logged as a turn start</b> (◆, AP blue) and, like every start line, it <b>wipes the Turn Log</b>. Both <code>regainAtTurnEnd</code> and <code>postTurnEnd</code> run on <code>combatTurnChange</code>; the regain's update is sent first, so the End of Turn line most likely shows only "AP regained +4" and loses the turn's Actions (from the code; not seen in Foundry).</li>
<li><b>Why a turn starts with 3 is lost.</b> The Reaction Kaela paid in Orc Warrior's turn goes into her log after the regain, then her "Turn start" line wipes it. The dock shows 3 pips of 4 with no reason.</li>
<li><b>The Reaction Point diamond</b> is still drawn after every row's pips (setAP always passes a Reaction Point line); there is no Reaction Point since v0.0.535.</li>
<li><b>Other creatures' Reactions</b> show <i>their</i> AP pips inside Kaela's turn, and they are listed after all her rows, not where they happened.</li>
<li><b>Dead but still wired:</b> the "Guard N (unused AP)" rows (<code>apGuard</code>, always 0 since v0.0.535) and the "unused AP" book link; the pip count reads a flag no code writes (<code>apMax</code>) and falls back to 2 for a Minion (3 now) and 6 for a Boss.</li>
<li><b>Style (STYLE-3):</b> "Turn" and the section heads are small-capital serif micro-labels; the badges are boxes inside the box.</li>
</ol></section>`;

const designSec = (key, D, name, does, costs) => `
<section id="d${key}" class="design"><h2>${key}. ${name}</h2>
<p class="lead"><b>Does:</b> ${does} <b>Costs:</b> ${costs}</p>
<div class="figs">
${dockFig("Turn start, 3 AP (folded)", D.dock(S, steps.start, false))}
${dockFig("Turn start, 3 AP (unfolded)", D.dock(S, steps.start, true))}
${dockFig("Durgan's turn start, 4 AP (folded)", D.dock(DURGAN, [], false))}
${dockFig("A turn begun with 0 AP (unfolded)", D.dock(SNEAK, [], true, { onList: [{ n: "Frightened", b: "1 rd" }], ticks: [{ n: "Frightened", on: "Goblin Sneak 2", txt: "ends", done: "ended", end: true }] }))}
${dockFig("After Mark Quarry (folded)", D.dock(S, steps.mark, false))}
${dockFig("Advance under way (unfolded)", D.dock(S, steps.move, true))}
${dockFig("After Overwatch, a Reaction on her turn (unfolded)", D.dock(S, steps.after, true))}
${msgFig("End of Kaela's Turn, folded", fade + msg(D.end(S, steps.after, false)))}
${msgFig("End of Kaela's Turn, opened", msg(D.end(S, steps.after, true)))}
${msgFig("End of Durgan's Turn, 1 AP lost, Slowed 1 (folded, then opened)", msg(D.end(DURGAN, DURGAN_STEPS, false, { regain: 3, why: "Slowed 1", ticks: [], onList: null })) + msg(D.end(DURGAN, DURGAN_STEPS, true, { regain: 3, why: "Slowed 1", ticks: [], onList: null })))}
</div></section>`;

const body = `
<header class="pgh"><h1>Turn Tracker</h1><p class="lead">The Turn dock as an "X's Turn" tracker (playtest 19). Today, what is wrong with it, then three designs drawn in the same states. Fixed at the bottom of the chat as today; the End of Turn line is the chat message posted when a turn ends. The decisions: <code>README.md</code>.</p>
<div class="ctl" role="group" aria-label="Theme"><button type="button" data-theme="dark" class="on">Dark</button><button type="button" data-theme="light">Light</button></div>
<nav class="toc"><a href="#today">Today</a><a href="#wrong">What is wrong</a><a href="#dA">A. The count</a><a href="#dB">B. The AP bar</a><a href="#dC">C. The pips, corrected</a></nav></header>
${todaySec}
${wrong}
${designSec("A", A, "The count",
  "numbers only. The folded line says <i>1 of 3 AP left</i>; unfolded, every line has what it cost and what is left after it, starting from the AP the turn began with and why. The End of Turn line says how many were spent and lost, and ends with the AP regained for the next turn.",
  "no pips anywhere (the HUD keeps its own); two narrow number columns in a 290 px dock.")}
${designSec("B", B, "The AP bar",
  "the 4 AP regained at the end of the last turn as one bar under the title, folded or not. Each spent AP carries the name of what spent it, in order; the ones paid before the turn are hatched (here Overwatch in Orc Warrior's turn), the ones left are AP blue. On the End of Turn line, the ones left say <i>lost</i>.",
  "a name wraps to two lines in a narrow segment (4 AP fits; 6 while Quickened is tight, and a long name is cut); the folded dock is two lines tall; an Action's exact cost is read from the segments, not written.")}
${designSec("C", C, "The pips, corrected",
  "today's layout with what is wrong removed: the pips count this turn's AP only (3 pips for a turn begun with 3), a spent pip is ringed on the line that spent it, no Reaction Point, no \"+0\"; the first line says what the turn started with and why; other creatures' Reactions sit where they happened, without pips.",
  "the least code; pips are still a count to read rather than a number, which is how today's were misread.")}
<footer class="pgf">Built by <code>node build.mjs</code> (foundry/mockups/turn-tracker) from the system's functions and stylesheets plus <code>tracker.css</code>. Icons of Font Awesome are drawn as a plain shape here.</footer>`;

const SCRIPT = `<script>
for (const b of document.querySelectorAll(".ctl button")) b.addEventListener("click", () => {
  document.body.classList.toggle("theme-dark", b.dataset.theme === "dark"); document.body.classList.toggle("theme-light", b.dataset.theme === "light");
  for (const o of document.querySelectorAll(".ctl button")) o.classList.toggle("on", o === b);
});
if (new URLSearchParams(location.search).get("theme") === "light") document.querySelector('[data-theme="light"]').click();
for (const s of document.querySelectorAll("summary")) s.addEventListener("click", e => e.preventDefault());
for (const h of document.querySelectorAll(".tt-hd, .td-hd")) h.addEventListener("click", e => e.preventDefault());
</script>`;
const GF = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,200..900;1,200..900&family=Source+Serif+4:wght@200..900&display=swap">`;
const head = css => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Turn Tracker</title>
${GF}
<style>${css}</style>
</head><body class="theme-dark pg">${body}${SCRIPT}</body></html>`;

const SYS = ["system.css", "theme.css", "tokens.css", "primitives.css", "cards-chat.css", "stack.css", "items-dialogs.css", "actor-sheets.css", "hud.css", "chrome.css", "overlays.css"];
const sysCss = SYS.map(f => readFileSync(join(ST, f), "utf8")).join("\n");
const mine = readFileSync(join(HERE, "tracker.css"), "utf8");
const full = head(`${sysCss}\n${mine}`);
writeFileSync(join(TMP, "full.html"), full);

const LOCALFONTS = `@font-face { font-family: "Source Sans 3"; font-weight: 200 900; src: url("file://${FONTS}source-sans-3.woff2") format("woff2"); }
@font-face { font-family: "Source Sans 3"; font-weight: 200 900; font-style: italic; src: url("file://${FONTS}source-sans-3-italic.woff2") format("woff2"); }
@font-face { font-family: "Source Serif 4"; font-weight: 200 900; src: url("file://${FONTS}source-serif-4.woff2") format("woff2"); }`;
const br = await chromium.launch();
const open = async (file, theme = "dark", width = 1400, scale = 1) => {
  const p = await br.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: scale });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto("file://" + file + (theme === "light" ? "?theme=light" : ""));
  await p.addStyleTag({ content: LOCALFONTS }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  return p;
};

// ---- trim: keep only the rules whose selectors match something on the page (either theme; :hover and the like stripped first)
const parseCss = css => {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  const readTo = stops => { let d = 0, q = null, o = ""; for (; i < css.length; i++) { const c = css[i]; if (q) { o += c; if (c === "\\") { o += css[++i]; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; o += c; continue; } if (c === "(") d++; if (c === ")") d--; if (!d && stops.includes(c)) return o; o += c; } return o; };
  const block = () => { let d = 0, o = ""; for (; i < css.length; i++) { const c = css[i]; o += c; if (c === "{") d++; if (c === "}") { d--; if (!d) { i++; return o; } } } return o; };
  const nodes = () => { const out = []; for (;;) { while (i < css.length && /\s/.test(css[i])) i++; if (i >= css.length || css[i] === "}") { i++; return out; }
    const pre = readTo("{;").trim(); if (css[i] === ";") { i++; out.push({ raw: pre + ";" }); continue; }
    if (/^@(media|supports|layer|container|scope)/.test(pre)) { i++; out.push({ at: pre, kids: nodes() }); continue; }
    const body = block(); if (pre.startsWith("@")) out.push({ raw: pre + " " + body, kf: (pre.match(/^@(?:-webkit-)?keyframes\s+([\w-]+)/) ?? [])[1], ff: pre.startsWith("@font-face") }); else out.push({ sel: pre, raw: pre + " " + body }); } };
  return nodes();
};
const tree = parseCss(`${sysCss}\n${mine}`);
const sels = []; (function collect(ns) { for (const n of ns) { if (n.sel) sels.push(n.sel); if (n.kids) collect(n.kids); } })(tree);
const pf = await open(join(TMP, "full.html"));
const hit = await pf.evaluate(list => {
  const strip = s => s.replace(/::?(-webkit-[\w-]+|-moz-[\w-]+|before|after|placeholder|selection|marker|backdrop)(\([^)]*\))?/g, "").replace(/:(hover|focus-visible|focus-within|focus|active|visited|link)\b/g, "");
  const scope = s => s.replace(/:scope/g, "").replace(/:is\(\s*\)/g, "*");
  const swaps = s => [s, s.replace(/theme-light/g, "theme-dark"), s.replace(/theme-dark/g, "theme-light")];
  const one = sel => { for (const v of swaps(scope(strip(sel)))) { try { if (document.querySelector(v.trim() || "*")) return true; } catch (e) { return true; } } return false; };
  const split = s => { const out = []; let d = 0, cur = ""; for (const ch of s) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; };
  return list.map(s => split(s).some(one));
}, sels);
await pf.close();
let k = 0;
const emit = ns => ns.map(n => { if (n.sel) return hit[k++] ? n.raw + "\n" : ""; if (n.kids) { const inner = emit(n.kids); return inner ? `${n.at} {\n${inner}}\n` : ""; } if (n.ff || n.kf) return ""; return n.raw + "\n"; }).join("");
let kept = emit(tree);
const kfAll = []; (function collect(ns) { for (const n of ns) { if (n.kf) kfAll.push(n); if (n.kids) collect(n.kids); } })(tree);
kept += kfAll.filter(n => new RegExp(`animation(-name)?\\s*:[^;}]*\\b${n.kf}\\b`).test(kept)).map(n => n.raw).join("\n");
const trimmed = head(kept);
writeFileSync(join(HERE, "index.html"), trimmed);
console.log(`index.html ${(trimmed.length / 1024).toFixed(0)} KB (the full CSS would be ${(full.length / 1024).toFixed(0)} KB)`);

// ---- the check: every figure draws the same with the trimmed CSS as with the full CSS, in both themes
const snap = () => [...document.querySelectorAll(".fig .col")].map(col => { const o = col.getBoundingClientRect(); return [...col.querySelectorAll("*")].map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.className?.baseVal ?? e.className, Math.round(r.left - o.left), Math.round(r.top - o.top), Math.round(r.width), Math.round(r.height), c.color, c.backgroundColor, c.fontSize, c.fontWeight, c.fontFamily.split(",")[0], c.borderLeftColor, c.borderTopColor, c.opacity].join("|"); }); });
let bad = 0;
for (const theme of ["dark", "light"]) {
  const a = await open(join(TMP, "full.html"), theme), b = await open(join(HERE, "index.html"), theme);
  for (const p of [a, b]) await p.addStyleTag({ content: "*{animation:none!important}" });
  const As = await a.evaluate(snap), Bs = await b.evaluate(snap);
  As.forEach((col, i) => { const d = col.map((x, j) => x !== Bs[i][j] ? x + "  <>  " + Bs[i][j] : null).filter(Boolean); if (d.length || col.length !== Bs[i].length) { bad++; if (bad < 6) console.log(theme, "figure", i, "differs", d.slice(0, 3)); } });
  console.log(theme, As.length, "figures compared");
  await a.close(); await b.close();
}
console.log(bad ? `${bad} figures differ between the trimmed and the full CSS` : "ok: every figure draws the same with the trimmed CSS");

// ---- the 1400 px and 420 px views: horizontal overflow, and any text cut inside a dock
for (const [w, t] of [[1400, "dark"], [1400, "light"], [420, "dark"], [420, "light"]]) {
  const q = await open(join(HERE, "index.html"), t, w);
  await q.screenshot({ path: join(TMP, `v${w}-${t}.png`), fullPage: true });
  const info = await q.evaluate(() => ({ sw: document.documentElement.scrollWidth, cut: [...document.querySelectorAll(".tt-hd, .td-hd, .twod12.chat.turnend > summary")].filter(e => e.scrollWidth > e.clientWidth + 1).length }));
  console.log(`view ${w} ${t}: scrollWidth ${info.sw}, headers cut: ${info.cut}`);
  await q.close();
}

if (process.argv[2] === "shoot") {
  for (const theme of ["dark", "light"]) {
    const p = await open(join(HERE, "index.html"), theme, 1400, 2);
    await p.addStyleTag({ content: "*{animation:none!important}" });
    const h = await p.evaluate(() => document.documentElement.scrollHeight), TILE = 2000, tiles = [];
    await p.setViewportSize({ width: 1400, height: TILE });
    for (let y = 0; y < h; y += TILE) { const hh = Math.min(TILE, h - y); await p.evaluate(yy => window.scrollTo(0, yy), y); await p.waitForTimeout(120); const sy = await p.evaluate(() => window.scrollY), f = join(TMP, `t-${theme}-${tiles.length}.png`); await p.screenshot({ path: f, clip: { x: 0, y: y - sy, width: 1400, height: hh } }); tiles.push(f); }
    execFileSync("python3", ["-c", `
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ims = [Image.open(f) for f in sys.argv[2:]]
out = Image.new("RGB", (ims[0].width, sum(i.height for i in ims)))
y = 0
for i in ims:
    out.paste(i, (0, y)); y += i.height
out = out.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
out.save(sys.argv[1], optimize=True)
print(sys.argv[1], out.size)
`, join(HERE, `mockup-${theme}.png`), ...tiles], { stdio: "inherit" });
    await p.close();
  }
}
await br.close();
console.log("tmp:", TMP);
