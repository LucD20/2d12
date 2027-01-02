// Run with: node tools/tests/run.mjs t635
// v0.0.946 (Lucas's notes, 2026-12-23): the Gate's Actions hidden until their Gate is active; a PC's spells on the Spells tab only, and a Spells tab on
// the HUD; the Class sheet's stars; one order for every window's color scheme, and no color rule that reads the page instead of its own window.
import { readFileSync, readdirSync } from "node:fs";
import { kit } from "./checklist/_kit.mjs";
const K = await kit();
const ROOT = new URL("../../", import.meta.url).href, mod = n => import(`${ROOT}module/${n}.mjs`), src = p => readFileSync(new URL(p, ROOT), "utf8");
let bad = 0;
const check = (what, ok, got) => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : `: ${JSON.stringify(got)}`}`); };
const U = await mod("usage"), HV = await mod("hudview"), CS = await mod("classsheet"), TH = await mod("theme");

console.log("--- the Gates");
const who = K.actor("Aveline (level 1)"), GATED = ["Elemental Blast (Earth)", "Bedrock Fist", "Living Stone", "Elemental Blast (Fire)", "Heat Haze"];
for (const n of [...GATED, "Channel Elements"]) await K.learn(who, n);
const hidden = () => GATED.filter(n => U.listHidden(who, K.own(who, n, "action")));
check("no Gate active: all five are hidden", hidden().length === 5, hidden());
check("Channel Elements and her other Actions stay", who.itemTypes.action.filter(i => !GATED.includes(i.name)).every(i => !U.stanceHidden(who, i)));
await K.give(who, "Living Stone (Earth Gate)");
check("the Earth Gate shows its three", hidden().join() === "Elemental Blast (Fire),Heat Haze", hidden());
for (const e of [...who.effects]) if (/Gate/.test(e.name)) who.effects.delete(e.id);
await K.give(who, "Fire Gate");
check("the Fire Gate shows its two", hidden().join() === "Elemental Blast (Earth),Bedrock Fist,Living Stone", hidden());
const all = K.actor("Durgan (level 1)"), named = K.raw.actions.filter(i => (i.system?.rules ?? []).length).map(i => i.name);
for (const n of named) await K.learn(all, n);
const shipped = [...new Set(named.filter(n => U.stanceHidden(all, K.own(all, n, "action"))))].sort();
check("no other card of the compendium is hidden this way", shipped.join() === [...GATED].sort().join(), shipped);

console.log("--- the spells");
const pcs = src("module/pcsheet.mjs"), hud = src("module/hud.mjs");
check("the Actions tab leaves a PC's spells out, a Reaction spell stays with the Reactions", pcs.includes("if (!npc && isSpellAction(i) && !i.system?.reaction) continue;"));
const P = await mod("pcsheet");
const lists = async name => { const a = K.actor(name), row = () => ({ hands: null, solo: null, fadedWhy: "", open: false }), m = await P.pcModel({ actor: a, document: a, _actionRow: row, _open: new Set(), _weaponsInOrder: () => a.itemTypes.weapon }, { granted: [] });
  const names = l => (l ?? []).flatMap(s => s.rows.map(r => r.name)); return { acts: names(m.sections), spells: names(m.spells?.sections) }; };
const kaela = await lists("Kaela (level 1)"), ragde = await lists("Ragde (level 1)"), priest = await lists("Ash Priest");
check("Kaela: her three spells on the Spells tab, none among her Actions", kaela.spells.join() === "Blood Bloom,Burning Ground,Fire Bolt" && !kaela.acts.some(n => kaela.spells.includes(n)) && kaela.acts.includes("Stoke"), kaela);
check("Ragde with no Gate: Channel Elements, and neither Blast", ragde.acts.includes("Channel Elements") && !ragde.acts.some(n => GATED.includes(n)) && ragde.spells.length === 2, ragde);
check("the Ash Priest keeps Word of Ash with its Attacks", priest.acts.includes("Word of Ash"), priest);
check("the Spells tab lists them by Frequency", pcs.includes("sections: spellSections,") && src("templates/actor-sheet-pc.hbs").includes('{{#each sections}}{{> sect list="actions"}}{{else}}<div class="ps-empty">No spells known.'));
check("the HUD: Spells after Actions for a PC, none for an NPC", HV.HUD_TABS_PC.map(t => t[0]).join() === "act,spell,rx,basic,feat" && HV.HUD_TABS_NPC.map(t => t[0]).join() === "act,rx,basic,feat");
check("the tab only with a spell, and the reasons still read", hud.includes('k !== "spell" || spells.length') && hud.includes("...(pc?.spells?.all ?? [])"));

console.log("--- the Class sheet's stars");
check("four of five", CS.starsHtml("★★★★☆ (High)") === '<span class="is-stars" role="img" aria-label="4 of 5">★★★★<i>★</i></span> (High)', CS.starsHtml("★★★★☆ (High)"));
check("no stars, nothing changed", CS.starsHtml("<p>Plain</p>") === "<p>Plain</p>");

console.log("--- the color scheme");
const S = TH.sheetSchemeOf;
check("the sheet's own, its type's, Applications, the Interface, dark", [S({ docTheme: "light", typeTheme: "dark", applications: "dark" }), S({ typeTheme: "light", applications: "dark" }), S({ applications: "light", iface: "dark" }), S({ iface: "light" }), S({})].join() === "light,light,light,light,dark");
const store = { "core.uiConfig": { colorScheme: { applications: "dark", interface: "dark" } }, "core.sheetThemes": { documents: {}, defaults: { Actor: { character: "light" } } }, "twod12.typeThemePicks": {} };
globalThis.game.settings.get = (s, k) => store[`${s}.${k}`]; globalThis.game.settings.set = async (s, k, v) => { store[`${s}.${k}`] = v; };
const win = (...c) => { const s = new Set(c); return { classList: { contains: x => s.has(x), add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), [Symbol.iterator]: () => s[Symbol.iterator]() } }; };
const app = { document: { documentName: "Actor", type: "character", uuid: "Actor.a", name: "Durgan" } };
check("another system's Light default does not count", TH.forceSheetTheme(win("theme-light"), app) === "dark");
let onSubmit = null, after = 0;
const form = { addEventListener: (_e, f) => { onSubmit = f; } }, sel = { dataset: {}, value: "light", closest: () => form, addEventListener: (_e, f) => { sel.pick = f; } };
TH.watchSheetConfig(app, { querySelector: () => sel }, () => { after++; });
check("Configure Sheet shows the choice made in 2d12 (none)", sel.value === "", sel.value);
sel.value = "light"; onSubmit(); await new Promise(r => setTimeout(r, 0));
check("a Save with nothing picked by hand keeps no theme (v0.1.6)", !store["twod12.typeThemePicks"]["Actor.character"] && after === 0, store["twod12.typeThemePicks"]);
sel.pick(); onSubmit(); await new Promise(r => setTimeout(r, 0));
check("its Save keeps Light for every character, and the open sheets follow", store["twod12.typeThemePicks"]["Actor.character"] === "light" && after === 1 && TH.forceSheetTheme(win("theme-dark"), app) === "light", store["twod12.typeThemePicks"]);
check("an NPC keeps the Applications scheme", TH.forceSheetTheme(win(), { document: { documentName: "Actor", type: "npc", uuid: "Actor.b" } }) === "dark");
store["core.sheetThemes"].documents["Actor.a"] = "dark";
check("the sheet's own theme wins over it", TH.forceSheetTheme(win(), app) === "dark");
const th = src("module/theme.mjs");
check("the watcher hears uiConfig and sheetThemes, saved on the client or for the user", /\(uiConfig\|sheetThemes\)/.test(th) && th.includes('"createSetting", "updateSetting"'));
const page = readdirSync(new URL("styles/", ROOT)).filter(f => f.endsWith(".css")).flatMap(f => [...src(`styles/${f}`).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/[^{},]*\.theme-(?:light|dark) +\.(?:twod12-actor|twod12-hud|twod12-hudcard|twod12-rollanim-layer|twod12-trig-feed|application)\b[^{},]*/g)].map(m => `${f}: ${m[0].trim()}`));
check("no color rule reads the page's scheme for a window or a bar of the system", !page.length, page);
console.log(bad ? `${bad} FAILED` : "all ok");
process.exitCode = bad ? 1 : 0;
