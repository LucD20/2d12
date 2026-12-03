// Run with: node tools/tests/run.mjs (or node tools/tests/t392.mjs)
// v0.0.613 (pack 613; playtest 24, I5, mockup A): an Action that marks at the start of the encounter (Judge's 0 AP) is asked in the Situational tab.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.game = { settings: { get: () => undefined } };
const ES = await import(ROOTURL + "module/encstart.mjs");
const toks = [{ id: "o", name: "Ogre Chieftain", disp: -1, dist: 6, seen: true }, { id: "g", name: "Goblin Sneak", disp: -1, dist: 14, seen: true },
  { id: "w", name: "Grave Wisp", disp: -1, dist: 4, seen: false }, { id: "d", name: "Durgan", disp: 1, dist: 1, seen: true }];
const opts = ES.startPickOptions({ disp: 1 }, toks, 10);
console.log("the enemies only, off with the reason:", opts.map(o => `${o.label}${o.off ? ` (off: ${o.why})` : ""}`).join(", "));
console.log("an NPC's pick (the other side):", ES.startPickOptions({ disp: -1 }, toks, 10).map(o => o.label).join(", "), "| no Distance: none too far:", ES.startPickOptions({ disp: 1 }, toks, 0).filter(o => o.why === "Too far").length);
const pb = await import(ROOTURL + "module/pickbar.mjs");
const html = pb.pickBarHtml({ text: ES.startPickText("Judge"), options: opts.map(o => ({ ...o, img: "x.png" })), cancel: "Skip" });
console.log("the frame: title, tag, sentence, Skip:", /<b>Judge<\/b> <span class="lb-tag">Start of the encounter · 0 AP<\/span>/.test(html), /Which creature\?/.test(html), /class="lb-give" data-id="__cancel">Skip</.test(html),
  "| an off row disabled with its reason:", /disabled><img[^>]*><b class="n">2<\/b><span class="tx"><span class="nm">Goblin Sneak<\/span><span class="why">Too far<\/span>/.test(html));
console.log("--- the window (the book: until the first creature uses an Action or ends its turn)");
const c = (round, turn, over) => ({ round, turn, flags: { twod12: over ? { startOver: true } : {} } });
console.log("before the combat's update (round 0):", ES.startOpen(c(0, 0)), "| round 1, the first turn:", ES.startOpen(c(1, 0)), "| the second turn:", ES.startOpen(c(1, 1)), "| round 2:", ES.startOpen(c(2, 0)), "| an Action used (the flag):", ES.startOpen(c(1, 0, true)));
console.log("what ends it: starting the combat (round 1, turn 0):", ES.endsStart({ round: 1, turn: 0 }), "| the next turn:", ES.endsStart({ turn: 1 }), "| a new round:", ES.endsStart({ round: 2, turn: 0 }), "| the flag:", ES.endsStart({ flags: { twod12: { startOver: true } } }));
const act = src("module/actions.mjs"), ss = src("module/startstack.mjs");
console.log("an Action used (not of the start) ends it:", act.includes('if (!opts.encStart && game.combat?.started) { try { await (await import("./encstart.mjs")).endStart(game.combat); }'),
  "| the creature picked is marked, whatever is targeted:", act.includes("const markTok = opts.markToken ??"),
  "| a row of the stack, asked in the tab (v0.0.633):", !ss.includes("askedAtStart") && ss.includes("askMarkAtStart(actor, item, { when: \"start\""), "| the pick can be closed from outside:", src("module/pickbar.mjs").includes("if (o.ctl) o.ctl.close = v =>"));
