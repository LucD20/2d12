// v0.0.655 (the sheets pass, item 1; book, Chapter 6, Assess; rules-backlog.md, the Assess item, decisions 1 and 2 and the approved card):
// Assess, a Basic Action: a skill Check with Mind or Instinct against the creature's Assess DC (13; 16 for one marked rare; the NPC Builder's
// answers allow any number), with the skill on its Assess line (several: the user's best; none: a plain Mind or Instinct Check). Tier 2 learns one
// group, Tier 3 two: Hurts (its Resistances, Weaknesses and Immunities), Guard (its AD and WD), Weak spot (its lowest Attribute DC) and Danger (one
// Action or Reaction it hasn't used yet, its strongest: an Encounter Action first, then the highest AP cost). A group already known can't be picked
// again (Danger gives the next card). What is learned holds for every creature of the same name in the encounter and is told to the whole table
// (a card in the chat; the encounter keeps what is known: flags.twod12.assess.<name>). v0.0.775 (Lucas, 2026-12-14; book, Chapter 7 and 14): a fifth
// group, Last Gasp (its Last Gasp Reactions, or none). v0.0.977 (Lucas, 2026-12-24: "Build layout A"; foundry/mockups/assess/): one window for both
// picks; the roll's own card (chatcards.mjs, kind "assess") tells what was learned; a sixth group, Other: a question the GM answers in the card.
import { TWOD12, autoFeatureSys } from "./config.mjs";
import { esc } from "./util.mjs";

export const GROUPS = [
  { k: "hurts", l: "Hurts", sub: "Resistances, Weaknesses, Immunities" },
  { k: "guard", l: "Guard", sub: "Armor and Ward Defense" },
  { k: "weak", l: "Weak spot", sub: "lowest Attribute DC" },
  { k: "danger", l: "Danger", sub: "strongest unused Action" },
  { k: "gasp", l: "Last Gasp", sub: "its Last Gasp Reaction" },   // v0.0.775 (Lucas, 2026-12-14; book, Chapter 14)
  { k: "other", l: "Other", sub: "ask the GM a question" }   // v0.0.977 (Lucas): never known, so it can be picked on any Assess
];
const ROLL_ATTRS = ["mind", "instinct"];

/** Pure: the name every creature of its kind shares ("Orc Warrior 2" and "Orc Warrior (Elite)" are the Orc Warrior). */
export const kindName = n => String(n ?? "").replace(/\s*\([^()]*\)\s*$/, "").replace(/\s+\d+$/, "").trim();
/** Pure: the key the encounter keeps what is known under. */
export const kindKey = n => kindName(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "creature";

/**
 * Pure: the Check. user: { attributes, skills }; target: { assess: { skills, dc } }. The skill is the user's best among the target's (a tie: the first
 * listed); the Attribute the higher of Mind and Instinct (a tie: Mind), unless pref names one. Returns { attr, skill, pts, mod, dc, rare, label }.
 */
export function assessCheck(user, target, pref = "") {
  const at = user?.attributes ?? {}, pts = k => Math.max(0, Math.trunc(Number(user?.skills?.[k]) || 0));
  // v0.0.671 (book, Chapter 14: each skill its own DC): the skill with the best chance (points − its DC; a tie: the first listed)
  const list = assessSkills(target?.assess).filter(x => x.key in TWOD12.skills);
  const best = list.reduce((b, x) => (!b || pts(x.key) - x.dc > pts(b.key) - b.dc ? x : b), null), skill = best?.key ?? "";
  const attr = ROLL_ATTRS.includes(pref) ? pref : (Number(at.instinct) || 0) > (Number(at.mind) || 0) ? "instinct" : "mind";
  const dc = best ? best.dc : Math.max(1, Math.trunc(Number(target?.assess?.dc) || TWOD12.baseDC)), p = skill ? pts(skill) : 0;
  return { attr, skill, pts: p, mod: (Number(at[attr]) || 0) + p, dc, rare: dc === 16, label: `${skill ? `${TWOD12.skills[skill].label} ` : ""}${TWOD12.attributes[attr]} Check` };
}

/** Pure (v0.0.671): an Assess line's skills, each { key, dc } (a bare key: DC 13). */
export const assessSkills = a => [...(a?.skills ?? [])].map(x => (typeof x === "string" ? { key: x, dc: 13 } : { key: String(x?.key ?? ""), dc: Math.max(1, Math.trunc(Number(x?.dc) || 13)) })).filter(x => x.key);

/** Pure: the groups that can still be picked (Danger stays while a card is left to tell). known: { groups: [], danger: [names] }. */
export function openGroups(known = {}, dangerLeft = true) {
  const got = new Set(known.groups ?? []);
  return GROUPS.filter(g => (g.k === "danger" ? dangerLeft : !got.has(g.k)));
}

/**
 * Pure: Danger's next card. actions: [{ name, frequency, ap, reaction }] in the stat block's order; skip: names already used in front of the party or
 * already told. Its strongest: an Encounter Action first, then the highest AP cost (a tie: the stat block's order).
 */
export function dangerNext(actions = [], skip = []) {
  const no = new Set(skip.map(n => String(n).toLowerCase()));
  const left = actions.map((a, i) => ({ ...a, i })).filter(a => !no.has(String(a.name).toLowerCase()));
  left.sort((a, b) => (b.frequency === "encounter") - (a.frequency === "encounter") || (Number(b.ap) || 0) - (Number(a.ap) || 0) || a.i - b.i);
  return left[0] ?? null;
}

/** Pure: Hurts as a line ("Resist 5 Fire, Weak 2 Holy, Immune Cold"; "none"). mods: { resist: { sub: n }, weak, immune: [] }. */
export function hurtsText(mods = {}) {
  const N = k => TWOD12.subtypes?.[k] ?? k;
  const parts = [...Object.entries(mods.resist ?? {}).map(([k, n]) => `Resist ${n} ${N(k)}`), ...Object.entries(mods.weak ?? {}).map(([k, n]) => `Weak ${n} ${N(k)}`),
    ...(mods.immune ?? []).map(k => `Immune ${N(k)}`)];
  return parts.length ? parts.join(", ") : "no Resistance, Weakness or Immunity";
}

/** Pure: Weak spot: the lowest Attribute DC (a tie: the book's order). dcs: { body, mind, appeal, instinct }. */
export function weakSpot(dcs = {}) {
  const k = Object.keys(TWOD12.attributes).reduce((best, x) => ((Number(dcs[x]) || 0) < (Number(dcs[best]) || 0) ? x : best), "body");
  return { key: k, dc: Number(dcs[k]) || 0, text: `${TWOD12.attributes[k]} DC ${Number(dcs[k]) || 0}` };
}

/** Pure (v0.0.655, Assess; book, Chapter 14, Assess and Common knowledge): the stat block's two lines for the players' side ("Assess: Survival,
 *  DC 13"; "Common knowledge: ..." with its markup stripped). */
export function assessLines(s) {
  const sk = assessSkills(s?.assess).filter(x => TWOD12.skills[x.key]).map(x => `${TWOD12.skills[x.key].label} DC ${x.dc}`), dc = Number(s?.assess?.dc) || 13;
  const ck = String(s?.commonKnowledge ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return [`Assess: ${sk.length ? `${esc(sk.join(", "))}, with Mind or Instinct` : `Mind or Instinct, DC ${dc}${dc === 16 ? " (rare)" : ""}`}`, ...(ck ? [`Common knowledge: ${esc(ck)}`] : [])];
}

/* ------------------------------------------------------------------ runtime */

const F = "twod12";
const actionList = a => (a?.itemTypes?.action ?? []).filter(i => !i.getFlag?.(F, "basic")).map(i => ({ name: i.name, uuid: i.uuid, frequency: i.system?.frequency ?? "",
  ap: Math.max(0, ...[...(i.system?.versions ?? [])].map(v => Number(v.ap) || 0)), reaction: !!i.system?.reaction, auto: autoFeatureSys(i.system), lastGasp: [...(i.system?.traits ?? [])].includes("lastgasp") }));
/** Pure (v0.0.775): what the Last Gasp group tells, from the creature's Actions ([{ name, uuid, lastGasp }]): its Last Gasp Reactions and Features, linked, or none. */
export function lastGaspText(actions = []) {
  const list = actions.filter(a => a.lastGasp);
  return list.length ? list.map(a => (a.uuid ? `@UUID[${a.uuid}]{${esc(a.name)}}` : esc(a.name))).join(", ") : "none";
}
/** The Actions the creatures of this name have used in this encounter (the Encounter Log's lines). */
async function usedNames(combat, name) {
  try { const { logOf } = await import("./enclog.mjs"); return [...new Set(logOf(combat).filter(e => e.k === "act" && kindName(e.who?.name) === kindName(name)).map(e => e.d?.name).filter(Boolean))]; }
  catch (e) { return []; }
}
export function knownOf(combat, name) { return foundry.utils.deepClone(combat?.getFlag?.(F, "assess")?.[kindKey(name)] ?? { groups: [], danger: [] }); }

/** The Attribute DCs as the rolls see them (11 + the Attribute + any bonus to that Defense). */
async function attrDcs(t) {
  const { defenseBonus } = await import("./defense.mjs"), out = {};
  for (const k of Object.keys(TWOD12.attributes)) out[k] = TWOD12.vsBase + Math.trunc(Number(t.system?.attributes?.[k]) || 0) + (Number(defenseBonus(t, k, new Set())?.total) || 0);
  return out;
}

/** What one group tells, as text (with its links) for the card and the window. */
async function groupText(g, t, next) {
  if (g === "hurts") { const { dmgModsOf } = await import("./ccdamage.mjs"); return esc(hurtsText(dmgModsOf(t))); }
  if (g === "guard") return `AD ${Number(t.system?.armorDC) || 0}, WD ${Number(t.system?.wardDC) || 0}`;
  if (g === "weak") return esc(weakSpot(await attrDcs(t)).text);
  if (g === "gasp") return lastGaspText(actionList(t));
  return `@UUID[${next.uuid}]{${esc(next.name)}}, ${next.reaction ? `${next.ap}R Reaction` : next.auto ? `${next.ap}R Feature` : `${next.ap} AP`}${next.frequency === "encounter" ? " (Encounter)" : ""}`;
}

const plain = h => String(h ?? "").replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1");
/**
 * Pure (v0.0.977): the window's rows, one a group: { k, l, sub, on, known, tag }. st: { picks: [] }; known: { groups, danger, said: { group: text } };
 * dangerLeft: a card is left to tell. A known group can't be picked and shows what it said.
 */
export function assessRows(st, known = {}, dangerLeft = true) {
  const open = new Set(openGroups(known, dangerLeft).map(g => g.k)), told = known.danger ?? [];
  return GROUPS.map(g => ({ k: g.k, l: g.l, on: st.picks.includes(g.k), known: !open.has(g.k),
    tag: open.has(g.k) ? "" : g.k === "danger" ? "None left" : "Known",
    sub: g.k === "danger" ? (!dangerLeft ? told.map(n => esc(n)).join(", ") || "all used already" : told.length ? `the next after ${esc(told.at(-1))}` : g.sub) : open.has(g.k) ? g.sub : plain(known.said?.[g.k]) || g.sub }));
}
/** Pure: a click on a group: it comes off, or goes on in the place of the last one when the window is full. */
export const togglePick = (picks, k, n) => (picks.includes(k) ? picks.filter(x => x !== k) : [...picks.slice(0, Math.max(0, n - 1)), k]);
/** Pure: what is still missing before Learn ("" when nothing is). */
export const assessMissing = (st, n) => (st.picks.length < n ? `Pick ${n - st.picks.length} more.` : st.picks.includes("other") && !st.q.trim() ? "Write your question." : "");

/** Pure: the window's model (pickwindow.mjs). st: { picks, q }. */
export function assessModel(st, { name, img, tier, n, check, known, dangerLeft }) {
  const row = r => `<button type="button" class="pw-opt as-row${r.on ? " on" : ""}${r.known ? " as-known" : ""}" data-key="pick:group:${r.k}" data-row="group" data-k="${r.k}" aria-pressed="${r.on}"${r.known ? " disabled" : ""}><span class="as-mk${r.known ? "" : " as-box"}" aria-hidden="true">${r.on || (r.known && r.tag === "Known") ? '<i class="fa-solid fa-check"></i>' : ""}</span><span class="pw-otitle">${esc(r.l)}</span><span class="pw-osub">${r.sub}</span>${r.tag ? `<span class="pw-otag">${r.tag}</span>` : ""}</button>`;
  const ask = st.picks.includes("other") ? `<div class="as-ask"><input type="text" class="as-q" data-field="q" data-key="q" maxlength="300" value="${esc(st.q)}" placeholder="Your question" aria-label="Your question"></div>` : "", missing = assessMissing(st, n);
  return {
    name, sub: "Assess", img, icon: "fa-magnifying-glass",
    statsHtml: `<span class="as-tier t${tier}">Tier ${tier}</span><span>${esc(check.label)}<b>${Number(check.total) || 0}</b></span>${check.hide ? "" : `<span>vs DC<b>${Number(check.dc) || 13}</b></span>`}`,
    sections: [{ title: n === 2 ? "Learn two" : "Learn one", pill: `${st.picks.length} / ${n}`, done: st.picks.length === n, html: `<div class="pw-choices as-list">${assessRows(st, known, dangerLeft).map(row).join("")}${ask}</div>` }],
    complete: !missing, message: missing || (ask ? "The GM answers in the chat." : ""), confirm: "Learn", cancel: "Skip"
  };
}

/** The window: the groups picked and Other's question, or null (Skip). */
async function askGroups(o) {
  const { pickWith } = await import("./pickwindow.mjs"), st = { picks: [], q: "" };
  let focusQ = false;
  return pickWith({
    title: "Assess", width: 460, model: () => assessModel(st, o),
    pick: (row, k) => { const had = st.picks.includes("other"); st.picks = togglePick(st.picks, k, o.n); focusQ = !had && st.picks.includes("other"); },
    input: (f, v) => { if (f === "q") st.q = String(v ?? ""); },
    live: (f, v, el) => {   // typing never redraws the window: only Learn and the foot's words follow
      const m = assessModel(st, o), b = el?.querySelector?.("[data-confirm]"), t = el?.querySelector?.(".cw-msg");
      if (b) b.disabled = !m.complete;
      if (t) t.textContent = m.message;
      if (!f && focusQ) { focusQ = false; el?.querySelector?.(".as-q")?.focus(); }
    },
    result: () => ({ picks: [...st.picks], q: st.q.trim() })
  });
}

/** Write what the card tells (its model: flags.twod12.cc.assess), for the whole table. */
async function tellCard(msg, part) {
  const cc = msg?.getFlag?.(F, "cc"); if (!cc?.assess) return;
  const next = { ...cc, assess: { ...cc.assess, ...part } }, { cardContent, viewOf } = await import("./chatcards.mjs");
  await msg.update({ content: cardContent(next, viewOf({ author: true })), "flags.twod12.cc": next });
}

/** After the roll (actions.mjs): on a Tier 2 or 3 the user picks the groups, the roll's card tells the whole table and the encounter keeps them. */
export async function assessAfterRoll(actor, targetActor, tier, check, msg = null) {
  if (!targetActor || tier < 2) return;
  await (await import("./rollanim.mjs")).whenRevealed(msg?.id);   // the window would give the Tier away before the dice stop
  const name = kindName(targetActor.name), combat = game.combat ?? null;
  const known = knownOf(combat, name), used = await usedNames(combat, name), next = dangerNext(actionList(targetActor), [...used, ...known.danger]);
  // Other is always there to pick, once per Assess
  const n = Math.min(tier >= 3 ? 2 : 1, openGroups(known, !!next).length);
  for (const g of known.groups) if (!known.said?.[g]) (known.said ??= {})[g] = await groupText(g, targetActor);   // learned before v0.0.977
  const got = await askGroups({ name, img: targetActor.img, tier: Math.min(3, tier), n, check, known, dangerLeft: !!next });
  const items = [];
  for (const { k, l } of GROUPS.filter(g => got?.picks?.includes(g.k))) {
    if (k === "other") { items.push({ k, l, q: got.q }); continue; }
    const text = await groupText(k, targetActor, next);
    let html = text;
    try { html = await foundry.applications.ux.TextEditor.implementation.enrichHTML(text); } catch (e) { html = plain(text); }
    items.push({ k, l, html });
    if (k === "danger") known.danger.push(next.name);
    else { known.groups = [...new Set([...known.groups, k])]; known.said = { ...known.said, [k]: plain(text) }; }
  }
  await tellCard(msg, { items });
  // the encounter keeps what is known (a player asks the GM to write it)
  if (combat && items.some(i => i.k !== "other")) {
    if (combat.isOwner) await combat.setFlag(F, `assess.${kindKey(name)}`, known);
    else if (game.users?.activeGM) game.socket.emit("system.twod12", { type: "assessKnown", combatId: combat.id, key: kindKey(name), known });
  }
}

/** v0.0.977: the GM's answer to Other, in the card. aloud: said at the table, so nothing is written. */
export async function answerAssess(msg, text, aloud = false) {
  const items = msg?.getFlag?.(F, "cc")?.assess?.items, a = String(text ?? "").trim();
  if (!game.user?.isGM || !items || (!a && !aloud)) return false;
  await tellCard(msg, { items: items.map(i => (i.k === "other" ? { ...i, ...(aloud ? { aloud: true } : { a }) } : i)) });
  return true;
}

/** renderChatMessageHTML (after twod12.mjs ccRender): the GM's field answers on Enter and with its buttons. */
export function bindAssessCard(msg, html) {
  const el = html instanceof HTMLElement ? html : html?.[0], box = el?.querySelector?.(".cc-assess .as-gm");
  if (!box) return;
  const field = box.querySelector(".as-q"), send = aloud => answerAssess(msg, field.value, aloud).then(ok => { if (!ok) field.focus(); });
  field.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); send(false); } });
  box.querySelector("[data-as-answer]").addEventListener("click", () => send(false));
  box.querySelector("[data-as-aloud]").addEventListener("click", () => send(true));
}

export function registerAssessSocket() {
  Hooks.once("ready", async () => {
    try {
      const { registerSocketHandler } = await import("./socket.mjs");
      registerSocketHandler("assessKnown", async data => {
        const c = game.combats?.get(data.combatId); if (c) await c.setFlag(F, `assess.${data.key}`, data.known);
      }, { gmOnly: true });
    } catch (e) { console.warn("twod12 | Assess socket", e); }
  });
}
