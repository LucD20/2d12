// Run with: node tools/tests/run.mjs (or node tools/tests/t486.mjs)
// v0.0.731 (Lucas's checklist on v0.0.729 and his notes): a Target You card names no target; no narration line after Raise Shield; a Tier's
// movement and Hide's states wait for the whole roll animation; the Hide lines only on the hider; "Sorcerer (Fire)"; Tumble's Check never vs its user.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => false } };
const CC = await import(ROOTURL + "module/chatcards.mjs");
const card = t => CC.nonRollCardHtml({ name: "Steel Yourself", freq: "turn", cost: "1", tline: { targets: t, dist: "", names: [] }, card: { top: [], before: [], after: [], special: null } }, CC.viewOf({ gm: true }));
console.log("Target: You: no Target line:", !/<b class="cc-ml">Target:<\/b>/.test(card("You")), "| no Retarget foot:", !/cc-foot/.test(card("You")), "| One creature keeps both:", /<b class="cc-ml">Target:<\/b>/.test(card("One creature")));
const act = src("module/actions.mjs"), ra = src("module/rollanim.mjs");
console.log("the card's names leave out its user:", act.includes('const shownTargets = isSelf && !String(it.area ?? "").trim() ? [] : targets;'), (act.match(/names: shownTargets\.map/g) ?? []).length,
  "| Raise Shield's line gone:", !act.includes("</b> raises <b>${esc(shieldW.name)}</b>"));
console.log("the wait ends with the animation:", /function cleanup\(\) \{[\s\S]{0,260}finishMessage\(messageId\);/.test(ra), "| not at the reveal:", !/function revealMessage[\s\S]{0,120}revealWaiters/.test(ra),
  "| the failsafe:", ra.includes("setTimeout(() => { revealMessage(id); finishMessage(id); }, 14000);"), "| Hide waits:", /await \(await import\("\.\/rollanim\.mjs"\)\)\.whenRevealed\(cmsg\?\.id\);[^\n]*Hide message/.test(act));
const hm = src("module/hidemark.mjs");
console.log("the Hide lines leave on another creature's hover:", hm.includes('if (on || t?.id === focusId) { focusId = ""; clearLines(); MK.untrackLines("hide"); }'), "| kept while the hider is selected:", hm.includes("canvas.tokens?.controlled?.some?.(x => x.id === focusId)"));
console.log("the Sorcerer's folder:", src("tools/build-packs.mjs").includes('const FOLDER_NAMES = { Sorcerer: "Sorcerer (Fire)" };'));
const inl = src("module/inline.mjs");
console.log("Tumble's Check: a self card has no creatures:", inl.includes("(fa?.self ? [] : (fa?.targets ?? []))"), "| the user left out by uuid:", inl.includes("a.uuid !== actor.uuid && a.uuid !== fa?.actorUuid"));
console.log("the rule is written:", src("../../.claude/rules/foundry.md").includes("**No narration lines"));
