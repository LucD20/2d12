// Run with: node tools/tests/run.mjs (or node tools/tests/t626.mjs)
// v0.0.936 (Lucas's screenshots on v0.0.935: the sidebar on the Actors tab, the turn strip floating beside the sidebar's tabs above the HUD
// while the chat's input sat at the bottom right): the strip finds the input by any part of it and sits above the block around it
// (turndock.mjs inputBlock); it floats only when no input is on screen; the areas the input moves between are watched.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.foundry = { utils: {}, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true }, settings: { get: () => null } };
const TD = await import(new URL("module/turndock.mjs", ROOTURL));

// a chain of ancestors: each node has a name, a top, whether it is a column and whether it holds a chat card
const chain = (...nodes) => { let parent = null; const out = []; for (const n of nodes) { const el = { ...n, parentElement: parent }; out.push(el); parent = el; } return out[out.length - 1]; };
const read = p => ({ column: !!p.column, card: !!p.card, top: p.top });
const H = 1035;
console.log("--- the input's block from one of its parts");
// V14's notifications area (his screenshot): the editor in a form, the form a child of #chat-notifications (a column), the notes list its sibling
const floating = chain({ name: "html", top: 0, column: true }, { name: "#chat-notifications", top: 0, column: true }, { name: "form", top: 955 }, { name: "div.editor", top: 960 }, { name: "#chat-message", top: 962 });
console.log("floating, from the editor:", TD.inputBlock(floating, H, read).name, "| from the form:", TD.inputBlock(floating.parentElement.parentElement, H, read).name);
// the sidebar's chat tab: the form inside #chat (a column that holds the log's cards)
const sidebar = chain({ name: "#sidebar", top: 0, column: true }, { name: "#chat", top: 0, column: true, card: true }, { name: "form.chat-form", top: 350 }, { name: "#chat-message", top: 420 });
console.log("in the sidebar:", TD.inputBlock(sidebar, H, read).name);
// a wrapper that holds the new messages too is not the block (it has a card); one whose top is in the upper third is not either
const withNotes = chain({ name: "#chat-notifications", top: 0, column: true }, { name: "div.wrap", top: 600, card: true }, { name: "form", top: 955 }, { name: "#chat-message", top: 962 });
const tall = chain({ name: "#chat-notifications", top: 0, column: true }, { name: "div.tall", top: 100 }, { name: "form", top: 955 }, { name: "#chat-message", top: 962 });
console.log("stops under the notes:", TD.inputBlock(withNotes, H, read).name, "| under a tall wrapper:", TD.inputBlock(tall, H, read).name, "| a part alone:", TD.inputBlock({ name: "lone", parentElement: null }, H, read).name);

console.log("--- the placement");
const td = src("module/turndock.mjs");
console.log("found by any part of the input:", td.includes(`const INPUT_PARTS = '#chat-message, textarea[name="message"], .chat-form, #chat-form, .chat-input, .chat-controls, [data-action="messageMode"]'`),
  "| the editor first:", td.includes(`parts.find(el => el.matches('#chat-message, textarea[name="message"]'))`), "| not the popout's:", td.includes(`!el.closest('.chat-popout, [id^="chat-popout"]')`),
  "| only in the lower part of the screen:", td.includes("el.getBoundingClientRect().top >= H / 3"));
console.log("the collapsed sidebar no longer forces the float:", !td.includes("const form = collapsed ? null : chatInput();") && td.includes("const form = chatInput();"),
  "| floats when no input is on screen:", td.includes("if (!form || form.getBoundingClientRect().top < window.innerHeight / 3) { floatDock(dock); return; }"));
console.log("the areas watched for their size:", td.includes('["chat-notifications", "sidebar", "sidebar-content", "chat"].map(id => document.getElementById(id)).concat([...document.querySelectorAll(INPUT_PARTS)])'),
  "| the input's parts watched for their moves:", td.includes("if (muts.some(m => [...m.addedNodes, ...m.removedNodes].some(isPart))) { placeSoon(); watchAreas(); }"),
  "| a late try after the tab's animation:", td.includes("setTimeout(placeDock, 1200)"), "| dockInfo names the way:", td.includes("inputVia: lastVia, sidebarExpanded:"));
