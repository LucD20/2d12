// v0.1.6: what the ruler and the payment priced, step by step, for the console (game.twod12.rulerTrace()); off until asked.
let log = null;
/** Keep a step while the trace is on, and give its price back. step: () => the facts of it. */
export const rulerStep = (out, step) => { if (log) log.push(step()); return out; };
/** The first call starts the trace; the second prints the last 60 steps and stops it. */
export function rulerTrace() {
  if (!log) { log = []; return "Drag the token now, drop it, then call game.twod12.rulerTrace() again."; }
  const out = JSON.stringify(log.slice(-60)); log = null;
  console.log(`twod12 | ruler steps ${out}`);
  return out;
}
