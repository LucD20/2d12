// v0.0.770 (stage 7a): the triggers the 21 shipped Reactions get (stage7-proposal.md section 3, with Lucas's answers), shared by t518 and t519.
/** The triggers the 21 Reactions get (the proposal's section 3, with Lucas's answers): [moment, when, reactsTo, heldDamage]. */
export const TRIGGERS = {
  "Backhand": ["turnEnd", ["user:enemy", { atMost: ["user:distance", 1] }], "user"],
  "Slip Away": ["turnEnd", ["user:enemy", { atMost: ["user:distance", 1] }], "user"],
  "Rebuke": ["movement", ["user:enemy", { atMost: ["user:distance", 2] }], "user"],
  "Snap Shot": ["entering", ["user:enemy", { atMost: ["user:distance", 1] }], "user"],
  "Heckle": ["actionUse", [{ or: ["action:frequency:round", "action:frequency:encounter"] }, { not: "action:reaction" }, "user:enemy", "user:hears:self"], "user"],
  "Shield Wall": ["actionUse", ["action:trait:strike", "target:ally", "self:effect:raised-shield"], "target"],
  "Slip Aside": ["actionRoll", ["action:trait:strike", { atMost: ["action:tier", 2] }, "target:is:self"], "self"],
  "Catch the Blade": ["damage", ["source:trait:melee", "source:trait:strike", "source:direct", "target:is:self"], "user"],
  "Steel Rebound": ["damage", ["source:trait:melee", "source:trait:strike", "source:direct", "target:is:self"], "user"],
  "Stone Blood": ["damage", ["source:trait:melee", "source:trait:strike", "source:direct", "target:is:self"], "self"],
  "Bulwark of Faith": ["damage", ["source:trait:strike", "source:direct", "user:enemy", "target:ally"], "target"],
  // v0.1.32: the three that came with heldLess
  "Death's Reprieve": ["damage", ["source:direct", "target:ally", "target:becomes:down"], "target"],
  "Hearth's Warmth": ["damage", ["target:is:self", { not: "user:ally" }], "self"],
  "Interposed Blow": ["damage", ["source:direct", "user:enemy", "target:is:self"], "self"],
  "Shield of Faith": ["damage", ["source:trait:strike", "source:direct", "user:mark:judge", "target:ally"], "target", "halve"],
  "Bear the Blow": ["damage", ["source:direct", "target:mark:bound", { atMost: ["target:distance", 1] }], "target", "shareHalfUnresisted"],
  "Drop & Absorb": ["damage", ["source:trait:strike", "source:direct", "target:is:self", "damage:pool:vigor", { not: "self:condition:prone" }], "self", "halveVigor"],
  "Dying Flare": ["stateChange", ["target:is:self", "target:becomes:down"], "self"],   // v0.0.775: a Last Gasp Trigger (Lucas, 2026-12-14); v0.0.887: a Feature that goes off by itself
  "Kindling": ["stateChange", ["target:is:self", "target:becomes:down"], "self"],   // v0.0.887; v0.0.889 (Lucas, 2026-12-20, "Option 2"): a Last Gasp Reaction that goes off by itself
  "Blood for Blood": ["damage", ["source:direct", "target:is:self", "damage:pool:vigor", "self:bloodied"], "user"],
  "Take the Opening": ["damage", ["source:trait:strike", "source:direct", "user:ally", "target:enemy", { or: ["target:becomes:bloodied", "target:becomes:strained", { equals: ["source:tier", 3] }] }], "target"],
  "Goblin Shriek": ["stateChange", ["target:ally", "target:tag:goblin", "target:becomes:down"], "user"],
  "Judge": ["stateChange", ["target:mark:judge", "target:becomes:down"], "pick"],
  "Rooted Line": ["forcedMovement", [{ or: ["target:is:self", { and: ["target:ally", { atMost: ["target:distance", "reach"] }] }] }], "group"],
  "Unbound Mind": ["save", ["source:trait:magical", "target:is:self"], "self"],
  // v0.0.836: the Ash Cult (the second playtest set)
  "Feed the Pyre": ["stateChange", ["target:ally", "target:tag:ashbound", "target:becomes:down"], "user"],
  "Not One Step": ["movement", ["user:enemy", { atMost: ["user:distance", 2] }], "user"],
  "Shield the Faithful": ["damage", ["source:trait:strike", "source:direct", "user:enemy", "target:ally", "target:tag:ashbound", { atMost: ["target:distance", 2] }], "target", "shareHalf"]   // v0.0.892 (Lucas, the Templar): an Interrupt that shields an Ashbound ally
};
