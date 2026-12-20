// v0.0.655 (the sheets pass, item 1; book, Chapter 6, Assess; rules-backlog.md, the Assess item, decisions 1 and 2 and the approved card):
// Assess, a Basic Action: a skill Check with Mind or Instinct against the creature's Assess DC (13; 16 for one marked rare; the NPC Builder's
// answers allow any number), with the skill on its Assess line (several: the user's best; none: a plain Mind or Instinct Check). Tier 2 learns one
// group, Tier 3 two: Hurts (its Resistances, Weaknesses and Immunities), Guard (its AD and WD), Weak spot (its lowest Attribute DC) and Danger (one
// Action or Reaction it hasn't used yet, its strongest: an Encounter Action first, then the highest AP cost). A group already known can't be picked
// again (Danger gives the next card). What is learned holds for every creature of the same name in the encounter and is told to the whole table
// (a card in the chat; the encounter keeps what is known: flags.twod12.assess.<name>). v0.0.775 (Lucas, 2026-12-14; book, Chapter 7 and 14): a fifth
// group, Last Gasp (its Last Gasp Reactions, or none).
import { TWOD12, autoFeatureSys } from "./config.mjs";
import { esc } from "./util.mjs";

export const GROUPS = [
  { k: "hurts", l: "Hurts", sub: "its Resistances, Weaknesses and Immunities" },
  { k: "guard", l: "Guard", sub: "its Armor Defense and Ward Defense" },
  { k: "weak", l: "Weak spot", sub: "its lowest Attribute DC" },
  { k: "danger", l: "Danger", sub: "its strongest Action or Reaction it hasn't used yet" },
  { k: "gasp", l: "Last Gasp", sub: "its Reaction to its own fall, or that it has none" }   // v0.0.775 (Lucas, 2026-12-14; book, Chapter 14)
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
/** Pure (v0.0.775): the Last Gasp group's line from the creature's Actions ([{ name, uuid, lastGasp }]): its Last Gasp Reactions and Features, linked, or none. */
export function lastGaspText(actions = []) {
  const list = actions.filter(a => a.lastGasp);
  return `<b>Last Gasp:</b> ${list.length ? list.map(a => (a.uuid ? `@UUID[${a.uuid}]{${esc(a.name)}}` : esc(a.name))).join(", ") : "none"}.`;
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

/** What one group tells, as text for the card (HTML). */
async function groupText(g, t, known, used) {
  if (g === "hurts") { const { dmgModsOf } = await import("./ccdamage.mjs"); return `<b>Hurts:</b> ${esc(hurtsText(dmgModsOf(t)))}.`; }
  if (g === "guard") return `<b>Guard:</b> Armor Defense ${Number(t.system?.armorDC) || 0}, Ward Defense ${Number(t.system?.wardDC) || 0}.`;
  if (g === "weak") return `<b>Weak spot:</b> ${esc(weakSpot(await attrDcs(t)).text)}.`;
  if (g === "gasp") return lastGaspText(actionList(t));
  const next = dangerNext(actionList(t), [...used, ...known.danger]);
  if (!next) return "<b>Danger:</b> nothing it hasn't shown already.";
  known.danger.push(next.name);
  return `<b>Danger:</b> @UUID[${next.uuid}]{${esc(next.name)}}${next.frequency === "encounter" ? " (Encounter)" : ""}${next.reaction ? `, a ${next.ap}R Reaction` : next.auto ? `, a ${next.ap}R Feature` : `, ${next.ap} AP`}.`;
}

/** After the roll (actions.mjs): on a Tier 2 or 3 the user picks the groups, the card goes to the whole table and the encounter keeps them. */
export async function assessAfterRoll(actor, targetActor, tier, check) {
  if (!targetActor) return;
  const name = kindName(targetActor.name), combat = game.combat ?? null;
  const known = knownOf(combat, name), used = await usedNames(combat, name);
  const picks = [], n = tier >= 3 ? 2 : tier === 2 ? 1 : 0;
  const { pickOne } = await import("./pickwindow.mjs");
  for (let i = 0; i < n; i++) {
    // Danger once per Assess (a second card is a second Assess), and only while a card is left to tell
    const dangerLeft = !picks.includes("danger") && !!dangerNext(actionList(targetActor), [...used, ...known.danger]);
    const left = openGroups({ groups: [...known.groups, ...picks] }, dangerLeft);
    if (!left.length) break;
    const k = left.length === 1 ? left[0].k : await pickOne({ title: "Assess", name: `Assess: ${name}`, icon: "fa-magnifying-glass", sub: `Tier ${tier}: ${n === 2 ? (i ? "your second group" : "two groups") : "one group"}`,
      options: left.map(g => ({ k: g.k, l: g.l, sub: g.sub })), cancel: "Skip" });
    if (!k) break;
    picks.push(k);
  }
  const { sysCard } = await import("./sysmsg.mjs");
  const lines = [];
  for (const g of picks) lines.push(await groupText(g, targetActor, known, used));
  const lead = `<b>${esc(actor.name)}</b> Assesses the <b>${esc(name)}</b>: ${esc(check?.label ?? "Check")} <b>${Number(check?.total) || 0}</b> vs. DC ${Number(check?.dc) || 13}: <b>Tier ${tier}</b>`;
  const text = tier < 2 ? "No effect." : lines.length ? lines.join("<br>") : "Nothing left to learn about it.";
  let rich = text;
  try { rich = await foundry.applications.ux.TextEditor.implementation.enrichHTML(text); } catch (e) { /* the link stays plain */ }
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysCard({ title: "Assess", lead, text: rich, cls: "assess" }) });
  // the encounter keeps what is known (a player asks the GM to write it)
  if (combat && picks.length) {
    const next = { groups: [...new Set([...known.groups, ...picks.filter(g => g !== "danger")])], danger: known.danger };
    if (combat.isOwner) await combat.setFlag(F, `assess.${kindKey(name)}`, next);
    else if (game.users?.activeGM) game.socket.emit("system.twod12", { type: "assessKnown", combatId: combat.id, key: kindKey(name), known: next });
  }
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
