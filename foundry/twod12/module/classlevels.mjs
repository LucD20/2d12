// v0.0.185 (pack C2): the levels of a Class, as sections, and what the player can choose in each. No Foundry calls here: the class window,
// the Class sheet (classsheet.mjs; the Levels window until v0.0.660) and the tests all use these functions.
//
// class.system.levels = [ { sections: [section, ...] }, ... ]   (index 0 is level 1)
// section = { id, title, kind: "items" | "attr" | "repertoire" | "talent" | "groups", mode: "granted" | "choice" (items only), pick,
//             items: [uuid] (items), pairs: [{ a, b }] (attr), freq (repertoire), category (talent: an optional Talent category) }
// A "groups" section (the Kineticist's Gates; any class can have one) offers groups to open and a way to open them:
//   modes: [{ id, name, groups: how many groups it opens, pick: how many items with it (0: the section's), text, grants: [uuid] }], groups: [{ id, name, grants: [uuid], byMode: { mode id: [uuid] } (v0.0.939: what it gives in that mode only), items: [uuid] }],
//   pick: how many of the open groups' items are chosen, pickTitle: what those items are called ("Spells"), note.
// An open group gives its grants; its items can be chosen. The picks map keeps the chosen items under the section's id, as any choice does,
// the mode under "<id>/mode" and the groups under "<id>/groups".
// A "magic" section (v0.0.908; the Sorcerer's and the Witch's Spells) says how many spells the class knows (pick); they are chosen in the Magic
// step, after the Paths and Schools (magic.mjs), never here. Its items are the class's own Innate spells, offered whatever the ranks.
// info(uuid) -> { uuid, name, type, frequency, escalation } or null: what the functions need to know about an item.

export const SECTION_KINDS = { items: "Items I drop", attr: "Attribute increase", repertoire: "From the Repertoire", talent: "Talent", groups: "Groups to open", magic: "Spells (the Magic step)" };
export const SECTION_FREQS = { any: "Any", passive: "Passive", turn: "Turn", round: "Round", encounter: "Encounter", daily: "Daily" };
export const ATTR_KEYS = ["body", "mind", "appeal", "instinct"];
const ATTR_NAMES = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
/** Pure: a pair's options. A pair with one Attribute (b empty) is a fixed increase: no choice (v0.0.882). */
export const pairOpts = p => [...new Set([p?.a, p?.b].filter(Boolean))];
export const pairText = (p, names = ATTR_NAMES) => `${pairOpts(p).map(k => names[k] ?? k).join(" or ") || "?"} +1`;

let seq = 0;
export const newSectionId = () => `s${Date.now().toString(36)}${(seq++).toString(36)}`;
export function newSection(kind = "items") {
  return { id: newSectionId(), title: kind === "attr" ? "Attribute increases" : kind === "talent" ? "Talent" : "New section", kind, mode: "choice", pick: 1, items: [],
    pairs: kind === "attr" ? [{ a: "body", b: "appeal" }] : [], freq: "any", category: "" };
}

export const sectionsAt = (cls, level) => cls?.levels?.[level - 1]?.sections ?? [];
export const isChoice = s => s.kind === "repertoire" || s.kind === "talent" || (s.kind === "items" && s.mode === "choice");
export const isMagic = s => s?.kind === "magic";
export const isGroups = s => s?.kind === "groups";
/** Every card a section names: its items, and for a "groups" section what its modes and groups give and offer. */
export const sectionUuids = s => [...new Set([...(s?.items ?? []), ...(s?.modes ?? []).flatMap(m => m.grants ?? []), ...(s?.groups ?? []).flatMap(g => [...(g.grants ?? []), ...Object.values(g.byMode ?? {}).flat(), ...(g.items ?? [])])])];
export const modeKey = id => `${id}/mode`, groupsKey = id => `${id}/groups`;
/** Pure (v0.0.937): how many cards a "groups" section chooses with this mode: the mode's own number (Single Gate: 1 spell), else the section's. */
export const pickOf = (sec, mode = null) => Math.max(0, Number(mode?.pick) || Number(sec?.pick) || 0);
/** Pure: that number in words: "2", or by mode when they differ ("2 or 1"). */
export const pickText = sec => [...new Set((sec?.modes?.length ? sec.modes : [null]).map(m => pickOf(sec, m)))].join(" or ");
const one = w => String(w ?? "").replace(/s$/i, "");

/**
 * Pure: where a "groups" section stands with these picks. mode: the chosen mode or null; open: the open groups, in the section's order (at most
 * the mode's count); needGroups; avail: the open groups' items; need: how many of them are chosen (the section's pick, or every one when fewer
 * are written); chosen; grants: what the mode and the open groups give ([{ uuid, group }]); missing: what is still to choose, in words.
 */
export function groupState(sec, picks = {}, owned = new Set()) {
  const modes = sec.modes ?? [], groups = sec.groups ?? [];
  const mode = modes.find(m => m.id === (picks[modeKey(sec.id)] ?? [])[0]) ?? (modes.length === 1 ? modes[0] : null);
  const needGroups = mode ? Math.min(Math.max(1, Number(mode.groups) || 1), groups.length) : 0;
  const ids = (picks[groupsKey(sec.id)] ?? []).filter(id => groups.some(g => g.id === id));
  const open = groups.filter(g => ids.includes(g.id)).slice(0, needGroups || groups.length);
  const avail = [...new Set(open.flatMap(g => g.items ?? []))].filter(u => !owned.has(u));
  const full = !!mode && open.length >= needGroups;
  const need = full ? Math.min(Math.max(0, pickOf(sec, mode)), avail.length) : 0;
  const chosen = (picks[sec.id] ?? []).filter(u => avail.includes(u)).slice(0, need);
  const grants = [...(mode?.grants ?? []).map(u => ({ uuid: u, group: "" })), ...open.flatMap(g => [...(g.grants ?? []), ...(g.byMode?.[mode?.id] ?? [])].map(u => ({ uuid: u, group: g.id })))];
  const word = sec.pickTitle || "Picks", missing = [];
  if (!mode) missing.push(`${sec.title}: ${modes.map(m => m.name).join(" or ")}`);
  else if (!full) missing.push(`${sec.title} ${open.length} / ${needGroups}`);
  else if (chosen.length < need) missing.push(`${word} ${chosen.length} / ${need}`);
  const short = full && need < pickOf(sec, mode) ? `Only ${avail.length} ${avail.length === 1 ? "is" : "are"} written for ${open.map(g => g.name).join(" and ")}.` : "";
  const ask = full ? `Choose ${need} ${(need === 1 ? one(word) : word).toLowerCase()} from your ${open.length === 1 ? one(sec.title) : sec.title}.` : "";
  return { mode, open, needGroups, avail, need, chosen, grants, missing, full, short, ask, word };
}
/** Pure: the picks after a click in a "groups" section: its mode, a group opened or closed, an item chosen or dropped (only: never drop it). */
export function groupPick(picks, sec, what, v, { only = false } = {}) {
  const next = { ...picks }, mk = modeKey(sec.id), gk = groupsKey(sec.id), order = (sec.groups ?? []).map(g => g.id);
  if (what === "mode" && (sec.modes ?? []).some(m => m.id === v)) next[mk] = [v];
  let st = groupState(sec, next);
  if (what === "group" && st.mode && order.includes(v)) {
    let ids = st.open.map(g => g.id);
    if (ids.includes(v)) ids = ids.filter(x => x !== v); else if (st.needGroups <= 1) ids = [v]; else if (ids.length < st.needGroups) ids.push(v);
    next[gk] = ids.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  } else next[gk] = st.open.map(g => g.id);
  st = groupState(sec, next);
  let cur = (next[sec.id] ?? []).filter(u => st.avail.includes(u)).slice(0, st.need);
  if (what === "item" && st.avail.includes(v)) { if (cur.includes(v)) { if (!only) cur = cur.filter(u => u !== v); } else if (cur.length < st.need) cur.push(v); }
  next[sec.id] = cur;
  return next;
}
/** Pure: the Quick build of a "groups" section: its first mode, its first groups, then its quick items (else the first ones). What is chosen stays. */
export function groupQuick(picks, sec) {
  let next = { ...picks };
  if (!groupState(sec, next).mode && sec.modes?.[0]) next = groupPick(next, sec, "mode", sec.modes[0].id);
  for (const g of sec.groups ?? []) { const st = groupState(sec, next); if (st.open.length >= st.needGroups) break; if (!st.open.includes(g)) next = groupPick(next, sec, "group", g.id); }
  for (const u of [...(sec.quick ?? []), ...groupState(sec, next).avail]) next = groupPick(next, sec, "item", u, { only: true });
  return next;
}
export const isGranted = s => s.kind === "items" && s.mode === "granted";

/** A Repertoire item's Frequency: a Feature (or Talent) is Passive; an Action has its own. */
export const freqOf = i => (!i ? "" : i.type === "action" ? (i.frequency || "") : "passive");
// the Frequencies' colors (config.mjs FREQ_COLORS; written here so this file stays free of imports)
const LV_FREQ = { atwill: "#3B6D11", turn: "#0F6E6E", round: "#185FA5", encounter: "#A32D2D", daily: "#5B3FA6", "": "#5F5E5A", none: "#5F5E5A" };
// v0.0.369 (STYLE-1, Lucas: "everything looks too equal"): a section's color says what it gives (--sc), an item's type line and a library
// heading take their Frequency's color (--fq): gold an Attribute increase, the Frequency's color a Repertoire pick, the Escalation orange an
// Escalation or Apex section, green a Talent, stone the plain lists.
export const ESC_COLOR = "#c9821f"; const STONE = "#8c7d63";
export const sectionColor = (x, isEsc = () => false) => (x.kind === "attr" ? "#b8860b" : x.kind === "talent" ? LV_FREQ.atwill
  : x.kind === "repertoire" ? (LV_FREQ[x.freq] && x.freq ? LV_FREQ[x.freq] : LV_FREQ.none)
  : /^(Escalation|Apex)\b/.test(x.title ?? "") || ((x.items ?? []).length && (x.items ?? []).every(isEsc)) ? ESC_COLOR : STONE);


/** Everything a section offers before anything is taken away. talents: the Talents the character could take at this level (uuids). */
export function candidates(sec, cls, info, talents = []) {
  if (sec.kind === "items") return [...new Set(sec.items ?? [])];
  if (sec.kind === "repertoire") return [...new Set(cls.repertoire ?? [])].filter(u => sec.freq === "any" || !sec.freq || freqOf(info(u)) === sec.freq);
  if (sec.kind === "talent") {
    const cat = String(sec.category ?? "").trim().toLowerCase();
    return [...new Set(talents)].filter(u => { const i = info(u); return !cat || `${i?.group ?? ""} ${i?.category ?? ""}`.toLowerCase().includes(cat); });   // v0.1.57: a Talent keeps its category in group ("combat", "skill")
  }
  return [];
}

/** The items Granted sections give at a level. */
export const grantedAt = (cls, level) => new Set(sectionsAt(cls, level).filter(isGranted).flatMap(s => s.items ?? []));

/**
 * The state of one level in the class window.
 *   owned: uuids the character has from before (granted and chosen at earlier levels, or from anywhere else)
 *   picks: { sectionId: [uuid] } chosen so far in this window (oldest first)
 *   attrs: { sectionId: [attrKey | null per pair] }
 *   priorAttrs: Attribute increases chosen at earlier levels (Distinct Choices)
 */
export function levelModel(cls, level, { owned = [], picks = {}, attrs = {}, priorAttrs = [], info = () => null, talents = [] } = {}) {
  const sections = sectionsAt(cls, level);
  const ownedSet = new Set(owned), granted = grantedAt(cls, level);
  const out = [];
  for (const s of sections) {
    if (s.kind === "attr") {
      const chosen = attrs[s.id] ?? [];
      const fixedHere = sections.filter(x => x.kind === "attr").flatMap(x => (x.pairs ?? []).map(pairOpts).filter(o => o.length === 1).flat());   // a class's increases go to different Attributes
      const pairs = (s.pairs ?? []).map((p, i) => {
        const opts = pairOpts(p), fixed = opts.length === 1;
        const free = fixed ? [] : opts.filter(k => !priorAttrs.includes(k) && !fixedHere.includes(k));
        return { i, opts, free, fixed, chosen: fixed ? opts[0] : chosen[i] ?? null };
      });
      const need = pairs.filter(p => p.free.length).length, made = pairs.filter(p => p.free.length && p.chosen).length;
      out.push({ s, kind: "attr", pairs, need, made, pill: made >= need ? "Chosen" : `Choose ${need}`, done: made >= need,
        sub: "One from each pair. These can't be changed later." });
      continue;
    }
    if (isGranted(s)) {
      out.push({ s, kind: "granted", list: [...new Set(s.items ?? [])], need: 0, made: 0, pill: "Granted", done: true, sub: "Yours at this level." });
      continue;
    }
    if (isGroups(s)) {
      const g = groupState(s, picks, ownedSet);
      // one choice for the mode, one a group, one an item (before the mode is chosen: the mode and one group at least)
      const need = 1 + (g.mode ? g.needGroups : 1) + g.need, made = (g.mode ? 1 : 0) + Math.min(g.open.length, g.needGroups) + g.chosen.length;
      out.push({ s, kind: "groups", ...g, needItems: g.need, list: g.avail, need, made, pill: made >= need ? "Chosen" : `${made} / ${need}`, done: !g.missing.length, sub: g.ask });
      continue;
    }
    if (isMagic(s)) {
      const chosen = [...(picks[s.id] ?? [])];   // no choice counted here: the Magic step asks for them
      out.push({ s, kind: "magic", list: chosen, chosen, need: 0, made: 0, pill: "", done: true, sub: "" });
      continue;
    }
    if (!isChoice(s)) continue;
    const cand = candidates(s, cls, info, talents);
    const elsewhere = new Set(sections.filter(o => o !== s && isChoice(o)).flatMap(o => picks[o.id] ?? []));
    const available = cand.filter(u => !ownedSet.has(u) && !granted.has(u) && !elsewhere.has(u));
    const chosen = (picks[s.id] ?? []).filter(u => available.includes(u));
    const need = Math.min(Math.max(0, s.pick ?? 1), available.length), made = Math.min(need, chosen.length);
    const pill = need === 0 ? "Complete" : made >= need ? "Chosen" : `${made} / ${need}`;
    const sub = s.kind === "repertoire" ? `Choose ${s.pick} from the Repertoire (${s.freq && s.freq !== "any" ? SECTION_FREQS[s.freq] : "any Frequency"}).`
      : s.kind === "talent" ? (cand.length ? `Choose ${s.pick} Talent${s.pick === 1 ? "" : "s"}.` : "The Talents are set aside for now (Chapter 5): this slot stays empty.") : `Choose ${s.pick}.`;
    out.push({ s, kind: "choice", list: available, chosen, need, made, pill, done: made >= need, empty: need === 0, sub });
  }
  const total = out.reduce((n, x) => n + x.need, 0), made = out.reduce((n, x) => n + x.made, 0);
  return { sections: out, total, made, complete: made >= total };
}

/** Choose or put back one item. Pick 1: another choice replaces it. Pick N: at most N, choosing past N drops the oldest. */
export function togglePick(picks, sec, uuid) {
  const cur = [...(picks[sec.id] ?? [])];
  const at = cur.indexOf(uuid);
  if (at >= 0) cur.splice(at, 1);
  else {
    const n = Math.max(1, sec.pick ?? 1);
    if (n === 1) cur.length = 0;
    cur.push(uuid);
    while (cur.length > n) cur.shift();
  }
  return { ...picks, [sec.id]: cur };
}

/**
 * Choose an Attribute for one pair. Distinct Choices (Chapter 5): an Attribute chosen at an earlier level can't be chosen; one chosen in
 * another pair of this level moves here (that pair is cleared and must be chosen again). Clicking the chosen one again puts it back.
 */
export function setAttr(attrs, sections, secId, pair, key, priorAttrs = []) {
  if (priorAttrs.includes(key)) return attrs;
  const next = Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, [...v]]));
  const mine = next[secId] ??= [];
  if (mine[pair] === key) { mine[pair] = null; return next; }
  for (const s of sections.filter(x => x.kind === "attr")) {
    const arr = next[s.id] ??= [];
    arr.forEach((v, i) => { if (v === key && !(s.id === secId && i === pair)) arr[i] = null; });
  }
  mine[pair] = key;
  return next;
}

/** The Attribute increases chosen, in section and pair order. */
export const attrList = (cls, level, attrs) => sectionsAt(cls, level).filter(s => s.kind === "attr").flatMap(s => (s.pairs ?? []).map((p, i) => (pairOpts(p).length === 1 ? pairOpts(p)[0] : attrs[s.id]?.[i])).filter(Boolean));

/** What a confirmed level gives: the items to add (each with its section) and the Attribute increases. */
export function levelPlan(cls, level, model) {
  const grant = [];
  for (const x of model.sections) {
    if (x.kind === "granted") for (const u of x.list) grant.push({ uuid: u, section: x.s.id, kind: x.s.kind, title: x.s.title });
    else if (x.kind === "choice") x.chosen.slice(0, x.need).forEach((u, n) => grant.push({ uuid: u, section: x.s.id, kind: x.s.kind, title: x.s.title, slot: n }));
    else if (x.kind === "groups") {
      // an open group's grants, then the chosen items, each with the group it came from (the Build tab files them under it)
      for (const g of x.grants) grant.push({ uuid: g.uuid, section: x.s.id, kind: "items", title: x.s.title, group: g.group });
      x.chosen.forEach((u, n) => grant.push({ uuid: u, section: x.s.id, kind: "items", title: x.s.title, group: x.open.find(g => (g.items ?? []).includes(u))?.id ?? "", slot: n }));
    }
  }
  return grant;
}

/** "Body or Appeal +1, Mind or Instinct +1": the Attribute increases of a level (read-only on the Details tab). */
export const attrLine = (cls, level = 1) => sectionsAt(cls, level).filter(s => s.kind === "attr").flatMap(s => s.pairs ?? []).map(p => pairText(p)).join(", ");

/** The other sections of the level that hold this item ("also in: ..." in the Levels window). */
export const alsoIn = (cls, level, sec, uuid) => sectionsAt(cls, level).filter(o => o !== sec && o.kind === "items" && (o.items ?? []).includes(uuid)).map(o => o.title);

/** Choices to make at a level for a new character (nothing owned yet but what earlier levels grant; Talent sections count their Pick). */
export function choicesToMake(cls, level, info = () => null) {
  const owned = [];
  for (let l = 1; l < level; l++) owned.push(...grantedAt(cls, l));
  const sections = sectionsAt(cls, level);
  const fake = sections.filter(s => s.kind === "talent").flatMap(s => Array.from({ length: Math.max(0, s.pick ?? 1) }, (_, i) => `talent:${s.id}:${i}`));
  const group = id => sections.find(s => s.id === id)?.category ?? "", as = u => (/^talent:/.test(u) ? { group: group(u.split(":")[1]) } : info(u));   // a stand-in is of its section's category
  return levelModel(cls, level, { owned, info: as, talents: fake }).total;
}

/** What the designer reads under a section: "Player sees: ..." or a warning. */
export function playerSees(cls, level, sec, info = () => null) {
  const nameOf = u => info(u)?.name ?? "(missing item)";
  if (sec.kind === "attr") return { text: (sec.pairs ?? []).map(p => pairText(p)).join(" · ") || "No pairs yet.", warn: !(sec.pairs ?? []).length };
  if (isGroups(sec)) {
    const gs = sec.groups ?? [], ms = sec.modes ?? [];
    return { text: `${ms.map(m => `${m.name}: ${m.groups} of ${gs.map(g => g.name).join(", ")}`).join(" · ") || "No way to open them yet."}; choose ${pickText(sec)} ${(sec.pickTitle || "picks").toLowerCase()}`, warn: !gs.length || !ms.length };
  }
  if (sec.kind === "talent") return { text: `Choose ${sec.pick} Talent${sec.pick === 1 ? "" : "s"}${sec.category ? ` (${sec.category})` : ""}`, warn: false };
  if (sec.kind === "repertoire") {
    const grantedAll = new Set((cls.levels ?? []).flatMap((l, i) => [...grantedAt(cls, i + 1)]));
    const k = candidates(sec, cls, info).filter(u => !grantedAll.has(u)).length;
    return { text: `Choose ${sec.pick} from the Repertoire (${sec.freq && sec.freq !== "any" ? SECTION_FREQS[sec.freq] : "any Frequency"}, ${k} available)`, warn: k < sec.pick };
  }
  const n = (sec.items ?? []).length;
  if (!n) return { text: "Empty: drop at least one item.", warn: true };
  if (sec.mode === "granted") return { text: `Granted: ${sec.items.map(nameOf).join(", ")}`, warn: false };
  if (sec.pick > n) return { text: `Choose ${sec.pick} but only ${n} item${n === 1 ? "" : "s"} to pick from.`, warn: true };
  return { text: `Choose ${sec.pick} of ${n}`, warn: false };
}

/** The Stage a level starts (5: Stage 2, 8: Stage 3), for the window's header. */
// pack MOD (v0.0.305); v0.0.407 (Stage 0 in Foundry; book, Chapter 5): Stage 1 starts at level 4, Stage 3 at level 12.
export const STAGE1_LEVEL = 4, STAGE3_LEVEL = 12;
export const stageLine = level => level === STAGE1_LEVEL ? "Stage 1: +1 to your Weapon or Power Modifier (never above +4)." : level === STAGE3_LEVEL ? "Stage 3: your Weapon and Power Modifiers +1 (never above +4)." : "";
