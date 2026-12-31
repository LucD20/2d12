// Run with: node tools/tests/run.mjs (or node tools/tests/t801.mjs)
// v0.1.50 (Lucas, 2026-12-31: "first sign in"; "A"; "All look good, as recommended"): the first sign in window: its levels, what a changed switch says,
// who is asked what, and that every setting and every picture it names is there. The switches at work: checklist/v150-by-hand.mjs.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const S = await import(ROOTURL + "module/firstsignin.mjs"), A = await import(ROOTURL + "module/autolevel.mjs"), W = await import(ROOTURL + "module/settingswin.mjs"), U = await import(ROOTURL + "module/settingsui.mjs");
const { SOUND_SETS } = await import(ROOTURL + "module/riffs.mjs");
const src = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs")).map(f => fs.readFileSync(ROOT + "module/" + f, "utf8")).join("\n");
const reg = k => { const m = src.match(new RegExp(`register\\((?:F|"twod12"), "${k}", \\{([\\s\\S]{0,900}?)\\}\\s*\\);`)); if (!m) return null; const b = m[1]; return { name: b.match(/name: "((?:[^"\\]|\\.)*)"/)?.[1] ?? k, hint: b.match(/hint: "((?:[^"\\]|\\.)*)"/)?.[1] ?? "", scope: b.match(/scope: "(\w+)"/)?.[1], type: /type: Boolean/.test(b) ? Boolean : String, choices: b.includes("choices: LOOKS") ? { modern: "Modern", classic: "Classic" } : b.includes("choices: SOUND_SETS") ? SOUND_SETS : b.includes("choices:") ? Object.fromEntries([...b.match(/choices: \{([^}]*)\}/)[1].matchAll(/(\w+): "([^"]*)"/g)].map(x => [x[1], x[2]])) : null, default: /default: true/.test(b) ? true : /default: false/.test(b) ? false : b.match(/default: "(\w+)"/)?.[1] }; };
const rows = W.buildRows(reg).filter(r => S.KEYS.includes(r.key)), def = Object.fromEntries(rows.map(r => [r.key, r.def]));
console.log("every setting it asks about is in 2d12 Settings:", S.KEYS.filter(k => !rows.some(r => r.key === k)).join(" ") || "all", "| the Table's are the GM's:", S.SWITCHES.flatMap(g => g.list).every(s => rows.find(r => r.key === s.key).who === "world"), "| the Me ones each player's:", S.ME.flatMap(g => g.list).every(s => rows.find(r => r.key === s.key).who === "client"));
console.log("Full is every switch's own default:", A.SWITCH_KEYS.every(k => A.LEVELS[0].set[k] === def[k]), "| each level sets every switch:", A.LEVELS.every(l => A.SWITCH_KEYS.every(k => typeof l.set[k] === "boolean")), "| and the window shows them all:", A.SWITCH_KEYS.every(k => S.SWITCHES.some(g => g.list.some(s => s.key === k))));
console.log("read back: defaults", A.nearestLevel(def), "| the old Quick setup's values", A.nearestLevel({ ...def, reactionTimerOn: true }), "| nothing on", A.nearestLevel({}), "| Partial's", A.nearestLevel(A.LEVELS[1].set));
const st = { rows, cur: { ...def }, steps: ["table", "me"], step: "table", level: "full", sel: "autoAp", show: "", meSel: "look", playing: true };
const text = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), html = o => S.signInHtml({ ...st, ...o });
console.log("Full, untouched: changed", S.changedFrom("full", def).length, "| one off:", S.changedFrom("full", { ...def, autoAp: false }).join(), "| Offer Reactions off greys the timer, which doesn't count:", S.changedFrom("full", { ...def, offerReactions: false, reactionTimerOn: true }).join(), "|", html({ cur: { ...def, offerReactions: false } }).includes('data-sw="reactionTimerOn" aria-label="Skip unanswered Reactions" disabled'));
console.log("it says what no level turns off:", text(html({})).includes(A.ALWAYS_TEXT));
console.log("who is asked: GM", S.stepsToAsk({ gm: true }).join("+"), "| a second GM", S.stepsToAsk({ gm: true, table: true }).join("+"), "| a player", S.stepsToAsk({ gm: false }).join("+"), "| a new world, same browser", S.stepsToAsk({ gm: true, me: true }).join("+"), "| done", S.stepsToAsk({ gm: true, table: true, me: true }).length, "| a player who has finished", S.stepsToAsk({ gm: false, me: true }).length);
const foot = h => text(h.split('class="sw-foot">')[1]);
console.log("the foot: Table:", foot(html({})), "| Me:", foot(html({ step: "me" })), "| a player:", foot(html({ steps: ["me"], step: "me" })));
// every picture named, in both looks
const missing = new Set(), named = new Set();
for (const look of ["modern", "classic"]) for (const on of [true, false]) {
  const cur = { ...def, look, ...Object.fromEntries(A.SWITCH_KEYS.map(k => [k, on])) }, pages = [...A.SWITCH_KEYS.flatMap(sel => ["on", "off"].map(show => html({ cur, sel, show }))), ...S.ME.flatMap(g => g.list).map(s => html({ cur, step: "me", meSel: s.key }))];
  for (const m of pages.join("").matchAll(/(?:src|poster)="systems\/twod12\/([^"]+)"/g)) { named.add(m[1]); if (!fs.existsSync(ROOT + m[1])) missing.add(m[1]); }
}
const have = fs.readdirSync(ROOT + "media/signin");
console.log("pictures named:", named.size, "| missing:", [...missing].join(" ") || "none", "| shipped and never shown:", have.filter(f => !named.has("media/signin/" + f)).join(" ") || "none", "| under 7 MB:", have.reduce((n, f) => n + fs.statSync(ROOT + "media/signin/" + f).size, 0) < 7e6);
console.log("the Quick setup has the same levels:", A.LEVELS.every(l => W.PRESETS.world.some(p => p.id === l.id && p.set === l.set)));

// v0.1.56 (Lucas: the new sounds "also added to the first sign in screen"; one choice for players, one for enemies)
for (const [key, side] of [["heroSounds", "heroes"], ["enemySounds", "enemies"]]) {
  const h = html({ cur: { ...def, [key]: "town" }, step: "me", meSel: key }), stage = h.split('class="fs-sounds"')[1];
  console.log(key + ":", [...stage.matchAll(/name="fs-me" data-me-key="(\w+)" value="(\w+)"( checked)?/g)].map(m => (m[1] === key ? "" : "WRONG KEY ") + m[2] + (m[3] ? " (picked)" : "")).join(", "), "| each plays its own:", [...stage.matchAll(/data-play="([^"]+)"/g)].map(m => m[1]).join() === Object.keys(SOUND_SETS).map(s => `${s}/${side}`).join(), "| in the list:", text(h).includes(`${rows.find(r => r.key === key).name} Town drums`));
}
