// Run with: node tools/tests/run.mjs (or node tools/tests/t805.mjs)
// v0.1.61 (Lucas, 2026-12-31: the clock is narrower than the chat, the Turn dock sticks out at the left): both stand on the messages' edges.
// The real boxes are measured in a browser by foundry/gallery/looks/shoot-core.mjs; here, which box is taken.
import fs from "node:fs";
import { chatColumn } from "../../module/chatedges.mjs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"), box = (left, right) => ({ left, right });
const say = (what, r) => console.log(`${what}: ${r ? `${r.left} to ${r.right}` : "none"}`);
say("messages narrower than the message box", chatColumn({ cards: [box(1308, 1592)], log: box(1306, 1592), block: box(1303, 1592) }));
say("the last message counts", chatColumn({ cards: [box(1300, 1592), box(1308, 1584)], block: box(1303, 1592) }));
say("no message yet: the list", chatColumn({ log: box(1308, 1592), block: box(1303, 1592) }));
say("a message in another column: the list", chatColumn({ cards: [box(100, 400)], log: box(1308, 1592), block: box(1303, 1592) }));
say("a sliver, half drawn: the message box", chatColumn({ cards: [box(1590, 1592)], block: box(1303, 1592) }));
say("the clock, which has no message box", chatColumn({ cards: [box(1308, 1592)] }));
say("nothing on screen", chatColumn({}));
const css = src("styles/look-classic.css");
for (const c of ["twod12-timebar", "twod12-dock.tt"]) console.log(`Classic's rim stays inside .${c}:`, new RegExp(`html\\.look-classic \\.${c.replace(".", "\\.")} \\{[^}]*/ 4px / 0 stretch`).test(css));
console.log("no shared rule widens the clock's rim:", !/:is\([^)]*\.twod12-timebar[^)]*\) \{[^}]*3px stretch/.test(css));
