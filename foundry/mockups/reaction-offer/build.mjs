// Mockup: when a Reaction is offered (Lucas, 2026-12-25: "I want players to be able to toggle when a reaction should be offered. Like, if I move a
// creatuer around, Rebuke keeps triggering."). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/reaction-offer/build.mjs   ->  index.html (one file: the stylesheets, the fonts and the pictures are inside it), reaction-offer.css
// Live code: the HUD (hudview.mjs tokenBarHtml, rightHtml, lineHtml), the waiting Reaction's block (rxGroupHtml), Rebuke's card (actioncard.mjs
// buildActionCard over packs/_source/actions/rebuke.action.json), the ranks (npcnumbers.mjs NPC_RANKS), each Reaction's Trigger (packs/_source).
// What the mockup adds: the offer panel (offerPanelHtml below, with OFFER_CSS), the mark on a Reaction's line, the map's stand-in and the page.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
const deepClone = o => JSON.parse(JSON.stringify(o ?? null));
const inline = t => String(t ?? "").replace(/@\w+\[.*?\]\{([^}]*)\}/g, '<a class="twod12-inline">$1</a>');
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, DialogV2: {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => inline(t) } } }, sheets: {}, handlebars: {} }, utils: { deepClone, escapeHTML: s => String(s), setProperty() {}, getProperty: (o, k) => k.split(".").reduce((a, b) => a?.[b], o), debounce: f => f, mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => "id" }, abstract: {}, data: { fields: {} }, documents: {}, canvas: {} };
globalThis.CONFIG = { TextEditor: { enrichers: [] }, statusEffects: [], time: {}, Canvas: {} };
globalThis.game = { settings: { get: () => false, register() {} }, user: { isGM: true, id: "gm", targets: new Set(), getFlag: () => undefined }, users: [], combat: null, combats: [], items: [], actors: [], messages: { contents: [] }, packs: new Map(), i18n: { localize: k => k }, time: { worldTime: 0 }, socket: { emit() {} } };
globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { tokens: { placeables: [], controlled: [] }, scene: null };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "Token", "TokenDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;
const HV = await import(SYS + "module/hudview.mjs"), AC = await import(SYS + "module/actioncard.mjs");
const { FREQ_COLORS } = await import(SYS + "module/config.mjs");
const { NPC_RANKS } = await import(SYS + "module/npcnumbers.mjs");
const { picHtml } = await import(SYS + "module/tokenpic.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* Font Awesome is not in the repository: the older mockups' drawings stand in (npc-hud-icons.mjs). */
const missingIc = new Set();
const FA = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => { const d = ICONS[n];
  if (/\bautodia\b/.test(rest)) return `<i class="${rest.trim()} mk-fa"${attrs}>&#9670;</i>`;
  if (!d) { missingIc.add(n); return m; }
  return `<i class="${rest.trim()} mk-fa"${attrs}><svg class="ic" viewBox="${d[0]}" aria-hidden="true"><path d="${d[1]}"/></svg></i>`; });

/* ------------------------------------------------------------------ the real cards (packs/_source) */
const src = n => JSON.parse(fs.readFileSync(`${SYSP}packs/_source/actions/${n}.action.json`, "utf8"));
const CARD = Object.fromEntries(["rebuke", "shield-of-faith", "push-through", "heckle", "opportunity-attack", "snap-shot", "slip-away", "take-the-opening", "bulwark-of-faith", "stone-blood"].map(n => [n, src(n)]));
const npc = n => JSON.parse(fs.readFileSync(`${SYSP}packs/_source/npcs/${n}.npc.json`, "utf8"));
const NPCS = { orc: npc("orc-warrior"), ogre: npc("ogre-chieftain"), goblin: npc("goblin-sneak") };
const backhand = NPCS.ogre.items.find(i => i.name === "Backhand");
const costOf = c => `${c.system.versions?.[0]?.ap ?? 1}R`;
const trig = c => String(c.system.triggerText ?? "").replace(/\.$/, "");
if (!backhand || !trig(CARD.rebuke)) throw new Error("a card this mockup shows is missing from packs/_source");

/* ------------------------------------------------------------------ the creatures (the system's own art) */
const ART = { aveline: "pcs/aveline.png", durgan: "pcs/durgan.png", tobin: "pcs/tobin.png", sylwen: "pcs/sylwen.webp", ogre: "npcs/ogre-chieftain.png", goblin: "npcs/goblin-sneak.png", orc: "npcs/orc-warrior.png" };
const PIC = picHtml("X").replace('src="X"', 'src="data:," data-img="__K__"');   // each picture is in the page once (the script sets every src)
const RANKS = Object.entries(NPC_RANKS).map(([k, r]) => [k, r.label]);
const rk = k => NPC_RANKS[NPCS[k].system.role].label, rkKey = k => NPCS[k].system.role;
/** The enemies of the fight, as a player's panel lists them. hide: the token's name is not shown to this player (sitnames.mjs nameShown). */
const foes = (hideGoblins, hideAll = false) => [
  { id: "orc", num: 1, label: "Orc Warrior", img: "orc", rank: rkKey("orc"), rankLabel: rk("orc"), hide: hideAll },
  { id: "ogre", num: 2, label: "Ogre Chieftain", img: "ogre", rank: rkKey("ogre"), rankLabel: rk("ogre"), hide: hideAll },
  ...[1, 2, 3, 4].map(n => ({ id: `g${n}`, num: n + 2, label: `Goblin Sneak ${n}`, img: "goblin", rank: rkKey("goblin"), rankLabel: rk("goblin"), hide: hideGoblins || hideAll }))];
const party = [["aveline", "Aveline"], ["durgan", "Durgan"], ["tobin", "Tobin"], ["sylwen", "Sylwen"]].map(([id, label], n) => ({ id, num: n + 1, label, img: id, rank: "", rankLabel: "", hide: false }));

/* ------------------------------------------------------------------ THE PROPOSAL: the offer panel (pure; the page's script runs the same code) */
/**
 * What hudview.mjs would gain. cfg = { name, against (which creature of the Trigger counts), fight (a combat is on), ranks (false: the creatures
 * have no rank, an NPC's Reaction against PCs), rows: [{ id, num, label, img, rank, rankLabel, hide, why }], foot ("card": the way to the card) }.
 * st = { mode: "always" | "never" | "only", ranks: [key], cr: [id] }. The offer is saved on the Action, so it is one Reaction of one character.
 */
function offerShared(RANKS, PIC, esc) {
  /** Is the Reaction offered against this creature? One match is enough: its rank is on, or it was picked. */
  const offerOn = (st, row) => st.mode === "always" || (st.mode === "only" && (st.ranks.includes(row.rank) || st.cr.includes(row.id)));
  const who = r => (r.hide ? `creature ${r.num}` : r.label);
  /** The sentence that says what the choices add up to. */
  function offerWords(cfg, st) {
    if (st.mode === "always") return "Offered every time its Trigger happens.";
    if (st.mode === "never") return "Not offered until you change this.";
    const rs = cfg.ranks === false ? [] : RANKS.filter(([k]) => st.ranks.includes(k)).map(([, l]) => l);
    const cs = cfg.fight ? cfg.rows.filter(r => st.cr.includes(r.id) && !(st.ranks.includes(r.rank) && !r.hide)).map(who) : [];
    if (!rs.length && !cs.length) return "Nothing is chosen: it is not offered.";
    return `Offered against ${[rs.length ? `any ${rs.join(" or ")}` : "", cs.join(", ")].filter(Boolean).join(", or ")}.`;
  }
  /** The mark on the Reaction's line: nothing while it is Always. */
  function offerMark(cfg, st) {
    if (st.mode === "always") return "";
    if (st.mode === "never") return "Never";
    const rs = cfg.ranks === false ? [] : RANKS.filter(([k]) => st.ranks.includes(k)).map(([, l]) => l), n = cfg.fight ? st.cr.length : 0;
    if (!rs.length && !n) return "Never";
    if (rs.length && !n && rs.length < 3) return `Only ${rs.join(", ")}`;
    if (!rs.length) return `Only ${n} picked`;
    return "Limited";
  }
  function offerPanelHtml(cfg, st) {
    const mode = (k, l) => `<button type="button" class="hb-btn${st.mode === k ? "" : " q"}" data-rxo-mode="${k}" aria-pressed="${st.mode === k}">${l}</button>`;
    const chip = ([k, l]) => `<button type="button" class="hb-btn${st.ranks.includes(k) ? "" : " q"} rxo-chip" data-rxo-rank="${k}" aria-pressed="${st.ranks.includes(k)}"><i class="rxo-rk rk-${k}" aria-hidden="true"></i>${esc(l)}</button>`;
    const row = r => { const picked = st.cr.includes(r.id), byRank = !r.hide && st.ranks.includes(r.rank), sub = r.why || (r.hide ? "" : r.rankLabel);
      return `<button type="button" class="rxo-cr${picked || byRank ? " on" : ""}${byRank ? " rk" : ""}${sub ? " two" : ""}" data-rxo-cr="${esc(r.id)}" aria-pressed="${picked || byRank}" aria-label="${esc(r.hide ? `Creature ${r.num}` : r.label)}">`
        + `${PIC.replace("__K__", r.img)}<b class="n">${r.num}</b>${r.hide && !sub ? "" : `<span class="tx">${r.hide ? "" : `<span class="nm">${esc(r.label)}</span>`}${sub ? `<span class="why">${esc(sub)}${byRank ? ", by rank" : ""}</span>` : ""}</span>`}</button>`; };
    const only = st.mode !== "only" ? "" : `<p class="rxo-note"><b>Against</b> ${esc(cfg.against)}.</p>`
      + (cfg.ranks === false ? "" : `<div class="rxo-sec"><span class="rxo-k">Rank</span><div class="rxo-chips">${RANKS.map(chip).join("")}</div></div>`)
      + (cfg.fight ? `<div class="rxo-sec"><span class="rxo-k">This fight</span><span class="rxo-hint">Click a row or its token.</span><div class="rxo-crs${cfg.rows.every(r => r.hide && !r.why) ? " nonames" : ""}">${cfg.rows.map(row).join("")}</div></div>`
        : '<p class="rxo-note">Creatures are picked during a fight.</p>');
    const foot = cfg.foot === false ? "" : `<div class="rxo-foot">${cfg.foot === "card" ? '<button type="button" class="hb-btn q" data-rxo-card>Open card</button>' : ""}<span class="rxo-sp"></span><button type="button" class="hb-btn q" data-rxo-close>Close</button></div>`;
    return (cfg.head === false ? "" : `<div class="hm-h"><b>${esc(cfg.name)}</b><small>Reaction</small></div>`)
      + `<p class="rxo-q">When is it offered?</p><div class="rxo-modes" role="group" aria-label="When is it offered?">${mode("always", "Always")}${mode("never", "Never")}${mode("only", "Only against")}</div>`
      + only + `<p class="rxo-sum" aria-live="polite">${esc(offerWords(cfg, st))}</p>` + foot;
  }
  return { offerOn, offerWords, offerMark, offerPanelHtml };
}
const { offerMark, offerPanelHtml } = offerShared(RANKS, PIC, esc);

/* the panels of the page: what each shows, and where it starts */
const REB = { name: "Rebuke", against: "is the enemy that moves", fight: true, foot: "card" };
const CFG = {
  scene: { ...REB, rows: foes(true) },
  always: { ...REB, rows: foes(false) }, never: { ...REB, rows: foes(false) }, ranks: { ...REB, rows: foes(false) }, crs: { ...REB, rows: foes(false) },
  both: { ...REB, rows: foes(false) }, hidden: { ...REB, rows: foes(true, true) }, out: { ...REB, fight: false, rows: [] },
  sof: { name: "Shield of Faith", against: "is the creature you Judged, the one that Strikes your ally", fight: true, foot: "card", rows: foes(false) },
  npc: { name: "Backhand", against: "is the enemy that ends its turn beside the ogre", fight: true, ranks: false, foot: "card", rows: party },
  cardrow: { ...REB, head: false, foot: false, rows: foes(false) },
  extra: { ...REB, rows: foes(false).map(r => (r.id === "orc" ? { ...r, why: "Moves now" } : r)) },
  optc: { ...REB, rows: foes(false) }
};
const ST = {
  scene: { mode: "only", ranks: ["elite"], cr: ["g2"] },
  always: { mode: "always", ranks: [], cr: [] }, never: { mode: "never", ranks: [], cr: [] },
  ranks: { mode: "only", ranks: ["standard", "elite"], cr: [] }, crs: { mode: "only", ranks: [], cr: ["orc", "g3"] },
  both: { mode: "only", ranks: ["elite"], cr: ["orc"] }, hidden: { mode: "only", ranks: [], cr: ["orc", "g1"] }, out: { mode: "only", ranks: ["elite"], cr: [] },
  sof: { mode: "only", ranks: ["standard", "elite"], cr: [] }, npc: { mode: "only", ranks: [], cr: ["durgan"] },
  cardrow: { mode: "always", ranks: [], cr: [] }, extra: { mode: "always", ranks: [], cr: [] }, optc: { mode: "always", ranks: [], cr: [] }
};
/** A panel in the page. o.anchor: the selector (in its own HUD) it opens above; o.closes: Always and Never close it, as in the real thing. */
const panel = (id, o = {}) => `<div class="hud-hmenu rxo${o.cls ? ` ${o.cls}` : ""}" role="dialog" aria-label="${esc(CFG[id].name)}: when it is offered" data-cfg="${id}" data-mode="${ST[id].mode}"${o.anchor ? ` data-anchor="${esc(o.anchor)}"` : ""}${o.closes ? " data-closes" : ""}${o.hidden ? " hidden" : ""}>${offerPanelHtml(CFG[id], ST[id])}</div>`;
/** A panel alone (a state's picture): the HUD's root class gives it the HUD's styles. */
const solo = (id, cap) => fig(cap, `<div class="twod12-hud rxo-solo">${panel(id)}</div>`);
const fig = (cap, html, cls = "") => `<figure class="${cls}"><figcaption>${cap}</figcaption>${html}</figure>`;

const OFFER_CSS = `/* When a Reaction is offered (mockup reaction-offer): what hud.css would gain. Layout and --ui-* tokens only; both looks share it.
   The panel is a .hud-hmenu (the hands menu's frame and head), so it opens upward from the Reaction's line and both looks already paint its frame.
   Its buttons are .hb-btn (on) and .hb-btn.q (off), which both looks already paint. Rules: the head's own border-bottom, the foot's border-top;
   nothing between them draws a rule. */
.twod12-hud .hud-hmenu.rxo { width: 300px; max-width: min(300px, calc(100vw - 16px)); max-height: none; overflow: visible; color: var(--ui-ink); }
.twod12-hud .rxo .hm-h small { color: var(--ui-mute); }
.twod12-hud .rxo-q { margin: 0 0 5px; font: 700 13px/1.3 var(--ui-font-body); color: var(--ui-ink); }
.twod12-hud .rxo-modes { display: grid; grid-template-columns: 1fr 1fr 1.35fr; gap: 4px; }
.twod12-hud .rxo .hb-btn { min-height: 24px; padding: 3px 6px; font-size: 11.5px; }
.twod12-hud .rxo-note { margin: 7px 0 0; font: 400 12px/1.35 var(--ui-font-body); color: var(--ui-mute); }
.twod12-hud .rxo-note b { color: var(--ui-ink); font-weight: 600; }
.twod12-hud .rxo-sec { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; margin: 8px 0 0; }
.twod12-hud .rxo-k { font: 700 11px/1.3 var(--ui-font-body); color: var(--ui-ink); }
.twod12-hud .rxo-hint { font: 400 11px/1.3 var(--ui-font-body); color: var(--ui-mute); }
.twod12-hud .rxo-chips { flex: 1 0 100%; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
.twod12-hud .rxo .rxo-chip { display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 3px 2px; }
.twod12-hud .rxo-rk { flex: none; width: 7px; height: 7px; background: var(--ui-mute); }
.twod12-hud .rxo-rk.rk-minion { background: var(--ui-rk-minion); }
.twod12-hud .rxo-rk.rk-grunt { background: var(--ui-rk-grunt); }
.twod12-hud .rxo-rk.rk-standard { background: var(--ui-rk-standard); }
.twod12-hud .rxo-rk.rk-elite { background: var(--ui-rk-elite); }
.twod12-hud .rxo-crs { flex: 1 0 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 6px; }
.twod12-hud .rxo-crs.nonames { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.twod12-hud .rxo button.rxo-cr { display: flex; align-items: center; gap: 5px; box-sizing: border-box; width: 100%; height: 28px; min-height: 28px; padding: 2px 4px; border: 1px solid transparent; border-radius: var(--ui-radius-sm); background: transparent; color: var(--ui-ink); font: 600 11.5px/14px var(--ui-font-body); text-align: left; cursor: pointer; }
.twod12-hud .rxo button.rxo-cr img { flex: none; display: block; width: 20px; height: 20px; margin: 0; box-sizing: border-box; object-fit: cover; border: 1px solid var(--ui-btn-secondary-border); }
.twod12-hud .rxo button.rxo-cr .n { flex: none; min-width: 7px; font: 700 12px/15px var(--ui-font-body); color: var(--ui-gold); }
.twod12-hud .rxo button.rxo-cr .tx { display: flex; flex-direction: column; min-width: 0; }
.twod12-hud .rxo button.rxo-cr .nm, .twod12-hud .rxo button.rxo-cr .why { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.twod12-hud .rxo button.rxo-cr .why { font: 400 10.5px/12px var(--ui-font-body); color: var(--ui-mute); }
.twod12-hud .rxo button.rxo-cr:is(:hover, :focus-visible, .hover) { outline: 2px solid var(--ui-btn-primary-bg); outline-offset: -2px; background: var(--ui-hover); }
.twod12-hud .rxo button.rxo-cr.on { border-color: var(--ui-rule-gold); background: var(--ui-hover); }
.twod12-hud .rxo button.rxo-cr.on img { border-color: var(--ui-rule-gold); }
.twod12-hud .rxo button.rxo-cr.rk { cursor: default; }
.twod12-hud .rxo-sum { margin: 8px 0 0; font: 600 12px/1.35 var(--ui-font-body); color: var(--ui-ink); }
.twod12-hud .rxo-foot { display: flex; align-items: center; gap: 6px; margin: 8px 0 0; padding: 6px 0 0; border-top: 1px solid var(--ui-hairline); }
.twod12-hud .rxo-sp { flex: 1; }
/* the mark on a Reaction's line: a word, only while the offer is not Always. A button: a click opens the panel. */
.twod12-hud .hb-ln > button.rxo-mark { flex: none; margin: 0; padding: 0 4px; min-height: 0; height: 15px; border: 1px solid var(--ui-btn-secondary-border); border-radius: var(--ui-radius-sm); background: transparent; color: var(--ui-ink); font: 700 10px/13px var(--ui-font-body); white-space: nowrap; cursor: pointer; }
.twod12-hud .hb-ln > button.rxo-mark:is(:hover, :focus-visible) { border-color: var(--ui-rule-gold); }
.twod12-hud .hb-ln > button.rxo-mark.never { border-color: var(--ui-warn-border); background: var(--ui-warn-bg); color: var(--ui-warn-ink); }
.twod12-hud .hb-ln.rxo-open { background: var(--ui-hover); }
/* option B: the same choice as a row under the card the right-click opens */
.twod12-hudcard .twod12-hud { display: block; }
.twod12-hudcard .twod12-hud .hud-hmenu.rxo-strip { position: static; width: auto; max-width: none; min-width: 0; margin: 0; border-radius: 0; box-shadow: none; animation: none; }
/* Classic: paint only (look-classic.css). The frame and the .hb-btn buttons are painted there already. */
html.look-classic .twod12-hud.twod12-hud .rxo .hb-btn.q { background: transparent; box-shadow: none; color: var(--ui-ink); border-color: var(--ui-btn-secondary-border); }
html.look-classic .twod12-hud .rxo button.rxo-cr { border-radius: 1px; }
html.look-classic .twod12-hud .rxo button.rxo-cr.on { border-color: var(--cl-brz); background: var(--ui-hover); }
html.look-classic .twod12-hud .rxo button.rxo-cr img { border-color: var(--cl-brz); border-radius: 50%; }
html.look-classic .twod12-hud .hb-ln > button.rxo-mark { border-radius: 1px; }`;

/* ------------------------------------------------------------------ the HUD (live), with Aveline selected, her Reactions tab open */
const ln = (name, freq, c, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FREQ_COLORS[freq], dist: "", pools: "", sub: "", stamps: [{ ap: c.system.versions?.[0]?.ap ?? 1, label: costOf(c) }], ...o });
const rxLines = [ln("Rebuke", CARD.rebuke.system.frequency, CARD.rebuke), ln("Shield of Faith", CARD["shield-of-faith"].system.frequency, CARD["shield-of-faith"], { dist: `${CARD["shield-of-faith"].system.distance} sq.` }), ln("Push Through", CARD["push-through"].system.frequency, CARD["push-through"])];
const cols = HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: rxLines.filter(l => l.freq === k) })).filter(c => c.lines.length);
const defs = [{ key: "ad", word: "AD", label: "AD", value: 15, tip: "" }, { key: "wd", word: "WD", label: "WD", value: 12, tip: "" },
  ...[["body", "Body", "Bo", "+3"], ["mind", "Mind", "Mi", "0"], ["appeal", "Appeal", "Ap", "+2"], ["instinct", "Instinct", "In", "+1"]].map(([key, word, label, value]) => ({ word, label, value, hud: "attr", data: { key } }))];
const hudModel = right => ({ h3: true, basicGroups: [], npc: false, name: "Aveline", img: "IMG:aveline", sub: "Human Paladin 1", guard: 4,
  bars: [{ name: "Vigor", cls: "v", left: 17, max: 26, nl: 0 }, { name: "Resolve", cls: "r", left: 12, max: 18, nl: 0 }],
  surge: { value: 2, log: [] }, meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 2 }, conds: [], defs,
  tabs: HV.HUD_TABS_PC.filter(([k]) => k !== "spell").map(([k, label]) => ({ k, label })), tab: "rx", cols,
  right: { view: "sit", extras: [], tiles: [{ hand: "main", name: "Longsword", grip: "Main", group: "swords" }, { hand: "off", name: "Shield", grip: "Off" }], ...right } });
/** The mark, written into a Reaction's line (what lineHtml would do from the line's own field). marks: { lineId: [word, panel id] }. */
const withMarks = (h, marks) => Object.entries(marks).reduce((s, [id, [word, cfg]]) => {
  const re = new RegExp(`(<div class="hb-ln[^"]*" data-item-id="${id}"[^>]*><b>[^<]*</b>)`);
  if (!re.test(s)) throw new Error(`the HUD line ${id} was not found`);
  return s.replace(re, `$1<button type="button" class="rxo-mark${word === "Never" ? " never" : ""}" data-rxo-mark="${cfg ?? ""}"${word ? "" : " hidden"} aria-label="${esc(`Offered: ${word}. Change it`)}">${esc(word)}</button>`); }, h);
/** The HUD. o: { right (the side's model), marks, hint (the tab line's hint), waiting (a Reaction waits: what hud.mjs syncSide() sets), extra (the
 *  third button on the waiting Reaction's line), panels (HTML appended to the HUD's root, as the hands menu is) }. */
function hud(o = {}) {
  let h = HV.tokenBarHtml(hudModel(o.right ?? {}));
  if (o.marks) h = withMarks(h, o.marks);
  if (o.hint) { if (!h.includes("Right-click: Card")) throw new Error("the HUD's hint was not found"); h = h.replace("Right-click: Card", o.hint); }
  if (o.waiting) {
    if (!/class="h3-side/.test(h)) throw new Error("the HUD's side (.h3-side) was not found");
    h = h.replace(/class="h3-side([^"]*)"/, 'class="h3-side$1 has-sit has-any has-urg" data-rtab="sit"').replace(/class="((?:[^"]*\s)?h3-sit)((?:\s[^"]*)?)"/, 'class="$1$2 on urg"');
  }
  if (o.extra) { const re = /(data-k="rxPass">Pass<\/button>)/; if (!re.test(h)) throw new Error("the waiting Reaction's Pass button was not found"); h = h.replace(re, `$1<button type="button" class="hb-btn q" data-rxo-open="${o.extra}">Offer</button>`); }
  return FA(`<div class="twod12-hud floating is-bar"><div class="hud-players"></div><div class="hud-main">${h}</div><div class="hud-ask"></div><div class="hud-hot"></div>${o.panels ?? ""}</div>`);
}
/** A part of the HUD alone: the whole HUD is drawn and the frame shows the part (show: the selector the frame scrolls to). */
const crop = (html, show, w, h = 0) => `<div class="crop" data-show="${show}" style="width:${w}px${h ? `;height:${h}px` : ""}">${html}</div>`;

/* ------------------------------------------------------------------ Rebuke's card (live: actioncard.mjs over the pack's source) */
const itemOf = j => ({ ...j, id: j.name.toLowerCase(), uuid: "x", type: "action", getFlag: () => undefined, system: { ...j.system, traits: new Set(j.system.traits) } });
const aveline = { name: "Aveline", type: "pc", uuid: "a", items: [], itemTypes: { action: [], weapon: [], feature: [], talent: [] }, effects: [], system: { attributes: { body: 3, mind: 0, appeal: 2, instinct: 1 }, level: 1 }, getFlag: () => undefined, statuses: new Set() };
const rebukeCard = FA(await AC.buildActionCard(itemOf(CARD.rebuke), { actor: aveline, ranks: true }));
/** The card as hud.mjs showCardNow() pops it out of the HUD. under: what option B adds below it. */
const hudCard = (under = "", attrs = "") => `<div class="twod12-hudcard"${attrs}><button type="button" class="hc-x" aria-label="Close the card">&times;</button>${rebukeCard}${under}</div>`;

/* ------------------------------------------------------------------ the screen: a stand-in map, the HUD under it */
const tok = (key, name, x, y, o = {}) => `<${o.cr ? "button type=\"button\"" : "div"} class="mk-tok${o.big ? " big" : ""}${o.pc ? " pc" : ""}" style="left:${x}px;top:${y}px"${o.cr ? ` data-cr="${o.cr}" aria-label="${esc(o.hide ? `Creature ${o.num}` : name)}"` : ""}><img src="data:," data-img="${key}" alt="">${o.cr ? `<i class="ring" aria-hidden="true"></i><b class="pin" aria-hidden="true">${o.num}</b>` : ""}${o.hide ? "" : `<span>${esc(name)}</span>`}</${o.cr ? "button" : "div"}>`;
const scene = () => `<div class="scene" id="scene"><div class="scroll"><div class="screen">
<div class="mk-map">${tok("aveline", "Aveline", 700, 200, { pc: true })}${tok("durgan", "Durgan", 630, 340, { pc: true })}
${tok("orc", "Orc Warrior", 840, 200, { cr: "orc", num: 1 })}${tok("ogre", "Ogre Chieftain", 980, 60, { cr: "ogre", num: 2, big: true })}
${tok("goblin", "Goblin Sneak 1", 770, 60, { cr: "g1", num: 3, hide: true })}${tok("goblin", "Goblin Sneak 2", 840, 340, { cr: "g2", num: 4, hide: true })}${tok("goblin", "Goblin Sneak 3", 1050, 270, { cr: "g3", num: 5, hide: true })}${tok("goblin", "Goblin Sneak 4", 1120, 340, { cr: "g4", num: 6, hide: true })}</div>
${hud({ marks: { rebuke: [offerMark(CFG.scene, ST.scene), "scene"] }, hint: "Right-click: Offer", panels: panel("scene", { anchor: '.hb-ln[data-item-id="rebuke"]', closes: true }) + hudCard("", ' id="scene-card" hidden') })}
</div></div>
<p class="scene-res"><span id="scene-say" aria-live="polite"></span> <button type="button" id="scene-open">Open the panel</button></p></div>`;

/* ------------------------------------------------------------------ the table: which creature counts, for the real Reactions */
const AGAINST = [
  [CARD.rebuke, "The enemy that moves."],
  [CARD["snap-shot"], "The enemy that enters the square."],
  [CARD["opportunity-attack"], "The enemy that leaves the square, or stands up."],
  [CARD["slip-away"], "The enemy that ends its turn."],
  [CARD.heckle, "The enemy that uses the Action."],
  [CARD["shield-of-faith"], "The Judged creature that Strikes. The ally it protects does not count."],
  [CARD["bulwark-of-faith"], "The enemy that Strikes. The ally it protects does not count."],
  [CARD["stone-blood"], "The creature whose Action damages you."],
  [CARD["take-the-opening"], "The enemy that was hit. The ally who triggers it does not count (open question 1)."],
  [CARD["push-through"], "The creature whose Action gives the condition. A Zone or an Aura has no creature: a limited offer lets it through, Never stops it."]];
const againstTable = `<div class="tblwrap"><table class="tbl"><thead><tr><th>Reaction</th><th>Its Trigger (the card)</th><th>"Against" is</th></tr></thead><tbody>${AGAINST.map(([c, a]) => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(trig(c))}.</td><td>${esc(a)}</td></tr>`).join("")}</tbody></table></div>`;

/* ------------------------------------------------------------------ the styles */
const dataUri = f => { const ext = path.extname(f).slice(1), mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : null; };
const CSS_FILES = ["system", "theme", "tokens", "primitives", "cards-chat", "items-dialogs", "hud", "overlays", "look-classic-tokens", "look-classic"];
let missing = 0;
const cssOf = f => fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8").replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, q, rel) => { const u = dataUri(path.resolve(`${SYSP}styles`, rel.split(/[?#]/)[0])); if (!u) { missing++; return "url(\"data:,\")"; } return `url("${u}")`; });
const SYS_CSS = CSS_FILES.map(cssOf).join("\n");
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  *, *::before, *::after { box-sizing: border-box; }
  html { background: var(--ui-bg); }
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; line-height: 1.45; background: var(--ui-bg); color: var(--ui-ink); }
  .bar { position: sticky; top: 0; z-index: 50; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar > b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; width: auto; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1400px; margin: 0 auto; }
  main > h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; border: 0; color: var(--ui-ink); }
  main h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; border: 0; color: var(--ui-ink); }
  main h3 { font: 600 14px/1.3 "Source Sans 3", sans-serif; margin: 0 0 6px; color: var(--ui-ink); border: 0; }
  main p, main li { max-width: 780px; color: var(--ui-mute); margin: 0 0 10px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul, main ol { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  main > section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  .row { display: flex; flex-wrap: wrap; gap: 16px 26px; align-items: flex-start; margin: 10px 0 0; }
  .cmp { margin: 18px 0 0; }
  figure { margin: 0; max-width: 100%; } figcaption { font-size: 12.5px; color: var(--ui-mute); margin: 0 0 5px; max-width: 320px; }
  figure.wide figcaption { max-width: 560px; }
  .tblwrap { overflow-x: auto; max-width: 100%; }
  .tbl { border-collapse: collapse; font-size: 13px; max-width: 900px; } .tbl th, .tbl td { text-align: left; vertical-align: top; padding: 4px 12px 4px 0; border-bottom: 1px solid var(--ui-hairline); color: var(--ui-mute); }
  .tbl th { color: var(--ui-ink); font-weight: 600; } .tbl td b { color: var(--ui-ink); font-weight: 600; white-space: nowrap; } .tbl td { min-width: 150px; }
  i.mk-fa { display: inline-flex; width: 1.1em; height: 1em; align-items: center; justify-content: center; font-style: normal; }
  i.mk-fa svg { width: 1em; height: 1em; fill: currentColor; }
  /* the HUD laid in the page; a part alone is a frame over the whole HUD */
  .twod12-hud.floating { position: relative !important; left: auto !important; right: auto !important; bottom: auto !important; top: auto !important; transform: none !important; transition: none; width: 1240px; flex: none; }
  .crop { display: flex; align-items: flex-end; overflow: hidden; max-width: 100%; border: 1px solid var(--ui-border); background: var(--ui-bg); }
  .twod12-hud.rxo-solo { position: relative; display: block; width: 300px; max-width: 100%; }
  .twod12-hud.rxo-solo .hud-hmenu.rxo, .rxo-under .hud-hmenu.rxo { position: static; animation: none; }
  .twod12-hudcard { position: relative !important; z-index: 1; max-height: none; max-width: 100%; }
  .twod12-hud .twod12-hudcard { position: absolute !important; z-index: 6; }
  .scroll { overflow-x: auto; width: fit-content; max-width: 100%; border: 1px solid var(--ui-border); }
  .screen { position: relative; width: 1264px; height: 640px; }
  .mk-map { position: absolute; inset: 0; background-color: #4d5648; background-image: linear-gradient(rgba(0,0,0,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.22) 1px, transparent 1px); background-size: 70px 70px; }
  body.theme-light .mk-map { background-color: #8d9485; }
  .mk-tok { position: absolute; display: block; width: 70px; height: 70px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; box-shadow: none; cursor: default; overflow: visible; }
  .mk-tok.big { width: 140px; height: 140px; }
  .mk-tok img { display: block; width: 100%; height: 100%; margin: 0; border: 2px solid #1b1b1b; border-radius: 50%; object-fit: cover; }
  .mk-tok.pc img { border-color: #2d5f8a; }
  .mk-tok span { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); white-space: nowrap; font: 600 12px/1.3 "Source Sans 3", sans-serif; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; }
  .mk-tok .ring, .mk-tok .pin { display: none; }
  /* while the panel is open on "Only against": every enemy wears its number; the ones the Reaction is offered against wear the gold ring */
  .scene.picking .mk-tok[data-cr] { cursor: pointer; }
  .scene.picking .mk-tok[data-cr] .ring { display: block; position: absolute; inset: -6px; border: 2px dashed rgba(255,255,255,.55); border-radius: 50%; }
  .scene.picking .mk-tok[data-cr].on .ring { border: 3px solid #d9b04e; box-shadow: 0 0 0 5px rgba(217,176,78,.28); }
  .scene.picking .mk-tok[data-cr]:is(:hover, .hot, :focus-visible) .ring { border-color: #fff0b0; }
  .scene.picking .mk-tok[data-cr] .pin { display: block; position: absolute; right: -9px; top: -9px; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 10px; background: #1b1b1b; border: 1px solid #c9a24a; color: #f0d68a; font: 700 12px/18px "Source Sans 3", sans-serif; text-align: center; }
  .screen .twod12-hud.floating { position: absolute !important; left: 12px !important; bottom: 10px !important; }
  .scene-res { margin: 8px 0 0; padding: 8px 10px; max-width: 780px; border-left: 2px solid var(--ui-rule-gold); color: var(--ui-ink); font-size: 13px; }
  .scene-res button, .lk { margin: 0 0 0 4px; padding: 0; width: auto; min-height: 0; border: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); text-decoration: underline; cursor: pointer; }
  .rxo-under { width: 360px; max-width: 100%; }
  * { animation: none !important; }
  @media (max-width: 600px) { main { padding: 6px 10px 30px; } }
  /* ---- THE PROPOSAL ---- */
${OFFER_CSS}`;

/* ------------------------------------------------------------------ the page */
const section = (id, title, body) => `<section id="${id}"><h2>${title}</h2>${body}</section>`;
const rxWait = { name: "Rebuke", itemUuid: "x", msg: "m1", row: 0, cost: costOf(CARD.rebuke), lead: HV.rxLead(CARD.rebuke.system.triggerText, ""), srcName: "Orc Warrior", src: "t-orc" };
const BODY = `<h1>When a Reaction is offered</h1>
<p>A mockup: nothing is built. The HUD, Rebuke's card and the waiting Reaction are drawn by the system's own code. The panel and the mark are the proposal.</p>
<p><b>Right-click Rebuke's line.</b> A small panel opens above it with three choices: Always, Never, Only against. It is saved for that Reaction of that character. A Reaction that is not on Always wears a word on its line.</p>
${section("s1", "1. In a fight: Aveline limits Rebuke", `<p>Aveline fights an Orc Warrior, an Ogre Chieftain and four Goblin Sneaks. This player may not see the goblins' names: they are a picture and a number, and the token wears the same number. Click the panel, or click the tokens. Right-click the line to open the panel again.</p>
${scene()}
<ul><li><b>Always</b> and <b>Never</b> close the panel. "Rebuke: Never" is a right-click and a click. Back to Always is the same.</li>
<li><b>Only against</b> keeps it open. Ranks and creatures add up: one match is enough. The Ogre Chieftain is on because Elite is on. Creature 4 is on because it was picked.</li>
<li>A creature whose name is hidden shows its frame only when it was picked. A rank must not give its rank away.</li></ul>`)}
${section("s2", "2. The panel's states", `<p>Each panel below can be clicked.</p>
<div class="row">${solo("always", "Always. Today's behaviour, and where every Reaction starts.")}${solo("never", "Never. Its Trigger still happens. Nobody is asked.")}${solo("ranks", "Only against ranks. Several can be on. The creatures of the fight show who that is.")}</div>
<div class="row">${solo("crs", "Only against creatures. A click on a row, or on the token.")}${solo("both", "A rank and a creature together. One match is enough.")}${solo("hidden", "Every name hidden from this player: pictures and numbers, four in a row.")}</div>
<div class="row">${solo("out", "Out of a fight. Ranks only: there is nobody to pick.")}${solo("sof", "Shield of Faith. An ally is hit, but \"against\" is the creature that Strikes.")}${solo("npc", "The GM, on the Ogre Chieftain's Backhand. Player characters have no rank, so there are no rank buttons.")}</div>
<p>The four ranks are the ones in the system today (npcnumbers.mjs NPC_RANKS): Minion, Grunt, Standard, Elite. There is no Boss rank. The buttons are read from that list, so a new rank shows up without more work.</p>
<h3>Which creature "against" means</h3>
<p>The creature that sets the Reaction off. The panel says it in one line. For the real cards:</p>
${againstTable}`)}
${section("s3", "3. Afterwards: the mark on the line", `<p>Nothing is written while a Reaction is on Always. Never is a red word. A limit is a plain word. The word is a button: a click opens the panel.</p>
<div class="row">${fig("Aveline's Reactions tab: Rebuke on Never, Shield of Faith limited, Push Through on Always.", crop(hud({ marks: { rebuke: ["Never", ""], "shield-of-faith": ["Only Standard, Elite", ""] }, hint: "Right-click: Offer" }), ".hb-mid", 560), "wide")}</div>
<p>The character sheet's row can wear the same word after the Reaction's name. It is not drawn here.</p>`)}
${section("s4", "4. The way in: three options", `<p>All three open the same panel. They differ in what the right-click does.</p>
<div class="cmp"><h3>A. Right-click opens the panel (the first figure)</h3>
<p>The panel's last row has "Open card". The tab's hint reads "Right-click: Offer" on the Reactions tab. Never: 2 clicks. Always again: 2 clicks. The card is 1 click further away for Reactions than for other Actions.</p></div>
<div class="cmp"><h3>B. Right-click opens the card, as today. The card gets an Offer row</h3>
<div class="row">${fig("Rebuke's card as the HUD pops it out, with the row under it. Never is still 2 clicks.", `<div class="rxo-under">${hudCard(`<div class="twod12-hud">${panel("cardrow", { cls: "rxo-strip" })}</div>`)}</div>`)}</div>
<p>The right-click means the same on every tab. The cost: the choice sits under a tall card, and the card covers the map while the creatures are picked on it.</p></div>
<div class="cmp"><h3>C. Every Reaction's line shows its word, Always too</h3>
<div class="row">${fig("A left click on the word opens the panel. The right-click stays the card.", crop(hud({ marks: { rebuke: ["Always", "optc"], "shield-of-faith": ["Only Standard, Elite", ""], "push-through": ["Always", ""] }, panels: panel("optc", { anchor: '.hb-ln[data-item-id="rebuke"]', closes: true }) }), ".hb-mid", 560, 330), "wide")}</div>
<p>Nothing to learn, and no right-click. The cost: a word on every Reaction's line that says nothing most of the time.</p></div>`)}
${section("s5", "5. An extra, apart from what was asked: the waiting Reaction", `<p>The moment it annoys is when Rebuke waits in the Situational tab. A third button, Offer, opens the same panel there. The creature that triggered it is marked. A choice that leaves this creature out also answers Pass.</p>
<div class="row">${fig("Rebuke waits on the Orc Warrior's move. Offer was clicked.", crop(hud({ right: { rxs: [rxWait], view: "sit" }, waiting: true, extra: "extra", panels: panel("extra", { anchor: ".h3-side", closes: true }) }), ".h3-side", 330, 440))}</div>
<p>From the annoying moment: Offer, Never. 2 clicks, with no hunt for the line.</p>`)}
${section("s6", "6. My pick", `<p><b>A, with the mark as a button, and the Offer button of part 5.</b></p>
<ul><li>A is what was asked, and the panel opens at the mouse. It is small enough to leave the map free while tokens are clicked.</li>
<li>The mark as a button gives a way in that can be seen. A player who never learned the right-click still gets back to Always.</li>
<li>B costs the same clicks but puts a 300 px card over the map. C adds a word to every line for a setting most Reactions never change.</li></ul>
<p>The README has the answers on the end of a fight, the GM's NPCs, the log, late arrivals, Interrupts and the GM's own drag.</p>`)}`;

const JS = `(() => {
  const root = document.documentElement, look = { look: "modern", theme: "dark" };
  try { const q = new URLSearchParams(location.search); look.look = q.get("look") || look.look; look.theme = q.get("theme") || look.theme; } catch (e) {}
  const IMG = __IMG__, RANKS = __RANKS__, PIC = __PIC__, CFG = __CFG__, ST = __ST__;
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const { offerOn, offerWords, offerMark, offerPanelHtml } = (${offerShared.toString()})(RANKS, PIC, esc);
  const imgs = el => { for (const i of el.querySelectorAll("img[data-img]")) if (i.dataset.set !== i.dataset.img) { i.src = IMG[i.dataset.img]; i.dataset.set = i.dataset.img; } };
  const paint = () => {
    for (const el of [root, document.body]) { el.classList.toggle("theme-dark", look.theme === "dark"); el.classList.toggle("theme-light", look.theme === "light"); }
    root.classList.toggle("look-classic", look.look === "classic");
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(look[b.dataset.set] === b.dataset.v));
    place();
  };
  /* a panel opens upward from its anchor, kept inside its HUD (hud.mjs handMenu does the same for the hands menu) */
  const place = () => { for (const p of document.querySelectorAll(".rxo[data-anchor]:not([hidden]), .twod12-hud > .twod12-hudcard:not([hidden])")) {
    const hud = p.closest(".twod12-hud"), a = hud.querySelector(p.dataset.anchor || '.hb-ln[data-item-id="rebuke"]'); if (!a) continue;
    const r = a.getBoundingClientRect(), h = hud.getBoundingClientRect();
    p.style.bottom = Math.round(h.bottom - r.top + 4) + "px";
    p.style.left = Math.round(Math.max(0, Math.min(r.left - h.left, h.width - p.offsetWidth))) + "px";
  } };
  const scene = document.getElementById("scene"), sp = scene.querySelector(".rxo"), card = document.getElementById("scene-card"), say = document.getElementById("scene-say");
  const line = el => el.closest(".twod12-hud")?.querySelector('.hb-ln[data-item-id="rebuke"]');
  /* what follows a panel's state: its own HTML, the mark on its line, and in the scene the tokens and the line under it */
  const sync = p => {
    const id = p.dataset.cfg, cfg = CFG[id], st = ST[id];
    p.dataset.mode = st.mode; p.innerHTML = offerPanelHtml(cfg, st); imgs(p);
    const mark = p.closest(".twod12-hud")?.querySelector('[data-rxo-mark="' + id + '"]');
    if (mark) { const w = offerMark(cfg, st) || (id === "optc" ? "Always" : ""); mark.textContent = w; mark.hidden = !w; mark.classList.toggle("never", w === "Never"); mark.setAttribute("aria-label", "Offered: " + w + ". Change it"); }
    line(p)?.classList.toggle("rxo-open", !p.hidden && !!p.dataset.anchor && p.dataset.anchor.includes("hb-ln"));
    if (p === sp) {
      const picking = !p.hidden && st.mode === "only";
      scene.classList.toggle("picking", picking);
      for (const t of scene.querySelectorAll(".mk-tok[data-cr]")) { const r = cfg.rows.find(x => x.id === t.dataset.cr); t.classList.toggle("on", st.cr.includes(r.id) || (!r.hide && st.ranks.includes(r.rank))); t.setAttribute("aria-pressed", String(st.cr.includes(r.id))); }
      say.textContent = "Rebuke: " + offerWords(cfg, st) + (p.hidden ? " The panel is closed." : "");
      document.getElementById("scene-open").hidden = !p.hidden;
    }
    place();
  };
  const toggle = (list, v) => { const i = list.indexOf(v); if (i < 0) list.push(v); else list.splice(i, 1); };
  const open = p => { card.hidden = true; p.hidden = false; sync(p); };
  const pickCr = (p, id) => { const st = ST[p.dataset.cfg], r = CFG[p.dataset.cfg].rows.find(x => x.id === id); if (!r || (!r.hide && st.ranks.includes(r.rank))) return; toggle(st.cr, id); sync(p); };
  document.addEventListener("click", ev => {
    const s = ev.target.closest("[data-set]");
    if (s) { look[s.dataset.set] = s.dataset.v; return paint(); }
    if (ev.target.closest("#scene-open")) return open(sp);
    const mk = ev.target.closest("[data-rxo-mark], [data-rxo-open]");
    if (mk) { const p = mk.closest(".twod12-hud").querySelector(".rxo[data-anchor]"); if (p) { if (p.hidden) open(p); else { p.hidden = true; sync(p); } } return; }
    if (ev.target.closest(".hc-x") && card.contains(ev.target)) { card.hidden = true; return; }
    const t = ev.target.closest(".scene.picking .mk-tok[data-cr]");
    if (t) return pickCr(sp, t.dataset.cr);
    const p = ev.target.closest(".rxo"); if (!p) return;
    const st = ST[p.dataset.cfg], b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.rxoMode) { st.mode = b.dataset.rxoMode; if (st.mode !== "only" && "closes" in p.dataset) p.hidden = true; return sync(p); }
    if (b.dataset.rxoRank) { toggle(st.ranks, b.dataset.rxoRank); return sync(p); }
    if (b.dataset.rxoCr) return pickCr(p, b.dataset.rxoCr);
    if ("rxoClose" in b.dataset) { if (p.dataset.anchor) p.hidden = true; return sync(p); }
    if ("rxoCard" in b.dataset && p === sp) { p.hidden = true; sync(p); card.hidden = false; return place(); }
  });
  /* option A: the right-click on a Reaction's line (today hud.mjs onContext opens the card there) */
  scene.addEventListener("contextmenu", ev => { const l = ev.target.closest('.hb-ln[data-item-id="rebuke"]'); if (!l) return; ev.preventDefault(); if (sp.hidden) open(sp); else { sp.hidden = true; sync(sp); } });
  /* the token under the mouse outlines its row, and the row its token */
  const hot = (ev, on) => { const t = ev.target.closest?.(".scene .mk-tok[data-cr], .scene .rxo-cr"); if (!t) return; const id = t.dataset.cr ?? t.dataset.rxoCr;
    scene.querySelector('.rxo-cr[data-rxo-cr="' + id + '"]')?.classList.toggle("hover", on && t.classList.contains("mk-tok")); scene.querySelector('.mk-tok[data-cr="' + id + '"]')?.classList.toggle("hot", on); };
  document.addEventListener("mouseover", ev => hot(ev, true)); document.addEventListener("mouseout", ev => hot(ev, false));
  imgs(document);
  for (const c of document.querySelectorAll(".crop[data-show]")) { const el = c.querySelector(c.dataset.show); if (el) c.scrollLeft = Math.max(0, el.getBoundingClientRect().left - c.getBoundingClientRect().left + c.scrollLeft - 6); }
  { const sc = scene.querySelector(".scroll"), el = sc.querySelector(".hb-mid"); sc.scrollLeft = Math.max(0, el.getBoundingClientRect().left - sc.getBoundingClientRect().left - 6); }
  paint();
  for (const p of document.querySelectorAll(".rxo")) sync(p);
  window.addEventListener("resize", place);
  document.body.dataset.ready = "1";
})();`.replace("__IMG__", JSON.stringify(Object.fromEntries(Object.entries(ART).map(([k, f]) => [k, dataUri(`${SYSP}art/${f}`)])))).replace("__RANKS__", JSON.stringify(RANKS)).replace("__PIC__", JSON.stringify(PIC)).replace("__CFG__", JSON.stringify(CFG)).replace("__ST__", JSON.stringify(ST));
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: when a Reaction is offered</title>
<meta name="claude:search" content="Mockup for a tabletop RPG system on Foundry VTT: a small panel in the token HUD where a player chooses when a Reaction is offered (Always, Never, or only against chosen ranks or creatures picked on the map), the mark it leaves on the Reaction's line, and three ways to open it. A switch shows the Modern and Classic looks, dark and light.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${SYS_CSS}
</style>
<style>${PAGE_CSS}
</style>
</head>
<body class="theme-dark">
<div class="bar"><b>2d12 mockup</b>
<span class="seg" role="group" aria-label="Look"><button type="button" data-set="look" data-v="modern" aria-pressed="true">Modern</button><button type="button" data-set="look" data-v="classic" aria-pressed="false">Classic</button></span>
<span class="seg" role="group" aria-label="Theme"><button type="button" data-set="theme" data-v="dark" aria-pressed="true">Dark</button><button type="button" data-set="theme" data-v="light" aria-pressed="false">Light</button></span></div>
<main>
${BODY}
</main>
<script>${JS}</script>
</body>
</html>
`.replace(/src="IMG:([a-z]+)"/g, 'src="data:," data-img="$1"').replace(/src="systems\/twod12\/[^"]*"/g, 'src="data:,"');
if (/<link|src="(?!data:)|url\((?!["']?data:)/.test(html.replace(/<script>[\s\S]*<\/script>/, ""))) console.log("WARNING: the page still asks for a file outside itself");
if (/#[0-9a-f]{3,8}\b/i.test(OFFER_CSS)) console.log("WARNING: a hex color in the proposed CSS");
fs.writeFileSync(HERE + "index.html", html);
fs.writeFileSync(HERE + "reaction-offer.css", OFFER_CSS + "\n");
console.log(`wrote index.html ${Math.round(html.length / 1024)} KB, reaction-offer.css; urls not found: ${missing}; icons with no stand-in: ${[...missingIc].join(" ") || "none"}`);
