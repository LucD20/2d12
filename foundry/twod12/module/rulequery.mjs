// Pack 2 (v0.0.606, Effects Unification): single pure runtime query layer over canonical 10-kind `rules[]`,
// `ends`, and `lifecycle`. Replaces legacy `appliedflags.mjs` fan-out across all runtime readers.
// Pure module (no Foundry globals required; tests load it directly).
import { normRule, upgradeRule, normEnds, normLifecycle, normGate, hasGate, ruleActive, gateWhyNot, hoverCardText, plainText, afterActionMatches, resistApplies } from "./fxrules.mjs";
import { allEffects, isBaseSource } from "./passives.mjs";
import { effectOff, escalationOf, seesOrigin, isSpent } from "./escalation.mjs";
import { deleteEffects } from "./util.mjs";   // v0.0.614: only the effects still there

const F = "twod12";

export const flagOf = (e, k) => e?.getFlag?.(F, k) ?? e?.flags?.[F]?.[k];
export const shortName = n => String(n ?? "").replace(/^\s*Effect:\s*/i, "");
export const effectValue = e => Math.max(1, Math.trunc(Number(flagOf(e, "value"))) || 1);

/** Extract canonical normalized rules from an Item's system data (works for both new canonical rules and unmigrated settings). */
export function itemRules(sys, host = "effect") {
  if (!sys) return [];
  if (Array.isArray(sys.rules) && sys.rules.length) {
    return sys.rules.map(r => upgradeRule(typeof r?.toObject === "function" ? r.toObject() : r));
  }
  // Pack 2 bridge for items whose data still carries legacy settings/fields (converted in Pack 3)
  if (sys.settings?.length || sys.noReactions || sys.loseAp || sys.conditions?.length || sys.linked) {
    return legacyItemToRules(sys);
  }
  return [];
}

/** Extract canonical normalized Ends from an Item's system data. */
export function itemEnds(sys) {
  if (!sys) return normEnds({});
  const e = sys.ends;
  if (e && typeof e === "object" && Object.keys(e).length && (e.time || e.save || e.down || e.originState || e.action || e.leave || e.unthreatened || e.someone)) {
    return normEnds(e);
  }
  const d = sys.duration ?? {}, ex = [...(sys.expireOn ?? [])];
  const hasLeave = ex.includes("__leave"), rest = ex.filter(k => k !== "__leave");
  return normEnds({
    time: { on: !!d.type, mode: d.type || "rounds", rounds: d.rounds || 1 },
    down: { on: !!sys.endsWithOrigin },
    save: sys.saveEnd ?? {},
    action: { on: rest.length > 0, filter: sys.expireAll ? { all: rest } : (rest.length === 1 ? { all: rest } : { any: rest }) },
    leave: { on: hasLeave }
  });
}

/** Lightweight conversion for legacy item settings (used only until Pack 3 finishes converting stage0 JSON cards). */
function legacyItemToRules(sys) {
  const out = [];
  let k = 0;
  const add = (kind, o) => out.push(upgradeRule({ id: `m${k++}`, kind, ...o }));
  const seen = !!sys.whileSeen;
  const IGN = { rangeBane: { range: "one" }, engagedSelf: { engaged: true }, engagedTarget: { engagedTarget: true }, coverLower: { coverLower: true }, coverHigher: { coverHigher: true }, daunted: { daunted: true } };
  const tierNums = t => [...new Set([...(t ?? [])].map(x => Number(String(x).replace(/^t/, ""))).filter(n => [1, 2, 3].includes(n)))].sort();
  const onTiers = on => ({ t1: [1, 2, 3], t2: [2, 3], t3: [3], all: [1, 2, 3], crit: [] }[on] ?? []);
  const filterOf = x => ({ all: [...(x.all ?? []), ...(x.predicate ? [x.predicate] : [])], any: [...(x.any ?? [])], not: [...(x.none ?? [])] });
  for (const raw of sys.settings ?? []) {
    const x = raw ?? {}, minEsc = Math.max(0, Number(x.minEscalation) || 0), base = { minEsc };
    const vs = x.vsMarked ? "marked" : x.vsOrigin === "only" ? "origin" : x.vsOrigin === "not" ? "notorigin" : "any";
    switch (x.type) {
      case "boonbane": {
        const f = filterOf(x), attrs = [...(x.attrs ?? [])];
        let extraAttrs = [];
        if (attrs.length) { if (!f.any.length) f.any = attrs.length === 1 ? [] : attrs; if (attrs.length === 1 && !f.any.length) f.all = [...new Set([...f.all, attrs[0]])]; else if (f.any.join() !== attrs.join()) extraAttrs = attrs; }
        const empN = x.empowered === true ? 1 : Math.max(0, Math.trunc(Number(x.empowered)) || 0);
        const enfN = x.enfeebled === true ? 1 : Math.max(0, Math.trunc(Number(x.enfeebled)) || 0);
        add("act", { ...base, dir: x.against ? "against" : "by", filter: f, attrs: extraAttrs, from: [...(x.from ?? [])], vs, uses: x.oncePerRound ? "round" : (x.spend ? "next" : "every"), sees: !!(x.seen || seen), bb: { on: true, boons: x.boons || 0, banes: x.banes || 0, name: x.bbName || "", byValue: !!x.byValue }, emp: { on: empN > 0 || enfN > 0, mode: x.empMode || "set", emp: empN, enf: enfN } });
        break;
      }
      case "damagestep": {
        const empN = x.empowered === true ? 1 : Math.max(0, Math.trunc(Number(x.empowered)) || 0);
        const enfN = x.enfeebled === true ? 1 : Math.max(0, Math.trunc(Number(x.enfeebled)) || 0);
        add("act", { ...base, filter: filterOf(x), vs, uses: x.spend ? "next" : "every", sees: !!(x.seen || seen), emp: { on: true, mode: x.empMode || "set", emp: empN, enf: enfN } });
        break;
      }
      case "bonusdamage":
        add("act", { ...base, dir: x.against ? "against" : "by", filter: filterOf(x), vs, uses: x.oncePerRound ? "round" : (x.spend ? "next" : "every"), sees: !!(x.seen || seen), dmg: { on: true, list: [{ dice: x.dmg ?? "", pool: x.dmgPool === "M" ? "M" : "B", sub: x.dmgSub || "", tiers: tierNums(x.tiers).length ? tierNums(x.tiers) : [1, 2, 3], fx: x.fxUuid || "", text: x.text || "" }] } });
        break;
      case "ignore": add("act", { ...base, filter: filterOf(x), ign: { on: true, ...(x.ignoreRule === "rangeBane" && x.rangeAll ? { range: "all" } : (IGN[x.ignoreRule] ?? { range: "one" })) } }); break;
      case "cover": { const lv = new Set(x.coverLevels ?? []); add("act", { ...base, filter: filterOf(x), ign: { on: true, low: lv.has("low"), medium: lv.has("medium"), high: lv.has("high") } }); break; }
      case "note": { const a = [...(x.attrs ?? [])]; add("act", { ...base, filter: { all: a.length === 1 ? a : [], any: a.length > 1 ? a : [], not: [] }, note: { on: true, title: x.title || "", text: x.text || "" } }); break; }
      case "defense": add("value", { ...base, stat: "defense", which: x.defKind || "all", val: x.valFormula || String(Math.trunc(Number(x.defValue)) || 0), mode: x.defMode || "bonus", name: x.defName || "", sees: !!(x.seen || seen) }); break;
      case "speed": add("value", { ...base, stat: "speed", val: String(x.speedFormula ?? "0"), mode: x.speedMode === "override" ? "set" : (x.defMode === "bonus" ? "bonus" : "inc"), name: x.defName || "", sees: !!(x.seen || seen) }); break;
      case "rally": add("value", { ...base, stat: "rally", rally: String(x.rallyBonus || "0"), rallyRange: x.rallyRange || 0 }); break;
      case "resist": add("value", { ...base, stat: "resist", rw: x.rwKind || "resist", rwSub: x.dmgSub || "", rwVal: x.valFormula || (x.rwValue ?? 1) }); break;
      case "inline": add("grant", { ...base, item: x.inlineAction || "", itemName: /^(Compendium|Item|Actor)\./.test(x.inlineAction ?? "") ? "" : (x.inlineAction || ""), itemType: "action", when: "lasts", amode: "has" }); break;
      case "grant": {
        const riders = [], on1 = x.grantOn || x.halfOn || (x.halfT3 ? "t3" : "");
        if (on1) riders.push({ tiers: onTiers(on1), crit: on1 === "crit", does: (x.grantDo || "half") === "half" ? "half" : "text", text: x.grantText || "" });
        if (x.grantOn2) riders.push({ tiers: onTiers(x.grantOn2), crit: x.grantOn2 === "crit", does: x.grantDo2 === "half" ? "half" : "text", text: x.grantText2 || "" });
        add("grant", { ...base, item: "", itemName: x.grantAction || "", itemType: "action", when: "lasts", amode: "uses", uses: x.grantCount || 1, ap: x.grantAp || 0, bbn: x.boons || x.banes || 0, bbk: x.banes && !x.boons ? "banes" : "boons", distinct: !!x.grantDistinct, wait: !!x.grantWait, riders });
        break;
      }
      case "ondamage": add("moment", { ...base, trigger: "onDamage", do: "grantEffect", fx: x.fxUuid || "", dmgSub: x.trigSub || "", dmgTag: x.trigTag || "", dmgPool: x.trigPool || "any" }); break;
      case "turnstart": add("moment", { ...base, trigger: "turnStart", do: "grantEffect", fx: x.fxUuid || "" }); break;
      case "encstart": add("moment", { ...base, trigger: "encStart", do: "grantEffect", fx: x.fxUuid || "" }); break;
      case "move": add("limit", { ...base, moveDir: x.text === "away" ? "away" : "closer", moveHow: x.moveHow === "difficult" ? "difficult" : "cant", sees: !!(x.seen || seen) }); break;
      case "message": add("moment", { ...base, trigger: x.msgWhen === "turn" ? "turnStart" : x.msgWhen === "markDown" ? "markDown" : "encStart", do: "message", msg: { to: x.msgTo || "owners", text: x.text || "" } }); if (x.msgAction) add("grant", { ...base, item: "", itemName: x.msgAction, itemType: "action", when: x.msgWhen === "turn" ? "turn" : x.msgWhen === "markDown" ? "markDown" : "enc", ap: x.msgAp || 0, asR: !!x.msgReaction }); break;   // v0.0.634: an old message's Action is a grant at its moment (its question)
      case "weaponprop": add("modact", { ...base, mode: "weaponProp", weapon: x.wpWhich || "fists", gl: "loses", prop: x.wpProp || "nonthreatening" }); break;
      case "mastery": add("modact", { ...base, mode: "mastery", mprop: x.mstTrait || "projectile", mval: x.mstValue ?? 3 }); break;
      case "eschook": add("moment", { ...base, trigger: x.hookWhen || "allyState", do: "escalation", range: x.hookRange ?? 5 }); break;
      case "freqmore": add("value", { ...base, stat: "uses", freqWhich: x.fmWhich || "round" }); break;
      case "aura": add("aura", { ...base, size: x.sizeFormula || String(x.auraSize || 1), inside: x.areaRows?.carry ? x.areaRows : { carry: { on: !!x.fxUuid, who: x.auraWho || "allies", self: !!x.auraSelf, fx: x.fxUuid || "" } }, show: x.auraShow !== false, outline: x.auraOutline || "", fill: x.auraFill || "" }); break;
      case "light": add("sense", { ...base, light: { on: true, bright: x.bright || 0, dim: Math.max(0, (Number(x.dim) || 0) - (Number(x.bright) || 0)), color: x.color || "#ffd27a", alpha: x.lightAlpha ?? 0.5, anim: x.lightAnim || "", aspeed: x.lightSpeed ?? 5, aint: x.lightIntensity ?? 5 } }); break;
      case "bleed": add("moment", { ...base, trigger: "turnEnd", do: "damage", dmg: x.dmg || "1", pool: x.dmgPool || "", sub: x.dmgSub || "" }); break;
    }
  }
  if (sys.noReactions) add("limit", { noReactions: "all" });
  if (sys.loseAp) add("ap", { mode: "loseNow", amount: "1", byValue: true, maxDelta: false, carryToRegain: true });
  for (const c of sys.conditions ?? []) add("grant", { item: c.uuid || "", itemName: c.name || "", itemType: "effect", valued: !!c.valued, val: c.value ?? 1, valMode: c.mode || "set", when: "lasts" });
  for (const nm of String(sys.linked ?? "").split(",").map(s => s.trim()).filter(Boolean)) add("grant", { item: "", itemName: nm, itemType: "effect", when: "lasts" });
  return out;
}

/** Synthesize canonical rules from synthetic legacy flag objects used in older pure unit tests (when `rules` is absent). */
function legacyFlagsToRules(e) {
  const fl = e?.flags?.[F] ?? (typeof e?.getFlag === "function" ? null : {});
  const g = k => (fl ? fl[k] : e?.getFlag?.(F, k));
  const arr = (k, pred) => { const v = g(k); return Array.isArray(v) ? v.filter(x => x && typeof x === "object" && pred(x)) : []; };
  const out = [];
  let k = 0;
  const add = (kind, o) => out.push(normRule({ id: `lf${k++}`, kind, ...o }));
  const minEsc = Math.max(0, Number(g("minEscalation")) || 0);
  const seen0 = g("whileSeen") === true;
  const IGN = { rangeBane: { range: "one" }, engagedSelf: { engaged: true }, engagedTarget: { engagedTarget: true }, coverLower: { coverLower: true }, coverHigher: { coverHigher: true }, daunted: { daunted: true } };
  for (const m of arr("modifiers", x => "boons" in x || "banes" in x || "against" in x || "empowered" in x || "enfeebled" in x || "favored" in x || "doomed" in x)) {
    const id = m.ruleId || `lf${k++}`;
    const vs = m.targetUuid ? "target" : m.vsMarked ? "marked" : m.vsOrigin === "only" ? "origin" : m.vsOrigin === "not" ? "notorigin" : "any";
    const empN = m.empowered === true ? 1 : Math.max(0, Math.trunc(Number(m.empowered)) || 0);
    const enfN = m.enfeebled === true ? 1 : Math.max(0, Math.trunc(Number(m.enfeebled)) || 0);
    const empOn = empN > 0 || enfN > 0;
    const bbOn = !!(m.boons || m.banes || m.favored || m.doomed);
    out.push(normRule({
      id, kind: "act", minEsc, sees: !!(m.seen || seen0), dir: m.against ? "against" : "by",
      filter: { all: [...(m.all ?? [])], any: [...(m.any ?? [])], not: [...(m.none ?? [])] },
      attrs: [...(m.attrs ?? [])], from: [...(m.from ?? [])], vs, targetUuid: m.targetUuid || "",
      uses: m.spend ? "next" : m.oncePerRound ? "round" : "every",
      bb: { on: bbOn, boons: m.boons || 0, banes: m.banes || 0, favored: !!m.favored, doomed: !!m.doomed, name: m.bb || "", byValue: !!m.byValue },
      emp: { on: empOn, mode: m.empMode || "set", emp: empN, enf: enfN }
    }));
  }
  for (const b of arr("bonuses", x => "dmg" in x || "dmgPool" in x || "fxUuid" in x)) {
    const id = b.ruleId || `lf${k++}`;
    const vs = b.vsMarked ? "marked" : b.vsOrigin === "only" ? "origin" : b.vsOrigin === "not" ? "notorigin" : "any";
    const tiers = (b.tiers?.length ? b.tiers : ["t1", "t2", "t3"]).map(t => Number(String(t).replace(/^t/, ""))).filter(n => [1, 2, 3].includes(n));
    out.push(normRule({
      id, kind: "act", minEsc, sees: !!(b.seen || seen0), dir: b.against ? "against" : "by",
      filter: { all: [...(b.all ?? [])], any: [...(b.any ?? [])], not: [...(b.none ?? [])] }, vs,
      uses: b.spend ? "next" : b.oncePerRound ? "round" : "every",
      dmg: { on: true, list: [{ dice: b.dmg ?? "", pool: b.dmgPool === "M" ? "M" : "B", sub: b.dmgSub || "", tiers: tiers.length ? tiers : [1, 2, 3], fx: b.fxUuid || "", text: b.text || "" }] }
    }));
  }
  for (const c of arr("covers", x => Array.isArray(x.levels))) {
    const lv = new Set(c.levels ?? []);
    add("act", { minEsc, filter: { all: c.all ?? [], any: c.any ?? [], not: c.none ?? [] }, ign: { on: true, low: lv.has("low"), medium: lv.has("medium"), high: lv.has("high") } });
  }
  for (const ig of arr("ignores", x => typeof x.rule === "string")) {
    add("act", { minEsc, filter: { all: ig.all ?? [], any: ig.any ?? [], not: ig.none ?? [] }, ign: { on: true, ...(ig.rule === "rangeBane" && ig.rangeAll ? { range: "all" } : (IGN[ig.rule] ?? { range: "one" })) } });
  }
  for (const n of arr("notes", x => "title" in x || ("text" in x && !("dmg" in x) && !("when" in x)))) add("act", { minEsc, attrs: [...(n.attrs ?? [])], note: { on: true, title: n.title || "", text: n.text || "" } });
  for (const d of arr("defenses", x => "bonus" in x || ("kind" in x && !("sub" in x) && !("formula" in x && "mode" in x && x.mode === "override")))) add("value", { minEsc, stat: "defense", which: d.kind || "all", val: d.formula || String(Math.trunc(Number(d.bonus)) || 0), mode: d.mode || "bonus", name: d.name || "", sees: !!(d.seen || seen0) });
  for (const sm of arr("speedMods", x => "formula" in x && !("bonus" in x) && !("sub" in x))) add("value", { minEsc, stat: "speed", val: String(sm.formula ?? "0"), mode: sm.mode === "override" ? "set" : (sm.kind === "bonus" ? "bonus" : "inc"), name: sm.name || "", sees: !!(sm.seen || seen0) });
  for (const r of arr("rallies", x => "bonus" in x && !("kind" in x))) add("value", { minEsc, stat: "rally", rally: String(r.bonus ?? "0"), rallyRange: r.range || 0 });
  for (const dm of arr("dmgMods", x => "sub" in x && ("n" in x || "kind" in x))) add("value", { minEsc, stat: "resist", rw: dm.kind || "resist", rwSub: dm.sub || "", rwVal: dm.formula || (dm.n ?? 0) });
  for (const w of (Array.isArray(g("freqMore")) ? g("freqMore").filter(x => typeof x === "string") : [])) add("value", { minEsc, stat: "uses", freqWhich: w });
  for (const tr of arr("triggers", x => "fxUuid" in x && ("sub" in x || "tag" in x || "pool" in x))) add("moment", { minEsc, trigger: "onDamage", do: "grantEffect", fx: tr.fxUuid || "", dmgSub: tr.sub || "", dmgTag: tr.tag || "", dmgPool: tr.pool || "any" });
  for (const ts of arr("turnStarts", x => "fxUuid" in x && !("sub" in x) && !("tag" in x) && !("dmg" in x))) add("moment", { minEsc, trigger: "turnStart", do: "grantEffect", fx: ts.fxUuid || "" });
  for (const es of arr("encStarts", x => "fxUuid" in x && !("sub" in x) && !("tag" in x) && !("dmg" in x))) add("moment", { minEsc, trigger: "encStart", do: "grantEffect", fx: es.fxUuid || "" });
  for (const m of arr("messages", x => "when" in x && "text" in x)) add("moment", { minEsc, trigger: m.when === "turn" ? "turnStart" : m.when === "markDown" ? "markDown" : "encStart", do: "message", msg: { to: m.to || "owners", text: m.text || "" } });
  for (const h of arr("escHooks", x => "when" in x && !("text" in x))) add("moment", { minEsc, trigger: h.when || "allyState", do: "escalation", range: h.range || 0 });
  for (const b of arr("bleeds", x => "dmg" in x && !("dmgPool" in x) && !("tiers" in x))) add("moment", { minEsc, trigger: "turnEnd", do: "damage", dmg: b.dmg || "1", pool: b.pool || "", sub: b.sub || "" });
  for (const p of arr("propLoss", x => "prop" in x && "which" in x)) add("modact", { minEsc, mode: "weaponProp", weapon: p.which || "fists", gl: "loses", prop: p.prop || "nonthreatening" });
  for (const l of arr("moveLimits", x => "dir" in x)) add("limit", { minEsc, moveDir: l.dir || "closer", moveHow: l.how || "cant", sees: !!(l.seen || seen0) });
  if (g("noReactions") === true) add("limit", { minEsc, noReactions: "all" });
  if (typeof g("noReactionsVs") === "string" && g("noReactionsVs")) add("limit", { minEsc, noReactions: "vsOrigin", origin: g("noReactionsVs") });
  if (g("loseAp") === true) add("ap", { minEsc, mode: "loseNow", amount: "1", byValue: true, maxDelta: false, carryToRegain: true });
  for (const a of arr("auras", x => "size" in x || "rows" in x)) add("aura", { minEsc, size: a.formula || String(a.size || 1), inside: a.rows ?? { carry: { on: !!a.fxUuid, who: a.who || "allies", self: !!a.self, fx: a.fxUuid || "" } }, show: a.show !== false, outline: a.outline || "", fill: a.fill || "" });
  return out;
}

/** Return the canonical normalized rules array for an applied ActiveEffect or passive source. */
export function effectRules(e) {
  if (!e) return [];
  if (Array.isArray(e.rules)) return e.rules;
  const r = flagOf(e, "rules");
  if (Array.isArray(r) && (!r.length || r.every(x => x && typeof x.kind === "string"))) return r.map(upgradeRule);
  return legacyFlagsToRules(e);
}

/** Return canonical normalized Ends for an applied ActiveEffect. */
export function effectEnds(e) {
  if (!e) return normEnds({});
  const en = flagOf(e, "ends");
  if (en && typeof en === "object") return normEnds(en);
  const d = flagOf(e, "duration") ?? {}, ex = [...(flagOf(e, "expireOn") ?? [])];
  const hasLeave = ex.includes("__leave"), rest = ex.filter(k => k !== "__leave");
  const tgt = String(flagOf(e, "expireTargetUuid") ?? "");
  return normEnds({
    time: { on: !!d.type, mode: d.type || "rounds", rounds: d.rounds || 1 },
    save: flagOf(e, "saveEnd") ?? {},
    down: { on: !!flagOf(e, "endsWithOrigin") },
    action: { on: rest.length > 0, filter: flagOf(e, "expireAll") ? { all: rest } : (rest.length === 1 ? { all: rest } : { any: rest }), ...(tgt ? { targetUuid: tgt } : {}) },
    leave: { on: hasLeave },
    unthreatened: { on: !!flagOf(e, "endWhenUnthreatened") }
  });
}

/** Return canonical normalized lifecycle for an applied ActiveEffect. */
export const effectLifecycle = e => normLifecycle(flagOf(e, "lifecycle") ?? {});

/** Return rule IDs that can be spent ("Next one only") from a rule list. */
export const spendableIds = rules => [...new Set((rules ?? []).map(normRule).filter(r => r.kind === "act" && r.uses === "next" && r.id).map(r => r.id))];

const RIDER_ON = rd => (rd.crit ? "crit" : rd.tiers.length === 3 ? "all" : rd.tiers.join() === "2,3" ? "t2" : rd.tiers.join() === "3" ? "t3" : rd.tiers.join() === "1,2,3" ? "t1" : rd.tiers.length ? `t${Math.min(...rd.tiers)}` : "");
/** Build mutable granted-use runtime entries from canonical `grant` rules (used when applying/syncing an ActiveEffect). */
export function grantsFromRules(rules) {
  const out = [];
  for (const r of (rules ?? []).map(upgradeRule)) {
    if (r.kind !== "grant" || r.itemType !== "action" || r.when !== "lasts" || r.amode !== "uses") continue;
    const spec = r.itemName || r.item;
    if (!spec) continue;
    const [a, b] = r.riders ?? [];
    out.push({
      spec, count: r.uses || 1, left: r.uses || 1, ap: r.ap || 0,
      boons: r.bbk === "boons" ? (r.bbn || 0) : 0, banes: r.bbk === "banes" ? (r.bbn || 0) : 0,
      distinct: !!r.distinct, wait: !!r.wait,
      on: a ? RIDER_ON(a) : "", does: a?.does ?? "half", text: String(a?.text ?? "").trim(),
      on2: b ? RIDER_ON(b) : "", does2: b?.does ?? "text", text2: String(b?.text ?? "").trim(),
      used: []
    });
  }
  return out;
}

/** Build pure gate evaluation context for an actor (and optional target / turn state). */
export function actorGateCtx(actor, opts = {}) {
  const names = new Set();
  for (const x of actor?.effects ?? []) if (!x.disabled && x.name) names.add(shortName(x.name));
  return {
    escalation: escalationOf(actor) ?? 0,
    seesOrigin: opts.seesOrigin ?? true,
    selfBloodied: !!actor?.system?.bloodied,
    selfStrained: !!actor?.system?.strained,
    targetBloodied: !!opts.target?.system?.bloodied,
    targetStrained: !!opts.target?.system?.strained,
    movedSinceStrike: !!opts.movedSinceStrike,
    stayedThisTurn: !!opts.stayedThisTurn,
    alternatedStrike: !!opts.alternatedStrike,
    targetAsLine: !!opts.targetAsLine,   // v0.0.614: a Basic Action line's Target state is the card line it writes, not a test
    statuses: actor?.statuses,
    effectNames: names
  };
}

/** All active sources (applied ActiveEffects + host-gated Item passives) for `actor`. */
export function activeEntries(actor, opts = {}) {
  const out = [];
  for (const e of allEffects(actor)) {
    if (e?.disabled || effectOff(actor, e)) continue;
    if (opts.baseOnly && !isBaseSource(e)) continue;
    out.push(e);
  }
  return out;
}

/**
 * Query every active canonical rule of `kind` across `actor`'s applied effects and item passives.
 * Evaluates each rule's shared `gate` (minEsc, seesOrigin, self/target state, turnMove, hasCond/lacksCond) and spent state.
 * Returns [{ rule, effect, source, value, origin, isBase, index }].
 */
/** A rule's origin's name for the words ("you don't see Ogre Chieftain now"); "" when it can't be read (no Foundry, a deleted creature). */
const originNameOf = uuid => { try { const d = uuid && globalThis.fromUuidSync?.(uuid); return d?.name ?? d?.actor?.name ?? ""; } catch { return ""; } };
export function rulesOfKind(actor, kind, opts = {}) {
  const out = [], baseCtx = actorGateCtx(actor, opts);
  for (const e of activeEntries(actor, opts)) {
    const rs = effectRules(e), val = effectValue(e), base = isBaseSource(e);
    rs.forEach((rule, index) => {
      if (rule.kind !== kind) return;
      if (opts.baseOnly && (hasGate(rule.gate) || !base)) return;
      if (rule.kind === "act" && rule.uses === "next" && isSpent(e, { spend: true, ruleId: rule.id })) return;
      const g = normGate(rule.gate, rule);
      const sees = g.sees ? seesOrigin(actor, g.origin ? { origin: g.origin } : e) : true;
      // v0.0.649 (the roll dialog, option D, step 5): opt-in, the rules the gate drops come back marked, with the reason (the roll dialog's
      // "Doesn't apply: ..."); every other caller gets today's list
      if (opts.withInactive) {
        const why = gateWhyNot(rule, { ...baseCtx, seesOrigin: sees, originName: sees ? "" : originNameOf(g.origin || e.origin) });
        if (why) { out.push({ rule, effect: e, source: e, value: val, origin: g.origin || e.origin || "", isBase: false, index, inactive: true, why }); return; }
      } else if (!ruleActive(rule, { ...baseCtx, seesOrigin: sees })) return;
      out.push({ rule, effect: e, source: e, value: val, origin: g.origin || e.origin || "", isBase: base && !hasGate(g), index });
    });
  }
  return out;
}

/**
 * v0.0.632 (I4, Lucas 2026-12-03, steps 1 and 3): the Actions the creature is offered now, for the HUD's Situational tab: each active `grant`
 * rule with `amode: "offers"` (Prone: Stand and Crawl), and Shake Off for each applied Effect whose Ends is a Shake Off Save (implied, no rule).
 * One entry an Action, whatever offers it: [{ key, uuid, name, causes: [{ name, kind }] }], in the order first offered. Pure over the actor.
 */
export const causeName = e => String(e?.name ?? "").replace(/^\s*Effect:\s*/i, "").replace(/\s*\([^)]*\)\s*$/, "").trim();
const causeKind = e => (e?.passive ? ({ feature: "Feature", talent: "Talent", action: "Action", folk: "Folk", weapon: "Weapon", armor: "Armor", gear: "Gear" }[e.itemType] ?? "Feature")
  : (e?.statuses?.size || flagOf(e, "source")?.isCondition || e?.system?.isCondition ? "Condition" : "Effect"));
export function offersOf(actor, opts = {}) {
  const out = new Map();
  const add = (name, uuid, e) => {
    const key = String(name || uuid || "").trim().toLowerCase();
    if (!key) return;
    const o = out.get(key) ?? { key, uuid: uuid || "", name: name || "", causes: [] };
    if (!o.uuid && uuid) o.uuid = uuid;
    const c = { name: causeName(e), kind: causeKind(e) };
    if (c.name && !o.causes.some(x => x.name === c.name)) o.causes.push(c);
    out.set(key, o);
  };
  for (const { rule: r, effect: e } of rulesOfKind(actor, "grant", opts)) {
    if (r.itemType !== "action" || r.amode !== "offers" || r.when !== "lasts") continue;
    add(String(r.itemName ?? "").trim(), String(r.item ?? "").trim(), e);
  }
  for (const e of activeEntries(actor, opts)) {
    if (e?.passive) continue;   // an applied Effect, not an item's passive
    const en = effectEnds(e);
    if (en.save?.on && en.save.when === "shakeOff") add("Shake Off", "", e);
  }
  return [...out.values()];
}

/**
 * v0.0.612 (Sorcerer S31): the active `moment` rules with the trigger "afterAction" that answer this use of an Action
 * (use: { traits, ap, basicKey }; fxrules.mjs afterActionMatches). Returns rulesOfKind's entries.
 */
export function afterActionRules(actor, use = {}) {
  return rulesOfKind(actor, "moment").filter(x => x.rule.trigger === "afterAction" && afterActionMatches(x.rule, use));
}
/**
 * v0.0.612 (Sorcerer S31, Unburnt): the active Resistance / Weakness / Immunity rules of a creature. src: the damage in hand, { originUuid (its source
 * creature), traits (its source Action's) }: a rule limited to the bearer's own Actions (`own`) counts only for that damage (fxrules.mjs resistApplies);
 * with no src (the sheet's lines) it is left out.
 */
export function resistRulesFor(actor, src = null) {
  const s = src ? { own: !!src.originUuid && !!actor?.uuid && src.originUuid === actor.uuid, traits: src.traits ?? [] } : null;
  return rulesOfKind(actor, "value").filter(x => x.rule.stat === "resist" && x.rule.rwSub && resistApplies(x.rule, s));
}

/** Does `actor` have an active `core` engine behavior (e.g. "heldInReach", "forcedMoveLock", "lowPosture", "cornerPeek", "exhaustedSleep")? */
export function hasCore(actor, behavior) {
  return rulesOfKind(actor, "core").some(x => x.rule.behavior === behavior);
}

/** First canonical `value` rule with `stat === "guard"` on an Effect item or ActiveEffect (or null). */
export function guardRuleOf(doc) {
  const rules = doc?.system ? itemRules(doc.system, doc.type || "effect") : effectRules(doc);
  return rules.find(r => r.kind === "value" && r.stat === "guard") ?? null;
}

/** Remaining Guard value stored on an active Guard ActiveEffect (0 if disabled or not a Guard Effect). */
export function effectGuardLeft(effect) {
  if (!effect || effect.disabled) return 0;
  const v = Number(flagOf(effect, "guardLeft"));
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** Highest remaining Guard across all active Guard Effects on an actor (0 if none). */
export function maxGuardOf(actor) {
  let max = 0;
  for (const e of actor?.effects ?? []) {
    const v = effectGuardLeft(e);
    if (v > max) max = v;
  }
  return max;
}

/**
 * Pure (v0.0.611): does an ActiveEffect end when an encounter ends?
 * Every effect measured in combat time (EoT, rounds, Fading, EoE), Guard, Lingering, or `fromEscalation` ends with the encounter,
 * UNLESS `ends.keepAfterCombat` is checked (or it is a Wound / Exhausted). Effects measured outside combat stay.
 */
export function endsWithEncounter(effect) {
  if (!effect || flagOf(effect, "wound") || effect.statuses?.has?.("exhausted")) return false;
  const ends = effectEnds(effect);
  if (ends.keepAfterCombat) return false;
  const dType = flagOf(effect, "duration")?.type || (ends.time?.on ? ends.time.mode : "");
  if (["eot", "rounds", "fading", "encounter"].includes(dType)) return true;
  if (effectGuardLeft(effect) > 0 || guardRuleOf(effect)) return true;
  if (flagOf(effect, "fromEscalation")) return true;
  if (effectRules(effect).some(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage")) return true;
  return false;
}

/** Pure Buff / Debuff / Neutral classifier computed directly from an effect's canonical `rules[]`. */
export function effectPolarity(effect) {
  let buff = 0, debuff = 0;
  for (const r of effectRules(effect)) {
    switch (r.kind) {
      case "act":
        if (r.bb.on) {
          if (r.dir === "by") {
            if (r.bb.boons || r.bb.favored) buff++;
            if (r.bb.banes || r.bb.doomed) debuff++;
          } else {
            if (r.bb.boons || r.bb.favored) debuff++;
            if (r.bb.banes || r.bb.doomed) buff++;
          }
        }
        if (r.emp.on) buff++;
        if (r.dmg.on) { if (r.dir === "by") buff++; else debuff++; }
        if (r.ign.on) buff++;
        break;
      case "value":
        if (r.stat === "rally" || r.stat === "uses" || r.stat === "guard") buff++;
        else if (r.stat === "resist") { if (r.rw === "weak") debuff++; else buff++; }
        else if (r.stat === "attribute") { if ((Number(r.val) || 0) < 0) debuff++; else buff++; }   // E2: Riled, Winded
        else if (r.stat === "defense" || r.stat === "speed") {
          const n = Number(r.val);
          if (r.mode === "set" && r.stat === "speed") {
            if (String(r.val).includes("/") || (Number.isFinite(n) && n === 0)) debuff++; else buff++;
          } else if (Number.isFinite(n)) {
            if (n > 0) buff++; else if (n < 0) debuff++;
          } else buff++;
        }
        break;
      case "ap": {
        const n = Number(r.amount);
        if (r.mode === "loseNow") debuff++;
        else if (Number.isFinite(n) && n < 0) debuff++;
        else buff++;
        break;
      }
      case "moment":
        if (r.do === "damage") debuff++;
        else if (["heal", "guard", "escalation"].includes(r.do)) buff++;
        break;
      case "grant":
        if (r.itemType === "action" && r.amode !== "offers") buff++;   // v0.0.632: an offer is no buff (Prone stays a debuff)
        break;
      case "modact":
        buff++;
        break;
      case "limit":
        if (r.noReactions || r.blockActions?.on || r.blockDrag || r.moveDir || r.allTerrainDifficult || r.noConsumables) debuff++;
        if (r.passCreatures || r.noCreatureDt || r.ignoreDifficultTerrain || r.noMoveReactions || r.noActionReactions) buff++;   // v0.0.734: v0.0.703's three
        break;
      case "sense":
        if (r.sight || r.perceiveShift > 0) debuff++;
        if (r.perceiveShift < 0 || r.light?.on || r.grant?.name) buff++;
        break;
      case "aura":
        buff++;
        break;
      case "core":
        if (["heldInReach", "forcedMoveLock", "lowPosture", "exhaustedSleep"].includes(r.behavior)) debuff++;
        break;
    }
  }
  if (buff > 0 && debuff === 0) return "buff";
  if (debuff > 0 && buff === 0) return "debuff";
  if (debuff > buff) return "debuff";
  if (buff > debuff) return "buff";
  return "neutral";
}

/**
 * Enforce `lifecycle.exclusiveGroup` + `exclusiveMax` per origin before creating a new effect.
 * Deletes oldest matching active effects across `actors` (defaults to combat/scene actors + targetActor) when at/over `exclusiveMax`.
 * Returns the list of deleted `{ actor, id }` entries.
 */
export async function enforceExclusivity(targetActor, originUuid, lifecycleIn, { actors = null, excludeIds = new Set() } = {}) {
  const lc = normLifecycle(lifecycleIn);
  if (!lc.exclusiveGroup || !originUuid) return [];
  const pool = new Set(actors ?? []);
  if (targetActor) pool.add(targetActor);
  if (!actors) {
    for (const c of globalThis.game?.combat?.combatants ?? []) if (c.actor) pool.add(c.actor);
    for (const td of globalThis.canvas?.scene?.tokens ?? []) if (td.actor) pool.add(td.actor);
  }
  const matches = [];
  for (const a of pool) {
    for (const e of a?.effects ?? []) {
      if (e.disabled || excludeIds.has(e.id)) continue;
      if (String(e.origin ?? "") !== String(originUuid)) continue;
      if (effectLifecycle(e).exclusiveGroup !== lc.exclusiveGroup) continue;
      matches.push({ actor: a, effect: e, seq: Number(flagOf(e, "appliedSeq")) || 0 });
    }
  }
  const over = matches.length - (lc.exclusiveMax - 1);
  if (over <= 0) return [];
  matches.sort((a, b) => a.seq - b.seq);
  const removed = [];
  for (const m of matches.slice(0, over)) {
    try {
      await deleteEffects(m.actor, [m.effect.id]);
      removed.push({ actor: m.actor, id: m.effect.id });
    } catch (err) { console.warn("twod12 | exclusivity", err); }
  }
  return removed;
}

/** Resolve an effect's hover card text with `{origin}` filled in. */
export function resolveHoverText(sys, originUuid = "", names = {}) {
  let text = String(sys?.hover ?? "").trim() || String(sys?.autoHover ?? "").trim();
  if (!text) {
    const rs = itemRules(sys, "effect"), en = itemEnds(sys);
    text = hoverCardText(rs, en, { originName: "{origin}", names, host: "effect" });
  }
  if (text.includes("{origin}")) {
    let who = ""; try { who = originUuid ? globalThis.fromUuidSync?.(originUuid)?.name ?? "" : ""; } catch (e) { who = ""; }
    text = text.replace(/\{origin\}/g, who || "its origin");
  }
  return plainText(text);
}

/** Short plain-text summary of what an Effect item or applied ActiveEffect does (replaces retired fxdetails.mjs). */
export function effectWhat(doc) {
  if (!doc) return "";
  const rules = doc.type ? itemRules(doc.system, doc.type) : effectRules(doc);
  if (!rules.length) return "";
  const ends = doc.type ? itemEnds(doc.system) : effectEnds(doc);
  return plainText(hoverCardText(rules, ends, { host: doc.type || "effect" })).replace(/\.$/, "");
}
