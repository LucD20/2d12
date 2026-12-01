// Run with: node tools/tests/run.mjs (or node tools/tests/t352.mjs)
// v0.0.602 (playtest 22): (1) a Save card on several creatures (War Howl on Aveline and Durgan) keeps one layout through Roll all, Damage and
// Apply: the same Tier lines, a row each in the order targeted, the head's buttons in place (the card jumped: it shrank after Roll all, grew
// after Damage); (2) the stow prompt after an Evade skips an actor that is gone ("The Actor ... does not exist in actors"); (3) Fading is a
// duration an Effect item can pick (Chapter 2, Fading: its value the rounds left, -1 at each count; no value: 1 round).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep(); Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [] };
globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(ROOTURL + "module/chatcards.mjs");
const txt = h => String(h ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

console.log("--- 1. War Howl on Aveline and Durgan: one layout through the three clicks");
const GM = CC.viewOf({ gm: true });
const res = (total, tier) => ({ total, dc: 14, tier, base: tier, d1: [5], d2: [4], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: 1, label: "Mind" }], crit: false, doubles: false });
const howl = { kind: "save", name: "War Howl", freq: "round", cost: "2 AP", traitsHtml: "", tline: { targets: "All enemies in the Area", dist: "2 Emanation", names: ["Aveline", "Durgan"] }, saveName: "Mind Save", dc: 14,
  tiers: { 1: { parts: [{ pool: "M", sub: "Ps", t: "1d12+4" }], riders: ["Vulnerable 1 (EoT)."] }, 2: { parts: [{ pool: "M", sub: "Ps", t: "1d10+3" }], riders: [] }, 3: { parts: [], riders: ["No effect."] } } };
const comps = (total, f) => [{ pool: "M", sub: "Ps", total, formula: f, dice: [{ faces: 12, results: [total - 4] }], src: "War Howl" }];
const take = { took: { M: 11 }, state: "", factor: 1, mods: [] };
const state = (rolled, dmg, applied) => ({ ...howl,
  creatures: [{ uuid: "av", name: "Aveline", result: rolled ? res(10, 1) : null, hasDamage: true, damageDone: dmg }, { uuid: "du", name: "Durgan", result: rolled ? res(15, 2) : null, hasDamage: true, damageDone: dmg }],
  ...(dmg ? { dmg: { kind: "dmg", name: "War Howl", nl: false, groups: [{ tier: 1, comps: comps(11, "1d12+4"), riders: [], rows: [0] }, { tier: 2, comps: comps(8, "1d10+3"), riders: [], rows: [1] }],
    rows: [{ uuid: "av", name: "Aveline", mods: [], choice: "", applied: applied > 0 ? take : null }, { uuid: "du", name: "Durgan", mods: [], choice: "", applied: applied > 1 ? take : null }] } } : {}) });
const steps = [["waiting", state(false, false, 0)], ["Roll all", state(true, false, 0)], ["Damage", state(true, true, 0)], ["one Apply", state(true, true, 1)]];
const shape = h => ({
  lines: [...h.matchAll(/<div class="cc-stier t(\d)( off)?">/g)].map(m => `T${m[1]}${m[2] ? " (dim)" : ""}`).join(" "),
  rows: [...h.matchAll(/<div class="cc-(?:crow|trow)(?: [^"]*)?">([\s\S]*?)(?=<div class="cc-(?:crow|trow|break|adjrow)|<\/div><\/div>)/g)].map(m => txt(m[1])).join(" | "),
  head: txt(h.match(/<span class="cc-sh-r">([\s\S]*?)<\/span><\/div>/)?.[1]) || "(empty)",
  order: h.indexOf("cc-savehead") < h.indexOf("cc-svlines") && h.indexOf("cc-svlines") < h.indexOf("cc-svrows")
});
for (const [k, m] of steps) { const s = shape(CC.saveCardHtml(m, GM)); console.log(`${k}: head [${s.head}] | lines ${s.lines} | rows ${s.rows} | head, lines, rows in that order: ${s.order}`); }
const dmgH = CC.saveCardHtml(steps[2][1], GM);
console.log("Damage: each Tier's rolled damage in its own line (the dice behind it):", /<div class="cc-stier t1"><span class="cc-pill t1">T1<\/span><span class="cc-stxt"><button type="button" class="cc-pools cc-mtpools" data-cc-toggle="d0"/.test(dmgH) && dmgH.includes('data-cc-panel="d0"') && dmgH.includes('data-cc-panel="d1"'),
  "| the rider after it:", /data-cc-toggle="d0"[\s\S]*?<\/button>; Vulnerable 1 \(EoT\)\./.test(dmgH), "| no Tier groups (no reordering):", !dmgH.includes("cc-tg2") && !dmgH.includes("cc-svgrp"));
console.log("each rolled total still opens its roll:", ["s0", "s1"].every(id => dmgH.includes(`data-cc-toggle="${id}"`) && dmgH.includes(`data-cc-panel="${id}"`)));
const done = CC.saveCardHtml(state(true, true, 2), GM);
console.log("all applied: the card folds as before:", done.includes('<details class="cc-fold">') && done.includes("cc-svlines"));
const part = CC.saveCardHtml({ ...howl, creatures: [{ uuid: "av", name: "Aveline", result: res(10, 1), hasDamage: true }, { uuid: "du", name: "Durgan", result: null }] }, CC.viewOf({ gm: false, owns: u => u === "du" }));
console.log("one rolled, Durgan's owner: his Roll on his row, in place:", shape(part).rows);
const css = src("styles/cards-chat.css");
console.log("the CSS keeps the heights (a waiting row as tall as a damage row; the head keeps its height without a button):", /\.cc-svrows \.cc-crow \{ min-height: 27px; \}/.test(css) && /\.cc-sh-r \{[^}]*min-height: 22px;/.test(css) && /\.cc-svlines \.cc-stier \{ min-height: 21px;/.test(css));

console.log("--- 2. the stow prompt's actor (move.mjs stowActorOf)");
const MV = await import(ROOTURL + "module/move.mjs");
const actors = new Map([["syl", { id: "syl", name: "Sylwen" }]]);
const tokens = ids => ({ has: id => ids.includes(id) });
const syn = { id: "syn", name: "Orc Warrior (token)" };
console.log("a linked token, its actor in the world:", MV.stowActorOf({ token: { id: "t1", actorLink: true, actorId: "syl" }, actorId: "syl" }, actors)?.name);
console.log("a linked token, its actor deleted:", MV.stowActorOf({ token: { id: "t1", actorLink: true, actorId: "zH3W5YFjKMzGeIki" }, actorId: "zH3W5YFjKMzGeIki" }, actors));
console.log("an unlinked token on its scene: its own actor:", MV.stowActorOf({ token: { id: "t2", actorLink: false, actor: syn, parent: { tokens: tokens(["t2"]) } }, actorId: "zH3W5YFjKMzGeIki" }, actors)?.name);
console.log("an unlinked token gone from its scene:", MV.stowActorOf({ token: { id: "t2", actorLink: false, actor: syn, parent: { tokens: tokens([]) } } }, actors));
console.log("no token, no actor:", MV.stowActorOf({ actorId: "gone" }, actors), "| nothing:", MV.stowActorOf(null, actors));
const mv = src("module/move.mjs");
console.log("the prompt reads it and skips a gone document quietly:", /let actor = null;\s*try \{ actor = stowActorOf\(c\); \}/.test(mv) && mv.includes("if (!goneDoc(e)) throw e;"));

console.log("--- 3. Fading picked on an Effect item");
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
const R = await import(ROOTURL + "module/fxrules.mjs");
console.log("a duration type of the Effect's data:", TWOD12.durationTypes.fading);
const ends = R.normEnds({ time: { on: true, mode: "fading", rounds: 3 } });
console.log("Ends keeps it:", ends.time.mode, "| the summary:", R.endsSummaries(ends).time, "| the sentence:", R.endsSentence(ends), "| compiled:", JSON.stringify(R.compile([], ends).duration));
console.log("a Zone's Ends reads it as Rounds:", R.zoneEndsSentence(ends));
const FS = await import(ROOTURL + "module/fxsheet.mjs");
const tab = h => FS.fxTabHtml({ host: "effect", name: "Shaken", rules: [], ends: { time: { on: true, mode: "fading", rounds: 1 } }, adv: { isCondition: true, valued: h } });
const tv = tab(true), tn = tab(false);
console.log("the Lasts choice (EoT, Rounds, Fading, EoE):", [...tv.matchAll(/data-f="ends\.time\.mode" data-v="(\w+)" class="(on)?"/g)].map(m => `${m[1]}${m[2] ? " (on)" : ""}`).join(", "),
  "| no Rounds stepper with Fading:", !tv.includes('data-fr-in="ends.time.rounds"'));
console.log("its help, valued:", txt(tv.match(/Fading \(Chapter 2\)[^<]*/)?.[0]), "| without a value:", txt(tn.match(/Fading \(Chapter 2\)[^<]*/)?.[0]));
const { endsShort } = await import(ROOTURL + "module/fxdetails.mjs");
console.log("the Details line:", endsShort({ duration: { type: "fading", rounds: 1 }, valued: true, expireOn: [] }), "|", endsShort({ duration: { type: "fading", rounds: 1 }, valued: false, expireOn: [] }));
const { appliedUpdate } = await import(ROOTURL + "module/fxsync.mjs");
const fxOf = (flags, value) => ({ flags: { twod12: flags }, getFlag: (s, k) => (k === "value" ? value : flags[k]), name: "Shaken" });
const sysOf = (valued, type = "fading") => ({ valued, duration: { type, rounds: 1 }, settings: [], conditions: [], expireOn: [], grants: [] });
let u = null;
try { u = appliedUpdate(fxOf({ duration: { type: "rounds", rounds: 2 }, remaining: 2 }, 3), sysOf(true), {}, "Shaken", "x.svg"); } catch (e) { u = { error: String(e.message ?? e) }; }
console.log("an applied Effect edited to Fading (value 3): its duration and rounds left:", JSON.stringify(u?.duration ?? u), u?.update?.["flags.twod12.remaining"]);
try { u = appliedUpdate(fxOf({ duration: { type: "rounds", rounds: 2 }, remaining: 2 }), sysOf(false), {}, "Shaken", "x.svg"); } catch (e) { u = { error: String(e.message ?? e) }; }
console.log("without a value: 1 round:", JSON.stringify(u?.duration ?? u));
const fx = src("module/effects.mjs");
console.log("createEffect: a picked Fading without a value is 1 round (v0.0.601):", fx.includes('if (d.type === "fading" && !s.valued) Object.assign(d, { type: "rounds", rounds: 1 });'));
console.log("its countdown: the value the rounds left, -1 at each count:", FX_check());
function FX_check() { return /export const leftAfterTick = fl => \(fl\?\.duration\?\.type === "fading"/.test(fx) && /if \(fl\?\.duration\?\.type === "fading"\) \{ u\[`flags\.\$\{F\}\.value`\] = rem;/.test(fx); }
