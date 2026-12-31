// v0.1.50 (Lucas, 2026-12-31: the first sign in window, layout A): how much of a turn the system does by itself. The three levels (Full, Partial, No
// automation), the switches they fill in, and the question each automation asks before it acts. No import: any module may read it.
//   apAuto()          combat.mjs setAP (a payment, its option pay), spendAP
//   moveAuto()        move.mjs (a drag's checks, price and payment), pathfind.mjs
//   offersReactions() moment.mjs collectTriggered
//   conditionsAuto()  byhand.mjs: what an Action, its damage, a Save or a rule gives by itself, or holds on its card for a click
//   statesAuto()      data.mjs (Bloodied, Strained and Down from the damage, or from the statuses: handStates), and what follows the damage: twod12.mjs, down.mjs, damage.mjs, ccdamage.mjs
//   boonsAuto()       rollinput.mjs: the Boons and Banes lines of the roll window start ticked, or not
//   turnsAuto()       turnend.mjs heldAtEnd, combat.mjs: what a turn's start and end do, or a line of chips under its End of Turn card
//   escalationAuto()  escalation.mjs gainForRound: a new round's Escalation, or a line that asks
//   zonesAuto()       zone.mjs, aura.mjs, areafx.mjs: the Effects of a Zone or an Aura, or a line for each creature that enters
// autoApplyDamage (ccdamage.mjs), enforceHands (hands) and reactionTimerOn (moment.mjs) are read where they always were.
const F = "twod12";
/** A switch counts once it is registered (Foundry's own Map of settings); before that, on, as it always was. */
const on = key => { try { const S = globalThis.game?.settings; return !S?.settings?.has?.(`${F}.${key}`) || S.get(F, key) !== false; } catch (e) { return true; } };
export const apAuto = () => on("autoAp");
export const moveAuto = () => on("autoMovement");
export const offersReactions = () => on("offerReactions");
export const conditionsAuto = () => on("autoConditions");
export const statesAuto = () => on("autoStates");
export const boonsAuto = () => on("autoBoons");
export const turnsAuto = () => on("autoTurns");
export const escalationAuto = () => on("autoEscalation");
export const zonesAuto = () => on("autoZones");
/** Pure (v0.1.52): Bloodied, Strained and Down as the creature's statuses say, for a table that sets them by hand. Unconscious alone is asleep: it is Down only
 *  with its Health Pool filled. skip: an effect's id, left out (what it was before that one). */
export function handStates(effects, { full = false, skip = "" } = {}) {
  const ids = new Set([...(effects ?? [])].filter(e => !e.disabled && e.id !== skip).flatMap(e => [...(e.statuses ?? [])]));
  return { bloodied: ids.has("bloodied"), strained: ids.has("strained"), down: ["dead", "dying", "shattered", "desperate"].some(k => ids.has(k)) || (full && ids.has("unconscious")) };
}
/** The setting changed: every creature is read again; switched on, Bloodied and Strained are set by the damage they have now, and an NPC of this scene
 *  at 0 dies or falls Unconscious, as when its damage changes (down.mjs checkDead; the active GM). One with health left stays as it was marked. */
async function statesChanged(now) {
  const actors = new Set([...(globalThis.game?.actors ?? []), ...(globalThis.canvas?.scene?.tokens ?? []).map(t => t.actor).filter(Boolean)]);
  for (const a of actors) { try { a.reset(); a.render(false); } catch (e) { /* not drawn */ } }
  try { for (const t of globalThis.canvas?.tokens?.placeables ?? []) t.renderFlags?.set?.({ refreshBars: true }); } catch (e) { /* no map */ }
  if (!now || !game.user.isActiveGM) return;
  for (const a of actors) for (const k of ["bloodied", "strained"]) if (!!a.system?.[k] !== !!a.statuses?.has?.(k)) await a.toggleStatusEffect(k, { active: !!a.system?.[k] });
  const here = new Set([...(globalThis.canvas?.scene?.tokens ?? [])].map(t => t.actor).filter(a => a?.type === "npc" && a.system?.atZero));   // not the sidebar's: it may ask, and what falls drops its weapons in the chat
  if (here.size) { const { checkDead } = await import("./down.mjs"); for (const a of here) checkDead(a).catch(e => console.warn("twod12 | an NPC at 0", e)); }
}

/** The levels. set: the value of every switch. Full is each setting's own default (Lucas: it opens on Full, Skip unanswered Reactions off). */
export const LEVELS = [
  { id: "full", name: "Full automation", text: "Damage and conditions land, AP and movement are paid, and Reactions are offered. You still click every Save, and Use or Pass on a Reaction.",
    set: { autoBoons: true, enforceHands: true, autoApplyDamage: true, autoConditions: true, autoStates: true, autoAp: true, autoMovement: true, autoTurns: true, autoEscalation: true, offerReactions: true, autoZones: true, reactionTimerOn: false } },
  { id: "partial", name: "Partial automation", text: "Boons and Banes, AP, movement and Escalation are counted, and Reactions are offered. Whatever changes a creature waits for your click.",
    set: { autoBoons: true, enforceHands: false, autoApplyDamage: false, autoConditions: false, autoStates: false, autoAp: true, autoMovement: true, autoTurns: false, autoEscalation: true, offerReactions: true, autoZones: false, reactionTimerOn: false } },
  { id: "none", name: "No automation", text: "The system rolls, writes the cards and says what is due. You tick the Boons and Banes, take the AP, use the Reactions and click the rest.",
    set: { autoBoons: false, enforceHands: false, autoApplyDamage: false, autoConditions: false, autoStates: false, autoAp: false, autoMovement: false, autoTurns: false, autoEscalation: false, offerReactions: false, autoZones: false, reactionTimerOn: false } }
];
export const SWITCH_KEYS = Object.keys(LEVELS[0].set);
/** What no level turns off: said in the window, so "No automation" promises nothing it doesn't do. */
export const ALWAYS_TEXT = "At every level, the system rolls, adds up, counts the rounds of each Effect and draws the areas.";
/** Pure: the level whose switches differ least from these values (a tie: the fuller one). */
export function nearestLevel(cur) {
  const off = l => SWITCH_KEYS.filter(k => !!cur?.[k] !== l.set[k]).length;
  return LEVELS.reduce((best, l) => (off(l) < off(best) ? l : best)).id;
}

export function registerAutomationSettings() {
  game.settings.register(F, "autoBoons", { name: "Boons and Banes", hint: "Flanking, cover, senses and conditions already count when the roll window opens; you can untick any of them. Off: the lines start unticked.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoConditions", { name: "Conditions and Effects", hint: "They land with the damage or the Save. Off: they wait on the card, each with its creature's name; click one to give it.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoStates", { name: "Bloodied, Strained and Down", hint: "Set and removed as damage and healing reach them. Off: set them from the token's palette, and the rules follow what you set.", scope: "world", config: true, type: Boolean, default: true, onChange: v => statesChanged(v) });
  game.settings.register(F, "autoAp", { name: "AP", hint: "Paid when an Action or a Reaction is used. Off: take them with the + and \u2212 on the Combat Strip.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoMovement", { name: "Movement", hint: "A drag on your turn spends squares, then AP, and can't pass through an enemy's space. Off: a drag moves the token and nothing is spent.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoTurns", { name: "Turn start and end", hint: "Lingering damage lands and Effects end when their time is up. Off: the End of Turn card lists what is due; click each one.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoEscalation", { name: "Escalation", hint: "Rises by 1 at the start of every round after the first. Off: a line asks at each new round, and a click raises it.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "offerReactions", { name: "Offer Reactions", hint: "A Reaction is offered at its trigger, with Use and Pass. Off: use it from the HUD or the sheet.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoZones", { name: "Auras and Zones", hint: "Their Effects come and go as creatures enter and leave. Off: a line names each creature that enters; click to give the Effect, and remove it yourself.", scope: "world", config: true, type: Boolean, default: true });
}
