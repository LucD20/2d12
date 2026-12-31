// The HUD from the system's own functions. The markup is the live code's (hudview.mjs tokenBarHtml / partyStripHtml, pickbar.mjs pickBarHtml,
// hudhotbar.mjs hotbarHtml, carousel.mjs's plate as core-theme/build.mjs writes it); the DATA below is made up for the mockup
// (Aveline, a level 1 Paladin; the names, costs, Frequencies and Triggers of her cards are the real ones from foundry/gallery/data.json).
//   hud.html?look=modern|classic&theme=dark|light&s=ask|entries|target|strip|area|areaself|areacone
const q = new URLSearchParams(location.search);
const THEME = q.get("theme") === "light" ? "light" : "dark", S = q.get("s") ?? "ask";
document.body.classList.add(`theme-${THEME}`);
document.documentElement.classList.toggle("look-classic", q.get("look") === "classic");
const HV = await import("../../twod12/module/hudview.mjs");
const PB = await import("../../twod12/module/pickbar.mjs");
const HB = await import("../../twod12/module/hudhotbar.mjs");
const { FREQ_COLORS, TWOD12 } = await import("../../twod12/module/config.mjs");
const A = "../../twod12/art/";
const IMG = { aveline: `${A}pcs/aveline.png`, durgan: `${A}pcs/durgan.png`, kaela: `${A}pcs/kaela.webp`, sylwen: `${A}pcs/sylwen.webp`, orc: `${A}npcs/orc-warrior.png`, ogre: `${A}npcs/ogre-chieftain.png`, goblin: `${A}npcs/goblin-sneak.png` };

/* ---------- made-up data in the shape hud.mjs builds (tokenModel) ---------- */
const st = (ap, o = {}) => ({ ap, label: `${ap} AP`, ...o });
const ln = (name, freq, stamps, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FREQ_COLORS[freq], dist: "", pools: "", sub: "", stamps, ...o });
const act = [
  ln("Judge", "atwill", [st(0), st(1)]),
  ln("Binding Light", "round", [st(2), st(3, { off: true, why: "Not enough AP" })], { dist: "Reach 1", band: "in", pools: "V/R" }),
  ln("Drawing Light", "round", [st(1)], { dist: "10 / 20 / 40", band: "long" }),
  ln("Thwart Cut", "round", [st(1)], { dist: "Reach 1", band: "out", pools: "V", gw: "Weapon" }),
  ln("Smite", "encounter", [st(2)], { dist: "Reach 1", pools: "V/R", escTag: "" })
];
const cols = HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: act.filter(l => l.freq === k) })).filter(c => c.lines.length);
const bl = (name, freq, aps) => ln(name, freq, aps.map(a => st(a)));
const BASIC = [{ ...bl("Basic Attack", "atwill", [1]), dist: "1 sq. · thrown 4 / 8 / 12", pools: "V" }, bl("Charge", "round", [2]), bl("Regrip", "atwill", [1]), bl("Release", "atwill", [0]), bl("Advance", "atwill", [1]), bl("Break Free", "atwill", [1]), bl("Crawl", "atwill", [1, 2]), bl("Evade", "atwill", [1, 2]), bl("Stand", "atwill", [1]),
  bl("Haul", "round", [1, 2, 3]), bl("Relocate", "atwill", [1, 2, 3]), bl("Shove", "round", [1, 2, 3]), bl("Trip", "round", [1, 2]), bl("Interact", "atwill", [1]), bl("Leaning", "atwill", [1]), bl("Shake Off", "atwill", [1]), bl("Steel Yourself", "round", [2, 3])];
const basicGroups = (TWOD12.hudBasicGroups ?? TWOD12.basicGroups).map(g => ({ label: g.label, lines: g.names.map(n => BASIC.find(l => l.name === n)).filter(Boolean) })).filter(g => g.lines.length);
const defs = [
  { key: "ad", word: "AD", label: "AD", value: 15, tip: "Armor Defense 15: click for breakdown" }, { key: "wd", word: "WD", label: "WD", value: 12, tip: "Ward Defense 12: click for breakdown" },
  ...[["body", "Body", "Bo", "+3"], ["mind", "Mind", "Mi", "0"], ["appeal", "Appeal", "Ap", "+2"], ["instinct", "Instinct", "In", "+1"]].map(([key, word, label, value]) => ({ word, label, value, hud: "attr", data: { key } }))
];
const rx = { name: "Shield of Faith", itemUuid: "x", msg: "m1", row: 0, cost: "1R", lead: "Orc Warrior would damage Durgan with a [Strike] Action", srcName: "Orc Warrior", src: "t-orc" };
const prone = { lead: "Prone", tag: "Move", text: "", btns: [{ label: "Stand \u00b7 1 AP", hud: "use" }, { label: "Crawl 1 \u00b7 1 AP", hud: "use", ol: true }, { label: "Crawl 3 \u00b7 2 AP", hud: "use", ol: true, off: true, why: "Not enough AP" }] };
const grants = [{ id: "", name: "Basic Attack \u2192 Orc Warrior", freq: "granted", fqColor: "#d1ad62", sub: "from Drawing Light", grant: { effect: "e1", index: 0, target: "t-orc" }, stamps: [{ ap: 0, label: "0 AP" }] }];
const target = { name: "Orc Warrior", uuid: "t-orc", img: IMG.orc, sub: "Standard \u00b7 Medium", dist: "1 sq", pills: [{ text: "Judged", cls: "bane" }, { text: "Bloodied", cls: "bane" }, { text: "Pressed 1", cls: "bane" }], cover: "", extra: "+1 more (1/2)" };
// v0.0.941: the Order tab (hudview.mjs orderPaneHtml), as carousel.mjs orderModel() would fill it in round 2, Aveline acting, the GM's buttons
const sq = (ap, kind = "react", max = 4) => HV.marksHtml({ ap, max, slowed: 0, rap: 0, rapMax: 0, strikes: kind === "turn" ? 1 : 0, showStrikes: true });
const orderRows = [
  { id: "k", name: "Kaela", ap: 1, img: IMG.kaela, init: 20, side: 1, acted: true, marks: sq(1), marksKind: "react" },
  { id: "a", name: "Aveline", ap: 4, img: IMG.aveline, init: 19, side: 1, actorUuid: "me", acting: true, marks: sq(4, "turn"), marksKind: "turn", move: { n: 5, evade: false } },
  { id: "o", name: "Orc Warrior", ap: 4, img: IMG.orc, init: 17, side: -1, targeted: true, marks: sq(4), marksKind: "react" },
  { id: "d", name: "Durgan", ap: 2, img: IMG.durgan, init: 15, side: 1, rxw: true, marks: sq(2), marksKind: "react" },
  { id: "g", name: "Ogre Chieftain", ap: 4, img: IMG.ogre, init: 14, side: -1, marks: sq(4), marksKind: "react" },
  { id: "s", name: "Sylwen", ap: 4, img: IMG.sylwen, init: 11, side: 1, swapok: true, marks: sq(4), marksKind: "react" },
  { id: "g1", name: "Goblin Sneak 1", ap: 2, img: IMG.goblin, init: 9, side: -1, squadPos: "sq-start", marks: sq(2, "react", 3), marksKind: "react" },
  { id: "g2", name: "Goblin Sneak 2", ap: 3, img: IMG.goblin, init: 9, side: -1, squadPos: "sq-end", marks: sq(3, "react", 3), marksKind: "react" }
];
if (q.get("prep")) for (const r of orderRows) Object.assign(r, { acting: false, acted: false, move: null, init: r.side < 0 ? null : r.init });
const order = { started: !q.get("prep"), round: 2, gm: q.get("gm") !== "0", canAct: true, swapping: false, swapWhy: "", unrolled: 0, hasSnap: true, rows: orderRows };
const right = {
  ask: { target, targetCount: 2, view: "sit", extras: [] },
  order: { target, targetCount: 2, view: "init", order, self: "me" },
  glance: { rxs: [rx], target, targetCount: 2, view: "sit", self: "me", order: { ...order, rows: order.rows.map(r => ({ ...r, acting: r.id === "o", acted: ["k", "a"].includes(r.id), apMax: 4 })) } },
  held: { target, targetCount: 2, view: "sit", extras: [{ lead: "Borrowed Pace", tag: "Woven", text: "Held on Orc Warrior \u00b7 2 rounds left", btns: [{ label: "End it", q: true, hud: "woven", data: { name: "Borrowed Pace" } }] }] },   // v0.0.974: a [Woven] spell it holds
  entries: { rxs: [rx], grants, cancels: [{ effect: "e1", source: "Drawing Light" }], prone, target, targetCount: 2, view: "sit" },
  target: { prone, target, targetCount: 2, view: "tgt" }
}[S] ?? {};
const model = {
  h3: true, basicGroups, npc: false, name: "Aveline", img: IMG.aveline, sub: "Human Paladin 1", guard: S === "entries" ? 0 : 4,
  bars: [{ name: "Vigor", cls: "v", left: 17, max: 26, nl: 0 }, { name: "Resolve", cls: "r", left: 12, max: 18, nl: 0 }],
  surge: { value: 2, log: [] }, meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 2 },
  conds: S === "entries" ? [{ id: "c1", name: "Prone", pol: "debuff" }] : [{ id: "c2", name: "Shield of Faith", pol: "buff" }],
  defs, tabs: HV.HUD_TABS_PC.filter(([k]) => k !== "spell" || q.get("tab") === "spell").map(([k, label]) => ({ k, label })), tab: q.get("tab") ?? "act", cols,
  right: { ...right, tiles: [{ hand: "main", name: "Longsword", grip: "Main", group: "swords" }, { hand: "off", name: "Free (Fists)", grip: "Off", free: true }] }
};

/* ---------- the root, as hud.mjs ensureRoot() makes it ---------- */
const root = document.createElement("div");
root.id = "twod12-hud"; root.className = "twod12-hud floating";
root.innerHTML = '<div class="hud-players"></div><div class="hud-main"></div><div class="hud-ask"></div><div class="hud-hot"></div>';
document.body.append(root);
const main = root.querySelector(".hud-main");
const marks = (ap, rap, strikes) => HV.marksHtml({ ap, max: 4, slowed: 0, rap, rapMax: rap ? 1 : 0, strikes, showStrikes: false });
if (S === "strip" || S === "orderparty") {
  root.classList.add("is-strip");
  const pc = (key, name, sub, ad, wd, v, vm, r, rm, ap, o = {}) => ({ key, name, img: IMG[key], sub, ad, wd, speed: 5, rally: o.rally ?? "2/2", marks: marks(ap, o.rap ?? 0, 0), esc: HV.escHtml(2, 6), guard: o.guard ?? 0, bars: [{ name: "Vigor", cls: "v", left: v, max: vm }, { name: "Resolve", cls: "r", left: r, max: rm }], cond: o.cond ?? "" });
  main.innerHTML = HV.partyStripHtml({ momentum: "2", cards: [
    pc("aveline", "Aveline", "Human Paladin 1", 15, 12, 17, 26, 12, 18, 1, { guard: 4, cond: "Shield of Faith" }),
    pc("durgan", "Durgan", "Dwarf Fighter 1", 16, 10, 9, 30, 14, 14, 3, { rally: "1/2", cond: "Pressed 1 (EoT)" }),
    pc("kaela", "Kaela", "Elf Rogue 1", 13, 13, 20, 20, 8, 16, 3),
    pc("sylwen", "Sylwen", "Elf Archer 1", 12, 14, 18, 18, 16, 20, 0)
  ], side: S === "orderparty" ? HV.rightHtml({ order, view: "init", strip: true }) : "" });   // v0.0.941: the Order pane beside the party cards (I8 A)
} else {
  root.classList.add("is-bar");
  main.innerHTML = HV.tokenBarHtml(model);
  if (S === "ask") {   // the pick bar, as pickbar.mjs pickBar() builds and places it
    const bar = document.createElement("div");
    bar.className = "twod12-linebar twod12-pickbar in-hud in-side";
    bar.innerHTML = PB.pickBarHtml({ icon: "fa-crosshairs", text: "<b>Judge</b>: Which creature?", cancel: "Cancel",
      options: [{ id: "a", label: "Orc Warrior", img: IMG.orc, num: 1 }, { id: "b", label: "Ogre Chieftain", img: IMG.ogre, num: 2, why: "Too far" , off: true }, { id: "c", label: "Goblin Sneak", img: IMG.goblin, num: 3 }] });
    root.querySelector(".hb-ask").append(bar); root.classList.add("asking-side");
    // what hud.mjs syncSide() then sets: the tab pulled to Situational, its count, the urgent state
    const side = main.querySelector(".h3-side"); side.classList.add("has-sit", "has-any", "has-urg"); side.dataset.rtab = "sit";
    side.querySelector(".h3-sit").classList.add("on", "urg"); side.querySelector(".h3-rt-sit .h3-rcnt").textContent = "1";
    side.querySelectorAll(".h3-rt").forEach(b => b.setAttribute("aria-selected", String(b.dataset.rtab === "sit")));
  }
  // v0.0.961: an Action's area while it is placed (area: a 3 Burst 2 squares up, in empty air; areaself: an Emanation around its user; areacone: a Cone 5), the live
  // template.mjs startTemplate on a map of stand-ins; window.AREA (areamap.mjs) moves and clicks its mouse for a check
  if (S.startsWith("area")) await (await import("./areamap.mjs")).start(root, main, S, IMG);
}
// the macro bar, as hud.mjs placeHotbar() docks it
const slot = root.querySelector(".hud-main .h3-hot") ?? root.querySelector(".hud-hot");
const hot = document.createElement("div"); hot.className = "twod12-hotbar";
hot.innerHTML = HB.hotbarHtml(HB.hotbarModel([{ slot: 1, macro: { id: "m1", name: "Rest", img: "" } }], 1));
slot.append(hot); root.classList.add("with-hot"); root.classList.toggle("hot-in-bar", !!root.querySelector(".hud-main .h3-hot"));
// the combat strip's plate (carousel.mjs's markup, as core-theme/build.mjs copies it), for the AP, Reaction and Strike marks
if (q.get("strip") !== "0") {
  const plate = (c, i) => `<div class="tp ${i === 0 ? "act" : ""} d${c.d < 0 ? "m1" : "1"}" style="--tcc:transparent"><div class="tp-band">${i === 0 ? "Acting" : c.d < 0 ? "Foe" : "Ally"}</div><div class="tp-por"><img src="${c.img}" alt=""><span class="tp-seal">${c.init}</span></div><div class="tp-name">${c.name}</div><div class="tp-marks ${i === 0 ? "turn" : "react"}">${HV.marksHtml({ ap: c.ap, max: 3, slowed: 0, rap: c.rap ?? 0, rapMax: c.rap ? 1 : 0, strikes: c.sk ?? 0, showStrikes: true })}</div>${i === 0 ? `<div class="tp-move"><span>Move</span> <b>5</b> sq</div>` : ""}</div>`;
  const C = [{ name: "Aveline", img: IMG.aveline, init: 19, d: 1, ap: 1, sk: 1 }, { name: "Orc Warrior", img: IMG.orc, init: 17, d: -1, ap: 4 }, { name: "Durgan", img: IMG.durgan, init: 15, d: 1, ap: 4 }, { name: "Ogre Chieftain", img: IMG.ogre, init: 14, d: -1, ap: 4 }];
  document.body.insertAdjacentHTML("afterbegin", `<div id="twod12-carousel"><div class="tp-wrap"><div class="tc-list tp-list"><div class="tp-bookend"><div class="tp-bk-rnd"><small>Round</small><b>2</b></div></div>${C.map(plate).join("")}</div></div></div>`);
}
await document.fonts.ready;
await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
document.body.dataset.ready = "1";
