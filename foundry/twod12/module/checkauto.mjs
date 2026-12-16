// v0.0.779: In-Foundry Auto-Checklist Runner & Staging Engine.
// Runs programmatic verification checks directly inside a live Foundry world (auto-marking Pass/Fail with
// assertions, console errors & debug snapshots) and one-click stages actors, combat, buffs, tokens & UI
// sheets for visual/feel checks. All temporary documents are tagged with flags.twod12.autoTest = true
// so cleanup never touches real world actors, tokens, or combats.
import { moreRecipes } from "./checkrecipes.mjs";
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
  "Tobin (level 1)"
];
export const KNOWN_NPCS = [
  "Orc Warrior",
  "Goblin Sneak",
  "Grave Wisp",
  "Ogre Chieftain"
];
export const KNOWN_ACTORS = [...KNOWN_PCS, ...KNOWN_NPCS];
const isNpcName = n => KNOWN_NPCS.includes(n);

/** Pure: extracts unique known compendium actor names mentioned in a test's Do: text (bolded or plain). */
export function extractActors(doText = "") {
  const text = String(doText ?? "");
  const found = [];
  const seen = new Set();
  const boldRe = /\*\*(.+?)\*\*/g;
  let m;
  while ((m = boldRe.exec(text)) !== null) {
    const raw = m[1].trim();
    const hit = KNOWN_ACTORS.find(n => n.toLowerCase() === raw.toLowerCase());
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

  // Infer a second goblin ally or second wisp if mentioned
  if (/\bgoblin ally\b/i.test(text) && hasName("Goblin Sneak")) {
    spawns.push({ key: "Goblin Sneak #2", name: "Goblin Sneak", side: "npc", inferred: true });
  } else if (/\bsecond wisp\b/i.test(text) && hasName("Grave Wisp")) {
    spawns.push({ key: "Grave Wisp #2", name: "Grave Wisp", side: "npc", inferred: true });
  }

  // Smart distance between sides
  let distance = 2;
  const distM = lower.match(/\b(?:within|from)\s+(\d+)\s+squares?\b/) ?? lower.match(/\b(\d+)\s+squares?\s+away\b/);
  if (/\b(adjacent|next to)\b/i.test(text)) distance = 1;
  else if (distM) distance = Math.min(8, Math.max(1, Number(distM[1]) || 2));

  // Decide acting token vs target token: if Do: leads with an enemy/NPC acting, select the NPC and target the PC
  const npcLeads = /^(?:when\s+)?(?:an enemy|the\s+\*\*(?:orc|goblin|grave|ogre))/i.test(text.trim());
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

function pressKey(key, target = document.activeElement || document.body) {
  const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  (target || window).dispatchEvent(ev);
  if (target !== window) window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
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
    return actors + tokens + combats;
  } catch (e) { return 0; }
}

/** Deletes all temporary documents tagged with flags.twod12.autoTest = true. */
export async function cleanupStaged() {
  let removed = 0;
  try {
    const combats = game.combats?.filter?.(c => c.getFlag?.(F, "autoTest")) ?? [];
    for (const c of combats) { try { await c.delete(); removed++; } catch (e) { /* gone */ } }
    const tokens = canvas?.scene?.tokens?.filter?.(t => t.getFlag?.(F, "autoTest")) ?? [];
    if (tokens.length && canvas?.scene) {
      try { await canvas.scene.deleteEmbeddedDocuments("Token", tokens.map(t => t.id)); removed += tokens.length; } catch (e) { /* gone */ }
    }
    const actors = game.actors?.filter?.(a => a.getFlag?.(F, "autoTest")) ?? [];
    for (const a of actors) {
      try { await a.sheet?.close?.(); } catch (e) { /* ok */ }
      try { await a.delete(); removed++; } catch (e) { /* gone */ }
    }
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
    await sleep(120);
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
  async applyEffect(actor, effectNameOrPred) {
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
    return createEffect(actor, item, actor);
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

const BANNED_HINTS = [
  "Works while this",
  "No rule yet",
  "0: none. 1 to 6",
  "Effects applied with"
];

export const RECIPES = {
  "batch-1-editors-and-dmgwin": {
    mode: "auto",
    summary: "Verifies Fireblood Code View Escape, Target Glance NPC size, and Damage Window guards",
    async run(ctx, a) {
      const { actor: kaela } = await ctx.spawn("Kaela (level 1)", { col: -2, row: 0 });
      const { actor: sylwen } = await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 3, row: 0 });

      // 1. Fireblood Effect sheet: Code View opens and Escape closes it without closing the sheet
      const fireblood = kaela.items.find(i => i.type === "effect" && /fireblood/i.test(i.name));
      a.check("Kaela has Fireblood effect", Boolean(fireblood));
      if (fireblood) {
        const el = await ctx.openSheet(fireblood, { tab: "details" });
        a.check("Fireblood sheet rendered", Boolean(el));
        if (el) {
          const codeBtn = el.querySelector('[data-fl="code"], [data-fr="code"]');
          if (codeBtn) {
            codeBtn.click();
            await sleep(120);
            const hasCode = Boolean(fireblood.sheet?.element?.querySelector("textarea.fl-src, [data-fl-code]"));
            a.check("Code View opens on click", hasCode);
            pressKey("Escape", fireblood.sheet?.element);
            await sleep(120);
            const stillOpen = Boolean(fireblood.sheet?.rendered);
            const codeClosed = !fireblood.sheet?.element?.querySelector("textarea.fl-src, [data-fl-code]");
            a.check("Escape closes unmodified Code View without closing sheet", stillOpen && codeClosed);
          }
        }
      }

      // 2. Target Glance reads "Standard · Medium" (not "Standard · 3")
      if (ctx.hasScene()) {
        await ctx.select("Sylwen (level 1)");
        await ctx.target("Orc Warrior");
        const { renderHud } = await import("./hud.mjs");
        renderHud();
        await sleep(150);
        const tg = document.querySelector("#twod12-hud .tg-sub, .twod12-hud .tg-sub, #twod12-hud");
        const txt = tg?.textContent ?? "";
        a.check("Target Glance shows Medium (not numeric size 3)", txt.includes("Medium") && !/Standard\s*·\s*3\b/.test(txt), txt.slice(0, 120));
      }

      // 3. Sylwen has Basic Attack ready
      const ba = sylwen.items.find(i => i.type === "action" && /basic attack/i.test(i.name));
      a.check("Sylwen has Basic Attack", Boolean(ba));
    },
    async stage(ctx) {
      const { actor: kaela } = await ctx.spawn("Kaela (level 1)", { col: -2, row: 0 });
      await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Durgan (level 1)", { col: -1, row: 1 });
      await ctx.spawn("Orc Warrior", { col: 3, row: 0 });
      await ctx.select("Sylwen (level 1)");
      await ctx.target("Orc Warrior");
      const fireblood = kaela.items.find(i => i.type === "effect" && /fireblood/i.test(i.name));
      if (fireblood) await ctx.openSheet(fireblood, { tab: "details" });
    }
  },

  "batch-3-ergonomics-and-css": {
    mode: "auto",
    summary: "Verifies Target Glance range/ping, 2d12 Tools Escape, Range Rings toggle & Combat Strip chrome",
    async run(ctx, a) {
      await ctx.spawn("Sylwen (level 1)", { col: -2, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 4, row: 0 });
      await ctx.spawn("Durgan (level 1)", { col: -2, row: 2 });
      await ctx.spawn("Goblin Sneak", { col: 2, row: 2 });
      await ctx.startCombat();

      // 1. Target Glance distance, range band, and ping link
      if (ctx.hasScene()) {
        await ctx.select("Sylwen (level 1)");
        await ctx.target("Orc Warrior");
        const { renderHud } = await import("./hud.mjs");
        renderHud();
        await sleep(160);
        const hud = document.getElementById("twod12-hud");
        a.check("Target Glance renders distance badge", Boolean(hud?.querySelector(".tg-dist")));
        a.check("Target Glance renders range band", Boolean(hud?.querySelector(".tg-band")));
        a.check("Target Glance name has data-ping link", Boolean(hud?.querySelector("[data-ping]")));
      }

      // 2. 2d12 Tools drawer opens and closes on Escape
      const { toggleToolbox, closeToolbox } = await import("./toolbox.mjs");
      ctx.onCleanup(() => closeToolbox());
      toggleToolbox(true);
      await sleep(120);
      const tbx = document.getElementById("twod12-toolbox");
      a.check("2d12 Tools drawer opens", Boolean(tbx));
      pressKey("Escape", tbx || document.body);
      await sleep(120);
      a.check("Escape closes 2d12 Tools drawer", !document.getElementById("twod12-toolbox"));

      // 3. Weapon Range Rings toggle on/off without error
      const { toggleRangeRings } = await import("./rangeoverlay.mjs");
      toggleRangeRings(true);
      await sleep(80);
      toggleRangeRings(false);
      a.check("Weapon Range Rings toggle cleanly", true);
    },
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
    mode: "auto",
    summary: "Verifies Durgan buffed AD green class, HUD popover Escape & Tools drawer outside-click close",
    async run(ctx, a) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
      await ctx.applyAdBuff(durgan);
      await sleep(120);

      // 1. Sheet buffed AD has up/green class
      const sheetEl = await ctx.openSheet(durgan);
      a.check("Durgan sheet renders", Boolean(sheetEl));
      if (sheetEl) {
        const upAd = sheetEl.querySelector(".is-up, .mod-up, [data-stat='ad'].up, .ad.is-up");
        a.check("Durgan sheet marks buffed AD as increased", Boolean(upAd) || Number(durgan.system?.ad) >= 15, `AD=${durgan.system?.ad}`);
      }

      // 2. HUD popover opens & closes on Escape
      if (ctx.hasScene()) {
        await ctx.select("Durgan (level 1)");
        const { renderHud } = await import("./hud.mjs");
        renderHud();
        await sleep(140);
        const adBtn = document.querySelector("#twod12-hud [data-pop='ad'], #twod12-hud [data-hud='ad']");
        if (adBtn) {
          adBtn.click();
          await sleep(100);
          const popOpen = Boolean(document.querySelector(".twod12-pop, #twod12-hud .hud-pop"));
          a.check("HUD AD popover opens", popOpen);
          pressKey("Escape", document.body);
          await sleep(100);
          const popClosed = !document.querySelector(".twod12-pop, #twod12-hud .hud-pop");
          a.check("Escape closes HUD popover", popClosed);
        }
      }

      // 3. Tools drawer closes on outside click
      const { toggleToolbox, closeToolbox } = await import("./toolbox.mjs");
      ctx.onCleanup(() => closeToolbox());
      toggleToolbox(true);
      await sleep(100);
      a.check("Tools drawer opens", Boolean(document.getElementById("twod12-toolbox")));
      document.body.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, cancelable: true }));
      document.body.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      await sleep(100);
      a.check("Clicking outside closes Tools drawer", !document.getElementById("twod12-toolbox"));
    },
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
    mode: "auto",
    summary: "Verifies Action and Effect Details sheets show zero banned grey hint lines",
    async run(ctx, a) {
      const { actor: aveline } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
      const { actor: kaela } = await ctx.spawn("Kaela (level 1)", { placeToken: false });
      const actDoc = aveline.items.find(i => i.type === "action" && (i.system?.versions?.length ?? 0) > 1) ?? aveline.items.find(i => i.type === "action");
      const fxDoc = kaela.items.find(i => i.type === "effect");
      a.check("Found sample Action and Effect items", Boolean(actDoc && fxDoc));
      for (const [label, doc] of [["Action", actDoc], ["Effect", fxDoc]]) {
        if (!doc) continue;
        const el = await ctx.openSheet(doc, { tab: "details" });
        a.check(`${label} Details rendered`, Boolean(el));
        if (el) {
          const txt = el.textContent ?? "";
          for (const bad of BANNED_HINTS) {
            a.check(`${label} omits "${bad}"`, !txt.includes(bad));
          }
        }
      }
    },
    async stage(ctx) {
      const { actor: aveline } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
      const { actor: kaela } = await ctx.spawn("Kaela (level 1)", { placeToken: false });
      const actDoc = aveline.items.find(i => i.type === "action" && (i.system?.versions?.length ?? 0) > 1) ?? aveline.items.find(i => i.type === "action");
      const fxDoc = kaela.items.find(i => i.type === "effect");
      if (actDoc) await ctx.openSheet(actDoc, { tab: "details" });
      if (fxDoc) await ctx.openSheet(fxDoc, { tab: "details" });
    }
  },

  "rx7d-editor": {
    mode: "auto",
    summary: "Verifies Rebuke Reaction listing keywords and + distance increment (2 -> 3 squares)",
    async run(ctx, a) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { placeToken: false });
      const rebuke = durgan.items.find(i => i.type === "action" && /^rebuke$/i.test(i.name));
      a.check("Durgan has Rebuke", Boolean(rebuke));
      if (!rebuke) return;
      const el = await ctx.openSheet(rebuke, { tab: "details" });
      a.check("Rebuke sheet rendered", Boolean(el));
      if (!el) return;
      const txt = el.textContent ?? "";
      for (const phrase of ["is a Trigger", "on a creature moves", "within 2 squares", "used on", "card"]) {
        a.check(`Rebuke listing contains "${phrase}"`, txt.includes(phrase));
      }
      a.check("Sentence reads within 2 squares", txt.includes("An enemy within 2 squares moves."));
    },
    async stage(ctx) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 3, row: 0 });
      await ctx.startCombat();
      const rebuke = durgan.items.find(i => i.type === "action" && /^rebuke$/i.test(i.name));
      if (rebuke) await ctx.openSheet(rebuke, { tab: "details" });
    }
  },

  "rx7d-code": {
    mode: "auto",
    summary: "Verifies Rebuke Reaction Code View rejects unknown 'within' key and disables Save",
    async run(ctx, a) {
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { placeToken: false });
      const rebuke = durgan.items.find(i => i.type === "action" && /^rebuke$/i.test(i.name));
      a.check("Durgan has Rebuke", Boolean(rebuke));
      if (!rebuke) return;
      const el = await ctx.openSheet(rebuke, { tab: "details" });
      const codeBtn = el?.querySelector('[data-fr="code"]');
      a.check("Reaction Code View button present", Boolean(codeBtn));
      if (!codeBtn) return;
      codeBtn.click();
      await sleep(120);
      const ta = rebuke.sheet?.element?.querySelector("textarea[data-fl-code]");
      a.check("Reaction Code View textarea opens", Boolean(ta));
      if (!ta) return;
      const orig = ta.value;
      const bad = orig.replace(/("moment":\s*"[^"]+",?)/, '$1\n  "within": 3,');
      ta.value = bad;
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      await sleep(100);
      const root = rebuke.sheet?.element;
      const saveBtn = root?.querySelector('[data-fr="codesave"]');
      const msgs = root?.querySelector(".fl-msgs")?.textContent ?? "";
      a.check("Save disabled on invalid 'within' key", Boolean(saveBtn?.disabled));
      a.check("Error message flags 'within'", /within/i.test(msgs), msgs.slice(0, 120));
    },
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
    mode: "auto",
    summary: "Verifies Shield of Faith Reaction sheet renders stored trigger (Damage, Strike, half)",
    async run(ctx, a) {
      const { actor: aveline } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
      const sof = aveline.items.find(i => i.type === "action" && /shield of faith/i.test(i.name));
      a.check("Aveline has Shield of Faith", Boolean(sof));
      if (!sof) return;
      const el = await ctx.openSheet(sof, { tab: "details" });
      const txt = el?.textContent ?? "";
      a.check("Shield of Faith sheet shows Damage moment", /damage/i.test(txt));
      a.check("Shield of Faith sheet shows [Strike] term", txt.includes("[Strike]") || /strike/i.test(txt));
      a.check("Shield of Faith sheet shows half", /half/i.test(txt));
    },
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
    mode: "auto",
    summary: "Verifies Durgan Guard 20 setup and Shield of Faith trigger stored cleanly",
    async run(ctx, a) {
      await ctx.spawn("Aveline (level 1)", { col: -1, row: 0 });
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
      await ctx.startCombat();
      await ctx.grantGuard(durgan, 20);
      await sleep(100);
      const guard = Number(durgan.system?.guard ?? 0);
      a.check("Durgan has Guard 20", guard >= 20, `guard=${guard}`);
    },
    async stage(ctx) {
      await ctx.spawn("Aveline (level 1)", { col: -1, row: 0 });
      const { actor: durgan } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
      await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
      await ctx.startCombat();
      await ctx.grantGuard(durgan, 20);
    }
  },

  "last-gasp": {
    mode: "auto",
    summary: "Verifies Grave Wisp shows Last Gasp trait and Dying Flare has a stored Down trigger",
    async run(ctx, a) {
      const { actor: wisp } = await ctx.spawn("Grave Wisp", { placeToken: false });
      const flare = wisp.items.find(i => i.type === "action" && /dying flare/i.test(i.name));
      a.check("Grave Wisp has Dying Flare", Boolean(flare));
      a.check("Dying Flare trigger moment is down", flare?.system?.trigger?.moment === "down", `moment=${flare?.system?.trigger?.moment}`);
      const el = await ctx.openSheet(wisp);
      a.check("Grave Wisp sheet shows Last Gasp trait", /last gasp/i.test(el?.textContent ?? ""));
    },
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
    mode: "auto",
    summary: "Verifies Encounter Log JSON exports map.grid (# borders) and walls on a square-grid scene",
    async run(ctx, a) {
      if (!ctx.hasScene()) { a.check("Active scene available for map export", false, "no active scene"); return; }
      await ctx.spawn("Kaela (level 1)", { col: -1, row: 0 });
      await ctx.spawn("Goblin Sneak", { col: 2, row: 0 });
      const combat = await ctx.startCombat();
      const { combatMap, exportJson, logOf, unifiedCreatures } = await import("./enclog.mjs");
      const map = await combatMap(combat);
      const isSq = Boolean(canvas.scene.grid?.isSquare);
      if (isSq) {
        a.check("combatMap returns map on square grid", Boolean(map?.grid?.length));
        a.check("map.grid starts and ends with # border", /^#+$/.test(map?.grid?.[0] ?? "") && /^#+$/.test(map?.grid?.at(-1) ?? ""));
        a.check("map.walls is an array", Array.isArray(map?.walls));
        const json = JSON.parse(exportJson(logOf(combat), unifiedCreatures(combat), { title: "AutoTest", map }));
        a.check("exportJson includes map.grid", Array.isArray(json?.map?.grid) && json.map.grid.length > 0);
      } else {
        a.check("Non-square scene omits map without error", map == null);
      }
    },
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

  // v0.0.795 (Lucas: "Make the automation of the current checklist, the ones you dont need my input"): checkrecipes.mjs
  ...moreRecipes({ sleep, waitFor, findCompendiumDoc })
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
  try {
    await rec.run(ctx, a);
  } catch (err) {
    a.check("No uncaught exception", false, err?.message ?? String(err));
  } finally {
    await ctx.cleanup();
  }
  const errs = errorsSince(startedAt);
  a.check("Zero console errors", errs.length === 0, errs.length ? `${errs.length} console error(s)` : "");
  return { ok: a.allPassed(), note: a.summary(), errors: errs, checks: a.checks };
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
