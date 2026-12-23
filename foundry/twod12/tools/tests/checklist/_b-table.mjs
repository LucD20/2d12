// Shared pieces of the n938-* and n944-* tests: the HUD's real drawing (hud.mjs renderHud) into a stand-in element, the sheet's real row, the end
// of a turn through the system's own hooks, the damage and its checks, an answer for the pick window. Nothing here stands in for a rule.
import { kit } from "./_kit.mjs";
import { installStatuses, use } from "./_kit-chain.mjs";
export * from "./_kit.mjs";
export { aim, use, arm, actionOf } from "./_kit-chain.mjs";
const F = "twod12";
export const pause = ms => new Promise(r => setTimeout(r, ms));
/** Waits (up to 3 s) until ask() is true; returns its last answer. */
export async function until(ask, ms = 3000) { const t0 = Date.now(); let r = ask(); while (!r && Date.now() - t0 < ms) { await pause(15); r = ask(); } return r; }

// ---------- just enough of a page for hud.mjs drawHud to write the HUD's HTML into ".hud-main"
class El {
  constructor() { this.innerHTML = ""; this.style = { setProperty() {}, removeProperty() {} }; this.dataset = {}; this.isConnected = true; this.parts = {}; this.children = []; this.parentElement = null; this.childElementCount = 1;
    this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false }; }
  querySelector(s) { if (s === ".lb-go") return { addEventListener: (n, f) => setTimeout(() => f({ preventDefault() {} }), 0) };   // setup.mjs's bar: its Continue is pressed as soon as it shows
    if (/^\.lb-/.test(s)) return new El();
    return [".hud-main", ".hud-ask", ".hud-hot", ".hud-players"].includes(s) && this.id === "twod12-hud" ? (this.parts[s] ??= new El()) : null; }
  querySelectorAll() { return []; }
  append(...c) { for (const x of c) { this.children.push(x); if (x) x.parentElement = this; } }
  appendChild(c) { this.append(c); return c; }
  addEventListener() {} removeEventListener() {} setAttribute() {} getAttribute() { return null; } remove() {} contains() { return false; } closest() { return null; }
  getBoundingClientRect() { return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 }; }
}
const made = [];

/** The kit with the system's statuses, an active GM, and toggleStatusEffect (Foundry's: a status put on or taken off), through the system's createEffect. */
export async function table() {
  const body = new El();
  globalThis.document ??= { body, documentElement: new El(), createElement: () => { const e = new El(); made.push(e); return e; }, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
  const K = await kit(); installStatuses();
  game.user.isActiveGM = true;
  K.setting("hudShow", true); K.setting("hudHotbar", false); K.setting("hudOrder", {});
  K.MiniActor.prototype.toggleStatusEffect ??= async function (id, { active } = {}) {
    const has = this.effects.filter(e => e.statuses.has(id)), on = active ?? !has.length;
    if (!on) { if (has.length) await this.deleteEmbeddedDocuments("ActiveEffect", has.map(e => e.id)); return; }
    if (has.length) return;
    const st = CONFIG.statusEffects.find(s => s.id === id), item = K.item(st?.name ?? "", "conditions") ?? K.raw.conditions.map(j => K.item(j.name, "conditions")).find(i => i.name.toLowerCase().replace(/\s+/g, "-") === id);
    if (item) return (await K.mod("effects")).createEffect(this, item, null);
    return (await this.createEmbeddedDocuments("ActiveEffect", [{ name: st?.name ?? id, statuses: [id] }]))[0];
  };
  // Foundry's preUpdateActor, which the kit's update leaves out: the hooks get the same options object before and after the write (down.mjs reads it)
  const write = K.MiniActor.prototype.update;
  if (!write.pre) { K.MiniActor.prototype.update = async function (changes = {}, options = {}) { if (Hooks.call("preUpdateActor", this, changes, options, "gm") === false) return this; return write.call(this, changes, options); }; K.MiniActor.prototype.update.pre = true; }
  return K;
}
/** The Token HUD of this creature as hud.mjs draws it (its token selected): the HTML. */
export async function hudHtml(K, actor) {
  const H = await K.mod("hud");
  if (!actor.token) K.place(actor, 0, 0);
  actor.sheet ??= await sheetOf(K, actor);
  canvas.tokens.releaseAll(); actor.token.object.control();
  const main = () => made.find(e => e.id === "twod12-hud")?.parts[".hud-main"];
  if (main()) { main().innerHTML = ""; main().__twod12Html = null; }
  H.renderHud();
  await until(() => main()?.innerHTML);
  return main()?.innerHTML ?? "";
}
/** One Action's line of that HTML: { html, name, dist } (its bold name, and its Distance label's text). */
export function hudLine(K, html, id) {
  const m = new RegExp(`<div class="hb-ln[^"]*" data-item-id="${id}"[\\s\\S]*?</div>`).exec(html);
  if (!m) return null;
  return { html: m[0], name: K.text(/<b>([\s\S]*?)<\/b>/.exec(m[0])?.[1]), dist: K.text(/<span class="h3-dist">([\s\S]*?)<\/span>(?=<span class="(?:h3-esc|hb-sts)")/.exec(m[0])?.[1]).replace(/\s+/g, " ") };
}
/** The character sheet's own object for this actor, without its window (actor-sheets.mjs CharacterSheet). */
export async function sheetOf(K, actor) {
  const S = await K.mod("actor-sheets"), sheet = Object.create(S.CharacterSheet.prototype);
  Object.defineProperty(sheet, "actor", { value: actor }); Object.defineProperty(sheet, "document", { value: actor });
  return sheet;
}

// ---------- the turns
/** A started combat in this order (Initiative 30, 20, 10...), every creature with its encounter's AP. `hooks`: also combat.mjs's own hooks (AP at a turn's start and end). */
export async function fight(K, actors, { hooks = false } = {}) {
  const C = await K.mod("combat"), E = await K.mod("effects");
  if (!Hooks.count("combatTurnChange")) { if (hooks) C.registerCombatHooks(); E.registerEffectHooks(); }
  const c = K.combat(...actors);
  c.turns.forEach((t, i) => { t.initiative = 30 - i * 10; });
  await C.encounterAP(c);
  if (hooks) { Hooks.callAll("combatStart", c, {}); await until(() => c.combatant.getFlag(F, "apTurn")); await pause(20); }
  return c;
}
/** End Turn: the next creature's turn, and the hook Foundry calls for it (combatTurnChange, with the turn that ended). */
export async function endTurn(c) {
  const prior = { round: c.round, turn: c.turn, combatantId: c.combatant.id, tokenId: c.combatant.tokenId };
  c.turn += 1; if (c.turn >= c.turns.length) { c.turn = 0; c.round += 1; }
  Hooks.callAll("combatTurnChange", c, prior, {});
  await pause(60);
}
