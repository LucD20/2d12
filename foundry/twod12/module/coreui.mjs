// v0.1.60: what styles/core.css asks of Foundry, checked against the Foundry that is running (game.twod12.coreUi() in the console). Its variable names were
// read in V13; a name this Foundry doesn't have leaves that part plain, never broken. The report says which, so core.css can be corrected.

/** Every rule of a sheet, the rules inside layers, scopes, media and imported sheets too. */
function* rulesOf(sheet) {
  let list; try { list = sheet?.cssRules; } catch (e) { return; }   // another site's sheet can't be read
  for (const r of list ?? []) { yield r; if (r.styleSheet) yield* rulesOf(r.styleSheet); else if (r.cssRules?.length) yield* rulesOf(r); }
}
const allSheets = doc => { const out = [], add = s => { out.push(s); let l; try { l = s.cssRules; } catch (e) { return; } for (const r of l ?? []) if (r.styleSheet) add(r.styleSheet); }; for (const s of doc?.styleSheets ?? []) add(s); return out; };

/** Pure: the variables core.css sets that Foundry's own CSS text never names. */
export function unknownNames(ours, foundry) {
  const set = new Set([...ours.matchAll(/(?<![\w-])(--[a-z0-9-]+)\s*:/g)].map(m => m[1])), known = new Set(foundry.match(/--[a-z0-9-]+/g) ?? []);
  return [...set].filter(k => !known.has(k)).sort();
}
/** The parts core.css paints by selector: each must be on the page when that part of Foundry is on screen. */
export const PARTS = { "Scene controls": "#scene-controls .ui-control", "Scenes": "#scene-navigation .scene", "Players": "#players", "Players' box": '#players > :is([id^="players-"]:not(button), :has(li))', "Writing tools": ".editor-menu", "Hotbar": "#hotbar .slot", "Sidebar tabs": "#sidebar .ui-control",
  "Sidebar lists": ".directory .directory-item", "Chat messages": ".chat-message .message-header .message-sender", "Chat input": "#chat-message" };

export function coreUiInfo(doc = globalThis.document) {
  const sheets = allSheets(doc), own = s => /systems\/twod12\//.test(s.href ?? ""), mod = s => /\/modules\//.test(s.href ?? "");
  const mine = sheets.find(s => /styles\/core\.css/.test(s.href ?? "")), text = list => list.flatMap(s => { let l; try { l = s.cssRules; } catch (e) { return []; } return [...(l ?? [])].filter(r => !r.styleSheet).map(r => r.cssText); }).join("\n");
  const core = sheets.filter(s => s.href && !own(s) && !mod(s)), info = {
    foundry: globalThis.game?.version ?? "?", on: !!doc?.documentElement?.classList?.contains("twod12-core"), look: doc?.documentElement?.classList?.contains("look-classic") ? "classic" : "modern",
    ourSheetLoaded: !!mine, rules: mine ? [...rulesOf(mine)].length : 0, foundrySheets: core.map(s => s.href.split("/").pop()),
    namesNotInThisFoundry: mine ? unknownNames(text([mine]), text(core)) : [], partsNotOnThePage: Object.keys(PARTS).filter(k => !doc.querySelector(PARTS[k])) };
  // v0.1.68: which part draws the players' box (the console's answer names it, for a box that still looks like Foundry's)
  info.players = [doc.querySelector("#players"), ...(doc.querySelectorAll("#players > *") ?? [])].filter(Boolean).map(e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return `${e.localName}#${e.id} ${Math.round(r.width)}x${Math.round(r.height)} ${c.backgroundColor} radius ${c.borderRadius} border ${c.borderWidth}`; });
  console.log("twod12 | Foundry's interface:", JSON.stringify(info, null, 1));
  return info;
}
