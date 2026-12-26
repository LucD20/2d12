// Group 4: the item sheets and the 2d12 Settings window.
// - The Action and the weapon: templates/item-sheet.hbs itself (Handlebars), with the context item-sheet.mjs _prepareContext gives it, built here
//   from the compendium's data (foundry/gallery/data.json): the Action's Details tab is actionsheet.mjs actionTabHtml. Foundry's own helpers
//   (formInput, selectOptions) are stand-ins: the editor is a plain block and the Properties field a row of tags.
// - The Class: classsheet.mjs classModel / classHtml in the template's book-look branch. - Settings: settingswin.mjs buildRows / windowHtml.
import { surface, ready, win, esc } from "./lib.mjs";
import { data, asItem, item, AC, CFG, enrichCard } from "./cards.mjs";
const AS = await import("../../../twod12/module/actionsheet.mjs"), FX = await import("../../../twod12/module/fxsheet.mjs"), ACT = await import("../../../twod12/module/actions.mjs");
const C = await import("../../../twod12/module/classsheet.mjs"), W = await import("../../../twod12/module/settingswin.mjs"), PV = await import("../../../twod12/module/preview.mjs");
const { TWOD12 } = CFG;
const H = globalThis.Handlebars;
for (const [k, f] of Object.entries({ eq: (a, b) => a === b, or: (...a) => a.slice(0, -1).some(Boolean), gt: (a, b) => a > b, and: (...a) => a.slice(0, -1).every(Boolean), not: a => !a })) H.registerHelper(k, f);
H.registerHelper("selectOptions", (choices, o) => new H.SafeString(`${o.hash.blank !== undefined ? `<option value="">${esc(o.hash.blank)}</option>` : ""}${Object.entries(choices ?? {}).map(([k, l]) => `<option value="${esc(k)}"${String(o.hash.selected ?? "") === k ? " selected" : ""}>${esc(typeof l === "string" ? l : l?.label ?? k)}</option>`).join("")}`));
// Foundry's formInput: the description's editor and the Properties' tag field, as plain stand-ins
H.registerHelper("formInput", (field, o) => new H.SafeString(field?.kind === "tags"
  ? `<div class="mk-tags">${[...(o.hash.value ?? [])].map(k => `<span class="tag">${esc(TWOD12.traits[k] ?? k)} <a>&times;</a></span>`).join("")}<select><option></option></select></div>`
  : `<div class="editor prosemirror"><div class="editor-content">${o.hash.enriched ?? ""}</div></div>`));
const tpl = H.compile(await (await fetch("../../../twod12/templates/item-sheet.hbs")).text());
const base = it => ({ item: it, system: it.system, fields: { description: { kind: "html" }, traits: { kind: "tags" } }, styled: true, poolChoices: TWOD12.pools, dieChoices: TWOD12.dice, subtypeChoices: TWOD12.subtypes, freqChoices: TWOD12.frequencies, attrChoices: TWOD12.attributes });
const tab = (html, t) => { const d = document.createElement("div"); d.innerHTML = html; d.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x.dataset.tab === t)); d.querySelectorAll(".tabbtn").forEach(x => x.classList.toggle("active", x.dataset.tabTarget === t)); return d.innerHTML; };
const itemWin = (title, inner, w, h) => win(title, "sheet twod12 item twod12-styled", inner, { w, h });

// 1. an Action: Smite, its Details tab
try {
  const it = item("Smite"), sys = JSON.parse(JSON.stringify({ ...it.system, traits: [...it.system.traits] }));
  const names = Object.fromEntries(Object.entries(data.names).map(([u, d]) => [u, d.name]));
  const rulesTab = FX.fxTabHtml({ host: "action", name: it.name, rules: sys.rules ?? [], names: {}, items: {} });
  const actionTab = AS.actionTabHtml({ sys, v: 0, step: 0, show: {}, open: new Set(["card"]), stageOpen: -1, names, lines: {}, card: await AC.buildSoloCard(it), rulesTab, ruleLabels: [], dmgText: l => (l ?? []).map(ACT.instanceText).filter(Boolean).join(" + "), calc: [], onActor: false, basicRatings: [], basicSuggest: "" });
  const html = tpl({ ...base(it), isAction: true, frQ: true, actionTab, rawCard: "", enriched: await enrichCard(it.system.description ?? "", it) });
  surface("action", "Item sheet, an Action (Smite): the Details tab, the card open", itemWin("Smite", tab(html, "details"), 760, 760));
} catch (e) { console.error(e); surface("action", "the Action sheet did not draw", `<pre class="mk-err">${esc(e.stack)}</pre>`); }

// 2. a weapon: the Longsword, both tabs
try {
  const [uuid, d] = Object.entries(data.names).find(([, v]) => v.name === "Longsword" && v.type === "weapon");
  const it = asItem({ ...d, id: uuid, img: d.img ?? "icons/svg/sword.svg" }); it.img = "../../../twod12/icons/classic/attr/weapon.svg";
  const { weaponGroupOf } = await import("../../../twod12/module/mastery.mjs"), auto = weaponGroupOf({ name: it.name, system: { ...it.system, weaponGroup: "" } });
  const ctx = { ...base(it), isWeapon: true, rawCard: await PV.buildWeaponCard(it), enriched: "<p>A straight, double-edged blade with a grip long enough for both hands.</p>", weaponTiers: ["t1", "t2", "t3"].map((k, i) => ({ key: k, label: `Tier ${i + 1}`, d: it.system.damage[k] })),
    weaponGroupChoices: { "": `From its name${auto && TWOD12.weaponGroups[auto] ? ` (${TWOD12.weaponGroups[auto]})` : ": none"}`, ...TWOD12.weaponGroups }, actionsList: await Promise.all((it.system.actions ?? []).map(async (u, index) => ({ uuid: u, index, name: (await fromUuid(u))?.name ?? "(missing item)" }))) };
  const html = tpl({ headImg: ctx.item.img, ...ctx });
  surface("weapon", "Item sheet, a weapon (Longsword): Description, and Details", `<div class="mk-row">${itemWin("Longsword", tab(html, "description"), 480, 430)}${itemWin("Longsword", tab(html, "details"), 600, 720)}</div>`);
} catch (e) { console.error(e); surface("weapon", "the weapon sheet did not draw", `<pre class="mk-err">${esc(e.stack)}</pre>`); }

// 3. a Class in the book look: the Paladin, level 1, one card open
try {
  const c = data.cards.find(x => x.type === "class" && x.name === (new URLSearchParams(location.search).get("class") ?? "Paladin")), s = c.system;
  const us = [...new Set((s.levels ?? []).flatMap(l => (l.sections ?? []).flatMap(x => [...(x.items ?? []), ...(x.groups ?? []).flatMap(g => [...(g.grants ?? []), ...(g.items ?? [])])])))];
  const docs = new Map(); for (const u of us) docs.set(u, await fromUuid(u));
  const info = (d, u) => { if (!d) return { uuid: u, name: "(missing item)", missing: true }; const sy = d.system ?? {}, act = d.type === "action", f = act ? CFG.effectiveFrequency(sy) : "passive";
    return { uuid: u, name: d.name, cost: act ? (sy.versions ?? []).map(v => `${v.ap}${sy.reaction ? "R" : ""}`).join("/") + (sy.reaction ? "" : " AP") : "Passive", fq: f, fqWord: TWOD12.frequencies?.[f] ?? (act ? f : "Passive") }; };
  const infos = Object.fromEntries([...docs].map(([u, d]) => [u, info(d, u)])), open = us.find(u => docs.get(u)?.name === "Smite") ?? us[0];
  const m = C.classModel(s, { name: c.name, desc: s.description ?? "", canEdit: true, level: 1, open, infos, card: docs.get(open) ? await AC.buildSoloCard(docs.get(open)) : "", hookCards: [...docs.values()].filter(Boolean).map(d => ({ rules: d.system?.rules ?? [] })) });
  const html = tpl({ item: c, system: s, bookSheet: C.classHtml(m), bookDesc: false, bookEdit: false });
  surface("class", "Item sheet in the book look, a Class (Paladin): the plate, the glance, the levels' rail, level 1 with a card open", itemWin("Paladin", html, 760, 900));
} catch (e) { console.error(e); surface("class", "the Class sheet did not draw", `<pre class="mk-err">${esc(e.stack)}</pre>`); }

// 3b. v0.1.13: magic on the Class sheet (the Witch, Read and Edit; the Kineticist's Gates), and { }, an item as text (Gap Thrust, the Witch), typed and clicked by check-code.mjs
export const codes = {};
try {
  const { schemaOf } = await import("./fields.mjs"), cls = n => data.cards.find(x => x.type === "class" && x.name === n), plain = v => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Set ? [...x] : x)));
  const classWin = (n, o, h) => { const c = cls(n), html = tpl({ item: c, system: c.system, bookSheet: C.classHtml(C.classModel(c.system, { name: n, canEdit: true, level: 1, infos: {}, ...o })), bookDesc: false, bookEdit: false }); return itemWin(n, html, 760, h); };
  surface("class-magic", "The Class sheet's Magic part: the Witch, Read and Edit; the Kineticist, Read", ["Witch", "Witch", "Kineticist"].map((n, i) => classWin(n, { edit: i === 1, code: false }, i === 1 ? 760 : 520)).join(""));
  const it = item("Gap Thrust") ?? item("Smite"), html = tab(tpl({ ...base(it), isAction: true, frQ: true, codeTab: true, actionTab: "", rawCard: "", enriched: "" }), "code").replace(/cv-tab"/, 'cv-tab on"');
  surface("code", `{ }, an Action as text (${it.name})`, itemWin(it.name, html, 900, 640));
  surface("code-class", "{ }, a Class as text (Witch)", classWin("Witch", { code: true }, 640));
  const K = await import("../../../twod12/module/itemcode.mjs");
  for (const [s, doc, type] of [["code", it, "action"], ["code-class", cls("Witch"), "class"]]) {
    const sys = plain(doc.system), sheet = { element: document.querySelector(`[data-s="${s}"] .application`), isEditable: true, item: { type, name: doc.name, system: { schema: schemaOf(type) }, toObject: () => ({ system: plain(sys) }), update: async u => { sheet.saved = u; } } };
    codes[s] = sheet; await K.drawItemCode(sheet);
  }
  globalThis.CODES = codes;
} catch (e) { console.error(e); surface("code", "the { } view did not draw", `<pre class="mk-err">${esc(e.stack)}</pre>`); }

// 4. the 2d12 Settings window (the registrations are a sample of settings.mjs's, by their real names)
try {
  class ColorField { constructor(o) { this.initial = o.initial; } }
  const REG = {
    autoApplyDamage: { name: "Apply damage automatically", hint: "Off: each target waits for a click on Apply.", scope: "world", type: Boolean, default: false },
    enforceHands: { name: "Require a free hand", hint: "An Action that needs a hand asks for one that is free.", scope: "world", type: Boolean, default: true },
    hideEnemyDefenses: { name: "Hide enemy Defenses from players", hint: "The roll window shows no DC to a player.", scope: "world", type: Boolean, default: false },
    hideTargetDetails: { name: "Hide targets' damage details from players", hint: "Resistance and Weakness stay with the GM.", scope: "world", type: Boolean, default: false },
    rollDialogStats: { name: "Averages and Tier odds in the roll window", hint: "Who sees the odds under the result.", scope: "world", type: String, choices: { all: "Everyone", gm: "GM only", none: "Hidden" }, default: "all" },
    reactionTimerOn: { name: "Skip unanswered Reactions", hint: "A Reaction nobody answers is passed when the clock ends.", scope: "world", type: Boolean, default: false },
    refreshMenu: { name: "Update sheets from the compendium", label: "Update Sheets", hint: "Every sheet takes the compendium's cards again.", icon: "fa-solid fa-rotate", menu: true },
    look: { name: "Look", hint: "Modern or Classic, for this browser.", scope: "client", type: String, choices: { modern: "Modern", classic: "Classic" }, default: "modern" },
    hudHotbar: { name: "Macro hotbar inside the HUD", hint: "At the right end of the Action HUD. Reloads the page.", scope: "client", type: Boolean, default: true, requiresReload: true },
    timeBar: { name: "Time bar above the chat (GM)", hint: "The world's clock and its buttons.", scope: "client", type: Boolean, default: true },
    rxChime: { name: "Chime when you can react", hint: "At Foundry's Interface volume.", scope: "client", type: Boolean, default: true },
    group_hostile: { name: "Turn order color: Hostile (NPCs)", hint: "The plate's line in the combat strip.", scope: "client", type: new ColorField({ initial: "#d9534f" }), default: "#d9534f" },
    rollAnim: { name: "Roll animation", hint: "The dice tumble before the result.", scope: "client", type: Boolean, default: false },
    hudSkipDialog: { name: "Roll without the roll and damage windows", hint: "A click rolls at once.", scope: "client", type: Boolean, default: false },
    areaFx: { name: "Area animations", hint: "How much an area moves on the map.", scope: "client", type: String, choices: { normal: "Full", subtle: "Low", static: "Outlines only", off: "Off" }, default: "subtle" },
    floatText: { name: "Floating numbers over tokens", hint: "Damage and healing rise from the token.", scope: "client", type: Boolean, default: true },
    combatSfx: { name: "Hit and collision sounds", hint: "At Foundry's Interface volume.", scope: "client", type: Boolean, default: true }
  };
  const rows = W.buildRows(k => REG[k] ?? null), saved = Object.fromEntries(rows.filter(r => r.kind !== "menu").map(r => [r.key, r.def])); saved.autoApplyDamage = true;
  const cur = { ...saved, enforceHands: false };
  const draw = o => `<div class="sw">${W.windowHtml({ rows, gm: true, tab: "world", group: "", preset: "", filter: "", cur, saved, ...o }).html}</div>`;
  surface("settings", "2d12 Settings: the Table tab with one setting changed and not saved", win("2d12 Settings", "twod12 t12-setwin", draw({}), { w: 900, h: 620 }));
  surface("settings-me", "2d12 Settings: the Me tab, a preset's preview open", win("2d12 Settings", "twod12 t12-setwin", draw({ tab: "client", preset: "fast" }), { w: 900, h: 620 }));
} catch (e) { console.error(e); surface("settings", "the Settings window did not draw", `<pre class="mk-err">${esc(e.stack)}</pre>`); }
await ready();
