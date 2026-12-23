// Shared pieces of the seven class-sync tests (n936-gate-spells, n937-overcast-cap, n937-surge-outside, n937-npc-surge, n937-magic-mastery,
// n937-woven, n939-single-gate). They only call the system's own modules on the kit's documents:
//   K.fight(...actors)     a combat started as Foundry starts it: the "combatStart" hook runs escalation.mjs startAtOne (its hooks are registered)
//   K.round(combat, n)     the round goes to n (the "updateCombat" hook runs gainForRound)
//   K.window(actor, name, { click, tier }) the Action's roll window opened, Overcast rows clicked by name, closed or rolled; .rows (K.overcast) and .distance read from its HTML
//   K.clicks(squares, fn)  fn run while its areas are placed by clicks on these squares (template.mjs's own placing)
//   K.tab(actor, tab)      a tab of the PC sheet's template, drawn from the sheet's model, as text
//   K.hud(actor)           the HTML the HUD draws for the selected creature (hud.mjs renderHud into a stand-in page)
//   K.sheet(actor)         the PC sheet's model (pcsheet.mjs pcModel), what templates/actor-sheet-pc.hbs prints
import { ashKit } from "./_kit-ash.mjs";
import { src, done as kitDone } from "./_kit.mjs";
import { installStatuses, aim, use } from "./_kit-chain.mjs";
export * from "./_kit.mjs";
export { aim, use };
/** The kit's done, and the process ends: the roll dice and the log leave timers that would hold it for seconds. */
export function done() { kitDone(); process.exit(); }
const F = "twod12";
const wait = ms => new Promise(r => setTimeout(r, ms));

export async function magicKit() {
  const K = await ashKit();
  installStatuses();
  game.user.isActiveGM = true;
  const E = await K.mod("escalation");
  (await K.mod("areafx")).registerAreaHooks();
  E.registerEscalationHooks(); E.registerMomentumSetting();
  (await K.mod("hud")).registerHudSettings();   // the HUD's settings at their defaults, as at init
  K.fight = async (...actors) => {
    game.combats.length = 0;   // one encounter at a time
    const c = await K.ash.fight(...actors);
    Hooks.callAll("combatStart", c, {}); await wait(20);
    return c;
  };
  K.round = async (c, n) => { await c.update({ round: n, turn: 0 }); await wait(20); };
  /** The scene emptied, so the next encounter's creatures stand alone. */
  K.clear = () => { game.combats.length = 0; K.endCombat(); for (const t of [...K.scene.tokens]) { if (t.actor) t.actor.token = null; K.scene.tokens.delete(t.id); } game.user.targets.clear(); };
  /** The Overcast group of a roll window's HTML, row by row: { kind, id, name, state: "on" | "can" | "off", text }. */
  K.overcast = html => {
    const at = String(html).indexOf('data-key="g:overcast"'), group = at < 0 ? "" : String(html).slice(at).split('<div class="rd-grp')[0];
    return group.split('<div class="rd-line ').slice(1).map(x => ({ kind: /data-kind="([^"]+)"/.exec(x)?.[1] ?? "", id: /data-id="([^"]+)"/.exec(x)?.[1] ?? "", name: K.text(/class="rd-lname">([\s\S]*?)<\/span>/.exec(x)?.[1] ?? ""),
      state: /aria-pressed="true"/.test(x) ? "on" : /data-act="overcast"/.test(x) ? "can" : "off", text: K.text(`<i ${x}`) }));
  };
  /** The roll window of this Action opened, these Overcast rows clicked by name in order (each one read from the window as it then is), and closed (tier null) or rolled. */
  K.window = async (actor, name, { click = [], tier = null, opts = {}, area = [] } = {}) => {
    const RD = await K.mod("rolldlg"), missed = [];
    const r = await K.clicks(area, () => use(K, actor, K.own(actor, name, "action"), { tier, opts, state: (st, inp) => {
      st.fold["g:overcast"] = true;
      for (const n of click) { const row = K.overcast(RD.dialogHtml(inp, st)).find(x => x.name === n && x.state === "can"); if (row) RD.toggleOvercast(st, row.kind, row.id); else missed.push(n); }
    } }));
    return { ...r, rows: K.overcast(r.html), missed, distance: /<b>Distance:<\/b>\s*(?:<span[^>]*>)?([^<]*)/.exec(r.html)?.[1]?.trim() ?? "" };
  };
  /** A tab of the PC sheet as templates/actor-sheet-pc.hbs draws it (each, if, with, eq and values; a partial is left out), as text. */
  K.tab = async (actor, tab) => {
    const t = src("templates/actor-sheet-pc.hbs"), from = t.indexOf(`<div class="tab" data-tab="${tab}">`), pc = await K.sheet(actor), root = { pc, isGMUser: true, startMastery: [] };
    const toks = t.slice(from).split(/(\{\{\{?[\s\S]*?\}?\}\})/), val = (p, c) => { p = p.trim(); const q = /^\(eq (\S+) (\S+)\)$/.exec(p); if (q) return String(val(q[1], c)) === q[2].replace(/"/g, ""); const top = p.startsWith("@root."); return p.replace(/^@root\./, "").replace(/^this\.?/, "").split(".").filter(Boolean).reduce((x, k) => x?.[k], top ? root : c); };
    let i = 0;
    const parse = () => { const out = []; let alt = null;
      while (i < toks.length) { const k = toks[i++], m = /^\{\{\{?~?([\s\S]*?)~?\}?\}\}$/.exec(k); if (!m) { (alt ?? out).push(k); continue; }
        const w = m[1].trim(); if (w.startsWith("/")) break; if (w === "else") { alt = []; continue; } if (w.startsWith("!") || w.startsWith(">")) continue;
        const b = /^#(\w+)\s+([\s\S]*)$/.exec(w); (alt ?? out).push(b ? { t: b[1], p: b[2], ...parse() } : { v: w }); }
      return { body: out, alt: alt ?? [] }; };
    const draw = (l, c) => l.map(n => { if (typeof n === "string") return n; if (n.v) return String(val(n.v, c) ?? ""); const v = val(n.p, c), on = Array.isArray(v) ? v.length : !!v;
      return !on ? draw(n.alt, c) : n.t === "each" ? [...v].map(x => draw(n.body, x)).join("") : draw(n.body, n.t === "with" ? v : c); }).join("");
    return K.text(draw(parse().body, tab === "spells" ? pc.spells : root).replace(/&mdash;/g, "\u2014"));
  };
  // the real sheet's own rows (actor-sheets.mjs _actionRow), on an object that is no window
  const AS = await K.mod("actor-sheets");
  const sheetOf = actor => {
    const C = actor.type === "npc" ? AS.NpcSheet : AS.CharacterSheet, s = Object.create(C.prototype);
    Object.defineProperties(s, { actor: { value: actor }, document: { value: actor }, _open: { value: new Set(), writable: true } });
    return s;
  };
  // a stand-in page: only .hud-main keeps what is written in it
  const page = { innerHTML: "" };
  const el = who => new Proxy(function () {}, {
    get: (t, k) => {
      if (typeof k === "symbol") return undefined;
      if (Object.hasOwn(t, k) && !["length", "name", "prototype"].includes(k)) return t[k];
      if (k === "isConnected") return true;
      if (k === "childElementCount") return 1;
      if (k === "innerHTML") return who === "main" ? page.innerHTML : "";
      if (["querySelectorAll", "removeChildren", "children"].includes(k)) return k === "children" ? [] : () => [];
      if (k === "querySelector") return s => (who === "root" ? (s === ".hud-main" ? mainEl : null) : who === "bar" ? el("bar") : null);
      if (k === "getBoundingClientRect") return () => ({ left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 });
      if (["classList", "style", "dataset"].includes(k)) return (t[k] = el(k));
      return () => (who === "bar" && /^(lineStyle|beginFill|draw|moveTo|lineTo|arc|closePath|endFill)/.test(k) ? el("bar") : null);
    },
    set: (t, k, v) => { if (who === "main" && k === "innerHTML") page.innerHTML = v; else t[k] = v; return true; } });
  const mainEl = el("main"), rootEl = el("root");
  const doc = { createElement: () => rootEl, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, body: el("body"), documentElement: el("html") };
  K.hud = async actor => {
    const old = globalThis.document, HD = await K.mod("hud");
    globalThis.document = doc; actor.sheet ??= sheetOf(actor); page.innerHTML = "";
    try {
      canvas.tokens.releaseAll(); actor.token.object.control();
      mainEl.__twod12Html = null;
      HD.renderHud();
      for (let i = 0; i < 80 && !page.innerHTML; i++) await wait(25);
    } finally { globalThis.document = old; }
    return page.innerHTML;
  };
  /** Run fn while the areas it asks for are placed by clicks on these squares ([col, row], in order), as template.mjs's own placing hears them; null: an Emanation around the user, confirmed. */
  K.clicks = async (squares, fn) => {
    const old = { document: globalThis.document, PIXI: globalThis.PIXI, on: canvas.stage.on, off: canvas.stage.off, view: canvas.app.view, iface: canvas.interface };
    const hs = new Set(), Gfx = class { constructor() { return el("bar"); } };
    globalThis.document = squares ? { ...doc, createElement: () => el("bar") } : undefined;   // no page: template.mjs confirms an Emanation around its user by itself
    globalThis.PIXI = new Proxy({}, { get: () => Gfx });
    canvas.app.view = { style: {} }; canvas.interface = el("bar");
    canvas.stage.on = (n, h) => { if (n === "pointerdown") hs.add(h); }; canvas.stage.off = (n, h) => hs.delete(h);
    let over = false;
    const run = fn().finally(() => { over = true; }), left = [...(squares ?? [])];
    for (let i = 0; i < 400 && !over && left.length; i++) {
      await wait(5);
      const h = [...hs].at(-1);
      if (h) { const [c, r] = left.shift(), p = { x: c * 100 + 50, y: r * 100 + 50 }; h({ button: 0, getLocalPosition: () => p, target: { tagName: "CANVAS" } }); }
    }
    try { return await run; } finally { globalThis.document = old.document; globalThis.PIXI = old.PIXI; canvas.stage.on = old.on; canvas.stage.off = old.off; canvas.app.view = old.view; canvas.interface = old.iface; }
  };
  K.sheet = async actor => (await K.mod("pcsheet")).pcModel(sheetOf(actor), { granted: [] });
  return K;
}
