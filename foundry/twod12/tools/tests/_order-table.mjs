// v0.1.21: a fight on the kit whose tracker is the system's own (combat.mjs TwoD12Combat: setupTurns, startCombat, the places), with as little of
// Foundry's Combat under it as those need. Not a test by itself. Turns change through nextTurn(), as Foundry's button does.
import { lab } from "./fxlab.mjs";
const F = "twod12";
export async function orderTable({ hooks = [] } = {}) {
  const L = await lab(), { K } = L, P = K.MiniCombat.prototype;
  const changed = async (c, prior) => { Hooks.callAll("combatTurnChange", c, prior, {}); await L.pause(60); };
  const state = c => ({ round: c.round, turn: c.turn, combatantId: c.combatant?.id ?? null, tokenId: c.combatant?.tokenId ?? null });
  P.setupTurns = function () { this.turns = this.combatants.contents.sort((a, b) => (b.initiative ?? -Infinity) - (a.initiative ?? -Infinity)); this.current = {}; return this.turns; };
  P.startCombat = async function () { this.started = true; this.round = 1; this.turn = 0; this.setupTurns(); Hooks.callAll("combatStart", this, {}); return this; };
  P.nextTurn = async function () {
    const prior = state(this);
    do { this.turn += 1; if (this.turn >= this.turns.length) { this.turn = 0; this.round += 1; } } while (this.combatant?.defeated);
    await changed(this, prior); return this;
  };
  P.update = async function (ch = {}, options = {}) {
    const prior = state(this); foundry.utils.mergeObject(this, ch); this.setupTurns(); Hooks.callAll("updateCombat", this, foundry.utils.expandObject(ch), options, "gm");
    if (options.turnEvents !== false && ("turn" in ch || "round" in ch)) await changed(this, prior);
    return this;
  };
  P.updateEmbeddedDocuments = async function (type, rows, options = {}) {
    const list = rows.map(({ _id, ...rest }) => [this.combatants.get(_id), foundry.utils.expandObject(rest)]);
    for (const [c, ch] of list) { Hooks.call("preUpdateCombatant", c, ch, options, "gm"); foundry.utils.mergeObject(c, ch); }
    if (typeof options.combatTurn === "number") this.turn = options.combatTurn;
    this.setupTurns();
    for (const [c, ch] of list) Hooks.callAll("updateCombatant", c, ch, options, "gm");
    return list.map(e => e[0]);
  };
  const C = await K.mod("combat"), PL = await K.mod("places");
  C.TwoD12Combat.prototype._squadPick = async () => {};   // the GM's pick of which goes next: as they stand
  C.registerCombatHooks(); L.E.registerEffectHooks();
  for (const f of hooks) await f(K);
  const kinds = { pc: "Durgan (level 1)", foe: "Orc Warrior" };
  /**
   * A fight: { name: [side ("pc" or "foe"), Initiative, its Attribute (tie), its squad: the name of its first member] }. Returns { c, name: its combatant ... }; `start` false: not begun.
   */
  const table = async (who, { start = true } = {}) => {
    const c = new C.TwoD12Combat(); Object.defineProperty(c, "turns", { value: [], writable: true, configurable: true });
    game.combat = c; game.combats.push(c); game.combats.active = c;
    const out = { c };
    for (const [name, [side, init, attr = 0, squad = ""]] of Object.entries(who)) {
      const a = K.actor(kinds[side], { name }); K.place(a, K.scene.tokens.size * 2, 0); a.token.name = name;
      const x = c.add(a); Object.assign(x, { name, initiative: init }); x.flags[F] = { initAttr: attr, ...(squad ? { init: { squad: (out[squad] ?? x).id } } : {}) }; out[name] = x;
    }
    c.setupTurns();
    if (start) { await c.startCombat(); await L.pause(60); }
    return out;
  };
  const order = c => c.turns.map(x => x.name).join(" ");
  const now = c => `${c.round}:${c.combatant?.name}`;
  /** Falls Unconscious while Down; and gets back up. */
  const down = async x => { await x.actor.update({ "system.damage.bodyNonlethal": x.actor.system.pool }); x.actor.prepareData?.(); await x.actor.toggleStatusEffect("unconscious", { active: true }); await L.pause(30); await C.placesSettled(); };
  const up = async x => { await x.actor.update({ "system.damage.bodyNonlethal": 0 }); await x.actor.deleteEmbeddedDocuments("ActiveEffect", x.actor.effects.filter(e => e.statuses.has("unconscious")).map(e => e.id)); await L.pause(30); await C.placesSettled(); };
  const until = async (c, name, max = 20) => { for (let i = 0; i < max; i++) { await c.nextTurn(); if (c.combatant.name === name) return; } };
  return { ...L, C, PL, table, order, now, down, up, until };
}
