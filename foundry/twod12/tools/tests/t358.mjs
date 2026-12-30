// Run with: node tools/tests/run.mjs (or node tools/tests/t358.mjs)
// Pack 4 (v0.0.608): Actor Sheet Effects tab (strict 2-block layout, unified -/+ bumpConditionValue for all valued conditions,
// conditions.sort ordering fix, rule-driven tone & live text fallback), HUD rule-driven effectPolarity & capability-driven
// Situational buttons, and AppliedEffect live-sync for sense.light & child grant condition values.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), mergeObject: (a, b) => ({ ...a, ...b }), escapeHTML: s => String(s ?? "") } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "RegionDocument", "JournalEntry", "Scene", "Application", "FormApplication", "CombatTracker", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [] };
globalThis.canvas = { ready: true, scene: { grid: { distance: 1 } } };
globalThis.game = { items: [], packs: [], settings: { get() { return false; } }, user: { isGM: true, id: "gm" }, i18n: { localize: s => s }, combat: null };
globalThis.fromUuidSync = () => null;

const RQ = await import(ROOTURL + "module/rulequery.mjs");
const SC = await import(ROOTURL + "module/sheet-common.mjs");
const FS = await import(ROOTURL + "module/fxsync.mjs");
const EF = await import(ROOTURL + "module/effects.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");

console.log("--- 1. Actor Sheet Effects tab (2-block layout, unified -/+, conditions.sort fix, EoE/Fading)");
const hbs = src("templates/actor-sheet-pc.hbs"), ash = src("module/actor-sheets.mjs"), pcs = src("module/pcsheet.mjs");
const fxTabStart = hbs.indexOf('data-tab="effects"'), fxTabEnd = hbs.indexOf('data-tab="items"');
const fxTab = hbs.slice(fxTabStart, fxTabEnd);
console.log("strict 2-block Conditions/Effects layout (no Active Passives):", fxTab.includes("<b>Conditions</b>") && fxTab.includes("<b>Effects</b>") && !fxTab.includes("Active Passives") && !fxTab.includes("pc.effects.passives"));
console.log("unified -/+ on all valued conditions:", fxTab.includes('data-action="bumpConditionValue" data-delta="-1"') && fxTab.includes('data-action="bumpConditionValue" data-delta="1"') && ash.includes("bumpConditionValue: CharacterSheet.bumpConditionValue") && ash.includes("if (isValued(e)) return bumpValued(e, delta);"));
console.log("conditions.sort runs after effects loop:", ash.indexOf("for (const e of a.effects)") < ash.indexOf("conditions.sort((x, y) =>") && ash.includes("const condOrder = new Map("));
console.log("pcsheet rule-driven tone & effectWhat fallback:", pcs.includes("effectPolarity(e)") && pcs.includes("effectWhat(e)") && fxTab.includes('class="ps-eic {{tone}}"'));
const mkDur = (name, until, rounds = 1) => ({ name, getFlag: (s, k) => k === "duration" ? { until, rounds } : k === "remaining" ? rounds : undefined });
console.log("durationText pills: EoE", SC.durationText(mkDur("Bless", "endOfEncounter")), "| Fading", SC.durationText(mkDur("Vulnerable 2", "fading", 2)), "| EoT", SC.durationText(mkDur("Prone", "endOfTurn")));

console.log("--- 2. HUD rule-driven polarity & capability-driven Situational buttons");
const mkFx = (name, rules, ends = {}) => ({ id: name, name, disabled: false, statuses: new Set(), flags: { twod12: { rules, ends } }, getFlag: (s, k) => ({ rules, ends })[k] });
console.log("rule-driven polarity (homebrew names):",
  RQ.effectPolarity(mkFx("Sun Spark", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }])),
  RQ.effectPolarity(mkFx("Hexed Mist", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } }])),
  RQ.effectPolarity(mkFx("Aegis Rune", [{ ruleType: "stats", stat: "resistance", subtype: "Fi", amount: 3 }])),
  RQ.effectPolarity(mkFx("Tar Boots", [{ ruleType: "stats", stat: "speed", amount: -2, countsAs: "increase" }])));
const hud = src("module/hud.mjs");
console.log("hud.mjs uses rulePolarity:", hud.includes("const p = rulePolarity(e);") && hud.includes("isNegative(e)") && !/BUFF_RE/.test(src("module/hudview.mjs")) && !hud.includes('e.getFlag?.(F, "mods")'));
console.log("hud.mjs capability-driven Situational:",
  hud.includes('hasCore(actor, "lowPosture")') &&
  hud.includes('hasCore(actor, "heldInReach") || hasCore(actor, "forcedMoveLock")') &&
  hud.includes("shakeOffsOf(activeFx)"));

console.log("--- 3. AppliedEffect live-sync (sense.light & child grant condition values)");
const parentFx = {
  id: "aeP", name: "Radiant Grip", img: "x.svg", origin: "Actor.o",
  flags: {
    twod12: {
      rules: [
        { id: "r1", ruleType: "grants", effect: { uuid: "Compendium.c.Item.vuln", name: "Vulnerable" }, effectValue: { how: "raiseTo", amount: 1 } },
        { id: "r2", ruleType: "senses", light: { bright: 2, dim: 2, color: "#ffd27a", alpha: 0.5 } }
      ],
      ends: { duration: { until: "endOfEncounter" } },
      duration: { until: "endOfEncounter", rounds: 1 },
      source: {
        rules: [
          { id: "r1", ruleType: "grants", effect: { uuid: "Compendium.c.Item.vuln", name: "Vulnerable" }, effectValue: { how: "raiseTo", amount: 1 } },
          { id: "r2", ruleType: "senses", light: { bright: 2, dim: 2, color: "#ffd27a", alpha: 0.5 } }
        ],
        ends: { duration: { until: "endOfEncounter" } }
      }
    }
  },
  getFlag(s, k) { return this.flags.twod12[k]; }
};
const editedSys = {
  description: "", hasValue: false,
  rules: [
    { id: "r1", ruleType: "grants", effect: { uuid: "Compendium.c.Item.vuln", name: "Vulnerable" }, effectValue: { how: "raiseTo", amount: 3 } },
    { id: "r2", ruleType: "senses", light: { bright: 4, dim: 3, color: "#ffd27a", alpha: 0.5 } }
  ],
  ends: { duration: { until: "endOfEncounter" } }
};
const res1 = FS.appliedUpdate(parentFx, editedSys, editedSys, "Radiant Grip", "x.svg");
console.log("appliedUpdate detects child value update (1 -> 3):", JSON.stringify(res1.updated.map(u => [u.uuid, u.value])), "| lightChanged:", res1.lightChanged, "bright:", res1.light?.bright, "| preserves encounter:", res1.duration.until);

const removedLightSys = { ...editedSys, rules: [editedSys.rules[0]] };
const res2 = FS.appliedUpdate(parentFx, removedLightSys, removedLightSys, "Radiant Grip", "x.svg");
console.log("appliedUpdate detects light removal:", res2.lightChanged, "light:", res2.light);

// Live token light sync test: add -> edit (preserves original backup) -> remove (restores original). v0.1.3: refreshLight reads the light the
// Effect's rules hold (as fxrules.mjs normRule writes it) and keeps the token's own light on the token (flag ownLight), not on the Effect
const tdFlags = {};
const td = { uuid: "Scene.s.Token.t1", light: { bright: 0, dim: 0, color: null, alpha: 0.5, animation: { type: null, speed: 5, intensity: 5 } }, updates: [], getFlag: (s, k) => tdFlags[k],
  async update(u) { this.updates.push(u); this.light.bright = u["light.bright"]; this.light.dim = u["light.dim"]; const k = "flags.twod12.ownLight"; if (k in u) { if ("bright" in u[k]) tdFlags.ownLight = u[k]; else delete tdFlags.ownLight; } } };   // else: Foundry's ForcedDeletion (util.mjs unset)
const lit = (bright, dim) => [FR.normRule({ id: "r2", ruleType: "senses", light: { bright, dim, color: "#ffd27a", alpha: 0.5 } })];
const liveFx = { ...parentFx, id: "aeL", name: "Glow", flags: { twod12: { rules: lit(2, 2) } } };
const lightActor = { uuid: "Actor.lit", system: {}, statuses: new Set(), items: [], itemTypes: {}, effects: [liveFx], getActiveTokens: () => [td] };
await EF.refreshLight(lightActor);
const afterAdd = { bright: td.light.bright, dim: td.light.dim, backupBright: tdFlags.ownLight?.bright };
liveFx.flags.twod12.rules = lit(5, 3); await EF.refreshLight(lightActor);
const afterEdit = { bright: td.light.bright, dim: td.light.dim, backupBright: tdFlags.ownLight?.bright };
liveFx.flags.twod12.rules = []; await EF.refreshLight(lightActor);
const afterRemove = { bright: td.light.bright, dim: td.light.dim, hasBackup: "ownLight" in tdFlags };
console.log("refreshLight add:", JSON.stringify(afterAdd), "| edit (backup kept):", JSON.stringify(afterEdit), "| remove (restored):", JSON.stringify(afterRemove));
console.log("fxapplied.mjs wires refreshLight & child setValued:", src("module/fxapplied.mjs").includes("if (lightChanged) await refreshLight(actor);") && src("module/fxapplied.mjs").includes("await setValued(child, val);"));
