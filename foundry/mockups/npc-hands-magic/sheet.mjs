// A MOCKUP. The NPC sheet from the system's real template, modules and CSS (the looks check's page, foundry/gallery/looks/sheet.mjs), with what
// this mockup proposes laid on it:
//   the Loot tab: Weapons and Armor with the PC Inventory's own rows and Where button (inventory.mjs inventoryHtml), then the loot rows (lootHtml);
//   the Builder tab: Paths and Schools; the stat block preview's line; the line on the sheet in play (option A or B).
// sheet.html?who=orc|priest&tab=loot|builder|actions&look=modern|classic&theme=dark|light
//   &off=1 (the Spear in the off hand)  &menu=Handaxe (that row's Where menu, open)  &mag=a|b (where Paths and Schools read)  &pv=1 (the preview)
import { makeActor, sheetModel, esc } from "../sheets/model.mjs";
const q = new URLSearchParams(location.search), WHO = q.get("who") === "priest" ? "priest" : "orc", TAB = q.get("tab") ?? "loot";
const THEME = q.get("theme") === "light" ? "light" : "dark"; document.body.classList.add(`theme-${THEME}`);
document.documentElement.classList.toggle("look-classic", q.get("look") === "classic");
const T = "../../twod12/";
const { registerInline } = await import(`${T}module/inline.mjs`);
registerInline();
const AC = await import(`${T}module/actioncard.mjs`);
const SM = await import(`${T}module/sheetmodel.mjs`);
const CFG = await import(`${T}module/config.mjs`);
const DL = await import(`${T}module/dmglines.mjs`), CD = await import(`${T}module/ccdamage.mjs`);
const INV = await import(`${T}module/inventory.mjs`), LO = await import(`${T}module/loadout.mjs`), PCS = await import(`${T}module/pcsheet.mjs`);
const { wash } = await import(`${T}module/util.mjs`);
const { ICONS } = await import("../npc-hud-icons.mjs");
const { statSym, tabSym } = await import(`${T}module/statsyms.mjs`);
const { TWOD12 } = CFG;
const icons = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (/\bautodia\b/.test(rest) ? `<i class="fa-x ${rest.trim()}" data-ic="${n}"${attrs}>&#9670;</i>` : ICONS[n] ? `<i class="fa-x ${rest.trim()}" data-ic="${n}"${attrs}><svg class="ic" viewBox="${ICONS[n][0]}" aria-hidden="true"><path d="${ICONS[n][1]}"/></svg></i>` : m));
const art = html => html.replace(/src="systems\/twod12\//g, `src="${T}`).replace(/src="icons\/svg\/[^"]*"/g, 'src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"');
const data = await (await fetch("actors.json")).json();
const tpl = Handlebars.compile(await (await fetch(`${T}templates/actor-sheet-pc.hbs`)).text());
for (const [k, f] of Object.entries({ eq: (a, b) => a === b, or: (...a) => a.slice(0, -1).some(Boolean), gt: (a, b) => a > b, and: (...a) => a.slice(0, -1).every(Boolean), not: a => !a })) Handlebars.registerHelper(k, f);
Handlebars.registerHelper("formInput", (f, o) => new Handlebars.SafeString(o?.hash?.enriched ?? ""));
const TABS = [["favorites", "Favorites"], ["actions", "Actions"], ["builder", "Builder"], ["loot", "Loot"], ["effects", "Effects", 0], ["notes", "GM notes"]];

/* ------------------------------------------------------------------ what the mockup adds ------------------------------------------------------------------ */
// The made-up data. The ranks: the Ash Priest's one spell, Censer Smoke, writes "Fire 1, Thaumaturgy 1" (book/cards/stage0/bestiary.json).
const RANKS = { priest: { paths: { fire: 1 }, schools: { thaumaturgy: 1 } }, orc: { paths: {}, schools: {} } }[WHO];
const GEAR = WHO === "orc" ? [{ id: "g-rations", name: "Rations", type: "gear", system: { quantity: 2, weight: 1, cost: 1, description: "Dried meat and hard bread." } }, { id: "g-key", name: "Iron key", type: "gear", system: { quantity: 1, weight: 0, cost: 0, description: "Opens the stockade gate." } }] : [];
const ranked = k => Object.entries(TWOD12[k]).filter(([key]) => (RANKS[k][key] ?? 0) > 0).map(([key, label]) => ({ key, label, rank: RANKS[k][key] }));
const hasMagic = () => ranked("paths").length + ranked("schools").length > 0;
/** One Path or School as it reads: "Fire 1". A Path has its color (tokens.css --ui-path-*) as a small square before its word, as a Frequency has. */
const sq = x => `<i class="mg-sq" style="--mg:var(--ui-path-${x.key})" aria-hidden="true"></i>`;
const word = (x, path) => `<span class="mg-w">${path ? sq(x) : ""}<b>${esc(x.label)}</b> ${x.rank}</span>`;
const words = () => [...ranked("paths").map(x => word(x, true)), ...ranked("schools").map(x => word(x, false))].join('<i class="mg-d">&middot;</i>');

/** The Loot tab. Weapons and Armor: the Inventory's rows as inventory.mjs writes them, the Mastery column (a PC's) giving its place to Give...;
 *  under a weapon held in the off hand, the Banes its Strikes take (loadout.mjs handBanes). Then Loot: the gear, as lootHtml writes it today. */
function lootTab(a) {
  const all = a.itemTypes.weapon, held = LO.weaponsInOrder ? LO.weaponsInOrder(all) : all;
  const inv = new DOMParser().parseFromString(`<body>${INV.inventoryHtml(a, { weapons: held })}</body>`, "text/html").body;
  const give = '<button type="button" class="inv-give" data-action="giveLoot">Give&hellip;</button>';
  for (const row of inv.querySelectorAll(".inv-row.w, .inv-row.a")) {
    row.classList.add("n"); row.querySelector(".inv-mst")?.remove(); row.insertAdjacentHTML("beforeend", give);
    const w = a.items.get(row.dataset.itemId), hb = w?.type === "weapon" ? LO.handBanes(all, w, false) : null;
    if (hb?.banes && !LO.oneHandedTwoHander(w)) row.insertAdjacentHTML("afterend", `<div class="inv-flagl">${hb.banes === 3 ? "Strung, the other hand full" : w.system.traits.has("light") ? "Off hand, Light" : "Off hand"}: <b>${hb.banes} ${hb.banes === 1 ? "Bane" : "Banes"}</b> on its Strikes.</div>`);
  }
  for (const d of inv.querySelectorAll(".inv-detail .inv-dl")) if (d.querySelector("b")?.textContent === "Mastery") d.remove();   // Mastery is a PC's
  const [ws, ar] = inv.querySelectorAll(".inv-sec");
  const band = (t, c) => `<div class="ps2-band inv-band w n"><b>${t}</b><span class="inv-c">${c}</span><span class="inv-c">Where</span><span class="inv-c"></span></div>`;
  ws.querySelector(".inv-band").outerHTML = band("Weapons", "Damage"); ar.querySelector(".inv-band").outerHTML = band("Armor", "Defense");
  const loot = new DOMParser().parseFromString(`<body>${INV.lootHtml({ system: a.system, itemTypes: { weapon: [], armor: [], gear: a.itemTypes.gear } })}</body>`, "text/html").body;
  return `<div class="inv inv-loot inv-npc">${loot.querySelector(".inv-top").outerHTML}${ws.outerHTML}${ar.outerHTML}${loot.querySelector(".inv-sec").outerHTML}</div>`;
}
/** The Builder's part: one line a kind, only what the creature has. A chip: the name, one rank less, the rank, one rank more, remove. Then one
 *  select that adds (as Tags has). */
function builderPart() {
  const chip = (x, path) => `<span class="nb-chip tag mg-chip">${path ? sq(x) : ""}<i>${esc(x.label)}</i><button type="button" class="mg-s" data-action="nbRankStep" data-d="-1" aria-label="${esc(x.label)}: one rank less"${x.rank <= 1 ? " disabled" : ""}>&minus;</button><b>${x.rank}</b><button type="button" class="mg-s" data-action="nbRankStep" data-d="1" aria-label="${esc(x.label)}: one rank more"${x.rank >= 6 ? " disabled" : ""}>+</button><button type="button" data-action="nbRankDel" aria-label="Remove ${esc(x.label)}">&times;</button></span>`;
  const line = (k, dt, one) => { const have = ranked(k), rest = Object.entries(TWOD12[k]).filter(([key]) => !have.some(x => x.key === key));
    return `<div><dt>${dt}</dt><dd class="chips">${have.map(x => chip(x, k === "paths")).join("")}${rest.length ? `<select class="mg-add" aria-label="Add a ${one}"><option value="" selected>Add a ${one}</option>${rest.map(([key, l]) => `<option value="${key}">${esc(l)}</option>`).join("")}</select>` : ""}</dd></div>`; };
  return `<h2 class="nb-h">Paths and Schools</h2><dl class="nb-rl ed mg-ed">${line("paths", "Paths", "Path")}${line("schools", "Schools", "School")}</dl>`;
}

/* ------------------------------------------------------------------ the sheet, as the looks check draws it ------------------------------------------------------------------ */
function built(a, pc, st) {
  const ap = st.ap ?? 4, rap = st.rap ?? 1;
  pc.tabs = TABS.map(([k, l, n]) => ({ k, l, n: n || 0, sym: tabSym(k), aria: l }));
  for (const sec of pc.sections) sec.wash = wash(sec.key);
  for (const sec of pc.sections) for (const r of sec.rows) {
    const it = r.item.system, hb = r.handBtns;
    r.bar = { ...SM.actionBar({ aps: it.versions.map(x => x.ap), reaction: !!it.reaction, frequency: r.frequency, escalation: r.escalation, dist: r.dist === "—" ? "" : r.dist, vs: r.vs, inCombat: pc.strip.inCombat, ap, rap }), weaponId: hb?.length === 1 ? hb[0].id : "", hands: hb?.length >= 2 ? hb : null };
  }
  const vs = Object.fromEntries(pc.defs.vs.map((x, k) => [["body", "mind", "appeal", "instinct"][k], x.value]));
  pc.attrs.forEach(x => { x.vs = vs[x.key]; });
  const escN = Number(a.system.escalation) || 0;
  pc.strip.esc.pips = Array.from({ length: 6 }, (_, k) => k < escN); pc.strip.esc.hookList = []; pc.strip.esc.marks = SM.escMarks(escN, 6, [2, 4, 6]);
  pc.strip.lists = SM.combatLists({ npc: true, elite: false, hookNames: [], used: {}, rungs: SM.escRungs(escN, {}, true, 6), bloodied: a.system.bloodied, strained: a.system.strained });
  for (const g of pc.basic) for (const r of g.rows) { const f = CFG.effectiveFrequency(r.item.system); r.fq = f === "round" ? "round" : "atwill"; r.cost = String(r.cost).replace(/\s*AP$/, ""); }
  pc.mods.forEach((m, k) => { m.tile = m.label; m.key = ["weapon", "power", "signature"][k]; });
  for (const sec of pc.sections) if (["reaction", "granted", "apex"].includes(sec.key)) sec.rows.forEach(r => { r.showFq = true; });
  pc.head.senseWords = pc.strip.senses.map(x => x.label).join(", ");
  pc.head.round = `Round ${st.round ?? 1}`;
  pc.guardSym = statSym("guard");
  pc.defs.main.forEach((d, k) => { d.sym = statSym(["ad", "wd"][k]); });
  pc.move.forEach((m, k) => { m.sym = statSym(["speed", "reach", "size", "steady"][k]); });
  try { pc.dmgHtml = DL.damageBlockHtml(DL.damageBlockModel(pc.rwLines ?? [], { gm: true }), { line: true, syms: { Immunity: statSym("immune"), Resistance: statSym("resist"), Weakness: statSym("weak") } }); } catch (e) { console.warn("Damage block", e); }
  return pc;
}
const win = (title, w, h, inner) => `<div class="mk-win" style="width:${w}px;height:${h}px"><div class="application sheet twod12 twod12-actor themed theme-${THEME}" style="width:${w}px;height:${h}px"><header class="window-header"><span class="window-title">${esc(title)}</span><span class="mk-x">&times;</span></header><section class="window-content">${inner}</section></div></div>`;
async function sheet(a, pc) {
  const host = new DOMParser().parseFromString("<body></body>", "text/html").body;
  const ck = a.system.commonKnowledge ?? "";
  host.innerHTML = art(tpl({ actor: a, system: a.system, pc, isGM: true, isGMUser: true, missingBasic: false, npcTags: { have: [], add: [] }, notesFields: {}, notesEnriched: { commonKnowledge: ck }, gear: [], startMastery: [] }));
  for (const t of host.querySelectorAll(".tab")) t.classList.toggle("active", t.dataset.tab === TAB);
  for (const b of host.querySelectorAll(".tabbtn")) b.classList.toggle("active", b.dataset.tabTarget === TAB);
  for (const row of host.querySelectorAll(".ar.open")) { const it = a.items.get(row.dataset.itemId); if (it) row.querySelector(".ar-card").innerHTML = await AC.buildActionCard(it, { actor: a, short: true }); }
  // the mockup's parts
  const actions = [...host.querySelectorAll(".nbr-form .nb-h")].find(h => h.textContent.trim().startsWith("Actions"));
  actions?.insertAdjacentHTML("beforebegin", builderPart());
  if (hasMagic()) {
    const line = `<div><dt>Paths, Schools</dt><dd class="mg-l">${words()}</dd></div>`, dts = [...host.querySelectorAll(".nbr-prev dl.nb-rl > div")];
    (dts.find(d => d.querySelector("dt")?.textContent === "Tags") ?? dts.find(d => d.querySelector("dt")?.textContent === "Common knowledge")?.previousElementSibling)?.insertAdjacentHTML("afterend", line);
    if (q.get("mag") === "a") host.querySelector(".ps2-stats .ps2-rw")?.insertAdjacentHTML("afterend", `<div class="ps2-l ps2-mg"><span class="ps2-rwk"><span class="k">Paths</span> ${ranked("paths").map(x => word(x, true)).join(" ") || '<span class="ps2-q">&mdash;</span>'}</span><span class="ps2-rwk"><span class="k">Schools</span> ${ranked("schools").map(x => word(x, false)).join(" ") || '<span class="ps2-q">&mdash;</span>'}</span></div>`);
    if (q.get("mag") === "b") host.querySelector('.tab[data-tab="actions"] > .ps2-links')?.insertAdjacentHTML("afterbegin", `<span class="ps2-mgt" aria-label="Paths and Schools">${words()}</span>`);
  }
  return icons(art(host.innerHTML));
}
const hands = q.get("off") ? { Handaxe: { wielded: true, hands: 1, hand: "main" }, Spear: { wielded: true, hands: 1, hand: "off" } } : { Handaxe: { wielded: true, hands: 1, hand: "main" } };
const d = data[WHO]; d.items.push(...GEAR);
const a = makeActor(d, { system: { ...RANKS, damage: WHO === "orc" ? { bodyLethal: 9, mindNonlethal: 3 } : { bodyLethal: 4 } }, items: WHO === "orc" ? hands : { Mace: { wielded: true, hands: 1, hand: "main" } } });
const st = { inCombat: true, round: 2, ap: 3, strikes: 1, open: [], hooks: [], rungs: {}, dl: DL, cd: CD };
const out = document.getElementById("page");
try {
  const pc = built(a, sheetModel(a, st), st);
  pc.builder = { ...(await PCS.npcBuilderTab(a, a.system.commonKnowledge ?? "")), pv: !!q.get("pv") };
  pc.lootHtml = lootTab(a);
  out.insertAdjacentHTML("beforeend", win(a.name, 540, Number(q.get("h")) || 900, await sheet(a, pc)));
} catch (e) { console.error(e); out.insertAdjacentHTML("beforeend", `<pre class="mk-err">${esc(e.stack ?? e)}</pre>`); }
await document.fonts.ready;
document.querySelectorAll(".ps2-combat .ps2-ls").forEach(l => SM.fitList(l)); document.querySelectorAll(".ps2-bxn[data-fit]").forEach(n => SM.fitName(n));
// the Where menu, open, as actor-sheets.mjs whereMenu builds and places it (a weapon in hand: the HUD hand tile's menu, pcsheet.mjs handMenuModel)
if (q.get("menu")) {
  const it = a.items.find(i => i.name === q.get("menu")), btn = document.querySelector(`.inv-r[data-item-id="${it?.id}"] .inv-where`), box = document.querySelector(".twod12.sheet.pcs");
  if (it && btn) {
    const ws = a.itemTypes.weapon, where = it.type === "weapon" ? LO.weaponWhere(it) : "", o = { inCombat: true, ap: 3 };
    const m = it.type === "armor" ? INV.armorMenuModel(it) : (where === "1h" || where === "2h") ? PCS.handMenuModel(ws, LO.handOf(ws, it.id), o) : INV.placeMenuModel(ws, it, o);
    const menu = document.createElement("div"); menu.className = "inv-menu"; menu.setAttribute("role", "menu"); menu.innerHTML = INV.whereMenuHtml(m);
    const r = btn.getBoundingClientRect(), b = box.getBoundingClientRect(); box.appendChild(menu);
    Object.assign(menu.style, { top: `${r.bottom - b.top + 2}px`, left: `${Math.max(4, Math.min(r.right - b.left - menu.offsetWidth, b.width - menu.offsetWidth - 4))}px` });
    btn.setAttribute("aria-expanded", "true"); btn.classList.add("on");
  }
}
if (!q.get("h")) { const wc = document.querySelector(".window-content"), w = document.querySelector(".mk-win"), app = w.firstElementChild; w.style.height = app.style.height = "100px"; const h = Math.max(wc.scrollHeight + 30 - 40, Number(q.get("min")) || 0); w.style.height = app.style.height = `${h}px`; }
document.body.dataset.ready = "1";
