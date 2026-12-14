// Run with: node tools/tests/run.mjs (or node tools/tests/t410.mjs)
// v0.0.634 (I4 slice 3, the cleanup): a message is text only (no Action button: an Action at a moment is a grant, asked in the Situational tab,
// or a Reaction); an old message's Action is read as a grant at its moment; the start card has no row by a card's kind; the boundary is written
// into EFFECTS-PROTOCOL.md.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const ok = (c, m) => { if (!c) throw new Error(m); };
const m = R.normRule({ ruleType: "atMoment", moment: "stateChange", when: ["target:mark:marked", "target:becomes:down"], does: "postsMessage", message: { to: "ownersAndGm", text: "Mark fell!" } });
console.log("a message keeps:", JSON.stringify(m.message), "|", R.plainText(R.sentence(m, { originName: "Aveline" })));
ok(!("action" in m.message) && !("asReaction" in m.message), "message");
const ed = src("module/fxsheet.mjs");
console.log("editor: no Action button:", !ed.includes('"Action button"') && !ed.includes('"Prompt as a Reaction"'));
console.log("the old message's Action conversion is gone (the Effects cleanup):", !src("module/rulequery.mjs").includes("x.msgAction"));
console.log("the start card names no kind:", !src("module/startstack.mjs").includes("markKind"), "| postMessages asks only grants:", src("module/automation.mjs").includes("if (item && m.ask) {"));
const p = src("docs/EFFECTS-PROTOCOL.md");
console.log("EFFECTS-PROTOCOL section 7:", p.includes("### 7. The Situational tab: an offer, a question or a Reaction"), "| offers in the grant row:", p.includes("`known`/`uses`/**`offer`**"));
