// v0.0.779: In-Foundry Auto-Checklist Runner & Staging Engine.
// Runs programmatic verification checks directly inside a live Foundry world (auto-marking Pass/Fail with
// assertions, console errors & debug snapshots) and one-click stages actors, combat, buffs, tokens & UI
// sheets for visual/feel checks. All temporary documents are tagged with flags.twod12.autoTest = true
// so cleanup never touches real world actors, tokens, or combats.
import { moreRecipes } from "./checkrecipes.mjs";
import { moreRecipes2 } from "./checkrecipes2.mjs";   // v0.0.812: the second set
import { moreRecipes3 } from "./checkrecipes3.mjs";   // v0.0.861: the third set (data and Techniques)
import { stageRecipes } from "./checkstage.mjs";      // v0.0.897: bespoke per-test staging recipes
const F = "twod12";
const FOLDER_NAME = "__AutoTest";
const flatOf = list => (list?.groups ?? []).flatMap(g => g.items.map(it => ({ ...it, group: g.name })));
const verNum = v => String(v ?? "").replace(/^v/, "").split(".").reduce((n, x) => n * 1000 + (Math.trunc(Number(x)) || 0), 0);
const itemState = (it, res) => {
  const r = res?.[it?.id];
  const older = Boolean(r?.ver && it?.v && verNum(r.ver) < verNum(it.v));
  return r && (Number(r.rev) || 1) === (Number(it.rev) || 1) && !older && ["pass", "fail", "skip"].includes(r.r) ? r.r : "open";
};

/** Known compendium PC and NPC names (used to smart-stage any checklist item from its Do: text). */
export const KNOWN_PCS = [
  "Aveline (level 1)",
  "Durgan (level 1)",
  "Sylwen (level 1)",
  "Kaela (level 1)",
  "Tobin (level 1, Cheap Distraction)",
  "Tobin (level 1)",
  "Durnik Hearthguard (level 1)",
  "Thaugrim (level 1)",
  "Tirza (level 1)",
  "Ragde (level 1)"
];
export const KNOWN_NPCS = [
  "Orc Warrior",
  "Goblin Sneak",
  "Grave Wisp",
  "Ogre Chieftain",
  "Ash Acolyte",
  "Ash Priest",
  "Pyre Guard",
  "Ash Templar",
  "Wolf"
];
export const KNOWN_ACTORS = [...KNOWN_PCS, ...KNOWN_NPCS];
const isNpcName = n => KNOWN_NPCS.includes(n);
const shortOf = n => String(n).replace(/\s*\(.*$/, "").trim().toLowerCase();

/** Pure: extracts unique known compendium actor names mentioned in a test's Do: text (bolded or plain). */
export function extractActors(doText = "") {
  const text = String(doText ?? "");
  const found = [];
  const seen = new Set();
  const boldRe = /\*\*(.+?)\*\*/g;
  let m;
  while ((m = boldRe.exec(text)) !== null) {
    const raw = m[1].trim().toLowerCase();
    const sing = raw.replace(/s$/, "");
    const hit = KNOWN_ACTORS.find(n => n.toLowerCase() === raw || n.toLowerCase() === sing)
      ?? KNOWN_PCS.find(n => shortOf(n) === raw && n !== "Tobin (level 1, Cheap Distraction)");
    if (hit && !seen.has(hit)) { seen.add(hit); found.push(hit); }
  }
  if (!found.length) {
    const lower = text.toLowerCase();
    for (const n of KNOWN_ACTORS) {
      if (lower.includes(n.toLowerCase()) && !seen.has(n)) {
        if (n === "Tobin (level 1)" && seen.has("Tobin (level 1, Cheap Distraction)")) continue;
        seen.add(n);
        found.push(n);
      }
    }
  }
  return found;
}

/** Pure: builds a smart staging plan from a test's Do: text, inferring generic enemies/allies/copies, spacing, and actor/target roles. */
export function extractStagePlan(doText = "") {
  const text = String(doText ?? "");
  const lower = text.toLowerCase();
  const explicit = extractActors(text);
  const spawns = explicit.map(name => ({ key: name, name, side: isNpcName(name) ? "npc" : "pc" }));
  const hasName = n => spawns.some(s => s.name === n);
  const pcs = () => spawns.filter(s => s.side === "pc");
  const npcs = () => spawns.filter(s => s.side === "npc");

  // Infer a generic enemy (Orc Warrior, or Grave Wisp if "wisp" appears) when Do: mentions enemy/target/creature or an offensive action with no NPC yet
  const needsEnemy = /\b(an enemy|enemy's|enemies|the target|a creature|someone|uses|hits|strikes|casts|attacks|places)\b/i.test(text);
  if (!npcs().length && (needsEnemy || pcs().length > 0)) {
    const pick = /\bwisp\b/i.test(text) ? "Grave Wisp" : (/\bgoblin\b/i.test(text) ? "Goblin Sneak" : "Orc Warrior");
    spawns.push({ key: pick, name: pick, side: "npc", inferred: true });
  }

  // Infer a PC when Do: mentions "a PC" / "a creature" with only NPCs, or an ally PC when "an ally" appears with <= 1 PC
  const needsPc = /\b(a pc|pc's|the pc)\b/i.test(text) || (!pcs().length && npcs().length > 0);
  if (needsPc && !pcs().length) {
    spawns.push({ key: "Aveline (level 1)", name: "Aveline (level 1)", side: "pc", inferred: true });
  }
  if (/\b(an ally|ally of|ally's)\b/i.test(text) && pcs().length < 2) {
    const ally = hasName("Aveline (level 1)") ? "Durgan (level 1)" : "Aveline (level 1)";
    spawns.push({ key: ally, name: ally, side: "pc", inferred: true });
  }

  // Infer a second goblin ally, second wisp, second acolyte, or second orc if mentioned
  if (/\bgoblin ally\b/i.test(text) && hasName("Goblin Sneak")) {
    spawns.push({ key: "Goblin Sneak #2", name: "Goblin Sneak", side: "npc", inferred: true });
  } else if (/\bsecond wisp\b/i.test(text) && hasName("Grave Wisp")) {
    spawns.push({ key: "Grave Wisp #2", name: "Grave Wisp", side: "npc", inferred: true });
  } else if (/\bsecond acolyte\b/i.test(text) && hasName("Ash Acolyte")) {
    spawns.push({ key: "Ash Acolyte #2", name: "Ash Acolyte", side: "npc", inferred: true });
  } else for (const n of KNOWN_NPCS) if (hasName(n) && new RegExp(`\\btwo\\s+\\*\\*${n}s\\*\\*`, "i").test(text)) {   // v0.0.949: "two **Goblin Sneaks**", any of them
    spawns.push({ key: `${n} #2`, name: n, side: "npc", inferred: true });
  }

  // Smart distance between sides
  let distance = 2;
  const distM = lower.match(/\b(?:within|from)\s+(\d+)\s+squares?\b/) ?? lower.match(/\b(\d+)\s+squares?\s+away\b/);
  if (/\b(adjacent|next to)\b/i.test(text)) distance = 1;
  else if (distM) distance = Math.min(8, Math.max(1, Number(distM[1]) || 2));

  // Decide acting token vs target token: if Do: leads with an enemy/NPC acting, select the NPC and target the PC
  const npcLeads = /^(?:when\s+|in combat,\s*have\s+)?(?:an?\s+enemy|(?:the|an?)\s+\*\*(?:orc|goblin|grave|ogre|ash|pyre|wolf))/i.test(text.trim());
  const pcList = pcs(), npcList = npcs();
  const actorKey = npcLeads ? (npcList[0]?.key ?? spawns[0]?.key ?? null) : (pcList[0]?.key ?? spawns[0]?.key ?? null);
  const targetKey = npcLeads ? (pcList[0]?.key ?? spawns[1]?.key ?? null) : (npcList[0]?.key ?? spawns.find(s => s.key !== actorKey)?.key ?? null);
  const combat = /\b(combat|turn|round|reaction|down|strike|move|bloodied|strained|uses|casts|hits|shoves|trip)\b/i.test(text);

  return { spawns, distance, actorKey, targetKey, combat };
}

const escRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Pure: dynamically matches an Action on `actor.items` mentioned in `doText` (zero hardcoded card names). */
export function matchActionInDo(actor, doText = "") {
  const text = String(doText ?? "");
  const items = [...(actor?.items ?? [])].filter(i => i?.type === "action" && i?.name);
  if (!items.length || !text.trim()) return null;
  // Prefer non-reaction actions first, then longer names so specific actions win over short words
  const sorted = items.sort((a, b) => {
    const ar = a.system?.reaction ? 1 : 0, br = b.system?.reaction ? 1 : 0;
    if (ar !== br) return ar - br;
    return String(b.name).length - String(a.name).length;
  });
  for (const item of sorted) {
    const nm = String(item.name).trim();
    if (nm.length < 3) continue;
    const re = new RegExp(`(?:(\\d+)\\s*AP\\s+)?\\b${escRe(nm)}\\b`, "i");
    const m = text.match(re);
    if (m) return { item, ap: m[1] ? Number(m[1]) : null };
  }
  return null;
}

/** Pure: lightweight assertion collector for automated checklist runs. */
export function makeAssertions() {
  const checks = [];
  const check = (name, ok, detail = "") => {
    const pass = Boolean(ok);
    checks.push({ name: String(name), pass, detail: String(detail ?? "") });
    return pass;
  };
  const equal = (name, actual, expected) =>
    check(name, actual === expected, actual === expected ? "" : `got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
  const passed = () => checks.filter(c => c.pass).length;
  const failed = () => checks.filter(c => !c.pass);
  const allPassed = () => checks.length > 0 && failed().length === 0;
  const summary = () => {
    const failList = failed();
    if (!failList.length) return `Auto: ${checks.length}/${checks.length} checks passed`;
    const first = failList.slice(0, 3).map(f => f.detail ? `${f.name} (${f.detail})` : f.name).join("; ");
    const more = failList.length > 3 ? ` (+${failList.length - 3} more)` : "";
    return `Auto failed (${failList.length}/${checks.length}): ${first}${more}`;
  };
  return { checks, check, equal, passed, failed, allPassed, summary };
}

/** Pure: formats an auto-run note concisely for testResults. */
export function formatAutoNote(res) {
  if (!res) return "";
  if (res.note) return String(res.note);
  return res.ok ? "Auto: passed" : "Auto: failed";
}

// ---- Live Foundry Helpers ----------------------------------------------------------------------------------

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function waitFor(fn, { timeout = 1600, interval = 40 } = {}) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { const v = fn(); if (v) return v; } catch (e) { /* keep polling */ }
    await sleep(interval);
  }
  try { return fn() || null; } catch (e) { return null; }
}

async function findCompendiumDoc(packIds, name) {
  const lower = String(name ?? "").toLowerCase();
  for (const pid of packIds) {
    const pack = game.packs?.get?.(pid);
    if (!pack) continue;
    const idx = await pack.getIndex();
    const hit = idx.find(e => String(e.name ?? "").toLowerCase() === lower)
      ?? idx.find(e => String(e.name ?? "").toLowerCase().startsWith(lower));
    if (hit) return pack.getDocument(hit._id);
  }
  return null;
}

async function ensureAutoFolder() {
  const existing = game.folders?.find?.(f => f.type === "Actor" && f.name === FOLDER_NAME && f.getFlag?.(F, "autoTest"));
  if (existing) return existing;
  try {
    return await Folder.create({ name: FOLDER_NAME, type: "Actor", color: "#7a683f", flags: { [F]: { autoTest: true } } });
  } catch (e) { return null; }
}

/** Counts currently staged temporary autoTest documents in the world/active scene. */
export function countStaged() {
  try {
    const actors = game.actors?.filter?.(a => a.getFlag?.(F, "autoTest"))?.length ?? 0;
    const tokens = canvas?.scene?.tokens?.filter?.(t => t.getFlag?.(F, "autoTest"))?.length ?? 0;
    const combats = game.combats?.filter?.(c => c.getFlag?.(F, "autoTest"))?.length ?? 0;
    const items = game.items?.filter?.(i => i.getFlag?.(F, "autoTest"))?.length ?? 0;
    return actors + tokens + combats + items;
  } catch (e) { return 0; }
}

/** Deletes all temporary documents tagged with flags.twod12.autoTest = true. */
export async function cleanupStaged() {
  let removed = 0;
  try {
    // v0.0.796 (Lucas's report of v0.0.795: "The Actor … does not exist", "reading '_id'"): a combat's turn-start work still writing to the staged
    // actors when they were deleted. Let it settle before the combat goes, and the combat's end before the actors go.
    const combats = game.combats?.filter?.(c => c.getFlag?.(F, "autoTest")) ?? [];
    if (combats.length) await sleep(500);
    for (const c of combats) { try { await c.delete(); removed++; } catch (e) { /* gone */ } }
    if (combats.length) await sleep(800);
    const tokens = canvas?.scene?.tokens?.filter?.(t => t.getFlag?.(F, "autoTest")) ?? [];
    if (tokens.length && canvas?.scene) {
      try { await canvas.scene.deleteEmbeddedDocuments("Token", tokens.map(t => t.id)); removed += tokens.length; } catch (e) { /* gone */ }
    }
    const actors = game.actors?.filter?.(a => a.getFlag?.(F, "autoTest")) ?? [];
    for (const a of actors) {
      try { await a.sheet?.close?.(); } catch (e) { /* ok */ }
      try { await a.delete(); removed++; } catch (e) { /* gone */ }
    }
    const items = game.items?.filter?.(i => i.getFlag?.(F, "autoTest")) ?? [];
    for (const it of items) { try { await it.delete(); removed++; } catch (e) { /* gone */ } }
    const folders = game.folders?.filter?.(f => f.getFlag?.(F, "autoTest")) ?? [];
    for (const f of folders) { try { await f.delete(); } catch (e) { /* gone */ } }
  } catch (e) { console.warn("twod12 | auto-checklist cleanup warning", e); }
  return removed;
}

/** Staging context passed to every recipe's `run(ctx, assert)` and `stage(ctx)`. */
class StageContext {
  constructor() {
    this.actors = new Map();
    this.tokens = new Map();
    this.windows = [];
    this.combat = null;
    this.cleanups = [];
  }

  hasScene() {
    return Boolean(canvas?.scene);
  }

  gridOrigin() {
    const gs = canvas?.scene?.grid?.size || 100;
    const rect = canvas?.dimensions?.sceneRect ?? { x: 0, y: 0, width: gs * 10, height: gs * 10 };
    const cx = Math.floor((rect.x + rect.width / 2) / gs) * gs;
    const cy = Math.floor((rect.y + rect.height / 2) / gs) * gs;
    return { gs, cx, cy };
  }

  /** Imports a compendium PC/NPC as a tagged temporary Actor and places a tagged Token on the active scene. */
  async spawn(name, { key = name, col = 0, row = 0, placeToken = true } = {}) {
    if (this.actors.has(key)) {
      return { actor: this.actors.get(key), tokenDoc: this.tokens.get(key) ?? null, token: this.tokens.get(key)?.object ?? null };
    }
    const src = await findCompendiumDoc([`${F}.pcs`, `${F}.npcs`], name);
    if (!src) throw new Error(`Compendium actor not found: ${name}`);
    const folder = await ensureAutoFolder();
    const data = src.toObject();
    delete data._id;
    if (key !== name) data.name = key;
    data.folder = folder?.id ?? null;
    data.flags = foundry.utils.mergeObject(data.flags ?? {}, { [F]: { autoTest: true } });
    const actor = await Actor.create(data);
    this.actors.set(key, actor);
    let tokenDoc = null;
    if (placeToken && canvas?.scene) {
      const { gs, cx, cy } = this.gridOrigin();
      const td = await actor.getTokenDocument({
        x: cx + col * gs,
        y: cy + row * gs,
        actorLink: true,
        flags: { [F]: { autoTest: true } }
      });
      const [created] = await canvas.scene.createEmbeddedDocuments("Token", [td.toObject()]);
      tokenDoc = created ?? null;
      this.tokens.set(key, tokenDoc);
      await waitFor(() => tokenDoc?.object && !tokenDoc.object.destroyed, { timeout: 1000 });
    }
    return { actor, tokenDoc, token: tokenDoc?.object ?? null };
  }

  /** Creates a tagged Combat with the spawned tokens and starts it. */
  async startCombat(names = null) {
    if (!canvas?.scene) return null;
    const list = (names ?? [...this.tokens.keys()]).map(n => this.tokens.get(n)).filter(Boolean);
    if (!list.length) return null;
    const combat = await Combat.create({ scene: canvas.scene.id, active: true, flags: { [F]: { autoTest: true } } });
    await combat.createEmbeddedDocuments("Combatant", list.map(t => ({
      tokenId: t.id, sceneId: canvas.scene.id, actorId: t.actorId
    })));
    await combat.startCombat();
    this.combat = combat;
    await sleep(600);   // v0.0.796: the first turn's start (its Effects, its AP) settles before the recipe acts
    return combat;
  }

  /** Controls (selects) a spawned token on the canvas. */
  async select(name) {
    const tok = this.tokens.get(name)?.object;
    if (!tok) return null;
    tok.control({ releaseOthers: true });
    await sleep(90);
    return tok;
  }

  /** Targets a spawned token on the canvas. */
  async target(name, { releaseOthers = true } = {}) {
    const tok = this.tokens.get(name)?.object;
    if (!tok) return null;
    tok.setTarget(true, { releaseOthers, groupSelection: false });
    await sleep(90);
    return tok;
  }

  /** Releases all controlled and targeted tokens. */
  async clearSelection() {
    try { canvas?.tokens?.releaseAll?.(); } catch (e) { /* ok */ }
    try {
      for (const t of [...(game.user?.targets ?? [])]) t.setTarget(false, { releaseOthers: false });
    } catch (e) { /* ok */ }
    await sleep(60);
  }

  /** Opens an Actor or Item sheet and waits for its DOM element; tracks it for auto-cleanup. */
  async openSheet(doc, { tab = "" } = {}) {
    if (!doc?.sheet) return null;
    await doc.sheet.render({ force: true });
    const el = await waitFor(() => doc.sheet?.element, { timeout: 1800 });
    this.windows.push(doc.sheet);
    if (el && tab) {
      const btn = el.querySelector(`[data-tab="${tab}"]`);
      if (btn) { btn.click(); await sleep(100); }
    }
    return el;
  }

  /** Applies a compendium Effect or Condition by name or predicate onto a staged actor. */
  async applyEffect(actor, effectNameOrPred, opts = {}) {
    let item = null;
    if (typeof effectNameOrPred === "function") {
      for (const pid of [`${F}.effects`, `${F}.conditions`]) {
        const pack = game.packs?.get?.(pid);
        if (!pack) continue;
        const docs = await pack.getDocuments();
        item = docs.find(effectNameOrPred) ?? null;
        if (item) break;
      }
    } else {
      item = await findCompendiumDoc([`${F}.effects`, `${F}.conditions`], effectNameOrPred);
    }
    if (!item) return null;
    const { createEffect } = await import("./effects.mjs");
    const { origin = actor, ...rest } = opts ?? {};
    return createEffect(actor, item, origin, rest);
  }

  /** Drops a compendium weapon onto a staged actor (bringing its Technique), wields it, and optionally sets its Mastery. */
  async dropWeapon(actor, name, { hand = "main", mastery = null } = {}) {
    const src = await findCompendiumDoc([`${F}.weapons`], name);
    if (!src) return null;
    const had = new Set(actor.items.map(i => i.id));
    const { handleDrop } = await import("./grants.mjs");
    await handleDrop(actor, src);
    const w = (actor.itemTypes?.weapon ?? []).find(i => !had.has(i.id) && i.name.toLowerCase() === src.name.toLowerCase())
      ?? (actor.itemTypes?.weapon ?? []).find(i => !had.has(i.id)) ?? null;
    if (!w) return null;
    if (hand === "main") {
      for (const o of actor.itemTypes?.weapon ?? []) if (o.id !== w.id && o.system?.wielded) await o.update({ "system.wielded": false });
    }
    await w.update({ "system.wielded": true, "system.hand": hand === "off" ? "off" : "" });
    if (mastery != null) {
      const M = await import("./mastery.mjs");
      const group = M.groupOf(w);
      if (group) await actor.setFlag(F, "mastery", { ...M.masteryOf(actor), [M.masteryKey(group)]: { name: group, value: mastery } });
    }
    return w;
  }

  /** Takes off any worn armor on a staged actor and equips a compendium armor by name. */
  async wearArmor(actor, name) {
    const src = await findCompendiumDoc([`${F}.weapons`], name);
    if (!src) return null;
    for (const ar of actor.itemTypes?.armor ?? []) if (ar.system?.worn) await ar.update({ "system.worn": false });
    const data = src.toObject();
    delete data._id;
    data.system = foundry.utils.mergeObject(data.system ?? {}, { worn: true });
    const [created] = await actor.createEmbeddedDocuments("Item", [data]);
    return created ?? null;
  }

  /** Drops a compendium Item (Feature, Talent, Action, etc.) onto a staged actor via handleDrop. */
  async dropItem(actor, packIds, nameOrPred) {
    let src = null;
    if (typeof nameOrPred === "function" || nameOrPred instanceof RegExp) {
      const pred = typeof nameOrPred === "function" ? nameOrPred : d => nameOrPred.test(d.name ?? "");
      for (const pid of packIds) {
        const pack = game.packs?.get?.(pid);
        if (!pack) continue;
        const docs = await pack.getDocuments();
        src = docs.find(pred) ?? null;
        if (src) break;
      }
    } else {
      src = await findCompendiumDoc(packIds, nameOrPred);
    }
    if (!src) return null;
    const { handleDrop } = await import("./grants.mjs");
    await handleDrop(actor, src);
    return actor.items.find(i => i.name.toLowerCase() === src.name.toLowerCase()) ?? null;
  }

  /** Creates a temporary tagged world Effect item (deleted automatically by Clean). */
  async createWorldEffect(name, rules = []) {
    return Item.create({
      name,
      type: "effect",
      system: { rules },
      flags: { [F]: { autoTest: true } }
    });
  }

  /** Sets Bloodied, Strained, or Surge state on a staged actor. */
  async setHealth(actor, { bloodied = false, strained = false, surge = null } = {}) {
    const patch = {};
    if (bloodied) {
      const maxV = Number(actor.system?.bdt ?? actor.system?.vigor) || 20;
      patch["system.damage.bodyLethal"] = Math.ceil(maxV / 2);
    }
    if (strained) {
      const maxR = Number(actor.system?.mdt ?? actor.system?.resolve) || 20;
      patch["system.damage.mindLethal"] = Math.ceil(maxR / 2);
    }
    if (surge != null) patch["system.surge"] = Math.max(0, Math.trunc(Number(surge)) || 0);
    if (Object.keys(patch).length) await actor.update(patch);
  }

  /** Applies the first compendium shield/AD defense buff effect onto a staged actor. */
  async applyAdBuff(actor) {
    return this.applyEffect(actor, d => d.type === "effect" && /shield/i.test(d.name ?? ""));
  }

  /** Grants Guard to a staged actor. */
  async grantGuard(actor, value) {
    const { grantGuardEffect } = await import("./effects.mjs");
    return grantGuardEffect(actor, value);
  }

  /** Registers an extra cleanup callback (e.g. closing an overlay or restoring a toggle). */
  onCleanup(fn) {
    if (typeof fn === "function") this.cleanups.push(fn);
  }

  async cleanup() {
    for (const fn of this.cleanups.reverse()) {
      try { await fn(); } catch (e) { /* ok */ }
    }
    for (const w of this.windows) {
      try { await w?.close?.(); } catch (e) { /* ok */ }
    }
    await this.clearSelection();
    await cleanupStaged();
  }
}

// ---- Recipes -----------------------------------------------------------------------------------------------
// Each recipe key matches a test `id` in foundry/to-test.md.
//   mode: "auto" (automated verification + stage), "stage" (one-click scene/UI staging for visual/feel checks)
//   run(ctx, a): async function performing assertions with `a.check(...)` / `a.equal(...)`
//   stage(ctx): async function setting up the live world for Lucas to inspect

export const RECIPES = {
  "batch-1-editors-and-dmgwin": {
    mode: "stage",
    summary: "Verifies Fireblood Code View Escape, Target Glance NPC size, and Damage Window guards",
    async stage(ctx) {
      const { actor: kaela } = await ctx.spawn("Kaela (level 1)", { col: -2, row: 0 });
      await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Durgan (level 1)", { col: -1, row: 1 });
      await ctx.spawn("Orc Warrior", { col: 3, row: 0 });
      await ctx.select("Sylwen (level 1)");
      await ctx.target("Orc Warrior");
      const fireblood = kaela.items.find(i => /fireblood/i.test(i.name));
      if (fireblood) await ctx.openSheet(fireblood, { tab: "details" });
    }
  },

  "batch-3-ergonomics-and-css": {
    mode: "stage",
    summary: "Verifies Target Glance range/ping, 2d12 Tools Escape, Range Rings toggle & Combat Strip chrome",
    async stage(ctx) {
      const { actor: aveline } = await ctx.spawn("Aveline (level 1)", { col: -3, row: 1 });
      await ctx.spawn("Sylwen (level 1)", { col: -2, row: 0 });
      const { actor: orc } = await ctx.spawn("Orc Warrior", { col: 4, row: 0 });
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: -2, row: 2 });
      await ctx.spawn("Goblin Sneak", { col: 2, row: 2 });
      await ctx.applyAdBuff(durgan);
      await ctx.startCombat();
      await ctx.select("Sylwen (level 1)");
      await ctx.target("Orc Warrior");
      await ctx.openSheet(aveline, { tab: "skills" });
      await ctx.openSheet(orc, { tab: "builder" });
    }
  },

  "batch-a-ui-stability": {
    mode: "stage",
    summary: "Verifies Durgan buffed AD green class, HUD popover Escape & Tools drawer outside-click close",
    async stage(ctx) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: -1, row: 0 });
      await ctx.spawn("Aveline (level 1)", { col: -1, row: 1 });
      await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
      await ctx.applyAdBuff(durgan);
      await ctx.startCombat();
      await ctx.select("Durgan (level 1)");
      await ctx.openSheet(durgan);
    }
  },

  "ai-hints-gone": {
    mode: "stage",
    summary: "Verifies Action and Effect Details sheets show zero banned grey hint lines",
    async stage(ctx) {
      const { actor: aveline } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
      const { actor: kaela } = await ctx.spawn("Kaela (level 1)", { placeToken: false });
      const actDoc = aveline.items.find(i => i.type === "action" && (i.system?.versions?.length ?? 0) > 1) ?? aveline.items.find(i => i.type === "action");
      const fxDoc = kaela.items.find(i => /fireblood/i.test(i.name));   // a Feature since v0.0.604
      if (actDoc) await ctx.openSheet(actDoc, { tab: "details" });
      if (fxDoc) await ctx.openSheet(fxDoc, { tab: "details" });
    }
  },

  "rx7d-editor": {
    mode: "stage",
    summary: "Verifies Rebuke Reaction listing keywords and + distance increment (2 -> 3 squares)",
    async stage(ctx) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 3, row: 0 });
      await ctx.startCombat();
      const rebuke = durgan.items.find(i => i.type === "action" && /^rebuke$/i.test(i.name));
      if (rebuke) await ctx.openSheet(rebuke, { tab: "details" });
    }
  },

  "rx7d-code": {
    mode: "stage",
    summary: "Verifies Rebuke Reaction Code View rejects unknown 'within' key and disables Save",
    async stage(ctx) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { placeToken: false });
      const rebuke = durgan.items.find(i => i.type === "action" && /^rebuke$/i.test(i.name));
      if (rebuke) {
        const el = await ctx.openSheet(rebuke, { tab: "details" });
        el?.querySelector('[data-fr="code"]')?.click();
      }
    }
  },

  "rx7b-load": {
    mode: "stage",
    summary: "Verifies Shield of Faith Reaction sheet renders stored trigger (Damage, Strike, half)",
    async stage(ctx) {
      const { actor: aveline } = await ctx.spawn("Aveline (level 1)", { col: -1, row: 0 });
      await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
      await ctx.startCombat();
      const sof = aveline.items.find(i => i.type === "action" && /shield of faith/i.test(i.name));
      if (sof) await ctx.openSheet(sof, { tab: "details" });
    }
  },

  "rx7b-guard": {
    mode: "stage",
    summary: "Verifies Durgan Guard 20 setup and Shield of Faith trigger stored cleanly",
    async stage(ctx) {
      await ctx.spawn("Aveline (level 1)", { col: -1, row: 0 });
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
      await ctx.startCombat();
      await ctx.grantGuard(durgan, 20);
    }
  },

  "last-gasp": {
    mode: "stage",
    summary: "Verifies Grave Wisp shows Last Gasp trait and Dying Flare has a stored Down trigger",
    async stage(ctx) {
      await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Grave Wisp", { col: 1, row: 0 });
      await ctx.spawn("Tobin (level 1)", { col: -2, row: 1 });
      await ctx.startCombat();
      await ctx.select("Sylwen (level 1)");
      await ctx.target("Grave Wisp");
    }
  },

  "log-map": {
    mode: "stage",
    summary: "Verifies Encounter Log JSON exports map.grid (# borders) and walls on a square-grid scene",
    async stage(ctx) {
      await ctx.spawn("Kaela (level 1)", { col: -1, row: 0 });
      await ctx.spawn("Goblin Sneak", { col: 2, row: 0 });
      await ctx.startCombat();
      const { toggleEncounterLog } = await import("./enclog.mjs");
      toggleEncounterLog();
    }
  },

  "batch-2-audio-and-feedback": {
    mode: "stage",
    summary: "Stages Aveline, Durgan (Guard 5), Orc Warrior & Goblin Sneak in combat for audio/beat check",
    async stage(ctx) {
      await ctx.spawn("Aveline (level 1)", { col: -1, row: 0 });
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: -1, row: 1 });
      await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
      await ctx.spawn("Goblin Sneak", { col: 1, row: 1 });
      await ctx.startCombat();
      await ctx.grantGuard(durgan, 5);
      await ctx.select("Aveline (level 1)");
      await ctx.target("Orc Warrior");
    }
  },

  "batch-b-motion-perf": {
    mode: "stage",
    summary: "Stages Orc Warrior with 3 conditions, Aveline, and enables Light Levels overlay",
    async stage(ctx) {
      await ctx.spawn("Aveline (level 1)", { col: -1, row: 0 });
      const { actor: orc } = await ctx.spawn("Orc Warrior", { col: 2, row: 0 });
      await ctx.startCombat();
      for (const cond of ["Daunted", "Vulnerable", "Frightened"]) await ctx.applyEffect(orc, cond);
      const { toggle } = await import("./lightoverlay.mjs");
      toggle(true);
    }
  },

  "rx7d-light": {
    mode: "stage",
    summary: "Opens Durgan's Rebuke Reaction section for Light theme visual check (v0.0.793: Drop & Absorb left the game)",
    async stage(ctx) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { placeToken: false });
      const item = durgan.items.find(i => i.type === "action" && /rebuke/i.test(i.name));
      if (item) await ctx.openSheet(item, { tab: "details" });
    }
  },

  // v0.0.897: bespoke per-test staging recipes (Party 1, Ash Cult, gear, Mastery, Features, custom test items)
  ...stageRecipes(),
  // v0.0.795 (Lucas: "Make the automation of the current checklist, the ones you dont need my input"): checkrecipes.mjs
  ...moreRecipes({ sleep, waitFor, findCompendiumDoc }),
  ...moreRecipes2({ sleep, waitFor, findCompendiumDoc }),
  ...moreRecipes3({ sleep, waitFor, findCompendiumDoc })
};

// ---- Pure Capability & Planning API ------------------------------------------------------------------------

/** Pure: returns the registered recipe for a test id, or null. */
export const recipeFor = id => RECIPES[id] ?? null;

/** Pure: describes what automated actions are available for a checklist item. */
export function capabilitiesFor(item) {
  if (!item) return { canAuto: false, canStage: false, actors: [], summary: "" };
  const rec = recipeFor(item.id);
  const plan = extractStagePlan(item.do);
  const actors = plan.spawns.map(s => s.name);
  const canAuto = Boolean(rec?.run);
  const canStage = Boolean(rec?.stage) || plan.spawns.length > 0;
  const summary = rec?.summary ?? (actors.length ? `Stage ${actors.join(", ")}` : "");
  return { canAuto, canStage, actors, summary };
}

/** Pure: summarizes auto-runnable and stageable tests for a checklist + results map. */
export function autoPlan(list, res = {}) {
  const all = flatOf(list);
  const autoIds = [], openAutoIds = [], stageIds = [];
  for (const it of all) {
    const cap = capabilitiesFor(it);
    if (cap.canAuto) {
      autoIds.push(it.id);
      if (itemState(it, res) === "open") openAutoIds.push(it.id);
    }
    if (cap.canStage) stageIds.push(it.id);
  }
  return { autoIds, openAutoIds, stageIds, total: all.length };
}

// ---- Live Runner Entry Points ------------------------------------------------------------------------------

/** Runs one automated checklist test, cleans up afterwards, and returns { ok, note, errors }. */
export async function runAutoTest(item, { errorsSince = () => [] } = {}) {
  const rec = recipeFor(item?.id);
  if (!rec?.run) return { ok: false, note: `No automated runner for ${item?.id ?? "?"}`, errors: [] };
  const ctx = new StageContext();
  const a = makeAssertions();
  const startedAt = Date.now();
  // v0.0.801 (the report of v0.0.799: Foundry's own "#postNotification" TypeError during p1b-card and p1b-doomed): the notifications a test posts are
  // kept and shown with its result, so a report says which one it was (they don't fail the test by themselves)
  const notes = [], N = globalThis.ui?.notifications, notify0 = N?.notify;
  // v0.0.804 (the report of v0.0.803: nothing was caught through notify): info, warn and error are caught too
  const wrapped = ["info", "warn", "error"].filter(k => N && typeof N[k] === "function").map(k => { const f0 = N[k]; N[k] = function (message, ...rest) { try { notes.push({ t: `notification (${k}): ${String(message).slice(0, 200)}` }); } catch (e) { /* never break it */ } return f0.call(this, message, ...rest); }; return [k, f0]; });
  // v0.0.804 (the report of v0.0.803: "Run open auto" left a line, a ring and a faint circle on the map): the Regions, templates and drawings a test
  // makes (an Area's) are deleted with its tokens
  const made = [], hookIds = ["Region", "MeasuredTemplate", "Drawing"].map(t => [`create${t}`, Hooks.on(`create${t}`, d => { if (d?.parent === canvas?.scene) made.push([t, d.id]); })]);
  if (N && typeof notify0 === "function") N.notify = function (message, type, ...rest) { try { notes.push({ t: `notification (${type ?? "info"}): ${String(message).slice(0, 200)}` }); } catch (e) { /* never break it */ } return notify0.call(this, message, type, ...rest); };
  try {
    await rec.run(ctx, a);
  } catch (err) {
    a.check("No uncaught exception", false, err?.message ?? String(err));
  } finally {
    if (N && notify0) N.notify = notify0;
    for (const [k, f0] of wrapped) N[k] = f0;
    for (const [h, id] of hookIds) Hooks.off(h, id);
    await ctx.cleanup();
    for (const t of ["Region", "MeasuredTemplate", "Drawing"]) { const ids = made.filter(m => m[0] === t).map(m => m[1]).filter(id => canvas?.scene?.getEmbeddedCollection?.(t)?.get?.(id));
      if (ids.length) try { await canvas.scene.deleteEmbeddedDocuments(t, ids); } catch (e) { /* gone */ } }
    // v0.0.812 (n802-leftover): a test that made any reads that none of them is left
    if (made.length) {
      await sleep(150);
      const left = made.filter(([t, id]) => canvas?.scene?.getEmbeddedCollection?.(t)?.get?.(id)).map(([t, id]) => `${t} ${canvas.scene.getEmbeddedCollection(t).get(id)?.name || id}`);
      a.check("Nothing it made is left on the map (Regions, templates, drawings)", !left.length, left.join(", "));
    }
  }
  // v0.0.804: Foundry's own "#postNotification" TypeError (its notification area, not the test's subject) is listed, not counted
  const all = errorsSince(startedAt), core = e => /#postNotification/.test(String(e?.t ?? e?.message ?? e?.text ?? JSON.stringify(e ?? "")));
  const errs = all.filter(e => !core(e)), coreErrs = all.filter(core).map(e => ({ t: `Foundry core, not counted: ${String(e?.t ?? e?.message ?? e?.text ?? "").slice(0, 160)}` }));
  a.check("Zero console errors", errs.length === 0, errs.length ? `${errs.length} console error(s)` : "");
  return { ok: a.allPassed(), note: a.summary(), errors: [...errs, ...coreErrs, ...notes], checks: a.checks };
}

/** Stages a checklist item on the active scene / UI and leaves it ready for Lucas to inspect (act: also trigger the matched Action). */
export async function stageTest(item, { act = false } = {}) {
  if (!item) return { ok: false, message: "No test selected." };
  const rec = recipeFor(item.id);
  const ctx = new StageContext();
  await cleanupStaged();
  try {
    let actingKey = null;
    let label = item.title;
    if (rec?.stage) {
      await rec.stage(ctx);
      actingKey = canvas?.tokens?.controlled?.[0]?.actor?.name ?? [...ctx.actors.keys()][0] ?? null;
    } else {
      const plan = extractStagePlan(item.do);
      if (!plan.spawns.length) return { ok: false, message: "No actors found to stage for this test." };
      const pcRows = plan.spawns.filter(s => s.side === "pc");
      const npcRows = plan.spawns.filter(s => s.side === "npc");
      const leftCol = -Math.floor(plan.distance / 2);
      const rightCol = leftCol + plan.distance;
      for (let i = 0; i < pcRows.length; i++) {
        await ctx.spawn(pcRows[i].name, { key: pcRows[i].key, col: leftCol, row: i });
      }
      for (let i = 0; i < npcRows.length; i++) {
        await ctx.spawn(npcRows[i].name, { key: npcRows[i].key, col: rightCol, row: i });
      }
      if (plan.combat) await ctx.startCombat();
      if (plan.actorKey) await ctx.select(plan.actorKey);
      if (plan.targetKey) await ctx.target(plan.targetKey);
      actingKey = plan.actorKey;
      label = plan.spawns.map(s => s.key).join(", ");
    }

    if (act) {
      const actor = ctx.actors.get(actingKey) ?? [...ctx.actors.values()][0] ?? null;
      const matched = matchActionInDo(actor, item.do);
      if (actor && matched?.item) {
        const { useAction } = await import("./actions.mjs");
        const opts = matched.ap ? { ap: matched.ap } : {};
        void useAction(actor, matched.item, opts);
        return { ok: true, message: `Staged ${label} and opened ${matched.item.name} on ${actor.name}.` };
      }
      return { ok: true, message: `Staged ${label} (no matching Action name found in Do: to auto-use).` };
    }
    return { ok: true, message: `Staged ${label}. Click Clean when done.` };
  } catch (err) {
    console.warn("twod12 | stageTest failed", err);
    return { ok: false, message: `Stage failed: ${err?.message ?? err}` };
  }
}

/** Runs a batch of automated tests sequentially, invoking callbacks for progress and per-test recording. */
export async function runAutoBatch(items, { onProgress, onResult, errorsSince } = {}) {
  const summary = { passed: 0, failed: 0, total: items.length };
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    onProgress?.({ index: i + 1, total: items.length, item: it });
    const res = await runAutoTest(it, { errorsSince });
    if (res.ok) summary.passed++; else summary.failed++;
    await onResult?.(it, res);
  }
  onProgress?.(null);
  return summary;
}
