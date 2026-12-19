import { completeSleep, sleepEffects, setExhausted, hoursText } from "./sleep.mjs";
import { clockText } from "./clock.mjs";
// Recovery (see Recovery in the rules): Sleep (8 hours) or Rest (24 hours in a safe place); v0.0.582: the Breather is deleted.
import { performCheck, checkHtml, combineRolls, sgn, esc } from "./roll.mjs";
import { sysCard } from "./sysmsg.mjs";
import { pickConfirm, pickOne } from "./pickwindow.mjs";
import { TWOD12 } from "./config.mjs";

export async function completeRest(actor) {
  const s = actor.system;
  // v0.0.289 (PACK SHEET): the confirmation in the system's window; the chat as a system card
  const ok = await pickConfirm({ title: `Rest: ${actor.name}`, name: "Rest", sub: "24 hours, safe place", icon: "fa-campground", confirm: "Rest",
    text: "A Rest is a day (24 hours) in a safe place. You remove all your damage, regain all your Rally Points and roll a Body Check and a Mind Check for your Wounds. Includes a Sleep. Complete the Rest?" });
  if (!ok) return false;
  const upd = { "system.damage": { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 }, "system.rallyUsed": 0 };
  const rolls = [], blocks = [];
  for (const [key, label] of [["body", "Body"], ["mind", "Mind"]]) {
    const wounds = s[`${key}Wounds`];
    if (!wounds) continue;
    const mod = s.attributes[key] ?? 0;
    const r = await performCheck({ mod });
    rolls.push(...r.rolls);
    const removed = Math.min(wounds, r.tier);
    upd[`system.${key}Wounds`] = wounds - removed;
    blocks.push(`${checkHtml(`${label} Wounds`, r, [`Modifier ${sgn(mod)}`, "DC 13"], { showTier: true })}<div>Removes <b>${removed}</b> Wound${removed === 1 ? "" : "s"} (${wounds - removed} left).</div>`);
  }
  upd["flags.twod12.restCount"] = (Number(actor.getFlag?.("twod12", "restCount")) || 0) + 1;   // v0.0.874: renews the once-a-day rules (hooks.mjs useOptionsFor)
  upd[`flags.twod12.restSwap`] = true;   // v0.0.407 (book, Swapping on a Rest): the Build tab's Swap until the next encounter starts
  await actor.update(upd);
  // v0.0.243: a Rest uses up the party's Momentum; v0.0.407 (book, Momentum): you leave a Rest with Momentum 0 (a player's Rest: the GM's client, escalation.mjs momentumRequest)
  try { const { momentumEvent, momentumRequest } = await import("./escalation.mjs"); if (game.user.isGM) await momentumEvent({ rest: true }, "the party rested"); else momentumRequest({ rest: true }, "the party rested"); } catch (e) { /* no setting */ }
  await chooseOnRest(actor);   // v0.0.874 (E13): a Feature's choice made on a Rest (Combat Hallmark)
  const slept = await sleepEffects(actor);   // a Rest includes a Sleep
  const all = combineRolls(rolls);
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    rolls: all ? [all] : [],
    content: `${sysCard({ title: "Rest", lead: `${esc(actor.name)} completes a Rest`, text: `All damage is removed, all Rally Points are back, and Daily Actions are renewed (a Rest includes a Sleep). The level-list choices can be swapped (Build tab, Swap on a Rest)${(Math.trunc(Number(actor.system?.stage)) || 0) === 0 ? "; during Stage 0, the folk feature and the skill points too (Skills tab, Edit)" : ""}${slept.before ? `; Exhausted goes from ${slept.before} to ${slept.after}` : ""}.` })}${blocks.length ? `<div class="twod12 chat">${blocks.join("")}</div>` : ""}`
  });
  return true;
}

/** Pure: rallyUsed after a Rough Rest (Ch. 4: Rally Points return up to floor(max / 2), never lowered if already above half). */
export function roughRestRallyUsed(rallyMax, rallyUsed) {
  const max = Math.max(0, Math.trunc(Number(rallyMax) || 0));
  const used = Math.max(0, Math.min(max, Math.trunc(Number(rallyUsed) || 0)));
  const targetLeft = Math.floor(max / 2);
  return Math.min(used, Math.max(0, max - targetLeft));
}

export async function completeRoughRest(actor) {
  const s = actor.system;
  const ok = await pickConfirm({ title: `Rough Rest: ${actor.name}`, name: "Rough Rest", sub: "24 hours, undisturbed", icon: "fa-tent", confirm: "Rough Rest",
    text: "A Rough Rest is 24 undisturbed hours outside a safe place. You remove all your damage, regain Rally Points up to half your maximum (rounded down) and keep your Wounds; party Momentum is cleared. Includes a Sleep. Complete the Rough Rest?" });
  if (!ok) return false;
  const maxR = Number(s.rallyMax) || 0, prevUsed = Number(s.rallyUsed) || 0, nextUsed = roughRestRallyUsed(maxR, prevUsed);
  await actor.update({ "system.damage": { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 }, "system.rallyUsed": nextUsed, "flags.twod12.restCount": (Number(actor.getFlag?.("twod12", "restCount")) || 0) + 1 });   // v0.0.874: Daily renewed
  try { const { momentumEvent, momentumRequest } = await import("./escalation.mjs"); if (game.user.isGM) await momentumEvent({ rest: true }, "the party took a rough Rest"); else momentumRequest({ rest: true }, "the party took a rough Rest"); } catch (e) { /* no setting */ }
  const slept = await sleepEffects(actor);
  const left = Math.max(0, maxR - nextUsed);
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: sysCard({ title: "Rough Rest", lead: `${esc(actor.name)} completes a Rough Rest`, text: `All damage is removed, Rally Points are at <b>${left} / ${maxR}</b> (up to half), Wounds remain, and Daily Actions are renewed (includes a Sleep)${slept.before ? `; Exhausted goes from ${slept.before} to ${slept.after}` : ""}.` })
  });
  return true;
}

/** The recovery button: pick a Sleep, Rough Rest, or Rest (Ch. 4). */
export async function chooseRecovery(actor) {
  const last = actor.getFlag("twod12", "lastSleep"), exh = Number(actor.system.exhausted ?? 0);
  const st = { k: null };
  // v0.0.415 (pack CL): the pick window (was a DialogV2): Exhausted as a stepper, then the recovery (a click picks it)
  let setTo = exh;
  const { pickWith, pwStepHtml } = await import("./pickwindow.mjs");
  const pick = await pickWith({
    title: `Recovery: ${actor.name}`, instant: true, compact: true,
    model: () => ({ name: "Recovery", sub: actor.name, icon: "fa-campground", stats: [["Last Sleep", last == null ? "not recorded yet" : `${hoursText(game.time.worldTime - last)} ago`], ["Now", clockText()]],
      sections: [
        { title: "", html: `<div class="cw-attr">${pwStepHtml("exhausted", setTo, "Exhausted")}</div>` },
        { title: "", choiceKey: "how", choices: [
          { k: "sleep", l: "Sleep", sub: "You remove all your Nonlethal damage, use your Daily Actions again and reduce Exhausted by 2. At most once every 16 hours.", tag: "8 hours", icon: "fa-moon" },
          { k: "rough", l: "Rough Rest", sub: "You remove all your damage, regain Rally Points up to half your maximum (rounded down) and keep your Wounds; party Momentum is cleared. Includes a Sleep.", tag: "24 hours", icon: "fa-tent" },
          { k: "rest", l: "Rest", sub: "You remove all your damage, regain all your Rally Points and roll a Body Check and a Mind Check for your Wounds. Includes a Sleep.", tag: "24 hours", icon: "fa-campground" },
          { k: "none", l: "Only update Exhausted", sub: "Apply the Exhausted value above without resting", tag: "Save", icon: "fa-check" }
        ] }
      ],
      message: "", confirm: false }),
    step: (f, d) => { if (f === "exhausted") setTo = Math.max(0, setTo + d); },
    pick: (r, k) => { st.k = k; },
    result: () => st.k
  });
  if (pick && setTo !== exh) await setExhausted(actor, setTo);
  if (pick === "sleep") return completeSleep(actor);
  if (pick === "rough") return completeRoughRest(actor);
  if (pick === "rest") return completeRest(actor);
  return false;
}


/** Pure (v0.0.874, E13): the Talents a Feature that chooses on a Rest can choose from: the owner's Talents of its category. [{ id, name }] */
export const restChoices = (actor, feature) => {
  const g = feature?.system?.choosesOnRest || "";
  return g ? (actor?.itemTypes?.talent ?? []).filter(t => t.system?.group === g).map(t => ({ id: t.id, name: t.name })) : [];
};
/** v0.0.874 (E13, Combat Hallmark: "When you finish a Rest, choose one of your Combat Talents"): each of the creature's Features with choosesOnRest asks
 *  which of its Talents of that category it chooses (a pick window; the one chosen before is marked). Closed: the choice stays. */
export async function chooseOnRest(actor) {
  for (const f of actor?.itemTypes?.feature ?? []) {
    const list = restChoices(actor, f);
    if (!f.system?.choosesOnRest || !list.length) continue;
    const cat = TWOD12.talentGroups?.[f.system.choosesOnRest] ?? f.system.choosesOnRest;
    const k = await pickOne({ title: `${f.name}: ${actor.name}`, name: f.name, sub: actor.name, icon: "fa-star", text: `Choose one of your ${cat} Talents.`,
      options: list.map(t => ({ k: t.id, l: t.name, tag: t.id === f.system.chosenId ? "Now" : "" })) });
    if (k && k !== f.system.chosenId) await f.update({ "system.chosenId": k });
  }
}
