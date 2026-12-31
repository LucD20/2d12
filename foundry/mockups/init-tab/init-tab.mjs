// The order as a tab of the HUD's right pane: a mockup. "Today" (the HUD, the party strip, the pick bar, the hotbar) is drawn by the system's
// own functions (hudview.mjs, pickbar.mjs, hudhotbar.mjs) with today's stylesheets, as foundry/gallery/looks/hud.mjs does; the tab is added
// on top (markup here, rules in init-tab.css). The data is made up; the names are the gallery's creatures.
//   index.html?look=modern|classic&theme=dark|light&design=A|B|C&s=own|gm|prep|tabs|strip&strip=1
//   s=own   the player's view on their own turn (Aveline selected and acting, round 2, nine combatants)
//   s=gm    the GM's view: Orc Warrior selected, Aveline acting; a hidden Goblin, a targeted Ogre, Durgan's Reaction waiting, a defeated Goblin
//   s=prep  the combat not started: the Prep line (Init 5, Begin, End), the unrolled creatures without a seal
//   s=tabs  the three tabs at once: Situational 3 (one urgent Reaction) and Target 2; the player has clicked the order's tab
//   s=strip no token selected: the party strip, the order's pane at its right (design A's shape)
//   strip=1 keeps today's top strip (the "Today" picture)
const q = new URLSearchParams(location.search);
const THEME = q.get("theme") === "light" ? "light" : "dark", S = q.get("s") ?? "own", D = (q.get("design") ?? "A").toUpperCase();
document.body.classList.add(`theme-${THEME}`);
document.documentElement.classList.toggle("look-classic", q.get("look") === "classic");
const HV = await import("../../twod12/module/hudview.mjs");
const PB = await import("../../twod12/module/pickbar.mjs");
const HB = await import("../../twod12/module/hudhotbar.mjs");
const { FREQ_COLORS, TWOD12 } = await import("../../twod12/module/config.mjs");
const A = "../../twod12/art/";
const IMG = { aveline: `${A}pcs/aveline.png`, durgan: `${A}pcs/durgan.png`, kaela: `${A}pcs/kaela.webp`, sylwen: `${A}pcs/sylwen.webp`, orc: `${A}npcs/orc-warrior.png`, ogre: `${A}npcs/ogre-chieftain.png`, goblin: `${A}npcs/goblin-sneak.png` };
const GM = S === "gm" || S === "prep", STARTED = S !== "prep";

/* ---------- the HUD's made-up data, in the shape hud.mjs builds (tokenModel); copied from gallery/looks/hud.mjs ---------- */
const st = (ap, o = {}) => ({ ap, label: `${ap} AP`, ...o });
const ln = (name, freq, stamps, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FREQ_COLORS[freq], dist: "", pools: "", sub: "", stamps, ...o });
const actPC = [
  ln("Judge", "atwill", [st(0), st(1)]),
  ln("Binding Light", "round", [st(2), st(3, { off: true, why: "Not enough AP" })], { dist: "Reach 1", pools: "V/R" }),
  ln("Drawing Light", "round", [st(1)], { dist: "5" }),
  ln("Thwart Cut", "round", [st(1)], { dist: "Reach 1", pools: "V", gw: "Weapon" }),
  ln("Smite", "encounter", [st(2)], { dist: "Reach 1", pools: "V/R", escTag: "" })
];
const actNPC = [
  ln("Cleaver", "atwill", [st(1)], { dist: "Reach 1", pools: "V", gw: "Weapon" }),
  ln("Brutal Swing", "round", [st(2)], { dist: "Reach 1", pools: "V" }),
  ln("War Cry", "encounter", [st(1)], { dist: "3" })
];
const colsOf = act => HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: act.filter(l => l.freq === k) })).filter(c => c.lines.length);
const bl = (name, freq, aps) => ln(name, freq, aps.map(a => st(a)));
const BASIC = [bl("Basic Attack", "atwill", [1]), bl("Charge", "round", [2]), bl("Regrip", "atwill", [1]), bl("Release", "atwill", [0]), bl("Advance", "atwill", [1]), bl("Break Free", "atwill", [1]), bl("Crawl", "atwill", [1, 2]), bl("Evade", "atwill", [1, 2]), bl("Stand", "atwill", [1]),
  bl("Haul", "round", [1, 2, 3]), bl("Relocate", "atwill", [1, 2, 3]), bl("Shove", "round", [1, 2, 3]), bl("Trip", "round", [1, 2]), bl("Interact", "atwill", [1]), bl("Leaning", "atwill", [1]), bl("Shake Off", "atwill", [1]), bl("Steel Yourself", "round", [2, 3])];
const basicGroups = (TWOD12.hudBasicGroups ?? TWOD12.basicGroups).map(g => ({ label: g.label, lines: g.names.map(n => BASIC.find(l => l.name === n)).filter(Boolean) })).filter(g => g.lines.length);
const defsOf = (ad, wd, bo, mi, ap, in_) => [
  { key: "ad", word: "AD", label: "AD", value: ad, tip: "" }, { key: "wd", word: "WD", label: "WD", value: wd, tip: "" },
  ...[["body", "Body", "Bo", bo], ["mind", "Mind", "Mi", mi], ["appeal", "Appeal", "Ap", ap], ["instinct", "Instinct", "In", in_]].map(([key, word, label, value]) => ({ word, label, value, hud: "attr", data: { key } }))
];
const rx = { name: "Shield of Faith", itemUuid: "x", msg: "m1", row: 0, cost: "1R", lead: "Orc Warrior would damage Durgan with a [Strike] Action", srcName: "Orc Warrior", src: "t-orc" };
const prone = { lead: "Prone", tag: "Move", text: "", btns: [{ label: "Stand \u00b7 1 AP", hud: "use" }, { label: "Crawl 1 \u00b7 1 AP", hud: "use", ol: true }, { label: "Crawl 3 \u00b7 2 AP", hud: "use", ol: true, off: true, why: "Not enough AP" }] };
const grants = [{ id: "", name: "Basic Attack \u2192 Orc Warrior", freq: "granted", fqColor: "#d1ad62", sub: "from Drawing Light", grant: { effect: "e1", index: 0, target: "t-orc" }, stamps: [{ ap: 0, label: "0 AP" }] }];
const target = { name: "Orc Warrior", uuid: "t-orc", img: IMG.orc, sub: "Standard \u00b7 Medium", dist: "1 sq", band: { label: "Melee Reach", warn: false }, pills: [{ text: "Judged", cls: "bane" }, { text: "Bloodied", cls: "bane" }, { text: "Pressed 1", cls: "bane" }], cover: "", extra: "+1 more (1/2)" };
// the right pane's other tabs: only in the "tabs" state (Situational 3, one urgent; Target 2); the rest draw the order's tab alone
const right = S === "tabs" ? { rxs: [rx], grants, cancels: [{ effect: "e1", source: "Drawing Light" }], prone, target, targetCount: 2, view: "sit" } : {};
const model = S === "gm"
  ? { h3: true, basicGroups, npc: true, name: "Orc Warrior", img: IMG.orc, sub: "Orc \u00b7 Standard \u00b7 Medium", guard: 0,
      bars: [{ name: "Vigor", cls: "v", left: 22, max: 30, nl: 0 }, { name: "Resolve", cls: "r", left: 10, max: 14, nl: 0 }],
      surge: null, meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 2 },
      conds: [{ id: "c3", name: "Judged", pol: "debuff" }], defs: defsOf(14, 10, "+3", "\u22121", "0", "+1"), tabs: HV.HUD_TABS_NPC.map(([k, label]) => ({ k, label })), tab: "act", cols: colsOf(actNPC),
      right: { ...right, tiles: [{ hand: "main", name: "Cleaver", grip: "Main", group: "axes" }, { hand: "off", name: "Free", grip: "Off", free: true }] } }
  : { h3: true, basicGroups, npc: false, name: "Aveline", img: IMG.aveline, sub: "Human Paladin 1", guard: 4,
      bars: [{ name: "Vigor", cls: "v", left: 17, max: 26, nl: 0 }, { name: "Resolve", cls: "r", left: 12, max: 18, nl: 0 }],
      surge: { value: 2, log: [] }, meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 2 },
      conds: [{ id: "c2", name: "Shield of Faith", pol: "buff" }], defs: defsOf(15, 12, "+3", "0", "+2", "+1"), tabs: HV.HUD_TABS_PC.map(([k, label]) => ({ k, label })), tab: "act", cols: colsOf(actPC),
      right: { ...right, tiles: [{ hand: "main", name: "Longsword", grip: "Main", group: "swords" }, { hand: "off", name: "Free (Fists)", grip: "Off", free: true }] } };

/* ---------- the combat: nine combatants in turn order (made up) ---------- */
// side 1 Ally, -1 Foe (the strip's d1 / dm1); ap of 4 (a Minion 3: max); no Reaction Point since v0.0.535 (rap only with Tireless Vigil); sk: Strikes used this turn
const COMBAT = [
  { id: "aveline", name: "Aveline", img: IMG.aveline, init: 19, side: 1, ap: 1, sk: 1 },
  { id: "orc", name: "Orc Warrior", img: IMG.orc, init: 17, side: -1, ap: 4 },
  { id: "durgan", name: "Durgan", img: IMG.durgan, init: 15, side: 1, ap: 4, rxw: GM },
  { id: "ogre", name: "Ogre Chieftain", img: IMG.ogre, init: 14, side: -1, ap: 4, tgt: GM },
  { id: "kaela", name: "Kaela", img: IMG.kaela, init: 12, side: 1, ap: 3 },
  { id: "sylwen", name: "Sylwen", img: IMG.sylwen, init: 11, side: 1, ap: 4 },
  { id: "g1", name: "Goblin Sneak 1", img: IMG.goblin, init: 9, side: -1, ap: 2, max: 3, sq: "start" },
  { id: "g2", name: "Goblin Sneak 2", img: IMG.goblin, init: 9, side: -1, ap: 2, max: 3, sq: "mid", hidden: GM },
  { id: "g3", name: "Goblin Sneak 3", img: IMG.goblin, init: 9, side: -1, ap: 2, max: 3, sq: "end", defeated: GM }
];
// Prep: the PCs have rolled, the five NPCs have not (they come after the rolled ones, without a seal); nothing is acting
const PREP = COMBAT.filter(c => c.side === 1).concat(COMBAT.filter(c => c.side < 0).map(c => ({ ...c, init: null, sq: "" }))).map(c => ({ ...c, rap: 0, sk: 0, rxw: false, tgt: false, hidden: false, defeated: false }));
const list = STARTED ? COMBAT : PREP, actingIdx = STARTED ? 0 : -1, ROUND = 2, UNROLLED = PREP.filter(c => c.init === null).length;

/* ---------- the pieces (the strip's classes where they exist: tp-seal, tp-band, tp-marks, tp-move, tp-swap, tp-next, tc-btn) ---------- */
// Font Awesome is not on the page: the icons are small line drawings (in the system: fa-backward-step, fa-rotate-left, fa-power-off,
// fa-right-left, fa-forward-step, fa-dice-d20, fa-play, fa-eye-slash, fa-crosshairs)
const G = {
  prev: '<path d="M4 3v10M13 3 6 8l7 5z"/>', next: '<path d="M12 3v10M3 3l7 5-7 5z"/>', reset: '<path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2M3.5 3v3h3"/>',
  power: '<path d="M8 2v6M4.8 4.8a4.6 4.6 0 1 0 6.4 0"/>', swap: '<path d="M3 5h10l-3-3M13 11H3l3 3"/>', dice: '<path d="M8 1.5 14 5v6l-6 3.5L2 11V5zM8 8v6.5M8 8 2 5M8 8l6-3"/>',
  play: '<path d="M4 2.5v11l9-5.5z"/>', eye: '<path d="M2 2l12 12M6.6 6.6a2 2 0 0 0 2.8 2.8M3 8s2-4 5-4 5 4 5 4-2 4-5 4-5-4-5-4z"/>', cross: '<circle cx="8" cy="8" r="3.5"/><path d="M8 1v3M8 12v3M1 8h3M12 8h3"/>'
};
const ico = k => `<i class="it-i" aria-hidden="true"><svg viewBox="0 0 16 16">${G[k]}</svg></i>`;
const marks = (c, strikes = true) => HV.marksHtml({ ap: c.ap, max: c.max ?? 4, slowed: 0, rap: c.rap ?? 0, rapMax: c.rap ? 1 : 0, strikes: c.sk ?? 0, showStrikes: STARTED && strikes });
const seal = c => c.init === null ? '<span class="tp-seal none" aria-label="No initiative yet">\u2013</span>' : `<span class="tp-seal">${c.init}</span>`;
const badges = c => (c.hidden ? `<span class="tp-hid" aria-label="Hidden">${ico("eye")}</span>` : "") + (c.rxw ? '<span class="tp-rxw" aria-label="Waiting Reaction">R?</span>' : "") + (c.tgt ? `<span class="tp-tgt" aria-label="Targeted">${ico("cross")}</span>` : "");
const cls = (c, i) => ["it-c", c.side < 0 ? "dm1" : "d1", i === actingIdx ? "act" : "", STARTED && i < actingIdx ? "acted" : "", c.hidden ? "gmhid" : "", c.tgt ? "targeted" : "", c.defeated ? "defeated" : "", c.init === null ? "noinit" : "", c.sq ? `sq-${c.sq}` : ""].filter(Boolean).join(" ");
const bandWord = (c, i) => (i === actingIdx ? "Acting" : c.side < 0 ? "Foe" : "Ally");
const actBtns = `<div class="tp-act-btns"><button type="button" class="tp-swap" data-tc="swap">${ico("swap")} Swap</button><button type="button" class="tp-next" data-tc="next">Next ${ico("next")}</button></div>`;
const move = '<div class="tp-move" data-tc="endmove"><span>Move</span> <b>5</b> sq</div>';
// the slim header line under the tab bar: the Round (or Prep) at the left, the GM's buttons at the right (as the strip's bookend has them)
const btn = (k, icon, label, tip, extra = "") => `<button type="button" class="tc-btn${extra ? ` ${extra}` : ""}" data-tc="${k}"${label ? "" : ` aria-label="${tip}"`}>${ico(icon)}${label ? ` ${label}` : ""}</button>`;
const head = STARTED
  ? `<div class="it-head"><span class="it-round"><small>Round</small> <b>${ROUND}</b></span>${GM ? `<span class="it-gm">${btn("prev", "prev", "", "Previous turn")}${btn("reset", "reset", "", "Reset this turn")}${btn("end", "power", "End")}</span>` : ""}</div>`
  : `<div class="it-head prep"><span class="it-round"><small>Prep</small></span>${GM ? `<span class="it-gm">${btn("init", "dice", `Init ${UNROLLED}`)}${btn("begin", "play", "Begin", "", "pri")}${btn("end", "power", "End")}</span>` : ""}</div>`;

/* A. The list: one row per combatant; the acting row stands out and carries Move, Swap and Next */
const row = (c, i, compact = false) => `<div class="it-row ${cls(c, i)}" data-combatant-id="${c.id}">${seal(c)}<span class="it-por"><img src="${c.img}" alt=""></span><span class="it-name">${c.name}</span>${badges(c)}<span class="it-side tp-band">${bandWord(c, i)}</span><span class="tp-marks ${i === actingIdx ? "turn" : "react"}">${marks(c, !compact)}</span>${i === actingIdx && !compact ? `<div class="it-act2">${move}${actBtns}</div>` : ""}</div>`;
const designA = () => `${head}<div class="it-list">${list.map((c, i) => row(c, i)).join("")}</div>`;

/* B. The plates, small: the strip's own plate shrunk (band, portrait with the seal, name, marks), wrapped on rows; the acting one first and larger */
const plate = (c, i) => `<div class="it-plate ${cls(c, i)}" data-combatant-id="${c.id}"><div class="tp-band">${bandWord(c, i)}</div><div class="it-por tp-por"><img src="${c.img}" alt="">${seal(c)}${badges(c)}</div><div class="it-name tp-name">${c.name}</div><div class="tp-marks ${i === actingIdx ? "turn" : "react"}">${marks(c, i === actingIdx)}</div>${i === actingIdx ? move + actBtns : ""}</div>`;
const designB = () => {
  const first = actingIdx >= 0 ? plate(list[actingIdx], actingIdx) : "";
  return `${head}<div class="it-plates">${first}<div class="it-wrap">${list.map((c, i) => (i === actingIdx ? "" : plate(c, i))).join("")}</div></div>`;
};

/* C. Acting plus up next: the acting creature large at the left, the next four as rows, the rest behind "+N more" */
const designC = () => {
  const big = actingIdx >= 0 ? list[actingIdx] : list[0];
  const rest = list.filter((c, i) => i !== list.indexOf(big)), shown = rest.slice(0, 4), more = rest.length - shown.length;
  const bigHtml = `<div class="it-big ${cls(big, list.indexOf(big))}" data-combatant-id="${big.id}"><div class="it-por tp-por"><img src="${big.img}" alt="">${seal(big)}${badges(big)}</div><div class="it-name tp-name">${big.name}</div><div class="it-side tp-band">${actingIdx >= 0 ? "Acting" : "First"}</div><div class="tp-marks ${actingIdx >= 0 ? "turn" : "react"}">${marks(big)}</div>${actingIdx >= 0 ? move + actBtns : ""}</div>`;
  return `${head}<div class="it-c3">${bigHtml}<div class="it-next"><div class="it-list">${shown.map(c => row(c, list.indexOf(c), true)).join("")}</div>${more ? `<button type="button" class="it-more" data-tc="more">+${more} more</button>` : ""}</div></div>`;
};
const DESIGN = { A: designA, B: designB, C: designC }[D] ?? designA;
const TAB_WORD = "Order";

/* ---------- the pane's markup, after rightHtml's pattern: a .h3-rt tab with a word and a count, a .h3-pane for its content ---------- */
const initTab = `<button type="button" class="h3-rt h3-rt-init" role="tab" data-hud="rtab" data-rtab="init" aria-selected="false">${TAB_WORD}<span class="h3-rcnt">${list.length}</span></button>`;
const initPane = `<div class="h3-pane h3-p-init"><div class="h3-init it-${D.toLowerCase()}${STARTED ? "" : " prep"}${GM ? " gm" : ""}">${DESIGN()}</div></div>`;
// what hud.mjs syncSide() would set: the pane's classes, the tab chosen, its aria state
const addTab = (side, chosen) => {
  side.querySelector(".h3-rtabs").insertAdjacentHTML("beforeend", initTab);
  side.querySelector(".h3-p-empty").insertAdjacentHTML("beforebegin", initPane);
  side.classList.add("has-init", "has-any"); side.dataset.rtab = chosen;
  side.querySelectorAll(".h3-rt").forEach(b => b.setAttribute("aria-selected", String(b.dataset.rtab === chosen)));
  if (S === "tabs") { side.classList.add("has-sit", "has-tgt", "has-urg"); side.querySelector(".h3-sit").classList.add("on", "urg"); side.querySelector(".h3-rt-sit .h3-rcnt").textContent = "3"; }
};

/* ---------- the root, as hud.mjs ensureRoot() makes it ---------- */
const root = document.createElement("div");
root.id = "twod12-hud"; root.className = "twod12-hud floating";
root.innerHTML = '<div class="hud-players"></div><div class="hud-main"></div><div class="hud-ask"></div><div class="hud-hot"></div>';
document.body.append(root);
const main = root.querySelector(".hud-main");
const hudMarks = (ap, rap, strikes) => HV.marksHtml({ ap, max: 4, slowed: 0, rap, rapMax: rap ? 1 : 0, strikes, showStrikes: false });
if (S === "strip") {
  root.classList.add("is-strip");
  const pc = (key, name, sub, ad, wd, v, vm, r, rm, ap, o = {}) => ({ key, name, img: IMG[key], sub, ad, wd, speed: 5, rally: o.rally ?? "2/2", marks: hudMarks(ap, o.rap ?? 0, 0), esc: HV.escHtml(2, 6), guard: o.guard ?? 0, bars: [{ name: "Vigor", cls: "v", left: v, max: vm }, { name: "Resolve", cls: "r", left: r, max: rm }], cond: o.cond ?? "" });
  main.innerHTML = HV.partyStripHtml({ momentum: "2", cards: [
    pc("aveline", "Aveline", "Human Paladin 1", 15, 12, 17, 26, 12, 18, 1, { guard: 4, cond: "Shield of Faith" }),
    pc("durgan", "Durgan", "Dwarf Fighter 1", 16, 10, 9, 30, 14, 14, 3, { rally: "1/2", cond: "Pressed 1 (EoT)" }),
    pc("kaela", "Kaela", "Elf Rogue 1", 13, 13, 20, 20, 8, 16, 3),
    pc("sylwen", "Sylwen", "Elf Archer 1", 12, 14, 18, 18, 16, 20, 0)
  ] });
  // the proposal: the order's pane, the same tab, at the right of the party cards (today the strip has no right pane)
  const side = document.createElement("div"); side.innerHTML = HV.rightHtml({});
  const el = side.firstElementChild; el.classList.add("it-sside"); addTab(el, "init");
  main.querySelector(".hb-strip").append(el);
} else {
  root.classList.add("is-bar");
  main.innerHTML = HV.tokenBarHtml(model);
  addTab(main.querySelector(".h3-side"), q.get("open") ?? "init");
}
// the macro bar, as hud.mjs placeHotbar() docks it
const slot = root.querySelector(".hud-main .h3-hot") ?? root.querySelector(".hud-hot");
const hot = document.createElement("div"); hot.className = "twod12-hotbar";
hot.innerHTML = HB.hotbarHtml(HB.hotbarModel([{ slot: 1, macro: { id: "m1", name: "Rest", img: "" } }], 1));
slot.append(hot); root.classList.add("with-hot"); root.classList.toggle("hot-in-bar", !!root.querySelector(".hud-main .h3-hot"));
// today's top strip (carousel.mjs's markup, as gallery/looks/hud.mjs copies it): only with strip=1, for the "Today" picture
if (q.get("strip") === "1") {
  const tp = (c, i) => `<div class="tp ${i === 0 ? "act" : ""} d${c.side < 0 ? "m1" : "1"}" style="--tcc:transparent"><div class="tp-band">${bandWord(c, i)}</div><div class="tp-por"><img src="${c.img}" alt="">${seal(c)}</div><div class="tp-name">${c.name}</div><div class="tp-marks ${i === 0 ? "turn" : "react"}">${marks(c)}</div>${i === 0 ? `<div class="tp-move"><span>Move</span> <b>5</b> sq</div>` : ""}</div>`;
  document.body.insertAdjacentHTML("afterbegin", `<div id="twod12-carousel"><div class="tp-wrap"><div class="tc-list tp-list"><div class="tp-bookend"><div class="tp-bk-rnd"><small>Round</small><b>${ROUND}</b></div></div>${COMBAT.map(tp).join("")}</div></div></div>`);
  root.querySelector(".h3-rt-init")?.remove(); root.querySelector(".h3-p-init")?.remove();
  const side = root.querySelector(".h3-side"); if (side) { side.classList.remove("has-init"); side.dataset.rtab = right.target ? "sit" : "empty"; if (!right.target) side.classList.remove("has-any"); }
}
await document.fonts.ready;
await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
document.body.dataset.ready = "1";
