// v0.1.13 (the Effects review, question 24; Lucas: "B", "GM"; the mockup: foundry/mockups/class-magic-and-code/): the { } view of a whole item. Its
// `system` as text, beside a list of the keys its sheet has no field for: what is written (a click goes to its line) and what can be added (a click
// writes it). The GM sees it, on every item sheet. The keys come from the live schema (data.mjs), their words from itemkeys.mjs.
//   - the text: the sheet's order; a key at its default and what the system keeps by itself are left out;
//   - the check as typed: a key that isn't one, a value of another kind or outside its list, and the rules' own issues (fxrules.mjs itemIssueList).
//     An error keeps Save off; a warning doesn't;
//   - Save: a key taken out of the text goes back to its default; what is left out of the text stays as it is.
// Pure up to drawItemCode, which draws the view in a sheet and wires it.
import * as R from "./fxrules.mjs";
import { issueLine, parseLine, warnText } from "./fxcode.mjs";
import { HIDDEN, KEPT, OLD } from "./itemkeys.mjs";
import { newSectionId } from "./classlevels.mjs";
import { slugOf } from "./facts.mjs";
import { esc } from "./util.mjs";

const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TYPE = { action: "an Action", feature: "a Feature", talent: "a Talent", weapon: "a weapon", armor: "an armor", gear: "gear", effect: "an Effect", folk: "a Folk", class: "a class" };
const own = (o, k) => Object.hasOwn(o ?? {}, k), words = type => HIDDEN[type] ?? {};
const skipped = (type, path) => own(KEPT[type], path) || own(OLD[type], path);

/* ------------------------------------------------------------------ the schema as plain nodes */
/**
 * A data field as a node: { t: "s" | "n" | "b" | "l" | "o" | "any", d (its default), c (its values, { key: words }), of (a list's entry), k (an
 * object's keys), int, min }. F: foundry.data.fields (an instance check: a class's name doesn't survive a minified build).
 */
export function nodeOf(f, F = globalThis.foundry.data.fields) {
  const is = n => typeof F[n] === "function" && f instanceof F[n];
  if (is("SchemaField")) return { t: "o", k: Object.fromEntries(Object.entries(f.fields).map(([k, v]) => [k, nodeOf(v, F)])) };
  if (is("SetField") || is("ArrayField")) return { t: "l", of: nodeOf(f.element, F) };
  const t = is("NumberField") ? "n" : is("BooleanField") ? "b" : is("StringField") ? "s" : "any";
  if (t === "any") return { t };
  const init = typeof f.getInitialValue === "function" ? f.getInitialValue({}) : f.initial, c = typeof f.choices === "function" ? f.choices() : f.choices;
  return { t, d: init === undefined ? { s: "", n: 0, b: false }[t] : init, ...(c ? { c: Array.isArray(c) ? Object.fromEntries(c.map(k => [k, ""])) : Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "string" ? v : v?.label ?? ""])) } : {}),
    ...(t === "n" && f.integer ? { int: true } : {}), ...(t === "n" && Number.isFinite(f.min) ? { min: f.min } : {}) };
}
const nodeAt = (root, path) => { let n = root; for (const p of path ? path.match(/[^.[\]]+|\[\]/g) : []) { n = p === "[]" ? n?.of : n?.t === "o" ? n.k[p] : null; if (!n) return null; } return n; };

/* ------------------------------------------------------------------ the item as text */
const FIRST = { action: ["category", "level", "traits", "reaction", "targets", "distance", "vs", "ranks", "frequency", "escalation", "structure", "requirements", "triggerText", "trigger", "skill", "rollLabel", "lines", "versions", "stateLines", "special"], class: ["rallyMod", "speedMod", "healthHigh", "healthLow"] };
const LAST = ["flavor", "description", "rules", "automation", "automationNote", "slug"];
/** A value without what its schema gives anyway; undefined when nothing is left. */
function sparse(v, n, path, type) {
  if (!n || n.t === "any") return v == null || (isObj(v) && !Object.keys(v).length) ? undefined : v;
  if (n.t === "l") return Array.isArray(v) && v.length ? v.map(x => sparse(x, n.of, `${path}[]`, type) ?? (isObj(x) ? {} : x)) : undefined;
  if (n.t === "o") {
    if (!isObj(v)) return undefined;
    const out = {};
    for (const k of Object.keys(n.k)) {
      const p = path ? `${path}.${k}` : k;
      if (skipped(type, p) || !(k in v)) continue;
      const x = sparse(v[k], n.k[k], p, type);
      if (x !== undefined || p === "versions[].ap") out[k] = x ?? v[k];   // a Version always says its AP
    }
    return Object.keys(out).length ? out : undefined;
  }
  return v == null || same(v, n.d) ? undefined : v;
}
const inline = v => JSON.stringify(v, null, 1).replace(/\n\s*/g, " ").replace(/\[ /g, "[").replace(/ \]/g, "]");
/** JSON, one key a line; a list or an object that fits stays on its key's line. */
function print(v, pad, force, width) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  const one = inline(v);
  if (!force && one.length + pad.length <= width) return one;
  const list = Array.isArray(v), next = `${pad}  `;
  const inner = list ? v.map(x => next + print(x, next, isObj(x) && "ap" in x, width)) : Object.entries(v).map(([k, x]) => `${next}${JSON.stringify(k)}: ${print(x, next, k === "versions", width)}`);
  return `${list ? "[" : "{"}\n${inner.join(",\n")}\n${pad}${list ? "]" : "}"}`;
}
/** The item's stored `system` as the view writes it. width: the characters a line holds. */
export function itemToCode(sys, type, root, width = 66) {
  const v = sparse(sys, root, "", type) ?? {}, f = FIRST[type] ?? [], ks = Object.keys(v), out = {};
  for (const k of [...f, ...ks.filter(k => !f.includes(k) && !LAST.includes(k)), ...LAST]) if (k in v) out[k] = v[k];
  return Object.keys(out).length ? print(out, "", true, width) : "{\n}";
}

/* ------------------------------------------------------------------ the text read as it stands */
/** The text as typed, half written too: { keys: [{ key, path, exact, line, end }], strings: [{ a, b, role, path, box }], boxes: [{ t, path, exact, keys, a, b, line, end }] }. */
export function scan(text) {
  const keys = [], strings = [], boxes = [], st = [];
  let line = 1;
  const valPath = f => (!f ? ["", ""] : f.t === "o" ? [f.path ? `${f.path}.${f.key}` : f.key, f.exact ? `${f.exact}.${f.key}` : f.key] : [`${f.path}[]`, `${f.exact}[${f.i}]`]);
  for (let i = 0; i < text.length; i++) {
    const c = text[i], f = st.at(-1);
    if (c === "\n") line++;
    else if (c === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"' && text[j] !== "\n") j += text[j] === "\\" ? 2 : 1;
      const s = text.slice(i + 1, j), isKey = f?.t === "o" && f.want === "key", [path, exact] = isKey ? [f.path ? `${f.path}.${s}` : s, f.exact ? `${f.exact}.${s}` : s] : valPath(f);
      strings.push({ a: i + 1, b: Math.min(j, text.length), role: isKey ? "key" : "value", path, box: f });
      if (isKey) { const k = { key: s, path, exact, line, end: line }; keys.push(k); f.keys.push(s); f.key = s; f.k = k; f.want = "colon"; }
      i = Math.min(j, text.length - 1);
      if (text[i] === "\n") line++;
    } else if (c === ":" && f?.t === "o") f.want = "value";
    else if (c === ",") { if (f?.t === "o") f.want = "key"; else if (f) f.i++; }
    else if (c === "{" || c === "[") { const [path, exact] = valPath(f), b = { t: c === "{" ? "o" : "l", path, exact, want: "key", keys: [], i: 0, a: i, line }; st.push(b); boxes.push(b); }
    else if (c === "}" || c === "]") { const b = st.pop(); if (b) { b.b = i; b.end = line; } const p = st.at(-1); if (p?.k) p.k.end = line; }
  }
  return { keys, strings, boxes };
}

/* ------------------------------------------------------------------ the check */
/** How many letters apart two words are. */
function apart(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  const r = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let p = r[0]; r[0] = i; for (let j = 1; j <= b.length; j++) { const t = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return r[b.length];
}
/** " The nearest is ...": the word a misspelled one was meant to be, when one is close. */
const nearest = (x, list) => { const g = list.map(a => [apart(a, x), a]).sort((a, b) => a[0] - b[0])[0]; return g && g[0] <= 2 ? ` The nearest is "${g[1]}".` : ""; };
/** Where itemIssueList's place is in the text ("rule:0", "ends:theyRoll", "zone:2"). */
const placeOf = at => { const [k, x] = String(at).split(":"); return { rule: `rules[${x}]`, version: `versions[${x}]`, chain: "chainStops", area: "areaCfg", again: "ifAppliedAgain", ends: x ? `ends.${x}` : "ends", zone: x ? `zone.inside[${x}]` : "zone" }[k] ?? k; };
/**
 * The check of the text as typed: { value (null when it can't be read), errors, warnings: [{ line, text }] }. An error keeps Save off.
 * ctx: known (fxsheet.mjs knownSlugs), name (the item's name: a rule on an Action is read for that Action only).
 */
export function checkItem(text, type, root, ctx = {}) {
  const out = { value: null, errors: [], warnings: [] };
  let v;
  try { v = JSON.parse(text); } catch (e) { out.errors.push({ line: parseLine(text, e), text: `Not ${TYPE[type]} yet.` }); return out; }
  if (!isObj(v)) { out.errors.push({ line: 1, text: `Not ${TYPE[type]} yet.` }); return out; }
  const s = scan(text), lineOf = ex => { for (let e = ex; e; e = e.replace(/(\[\d+\]|\.?[^.[\]]+)$/, "")) { const l = s.keys.find(k => k.exact === e)?.line ?? s.boxes.find(b => b.exact === e)?.line; if (l) return l; } return 1; }, err = (ex, t) => out.errors.push({ line: lineOf(ex), text: t });
  for (const b of s.boxes) for (const k of new Set(b.keys.filter((k, i) => b.keys.indexOf(k) !== i))) out.errors.push({ line: s.keys.filter(x => x.exact === (b.exact ? `${b.exact}.${k}` : k)).at(-1)?.line ?? b.line, text: `"${k}" is written twice.` });
  const walk = (x, n, path, ex, key) => {
    if (!n || n.t === "any") return;
    if (n.t === "l") { if (Array.isArray(x)) x.forEach((y, i) => walk(y, n.of, `${path}[]`, `${ex}[${i}]`, key)); else err(ex, `"${key}" is a list: [ … ]`); return; }
    if (n.t === "o") {
      if (!isObj(x)) return err(ex, `"${key}" is an object: { … }`);
      for (const [k, y] of Object.entries(x)) {
        const p = path ? `${path}.${k}` : k, e = ex ? `${ex}.${k}` : k;
        if (own(KEPT[type], p)) err(e, `The system writes "${k}": leave it out.`);
        else if (own(OLD[type], p)) err(e, `Nothing reads "${k}" any more: leave it out.`);
        else if (!own(n.k, k)) {
          err(e, `"${k}" isn't a key of ${path === "versions[]" ? "a Version" : path ? `"${path.split(".").at(-1).replaceAll("[]", "")}"` : TYPE[type]}.${nearest(k, Object.keys(n.k).filter(a => !skipped(type, path ? `${path}.${a}` : a)))}`);
        } else walk(y, n.k[k], p, e, k);
      }
      return;
    }
    if (typeof x !== { s: "string", n: "number", b: "boolean" }[n.t]) return err(ex, `"${key}" is ${{ s: 'a text in quotes: "…"', n: "a number", b: "true or false" }[n.t]}.`);
    if (n.int && !Number.isInteger(x)) return err(ex, `"${key}" is a whole number.`);
    if (n.min !== undefined && x < n.min) return err(ex, `"${key}" is ${n.min} or more.`);
    if (n.c && x !== "" && !own(n.c, x)) { const ks = Object.keys(n.c).filter(Boolean); err(ex, `"${x}" isn't a value of "${key}"${ks.length <= 10 ? `: ${ks.join(", ")}.` : `.${nearest(x, ks)}`}`); }
  };
  walk(v, root, "", "", "");
  const ids = (Array.isArray(v.rules) ? v.rules : []).map(r => r?.id);
  ids.forEach((id, i) => { if (id && ids.indexOf(id) !== i) err(`rules[${i}]`, `Two rules have the id "${id}".`); });
  if (!out.errors.length && type !== "class") for (const x of R.itemIssueList(fill(v, root), { host: type, known: ctx.known ?? null, self: v.slug || slugOf(ctx.name ?? "") })) {
    const warn = /^warning: /.test(x.text), t = x.text.replace(/^warning: /, ""), ex = placeOf(x.at), b = s.boxes.find(y => y.exact === ex);
    const line = b ? b.line - 1 + (issueLine(text.split("\n").slice(b.line - 1, b.end).join("\n"), t) || 1) : lineOf(ex);
    (warn ? out.warnings : out.errors).push({ line, text: warn ? warnText(t) : /[.!?]$/.test(t) ? t : `${t}.` });
  }
  if (type === "action" && !out.errors.length) {
    const tr = v.traits ?? [];
    if (v.engagedOk && !tr.includes("ranged")) out.warnings.push({ line: lineOf("engagedOk"), text: '"engagedOk" does nothing on an Action without [Ranged].' });
    if (v.noOffhandBane && !(tr.includes("strike") && tr.includes("weapon"))) out.warnings.push({ line: lineOf("noOffhandBane"), text: '"noOffhandBane" does nothing without [Strike] and [Weapon].' });
  }
  if (!out.errors.length) out.value = v;
  return out;
}

/* ------------------------------------------------------------------ Save */
/** A value with its defaults written in. */
function fill(x, n) {
  if (n.t === "any") return x ?? {};
  if (n.t === "l") return (x ?? []).map(y => fill(y, n.of));
  if (n.t === "o") return Object.fromEntries(Object.entries(n.k).map(([k, m]) => [k, fill(x?.[k], m)]));
  return x ?? n.d;
}
/**
 * The update a Save writes: only the keys that changed, each whole (a key taken out is back at its default). What the system keeps (KEPT, OLD) isn't
 * in it. stored: the item's stored `system`. A rule or a class's section with no id gets one.
 */
export function codeUpdate(value, stored, type, root) {
  const v = JSON.parse(JSON.stringify(value)), upd = {};
  if (Array.isArray(v.rules)) { const ids = R.normRules(v.rules).map(r => r.id); v.rules = v.rules.map((r, i) => (r.id ? r : { id: ids[i], ...r })); }
  if (type === "class") for (const l of v.levels ?? []) for (const sec of l.sections ?? []) sec.id ||= newSectionId();
  for (const [k, n] of Object.entries(root.k)) {
    if (skipped(type, k)) continue;
    const now = fill(v[k], n);
    if (!same(now, fill(stored?.[k], n))) upd[`system.${k}`] = n.t === "any" ? R.replaceWhole(now) : now;
  }
  return upd;
}

/* ------------------------------------------------------------------ what can be written at a place */
const blank = n => ({ s: '""', n: "0", b: "true", l: "[]", o: "{}", any: "{}" }[n?.t] ?? '""');
/** The keys a container may still take: the ones with no field first, with their words. */
export function keysFor(type, root, path, has) {
  const n = nodeAt(root, path), order = Object.keys(words(type));
  if (n?.t !== "o") return [];
  return Object.keys(n.k).map(k => ({ k, p: path ? `${path}.${k}` : k })).filter(x => !has.includes(x.k) && !skipped(type, x.p))
    .map(x => ({ label: x.k, words: words(type)[x.p]?.[0] ?? "", p: x.p, hidden: order.includes(x.p), value: blank(n.k[x.k]) }))
    .sort((a, b) => b.hidden - a.hidden || (a.hidden ? order.indexOf(a.p) - order.indexOf(b.p) : 0)).map(x => ({ ...x, note: x.hidden ? "" : "on the sheet" }));
}
/** What the list under the cursor offers: { from, to, list: [{ label, words, note, insert | value }] }, or null. */
export function offersAt(text, pos, type, root) {
  const at = scan(text).strings.find(x => pos >= x.a && pos <= x.b);
  if (!at) return null;
  const word = text.slice(at.a, pos).toLowerCase(), starts = x => x.label.toLowerCase().startsWith(word);
  if (at.role === "value") {
    const n = nodeAt(root, at.path);
    return n?.c ? { from: at.a, to: at.b, list: Object.entries(n.c).filter(([k]) => k).map(([k, l]) => ({ label: k, words: l, insert: k })).filter(starts) } : null;
  }
  return { from: at.a, to: at.b, list: keysFor(type, root, at.box?.path ?? "", (at.box?.keys ?? []).filter(k => k !== text.slice(at.a, at.b))).filter(starts) };
}

/* ------------------------------------------------------------------ the view */
const btn = (act, label, cls, on) => `<button type="button" class="fl-b${cls ? ` ${cls}` : ""}" data-cv="${act}"${on ? "" : " disabled"}>${label}</button>`;
/** The lines under the typed text: a number each, the lines of a key with no field marked. */
function backHtml(text, type, chk) {
  const marked = new Map(), bad = new Set(chk.errors.map(e => e.line)), warn = new Set(chk.warnings.map(e => e.line));
  for (const k of scan(text).keys) if (own(words(type), k.path)) for (let l = k.line; l <= k.end; l++) if (l === k.line || !marked.has(l)) marked.set(l, l === k.line ? k.key : "");
  return text.split("\n").map((t, i) => {
    const n = i + 1, key = marked.get(n), q = key ? `"${key}"` : "", at = q ? t.indexOf(q) : -1;
    return `<div class="cv-l${marked.has(n) ? " h" : ""}${bad.has(n) ? " err" : warn.has(n) ? " warn" : ""}"><i>${n}</i>${at < 0 ? esc(t) || "&#8203;" : `${esc(t.slice(0, at))}<b>${esc(q)}</b>${esc(t.slice(at + q.length))}`}</div>`;
  }).join("");
}
const msgsHtml = chk => { const li = (e, cls) => `<li${cls} data-line="${e.line}"><b>Line ${e.line}</b><span>${esc(e.text)}</span></li>`; return chk.errors.length + chk.warnings.length ? `<ul class="fl-msgs">${chk.errors.map(e => li(e, "")).join("")}${chk.warnings.map(e => li(e, ' class="warn"')).join("")}</ul>` : ""; };
/** The list beside the text: the keys written with no field on the sheet, then those that can be added (to the item, to its first Version). */
function sideHtml(text, type, root, locked) {
  const s = scan(text), got = s.keys.filter(k => own(words(type), k.path)), ver = s.boxes.find(b => b.path === "versions[]");
  const go = got.map(k => `<a role="button" tabindex="0" data-cv="go" data-line="${k.line}"><b>${esc(k.key)}</b><span>line ${k.line}</span></a>`).join("") || '<p class="cv-none">None.</p>';
  const add = locked ? [] : [["", s.boxes[0]?.keys ?? []], ...(ver ? [["versions[]", ver.keys]] : [])].map(([p, has]) => {
    const l = keysFor(type, root, p, has).filter(k => k.hidden);
    return l.length ? `<h4>${p ? "Add to a Version" : `Add to ${TYPE[type]}`}</h4>${l.map(k => `<a role="button" tabindex="0" data-cv="add" data-box="${p}" data-key="${k.label}"><b>${esc(k.label)}</b><em>${esc(k.words)}</em></a>`).join("")}` : "";
  });
  return `<h4>Not on the sheet</h4>${go}${add.join("")}`;
}
/** The view. o: { type, root, text (as typed), stored (as text), locked, known, name } */
export function itemCodeHtml(o) {
  const chk = checkItem(o.text, o.type, o.root, o), changed = o.text.trim() !== o.stored.trim(), ok = changed && !chk.errors.length;
  return `<div class="cv-two"><div class="fl-code cv"><div class="cv-w"><div class="cv-back" aria-hidden="true">${backHtml(o.text, o.type, chk)}</div><textarea class="cv-src" spellcheck="false" aria-label="The item as it is stored"${o.locked ? " readonly" : ""}>${esc(o.text)}</textarea></div><div class="fl-pop" hidden></div></div>`
    + `<aside class="cv-side">${sideHtml(o.text, o.type, o.root, o.locked)}</aside></div>`
    + (o.locked ? "" : `<div class="cv-foot"><div class="cv-msgs">${msgsHtml(chk)}</div><div class="fl-foot-b"><span class="fl-cmsg">${changed ? "Not saved." : "No changes."}</span><span class="cv-sp"></span>${btn("revert", "Revert", "quiet", changed)}${btn("save", "Save", ok ? "prim" : "", ok)}</div></div>`);
}

/* ------------------------------------------------------------------ in a sheet */
/** The characters a line of the text holds on each sheet, its list beside it. */
const WIDTH = { action: 66, class: 52, folk: 48 };
/** The hover text the rules build (the system's `autoHover`), after a Save that changed what it is built from. */
async function hoverOf(value, type, zoneAction) {
  const { saveUpdate } = await import("./fxsheet.mjs"), names = {};
  for (const [, u] of JSON.stringify(value).matchAll(/"uuid":"([^"]+)"/g)) { const n = (await fromUuid(u).catch(() => null))?.name; if (n) names[u] = n; }
  return saveUpdate(R.normRules(value.rules ?? []), value.ends ?? {}, type, names, type === "effect" ? R.normZone(value.zone ?? {}) : null, value.where ?? "onCreature", zoneAction)["system.autoHover"];
}
/** Draws the view into the sheet's [data-itemcode] and wires it. What is typed stays on the sheet (sheet._code) until it is saved or reverted. */
export async function drawItemCode(sheet) {
  const el = sheet.element?.querySelector("[data-itemcode]"), item = sheet.item, type = item.type;
  if (!el) return;
  const root = nodeOf(item.system.schema), st = (sheet._code ??= { text: null, known: null });
  st.known ??= await (await import("./fxsheet.mjs")).knownSlugs().catch(() => null);
  if (!el.isConnected || el.dataset.drawn) return;
  el.dataset.drawn = "1";
  const o = { type, root, name: item.name, known: st.known, locked: !sheet.isEditable, stored: itemToCode(item.toObject().system, type, root, WIDTH[type] ?? 44) };
  o.text = st.text ?? o.stored;
  el.innerHTML = itemCodeHtml(o);
  const $ = q => el.querySelector(q), src = $(".cv-src");
  let pop = null;
  /** Draws all but the text field, which keeps its caret. */
  const refresh = () => {
    o.text = src.value; st.text = o.text.trim() === o.stored.trim() ? null : o.text;
    const tmp = document.createElement("div");
    tmp.innerHTML = itemCodeHtml(o);
    for (const c of [".cv-back", ".cv-side", ".cv-msgs", ".fl-foot-b"]) { const a = $(c), b = tmp.querySelector(c); if (a && b) a.innerHTML = b.innerHTML; }
  };
  const drawPop = () => {
    const p = $(".fl-pop");
    p.hidden = !pop;
    if (!pop) return;
    p.innerHTML = `<div class="cv-list">${pop.list.map((x, i) => `<div class="fl-pr${i === pop.i ? " on" : ""}" data-i="${i}"><b>${esc(x.label)}</b><span>${esc(x.words)}</span><em>${esc(x.note ?? "")}</em></div>`).join("")}</div>`;
    p.querySelector(".fl-pr.on")?.scrollIntoView({ block: "nearest" });
  };
  const openPop = () => {
    const f = offersAt(src.value, src.selectionStart, type, root);
    pop = f?.list.length ? { ...f, i: 0 } : null;
    drawPop();
    if (!pop) return;
    // under its line; above it when there is no room
    const p = $(".fl-pop"), l = el.querySelectorAll(".cv-l")[src.value.slice(0, src.selectionStart).split("\n").length - 1], box = el.closest(".window-content");
    const up = box && box.getBoundingClientRect().bottom - $(".cv-foot").offsetHeight - l.getBoundingClientRect().bottom < p.offsetHeight;
    p.style.top = up ? "auto" : `${l.offsetTop + l.offsetHeight + 1}px`; p.style.bottom = up ? `${l.parentNode.offsetHeight - l.offsetTop + 1}px` : "auto";
    $(".cv-msgs").innerHTML = ""; el.querySelectorAll(".cv-l.err").forEach(x => x.classList.remove("err"));   // a key half written isn't an error while its list is open
  };
  const closePop = () => { if (pop) { pop = null; refresh(); drawPop(); } };
  const put = (a, b, s, caret) => { src.setRangeText(s, a, b, "end"); src.focus({ preventScroll: true }); src.setSelectionRange(caret, caret); refresh(); };
  const take = i => {
    const p = pop, x = p.list[i], v = src.value, to = v[p.to] === '"' ? p.to + 1 : p.to, isNew = x.value !== undefined && !/^\s*:/.test(v.slice(to));
    const s = isNew ? `${x.label}": ${x.value}` : `${x.insert ?? x.label}"`;
    pop = null;
    put(p.from, to, s, p.from + s.length - (isNew ? (/["\]}]$/.test(x.value) ? 1 : 0) : 1));
    if (isNew && x.value === '""') openPop(); else drawPop();
  };
  const goTo = n => { const a = src.value.split("\n").slice(0, n - 1).join("\n").length + (n > 1 ? 1 : 0); src.focus({ preventScroll: true }); src.setSelectionRange(a, a); el.querySelectorAll(".cv-l")[n - 1]?.scrollIntoView({ block: "center" }); };
  /** A key on a line of its own at the end of the item, or of its first Version. */
  const add = (path, label) => {
    const v = src.value, box = scan(v).boxes.find(b => b.path === path && b.t === "o" && b.b), k = keysFor(type, root, path, []).find(x => x.label === label);
    if (!box || !k) return;
    const end = v.slice(0, box.b).trimEnd().length, pad = /^[ ]*/.exec(v.slice(v.lastIndexOf("\n", box.a) + 1))[0] + "  ", s = `${box.keys.length ? "," : ""}\n${pad}"${label}": ${k.value}`;
    put(end, end, s, end + s.length - (/["\]}]$/.test(k.value) ? 1 : 0));
    goToCaret();
    openPop();
  };
  const goToCaret = () => el.querySelectorAll(".cv-l")[src.value.slice(0, src.selectionStart).split("\n").length - 1]?.scrollIntoView({ block: "center" });
  const save = async () => {
    const chk = checkItem(src.value, type, root, o);
    if (!chk.value) return;
    const upd = codeUpdate(chk.value, item.toObject().system, type, root);
    if ("autoHover" in root.k && ["rules", "ends", "zone", "where"].some(k => `system.${k}` in upd)) upd["system.autoHover"] = await hoverOf(chk.value, type, sheet._fr?.zoneAction ?? null);
    st.text = null;
    try { if (Object.keys(upd).length) await item.update(upd); else { src.value = o.stored; refresh(); } }
    catch (e) { st.text = src.value; console.warn("twod12 | item code", e); globalThis.ui?.notifications?.warn("This item can't be saved like this."); }
  };
  el.addEventListener("change", ev => ev.stopPropagation());   // the sheet's form saves on change: this text saves by its own button
  if (!o.locked) src.addEventListener("input", () => { refresh(); openPop(); });
  src.addEventListener("keydown", ev => {
    if (!pop) return;
    if (ev.key === "ArrowDown") pop.i = (pop.i + 1) % pop.list.length;
    else if (ev.key === "ArrowUp") pop.i = (pop.i + pop.list.length - 1) % pop.list.length;
    else if (ev.key === "Tab") { ev.preventDefault(); return take(pop.i); }
    else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); return closePop(); }
    else return;
    ev.preventDefault(); drawPop();
  });
  const act = ev => {
    const r = ev.target.closest(".fl-pr"), li = ev.target.closest("li[data-line]"), b = ev.target.closest("[data-cv]");
    if (r) return take(Number(r.dataset.i));
    if (li) return goTo(Number(li.dataset.line));
    if (!b || b.disabled) return closePop();
    const k = b.dataset.cv;
    if (k === "go") goTo(Number(b.dataset.line));
    if (k === "add") add(b.dataset.box, b.dataset.key);
    if (k === "revert") { src.value = o.stored; pop = null; refresh(); drawPop(); }
    if (k === "save") return save();
  };
  el.addEventListener("click", act);
  el.addEventListener("keydown", ev => { if (["Enter", " "].includes(ev.key) && ev.target.matches("a[data-cv]")) { ev.preventDefault(); act(ev); } });
}
