// Draws every window with the live modules and the live template; build.mjs reads the page's HTML and writes index.html. Needs build.mjs's server.
import { win, icons, art, esc } from "../../gallery/looks/rest/lib.mjs";
import { data, asItem, item, AC, CFG, enrichCard } from "../../gallery/looks/rest/cards.mjs";
const AS = await import("../../twod12/module/actionsheet.mjs"), FX = await import("../../twod12/module/fxsheet.mjs"), ACT = await import("../../twod12/module/actions.mjs"), C = await import("../../twod12/module/classsheet.mjs");
const { TWOD12 } = CFG, H = globalThis.Handlebars;
for (const [k, f] of Object.entries({ eq: (a, b) => a === b, or: (...a) => a.slice(0, -1).some(Boolean), gt: (a, b) => a > b, and: (...a) => a.slice(0, -1).every(Boolean), not: a => !a })) H.registerHelper(k, f);
H.registerHelper("selectOptions", () => ""); H.registerHelper("formInput", () => "");
const tpl = H.compile(await (await fetch("../../twod12/templates/item-sheet.hbs")).text());
const plain = v => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Set ? [...x] : x))), attr = v => esc(JSON.stringify(v)).replace(/'/g, "&#39;");
const W = (title, inner, w, h) => icons(art(win(title, "sheet twod12 item twod12-styled", inner, { w, h }))).replaceAll("../../../twod12/", "../../twod12/");
const box = (id, cap, html) => `<section class="mk-s" data-s="${id}"><h6 class="mk-cap">${esc(cap)}</h6>${html}</section>`;
const named = (n, type) => Object.values(data.names).find(d => d.name === n && d.type === type);

/* ---- the Class sheet */
const uuidsOf = s => [...new Set((s.levels ?? []).flatMap(l => (l.sections ?? []).flatMap(x => [...(x.items ?? []), ...(x.groups ?? []).flatMap(g => [...(g.grants ?? []), ...(g.items ?? [])])])))];
async function classWin(c, { edit = false, alt = "B", h = 820, magic, code = "", scroll } = {}) {
  const s = c.system, docs = new Map(); for (const u of uuidsOf(s)) docs.set(u, await fromUuid(u));
  const info = (d, u) => { if (!d) return { uuid: u, name: "(missing item)", missing: true }; const sy = d.system ?? {}, act = d.type === "action", f = act ? CFG.effectiveFrequency(sy) : "passive";
    return { uuid: u, name: d.name, cost: act ? (sy.versions ?? []).map(v => `${v.ap}${sy.reaction ? "R" : ""}`).join("/") + (sy.reaction ? "" : " AP") : "Passive", fq: f, fqWord: TWOD12.frequencies?.[f] ?? (act ? f : "Passive") }; };
  const m = C.classModel(s, { name: c.name, desc: "", edit, canEdit: true, level: 1, infos: Object.fromEntries([...docs].map(([u, d]) => [u, info(d, u)])), hookCards: [...docs.values()].filter(Boolean).map(d => ({ rules: d.system?.rules ?? [] })) });
  let html = C.classHtml(m); const slot = `<div data-draw="${edit ? "edit" : "read"}${alt}" data-magic="${attr(magic)}"></div>`;
  if (magic && alt === "A") html = html.replace("</dl>", `</dl>${slot}`); if (magic && alt === "B") html = html.replace('<h2 class="is-h">By Stage</h2>', `${slot}<h2 class="is-h">By Stage</h2>`);
  if (code) html = html.replace('<span class="is-act">', `<span class="is-act"><a class="cv-brace${code === "open" ? " on" : ""}" role="button" tabindex="0" aria-pressed="${code === "open"}" aria-label="Code">{ }</a>`);
  if (code === "open") html = html.slice(0, html.indexOf('<div class="is-pg">')) + `<div class="is-pg fr-tab">${codeDiv("class", c)}</div>`;
  return W(c.name, tpl({ item: c, system: s, bookSheet: html, bookDesc: false, bookEdit: edit }), 760, h);
}
const cls = n => data.cards.find(x => x.type === "class" && x.name === n), nameOf = u => data.names[u]?.name;
/** The class's `magic` as the live schema holds it, with the Spells it knows at level 1. */
function magicOf(c) {
  const g = c.system.magic ?? {}, l1 = c.system.levels?.[0]?.sections ?? [], sp = l1.find(s => s.kind === "magic"), gr = l1.find(s => s.kind === "groups"), on = !!(g.paths || g.schools || g.pathOnly);
  return { paths: g.paths ?? 0, schools: g.schools ?? 0, pathsFrom: g.pathsFrom ?? [], schoolsFrom: g.schoolsFrom ?? [], startPaths: g.startPaths ?? [], startSchools: g.startSchools ?? [], pathOnly: !!g.pathOnly, on, spells: sp?.pick ?? 0,
    ...(on && gr ? { gates: { names: gr.groups.map(x => x.name), n: gr.modes.map(x => x.groups).join(" or "), spells: gr.modes.map(x => x.pick || x.groups).join(" or ") } } : {}) };
}
const sorc = cls("Sorcerer: Fire Bloodline") ?? data.cards.find(x => x.type === "class" && /Sorcerer/.test(x.name)), witch = cls("Witch"), kin = cls("Kineticist"), pal = cls("Paladin");
const home = plain(witch); home.name = "Veil Warden"; home.system.flavor = "What crosses the Veil answers to you first."; home.system.magic = { paths: 2, schools: 1, pathsFrom: ["astral", "death", "veil"], schoolsFrom: ["abjuration", "enchantment", "thaumaturgy"], startPaths: ["veil"], startSchools: [], pathOnly: false };
{ const g = home.system.levels[0].sections.find(s => s.kind === "magic"); if (g) g.pick = 2; }
const LIST = [["sorcerer", sorc], ["witch", witch], ["kineticist", kin], ["homebrew", home], ["paladin", pal]];
const words = { sorcerer: "Sorcerer: Fire Bloodline", witch: "Witch", kineticist: "Kineticist", homebrew: "a homebrew class that limits the choice", paladin: "Paladin, no magic" };
const magic = {};
for (const alt of ["B", "A"]) { magic[alt] = [];
  for (const [k, c] of LIST) for (const edit of [false, true]) {
    if (k === "paladin" && !edit && alt === "A") continue;
    const h = k === "sorcerer" ? 820 : edit ? (alt === "B" ? (["kineticist", "paladin"].includes(k) ? 520 : 760) : ["kineticist", "paladin"].includes(k) ? 520 : 700) : 520;
    magic[alt].push(box(`magic-${alt}-${k}-${edit ? "edit" : "read"}`, `${words[k][0].toUpperCase()}${words[k].slice(1)}: ${edit ? "Edit" : "Read"}`, await classWin(c, { edit, alt, h, magic: magicOf(c) }))); }
  const on = globalThis.MK.M.apply(magicOf(pal), { mg: "kind", v: "both" });
  magic[alt].push(box(`magic-${alt}-paladin-on`, "Paladin: Edit, after a click on Paths and Schools", await classWin(pal, { edit: true, alt, h: alt === "B" ? 760 : 700, magic: on }))); }

/* ---- the code view */
/** One line of a level that has nothing is `{}`; `text`: another text typed over the stored one; `act`: what is done as it opens. */
function codeDiv(type, it, { edit = t => t, side = false, act = "", at = "", locked = false, width = 96 } = {}) {
  const stored = globalThis.MK.K.toCode(plain(it.system), type, width);
  return `<div data-view="${attr({ type, stored, side, locked })}" data-text="${esc(edit(stored))}"${act ? ` data-do="${act}"` : ""}${at ? ` data-at="${esc(at)}"` : ""}></div>`;
}
/** An `.sk` sheet (the live template's head and tabs) with { } beside its tabs; open: the code view in place of the tabs' content. */
function sheetWin(d, type, { w = 680, h = 680, open = true, ...o } = {}) {
  const it = asItem({ ...plain(d), id: d.name }); if (/^icons\/svg/.test(it.img)) it.img = "../../../twod12/icons/classic/attr/weapon.svg";   // Foundry's own icons aren't in the repository
  const tabs = tpl({ item: it, system: it.system, styled: true, headImg: it.img, fields: {}, frQ: ["action", "feature", "talent", "effect"].includes(type) });
  const el = document.createElement("div"); el.innerHTML = tabs; el.querySelectorAll("section.tab").forEach(x => x.remove());
  el.querySelector("nav.tabs").insertAdjacentHTML("beforeend", `<a class="fr-q cv-tab${open ? " on" : ""}" role="button" tabindex="0" aria-pressed="${open}" aria-label="Code">{ }</a>`);
  if (!open) el.querySelector('[data-tab-target="details"]').classList.add("active");
  el.querySelector(".twod12.sheet").insertAdjacentHTML("beforeend", open ? `<section class="tab active" data-tab="code"><div class="fr-tab">${codeDiv(type, it, o)}</div></section>` : `<section class="tab active" data-tab="details">${o.pane ?? ""}</section>`);
  return W(d.name, el.innerHTML, w, h);
}
const smite = item("Smite"), boss = item("Boss Punch"), act = d => ({ ...d, type: "action" });
const sys = plain(smite.system), names = Object.fromEntries(Object.entries(data.names).map(([u, d]) => [u, d.name]));
const detail = AS.actionTabHtml({ sys, v: 0, step: 0, show: {}, open: new Set(["card"]), stageOpen: -1, names, lines: {}, card: await AC.buildSoloCard(smite), rulesTab: FX.fxTabHtml({ host: "action", name: smite.name, rules: sys.rules ?? [], names: {}, items: {} }), ruleLabels: [], dmgText: l => (l ?? []).map(ACT.instanceText).filter(Boolean).join(" + "), calc: [], onActor: false, basicRatings: [], basicSuggest: "" });
const swap = (a, b) => t => { if (!t.includes(a)) throw new Error(`the text has no ${a}`); return t.replace(a, b); };
const code = {
  place: [box("code-place-action", "An Action: { } beside the tabs", sheetWin(smite, "action", { w: 900, h: 420, open: false, pane: detail })), box("code-place-class", "A class (and a Folk): { } beside Edit", await classWin(pal, { h: 420, code: "shut" }))],
  A: [
    box("code-A-open", "Smite, as it ships", sheetWin(smite, "action", { w: 900, h: 760 })),
    box("code-A-key", "Boss Punch: + Key", sheetWin(boss, "action", { w: 900, h: 760, act: "key" })),
    box("code-A-error", "Boss Punch: a key that isn't one, Save off", sheetWin(boss, "action", { w: 900, h: 760, edit: swap('"noOffhandBane"', '"noOfHandBane"') })),
    box("code-A-warning", "Boss Punch: a key that does nothing here, Save on", sheetWin(boss, "action", { w: 900, h: 760, edit: swap('  "noOffhandBane": true,', '  "noOffhandBane": true,\n  "engagedOk": true,') })),
    box("code-A-weapon", "A weapon: the Longsword", sheetWin(named("Longsword", "weapon"), "weapon")),
    box("code-A-feature", "A Feature: Combat Hallmark", sheetWin(named("Combat Hallmark", "feature"), "feature")),
    box("code-A-value", "Boss Punch: the values of a key", sheetWin(boss, "action", { w: 900, h: 760, act: "value", at: '"frequency": "' })),
    box("code-A-effect", "An Effect: Daunted", sheetWin(named("Daunted", "effect"), "effect")),
    box("code-A-class", "A class: the Kineticist", await classWin(kin, { h: 820, code: "open" }))
  ],
  B: [box("code-B-open", "Smite, as it ships", sheetWin(smite, "action", { w: 900, h: 760, side: true, width: 66 })), box("code-B-weapon", "A weapon: the Longsword", sheetWin(named("Longsword", "weapon"), "weapon", { side: true, width: 44 }))]
};
const row = l => `<div class="pg-row">${l.join("")}</div>`;
document.body.dataset.missing = [...(globalThis.MK_MISSING ?? [])].join(" ");
globalThis.PAGE = `<h2>1. Magic on the class sheet</h2>
<h3>B: its own part, after the glance (recommended)</h3><p class="pg-n">Each column answers one question: how many it starts with, what it always has, what the player chooses from. In Edit every Path and School is one click.</p>${row(magic.B)}
<h3>A: rows in the glance</h3><p class="pg-n">No new CSS. The names sit in rows of buttons.</p>${row(magic.A)}
<h2>2. { } on an item sheet</h2><h3>Where it sits</h3>${row(code.place)}
<h3>A: one text (recommended)</h3><p class="pg-n">Type in it: the check and the list of keys work here. The keys with no field are gold.</p>${row(code.A)}
<h3>B: the text and a list of keys</h3><p class="pg-n">A click on a key of the list goes to its line, or writes it.</p>${row(code.B)}`;
document.getElementById("page").innerHTML = PAGE;
document.body.dataset.ready = "1";
