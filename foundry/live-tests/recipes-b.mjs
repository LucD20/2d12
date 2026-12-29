// Group B's recipes: the HUD, the turn order, Initiative and the Reactions windows. How one is written: README.md, "Writing a recipe". What stays open: recipes-b.notes.md.
const AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", SYL = "Sylwen (level 1)", TOB = "Tobin (level 1)", KAE = "Kaela (level 1)", RAG = "Ragde (level 1)", TIR = "Tirza (level 1)", DURN = "Durnik Hearthguard (level 1)";
const ORC = "Orc Warrior", OGRE = "Ogre Chieftain", GOB = "Goblin Sneak", LOOKS = ["modern", "classic"];

/* ---------------------------------------------------------------- shared by the tests below */
/** A claim about something that comes a moment later: it is waited for, then checked (never BROKE for coming late). */
const soon = async (t, label, fn, detail = "", timeout = 3000) => t.check(label, await t.until(fn, { soft: true, timeout }), detail);
const overlap = (a, b, slack = 1) => a.width > 0 && b.width > 0 && a.left < b.right - slack && b.left < a.right - slack && a.top < b.bottom - slack && b.top < a.bottom - slack;
const round = b => Object.fromEntries(["left", "top", "right", "bottom"].map(k => [k, Math.round(b[k])]));
/** The runner ends a test's fight as it cleans up, and the system then asks how the encounter ended: that window waits into the next test. */
const strays = async t => { for (let i = 0; i < 4; i++) { const w = [...foundry.applications.instances.values()].find(x => /The encounter ends/.test(t.text(x.element?.querySelector?.(".window-title")))); if (!w) return; await t.closeWindow(w); await t.sleep(100); } };
/** The sidebar: open on this tab, or folded away (null). */
const sidebar = async (t, tab) => { await strays(t); if (tab) ui.sidebar.changeTab(tab, "primary"); ui.sidebar.toggleExpanded(!!tab); await t.sleep(400); };
const hudBtn = (t, sel, what = sel) => t.until(() => t.$(`#twod12-hud ${sel}`), { what: `the HUD's ${what}`, timeout: 3000 });
/** The right pane of the HUD on this tab ("init" Order, "tgt" Target, "sit" Situational), by a click on it. */
const pane = async (t, k) => { await t.click(await hudBtn(t, `.h3-rt[data-rtab="${k}"]`, `tab ${k}`)); await t.until(() => t.$("#twod12-hud .h3-side")?.dataset.rtab === k, { what: `the pane ${k}` }); };
/** Escape as a key pressed on the page: the system's own listeners hear it first, then Foundry's. KeyboardManager.emulateKeypress makes no event of the page, so it never reached them (first live run, #5). */
const escape = async t => { document.activeElement?.blur?.(); await t.key("Escape", { el: document.body }); };
/** The texts whose own letters pass a box that clips them. t.cutText counts what is laid over an element too: Classic's gem, larger than its number, read as a cut "4". The bench measures no letters: t.cutText there. */
function cutLetters(t, root) {
  if (typeof document.createRange?.().getClientRects !== "function") return t.cutText(root); const out = [];
  for (const e of [root, ...t.$$("*", root)]) for (const n of e.childNodes) {
    if (n.nodeType !== 3 || !n.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); const w = [...r.getClientRects()].filter(b => b.width > 0); if (!w.length) continue; const l = Math.min(...w.map(b => b.left)), m = Math.max(...w.map(b => b.right));
    for (let p = e; p; p = p === root ? null : p.parentElement) if (t.css(p, "overflowX") !== "visible") { const b = t.box(p); if (l < b.left - 1 || m > b.right + 1) { out.push(t.text(e)); break; } }
  }
  return out;
}
/** What covers an element, short enough for the report. */
const coverOf = (t, e) => { const c = t.covered(e); return c?.localName ? `${c.localName}${c.id ? `#${c.id}` : ""}${typeof c.className === "string" && c.className ? `.${c.className.trim().replace(/\s+/g, ".")}` : ""}` : c; };
const plain = s => String(s ?? "").replace(/ \(level 1\)/g, "");
const order = t => t.fight.turns.map(c => plain(c.name));
/** Every turn that begins from now to the part's end, "<round> <name>" (combat.mjs startTurn writes the flag apTurn). */
const turnsBegun = t => { const log = [], id = Hooks.on("updateCombatant", (c, ch) => { const k = ch.flags?.twod12?.apTurn; if (k) log.push(`${String(k).split(":")[0]} ${c.name}`); }); t.onCleanup(() => Hooks.off("updateCombatant", id)); return log; };
const liveRx = () => [...game.messages].map(m => m.getFlag("twod12", "rx")).filter(x => x && !x.done);
/** The GM's Cancel on each Reactions window still up, so that the next step starts from nothing. */
const dismiss = async t => { await strays(t); const M = await t.system("moment"); for (const x of liveRx()) await M.hostAnswer(x.id, -1, "cancel", game.user.id); await t.sleep(200); };
/** A color as [r, g, b] beside another: the largest difference of a channel. */
const colorGap = (t, a, b) => { const x = t.rgba(a), y = t.rgba(b); return Math.max(...[0, 1, 2].map(i => Math.abs(x[i] - y[i]))); };
/** The numbers of a computed 2D matrix; null: no turn. */
const matrix = s => { const m = /^matrix\(([^)]+)\)$/.exec(String(s ?? "").trim()); return m ? m[1].split(",").map(Number) : null; };

/** Where an object of the map stands, in the map's own pixels: its place and its parents' (the pan and zoom are the stage's, left out). */
const placeOf = o => { let x = 0, y = 0; for (let p = o; p && p !== canvas.stage; p = p.parent) { x += p.x ?? 0; y += p.y ?? 0; } return { x, y }; };
/**
 * The shapes drawn under an object of the map: { kind: "circle" | "rect" | "line", x, y, r | w, h | pts, width, color, alpha (of its line), fill (its alpha), holes }.
 * PIXI keeps them in a Graphics' geometry.graphicsData (its lines too, once drawn on the screen); the bench keeps the calls (ops) instead.
 */
function shapes(t, root) {
  const out = [];
  const add = (at, kind, s, line, fill, holes = []) => out.push({ kind, ...(kind === "circle" ? { x: at.x + s.x, y: at.y + s.y, r: s.radius } : kind === "rect" ? { x: at.x + s.x, y: at.y + s.y, w: s.width, h: s.height } : { pts: s.points.map((v, i) => v + (i % 2 ? at.y : at.x)) }), width: line?.width ?? 0, color: line?.color ?? null, alpha: line?.alpha ?? 0, fill: fill ?? 0, holes });
  for (const d of [...(root?.children?.length || root ? [{ obj: root }] : []), ...t.drawn(root, { deep: 6 })]) {
    const g = d.obj, data = g?.geometry?.graphicsData;
    if (!g || g.visible === false || g.destroyed) continue;
    if (Array.isArray(data)) for (const x of data) {
      const s = x.shape, at = placeOf(g), kind = s?.points ? "line" : s?.width !== undefined ? "rect" : s?.radius !== undefined ? "circle" : null;
      if (kind) add(at, kind, s, x.lineStyle?.visible === false ? null : x.lineStyle, x.fillStyle?.visible === false ? 0 : x.fillStyle?.alpha, (x.holes ?? []).map(h => ({ x: at.x + h.shape.x, y: at.y + h.shape.y, r: h.shape.radius })));
    } else if (Array.isArray(g.ops)) {
      const at = placeOf(g); let line = null, fill = 0, hole = false, big = null, pts = null; const end = () => { if (pts?.length > 2) add(at, "line", { points: pts }, line, fill); pts = null; };
      for (const { op, args: a } of g.ops) {
        if (op === "lineStyle") { end(); line = { width: a[0], color: a[1] ?? null, alpha: a[2] ?? 1 }; } else if (op === "beginFill") { end(); fill = a[1] ?? 1; } else if (op === "endFill") { end(); fill = 0; } else if (op === "beginHole") hole = true; else if (op === "endHole") hole = false;
        else if (op === "drawRect") { add(at, "rect", { x: a[0], y: a[1], width: a[2], height: a[3] }, line, fill); big = out.at(-1); } else if (op === "drawCircle") { if (hole) big?.holes.push({ x: at.x + a[0], y: at.y + a[1], r: a[2] }); else add(at, "circle", { x: a[0], y: a[1], radius: a[2] }, line, fill); }
        else if (op === "moveTo") { end(); pts = [a[0], a[1]]; } else if (op === "lineTo") pts?.push(a[0], a[1]); else if (op === "quadraticCurveTo") pts?.push(a[2], a[3]);
      }
      end();
    }
  }
  return out;
}
const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
/** The words drawn under an object of the map, each with its place in the map's pixels. */
const wordsOf = (t, root) => t.drawn(root, { deep: 6 }).filter(d => typeof d.obj.text === "string" && d.obj.text && d.visible).map(d => ({ text: d.obj.text, ...placeOf(d.obj) }));
/** The system's own overlays on the map of one tier of mapmark.mjs Z. */
const overlays = z => canvas.interface.children.filter(c => c.twod12Tier === z && c.visible !== false && !c.destroyed);
/** The highest zIndex among Foundry's own layers there. */
const topLayer = () => Math.max(0, ...canvas.interface.children.filter(c => c.twod12Tier === undefined || c.twod12Tier === null).map(c => Number(c.zIndex) || 0));

/** Answers the roll window with this Tier and doesn't wait for the card (a Reaction may hold it). */
const rollOnly = async (t, tier) => { await t.roll({ tier, press: false }); await t.click(t.need(t.$(".application.rolldlg [data-act=roll]"), "the roll window's Roll")); await t.until(() => !t.$(".application.rolldlg"), { what: "the roll window closed" }); };
/** End, in the Order pane, then Yes in Foundry's own question. Answers the system's small window that comes after it. */
async function endFight(t) {
  await pane(t, "init"); const old = new Set(foundry.applications.instances.values()); await t.click(await hudBtn(t, '.h3-p-init [data-tc="end"]', "End button"));
  const ask = await t.until(() => [...foundry.applications.instances.values()].find(w => !old.has(w) && w.element?.querySelector?.('[data-action="yes"]')), { what: "Foundry's question about ending the encounter", timeout: 5000 });
  await t.click(ask.element.querySelector('[data-action="yes"]')); return t.window("pw-ask", { timeout: 5000 });
}
/** Every overlay of the system on the map, together. */
const ours = () => canvas.interface.children.filter(c => c.twod12Tier !== undefined && c.twod12Tier !== null && c.visible !== false && !c.destroyed);
/** The number (a pin) on the token's upper right corner; "" when there is none. */
const pinOn = (t, h) => ours().flatMap(c => wordsOf(t, c)).filter(w => /^\d$/.test(w.text) && Math.abs(w.x - h.doc.x - h.doc.width * 96) < 30 && Math.abs(w.y - h.doc.y - 4) < 30).map(w => w.text).join();
/** The rings drawn round a token's middle. */
const ringsOn = (t, h) => ours().flatMap(c => shapes(t, c)).filter(s => s.kind === "circle" && s.r > 40 && far(s, h.center) < 4 && s.color !== null);

/* ---------------------------------------------------------------- n1029: the Initiative window and the map */
const iwin = t => t.$("#twod12-initiative");
const initRow = (t, who) => t.need(t.$$(".ix-row", iwin(t)).find(r => r.dataset.ids.split(",").includes(t.who(who).combatant.id)), `the row of ${who} in the Initiative window`);
const initLine = (t, who) => t.need(t.$(".ix-line", initRow(t, who)), `the line of ${who}`);
/** What the window's highlight draws on the map: { box, gold rings, the dimmed sheet, gold lines, words }, or null when nothing is lit. */
function lit(t, M) {
  const box = overlays(M.Z.LABELS + 50)[0]; if (!box) return null;
  const all = shapes(t, box), gold = s => [M.GOLD, M.GOLD_HI].includes(s.color) && s.width >= 4, R = canvas.dimensions.rect;
  return { box, rings: all.filter(s => s.kind === "circle" && gold(s) && s.r > 40), dim: all.find(s => s.kind === "rect" && s.fill >= 0.4 && s.x <= R.x && s.y <= R.y && s.w >= R.width && s.h >= R.height) ?? null, links: all.filter(s => s.kind === "line" && gold(s) && !s.fill), words: wordsOf(t, box) };
}
const joins = (s, a, b, max = 66) => { const p = { x: s.pts[0], y: s.pts[1] }, q = { x: s.pts.at(-2), y: s.pts.at(-1) }; return (far(p, a.center) <= max && far(q, b.center) <= max) || (far(p, b.center) <= max && far(q, a.center) <= max); };
const tagOn = (words, tag, h) => words.some(w => w.text === tag && w.x > h.doc.x - 20 && w.x < h.doc.x + 60 && Math.abs(w.y - h.doc.y) < 40);
/** Two goblins made a squad by the window's own Build Squad and two clicks on the map. */
async function buildSquad(t, a, b) { await t.click(t.need(t.$('[data-act="build"]', iwin(t)), "Build Squad")); await t.until(() => t.$(".twod12-linebar.ix-bar"), { what: "Build Squad's bar" }); await t.mapClick(a); await t.mapClick(b); await t.click(t.need(t.$('.ix-bar [data-act="bDone"]'), "Done")); await t.until(() => t.visible(iwin(t)) || !iwin(t).hidden, { what: "the window back" }); await t.sleep(250); }

/* ---------------------------------------------------------------- n993: when a Reaction is offered */
/** Rebuke's line on the HUD: Durgan selected, the Reactions tab open. { line(), word() } */
async function rebuke(t) {
  const h = t.who("Durgan"), id = h.item("Rebuke").id, line = () => t.$(`#twod12-hud .hb-ln[data-item-id="${id}"]`), word = () => t.text(t.$(".hb-offer", line()));
  if (!h.token.controlled || canvas.tokens.controlled.length !== 1) await t.select(h); if (!line() || !t.$('#twod12-hud [data-tab="rx"][aria-selected="true"]')) { await t.click(await hudBtn(t, '[data-hud="tab"][data-tab="rx"]', "Reactions tab")); await t.sleep(200); }
  await t.until(line, { what: "Rebuke's line on the HUD" }); return { line, word };
}
const openOffer = async t => { const { line } = await rebuke(t); if (!t.$(".twod12-ac")) await t.click(t.need(t.$(".hb-offer", line()), "the word on Rebuke's line")); return t.until(() => t.$(".twod12-ac"), { what: "the panel \"When is it offered?\"" }); };
const offerBtn = (t, v) => t.need(t.$(`.twod12-ac button[data-f="mode"][data-v="${v}"]`), `the panel's ${v}`);
const rebukes = () => liveRx().filter(x => x.rows.some(r => r.itemName === "Rebuke")).length;

/* ---------------------------------------------------------------- n956 and n941 */
/** The size asked of each picture of this creature under an element, against its frame (--tk; 1: none asked). */
function picSizes(t, who, root) { const d = t.who(who).doc, src = String((d.ring?.enabled && d.ring.subject?.texture) || d.texture.src).split("/").at(-1), r = t.need(t.$(root), `the element ${typeof root === "string" ? root : "with the pictures"}`); return t.$$("img", r).filter(e => decodeURI(e.src ?? "").split("#")[0].endsWith(decodeURI(src))).map(e => Number(e.style.getPropertyValue("--tk") || 1)); }
/** The right pane's tab that shows: the pane's own word, when the pressed tab says the same. */
const showing = t => { const s = t.$("#twod12-hud .h3-side"), on = t.$$("#twod12-hud .h3-rt").filter(b => b.getAttribute("aria-selected") === "true").map(b => b.dataset.rtab); return s && on.length === 1 && on[0] === s.dataset.rtab ? on[0] : `${s?.dataset.rtab ?? "no pane"} / ${on}`; };

/* ---------------------------------------------------------------- n1014 to n1032 */
/** Is this picture of the map there? (the bench's pictures have no texture, only their address) */
const loaded = d => !!d && d.obj.width > 1 && (typeof d.obj.texture === "function" || d.loaded === true);
/** The Down window refuses to close, so a part that opens it answers it before it ends. */
async function answerDown(t, k) { for (let i = 0; i < 3; i++) { const w = [...foundry.applications.instances.values()].find(x => x.element?.classList?.contains("pw-down")), b = w?.element.querySelector(`[data-k="${k}"]`); if (!b) return; b.click(); await new Promise(r => setTimeout(r, 300)); } }
/** 3 damage to Durgan, 1 under his Health Pool: his Down window opens. */
async function downOpen(t, who = "Durgan") { t.onCleanup(() => answerDown(t, "fight")); await t.damage(who, { vigor: 3, wait: 50 }); await t.window("pw-down", { timeout: 9000 }); await t.sleep(200); }
/** A button on the newest Save card since then (the card shows a moment before its Save can be rolled: the flag saveCard). */
const saveBtn = (t, at, q) => t.messages(at).filter(m => m.getFlag("twod12", "saveCard")?.rows?.length).map(m => t.cardEl(m)).filter(Boolean).map(e => t.$(q, e)).filter(Boolean).at(-1);
const rxBox = () => canvas.interface.children.find(c => c.name === "twod12-rxoverlay" && !c.destroyed) ?? null;
/** The Combat tab's own New Encounter, then the test's three creatures in it, none with an Initiative. */
async function newFight(t) {
  await sidebar(t, "combat"); const n = game.combats.size ?? game.combats.length, b = await t.until(() => t.$('#combat .twod12-ctw .ct-none [data-ct="encnew"]'), { what: "New Encounter in the Combat tab" }); t.check("it is there with no encounter", !game.combat, game.combat?.id); await t.click(b);
  await t.until(() => game.combat, { what: "the new encounter", timeout: 5000 }); await t.sleep(400); t.equal("New Encounter makes one, not begun", [(game.combats.size ?? game.combats.length) - n, !!game.combat.started], [1, false]);
  await game.combat.createEmbeddedDocuments("Combatant", t.creatures.map(h => ({ tokenId: h.id, sceneId: t.scene.id, actorId: h.world.id }))); await t.until(() => t.$$("#combat .twod12-ctw .ct-c").length === 3, { what: "the three creatures in the tab" }); await t.sleep(200);
}
/** The Combat tab's window: a right-click on the sidebar's button, as Foundry has it. */
async function popOut(t, place = null) {
  const open = () => { const p = ui.combat?.popout; return p?.rendered && p.element?.isConnected ? p : null; };
  if (!open()) { const b = t.$('#sidebar-tabs [data-tab="combat"], #sidebar nav [data-tab="combat"]'); if (b) await t.rightClick(b); if (!(await t.until(open, { soft: true, timeout: 2000 }))) { t.note("the right-click on the sidebar's Combat button opened no window: opened by renderPopout()"); await ui.combat.renderPopout(); } await t.until(() => open() && t.$(".twod12-ctw", open().element), { what: "the Combat window with our list" }); await t.sleep(300); }
  if (place) { open().setPosition(place); await t.sleep(200); } return open();
}

export default {
  "n1029-init-map": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[AVE, 6, 9], [ORC, 14, 9], [GOB, 9, 6, "Goblin Sneak 1"], [GOB, 12, 6, "Goblin Sneak 2"], [GOB, 9, 11, "Goblin Sneak 3"], [GOB, 28, 18, "Goblin Sneak 4"]]) await t.spawn(n, { col: c, row: r, ...(name ? { name } : {}) });
      const f = await t.combat(null, { begin: false });
      await f.updateEmbeddedDocuments("Combatant", [...f.combatants].map(c => ({ _id: c.id, initiative: null })));   // t.combat rolls for everyone
      t.shared.before = canvas.interface.children.slice();
      await t.select(AVE); await t.click(await hudBtn(t, '.h3-p-init [data-tc="init"]', "Init button")); await t.window("twod12-initiative"); await t.release(); await t.sleep(200);
    },
    parts: [
      { claim: "n1029-init-map#1", text: "over a goblin's row: its ring, its name, the map dimmed; over a squad's: a line, 1st and 2nd; over the tokens, in both looks", timeout: 45000, async run(t) {
        const M = await t.system("mapmark"), [g1, g2, g3] = ["Goblin Sneak 1", "Goblin Sneak 2", "Goblin Sneak 3"].map(n => t.who(n));
        canvas.pan({ x: 1050, y: 850, scale: 0.8 }); await t.frames(3);
        for (const look of LOOKS) {
          await t.look(look); await t.hover(initLine(t, g3)); await t.sleep(200);
          const m = t.need(await t.until(() => lit(t, M), { soft: true }), "the highlight on the map");
          t.check(`${look}: a gold ring stands round that goblin alone`, m.rings.length > 0 && m.rings.every(s => far(s, g3.center) < 3 && s.r >= 50 && s.r <= 70), m.rings);
          t.check(`${look}: its name is beside it, and no other's`, m.words.some(w => w.text === "Goblin Sneak 3" && far(w, g3.center) < 200) && !m.words.some(w => /Goblin Sneak [124]|Aveline|Orc/.test(w.text)), m.words);
          t.check(`${look}: the whole map is dimmed, the goblin's place left clear`, m.dim && m.dim.holes.length === 1 && far(m.dim.holes[0], g3.center) < 3, m.dim ?? "no dimmed sheet");
          t.check(`${look}: the marks are over the tokens and seen`, m.box.zIndex > topLayer() && !(m.box.worldAlpha < 1), { z: m.box.zIndex, layers: topLayer(), alpha: m.box.worldAlpha });
          await t.unhover(); await soon(t, `${look}: the mouse gone, nothing is dimmed`, () => !lit(t, M));
        }
        await buildSquad(t, g1, g2); await t.hover(initLine(t, g1)); await t.sleep(200);
        const m = t.need(lit(t, M), "the highlight over a squad's row"), [a, b] = initRow(t, g1).dataset.ids.split(",").map(id => t.creatures.find(h => h.combatant?.id === id));
        t.check("over a squad's row a line joins its two", m.links.some(s => joins(s, g1, g2)), m.links);
        t.check("they are marked 1st and 2nd, in the row's order", b && tagOn(m.words, "1st", a) && tagOn(m.words, "2nd", b), m.words);
        await t.unhover();
      } },
      { claim: "n1029-init-map#2", text: "the goblin off the screen: an arrow at the free part's edge; a click on its row brings its token there and opens its settings", async run(t) {
        const g4 = t.who("Goblin Sneak 4"); canvas.pan({ x: 700, y: 700, scale: 1.2 }); await t.frames(3);
        const p = t.toScreen(g4.center); t.need(p.x > innerWidth || p.y > innerHeight, "the goblin off the screen (a very large window?)");
        await t.hover(initLine(t, g4)); const e = await t.until(() => t.$(".twod12-initedge .ed"), { what: "the arrow at the edge" }), b = t.box(e), win = t.box(iwin(t));
        t.check("the arrow is on the screen", t.inView(e), round(b)); t.check("clear of the window and the sidebar", !overlap(b, win) && !overlap(b, t.box("#sidebar")), { arrow: round(b), window: round(win), sidebar: round(t.box("#sidebar")) });
        t.check("it names the goblin and says that it is off the screen", /Goblin Sneak 4/.test(t.text(e)) && /off the screen/.test(t.text(e)), t.text(e));
        const deg = Number(/rotate\((-?\d+)/.exec(t.$("svg", e)?.getAttribute("style") ?? t.$("svg", e)?.style.cssText ?? "")?.[1]); t.check("and points down to the right, where the goblin is", deg > 0 && deg < 90, deg);
        await t.click(initLine(t, g4)); const free = () => { const q = t.toScreen(g4.center), w = t.box(iwin(t)); return q.x > 0 && q.y > 0 && q.x < innerWidth && q.y < innerHeight && !(q.x > w.left && q.x < w.right && q.y > w.top && q.y < w.bottom); };
        await soon(t, "after the click its token is on the screen, clear of the window", free, () => ({ token: t.toScreen(g4.center), window: round(t.box(iwin(t))) }));
        await soon(t, "its settings open under its row", () => t.$(".ix-set", initRow(t, g4)) && t.$$(".ix-set", iwin(t)).length === 1, () => t.$$(".ix-row.open", iwin(t)).map(t.text));
        await t.unhover(); await soon(t, "the arrow is gone", () => !t.$(".twod12-initedge"));
      } },
      { claim: "n1029-init-map#3", text: "a real click on a token of the map opens its settings in the window, in sight there", async run(t) {
        await t.release(); await t.mapClick(ORC); const set = () => t.$(".ix-set", initRow(t, ORC));
        await soon(t, "the orc's settings open", set, () => t.$$(".ix-row.open", iwin(t)).map(t.text));
        t.equal("and they are the only ones", t.$$(".ix-set", iwin(t)).length, 1);
        const s = t.box(t.need(set(), "the orc's settings")), b = t.box(t.$(".iw-body", iwin(t))), seen = Math.min(s.bottom, b.bottom) - Math.max(s.top, b.top);
        t.check("the list has scrolled to them", seen >= 0.8 * Math.min(s.height, b.height) && seen > 0, { settings: round(s), list: round(b) });
      } },
      { claim: "n1029-init-map#4", text: "Build Squad: the window makes way for a bar at the bottom; two goblins clicked are joined on the map, and one row after Done", async run(t) {
        const M = await t.system("mapmark"), g3 = t.who("Goblin Sneak 3"), g4 = t.who("Goblin Sneak 4"), bar = () => t.$(".twod12-linebar.ix-bar"); canvas.pan({ x: 1700, y: 1300, scale: 0.7 }); await t.frames(2);
        await t.click(t.need(t.$('[data-act="build"]', iwin(t)), "Build Squad")); await t.until(bar, { what: "the bar" }); await t.sleep(200);
        t.check("the window is gone from the screen", !t.visible(iwin(t)), iwin(t)?.className);
        const b = t.box(bar()), hud = t.hudEl() ? t.box("#twod12-hud") : null;
        t.check("the bar is on the screen, at the bottom", t.inView(bar()) && b.y > innerHeight / 2, round(b)); t.check("in the middle", Math.abs(b.x - innerWidth / 2) < innerWidth / 4, round(b)); t.check("over the HUD, not on it", !hud || b.bottom <= hud.top + 1, { bar: round(b), hud: hud && round(hud) });
        await t.mapClick(g3); await soon(t, "the first click: this goblin acts 1st", () => /Goblin Sneak 3 acts 1st/.test(t.text(bar())), () => t.text(bar()));
        await t.mapClick(g4); await t.sleep(200);
        const box = overlays(M.Z.ACTIVE).find(c => wordsOf(t, c).some(w => w.text === "2nd")), all = box ? shapes(t, box) : [];
        t.check("a line joins the two on the map", all.some(s => s.kind === "line" && s.color === M.GOLD && joins(s, g3, g4)), all.filter(s => s.kind === "line" && s.color === M.GOLD).slice(0, 3));
        t.check("they are marked 1st and 2nd", box && tagOn(wordsOf(t, box), "1st", g3) && tagOn(wordsOf(t, box), "2nd", g4), box ? wordsOf(t, box) : "nothing drawn");
        await t.click(t.$('[data-act="bDone"]', bar()));
        await soon(t, "Done: the window is back, the bar gone", () => t.visible(iwin(t)) && !bar(), () => ({ window: round(t.box(iwin(t))), bar: !!bar() }));
        await soon(t, "the two are one row, in the order clicked", () => initRow(t, g3).dataset.ids === [g3, g4].map(h => h.combatant.id).join(","), () => t.$$(".ix-row", iwin(t)).map(t.text));
      } },
      { claim: "n1029-init-map#5", text: "Build Squad, a goblin, Esc: the window comes back, no squad changed, and Foundry's menu stays shut", async run(t) {
        const flags = () => JSON.stringify([...t.fight.combatants].map(c => c.flags.twod12?.init ?? null)), was = flags(), menu = () => [...foundry.applications.instances.values()].some(a => /MainMenu/.test(a.constructor.name) && a.element && t.visible(a.element)) || (ui.menu?.element ? t.visible(ui.menu.element) : false) || t.$$("#menu, #main-menu").some(e => t.visible(e));
        t.check("before: the menu is shut", !menu());
        await t.click(t.need(t.$('[data-act="build"]', iwin(t)), "Build Squad")); await t.until(() => t.$(".ix-bar"), { what: "the bar" }); await t.mapClick("Goblin Sneak 1"); t.check("the bar took the click", /1st/.test(t.text(".ix-bar")), t.text(".ix-bar"));
        await escape(t); await t.sleep(300);
        t.check("the bar is gone and the window is back", !t.$(".ix-bar") && t.visible(iwin(t)), t.$(".ix-bar") ? "the bar is still there" : "no window"); t.equal("no squad changed", flags(), was); t.check("Foundry's menu didn't open", !menu());
        // the control: with nothing left to close, the same key opens Foundry's menu, so the line above says something
        await t.closeWindow("twod12-initiative"); await t.release(); await escape(t); await t.sleep(500); if (menu()) { await escape(t); await t.sleep(300); } else t.note("the same key opened no menu with nothing on the screen either: that the menu stays shut proves little here");
        if (!t.windowOf("twod12-initiative")) { await t.select(AVE); await t.click(await hudBtn(t, '.h3-p-init [data-tc="init"]', "Init button")); await t.window("twod12-initiative"); await t.release(); await t.sleep(200); }
      } },
      { claim: "n1029-init-map#6", text: "Roll: every creature has its Initiative, the window closes and leaves nothing on the map", async run(t) {
        await t.hover(initLine(t, "Goblin Sneak 1")); await t.sleep(150);
        const all = t.$('[data-act="gmAll"]', iwin(t)); if (all) { await t.click(all); await t.sleep(300); }   // a PC that a player owns waits for its player
        await t.click(t.need(t.$('[data-act="roll"]', iwin(t)), "Roll")); await soon(t, "every creature has its Initiative", () => [...t.fight.combatants].every(c => Number.isFinite(c.initiative)), () => [...t.fight.combatants].map(c => [c.name, c.initiative]), 12000);
        await soon(t, "the window closes", () => !t.windowOf("twod12-initiative"));
        const left = canvas.interface.children.filter(c => !t.shared.before.includes(c) && c.visible !== false && !c.destroyed && (c.twod12Tier ?? 0) > 100).filter(c => shapes(t, c).length || wordsOf(t, c).length);
        t.equal("nothing it drew is left on the map", left.map(c => [c.twod12Tier, c.name ?? "", wordsOf(t, c).map(w => w.text)]), []); t.check("nor at its edge", !t.$(".twod12-initedge"));
      } }
    ]
  },

  "n987-heckle-pick": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab"); await t.setting("momentum", 1);
      for (const [n, c, r, name] of [[OGRE, 8, 7, "Ogre"], [TOB, 11, 7, "Tobin"], [AVE, 11, 9, "Aveline"], [DUR, 8, 10, "Durgan"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Ogre", "Tobin", "Aveline", "Durgan"] }); await dismiss(t); await t.turnOf("Ogre"); await dismiss(t);
    },
    parts: [
      { claim: "n987-heckle-pick#1", text: "Heckle against Great Sweep: the question is in the HUD's Situational tab, a picture for each target, the same numbers on the tokens; readable in Classic too", timeout: 45000, async run(t) {
        const trio = ["Tobin", "Aveline", "Durgan"].map(n => t.who(n));
        await t.select("Ogre"); await t.target(...trio); await t.use("Ogre", "Great Sweep"); await rollOnly(t, 1);
        await t.until(() => liveRx().length, { what: "Heckle's offer", timeout: 6000 }); await t.select("Tobin");
        const use = await t.until(() => t.$('#twod12-hud [data-hud="rx"][data-k="rxUse"]'), { what: "Heckle's Use on the HUD", timeout: 5000 }); await t.click(use); await rollOnly(t, 0);   // Heckle has no roll of its own: its window has Use alone
        const bar = await t.until(() => t.$(".twod12-pickbar"), { what: "Heckle's question", timeout: 5000 }); await t.sleep(400);
        const side = t.$("#twod12-hud .h3-side"), rows = () => t.$$("button.lb-opt", bar);
        t.check("the question is in the HUD's Situational tab, and that tab shows", side?.contains(bar) && side.dataset.rtab === "sit", { tab: side?.dataset.rtab, in: bar.parentElement?.className });
        t.check("it asks which target", /Doomed against which target\?/.test(t.text(bar)), t.text(bar)); t.equal("a row for each of the three", rows().map(b => t.text(t.$(".nm", b))), ["Tobin", "Aveline", "Durgan"]);
        await soon(t, "their pictures are loaded", () => rows().length === 3 && rows().every(b => [...t.$$("img", b)].some(i => i.naturalWidth > 1 && !i.src.startsWith("data:"))), () => rows().map(b => t.$$("img", b).map(i => [i.src, i.naturalWidth])));
        for (const look of LOOKS) {
          await t.look(look);
          const q = t.box(bar), sd = t.box(side); t.check(`${look}: the question fits the HUD's right pane`, t.visible(bar) && q.width > 100 && q.left >= sd.left - 1 && q.right <= sd.right + 1, { question: round(t.box(bar)), pane: round(t.box(side)) });
          for (const b of rows()) { b.scrollIntoView({ block: "nearest" }); await t.frames(1); t.check(`${look}: nothing covers the row of ${t.text(t.$(".nm", b))}`, !t.covered(b), () => t.covered(b)); }
          t.equal(`${look}: the tokens wear the rows' numbers`, trio.map(h => pinOn(t, h)), rows().map(b => t.text(t.$(".n", b))));
          t.check(`${look}: each of the three has a ring`, trio.every(h => ringsOn(t, h).length), trio.map(h => ringsOn(t, h).length));
        }
      } },
      { claim: "n987-heckle-pick#1", after: "n987-heckle-pick#1", text: "in Classic the question's words, numbers and pictures are big and clear enough to read", async run(t) {
        await t.look("classic"); const bar = t.need(t.$(".twod12-pickbar"), "Heckle's question, still open");
        for (const b of t.$$("button.lb-opt", bar)) { const n = t.$(".n", b), nm = t.$(".nm", b); t.readable(`the name ${t.text(nm)}`, nm); t.readable(`its number ${t.text(n)}`, n); t.check(`${t.text(nm)}: words of 11 px or more`, parseFloat(t.css(nm, "fontSize")) >= 11 && parseFloat(t.css(n, "fontSize")) >= 10, [t.css(nm, "fontSize"), t.css(n, "fontSize")]); const i = t.box(t.need(t.$("img", b), "its picture")); t.check(`${t.text(nm)}: a picture of 18 px or more`, i.width >= 18 && i.height >= 18, round(i)); }
        t.equal("no text is cut", t.cutText(bar), []);
      } },
      { claim: "n987-heckle-pick#2", after: "n987-heckle-pick#1", text: "a real click on Aveline's token answers it, selects and targets nothing, and only the roll against her is Doomed", async run(t) {
        t.need(t.$(".twod12-pickbar"), "Heckle's question, still open"); const sel = () => canvas.tokens.controlled.map(k => k.name), was = sel(), aim = () => [...game.user.targets].map(k => k.name).sort(), aimed = aim();
        await t.mapClick("Aveline"); await soon(t, "the question closes", () => !t.$(".twod12-pickbar"), "", 1000);
        await t.sleep(500); t.equal("the same token is selected", sel(), was); t.equal("the same are targeted", aim(), aimed);
        const card = await t.until(() => [...game.messages].map(m => m.getFlag("twod12", "cc")).filter(x => x?.name === "Great Sweep" && x.rows?.length === 3).at(-1), { what: "Great Sweep's card", timeout: 8000 });
        t.equal("only the roll against her is Doomed", card.rows.map(r => [plain(r.name), /doom/i.test(r.state ?? "")]), [["Tobin", false], ["Aveline", true], ["Durgan", false]]);
      } },
      { claim: "n987-heckle-pick#3", text: "0 AP and an Action that costs 1: a small window, \"Use it anyway\" at the left, Cancel at the right; Cancel uses nothing", async run(t) {
        await dismiss(t); await t.untarget(); await t.turnOf("Durgan"); await dismiss(t); await t.put("Durgan", "Lingering", { value: 1 }); await t.setAP("Durgan", 0); await t.select("Durgan");
        await t.use("Durgan", "Shake Off", { wait: 100 }); const w = await t.window("pw-ask", { timeout: 4000 }), go = t.need(t.$("[data-confirm]", w.element), "its confirm button"), no = t.need(t.$("[data-cancel]", w.element), "its Cancel");
        t.check("it says that he has 0 AP and the Action costs 1", /has 0 AP/.test(t.text(w.element)) && /costs 1/.test(t.text(w.element)), t.text(w.element)); t.equal("its buttons", [t.text(go), t.text(no)], ["Use it anyway", "Cancel"]); t.check("it is a warning", w.element.classList.contains("pw-warn"), w.element.className);
        await t.click(no); await soon(t, "Cancel closes it", () => !t.windowOf("pw-ask")); await t.sleep(200); t.check("and nothing was used", !t.who("Durgan").combatant.getFlag("twod12", "acted") && [...t.who("Durgan").actor.effects].some(e => /Lingering/.test(e.name)), [...t.who("Durgan").actor.effects].map(e => e.name));
      } },
      { claim: "n987-heckle-pick#3", after: "n987-heckle-pick#3", text: "on the screen that window is small, its left button red, in both looks", async run(t) {
        await t.setAP("Durgan", 0); await t.select("Durgan"); await t.use("Durgan", "Shake Off", { wait: 100 }); const w = await t.window("pw-ask", { timeout: 4000 }), go = t.$("[data-confirm]", w.element), no = t.$("[data-cancel]", w.element);
        for (const look of LOOKS) {
          await t.look(look); const b = t.box(w.element), a = t.box(go), c = t.box(no);
          t.check(`${look}: the window is small`, b.width >= 280 && b.width <= 400 && b.height < 260, round(b)); t.check(`${look}: it is on the screen`, t.inView(w.element), round(b)); t.check(`${look}: "Use it anyway" stands left of Cancel`, a.right < c.left && Math.abs(a.y - c.y) < 4, { go: round(a), cancel: round(c) });
          const [r, g, bl] = t.rgba(t.css(go, "backgroundColor")); t.check(`${look}: it is red`, r - Math.max(g, bl) >= 60, t.css(go, "backgroundColor")); t.readable(`${look}: its words`, go);
        }
        await t.click(no);
      } },
      { claim: "n987-heckle-pick#4", text: "the encounter ends: after Foundry's question, a small window with the Momentum and three rows, nothing over it; one click answers", async run(t) {
        await dismiss(t); await t.select("Aveline"); const w = await endFight(t); await t.sleep(300); const opts = t.$$(".pa-opt", w.element), now = game.settings.get("twod12", "momentum");
        t.equal("three rows", opts.map(o => t.text(t.$(".pa-t", o))), ["Overcome", "Retreat", "Neither"]); t.check("the Momentum: 1 of 4", /1 \/ 4/.test(t.text(t.$(".pw-mombar", w.element))) && t.$$(".pw-mpip.on", w.element).length === 1, t.text(w.element));
        t.check("it is on the screen", t.inView(w.element), round(t.box(w.element))); for (const o of opts) t.check(`nothing covers ${t.text(t.$(".pa-t", o))}`, !t.covered(o), () => t.covered(o));
        await t.click(opts[2]); await soon(t, "one click closes it", () => !t.windowOf("pw-ask")); await t.sleep(300); t.equal("Neither leaves the Momentum as it was", game.settings.get("twod12", "momentum"), now);
      } }
    ]
  },

  "n990-order-glance": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab"); await t.setting("stackPos", {});   // the Reactions window in its own place, not where Lucas once dragged it
      for (const [n, c, r, name] of [[AVE, 7, 9, "Aveline"], [DUR, 9, 9, "Durgan"], [SYL, 6, 11, "Sylwen"], [ORC, 10, 9, "Orc"], [OGRE, 14, 10, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre", "Sylwen"] }); await dismiss(t); await t.select("Aveline"); await t.sleep(300);
    },
    parts: [
      { claim: "n990-order-glance#1", text: "Next, six times: who acts and its AP, then the next turns as pictures, each with its creature's AP, and the next Round's mark before its first creature", timeout: 60000, async run(t) {
        const C = await t.system("combat"), G = () => t.$("#twod12-hud .h3-glance"), name = id => plain(t.fight.combatants.get(id)?.name);
        const read = () => ({ now: plain(t.text(t.$(".gl-name", G()))), ap: t.$$(".gl-now .hm-ap i.on", G()).length, round: Number(t.text(t.$(".gl-round b", G()))), next: t.$$(".gl-r2 > .gl-p, .gl-r2 > .gl-rm", G()).map(e => (e.classList.contains("gl-rm") ? `Round ${t.text(t.$("b", e))}` : `${name(e.dataset.id)} ${t.text(t.$(".gl-ap", e))}`)) });
        const want = () => { const f = t.fight, one = c => `${plain(c.name)} ${C.getAP(c)}`; return { now: plain(f.combatant.name), ap: C.getAP(f.combatant), round: f.round, next: [...f.turns.slice(f.turn + 1).map(one), `Round ${f.round + 1}`, ...f.turns.slice(0, f.turn).map(one)] }; };
        await t.setAP("Ogre", 2);
        for (let i = 0; i <= 6; i++) {
          if (i) { const was = t.fight.combatant.id; await t.click(await hudBtn(t, ".gl-next", "Next over it")); await t.until(() => t.fight.combatant.id !== was, { what: "the next turn" }); await t.sleep(400); await dismiss(t); }
          await t.until(() => JSON.stringify(read()) === JSON.stringify(want()), { soft: true, timeout: 2500 }); t.equal(`after ${i} presses`, read(), want());
        }
        t.equal("six turns later", t.fight.round, 2);
        t.check("each picture is there", t.$$(".gl-p img", G()).length >= 5 && t.$$(".gl-p", G()).every(p => t.$$("img", p).some(i => i.src && !i.src.startsWith("data:"))), t.$$(".gl-p", G()).length);
      } },
      { claim: "n990-order-glance#1", text: "it stands on the HUD over the right pane, and the Round's mark is a gold line, in both looks", async run(t) {
        await t.select("Aveline"); const g = await hudBtn(t, ".h3-glance", "glance at the order");
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(300); const G = t.$("#twod12-hud .h3-glance") ?? g, b = t.box(G), top = t.box("#twod12-hud .h3-wrap").top, side = t.box("#twod12-hud .h3-side"), rm = t.need(t.$(".gl-rm", G), "the next Round's mark"), pic = t.box(t.$(".gl-r2 .gl-p", G));
          t.check(`${look}: it stands on the HUD`, t.inView(G) && Math.abs(b.bottom - top) <= 4, { glance: round(b), hud: top }); t.check(`${look}: over the right pane`, side.left >= b.left - 2 && side.right <= b.right + 2 && side.width >= b.width * 0.85, { glance: round(b), pane: round(side) });
          const c = t.rgba(t.css(rm, "borderLeftColor")); t.check(`${look}: the mark is a gold line`, parseFloat(t.css(rm, "borderLeftWidth")) >= 1.5 && c[0] > c[1] && c[1] > c[2] && c[0] - c[2] >= 50 && c[3] > 0.9, [t.css(rm, "borderLeftColor"), t.css(rm, "borderLeftWidth")]);
          t.check(`${look}: as tall as most of a picture`, t.box(rm).height >= pic.height * 0.6 && pic.height >= 18, { mark: t.box(rm).height, picture: pic.height }); t.near(`${look}: on the pictures' line`, t.box(rm).y, pic.y, 3);
        }
      } },
      { claim: "n990-order-glance#1", text: "in Classic it can be read: contrast, no name cut, the acting creature first and marked, the pictures apart", async run(t) {
        await t.turnOf("Aveline"); await dismiss(t); await t.select("Aveline"); await t.look("classic"); await t.sleep(300); const G = await hudBtn(t, ".h3-glance", "glance at the order");
        t.readable("the acting creature's name", t.$(".gl-name", G)); t.readable("the Round", t.$(".gl-round b", G)); t.readable("the next Round's number", t.$(".gl-rm b", G)); t.readable("the word Next", t.$(".gl-next", G)); t.equal("no text is cut", cutLetters(t, G), []);
        const ps = t.$$(".gl-r2 > .gl-p, .gl-r2 > .gl-rm", G).map(e => t.box(e)); t.check("the pictures and the mark stand in a row, apart", ps.length === 5 && ps.every((p, i) => !i || p.left >= ps[i - 1].right - 1), ps.map(round));
        const act = t.box(t.$(".gl-r1 .gl-p", G)); t.check("the acting creature's stands above them", act.bottom <= ps[0].top + 2 && act.left <= ps[0].left + 40, { act: round(act), first: round(ps[0]) });
      } },
      { claim: "n990-order-glance#2", text: "AP spent: the number on the screen changes in under half a second, for who acts and out of turn", async run(t) {
        await t.look("modern"); await t.turnOf("Aveline"); await dismiss(t); await t.select("Aveline"); await t.target("Orc"); const G = () => t.$("#twod12-hud .h3-glance"), pips = () => t.$$(".gl-now .hm-ap i.on", G()).length, num = () => Number(t.text(t.$(`.gl-p[data-id="${t.who("Sylwen").combatant.id}"] .gl-ap`, G())));
        const had = t.ap("Aveline"); await t.use("Aveline", "Basic Attack", { tier: 1 }); await soon(t, "an Action of hers that costs 1 AP: one pip less", () => t.ap("Aveline") === had - 1 && pips() === had - 1, () => ({ ap: t.ap("Aveline"), pips: pips(), had })); await dismiss(t);
        for (const [who, read, label] of [["Aveline", pips, "who acts"], ["Sylwen", num, "a creature out of turn"]]) {
          const n = t.ap(who) - 1, told = t.hooks("updateCombatant", a => a[0]?.id); t.need(n >= 0, `AP left for ${who}`); const p = t.setAP(who, n), log = await t.sample(() => read() === n, 2500), hit = log.find(x => x.value), said = told.find(h => h.args === t.who(who).combatant.id)?.at; await p;
          t.check(`${label}: the new number is there in under 500 ms of the server's answer`, hit && said && hit.at - said < 500, hit && said ? `${Math.round(hit.at - said)} ms` : `not in 2.5 s (it reads ${read()}, expected ${n})`);
        }
      } },
      { claim: "n990-order-glance#3", text: "the mouse over a picture lights its token; a click selects that token alone and brings the map to it, as its row in the Order tab does", async run(t) {
        await t.select("Aveline"); await pane(t, "init"); const orc = t.who("Orc"), id = orc.combatant.id;
        for (const [label, q] of [["the picture", `.h3-glance .gl-p[data-id="${id}"]`], ["its row in the Order tab", `.h3-p-init .it-row[data-id="${id}"]`]]) {
          await t.select("Aveline"); canvas.pan({ x: 600, y: 600 }); await t.sleep(100); const el = await hudBtn(t, q, label);
          await t.hover(el); await t.sleep(80); t.check(`${label}: the mouse over it lights the token`, orc.token.hover === true && orc.token.border?.visible !== false, { hover: orc.token.hover, border: orc.token.border?.visible });
          await t.unhover(); await t.sleep(80); t.check(`${label}: off it, no light`, !orc.token.hover, orc.token.hover);
          await t.click(await hudBtn(t, q, label)); t.equal(`${label}: a click selects that token alone`, canvas.tokens.controlled.map(k => k.name), [orc.name]);
          await soon(t, `${label}: and the map moves to it`, () => Math.hypot(canvas.stage.pivot.x - orc.center.x, canvas.stage.pivot.y - orc.center.y) < 3, () => ({ map: { x: canvas.stage.pivot.x, y: canvas.stage.pivot.y }, token: orc.center }));
        }
      } },
      { claim: "n990-order-glance#4", text: "a Reaction waits and the Turn dock shows: nothing covers the glance, with the sidebar folded and with the chat open", timeout: 45000, async run(t) {
        await dismiss(t); await t.turnOf("Orc"); await dismiss(t); await t.select("Durgan"); await t.hit("Orc", "Durgan", 6);
        const stack = await t.until(() => { const s = t.$("#twod12-stack"); return s && !s.hidden && t.$(".st-row", s) ? s : null; }, { what: "the Reactions window (Stone Blood)", timeout: 5000 }); t.check("Stone Blood waits there", /Stone Blood/.test(t.text(stack)), t.text(stack));
        for (const tab of [null, "chat"]) {
          await sidebar(t, tab); await t.sleep(1300); const G = await hudBtn(t, ".h3-glance", "glance at the order"), g = t.box(G), where = tab ? "the chat open" : "the sidebar folded";
          const over = []; for (const dy of [0.15, 0.5, 0.85]) for (const dx of [0.04, 0.35, 0.65, 0.96]) { const c = t.covered(G, dx, dy); if (c) over.push(`${dx}, ${dy}: ${c.id || c.className || c}`); }
          t.equal(`${where}: the mouse reaches all of it`, over, []);
          const others = ["#twod12-dock", "#twod12-stack", "#twod12-carousel", "#notifications > *", "#chat-notifications .message", "#sidebar"].flatMap(q => t.$$(q)).filter(e => t.visible(e));
          t.check(`${where}: the Turn dock and the Reactions window are on the screen`, ["twod12-dock", "twod12-stack"].every(i => others.some(e => e.id === i)), others.map(e => e.id || e.className)); t.equal(`${where}: nothing of them crosses it`, others.filter(e => overlap(t.box(e), g)).map(e => [e.id || e.className, round(t.box(e))]), []);
        }
        await dismiss(t);
      } }
    ]
  },

  "n993-reaction-offer": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab"); await t.spawn(DUR, { col: 9, row: 9, name: "Durgan" }); await t.spawn(ORC, { col: 10, row: 9, name: "Orc A" }); await t.spawn(ORC, { col: 10, row: 10, name: "Orc B" });
      await t.combat(null, { order: ["Orc A", "Durgan", "Orc B"] }); await dismiss(t); await t.turnOf("Orc A"); await dismiss(t); await rebuke(t);
    },
    parts: [
      { claim: "n993-reaction-offer#1", text: "Rebuke's line says Always; a click on the word opens the panel right over the line, whole and in front, in both looks; a right-click opens the card", async run(t) {
        const { line, word } = await rebuke(t); t.equal("the line's word", word(), "Always");
        for (const look of LOOKS) {
          await t.look(look); await t.key("Escape"); await t.sleep(450); await rebuke(t); const p = await openOffer(t), b = t.box(p), l = t.box(line());
          t.check(`${look}: it asks about Rebuke`, /Rebuke/.test(t.text(p)) && /When is it offered\?/.test(t.text(p)), t.text(p)); t.check(`${look}: it stands right over the line`, l.top - b.bottom >= 0 && l.top - b.bottom <= 10, { panel: round(b), line: round(l) });
          t.check(`${look}: from the line's left edge`, Math.abs(b.left - l.left) <= 8 || Math.abs(b.right - innerWidth + 8) <= 2, { panel: round(b), line: round(l) }); t.check(`${look}: whole on the screen`, t.inView(p), round(b)); t.check(`${look}: in front`, !t.covered(p, 0.5, 0.1) && !t.covered(p, 0.5, 0.9), () => [t.covered(p, 0.5, 0.1), t.covered(p, 0.5, 0.9)]);
        }
        await t.key("Escape"); await t.sleep(450); await t.look("modern"); await rebuke(t); await t.rightClick(line()); const card = await t.until(() => t.$(".twod12-hudcard"), { soft: true });
        t.check("a right-click on the line opens the card, on the screen", card && t.inView(card) && t.text(card).length > 40, card ? [round(t.box(card)), t.text(card)] : "no card"); await t.key("Escape");
      } },
      { claim: "n993-reaction-offer#1", text: "in Classic the panel has the HUD's font, bronze frame and readable words", async run(t) {
        await t.look("classic"); await rebuke(t); const p = await openOffer(t), hud = t.$("#twod12-hud .hud-main");
        t.equal("the HUD's font", t.css(p, "fontFamily"), t.css(hud, "fontFamily")); t.check("a bronze frame, as the HUD's", /rim-hud/.test(t.css(p, "borderImageSource")), t.css(p, "borderImageSource"));
        for (const e of [...t.$$("button.ac-b", p), t.$(".ac-sum", p)]) t.readable(t.text(e), e); t.equal("no text is cut", t.cutText(p), []); await t.key("Escape");
      } },
      { claim: "n993-reaction-offer#2", text: "Never: the panel stays open; an orc dragged one square offers no Rebuke, and the line says Never", async run(t) {
        await t.look("modern"); await t.sleep(450); await rebuke(t); const p = await openOffer(t); await t.click(offerBtn(t, "never")); await t.sleep(600);
        t.check("the panel stays open", p.isConnected && offerBtn(t, "never").getAttribute("aria-pressed") === "true", t.$(".twod12-ac") ? t.text(".twod12-ac") : "it closed");
        const d = await t.drag("Orc A", [0, -1]); t.check("the orc moved", d.moved, d); await t.sleep(1000); t.equal("no Rebuke is offered", rebukes(), 0);
        t.equal("the line says Never", (await rebuke(t)).word(), "Never");
      } },
      { claim: "n993-reaction-offer#3", text: "Only against: both orcs wear the panel's numbers; a real click on one picks it, its ring alone stands out, no token is selected", async run(t) {
        const A = t.who("Orc A"), O = t.who("Orc B"), M = await t.system("mapmark"); await A.doc.update({ x: 1000, y: 900 }, { twod12Move: "forced", animate: false }); await t.sleep(500);
        canvas.pan({ x: 1100, y: 1050, scale: 1 }); await rebuke(t); await openOffer(t); await t.click(offerBtn(t, "only")); await t.sleep(200);
        const pics = () => t.$$('.twod12-ac [data-f="origin"]').map(b => ({ id: b.dataset.v, n: t.text(t.$(".n", b)), on: b.getAttribute("aria-pressed") === "true" })), nOf = h => pics().find(x => x.id === h.id)?.n;
        t.equal("both orcs are in the panel", pics().length, 2); t.equal("the tokens wear its numbers", [pinOn(t, A), pinOn(t, O)], [nOf(A), nOf(O)]); t.check("each its own", nOf(A) && nOf(O) && nOf(A) !== nOf(O), pics());
        const was = canvas.tokens.controlled.map(k => k.name); await t.mapClick("Orc B"); await t.sleep(400);
        t.check("the click picks that orc, not the other", pics().find(x => x.id === O.id)?.on === true && pics().find(x => x.id === A.id)?.on === false, pics()); t.equal("no token is selected by it", canvas.tokens.controlled.map(k => k.name), was);
        await t.mapMove(3, 3); const w = h => Math.max(0, ...ringsOn(t, h).filter(s => s.color === M.GOLD_HI && s.r < 66).map(s => s.width)), g = h => Math.max(0, ...ringsOn(t, h).filter(s => s.color === M.GOLD && s.r < 66).map(s => s.width));
        t.check("its ring is the brighter gold and wider than the other's", w(O) > g(A) && g(A) > 0 && w(A) === 0, { picked: [w(O), g(O)], other: [w(A), g(A)] });
      } },
      { claim: "n993-reaction-offer#4", after: "n993-reaction-offer#3", text: "a click on the empty map closes the panel; each orc dragged in its turn: Rebuke is offered for the picked one only", timeout: 45000, async run(t) {
        if (!t.$(".twod12-ac")) t.need(null, "the panel, still open"); await t.mapClick(5, 5); await soon(t, "the panel closes", () => !t.$(".twod12-ac"));
        t.equal("the line says who was picked", (await rebuke(t)).word(), "Only 1 picked");
        await t.turnOf("Orc A"); await dismiss(t); await t.drag("Orc A", [0, -1]); await t.sleep(1000); t.equal("the other orc moves: no Rebuke", rebukes(), 0);
        await t.turnOf("Orc B"); await dismiss(t); await t.drag("Orc B", [0, 1]); await soon(t, "the picked orc moves: Rebuke is offered", () => rebukes() === 1, () => liveRx().map(x => x.rows.map(r => r.itemName)));
        await soon(t, "and the Reactions window shows it", () => t.visible("#twod12-stack") && /Rebuke/.test(t.text("#twod12-stack")), () => t.text("#twod12-stack")); await dismiss(t);
      } },
      { claim: "n993-reaction-offer#flow", text: "the fight ends: Rebuke's line says Always again", async run(t) {
        const { line, word } = await rebuke(t); if (word() === "Always") { await openOffer(t); await t.click(offerBtn(t, "only")); await t.click(t.need(t.$('.twod12-ac [data-f="origin"]'), "an orc in the panel")); await t.sleep(400); await t.key("Escape"); }
        t.check("before it, the line names a pick", /picked/.test((await rebuke(t)).word()), word()); await dismiss(t);
        const w = await endFight(t); await t.click(t.$$(".pa-opt", w.element).at(-1)); await t.select("Durgan"); await rebuke(t); await soon(t, "Always again", () => word() === "Always", () => (line() ? word() : "no line"));
      } }
    ]
  },

  "n1031-fall-place": {
    async setup(t) {
      await sidebar(t, "combat"); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[AVE, 6, 8, "Aveline"], [DUR, 9, 9, "Durgan"], [ORC, 10, 9, "Orc"], [OGRE, 14, 10, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre"] }); await dismiss(t); await t.select("Aveline"); await t.sleep(300);
    },
    parts: [
      { claim: "n1031-fall-place#1", text: "Durgan falls in the orc's turn and collapses: he moves to just before the orc, and it is still the orc's turn, in the HUD and in the Combat tab", async run(t) {
        const dur = t.who("Durgan"); t.equal("before it", order(t), ["Aveline", "Orc", "Durgan", "Ogre"]);
        await t.turnOf("Orc"); await dismiss(t); await t.health(dur, { vigor: dur.actor.system.pool - 1 }); const hit = await t.damage(dur, { vigor: 3, from: "Orc" }), down = await t.window("pw-down", { timeout: 8000 });
        await t.click(t.need(t.$('[data-k="collapse"]', down.element), "Collapse in the Down window")); await t.until(() => dur.actor.statuses.has("unconscious"), { what: "Durgan Unconscious" }); await hit.over; await t.sleep(700);
        t.equal("the turns' order", order(t), ["Aveline", "Durgan", "Orc", "Ogre"]); t.equal("still the orc's turn", t.fight.combatant.name, "Orc");
        const byTop = l => [...l].map((e, i) => [t.box(e).top, i, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]), name = id => t.fight.combatants.get(id)?.name;
        await pane(t, "init"); const hud = byTop(t.$$("#twod12-hud .h3-p-init .it-row")), tab = byTop(t.$$("#combat .twod12-ctw .ct-c"));
        t.equal("the HUD's Order tab, from who acts", hud.map(e => name(e.dataset.id)), ["Orc", "Ogre", "Aveline", "Durgan"]); t.equal("who acts there", hud.filter(e => e.classList.contains("act")).map(e => name(e.dataset.id)), ["Orc"]);
        t.need(tab.length, "the Combat tab's rows"); t.equal("the Combat tab", tab.map(e => name(e.dataset.combatantId)), ["Aveline", "Durgan", "Orc", "Ogre"]); t.equal("who acts there", tab.filter(e => e.classList.contains("it-big")).map(e => name(e.dataset.combatantId)), ["Orc"]);
        t.equal("over the HUD: who acts, then the pictures", [t.text("#twod12-hud .gl-name"), ...t.$$("#twod12-hud .gl-r2 > .gl-p").map(e => name(e.dataset.id))], ["Orc", "Ogre", "Aveline", "Durgan"]);
      } },
      { claim: "n1031-fall-place#2", after: "n1031-fall-place#1", text: "Durgan's turn passes: his Check is rolled, the next creature can act within 1.5 s, and nobody's turn is skipped or played twice", timeout: 60000, async run(t) {
        const press = async () => { const was = `${t.fight.round}:${t.fight.combatant.id}`; await t.click(await hudBtn(t, '.h3-p-init [data-tc="next"]', "Next in the Order tab")); await t.until(() => `${t.fight.round}:${t.fight.combatant.id}` !== was, { what: "the next turn", timeout: 8000 }); };
        const settled = async () => { await t.sleep(700); await dismiss(t); }, begun = turnsBegun(t); await pane(t, "init");
        while (t.fight.combatant.name !== "Durgan") { await press(); await settled(); }
        t.equal("his turn comes in round 2", t.fight.round, 2); const seen = t.hooks(["createChatMessage", "updateCombatant"], a => a), at = t.now(), orc = t.who("Orc"), key = `2:${orc.combatant.id}`; await t.click(await hudBtn(t, '.h3-p-init [data-tc="next"]', "Next"));
        const ready = await t.until(() => orc.combatant.getFlag("twod12", "apTurn") === key && t.now(), { soft: true, timeout: 5000 }); const said = seen.find(h => h.at > at)?.at; t.note(`${ready ? Math.round(ready - at) : "over 5000"} ms from the press on Next until the orc can act`); t.check("the orc can act within 1.5 s of the server's first answer", ready && said && ready - said < 1500, ready && said ? `${Math.round(ready - said)} ms` : "not in 5 s");
        const checks = () => t.messages(at).filter(m => /Check \(Dying, end of turn\)/.test(m.content)).length; await soon(t, "his Check is in the chat, once", () => checks() === 1, checks, 12000); await t.sleep(300);
        const first = seen.find(h => h.hook === "createChatMessage" && /Check \(Dying, end of turn\)/.test(h.args[0].content)), turn = seen.find(h => h.hook === "updateCombatant" && h.args[1].flags?.twod12?.apTurn === key);
        if (!game.dice3d) t.check("with no 3D dice to wait for, the Check comes before the orc's turn begins", first && turn && first.at <= turn.at, { check: first && Math.round(first.at - at), turn: turn && Math.round(turn.at - at) });
        const row = await t.hudRow("Orc", "Basic Attack"); t.check("the orc's Use is on", !(t.$("[data-hud=use]", row) ?? row).disabled, row.outerHTML.slice(0, 200));
        await t.select("Aveline"); await pane(t, "init"); while (!(t.fight.round === 3 && t.fight.combatant.name === "Orc")) { await settled(); await press(); } await settled();
        t.equal("each creature had one turn a round, in the order", begun, ["1 Ogre", "2 Aveline", "2 Durgan", "2 Orc", "2 Ogre", "3 Aveline", "3 Durgan", "3 Orc"]);
      } },
      { claim: "n1031-fall-place#3", after: "n1031-fall-place#1", text: "healed, he wakes up by himself, keeps the new place and has one turn in the next round, after which he has 4 AP", timeout: 45000, async run(t) {
        await t.turnOf("Orc"); await dismiss(t); const dur = t.who("Durgan"), has = k => dur.actor.statuses.has(k); t.check("before it he is Down", has("dying") && has("unconscious"), [...dur.actor.statuses]);
        await t.health(dur, { vigor: 0 }); await soon(t, "healed: no longer Unconscious, Dying or Slowed", () => !["unconscious", "dying", "slowed"].some(has), () => [...dur.actor.statuses]); if (has("prone")) await dur.actor.toggleStatusEffect("prone", { active: false }); await t.sleep(500);
        t.equal("he keeps the place before the orc", order(t), ["Aveline", "Durgan", "Orc", "Ogre"]); const begun = turnsBegun(t), r = t.fight.round, n = t.fight.turns.length; let ap = null;
        for (let i = 0; i < n; i++) { const c = await t.endTurn(); await dismiss(t); if (c.name === "Durgan") ap = t.ap("Durgan"); }
        t.equal("one round more: one turn each", begun, [`${r} Ogre`, `${r + 1} Aveline`, `${r + 1} Durgan`, `${r + 1} Orc`]); t.equal("4 AP once his turn is over", t.ap("Durgan"), 4);
        t.equal("his first turn after getting up began with 3 AP (regained while Slowed)", ap, 3);
      } },
      { claim: "n1031-fall-place#4", after: "n1031-fall-place#1", text: "Aveline swaps with Durgan before acting: they trade places, his turn starts, she keeps 3 AP, Frozen, and acts later in the same round", timeout: 45000, async run(t) {
        const dur = t.who("Durgan"); if (dur.actor.statuses.has("unconscious")) { await t.health(dur, { vigor: 0 }); await t.until(() => !dur.actor.statuses.has("unconscious"), { what: "Durgan awake" }); }
        if (t.fight.combatant.name === "Aveline") await t.endTurn(); await t.turnOf("Aveline"); await dismiss(t); await t.select("Aveline"); await pane(t, "init"); const r = t.fight.round, was = order(t), ave = t.who("Aveline");
        await t.click(await hudBtn(t, '.h3-p-init [data-tc="swap"]', "Swap")); const w = await t.window("pickwin", { timeout: 1500, soft: true });   // a window when an empty place can be taken too; else the ally's row wears the badge
        await t.click(w ? t.need(t.$$(".pa-opt", w.element).find(o => /Durgan/.test(t.text(o))), "Durgan in the window") : await hudBtn(t, `.h3-p-init .it-row.swapok[data-id="${dur.combatant.id}"]`, "Durgan's row, with the badge"));
        await soon(t, "Durgan's turn starts", () => t.fight.combatant.name === "Durgan" && t.fight.round === r, () => t.fight.combatant.name); await t.sleep(600);
        const want = was.map(x => (x === "Aveline" ? "Durgan" : x === "Durgan" ? "Aveline" : x)); t.equal("the two traded places", order(t), want); t.equal("she has 3 AP left", t.ap(ave), 3); t.check("and is Frozen", ave.combatant.getFlag("twod12", "frozen") === true);
        const c = await t.endTurn(); t.equal("her turn comes later in the same round", [c.name, t.fight.round], ["Aveline", r]); t.equal("with those 3 AP", t.ap(ave), 3);
      } }
    ]
  },

  "n998-next-compact": {
    async setup(t) {
      await sidebar(t, "combat"); await t.setting("turnOrder", "tab"); await t.setting("stackPos", {});
      for (const [n, c, r, name] of [[AVE, 9, 10], [DUR, 9, 9], [SYL, 10, 10], [ORC, 10, 9], [OGRE, 15, 11], [GOB, 17, 7, "Goblin 1"], [GOB, 18, 7, "Goblin 2"]]) await t.spawn(n, { col: c, row: r, ...(name ? { name } : {}) });
      await t.combat(null, { order: [AVE, ORC, DUR, OGRE, SYL, "Goblin 1", "Goblin 2"] }); await dismiss(t); await t.select(AVE); await t.sleep(300);
    },
    parts: [
      { claim: "n998-next-compact#1", text: "Next over the HUD, at the top of the Order tab and of the Combat tab: each ends the turn, and the order has moved within 200 ms of the server's answer; who acts has Swap only", async run(t) {
        await pane(t, "init");
        for (const [where, q] of [["over the HUD", "#twod12-hud .gl-next"], ["in the Order tab", '#twod12-hud .h3-p-init .it-head [data-tc="next"]'], ["in the Combat tab", '#combat .twod12-ctw .it-head [data-tc="next"]']]) {
          const b = await t.until(() => t.$(q), { what: `Next ${where}` }), f = t.fight, i = f.turn, next = f.turns[(i + 1) % f.turns.length].id, at = t.now(), told = t.hooks("updateCombat", a => a[0]?.combatant?.id); await t.click(b);
          const log = await t.sample(() => t.fight.combatant.id === next && t.text("#twod12-hud .gl-name") === t.fight.combatant.name && t.$("#twod12-hud .h3-p-init .it-list")?.dataset.first === next, 4000), hit = log.find(x => x.value), said = told.find(h => h.args === next)?.at;
          t.note(`Next ${where}: ${hit ? Math.round(hit.at - at) : "over 4000"} ms from the click to the screen, the server's part included`);
          t.check(`Next ${where}: the next creature is first in under 200 ms of the server's answer`, hit && said && hit.at - said < 200, hit && said ? `${Math.round(hit.at - said)} ms` : "not in 4 s"); await t.sleep(500); await dismiss(t);
        }
        const only = q => t.$$(q).map(b => b.dataset.tc); t.equal("its row in the Order tab has Swap only", only("#twod12-hud .h3-p-init .it-row.act button"), ["swap"]); t.equal("and in the Combat tab", only("#combat .it-big button"), ["swap"]);
      } },
      { claim: "n998-next-compact#2", text: "the order's right edge meets what stands at the right pane's edge, with 7 creatures in the fight, in both looks: the macro bar when it is in the HUD (it ends the HUD there), else the HUD's own edge", async run(t) {
        await t.select(AVE); for (const look of LOOKS) { await t.look(look); await t.sleep(200); const g = t.box("#twod12-hud .h3-glance"), h = t.box("#twod12-hud .hud-main"); t.check(`${look}: both are on the screen`, g.width > 100 && h.width > 300, [round(g), round(h)]); const bar = t.$("#twod12-hud.with-hot .h3-hot"), m = bar && t.visible(bar) ? t.box(bar) : null; if (m) t.near(`${look}: the macro bar ends the HUD`, m.right, h.right, 2); t.near(`${look}: the order's right edge and ${m ? "the macro bar's left" : "the HUD's right"}`, g.right, m ? m.left : h.right); }
      } },
      { claim: "n998-next-compact#2", text: "the AP numbers have the blue of a lit AP pip, and a 0 the empty pip's color, in both looks", async run(t) {
        await t.turnOf(AVE); await dismiss(t); await t.setAP(ORC, 0); await t.setAP(DUR, 2); await t.setAP(AVE, 3); await t.select(AVE); await t.sleep(500); const of = n => t.need(t.$(`#twod12-hud .gl-p[data-id="${t.who(n).combatant.id}"] .gl-ap`), `${n}'s number`);
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(200); const on = t.need(t.$("#twod12-hud .hm-ap i.on"), "a lit AP pip"), off = t.need(t.$$("#twod12-hud .hm-ap i").find(i => !i.className), "an empty AP pip"), prop = look === "classic" ? "backgroundImage" : "backgroundColor";
          t.check(`${look}: the pip has a ${prop === "backgroundImage" ? "picture" : "color"} to compare with`, look === "classic" ? /url/.test(t.css(on, prop)) : t.rgba(t.css(on, prop))[2] > t.rgba(t.css(on, prop))[0] + 40, t.css(on, prop));
          t.equal(`${look}: 2 AP, the lit pip's`, t.css(of(DUR), prop, "::before"), t.css(on, prop)); t.equal(`${look}: 0 AP, the empty pip's`, t.css(of(ORC), prop, "::before"), t.css(off, prop));
        }
      } },
      { claim: "n998-next-compact#3", text: "each button at the top of the Combat tab says what it does under the mouse", async run(t) {
        await sidebar(t, "combat"); const bs = t.$$("#combat .twod12-ctw .it-head button"); t.equal("its buttons", bs.map(b => b.dataset.tc), ["prevround", "prev", "next", "nextround", "reset", "end"]);
        for (const b of bs) t.check(`${b.dataset.tc} has its words`, /^[A-Z][a-z]+( [a-z]+)+$/.test(b.dataset.tooltip ?? "") && b.getAttribute("aria-label") === b.dataset.tooltip, b.dataset.tooltip);
      } },
      { claim: "n998-next-compact#3", text: "Foundry shows those words when the mouse rests on the button", async run(t) {
        await sidebar(t, "combat"); t.need(game.tooltip, "Foundry's tooltip"); t.need(t.$("#combat .twod12-ctw .it-head button"), "the buttons at the top of the Combat tab");
        for (const b of t.$$("#combat .twod12-ctw .it-head button").filter(x => !x.disabled)) { await t.hover(b); const tip = () => t.text(game.tooltip.tooltip ?? t.$("#tooltip")); await soon(t, `over ${b.dataset.tc}: "${b.dataset.tooltip}"`, () => game.tooltip.element === b && tip().includes(b.dataset.tooltip), tip, 1800); await t.unhover(); await t.sleep(80); }
      } },
      { claim: "n998-next-compact#3", text: "each button's icon stands in its middle, in both looks", async run(t) {
        await sidebar(t, "combat"); t.need(t.$("#combat .twod12-ctw .it-head button"), "the buttons at the top of the Combat tab");
        for (const look of LOOKS) { await t.look(look); for (const b of t.$$("#combat .twod12-ctw .it-head button")) { const i = t.box(t.need(t.$("i", b), `the icon of ${b.dataset.tc}`)), r = t.box(b), alone = b.classList.contains("ic"); t.check(`${look}: ${b.dataset.tc}`, i.width > 0 && Math.abs(i.y - r.y) <= 1.5 && (!alone || Math.abs(i.x - r.x) <= 1.5), { icon: [i.x, i.y], button: [r.x, r.y] }); } }
      } },
      { claim: "n998-next-compact#4", fresh: true, text: "Aveline has Judged the orc, who hits Durgan and Sylwen: one short block with Skip the rest and Cancel at its top; her Situational tab has no sentence about the Trigger", timeout: 45000, async run(t) {
        await t.turnOf(AVE); await t.target(ORC); await t.use(AVE, "Judge"); if (t.$(".application.rolldlg")) await rollOnly(t, 0); await t.until(() => t.who(AVE).actor.getFlag("twod12", "quarry")?.uuid === t.who(ORC).doc.uuid, { what: "the orc Judged by Aveline" });
        await t.turnOf(ORC); await dismiss(t); t.shared.hit = await t.hit(ORC, [DUR, SYL], 12, { title: "Cleaving Arc" });
        const st = await t.until(() => { const s = t.$("#twod12-stack"); return s && !s.hidden && t.$(".st-row", s) ? s : null; }, { what: "the Reactions window", timeout: 5000 }); await t.sleep(400); const ms = t.$$(".st-moment", st), head = t.$(".st-head", ms[0]);
        t.equal("one block", ms.length, 1); t.check("for both creatures hit", [/Shield of Faith/, /Durgan/, /Sylwen/].every(x => x.test(t.text(ms[0]))), t.text(ms[0])); t.equal("its top's buttons", t.$$("button", head).map(t.text), ["Skip the rest", "Cancel"]);
        t.check("nothing under its rows", ms[0].lastElementChild.classList.contains("st-row"), ms[0].lastElementChild.className); t.check("no sentence about a Trigger in it", !/would damage|Trigger|Interrupt:/.test(t.text(ms[0])), t.text(ms[0]));
        await t.select(AVE); const urg = await hudBtn(t, ".h3-sit-urg", "Situational tab"); await soon(t, "Aveline's Situational tab shows the Reaction", () => t.$("#twod12-hud .h3-side").dataset.rtab === "sit" && /Shield of Faith/.test(t.text("#twod12-hud .h3-sit-urg")), () => t.text(urg));
        const said = plain(String(liveRx()[0]?.rows.find(r => r.itemName === "Shield of Faith")?.trigger ?? "").replace(/<[^>]+>/g, "")).trim(); t.check("without the sentence of its Trigger", said.length > 10 && !t.text("#twod12-hud .h3-sit-urg").includes(said.slice(0, 25)), { said, shown: t.text("#twod12-hud .h3-sit-urg") });
      } },
      { claim: "n998-next-compact#4", after: "n998-next-compact#4", text: "on the screen that window is as tall as its lines, on the screen, no text cut", async run(t) {
        const st = t.need(t.$("#twod12-stack .st-moment")?.closest("#twod12-stack"), "the Reactions window, still open");
        for (const look of LOOKS) { await t.look(look); await t.sleep(200); const h = t.box(st).height, sum = [...t.$$(".st-head", st), ...t.$$(".st-row", st)].reduce((a, e) => a + t.box(e).height, 0); t.check(`${look}: as tall as its lines`, sum > 30 && h <= sum + 14, { window: h, lines: sum }); t.check(`${look}: on the screen`, t.inView(st), round(t.box(st))); t.equal(`${look}: no text cut`, t.cutText(st), []); }
      } },
      { claim: "n998-next-compact#5", after: "n998-next-compact#4", text: "the Reactions window moves with a drag by its title and stays there; its Cancel then works: the hit lands", async run(t) {
        const st = t.need(t.$("#twod12-stack .st-moment")?.closest("#twod12-stack"), "the Reactions window, still open"), ttl = t.need(t.$(".st-ttl", st), "its title"), a = t.box(st), b = t.box(ttl), to = { x: b.x - 200, y: b.y - 150 }; t.need(a.left > 210 && a.top > 160, `room to drag it (it is at ${Math.round(a.left)}, ${Math.round(a.top)})`);
        const ev = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, clientX: x, clientY: y }));
        ev(ttl, "pointerdown", b.x, b.y); for (let i = 1; i <= 3; i++) { ev(document.body, "pointermove", b.x - (200 * i) / 3, b.y - 50 * i); await t.frames(1); } const mid = t.box(st); ev(document.body, "pointerup", to.x, to.y); await t.sleep(300); ev(document.body, "pointermove", 5, 5); await t.frames(2); const end = t.box(st);
        t.check("it went 200 left and 150 up", Math.abs(mid.left - a.left + 200) <= 3 && Math.abs(mid.top - a.top + 150) <= 3, { from: round(a), to: round(mid) }); t.check("and stays there", Math.abs(end.left - mid.left) <= 2 && Math.abs(end.top - mid.top) <= 2, round(end)); t.check("on the screen", t.inView(st), round(end)); t.check("as tall as before: its box ends with its lines", a.height > 30 && Math.abs(end.height - a.height) <= 2, { before: a.height, after: end.height });
        const id = t.$(".st-moment", st).dataset.stId, lost = () => [DUR, SYL].map(n => t.who(n).actor.system.totalDamage), was = lost(); await t.click(t.need(t.$$(".st-head button", st).find(x => t.text(x) === "Cancel"), "Cancel in its title bar"));
        await soon(t, "Cancel works: that block is gone", () => !t.$(`#twod12-stack .st-moment[data-st-id="${id}"]:not(.ended)`), () => t.text("#twod12-stack"), 5000); await soon(t, "and the hit lands on both", () => lost().every((n, i) => n === was[i] + 12), lost, 5000);
      } },
      { claim: "n998-next-compact#1", kind: "look", text: "Classic, in a fight: the Down window, the panel \"When is it offered?\", the order over the HUD with its AP numbers and Next, the Order tab, the Combat tab", question: "No visual Classic: a janela Down, o painel \"When is it offered?\", a ordem dos turnos sobre a HUD e a aba Combat combinam entre si e são fáceis de ler?", async run(t) {
        await t.look("classic"); await sidebar(t, "combat"); await t.setAP(ORC, 2); await t.setAP(OGRE, 0); const syl = t.who(SYL); await t.health(syl, { vigor: syl.actor.system.pool - 1 }); await downOpen(t, SYL);
        const w = t.windowOf("pw-down"); w.setPosition({ left: Math.max(470, Math.round(innerWidth / 2) - 255), top: 80 }); await t.select(DUR); await pane(t, "init"); await openOffer(t); await t.sleep(200); t.check("all of it is up", t.windowOf("pw-down") && t.$(".twod12-ac") && t.$("#twod12-hud .h3-glance") && t.$("#combat .twod12-ctw .it-head"));
      } }
    ]
  },

  "n956-token-size": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[RAG, 11, 8, "Ragde"], [TIR, 11, 10, "Tirza"], [DURN, 7, 7, "Durnik"], [OGRE, 8, 8, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.who("Ogre").doc.update({ "ring.enabled": false, "texture.scaleX": 2, "texture.scaleY": 2 });
      await t.combat(null, { order: ["Ragde", "Ogre", "Tirza", "Durnik"] }); await dismiss(t); await t.select("Ragde"); await t.target("Ogre"); await t.sleep(600);
    },
    parts: [
      { claim: "n956-token-size#1", text: "in the Order tab, the portrait and the target's card each picture is drawn at its token's size: 1.5 times its frame with a ring, 2 for the ogre", async run(t) {
        for (const n of ["Ragde", "Tirza", "Durnik"]) { const r = t.who(n).doc.ring; t.check(`${n}'s token has a Dynamic Ring, its subject at scale 1`, r?.enabled && r.subject?.texture && r.subject.scale === 1, r); }
        await pane(t, "init"); for (const [n, k] of [["Ragde", 1.5], ["Tirza", 1.5], ["Durnik", 1.5], ["Ogre", 2]]) t.equal(`${n} in the Order tab`, [...new Set(picSizes(t, n, "#twod12-hud .h3-p-init"))], [k]);
        t.equal("Ragde's portrait", [...new Set(picSizes(t, "Ragde", "#twod12-hud .hb-por"))], [1.5]); t.equal("the ogre in the target's card", [...new Set(picSizes(t, "Ogre", "#twod12-hud .tg-card"))], [2]);
      } },
      { claim: "n956-token-size#1", text: "on the screen each picture has that size, fades in a circle a little past its frame, and nothing cuts it square", async run(t) {
        const seen = async (label, q) => { const l = t.$$(q).filter(e => t.visible(e)); t.check(`${label}: there are pictures`, l.length > 0); for (const e of l) { const k = Number(e.style.getPropertyValue("--tk")), m = matrix(t.css(e, "transform")), f = t.box(e.closest(".tkf") ?? e.parentElement), b = t.box(e), who = `${label}, ${e.src.split("/").at(-1).split("#")[0]}`;
          t.check(`${who}: drawn ${k} times its box`, m && Math.abs(m[0] - k) < 0.02, t.css(e, "transform")); t.check(`${who}: bigger than its frame, round it`, b.width > f.width && b.width <= f.width * k + 6 && Math.abs(b.x - f.x) <= 2 && Math.abs(b.y - f.y) <= 2, { picture: round(b), frame: round(f) }); t.check(`${who}: it fades in a circle`, /radial-gradient/.test(t.css(e, "maskImage") || t.css(e, "webkitMaskImage")), t.css(e, "maskImage"));
          const cut = []; for (let p = e.parentElement; p && !p.matches(".it-row, .hb-bar-wrap, .tg-card, .it-list"); p = p.parentElement) if (/hidden|clip|auto|scroll/.test(t.css(p, "overflowX")) && t.box(p).width < f.width * 1.25) cut.push(p.className); t.equal(`${who}: nothing cuts it`, cut, []); } };
        await pane(t, "init"); await seen("the Order tab", "#twod12-hud .h3-p-init .it-por img.tkp"); await seen("the portrait", "#twod12-hud .hb-por img.tkp"); await pane(t, "tgt"); await seen("the target", "#twod12-hud .tg-card img.tkp");
      } },
      { claim: "n956-token-size#2", text: "Ragde's Subject Scale at 1.3: his pictures in the HUD grow by it, the others' stay", async run(t) {
        await t.select("Ragde"); await pane(t, "init"); const rag = t.who("Ragde"); t.shared.width = t.box("#twod12-hud .hb-por img.tkp").width;
        await rag.doc.update({ "ring.subject.scale": 1.3 }); await soon(t, "his portrait asks for 1.95", () => picSizes(t, "Ragde", "#twod12-hud .hb-por").join() === "1.95", () => picSizes(t, "Ragde", "#twod12-hud .hb-por"));
        t.equal("so do the Order tab and the order over the HUD", [...new Set([...picSizes(t, "Ragde", "#twod12-hud .h3-p-init"), ...picSizes(t, "Ragde", "#twod12-hud .h3-glance")])], [1.95]); t.equal("the others stay", ["Tirza", "Durnik", "Ogre"].map(n => picSizes(t, n, "#twod12-hud .h3-p-init")[0]), [1.5, 1.5, 2]);
        await soon(t, "the token on the map has it too, once Foundry has grown it", () => Math.abs(rag.token.document.ring.subject.scale - 1.3) < 0.001, () => rag.token.document.ring.subject.scale);
      } },
      { claim: "n956-token-size#2", after: "n956-token-size#2", text: "on the screen his portrait is 1.3 times as wide as it was", async run(t) {
        const now = t.box("#twod12-hud .hb-por img.tkp").width; t.check("it has a size", now > 10 && t.shared.width > 10, [t.shared.width, now]); t.near("times as wide", now / t.shared.width, 1.3, 0.03);
      } },
      { claim: "n956-token-size#3", text: "the strip, a roll window with several targets and the chat card have the same sizes", timeout: 45000, async run(t) {
        const rag = t.who("Ragde"); await rag.doc.update({ "ring.subject.scale": 1.3 }); await t.setting("turnOrder", "strip"); await t.until(() => t.$("#twod12-carousel .tp"), { what: "the strip" }); await t.sleep(300);
        t.equal("the strip", ["Ragde", "Tirza", "Durnik", "Ogre"].map(n => [...new Set(picSizes(t, n, "#twod12-carousel"))]), [[1.95], [1.5], [1.5], [2]]);
        await t.turnOf("Ragde"); await dismiss(t); await t.target("Ogre"); await t.openChat(); const card = await t.use("Ragde", "Basic Attack", { tier: 1 }); await t.until(() => card.msg && t.cardEl(card.msg), { what: "the attack's card in the chat" }); t.equal("Ragde on the chat card", [...new Set(picSizes(t, "Ragde", t.cardEl(card.msg)))], [1.95]);
        await dismiss(t); await t.turnOf("Ogre"); await dismiss(t); await t.select("Ogre"); await t.target("Ragde", "Tirza"); await t.use("Ogre", "Great Sweep"); const w = await t.window("rolldlg"); t.equal("the roll window's targets", ["Ragde", "Tirza"].map(n => [...new Set(picSizes(t, n, w.element))]), [[1.95], [1.5]]); await t.closeWindow(w); await sidebar(t, null);
      } },
      { claim: "n956-token-size#3", text: "with the pictures at that size every name, AP and Initiative number is whole, in front and readable, in the strip and in the Order tab, in both looks", async run(t) {
        await t.who("Ragde").doc.update({ "ring.subject.scale": 1.3 }); const n = t.$$("#notifications > *").filter(e => t.visible(e)); if (n.length) { t.note(`Foundry's own notices were up, over the strip's place: ${n.map(t.text).join(" / ").slice(0, 90)}`); ui.notifications?.clear?.(); await t.sleep(400); }
        for (const look of LOOKS) {
          await t.look(look); await t.setting("turnOrder", "strip"); await t.select("Ragde"); await t.until(() => t.$("#twod12-carousel .tp"), { what: "the strip" }); await t.sleep(300);
          for (const p of t.$$("#twod12-carousel .tp")) { const nm = t.need(t.$(".tp-name", p), "a name in the strip"), who = `${look}, the strip, ${t.text(nm)}`; for (const [w, e] of [["the name", nm], ["the Initiative", t.$(".tp-seal", p)], ["the AP", t.$(".hm-ap", p)]]) { t.need(e, `${w} of ${who}`); t.check(`${who}: ${w} is in its plate, whole, in front`, t.inside(e, p, 6) && !t.cutText(e).length && !t.covered(e), () => ({ over: coverOf(t, e), cut: t.cutText(e), inside: t.inside(e, p, 6), box: round(t.box(e)), plate: round(t.box(p)) })); if (w !== "the AP") t.readable(`${who}: ${w}`, e); } }
          await t.setting("turnOrder", "tab"); await pane(t, "init"); await t.sleep(300);
          for (const p of t.$$("#twod12-hud .h3-p-init .it-row")) { p.scrollIntoView({ block: "nearest" }); await t.frames(1); const nm = t.$(".it-name", p), who = `${look}, the Order tab, ${t.text(nm)}`; for (const [w, e] of [["the name", nm], ["the Initiative", t.$(".tp-seal", p)]]) { t.need(e, `${w} of ${who}`); t.check(`${who}: ${w} is whole, in front`, !t.cutText(e).length && !t.covered(e), () => ({ over: coverOf(t, e), cut: t.cutText(e) })); t.readable(`${who}: ${w}`, e); } }
        }
      } },
      { claim: "n956-token-size#4", text: "Tirza's Lay a Hex on herself, then Crooked Step on the ogre, its Save failed: the ogre's token wears a seal, her picture loaded and filling its ring", timeout: 45000, async run(t) {
        await t.look("modern"); const og = t.who("Ogre"), tir = t.who("Tirza"), sub = tir.doc.ring.subject.texture, mine = () => t.tokenDraw(og, { deep: 6 }).filter(d => { const s = d.src || d.obj.src || d.obj.texture?.baseTexture?.resource?.src || ""; return d.kind !== "Graphics" && String(s).includes(sub.split("/").at(-1)); });
        await t.turnOf("Tirza"); await dismiss(t); await t.select("Tirza"); await t.use("Tirza", "Lay a Hex"); if (t.$(".application.rolldlg")) await rollOnly(t, 0); await t.sleep(600); t.equal("before the spell the ogre has no seal of hers", mine().length, 0);
        await t.openChat(); await t.target(og); const at = t.now(); await t.use("Tirza", "Crooked Step"); await rollOnly(t, 0); const b = await t.until(() => saveBtn(t, at, '[data-twod12="saveRoll"]'), { what: "the Save's button on the card", timeout: 6000 }); await t.dice({ d12: [2, 1, 2, 1, 2, 1] }); await t.click(b); await rollOnly(t, 0);   // its window has no Tier to force: the dice are low
        const s = await t.until(() => mine()[0], { soft: true, timeout: 6000 }); t.check("the ogre wears a seal with her picture", s, [...og.actor.effects].map(e => e.name)); if (!s) return;
        await soon(t, "the picture is loaded", () => loaded(mine()[0])); t.check("it is seen", s.visible && !(s.alpha < 0.9), { visible: s.visible, alpha: s.alpha });
        const g = s.obj.parent, R = Math.max(0, ...shapes(t, g).filter(x => x.kind === "circle").map(x => x.r)); t.check("in a ring", R > 8, R); t.near("as big against it as her figure against her own ring", s.obj.width / (2 * R), 1.45, 0.08); await sidebar(t, null);
      } },
      { claim: "n956-token-size#1", kind: "look", text: "each figure fills its frame in the HUD as it fills its ring on the map", question: "Compare a HUD (o retrato e a aba Order) com os tokens no mapa: cada figura parece do mesmo tamanho na moldura e no token?", async run(t) {
        await t.select("Ragde"); await pane(t, "init"); canvas.pan({ x: 1000, y: 1080, scale: 1.1 }); await t.sleep(600);
      } }
    ]
  },

  "n941-order-tabs": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[AVE, 6, 8, "Aveline"], [DUR, 9, 9, "Durgan"], [ORC, 10, 9, "Orc"], [OGRE, 14, 10, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre"] }); await dismiss(t); await t.turnOf("Orc"); await dismiss(t); await t.untarget(); await t.select("Aveline"); await pane(t, "init"); await t.sleep(200);
    },
    parts: [
      { claim: "n941-order-tabs#1", text: "a target set, then cleared: Order stays the pane that shows; the target only makes Target available", async run(t) {
        t.equal("Order shows", showing(t), "init"); t.check("no Target tab yet", !t.visible("#twod12-hud .h3-rt-tgt"));
        await t.target("Orc"); await t.sleep(500); t.equal("with a target", showing(t), "init"); t.check("the Target tab is there", t.visible("#twod12-hud .h3-rt-tgt") || t.$("#twod12-hud .h3-side").classList.contains("has-tgt"));
        await pane(t, "tgt"); t.check("a click on it shows the orc", showing(t) === "tgt" && /Orc/.test(t.text("#twod12-hud .h3-p-tgt")), t.text("#twod12-hud .h3-p-tgt")); await pane(t, "init");
        await t.click(await hudBtn(t, '[data-hud="cleartarget"]', "button that clears the target")); await t.sleep(500); t.equal("the target cleared", [showing(t), game.user.targets.size], ["init", 0]);
      } },
      { claim: "n941-order-tabs#2", text: "Durgan selected on the map: Order stays, and the HUD is his", async run(t) {
        await pane(t, "init"); await t.mapClick("Durgan"); await soon(t, "the HUD is Durgan's", () => /Durgan/.test(t.text("#twod12-hud .h3-id")), () => t.text("#twod12-hud .h3-id")); await t.sleep(300); t.equal("Order shows", showing(t), "init");
        await t.target("Orc"); await t.select("Aveline"); await t.select("Durgan"); await t.sleep(400); t.equal("with a target too", [showing(t), game.user.targets.size], ["init", 1]); await t.untarget();
      } },
      { claim: "n941-order-tabs#3", text: "the orc hits Durgan and a Reaction waits: Situational takes the pane within 500 ms, its Use on", async run(t) {
        await t.select("Durgan"); await t.target("Orc"); await pane(t, "init"); await t.setAP("Durgan", 3); const h = t.hit("Orc", "Durgan", 6, { wait: 100 }); await t.until(() => liveRx().length, { what: "Durgan's Reaction (Stone Blood)", timeout: 5000 }); const at = t.now(); await h;
        const got = await t.until(() => showing(t) === "sit" && t.now(), { soft: true }); t.check("Situational shows in under 500 ms", got && got - at < 500, got ? `${Math.round(got - at)} ms` : showing(t)); const b = await t.until(() => t.$('#twod12-hud .h3-p-sit [data-k="rxUse"]'), { soft: true }); t.check("with a Use that is on", b && !b.disabled, t.text("#twod12-hud .h3-p-sit"));
      } },
      { claim: "n941-order-tabs#4", after: "n941-order-tabs#3", text: "the Reaction answered, by Pass and by Use: Order comes back within 700 ms", async run(t) {
        for (const k of ["rxPass", "rxUse"]) {
          if (!liveRx().length) { await t.sleep(1200); await pane(t, "init"); await t.hit("Orc", "Durgan", 6, { wait: 300 }); }
          await t.until(() => showing(t) === "sit", { what: "the Reaction on the Situational tab", timeout: 5000 });
          await t.click(await hudBtn(t, `.h3-p-sit [data-k="${k}"]`, k === "rxUse" ? "Use" : "Pass")); if (k === "rxUse" && (await t.until(() => t.$(".application.rolldlg"), { soft: true, timeout: 900 }))) await rollOnly(t, 0);
          await t.until(() => !liveRx().length, { what: "no Reaction waiting", timeout: 6000 }); const at = t.now(), got = await t.until(() => showing(t) === "init" && t.now(), { soft: true }); t.check(`after ${k === "rxUse" ? "Use" : "Pass"}: Order is back`, got && got - at < 700, got ? `${Math.round(got - at)} ms` : showing(t));
        }
      } },
      { claim: "n941-order-tabs#5", text: "no token selected: a card for each PC, the Order pane at their right, all on the HUD", async run(t) {
        // the party cards are the players' characters, and an empty world has no player: here the two count as owned (in this window only, nothing is written)
        for (const h of ["Aveline", "Durgan"].map(n => t.who(n).world)) if (!h.hasPlayerOwner) { Object.defineProperty(h, "hasPlayerOwner", { value: true, configurable: true }); t.onCleanup(() => { delete h.hasPlayerOwner; }); }
        await dismiss(t); await t.untarget(); await t.release(); await t.sleep(500); const strip = await hudBtn(t, ".hb-strip", "party cards"), kids = [...strip.children], side = t.need(t.$(".h3-side", strip) ?? kids.find(e => t.$(".h3-p-init", e)), "the Order pane beside them"), cards = kids.filter(e => /Aveline|Durgan/.test(t.text(e)) && e !== side && !e.contains(side));
        t.equal("a card for each of the two PCs", cards.map(e => (/Aveline/.test(t.text(e)) ? "Aveline" : "Durgan")), ["Aveline", "Durgan"]); t.need(cards.length, "a card to measure"); t.equal("the Order pane has the four", t.$$(".it-row", side).length, 4);
        const last = t.box(cards.at(-1)), p = t.box(side); t.check("the pane is at their right", p.left >= last.right - 1 && Math.abs(p.top - last.top) < 40 && p.width > 100, { card: round(last), pane: round(p) }); t.check("all of it on the screen", t.inView(side) && t.inView(cards[0]), round(p));
      } },
      { claim: "n941-order-tabs#6", text: "Show the Action HUD off: the HUD goes and the strip shows at the top, in the middle", async run(t) {
        t.check("no strip before", !t.visible("#twod12-carousel")); await t.setting("hudShow", false); await t.sleep(600); t.check("the HUD is gone", !t.hudEl() || !t.visible("#twod12-hud")); const c = await t.until(() => t.$("#twod12-carousel"), { what: "the strip" });
        t.equal("the strip has the four", t.$$(".tp", c).length, 4); const b = t.box(c); t.check("at the top of the screen", t.visible(c) && b.top >= 0 && b.top < 130, round(b)); t.check("in the middle", Math.abs(b.x - innerWidth / 2) < innerWidth * 0.15, round(b));
        await t.setting("hudShow", true); await soon(t, "on again: the HUD is back", () => t.hudEl());
      } }
    ]
  },

  "n1014-fight-2-signs": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[DUR, 9, 9, "Durgan"], [ORC, 12, 9, "Orc A"], [ORC, 12, 11, "Orc B"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Durgan", "Orc A", "Orc B"] }); await dismiss(t); await t.turnOf("Durgan"); await t.setAP("Orc B", 2); await t.select("Durgan"); await t.sleep(400);
    },
    parts: [
      { claim: "n1014-fight-2-signs#1", text: "each picture's AP number stands upright in the middle of a diamond (a round gem in Classic) with the look of a lit AP pip", async run(t) {
        const nums = () => t.$$("#twod12-hud .gl-r2 .gl-ap"); t.equal("the numbers are the creatures' AP", nums().map(t.text), ["4", "2"]);
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(200); const pip = t.need(t.$("#twod12-hud .hm-ap i.on"), "a lit AP pip"), prop = look === "classic" ? "backgroundImage" : "backgroundColor";
          for (const e of nums()) {
            const w = `${look}, the ${t.text(e)}`, m = matrix(t.css(e, "transform", "::before")), own = matrix(t.css(e, "transform")); t.check(`${w}: upright`, !own || Math.abs(own[1]) < 0.01, t.css(e, "transform")); t.check(`${w}: on a ${look === "classic" ? "gem" : "diamond"}`, look === "classic" ? (!m || Math.abs(m[1]) < 0.01) && /url/.test(t.css(e, prop, "::before")) : m && Math.abs(Math.abs(m[1]) - 0.707) < 0.01, [t.css(e, "transform", "::before"), t.css(e, prop, "::before")]);
            t.check(`${w}: the pip's look`, t.css(pip, prop) && t.css(e, prop, "::before") === t.css(pip, prop), [t.css(e, prop, "::before"), t.css(pip, prop)]);
            let c = null; try { const r = document.createRange(); r.selectNodeContents(e); c = r.getBoundingClientRect(); } catch (x) { /* no Range */ } const b = t.box(e); t.check(`${w}: in the middle of it`, c && c.width > 2 && Math.abs(c.left + c.width / 2 - b.x) <= 1.5 && Math.abs(c.top + c.height / 2 - b.y) <= 2, c ? { number: [c.left + c.width / 2, c.top + c.height / 2], sign: [b.x, b.y] } : "not measured");
          }
        }
      } },
      { claim: "n1014-fight-2-signs#2", text: "Orc A Demoralized, then targeted again: a small round Demoralize sign, struck through, stands at the top of its token", timeout: 45000, async run(t) {
        await t.look("modern"); const A = t.who("Orc A"), sign = () => t.tokenDraw(A, { deep: 1 }).find(d => d.name === "twod12-demoralized"); await t.target(A); await t.sleep(300); t.check("before it: no sign", !sign());
        await t.use("Durgan", "Demoralize"); const ask = await t.window("pickwin", { soft: true, timeout: 1500 }); if (ask) { await t.click(t.need(t.$(".pa-opt, [data-k]", ask.element), "a way to Demoralize")); const yes = t.$(".application.pickwin [data-confirm]"); if (yes) await t.click(yes); }
        const msg = await t.roll({ tier: 3 }); t.check("it is used on that orc", msg?.getFlag("twod12", "cc")?.rows?.some(r => /Orc A/.test(r.name)), msg?.getFlag("twod12", "cc")?.rows ?? "no card"); await t.sleep(500); await dismiss(t); await t.select("Durgan");
        await t.untarget(); t.check("not targeted: no sign", !sign()); A.token.setTarget(true, { releaseOthers: true }); await t.sleep(300); const g = t.need(await t.until(sign, { soft: true }), "the sign on the orc's token (twod12-demoralized)").obj;
        const terror = () => t.drawn(g, { deep: 2 }).find(d => /terror\.svg/.test([d.src, d.obj.src, d.obj.texture?.baseTexture?.resource?.svg, ...(d.obj.texture?.textureCacheIds ?? [])].join(" "))), pic = terror(), sh = shapes(t, g), disc = sh.find(x => x.kind === "circle" && x.fill > 0.5), bar = sh.find(x => x.kind === "line" && x.width >= 1.5), on = placeOf(g.parent), half = (A.doc.width * 100) / 2, top = { x: A.center.x, y: A.doc.y };
        t.check("round: a disc, with a picture of Demoralize in it", disc && pic && pic.obj.width < 2 * disc.r, { picture: pic?.obj.width ?? t.drawn(g, { deep: 2 }).map(d => `${d.kind} ${d.obj.texture?.textureCacheIds ?? ""}`), r: disc?.r }); await soon(t, "its picture is loaded", () => loaded(terror()));
        t.check("small: under half a square", disc && disc.r * 2 < 50 && disc.r > 8, disc?.r); t.check("struck through: a bar across its middle", bar && (bar.pts[0] - disc.x) * (bar.pts.at(-2) - disc.x) < 0 && Math.abs((bar.pts[1] + bar.pts.at(-1)) / 2 - disc.y) < 2, bar?.pts);
        t.check("at the top of the token, in its middle", disc && Math.abs(disc.x - on.x - half) < 3 && Math.abs(disc.y - on.y) < 20, { sign: [disc?.x, disc?.y], token: on });
        await t.reveal(top); const q = t.toScreen(top); t.check("it can be seen: visible, on the screen", g.visible !== false && !(g.worldAlpha < 0.99) && q.x > 0 && q.y > 0 && q.x < innerWidth && q.y < innerHeight, q);
        const kids = A.token.children, later = kids.slice(kids.indexOf(g) + 1).filter(c => c.visible !== false && c.renderable !== false && shapes(t, c).some(x => x.fill > 0.5 && (x.kind === "circle" ? far(x, disc) < x.r : x.kind === "rect" && disc.x > x.x && disc.x < x.x + x.w && disc.y > x.y && disc.y < x.y + x.h))); t.equal("nothing drawn on the token later covers it", later.map(c => c.name ?? c.constructor.name), []);
      } },
      { claim: "n1014-fight-2-signs#3", after: "n1014-fight-2-signs#2", text: "the other orc targeted instead: no sign on either", async run(t) {
        t.who("Orc B").token.setTarget(true, { releaseOthers: true }); await t.sleep(200); t.equal("only Orc B is the target", [...game.user.targets].map(k => k.name), ["Orc B"]);
        t.equal("tokens with a sign", canvas.tokens.placeables.filter(k => t.drawn(k, { deep: 1 }).some(d => d.name === "twod12-demoralized")).map(k => k.name), []);
      } }
    ]
  },

  "n1020-down-window": {
    async setup(t) {
      await sidebar(t, "chat"); for (const [n, c, r, name] of [[DUR, 9, 9, "Durgan"], [AVE, 7, 11, "Aveline"], [ORC, 10, 9, "Orc"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Orc", "Durgan", "Aveline"] }); await dismiss(t); for (const n of ["Durgan", "Aveline"]) { const h = t.who(n); await t.health(h, { vigor: h.actor.system.pool - 1 }); } await t.sleep(300);
    },
    parts: [
      { claim: "n1020-down-window#1", text: "3 damage: the Down window comes after the Dying Table's dice, with the Table's result on its first line, two columns and an answer for each", timeout: 45000, async run(t) {
        t.onCleanup(() => answerDown(t, "fight")); const dur = t.who("Durgan"), at = t.now(), dsn = t.hooks(["diceSoNiceRollComplete"], a => a[0]); await t.damage(dur, { vigor: 3, from: "Orc", wait: 50 });
        const table = await t.until(() => t.messages(at).find(m => /Dying Table/.test(m.content)), { what: "the Dying Table's card", timeout: 8000 }), w = await t.window("pw-down", { timeout: 20000 }), came = t.now(); t.shared.down = true;
        if (game.dice3d) t.check("after Dice So Nice's dice have stopped, within 1 s", dsn.some(h => h.args === table.id && came >= h.at - 5 && came - h.at < 1000), { came: Math.round(came - at), dice: dsn.map(h => [h.args === table.id, Math.round(h.at - at)]) }); else t.note("no Dice So Nice here: the wait for its dice is proved by the code's test alone");
        const said = /:\s*([^:<]+?)\s*(?:<|$)/.exec(String(table.content).split(/Durgan/).slice(1).join("Durgan"))?.[1], first = t.text(t.$(".kf-body", w.element)); t.check("its first line is the Table's result", /^You rolled -?\d+ on the Dying Table: [A-Z]/.test(first), first); const band = /Dying Table: ([^.]+)\./.exec(first)?.[1]; t.check("the same as the chat's card", band && t.text(t.cardEl(table) ?? { textContent: table.content }).includes(band), { band, said, card: String(table.content).replace(/<[^>]+>/g, " ").slice(0, 200) });
        t.equal("two columns", t.$$(".kf-r.h span", w.element).map(t.text).filter(Boolean), ["Fighting", "Unconscious"]); t.equal("an answer for each", t.$$(".kf-foot button", w.element).map(t.text), ["Keep fighting", "Collapse"]);
      } },
      { claim: "n1020-down-window#1", text: "with the system's roll animation on, no dice are still shown when the window is there", timeout: 45000, async run(t) {
        await answerDown(t, "fight"); t.onCleanup(() => answerDown(t, "fight")); await t.setting("rollAnim", true); await sidebar(t, "chat"); const ave = t.who("Aveline"), at = t.now(), dice = () => t.$$(".twod12-rollanim-layer .ra-anchor:not(.fade-out)").length; await t.damage(ave, { vigor: 3, from: "Orc", wait: 50 });
        let last = null; while (!t.windowOf("pw-down") && t.now() - at < 25000) { if (dice()) last = t.now(); await t.frames(1); } const came = t.now(), still = dice(), w = await t.window("pw-down", { timeout: 1000 });
        t.check("no dice are shown as it opens", !still && (last === null || came >= last), { window: Math.round(came - at), "last frame of the dice": last && Math.round(last - at), still }); await t.sleep(600); t.equal("nor a moment later", dice(), 0); if (last === null) t.note("the Dying Table's roll has no animation of the system's own"); t.check("it is Aveline's", /Aveline/.test(t.text(w.element)), t.text(w.element)); await t.setting("rollAnim", false); await answerDown(t, "fight");
      } },
      { claim: "n1020-down-window#1", fresh: true, text: "on the screen: each answer under its own column, the Table's line on top, nothing cut, the words readable, in both looks", async run(t) {
        await downOpen(t); const w = await t.window("pw-down", { timeout: 9000 }), el = w.element;
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(200); const [c1, c2] = t.$$(".kf-r.h span", el).filter(e => t.text(e)).map(e => t.box(e)), [b1, b2] = t.$$(".kf-foot button", el).map(e => t.box(e)), q = t.box(t.$(".kf-q", el));
          t.check(`${look}: the columns stand side by side`, Math.abs(c1.top - c2.top) < 2 && c2.left > c1.left + 60, [round(c1), round(c2)]); t.check(`${look}: each answer is under its own`, b1.width > 40 && b1.left >= c1.left - 5 && b1.right <= c2.left + 5 && b2.left >= c2.left - 5 && Math.abs(b1.top - b2.top) < 3 && b1.top > c1.bottom, { columns: [round(c1), round(c2)], answers: [round(b1), round(b2)] });
          t.check(`${look}: the Table's line is over them`, q.height > 5 && q.bottom <= c1.top + 1, { line: round(q), column: round(c1) }); t.check(`${look}: the window is whole on the screen`, t.inView(el), round(t.box(el))); t.equal(`${look}: no text cut`, t.cutText(el), []);
          for (const e of [t.$(".kf-q", el), ...t.$$(".kf-r.h span", el).filter(x => t.text(x)), ...t.$$(".kf-foot button", el), t.$(".kf-l1 h1", el)]) t.readable(`${look}, "${t.text(e).slice(0, 24)}"`, e);
        }
      } },
      { claim: "n1020-down-window#2", fresh: true, text: "Escape, in the window and with the focus on the map, leaves it open; its title bar shows no ×", async run(t) {
        await downOpen(t); const w = await t.window("pw-down", { timeout: 9000 }), el = w.element, x = t.need(t.$('.window-header [data-action="close"]', el), "Foundry's close button in its title bar"), here = () => el.isConnected && t.windowOf("pw-down") === w;
        t.$('[data-k="fight"]', el).focus(); await t.key("Escape"); await t.sleep(300); t.check("Escape in the window: it stays", here()); document.activeElement?.blur?.(); await escape(t); await t.sleep(400); t.check("Escape with the focus on the map: it stays", here()); t.check("nothing was answered", !t.who("Durgan").actor.getFlag("twod12", "downChoice"));
        await t.closeWindow(w); await t.sleep(200); t.check("asked to close, it stays", here()); t.equal("no × is shown", t.css(x, "display"), "none");
      } },
      { claim: "n1020-down-window#3", fresh: true, text: "Keep fighting closes it: Durgan is Dying and Slowed 1, not Unconscious; after a Nonlethal hit Aveline is Desperate and Slowed 1", async run(t) {
        const slowed = h => [...h.actor.effects].filter(e => e.statuses.has("slowed")).map(e => Number(e.getFlag("twod12", "value"))), dur = t.who("Durgan"), ave = t.who("Aveline"); await downOpen(t); const w = await t.window("pw-down", { timeout: 9000 });
        await t.click(t.need(t.$('[data-k="fight"]', w.element), "Keep fighting")); await soon(t, "it closes", () => !t.windowOf("pw-down")); await t.sleep(400); const st = dur.actor.statuses;
        t.check("Dying, not Unconscious", st.has("dying") && !st.has("unconscious") && !st.has("desperate"), [...st]); t.equal("Slowed 1", slowed(dur), [1]); t.equal("his choice", dur.actor.getFlag("twod12", "downChoice"), "fighting");
        await t.damage(ave, { vigor: 3, nonlethal: true, from: "Orc", wait: 50 }); const w2 = await t.window("pw-down", { timeout: 9000 }); t.equal("a Nonlethal hit: its columns", t.$$(".kf-r.h span", w2.element).map(t.text).filter(Boolean), ["Desperate", "Unconscious"]); await t.click(t.$$(".kf-foot button", w2.element)[0]); await t.until(() => !t.windowOf("pw-down"), { what: "her window closed" }); await t.sleep(400);
        t.check("she is Desperate, not Dying", ave.actor.statuses.has("desperate") && !ave.actor.statuses.has("dying"), [...ave.actor.statuses]); t.equal("and Slowed 1", slowed(ave), [1]);
      } }
    ]
  },

  "n1023-one-window-look": {
    async setup(t) {
      await sidebar(t, "chat"); await t.spawn(KAE, { col: 5, row: 9, name: "Kaela" }); for (const [i, c, r] of [[1, 8, 9], [2, 9, 9], [3, 8, 5], [4, 9, 12]]) await t.spawn(GOB, { col: c, row: r, name: `Goblin Sneak ${i}` });
      await t.combat(null, { order: ["Kaela", "Goblin Sneak 1", "Goblin Sneak 2", "Goblin Sneak 3", "Goblin Sneak 4"] }); await dismiss(t); await t.turnOf("Kaela"); for (const n of [1, 2]) { const h = t.who(`Goblin Sneak ${n}`); await t.health(h, { vigor: h.actor.system.pool - 1 }); } await t.sleep(300);
    },
    parts: [
      { claim: "n1023-one-window-look#1", text: "Blood Bloom puts two goblins Down: one Reactions window names both and asks each other goblin once, by its number; an arrow from Kaela reaches each fallen one", timeout: 60000, async run(t) {
        const gob = [1, 2, 3, 4].map(n => t.who(`Goblin Sneak ${n}`)), kae = t.who("Kaela"), spot = { x: 900, y: 960 }; canvas.pan({ x: 1000, y: 1000, scale: 0.8 }); await t.select("Kaela"); await t.use("Kaela", "Blood Bloom");
        await t.click(await t.until(() => t.$('.rolldlg [data-act="place"]'), { what: "the roll window's Place", timeout: 5000 })); await t.until(() => t.$(".twod12-areabar"), { what: "the Area's bar" }); await t.mapMove(spot); await t.mapClick(spot); await t.until(() => !t.$(".twod12-areabar"), { what: "the Area placed", timeout: 5000 }); await t.sleep(300);
        const at = t.now(), btn = q => saveBtn(t, at, q); await t.click(t.need(t.$('.rolldlg [data-act="roll"]'), "Roll")); await t.dice({ d12: [2, 1, 2, 1, 2, 1, 2, 1], each: 3 });
        await t.click(await t.until(() => btn('[data-twod12="saveRollAll"]'), { what: "Roll all on the card", timeout: 6000 })); await t.until(() => { const c = t.messages(at).map(m => m.getFlag("twod12", "saveCard")).find(x => x?.rows?.length); return c?.rows.every(r => r.result); }, { what: "both Saves on the card", timeout: 8000 }); await t.sleep(200); await t.click(await t.until(() => btn('[data-twod12="ccSaveDamage"]'), { what: "Damage on the card", timeout: 8000 })); await t.dice(null);
        await t.until(() => liveRx().length && t.$("#twod12-stack .st-row"), { what: "the Reactions window", timeout: 8000 }); await t.until(() => / and /.test(t.text("#twod12-stack .st-ev")) && liveRx().length === 1, { soft: true, timeout: 6000 }); await t.sleep(500); t.equal("Down", gob.map(g => !!g.actor.system.atZero), [true, true, false, false]);
        t.equal("one Reactions window", [liveRx().length, t.$$("#twod12-stack .st-moment").length], [1, 1]); t.equal("its head names both", t.text("#twod12-stack .st-ev"), "Goblin Sneak 1 and Goblin Sneak 2 go Down");
        const rows = t.$$("#twod12-stack .st-row").filter(r => /Goblin Shriek/.test(t.text(r))); t.equal("each other goblin is asked once, by its number", rows.map(r => /Goblin Sneak (\d)/.exec(t.text(r).replace(/Goblin Sneak [12]\b/g, ""))?.[1]).sort(), ["3", "4"]);
        const st = t.$("#twod12-stack"); t.check("it is whole on the screen", t.inView(st), round(t.box(st))); const M = await t.system("rxoverlay"), box = t.need(rxBox(), "the Reactions' marks on the map"); t.check("the marks are on the map, over the tokens", box.worldVisible !== false && box.zIndex > topLayer(), { visible: box.worldVisible, z: box.zIndex, layers: topLayer(), overlay: !!M });
        const arrows = shapes(t, box).filter(x => x.kind === "line" && !x.fill && x.width >= 4 && x.width < 6 && far({ x: x.pts[0], y: x.pts[1] }, kae.center) < 80), tips = arrows.map(a => ({ x: a.pts.at(-2), y: a.pts.at(-1) })), hits = tips.map(p => gob.map((g, i) => [far(p, g.center), i + 1]).sort((a, b) => a[0] - b[0])[0]);
        t.equal("an arrow from Kaela to each fallen goblin, and to no other", hits.map(h => h[1]).sort(), [1, 2]); t.check("each tip is at its own goblin's edge", hits.length === 2 && hits.every(h => h[0] < 75), hits); t.shared.tips = tips;
      } },
      { claim: "n1023-one-window-look#1", after: "n1023-one-window-look#1", text: "the two arrows can be told apart: their tips are half a square apart or more, on the screen, and nothing covers them", async run(t) {
        const [a, b] = t.need(t.shared.tips?.length === 2 && t.shared.tips, "the two arrows' tips"); t.check("half a square apart or more", far(a, b) >= 50, far(a, b)); await t.reveal(a, b); await t.sleep(200); const p = t.toScreen(a), q = t.toScreen(b); t.check("20 px or more on the screen", far(p, q) >= 20, far(p, q));
        for (const [n, x] of [["first", p], ["second", q]]) { const e = t.at(x.x, x.y); t.check(`the ${n} tip is on a free part of the map`, e && (e.id === "board" || e === canvas.app.view), e?.id || e?.className); }
      } },
      { claim: "n1023-one-window-look#2", after: "n1023-one-window-look#1", text: "the mouse on each row: the goblin with its number has a wider, full ring, the other one's fades; off it, both as before", async run(t) {
        const asked = [3, 4].map(n => t.who(`Goblin Sneak ${n}`)), ring = h => { const b = rxBox(), r = b && shapes(t, b).filter(x => x.kind === "circle" && !x.fill && far(x, h.center) < 3 && Math.abs(x.r - h.token.w * 0.62) < 0.6).at(-1); return r ? { wide: r.width, strong: Math.round(r.alpha * 100) / 100 } : null; }, rest = asked.map(ring);
        t.check("before it both have the same ring", rest.every(Boolean) && JSON.stringify(rest[0]) === JSON.stringify(rest[1]), rest); t.need(rest.every(Boolean), "a ring round each goblin asked");
        const rows = () => t.$$("#twod12-stack .st-row").filter(r => /Goblin Shriek/.test(t.text(r))); t.equal("two rows", rows().length, 2);
        for (let i = 0; i < 2; i++) { const r = rows()[i], me = asked.find(h => t.text(r).includes(h.name)), other = asked.find(h => h !== me); t.need(me, "the goblin the row names"); await t.hover(r); await t.sleep(120); const on = ring(me), off = ring(other); t.check(`the row of ${me.name}: its ring is wider and full`, on && on.strong === 1 && on.wide > rest[0].wide, { on, before: rest[0] }); t.check(`${other.name}'s fades`, off && off.strong < 0.5, off); await t.unhover(); await t.sleep(120); t.equal(`the mouse gone from ${me.name}'s row: as before`, asked.map(ring), rest); }
        await dismiss(t);
      } }
    ]
  },

  "n963-combat-window": {
    async setup(t) { await t.look("classic"); await sidebar(t, "combat"); for (const [n, c, r, name] of [[KAE, 9, 9, "Kaela"], [SYL, 10, 9, "Sylwen"], ["Ash Acolyte", 12, 9, "Acolyte"]]) await t.spawn(n, { col: c, row: r, name }); await t.sleep(300); },
    parts: [
      { claim: "n963-combat-window#1", text: "New Encounter makes one, not begun; with three creatures Momentum 0 to 4, Init 3 and Begin are at the top; Init opens the Initiative window", async run(t) {
        await newFight(t); const h = () => t.$("#combat .twod12-ctw .ct-head"); t.equal("Momentum", [t.text(t.$(".ct-mow", h())), ...t.$$('[data-ct="momentum"]', h()).map(t.text)], ["Momentum", "0", "1", "2", "3", "4"]); t.equal("Init and Begin", [t.text(t.$('[data-tc="init"]', h())), t.text(t.$('[data-tc="begin"]', h()))], ["Init 3", "Begin"]);
        await t.click(t.$$('[data-ct="momentum"]', h())[2]); await soon(t, "a click on 2 sets the Momentum", () => game.settings.get("twod12", "momentum") === 2 && t.$$('[data-ct="momentum"].on', h()).map(t.text).join() === "2", () => game.settings.get("twod12", "momentum"));
        await t.click(t.$('[data-tc="init"]', h())); const w = await t.window("twod12-initiative"); t.check("the Initiative window, with the three", ["Kaela", "Sylwen", "Acolyte"].every(n => t.text(w.element).includes(n)), t.text(w.element)); t.check("it is on the screen", t.inView(w.element), round(t.box(w.element))); await t.closeWindow(w);
      } },
      { claim: "n963-combat-window#1", after: "n963-combat-window#1", text: "on the screen they stand over the list, inside its top, none cut, readable in Classic", async run(t) {
        const root = t.need(t.$("#combat .twod12-ctw"), "the list in the Combat tab"), head = t.$(".ct-head", root), hb = t.box(head), first = t.box(t.$(".ct-c", root)); for (const q of [".it-head", ".ct-prep"]) { const b = t.box(t.need(t.$(q, root), q)); t.check(`${q} is over the first creature`, b.height > 10 && b.bottom <= first.top + 1, { part: round(b), creature: round(first) }); }
        for (const b of t.$$("button", head)) t.check(`${t.text(b) || b.getAttribute("aria-label")} is inside the top`, t.visible(b) && t.inside(b, head), { button: round(t.box(b)), top: round(hb) }); t.equal("no text cut", t.cutText(head), []); for (const q of ['[data-tc="init"]', '[data-tc="begin"]', ".ct-mow", ".ct-mot"]) t.readable(t.text(t.$(q, head)), t.$(q, head));
      } },
      { claim: "n963-combat-window#2", after: "n963-combat-window#1", text: "a right-click on the sidebar's Combat button opens the same list in a window, and nothing of Foundry's shows round it", async run(t) {
        const app = await popOut(t), el = app.element, c = t.$(".window-content", el), list = t.need(t.$(".twod12-ctw", c), "our list in the window"), ids = r => t.$$(".ct-c", r).map(e => e.dataset.combatantId); t.equal("the same creatures", ids(list), ids(t.$("#combat .twod12-ctw"))); t.equal("three of them", ids(list).length, 3); t.equal("the same top", t.text(t.$(".ct-head", list)), t.text("#combat .twod12-ctw .ct-head"));
        for (const [w, host] of [["the window", c], ["the tab", t.$("#combat .twod12-ctw").parentElement]]) { t.check(`${w}: Foundry's parts are still there, hidden`, host.classList.contains("twod12-trk") && host.children.length > 1, host.className); }
      } },
      { claim: "n963-combat-window#2", after: "n963-combat-window#2", text: "on the screen that window has Classic's bronze frame and leather title bar, and our list fills it, with nothing above or below", async run(t) {
        const el = (await popOut(t)).element, c = t.$(".window-content", el); t.check("the bronze frame", /rim-hud/.test(t.css(el, "borderImageSource")), t.css(el, "borderImageSource")); t.check("the leather title bar", /leather/.test(t.css(t.$(".window-header", el), "backgroundImage")), t.css(t.$(".window-header", el), "backgroundImage"));
        for (const [w, host] of [["the window", c], ["the tab", t.$("#combat .twod12-ctw").parentElement]]) { const own = t.$(".twod12-ctw", host); t.equal(`${w}: nothing of Foundry's shows`, [...host.children].filter(e => e !== own && t.visible(e)).map(e => e.className), []); const a = t.box(own), b = t.box(host); t.check(`${w}: the list fills it`, b.height > 100 && Math.abs(a.left - b.left) <= 2 && Math.abs(a.right - b.right) <= 2 && Math.abs(a.top - b.top) <= 2 && a.bottom >= b.bottom - 2, { list: round(a), window: round(b) }); }
      } },
      { claim: "n963-combat-window#3", after: "n963-combat-window#2", text: "dragged by its corner it grows, and the list fills it", async run(t) {
        const app = await popOut(t), el = app.element, c = t.$(".window-content", el), h = app.window?.resize ?? t.$(".window-resize-handle", el), was = t.box(el), body = t.box(t.$(".ct-body", el));
        if (!h) t.check("the window has a corner to drag", false, { window: app.options?.window?.resizable, tab: ui.combat.options?.window?.resizable, class: ui.combat.constructor.DEFAULT_OPTIONS?.window?.resizable, same: ui.combat.constructor === CONFIG.ui.combat, parts: [...el.children].map(e => e.className || e.localName) }); if (!h) return;   // resizable, as the window, the tab and its class have it: which of them Foundry reads
        t.need(was.width > 100, "the window's size"); app.setPosition({ left: 500, top: 70, width: 420, height: 400 }); await t.sleep(300); const a = t.box(el), k = t.box(h), body0 = t.box(t.$(".ct-body", el));
        const ev = (x, type, dx, dy) => x.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, clientX: k.x + dx, clientY: k.y + dy, screenX: k.x + dx, screenY: k.y + dy }));
        ev(h, "pointerdown", 0, 0); for (let i = 1; i <= 4; i++) { ev(h, "pointermove", 45 * i, 60 * i); await t.sleep(40); } ev(h, "pointerup", 180, 240); await t.sleep(300); if (t.box(el).width < a.width + 50) { t.note("Foundry took no drag of the corner from the pointer events: resized by setPosition"); app.setPosition({ width: 600, height: 640 }); await t.sleep(300); }
        const b = t.box(el), l = t.box(t.$(".twod12-ctw", el)), i = t.box(c); t.check("it is larger both ways", b.width >= a.width + 150 && b.height >= a.height + 150, { before: round(a), after: round(b), first: round(was), body: round(body) }); t.check("the list fills it", Math.abs(l.width - i.width) <= 3 && l.bottom >= i.bottom - 3 && l.top <= i.top + 3, { list: round(l), window: round(i) }); t.check("its rows' part grew with it", t.box(t.$(".ct-body", el)).height >= body0.height + 100, [body0.height, t.box(t.$(".ct-body", el)).height]);
      } },
      { claim: "n963-combat-window#4", after: "n963-combat-window#2", text: "Begin in the window begins the fight; 1 AP less in the window is 1 less in the sidebar's tab too", async run(t) {
        const app = await popOut(t), f = game.combat, id = n => [...f.combatants].find(c => c.name === n).id; await f.updateEmbeddedDocuments("Combatant", [["Kaela", 18], ["Sylwen", 14], ["Acolyte", 9]].map(([n, i]) => ({ _id: id(n), initiative: i }))); await t.sleep(300); const win = () => t.$(".twod12-ctw", app.element), tab = () => t.$("#combat .twod12-ctw");
        await t.click(t.need(t.$('[data-tc="begin"]', win()), "Begin in the window")); await soon(t, "the fight has begun, on both", () => f.started && [win(), tab()].every(r => /Round 1/.test(t.text(t.$(".ct-head", r))) && !t.$(".ct-prep", r)), () => [win(), tab()].map(r => t.text(t.$(".ct-head", r))), 5000); await t.sleep(400); await dismiss(t);
        const row = r => t.need(t.$(`.ct-c[data-combatant-id="${id("Sylwen")}"]`, r), "Sylwen's row"), pips = r => t.$$(".hm-ap i.on", row(r)).length, C = await t.system("combat"), ap = () => C.getAP(f.combatants.get(id("Sylwen"))); await t.click(row(win())); await t.sleep(200); t.check("a click on her row opens its tools in the window alone", t.$(".ct-tools", row(win())) && !t.$(".ct-tools", row(tab()))); const n = ap(); t.equal("the pips, before", [pips(win()), pips(tab())], [n, n]);
        await t.click(t.need(t.$('[data-ct="ap-"]', row(win())), "the button for 1 AP less")); await soon(t, "1 AP less in both", () => ap() === n - 1 && pips(win()) === n - 1 && pips(tab()) === n - 1, () => ({ ap: ap(), window: pips(win()), tab: pips(tab()) })); await t.type(t.need(t.$('input[data-ct="ap"]', row(win())), "the AP field"), "1"); await soon(t, "a number typed there does the same", () => ap() === 1 && pips(win()) === 1 && pips(tab()) === 1, () => ({ ap: ap(), window: pips(win()), tab: pips(tab()) }));
      } },
      { claim: "n963-combat-window#1", kind: "look", text: "Classic, before the fight: the Initiative window with its creature marked on the map, the Combat window and the Combat tab", question: "No visual Classic: a janela Initiative (com a criatura marcada no mapa), a janela Combat e a aba Combat parecem janelas do sistema e são fáceis de ler?", async run(t) {
        await newFight(t); await popOut(t, { left: innerWidth >= 1700 ? Math.max(900, innerWidth - 760) : 40, top: innerWidth >= 1700 ? 70 : Math.max(70, innerHeight - 480), width: 420, height: innerWidth >= 1700 ? 420 : 300 }); await t.click(t.$('#combat .twod12-ctw [data-tc="init"]')); const w = await t.window("twod12-initiative"); w.setPosition({ left: 470, top: 70 }); await t.sleep(300);
        const k = t.who("Kaela"), p = t.toScreen(k.center); canvas.pan({ x: canvas.stage.pivot.x + (p.x - 680) / canvas.stage.scale.x, y: canvas.stage.pivot.y + (p.y - innerHeight * 0.74) / canvas.stage.scale.y }); await t.frames(3); await t.hover(initLine(t, "Kaela")); await t.sleep(300);
      } }
    ]
  },

  "n1032-swap-empty": {
    async setup(t) {
      await sidebar(t, "combat"); await t.setting("turnOrder", "tab"); for (const [n, c, r, name] of [[AVE, 6, 8, "Aveline"], [DUR, 6, 10, "Durgan"], [ORC, 12, 7, "Orc"], [OGRE, 12, 9, "Ogre"], [GOB, 16, 7, "Goblin"], [ORC, 16, 11, "Second Orc"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre", "Goblin", "Second Orc"] }); await dismiss(t); await t.select("Aveline"); await t.sleep(300);
    },
    parts: [
      { claim: "n1032-swap-empty#1", text: "Swap in the Order tab, in the Combat tab and on the strip: a window with the ally, who acts now, and an empty place for each, with who acts just before it", timeout: 45000, async run(t) {
        t.equal("the order", order(t), ["Aveline", "Orc", "Durgan", "Ogre", "Goblin", "Second Orc"]); await pane(t, "init");
        for (const [where, q, set] of [["the Order tab", '#twod12-hud .h3-p-init [data-tc="swap"]', "tab"], ["the Combat tab", '#combat .twod12-ctw .it-big [data-tc="swap"]', "tab"], ["the strip", '#twod12-carousel [data-tc="swap"]', "strip"]]) {
          await t.setting("turnOrder", set); await t.click(await t.until(() => t.$(q), { what: `Swap in ${where}` })); const w = await t.window("pickwin"), o = t.$$(".pa-opt", w.element).map(b => [t.text(t.$(".pa-t", b)), t.text(t.$(".pa-s", b))]);
          t.equal(`from ${where}`, o, [["Durgan", "acts now"], ["An empty place", "just after Ogre"], ["An empty place", "just after Goblin"]]); t.check(`from ${where}: on the screen`, t.inView(w.element), round(t.box(w.element))); t.equal(`from ${where}: no text cut`, t.cutText(w.element), []); await t.click(t.need(t.$("[data-cancel]", w.element), "Cancel")); await t.until(() => !t.windowOf("pickwin"), { what: "the window closed" });
        }
        t.equal("Cancel changed nothing", [t.fight.combatant.name, t.ap("Aveline")], ["Aveline", 4]);
      } },
      { claim: "n1032-swap-empty#2", text: "the empty place after the ogre: the next creature acts now; Aveline has 1 AP less, is Frozen, and has her turn there in this round, once", timeout: 60000, async run(t) {
        await t.setting("turnOrder", "tab"); await pane(t, "init"); const ave = t.who("Aveline"), had = []; t.equal("before it", [t.fight.combatant.name, t.ap(ave)], ["Aveline", 4]);
        await t.click(await hudBtn(t, '.h3-p-init [data-tc="swap"]', "Swap")); const w = await t.window("pickwin"); await t.click(t.need(t.$$(".pa-opt", w.element).find(b => /just after Ogre/.test(t.text(b))), "the empty place after the ogre"));
        await soon(t, "the next creature in the order acts now", () => t.fight.combatant.name === "Orc" && t.fight.round === 1, () => t.fight.combatant.name); await t.sleep(500); t.equal("Aveline has 3 AP", t.ap(ave), 3); t.check("she is Frozen", ave.combatant.getFlag("twod12", "frozen") === true); t.equal("and so is her picture over the HUD, hers alone", t.$$("#twod12-hud .gl-p.frozen").map(e => t.fight.combatants.get(e.dataset.id).name), ["Aveline"]);
        t.equal("the new order", order(t), ["Orc", "Durgan", "Ogre", "Aveline", "Goblin", "Second Orc"]); had.push(t.fight.combatant.name); for (let i = 0; i < 6; i++) { const c = await t.endTurn(); if (t.fight.round > 1) break; had.push(c.name); if (c.name === "Aveline") t.equal("her turn, with the 3 AP, no longer Frozen", [t.ap(ave), !!ave.combatant.getFlag("twod12", "frozen")], [3, false]); await dismiss(t); }
        t.equal("the round: each once, she right after the ogre", had, ["Orc", "Durgan", "Ogre", "Aveline", "Goblin", "Second Orc"]); t.equal("then round 2", t.fight.round, 2);
      } }
    ]
  }
};
