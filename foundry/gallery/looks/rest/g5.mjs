// Group 5: the drawers and the map's bars.
// From live functions: the Tools drawer (toolbox.mjs toolboxHtml), the Token HUD's Health boxes and status palette (hudhp.mjs hpHud and
// statuspal.mjs groupPalette, run on a stand-in of Foundry's Token HUD, whose markup and CSS are Foundry's own and not in the repository), the
// Effects tray's hover card (effects.mjs dockTipHtml), the time bar (clock.mjs barHtml), the light indicator and its panel (lightlabel.mjs barHtml /
// popoverHtml), two floating bars (pickbar.mjs pickBarHtml, leanbar.mjs leanBarHtml), the zone tooltip's groups (zonetip.mjs zoneTipGroups).
// Copied markup (the functions that write it are not pure): the Effects tray's icons (effects.mjs renderPanel) and the zone tooltip's frame (zonetip.mjs show).
import { surface, ready, IMG, esc } from "./lib.mjs";
globalThis.canvas.scene = { environment: { darknessLevel: 0.55 }, darkness: 0.55 };
const TB = await import("../../../twod12/module/toolbox.mjs"), SP = await import("../../../twod12/module/statuspal.mjs"), HP = await import("../../../twod12/module/hudhp.mjs");
const FX = await import("../../../twod12/module/effects.mjs"), CK = await import("../../../twod12/module/clock.mjs"), LL = await import("../../../twod12/module/lightlabel.mjs");
const PB = await import("../../../twod12/module/pickbar.mjs"), LB = await import("../../../twod12/module/leanbar.mjs"), ZT = await import("../../../twod12/module/zonetip.mjs");
const { condPicHtml } = await import("../../../twod12/module/util.mjs"), { highlightText } = await import("../../../twod12/module/config.mjs");
const C = "systems/twod12/icons/conditions/";

surface("tools", "Tools drawer, the GM's: two overlays on", `<aside id="twod12-toolbox" class="twod12 twod12-toolbox mk-static" role="dialog">${TB.toolboxHtml({ isGM: true, active: { loe: true, light: true } })}</aside>`);

// the right-click Token HUD: Foundry's frame (a stand-in), then the system's two functions on it
{
  const ids = SP.STATUS_GROUPS.flatMap(g => g.ids), on = new Set(["bloodied", "prone", "pressed", "vulnerable"]);
  CONFIG.statusEffects = ids.map(id => ({ id, name: id.replace(/(^|-)([a-z])/g, (m, a, b) => (a ? "-" : "") + b.toUpperCase()), img: `${C}${id}.svg` }));
  const ctl = (icon, cls = "") => `<button type="button" class="control-icon ${cls}"><i class="fa-solid ${icon}"></i></button>`;
  const box = surface("tokenhud", "Right-click Token HUD (Foundry's frame is a stand-in): the Vigor and Resolve boxes under the token, the status palette in groups, four conditions on",
    `<div id="hud" class="mk-hud"><form id="token-hud" class="placeable-hud mk-static"><div class="col left">${ctl("fa-up-down-left-right")}${ctl("fa-gear")}${ctl("fa-eye-slash")}</div>
      <div class="col middle"><div class="attribute bar2"></div><img class="mk-token" src="${IMG.orc}" alt=""><div class="attribute bar1"><input type="text" name="bar1.value" value="20"></div></div>
      <div class="col right">${ctl("fa-skull")}${ctl("fa-bolt", "active")}${ctl("fa-crosshairs")}<div class="palette status-effects active" data-palette="effects">${ids.map(id => `<img class="effect-control${on.has(id) ? " active" : ""}" data-status-id="${id}" src="${C}${id}.svg" alt="">`).join("")}</div></div></form></div>`);
  const hud = box.querySelector("#token-hud"), actor = { type: "npc", system: { bdt: 20, mdt: 12, grit: 16, vigorLeft: 11, gritLeft: 16, resolveLeft: 12, damage: {} }, statuses: on };
  try { HP.hpHud({ document: { actor } }, hud); SP.groupPalette({ document: { actor } }, hud); } catch (e) { console.error(e); }
}

// v0.0.992: the strip beside the token once a condition is on (condstrip.mjs stripHtml): Hindered corrected, Provoked's source asked, Prone opened again
{
  const CS = await import("../../../twod12/module/condstrip.mjs");
  const HIN = { hasValue: true, valueOptional: true, ends: {}, rules: [{ id: "r1", ruleType: "stats", stat: "speed", amount: "floor(speed/2)", countsAs: "setTo", when: [{ not: "cause:valued" }] }, { id: "r2", ruleType: "stats", stat: "speed", amount: -1, countsAs: "increase", timesValue: true, minimum: 1, when: ["cause:valued"] }] };
  const PRO = { hasValue: true, ends: {}, rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, timesValue: true }, when: [{ not: "action:targets:origin" }] }] };
  const creatures = [["Orc Warrior", IMG.orc], ["Ogre Chieftain", IMG.ogre, true], ["Durgan", IMG.durgan], ["Aveline", IMG.aveline]].map(([name, img, hideName], i) => ({ id: `t${i}`, uuid: `A${i}`, name, img, num: i + 1, hideName }));
  const st = (sys, o) => CS.freshState(sys, o), strip = m => `<div class="twod12 twod12-ac ac-after mk-static">${CS.stripHtml({ who: "Sylwen", creatures, ...m })}</div>`;
  surface("condstrip", "The strip beside the token: a condition that is on, one whose source is asked first, one opened again with Shift", `<div class="mk-row">${strip({ name: "Hindered", sys: HIN, st: st(HIN, { valued: true, value: 2, dur: "eot" }), speed: 4 })}${strip({ name: "Provoked", sys: PRO, st: st(PRO), ask: "origin" })}${strip({ name: "Provoked", sys: PRO, st: st(PRO, { value: 2, dur: "rounds", rounds: 1, origin: "A0" }), edit: true })}</div>`);
}

// the Effects tray: its icons (markup copied from effects.mjs renderPanel) and the hover card of one (dockTipHtml)
{
  const ic = (id, extra = "", cls = "") => `<div class="fx-icon${cls}" data-effect-id="${id}" aria-label="${id}">${condPicHtml(`${C}${id}.svg`)}${extra}</div>`;
  const tray = `<div id="twod12-effects" class="mk-static">${ic("bloodied")}${ic("vulnerable", '<span class="fx-val">2</span>')}<div class="fx-chain"><span class="fx-chainline"></span><i class="fa-solid fa-link"></i></div>${ic("prone", "", " fx-linked")}${ic("staggered", '<span class="fx-val fx-tag">Strike</span>')}${ic("pressed", '<span class="fx-val">1</span>', " fx-off")}</div>`;
  const tip = `<div id="twod12-fxtip" class="twod12-fxtip mk-static" role="tooltip" style="display:block">${FX.dockTipHtml({ name: "Vulnerable 2", left: "2 rounds", text: "Rolls against you gain 2 Boons.", guard: "", ends: "End of Aveline's next turn", from: "Aveline", act: "Smite", withName: "", controls: "Click: +1 \u00b7 Right-click: \u22121 \u00b7 Shift+click: settings \u00b7 Ctrl+click: remove" })}</div>`;
  surface("effects", "Effects tray beside the chat (five Effects: a valued one, a linked pair, one with a tag, one that doesn't apply) and the hover card of one", `<div class="mk-row">${tip}${tray}</div>`);
}

game.time.worldTime = 86400 * 12 + 3600 * 14 + 60 * 25;
surface("timebar", "Time bar above the chat (the GM's)", `<div class="mk-sidebar"><div class="twod12-timebar">${CK.barHtml()}</div></div>`);
surface("light", "Light indicator under the Darkness slider, and the light tool's panel", `<div class="mk-row"><div id="twod12-lightlevel" class="mk-static" style="display:block;width:260px">${LL.barHtml(0.55, LL.lightBands(0.7, 0.4))}</div><div id="twod12-lightpop" class="mk-static" style="display:block">${LL.popoverHtml(0.55, true).replace(LL.barHtml(0.55), LL.barHtml(0.55, LL.lightBands(0.7, 0.4)))}</div></div>`);

const bar = (cls, html) => `<div class="twod12-linebar ${cls} mk-static">${html}</div>`;
surface("linebars", "Floating bars on the map (when the HUD is off): a question with word options, one with creatures, the Lean bar",
  `<div class="mk-row">${bar("twod12-pickbar", PB.pickBarHtml({ icon: "fa-hand-pointer", text: "<b>Ricochet</b>: Does the shot bounce to a second creature?", cancel: "Cancel", done: "Done", options: [{ id: "a", label: "Goblin Sneak" }, { id: "b", label: "Orc Warrior" }, { id: "c", label: "No ricochet", off: true, tip: "Too far" }] }))}
   ${bar("twod12-pickbar", PB.pickBarHtml({ icon: "fa-crosshairs", text: "<b>Judge</b>: Which creature?", cancel: "Cancel", options: [{ id: "a", label: "Orc Warrior", img: IMG.orc, num: 1 }, { id: "b", label: "Ogre Chieftain", img: IMG.ogre, num: 2, why: "Too far", off: true }, { id: "c", label: "Goblin Sneak", img: IMG.goblin, num: 3 }] }))}
   ${bar("twod12-leanbar", LB.leanBarHtml({ name: "Kaela", corner: "tr", open: true, rows: { tl: { why: "No change", dim: true }, tr: { why: "Medium \u2192 Low" }, bl: { why: "No change", dim: true }, br: { why: "High \u2192 Medium" } } }))}</div>`);

{
  const hl = t => highlightText(esc(t)), cls = w => (w.startsWith("Enemies") ? "enemies" : w.startsWith("Allies") ? "allies" : "everyone");
  const zone = (name, lines) => { const { groups, foot } = ZT.zoneTipGroups(lines); return `<div class="zt-zone"><b>${esc(name)}</b>${groups.map(g => `<div class="zt-sec"><span class="zt-who ${cls(g.who)}">${esc(g.who)}</span>${g.lines.map(l => `<div class="zt-l">${hl(l)}</div>`).join("")}</div>`).join("")}${foot.map(l => `<div class="zt-foot">${hl(l)}</div>`).join("")}</div>`; };
  surface("zonetip", "Zone tooltip over a square in two areas (frame copied from zonetip.mjs show)", `<div class="twod12 twod12-zonetip mk-static" style="display:block">${zone("Consecrated Ground", ["Enemies: 1 Bane on Mind rolls", "Allies and you: Guard 2 at the start of their turns", "2 rounds"])}${zone("Burning Ground", ["Everyone but you: Hazardous Terrain, 1d4! Fire", "Everyone: Difficult Terrain", "1 round"])}</div>`);
}
// v0.0.993: when a Reaction is offered: the word on its line in the HUD, the panel in three states
{ const O = await import("../../../twod12/module/offer.mjs"), HV = await import("../../../twod12/module/hudview.mjs");
  const cs = [["a", "Orc Warrior", "orc", "standard"], ["b", "Goblin", "goblin", "minion", true], ["c", "Orc Chief", "orc", "elite"], ["d", "Goblin Archer", "goblin", "grunt"]].map(([id, name, img, rank, hideName], k) => ({ id, name, img: IMG[img] ?? IMG.orc, num: k + 1, rank, hideName }));
  const pan = (offer, o = {}) => `<div class="twod12 twod12-ac ac-after" style="position:static">${O.offerHtml({ name: "Rebuke", offer, ranks: true, fight: true, creatures: cs, ...o })}</div>`;
  const line = (name, offer, dist = "1 sq.") => ({ id: name, name, freq: "round", dist, stamps: [{ ap: 1, label: "1R" }], offer });
  surface("offer", "When a Reaction is offered: the word on its line in the HUD; the panel a click on it opens", `<div class="twod12 twod12-hud" style="position:static;transform:none;width:760px"><div class="hud-main" style="position:static;transform:none;background:var(--ui-panel);padding:8px">${HV.colsHtml([{ key: "round", label: "Round", lines: [line("Rebuke", "Always"), line("Shield of Faith", "Only Standard, Elite", "5 sq."), line("Push Through", "Never")] }, { key: "encounter", label: "Encounter", lines: [line("Judge", "Limited"), line("Blood for Blood", "Only 2 picked"), line("Smite", "")] }])}</div></div><div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:14px;align-items:flex-start">${pan({ mode: "always", ranks: [], tokens: [] })}${pan({ mode: "only", ranks: ["standard", "elite"], tokens: ["b"] })}${pan({ mode: "only", ranks: ["elite"], tokens: [] }, { fight: false, creatures: [] })}</div>`); }
await ready();
