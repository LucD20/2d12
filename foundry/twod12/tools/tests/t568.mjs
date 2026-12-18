// Run with: node tools/tests/run.mjs (or node tools/tests/t568.mjs)
// Lucas's checklist on v0.0.835, the cards and sheets: Reload (no damage on any Tier) has no Damage button; an item sent to the chat sits in the
// chat cards' themed wrapper; the sheet's AD and WD take the muted green and red (their grid box rule was one class stronger); the item window's
// frame line takes the sheet's edge color and the actor sheets' shadow.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { readAllStyles } from "./_css.mjs";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = n => fs.readFileSync(ROOT + n, "utf8");
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep(); Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] = deep();
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {} }; globalThis.game = { settings: { get: () => false }, user: { isGM: true } };
const A = await import(ROOTURL + "module/actions.mjs");

console.log("--- the Damage button (a [Weapon] Action: the Arms Modifier from Tier 2)");
const reload = JSON.parse(fs.readFileSync(ROOT + "packs/_source/actions/reload.action.json", "utf8")).system.versions[0];
for (const n of [1, 2, 3]) console.log(`Reload Tier ${n}:`, A.needsDamage(2, n, reload[`t${n}`], []));
console.log("a Tier with weapon damage:", A.needsDamage(2, 2, [{ useW: true, wCount: 1 }], []), "| Tier 1 with dice (no Modifier yet):", A.needsDamage(2, 1, [{ dice: "1d4" }], []),
  "| a Tier with only an Effect to apply:", A.needsDamage(2, 2, [], [{ uuid: "x", mode: "button" }]), "| no Tier:", A.needsDamage(2, 0, [{ useW: true }], []));

console.log("--- Send to chat");
const P = await import(ROOTURL + "module/preview.mjs");
const solo = P.soloChatHtml('<div class="twod12 acard d2 st">card</div>');
console.log(solo);
console.log("sent wrapped:", src("module/preview.mjs").includes("soloChatHtml(await (await import(\"./actioncard.mjs\")).buildSoloCard(item, { actor }))"),
  "| the wrapper is a chat card the theme reaches (theme.mjs CHAT_THEMED):", src("module/theme.mjs").includes('const CHAT_THEMED = ".twod12.chat, .twod12-rx-chain"'),
  "| and the chat frame (chatframe.mjs: .twod12.chat as the content's first element):", src("module/chatframe.mjs").includes('!root.classList.contains("chat")'));

console.log("--- the CSS");
const css = readAllStyles(ROOT);
const has = s => css.includes(s);
const G = ".twod12-type .twod12-actor .twod12.sheet.pcs.ps2 .ps2-l.grid";
console.log("the sheet's green and red name the grid:", has(`${G} > .ps2-sb.is-up b.big { color: var(--ui-ok-ink); }`), has(`${G} > .ps2-sb.is-dn b.big { color: var(--ui-vig-ink); }`), has(`${G} > .ps2-sb.is-up {`), has(`${G} > .ps2-sb:hover {`));
// specificity (classes, elements) of the box rule against the green: the green must have more classes
const spec = sel => [(sel.match(/\.[\w-]+|:(?!:)[\w-]+(\([^)]*\))?/g) ?? []).length, (sel.match(/(^|[\s>])[a-z]+/g) ?? []).length];
const box = `${G} > span:nth-child(-n+2) .big`, green = `${G} > .ps2-sb.is-up b.big`;
console.log("box rule", JSON.stringify(spec(box)), "| green rule", JSON.stringify(spec(green)), "| green wins:", spec(green)[0] > spec(box)[0]);
console.log("the solo card's wrapper styled:", has(".twod12-type .twod12.chat.solocard {"));
const item = css.split("\n").find(l => l.startsWith(".twod12-type .application.twod12-styled.twod12.item {")) ?? "";
console.log("the item window:", item.replace(/^[^{]+/, ""), "| no shadow removed:", !/box-shadow/.test(item));
