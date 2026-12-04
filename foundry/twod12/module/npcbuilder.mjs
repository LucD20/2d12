// The NPC Builder tab's helpers (v0.0.163; the cleanup audit, 2026-11-26: the old Builder model, npcBuilderContext, computed on every NPC sheet and
// rendered by nothing since v0.0.291, is removed: the tab is pcsheet.mjs npcBuilderModel). Left: the Stage label, the CV tooltip (v0.0.665: the rating switch went with the ratings).
import { TWOD12 } from "./config.mjs";

import { diceFor } from "./sheetmodel.mjs";   // v0.0.308: moved to sheetmodel.mjs (pure; the Builder tab uses it too)
export { diceFor };

/** "Stage 2 (levels 5-7)". */
export const stageLabel = n => { const st = TWOD12.stages.find(x => x.n === Number(n)) ?? TWOD12.stages[0]; return `Stage ${st.n} (levels ${st.from}-${st.to})`; };
/** The CV tooltip (v0.0.181; v0.0.600, Ch. 14's Encounter Score: the combat tracker shows it to the GM): what the CV counts for; an NPC of an earlier
 *  Stage than the party counts for less. */
export const cvTip = role => `Combat Value: what it counts for in an encounter's Encounter Score (Chapter 14; the combat tracker shows it): a Standard 100, an Elite 200, a Grunt 50, a Minion 30. `
  + `Three Standards against four PCs are the normal fight (38; Easy up to 25, Normal up to 45, Hard up to 55, Deadly above, about 75 at most). `
  + `Against a party of its Stage: ${role.cv[0]}; one Stage above it: ${role.cv[1]}; two Stages above it: ${role.cv[2]}`;
