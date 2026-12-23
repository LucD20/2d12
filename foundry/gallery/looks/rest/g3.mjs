// Group 3: the windows. Each is the live module's HTML inside a Foundry window's frame (the frame's classes are the window's own,
// DEFAULT_OPTIONS.classes; "twod12-styled" and "themed theme-*" are what Foundry and theme.mjs add): the roll window (rolldlg.mjs dialogHtml on
// Smite's real card), the damage window (dmgdlg.mjs dmgHtml), a Check window (checkwindow.mjs checkRollHtml) and a pick window
// (pickwindow.mjs pickWindowHtml). The states are made up.
import { IMG, surface, ready, win } from "./lib.mjs";
import { item, rollVersion } from "./cards.mjs";
const RD = await import("../../../twod12/module/rolldlg.mjs"), DD = await import("../../../twod12/module/dmgdlg.mjs"), CW = await import("../../../twod12/module/checkwindow.mjs"), PW = await import("../../../twod12/module/pickwindow.mjs");
const rd = html => `<div class="rd">${html}</div>`;
const smite = item("Smite"), V = [await rollVersion(smite, 0), ...(smite.system.versions[1] ? [await rollVersion(smite, 1)] : [])];
const inp = { name: "Smite", flavor: smite.system.flavor ?? "", freq: "encounter", freqLabel: "encounter", freqColor: "#a8433a", versions: V, ap: V[0].ap, roll: { name: "Signature", mod: 2 }, canForce: false, multi: false, designer: false, showOdds: true,
  rollModes: [["publicroll", "Public Roll"], ["gmroll", "Private GM Roll"]], rollMode: "publicroll",
  chips: [
    { id: "pass:rz", bonusKey: "rz", scope: "shared", row: "passives", kind: "pass", label: "Radiant Zeal", tag: "+1d6 Ho", tiers: [1, 2, 3], pool: "M", start: "on", tip: "The first Strike each round that deals damage: +1d6 Holy" },
    { id: "fx:judged", scope: "orc", row: "boons", kind: "boon", n: 1, bb: "pressure", label: "Judged", start: "on", tip: "Judged by you: 1 Boon on your Strikes" },
    { id: "fr:0", fx: "fr:0", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Frightened", start: "on", tip: "Frightened of the Ogre: 1 Bane on all your rolls" },
    { id: "syn:nl", scope: "shared", row: "banes", kind: "bane", n: 1, special: "nl", label: "Nonlethal", start: "off" },
    { id: "syn:exh", scope: "shared", row: "flat", kind: "minus", n: 1, label: "Exhausted 1 \u22121", srcName: "Exhausted 1", start: "on" },
    { id: "syn:smite", scope: "shared", row: "damage", kind: "pass", special: "smite", label: "Reaction AP: +1 Smite die", start: "off" }
  ],
  creatures: [{ uuid: "orc", name: "Orc Warrior", img: IMG.orc, def: "AD", dc: 15, dcParts: ["10", "+ 3 (Chain Shirt)", "+ 2 (Shield)"] }] };
const st = RD.newState(inp);
try { surface("roll", "Roll window: Smite against one creature (its lines, the result box, the bar with Roll)", win("Smite: Aveline", "twod12 rolldlg", rd(RD.dialogHtml(inp, st)), { w: 580 })); } catch (e) { console.error(e); surface("roll", "roll window: did not draw", `<pre class="mk-err">${e.stack}</pre>`); }

const dinp = { name: "Smite", by: { name: "Aveline", img: IMG.aveline }, multi: false,
  targets: [{ uuid: "g", name: "Orc Warrior", img: IMG.orc, tier: 3, crit: true, head: [{ pool: "B", sub: "Sl", t: "1d8 + 2" }, { pool: "M", sub: "Ho", t: "2d6!" }] }],
  parts: { g: [{ kind: "fixed", pool: "B", sub: "Sl", t: "1d8", name: "Longsword", src: "1[W]" }, { kind: "fixed", pool: "B", sub: "Sl", t: "2", name: "Modifier", src: "" }, { kind: "fixed", pool: "M", sub: "Ho", t: "2d6!", name: "Smite dice", src: "Escalation 2" },
    { kind: "auto", effect: "Judged", pool: "M", sub: "Ho", t: "1d4", name: "Judged", src: "on Orc Warrior", text: "" }] },
  notes: { g: [{ name: "Resistance Slash 2", t: "\u22122", text: "Not rolled." }] },
  extras: [{ id: "crit", kind: "crit", name: "Critical", pool: "", sub: "", t: "1d10!", on: true, kinds: [{ pool: "B", sub: "Sl" }, { pool: "M", sub: "Ho" }] },
    { id: "x:fx1~b0", kind: "once", key: "fx1~b0", name: "Radiant Zeal", pool: "M", sub: "Ho", t: "1d6", per: null, cost: "once a round", warn: "used this round already", text: "" },
    { id: "steady", kind: "steady", name: "Steady Draw", pool: "B", sub: "Sl", t: "2d6", per: { g: "2d6" }, ap: 1, cost: "once an encounter", warn: "", text: "" }],
  emp: { auto: false, free: true, kinds: [{ pool: "B", sub: "Sl" }], to: ["g"] }, subs: [["Fi", "Fire"], ["Sl", "Slash"], ["Ho", "Holy"]] };
const dst = DD.newDmgState(inp && dinp); dst.x.steady = true; dst.hand = [{ dice: "1d4", pool: "B", sub: "Fi", name: "Torch" }];
try { surface("dmg", "Damage window: a Critical Tier 3 (fixed lines, an automatic Effect, optional extras, a line by hand, the result, Roll damage)", win("Damage: Smite", "twod12 rolldlg dmgwin", rd(DD.dmgHtml(dinp, dst)), { w: 580 })); } catch (e) { console.error(e); surface("dmg", "damage window: did not draw", `<pre class="mk-err">${e.stack}</pre>`); }

const modes = [["publicroll", "Public Roll"], ["gmroll", "Private GM Roll"]];
const cst = { title: "Appeal Check: Tobin vs Orc Warrior", heading: "Appeal Check", actorName: "Tobin", attrKey: "appeal", baseMod: 3, dc: 12, canTarget: true, rollModes: modes, rollMode: "publicroll", notices: [], notes: [], allowRoutine: true,
  vs: { names: "Orc Warrior", dc: 12, banes: 0, count: 1, attr: "mind", each: [{ name: "Orc Warrior", uuid: "Actor.orc", dc: 12 }] },
  mods: [{ id: "Actor.orc|fxA:0", name: "Rolls against them: 2 Banes", banes: 2, boons: 0, match: true, where: "Orc Warrior" }, { id: "Actor.tobin|fx1:0", name: "Inspired", banes: 0, boons: 1, match: true, where: "on you", lasts: "EoE", text: "1 Boon." }, { id: "Actor.tobin|fx2:0", name: "Exhausted 1", banes: 1, boons: 0, match: false, where: "on you", text: "1 Bane on Body rolls." }] };
try { surface("check", "Check window: an Appeal Check against one creature", win(cst.title, "twod12 rolldlg ckd", rd(CW.checkRollHtml(cst, CW.checkState(cst))), { w: 520 })); } catch (e) { console.error(e); surface("check", "check window: did not draw", `<pre class="mk-err">${e.stack}</pre>`); }

const pm = { name: "Greatsword", sub: "how to hold it", icon: "fa-hand-fist", stats: [["Hands", "2"], ["Damage", "1d12 Sl"], ["Reach", "1"]], message: "Choose one grip.", complete: true, confirm: "Regrip",
  sections: [{ title: "Grip", pill: "1 / 1", done: true, sub: "Two-handed: 3 Banes on [Strike, Weapon] Actions in one hand; 1 AP to change.", choices: [
    { k: "two", l: "Both hands", sub: "The weapon's full damage.", tag: "1 AP", on: true, icon: "fa-hand-fist" }, { k: "one", l: "Main hand only", sub: "3 Banes on its Strikes; the other hand is free.", tag: "1 AP", icon: "fa-hand" }, { k: "drop", l: "Drop it", sub: "It falls in your square.", tag: "0 AP", icon: "fa-arrow-right", off: true }] },
  { title: "Off hand", pill: "0 / 1", rows: [{ key: "off", label: "After the regrip", opts: [{ k: "free", l: "Free", on: true }, { k: "shield", l: "Shield" }, { k: "torch", l: "Torch", off: true }] }] }] };
try { surface("pick", "Pick window: one choice from a list, a row of options, Cancel and the main button", win("Greatsword", "twod12 classwin pickwin", `<div class="cw">${PW.pickWindowHtml(pm)}</div>`, { w: 520 })); } catch (e) { console.error(e); surface("pick", "pick window: did not draw", `<pre class="mk-err">${e.stack}</pre>`); }
await ready();
