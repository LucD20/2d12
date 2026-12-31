// v0.1.50 (Lucas, 2026-12-31: the first sign in window, layout A): how much of a turn the system does by itself. The three levels (Full, Partial, No
// automation), the switches they fill in, and the question each automation asks before it acts. No import: any module may read it.
//   apAuto()          combat.mjs setAP (a payment, its option pay), spendAP
//   moveAuto()        move.mjs (a drag's checks, price and payment), pathfind.mjs
//   offersReactions() moment.mjs collectTriggered
//   conditionsAuto()  byhand.mjs: what an Action, its damage, a Save or a rule gives by itself, or holds on its card for a click
//   statesAuto()      data.mjs (Bloodied, Strained and Down from the damage, or from the statuses: handStates), and what follows the damage: twod12.mjs, down.mjs, damage.mjs, ccdamage.mjs
// autoApplyDamage (ccdamage.mjs), enforceHands (hands) and reactionTimerOn (moment.mjs) are read where they always were.
const F = "twod12";
/** A switch counts once it is registered (Foundry's own Map of settings); before that, on, as it always was. */
const on = key => { try { const S = globalThis.game?.settings; return !S?.settings?.has?.(`${F}.${key}`) || S.get(F, key) !== false; } catch (e) { return true; } };
export const apAuto = () => on("autoAp");
export const moveAuto = () => on("autoMovement");
export const offersReactions = () => on("offerReactions");
export const conditionsAuto = () => on("autoConditions");
export const statesAuto = () => on("autoStates");
/** Pure (v0.1.52): Bloodied, Strained and Down as the creature's statuses say, for a table that sets them by hand. Unconscious alone is asleep: it is Down only
 *  with its Health Pool filled. skip: an effect's id, left out (what it was before that one). */
export function handStates(effects, { full = false, skip = "" } = {}) {
  const ids = new Set([...(effects ?? [])].filter(e => !e.disabled && e.id !== skip).flatMap(e => [...(e.statuses ?? [])]));
  return { bloodied: ids.has("bloodied"), strained: ids.has("strained"), down: ["dead", "dying", "shattered", "desperate"].some(k => ids.has(k)) || (full && ids.has("unconscious")) };
}
/** The setting changed: every creature is read again; switched on, Bloodied and Strained are set by the damage they have now (the active GM). */
async function statesChanged(now) {
  const actors = new Set([...(globalThis.game?.actors ?? []), ...(globalThis.canvas?.scene?.tokens ?? []).map(t => t.actor).filter(Boolean)]);
  for (const a of actors) { try { a.reset(); a.render(false); } catch (e) { /* not drawn */ } }
  try { for (const t of globalThis.canvas?.tokens?.placeables ?? []) t.renderFlags?.set?.({ refreshBars: true }); } catch (e) { /* no map */ }
  if (now && game.user.isActiveGM) for (const a of actors) for (const k of ["bloodied", "strained"]) if (!!a.system?.[k] !== !!a.statuses?.has?.(k)) await a.toggleStatusEffect(k, { active: !!a.system?.[k] });
}

/** The levels. set: the value of every switch. Full is each setting's own default (Lucas: it opens on Full, Skip unanswered Reactions off). */
export const LEVELS = [
  { id: "full", name: "Full automation", text: "Damage and conditions land, AP and movement are paid, and Reactions are offered. You still click every Save, and Use or Pass on a Reaction.",
    set: { enforceHands: true, autoApplyDamage: true, autoConditions: true, autoStates: true, autoAp: true, autoMovement: true, offerReactions: true, reactionTimerOn: false } },
  { id: "partial", name: "Partial automation", text: "AP and movement are paid and Reactions are offered. Damage, conditions and Bloodied wait for your click.",
    set: { enforceHands: false, autoApplyDamage: false, autoConditions: false, autoStates: false, autoAp: true, autoMovement: true, offerReactions: true, reactionTimerOn: false } },
  { id: "none", name: "No automation", text: "The system rolls and writes the cards. You apply the damage and the conditions, take the AP and use the Reactions.",
    set: { enforceHands: false, autoApplyDamage: false, autoConditions: false, autoStates: false, autoAp: false, autoMovement: false, offerReactions: false, reactionTimerOn: false } }
];
export const SWITCH_KEYS = Object.keys(LEVELS[0].set);
/** What no level turns off: said in the window, so "No automation" promises nothing it doesn't do. */
export const ALWAYS_TEXT = "At every level, durations, Auras and Zones, what a turn's start and end do, and Escalation still happen by themselves.";
/** Pure: the level whose switches differ least from these values (a tie: the fuller one). */
export function nearestLevel(cur) {
  const off = l => SWITCH_KEYS.filter(k => !!cur?.[k] !== l.set[k]).length;
  return LEVELS.reduce((best, l) => (off(l) < off(best) ? l : best)).id;
}

export function registerAutomationSettings() {
  game.settings.register(F, "autoConditions", { name: "Conditions and Effects", hint: "They land with the damage or the Save. Off: they wait on the card, each with its creature's name; click one to give it.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoStates", { name: "Bloodied, Strained and Down", hint: "Set and removed as damage and healing reach them. Off: set them from the token's palette, and the rules follow what you set.", scope: "world", config: true, type: Boolean, default: true, onChange: v => statesChanged(v) });
  game.settings.register(F, "autoAp", { name: "AP", hint: "Paid when an Action or a Reaction is used. Off: take them with the + and \u2212 on the Combat Strip.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoMovement", { name: "Movement", hint: "A drag on your turn spends squares, then AP, and can't pass through an enemy's space. Off: a drag moves the token and nothing is spent.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "offerReactions", { name: "Offer Reactions", hint: "A Reaction is offered at its trigger, with Use and Pass. Off: use it from the HUD or the sheet.", scope: "world", config: true, type: Boolean, default: true });
}
