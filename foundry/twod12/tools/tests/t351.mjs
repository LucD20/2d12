// Run with: node tools/tests/run.mjs (or node tools/tests/t351.mjs)
// v0.0.601: Fading, a trial duration (book, Chapter 2, "Fading": a condition with a value counts down on the rounds clock, its value -1 at
// each count, ending at 0; the same condition again: the higher value stays, with its own duration); Demoralize's new Tiers (Tier 2
// Vulnerable 1 (1 round), Tier 3 Vulnerable 2 (Fading)); playtest 21: the token HUD's range to the target (Chapter 3: adjacent is 1) and
// the Encounter Log's whole squares ("Advance 5.2") and the last turn's AP line.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep(); Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, targets: new Set() }, items: [], packs: [] };
const FX = await import(ROOTURL + "module/effects.mjs");

console.log("--- 1. Fading counts down on the rounds clock (Chapter 2)");
// Kaela (initiative 15) Demoralizes the Orc Warrior (initiative 12) in round 2, on her turn (turn 0): the clock is Kaela's slot.
const kae = { id: "k", initiative: 15, tokenId: "tk", actorUuid: "Actor.k" }, orc = { id: "o", initiative: 12, tokenId: "to", actorUuid: "Scene.s.Token.to.Actor.o" };
const me = { uuid: orc.actorUuid, tokenId: "to", combatantId: "o" };
const v2 = { duration: { until: "fading", rounds: 2 }, remaining: 2, value: 2, slotInit: 12, anchorSlot: 15, anchorCombatantId: "k", appliedRound: 2, appliedTurn: 0 };
console.log("Vulnerable 2 (Fading): the end of Kaela's turn it was applied in:", FX.durationStep(v2, kae, { round: 2, turn: 0 }, me), "| the orc's turn:", FX.durationStep(v2, orc, { round: 2, turn: 1 }, me));
const s1 = FX.durationStep(v2, kae, { round: 3, turn: 0 }, me), left1 = FX.leftAfterTick(v2), u1 = FX.tickUpdate(v2, left1, 3, "Vulnerable");
console.log("the end of Kaela's turn, round 3:", s1, "| left:", left1, "| the write:", JSON.stringify(u1));
const v1 = { ...v2, value: u1["flags.twod12.value"], remaining: u1["flags.twod12.remaining"], lastTick: 3 };
console.log("the same round again:", FX.durationStep(v1, kae, { round: 3, turn: 0 }, me), "| round 4, Kaela's turn:", FX.durationStep(v1, kae, { round: 4, turn: 0 }, me));
console.log("its value is the clock (raised by hand to 3):", FX.durationStep({ ...v1, value: 3 }, kae, { round: 4, turn: 0 }, me), FX.leftAfterTick({ ...v1, value: 3 }));
console.log("a 2-round Vulnerable 1 keeps its value:", JSON.stringify(FX.tickUpdate({ duration: { until: "rounds", rounds: 2 } }, 1, 3, "Vulnerable")));
console.log("its words: durationText:", FX.durationText({ until: "fading", rounds: 2 }), "| the X Turn tracker's badge:", (await import(ROOTURL + "module/turndock.mjs")).roundsLeft({ duration: { until: "fading", rounds: 2 }, remaining: 2 }));
const TD = await import(ROOTURL + "module/turndock.mjs");
const body = TD.bodyHtml(TD.dockModel({ who: "Kaela", round: 3, ticks: [{ name: "Vulnerable 2", on: "Orc Warrior", step: "tick", rem: 1, fading: true }, { name: "Taunted", on: "Orc Warrior", step: "tick", rem: 1 }], ap: 4 }));
console.log("At the end of this turn:", body.includes("At the end of this turn"), "| Fading 2 → 1:", body.includes("Fading 2 → 1"), "| a round's tick unchanged:", body.includes("2 → 1 rd"));
const ended = TD.bodyHtml(TD.dockModel({ who: "Kaela", round: 3, ticks: [{ name: "Vulnerable 2", on: "Orc Warrior", step: "tick", rem: 1, fading: true }], ap: 4 }), { done: true });
console.log("When the turn ended: now 1:", ended.includes("now 1"));
const sc = await import(ROOTURL + "module/sheet-common.mjs");
console.log("the sheet's and the HUD's chip:", sc.durationText({ name: "Vulnerable 2", getFlag: (s, k) => ({ duration: { until: "fading", rounds: 2 }, remaining: 2 })[k] }));

console.log("--- 2. The same condition again: each keeps its own countdown; one that would never apply is not made (v0.0.938: a Fading one too)");
// v0.0.938: the choice createEffect makes when a condition with a value comes again (effects.mjs covers): skip when one it has covers the new one
const again = (now, olds) => { const n = { value: now.value, until: now.type, rounds: now.rounds ?? now.value }, inst = o => ({ value: o.value, until: o.type, rounds: o.remaining ?? o.value }), same = olds.filter(o => o.keeps !== false);
  return { made: !same.some(o => FX.covers(inst(o), n) && !FX.covers(n, inst(o))), stay: same.filter(o => !FX.covers(n, inst(o))).length }; };
const show = (label, now, olds) => console.log(`${label}:`, JSON.stringify(again(now, olds)));
show("Vulnerable 2 (Fading) on a Vulnerable 1 (1 round)", { type: "fading", value: 2, rounds: 2 }, [{ type: "rounds", value: 1, remaining: 1 }]);
show("Vulnerable 1 (1 round) on a Vulnerable 2 (Fading): kept", { type: "rounds", value: 1, rounds: 1 }, [{ type: "fading", value: 2, remaining: 2 }]);
show("Vulnerable 1 (1 round) on a Fading at 1: the new one, its duration fresh", { type: "rounds", value: 1, rounds: 1 }, [{ type: "fading", value: 1, remaining: 1 }]);
show("Vulnerable 2 (Fading) again on a Fading at 1", { type: "fading", value: 2, rounds: 2 }, [{ type: "fading", value: 1, remaining: 1 }]);
show("without Fading (v0.0.779, own durations): Vulnerable 2 for 3 rounds covers a new 1 for 1 round, nothing to make", { type: "rounds", value: 1, rounds: 1 }, [{ type: "rounds", value: 2, remaining: 3 }]);
show("from another source (Daunted's kind): not the same one", { type: "rounds", value: 1, rounds: 1 }, [{ type: "fading", value: 2, remaining: 2, keeps: false }]);
const ef = src("module/effects.mjs");
console.log("createEffect uses it:", ef.includes("if (same.some(e => covers(instOf(e), now)"), "| Fading without a value is 1 round:", ef.includes('if (d.until === "fading" && value === undefined) Object.assign(d, { until: "rounds", rounds: 1 });'));

console.log("--- 3. The card text and the button");
const gen = await import(ROOTURL + "module/gen.mjs");
console.log(gen.convertEffects("Vulnerable 2 (Fading)."), "|", gen.convertEffects("Vulnerable 1 (1 round)."), "|", gen.convertEffects("Vulnerable 1 (EoT)."));
const IN = await import(ROOTURL + "module/inline.mjs");
const c = IN.parseInline("Condition", "vulnerable|value:2|fading");
console.log("@Condition[vulnerable|value:2|fading]:", c.cond, c.value, c.dur, "| rounds:fading too:", IN.parseInline("Condition", "vulnerable|value:2|rounds:fading").dur);
const inl = src("module/inline.mjs");
console.log("the button reads (Fading):", inl.includes('cfg.dur === "fading" ? " (Fading)"'), "| applies { type: fading, rounds: its value }:", inl.includes('cfg.dur === "fading" ? { until: "fading", rounds: cfg.value ?? 1 }'));

console.log("--- 4. Demoralize");
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const dv = BASIC_ACTIONS.demoralize.versions[0];
console.log("Tier 1:", dv.x1, "| Tier 2:", dv.x2, "| Tier 3:", dv.x3, "| automation:", BASIC_ACTIONS.demoralize.automation);
const card = JSON.parse(src("../../book/cards/basic-actions.json")).cards?.find?.(x => x.name === "Demoralize") ?? JSON.parse(src("../../book/cards/basic-actions.json")).find?.(x => x.name === "Demoralize");
console.log("the book's card:", JSON.stringify(card?.versions?.[0]?.tiers), "| once per target (Special):", BASIC_ACTIONS.demoralize.special);
const act = src("module/actions.mjs");
console.log("the immunity kept: warned:", act.includes("is already immune to your Demoralize this encounter (EoE)"), "| marked:", act.includes("await markDemoralized(actor, dTargets);"));

console.log("--- 5. The token HUD's range to the target (Chapter 3: adjacent is 1, even diagonally)");
globalThis.canvas = { grid: { size: 100, getOffset: p => ({ i: Math.floor(p.y / 100), j: Math.floor(p.x / 100) }) }, scene: { grid: { distance: 1 } } };
const MV = await import(ROOTURL + "module/move.mjs");
const tok = (x, y, w = 1) => ({ document: { x: x * 100, y: y * 100, width: w, height: w, elevation: 0 } });
const Y = tok(5, 5);
console.log("adjacent:", MV.squaresBetween(Y, tok(6, 5)), "| diagonal:", MV.squaresBetween(Y, tok(6, 6)), "| two away:", MV.squaresBetween(Y, tok(7, 5)), "| two diagonals:", MV.squaresBetween(Y, tok(7, 7)), "| a Large orc to the left, adjacent:", MV.squaresBetween(Y, tok(3, 5, 2)));
const hud = src("module/hud.mjs");
console.log("the HUD reads it:", hud.includes('const { squaresBetween } = await import("./distance.mjs"), n = squaresBetween(selfTok, tt);'), "| the corners' gap gone:", !hud.includes("dist = `${Math.max(dx, dy)} sq`;"));

console.log("--- 6. The Encounter Log: whole squares, and the last turn's AP line");
const EL = await import(ROOTURL + "module/enclog.mjs");
console.log("5.2:", EL.wholeSquares(5.2), "| 4.6:", EL.wholeSquares(4.6), "| 0.4:", EL.wholeSquares(0.4), "| 0:", EL.wholeSquares(0));
const open = { id: "open-3-s", r: 3, t: 0, own: { id: "s", name: "Sylwen" }, k: "turn", who: { id: "s" }, d: { apSpent: 4, apMax: 4, apKept: 0, open: true } };
const kept = EL.keepOpenTurns([{ k: "act", r: 3, own: { id: "s" } }], [open]);
console.log("the second archive keeps the first one's open turn:", kept.length, kept[1]?.d?.open, "| not twice:", EL.keepOpenTurns([open], [open]).length, "| none earlier:", EL.keepOpenTurns([{ k: "act" }], undefined).length);
const els = src("module/enclog.mjs");
console.log("the archive uses it:", els.includes("log: keepOpenTurns(closeOpenTurn(log0, await openP), existing?.log)"), "| logMove writes whole squares:", els.includes("n: wholeSquares(n)"));
