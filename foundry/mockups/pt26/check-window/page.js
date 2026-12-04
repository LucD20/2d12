// The proposal's window, drawn in the page. Its arithmetic is the system's own calc.mjs (inlined above by build.mjs: bbCount, bbResolve,
// tierProbs); its HTML copies rolldlg.mjs (sumTerms, resultHtml, ledgerHtml, lineHtml, addRowHtml, ladderHtml) on a Check's data.
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sgn = n => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const rdSvg = (cls, path) => `<svg class="rd-pip rd-sym ${cls}" viewBox="0 0 14 14" aria-hidden="true">${path}</svg>`;
const PIP = {
  fav: rdSvg("fav", '<path d="M2 7.2L7 2.2L12 7.2L10.6 8.6L7 5L3.4 8.6Z"/><path d="M2 11.4L7 6.4L12 11.4L10.6 12.8L7 9.2L3.4 12.8Z"/>'),
  doom: rdSvg("doom", '<path d="M2 6.8L7 11.8L12 6.8L10.6 5.4L7 9L3.4 5.4Z"/><path d="M2 2.6L7 7.6L12 2.6L10.6 1.2L7 4.8L3.4 1.2Z"/>'),
  boon: rdSvg("boon", '<polygon points="7,2.2 12.2,11.4 1.8,11.4"/>'),
  bane: rdSvg("bane", '<polygon points="7,11.8 12.2,2.6 1.8,2.6"/>')
};
const CHEV = '<svg class="rd-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg>';
const QUICK = { boon: "Boon", bane: "Bane", fav: "Favored", doom: "Doomed", plus: "+1", minus: "−1" };
const MODES = [["public", "Public Roll"], ["gm", "Private GM Roll"], ["blind", "Blind GM Roll"], ["self", "Self Roll"]];

const SC = window.SCENARIOS, ST = {}, UI = { sc: SC[0].id, theme: "dark", notes: "A" };
const fresh = sc => ({ dc: sc.dc, manual: { boon: 0, bane: 0, plus: 0, minus: 0, fav: false, doom: false }, toggled: {}, fold: {}, more: {}, mode: "public" });
const scOf = () => SC.find(s => s.id === UI.sc), stOf = () => (ST[UI.sc] ??= fresh(scOf()));

/* ---- the numbers (rolldlg.mjs tally, bbFinish, bbState, lessOf, oddsOf) ---- */
const lineOn = (l, st) => st.toggled[l.id] ?? (l.start === "on");
function tally(sc, st) {
  const boonSrc = [], baneSrc = [], favBy = [], doomBy = [], m = st.manual;
  for (const l of sc.lines) {
    if (!lineOn(l, st)) continue;
    if (l.kind === "boon") boonSrc.push({ name: l.name, n: l.n, bb: l.bb || "" });
    else if (l.kind === "bane") baneSrc.push({ name: l.name, n: l.n, bb: l.bb || "" });
    else if (l.kind === "fav") favBy.push(l.name);
    else if (l.kind === "doom") doomBy.push(l.name);
  }
  if (m.boon) boonSrc.push({ name: "by hand", n: m.boon, bb: "" });
  if (m.bane) baneSrc.push({ name: "by hand", n: m.bane, bb: "" });
  if (m.fav) favBy.push("by hand");
  if (m.doom) doomBy.push("by hand");
  const n = bbCount([...boonSrc.map(x => ({ boons: x.n, bb: x.bb })), ...baneSrc.map(x => ({ banes: x.n, bb: x.bb }))]);
  const r = bbResolve(n.boons, n.banes, favBy.length > 0, doomBy.length > 0), flat = m.plus - m.minus;
  return { boonSrc, baneSrc, favBy, doomBy, boons: n.boons, banes: n.banes, flat, state: r.state, cancel: r.cancel && !r.state, bbAdd: r.add, base: sc.mod, mod: sc.mod + flat, dc: Math.max(1, Math.trunc(Number(st.dc) || 13)) };
}
function lessOf(sc, st) {
  const out = {}, used = {}, on = sc.lines.filter(l => lineOn(l, st));
  for (const l of on) {
    if (l.kind !== "boon" && l.kind !== "bane") continue;
    const k = bbKey(l.bb), n = Math.max(0, Number(l.n) || 0);
    if (!k) continue;
    const key = `${l.kind}|${k}`, have = used[key] ?? 0, kept = Math.max(0, Math.min(n, BB_LIMIT - have));
    used[key] = have + n;
    if (kept < n) out[l.id] = { kept, n, why: `${BB_NAMES[k]} ${l.kind === "boon" ? "Boons" : "Banes"} count 2 at most` };
  }
  const st2 = st.manual, fav = on.some(l => l.kind === "fav") || st2.fav, doom = on.some(l => l.kind === "doom") || st2.doom;
  if (fav && doom) for (const l of on) if (l.kind === "fav" || l.kind === "doom") out[l.id] = { kept: 0, n: 1, why: "Favored and Doomed cancel: a normal roll" };
  return out;
}
const oddsOf = k => tierProbs(k.mod + k.bbAdd, k.dc, 0, 0, k.state).map(x => Math.round(x * 100));
const ladder = d => [{ k: "t1", label: `Tier 1 · ≤${d - 1}` }, { k: "t2", label: `Tier 2 · ${d}–${d + 6}` }, { k: "t3", label: `Tier 3 · ${d + 7}+` }];
const srcNames = list => { const m = new Map(); for (const x of list) m.set(x.name, (m.get(x.name) ?? 0) + (Number(x.n) || 0)); return [...m].map(([k, n]) => (n > 1 ? `${k} ${n}` : k)).join(", "); };
const diceOf = k => (k.cancel || !k.state ? "2d12" : "3d12");

/* ---- the result box (rolldlg.mjs sumTerms, sumRowHtml, ladderHtml) ---- */
function sumTerms(sc, k) {
  const why = k.cancel ? "Favored, Doomed cancel" : k.state === "favored" ? "Favored: two highest" : k.state === "doomed" ? "Doomed: two lowest" : "";
  const terms = [{ big: diceOf(k), small: why }, { big: sgn(k.base).replace("+ ", "+ "), small: sc.attr }];
  if (k.flat) terms.push({ big: sgn(k.flat), small: "by hand" });
  if (k.boonSrc.length) terms.push({ big: `+ ${k.boons}`, small: srcNames(k.boonSrc), cls: "up", give: true });
  if (k.baneSrc.length) terms.push({ big: `− ${k.banes}`, small: srcNames(k.baneSrc), cls: "down", give: true });
  const net = k.boons - k.banes;
  if (Math.abs(net) > 4) terms.push({ big: "4 count", small: `of ${Math.abs(net)} ${net > 0 ? "Boons" : "Banes"} left`, give: true, wide: true });
  return { terms, total: k.mod + k.bbAdd };
}
const ladderHtml = k => { const o = oddsOf(k); return `<div class="rd-ladder one">${ladder(k.dc).map((s, i) => `<span class="rd-lseg ${s.k}"><span>${esc(s.label).replace("≤", '<span class="rd-le">≤</span>')} · <b class="rd-lpct">${o[i]}%</b></span></span>`).join("")}</div>`; };
function resultHtml(sc, st, k) {
  const s = sumTerms(sc, k);
  const term = t => `<span class="rd-term${t.give ? " give" : ""}${t.wide ? " wide" : ""}"><b${t.cls ? ` class="${t.cls}"` : ""}>${esc(t.big)}</b>${t.small ? `<small>${esc(t.small)}</small>` : ""}</span>`;
  const vs = `<label class="rd-dcin">vs DC <input type="number" min="1" max="40" data-field="dc" value="${k.dc}" aria-label="The DC to roll against"></label>`;
  return `<div class="rd-res"><div class="rd-rline"><div class="rd-sum">${s.terms.map(term).join("")}<span class="rd-term tot"><b>= ${s.total < 0 ? "−" : "+"}${Math.abs(s.total)}</b></span><span class="rd-term vs">${vs}</span></div>${ladderHtml(k)}</div></div>`;
}

/* ---- the ledger (rolldlg.mjs lineOf, lineHtml, addRowHtml, ledgerHtml) ---- */
const AMOUNT = { boon: l => [`▲${l.n}`, "up"], bane: l => [`▼${l.n}`, "down"], fav: () => ["Favored", "up"], doom: () => ["Doomed", "down"] };
function lineOf(l, st, less) {
  const on = lineOn(l, st), na = l.start === "na" && !on;
  const state = na ? "na" : on ? (less[l.id] ? "less" : "on") : "off";
  const [amount, cls] = AMOUNT[l.kind](l), forced = on && l.start === "na", why = String(l.why || "not this time").replace(/[.]$/, "");
  const x = less[l.id];
  const text = na ? `Doesn't apply: ${why}. Click to count it anyway.`
    : [forced ? `On by hand (on its own it doesn't apply: ${why}).` : "", String(l.text || "").replace(/([^.!?:])$/, "$1."), x ? (x.kept ? `Counted for ${x.kept} of ${x.n}: ${x.why}.` : `Counts for nothing: ${x.why}.`) : ""].filter(Boolean).join(" ");
  return { id: l.id, state, amount, cls, name: l.name, where: l.where ?? "", lasts: l.lasts ?? "", text, force: l.start === "na", more: !!st.more[l.id] };
}
const noteLine = (n, i, st) => ({ id: `note:${i}`, state: "note", amount: "Note", cls: "", name: n.title, where: n.where ?? "", lasts: n.lasts ?? "", text: n.text, force: false, more: !!st.more[`note:${i}`] });
const lineHtml = l => {
  const live = ["on", "off", "less"].includes(l.state) || (l.state === "na" && l.force), tag = live ? "button" : "div", word = l.state === "off" ? " · off" : "";
  const where = [l.where, l.lasts].filter(Boolean).join(" · ");
  return `<div class="rd-line ${l.state}"><${tag}${live ? ` type="button" data-act="chip" data-id="${esc(l.id)}" aria-pressed="${l.state === "on" || l.state === "less"}"` : ""} class="rd-ltog${l.force ? " force" : ""}"><span class="rd-box" aria-hidden="true"></span><span class="rd-amt ${l.cls}">${esc(l.amount)}</span><span class="rd-l1"><span class="rd-lname">${esc(l.name)}</span>${where || word ? ` <span class="rd-lsrc">${esc(where)}${word}</span>` : ""}</span></${tag}>${l.text ? `<span class="rd-l2${l.more ? " open" : ""}" data-more="${esc(l.id)}"><span class="rd-l2in">${esc(l.text)}</span><span class="rd-more" aria-hidden="true">more</span></span>` : ""}</div>`;
};
function addRowHtml(st) {
  const m = st.manual;
  return `<div class="rd-addrow" role="group" aria-label="Add by hand">${["boon", "bane", "fav", "doom", "plus", "minus"].map(k => {
    const at = `data-k="${k}"`, label = QUICK[k];
    if (k === "boon" || k === "bane") return `<span class="rd-step"><button type="button" class="rd-qb" data-act="quick" ${at} aria-label="Add 1 ${label} by hand (${m[k]} added)">${PIP[k]}${label}<span class="rd-n${m[k] ? "" : " z"}">${m[k]}</span></button><button type="button" class="rd-qb rd-mn" data-act="unq" ${at} aria-label="Take 1 ${label} away"${m[k] ? "" : " disabled"}>−</button></span>`;
    if (k === "plus" || k === "minus") { const net = m.plus - m.minus; return `<button type="button" class="rd-qb rd-qb-num" data-act="quick" ${at}>${label}</button>${k === "minus" ? `<span class="rd-n flat${net ? "" : " z"}" aria-label="Added by hand">${net < 0 ? "−" : "+"}${Math.abs(net)}</span>` : ""}`; }
    return `<button type="button" class="rd-qb" data-act="qtog" ${at} aria-pressed="${!!m[k]}">${PIP[k]}${label}</button>`;
  }).join("")}</div>`;
}
const bbShort = k => [k.boons || k.banes ? `${plural(k.boons, "Boon")} − ${plural(k.banes, "Bane")} = ${k.bbAdd < 0 ? "−" : "+"}${Math.abs(k.bbAdd)}` : "no Boons or Banes",
  k.flat ? `Flat ${k.flat < 0 ? "−" : "+"}${Math.abs(k.flat)}` : "", k.cancel ? "Favored and Doomed cancel" : k.state === "favored" ? "Favored" : k.state === "doomed" ? "Doomed" : ""].filter(Boolean).join(", ");
function ledgerHtml(sc, st, k) {
  const less = lessOf(sc, st), notes = (sc.notes ?? []).map((n, i) => noteLine(n, i, st)), inRoll = UI.notes === "A";
  const noteNames = notes.map(n => n.name).join(", ");
  const group = (id, title, open, openText, foldText, body) => `<div class="rd-grp${open ? " open" : ""}"><button type="button" class="rd-gh" data-act="grp" data-key="${id}" aria-expanded="${open}">${CHEV}<b>${esc(title)}</b><span class="rd-gd">${esc(open ? openText : foldText ? `· ${foldText}` : "")}</span></button>${open ? body : ""}</div>`;
  const lines = [...sc.lines.map(l => lineOf(l, st, less)), ...(inRoll ? notes : [])];
  const rollOpen = !!st.fold["g:roll"];
  let out = group("g:roll", "The roll", rollOpen, `${diceOf(k)} ${sgn(k.base)} ${sc.attr}`, `${bbShort(k)}${inRoll && notes.length ? `, ${notes.length === 1 ? "note" : "notes"}: ${noteNames}` : ""}`, `${addRowHtml(st)}${lines.map(lineHtml).join("")}`);
  if (!inRoll && notes.length) out += group("g:notes", "Notes", !st.fold["g:notes"], "they change no number: apply them by hand", noteNames, notes.map(lineHtml).join(""));
  return out;
}

/* ---- the card part (rolldlg.mjs cardHtml's name line, labeled lines and Tier rows) and the bar ---- */
function cardHtml(sc) {
  const who = `<span class="ckd-who">${sc.img ? `<img class="rd-cimg" src="${sc.img}" alt="">` : ""}${esc(sc.actor)}</span>`;
  const lines = (sc.cardLines ?? []).map(([b, t]) => `<div class="rdc-l"><b>${esc(b)}</b><span>${esc(t)}</span></div>`).join("");
  const tiers = sc.tiers ? `<div class="rdc-tiers">${[1, 2, 3].map(n => `<div class="rdc-l rdc-tier t${n}"><b>Tier ${n}</b><span>${sc.tiers[n - 1]}</span></div>`).join("")}</div>` : "";
  return `<div class="rd-card${lines || tiers ? "" : " bare"}"><div class="rdc-head"><h1 class="rd-name">${esc(sc.h1)}</h1>${who}</div>${lines}${tiers}</div>`;
}
const liveText = k => `One roll against <b>DC ${k.dc}</b>`;
const barHtml = (st, k) => `<footer class="rd-bar"><select class="rd-mode" data-field="mode" aria-label="Roll mode">${MODES.map(([v, l]) => `<option value="${v}"${v === st.mode ? " selected" : ""}>${l}</option>`).join("")}</select><span class="rd-foot-live" role="status">${liveText(k)}</span><span class="rd-bar-act"><button type="button" class="rd-go" data-act="roll">Roll</button></span></footer>`;

function proposalHtml() {
  const sc = scOf(), st = stOf(), k = tally(sc, st);
  return `<div class="rd"><div class="rd-body rd-cardbody">${cardHtml(sc)}<section class="rd-roll rd-ledger">${ledgerHtml(sc, st, k)}</section>${resultHtml(sc, st, k)}</div>${barHtml(st, k)}</div>`;
}

/* ---- the page ---- */
const $ = s => document.querySelector(s);
const frame = (cls, title, inner, w) => `<div class="application ${cls} themed theme-${UI.theme}" style="width:${w}px"><header class="window-header"><h1 class="window-title">${esc(title)}</h1><button type="button" class="header-control" aria-label="Close">×</button></header><section class="window-content">${inner}</section></div>`;
function drawProposal(keep) {
  const sc = scOf(), box = $("#prop"), focus = keep && document.activeElement?.closest?.("#prop") ? document.activeElement : null;
  const sel = focus ? (focus.dataset.field ? `[data-field="${focus.dataset.field}"]` : focus.dataset.act ? `[data-act="${focus.dataset.act}"]${focus.dataset.k ? `[data-k="${focus.dataset.k}"]` : ""}${focus.dataset.id ? `[data-id="${focus.dataset.id}"]` : ""}${focus.dataset.key ? `[data-key="${focus.dataset.key}"]` : ""}` : "") : "";
  box.innerHTML = frame("twod12 rolldlg ckd", sc.winTitle, proposalHtml(), window.PROP_WIDTH);
  for (const d of box.querySelectorAll(".rd-l2")) {   // rollwindow.mjs: a description taller than its 2 lines fades with "more"
    const open = d.classList.contains("open"), inner = d.firstElementChild, cut = !open && inner.scrollHeight > inner.clientHeight + 1;
    d.classList.toggle("cut", cut);
    if (cut || open) { d.setAttribute("role", "button"); d.tabIndex = 0; d.setAttribute("aria-expanded", String(open)); }
  }
  if (sel) box.querySelector(sel)?.focus({ preventScroll: true });
}
function draw() {
  const sc = scOf();
  document.body.className = `theme-${UI.theme}`;
  $("#theme").textContent = UI.theme === "dark" ? "Light" : "Dark";
  $("#scn").innerHTML = SC.map(s => `<button type="button" class="pg-btn" data-sc="${s.id}" aria-pressed="${s.id === UI.sc}">${esc(s.label)}</button>`).join("");
  $("#nopt").innerHTML = [["A", "A. Lines of \"The roll\""], ["B", "B. Their own group, open at first"]].map(([v, l]) => `<button type="button" class="pg-btn" data-notes="${v}" aria-pressed="${v === UI.notes}">${esc(l)}</button>`).join("");
  $("#scnnote").innerHTML = sc.note;
  $("#today").innerHTML = frame("twod12 classwin pickwin pw-compact ckwin", sc.winTitle, `<div class="cw">${sc.today}</div>`, 460);
  drawProposal(false);
}
document.addEventListener("click", ev => {
  const p = ev.target.closest("[data-sc]"); if (p) { UI.sc = p.dataset.sc; return draw(); }
  const n = ev.target.closest("[data-notes]"); if (n) { UI.notes = n.dataset.notes; return draw(); }
  if (ev.target.closest("#theme")) { UI.theme = UI.theme === "dark" ? "light" : "dark"; return draw(); }
  if (ev.target.closest("#reset")) { delete ST[UI.sc]; return draw(); }
  if (!ev.target.closest("#prop")) return;
  const st = stOf(), sc = scOf(), b = ev.target.closest("[data-act]"), m = st.manual;
  if (b && !b.disabled) {
    const a = b.dataset.act, k = b.dataset.k;
    if (a === "quick") m[k] += 1;
    else if (a === "unq") m[k] = Math.max(0, m[k] - 1);
    else if (a === "qtog") m[k] = !m[k];
    else if (a === "chip") { const l = sc.lines.find(x => x.id === b.dataset.id); st.toggled[l.id] = !lineOn(l, st); }
    else if (a === "grp") st.fold[b.dataset.key] = !st.fold[b.dataset.key];
    else return;
    return drawProposal(true);
  }
  const more = ev.target.closest(".rd-l2.cut, .rd-l2.open");
  if (more) { st.more[more.dataset.more] = !st.more[more.dataset.more]; drawProposal(true); }
});
document.addEventListener("keydown", ev => {
  const more = ev.target.closest?.(".rd-l2.cut, .rd-l2.open");
  if (more && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); const st = stOf(); st.more[more.dataset.more] = !st.more[more.dataset.more]; drawProposal(true); }
});
// the DC: while typing, only what depends on it is redrawn (the field keeps the caret); the whole window on change
document.addEventListener("input", ev => {
  const f = ev.target.closest?.('#prop [data-field="dc"]'); if (!f) return;
  const v = Number(f.value); if (!Number.isFinite(v) || v < 1) return;
  const st = stOf(); st.dc = Math.trunc(v);
  const k = tally(scOf(), st);
  $("#prop .rd-ladder").outerHTML = ladderHtml(k);
  $("#prop .rd-foot-live").innerHTML = liveText(k);
});
document.addEventListener("change", ev => {
  const f = ev.target.closest?.("#prop [data-field]"); if (!f) return;
  const st = stOf();
  if (f.dataset.field === "mode") st.mode = f.value; else st.dc = Math.max(1, Math.trunc(Number(f.value) || 13));
  drawProposal(true);
});
const q = new URLSearchParams(location.search);
if (q.get("sc")) UI.sc = q.get("sc"); if (q.get("theme")) UI.theme = q.get("theme"); if (q.get("notes")) UI.notes = q.get("notes");
if (q.get("open")) { const st = stOf(); st.fold["g:roll"] = true; }
window.__mock = { UI, ST, stOf, scOf, tally, draw, drawProposal };
draw();
