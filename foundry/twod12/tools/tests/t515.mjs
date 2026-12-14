// Run with: node tools/tests/run.mjs (or node tools/tests/t515.mjs)
// v0.0.759: 4. the damage card's Damage button; 5. the bronze rest and hover pair at 4.5:1 or more; 6. the NPC Builder's dead nb-vsb rules gone.
// v0.0.758 (Lucas on v0.0.757: "fix the Version tabs too"): the Action sheet's Version tabs (actionsheet.mjs versionsSec) and the Rally and
// Heal window's count and Use button (healwin.mjs) take every state's colors from one block each in items-dialogs.css (as t514 checks the rule
// editor's buttons):
//   1. the block names every state (rest, hover/pressed, keyboard focus, selected, selected and hovered, disabled); selected is the filled
//      bronze button with its light ink (the tab's damage line too), never the page's dark ink or a cream fill;
//   2. its specificity is above every theme.css / system.css rule on those buttons (a tie loses to the theme's @scope by proximity: the cause of
//      the cream box with dark text), so no `!important` group of items-dialogs.css needs to name them any more.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, ok, why ? `(${why})` : ""); if (!ok) bad.push(label); };
const css = f => fs.readFileSync(ROOT + "styles/" + f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const ID = css("items-dialogs.css"), TH = css("theme.css"), SY = css("system.css");
// specificity [ids, classes, elements] (classes, attributes, pseudo-classes, :is / :not (the most specific argument), :where (none), :scope (a class))
const spec = sel => {
  let s = sel, a = 0, b = 0, c = 0;
  const inner = (name, f) => { let m; const re = new RegExp(`:${name}\\(`); while ((m = re.exec(s))) { let depth = 1, i = m.index + name.length + 2; for (; i < s.length && depth; i++) { if (s[i] === "(") depth++; if (s[i] === ")") depth--; } f(s.slice(m.index + name.length + 2, i - 1)); s = s.slice(0, m.index) + " " + s.slice(i); } };
  inner("where", () => {});
  for (const k of ["is", "not"]) inner(k, args => { const best = args.split(/,(?![^(]*\))/).map(x => spec(x.trim())).sort((x, y) => y[0] - x[0] || y[1] - x[1] || y[2] - x[2])[0]; a += best[0]; b += best[1]; c += best[2]; });
  a += (s.match(/#[\w-]+/g) ?? []).length; b += (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) ?? []).length; c += (s.match(/(^|[\s>+~])[a-z][\w-]*/gi) ?? []).length;
  return [a, b, c];
};
const above = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
// every rule (selector list, declarations) of a sheet, @scope and @media bodies included
const rules = t => [...t.matchAll(/([^{}@;]+)\{([^{}]*)\}/g)].map(m => ({ sels: m[1].split(/,(?![^(]*\))/).map(x => x.trim()).filter(Boolean), dec: m[2] }));
const highest = (sheets, test) => sheets.flatMap(rules).filter(r => /\b(background|color)\b/.test(r.dec)).flatMap(r => r.sels).filter(test).map(x => [x, spec(x)]).sort((x, y) => above(y[1], x[1]))[0];
const blockOf = head => rules(ID).filter(r => r.sels.some(s => s.startsWith(head)));
const states = blk => { const all = blk.flatMap(r => r.sels).join(" "); return ["(:hover, :active)", ":focus-visible", ":disabled"].every(k => all.includes(k)); };

console.log("--- 1. the Action sheet's Version tabs");
const VT = ".twod12-type .application.twod12-styled .sk .as-tab .as-vtabs button.as-vtab";
const vt = blockOf(VT), on = vt.find(r => r.sels[0].endsWith(':is(.on, [aria-selected="true"])')), onSmall = vt.find(r => r.sels[0].endsWith('[aria-selected="true"]) small'));
check("one block colors every state (rest, hover/pressed, keyboard, selected, selected hovered, disabled)", vt.length === 8 && states(vt) && !!on && vt.some(r => /\[aria-selected="true"\]\):is\(:hover, :active\)$/.test(r.sels[0])));
check("selected: the filled bronze button and its light ink, the damage line in the same ink", /background: var\(--ui-btn-primary-bg\); color: var\(--ui-btn-primary-ink\)/.test(on?.dec ?? "") && /color: var\(--ui-btn-primary-ink\)/.test(onSmall?.dec ?? ""));
check("at rest: no fill, the page's ink (outlined, not a filled box)", /background: transparent; color: var\(--ui-ink\)/.test(vt.find(r => r.sels[0] === VT)?.dec ?? ""));
const tOn = highest([TH, SY], x => /as-vtab\.on$/.test(x)), tOnS = highest([TH, SY], x => /as-vtab\.on small$/.test(x)), tRest = highest([TH, SY], x => /button\.as-vtab$/.test(x));
console.log(`  selected ${spec(on.sels[0]).join(",")} over the theme's ${tOn[1].join(",")} (${tOn[0].slice(0, 80)}); damage line ${spec(onSmall.sels[0]).join(",")} over ${tOnS[1].join(",")}; at rest ${spec(VT).join(",")} over ${tRest[1].join(",")}`);
check("the block is above every theme rule on the tabs (selected, its damage line, at rest)", above(spec(on.sels[0]), tOn[1]) > 0 && above(spec(onSmall.sels[0]), tOnS[1]) > 0 && above(spec(VT), tRest[1]) > 0);
check("no !important group names the Version tabs any more", !rules(ID).some(r => /!important/.test(r.dec) && r.sels.some(s => s.includes("as-vtab"))));

console.log("--- 2. the Rally and Heal window: its count and Use");
const HW = ".twod12-type .twod12-healwin :is(";
const hw = blockOf(HW), hOn = hw.find(r => r.sels[0].includes(".hw2-b.go)") && !r.sels[0].includes(":hover"));
check("one block colors every state", hw.length === 6 && states(hw) && !!hOn);
check("chosen count and Use: the filled bronze button and its light ink", /background: var\(--ui-btn-primary-bg\); color: var\(--ui-btn-primary-ink\)/.test(hOn?.dec ?? ""));
const sOn = highest([TH, SY], x => /hw2-seg button\.on$|hw2-b\.go$/.test(x)), sRest = highest([TH, SY], x => /hw2-seg button$|hw2-b$/.test(x));
console.log(`  selected ${spec(hOn.sels[0]).join(",")} over ${sOn[1].join(",")} (${sOn[0]}); at rest ${spec(hw[0].sels[0]).join(",")} over ${sRest[1].join(",")}`);
check("the block is above system.css's inverted rules", above(spec(hOn.sels[0]), sOn[1]) > 0 && above(spec(hw[0].sels[0]), sRest[1]) > 0);

console.log("--- 3. no selected button of the system's own sheets is drawn in the page's dark ink");
const mods = ["primitives.css", "items-dialogs.css", "actor-sheets.css", "hud.css", "chrome.css", "overlays.css"].map(css);
const inv = mods.flatMap(rules).filter(r => /\bcolor: var\(--ui-bg\)|background: var\(--ui-ink\)/.test(r.dec)).flatMap(r => r.sels).filter(s => /button|\.tab|seg/.test(s) && /\.on\b|\.active\b|aria-(pressed|selected)="true"/.test(s));
check("none (ink var(--ui-bg) or fill var(--ui-ink) on a selected button)", inv.length === 0, inv.join(" | "));

// v0.0.759 (Lucas: "fix the damage button too"; "Fix the rest too"): the damage card's main button, the bronze hover pair, the NPC Builder's toggles
console.log("--- 4. the damage card's Damage button (dmgcard.mjs, .dbtns button:first-child)");
const CC = css("cards-chat.css"), DB = ".twod12-type .twod12.chat .dbtns > button:first-child:not(.blk)";
const db = rules(CC).filter(r => r.sels.some(x => x.startsWith(DB)));
const dRest = db.find(r => r.sels[0] === DB);
check("one block in cards-chat.css colors every state (rest, hover/pressed, keyboard, disabled)", db.length === 4 && states(db));
check("at rest: the filled bronze button and its light ink", /background: var\(--ui-btn-primary-bg\); color: var\(--ui-btn-primary-ink\)/.test(dRest?.dec ?? ""));
const tDb = highest([TH, SY], x => /\.dbtns button:first-child$/.test(x));
console.log(`  ${spec(DB).join(",")} over the theme's ${tDb[1].join(",")} (${tDb[0].slice(0, 80)})`);
check("the block is above the theme's cream rule on it", above(spec(DB), tDb[1]) > 0);

console.log("--- 5. the bronze pair: rest and hover against their ink, both themes (tokens.css)");
const TK = css("tokens.css");
const tok = (blk, k) => (TK.match(new RegExp(`${blk}[^{]*\\{[^}]*--${k}:\\s*(#[0-9a-f]{6})`, "i")) ?? [])[1];
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
for (const [name, blk] of [["dark", "\\.theme-dark"], ["light", "\\.theme-light"]]) {
  const bg = tok(blk, "ui-btn-primary-bg"), hv = tok(blk, "ui-btn-primary-hover"), ink = tok(blk, "ui-btn-primary-ink");
  console.log(`  ${name}: rest ${bg} ${cr(bg, ink).toFixed(2)}:1, hover ${hv} ${cr(hv, ink).toFixed(2)}:1 with ${ink}`);
  check(`${name}: rest and hover at least 4.5:1, rest bronze kept (#7d5b1f)`, cr(bg, ink) >= 4.5 && cr(hv, ink) >= 4.5 && bg.toLowerCase() === "#7d5b1f" && hv.toLowerCase() !== bg.toLowerCase());
}

console.log("--- 6. the NPC Builder's old Vs toggles (nb-vsb): no markup writes them, so no rule colors them");
const mod = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs")).map(f => fs.readFileSync(ROOT + "module/" + f, "utf8")).join("\n");
check("no module writes nb-vsb and no stylesheet keeps its white-on-pale fills", !/nb-vsb/.test(mod) && ![TH, SY, ...mods].some(t => /nb-vsb/.test(t)));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
