// One actor sheet from the system's real template, modules and CSS (a copy of foundry/gallery/looks/sheet.mjs), Modern look, with one icon set in place:
//   sheet.html?set=today|a|b|c|d&theme=dark|light&who=aveline|orc&open=none
// The actors' data and their sheet model are the older mockups/sheets ones; what they lack is filled in below as pcsheet.mjs does it.
import { makeActor, sheetModel, esc } from "../sheets/model.mjs";
const q = new URLSearchParams(location.search), WHO = q.get("who") ?? "aveline", NPC = WHO !== "aveline";
const THEME = q.get("theme") === "light" ? "light" : "dark"; document.body.classList.add(`theme-${THEME}`);
const SET = q.get("set") ?? "today"; document.body.classList.add(`mk-${SET}`);
const MK = await import("./sets.mjs");
const state = q.get("state") === "zero" ? "zero" : "ap";
const { registerInline } = await import("../../twod12/module/inline.mjs");
registerInline();
const AC = await import("../../twod12/module/actioncard.mjs");
const SM = await import("../../twod12/module/sheetmodel.mjs");
const CFG = await import("../../twod12/module/config.mjs");
const DL = await import("../../twod12/module/dmglines.mjs"), CD = await import("../../twod12/module/ccdamage.mjs");
const { wash } = await import("../../twod12/module/util.mjs");
const { ICONS } = await import("../npc-hud-icons.mjs");
const { statSym } = await import("../../twod12/module/statsyms.mjs");
const sym = k => (SET === "today" ? statSym(k) : MK.svg(SET, k, `stat-sym sym-${k}`));
const icons = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (/\bautodia\b/.test(rest) ? `<i class="fa-x ${rest.trim()}" data-ic="${n}"${attrs}>&#9670;</i>` : ICONS[n] ? `<i class="fa-x ${rest.trim()}" data-ic="${n}"${attrs}><svg class="ic" viewBox="${ICONS[n][0]}" aria-hidden="true"><path d="${ICONS[n][1]}"/></svg></i>` : m));
const art = html => html.replace(/src="systems\/twod12\//g, 'src="../../twod12/').replace(/src="icons\/svg\/[^"]*"/g, 'src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"');
const data = await (await fetch("../sheets/actors.json")).json();
const tpl = Handlebars.compile(await (await fetch("../../twod12/templates/actor-sheet-pc.hbs")).text());
for (const [k, f] of Object.entries({ eq: (a, b) => a === b, or: (...a) => a.slice(0, -1).some(Boolean), gt: (a, b) => a > b, and: (...a) => a.slice(0, -1).every(Boolean), not: a => !a })) Handlebars.registerHelper(k, f);
Handlebars.registerHelper("formInput", () => "");
// The tabs' symbols: Foundry draws them with Font Awesome Pro, which is not in the repository; these are the stand-ins sheet-tabs/app.js drew
const IC = {
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
  swords: '<path d="M4 4l12 12M13.5 18.5l5-5M17.5 17.5L20 20M20 4L8 16M5.5 13.5l5 5M6.5 17.5L4 20"/>',
  wand: '<path d="M4 20L13.5 10.5M17.5 2.5l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2zM7 4.5v4M5 6.5h4M19 14.5v4M17 16.5h4"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7.5 3v3.5c0 2.5 4.5 4 4.5 5.5s-4.5 3-4.5 5.5V21M16.5 3v3.5c0 2.5-4.5 4-4.5 5.5s4.5 3 4.5 5.5V21"/>',
  pack: '<path d="M5 11a7 7 0 0 1 14 0v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 4.7V4.5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v.2M8.5 14.5h7V18h-7zM5 11.5h14"/>',
  layers: '<path d="M12 3l8.5 4.5L12 12 3.5 7.5zM3.5 12l8.5 4.5 8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
  list: '<path d="M4 6.5L5.5 8 8 5M11.5 6.5H20M4 12.5L5.5 14 8 11M11.5 12.5H20M4 18.5L5.5 20 8 17M11.5 18.5H20"/>',
  medal: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21.5l5-2.5 5 2.5-1.5-7.5M12 7v4"/>',
  fire: '<path d="M12 2.5c.5 3 4.5 4.5 4.5 8.5a4.5 4.5 0 0 1-9 0c0-1.8.9-3.1 1.8-4 .3 1.1 1 1.8 1.6 2C10.4 6.5 11 4 12 2.5zM4.5 21.5l15-4.5M4.5 17l15 4.5"/>',
  quill: '<path d="M20 4C13 4 8.5 8 8 15c6-.5 10.5-4.5 12-11zM13.5 10.5L4.5 20.5"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  gem: '<path d="M6.5 4h11l4 5L12 21 2.5 9zM2.5 9h19M9.5 4L8 9l4 12 4-12-1.5-5"/>'
};
const TAB_SVG = { star: "star", swords: "swords", "wand-sparkles": "wand", "hourglass-half": "hourglass", backpack: "pack", "layer-group": "layers", "list-check": "list", award: "medal", campfire: "fire", feather: "quill", wrench: "wrench", gem: "gem" };
const FA_KEY = { star: "favorites", swords: "actions", "wand-sparkles": "spells", "hourglass-half": "effects", backpack: "items", "layer-group": "build", "list-check": "skills", award: "mastery", campfire: "upkeep", feather: "notes", wrench: "builder", gem: "loot" };
const tabIcons = html => html.replace(/(<a class="tabbtn[^>]*>)<i class="fa-(?:solid|regular) fa-([a-z-]+)"[^>]*><\/i>/g, (m, a, n) => `${a}<i class="fa-regular mk-ti">${SET === "today" ? MK.todayTab(FA_KEY[n]) : MK.svg(SET, FA_KEY[n])}</i>`);
// pcsheet.mjs TAB_ICONS and tabs (v0.0.914), which the older model.mjs does not have
const TAB_ICONS = { actions: "fa-swords", spells: "fa-wand-sparkles", effects: "fa-hourglass-half", items: "fa-backpack", build: "fa-layer-group", skills: "fa-list-check", mastery: "fa-award", upkeep: "fa-campfire", notes: "fa-feather", builder: "fa-wrench", loot: "fa-gem" };
const TABS = NPC ? [["actions", "Actions"], ["effects", "Effects", 0], ["builder", "Builder"], ["loot", "Loot"], ["notes", "GM notes"]] : [["actions", "Actions"], ["spells", "Spells", 0], ["effects", "Effects", 0], ["items", "Inventory"], ["build", "Build", 0], ["skills", "Skills"], ["mastery", "Mastery"], ["upkeep", "Upkeep"], ["notes", "Notes"]];

function built(a, pc, st) {
  const ap = st.ap ?? 4, rap = st.rap ?? 1;
  pc.tabs = TABS.map(([k, l, n]) => ({ k, l, n: n || 0, icon: TAB_ICONS[k], open: k === "build", aria: l }));
  for (const sec of pc.sections) sec.wash = wash(sec.key);
  for (const sec of pc.sections) for (const r of sec.rows) {
    const it = r.item.system, hb = r.handBtns;
    r.bar = { ...SM.actionBar({ aps: it.versions.map(x => x.ap), reaction: !!it.reaction, frequency: r.frequency, escalation: r.escalation, dist: r.dist === "—" ? "" : r.dist, vs: r.vs, inCombat: pc.strip.inCombat, ap, rap }), weaponId: hb?.length === 1 ? hb[0].id : "", hands: hb?.length >= 2 ? hb : null };
    if ((st.usedSections ?? []).includes(sec.key)) { r.off = true; r.offWhy = "Used this round"; }
  }
  const vs = Object.fromEntries(pc.defs.vs.map((x, k) => [["body", "mind", "appeal", "instinct"][k], x.value]));
  pc.attrs.forEach(x => { x.vs = vs[x.key]; });
  pc.strip.esc.pips = Array.from({ length: 6 }, (_, k) => k < (Number(a.system.escalation) || 0));
  pc.strip.esc.hookList = [];
  pc.strip.esc.marks = SM.escMarks(Number(a.system.escalation) || 0, 6, [2, 4, 6]);
  const escN = Number(a.system.escalation) || 0;
  pc.strip.lists = SM.combatLists({ npc: NPC, elite: false, hookNames: [], used: {}, rungs: SM.escRungs(escN, st.rungs ?? {}, true, 6), bloodied: a.system.bloodied, strained: a.system.strained });
  for (const g of pc.basic) for (const r of g.rows) { const f = CFG.effectiveFrequency(r.item.system); r.fq = f === "round" ? "round" : "atwill"; r.cost = String(r.cost).replace(/\s*AP$/, ""); if (st.noAp && Number(r.cost) > 0) r.off = true; }   // pcsheet.mjs: off: !!why || !!r.noAp
  pc.mods.forEach((m, k) => { m.tile = m.label; m.key = ["weapon", "power", "signature"][k]; });
  for (const sec of pc.sections) if (["reaction", "granted", "apex"].includes(sec.key)) sec.rows.forEach(r => { r.showFq = true; });
  pc.head.senseWords = pc.strip.senses.map(x => x.label).join(", ");
  pc.head.round = `Round ${st.round ?? 1}`;
  pc.guardSym = sym("guard");
  pc.defs.main.forEach((d, k) => { d.sym = sym(["ad", "wd"][k]); });
  pc.move.forEach((m, k) => { m.sym = sym(["speed", "reach", "size", "steady"][k]); });
  // made-up data: one Resistance line, so the Damage row (hidden with no line) shows its three words and their symbols
  const rw = (pc.rwLines ?? []).length ? pc.rwLines : [{ kind: "resist", code: "Fi", subtype: "Fire", value: 2, temporary: false, source: { uuid: "mock", type: "actor", name: "Aveline" } }];
  try { pc.dmgHtml = DL.damageBlockHtml(DL.damageBlockModel(rw, { gm: true }), { line: true, syms: { Immunity: sym("immune"), Resistance: sym("resist"), Weakness: sym("weak") } }); } catch (e) { console.warn("Damage block", e); }
  return pc;
}
const win = (title, w, h, inner) => `<div class="mk-win" style="width:${w}px;height:${h}px"><div class="application sheet twod12 twod12-actor themed theme-${THEME}" style="width:${w}px;height:${h}px"><header class="window-header"><span class="window-title">${esc(title)}</span><span class="mk-x">&times;</span></header><section class="window-content">${inner}</section></div></div>`;
async function sheet(a, pc) {
  const host = new DOMParser().parseFromString("<body></body>", "text/html").body;
  host.innerHTML = art(tpl({ actor: a, system: a.system, pc, isGM: true, isGMUser: true, missingBasic: false, npcTags: { have: [], add: [] }, notesFields: {}, notesEnriched: {}, gear: [], startMastery: [] }));
  for (const t of host.querySelectorAll(".tab")) t.classList.toggle("active", t.dataset.tab === "actions");
  for (const b of host.querySelectorAll(".tabbtn")) b.classList.toggle("active", b.dataset.tabTarget === "actions");
  for (const row of host.querySelectorAll(".ar.open")) { const it = a.items.get(row.dataset.itemId); if (it) row.querySelector(".ar-card").innerHTML = await AC.buildActionCard(it, { actor: a, short: true }); }
  return icons(tabIcons(art(host.innerHTML)));
}
// actors.json is older than the rules engine in places: a rule with no list of terms gets an empty one, so the sheet still draws
for (const i of data.aveline.items) for (const r of i.system?.rules ?? []) if (!Array.isArray(r.when)) r.when = [];
const a = NPC ? makeActor(data[WHO], { system: { damage: { bodyLethal: 9, mindNonlethal: 3 } } })
  : makeActor({ ...data.aveline, name: "Aveline" }, { system: { escalation: 4, damage: { bodyLethal: 4, mindNonlethal: 2 } }, items: { Longsword: { wielded: true, hand: "main", grip: "two" } } });
const st = state === "ap"
  ? { inCombat: true, round: 2, ap: 3, strikes: 1, open: [q.get("open") ?? "Smite"], hooks: [], rungs: {}, dl: DL, cd: CD }
  : { inCombat: true, round: 2, ap: 0, rap: 1, strikes: 2, open: [], hooks: [], usedSections: ["round"], noAp: true, rungs: {}, dl: DL, cd: CD };
const out = document.getElementById("page");
try { out.insertAdjacentHTML("beforeend", win(a.name, 540, Number(q.get("h")) || 900, await sheet(a, built(a, sheetModel(a, st), st)))); } catch (e) { console.error(e); out.insertAdjacentHTML("beforeend", `<pre class="mk-err">${esc(e.stack ?? e)}</pre>`); }
await document.fonts.ready;
document.querySelectorAll(".ps2-combat .ps2-ls").forEach(l => SM.fitList(l)); document.querySelectorAll(".ps2-bxn[data-fit]").forEach(n => SM.fitName(n));
// the window is 40 px shorter than its content (the frame adds 40 px of empty page at the end), so the window's scrollbar shows and no row is cut
if (!q.get("h")) { const wc = document.querySelector(".window-content"), w = document.querySelector(".mk-win"), app = w.firstElementChild; w.style.height = app.style.height = "100px"; const h = wc.scrollHeight + 30 - 40; w.style.height = app.style.height = `${h}px`; }
document.body.dataset.ready = "1";
