// The mockup's own functions, in one classic script (index.html opens as a file, where a module can't load): the Magic part of the Class sheet (M)
// and the code view of an item (K). Pure functions first, then the clicks and the typing. DATA (labels, schema, words) is written by build.mjs.
(() => {
  const D = globalThis.MOCK, esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ================================================================== Magic on the Class sheet */
  const KINDS = [["none", "None"], ["both", "Paths and Schools"], ["path", "Paths only"]];
  const SETS = { paths: { all: D.paths, from: "pathsFrom", start: "startPaths", one: "Path", many: "Paths" }, schools: { all: D.schools, from: "schoolsFrom", start: "startSchools", one: "School", many: "Schools" } };
  const names = (all, ks) => ks.map(k => all[k] ?? k);
  const orList = l => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} or ${l.at(-1)}`), andList = l => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);
  const kindOf = m => (!m.on ? "none" : m.pathOnly ? "path" : "both");
  const allowed = (m, s) => (m[SETS[s].from].length ? m[SETS[s].from] : Object.keys(SETS[s].all));
  /** What the sheet says of one of the two: { n, always, left (how many the player chooses), choose (from what) }. */
  function facts(m, s) {
    const S = SETS[s], start = m[S.start], left = Math.max(0, m[s] - start.length), from = m[S.from].filter(k => !start.includes(k));
    return { n: m[s], always: andList(names(S.all, start)), left, choose: !left ? "" : m[S.from].length ? orList(names(S.all, from)) : `any ${S.one}` };
  }
  const seg = (opts, attrs) => `<span class="is-seg">${opts.map(o => `<button type="button" class="${o.on ? "on" : ""}" ${attrs} data-v="${esc(o.k)}" aria-pressed="${!!o.on}">${esc(o.l)}</button>`).join("")}</span>`;
  const step = (n, key, label) => `<span class="is-step"><button type="button" class="is-sb" data-mg="step" data-s="${key}" data-d="-1" aria-label="Fewer ${label}">&minus;</button><span class="n">${n}</span><button type="button" class="is-sb" data-mg="step" data-s="${key}" data-d="1" aria-label="More ${label}">+</button></span>`;
  const rows = list => `<dl class="is-rl wk">${list.map(([k, h]) => `<div><dt>${k}</dt><dd>${h}</dd></div>`).join("")}</dl>`;
  const gateText = m => `one for each Gate: ${esc(m.gates.names.join(", "))}`;
  const kindSeg = m => seg(KINDS.map(([k, l]) => ({ k, l, on: kindOf(m) === k })), 'data-mg="kind"');

  const M = {
    /* A: rows in "at a glance" */
    readA(m) {
      if (!m.on) return "";
      if (m.gates) return rows([["Paths", `${m.gates.n} at rank 1, ${gateText(m)}`], ["Schools", "none; its spells need only their Path"], ["Spells", `knows ${m.gates.spells}`]]);
      const line = s => { const f = facts(m, s); return `${f.n} at rank 1: ${[f.always && `${f.always}, always`, f.left && (f.always || m[SETS[s].from].length ? `${f.left} from ${f.choose}`.replace("from any", "of any") : f.choose)].filter(Boolean).join("; ")}`; };
      return rows([["Paths", esc(line("paths"))], ["Schools", m.pathOnly ? "none; its spells need only their Path" : esc(line("schools"))], ["Spells", `knows ${m.spells}`]]);
    },
    editA(m) {
      const out = [["Magic", kindSeg(m)]];
      if (m.on && m.gates) out.push(["Paths", `${m.gates.n} at rank 1, ${gateText(m)}`], ["Spells", `knows ${m.gates.spells}, from its Gates`]);
      else if (m.on) {
        for (const s of m.pathOnly ? ["paths"] : ["paths", "schools"]) { const S = SETS[s], al = allowed(m, s);
          out.push([S.many, `<span class="is-e">${step(m[s], s, S.many)}<span class="is-mu">at rank 1</span></span>`],
            ["can choose", seg(Object.entries(S.all).map(([k, l]) => ({ k, l, on: al.includes(k) })), `data-mg="can" data-s="${s}"`)],
            ["always has", seg(Object.entries(S.all).map(([k, l]) => ({ k, l, on: m[S.start].includes(k) })), `data-mg="always" data-s="${s}"`)]); }
        out.push(["Spells", `<span class="is-e">${step(m.spells, "spells", "spells")}<span class="is-mu">known at level 1</span></span>`]);
      }
      return rows(out);
    },
    /* B: its own part, after the glance */
    readB(m) {
      if (!m.on) return "";
      const no = "&mdash;", tr = (k, a, b, c) => `<tr><th>${k}</th><td><b>${a}</b></td><td>${b || no}</td><td class="mg-w">${c || no}</td></tr>`;
      const row = s => { const f = facts(m, s); return tr(SETS[s].many, `${f.n} at rank 1`, esc(f.always), f.left ? esc(`${f.left}: ${f.choose}`) : ""); };
      const noSchool = `<tr><th>Schools</th><td colspan="3"><b>none</b>: its spells need only their Path</td></tr>`;
      const body = m.gates ? tr("Paths", `${m.gates.n} at rank 1`, "", gateText(m)) + noSchool + tr("Spells", `${m.gates.spells} known`, "", "from its Gates")
        : row("paths") + (m.pathOnly ? noSchool : row("schools")) + tr("Spells", `${m.spells} known`, "", m.pathOnly ? "from its Paths" : "from its Paths and Schools");
      return `<h2 class="is-h">Magic</h2><table class="is-st"><thead><tr><th></th><th>Starts with</th><th>Always</th><th>Chooses</th></tr></thead><tbody>${body}</tbody></table>`;
    },
    editB(m) {
      const col = s => { const S = SETS[s], al = allowed(m, s);
        const tick = (act, k, on, w) => `<label class="is-chk"><input type="checkbox" data-mg="${act}" data-s="${s}" data-v="${k}"${on ? " checked" : ""} aria-label="${esc(S.all[k])}: ${w}"><i aria-hidden="true"></i></label>`;
        return `<div class="mg-col"><div class="mg-hd"><b>${S.many}</b>${step(m[s], s, S.many)}<span class="is-mu">at rank 1</span></div><table class="is-st"><thead><tr><th></th><th>Can choose</th><th>Always has</th></tr></thead><tbody>`
          + Object.entries(S.all).map(([k, l]) => `<tr class="${al.includes(k) ? "" : "mg-no"}"><th>${esc(l)}</th><td>${tick("can", k, al.includes(k), "can choose")}</td><td>${tick("always", k, m[S.start].includes(k), "always has")}</td></tr>`).join("") + "</tbody></table></div>"; };
      const body = !m.on ? "" : m.gates ? rows([["Paths", `${m.gates.n} at rank 1, ${gateText(m)}`], ["Spells", `${m.gates.spells} known, from its Gates`]])
        : `<div class="mg-cols">${col("paths")}${m.pathOnly ? "" : col("schools")}</div><div class="mg-hd"><b>Spells</b>${step(m.spells, "spells", "spells")}<span class="is-mu">known at level 1</span></div>`;
      return `<h2 class="is-h">Magic</h2><div class="mg-kind">${kindSeg(m)}</div>${body}`;
    },
    /** A click: the state after it. */
    apply(m, { mg, s, v, d }) {
      const S = SETS[s], out = JSON.parse(JSON.stringify(m)), clamp = () => { const a = allowed(out, s).length; out[s] = Math.min(a, Math.max(1, out[S.start].length, out[s])); };
      if (mg === "kind") { out.on = v !== "none"; out.pathOnly = v === "path"; if (out.on) { out.paths ||= 1; out.schools ||= 1; out.spells ||= 1; } return out; }
      if (mg === "step" && s === "spells") { out.spells = Math.max(1, Math.min(9, out.spells + Number(d))); return out; }
      if (mg === "step") { out[s] += Number(d); clamp(); return out; }
      const all = Object.keys(S.all), can = new Set(allowed(out, s)), al = new Set(out[S.start]);
      if (mg === "can") { if (can.has(v)) { if (can.size > 1) { can.delete(v); al.delete(v); } } else can.add(v); }
      else if (al.has(v)) al.delete(v); else { al.add(v); can.add(v); }
      out[S.from] = can.size === all.length ? [] : all.filter(k => can.has(k)); out[S.start] = all.filter(k => al.has(k)); clamp(); return out;
    }
  };

  /* ================================================================== the code view of an item */
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v), TYPE = { action: "an Action", feature: "a Feature", talent: "a Talent", weapon: "a weapon", armor: "an armor", gear: "gear", effect: "an Effect", folk: "a Folk", class: "a class" };
  const FIRST = { action: ["category", "level", "traits", "reaction", "targets", "distance", "vs", "ranks", "frequency", "escalation", "structure", "requirements", "triggerText", "trigger", "skill", "rollLabel", "lines", "versions", "stateLines", "special"], class: ["rallyMod", "speedMod", "healthHigh", "healthLow"] };
  const LAST = ["flavor", "description", "rules", "automation", "automationNote", "slug"];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /** A value without what its schema gives anyway; undefined when nothing is left. */
  function sparse(v, n, path, type) {
    const skip = D.skip[type] ?? [];
    if (!n || n.t === "any") return v == null || (isObj(v) && !Object.keys(v).length) ? undefined : v;
    if (n.t === "l") return Array.isArray(v) && v.length ? v.map(x => sparse(x, n.of, `${path}[]`, type) ?? (isObj(x) ? {} : x)) : undefined;
    if (n.t === "o") { if (!isObj(v)) return undefined; const out = {};
      for (const k of Object.keys(n.k)) { const p = path ? `${path}.${k}` : k; if (skip.includes(p) || !(k in v)) continue; const x = sparse(v[k], n.k[k], p, type); if (x !== undefined || p === "versions[].ap") out[k] = x ?? v[k]; }
      return Object.keys(out).length ? out : undefined; }
    return v === "" || v == null || same(v, n.d) ? undefined : v;
  }
  const inline = v => JSON.stringify(v, null, 1).replace(/\n\s*/g, " ").replace(/\[ /g, "[").replace(/ \]/g, "]");
  /** JSON, one key a line; a list or an object that fits stays on its key's line. */
  function print(v, pad = "", force = false, width = 96) {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    const one = inline(v); if (!force && one.length + pad.length <= width) return one;
    const list = Array.isArray(v), next = `${pad}  `;
    const inner = list ? v.map(x => next + print(x, next, isObj(x) && "ap" in x)) : Object.entries(v).map(([k, x]) => `${next}${JSON.stringify(k)}: ${print(x, next, k === "versions")}`);
    return `${list ? "[" : "{"}\n${inner.join(",\n")}\n${pad}${list ? "]" : "}"}`;
  }
  /** The item's `system` as the view writes it: the sheet's order, the defaults and what the system keeps by itself left out. */
  function toCode(sys, type, width) {
    const v = sparse(sys, { t: "o", k: D.schema[type] }, "", type) ?? {}, f = FIRST[type] ?? [], ks = Object.keys(v), out = {};
    for (const k of [...f, ...ks.filter(k => !f.includes(k) && !LAST.includes(k)), ...LAST]) if (k in v) out[k] = v[k];
    return print(out, "", true, width);
  }
  const nodeAt = (type, path) => { let n = { t: "o", k: D.schema[type] }; for (const p of path ? path.match(/[^.[\]]+|\[\]/g) : []) { n = p === "[]" ? n?.of : n?.t === "o" ? n.k[p] : null; if (!n) return null; } return n; };
  /** The text read as it stands (a half-typed one too): keys [{ key, path, exact, line, end }], strings [{ a, b, role, path, box }], boxes. */
  function scan(text) {
    const keys = [], strings = [], boxes = [], st = []; let line = 1;
    const valPath = f => (!f ? ["", ""] : f.t === "o" ? [f.path ? `${f.path}.${f.key}` : f.key, f.exact ? `${f.exact}.${f.key}` : f.key] : [`${f.path}[]`, `${f.exact}[${f.i}]`]);
    for (let i = 0; i < text.length; i++) {
      const c = text[i], f = st.at(-1);
      if (c === "\n") line++;
      else if (c === '"') {
        let j = i + 1; while (j < text.length && text[j] !== '"' && text[j] !== "\n") j += text[j] === "\\" ? 2 : 1;
        const s = text.slice(i + 1, j), isKey = f?.t === "o" && f.want === "key", [path, exact] = isKey ? [f.path ? `${f.path}.${s}` : s, f.exact ? `${f.exact}.${s}` : s] : valPath(f);
        strings.push({ a: i + 1, b: j, role: isKey ? "key" : "value", path, box: f });
        if (isKey) { const k = { key: s, path, exact, line, end: line }; keys.push(k); f.keys.push(s); f.key = s; f.k = k; f.want = "colon"; }
        i = Math.min(j, text.length - 1); if (text[i] === "\n") line++;
      } else if (c === ":" && f?.t === "o") f.want = "value";
      else if (c === ",") { if (f?.t === "o") f.want = "key"; else if (f) f.i++; }
      else if (c === "{" || c === "[") { const [path, exact] = valPath(f), b = { t: c === "{" ? "o" : "l", path, exact, want: "key", keys: [], i: 0, a: i, line }; st.push(b); boxes.push(b); }
      else if (c === "}" || c === "]") { const b = st.pop(); if (b) { b.b = i; b.end = line; } const p = st.at(-1); if (p?.k) p.k.end = line; }
    }
    return { keys, strings, boxes };
  }
  const near = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = r[0]; r[0] = i; for (let j = 1; j <= b.length; j++) { const t = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return r[b.length]; };
  /** The check as typed: { errors, warnings: [{ line, text }] }. An error keeps the text from being saved. */
  function check(text, type) {
    const out = { errors: [], warnings: [] }, s = scan(text), lineOf = ex => s.keys.find(k => k.exact === ex)?.line ?? 1;
    let v; try { v = JSON.parse(text); } catch (e) { const p = /position (\d+)/.exec(e.message), l = /line (\d+) column/.exec(e.message); out.errors.push({ line: l ? Number(l[1]) : p ? text.slice(0, Number(p[1])).split("\n").length : text.split("\n").length, text: `Not ${TYPE[type]} yet.` }); return out; }
    if (!isObj(v)) { out.errors.push({ line: 1, text: `Not ${TYPE[type]} yet.` }); return out; }
    const err = (ex, t) => out.errors.push({ line: lineOf(ex), text: t });
    const walk = (x, n, path, ex, key) => {
      if (!n || n.t === "any") return;
      if (n.t === "l") return Array.isArray(x) ? x.forEach((y, i) => walk(y, n.of, `${path}[]`, `${ex}[${i}]`, key)) : err(ex, `"${key}" is a list: [ … ]`);
      if (n.t === "o") { if (!isObj(x)) return err(ex, `"${key}" is an object: { … }`);
        for (const [k, y] of Object.entries(x)) { const p = path ? `${path}.${k}` : k, e = ex ? `${ex}.${k}` : k;
          if ((D.skip[type] ?? []).includes(p)) err(e, `The system writes "${k}": leave it out.`);
          else if (!n.k[k]) { const g = Object.keys(n.k).map(a => [near(a, k), a]).sort((a, b) => a[0] - b[0])[0]; err(e, `"${k}" isn't a key of ${path === "versions[]" ? "a Version" : path ? `"${path.split(".").at(-1).replace("[]", "")}"` : TYPE[type]}.${g && g[0] <= 2 ? ` The nearest is "${g[1]}".` : ""}`); }
          else walk(y, n.k[k], p, e, k); }
        return; }
      const is = { s: "string", n: "number", b: "boolean" }[n.t];
      if (typeof x !== is) return err(ex, `"${key}" is ${{ s: 'a text in quotes: "…"', n: "a number", b: "true or false" }[n.t]}.`);
      if (n.c) { const ks = Object.keys(n.c).filter(Boolean); if (x !== "" && !ks.includes(x)) err(ex, `"${x}" isn't a value of "${key}": ${ks.join(", ")}.`); }
    };
    walk(v, { t: "o", k: D.schema[type] }, "", "", "");
    if (type === "action" && !out.errors.length) { const tr = v.traits ?? [];
      if (v.engagedOk && !tr.includes("ranged")) out.warnings.push({ line: lineOf("engagedOk"), text: `"engagedOk" does nothing on an Action without [Ranged].` });
      if (v.noOffhandBane && !(tr.includes("strike") && tr.includes("weapon"))) out.warnings.push({ line: lineOf("noOffhandBane"), text: `"noOffhandBane" does nothing without [Strike] and [Weapon].` }); }
    return out;
  }
  /** What is offered at a place in the text: { from, to, title, list: [{ label, words, note, insert }] }, or null. */
  function offers(text, pos, type) {
    const s = scan(text), at = s.strings.find(x => pos >= x.a && pos <= x.b); if (!at) return null;
    const word = text.slice(at.a, pos).toLowerCase();
    if (at.role === "value") { const n = nodeAt(type, at.path); if (!n?.c) return null;
      return { from: at.a, to: at.b, title: at.path.split(".").at(-1).replace("[]", ""), list: Object.entries(n.c).filter(([k]) => k && k.toLowerCase().startsWith(word)).map(([k, l]) => ({ label: k, words: typeof l === "string" ? l : "", insert: k })) }; }
    return { from: at.a, to: at.b, title: "keys", list: keysFor(type, at.box?.path ?? "", (at.box?.keys ?? []).filter(k => k !== text.slice(at.a, at.b))).filter(x => x.label.toLowerCase().startsWith(word)) };
  }
  const blank = n => ({ s: '""', n: "0", b: "true", l: "[]", o: "{}" }[n?.t] ?? '""');
  /** The keys a container may still take: the ones with no field first, with their words. */
  function keysFor(type, path, has) {
    const n = nodeAt(type, path); if (n?.t !== "o") return []; const order = Object.keys(D.words[type] ?? {});
    return Object.keys(n.k).map(k => ({ k, p: path ? `${path}.${k}` : k })).filter(x => !has.includes(x.k) && !(D.skip[type] ?? []).includes(x.p))
      .map(x => ({ label: x.k, words: D.words[type]?.[x.p] ?? "", p: x.p, hidden: order.includes(x.p), node: n.k[x.k] })).sort((a, b) => b.hidden - a.hidden || (a.hidden ? order.indexOf(a.p) - order.indexOf(b.p) : 0)).map(x => ({ ...x, note: x.hidden ? "" : "on the sheet", value: blank(x.node) }));
  }
  const K = { toCode, scan, check, offers, keysFor };

  const btn = (act, label, cls = "", more = "") => `<button type="button" class="fl-b${cls ? ` ${cls}` : ""}" data-cv="${act}"${more}>${label}</button>`;
  /** The lines under the typed text: a number each, the lines of a key with no field marked. */
  function backHtml(text, type, chk) {
    const s = scan(text), W = D.words[type] ?? {}, marked = new Map(), bad = new Set(chk.errors.map(e => e.line)), warn = new Set(chk.warnings.map(e => e.line));
    for (const k of s.keys) if (k.path in W) for (let l = k.line; l <= k.end; l++) if (l === k.line || !marked.has(l)) marked.set(l, l === k.line ? k.key : "");
    return { marked: s.keys.filter(k => k.path in W).length, html: text.split("\n").map((t, i) => { const n = i + 1, key = marked.get(n), q = key ? `"${key}"` : "", at = q ? t.indexOf(q) : -1;
      return `<div class="cv-l${marked.has(n) ? " h" : ""}${bad.has(n) ? " err" : warn.has(n) ? " warn" : ""}"><i>${n}</i>${at < 0 ? esc(t) || "&#8203;" : `${esc(t.slice(0, at))}<b>${esc(q)}</b>${esc(t.slice(at + q.length))}`}</div>`; }).join("") };
  }
  const msgsHtml = chk => (chk.errors.length + chk.warnings.length ? `<ul class="fl-msgs">${chk.errors.map(e => `<li data-line="${e.line}"><b>Line ${e.line}</b><span>${esc(e.text)}</span></li>`).join("")}${chk.warnings.map(e => `<li class="warn" data-line="${e.line}"><b>Line ${e.line}</b><span>${esc(e.text)}</span></li>`).join("")}</ul>` : "");
  function sideHtml(text, type) {
    const s = scan(text), W = D.words[type] ?? {}, got = s.keys.filter(k => k.path in W), ver = s.boxes.find(b => b.path === "versions[]");
    const free = [["", (s.boxes[0]?.keys) ?? []], ...(ver ? [["versions[]", ver.keys]] : [])].map(([p, has]) => [p, keysFor(type, p, has).filter(k => k.hidden)]);
    return `<h4>Not on the sheet</h4>${got.map(k => `<a role="button" tabindex="0" data-cv="go" data-line="${k.line}"><b>${esc(k.key)}</b><span>line ${k.line}</span></a>`).join("")}`
      + free.map(([p, l]) => (l.length ? `<h4>${p ? "Add to a Version" : `Add to ${TYPE[type]}`}</h4>${l.map(k => `<a role="button" tabindex="0" data-cv="add" data-box="${p}" data-key="${k.label}"><b>${esc(k.label)}</b><em>${esc(k.words)}</em></a>`).join("")}` : "")).join("");
  }
  /** The view. o: { type, text (as typed), stored, side (alternative B), locked } */
  function viewHtml(o) {
    const chk = check(o.text, o.type), b = backHtml(o.text, o.type, chk), changed = o.text.trim() !== o.stored.trim(), ok = changed && !chk.errors.length;
    const code = `<div class="fl-code cv"><div class="cv-w"><div class="cv-back" aria-hidden="true">${b.html}</div><textarea class="cv-src" spellcheck="false" aria-label="The item as it is stored"${o.locked ? " readonly" : ""}>${esc(o.text)}</textarea></div><div class="fl-pop" hidden></div></div>`;
    return `${o.side ? "" : `<div class="fl-rh"><span class="cv-key">${b.marked ? `<i></i>no field on the sheet: ${b.marked}` : ""}</span></div>`}${o.side ? `<div class="cv-two">${code}<aside class="cv-side">${sideHtml(o.text, o.type)}</aside></div>` : code}`
      + (o.locked ? "" : `<div class="cv-foot"><div class="cv-msgs">${msgsHtml(chk)}</div><div class="fl-foot-b">${o.side ? "" : btn("key", "+ Key")}<span class="fl-cmsg">${changed ? "Not saved." : "No changes."}</span><span class="cv-sp"></span>${btn("revert", "Revert", "quiet", changed ? "" : " disabled")}${btn("save", "Save", ok ? "prim" : "", ok ? "" : " disabled")}</div></div>`);
  }
  globalThis.MK = { M, K, viewHtml };

  /* ================================================================== the clicks and the typing */
  if (typeof document === "undefined") return;
  const drawMagic = el => { const m = JSON.parse(el.dataset.magic); el.innerHTML = M[el.dataset.draw](m); };
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-mg]"); if (!b || b.tagName === "INPUT") return;
    const el = b.closest("[data-magic]"); el.dataset.magic = JSON.stringify(M.apply(JSON.parse(el.dataset.magic), b.dataset)); drawMagic(el);
  });
  document.addEventListener("change", ev => { const b = ev.target.closest("input[data-mg]"); if (!b) return; const el = b.closest("[data-magic]"); el.dataset.magic = JSON.stringify(M.apply(JSON.parse(el.dataset.magic), b.dataset)); drawMagic(el); });

  const views = new Map();
  const src = el => el.querySelector(".cv-src");
  /** Redraws all but the text field, which keeps the caret. */
  function refresh(el) {
    const o = views.get(el), tmp = document.createElement("div"); o.text = src(el).value; tmp.innerHTML = viewHtml(o);
    for (const c of [".cv-back", ".cv-side", ".cv-msgs", ".fl-foot-b", ".cv-key"]) { const a = el.querySelector(c), b = tmp.querySelector(c); if (a && b) a.innerHTML = b.innerHTML; }
  }
  function pop(el, on = true) {
    const o = views.get(el), t = src(el), p = el.querySelector(".fl-pop"), f = on ? offers(t.value, t.selectionStart, o.type) : null; o.pop = f?.list.length ? { ...f, i: 0 } : null; drawPop(el);
    if (!o.pop) return; const l = el.querySelectorAll(".cv-l")[t.value.slice(0, t.selectionStart).split("\n").length - 1]; // under its line; above it when there is no room
    const scroller = el.closest(".window-content"), room = scroller.getBoundingClientRect().bottom - el.querySelector(".cv-foot").offsetHeight - l.getBoundingClientRect().bottom, up = room < p.offsetHeight;
    p.style.top = up ? "auto" : `${l.offsetTop + l.offsetHeight + 1}px`; p.style.bottom = up ? `${l.parentNode.offsetHeight - l.offsetTop + 1}px` : "auto";
    // a key half written isn't an error while its list is open
    el.querySelector(".cv-msgs").innerHTML = ""; el.querySelectorAll(".cv-l.err").forEach(x => x.classList.remove("err"));
  }
  function drawPop(el) {
    const o = views.get(el), p = el.querySelector(".fl-pop"); p.hidden = !o.pop; if (!o.pop) return;
    p.innerHTML = `<div class="cv-list">${o.pop.list.map((x, i) => `<div class="fl-pr${i === o.pop.i ? " on" : ""}" data-i="${i}"><b>${esc(x.label)}</b><span>${esc(x.words)}</span><em>${esc(x.note ?? "")}</em></div>`).join("")}</div>`;
    p.querySelector(".fl-pr.on")?.scrollIntoView({ block: "nearest" });
  }
  function put(el, a, b, s, caret) { const t = src(el); t.value = t.value.slice(0, a) + s + t.value.slice(b); t.focus(); t.setSelectionRange(caret, caret); refresh(el); }
  function take(el, i) {
    const o = views.get(el), p = o.pop, x = p.list[i], v = src(el).value, to = v[p.to] === '"' ? p.to + 1 : p.to; o.pop = null;
    const isNew = x.value !== undefined && !/^\s*:/.test(v.slice(to)), s = isNew ? `${x.label}": ${x.value}` : `${x.insert ?? x.label}"`;
    put(el, p.from, to, s, p.from + s.length - (isNew ? (/["\]}]$/.test(x.value) ? 1 : 0) : 1)); pop(el, isNew && x.value === '""');
  }
  /** A new line at the end of a container, with `s` on it. */
  function addLine(el, path, s, back) {
    const v = src(el).value, box = scan(v).boxes.find(b => b.path === path && b.t === "o"); if (!box) return;
    const end = v.slice(0, box.b).trimEnd().length, pad = path ? "      " : "  ", comma = box.keys.length ? "," : "", ins = `${comma}\n${pad}${s}`; put(el, end, end, ins, end + ins.length - back);
  }
  const gotoLine = (el, n) => { const t = src(el), a = t.value.split("\n").slice(0, n - 1).join("\n").length + (n > 1 ? 1 : 0); t.focus({ preventScroll: true }); t.setSelectionRange(a, a); el.querySelectorAll(".cv-l")[n - 1]?.scrollIntoView({ block: "center" }); };
  function wire(el) {
    const o = JSON.parse(el.dataset.view); o.text = el.dataset.text ?? o.text ?? o.stored; views.set(el, o); el.innerHTML = viewHtml(o);
    el.addEventListener("input", () => { refresh(el); pop(el); });
    el.addEventListener("keydown", ev => { const p = o.pop; if (ev.target !== src(el)) return;
      if (p && ev.key === "ArrowDown") { p.i = (p.i + 1) % p.list.length; drawPop(el); } else if (p && ev.key === "ArrowUp") { p.i = (p.i + p.list.length - 1) % p.list.length; drawPop(el); }
      else if (p && ev.key === "Tab") take(el, p.i); else if (p && ev.key === "Escape") { o.pop = null; drawPop(el); } else return; ev.preventDefault(); });
    el.addEventListener("click", ev => {
      const r = ev.target.closest(".fl-pr"); if (r) return take(el, Number(r.dataset.i));
      const li = ev.target.closest("li[data-line]"); if (li) return gotoLine(el, Number(li.dataset.line));
      const b = ev.target.closest("[data-cv]"); if (!b || b.disabled) return void (ev.target === src(el) && pop(el, false));
      const act = b.dataset.cv;
      if (act === "key") { addLine(el, "", '""', 1); pop(el); }
      if (act === "go") gotoLine(el, Number(b.dataset.line));
      if (act === "add") { const k = keysFor(o.type, b.dataset.box, []).find(x => x.label === b.dataset.key), s = `"${k.label}": ${k.value}`; addLine(el, b.dataset.box, s, /["\]}]$/.test(k.value) ? 1 : 0); src(el).focus(); }
      if (act === "revert") { src(el).value = o.stored; refresh(el); pop(el, false); }
      if (act === "save") { o.stored = src(el).value; refresh(el); }
    });
    if (el.dataset.do === "key") { addLine(el, "", '""', 1); pop(el); src(el).blur(); }
    if (el.dataset.do === "value") { const f = src(el).value.indexOf(el.dataset.at), i = f + el.dataset.at.length; if (f < 0) throw new Error(`the text has no ${el.dataset.at}`); src(el).setSelectionRange(i, i); pop(el); src(el).blur(); }
  }
  globalThis.MK.wire = () => { document.querySelectorAll("[data-magic]").forEach(drawMagic); document.querySelectorAll("[data-view]").forEach(wire); };
})();
