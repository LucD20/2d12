// Helpers the Ash Cult tests share (n889-kindling, ash-priest, pyre-guard, ash-templar, ash-acolyte, n890-priest, n887-anoint, n887-ashfall).
// They only fill what _kit.mjs leaves out, at run time and for the test's own process (nothing of _kit.mjs is edited):
//   - Regions: canvas.scene.createEmbeddedDocuments("Region") / deleteEmbeddedDocuments, so an Area an Action keeps on the map (a Zone) is a
//     real Region with its flags (template.mjs writes them), read back by areafx.mjs areasNow.
//   - Roll: the kit's Roll totals 0. Here a formula is evaluated for real, every die showing one fixed face (ash.face, 1 by default; never the
//     top face, so nothing explodes): no dice luck, and a flat "[V] 2 Fi" is 2.
//   - The roll window: answered through the system's own test door (rollwindow.mjs askAction: globalThis.__twod12RollDialog), with the GM's
//     "force a Tier" (rolldlg.mjs state.forceTier) so an Action lands on the Tier the test needs. ash.dialogs keeps what each window showed.
//   - A combat whose combatants have their AP and Reaction Point (combat.mjs reads the combatant flags "ap" and "rap").
import { kit } from "./_kit.mjs";

export async function ashKit() {
  const K = await kit();
  if (K.ash) return K;
  const scene = K.scene, F = "twod12";
  const ash = K.ash = { face: 1, tier: 0, dialogs: [], warns: [], stage: null };
  // ---- Regions
  let seq = 0;
  const mkRegion = (data, keep = false) => {
    const own = keep && data._id ? data._id : `reg${++seq}`, r = { id: own, _id: own, toObject() { return JSON.parse(JSON.stringify({ _id: this.id, name: this.name, color: this.color, visibility: this.visibility, shapes: this.shapes, behaviors: this.behaviors, flags: this.flags })); }, documentName: "Region", parent: scene, name: data.name ?? "", color: data.color ?? "", visibility: data.visibility, shapes: data.shapes ?? [], behaviors: data.behaviors ?? [], flags: JSON.parse(JSON.stringify(data.flags ?? {})),
      get uuid() { return `Scene.${scene.id}.Region.${this.id}`; }, get object() { return this; }, isOwner: true, testUserPermission: () => true,
      getFlag(s, k) { return this.flags?.[s]?.[k]; },
      async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; Hooks.callAll("updateRegion", this, { flags: { [s]: { [k]: v } } }, {}, "gm"); return this; },
      async unsetFlag(s, k) { delete this.flags?.[s]?.[k]; Hooks.callAll("updateRegion", this, {}, {}, "gm"); return this; },
      async update(ch = {}, o = {}) { foundry.utils.mergeObject(this, ch); Hooks.callAll("updateRegion", this, foundry.utils.expandObject(ch), o, "gm"); return this; },
      async delete() { await scene.deleteEmbeddedDocuments("Region", [this.id]); return this; } };
    return r;
  };
  scene.createEmbeddedDocuments = async (kind, list = [], options = {}) => {
    if (kind !== "Region") throw new Error(`the Ash kit's scene makes only Regions (asked: ${kind})`);
    const out = list.map(d => mkRegion(d, options.keepId));
    for (const r of out) { scene.regions.set(r.id, r); K.world.byUuid.set(r.uuid, r); }
    for (const r of out) Hooks.callAll("createRegion", r, options, "gm");
    return out;
  };
  scene.deleteEmbeddedDocuments = async (kind, ids = [], options = {}) => {
    const out = [];
    for (const id of ids) { const r = scene.regions.get(id); if (!r) continue; scene.regions.delete(id); K.world.byUuid.delete(r.uuid); out.push(r); }
    for (const r of out) Hooks.callAll("deleteRegion", r, options, "gm");
    return out;
  };
  scene.updateEmbeddedDocuments = async (kind, list = []) => { const out = []; for (const u of list) { const r = scene.regions.get(u._id); if (r) { const { _id, ...rest } = u; out.push(await r.update(rest)); } } return out; };
  // ---- Roll: a real total, every die on one fixed face
  globalThis.Roll = class AshRoll {
    constructor(f) { this.formula = String(f ?? "0"); this.total = 0; this.terms = []; this.dice = []; this._evaluated = false; }
    static create(f) { return new this(f); }
    async evaluate() {
      let total = 0; this.dice = [];
      const re = /([+-]?)\s*(?:(\d*)d(\d+)[a-z!]*|(\d+(?:\.\d+)?))/gi, s = this.formula.replace(/\s+/g, "");
      let m;
      while ((m = re.exec(s))) {
        const sign = m[1] === "-" ? -1 : 1;
        if (m[3]) { const n = Number(m[2]) || 1, faces = Number(m[3]), face = Math.max(1, Math.min(faces - 1, Number(ash.face) || 1)); this.dice.push({ faces, number: n, results: Array.from({ length: n }, () => ({ result: face, active: true })), total: n * face }); total += sign * n * face; }
        else total += sign * Number(m[4]);
      }
      this.total = total; this._evaluated = true; return this;
    }
    async roll() { return this.evaluate(); }
    async toMessage() { return null; }
    async render() { return ""; }
    toJSON() { return { formula: this.formula, total: this.total }; }
  };
  // ---- the roll window, answered by the test
  globalThis.__twod12RollDialog = (inp, RD, o) => {
    const st = RD.newState(inp, o?.state ?? null);
    if (ash.tier) st.forceTier = ash.tier;
    ash.stage?.(st, RD, inp);
    ash.dialogs.push({ name: inp.name, inp, skip: !!o?.skip, state: st });
    return RD.result(inp, st);
  };
  // ---- what the modules warn about (console.warn), kept for a test to read; the lines stay out of the test's output
  const warn = console.warn; console.warn = (...a) => { ash.warns.push(a.map(x => (x instanceof Error ? x.stack : typeof x === "string" ? x : (() => { try { return JSON.stringify(x); } catch (e) { return String(x); } })())).join(" ")); };
  const info = console.info, log = console.log;
  ash.quiet = on => { console.info = on ? () => {} : info; };
  ash.quiet(true);
  ash.log = log; ash.realWarn = warn;
  /** The modules' own "[twod12 Reactions]" console line is kept (what a moment offered, blocked and left out). */
  ash.rxLines = [];
  console.log = (...a) => { if (typeof a[0] === "string" && a[0].startsWith("[twod12 ")) { ash.rxLines.push(a.join(" ")); return; } log(...a); };
  // ---- a combat with AP
  /** A started combat of these actors (each placed first if it has no token), every combatant with 4 AP and its Reaction Point. */
  ash.fight = async (...actors) => {
    const c = K.combat(...actors), C = await K.mod("combat");
    for (const cb of c.turns) { cb.token = cb.actor.token; cb.tokenId = cb.actor.token?.id; cb.flags[F] = { ...(cb.flags[F] ?? {}), ap: C.baseAP ? C.baseAP(cb.actor) : 4, rap: 1 }; if (cb.actor.token) cb.actor.token.combatant = cb; if (cb.actor.token?.object) cb.actor.token.object.combatant = cb; }
    return c;
  };
  /** Whose turn it is. */
  ash.turnOf = actor => { const c = game.combat, i = c.turns.findIndex(x => x.actor === actor); if (i >= 0) c.turn = i; return c.combatant; };
  /** Wait until the detached work (a moment opened after a damage lands, a card's chain) has settled. */
  ash.settle = async (ms = 60) => { for (let i = 0; i < 6; i++) await new Promise(r => setTimeout(r, ms / 6)); };
  /** Target these actors' tokens (and only them) as the user. */
  ash.target = (...actors) => { for (const t of [...game.user.targets]) t.setTarget(false); for (const a of actors) a.token?.object?.setTarget(true); };
  /** The chat messages since a mark (K.messages.length before). */
  ash.since = n => K.messages.slice(n);
  /** A message's card name / kind, for a quick read. */
  ash.cardOf = m => ({ kind: m.flags?.[F]?.cc?.kind ?? (m.flags?.[F]?.rx ? "rx" : m.flags?.[F]?.ccDmg ? "dmg" : ""), name: m.flags?.[F]?.cc?.name ?? m.flags?.[F]?.ccDmg?.name ?? "", text: K.text(m.content) });
  /** A token's move as Foundry tells it: the document is updated and the moveToken hook fires with the movement (origin, destination). */
  ash.move = async (actor, col, row) => {
    const t = actor.token, origin = { x: t.x, y: t.y, elevation: 0 }, destination = { x: col * 100, y: row * 100, elevation: 0 };
    await t.update({ x: destination.x, y: destination.y });
    const movement = { origin, destination, passed: { waypoints: [destination], distance: 0, cost: 0 }, pending: { waypoints: [] }, method: "api", id: `mv${++seq}` };
    for (const fn of [1]) Hooks.callAll("moveToken", t, movement, {}, game.user);
    await ash.settle();
    return movement;
  };
  return K;
}
