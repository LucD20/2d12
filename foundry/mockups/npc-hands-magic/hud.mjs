// A MOCKUP. The NPC's HUD drawn by the system's own functions (hudview.mjs tokenBarHtml, as foundry/gallery/looks/hud.mjs does), with the PC's two
// hand tiles: pcsheet.mjs handTiles on the Orc Warrior's own weapons. The live HUD leaves them out for an NPC (hud.mjs: "!npc" before handTiles).
//   hud.html?look=modern|classic&theme=dark|light&off=1 (the Spear in the off hand)&today=1 (the HUD as it is today, no tiles)
import { makeActor } from "../sheets/model.mjs";
const q = new URLSearchParams(location.search);
const THEME = q.get("theme") === "light" ? "light" : "dark";
document.body.classList.add(`theme-${THEME}`);
document.documentElement.classList.toggle("look-classic", q.get("look") === "classic");
const T = "../../twod12/";
const HV = await import(`${T}module/hudview.mjs`), HB = await import(`${T}module/hudhotbar.mjs`), PCS = await import(`${T}module/pcsheet.mjs`);
const { FREQ_COLORS, TWOD12 } = await import(`${T}module/config.mjs`);
const A = `${T}art/`, IMG = { orc: `${A}npcs/orc-warrior.png`, aveline: `${A}pcs/aveline.png` };
const data = await (await fetch("actors.json")).json();
const orc = makeActor(data.orc, { items: q.get("off") ? { Handaxe: { wielded: true, hands: 1, hand: "main" }, Spear: { wielded: true, hands: 1, hand: "off" } } : { Handaxe: { wielded: true, hands: 1, hand: "main" } } });
const tiles = q.get("today") ? [] : PCS.handTiles(orc.itemTypes.weapon, true);

/* made-up state in the shape hud.mjs builds (tokenModel); the names, costs and Frequencies are the Orc Warrior's own cards */
const st = (ap, o = {}) => ({ ap, label: `${ap} AP`, ...o });
const ln = (name, freq, stamps, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FREQ_COLORS[freq], dist: "", pools: "", sub: "", stamps, ...o });
const act = [ln("Hamstringing Axe", "atwill", [st(1)], { dist: "Reach 1", band: "in", pools: "V", gw: "Handaxe" }), ln("Barbed Javelin", "atwill", [st(1)], { dist: "6 sq.", band: "in", pools: "V", gw: "Spear" }), ln("Cleaving Arc", "round", [st(2)], { dist: "Reach 1", band: "in", pools: "V", gw: "Handaxe" })];
const cols = HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: act.filter(l => l.freq === k) })).filter(c => c.lines.length);
const s = orc.system;
const defs = [{ key: "ad", word: "AD", label: "AD", value: s.armorDC ?? 13, tip: "Armor Defense" }, { key: "wd", word: "WD", label: "WD", value: s.wardDC ?? 13, tip: "Ward Defense" },
  ...Object.entries(TWOD12.attributes).map(([key, word]) => { const v = Number(s.attributes?.[key]) || 0; return { word, label: word.slice(0, 2), value: v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : "0", hud: "attr", data: { key } }; })];
const target = { name: "Aveline", uuid: "t-av", img: IMG.aveline, sub: "Human Paladin 1", dist: "1 sq", pills: [{ text: "Bloodied", cls: "bane" }], cover: "" };
const model = {
  h3: true, npc: true, name: "Orc Warrior", img: IMG.orc, sub: "Standard", guard: 0,
  bars: [{ name: "Vigor", cls: "v", left: 22, max: 31, nl: 0 }, { name: "Resolve", cls: "r", left: 16, max: 19, nl: 0 }],
  meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 0 }, conds: [],
  defs, tabs: HV.HUD_TABS_NPC.map(([k, label]) => ({ k, label })), tab: "act", cols,
  right: { target, targetCount: 1, view: "tgt", tiles }
};
const root = document.createElement("div");
root.id = "twod12-hud"; root.className = "twod12-hud floating is-bar";
root.innerHTML = '<div class="hud-players"></div><div class="hud-main"></div><div class="hud-ask"></div><div class="hud-hot"></div>';
document.body.append(root);
const main = root.querySelector(".hud-main");
main.innerHTML = HV.tokenBarHtml(model);
const slot = root.querySelector(".hud-main .h3-hot") ?? root.querySelector(".hud-hot");
const hot = document.createElement("div"); hot.className = "twod12-hotbar";
hot.innerHTML = HB.hotbarHtml(HB.hotbarModel([{ slot: 1, macro: { id: "m1", name: "Rest", img: "" } }], 1));
slot.append(hot); root.classList.add("with-hot"); root.classList.toggle("hot-in-bar", !!root.querySelector(".hud-main .h3-hot"));
await document.fonts.ready;
await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
document.body.dataset.ready = "1";
