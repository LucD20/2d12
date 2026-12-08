// Run with: node tools/tests/run.mjs (or node tools/tests/t470.mjs)
// v0.0.715 (Playtest 29: A3 explosion math verified, C1 breakdown layout wrapping, B2 damage anim before card reveal, C3 "+" timing, B1 Save card update)
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { id: "u" } };

const CC = await import(ROOTURL + "module/chatcards.mjs");

console.log("--- A3: Dagger Tier 3 2[W] (8 + 2d4!) with 6 explosions adds to 32 (8 + 3+3+3 + 3+3+3+3+3)");
const comp = {
  pool: "B", sub: "Pi", kind: "W", label: "Dagger", term: "2[W]", formula: "2d4!+8", total: 32,
  dice: [{ faces: 4, results: [4, 4, 4, 4, 3, 4, 4, 3], ex: [true, true, true, true, false, true, true, false] }]
};
const pools = CC.sourceLines([comp]);
const line = pools[0].lines[0];
const chainSums = line.chains.map(ch => ch.rolls.map(r => (r.ex ? r.v - 1 : r.v)).join("+"));
console.log(`flat: ${line.flat} | chains: ${chainSums.join(" , ")} | total: ${line.v} | pool total: ${pools[0].total}`);

console.log("--- C1: breakdown grid minimum label width & chain wrapping");
const css = src("styles/cards-chat.css");
console.log("grid minmax label:", css.includes("grid-template-columns: minmax(6.5rem, auto) minmax(0, 1fr) 1.7rem;"),
  "| schain wraps:", css.includes(".cc-schain { display: inline-flex; align-items: center; flex-wrap: wrap; max-width: 100%;"),
  "| scnt wraps:", css.includes(".cc-scnt { color: var(--ui-mute); font-size: 11px; white-space: normal; overflow-wrap: anywhere; }"));

console.log("--- B2: ccdamage awaits DSN and emitDamageAnim before updating card content");
const ccd = src("module/ccdamage.mjs"), ra = src("module/rollanim.mjs");
const iRolls = ccd.indexOf("await msg.update({ rolls: nextRolls })");
const iWait = ccd.indexOf("waitFor3DAnimationByMessageID(msg.id)");
const iAnim = ccd.indexOf("await emitDamageAnim(da)");
const iContent = ccd.indexOf("content: CC.replaceCard(live.content, cc, next)");
console.log("order (rolls -> dsnWait -> dmgAnim -> content):", iRolls > 0 && iRolls < iWait && iWait < iAnim && iAnim < iContent,
  "| emitDamageAnim returns promise:", ra.includes("return playDamageAnim(dmgAnim,"));

console.log("--- C3: plus shown only after flying number lands");
const iFly1 = ra.indexOf("await spawnFlyingNumber(firstPt, toRect, faces[0], run);");
const iPlus1 = ra.indexOf('plusEl.style.display = "inline";');
const iFly2 = ra.indexOf("await spawnFlyingNumber(bonusPt,");
const iPlus2 = ra.indexOf('cPlus.textContent = "+";');
console.log("die 2 plus after fly:", iFly1 > 0 && iFly1 < iPlus1, "| explode plus after fly:", iFly2 > 0 && iFly2 < iPlus2);

console.log("--- B1: saveDamage re-reads live saveCard flag & saveRoll guarded");
const inl = src("module/inline.mjs");
console.log("re-reads live msg/saveCard:", inl.includes('const stNow = foundry.utils.deepClone(liveMsg.getFlag("twod12", "saveCard")) ?? st;'),
  "| saveRoll guard:", inl.includes("const saveRolling = new Set();"));
