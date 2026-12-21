// Mockup only (build-choices): draws the four parts from DATA (written by build.mjs) and makes the clicks work.
// Parts 1 and 2 are drawn once (their headings collapse, their rows open a card in place); parts 3 and 4 are drawn again after each click.
const D = DATA, H = document.documentElement, Q = new URLSearchParams(location.search);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sg = n => (n < 0 ? "\u2212" : "+") + Math.abs(n);
const AK = ["body", "mind", "appeal", "instinct"], AN = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
const ICON = {
  chev: '<svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.2 5 6.8l3.5-3.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  arw: '<svg class="arw" viewBox="0 0 11 11" aria-hidden="true"><path d="M1.5 0.5v6h7.2M6 3.8l2.9 2.7L6 9.2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  star: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L6 9l-3.2 1.7.6-3.6L.8 4.6l3.6-.5z" fill="currentColor"/></svg>',
  plus: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1v8M1 5h8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
};
const COL = new Set(), OPEN = new Set(["p1:Fault Line"]);   // collapsed headings; the rows whose card is open in place (parts 1 and 2)

// ---------- the outline's pieces ----------
const kv = ([k, v, c]) => `<span class="bt-kv"><span class="bt-k">${esc(k)}</span> <b class="${c ?? ""}">${esc(v)}</b></span>`;
const head = (ck, k, n, as = "", at = "") => `<button type="button" class="ol-h" data-ck="${esc(ck)}" aria-expanded="${!COL.has(ck)}">${ICON.chev}${k ? `<span class="k">${esc(k)}</span>` : ""}<b class="n">${esc(n)}</b>${at ? `<span class="at">${esc(at)}</span>` : ""}${as ? `<span class="as">${as}</span>` : ""}</button>`;
// what a folk or a class gives: one row of small columns, the label above its value
const stats = st => `<dl class="ol-st" style="--n:${Math.max(6, st.length)}">${st.map(([k, v, c]) => `<div><dt>${esc(k)}</dt><dd${c ? ` class="${c}"` : ""}>${esc(v)}</dd></div>`).join("")}</dl>`;
const pic = name => `<svg class="pic" viewBox="0 0 32 32" aria-hidden="true"><use href="#${D.rows[name].pic}"/></svg>`;
const group = (ck, html, indent) => `<div class="ol-g${indent ? " in" : ""}"${COL.has(ck) ? " hidden" : ""}>${indent ? ICON.arw : ""}${html}</div>`;
const rowIn = (name, mark = "") => { const r = D.rows[name]; return `${pic(name)}<span class="nm">${mark}${esc(name)}</span>${r.fq ? `<span class="fq"><i aria-hidden="true"></i>${esc(r.fq)}</span>` : r.sub ? `<span class="fq sub">${esc(r.sub)}</span>` : ""}`; };
// a row of the Build tab: a click opens its card under it
const sheetRow = (pfx, name) => { const key = `${pfx}:${name}`, on = OPEN.has(key);
  return `<div class="ol-rw fq-${D.rows[name].fqKey}${on ? " open" : ""}"><button type="button" class="ol-r" data-card="${esc(key)}" aria-expanded="${on}">${rowIn(name)}</button></div><div class="ol-card"${on ? "" : " hidden"}>${D.cards[name]}</div>`; };
// a node of the Build tab's outline: { k, n, as, q: [lines], rows: [names], in: [names, nodes or { slot }] }
function node(pfx, x, path = "") {
  const ck = `${pfx}/${path}${x.n}`;
  const kid = y => typeof y === "string" ? sheetRow(pfx, y) : y.slot ? `<div class="ol-slot">${esc(y.slot)}</div>` : node(pfx, y, `${path}${x.n}/`);
  const body = (x.st ? stats(x.st) : "") + (x.rows ?? []).map(n => sheetRow(pfx, n)).join("") + (x.in?.length ? `<div class="ol-g in">${ICON.arw}${x.in.map(kid).join("")}</div>` : "");
  return head(ck, x.k, x.n, x.as ? esc(x.as) : "", x.at) + group(ck, body, false);
}

// ---------- parts 1 and 2: the Build tab ----------
const TABS = ["Actions", "Effects", "Inventory", "Build", "Skills", "Mastery", "Upkeep", "Notes"];
const stageBand = lv => `<div class="bt-stage"><div class="bt-st1"><div class="bt-stt"><span class="bt-stw">Stage</span> <span class="bt-stn">0</span></div>
  <div class="bt-sts"><span>Levels 1 to 3</span><span class="bt-q">Stage 1 at level 4</span></div>
  <span class="bt-lvc"><span class="bt-lvw">Level <b>${lv}</b></span><button type="button" class="bt-btn">Change level</button></span></div>
  <div class="bt-ladder" role="img" aria-label="Level ${lv} of 15">${[[0, 1, 3], [1, 4, 7], [2, 8, 11], [3, 12, 15]].map(([n, a, b]) => `<div class="bt-lg${n === 0 ? " on first" : ""}"><span class="bt-cells">${Array.from({ length: b - a + 1 }, (_, i) => `<i class="${a + i < lv ? "past" : a + i === lv ? "now" : ""}">${a + i}</i>`).join("")}</span><small>Stage ${n}</small></div>`).join("")}</div></div>`;
const sheet = (title, body) => `<div class="sh"><div class="win-bar"><span>${esc(title)}</span><button type="button" aria-label="Close">&times;</button></div>
  <div class="sh-tabs" aria-hidden="true"><span>${ICON.star}</span>${TABS.map(t => `<span${t === "Build" ? ' class="on"' : ""}>${t}</span>`).join("")}</div><div class="sh-body">${body}</div></div>`;
const dropSlot = `<div class="tfslot">${ICON.plus} Drop an extra Talent here (the GM's)</div>`;
function today(pc) {
  const ent = (kind, e) => `<div class="bt-ent"><div class="bt-eh"><span class="bt-ek">${kind}</span><b class="bt-en">${esc(e.name)}</b><span class="bt-ebtns"><button type="button" class="bt-btn quiet">Choices</button></span></div>${e.lines.map(l => `<div class="bt-el">${l.map(kv).join("")}</div>`).join("")}</div>`;
  const brow = ([slot, name]) => { const r = D.rows[name]; return `<div class="ps-brow"><span class="ps-slot">${esc(slot)}</span><span><b class="ps-nm">${esc(name)}</b></span><span><span class="ps-pill">${esc(r.cost)}</span></span><span class="ps-bfreq">${esc(r.fq || "\u2014")}</span></div>`; };
  const block = (t, rows) => `<div class="ps-bh"><span class="ps-dot"></span><b>${t}</b></div>${rows.map(brow).join("")}`;
  return sheet(pc.title, `${stageBand(pc.lv)}<div class="bt-origin">${ent("Folk", pc.folk)}${ent("Class", pc.cls)}</div>${block("Level 1", pc.today)}${block("Other", pc.other)}${dropSlot}`);
}
function proposed(pfx, pc) {
  const lvl = l => { const ck = `${pfx}/L${l.n}`;
    return `<div class="lv-h"><button type="button" class="lv-t" data-ck="${ck}" aria-expanded="${!COL.has(ck)}">${ICON.chev}Level ${l.n}</button>${l.note ? `<span class="note">${esc(l.note)}</span>` : ""}<span class="lv-b"><button type="button" class="bt-btn" data-goto="p3">Choices</button></span></div>`
      + group(ck, l.parts.map(x => node(`${pfx}`, x, `L${l.n}/`)).join(""), false); };
  return sheet(pc.title, `${stageBand(pc.lv)}${pc.levels.map(lvl).join("")}${dropSlot}`);
}

// ---------- the numbers (Chapter 5: the folk's and the class's; Chapter 4: the Health floor of a third) ----------
function numbers(s) {
  const a = { body: 0, mind: 0, appeal: 0, instinct: 0 };
  for (const k of s.hPicks) a[k]++;
  for (const k of s.cAttr) if (k) a[k]++;
  const c = D.cls, f = { v: s.hSide === "vigor" ? 3 : 2, r: s.hSide === "vigor" ? 2 : 3 }, n = k => s.dp.filter(x => x === k).length;
  const hp = side => { let v = (side === "vigor" ? c.high : c.low) + f.v + n("vigor") * 4, r = (side === "vigor" ? c.low : c.high) + f.r + n("resolve") * 4; const t = v + r, m = Math.ceil(t / 3); if (v < m) { v = m; r = t - m; } if (r < m) { r = m; v = t - m; } return { v, r }; };
  const pw = s.lead === "power" ? 2 : 1;
  return { a, hp, mine: hp(s.hh), arms: 3 - pw, power: pw, ad: 11 + n("ad"), wd: 12 + n("wd"), speed: 5 + c.speedMod, rally: c.rally + 1 };
}
const tally = n => `<div class="tally">${AK.map(k => `<span>${AN[k]} <b>${sg(n.a[k])}</b></span>`).join("")}<i></i><span class="vig">Vigor <b>${n.mine.v}</b></span><span class="res">Resolve <b>${n.mine.r}</b></span><i></i><span>Speed <b>${n.speed}</b></span><i></i><span>Arms <b>${sg(n.arms)}</b></span><span>Power <b>${sg(n.power)}</b></span></div>`;

// ---------- the pieces of a window ----------
const fk = (act, v = "", w = "") => `data-act="${act}" data-v="${esc(v)}"${w !== "" ? ` data-w="${esc(w)}"` : ""} data-fk="${esc(`${act}:${v}:${w}`)}"`;
const seg = opts => `<span class="seg">${opts.map(o => `<button type="button" ${fk(o.act, o.v, o.w ?? "")} aria-pressed="${!!o.on}">${o.html ?? esc(o.l)}</button>`).join("")}</span>`;
const rl = (rows, cls = "") => `<dl class="rl${cls ? ` ${cls}` : ""}">${rows.filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const why = t => `<span class="why">${esc(t)}</span>`;
const vr = (v, r, p = "") => `<span><span class="vig">Vigor ${p}${v}</span>, <span class="res">Resolve ${p}${r}</span></span>`;
// a row of a window's list. pick "one": the row chooses and opens; "many": the row opens (and chooses while there is room), its mark chooses or drops; "": the row opens
function winRow(name, { pick = "", on = false, open = false, act = "open", v = name, pad = false } = {}) {
  const fqc = `fq-${D.rows[name].fqKey}`;
  if (pick === "many") return `<div class="ol-rw ${fqc}${open ? " sel" : ""}"><button type="button" class="ol-mk" ${fk("mark", name)} aria-pressed="${on}" aria-label="${on ? "Drop" : "Choose"} ${esc(name)}"><i aria-hidden="true"></i></button><button type="button" class="ol-r" ${fk("spell", name)} aria-current="${open}">${rowIn(name)}</button></div>`;
  if (pick === "one") return `<div class="ol-rw ${fqc}${open ? " sel" : ""}"><button type="button" class="ol-r" ${fk(act, v)} aria-pressed="${on}">${rowIn(name, '<i class="mark" aria-hidden="true"></i>')}</button></div>`;
  return `<div class="ol-rw ${fqc}${open ? " sel" : ""}">${pad ? '<span class="ol-sp"></span>' : ""}<button type="button" class="ol-r" ${fk(act, v)} aria-current="${open}">${rowIn(name, on ? '<i class="mark on" aria-hidden="true"></i>' : "")}</button></div>`;
}

// level 1 of the Kineticist: what it needs and what is still missing (the count follows what is written)
const G = D.gates;
function lvNeed(L) {
  const gates = L.mode === "dual" ? 2 : L.mode === "single" ? 1 : 0, avail = L.gates.flatMap(g => G[g].spells), spells = Math.min(3, avail.length);
  const miss = [];
  if (!L.mode) miss.push("Gates: Dual Gate or Single Gate");
  else if (L.gates.length < gates) miss.push(`Gates ${L.gates.length} / ${gates}`);
  else if (L.spells.length < spells) miss.push(`Spells ${L.spells.length} / ${spells}`);
  return { gates, avail, spells, miss };
}
function lvAct(L, act, v) {
  if (act === "mode") { L.mode = v; if (v === "single") L.gates = L.gates.slice(0, 1); }
  if (act === "gate") {
    const at = L.gates.indexOf(v);
    if (at >= 0) L.gates.splice(at, 1); else if (L.mode === "single") L.gates = [v]; else if (L.gates.length < 2) L.gates.push(v);
    L.gates.sort((x, y) => Object.keys(G).indexOf(x) - Object.keys(G).indexOf(y));
  }
  const need = lvNeed(L);
  L.spells = L.spells.filter(n => need.avail.includes(n)).slice(0, need.spells);
  if (act === "mark") { const at = L.spells.indexOf(v); if (at >= 0) L.spells.splice(at, 1); else if (L.spells.length < need.spells) L.spells.push(v); L.open = v; }
  if (act === "spell") { if (!L.spells.includes(v) && L.spells.length < need.spells) L.spells.push(v); L.open = v; }
  if (act === "open") L.open = v;
  if (act === "talent") { L.talent = v; L.open = v; }
  const shown = [...D.cls.features, ...L.gates.flatMap(g => [G[g].feature, ...G[g].spells]), ...D.talents];
  if (!shown.includes(L.open)) L.open = D.cls.features[0];
}
// the Level 1 pane: the outline at the left (the Build tab's), the open card at the right
function levelPane(pfx, L, { live = true, talent = false, left = 338 } = {}) {
  const need = lvNeed(L), names = L.gates.map(g => G[g].name);
  const short = live && need.avail.length < 3 && L.gates.length ? ` Only ${need.avail.length} ${need.avail.length === 1 ? "is" : "are"} written for ${names.join(" and ")}.` : "";
  const ctl = live
    ? `<div class="ol-c">${seg([["dual", "Dual Gate"], ["single", "Single Gate"]].map(([k, l]) => ({ act: "mode", v: k, on: L.mode === k, l })))}</div>
       <p class="ol-t${L.mode === "dual" ? " on" : ""}"><b>Dual Gate:</b> ${esc(D.text.dual)}</p><p class="ol-t${L.mode === "single" ? " on" : ""}"><b>Single Gate:</b> ${esc(D.text.single)}</p>
       ${L.mode ? `<div class="ol-c">${seg(Object.entries(G).map(([k, g]) => ({ act: "gate", v: k, on: L.gates.includes(k), l: g.name })))}<span class="why">${L.gates.length} / ${need.gates} &middot; ${esc(D.text.unwritten)}</span></div>` : ""}
       ${L.mode && L.gates.length >= need.gates ? `<p class="ol-t">Choose ${need.spells === 1 ? "1 spell" : `${need.spells} spells`} from your ${L.gates.length === 1 ? "Gate" : "Gates"}.${esc(short)}</p>` : ""}`
    : `<p class="ol-t on"><b>${L.mode === "dual" ? "Dual Gate" : "Single Gate"}</b></p>`;
  const gate = g => head(`${pfx}/${g}`, "", G[g].name) + group(`${pfx}/${g}`, winRow(G[g].feature, { open: L.open === G[g].feature, pad: live })
    + G[g].spells.filter(n => live || L.spells.includes(n)).map(n => winRow(n, { pick: live ? "many" : "", on: L.spells.includes(n), open: L.open === n })).join(""), true);
  const tal = !talent ? "" : head(`${pfx}/tal`, "", "Skill Talent", live ? "choose one" : "")
    + group(`${pfx}/tal`, (live ? D.talents : [L.talent]).map(n => winRow(n, { pick: live ? "one" : "", act: live ? "talent" : "open", on: L.talent === n, open: L.open === n })).join(""), true);
  const list = head(`${pfx}/cls`, "Class", D.cls.name) + group(`${pfx}/cls`, D.cls.features.map(n => winRow(n, { open: L.open === n })).join(""), false)
    + head(`${pfx}/gates`, "", "Gates", live && L.mode && L.gates.length >= need.gates ? `Spells <b>${L.spells.length} / ${need.spells}</b>` : !live ? esc(names.join(", ")) : "")
    + group(`${pfx}/gates`, ctl + L.gates.map(gate).join(""), true) + tal;
  return `<div class="hd"><h2>${esc(D.cls.name)} <small>Level 1</small></h2></div><div class="cols lv" style="--left:${left}px"><div class="left">${list}</div><div class="bc-card">${D.cards[L.open] ?? ""}</div></div>`;
}
const stepsNav = (labels, subs, at, cls = "") => `<nav class="steps${cls}" aria-label="Steps">${labels.map((l, i) => `<button type="button" ${fk("step", i)}${i === at ? ' aria-current="step"' : ""} class="${subs[i].miss ? "" : "done"}"><b>${i + 1}</b><span class="sl">${esc(l)}</span><span class="sv">${esc(subs[i].t)}</span></button>`).join("")}</nav>`;
const winShell = (cls, w, title, inner) => `<div class="application crwin twod12 bcw${w < 700 ? " narrow" : ""}${cls}" style="width:${w}px"><div class="win-bar"><span>${esc(title)}</span><button type="button" aria-label="Close">&times;</button></div><div class="crw">${inner}</div></div>`;

// ---------- part 3: the one Choices window (Ragde) ----------
// lock: "new" (before level 1 is confirmed: every choice is live), "built" (level 1 confirmed: every choice is text, nothing changes)
const C = { step: 0, lock: "new", w: 860, hPicks: ["body", "instinct"], hSide: "vigor", feat: "Push Through", openFolk: "Push Through", cAttr: ["body", "instinct"], pick2: "", hh: "vigor", lead: "power", dp: ["ad", "ad"], hand: "right",
  lv: { mode: "dual", gates: ["earth", "fire"], spells: ["Fault Line", "Stonebind Grit", "Heat Shimmer"], open: "Fault Line", talent: "Weapon Infusion" } };
function choices() {
  const s = { ...C, cAttr: C.lock === "new" ? ["body", C.pick2] : C.cAttr }, n = numbers(s), fin = C.lock !== "new", swap = !fin, c = D.cls, f = D.folk;
  const miss = [[], [], lvNeed(C.lv).miss];
  if (C.hPicks.length < 2) miss[0].push("Human: two Attributes");
  if (C.lock === "new" && !C.pick2) miss[1].push("Kineticist: Mind or Appeal");
  let pane;
  if (C.step === 0) {
    const attrs = fin ? `<span>${esc(C.hPicks.map(k => `${AN[k]} +1`).join(", "))}</span>` : `${seg(AK.map(k => ({ act: "hpick", v: k, on: C.hPicks.includes(k), l: AN[k] })))}<span class="mu">+1 to two different Attributes</span>`;
    const health = fin ? `${C.hSide === "vigor" ? vr(3, 2, "+") : vr(2, 3, "+")}` : seg([["vigor", vr(3, 2, "+")], ["resolve", vr(2, 3, "+")]].map(([k, h]) => ({ act: "hside", v: k, on: C.hSide === k, html: h })));
    pane = `<div class="hd"><h2>${f.name}${fin ? ` <small class="at">${esc(C.hPicks.map(k => `${AN[k]} +1`).join(", "))}</small>` : ""}</h2><p class="lead">${esc(f.lead)}</p></div>${fin ? "" : rl([["Attributes", attrs], ["Health", health]])}${stats([...(fin ? [["Vigor", C.hSide === "vigor" ? "+3" : "+2", "v"], ["Resolve", C.hSide === "vigor" ? "+2" : "+3", "r"]] : []), ["Speed", f.speed], ["Reach", f.reach], ["Size", "Medium"], ["Steady", f.steady]])}
      <div class="ol-h flat"><b class="n">Folk feature</b>${swap ? '<span class="as">choose one</span>' : ""}</div><div class="cols" style="--left:${C.w < 700 ? 262 : 300}px"><div class="left">${f.features.map(x => winRow(x, swap ? { pick: "one", act: "feat", on: C.feat === x, open: C.openFolk === x } : { act: "openFolk", on: C.feat === x, open: C.openFolk === x })).join("")}</div><div class="bc-card">${D.cards[C.openFolk]}</div></div>`;
  } else if (C.step === 1) {
    const attrs = fin ? `<span>${esc(C.cAttr.map(k => `${AN[k]} +1`).join(", "))}</span>` : `<span>Body +1</span><span class="gap"></span>${seg(["mind", "appeal"].map(k => ({ act: "pick2", v: k, on: C.pick2 === k, l: AN[k] })))}<span class="mu">+1</span>`;
    const health = `<span class="mu">high ${c.high}, low ${c.low}</span>` + (fin ? `${vr(n.mine.v, n.mine.r)}` : seg(["vigor", "resolve"].map(k => ({ act: "hh", v: k, on: C.hh === k, html: vr(n.hp(k).v, n.hp(k).r) }))));
    const mods = swap ? seg([["weapon", "Arms +2, Power +1"], ["power", "Arms +1, Power +2"]].map(([k, l]) => ({ act: "lead", v: k, on: C.lead === k, l }))) : `<span>Arms ${sg(n.arms)}, Power ${sg(n.power)}</span>`;
    const DP = { ad: "AD +1", wd: "WD +1", vigor: "Vigor +4", resolve: "Resolve +4" };
    const dp = swap ? C.dp.map((cur, i) => seg(Object.entries(DP).map(([k, l]) => ({ act: "dp", v: i, w: k, on: cur === k, l })))).join("") + `<span class="mu">AD ${n.ad}, WD ${n.wd}</span>` : `<span>${esc(C.dp.map(k => DP[k]).join(", "))}</span><span class="mu">AD ${n.ad}, WD ${n.wd}</span>`;
    pane = `<div class="hd"><h2>${c.name}${fin ? ` <small class="at">${esc(C.cAttr.map(k => `${AN[k]} +1`).join(", "))}</small>` : ""}</h2><p class="lead">${esc(c.lead)}</p></div>${fin ? stats([["Vigor", c.high, "v"], ["Resolve", c.low, "r"], ["Arms", sg(n.arms)], ["Power", sg(n.power)], ["Rally", c.rally], ["Armor", c.training]]) : stats([["Rally", c.rally], ["Armor", c.training], ["Speed Modifier", sg(c.speedMod)]])}${rl([fin ? null : ["Attributes", attrs], fin ? null : ["Health", health], fin ? null : ["Modifiers", mods], ["Defense points", dp], fin ? ["Speed Modifier", `${sg(c.speedMod)} <span class="mu">Speed ${n.speed}</span>`] : null, ["Magic", esc(c.magic)],
      ["Main hand", swap ? seg([["right", "Right"], ["left", "Left"]].map(([k, l]) => ({ act: "hand", v: k, on: C.hand === k, l }))) : C.hand === "left" ? "Left" : "Right"]])}`;
  } else pane = levelPane("c", C.lv, { live: swap, talent: true, left: C.w < 700 ? 306 : 338 });
  const subs = [{ t: f.name, miss: miss[0].length }, { t: c.name, miss: miss[1].length }, { t: C.lv.gates.map(g => G[g].name).join(", "), miss: miss[2].length }];
  const all = miss.flat(), msg = C.lock === "built" ? "Level 1 is confirmed: these choices can't change." : (miss[C.step][0] ?? all[0] ?? "");
  const foot = `<footer class="foot"><span class="msg">${esc(msg)}</span><span class="btns">${C.lock === "built" ? `<button type="button" class="cw-btn">Close</button>` : `<button type="button" class="cw-btn">Cancel</button><button type="button" class="cw-btn primary"${all.length ? " disabled" : ""}>Save choices</button>`}</span></footer>`;
  return winShell("", C.w, "Ragde: choices", `${stepsNav(["Folk", "Class", "Level 1"], subs, C.step, " n3")}${tally(n)}<div class="stage">${pane}</div>${foot}`);
}
function choicesAct(act, v, w) {
  if (act === "step") C.step = +v;
  else if (act === "hpick") { const at = C.hPicks.indexOf(v); if (at >= 0) C.hPicks.splice(at, 1); else { C.hPicks.push(v); while (C.hPicks.length > 2) C.hPicks.shift(); } }
  else if (act === "hside") C.hSide = v;
  else if (act === "feat") { C.feat = v; C.openFolk = v; }
  else if (act === "openFolk") C.openFolk = v;
  else if (act === "pick2") C.pick2 = v;
  else if (act === "hh") C.hh = v;
  else if (act === "lead") C.lead = v;
  else if (act === "dp") C.dp[+v] = w;
  else if (act === "hand") C.hand = v;
  else lvAct(C.lv, act, v);
}

// ---------- part 4: character creation, the Level 1 step for the Kineticist ----------
const N = { step: 2, lv: { mode: "dual", gates: ["earth", "fire"], spells: ["Fault Line", "Stonebind Grit", "Heat Shimmer"], open: "Fault Line", talent: "" } };
const NUM = numbers({ hPicks: ["body", "instinct"], cAttr: ["body", "mind"], hSide: "vigor", hh: "vigor", lead: "power", dp: ["ad", "ad"] });
function create() {
  const miss = lvNeed(N.lv).miss, last = N.step === 4;
  const subs = [{ t: "Human" }, { t: "Kineticist" }, { t: N.lv.gates.map(g => G[g].name).join(", "), miss: miss.length }, { t: "3 / 3" }, { t: "" , miss: 1 }];
  const pane = N.step === 2 ? levelPane("n", N.lv, { live: true }) : `<p class="stub">This step is the creation window's own, as built (v0.0.664). Only Level 1 is drawn here.</p>`;
  const foot = `<footer class="foot"><span class="msg">${esc(N.step === 2 ? (miss[0] ?? "") : "")}</span><span class="btns"><button type="button" class="cw-btn" ${fk("quick")}>Quick build</button><button type="button" class="cw-btn" ${fk("back")}${N.step ? "" : " disabled"}>Back</button>${last ? `<button type="button" class="cw-btn primary" disabled>Create</button>` : `<button type="button" class="cw-btn primary" ${fk("next")}>Next</button>`}</span></footer>`;
  return winShell("", 860, "New character", `${stepsNav(["Folk", "Class", "Level 1", "Skills", "Summary"], subs, N.step)}${last ? "" : tally(NUM)}<div class="stage">${pane}</div>${foot}`);
}
function createAct(act, v) {
  if (act === "step") N.step = +v;
  else if (act === "back") N.step = Math.max(0, N.step - 1);
  else if (act === "next") N.step = Math.min(4, N.step + 1);
  else if (act === "quick") { const L = N.lv; if (!L.mode) L.mode = "dual"; for (const g of Object.keys(G)) if (L.gates.length < lvNeed(L).gates && !L.gates.includes(g)) L.gates.push(g); for (const x of D.cls.quick) if (L.spells.length < lvNeed(L).spells && lvNeed(L).avail.includes(x) && !L.spells.includes(x)) L.spells.push(x); lvAct(L, "", ""); }
  else lvAct(N.lv, act, v);
}

// ---------- drawing and clicks ----------
const WIN = { c: [choices, choicesAct], n: [create, createAct] };
function draw(id) {
  const root = document.querySelector(`[data-win="${id}"]`), key = root.contains(document.activeElement) ? document.activeElement.dataset.fk ?? document.activeElement.dataset.ck : null;
  root.innerHTML = WIN[id][0]();
  if (key) (root.querySelector(`[data-fk="${CSS.escape(key)}"]`) ?? root.querySelector(`[data-ck="${CSS.escape(key)}"]`))?.focus();
  if (id === "c") for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(C[b.dataset.set]) === b.dataset.v);
}
const setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); document.getElementById("theme").textContent = l ? "Dark" : "Light"; };
document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  if (b.id === "theme") return setTheme(!H.classList.contains("theme-light"));
  if (b.dataset.ck) {   // a heading: collapse or open what is under it
    const ck = b.dataset.ck, shut = !COL.has(ck); if (shut) COL.add(ck); else COL.delete(ck);
    b.setAttribute("aria-expanded", !shut); const body = b.classList.contains("lv-t") ? b.parentElement.nextElementSibling : b.nextElementSibling; body.hidden = shut; return;
  }
  if (b.dataset.card) {   // a row of the Build tab: its card, in place
    const k = b.dataset.card, on = !OPEN.has(k); if (on) OPEN.add(k); else OPEN.delete(k);
    b.setAttribute("aria-expanded", on); b.parentElement.classList.toggle("open", on); b.parentElement.nextElementSibling.hidden = !on; return;
  }
  if (b.dataset.goto) return document.getElementById(b.dataset.goto).scrollIntoView({ behavior: "smooth" });
  if (b.dataset.set) { C[b.dataset.set] = b.dataset.set === "w" ? +b.dataset.v : b.dataset.v; return draw("c"); }
  const root = b.closest("[data-win]");
  if (root && b.dataset.act) { WIN[root.dataset.win][1](b.dataset.act, b.dataset.v, b.dataset.w); draw(root.dataset.win); }
});
for (const [k, v] of Q) { if (k === "w") C.w = +v; if (k === "lock") C.lock = v; if (k === "step") C.step = +v; }
setTheme(Q.get("theme") === "light");
document.getElementById("today").innerHTML = today(D.pcs.ragde);
document.getElementById("prop").innerHTML = proposed("p1", D.pcs.ragde);
document.getElementById("any").innerHTML = proposed("p2", D.pcs.aveline);
draw("c"); draw("n");
