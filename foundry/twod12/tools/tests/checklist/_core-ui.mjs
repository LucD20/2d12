// What the core-ui tests share: the system's own style sheets read as text, each color they give Foundry's interface worked out for a scheme and a look.
// It says what our side asks for (the color, the contrast of a pair), never what Foundry draws with it: the live recipes (live-tests/recipes-i.mjs) read that.
import { src } from "./_kit.mjs";
const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, "");
export const top = (s, sep) => { const out = []; let d = 0, a = 0; for (let i = 0; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")") d--; else if (s[i] === sep && !d) { out.push(s.slice(a, i).trim()); a = i + 1; } } out.push(s.slice(a).trim()); return out.filter(Boolean); };
/** The rules of a sheet: { sel, set: { property: value } }, the ones inside @scope too. */
export const rulesOf = css => [...bare(css).replace(/@scope[^{]*\{/, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => ({ sel: sel.trim().replace(/\s+/g, " "), set: Object.fromEntries(top(body, ";").map(d => { const i = d.indexOf(":"); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; })) }));
export const core = rulesOf(src("styles/core.css")), classic = rulesOf(src("styles/look-classic.css")).filter(r => r.sel.includes("twod12-core"));
const tokens = rulesOf(src("styles/tokens.css")), tokensC = rulesOf(src("styles/look-classic-tokens.css"));
/** The tokens as an element of that scheme has them (tokens.css, then Classic's own). */
export function world(look, scheme) {
  const T = {}, fits = sel => top(sel, ",").some(s => (scheme === "light" ? /^(?::root|html|\.theme-light)$/.test(s) : /^(?::root|html|\.theme-dark)$/.test(s)) || (look === "classic" && (s === "html.look-classic" || s === `html.look-classic .theme-${scheme}`)));
  for (const r of [...tokens, ...(look === "classic" ? tokensC : [])]) if (fits(r.sel)) for (const [k, v] of Object.entries(r.set)) if (k.startsWith("--")) T[k] = v;
  const text = (v, more = {}) => { let s = v; for (let n = 0; s.includes("var(") && n < 60; n++) { const i = s.lastIndexOf("var("); let d = 0, j = i + 3; for (; j < s.length; j++) { if (s[j] === "(") d++; else if (s[j] === ")" && !--d) break; } const k = s.slice(i + 4, j).split(",")[0].trim(), x = more[k] ?? T[k]; if (x === undefined) return null; s = s.slice(0, i) + x + s.slice(j + 1); } return s; };
  return { T, text, colors: (v, more) => colors(text(v, more) ?? "") };
}
export function rgba(s) {
  let m = /^#([\da-f]{3,8})$/i.exec(s); if (m) { const h = m[1].length < 6 ? [...m[1]].map(x => x + x).join("") : m[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
  m = /^rgba?\(([^)]*)\)$/i.exec(s); return m ? (l => [l[0], l[1], l[2], l[3] ?? 1])(m[1].split(/[\s,/]+/).filter(Boolean).map(Number)) : null;
}
export const colors = s => (s.match(/rgba?\([^)]*\)|#[\da-f]{3,8}\b/gi) ?? []).map(rgba);
export const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
export const lum = c => { const [r, g, b] = c.map(v => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const hex = c => `#${c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
/** The same limits as recipes-i.mjs kind(): blue-black, purple, orange. "" is none of them. */
export function kind(c) { const [r, g, b] = c, hi = Math.max(r, g, b), ch = hi - Math.min(r, g, b), h = !ch ? 0 : ((hi === r ? ((g - b) / ch + 6) % 6 : hi === g ? (b - r) / ch + 2 : (r - g) / ch + 4) * 60) % 360; return b - r >= 4 && b >= g ? "blue" : r - g >= 5 && b - g >= 5 ? "purple" : ch >= 125 && (h <= 45 || h >= 350) ? "orange" : ""; }
/** Every color of these rules that is one of them. */
export const odd = (W, rules) => [...new Set(rules.flatMap(r => Object.entries(r.set).flatMap(([p, v]) => W.colors(v).filter(c => c[3] >= 0.15 && kind(c)).map(c => `${kind(c)} ${hex(c)}: ${r.sel.slice(-50)} { ${p} }`))))];
/** A value as the ground under a word: its own color (the last one, for a color stands last in a background), under each color of the gradients over it; the worst for this ink. A see-through one lies on a window's panel. */
export function under(W, value, more = {}) { const s = W.text(value, more) ?? "", layers = top(s, ","), own = colors(layers.at(-1)).at(-1); if (!own) return []; const last = own[3] < 1 ? over(own, W.colors("var(--ui-panel)")[0]) : own; return [last, ...layers.slice(0, -1).filter(l => /gradient\(/.test(l)).flatMap(l => colors(l).map(c => over(c, last)))]; }
export const worst = (W, ink, ground) => { const i = W.colors(ink)[0], l = under(W, ground); return i && l.length ? Math.min(...l.map(g => ratio(i, g))) : 0; };
const rule = (list, bit) => list.find(r => r.sel.includes(bit)) ?? { sel: "", set: {} };
/** The pairs of word and ground that core.css gives Foundry's parts, read from its rules: [what, ink, ground, the least contrast]. An icon asks 3, a word 4.5. */
export function pairs() {
  const c = rule(core, ".ui-control").set, b = rule(core, "button, a.button, kbd").set, s = core.find(r => r.sel.startsWith(":is(button, a.button).bright")).set, i = rule(core, "input, select, textarea, code-mirror").set, w = core.find(r => r.sel === ".application").set, h = rule(core, ".application > .window-header").set, m = rule(core, "#context-menu").set, k = rule(core, "#hotbar").set, T = q => core.find(r => r.sel.endsWith(q)).set;
  const msg = core.find(r => r.sel === ".chat-message:not(.tw-framed)").set, wsp = rule(core, ":is(.whisper, .emote, .blind)").set, meta = rule(core, ".message-metadata, .whisper-to").set, tot = T(".dice-roll .dice-total").background, ink = rule(core, ".dice-total:not(.success").set.color, f = T(".dice-roll .dice-formula"), e = core.find(r => r.sel === ".editor-menu").set, pl = core.find(r => /#players > /.test(r.sel)).set, sc = rule(core, "#scene-navigation .scene:is(.active, .view)").set;
  return [
    ["a control's icon", c["--control-icon-color"], c["--control-bg-color"], 3], ["a control's icon, on", c["--control-active-icon-color"], c["--control-active-bg-color"], 3], ["a control's icon under the mouse", c["--control-hover-icon-color"], c["--control-hover-bg-color"], 3], ["the scene shown", sc.color, sc["background-color"], 4.5], ["another scene", T("#scene-navigation .scene").color, c["--control-bg-color"], 4.5],
    ["the players", pl.color, pl.background, 4.5], ["a slot's number", k["--key-text-color"], k["--key-bg-color-full"], 4.5],
    ["a message's name", rule(core, ".message-header .message-sender").set.color, msg.background, 4.5], ["a message's words", msg.color, msg.background, 4.5], ["a message's time", meta.color, msg.background, 4.5], ["a whisper's words", msg.color, wsp.background, 4.5], ["a whisper's time", meta.color, wsp.background, 4.5], ["a roll's total", ink, tot, 4.5], ["a roll's formula", f.color, f.background, 4.5], ["the writing tools", e.color, e.background, 4.5],
    ["a window's title", rule(core, ".window-header .window-title").set.color, h.background, 4.5], ["a window's words", w.color, w["--background"], 4.5], ["a label", w["--color-form-label"], w["--background"], 4.5], ["a hint", w["--color-form-hint"], w["--background"], 4.5], ["a field", i["--input-text-color"], i["--input-background-color"], 4.5],
    ["a tab", T("nav.tabs [data-tab]").color, w["--background"], 4.5], ["the chosen tab", T("[data-tab].active").color, T("[data-tab].active")["background-color"], 4.5], ["a button", b["--button-text-color"], b["--button-background-color"], 4.5], ["Save", s["--button-text-color"], s["--button-background-color"], 4.5],
    ["the menu's entry", m["--text-color"], m["--background-color"], 4.5], ["the entry under the mouse", m["--hover-text-color"], m["--hover-entry-background"], 4.5], ["a tick", rule(core, 'input:is([type="checkbox"]').set["--checkbox-checked-color"], w["--background"], 3]];
}
/** A tick box in Modern: what Foundry draws it with, by its three variables, and the window's panel that it stands on. alone: the rule for a box that isn't ticked reaches neither a ticked nor a disabled one, nor Classic. */
export function tickBoxes(W) {
  const base = rule(core, 'input:is([type="checkbox"]'), all = base.set, l = core.filter(r => r !== base && r.set["--checkbox-background-color"]), c = v => W.colors(v ?? "")[0], panel = c(core.find(r => r.sel === ".application").set["--background"]);
  return { panel, empty: c(l[0]?.set["--checkbox-background-color"] ?? all["--checkbox-background-color"]), ticked: c(all["--checkbox-checked-color"]), disabled: c(all["--checkbox-disabled-color"]), alone: l.length === 1 && /^html:not\(\.look-classic\) input:is\(\[type="checkbox"\], \[type="radio"\]\):not\(:checked, :disabled\)$/.test(l[0].sel) };
}
/** Empty 3 to 1 on the panel; ticked bronze; disabled fainter than an empty one: what is wrong with them, or nothing. */
export function boxFaults(W) {
  const b = tickBoxes(W), r = c => (c ? ratio(c, b.panel) : 0), [e, t, d] = [b.empty, b.ticked, b.disabled].map(r); return [...(e >= 3 ? [] : [`empty: ${e.toFixed(2)} to 1`]), ...(t >= 3 && b.ticked[0] - b.ticked[2] >= 55 ? [] : [`ticked: ${hex(b.ticked)}, ${t.toFixed(2)} to 1`]), ...(d < e ? [] : [`disabled ${d.toFixed(2)}, empty ${e.toFixed(2)}`]), ...(b.alone ? [] : ["the rule for an empty box is gone, or reaches a ticked or disabled one, or Classic"])];
}
/** Classic's own pairs, from the rules of its section 37 that say both the word's color and its ground. */
export const pairsC = () => classic.filter(r => r.set.color && r.set.background && !/transparent/.test(r.set.background)).map(r => [r.sel.replace(/:not\(:where\([\s\S]*?\*\)\)/g, "").replace(/:not\([^()]*(?:\([^()]*\)[^()]*)*\)/g, "").replace("html.look-classic.twod12-core ", "").slice(0, 90), r.set.color, r.set.background, /ui-control/.test(r.sel) ? 3 : 4.5]);
export const low = (W, l) => l.map(([what, ink, ground, min]) => [what, worst(W, ink, ground), min]).filter(([, r, min]) => !(r >= min)).map(([what, r, min]) => `${what}: ${r.toFixed(2)}, wanted ${min}`);
