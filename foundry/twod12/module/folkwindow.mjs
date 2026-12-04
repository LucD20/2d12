// v0.0.244 (Lucas: "Folk on a sheet should look just like the class one, with the selections and what it grants, and a click to confirm"):
// the Folk window (pickwindow.mjs), opened when a folk is dropped on a character and from the sheet (the Folk section's "Choices" link,
// the Health line's folk button). Its selections: the two Attributes of a folk that lets you choose (Human), and the side of the bigger
// Health bonus (Human +3 / +2: with the class's high value, Vigor or Resolve). What it grants is listed: Attributes, Health bonuses, Speed,
// Reach, Size, Steadiness. Nothing is applied before Confirm. v0.0.521: a player's choices lock once the first class level is confirmed (folkLockReason).
import { TWOD12 } from "./config.mjs";
import { pickWith } from "./pickwindow.mjs";
const AN = TWOD12.attributes, SIZE = { 1: "Tiny", 2: "Small", 3: "Medium", 4: "Large", 5: "Huge", 6: "Gargantuan", 7: "Colossal" };
const sgn = n => `${n >= 0 ? "+" : "−"}${Math.abs(n)}`;

/**
 * Pure: the window's model for a folk (its system data, name and img) and the state { chosen: [attribute keys], side: "" | "vigor" | "resolve" }.
 * adding: the folk is being added (the confirm label); className: the class's name when the character has one (the Health row's words).
 */
export function folkPickModel(sp, state, { adding = true, className = "", locked = "", feats = [], featLocked = "" } = {}) {
  const s = sp.system ?? sp, chosen = state.chosen ?? [], side = state.side ?? "", feature = state.feature ?? "";
  // v0.0.521 (the cleanup audit, B2-069): locked (the reason): every choice shown, none can change, no Confirm
  const lk = o => (locked ? { ...o, off: true, tip: locked } : o);
  const fixed = Object.entries(s.attributes ?? {}).filter(([, v]) => v);
  const sections = [];
  if (s.pickTwo) {
    sections.push({ title: "Attributes", pill: `${chosen.length} / 2`, done: chosen.length === 2, sub: "Choose two different Attributes to gain +1.",
      rows: [{ key: "attr", label: "+1 to", opts: Object.entries(AN).map(([k, l]) => lk({ k, l, on: chosen.includes(k), off: chosen.length >= 2 && !chosen.includes(k), cls: `cw-a-${k}` })) }] });
  } else sections.push({ title: "Attributes", pill: "Granted", done: true, html: `<div class="cw-grant">${fixed.length ? fixed.map(([k, v]) => `<span class="cw-a-${k}"><b>${AN[k]}</b> ${sgn(v)}</span>`).join("") : "<em>No Attribute changes.</em>"}</div>` });
  const big = Math.max(s.vigor ?? 0, s.resolve ?? 0), small = Math.min(s.vigor ?? 0, s.resolve ?? 0);
  if (s.pickHealth) {
    sections.push({ title: "Health", pill: "Chosen", done: true, sub: `${sgn(big)} to one threshold and ${sgn(small)} to the other: you choose. "With the high value" follows where the class's high Health value goes.`,
      rows: [{ key: "side", label: `${sgn(big)} on`, opts: [{ k: "", l: className ? `the ${className}'s high value` : "the class's high value", on: side === "" }, { k: "vigor", l: "Vigor", on: side === "vigor" }, { k: "resolve", l: "Resolve", on: side === "resolve" }].map(lk) }] });
  } else sections.push({ title: "Health", pill: "Granted", done: true, html: `<div class="cw-grant"><span><b>Vigor</b> ${sgn(s.vigor ?? 0)}</span><span><b>Resolve</b> ${sgn(s.resolve ?? 0)}</span></div>` });
  // v0.0.661 (the sheets pass, item 2, phase 6; Chapter 11: a character has one of its folk's three features): feats: [{ uuid, name, sub }]
  if (feats.length) sections.push({ title: "Folk feature", pill: `${feature ? 1 : 0} / 1`, done: !!feature, sub: featLocked || "Choose one. During Stage 0 it can be changed on a Rest (Build tab, Swap on a Rest).", richChoices: true,
    rows: [{ key: "feat", opts: feats.map(f => ({ k: f.uuid, l: f.name, sub: f.sub ?? "", on: f.uuid === feature, off: !!featLocked && f.uuid !== feature })) }] });
  sections.push({ title: "What it grants", pill: "Granted", done: true, html: `<div class="cw-grant"><span><b>Speed</b> ${s.speed ?? 5}</span><span><b>Reach</b> ${s.reach ?? 1}</span><span><b>Size</b> ${SIZE[s.size ?? 3] ?? ""} (${s.size ?? 3})</span><span><b>Steadiness</b> ${s.steadiness ?? 0}</span></div>` });
  const complete = (!s.pickTwo || chosen.length === 2) && (!feats.length || !!feature);
  const stats = [["Speed", String(s.speed ?? 5)], ["Reach", String(s.reach ?? 1)], ["Size", `${SIZE[s.size ?? 3] ?? ""} (${s.size ?? 3})`], ["Steadiness", String(s.steadiness ?? 0)], ["Health", s.pickHealth ? `${sgn(big)} / ${sgn(small)}, your choice` : `Vigor ${sgn(s.vigor ?? 0)}, Resolve ${sgn(s.resolve ?? 0)}`]];
  const message = s.pickTwo && chosen.length < 2 ? `${2 - chosen.length} Attribute${2 - chosen.length === 1 ? "" : "s"} left to choose.` : !complete ? "Choose a folk feature." : (s.pickTwo || s.pickHealth ? "Everything is chosen. You can change it from the sheet (Folk: Choices) until your level 1 is confirmed." : "Nothing to choose: this folk grants everything.");
  if (locked && (featLocked || !feats.length)) return { name: sp.name ?? "Folk", sub: "Folk", img: sp.img ?? "", stats, sections, complete: false, message: locked, confirm: false, cancel: "Close" };
  return { name: sp.name ?? "Folk", sub: "Folk", img: sp.img ?? "", stats, sections, complete, message, confirm: adding ? `Add ${sp.name ?? "the folk"} to sheet` : "Save choices" };
}

/**
 * Pure (v0.0.521; the cleanup audit, B2-069; book, Folk, Human: "once you have taken your level 1, they can't be changed"): why a player can't
 * change a folk's choices, or "". The first class level is confirmed once the character has its class (the class window adds it on Confirm).
 * A GM always can. o: { gm, character, hasClass, chooses } (chooses: the folk has a choice: pickTwo or pickHealth).
 */
export function folkLockReason({ gm = false, character = true, hasClass = false, chooses = false } = {}) {
  return !gm && character && hasClass && chooses ? "Locked: your level 1 is confirmed, so these choices can't change (the GM can still change them)." : "";
}

/** Pure: a click on a row. */
export function folkPick(state, row, k) {
  if (row === "attr") { const c = state.chosen ?? []; return { ...state, chosen: c.includes(k) ? c.filter(x => x !== k) : [...c, k].slice(-2) }; }
  if (row === "side") return { ...state, side: k === "vigor" || k === "resolve" ? k : "" };
  if (row === "feat") return { ...state, feature: k };
  return state;
}

/** Open the window for a folk item (the compendium's, or the character's copy) and wait: { chosen, side } or null. */
export async function chooseFolk({ item, actor = null, adding = true, locked = "", featLocked = "" }) {
  // v0.0.245 (Lucas): a dropped folk starts fresh (no Attributes chosen, the bigger bonus with the high value); editing from the sheet keeps the current choices.
  let state = adding ? { chosen: [], side: "", feature: "" } : { chosen: [...(item.system?.chosen ?? [])], side: actor?.system?.folkHigh ?? "", feature: folkFeatureOf(actor) };
  const className = actor?.itemTypes?.class?.[0]?.name ?? "";
  const feats = await folkFeatureInfos(item);
  return pickWith({ title: `Folk: ${item.name}`, model: () => folkPickModel(item, state, { adding, className, locked, feats, featLocked }),
    pick: (row, k) => { if (row === "feat" ? !featLocked : !locked) state = folkPick(state, row, k); }, result: () => ({ chosen: state.chosen, side: state.side, feature: state.feature }) });
}

/** v0.0.661: the folk's three features as the window lists them (the card's cost and Frequency under its name). */
export async function folkFeatureInfos(item) {
  const out = [];
  for (const u of item?.system?.features ?? []) {
    const d = await fromUuid(u).catch(() => null);
    if (!d) continue;
    const s = d.system ?? {}, ap = [...new Set((s.versions ?? []).map(v => Number(v.ap) || 0))].sort((a, b) => a - b);
    const cost = d.type === "action" ? ap.map(a => `${a}${s.reaction ? "R" : " AP"}`).join(" / ") : "Passive";
    out.push({ uuid: d.uuid, name: d.name, sub: [cost, s.frequency && s.frequency !== "none" ? TWOD12.frequencies?.[s.frequency] : ""].filter(Boolean).join(" · ") });
  }
  return out;
}

/** v0.0.661: the uuid of the folk feature a character has (the copy flagged grantedBy "folk"), or "". */
export const folkFeatureOf = actor => (actor?.items ?? []).find(i => i.getFlag?.("twod12", "grantedBy") === "folk")?.getFlag("twod12", "sourceUuid") ?? "";

/**
 * Pure (v0.0.661; book, Chapter 11: the folk feature is changed on a Rest only during Stage 0): why a player can't change the folk feature now, or "".
 * Before the first class level is confirmed it is free; then only during Stage 0, after a Rest. A GM always can.
 */
export function folkFeatureLock({ gm = false, character = true, hasClass = false, stage = 0, rested = false } = {}) {
  if (gm || !character || !hasClass) return "";
  if ((Math.trunc(Number(stage)) || 0) > 0) return "Locked: the folk feature can only change during Stage 0.";
  return rested ? "" : "The folk feature changes on a Rest during Stage 0: complete a Rest first.";
}

/** From the sheet: the character's folk copy, its choices changed in place. */
export async function editFolk(actor) {
  const sp = actor?.itemTypes?.folk?.[0];
  if (!sp) return ui.notifications.warn(`${actor?.name ?? "This character"} has no folk.`);
  const locked = folkLockReason({ gm: !!game.user?.isGM, character: actor.type === "character", hasClass: !!actor.itemTypes?.class?.length, chooses: !!(sp.system?.pickTwo || sp.system?.pickHealth) });
  const featLocked = folkFeatureLock({ gm: !!game.user?.isGM, character: actor.type === "character", hasClass: !!actor.itemTypes?.class?.length, stage: actor.system?.stage, rested: !!actor.getFlag?.("twod12", "restSwap") });
  const res = await chooseFolk({ item: sp, actor, adding: false, locked, featLocked });
  if (!res) return;
  if (!featLocked && res.feature && res.feature !== folkFeatureOf(actor)) await (await import("./grants.mjs")).grantFolkFeature(actor, res.feature);
  if (locked) return;
  if (JSON.stringify([...(sp.system.chosen ?? [])]) !== JSON.stringify(res.chosen)) await sp.update({ "system.chosen": res.chosen });
  if ((actor.system.folkHigh ?? "") !== res.side) await actor.update({ "system.folkHigh": res.side });
}
