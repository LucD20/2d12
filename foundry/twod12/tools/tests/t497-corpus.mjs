// The gate corpus for t497 (shared by the freeze script and the test)
export const GATES = [
  {}, { minEsc: 1 }, { minEsc: 2 }, { minEsc: 3 }, { sees: true }, { sees: true, origin: "Actor.abc" },
  { selfState: "bloodied" }, { selfState: "strained" },
  ...["bloodied", "strained", "bloodiedBefore", "strainedBefore", "either", "eitherBefore"].map(t => ({ targetState: t })),
  { turnMove: "movedSinceStrike" }, { turnMove: "stayedThisTurn" }, { turnMove: "alternatedStrike" },
  { hasCond: "Prone" }, { hasCond: "rime" }, { lacksCond: "Prone" }, { lacksCond: "Rimebrand" }, { hasCond: "Dazed", lacksCond: "Prone" },
  { minEsc: 2, sees: true, selfState: "bloodied", targetState: "strained", turnMove: "movedSinceStrike", hasCond: "prone", lacksCond: "dazed" },
  { minEsc: 1, targetState: "either", turnMove: "stayedThisTurn", lacksCond: "Prone" }
];
export const RULES = [
  ...GATES.map(gate => ({ kind: "act", gate })),
  { kind: "act", minEsc: 2 }, { kind: "act", sees: true },
  { kind: "modact", mode: "basicLine", state: "strained" }, { kind: "modact", mode: "basicLine", state: "bloodiedBefore", gate: { minEsc: 1 } }
];
const B = ["seesOrigin", "selfBloodied", "selfStrained", "targetBloodied", "targetStrained", "movedSinceStrike", "stayedThisTurn", "targetAsLine"];
export function ctxs() {
  const out = [{}];
  for (let i = 0; i < 48; i++) {
    const c = { escalation: i % 4 };
    B.forEach((k, j) => { if ((i * 7 + j * 3) % 5 < 2) c[k] = k === "seesOrigin" ? (i % 3 === 0 ? false : true) : true; });
    c.statuses = new Set(i % 3 === 1 ? ["prone"] : i % 3 === 2 ? ["dazed", "prone"] : []);
    c.effectNames = new Set(i % 4 === 1 ? ["Rimebrand (2)"] : i % 4 === 2 ? ["Dazed"] : []);
    if (i % 6 === 3) c.originName = "Ogre Chieftain";
    out.push(c);
  }
  return out;
}
