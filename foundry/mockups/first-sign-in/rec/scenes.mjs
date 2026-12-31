// The scenes: one for each setting, each with its variants (v). A scene lays its pieces, then returns the function that plays it.
import { followHtml } from "../../../twod12/module/followup.mjs"; import { jobsLine } from "../../../twod12/module/byhand.mjs";
import * as K from "./kit.mjs";
const { wait, pointer: P, IMG, A, SETTINGS } = K;
const C = await import("../../../gallery/looks/rest/cards.mjs");
const CC = C.CC;
export const SCENES = {};
const $ = (s, r = K.stage) => r.querySelector(s);

/* ---------- shared pieces ---------- */
const AVELINE = { name: "Aveline", img: IMG.aveline, pc: true, disp: 1 }, ORC = { name: "Orc Warrior", img: IMG.orc, disp: -1, sys: { bdt: 26, mdt: 14, pool: 40 } };
/** Smite's real card (foundry/gallery/data.json) with a roll on it. chips: its Effects' chips; dmg: rolled; took: applied. */
let smiteParts = null;
export async function smite({ rolled = true, dmg = false, took = null, name = "Smite", target = "Orc Warrior", short = true } = {}) {
  const it = C.item(name), p = smiteParts ??= await C.parts(it);
  const row = { name: target, uuid: "orc", total: 16, dc: 15, dcLabel: "AD", d1: [6], d2: [8], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: 2, label: "Weapon" }], tier: 2, base: 2, crit: false, doubles: false };
  const m = { kind: "attack", name, freq: p.freq, cost: p.cost, traitsHtml: "", tline: { targets: p.it.targets ?? "", dist: p.mk.dist ?? "", names: [target] }, flavor: short ? "" : p.it.flavor, card: p.card, hasDamage: true, outcomes: p.mk.outcomes, effectsHtml: p.mk.effectsHtml, effectsFrom: 2, critHtml: "", rows: rolled ? [row] : [] };
  if (dmg) m.dmg = { groups: [{ tier: 2, crit: false, comps: [{ pool: "B", sub: "Sl", total: 7, formula: "1d8 + 2", dice: [{ f: 8, r: 5 }], src: "Longsword" }, ...(name === "Smite" ? [{ pool: "M", sub: "Ho", total: 4, formula: "1d6!", dice: [{ f: 6, r: 4 }], src: "Smite" }] : [])], riders: "", rows: [0] }], rows: [{ name: target, uuid: "orc", mods: [], applied: took }] };
  return CC.cardContent(m);
}
const TOOK = { took: { B: 7, M: 4 }, state: "", factor: 1 }, TOOK7 = { took: { B: 7 }, state: "", factor: 1 };

/* ---------- 1. Damage ---------- */
SCENES.damage = { ms: 5000, async make(v) {
  await K.makeMap({ x: 0, w: 186, cx: 1400, cy: 610, scale: 1.05 }); const orc = await K.token("orc", { ...ORC, x: 1350, y: 550 });
  K.makeChat({ x: 186, w: 294 }); const li = K.post(await smite(), { still: true });
  const a = await smite({ dmg: true }), b = await smite({ dmg: true, took: TOOK });
  return async () => {
    P.show({ x: 300, y: 40 }); await wait(300); const d = $('[data-twod12="rollDamage"]'); await P.to(d, 600); await wait(100); await P.click(d);
    if (v === "on") { K.repost(li, b); await wait(60); await K.hurt(orc, { bodyLethal: 7, mindLethal: 4 }); await wait(500); await P.to({ x: 330, y: 40 }, 500); }
    else { K.repost(li, a); await P.to({ x: 330, y: 60 }, 450); await wait(500); const btn = $('[data-twod12="ccApply"]'); await P.to(btn, 650); await wait(200); await P.click(btn); K.repost(li, b); await K.hurt(orc, { bodyLethal: 7, mindLethal: 4 }); await wait(400); await P.to({ x: 330, y: 40 }, 500); }
    await wait(700);
  };
} };

/* ---------- the strip (carousel.mjs renderCarousel on a stand-in combat) ---------- */
let CAR = null;
const fighter = (id, name, img, o = {}) => { const flags = { ap: o.ap ?? 4, rap: 0, frozen: false, acted: !!o.acted, moveLeft: o.move ?? 0, freeMove: 0, init: {} };
  const actor = { type: o.pc ? "character" : "npc", uuid: `A.${id}`, isOwner: true, system: { apPerTurn: 4, speed: 5 }, items: [], effects: [], appliedEffects: [], statuses: new Set(), getFlag: () => undefined, name };
  return { id, name, img, tokenId: id, token: { disposition: o.pc ? 1 : -1, texture: { src: img }, object: null, id }, actor, initiative: o.i ?? 10, isDefeated: false, hidden: false, isOwner: true, flags: { twod12: flags }, f: flags, getFlag: (s, k) => flags[k], update: async () => {} }; };
const fight = (list, { round = 2, turn = 0 } = {}) => ({ id: "c1", started: true, round, turn, turns: list, combatants: Object.assign([...list], { get: id => list.find(c => c.id === id) }), get combatant() { return this.turns[this.turn]; }, getFlag: () => undefined });
async function strip(cmb, { x, y = 0, scale = 1, gm = true }) {
  CAR ??= await K.mod("carousel"); game.combat = cmb; game.user.isGM = gm;
  let host = $(".k-strip"); if (!host) { host = document.createElement("div"); host.className = "k-box k-strip"; host.style.cssText = `left:${x}px;top:${y}px;zoom:${scale}`; K.stage.append(host); }
  document.getElementById("twod12-carousel")?.remove(); CAR.renderCarousel(); const el = document.getElementById("twod12-carousel");
  el.style.cssText = "position:relative!important;left:0!important;top:0!important;transform:none!important;max-width:none!important"; el.innerHTML = K.html(el.innerHTML); host.replaceChildren(el); el.id = "twod12-carousel"; return el;
}
const HV = await K.mod("hudview"), CFG = await K.mod("config"), SM = await K.mod("sysmsg");
const FQ = CFG.FREQ_COLORS;
const line = (name, freq, stamps, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FQ[freq], dist: "", pools: "", sub: "", stamps, ...o });
/** Lines of the HUD (hudview.mjs colsHtml) in the HUD's own root, so its stylesheet draws them. */
const hudBox = (inner, { x, y, w, scale = 1, z = 6 }) => K.box(`<div class="twod12-hud floating is-bar k-hud" style="position:static;transform:none;width:${w}px;max-width:none"><div class="hud-main k-panel" style="position:static;transform:none;width:100%">${inner}</div></div>`, { x, y, w, scale, z });

/* ---------- 2. Conditions and Effects ---------- */
/** The card with what waits on it (v0.1.52), as the system writes it; done: given. */
const JOB = { id: "j1", name: "Pressed 2", to: "Orc Warrior" };
const waiting = (card, given = false) => `${card}${followHtml([{ icon: "fa-hand-pointer", html: given ? jobsLine([JOB]).replace(/<a [^>]*>([\s\S]*?)<\/a>/, '<span>$1 <i class="fa-solid fa-check"></i></span>') : jobsLine([JOB]) }])}`;
const giveIt = async (li, card, orc) => { const chip = $('[data-twod12="byHand"]'); if (!chip) throw new Error("no chip"); await P.to(chip, 650); await wait(180); await P.click(chip); K.repost(li, waiting(card, true)); await K.give(orc, "Pressed", { value: 2 }); };
SCENES.conditions = { ms: 5000, async make(v) {
  await K.makeMap({ x: 0, w: 186, cx: 1400, cy: 600, scale: 1.0 }); const orc = await K.token("orc", { ...ORC, x: 1350, y: 550 });
  K.makeChat({ x: 186, w: 294 }); const a = await smite({ name: "Thwart Cut" }), b = await smite({ name: "Thwart Cut", dmg: true, took: TOOK7 });
  const li = K.post(a, { still: true });
  return async () => {
    P.show({ x: 300, y: 40 }); await wait(300); const d = $('[data-twod12="rollDamage"]'); await P.to(d, 600); await P.click(d);
    K.repost(li, v === "on" ? b : waiting(b)); await K.hurt(orc, { bodyLethal: 7 });
    if (v === "on") { await wait(120); await K.give(orc, "Pressed", { value: 2 }); await P.to({ x: 330, y: 30 }, 500); }
    else { await wait(700); await giveIt(li, b, orc); await wait(300); await P.to({ x: 330, y: 30 }, 500); }
    await wait(1100);
  };
} };

/* ---------- 3. AP ---------- */
SCENES.ap = { ms: 5200, async make(v) {
  const av = fighter("av", "Aveline", IMG.aveline, { pc: true, i: 19, ap: 4, move: 0 }), orc = fighter("or", "Orc Warrior", IMG.orc, { i: 17 }), du = fighter("du", "Durgan", IMG.durgan, { pc: true, i: 15 });
  await K.makeMap({ x: 0, w: 480, cx: 1300, cy: 640, scale: .8 });
  const cmb = fight([av, orc, du]); const at = { x: 12, y: 4, scale: 1 }; await strip(cmb, at);
  const lines = [{ key: "encounter", label: "Encounter", fq: FQ.encounter, lines: [line("Smite", "encounter", [{ ap: 2, label: "2 AP" }, { ap: 3, label: "3 AP" }], { dist: "Reach 1", pools: "V/R" })] }];
  const hud = hudBox(HV.colsHtml(lines), { x: 236, y: 156, w: 236 });
  return async () => {
    P.show({ x: 300, y: 130 }); await wait(400); const ln = $(".hb-ln"); ln.classList.add("hover"); const s = $(".hb-st"); await P.to(s, 600); await P.click(s);
    if (v === "on") { av.f.ap = 2; av.f.acted = true; await strip(cmb, at); await P.to({ x: 420, y: 130 }, 600); }
    else {
      await wait(500); const plate = $('.tp[data-combatant-id="av"]') ?? $(".tp"), fl = document.createElement("div"); await P.to(plate, 700, .5, .75);
      fl.id = "twod12-apfloat"; fl.innerHTML = '<button type="button" data-tc="apminus">&minus;</button><span class="af-lbl">AP</span><button type="button" data-tc="applus">+</button>'; const r = plate.getBoundingClientRect(); fl.style.cssText = `display:flex;position:absolute;z-index:60;left:${r.left + r.width / 2 - 45}px;top:${r.bottom + 4}px`; K.stage.append(fl);
      const m = fl.querySelector("button"); await P.to(m, 350); for (const n of [3, 2]) { await wait(180); await P.click(m); av.f.ap = n; await strip(cmb, at); } await wait(200);
    }
    await wait(900);
  };
} };

/* ---------- 5. Reactions, 6. Skip unanswered Reactions ---------- */
const SP = await K.mod("stackpanel");
const rebuke = (o = {}) => ({ v: 2, id: "s1", host: "gm", hold: false, ready: false, base: { kind: "move", label: "", face: { name: "Orc Warrior", uuid: "T.orc", img: ORC.img }, squares: 2, ...o.base }, rows: [{ i: 0, name: "Aveline", itemName: "Rebuke", kind: "trigger", ap: 1, answerer: "gm", actorUuid: "A.av", tokenUuid: "T.av", targetUuid: "T.orc", targetName: "Orc Warrior", img: AVELINE.img, disp: 1, state: "wait", order: 0, result: "", turn: 0, ...o.row }], ...o.st });
const panel = (el, st, now) => { el.innerHTML = `<div id="twod12-stack" style="position:static;transform:none;width:100%">${K.html(SP.stackPanelHtml([{ st, msgId: "m" }], { userId: "gm", isGM: false, now }))}</div>`; };
SCENES.reactions = { ms: 5600, async make(v) {
  await K.makeMap({ x: 0, w: 480, cx: 1330, cy: 600, scale: .8 }); const av = await K.token("av", { ...AVELINE, x: 1150, y: 600 }), orc = await K.token("orc", { ...ORC, x: 1450, y: 500 });
  const el = K.box("", { x: 10, y: 10, w: 270, z: 8 }); const RX = await K.mod("rxoverlay"); void RX;
  return async () => {
    await wait(500); await K.walk(orc, [{ x: 1350, y: 600 }], 420); 
    const st = rebuke();
    if (v === "on") { panel(el, st, Date.now()); el.classList.add("k-in"); P.show({ x: 230, y: 130 }); await wait(600); const b = $('[data-st-act="use"]'); await P.to(b, 700); await wait(250); await P.click(b); panel(el, rebuke({ row: { state: "use", result: "done" } }), Date.now()); }
    else { hudBox(HV.colsHtml([{ key: "turn", label: "Turn", fq: FQ.turn, lines: [line("Rebuke", "turn", [{ ap: 1, label: "1R" }]), line("Shield of Faith", "turn", [{ ap: 1, label: "1R" }], { dist: "5 sq" })] }]), { x: 10, y: 10, w: 270 }); P.show({ x: 230, y: 130 }); await wait(700); const s = $(".hb-st"); s.closest(".hb-ln").classList.add("hover"); await P.to(s, 900); await wait(250); await P.click(s); }
    await K.hurt(orc, { mindLethal: 6 }); await K.give(orc, "Pressed", { value: 1 }); await wait(200); await P.to({ x: 330, y: 215 }, 500); await wait(900);
  };
} };

SCENES.timer = { ms: 6000, async make(v) {
  await K.makeMap({ x: 0, w: 480, cx: 1330, cy: 600, scale: .8 }); await K.token("av", { ...AVELINE, x: 1150, y: 600 }); await K.token("orc", { ...ORC, x: 1350, y: 600 });
  const el = K.box("", { x: 10, y: 10, w: 270, z: 8 });
  return async () => {
    const end = Date.now() + 4000, st = o => rebuke({ st: v === "on" ? { deadline: end } : {}, row: { answerer: "gm" }, ...o }); let over = false;
    const tick = () => { if (over) return; panel(el, st(), Date.now()); setTimeout(tick, 250); }; tick();
    if (v === "on") { await wait(4000); over = true; panel(el, rebuke({ row: { state: "skip" }, st: { ended: true } }), Date.now()); await wait(1500); }
    else await wait(5600);
  };
} };

/* ---------- 7. Boons and Banes ---------- */
const RD = await K.mod("rolldlg");
SCENES.boons = { ms: 5600, async make(v) {
  const it = C.item("Basic Attack") ?? C.item("Thwart Cut"), V = [await C.rollVersion(it, 0)], on = v === "on" ? "on" : "off";
  const inp = { name: it.name, flavor: "", freq: CFG.effectiveFrequency(it.system), freqLabel: "At-will", freqColor: "#a8433a", versions: V, ap: V[0].ap, roll: { name: "Weapon", mod: 2 }, canForce: false, multi: false, designer: false, showOdds: true, rollModes: [["publicroll", "Public Roll"]], rollMode: "publicroll",
    chips: [{ id: "fl", scope: "orc", row: "boons", kind: "boon", n: 1, label: "Flanking", start: on }, { id: "vu", scope: "orc", row: "boons", kind: "boon", n: 1, label: "Vulnerable 1", start: on }, { id: "cv", scope: "orc", row: "banes", kind: "bane", n: 1, label: "Low cover", start: on }],
    creatures: [{ uuid: "orc", name: "Orc Warrior", img: IMG.orc, def: "AD", dc: 15, dcParts: ["10"] }] };
  const st = RD.newState(inp); st.fold = { "g:roll": true };
  const inner = () => `<div class="rd">${RD.dialogHtml(inp, st)}</div>`, el = K.box(K.win(`${it.name}: Aveline`, "twod12 rolldlg", inner(), { w: 560 }), { x: 0, y: 0, w: 560, cls: "k-roll", scale: 480 / 560 });
  const redraw = () => { el.querySelector(".rd").outerHTML = K.html(inner()); fit(); }, fit = () => { const g = el.querySelector(".rd-grp"); el.style.top = "0px"; el.style.top = `${(-(g.getBoundingClientRect().top - K.stage.getBoundingClientRect().top) + 6) / (480 / 560)}px`; };
  await document.fonts.load('600 14px "Source Sans 3"'); await document.fonts.load('700 14px "Source Sans 3"'); await document.fonts.load('700 20px "Source Serif 4"'); fit();
  return async () => {
    fit(); P.show({ x: 440, y: 120 }); await wait(500);
    if (v === "off") for (const [n, id] of ["fl", "vu", "cv"].entries()) { const b = () => el.querySelectorAll(".rd-line")[n]; await P.to(b(), 600, .08, .5); await wait(100); await P.click(b()); RD.toggleChip(st, inp.chips.find(c => c.id === id)); redraw(); await wait(150); }
    else { await wait(400); await P.to({ x: 150, y: 215 }, 900); }
    await wait(1400);
  };
} };
const PW = await K.mod("pickwindow");
SCENES.hands = { ms: 5000, async make(v) {
  await K.makeMap({ x: 0, w: 480, cx: 1300, cy: 600, scale: .8 }); await K.token("du", { name: "Durgan", img: IMG.durgan, pc: true, x: 1050, y: 550, bar: true });
  hudBox(HV.colsHtml([{ key: "atwill", label: "At-will", fq: FQ.atwill, lines: [line("Reload", "atwill", [{ ap: 1, label: "1 AP" }]), line("Interact", "atwill", [{ ap: 1, label: "1 AP" }])] }]), { x: 10, y: 158, w: 220 });
  const asks = []; globalThis.__twod12Pick = o => { asks.push(o); return null; };
  await PW.pickOne({ title: "Reload: no free hand", text: "Durgan needs a free hand for Reload. What do you let go of first?", options: [{ k: "a", l: "Drop the Shield", sub: "Drops to the ground in your square", tag: "0 AP" }, { k: "b", l: "Drop the Nadziak", sub: "Drops to the ground in your square", tag: "0 AP" }] }); delete globalThis.__twod12Pick;
  const o = asks[0], card = `<div class="cw">${PW.pickWindowHtml(o.model())}</div>`;
  return async () => {
    P.show({ x: 200, y: 120 }); await wait(400); const s = $(".hb-st"); s.closest(".hb-ln").classList.add("hover"); await P.to(s, 700); await wait(150); await P.click(s);
    if (v === "on") { const w = K.box(K.win(o.title, "twod12 classwin pickwin pw-ask", card, { w: 340 }), { x: 130, y: 6, w: 340, z: 20, still: false }); await wait(900); const b = w.querySelectorAll("button:not(.mk-x)"); await P.to(b[0], 700); await wait(200); await P.click(b[0]); await wait(120); w.remove(); s.closest(".hb-ln").classList.remove("hover"); }
    else await K.notice("Durgan has no free hand for Reload (the hand requirement isn't enforced: it is used anyway).");
    await wait(1200);
  };
} };

/* ---------- 10. Bloodied, Strained and Down ---------- */
const PAL = await K.mod("statuspal");
SCENES.states = { ms: 5200, async make(v) {
  await K.makeMap({ x: 0, w: v === "on" ? 186 : 186, cx: 1400, cy: 610, scale: 1.05 }); const orc = await K.token("orc", { ...ORC, x: 1350, y: 550, sys: { ...ORC.sys, damage: { bodyLethal: 19 } } });
  K.makeChat({ x: 186, w: 294 }); const a = await smite({ name: "Basic Attack" }), b = await smite({ name: "Basic Attack", dmg: true, took: v === "on" ? { ...TOOK7, state: "bloodied" } : TOOK7 }), li = K.post(a, { still: true });
  return async () => {
    P.show({ x: 300, y: 40 }); await wait(300); const d = $('[data-twod12="rollDamage"]'); await P.to(d, 600); await P.click(d); K.repost(li, b);
    await K.hurt(orc, { bodyLethal: v === "on" ? 7 : 6.99 }, { say: 7 });
    if (v === "on") { await K.give(orc, "Bloodied"); await wait(500); await P.to({ x: 330, y: 40 }, 500); }
    else {
      await wait(400); const ids = ["bloodied", "dead", "dying", "strained", "unconscious"]; CONFIG.statusEffects = ids.map(id => ({ id, name: id[0].toUpperCase() + id.slice(1), img: `${K.COND}${id}.svg` }));
      await P.to({ x: 110, y: 130 }, 500); await P.click();
      const pal = K.box(`<form id="token-hud" class="placeable-hud mk-static"><div class="palette status-effects active" data-palette="effects" style="position:static">${ids.map(id => `<img class="effect-control" data-status-id="${id}" src="${K.COND}${id}.svg" alt="">`).join("")}</div></form>`, { x: 122, y: 14, z: 30 });
      PAL.groupPalette({ document: { actor: orc.actor } }, pal.querySelector("#token-hud")); pal.innerHTML = K.html(pal.innerHTML); window.PALX = pal;
      await wait(300); const r = pal.querySelector('[data-status-row="bloodied"]'); await P.to(r, 500); await P.click(r); r.querySelector("img").classList.add("active"); await wait(200); pal.remove(); await K.hurt(orc, { bodyLethal: .01 }, { float: false }); await K.give(orc, "Bloodied");
    }
    await wait(800);
  };
} };

/* ---------- 11. Auras and Zones ---------- */
const cells = (i0, i1, j0, j1) => { const o = []; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) o.push({ i, j }); return o; };
const MV = await K.mod("move"), MK = await K.mod("mapmark");
SCENES.movement = { ms: 5200, async make(v) {
  // walls are Foundry's own, so neither version crosses one; the chapel's south-east corner: a wall east of x 2100 and south of y 1100
  await K.makeMap({ x: 0, w: 480, cx: 1890, cy: 990, scale: .8 }); K.walls([[2100, 200, 2100, 1100], [1400, 1100, 2100, 1100]]);
  const av = await K.token("av", { ...AVELINE, x: 1600, y: 1000 }), orc = await K.token("orc", { ...ORC, x: 1900, y: 900 });
  const f = fighter("av", "Aveline", IMG.aveline, { pc: true, i: 19, ap: 4 }); f.token = av.document; f.actor = av.actor; Object.assign(av.actor.system, { speed: 5, apPerTurn: 4 });
  void orc; const at = { x: 6, y: 2, scale: .82 }, cmb = fight([f]); await strip(cmb, at);
  return async () => {
    const lay = new PIXI.Container(); MK.addOnTop(lay, MK.Z.ACTIVE);
    if (v === "on") MV.showRange(f, 5);
    const g0 = map().toStage({ x: 1650, y: 1050 }); P.show({ x: g0.x - 60, y: g0.y + 60 }); await wait(300); await P.to(g0, 400); await wait(150);
    const goal = { x: 2000, y: 1000 }; const ghost = new PIXI.Sprite(av.mesh.texture); ghost.alpha = .55; ghost.width = ghost.height = 100; lay.addChild(ghost); const g = new PIXI.Graphics(), lab = new PIXI.Container(); lay.addChild(g, lab);
    await P.to(map().toStage({ x: goal.x + 50, y: goal.y + 50 }), 1500, 0, 0, p => {
      const w = map().toWorld(p), cell = { x: Math.floor(Math.min(w.x, 2099) / 100) * 100, y: Math.floor(w.y / 100) * 100 }; ghost.position.set(Math.min(w.x - 50, 2000), w.y - 50);
      const a = av.center, b = { x: cell.x + 50, y: cell.y + 50 }, n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / 100; g.clear(); lab.removeChildren(); if (!n) return;
      g.lineStyle(6, 0x14110e, .6).moveTo(a.x, a.y).lineTo(b.x, b.y); g.lineStyle(3, 0xefe6d5, .95).moveTo(a.x, a.y).lineTo(b.x, b.y);
      if (v === "on") { const pl = MK.plate([`${n} sq`, "1 AP"], { fs: 20 }); pl.position.set(b.x, b.y - 60); lab.addChild(pl); }
    });
    await wait(300); await P.click(); lay.removeChildren(); if (v === "on") MV.clearRange?.();
    if (v === "on") { f.f.ap = 3; f.f.moveLeft = 1; f.f.acted = true; } await K.walk(av, [goal], 170); await strip(cmb, at); await wait(1000);
  };
} };
const map = () => K.map;

/* ---------- 11 ---------- */
const AV = await K.mod("areavisuals");
const HEARTH = C.data.names["Compendium.twod12.effects.Item.n6Rnad5U6qx7snvK"];
SCENES.zones = { ms: 6400, async make(v) {
  await K.makeMap({ x: 0, w: 232, cx: 1335, cy: 640, scale: .62 }); await K.token("to", { name: "Tobin", img: `${A}pcs/tobin.png`, pc: true, x: 1200, y: 600 }); const ka = await K.token("ka", { name: "Kaela", img: IMG.kaela, pc: true, x: 1400, y: 700 });
  AV.syncAreaVisual("h", { cells: cells(5, 7, 11, 13), traits: ["fire"], name: "Hearthward" });
  K.makeChat({ x: 232, w: 248 }); const it = C.item("Hearthward"), p = await C.parts(it);
  const chip = await C.enrichCard("@Effect[Compendium.twod12.effects.Item.n6Rnad5U6qx7snvK|who:targets]{1 Boon}", it);
  const li = K.post(CC.cardContent({ kind: "noroll", name: "Hearthward", freq: p.freq, cost: p.cost, traitsHtml: "", tline: { targets: "", dist: "", names: [] }, flavor: "", card: p.card, hasDamage: false, outcomes: {}, effectHtml: v === "off" ? p.mk.effectsHtml.replace(/<(\w+)[^>]*>1(?:\s|&nbsp;)Boon<\/\1>|1(?:\s|&nbsp;)Boon/, chip) : p.mk.effectsHtml, effectsFrom: 1, critHtml: "", rows: [] }), { still: true });
  const img = "systems/twod12/icons/conditions/empowered.svg"; void li;
  return async () => {
    if (v === "off") P.show({ x: 330, y: 40 });
    await wait(500); await K.walk(ka, [{ x: 1300, y: 600 }], 500); let e = null;
    if (v === "on") e = await K.give(ka, "Hearthward (Boon)", { img }); else { await wait(300); const c = $("a.twod12-inline"); await P.to(c, 700); await wait(150); await P.click(c); e = await K.give(ka, "Hearthward (Boon)", { img }); }
    await wait(v === "on" ? 1700 : 1000); await K.walk(ka, [{ x: 1400, y: 700 }], 500); if (v === "on") await K.drop(ka, e); await wait(1300);
  };
} };

/* ---------- 9. Turn start and end ---------- */
const HP = await K.mod("hudhp"), DK = await K.mod("turndock");
SCENES.turn = { ms: 7000, async make(v) {
  await K.makeMap({ x: 0, w: 214, cx: 1400, cy: 600, scale: .95 }); const sy = await K.token("sy", { name: "Sylwen", img: IMG.sylwen, pc: true, x: 1350, y: 540, sys: { bdt: 22, mdt: 22, pool: 44, damage: { bodyLethal: 5 } } });
  const lg = await K.give(sy, "Lingering", { float: false }), pr = await K.give(sy, "Pressed", { value: 2, float: false }); void lg;
  const a = fighter("sy", "Sylwen", IMG.sylwen, { pc: true, i: 18, ap: 0, acted: true }), b = fighter("or", "Orc Warrior", IMG.orc, { i: 17 }), cmb = fight([a, b]), at = { x: 222, y: 4, scale: .86 };
  K.makeChat({ x: 214, w: 266 }).style.zIndex = 0; await strip(cmb, at);
  const L = (k, n, f, t, o = {}) => ({ k, n, b: f, a: t, s: k === "act" ? f - t : 0, ...o });
  const endM = DK.dockModel({ who: "Sylwen", round: 2, lines: [L("regain", "AP regained", 0, 4, { rd: 1, full: 4, t: 10 }), L("start", "Turn start", 4, 4, { q: 0, full: 4, t: 30 }), L("act", "Steady Draw", 4, 2, { t: 40 }), L("act", "Basic Attack", 2, 0, { t: 50 })], ticks: [{ name: "Pressed 2", on: "Sylwen", step: "end", rem: 0 }], on: [], ap: 0, regain: L("regain", "AP regained", 0, 4, { rd: 2 }) });
  return async () => {
    P.show({ x: 420, y: 190 }); await wait(400); const nx = $('.k-strip .tc-next, .k-strip [data-tc="next"]'); await P.to(nx, 650); await wait(150); await P.click(nx); a.f.ap = 4; a.f.acted = false; cmb.turn = 1; await strip(cmb, at); K.post(DK.endCardHtml(endM));
    if (v === "on") { await wait(250); await K.hurt(sy, { bodyLethal: 4 }); await wait(700); await K.drop(sy, pr); await P.to({ x: 440, y: 160 }, 600); }
    else {
      await wait(400); const c = K.map.toStage(sy.center); await P.to(c, 500, 0, 0); await P.click();
      const hb = K.box(`<div id="token-hud" class="mk-static"><div class="attribute">${HP.hudHpHtml({ bdt: 22, mdt: 22, vigorLeft: 17, resolveLeft: 22 })}</div></div>`, { x: c.x - 48, y: c.y + 52, w: 96, z: 20 });
      const inp = hb.querySelector("input"); await P.to(inp, 350); await P.click(inp); await wait(150); inp.value = "-"; await wait(150); inp.value = "-4"; await wait(350); hb.remove(); await K.hurt(sy, { bodyLethal: 4 });
      await wait(250); CONFIG.statusEffects = ["exhausted", "lingering", "pressed", "vulnerable"].map(id => ({ id, name: id[0].toUpperCase() + id.slice(1), img: `${K.COND}${id}.svg` }));
      const pal = K.box(`<form id="token-hud" class="placeable-hud mk-static"><div class="palette status-effects active" data-palette="effects" style="position:static">${CONFIG.statusEffects.map(s => `<img class="effect-control${["lingering", "pressed"].includes(s.id) ? " active" : ""}" data-status-id="${s.id}" src="${s.img}" alt="">`).join("")}</div></form>`, { x: 122, y: 100, z: 30, scale: .92 });
      PAL.groupPalette({ document: { actor: sy.actor } }, pal.querySelector("#token-hud")); pal.innerHTML = K.html(pal.innerHTML); const r = pal.querySelector('[data-status-row="pressed"]'); await P.to(r, 500); await P.click(r); await wait(100); pal.remove(); await K.drop(sy, pr);
    }
    await wait(1200);
  };
} };

/* ---------- 12. Escalation ---------- */
const escCell = n => `<div class="application sheet twod12 twod12-actor themed theme-${K.THEME}" style="width:236px;min-width:0"><section class="window-content" style="padding:0"><div class="twod12 sheet pcs ps2" style="padding:0;min-width:0"><div class="ps2-combat std" style="grid-template-columns:1fr"><div class="ps2-cell ps2-ap ps2-marks"><span class="k">AP</span><span class="ps2-mrow"><span class="ps2-pips">${[1, 2, 3, 4].map(() => '<a class="pip on"></a>').join("")}</span></span><span class="k">Esc.</span><span class="ps2-mrow"><span class="ps2-ticks">${[1, 2, 3, 4, 5, 6].map(k => `<a class="${k <= n ? "on" : ""}${k % 2 ? "" : " rg"}" data-n="${k}"></a>`).join("")}</span><b class="ps2-en">${n}</b></span></div></div></div></section></div>`;
SCENES.escalation = { ms: 5000, async make(v) {
  await K.makeMap({ x: 0, w: 480, cx: 1300, cy: 600, scale: .8 });
  const du = fighter("du", "Durgan", IMG.durgan, { pc: true, i: 9, ap: 0 }), av = fighter("av", "Aveline", IMG.aveline, { pc: true, i: 19 }), orc = fighter("or", "Orc Warrior", IMG.orc, { i: 17 }), cmb = fight([av, orc, du], { round: 2, turn: 2 }), at = { x: 8, y: 2, scale: .94 };
  await strip(cmb, at); const sh = K.box(escCell(1), { x: 236, y: 182, w: 236, z: 8 });
  return async () => {
    P.show({ x: 200, y: 180 }); await wait(500); const nx = $('.k-strip .tc-next, .k-strip [data-tc="next"]'); await P.to(nx, 650); await wait(150); await P.click(nx); cmb.turn = 0; cmb.round = 3; await strip(cmb, at);
    if (v === "on") { await wait(350); sh.innerHTML = K.html(escCell(2)); await P.to({ x: 420, y: 120 }, 600); } else { await wait(700); const t = sh.querySelector('[data-n="2"]'); await P.to(t, 800); await wait(200); await P.click(t); sh.innerHTML = K.html(escCell(2)); }
    await wait(1200);
  };
} };

/* ---------- The three levels: one moment (Aveline's Thwart Cut hits the Orc Warrior), small for layout A and large for layout B ---------- */
const level = big => ({ size: big ? [560, 320] : [300, 262], ms: 7600, async make(v) {
  if (big) { await K.makeMap({ x: 0, y: 0, w: 256, h: 320, cx: 1400, cy: 560, scale: 1.1 }); K.makeChat({ x: 256, y: 0, w: 304, h: 320 }); }
  else { await K.makeMap({ x: 0, y: 0, w: 300, h: 104, cx: 1330, cy: 600, scale: .8 }); K.makeChat({ x: 0, y: 104 / .88, w: 300 / .88, h: 158 / .88 }).style.zoom = .88; }
  const orc = await K.token("orc", { ...ORC, x: big ? 1350 : 1382, y: big ? 575 : 553 }), av = fighter("av", "Aveline", IMG.aveline, { pc: true, i: 19 }), cmb = fight([av]), at = big ? { x: 10, y: 4, scale: .94 } : { x: 6, y: 0, scale: .84 };
  await strip(cmb, at); $(".k-strip").classList.add("k-solo");
  const a = await smite({ name: "Thwart Cut" }), b = await smite({ name: "Thwart Cut", dmg: true }), c = await smite({ name: "Thwart Cut", dmg: true, took: TOOK7 }), rest = big ? { x: 420, y: 24 } : { x: 160, y: 90 };
  return async () => {
    P.show(rest); await wait(500); const li = K.post(a); if (v !== "none") { av.f.ap = 3; await strip(cmb, at); }
    const d = $('[data-twod12="rollDamage"]'); await P.to(d, 650); await wait(120); await P.click(d); K.repost(li, v === "full" ? c : b);
    if (v === "full") { await wait(80); await K.hurt(orc, { bodyLethal: 7 }); await wait(500); await K.give(orc, "Pressed", { value: 2 }); await P.to(rest, 500); }
    else {
      await wait(350); const ap = $('[data-twod12="ccApply"]'); await P.to(ap, 600); await wait(150); await P.click(ap); K.repost(li, waiting(c)); await K.hurt(orc, { bodyLethal: 7 });
      await wait(250); await giveIt(li, c, orc);
      if (v === "none") { const plate = $(".tp"), r = plate.getBoundingClientRect(), fl = document.createElement("div"); await P.to(plate, 550, .5, .7); fl.id = "twod12-apfloat"; fl.innerHTML = '<button type="button" data-tc="apminus">&minus;</button><span class="af-lbl">AP</span><button type="button" data-tc="applus">+</button>'; fl.style.cssText = `display:flex;position:absolute;z-index:60;left:${r.left + r.width / 2 - 45}px;top:${r.bottom + 3}px`; K.stage.append(fl); const m = fl.querySelector("button"); await P.to(m, 300); for (const n of [3]) { await wait(200); await P.click(m); av.f.ap = n; await strip(cmb, at); } }
      else await P.to(rest, 500);
    }
    await wait(900);
  };
} });
SCENES.level = level(false); SCENES.levelbig = level(true);

/* ---------- Me: the map's numbers, areas, discs, callouts ---------- */
SCENES.floats = { ms: 4200, async make(v) {   // v: slash | plain | off
  SETTINGS.floatText = v !== "off"; SETTINGS.floatStyle = v === "plain" ? "plain" : "slash";
  await K.makeMap({ x: 0, w: 480, cx: 1400, cy: 600, scale: 1.05 }); const orc = await K.token("orc", { ...ORC, x: 1350, y: 555 });
  return async () => { await wait(500); await K.hurt(orc, { bodyLethal: 7 }); await wait(1100); await K.give(orc, "Pressed", { value: 2 }); await wait(1900); };
} };
SCENES.areafx = { size: [320, 200], ms: 5000, async make(v) {   // v: normal | subtle | static | off
  SETTINGS.areaFx = v; await K.makeMap({ x: 0, w: 320, h: 200, cx: 1350, cy: 650, scale: .56 }); await K.token("to", { name: "Tobin", img: `${A}pcs/tobin.png`, pc: true, x: 1300, y: 600 });
  AV.syncAreaVisual("h", { cells: cells(5, 7, 12, 14), traits: ["fire"], name: "Hearthward" });
  return async () => { await wait(4900); };
} };
SCENES.discs = { ms: 1000, still: 400, async make(v) {
  SETTINGS.conditionDiscs = v === "on"; await K.makeMap({ x: 0, w: 480, cx: 1400, cy: 600, scale: 1.05 });
  const orc = await K.token("orc", { ...ORC, x: 1450, y: 560 }), av = await K.token("av", { ...AVELINE, x: 1250, y: 560 });
  for (const [n, value] of [["Pressed", 2], ["Prone", 0], ["Vulnerable", 1], ["Lingering", 0]]) await K.give(orc, n, { value, float: false });
  for (const [n, value] of [["Exhausted", 1], ["Slowed", 1]]) await K.give(av, n, { value, float: false });
  return async () => { await wait(900); };
} };
const TF = await K.mod("triggerfx");
SCENES.callouts = { ms: 4600, async make(v) {
  SETTINGS.triggerCallouts = v === "on"; await K.makeMap({ x: 0, w: 480, cx: 1430, cy: 600, scale: .8 }); const av = await K.token("av", { ...AVELINE, x: 1200, y: 480 }), orc = await K.token("orc", { ...ORC, x: 1400, y: 480 });
  void av; return async () => {
    await wait(700); const it = C.item("Rebuke"); TF.showTriggerCallout({ ...TF.calloutFromDoc({ ...it, name: "Rebuke", img: it?.img, system: it?.system }, { kicker: "Aveline \u00b7 Reaction", sub: "", kind: "rx", actorUuid: "A.av", targetUuid: "A.orc" }), silent: true });
    await wait(300); await K.hurt(orc, { mindLethal: 6 }); await K.give(orc, "Pressed", { value: 1 }); await wait(3100);
  };
} };

/* ---------- Me: rolling ---------- */
const RA = await K.mod("rollanim");
SCENES.rollanim = { ms: 5600, async make(v) {
  SETTINGS.rollAnim = v === "on"; await K.makeMap({ x: 0, w: 186, cx: 1400, cy: 600, scale: 1.0 }); await K.token("orc", { ...ORC, x: 1350, y: 550 }); K.makeChat({ x: 186, w: 294 });
  const card = await smite({ name: "Thwart Cut" });
  return async () => {
    await wait(500); if (v === "on") { const an = RA.buildRollAnim({ d1: [6], d2: [7], mod: 2, bo: 1, ba: 0, sources: [{ name: "Flanking", boons: 1 }], total: 16, tier: 2, crit: false }, { title: "Thwart Cut", modLabel: "Weapon", dc: 15 }); await RA.emitRollAnim(an); }
    K.post(card); await wait(1000);
  };
} };
SCENES.skip = { ms: 5200, async make(v) {
  await K.makeMap({ x: 0, w: 186, cx: 1400, cy: 500, scale: .9 }); await K.token("orc", { ...ORC, x: 1350, y: 440 }); K.makeChat({ x: 186, w: 294 });
  hudBox(HV.colsHtml([{ key: "round", label: "Round", fq: FQ.round, lines: [line("Thwart Cut", "round", [{ ap: 1, label: "1 AP" }]), line("Drawing Light", "round", [{ ap: 1, label: "1 AP" }])] }]), { x: 4, y: 158, w: 178 });
  const it = C.item("Thwart Cut"), V = [await C.rollVersion(it, 0)], inp = { name: it.name, flavor: "", freq: "round", freqLabel: "Round", freqColor: FQ.round, versions: V, ap: V[0].ap, roll: { name: "Weapon", mod: 2 }, canForce: false, multi: false, designer: false, showOdds: true, rollModes: [["publicroll", "Public Roll"]], rollMode: "publicroll", chips: [], creatures: [{ uuid: "orc", name: "Orc Warrior", img: IMG.orc, def: "AD", dc: 15, dcParts: ["10"] }] };
  const st = RD.newState(inp); st.fold = {}; const card = await smite({ name: "Thwart Cut" });
  return async () => {
    P.show({ x: 230, y: 60 }); await wait(400); const s = $(".hb-st"); s.closest(".hb-ln").classList.add("hover"); await P.to(s, 650); await wait(150); await P.click(s);
    if (v === "off") {
      const scale = .8, el = K.box(K.win(`${it.name}: Aveline`, "twod12 rolldlg", `<div class="rd">${RD.dialogHtml(inp, st)}</div>`, { w: 560 }), { x: 0, y: 0, w: 560, cls: "k-roll", scale, z: 40 }), b = el.querySelector(".rd-go");
      const s0 = K.stage.getBoundingClientRect(), br = b.getBoundingClientRect(); el.style.left = `${20 / scale}px`; el.style.top = `${(232 - (br.bottom - s0.top) - 8) / scale}px`;
      await wait(600); await P.to(b, 700); await wait(150); await P.click(b); el.remove();
    }
    K.post(card); await P.to({ x: 200, y: 40 }, 500); await wait(900);
  };
} };

/* ---------- Me: stills ---------- */
SCENES.order = { ms: 1000, still: 300, async make(v) {
  await K.makeMap({ x: 0, w: 480, cx: 1300, cy: v === "strip" ? 560 : 600, scale: .8 }); await K.token("orc", { ...ORC, x: v === "strip" ? 1450 : 1050, y: v === "strip" ? 610 : 650 }); await K.token("av", { ...AVELINE, x: v === "strip" ? 1100 : 1050, y: v === "strip" ? 610 : 500 });
  if (v === "strip") await strip(fight([fighter("av", "Aveline", IMG.aveline, { pc: true, i: 19, move: 5 }), fighter("or", "Orc Warrior", IMG.orc, { i: 17 }), fighter("du", "Durgan", IMG.durgan, { pc: true, i: 15 })]), { x: 8, y: 2, scale: .96 });
  else {
    const sq = (ap, kind = "react") => HV.marksHtml({ ap, max: 4, slowed: 0, rap: 0, rapMax: 0, strikes: kind === "turn" ? 1 : 0, showStrikes: true }), r = (id, name, img, init, side, o = {}) => ({ id, name, img, init, side, ap: 4, marks: sq(4), marksKind: "react", ...o });
    const order = { started: true, round: 2, gm: false, canAct: true, swapping: false, swapWhy: "", unrolled: 0, hasSnap: true, rows: [r("a", "Aveline", IMG.aveline, 19, 1, { acting: true, marks: sq(4, "turn"), marksKind: "turn", move: { n: 5, evade: false } }), r("o", "Orc Warrior", IMG.orc, 17, -1), r("d", "Durgan", IMG.durgan, 15, 1, { ap: 2, marks: sq(2) })] };
    K.box(`<div class="twod12-hud floating is-bar k-hud" style="position:static;transform:none;width:300px"><div class="hud-main k-panel" style="position:static;transform:none;width:100%">${HV.rightHtml({ order, view: "init" })}</div></div>`, { x: 176, y: 8, w: 298 });
  }
  return async () => { await wait(900); };
} };
SCENES.card = { size: [300, 186], ms: 600, still: 300, async make() { K.makeChat({ x: 0, w: 300, h: 186 }); K.post(await smite({ name: "Smite", dmg: true }), { still: true }); return async () => { await wait(500); }; } };
