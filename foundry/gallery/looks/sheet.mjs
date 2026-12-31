// One actor sheet from the system's real template, modules and CSS, in either look (shoot.mjs):  sheet.html?look=modern|classic&theme=dark|light&who=aveline|orc
// The actors' data and their sheet model are the older mockups/sheets ones; what they lack is filled in below as pcsheet.mjs does it.
import { makeActor, sheetModel, esc } from "../../mockups/sheets/model.mjs";
const q = new URLSearchParams(location.search), WHO = q.get("who") ?? "aveline", NPC = WHO !== "aveline";
const THEME = q.get("theme") === "light" ? "light" : "dark"; document.body.classList.add(`theme-${THEME}`);
document.documentElement.classList.toggle("look-classic", q.get("look") === "classic");
const state = q.get("state") === "zero" ? "zero" : "ap";
const { registerInline } = await import("../../twod12/module/inline.mjs");
registerInline();
const AC = await import("../../twod12/module/actioncard.mjs");
const SM = await import("../../twod12/module/sheetmodel.mjs");
const CFG = await import("../../twod12/module/config.mjs");
const HS = await import("../../twod12/module/healthshape.mjs"), HB = await import("../../twod12/module/healthboxes.mjs");
const DL = await import("../../twod12/module/dmglines.mjs"), CD = await import("../../twod12/module/ccdamage.mjs");
const { wash } = await import("../../twod12/module/util.mjs");
const { ICONS } = await import("../../mockups/npc-hud-icons.mjs");
const { statSym, tabSym } = await import("../../twod12/module/statsyms.mjs");
const sym = statSym;
const icons = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (/\bautodia\b/.test(rest) ? `<i class="fa-x ${rest.trim()}" data-ic="${n}"${attrs}>&#9670;</i>` : ICONS[n] ? `<i class="fa-x ${rest.trim()}" data-ic="${n}"${attrs}><svg class="ic" viewBox="${ICONS[n][0]}" aria-hidden="true"><path d="${ICONS[n][1]}"/></svg></i>` : m));
const art = html => html.replace(/src="systems\/twod12\//g, 'src="../../twod12/').replace(/src="icons\/svg\/[^"]*"/g, 'src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"');
const data = await (await fetch("../../mockups/sheets/actors.json")).json();
const tpl = Handlebars.compile(await (await fetch("../../twod12/templates/actor-sheet-pc.hbs")).text());
for (const [k, f] of Object.entries({ eq: (a, b) => a === b, or: (...a) => a.slice(0, -1).some(Boolean), gt: (a, b) => a > b, and: (...a) => a.slice(0, -1).every(Boolean), not: a => !a })) Handlebars.registerHelper(k, f);
Handlebars.registerHelper("formInput", () => "");
// pcsheet.mjs tabs (v0.0.955), which the older model.mjs does not have
const TABS = [["favorites", "Favorites"], ...(NPC ? [["actions", "Actions"], ["builder", "Builder"], ["loot", "Loot"], ["effects", "Effects", 0], ["notes", "GM notes"]] : [["actions", "Actions"], ["spells", "Spells", 0], ["items", "Inventory"], ["build", "Build", 0], ["skills", "Skills"], ["mastery", "Mastery"], ["upkeep", "Upkeep"], ["effects", "Effects", 0], ["notes", "Notes"]])];

function built(a, pc, st) {
  const ap = st.ap ?? 4, rap = st.rap ?? 1;
  pc.tabs = TABS.map(([k, l, n]) => ({ k, l, n: n || 0, sym: tabSym(k), open: k === "build", aria: l }));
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
  { // the trial of 2026-12-31: Health as the live code draws it (the older model has no Grit): a third of each in Grit, hits on both
    const s = a.system, vr = pc.health.bars.map(b => Number(b.max) || 0), b = HB.gritSplit(vr[0], vr[1]), box = { v: b.vigor, r: b.resolve, g: b.grit }, l = HB.leftOf(box, s.damage);
    if (vr.length === 2) { pc.health.shape = HS.healthHtml("sheet", { v: l.v, vm: b.vigor, g: l.g, gm: b.grit, r: l.r, rm: b.resolve }, { edit: true }); pc.health.toDown = l.all; }
  }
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
  return icons(art(host.innerHTML));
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
