// A small reader of the system's Handlebars templates for group D's tests (_x-d.mjs): if, unless, each, with, else, inline partials, ../, @root, @index,
// and the helpers Foundry gives (eq, or, gt, localize, checked...). A helper it doesn't know is an error, never an empty place.
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const empty = v => !v || (Array.isArray(v) && !v.length);
const H = { eq: (a, b) => a === b, ne: (a, b) => a !== b, gt: (a, b) => a > b, gte: (a, b) => a >= b, lt: (a, b) => a < b, lte: (a, b) => a <= b, not: a => !a, or: (...a) => a.find(x => !empty(x)) ?? a.at(-1), and: (...a) => a.find(empty) ?? a.at(-1), ifThen: (a, b, c) => (a ? b : c),
  concat: (...a) => a.join(""), localize: a => a, checked: a => (a ? "checked" : ""), disabled: a => (a ? "disabled" : ""), lookup: (a, b) => a?.[b], json: a => JSON.stringify(a),
  formInput: (f, h) => ({ raw: `<div class="form-input" data-name="${esc(h.name)}">${h.enriched ?? h.value ?? ""}</div>` }),
  selectOptions: (o, h) => ({ raw: Object.entries(o ?? {}).map(([k, v]) => `<option value="${esc(k)}"${String(h.selected) === k ? " selected" : ""}>${esc(typeof v === "object" ? v?.label : v)}</option>`).join("") }) };
const words = s => s.match(/(?:[\w@./-]+=)?(?:"[^"]*"|'[^']*'|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))|[^\s()"']+/g) ?? [];

export function compile(text) {
  const toks = text.replace(/\{\{!--[\s\S]*?--\}\}/g, "").replace(/\{\{![^}]*\}\}/g, "").split(/(\{\{\{[\s\S]*?\}\}\}|\{\{[\s\S]*?\}\})/); let i = 0; const parts = {};
  const parse = () => { const body = []; let into = body, alt = null, chain = null;
    while (i < toks.length) { const k = toks[i++], m = /^\{\{(\{?)~?([\s\S]*?)~?\}?\}\}$/.exec(k); if (!m) { if (k) into.push(k); continue; } const w = m[2].trim();
      if (w.startsWith("/")) break;
      if (w === "else") { alt ??= []; into = alt; continue; }
      const e = /^else\s+(\w+)\s+([\s\S]+)$/.exec(w); if (e) { chain = { b: e[1], a: e[2] }; const rest = parse(); alt = [{ ...chain, ...rest }]; break; }
      if (w.startsWith("#*inline")) { parts[/"([^"]+)"/.exec(w)[1]] = parse().body; continue; }
      const b = /^#(\w+)\s*([\s\S]*)$/.exec(w); into.push(b ? { b: b[1], a: b[2], ...parse() } : { v: w, raw: !!m[1] }); }
    return { body, alt: alt ?? [] }; };
  const tree = parse().body;
  const path = (p, c) => { if (/^(".*"|'.*')$/s.test(p)) return p.slice(1, -1); if (/^-?\d+(\.\d+)?$/.test(p)) return Number(p); if (["true", "false", "null", "undefined"].includes(p)) return JSON.parse(p === "undefined" ? "null" : p); if (p[0] === "(") return call(p.slice(1, -1), c);
    let f = c; while (p.startsWith("../")) { p = p.slice(3); f = f.up ?? f; } if (p === ".." ) return f.up?.ctx; if (p.startsWith("@root")) return get(c.root, p.slice(6)); if (p[0] === "@") return f.data?.[p.slice(1)]; return get(f.ctx, p.replace(/^this\b[./]?/, "").replace(/^\.\/?/, "")); };
  const get = (o, p) => (p ? p.replace(/\.\[([^\]]+)\]/g, ".$1").split(/[./]/).reduce((x, k) => { const v = x?.[k]; return typeof v === "function" ? v.call(x) : v; }, o) : o);
  const call = (s, c) => { const w = words(s), hash = {}, args = []; for (const x of w.slice(1)) { const h = /^([\w-]+)=([\s\S]+)$/.exec(x); if (h) hash[h[1]] = path(h[2], c); else args.push(path(x, c)); } if (H[w[0]]) return H[w[0]](...args, ...(["formInput", "selectOptions"].includes(w[0]) ? [hash] : [])); if (w.length > 1) throw new Error(`the template's helper ${w[0]} isn't known to the tests`); return path(w[0], c); };
  const draw = (l, c) => l.map(n => { if (typeof n === "string") return n;
    if (n.v) { if (n.v[0] === ">") { const w = words(n.v.slice(1).trim()), hash = Object.fromEntries(w.filter(x => /^[\w-]+=/.test(x)).map(x => { const at = x.indexOf("="); return [x.slice(0, at), path(x.slice(at + 1), c)]; })), base = w[1] && !/=/.test(w[1]) ? path(w[1], c) : c.ctx; if (!parts[w[0]]) throw new Error(`no partial ${w[0]}`); return draw(parts[w[0]], { ...c, ctx: Object.keys(hash).length ? { ...base, ...hash } : base, up: c.up }); }
      const v = call(n.v, c); return v?.raw !== undefined ? v.raw : v?.s !== undefined ? v.s : n.raw ? String(v ?? "") : Array.isArray(v) ? esc(v.join()) : esc(v); }
    const v = call(n.a, c), sub = (ctx, data) => ({ ctx, up: c, root: c.root, data: { ...c.data, ...data } });
    if (n.b === "if") return draw(empty(v) ? n.alt : n.body, c); if (n.b === "unless") return draw(empty(v) ? n.body : n.alt, c); if (n.b === "with") return empty(v) ? draw(n.alt, c) : draw(n.body, sub(v));
    if (n.b === "each") { const list = Array.isArray(v) ? v.map((x, k) => [k, x]) : v && typeof v === "object" ? (typeof v[Symbol.iterator] === "function" ? [...v].map((x, k) => [k, x]) : Object.entries(v)) : []; return list.length ? list.map(([k, x], at) => draw(n.body, sub(x, { index: at, key: k, first: !at, last: at === list.length - 1 }))).join("") : draw(n.alt, c); }
    throw new Error(`the template's block ${n.b} isn't known to the tests`); }).join("");
  return ctx => draw(tree, { ctx, root: ctx, up: null, data: {} });
}
