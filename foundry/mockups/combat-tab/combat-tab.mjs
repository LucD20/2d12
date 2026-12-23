// The Combat tab (Foundry's Combat Tracker, docked in the sidebar and popped out) drawn as the HUD's Order tab. MOCKUP: nothing here is in the system.
// The pieces are the system's own: hudview.mjs orderPaneHtml() writes the header line, the acting block and the rows (its markup is taken apart
// and placed per design); marksHtml() writes the AP marks; hud.css section 3b and look-classic.css section 26 style them. What the tracker adds
// (the encounter line, the selected row's tools, effects, the resource, Momentum, the Score line) is written here and styled in combat-tab.css.
//   view.html?board=compare|states|gm&design=A|B|C&look=modern|classic&theme=dark|light
const q = new URLSearchParams(location.search);
const THEME = q.get("theme") === "light" ? "light" : "dark", LOOK = q.get("look") === "classic" ? "classic" : "modern";
const BOARD = q.get("board") ?? "compare", DESIGN = ["A", "B", "C"].includes(q.get("design")) ? q.get("design") : "A";
document.body.classList.add(`theme-${THEME}`);
document.documentElement.classList.toggle("look-classic", LOOK === "classic");
const HV = await import("../../twod12/module/hudview.mjs");
const ART = "../../twod12/art/", CND = "../../twod12/icons/conditions/";
const IMG = { aveline: `${ART}pcs/aveline.png`, durgan: `${ART}pcs/durgan.png`, kaela: `${ART}pcs/kaela.webp`, sylwen: `${ART}pcs/sylwen.webp`, orc: `${ART}npcs/orc-warrior.png`, ogre: `${ART}npcs/ogre-chieftain.png`, goblin: `${ART}npcs/goblin-sneak.png` };

/* ---------- Font Awesome is not on the page: its names are drawn as small line pictures (a mask in the text's color) ---------- */
const G = {
  "backward-step": "M4 3v10M13 3 6 8l7 5z", "forward-step": "M12 3v10M3 3l7 5-7 5z", "rotate-left": "M3.5 8a4.5 4.5 0 1 0 1.3-3.2M3.5 3v3h3",
  "power-off": "M8 2v6M4.8 4.8a4.6 4.6 0 1 0 6.4 0", "right-left": "M3 5h10l-3-3M13 11H3l3 3", "dice-d20": "M8 1.5 14 5v6l-6 3.5L2 11V5zM8 8v6.5M8 8 2 5M8 8l6-3",
  play: "M4 2.5v11l9-5.5z", "eye-slash": "M2 2l12 12M6.6 6.6a2 2 0 0 0 2.8 2.8M3 8s2-4 5-4 5 4 5 4-2 4-5 4-5-4-5-4z", crosshairs: "M8 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM8 1v3M8 12v3M1 8h3M12 8h3",
  xmark: "M4 4l8 8M12 4l-8 8", plus: "M8 3v10M3 8h10", minus: "M3 8h10", "angles-left": "M8 3 3 8l5 5M13 3 8 8l5 5", "angles-right": "M8 3l5 5-5 5M3 3l5 5-5 5",
  "chevron-left": "M10 3 5 8l5 5", "chevron-right": "M6 3l5 5-5 5", "chevron-down": "M3 6l5 5 5-5",
  gear: "M8 5.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4",
  trash: "M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5", skull: "M4 9.5a4.5 4.5 0 1 1 8 0v2h-2v2H6v-2H4zM6.3 8.2h.01M9.7 8.2h.01",
  bullseye: "M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z", "scale-balanced": "M8 2.5v11M4.5 13.5h7M3 4.5h10M3 4.5 1.5 9h3zM13 4.5 11.5 9h3z",
  swords: "M3 3l8 8M13 3 5 11M3 11l2 2M11 13l2-2", comments: "M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z", users: "M5.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM2 13c0-2 1.5-3.5 3.5-3.5S9 11 9 13M11 7.5a1.7 1.7 0 1 0 0-3.4M11.5 9.6c1.5.3 2.5 1.6 2.5 3.4",
  book: "M3 2.5h9v11H3zM5.5 2.5v11", map: "M2 4l4-1.5 4 1.5 4-1.5v9.5l-4 1.5-4-1.5-4 1.5zM6 2.5V12M10 4v9.5", "person-running": "M9.5 3.2h.01M6 6l3-1 2 2 2 .5M9 5 7.5 9l2.5 2v3M7.5 9 5 10.5 3 10"
};
document.head.insertAdjacentHTML("beforeend", `<style>${Object.entries(G).map(([k, d]) => `i.fa-solid.fa-${k}{--g:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`)}")}`).join("")}
i.fa-solid{display:inline-block;flex:none;width:1.25em;height:1.25em;background:currentColor;-webkit-mask:var(--g) center/contain no-repeat;mask:var(--g) center/contain no-repeat;vertical-align:-0.2em}</style>`);
const fa = k => `<i class="fa-solid fa-${k}"></i>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------- made-up data, in the shape carousel.mjs orderModel() fills (rows) plus what the tracker adds per creature ---------- */
const mk = (c, turn = false) => HV.marksHtml({ ap: c.ap ?? 4, max: c.max ?? 4, slowed: 0, rap: c.rap ?? 0, rapMax: c.rapMax ?? 0, strikes: c.sk ?? 0, showStrikes: turn });
// c: { id, name, img, init, side, ap, max, rap, rapMax, hidden, targeted, rxw, defeated, frozen, swapok, sq (squad id), fx [condition names], res }
const NINE = [
  { id: "k", name: "Kaela", img: IMG.kaela, init: 20, side: 1, ap: 1, res: "14/20" },
  { id: "a", name: "Aveline", img: IMG.aveline, init: 19, side: 1, ap: 2, sk: 1, fx: ["empowered"], res: "17/26" },
  { id: "o", name: "Orc Warrior", img: IMG.orc, init: 17, side: -1, fx: ["bloodied", "pressed"], res: "22/30" },
  { id: "d", name: "Durgan", img: IMG.durgan, init: 15, side: 1, ap: 2, rap: 1, rapMax: 1, rxw: true, fx: ["pressed"], res: "9/30" },
  { id: "g", name: "Ogre Chieftain", img: IMG.ogre, init: 14, side: -1, targeted: true, fx: ["riled", "slowed", "staggered", "winded"], res: "41/52" },
  { id: "s", name: "Sylwen", img: IMG.sylwen, init: 11, side: 1, res: "18/18" },
  { id: "g1", name: "Goblin Sneak 1", img: IMG.goblin, init: 9, side: -1, ap: 3, max: 3, sq: "gob", res: "6/6" },
  { id: "g2", name: "Goblin Sneak 2", img: IMG.goblin, init: 9, side: -1, ap: 3, max: 3, sq: "gob", hidden: true, fx: ["hidden"], res: "6/6" },
  { id: "g3", name: "Goblin Sneak 3", img: IMG.goblin, init: 9, side: -1, ap: 0, max: 3, sq: "gob", defeated: true, fx: ["dead"], res: "0/6" }
];
const TWENTY = [
  { id: "k", name: "Kaela", img: IMG.kaela, init: 22, side: 1, ap: 0, res: "8/20", fx: ["bloodied"] },
  { id: "h", name: "Hobgoblin Warcaster", img: IMG.orc, init: 21, side: -1, ap: 1, res: "24/24", fx: ["empowered"] },
  { id: "a", name: "Aveline", img: IMG.aveline, init: 19, side: 1, ap: 2, res: "17/26" },
  { id: "o1", name: "Orc Warrior 1", img: IMG.orc, init: 18, side: -1, ap: 4, res: "30/30", frozen: true },
  { id: "o2", name: "Orc Warrior 2", img: IMG.orc, init: 17, side: -1, ap: 3, sk: 1, res: "12/30", fx: ["bloodied", "pressed"] },
  { id: "b", name: "Brother Aldric of the Vigil", img: IMG.durgan, init: 16, side: 1, ap: 4, rap: 1, rapMax: 1, res: "20/22" },
  { id: "d", name: "Durgan", img: IMG.durgan, init: 15, side: 1, ap: 4, res: "9/30", fx: ["pressed"] },
  { id: "g", name: "Ogre Chieftain", img: IMG.ogre, init: 14, side: -1, ap: 4, targeted: true, res: "41/52", fx: ["riled", "slowed"] },
  ...[1, 2, 3, 4, 5, 6].map(n => ({ id: `g${n}`, name: `Goblin Sneak ${n}`, img: IMG.goblin, init: 12, side: -1, ap: n === 4 ? 0 : 3, max: 3, sq: "gob", res: n === 4 ? "0/6" : "6/6", defeated: n === 4 })),
  { id: "s", name: "Sylwen", img: IMG.sylwen, init: 11, side: 1, ap: 4, res: "18/18" },
  { id: "o3", name: "Orc Warrior 3", img: IMG.orc, init: 10, side: -1, ap: 4, res: "30/30" },
  ...[1, 2, 3, 4].map(n => ({ id: `s${n}`, name: `Skeleton Archer ${n}`, img: IMG.goblin, init: 7, side: -1, ap: 3, max: 3, sq: "skel", res: "5/5" }))
];
/** A state: who is in the fight, who sees it and what is open. */
function state(s) {
  const base = { gm: true, started: true, round: 2, acting: "a", sel: "", enc: [1, 1], score: { n: 61, band: "Deadly", cls: "bad" }, momentum: 2, list: NINE, unrolled: 0, fold: [], menu: "", typing: "" };
  if (s === "own") return { ...base, gm: false, sel: "g", list: NINE.filter(c => !c.hidden).map(c => (c.id === "s" ? { ...c, swapok: false } : c)) };   // a player on their own turn: no hidden creature, no GM buttons
  if (s === "gm") return { ...base, sel: "o" };
  if (s === "gmmenu") return { ...base, sel: "o", menu: "d" };
  if (s === "prep") return { ...base, started: false, acting: "", sel: "", typing: "d", unrolled: 5, list: NINE.map(c => ({ ...c, ap: c.max ?? 4, sk: 0, rxw: false, targeted: false, defeated: false, fx: c.hidden ? ["hidden"] : [], init: c.side < 0 ? null : c.init, res: c.res.replace(/^\d+/, c.res.split("/")[1]) })) };
  if (s === "big") return { ...base, round: 3, acting: "o2", sel: "", list: TWENTY, score: { n: 118, band: "Deadly", cls: "bad" }, fold: ["skel"] };
  if (s === "two") return { ...base, sel: "", enc: [1, 2] };
  if (s === "none" || s === "noneplayer") return { ...base, gm: s === "none", none: true, list: [] };
  return base;
}

/* ---------- the tracker: orderPaneHtml()'s own markup, taken apart and placed per design ---------- */
const TOOLS = [["hide", "eye-slash", "Hide"], ["dead", "skull", "Defeated"], ["ping", "bullseye", "Ping"], ["target", "crosshairs", "Target"]];
const fxHtml = (c, max) => { const f = c.fx ?? []; if (!f.length) return ""; const shown = f.length > max ? f.slice(0, max - 1) : f;
  return `<span class="ct-fx">${shown.map(n => `<i class="ct-fxi" style="--m:url('${CND}${n}.svg')" aria-label="${esc(n)}"></i>`).join("")}${f.length > shown.length ? `<span class="ct-fxn">+${f.length - shown.length}</span>` : ""}</span>`; };
function toolsHtml(c, st) {
  const btns = (st.gm ? TOOLS : TOOLS.slice(2)).map(([k, ic, word]) => `<button type="button" class="tc-btn${(k === "hide" && c.hidden) || (k === "dead" && c.defeated) || (k === "target" && c.targeted) ? " on" : ""}" data-ct="${k}" aria-label="${word}">${fa(ic)}<span class="ct-w"> ${word}</span></button>`).join("");
  const ap = st.gm ? `<span class="ct-ap"><span class="ct-apw">AP</span><button type="button" class="tc-btn" data-ct="ap-" aria-label="AP down">${fa("minus")}</button><input type="number" min="0" value="${c.ap ?? 4}" aria-label="Action Points"><button type="button" class="tc-btn" data-ct="ap+" aria-label="AP up">${fa("plus")}</button>${c.rapMax ? `<button type="button" class="ct-rap" data-ct="rap" aria-label="Reaction AP"><span class="hm-r"><i${c.rap ? ` class="on"` : ""}></i></span></button>` : ""}</span>` : "";
  return `<div class="ct-tools"><span class="ct-tl">${btns}</span>${ap}<span class="ct-det">${c.res && (st.gm || c.side > 0) ? `<span class="ct-res"><span class="ct-resw">Vigor </span><b>${esc(c.res)}</b></span>` : ""}${(c.fx ?? []).length ? `<span class="ct-fxw">${c.fx.map(n => n[0].toUpperCase() + n.slice(1)).join(", ")}</span>` : ""}</span></div>`;
}
const MENU = ["Edit combatant", "Roll initiative again", "Clear initiative", "Clear movement", "Remove from encounter"];
function tracker(design, s) {
  const st = state(s), by = new Map(st.list.map(c => [c.id, c]));
  const wrap = document.createElement("div"); wrap.className = "twod12-ctw twod12-hud";
  const enc = !st.gm ? "" : `<nav class="ct-enc"><button type="button" class="tc-btn" data-ct="encprev"${st.enc[0] <= 1 ? " disabled" : ""} aria-label="Previous encounter">${fa("chevron-left")}</button><span class="ct-encn">${st.none ? "No encounter" : `Encounter <b>${st.enc[0]}</b> of ${st.enc[1]}`}</span><button type="button" class="tc-btn" data-ct="encnext"${st.enc[0] >= st.enc[1] ? " disabled" : ""} aria-label="Next encounter">${fa("chevron-right")}</button><span class="ct-encb"><button type="button" class="tc-btn" data-ct="encnew" aria-label="New encounter">${fa("plus")}</button><button type="button" class="tc-btn" data-ct="encset" aria-label="Settings">${fa("gear")}</button><button type="button" class="tc-btn" data-ct="encdel"${st.none ? " disabled" : ""} aria-label="Delete encounter">${fa("trash")}</button></span></nav>`;
  const foot = !st.gm ? "" : `<footer class="ct-foot">${st.none ? '<span class="ct-score"></span>' : `<span class="ct-score">Encounter Score <b>${st.score.n}</b> · <span class="es-band is-${st.score.cls}">${st.score.band}</span></span>`}<button type="button" class="tc-btn" data-ct="builder">${fa("scale-balanced")} Builder</button></footer>`;
  if (st.none) {
    wrap.innerHTML = `<section class="twod12-ct h3-init d${design}${st.gm ? " gm" : ""} none"><header class="ct-head">${enc}</header><div class="ct-body"><div class="ct-none"><span class="h3-empty-msg">No encounter</span>${st.gm ? `<button type="button" class="tc-btn pri" data-ct="encnew">${fa("plus")} New Encounter</button>` : ""}</div></div>${foot}</section>`;
    return wrap;
  }
  // the system's own markup: one call, every creature a row (before the fight a stand-in takes the acting block's place, so each creature is a row)
  const rows = st.list.map(c => ({ id: c.id, name: c.name, img: c.img, init: c.init, side: c.side, acting: st.started && c.id === st.acting, acted: st.started && st.list.findIndex(x => x.id === c.id) < st.list.findIndex(x => x.id === st.acting), frozen: !!c.frozen, hidden: !!c.hidden, targeted: !!c.targeted, defeated: !!c.defeated, swapok: !!c.swapok, rxw: !!c.rxw,
    marks: mk(c, st.started && c.id === st.acting), marksKind: st.started && c.id === st.acting ? "turn" : "react", move: { n: 5, evade: false } }));
  st.list.forEach((c, i) => { if (!c.sq) return; const p = st.list[i - 1]?.sq === c.sq, n = st.list[i + 1]?.sq === c.sq; rows[i].squadPos = p && n ? "sq-mid" : n ? "sq-start" : p ? "sq-end" : ""; });
  const o = { started: st.started, round: st.round, gm: st.gm, canAct: true, swapping: false, swapWhy: "", unrolled: st.unrolled, hasSnap: true, rows: st.started ? rows : [{ id: "_", name: "", img: IMG.goblin, init: 0, side: 0, marks: "" }, ...rows] };
  const tmp = document.createElement("div"); tmp.innerHTML = HV.orderPaneHtml(o, true);
  const head = tmp.querySelector(".it-head"), big = st.started ? tmp.querySelector(".it-big") : null, rowEl = new Map([...tmp.querySelectorAll(".it-row")].map(e => [e.dataset.id, e]));
  // the header line: the turn's number, and Foundry's two round buttons beside the system's three
  if (st.started) head.querySelector(".it-round").insertAdjacentHTML("beforeend", ` <span class="ct-turn">· turn ${st.list.findIndex(c => c.id === st.acting) + 1} of ${st.list.length}</span>`);
  else head.querySelector(".it-round small").textContent = "Not started";
  const gmb = head.querySelector(".it-gm");
  if (gmb && st.started) { gmb.insertAdjacentHTML("afterbegin", `<button type="button" class="tc-btn" data-tc="prevround" aria-label="Previous round">${fa("angles-left")}</button>`); gmb.querySelector('[data-tc="reset"]').insertAdjacentHTML("afterend", `<button type="button" class="tc-btn" data-tc="nextround" aria-label="Next round">${fa("angles-right")}</button>`); }
  const prep = st.started || !st.gm ? "" : `<div class="ct-prep"><span class="ct-mow">Momentum</span><span class="ct-mo">${[0, 1, 2, 3, 4].map(n => `<button type="button" class="tc-btn${n === st.momentum ? " on" : ""}" data-ct="momentum" aria-pressed="${n === st.momentum}">${n}</button>`).join("")}</span><span class="ct-mot">PCs start at Escalation ${1 + st.momentum}</span></div>`;
  // each creature: the badges in one group, its effects, its resource; the selected one opens its tools
  const dress = (el, c) => {
    const isBig = el.classList.contains("it-big");
    if (!isBig) { const b = document.createElement("span"); b.className = "ct-bdg"; el.querySelectorAll(":scope > :is(.tp-hid, .tp-swapb, .tp-rxw, .tp-tgt)").forEach(x => b.append(x)); if (c.frozen) b.insertAdjacentHTML("beforeend", '<span class="ct-frz">Frozen</span>'); el.querySelector(".it-name").after(b);
      b.insertAdjacentHTML("afterend", `${fxHtml(c, 3)}`);
      el.querySelector(".tp-marks").insertAdjacentHTML("beforebegin", `<span class="ct-sub"><span class="ct-sidew">${c.defeated ? "Defeated" : c.side < 0 ? "Foe" : "Ally"}</span>${st.gm || c.side > 0 ? `<span class="ct-res"><span class="ct-resw">Vigor </span><b>${esc(c.res)}</b></span>` : ""}</span>`);
      if (c.init === null && st.gm) { const seal = el.querySelector(".tp-seal"); seal.outerHTML = `<button type="button" class="tp-seal none ct-roll" data-ct="roll" aria-label="Roll initiative">${fa("dice-d20")}</button>`; }
      if (st.typing === c.id) el.querySelector(".tp-seal").outerHTML = `<input class="tp-seal ct-type" type="number" value="${c.init}" aria-label="Initiative">`;
    } else {
      el.querySelector(".tp-swap").insertAdjacentHTML("beforeend", '<span class="ct-w"> Swap</span>');
      el.querySelector(".tp-band").insertAdjacentHTML("afterend", `<span class="ct-bigx">${fxHtml(c, 4)}${st.gm || c.side > 0 ? `<span class="ct-res"><span class="ct-resw">Vigor </span><b>${esc(c.res)}</b></span>` : ""}</span>`);
    }
    if (st.sel === c.id) { el.classList.add("sel"); el.insertAdjacentHTML("beforeend", toolsHtml(c, st)); }
    if (st.menu === c.id) { el.classList.add("ctx"); el.insertAdjacentHTML("beforeend", `<nav class="ct-menu">${MENU.map(m => `<a>${m}</a>`).join("")}</nav>`); }
    return el;
  };
  for (const c of st.list) { const el = c.id === st.acting && big ? big : rowEl.get(c.id); if (el) dress(el, c); }
  const el = c => (c.id === st.acting && big ? big : rowEl.get(c.id));
  // a folded squad is one row (a proposal: T6)
  const squadRow = (id, list) => { const f = list[0], n = list.length, left = list.filter(c => !c.defeated).length; const r = rowEl.get(f.id).cloneNode(true); r.classList.remove("sq-start", "sq-mid", "sq-end"); r.classList.add("ct-fold"); r.querySelector(".it-name").innerHTML = `${esc(f.name.replace(/\s*\d+$/, ""))} <span class="ct-x">×${n}</span>`; r.querySelector(".ct-res")?.remove(); r.querySelector(".ct-sidew").textContent = `Squad · ${left} of ${n} up`;
    r.querySelector(".tp-marks").outerHTML = `<button type="button" class="ct-unfold" data-ct="unfold" aria-label="Unfold">${fa("chevron-down")}</button>`; return r; };
  const place = list => { const out = [], done = new Set(); for (const c of list) { if (c.sq && st.fold.includes(c.sq)) { if (!done.has(c.sq)) { done.add(c.sq); out.push(squadRow(c.sq, st.list.filter(x => x.sq === c.sq))); } } else out.push(el(c)); } return out; };
  const at = Math.max(0, st.list.findIndex(c => c.id === st.acting));
  const sec = document.createElement("section"); sec.className = `twod12-ct h3-init d${design}${st.gm ? " gm" : ""}${st.started ? "" : " prep"}`;
  const hd = document.createElement("header"); hd.className = "ct-head"; hd.innerHTML = enc; hd.append(head); hd.insertAdjacentHTML("beforeend", prep);
  const body = document.createElement("div"); body.className = "ct-body";
  const part = (word, list, cls = "") => { if (!list.length) return; const h = document.createElement("div"); h.className = `ct-part ${cls}`; h.innerHTML = `${word} <span>${list.length}</span>`; const d = document.createElement("div"); d.className = `ct-sec ${cls}`; d.append(h, ...place(list)); body.append(d); };
  if (design === "A") {
    // the acting creature fixed on top; the others in the up-next order (those who acted at the end, muted), as the Order tab
    if (big) sec.append(hd, big); else sec.append(hd);
    body.append(...place(st.started ? [...st.list.slice(at + 1), ...st.list.slice(0, at)] : st.list));
  } else if (design === "B") {
    // one list in the real order; the acting row opens in place
    sec.append(hd); body.append(...place(st.list));
  } else {
    // the round in parts: still to act, acted, defeated; the acting creature fixed (at the left in a wide window)
    if (big) sec.append(hd, big); else sec.append(hd);
    const live = st.list.filter(c => !c.defeated);
    if (!st.started) part("Order", st.list);
    else { part("Still to act", live.filter(c => st.list.indexOf(c) > at)); part("Acted this round", live.filter(c => st.list.indexOf(c) < at), "acted"); part("Defeated", st.list.filter(c => c.defeated), "out"); }
  }
  sec.append(body); sec.insertAdjacentHTML("beforeend", foot);
  wrap.append(sec);
  return wrap;
}

/* ---------- the frames: Foundry's sidebar (docked) and its window (popped out). Drawn from memory: Foundry is not in the repository. ---------- */
const RAIL = ["comments", "swords", "map", "users", "book", "gear"];
function docked(inner, h = 900) {
  const d = document.createElement("div"); d.className = `mk-side theme-${THEME}`; d.style.height = `${h}px`;
  d.innerHTML = `<div class="mk-side-c"></div><nav class="mk-rail">${RAIL.map(k => `<span class="${k === "swords" ? "on" : ""}">${fa(k)}</span>`).join("")}</nav>`;
  d.querySelector(".mk-side-c").append(inner); return d;
}
function popped(inner, w, h) {
  const d = document.createElement("div"); d.className = `application twod12 mk-app theme-${THEME}`; d.style.width = `${w}px`; d.style.height = `${h}px`;
  d.innerHTML = `<header class="window-header">${fa("swords")}<h1 class="window-title">Combat Encounters</h1><span class="mk-x">${fa("xmark")}</span></header><section class="window-content"></section>`;
  d.querySelector(".window-content").append(inner); return d;
}
const cell = (cap, node, note = "") => { const c = document.createElement("figure"); c.className = "mk-cell"; c.innerHTML = `<figcaption><b>${cap}</b>${note ? `<span>${note}</span>` : ""}</figcaption>`; c.append(node); return c; };
const col = (...nodes) => { const c = document.createElement("div"); c.className = "mk-col"; c.append(...nodes); return c; };

/* today's tab, as close as it can be drawn: Foundry's default tracker with the system's fields added by combat.mjs (renderCombatTracker) */
function today() {
  const st = state("gm");
  const li = c => `<li class="td-c${c.id === st.acting ? " act" : ""}${c.hidden ? " hid" : ""}${c.defeated ? " dead" : ""}" style="--tcc:var(${c.side < 0 ? "--ui-vig" : "--ui-fq-atwill"})"><img src="${c.img}" alt=""><div class="td-n"><strong>${esc(c.name)}</strong><div class="td-ctl">${fa("eye-slash")}${fa("skull")}${fa("crosshairs")}${fa("bullseye")}${(c.fx ?? []).slice(0, 3).map(n => `<i class="ct-fxi" style="--m:url('${CND}${n}.svg')"></i>`).join("")}</div></div><label class="td-ap"><span>AP</span><input type="number" value="${c.ap ?? 4}">${c.rapMax ? '<i class="td-rap"></i>' : ""}${c.id === st.acting ? `<button type="button">${fa("right-left")}</button>` : ""}</label><span class="td-i">${c.init}</span></li>`;
  const d = document.createElement("div"); d.className = "mk-today";
  d.innerHTML = `<header><nav class="td-enc">${fa("plus")}<span>${fa("chevron-left")} 1 / 1 ${fa("chevron-right")}</span>${fa("gear")}</nav><div class="td-r">${fa("users")}<strong>Round 2</strong>${fa("rotate-left")}</div>
    <button type="button">${fa("rotate-left")} Reset Turn</button><button type="button">${fa("scale-balanced")} Builder</button><div class="td-score">Encounter Score <b>61</b> · <span>Deadly</span></div></header>
    <ol>${st.list.map(li).join("")}</ol><nav class="td-foot">${fa("angles-left")}${fa("chevron-left")}<span>End Combat</span>${fa("chevron-right")}${fa("angles-right")}</nav>`;
  return d;
}
/* the HUD's Order tab as built (v0.0.941): orderPaneHtml() untouched, in the pane's own size */
function hudRef() {
  const st = state("gm"), rows = st.list.map((c, i) => ({ id: c.id, name: c.name, img: c.img, init: c.init, side: c.side, acting: c.id === st.acting, acted: i < 1, hidden: !!c.hidden, targeted: !!c.targeted, defeated: !!c.defeated, rxw: !!c.rxw, marks: mk(c, c.id === st.acting), marksKind: c.id === st.acting ? "turn" : "react", move: { n: 5 }, squadPos: "" }));
  const d = document.createElement("div"); d.className = `mk-hud twod12-hud theme-${THEME}`;
  d.innerHTML = `<div class="mk-hud-tabs"><b>Order</b> <span>9</span></div>${HV.orderPaneHtml({ started: true, round: 2, gm: true, canAct: true, hasSnap: true, rows }, false)}`;
  return d;
}

const legend = () => { const d = document.createElement("div"); d.className = "mk-legend"; d.innerHTML = "<p>All three designs carry the same things:</p><ul><li>the encounter line: previous and next encounter, new, settings, delete (GM)</li><li>the Round line: round back, turn back, Reset Turn, round forward, End (GM)</li><li>the acting creature with Move, Swap and Next</li><li>a click on a creature opens its tools: Hide, Defeated, Ping, Target, its AP to type or step, its Reaction AP</li><li>effects, the resource, Hidden, R?, Targeted, Frozen</li><li>the Encounter Score and the Builder (GM)</li></ul>"; return d; };
const legend2 = () => { const d = document.createElement("div"); d.className = "mk-legend"; d.innerHTML = "<p>Not in this picture, in index.html and shots/:</p><ul><li>a player on their own turn</li><li>before the fight: Initiative, Begin, Momentum</li><li>20 creatures, a folded squad</li><li>no encounter; two encounters</li><li>Classic, and the light theme</li></ul>"; return d; };
/* ---------- the boards ---------- */
const NAME = { A: "A. Acting on top, the others up next", B: "B. One list, the acting row opens", C: "C. The round in parts" };
const board = document.createElement("main"); board.className = `mk-board b-${BOARD}`;
const T = (d, s) => tracker(d, s);
if (BOARD === "compare") {
  const row = (title, ...nodes) => { const h = document.createElement("h2"); h.className = "mk-h"; h.textContent = title; const r = document.createElement("div"); r.className = "mk-row"; r.append(...nodes); board.append(h, r); };
  row("Where it starts: today's Combat tab, and the HUD's Order tab it should look like",
    cell("Today: the Combat tab", docked(today(), 640), "Foundry's list with our fields added"),
    col(cell("The HUD's Order tab (built, v0.0.941)", hudRef(), "four rows, then +4 more"), cell("What the tracker must add", legend())));
  row("Docked in the sidebar (300 px wide): the GM mid-fight, Orc Warrior selected", ...["A", "B", "C"].map(d => cell(NAME[d], docked(T(d, "gm"), 640))));
  row("Popped out by a right-click on the Combat icon (420 x 600)", ...["A", "B", "C"].map(d => cell(`${d}, popped out`, popped(T(d, d === "A" ? "gmmenu" : "gm"), 420, 600), d === "A" ? "with Foundry's right-click menu open on Durgan" : d === "B" ? "the acting row is in its place in the order" : "still to act, acted, defeated")));
  row("A wide window: only C changes shape (760 x 440)", cell("C, wide", popped(T("C", "gm"), 760, 440), "the acting creature at the left, as in the HUD; still to act and acted side by side"), cell("More", legend2()));
} else if (BOARD === "gm") {
  board.append(col(cell(`${DESIGN}, docked: the GM mid-fight`, docked(T(DESIGN, "gm"), 900), `${LOOK}, ${THEME}`)), col(cell("popped out, 300 × 500", popped(T(DESIGN, "gm"), 300, 500)), cell("the right-click menu", popped(T(DESIGN, "gmmenu"), 300, 480))),
    col(cell("popped out, 420 × 640", popped(T(DESIGN, "gm"), 420, 640)), ...(DESIGN === "C" ? [cell("wide, 760 × 440", popped(T(DESIGN, "gm"), 760, 440))] : [])));
} else {
  board.append(
    col(cell("1. A player on their own turn", docked(T(DESIGN, "own"), 620), "docked; no hidden creature, no GM buttons"), cell("the same, popped out, 300 × 500", popped(T(DESIGN, "own"), 300, 500))),
    col(cell("2. The GM mid-fight, 9 creatures", docked(T(DESIGN, "gm"), 900), "Orc Warrior selected: its tools; Goblin Sneak 2 hidden, Ogre targeted, Durgan R?, Goblin 3 defeated")),
    col(cell("the same, popped out, 420 × 640", popped(T(DESIGN, "gm"), 420, 640)), cell("the right-click menu, 300 × 500", popped(T(DESIGN, "gmmenu"), 300, 500))),
    col(cell("3. Before the fight", docked(T(DESIGN, "prep"), 560), "5 to roll; Durgan's initiative being typed"), cell("the same, popped out, 420 × 640", popped(T(DESIGN, "prep"), 420, 640))),
    col(cell("4. 20 creatures", docked(T(DESIGN, "big"), 900), "round 3; a squad folded, a squad open, a long name, one Frozen")),
    col(cell("the same, popped out, 420 × 640", popped(T(DESIGN, "big"), 420, 640)), cell("the same, 300 × 500", popped(T(DESIGN, "big"), 300, 500))),
    col(cell("5. No encounter (GM)", docked(T(DESIGN, "none"), 300)), cell("No encounter (player)", popped(T(DESIGN, "noneplayer"), 300, 200)), cell("6. Two encounters", docked(T(DESIGN, "two"), 560), "the first line"),
      ...(DESIGN === "C" ? [] : [])),
    ...(DESIGN === "C" ? [col(cell("The GM mid-fight, wide, 760 × 440", popped(T(DESIGN, "gm"), 760, 440)), cell("20 creatures, wide, 900 × 520", popped(T(DESIGN, "big"), 900, 520)))] : [])
  );
}
document.body.append(board);
// B and a long list: the acting row is scrolled into sight, as the build would
for (const b of document.querySelectorAll(".dB .ct-body, .dA .ct-body, .dC .ct-body")) { const a = b.querySelector(".it-big"); if (a && a.offsetTop + a.offsetHeight > b.clientHeight) b.scrollTop = a.offsetTop - b.offsetTop - 60; }
await document.fonts.ready;
await Promise.all([...document.images].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
document.body.dataset.ready = "1";
