// v0.1.50 (Lucas, 2026-12-31: the first sign in window, layout A): how much of a turn the system does by itself. The three levels (Full, Partial, No
// automation), the switches they fill in, and the question each automation asks before it acts. No import: any module may read it.
//   apAuto()          combat.mjs setAP (a payment, its option pay), spendAP
//   moveAuto()        move.mjs (a drag's checks, price and payment), pathfind.mjs
//   offersReactions() moment.mjs collectTriggered
// autoApplyDamage (ccdamage.mjs), enforceHands (hands) and reactionTimerOn (moment.mjs) are read where they always were.
const F = "twod12";
/** A switch counts once it is registered (Foundry's own Map of settings); before that, on, as it always was. */
const on = key => { try { const S = globalThis.game?.settings; return !S?.settings?.has?.(`${F}.${key}`) || S.get(F, key) !== false; } catch (e) { return true; } };
export const apAuto = () => on("autoAp");
export const moveAuto = () => on("autoMovement");
export const offersReactions = () => on("offerReactions");

/** The levels. set: the value of every switch. Full is each setting's own default (Lucas: it opens on Full, Skip unanswered Reactions off). */
export const LEVELS = [
  { id: "full", name: "Full automation", text: "Damage lands, AP and movement are paid, and Reactions are offered. You still click every Save, and Use or Pass on a Reaction.",
    set: { enforceHands: true, autoApplyDamage: true, autoAp: true, autoMovement: true, offerReactions: true, reactionTimerOn: false } },
  { id: "partial", name: "Partial automation", text: "AP and movement are paid and Reactions are offered. Damage waits for a click on Apply.",
    set: { enforceHands: false, autoApplyDamage: false, autoAp: true, autoMovement: true, offerReactions: true, reactionTimerOn: false } },
  { id: "none", name: "No automation", text: "The system rolls and writes the cards. You apply the damage, take the AP and use the Reactions.",
    set: { enforceHands: false, autoApplyDamage: false, autoAp: false, autoMovement: false, offerReactions: false, reactionTimerOn: false } }
];
export const SWITCH_KEYS = Object.keys(LEVELS[0].set);
/** What no level turns off: said in the window, so "No automation" promises nothing it doesn't do. */
export const ALWAYS_TEXT = "At every level, conditions, durations, Bloodied and Escalation still happen by themselves.";
/** Pure: the level whose switches differ least from these values (a tie: the fuller one). */
export function nearestLevel(cur) {
  const off = l => SWITCH_KEYS.filter(k => !!cur?.[k] !== l.set[k]).length;
  return LEVELS.reduce((best, l) => (off(l) < off(best) ? l : best)).id;
}

export function registerAutomationSettings() {
  game.settings.register(F, "autoAp", { name: "AP", hint: "Paid when an Action or a Reaction is used. Off: take them with the + and \u2212 on the Combat Strip.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "autoMovement", { name: "Movement", hint: "A drag on your turn spends squares, then AP, and can't pass through an enemy's space. Off: a drag moves the token and nothing is spent.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "offerReactions", { name: "Offer Reactions", hint: "A Reaction is offered at its trigger, with Use and Pass. Off: use it from the HUD or the sheet.", scope: "world", config: true, type: Boolean, default: true });
}
