// Run with: node tools/tests/run.mjs (or node tools/tests/t348.mjs)
// v0.0.597 (foundry-backlog.md, PLAYTEST 20, Lucas: "Run the bug fixing pass"): the playtest's bugs and improvements, each where its cause was.
const ROOTURL = new URL("../../", import.meta.url).href;
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(ROOTURL + "module/chatcards.mjs");
const CD = await import(ROOTURL + "module/ccdamage.mjs");
const EL = await import(ROOTURL + "module/enclog.mjs");
const TD = await import(ROOTURL + "module/turndock.mjs");
const SP = await import(ROOTURL + "module/stackpanel.mjs");
const TH = await import(ROOTURL + "module/theme.mjs");
const CR = await import(ROOTURL + "module/condrules.mjs");
const PB = await import(ROOTURL + "module/pickbar.mjs");
const PS = await import(ROOTURL + "module/pcsheet.mjs");
const act = src("module/actions.mjs");

console.log("--- 1. a retarget after the damage replaces the targets (3-retarget.png)");
const comps = [{ pool: "B", sub: "Pi", total: 6, formula: "1d10!", dice: [{ faces: 10, results: [5] }], src: "Barbed Javelin" }, { pool: "B", sub: "Pi", total: 1, kind: "A", dice: [], label: "Weapon" }];
const row = name => ({ uuid: name, name, total: 23, dc: 14, dcLabel: "AD", d1: [11], d2: [10], boonFaces: [], baneFaces: [], sources: [], mods: [], tier: 3, base: 3, crit: false, doubles: false });
const atk = { kind: "attack", name: "Barbed Javelin", freq: "atwill", cost: "1 AP", traitsHtml: "", tline: { targets: "One creature", dist: "Ranged", names: ["Aveline"] }, hasDamage: true, rows: [row("Aveline")] };
const oldDmg = { name: "Barbed Javelin", groups: [{ tier: 3, crit: false, comps, rows: [0] }], rows: [{ uuid: "Orc Warrior", name: "Orc Warrior", tier: 3, g: 0, applied: null }] };
const into = () => { const updates = []; return { updates, m: { id: "m1", content: CC.cardContent(atk), rolls: [{ attack: true }], flags: { twod12: { cc: atk, ccDmg: oldDmg, action: { tier: 3 } } }, getFlag(s, k) { return this.flags[s]?.[k]; }, async update(u) { updates.push(u); } } }; };
const post = async (m, extra) => CD.postCcDamage({ title: "Barbed Javelin", groups: [{ tier: 3, crit: false, comps, fx: [], riders: [] }], targets: [{ uuid: "Aveline", name: "Aveline", tier: 3, g: 0 }], srcId: "m1", into: m, rolls: [{ dmg: true }], ...extra });
const a = into(); await post(a.m, {});
console.log("a Save card's later damage (no option): merged, as before:", a.updates[0]["flags.twod12.ccDmg"].rows.map(r => r.name).join(", "));
const b = into(); await post(b.m, { fresh: true });
const ub = b.updates[0], cardB = CC.attackCardHtml(ub["flags.twod12.cc"], CC.viewOf({ gm: true }));
console.log("a retarget's (fresh): only the new target:", ub["flags.twod12.ccDmg"].rows.map(r => r.name).join(", "), "| the attack roll kept:", ub.rolls.length === 2,
  "| one row, so the compact card: its target button on the row:", cardB.includes('cc-foot cc-dfoot') && cardB.includes('data-twod12="retargetAction"'), "| no stray name line:", !cardB.includes('<span class="cc-ftgt"><b class="cc-tname">Aveline</b></span>'));
const c = into(); await post(c.m, { replace: true });
console.log("the GM's Roll again (replace): the rolls start over:", c.updates[0].rolls.length === 1);
console.log("wired: the retarget rolls fresh and drops the old damage:", act.includes("rollDamage(game.messages?.get?.(msg.id) ?? msg, { fresh: true })") && act.includes('...(hadDmg ? unset("flags.twod12.ccDmg") : {})'),
  "| both damage paths pass it:", (act.match(/replace: again, fresh, escalation/g) ?? []).length === 2, "| the log's line renamed:", act.includes('E.patchLine(f.logId, { "d.tg":') && act.includes("logId,") && act.includes("id: logId });"));

console.log("--- 11. the Encounter Log");
console.log("the user isn't its own target:", JSON.stringify(EL.withoutSelf([{ uuid: "Scene.s.Token.gw2", name: "Grave Wisp 2" }, { uuid: "Scene.s.Token.d", name: "Durgan" }], ["Scene.s.Token.gw2", "Actor.a"]).map(t => t.name)),
  "| an area keeps it (no self ids):", EL.withoutSelf([{ uuid: "x" }], []).length, "| a target entry:", JSON.stringify(EL.tgEntry({ uuid: "Scene.s.Token.ow1", name: "Orc Warrior 1", tier: 3, crit: true })));
const log0 = [{ id: "a", r: 3, t: 1, own: { id: "dur", name: "Durgan" }, k: "act", who: { id: "dur", name: "Durgan" }, d: { name: "Judge", ap: 0, tg: [] } }];
const p1 = EL.logUpdate(log0, { type: "patch", id: "a", changes: { "d.tg": [{ id: "av", name: "Aveline", tier: 3 }] } });
const p2 = EL.logUpdate(log0, { type: "patch", id: "a", changes: { "d.tg": [{ id: "av" }] } }, true);
console.log("a patch by a path (the flag form):", JSON.stringify(Object.keys(p1)), "| (the old array form):", JSON.stringify(p2["flags.twod12.encl.a"].d));
// Durgan's round 3: his Judges written while the order still had Grave Wisp 2 before him (index 2), his turn's end at index 1 (the wisp removed)
const log = [
  { id: "j1", r: 3, t: 2, own: { id: "dur", name: "Durgan" }, k: "act", who: { id: "dur", name: "Durgan" }, d: { name: "Judge", ap: 0, tg: [{ id: "gw1", name: "Grave Wisp 1" }], free: true } },
  { id: "s1", r: 3, t: 1, own: { id: "dur", name: "Durgan" }, k: "act", who: { id: "dur", name: "Durgan" }, d: { name: "Smite", ap: 2, tg: [{ id: "gw1", name: "Grave Wisp 1", tier: 2 }] } },
  { id: "e1", r: 3, t: 1, own: { id: "dur", name: "Durgan" }, k: "turn", who: { id: "dur", name: "Durgan" }, d: { apSpent: 4, apMax: 4, apKept: 0 } }
];
console.log("one turn for one creature in a round:", EL.turnsOf(log).length, "| its line has the AP:", EL.exportAnalysis(log, []).split("\n").find(l => l.startsWith("- Durgan")) ?? "(none)");
const open = { r: 3, t: 4, own: { id: "syl", name: "Sylwen" }, apSpent: 2, apMax: 4, apKept: 2 };
const log2 = [...log, { id: "x1", r: 3, t: 4, own: { id: "syl", name: "Sylwen" }, k: "act", who: { id: "syl", name: "Sylwen" }, d: { name: "Volley", ap: 2, tg: [] } }];
const closed = EL.closeOpenTurn(log2, open);
console.log("the turn still running gets its AP:", EL.exportAnalysis(closed, []).split("\n").find(l => l.startsWith("- Sylwen")) ?? "(none)", "| once:", EL.closeOpenTurn(closed, open).length === closed.length, "| none before round 1:", EL.closeOpenTurn(log2, { ...open, r: 0 }).length === log2.length);

console.log("--- 2. the X Turn tracker floats when the chat's input isn't on screen");
console.log("above the HUD, beside the sidebar's tabs:", JSON.stringify(TD.floatBox({ W: 1920, H: 1080, hudTop: 900, rightEdge: 1880 })), "| no HUD, no sidebar:", JSON.stringify(TD.floatBox({ W: 1280, H: 720 })),
  "| a narrow window:", JSON.stringify(TD.floatBox({ W: 300, H: 600, hudTop: 500 })));
const td = src("module/turndock.mjs");
console.log("placeDock floats it instead of hiding it:", td.includes("if (!form || form.getBoundingClientRect().top < window.innerHeight / 3) { floatDock(dock); return; }"), "| dockInfo says whether it is drawn:", td.includes("drawn: (d?.innerHTML?.length ?? 0) > 0"));

console.log("--- 4. the R? on the combat strip goes when the passed moment's message is deleted");
console.log(src("module/carousel.mjs").includes('["createChatMessage", "updateChatMessage", "deleteChatMessage"]'));

console.log("--- 5. the Triggered line takes the Interface's theme");
const cls = (...a) => { const set = new Set(a); return { set, add: (...x) => x.forEach(y => set.add(y)), toggle: (x, on) => (on ? set.add(x) : set.delete(x)), contains: x => set.has(x) }; };
const chain = { classList: cls("twod12-rx-chain"), closest: s => (s === ".chat-message" ? {} : null) };
const root = { matches: () => false, querySelectorAll: s => (s.includes(".twod12-rx-chain") ? [chain] : []) };
TH.themeChatCards(root, "dark");
console.log("the chain under a card:", [...chain.classList.set].sort().join(" "), "| the console's report:", typeof TH.themeInfo === "function" && src("module/twod12.mjs").includes("themeInfo: () =>"));

console.log("--- 6 and I2. the Reaction window: its title whole, dragged per client");
const css = src("styles/stack.css");
const rule = sel => (css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{([^}]*)\\}")) ?? [])[1] ?? "";
// v0.0.638 (idea A): one line per Reaction; the line wraps instead of cutting a long title
console.log("the title wraps:", /white-space:\s*normal/.test(rule("#twod12-stack .st-nm")) && !/text-overflow/.test(rule("#twod12-stack .st-nm")) && !/text-overflow/.test(rule("#twod12-stack .st-name")),
  "| the handle:", /cursor:\s*move;/.test(rule("#twod12-stack .st-head")));
console.log("kept on screen:", JSON.stringify(SP.clampStackPos({ left: -50, top: 2000, w: 340, h: 300, W: 1280, H: 720 })), JSON.stringify(SP.clampStackPos({ left: 400, top: 200, w: 340, h: 300, W: 1280, H: 720 })),
  "| a client setting, a double-click back:", src("module/stackpanel.mjs").includes('game.settings.register("twod12", "stackPos", { scope: "client"') && src("module/stackpanel.mjs").includes('head.addEventListener("dblclick"'));

console.log("--- 7. a long damage card title (a Lingering's) wraps smaller, never cut");
const ling = CC.damageCardHtml({ kind: "dmg", name: CR.bleedText({ dmg: "1d10", sub: "Pi", attrs: ["body", "instinct"] }), groups: [{ tier: 0, comps, rows: [0] }], rows: [{ uuid: "a", name: "Aveline", tier: 0, g: 0 }], note: "" }, CC.viewOf({ gm: true }));
console.log(CC.nameCls("Lingering [V] 1d10 Pi (Bo/In)"), CC.nameCls("Collision"), "| on the card:", ling.includes('<b class="cc-name xlong">Lingering [V] 1d10 Pi (Bo/In)</b>'), "| the HUD's tag:", CR.lingeringTag({ dmg: "1d6", sub: "Ho", attrs: ["mind", "appeal"], dc: 15 }));

console.log("--- 8. a Minion's ticks are boxes");
console.log(JSON.stringify(PS.tickCells(2, 3).map(x => (x.on ? "on" : "off"))), JSON.stringify(PS.tickCells(0, 0).map(x => (x.on ? "on" : "off"))), "| the sheet draws them:", src("templates/actor-sheet-pc.hbs").includes('{{#if ticks}}{{#each cells}}<i class="tc{{#if on}} on{{/if}}"></i>{{/each}}'),
  "| their style:", src("styles/actor-sheets.css").includes(".ps2-gauge .ps2-track.tk i.tc.on"));

console.log("--- 9, I1, 10. the doubled rule, the ladder's gap, the roll dialog's buttons");
const cc = src("styles/cards-chat.css"), dlg = src("styles/items-dialogs.css");
console.log("the rule above the foot loses to the foot's:", cc.includes(".twod12-type.twod12-type .twod12.chat.cc .cc-card.cc-card > :has(+ .cc-foot)"), "| the ladder no taller than its bar:", /\.cc-ladder\.thin \{[^}]*height: auto;/.test(cc),
  "| the pill's word centered:", /\.cc-pill \{[^}]*line-height: 1;/.test(cc), "| each toggle its word's width:", /\.rd-quick\.tight \.rd-qb \{[^}]*flex: 0 0 auto;[^}]*min-width: max-content;/.test(dlg));

console.log("--- I3. no hover name on a creature's picture");
const crow = PB.creatureRowHtml({ id: "d", label: "Durgan", img: "d.png", num: "2" });
console.log(crow.includes('aria-label="Durgan"') && !crow.includes("data-tooltip") && !crow.includes("title="));

console.log("--- I4. Lingering in the Situational tab, Shake Off its button");
const hud = src("module/hud.mjs");
console.log(hud.includes('const btns = basicBtns(["shakeOff"]);') && hud.includes('effectEnds(e).save?.on && effectEnds(e).save.when === "shakeOff"') && hud.includes('extras.push({ lead, tag: "Condition", text: shakeExtras.length ? esc(shakeExtras.join(" · ")) : "", rows, btns });'));   // v0.0.613 (I3): each Lingering on its own line
