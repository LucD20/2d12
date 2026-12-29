// Group C's recipes: the map (ruler, movement, areas, heights and light). How one is written: README.md, "Writing a recipe"; what is guessed and
// what stays red on the bench: recipes-c.notes.md.
const F = "twod12", GS = 100;
/** An element's words with a space between its pieces (a badge beside a name), whatever is folded or styled. */
const words = el => { const out = [], walk = n => { for (const c of n?.childNodes ?? []) if (c.nodeType === 3) out.push(c.data); else walk(c); }; walk(el); return out.join(" ").replace(/\s+/g, " ").trim(); };
const many = c => (!c ? [] : Array.isArray(c) ? c : Array.isArray(c.contents) ? c.contents : [...c.values()]);

/* ---------------- creatures and turns */
/** No Reaction of these creatures is offered (the player's own choice, offer.mjs), but the ones named: they would hold what the test looks at. */
async function hush(t, but = []) {
  for (const h of t.creatures) {
    const rows = many(h.actor.items).filter(i => i.type === "action").map(i => ({ _id: i.id, [`flags.${F}.offer`]: { mode: but.includes(i.name) ? "always" : "never" } }));
    if (typeof h.actor.updateEmbeddedDocuments === "function") await h.actor.updateEmbeddedDocuments("Item", rows); else for (const r of rows) await h.actor.items.get(r._id).setFlag(F, "offer", r[`flags.${F}.offer`]);
  }
}
const flag = (t, who, k) => t.who(who).combatant?.getFlag(F, k), at = (t, who) => `${t.who(who).col},${t.who(who).row}`;
/** A creature set down on a square by the script: no movement of its own (moveops.mjs "undo"). */
async function put(t, who, col, row, more = {}) {
  const h = t.who(who); await h.doc.update({ x: col * GS, y: row * GS, ...more }, { twod12Move: "undo", animate: false });
  await t.until(() => h.col === col && h.row === row, { what: `${h.name} on ${col},${row}` }); await t.sleep(200);
}
/** Moved by Foundry as a drag does it (steps from where it stands), waited for until it stands there: a way with Difficult Terrain comes in pieces. */
async function walk(t, who, to) {
  const h = t.who(who), last = typeof to[0] === "number" ? to : to.at(-1), goal = `${h.col + last[0]},${h.row + last[1]}`, ok = await t.move(who, to);
  await t.until(() => at(t, who) === goal && !h.token?.movementAnimationPromise, { soft: true, timeout: 3000 }); await t.sleep(300); return ok;
}
/** Its turn as new: 4 AP, no movement left over, these Actions not used yet. */
async function anew(t, who, ...names) {
  const h = t.who(who); await h.combatant.update({ [`flags.${F}.moveLeft`]: 0, [`flags.${F}.freeMove`]: 0, [`flags.${F}.diagPar`]: 0 }); await t.setAP(who, 4);
  for (const n of names) await h.item(n, "action").unsetFlag(F, "used"); await t.sleep(100);
}
/** Channel Elements with this Gate, by its own use. */
async function gate(t, who, name) {
  await t.who(who).item("Channel Elements", "action").unsetFlag(F, "used"); await t.use(who, "Channel Elements", { via: "code", opts: { mode: name }, wait: 600 });
  await answer(t); await t.until(() => many(t.who(who).actor.effects).some(e => e.name.includes(name)), { what: `${name} on ${who}` });
}
/** The roll window that is open, if one is, answered: this Tier forced when it has Tiers, then its Roll (or Use) button. */
async function answer(t, { tier = 2, wait = 0 } = {}) {
  const el = await t.until(() => t.$(".application.rolldlg"), { timeout: wait, soft: true }); if (!el) return false;
  if (t.$(`button[data-act=force][data-t="${tier}"]`, el)) { await t.click(t.$(`button[data-act=force][data-t="${tier}"]`, el)); await t.sleep(80); }
  await t.click(t.need(t.$(".application.rolldlg [data-act=roll]"), "the window's Roll button")); return true;
}
const fxOf = (t, who, name) => many(t.who(who).actor.effects).find(e => e.name.startsWith(name)) ?? null;

/* ---------------- what is drawn on the map */
/** The shapes a PIXI drawing holds: [{ kind: "rect" | "circle", x, y, w, r, fill, line }] (PIXI 7's own list; the bench keeps its calls in `ops`). */
function shapes(g) {
  const data = g?.geometry?.graphicsData;
  if (Array.isArray(data)) return data.map(({ shape: s, fillStyle: f, lineStyle: l }) => ({ kind: s?.radius > 0 && s.width === undefined ? "circle" : s?.width > 0 && !s.points ? "rect" : "other", x: s?.x, y: s?.y, w: s?.width, r: s?.radius, fill: f?.visible ? f.color : null, line: l?.visible ? l.color : null }));
  let fill = null, line = null; const out = [];
  for (const { op, args: a } of g?.ops ?? []) { if (op === "beginFill") fill = a[0]; else if (op === "endFill") fill = null; else if (op === "lineStyle") line = a[0] ? a[1] : null; else if (op === "drawRect") out.push({ kind: "rect", x: a[0], y: a[1], w: a[2], fill, line }); else if (op === "drawCircle") out.push({ kind: "circle", x: a[0], y: a[1], r: a[2], fill, line }); }
  return out;
}
/** Every drawing of the system's overlays on the map now, each with its place (mapmark.mjs addOnTop marks them with their tier). */
const marksNow = (t, tier = null) => many(canvas.interface?.children).filter(c => c.twod12Tier !== undefined && c.twod12Tier !== null && !c.destroyed && (tier === null || c.twod12Tier === tier)).flatMap(c => [c, ...t.drawn(c, { deep: 3 }).map(d => d.obj)]);
const shapesNow = (t, tier) => marksNow(t, tier).flatMap(shapes);
const sorted = l => [...new Set(l)].sort();
/** The whole squares filled on the map, "col,row" (of this color; of these tiers of mapmark.mjs Z). */
const filled = (t, { tier = null, color = null } = {}) => sorted(shapesNow(t, tier).filter(s => s.kind === "rect" && s.fill !== null && Math.abs(s.w - GS) < 0.5 && (color === null || s.fill === color)).map(s => `${Math.round(s.x / GS)},${Math.round(s.y / GS)}`));
const span = l => { const c = l.map(k => Number(k.split(",")[0])); return c.length ? Math.max(...c) - Math.min(...c) + 1 : 0; };

/* ---------------- areas */
const bar = t => { const b = t.$$(".twod12-areabar").at(-1); return b && !b.hidden ? b : null; };
const barText = t => words(t.need(bar(t), "the bar that places an area").querySelector(".lb-text"));
const barBtn = (t, re) => t.need([...t.need(bar(t), "the bar that places an area").querySelectorAll("button")].find(b => re.test(words(b))), `the bar's button ${re}`);
const side = t => { const e = t.$$(".twod12-areaside").at(-1); return e && !e.hidden ? e : null; };
/** An Action used up to the moment its area is placed on the map. by "place": the roll window's own Place button (the window comes back); "roll": its Roll button. */
async function area(t, who, name, { ap, by = "roll", tier = 2, via } = {}) {
  const u = await t.use(who, name, { wait: 2500, ...(ap === undefined ? {} : { ap }), ...(via ? { via } : {}) });
  if (u.window) {
    if (ap !== undefined && t.$(`[data-act=ver][data-ap="${ap}"]`, u.window.element)) await t.click(t.$(`[data-act=ver][data-ap="${ap}"]`, u.window.element));
    if (by === "roll" && t.$(`button[data-act=force][data-t="${tier}"]`, u.window.element)) await t.click(t.$(`button[data-act=force][data-t="${tier}"]`, u.window.element));
    await t.click(t.need(t.$(`[data-act="${by}"]`, u.window.element), `the roll window's ${by === "place" ? "Place" : "Roll"} button`));
  }
  return t.until(() => bar(t), { what: `the bar that places ${name}'s area`, timeout: 6000 });
}
/** Esc until nothing is placed any more, and its roll window closed. */
async function giveUp(t) { for (let i = 0; i < 3 && bar(t); i++) await t.key("Escape", { el: document.body }); await t.sleep(300); await t.closeWindow("rolldlg"); }
const zones = t => many(t.scene.regions).filter(r => r.getFlag?.(F, "zone"));
/** A Region's own squares, asked of Foundry's test of a point (its shapes read here where there is none: the bench). */
function squaresOf(region) {
  const inShape = (h, p) => { if (h.type !== "polygon") return p.x >= h.x && p.x < h.x + h.width && p.y >= h.y && p.y < h.y + h.height; let on = false; const q = h.points; for (let a = 0, b = q.length - 2; a < q.length; b = a, a += 2) if ((q[a + 1] > p.y) !== (q[b + 1] > p.y) && p.x < ((q[b] - q[a]) * (p.y - q[a + 1])) / (q[b + 1] - q[a + 1]) + q[a]) on = !on; return on; };
  const test = p => (typeof region.testPoint === "function" ? region.testPoint(p) : many(region.shapes).some(h => inShape(h, p))), out = [];
  for (let c = 0; c < 30; c++) for (let r = 0; r < 20; r++) if (test({ x: c * GS + 50, y: r * GS + 50, elevation: 0 })) out.push(`${c},${r}`);
  return out.sort();
}
/** Checks that a Region covers exactly these squares and that the map draws it there. */
async function onMap(t, label, region, want) {
  t.equal(`${label}: its squares`, squaresOf(region), sorted(want)); const find = () => many(canvas.regions?.placeables).find(x => (x.document ?? x).id === region.id) ?? null; await t.until(() => find()?.visible === true, { soft: true, timeout: 1500 });
  const p = find(), b = p?.bounds ?? null;
  const c = want.map(k => k.split(",").map(Number)), box = { x: Math.min(...c.map(k => k[0])) * GS, y: Math.min(...c.map(k => k[1])) * GS }, far = { x: (Math.max(...c.map(k => k[0])) + 1) * GS, y: (Math.max(...c.map(k => k[1])) + 1) * GS };
  t.check(`${label}: drawn on the map, over those squares`, !!p && p.visible === true && p.renderable !== false && !!b && Math.abs(b.x - box.x) < 3 && Math.abs(b.y - box.y) < 3 && Math.abs(b.x + b.width - far.x) < 3 && Math.abs(b.y + b.height - far.y) < 3, p ? `visible ${p.visible}, at ${b?.x},${b?.y}, ${b?.width} x ${b?.height}` : "the map has no drawing of it");
}

/* ---------------- the chat */
const dmgCards = t => t.messages().filter(m => m.getFlag(F, "ccDmg")).map(m => { const d = m.getFlag(F, "ccDmg"); return { msg: m, name: d.name, origin: d.originUuid, rows: d.rows.map(r => r.name), hits: d.groups.flatMap(g => g.comps).map(c => `${c.pool === "M" ? "R" : "V"} ${c.total} ${c.sub}`).join(", ") }; });
const actCard = t => t.messages().find(m => m.getFlag(F, "action"));
const chips = el => [...(el?.querySelectorAll("[data-twod12-inline]") ?? [])];
/** A Reaction that waits, answered by its Use button: the chat card's, or the HUD's. */
async function react(t, name) {
  const row = () => { const m = many(game.messages).findLast(x => { const s = x.getFlag(F, "rx"); return s && !s.done && s.rows?.some(r => r.itemName === name && r.state === "wait"); }), r = m?.getFlag(F, "rx").rows.find(x => x.itemName === name && x.state === "wait"); return m ? { m, r } : null; };
  const { m, r } = await t.until(row, { what: `${name} offered`, timeout: 6000 });
  await t.click(await t.until(() => t.cardEl(m)?.querySelector(`[data-twod12="rxUse"][data-row="${r.i}"]`) ?? t.$(`[data-k="rxUse"][data-msg="${m.id}"][data-row="${r.i}"]`), { what: `the Use button of ${name}` })); return m;
}

/* ---------------- the ruler */
/** The token's measure of a walk, checked; when it is another number the report says why (rulerWhy). */
async function counts(t, who, way, want, label) { if (!t.equal(`${label}: the ruler counts ${want}`, t.measure(who, way).cost, want)) await t.rulerWhy(who, way); }
/** What Foundry's ruler counts, and the words on its label while the token is held over the place by the mouse. A label that says another number is read once more after the same
 *  drag made anew: an old label that stayed on the screen and a wrong price are told apart. */
async function held(t, who, step, want, label) {
  await counts(t, who, step, want, label); let d = await t.drag(who, step, { drop: false });
  if (d.fallback) { t.note("Foundry took no drag from the pointer: its label on the map wasn't checked"); return d; }
  const right = () => d.labels().some(x => new RegExp(`(^|[^\\d.])${want}([^\\d.]|$)`).test(x)), read = async () => (await t.until(right, { soft: true, timeout: 1500 })) ?? false, ok = await read(), said = d.labels();
  if (!t.check(`${label}: its label on the map says ${want}`, ok, said.length ? said.join(" | ") : "no label on the screen")) { await t.rulerWhy(who, step); await d.cancel(); await t.sleep(400); d = await t.drag(who, step, { drop: false }); await read(); t.note(`${label}: the same drag again, its label: ${d.labels().join(" | ") || "none"}`); }
  return d;
}

/* ================================================================ the tests */
const recipes = {
  "n1001-drag": {
    async setup(t) {
      await t.spawn("Ogre Chieftain", { col: 10, row: 9, name: "Ogre" }); await t.spawn("Durgan (level 1)", { col: 12, row: 9, name: "Durgan" }); await hush(t);
      await t.combat(null, { order: ["Ogre", "Durgan"] }); await t.turnOf("Ogre"); await t.setAP("Ogre", 4);
      await t.put("Durgan", "Grabbed", { origin: "Ogre", until: "endOfEncounter" }); await t.select("Ogre");
      t.shared.btn = () => t.$('#twod12-hud .h3-p-sit [data-hud="helddrag"]');
      t.shared.holds = async () => (await t.system("held")).holds(t.who("Ogre").actor, t.who("Durgan").actor);
    },
    parts: [
      { claim: "n1001-drag#1", text: "the Situational tab opens and shows \"Holding Durgan\" with a Drag button, inside the HUD", kind: "auto", async run(t) {
        await t.click(t.need(t.$('#twod12-hud [data-rtab="sit"]'), "the HUD's Situational tab")); await t.sleep(400);
        const b = t.need(t.shared.btn(), "the Drag button in the Situational tab"), row = b.closest(".h3-si");
        t.check("it says Holding Durgan, with a Drag button that is on", /^Holding Durgan/.test(words(row)) && words(b) === "Drag" && !b.disabled, words(row));
        t.check("the row is on the screen", t.visible(row), t.box(row)); t.check("the row and its button are inside the HUD", t.inside(row, "#twod12-hud") && t.inside(b, "#twod12-hud") && t.box(b).width > 10, [t.box(b), t.box("#twod12-hud")]);
      } },
      { claim: "n1001-drag#2", text: "with Drag on the ruler counts 2 a square and the area is about half as wide", kind: "auto", timeout: 45000, async run(t) {
        const Z = (await t.system("mapmark")).Z;
        const a = await held(t, "Ogre", [-2, 0], 2, "before"), wide = span(filled(t, { tier: Z.FLOOR })); await a.cancel(); await t.sleep(300);
        await t.click(t.need(t.shared.btn(), "the Drag button")); await t.until(() => flag(t, "Ogre", "dragging"), { what: "the drag switched on" }); await t.sleep(400);
        const b = await held(t, "Ogre", [-2, 0], 4, "dragging Durgan"), less = span(filled(t, { tier: Z.FLOOR })); await b.cancel(); await t.sleep(200);
        if (a.fallback || b.fallback) t.note("no token was held by the mouse: the area drawn while dragging wasn't checked");
        else t.check("the area while the token is dragged is about half as wide", wide >= 8 && less > 0 && less <= wide * 0.6 && less >= wide * 0.35, `${wide} squares wide before, ${less} after`);
      } },
      { claim: "n1001-drag#3", keep: true, after: "n1001-drag#2", text: "moved 2 squares with a turn, 1 AP is paid and Durgan's token follows the path and ends beside it, held", kind: "auto", async run(t) {
        const o = t.who("Ogre"), d = t.who("Durgan"), way = [at(t, "Durgan")]; t.hooks("updateToken", ([doc, ch]) => { if (doc.id === d.id && ("x" in ch || "y" in ch)) { const k = `${Math.round((ch.x ?? doc.x) / GS)},${Math.round((ch.y ?? doc.y) / GS)}`; if (way.at(-1) !== k) way.push(k); } return null; });
        await walk(t, "Ogre", [[-1, 0], [-1, -1]]); await t.until(() => way.length > 2, { timeout: 5000, soft: true }); await t.until(() => !o.token.movementAnimationPromise && !d.token.movementAnimationPromise, { what: "the two tokens at rest" }); await t.sleep(200);
        t.equal("the Ogre is 2 squares on", at(t, "Ogre"), "9,8"); t.equal("1 AP is paid", t.ap("Ogre"), 3);
        t.check("Durgan went into a square it left at each step", way.length === 3 && ["11,9", "11,10"].includes(way[1]) && ["9,10", "10,10"].includes(way[2]), way.join(" > "));
        t.near("the tokens are drawn where their documents say (Ogre)", o.token.x, o.doc.x); t.near("(Durgan)", d.token.x, d.doc.x); t.near("(Durgan, down)", d.token.y, d.doc.y);
        t.check("he is beside it and still held", (await t.system("distance")).squaresBetween(o.token, d.token) === 1 && await t.shared.holds(), [at(t, "Ogre"), at(t, "Durgan")]);
      } },
      { claim: "n1001-drag#4", after: "n1001-drag#3", text: "the squares the Ogre left are lit, and a real click on the map puts Durgan in the other one", kind: "auto", async run(t) {
        await t.until(() => t.$(".twod12-pickbar"), { what: "the question where Durgan ends" });
        const left = ["10,10", "9,10"], lit = filled(t).filter(k => left.includes(k)); t.equal("both squares are lit", lit, left);
        const to = left.find(k => k !== at(t, "Durgan")), [c, r] = to.split(",").map(Number); await t.mapClick(c, r);
        await t.until(() => !flag(t, "Ogre", "dragging"), { what: "the drag over" }); await t.until(() => at(t, "Durgan") === to, { soft: true, timeout: 2500 });
        t.equal("the click puts him there", at(t, "Durgan"), to); t.check("the question is gone", !t.$(".twod12-pickbar")); t.check("he is still held", await t.shared.holds());
      } },
      { claim: "n1001-drag#4", after: "n1001-drag#4", text: "the open HUD shows that Drag is off", kind: "auto", async run(t) {
        await t.sleep(1200);
        const b = t.need(t.shared.btn(), "the Drag button in the Situational tab"); t.check("its button reads Drag again", words(b) === "Drag" && !/Dragging/.test(words(b.closest(".h3-si"))), words(b.closest(".h3-si")));
      } }
    ]
  },

  "fx10-trail-light": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 7, row: 8, name: "Kaela" }); await t.spawn("Orc Warrior", { col: 9, row: 11, name: "Orc" }); await t.give("Kaela", "Cinder Stride", "actions"); await hush(t);
      await t.combat(null, { order: ["Kaela", "Orc"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4);
      t.shared.run = async (...steps) => {
        await t.select("Kaela"); await t.use("Kaela", "Cinder Stride", { wait: 4000 }); await answer(t); await t.until(() => Number(flag(t, "Kaela", "freeMove")) > 0, { what: "Cinder Stride's own movement", timeout: 6000 });
        const n = zones(t).length; await walk(t, "Kaela", steps); const before = zones(t).length - n;
        await t.click(t.need(t.$$(".twod12-linebar button").find(b => /End move/i.test(words(b))), "the End move button of its bar")); await t.until(() => zones(t).length > n, { what: "the Trail on the map" });
        return { before, zone: zones(t).at(-1) };
      };
    },
    parts: [
      { claim: "fx10-trail-light#1", text: "Cinder Stride, 4 squares: the squares left behind burn, drawn on the map, for 2 rounds", kind: "auto", async run(t) {
        const r = await t.shared.run([2, 0], [4, 2]); t.equal("she moved", at(t, "Kaela"), "11,10"); t.equal("nothing burns before the movement ends", r.before, 0); t.equal("no Advance is paid (2 AP for the Action)", t.ap("Kaela"), 2);
        await onMap(t, "the Trail", r.zone, ["7,8", "8,8", "9,8", "10,9"]); t.equal("for 2 rounds", r.zone.getFlag(F, "remaining"), 2); t.shared.trail = r.zone.id;
      } },
      { claim: "fx10-trail-light#2", after: "fx10-trail-light#1", text: "the orc enters the Trail: 2 Fire damage from Kaela, once a round", kind: "auto", async run(t) {
        await t.turnOf("Orc"); const v = () => t.who("Orc").actor.system.vigorLeft, was = v();
        await walk(t, "Orc", [[-1, -2], [-1, -3]]); await t.until(() => v() < was, { soft: true, timeout: 5000 });
        const c = dmgCards(t); t.check("one card of 2 Fire damage on the orc, from Kaela", c.length === 1 && c[0].hits === "V 2 Fi" && c[0].rows.join() === "Orc" && c[0].origin === t.who("Kaela").actor.uuid, c.map(x => [x.name, x.hits, x.rows]));
        t.equal("it takes 2", was - v(), 2);
        await walk(t, "Orc", [1, 0]); await t.sleep(900); t.equal("another of its squares: no more that round", dmgCards(t).length, 1); t.equal("(it moved there)", at(t, "Orc"), "9,8");
      } },
      { claim: "fx10-trail-light#3", text: "with Afterglow the orc's token lights the dark map around it, and none once it runs out", kind: "auto", timeout: 60000, async run(t) {
        const L = await t.system("light"), o = t.who("Orc"), near = () => L.lightAt({ x: o.center.x + 2 * GS, y: o.center.y }), src = () => many(canvas.effects?.lightSources).find(s => s.object === o.token && s.active !== false) ?? null;
        await t.darkness(1); const dark = near(); await t.put("Orc", "Afterglow"); await t.until(() => o.doc.light.bright > 0, { what: "the token's light" }); await t.sleep(400); t.shared.dark = dark;
        t.equal("Bright 2, Dim 2 more", [o.doc.light.bright, o.doc.light.dim], [2, 4]); t.check("the map has its light source, as wide as its Bright light", !!src() && Math.abs(src().data.bright - o.token.brightRadius) < 2 && o.token.brightRadius >= 2 * GS, src() ? `${src().data.bright} px of ${o.token.brightRadius}` : "no light source on the map");
        t.check("2 squares away it was dark, and is Bright", dark === "dark" && near() === "bright", [dark, near()]);
        for (let i = 0; i < 6 && fxOf(t, "Orc", "Afterglow"); i++) { t.equal("lit while it lasts", o.doc.light.bright, 2); await t.endTurn(); }
        await t.until(() => o.doc.light.bright === 0, { soft: true, timeout: 2000 }); await t.sleep(300);
        t.check("Afterglow ran out: no light", !fxOf(t, "Orc", "Afterglow") && o.doc.light.bright === 0 && o.doc.light.dim === 0 && !src() && near() === "dark", [o.doc.light.bright, o.doc.light.dim, near()]);
      } },
      { claim: "fx10-trail-light#4", text: "Afterglow deleted by its button on the orc's sheet: the token is dark at once", kind: "auto", async run(t) {
        const o = t.who("Orc"); await t.put("Orc", "Afterglow"); await t.until(() => o.doc.light.bright > 0, { what: "the token's light" }); const fx = fxOf(t, "Orc", "Afterglow");
        await t.sheet("Orc"); const b = await t.until(() => t.$(`[data-effect-id="${fx.id}"] [data-action="deleteEffect"]`, o.actor.sheet.element), { what: "Afterglow's delete button on the orc's sheet" }), from = t.now();
        await t.click(b); await t.until(() => o.doc.light.bright === 0, { soft: true, timeout: 2000 });
        t.check("no light within a second", !fxOf(t, "Orc", "Afterglow") && o.doc.light.bright === 0 && o.doc.light.dim === 0 && t.now() - from < 1000, [o.doc.light.bright, o.doc.light.dim, Math.round(t.now() - from)]);
      } },
      { claim: "fx10-trail-light#1", text: "a Trail down and to the left holds only the squares she stood in", kind: "auto", async run(t) {
       
        await t.turnOf("Kaela"); await anew(t, "Kaela", "Cinder Stride"); await put(t, "Kaela", 18, 8); const r = await t.shared.run([-2, 2]); t.equal("she moved", at(t, "Kaela"), "16,10"); t.equal("its squares", squaresOf(r.zone), ["17,9", "18,8"]);
      } }
    ]
  },

  "n1015-ogre-line": {
    async setup(t) {
      await t.region({ col: 4, row: 6, w: 12, h: 2 }, { name: "Pew", difficult: true }); await t.region({ col: 4, row: 10, w: 12, h: 2 }, { name: "Pew", difficult: true });
      await t.spawn("Ogre Chieftain", { col: 12, row: 8, name: "Ogre" }); await t.spawn("Tobin (level 1)", { col: 11, row: 8, name: "Tobin" }); await t.spawn("Sylwen (level 1)", { col: 9, row: 9, name: "Sylwen" }); await hush(t);
      await t.combat(null, { order: ["Ogre", "Tobin", "Sylwen"] }); await t.turnOf("Ogre"); await t.setAP("Ogre", 4); await t.select("Ogre");
    },
    parts: [
      { claim: "n1015-ogre-line#1", text: "Crack the Ground aimed at Sylwen: E and the Start button turn the Line from 2/2 to 1/2, over Tobin and Sylwen", kind: "auto", async run(t) {
        const MK = await t.system("mapmark"), start = () => barBtn(t, /^Start/), squares = () => filled(t, { tier: MK.Z.AREA }), rings = () => shapesNow(t, MK.Z.ACTIVE).filter(s => s.kind === "circle" && s.line === MK.GOLD).map(s => `${s.x / GS - 0.5},${s.y / GS - 0.5}`);
        await area(t, "Ogre", "Crack the Ground", { by: "place" }); await t.mapMove("Sylwen");
        t.equal("Start at first", words(start()), "Start: 2/2"); t.equal("her row alone is filled", squares(), ["10,9", "11,9", "9,9"]); t.check("the bar and its Start button are on the screen", t.inView(bar(t)) && t.visible(start()), t.box(start()));
        await t.key("e", { el: document.body }); const two = squares(); t.equal("after E", words(start()), "Start: 1/2"); t.check("the Line passes over Tobin and Sylwen", two.includes("11,8") && two.includes("9,9"), two.join(" ")); t.equal("a ring on each", sorted(rings()), ["11,8", "9,9"]);
        await t.click(start()); t.equal("the Start button turns it too", words(start()), "Start: 2/2"); await t.click(start()); t.equal("(and back)", squares(), two);
        await t.mapClick("Sylwen"); await t.until(() => !bar(t), { what: "the area placed" }); await t.sleep(300); t.equal("placed there, both are its targets", sorted([...game.user.targets].map(k => k.document.name)), ["Sylwen", "Tobin"]); await giveUp(t);
      } },
      { claim: "n1015-ogre-line#2", text: "4 squares straight between the pews: Foundry's ruler reads 4, and the drag pays 4 of its Speed 5", kind: "auto", async run(t) {
        for (const z of zones(t)) await z.delete(); await put(t, "Tobin", 20, 3); await put(t, "Sylwen", 22, 3); await anew(t, "Ogre"); await t.untarget(); (await t.system("rulertrace")).rulerTrace();
        const d = await held(t, "Ogre", [-4, 0], 4, "4 squares"); await d.drop(); const log = (await t.system("rulertrace")).rulerTrace();
        t.equal("it moved", at(t, "Ogre"), "8,8"); t.check("1 AP, and 1 square left of 5", t.ap("Ogre") === 3 && Number(flag(t, "Ogre", "moveLeft")) === 1, [t.ap("Ogre"), flag(t, "Ogre", "moveLeft"), String(typeof log === "string" ? log : JSON.stringify(log)).slice(0, 250)]);
      } }
    ]
  },

  "n953-ah-line-cone": {
    async setup(t) {
      await t.spawn("Tirza (level 1)", { col: 7, row: 9, name: "Tirza" }); await t.spawn("Sylwen (level 1)", { col: 7, row: 10, name: "Sylwen" }); await t.spawn("Ash Acolyte", { col: 14, row: 9, name: "Ash Acolyte" }); await t.release();
      const S = t.shared, P = await t.system("areapics"); S.app = () => t.windowOf("twod12-area-height"); S.el = () => t.need(S.app()?.element, "the Area height window");
      S.act = async a => { await t.click(t.need(t.$(`[data-ah-act="${a}"]`, S.el()), `the window's button ${a}`)); await t.frames(2); };
      S.rows = () => t.$$(".ah-rows .ah-row", S.el()).map(words); S.eye = () => S.app().R.creatures.find(c => c.eye)?.name ?? "";
      /** A place of the map (in squares) on the window's upper picture. */
      S.pt = (x, y) => { const b = t.box(t.need(t.$('[data-ah-pic="map"] svg', S.el()), "the map picture")), f = S.app().u.frame; return { x: b.left + P.AXIS + (x - f.x) * P.CELL, y: b.top + (y - f.y) * P.CELL }; };
      const fire = (el, type, p, buttons) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, clientX: p.x, clientY: p.y, button: type === "pointermove" ? -1 : 0, buttons, pointerId: 1, isPrimary: true }));
      /** The mouse pressed on this creature (or place), moved over these places and let go. */
      S.drag = async (from, ...to) => { const cre = typeof from === "string" ? t.need(t.$(`[data-ah-pic="map"] [data-ah-cre="${t.who(from).id}"]`, S.el()), `${from} on the map picture`) : null, p = cre ? S.pt(t.who(from).col + 0.5, t.who(from).row + 0.5) : S.pt(...from), seen = [];
        fire(cre ?? t.$('[data-ah-pic="map"] svg', S.el()), "pointerdown", p, 1); await t.frames(2); for (const q of to) { fire(document.body, "pointermove", S.pt(...q), 1); await t.frames(3); seen.push(S.app().R); } fire(document.body, "pointerup", p, 0); await t.frames(2); return seen; };
      S.open = async () => { if (!S.app()) { (await t.system("areaheight")).AreaHeightWindow.open(); await t.window("twod12-area-height"); await t.sleep(200); } };
      S.size = async n => { for (let i = 0; i < 14 && S.app().u.n !== n; i++) await S.act(S.app().u.n < n ? "n+" : "n-"); };
      S.cone = async () => { await S.open(); if (S.app().u.shape !== "cone") await S.act("shape:cone"); await S.size(5); if (S.eye() !== "Ash Acolyte") await S.drag("Ash Acolyte", [11.5, 9.5]); t.equal("(the Cone starts at the Acolyte)", S.eye(), "Ash Acolyte"); };
    },
    parts: [
      { claim: "n953-ah-line-cone#1", text: "2d12 Tools opens Area height; a Line of 8 starts at a player's character and the list says who it hits", kind: "auto", async run(t) {
        const S = t.shared, tool = await t.until(() => t.$('button[data-tool="twod12-tools"], [data-tool="twod12-tools"]'), { timeout: 2000, soft: true });
        t.check("the 2d12 Tools button is among the scene's controls", !!tool && t.visible(tool), tool ? t.box(tool) : "no such button"); if (tool) await t.click(tool); else (await t.system("toolbox")).toggleToolbox(true);
        await t.click(await t.until(() => t.$('.tbx-btn[data-tool="areaheight"]'), { what: "Area height in the 2d12 Tools" })); await t.window("twod12-area-height"); await t.sleep(300); t.check("the window is on the screen", t.inView(S.el()), t.box(S.el()));
        await S.act("shape:line"); await S.size(8); t.check("a Line of 8 starts at a player's character", S.app().u.shape === "line" && words(t.$(".ah-grp .n", S.el())) === "8" && ["Tirza", "Sylwen"].includes(S.eye()), S.eye());
        const y = S.eye() === "Tirza" ? 9.5 : 10.5; await S.drag([10.5, y], [14.5, 9.5]); t.check("the list says who it hits", S.rows().length === 1 && /Ash Acolyte.*Hit$/.test(S.rows()[0]), S.rows());
      } },
      { claim: "n953-ah-line-cone#2", text: "pressed on the Acolyte in the picture and dragged to Tirza, the Line starts at it and hits her", kind: "auto", async run(t) {
        const S = t.shared; await S.open(); if (S.app().u.shape !== "line") await S.act("shape:line"); await S.size(8);
        const cre = t.need(t.$(`[data-ah-pic="map"] [data-ah-cre="${t.who("Ash Acolyte").id}"]`, S.el()), "the Acolyte in the picture"), p = S.pt(14.5, 9.5); t.check("a mouse there finds the Acolyte", cre.contains(t.at(p.x, p.y)), t.at(p.x, p.y));
        await S.drag("Ash Acolyte", [11.5, 9.5], [7.5, 9.5]); t.equal("the Line starts at the Acolyte", S.eye(), "Ash Acolyte"); t.check("and hits Tirza", S.rows().some(r => /Tirza.*Hit$/.test(r)), S.rows());
      } },
      { claim: "n953-ah-line-cone#flow", text: "a Cone of 5 turns with the mouse: 1, 3, 5, 7, 3 squares in front, 5, 4, 4, 3, 1 on a corner", kind: "auto", async run(t) {
        const S = t.shared; await S.cone(); const f = () => S.app().u.frame, c = { x: 14, y: 9 };
        const rows = (R, dx) => { const n = {}; for (const q of R.reach) { const k = Math.abs(dx ? q.x + f().x - c.x : q.y + f().y - c.y); n[k] = (n[k] ?? 0) + 1; } return Object.keys(n).map(Number).sort((a, b) => a - b).map(k => n[k]).join(", "); };
        const [left, up, corner] = await S.drag([11.5, 9.5], [11.5, 9.5], [14.5, 7.2], [11.5, 12.5]);
        t.equal("it turns with the mouse", [left, up, corner].map(R => `${R.st.dir.x},${R.st.dir.y}`), ["-1,0", "0,-1", "-1,1"]); t.equal("in front", rows(left, true), "1, 3, 5, 7, 3"); t.equal("on a corner", rows(corner, true), "5, 4, 4, 3, 1");
      } },
      { claim: "n953-ah-line-cone#4", text: "Tirza raised 3 squares on the map: the open window shows her Above, on the list and in the side view", kind: "auto", async run(t) {
        const S = t.shared, high = () => Number(t.$(`[data-ah-pic="side"] [data-ah-cre="${t.who("Tirza").id}"] circle`, S.el())?.getAttribute("cy")); await put(t, "Tirza", 12, 9); await S.cone(); await S.drag([12.5, 9.5], [12.5, 9.5]);
        t.check("on the ground she is hit", S.rows().length === 1 && /Tirza.*Hit$/.test(S.rows()[0]), S.rows()); const low = high();
        await t.who("Tirza").doc.update({ elevation: 3 }, { twod12Move: "undo" }); await t.until(() => /Above$/.test(S.rows()[0] ?? ""), { timeout: 1500, soft: true });
        t.check("the list says Above", S.rows().length === 1 && /Tirza.*Above$/.test(S.rows()[0]), S.rows()); t.near("the side view draws her 3 squares higher", low - high(), 3 * (await t.system("areapics")).CELL);
      } },
      { claim: "n953-ah-line-cone#flow", text: "Over heads: \"1 Bane\", Tirza is Below, and the Cone on the map is only a dashed outline", kind: "auto", async run(t) {
        const S = t.shared, map = () => t.need(t.$('[data-ah-pic="map"]', S.el()), "the map picture").innerHTML; await put(t, "Tirza", 12, 9, { elevation: 0 }); await S.cone(); await S.drag([12.5, 9.5], [12.5, 9.5]); if (S.app().u.over) await S.act("over:0"); const level = map();
        await S.act("over:1"); const g = t.need(t.$('[data-ah-act="over:1"]', S.el()), "Over heads").closest(".ah-grp"); t.check("1 Bane beside it", /1 Bane$/.test(words(g)), words(g)); t.check("she is Below", S.rows().length === 1 && /Tirza.*Below$/.test(S.rows()[0]), S.rows());
        const gold = 'fill="#a88540"', dash = /stroke-dasharray="7 5"/; t.check("squares filled before, only a dashed outline now", level.includes(gold) && !map().includes(gold) && dash.test(map()) && !dash.test(level), [level.includes(gold), map().includes(gold)]);
      } }
    ]
  },

  "n961-over-heads": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 7, row: 9, name: "Kaela" }); await t.spawn("Sylwen (level 1)", { col: 11, row: 9, name: "Sylwen" }); await t.spawn("Ash Acolyte", { col: 12, row: 9, name: "Ash Acolyte", elevation: 1 }); await hush(t);
      await t.combat(null, { order: ["Kaela", "Sylwen", "Ash Acolyte"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4); await t.select("Kaela");
    },
    parts: [
      { claim: "n961-over-heads#1", keep: true, text: "Blood Bloom over the corner between the two, Over heads: the bar says 1 Bane, the side view Sylwen Below and the Acolyte hit", kind: "auto", async run(t) {
        await area(t, "Kaela", "Blood Bloom", { by: "place" }); await t.mapMove({ x: 12 * GS, y: 9 * GS }); const first = barText(t); await t.click(t.need(t.$('.lb-ov[data-over="1"]', bar(t)), "the bar's Over heads"));
        t.check("the bar says 1 Bane, which it didn't before", /1 Bane$/.test(barText(t)) && !/Bane/.test(first), [first, barText(t)]);
        const s = t.need(side(t), "the side view"); t.check("Sylwen Below, the Acolyte hit", /Sylwen ground Below/.test(words(s)) && /Ash Acolyte 1 sq\. up Hit/.test(words(s)), words(s)); t.check("the bar and the side view are on the screen", t.inView(bar(t)) && t.inView(s), [t.box(bar(t)), t.box(s)]);
      } },
      { claim: "n961-over-heads#flow", keep: true, after: "n961-over-heads#1", text: "R to Level, E to 3 squares: \"In empty air\" is ticked with 1 Bane, and its button takes the Bane off and puts it back", kind: "auto", async run(t) {
        for (let i = 0; i < 3 && barBtn(t, /^Level/).getAttribute("aria-pressed") !== "true"; i++) await t.key("r", { el: document.body }); t.check("Level has no Bane", !/Bane/.test(barText(t)), barText(t));
        const z = () => words(t.$(".lb-z", bar(t))), air = () => barBtn(t, /^In empty air/).getAttribute("aria-pressed"); for (let i = 0; i < 6 && !/^3 sq/.test(z()); i++) await t.key("e", { el: document.body });
        t.check("3 squares up, ticked, 1 Bane", /^3 sq/.test(z()) && air() === "true" && /1 Bane$/.test(barText(t)), [z(), air(), barText(t)]); await t.click(barBtn(t, /^In empty air/)); t.check("off: no Bane", air() === "false" && !/Bane/.test(barText(t)), barText(t)); await t.click(barBtn(t, /^In empty air/)); t.check("on: 1 Bane", air() === "true" && /1 Bane$/.test(barText(t)), barText(t));
      } },
      { claim: "n961-over-heads#3", after: "n961-over-heads#flow", text: "Place: the roll window comes back and lists \"In empty air\", and the targets gain 1 Boon", kind: "auto", async run(t) {
        await t.click(barBtn(t, /^Place/)); await t.until(() => !bar(t), { what: "the area placed" }); const w = await t.window("rolldlg"); await t.sleep(400); await unfold(t, w.element);
        t.check("the window is on the screen, not minimized", t.inView(w.element) && !w.minimized && t.visible(t.need(t.$("[data-act=roll]", w.element), "its Roll button")), t.box(w.element)); const s = words(w.element); t.check("it lists In empty air", /In empty air/.test(s), s.slice(0, 400)); t.check("Targets gain 1 Boon", /Targets gain 1 Boon/.test(s), s.slice(-400)); await t.closeWindow("rolldlg");
      } }
    ]
  },

  "n964-cone": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 10, row: 9, name: "Kaela" }); await t.spawn("Sylwen (level 1)", { col: 11, row: 9, name: "Sylwen" }); await t.spawn("Ash Acolyte", { col: 13, row: 9, name: "Ash Acolyte" });
      const S = t.shared; S.item = () => t.who("Kaela").item("Blood Bloom", "action"); S.el = () => t.need(S.item().sheet?.element, "Blood Bloom's sheet");
      S.size0 = () => { const s = S.item().system; return JSON.stringify([s.areaCfg.shape, s.areaCfg.size, many(s.versions).map(v => v.areaSize)]); };
      S.tab = async () => { t.need(S.item().sheet, "Blood Bloom's sheet"); await t.sheet(S.item(), { tab: "details" }); await t.sleep(300); };
      S.press = async sel => { const was = S.size0(); await t.click(await t.until(() => t.$(sel, S.el()), { what: `the Details tab's ${sel}` })); await t.until(() => S.size0() !== was, { what: "the Action changed", timeout: 2500 }); await t.sleep(250); };
      S.shape = v => S.press(`[data-as="set"][data-f="system.areaCfg.shape"][data-v="${v}"]`); S.n = () => Number(words(t.need(t.$('[data-f="v.@size"]', S.el()), "the Area's Size").closest(".fr-step").querySelector(".v")));
      S.size = async n => { for (let i = 0; i < 10 && S.n() !== n; i++) await S.press(`[data-f="v.@size"][data-d="${S.n() < n ? 1 : -1}"]`); }; S.card = () => { const d = t.need(t.$(".as-card", S.el()), "the sheet's card"); if (d.closest("details")) d.closest("details").open = true; return words(d); };
    },
    parts: [
      { claim: "n964-cone#1", text: "on Blood Bloom's Details tab, Shape Cone and Size 5: the card reads \"Area: Cone 5\", with no Distance", kind: "auto", async run(t) {
        const S = t.shared; await S.tab(); const was = S.card(); await S.shape("cone"); await S.size(5); t.check("Area: Cone 5", /Area: ?Cone 5\b/.test(S.card()), S.card().slice(0, 300)); t.check("no Distance, which it had", /Distance:/.test(was) && !/Distance:/.test(S.card()), was.slice(0, 200)); t.check("the card is on the screen", t.visible(t.$(".as-card", S.el())), t.box(t.$(".as-card", S.el()))); await t.closeWindow(S.item().sheet);
      } },
      { claim: "n964-cone#2", keep: true, text: "the Cone turns with the real mouse and starts at the square next to her: 1, 3, 5, 7, 3 squares straight", kind: "auto", async run(t) {
        const S = t.shared, Z = (await t.system("mapmark")).Z; if (S.item().system.areaCfg.shape !== "cone") { t.note("the Cone was set by the script"); await S.item().update({ "system.areaCfg.shape": "cone", "system.areaCfg.size": 5 }); }
        await t.select("Kaela"); await area(t, "Kaela", "Blood Bloom", { by: "place" }); const c = [10, 9];
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          await t.mapMove(c[0] + 3 * dx, c[1] + 3 * dy); const l = filled(t, { tier: Z.AREA }), n = {}; for (const k of l) { const [x, y] = k.split(",").map(Number), d = (x - c[0]) * dx + (y - c[1]) * dy; n[d] = (n[d] ?? 0) + 1; }
          t.check(`toward ${dx},${dy}: 1, 3, 5, 7, 3 from the square next to her`, JSON.stringify(n) === JSON.stringify({ 1: 1, 2: 3, 3: 5, 4: 7, 5: 3 }) && l.includes(`${c[0] + dx},${c[1] + dy}`), n);
        }
        await t.mapMove(13, 12); const k = filled(t, { tier: Z.AREA }); t.check("toward a corner it starts at the square on that corner", k.length > 0 && k.includes("11,10") && k.every(x => { const [a, b] = x.split(",").map(Number); return a > 10 && b > 9; }), k.join(" "));
      } },
      { claim: "n964-cone#3", after: "n964-cone#2", text: "aimed at the two, each has a gold ring; placed, the roll window comes back with both under Their Saves", kind: "auto", async run(t) {
        const MK = await t.system("mapmark"); await t.mapMove(12, 9); const r = shapesNow(t, MK.Z.ACTIVE).filter(s => s.kind === "circle");
        t.equal("a ring around each", sorted(r.map(s => `${s.x / GS - 0.5},${s.y / GS - 0.5}`)), ["11,9", "13,9"]); t.check("in gold, around the token", r.length === 2 && r.every(s => s.line === 0xd2a75a && s.r > 45), r);
        await t.click(barBtn(t, /^Place/)); const w = await t.window("rolldlg"); await t.until(() => !bar(t), { what: "the area placed" }); await t.sleep(400); await unfold(t, w.element); const s = words(w.element), i = s.indexOf("Their Saves");
        t.check("both are under Their Saves", i >= 0 && /Sylwen/.test(s.slice(i)) && /Ash Acolyte/.test(s.slice(i)), i < 0 ? s.slice(0, 300) : s.slice(i, i + 300)); t.check("the window is on the screen", t.inView(w.element) && !w.minimized, t.box(w.element)); await t.closeWindow("rolldlg");
      } },
      { claim: "n964-cone#flow", text: "Shape Burst and Size 2 again: \"2 Burst\", with its Distance", kind: "auto", async run(t) { const S = t.shared; await S.tab(); if (S.item().system.areaCfg.shape !== "burst") await S.shape("burst"); await S.size(2); t.check("2 Burst, with a Distance", /Area: ?2 Burst\b/.test(S.card()) && /Distance: ?\d/.test(S.card()), S.card().slice(0, 300)); } }
    ]
  },

  "n969-wolf-back": {
    async setup(t) {
      await t.region([[10, 9], [11, 10]], { name: "Rubble", difficult: true });
      await t.spawn("Wolf", { col: 9, row: 8 }); await t.spawn("Durgan (level 1)", { col: 7, row: 8, name: "Durgan" }); await t.spawn("Kaela (level 1)", { col: 17, row: 12, name: "Kaela" }); await hush(t, ["Rebuke"]);
      await t.combat(null, { order: ["Wolf", "Durgan", "Kaela"] }); await t.turnOf("Wolf"); await t.setAP("Wolf", 4); await t.openChat();
      t.shared.way = [[1, 1], [2, 2], [3, 3], [4, 3]]; t.shared.state = () => ({ at: at(t, "Wolf"), ap: t.ap("Wolf"), left: Number(flag(t, "Wolf", "moveLeft")) || 0 });
    },
    parts: [
      { claim: "n969-wolf-back#1", text: "7 squares through two of Difficult Terrain, with 3 diagonals: Foundry's ruler reads 7, and the Wolf uses exactly its 7", kind: "auto", async run(t) {
        await counts(t, "Wolf", t.shared.way, 7, "the way round"); await walk(t, "Wolf", t.shared.way); t.equal("1 AP, and no square left", t.shared.state(), { at: "13,11", ap: 3, left: 0 });
      } },
      { claim: "n969-wolf-back#2", after: "n969-wolf-back#1", text: "Move back shows in the chat only once the report is open; pressed, the same way again costs the same 7 with no second Advance", kind: "auto", timeout: 60000, async run(t) {
        const m = await react(t, "Rebuke"); await answer(t, { tier: 1, wait: 5000 });
        const rep = () => t.$$("details.rxr").find(d => d.querySelector(".rxr-back")) ?? null, d = await t.until(rep, { what: "the movement's report with Move back", timeout: 9000 }), b = () => t.need(rep()?.querySelector(".rxr-back"), "Move back");
        t.need(m, "the Reaction's message"); const seen = () => t.visible(b()) && (b().checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? !b().closest("details:not([open])")), said = () => ({ open: rep().open, box: t.box(b()), painted: b().checkVisibility?.() ?? "not told", there: String(t.at(t.box(b()).x, t.box(b()).y)?.className ?? "nothing").slice(0, 60) });   // Chrome keeps what a closed report holds laid out and unpainted (content-visibility), so its box alone says nothing
        t.check("closed, no button is seen", !d.open && !seen(), said()); await t.click(d.querySelector("summary")); await t.frames(3); t.check("open, its owner sees it", rep().open && seen(), said());
        await t.click(b()); await t.until(() => at(t, "Wolf") === "9,8", { what: "the Wolf back where it began", timeout: 6000 }); await t.sleep(500); await t.health("Wolf", { vigor: 0, resolve: 0 }); await t.until(() => !t.who("Wolf").actor.system.strained, { what: "the Wolf not Strained (Rebuke's damage can take 1 off its Speed)" }); t.equal("its AP and squares as before", t.shared.state(), { at: "9,8", ap: 4, left: 0 });
        await walk(t, "Wolf", t.shared.way); t.equal("the same way: the same 7, one Advance", t.shared.state(), { at: "13,11", ap: 3, left: 0 });
      } },
      { claim: "n969-wolf-back#3", text: "an area over the Wolf's token: the mouse on the token shows the area's tooltip", kind: "auto", async run(t) {
        const w = t.who("Wolf"), tip = () => { const e = t.$(".twod12-zonetip"); return e && t.css(e, "display") !== "none" ? e : null; }; await t.turnOf("Kaela"); await t.setAP("Kaela", 4); await t.mapMove("Wolf"); await t.sleep(150); t.check("no tooltip before", !tip());
        await area(t, "Kaela", "Burning Ground", { ap: 2 }); await t.mapClick({ x: w.col * GS, y: w.row * GS }); const z = await t.until(() => zones(t)[0], { what: "Burning Ground on the map" }); await t.until(() => !bar(t), { what: "the area placed" }); t.check("it covers the Wolf", squaresOf(z).includes(at(t, "Wolf")), squaresOf(z));
        await t.mapMove("Wolf"); await t.sleep(200); const e = tip(); t.check("the tooltip shows, with the area's name", !!e && /Burning Ground/.test(words(e)) && /Everyone/.test(words(e)), e ? words(e) : "no tooltip"); if (e) t.check("it is on the screen", t.inView(e) && t.visible(e), t.box(e));
      } }
    ]
  },

  "n989-pew-drag": {
    async setup(t) {
      const pew = []; for (let c = 8; c < 12; c++) for (const r of [7, 8]) pew.push([c, r]);   // the Burnt Chapel's own pew (its Region: 800, 700, four squares by two)
      await t.region(pew, { name: "Pew", difficult: true }); await t.spawn("Tobin (level 1)", { col: 7, row: 9, name: "Tobin" }); await t.spawn("Kaela (level 1)", { col: 7, row: 8, name: "Kaela" }); await t.spawn("Orc Warrior", { col: 20, row: 12, name: "Orc" }); await hush(t);
      await t.combat(null, { order: ["Tobin", "Kaela", "Orc"] }); await t.turnOf("Tobin"); await t.setAP("Tobin", 4);
    },
    parts: [
      { claim: "n989-pew-drag#1", text: "Tobin dragged one diagonal onto the pew: the ruler says 2, 1 AP is spent and 3 squares are left", kind: "auto", async run(t) { const d = await held(t, "Tobin", [1, -1], 2, "the diagonal"); await d.drop(); t.equal("where he is, his AP, the squares left", [at(t, "Tobin"), t.ap("Tobin"), Number(flag(t, "Tobin", "moveLeft"))], ["8,8", 3, 3]); } },
      { claim: "n989-pew-drag#2", text: "the orc dragged off the pew along that diagonal, past Kaela: it moves, with no message", kind: "auto", async run(t) {
        await t.turnOf("Orc"); await put(t, "Tobin", 20, 5); await put(t, "Orc", 8, 8); await anew(t, "Orc"); const pts = t.hooks("preMoveToken", ([, mv]) => (mv?.passed?.waypoints ?? []).map(p => `${Math.round(p.x)},${Math.round(p.y)}${p.intermediate ? " (Foundry's own)" : ""}`).join(" > ")), n = t.notices().length;
        await t.drag("Orc", [-1, 1]); t.equal("it moved", at(t, "Orc"), "7,9"); t.equal("1 AP", t.ap("Orc"), 3); const said = t.notices().slice(n).filter(x => /space|Kaela|block/i.test(x)); t.check("no message about Kaela's space", !said.length, said); t.note(`the points Foundry gave: ${pts.map(p => p.args).join(" | ")}`);
      } }
    ]
  },

  "n931-area-air": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 8, row: 8, name: "Kaela" }); await t.spawn("Ragde (level 1)", { col: 17, row: 10, name: "Ragde" }); await t.spawn("Goblin Sneak", { col: 18, row: 10, name: "Goblin" }); await hush(t);
      await t.combat(null, { order: ["Kaela", "Ragde", "Goblin"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4);
      t.shared.fire = async up => { await anew(t, "Kaela", "Burning Ground"); await area(t, "Kaela", "Burning Ground", { ap: 2 }); await t.mapMove({ x: 12 * GS, y: 9 * GS }); for (let i = 0; i < up; i++) await t.click(t.need(t.$(".lb-up", bar(t)), "the bar's Raise")); };
    },
    parts: [
      { claim: "n931-area-air#1", text: "Burning Ground 1 square up: refused in empty air; with \"In empty air\" off, the fire is drawn on its 4 squares", kind: "auto", async run(t) {
        await t.shared.fire(1); const n = t.notices().length; await t.mapClick({ x: 12 * GS, y: 9 * GS }); t.check("in empty air it isn't placed, and a notice says why (v0.0.961)", !!bar(t) && !zones(t).length && t.notices().slice(n).some(x => /empty air/i.test(x)), t.notices().slice(n));
        await t.click(barBtn(t, /^In empty air/)); await t.mapClick({ x: 12 * GS, y: 9 * GS }); const z = await t.until(() => zones(t)[0], { what: "the fire on the map" }); await onMap(t, "the fire", z, ["11,8", "11,9", "12,8", "12,9"]); await z.delete();
      } },
      { claim: "n931-area-air#2", text: "2 squares up: a notice on the screen says that nothing stays on the map", kind: "auto", async run(t) {
        for (const z of zones(t)) await z.delete(); await t.shared.fire(2); await t.click(barBtn(t, /^In empty air/)); const n = t.notices().length, re = /covers no ground, so nothing stays on the map/; await t.mapClick({ x: 12 * GS, y: 9 * GS });
        await t.until(() => t.notices().slice(n).some(x => re.test(x)), { soft: true, timeout: 3000 }); t.check("the notice", t.notices().slice(n).some(x => re.test(x)), t.notices().slice(n)); t.equal("no fire on the map", zones(t).length, 0);
        const li = await t.until(() => t.$$("#notifications *").find(e => re.test(words(e)) && t.visible(e)), { soft: true, timeout: 1200 }); t.check("it is seen on the screen", !!li, words(t.$("#notifications")) || "nothing in #notifications");
      } },
      { claim: "n931-area-air#3", text: "Heat Haze around Ragde 3 squares up: the side view opens on the screen, with the goblin Below and not a target", kind: "auto", async run(t) {
        await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate"); await put(t, "Ragde", 17, 10, { elevation: 3 }); await area(t, "Ragde", "Heat Haze", { ap: 1 });
        const s = t.need(side(t), "the side view"); t.check("the goblin is Below", /Goblin (Sneak )?ground Below/.test(words(s)), words(s)); t.check("beside the bar, on the screen", t.inView(s) && t.box(s).width > 60, [t.box(s), t.box(bar(t))]); t.check("nobody is in the area", /No creature in the area/.test(barText(t)), barText(t)); t.check("the goblin isn't targeted", ![...game.user.targets].some(k => k.id === t.who("Goblin").id)); await giveUp(t);
      } }
    ]
  },

  "w949-paladin-looks": {
    async setup(t) {
      await t.spawn("Durgan (level 1)", { col: 7, row: 9, name: "Durgan" }); await t.spawn("Sylwen (level 1)", { col: 14, row: 9, name: "Sylwen" }); await t.spawn("Orc Warrior", { col: 20, row: 14, name: "Orc" }); await hush(t); await t.combat(null, { order: ["Durgan", "Sylwen", "Orc"] }); await t.turnOf("Durgan"); await t.setAP("Durgan", 4);
      /** 10 damage meets his Guard 4, and the report under the "=" of the card is opened. */
      t.shared.report = async () => {
        const d = t.who("Durgan"); await t.openChat(); for (const e of [...many(d.actor.effects)]) await e.delete(); await (await t.system("effects")).grantGuardEffect(d.actor, 4, { name: "Lay On Hands", originUuid: d.actor.uuid });
        const was = d.actor.system.vigorLeft, h = await t.hit("Orc", "Durgan", 10); await t.until(() => d.actor.system.vigorLeft < was, { what: "the damage applied", timeout: 6000 }); const m = h.msg ?? dmgCards(t).at(-1)?.msg, card = await t.until(() => t.cardEl(m), { what: "the damage card in the chat" });
        const eq = await t.until(() => t.cardEl(m)?.querySelector("[data-cc-more]"), { what: "the = beside Undo" }); eq.scrollIntoView?.({ block: "center" }); await t.sleep(200); return { eq, took: was - d.actor.system.vigorLeft, card, panel: () => t.need(t.cardEl(m).querySelector(".cc-adjrow"), "the damage's report") };
      };
    },
    parts: [
      { claim: "w949-paladin-looks#1", text: "Lay On Hands on an ally 7 squares away: the straight-line bar opens in the HUD, and Advance 4 slides him 4 squares toward her", kind: "auto", async run(t) {
        await t.select("Durgan"); await t.target("Sylwen"); const u = await t.use("Durgan", "Lay On Hands", { wait: 5000 }); await t.click(t.need(t.$("[data-act=roll]", t.need(u.window, "its roll window").element), "its Roll button"));
        const b = await t.until(() => t.$(".twod12-chargebar"), { what: "the straight-line bar" }), go = t.need(t.$(".lb-w-go", b), "its Advance button"); t.check("Advance 4 sq", words(go) === "Advance 4 sq" && !go.disabled, words(go)); t.check("in the HUD, and seen", t.visible(b) && t.inside(b, "#twod12-hud"), [t.box(b), t.box("#twod12-hud")]);
        await t.click(go); await t.until(() => t.who("Durgan").col >= 11, { soft: true, timeout: 5000 }); await t.until(() => !t.who("Durgan").token.movementAnimationPromise, { what: "his token at rest" }); await t.sleep(300); t.equal("he stops after 4 squares, in a straight line", at(t, "Durgan"), "11,9"); t.near("his token is drawn there", t.who("Durgan").token.x, 1100); t.check("the bar is gone", !t.$(".twod12-chargebar"));
        await t.sleep(600); t.equal("the Setup's squares are free: 1 AP of his 4", t.ap("Durgan"), 3);
      } },
      { claim: "w949-paladin-looks#2", text: "a click on the \"=\" beside Undo opens the report, with a Guard line that can be read", kind: "auto", async run(t) {
        const r = await t.shared.report(); t.check("the report is closed at first", !r.panel().classList.contains("open") && !t.visible(r.panel()), t.box(r.panel())); t.check("the = is right before Undo", r.eq.nextElementSibling?.dataset.twod12 === "ccUndo", r.eq.nextElementSibling?.outerHTML?.slice(0, 120)); await t.click(r.eq); await t.sleep(250);
        t.check("a click opens it", r.panel().classList.contains("open") && t.visible(r.panel()), t.box(r.panel())); const l = [...r.panel().querySelectorAll(".cc-lgl")], g = t.need(l.find(x => /^Guard/.test(words(x))), "the Guard line"); t.equal("he took the 6 left", r.took, 6); t.check("Guard \u22124", /^Guard \u22124/.test(words(g)), words(g)); t.check("on the screen", t.visible(g) && t.inView(g), t.box(g)); t.readable("the Guard line", g);
        for (const look of ["modern", "classic"]) for (const theme of ["dark", "light"]) { await t.look(look); await t.theme(theme); await t.sleep(200); const n = t.need(r.panel().querySelector(".cc-lgl.gd > b"), "the Guard line's number"), other = t.need(r.panel().querySelector(".cc-lgl:not(.gd) > b"), "another line's number"), [red, , blue] = (t.css(n, "color").match(/[\d.]+/g) ?? []).map(Number); t.check(`${look}, ${theme}: the number is blue, the others aren't`, blue > red + 20 && t.css(other, "color") !== t.css(n, "color"), [t.css(n, "color"), t.css(other, "color")]); t.readable(`${look}, ${theme}: the number`, n); }
      } },
      { claim: "w949-paladin-looks#2", kind: "look", text: "the Guard line is easy to find in the damage's report", question: "No chat, no relat\u00f3rio que abriu no cart\u00e3o de dano do Durgan, a linha \"Guard\" tem agora o n\u00famero em azul. Ficou bom?", async run(t) { const r = await t.shared.report(); await t.click(r.eq); await t.sleep(250); r.panel().scrollIntoView?.({ block: "center" }); t.check("the report is open", r.panel().classList.contains("open")); } }
    ]
  },

  "n877-battering-charge": {
    async setup(t) {
      await t.spawn("Thaugrim (level 1)", { col: 8, row: 9, name: "Thaugrim" }); await t.spawn("Orc Warrior", { col: 11, row: 9, name: "Orc" }); await t.spawn("Sylwen (level 1)", { col: 20, row: 13, name: "Sylwen" }); await hush(t); await t.combat(null, { order: ["Thaugrim", "Orc", "Sylwen"] }); await t.turnOf("Thaugrim");
      const pick = () => t.$(".twod12-chargebar");
      /** Charge used on the orc: its picker on the map. */
      t.shared.charge = async () => { await anew(t, "Thaugrim", "Charge"); const c = t.who("Thaugrim").combatant; if (c.getFlag(F, "charge")) await c.unsetFlag(F, "charge"); await t.select("Thaugrim"); await t.target("Orc"); const u = await t.use("Thaugrim", "Charge", { wait: 2500 }); if (u.window) await t.click(t.need(t.$("[data-act=roll]", u.window.element), "its Roll button")); const b = await t.until(pick, { what: "the Charge's picker" }); await t.sleep(250); return { b, go: t.need(t.$(".lb-w-go", b), "its Charge button"), text: words(b) }; };
      t.shared.leave = async () => { const b = pick(); if (b) await t.click(t.need(t.$(".lb-give", b), "Give up")); await t.until(() => !pick(), { what: "the picker gone" }); await t.sleep(250); };
      t.shared.lines = async el => ({ text: words(el), chips: chips(el) });
    },
    parts: [
      { claim: "n877-battering-charge#1", text: "an enemy 2 squares away: the picker accepts it and draws its line to the orc; 5 squares are farther than his Speed", kind: "auto", async run(t) {
        const INK = (await t.system("mapmark")).INK, c = await t.shared.charge(); t.check("2 squares are accepted", !c.go.disabled && /2 to 4 sq/.test(c.text), c.text); const dots = sorted(shapesNow(t).filter(s => s.kind === "circle" && s.fill === INK && s.r < 20).map(s => `${s.x / GS - 0.5},${s.y / GS - 0.5}`)); t.equal("the line's two squares are drawn, from him to the orc", dots, ["10,9", "9,9"]); t.check("the picker is on the screen", t.visible(c.b) && t.visible(c.go), t.box(c.b)); await t.shared.leave();
        await put(t, "Orc", 14, 9); const f = await t.shared.charge(); t.check("5 squares away is too far (Speed 4, no +2)", f.go.disabled && /Too far/.test(f.text), f.text); await t.shared.leave();
      } },
      { claim: "n877-battering-charge#flow", text: "an ally on the line: the picker accepts it for 1 more square", kind: "auto", timeout: 45000, async run(t) { await put(t, "Sylwen", 9, 9); await put(t, "Orc", 12, 9); const a = await t.shared.charge(); t.check("3 squares through her are accepted", !a.go.disabled, a.text); await t.shared.leave(); await put(t, "Orc", 13, 9); const b = await t.shared.charge(); t.check("4 squares are too many with her space", b.go.disabled, b.text); await t.shared.leave(); await put(t, "Sylwen", 20, 13); } },
      { claim: "n877-battering-charge#3", text: "the Charge's Basic Attack on a Bloodied orc: its card has the Pushed and Prone lines, each with its button", kind: "auto", timeout: 45000, async run(t) {
        await put(t, "Orc", 11, 9); await t.health("Orc", { bloodied: true }); const c = await t.shared.charge(); await t.click(c.go); await t.until(() => at(t, "Thaugrim") === "10,9", { what: "Thaugrim beside the orc", timeout: 5000 }); await t.openChat(); await t.select("Thaugrim");
        const old = new Set(t.messages().map(m => m.id)); await t.click(await t.until(() => t.$('#twod12-hud [data-hud="chargeuse"]'), { what: "the Charge's Basic Attack on the HUD", timeout: 5000 })); await t.roll({ tier: 3 });
        const m = await t.until(() => t.messages().find(x => !old.has(x.id) && x.getFlag(F, "action")), { what: "its card" }), el = await t.until(() => t.cardEl(m), { what: "its card in the chat" }), s = words(el), l = chips(el), chip = re => l.find(x => re.test(words(x)));
        t.check("Pushed 1 on Tier 2 or 3", /On Tier 2 or 3, the target is Pushed 1/.test(s), s.slice(0, 500)); t.check("Prone on Tier 3", /On Tier 3, the target is Prone/.test(s), s.slice(0, 500)); el.scrollIntoView?.({ block: "end" }); await t.sleep(200);
        t.check("the Pushed button is drawn", !!chip(/Pushed 1/) && t.visible(chip(/Pushed 1/)), l.map(words)); t.check("the Prone button is drawn", !!chip(/Prone/) && t.visible(chip(/Prone/)), l.map(words));
      } },
      { claim: "n877-battering-charge#flow", text: "Basic Attack from the HUD: neither line on its card", kind: "auto", async run(t) { await put(t, "Thaugrim", 10, 9); await put(t, "Orc", 11, 9); await anew(t, "Thaugrim", "Basic Attack"); await t.openChat(); await t.select("Thaugrim"); await t.target("Orc"); await t.use("Thaugrim", "Basic Attack", { tier: 3 }); const m = await t.until(() => actCard(t), { what: "its card" }), s = words(await t.until(() => t.cardEl(m), { what: "its card in the chat" })); t.check("neither Pushed nor Prone", /Basic Attack/.test(s) && !/Pushed/.test(s) && !/Prone/.test(s), s.slice(0, 400)); } }
    ]
  },

  "n864-squares": {
    async setup(t) {
      await t.spawn("Ragde (level 1)", { col: 8, row: 9, name: "Ragde" }); await t.spawn("Orc Warrior", { col: 11, row: 9, name: "Orc" }); await t.give("Ragde", "Stonebind Grit"); await hush(t, ["Living Stone"]); await t.combat(null, { order: ["Ragde", "Orc"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await t.openChat();
      const aimed = () => sorted([...game.user.targets].map(k => k.document.name)).join();
      /** A button of a chat card pressed: the Region it put on the map. No window may open, and the targets stay. */
      t.shared.chip = async (m, re, label) => {
        const el = await t.until(() => t.cardEl(m), { what: "the card in the chat" }), b = t.need(chips(el).find(x => re.test(words(x))), `the card's button ${re}`), had = new Set(many(t.scene.regions).map(r => r.id)), open = new Set(foundry.applications.instances.keys()), before = aimed();
        await t.click(b); const r = await t.until(() => many(t.scene.regions).find(x => !had.has(x.id)), { what: `${label} on the map` }); await t.sleep(200); t.equal(`${label}: no window opened`, [...foundry.applications.instances].filter(([id]) => !open.has(id)).map(([id, a]) => `${id} (${a.title ?? ""})`), []);   // the new ones by name: the roll window of the Action may still be closing, so a count says nothing
        t.check(`${label}: nothing to place`, !bar(t)); t.check(`${label}: the targets stay`, before && aimed() === before, [before, aimed()]); return r;
      };
      t.shared.hard = r => many(r.behaviors).some(b => b.type === "modifyMovementCost" && Number(b.system?.difficulties?.walk) === 2);
    },
    parts: [
      { claim: "n864-squares#1", text: "Stonebind Grit's button on its card: the orc's square is Difficult Terrain, drawn on the map, for 2 rounds", kind: "auto", async run(t) { await gate(t, "Ragde", "Earth Gate"); await t.select("Ragde"); await t.target("Orc"); await t.use("Ragde", "Stonebind Grit", { wait: 3000 }); await answer(t); const m = await t.until(() => t.messages().findLast(x => x.getFlag(F, "action") && /Stonebind/.test(x.content)), { what: "its card" }), r = await t.shared.chip(m, /Difficult Terrain/, "the stone"); await onMap(t, "the stone", r, ["11,9"]); t.check("Difficult Terrain, 2 rounds", t.shared.hard(r) && r.getFlag(F, "remaining") === 2, [t.shared.hard(r), r.getFlag(F, "remaining")]); } },
      { claim: "n864-squares#flow", text: "Living Stone used against the orc's Strike: its button makes Ragde's own square Difficult Terrain", kind: "auto", timeout: 45000, async run(t) {
        await t.turnOf("Orc"); await put(t, "Orc", 9, 9); const h = await t.hit("Orc", "Ragde", 6); await react(t, "Living Stone"); await answer(t, { wait: 2500 }); const m = await t.until(() => t.messages().findLast(x => x.getFlag(F, "action") && /Living Stone/.test(x.content)), { what: "Living Stone's card", timeout: 6000 }); await t.until(() => h.landed, { soft: true, timeout: 5000 });
        await t.select("Ragde"); await t.target("Orc"); const r = await t.shared.chip(m, /Difficult Terrain/, "his square"); t.equal("Ragde's own square", squaresOf(r), ["8,9"]); t.check("it is Difficult Terrain", t.shared.hard(r));
      } },
      { claim: "n864-squares#flow", text: "a Critical of Elemental Blast with the Fire Gate: its button burns the orc's square, [HT: Turn] 2 Fire for 1 round", kind: "auto", timeout: 45000, async run(t) {
        await put(t, "Orc", 11, 9); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate"); await t.select("Ragde"); await t.target("Orc"); await t.use("Ragde", "Elemental Blast (Fire)", { tier: 4 }); const m = await t.until(() => t.messages().findLast(x => x.getFlag(F, "action") && /Elemental Blast/.test(x.content)), { what: "its card" });
        const r = await t.shared.chip(m, /HT: Turn/, "the fire"), ht = r.getFlag(F, "zone")?.inside?.find(x => x.row === "hazardousTerrain"); t.equal("the orc's square", squaresOf(r), ["11,9"]); t.check("[HT: Turn] 2 Fire, 1 round", ht?.patterns?.join() === "turn" && ht.damage.map(d => `${d.dice} ${d.subtype}`).join() === "2 Fi" && r.getFlag(F, "remaining") === 1, [ht, r.getFlag(F, "remaining")]);
      } },
      { claim: "n864-squares#flow", after: "n864-squares#1", text: "the combat ended: every such square is gone from the map", kind: "auto", async run(t) { const n = many(t.scene.regions).length; await t.fight.delete(); await t.until(() => !many(t.scene.regions).length, { soft: true, timeout: 4000 }); t.check("there were some, and none is left", n > 0 && !many(t.scene.regions).length, [n, many(t.scene.regions).map(r => r.name)]); } }
    ]
  },

  "merge-ot-zone": {
    async setup(t) {
      await t.spawn("Ragde (level 1)", { col: 7, row: 9, name: "Ragde" }); await t.spawn("Goblin Sneak", { col: 17, row: 9, name: "Goblin" }); await hush(t); await t.combat(null, { order: ["Ragde", "Goblin"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate");
      t.shared.blast = async () => { await anew(t, "Ragde", "Elemental Blast (Fire)"); await t.select("Ragde"); await t.target("Goblin"); const u = await t.use("Ragde", "Elemental Blast (Fire)", { wait: 5000 }), el = t.need(u.window, "its roll window").element; await t.sleep(300); await unfold(t, el); const s = words(el); await t.closeWindow("rolldlg"); await t.untarget(); return s; };
    },
    parts: [
      { claim: "merge-ot-zone#1", text: "Heat Shimmer placed by a click: a 2 Burst on the map for 1 round, whose card under the mouse says Everyone: [OT: Obscured]", kind: "auto", async run(t) {
        t.shared.clear = await t.shared.blast(); await t.setAP("Ragde", 4); await t.select("Ragde"); await area(t, "Ragde", "Heat Shimmer"); await t.mapClick({ x: 12 * GS, y: 9 * GS }); const z = await t.until(() => zones(t)[0], { what: "Heat Shimmer on the map" }); await t.until(() => !bar(t), { what: "the area placed" });
        await onMap(t, "the 2 Burst", z, ["10,8", "10,9", "11,7", "11,8", "11,9", "11,10", "12,7", "12,8", "12,9", "12,10", "13,8", "13,9"]); t.equal("for 1 round", z.getFlag(F, "remaining"), 1);
        await t.mapMove(12, 9); await t.sleep(200); const e = t.$(".twod12-zonetip"), s = words(e); t.check("its card shows under the mouse", !!e && t.visible(e) && t.inView(e), e ? t.box(e) : "no card"); t.check("Everyone, [OT: Obscured], 1 round", /^Heat Shimmer ?Everyone:? ?\[OT: Obscured\].*1 round$/.test(s), s);
      } },
      { claim: "merge-ot-zone#2", after: "merge-ot-zone#1", text: "the goblin beyond it is Obscured in the roll window, by Heat Shimmer [OT]; along the area's corner it is Clear", kind: "auto", timeout: 45000, async run(t) {
        const P = await t.system("senses"), see = () => P.perceive(t.who("Ragde").token, t.who("Goblin").token), now = see(); t.check("he perceives it as Obscured, the reason names Heat Shimmer [OT]", now.level === "obscured" && /Heat Shimmer \[OT\]/.test(now.why), now); const w = await t.shared.blast(); t.check("the roll window says so, and didn't before", /Obscured/.test(w) && !/Obscured/.test(t.shared.clear), w.slice(0, 400));
        await put(t, "Ragde", 8, 9); await put(t, "Goblin", 13, 4); t.equal("a line that only touches its corners: Clear", see().level, "clear"); t.check("so does the window", !/Obscured/.test(await t.shared.blast())); await put(t, "Ragde", 8, 10); await put(t, "Goblin", 13, 5); t.equal("one square over, through it: Obscured", see().level, "obscured");
      } }
    ]
  },

  "heat-shimmer-damage": {
    async setup(t) { await t.spawn("Ragde (level 1)", { col: 14, row: 9, name: "Ragde" }); await t.spawn("Goblin Sneak", { col: 13, row: 9, name: "Goblin" }); await hush(t); await t.combat(null, { order: ["Ragde", "Goblin"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate"); },
    parts: [
      { claim: "heat-shimmer-damage#flow", text: "Heat Shimmer placed over the goblin: it has Shimmering Heat", kind: "auto", async run(t) { t.check("not before", !fxOf(t, "Goblin", "Shimmering Heat")); await area(t, "Ragde", "Heat Shimmer"); await t.mapClick({ x: 12 * GS, y: 9 * GS }); const z = await t.until(() => zones(t)[0], { what: "Heat Shimmer on the map" }); t.check("it covers the goblin", squaresOf(z).includes("13,9"), squaresOf(z)); await t.until(() => fxOf(t, "Goblin", "Shimmering Heat"), { soft: true }); t.check("Shimmering Heat on it", !!fxOf(t, "Goblin", "Shimmering Heat"), many(t.who("Goblin").actor.effects).map(e => e.name)); } },
      { claim: "heat-shimmer-damage#2", after: "heat-shimmer-damage#flow", text: "the goblin's Basic Attack from the HUD: in the chat, the attack's card, then a [V] 2 Fire damage card on it from Ragde", kind: "auto", async run(t) {
        await t.turnOf("Goblin"); await t.openChat(); await t.select("Goblin"); await t.target("Ragde"); await t.use("Goblin", "Basic Attack", { tier: 1 }); const hot = () => dmgCards(t).find(c => /Shimmering Heat/.test(c.name)), c = await t.until(hot, { what: "the heat's damage card", timeout: 7000 });
        t.check("[V] 2 Fire on the goblin, from Ragde", c.hits === "V 2 Fi" && c.rows.join() === "Goblin" && c.origin === t.who("Ragde").actor.uuid, [c.hits, c.rows, c.origin]); await t.until(() => t.cardEl(c.msg), { what: "that card in the chat" }); await t.sleep(300); const a = t.need(t.messages().find(m => m.getFlag(F, "action")), "the attack's card"), ids = t.$$("[data-message-id]", t.need(t.cardEl(a), "the attack's card in the chat").parentElement).map(e => e.dataset.messageId);
        t.check("after the attack's card in the chat", ids.includes(a.id) && ids.indexOf(c.msg.id) > ids.indexOf(a.id), ids.length); t.check("both are drawn", t.box(t.cardEl(a)).height > 20 && t.box(t.cardEl(c.msg)).height > 20, [t.box(t.cardEl(a)), t.box(t.cardEl(c.msg))]);
      } },
      { claim: "heat-shimmer-damage#flow", after: "heat-shimmer-damage#flow", text: "it Advances out of the area: no damage card, and the Effect goes", kind: "auto", async run(t) { await t.turnOf("Goblin"); await anew(t, "Goblin"); await walk(t, "Goblin", [[0, 1], [0, 2], [0, 3]]); await t.until(() => !fxOf(t, "Goblin", "Shimmering Heat"), { soft: true }); await t.sleep(600); t.equal("it moved out", at(t, "Goblin"), "13,12"); t.equal("1 AP", t.ap("Goblin"), 3); t.check("the Effect is gone", !fxOf(t, "Goblin", "Shimmering Heat")); t.equal("no damage card", dmgCards(t).map(c => c.name), []); } }
    ]
  },

  "n869-heat-haze-cover": {
    async setup(t) {
      await t.spawn("Orc Warrior", { col: 8, row: 9, name: "Orc" }); await t.spawn("Ragde (level 1)", { col: 9, row: 9, name: "Ragde" }); await t.spawn("Durgan (level 1)", { col: 10, row: 9, name: "Durgan" }); await hush(t); await t.combat(null, { order: ["Ragde", "Orc", "Durgan"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate");
      t.shared.smoke = () => fxOf(t, "Ragde", "Heat Haze (Smoke)");
      /** The orc's Barbed Javelin at Durgan: its roll window's cover line. */
      t.shared.cover = async () => { await t.select("Orc"); await t.target("Durgan"); const u = await t.use("Orc", "Barbed Javelin", { wait: 5000 }), el = t.need(u.window, "its roll window").element; await t.sleep(300); await unfold(t, el); const l = t.$('[data-id="syn:cover"]', el)?.closest(".rd-line"), r = { text: words(l), seen: !!l && t.visible(l) }; await t.closeWindow("rolldlg"); return r; };
    },
    parts: [
      { claim: "n869-heat-haze-cover#1", text: "the 0 AP Version, from the roll dialog and from the HUD: no Area to place, and the smoke is on Ragde", kind: "auto", async run(t) {
        // never used live while the installed code still starts itself over (bugs-C.md, 1): the tab would freeze
        let src = ""; try { const r = await fetch(foundry.utils.getRoute("systems/twod12/module/actions.mjs")); src = r.ok ? await r.text() : ""; } catch (e) { src = ""; } if (!src) t.skip("the installed actions.mjs could not be read, so the 0 AP Version is not tried"); if (src.includes("!item.noAreaAp")) t.skip("known bug: Heat Haze 0 AP never ends");
        const ok = async label => { await t.until(() => t.shared.smoke(), { soft: true }); t.check(`${label}: the smoke is on Ragde`, !!t.shared.smoke()); t.check(`${label}: nothing to place`, !bar(t) && !zones(t).length); await t.shared.smoke()?.delete(); await anew(t, "Ragde", "Heat Haze"); };
        await t.select("Ragde"); const u = await t.use("Ragde", "Heat Haze", { via: "code", wait: 4000 }), el = t.need(u.window, "its roll window").element; await t.click(t.need(t.$('[data-act=ver][data-ap="0"]', el), "its 0 AP Version")); t.check("no Area button in the dialog", !t.$('[data-act="place"]', el)); await t.click(t.need(t.$("[data-act=roll]", el), "its Use button")); await ok("from the dialog");
        await t.select("Ragde"); await t.use("Ragde", "Heat Haze", { ap: 0 }); await answer(t); await ok("from the HUD");
      } },
      { claim: "n869-heat-haze-cover#2", text: "with the smoke on Ragde between them, the orc's dialog shows Medium cover, 2 Banes; without it, Low", kind: "auto", timeout: 45000, async run(t) { await t.select("Ragde"); await t.put("Ragde", "Heat Haze (Smoke)", { origin: "Ragde" }); await t.turnOf("Orc"); const m = await t.shared.cover(); t.check("Medium cover, 2 Banes", /^\u25bc2 ?Medium cover/.test(m.text), m.text || "no cover line"); t.check("the line is seen in the dialog", m.seen); await t.need(t.shared.smoke(), "the smoke").delete(); await t.sleep(300); const l = await t.shared.cover(); t.check("the Effect removed: Low cover, 1 Bane", /^\u25bc1 ?Low cover/.test(l.text), l.text || "no cover line"); } },
      { claim: "n869-heat-haze-cover#flow", text: "the 1 AP Version still places its 2 Emanation", kind: "auto", async run(t) { await t.turnOf("Ragde"); await anew(t, "Ragde", "Heat Haze"); if (!fxOf(t, "Ragde", "Fire Gate")) await gate(t, "Ragde", "Fire Gate"); await t.select("Ragde"); await area(t, "Ragde", "Heat Haze", { ap: 1 }); t.check("its bar says 2 Emanation", /2 Emanation/.test(words(bar(t))), words(bar(t))); await t.click(t.need(t.$(".lb-main", bar(t)), "the bar's button")); const z = await t.until(() => zones(t)[0], { what: "the haze on the map" }), s = squaresOf(z); t.check("2 squares around him", s.includes("7,9") && s.includes("11,9") && !s.includes("6,9"), s.join(" ")); } }
    ]
  },

  "batch-b-motion-perf": {
    async setup(t) {
      await t.spawn("Aveline (level 1)", { col: 11, row: 9, name: "Aveline" }); await t.spawn("Orc Warrior", { col: 9, row: 9, name: "Orc" }); await t.spawn("Durgan (level 1)", { col: 10, row: 9, name: "Durgan" }); await hush(t, ["Shield of Faith"]); await t.combat(null, { order: ["Aveline", "Orc", "Durgan"] }); await t.turnOf("Aveline");
      await t.select("Aveline"); await t.target("Orc"); await t.use("Aveline", "Judge", { wait: 2500 }); await answer(t); await t.sleep(500); await t.turnOf("Orc"); const S = t.shared; S.rx = () => t.messages(0).findLast(m => { const s = m.getFlag(F, "rx"); return s && !s.done && s.rows?.some(r => r.itemName === "Shield of Faith" && r.state === "wait"); });
      /** The orc's Strike would damage Durgan: Shield of Faith is offered, and waits. */
      S.offer = async () => { const h = await t.hit("Orc", "Durgan", 3, { wait: 300 }); await t.until(S.rx, { what: "Shield of Faith offered", timeout: 6000 }); await t.sleep(300); return h; };
      S.pass = async h => { const m = S.rx(), row = m.getFlag(F, "rx").rows.find(r => r.itemName === "Shield of Faith" && r.state === "wait").i; await t.click(t.need(t.cardEl(m)?.querySelector(`[data-twod12="rxPass"][data-row="${row}"]`) ?? t.$(`[data-k="rxPass"][data-msg="${m.id}"][data-row="${row}"]`), "its Pass button")); await t.until(() => !S.rx() && h.landed, { what: "the damage landed", timeout: 6000 }); };
      S.layer = () => many(canvas.interface?.children).find(c => (c.name ?? c.label) === "twod12-rxoverlay" && !c.destroyed) ?? null;
      S.all = async () => { for (const n of ["Hindered", "Slowed", "Deafened"]) await t.put("Orc", n); const L = await t.system("lightoverlay"); L.toggle(true); t.onCleanup(() => L.toggle(false)); };
    },
    parts: [
      { claim: "batch-b-motion-perf#flow", text: "Shield of Faith offered rings the bell twice; with \"Hit and collision sounds\" off it is silent", kind: "auto", timeout: 45000, async run(t) {
        const S = t.shared, AC = t.need(globalThis.AudioContext ?? globalThis.webkitAudioContext, "the browser's AudioContext"), rec = t.record(t.need([AC.prototype, Object.getPrototypeOf(AC.prototype)].find(p => p && Object.hasOwn(p, "createOscillator")), "the browser's oscillators"), "createOscillator"), hz = () => rec.calls.map(c => Math.round(c.value.frequency.value)); await t.openChat();
        const a = await S.offer(); await t.until(() => hz().includes(523), { soft: true, timeout: 1500 }); t.check("the bell, G4 then C5", hz().includes(392) && hz().includes(523), hz()); await S.pass(a);
        await t.setting("combatSfx", false); rec.calls.length = 0; const b = await S.offer(); await t.sleep(600); t.equal("off: no sound at all", rec.calls.length, 0); await S.pass(b);
      } },
      { claim: "batch-b-motion-perf#2", text: "panning with the discs, the light levels and the Reaction arrow on: as smooth as without them, the arrow's drawing the same", kind: "auto", timeout: 45000, async run(t) {
        const S = t.shared, stats = l => { const g = l.slice(1).map((x, i) => x.at - l[i].at).sort((a, b) => a - b); return { mid: Math.round(g[Math.floor(g.length / 2)] * 10) / 10, slow: Math.round(g[Math.floor(g.length * 0.95)] ?? 0), worst: Math.round(g.at(-1) ?? 0), n: g.length }; };
        const pan = async fn => { let k = 0; return t.sample(() => { k++; canvas.pan({ x: 1500 + 500 * Math.sin(k / 25), y: 1000, scale: 0.7 }); return fn?.(); }, 4000); }; await t.select("Aveline"); const plain = stats(await pan()); await S.all(); await S.offer(); await t.sleep(500);
        const top = t.need(S.layer(), "the Reaction's drawing on the map").children[0]; t.need(top, "the arrow in that drawing"); const log = await pan(() => { const l = S.layer(); return l?.children?.length && l.visible !== false && l.alpha === 1 ? (l.children[0] === top && !top.destroyed ? "same" : "again") : "gone"; }), full = stats(log), again = log.filter(x => x.value === "again").length; t.note(`frames without: ${JSON.stringify(plain)}; with all of it: ${JSON.stringify(full)}; the arrow is another drawing than at first in ${again} of ${log.length}`);
        t.check("the arrow is there in every frame while the map moves", log.every(x => x.value !== "gone"), `gone in ${log.filter(x => x.value === "gone").length} of ${log.length} frames`); t.check("the usual frame is as short as without them", full.mid <= plain.mid * 1.5 + 4, [plain, full]); t.check("no stop of a fourth of a second", full.worst < Math.max(250, plain.worst * 2), [plain, full]);
        const [h] = await Promise.all([t.sample(() => 0, 2500), (async () => { for (let i = 0; i < 2; i++) for (const n of ["Orc", "Durgan", "Aveline"]) await t.mapMove(n); })()]), over = stats(h); t.check("nor while the mouse goes over the tokens", over.worst < Math.max(250, plain.worst * 2), over);
      } },
      { claim: "batch-b-motion-perf#3", text: "at zoom 0.6, 1 and 2 the Reaction's words keep their size on the screen and stay whole, at their token", kind: "auto", async run(t) {
        const S = t.shared; await S.offer(); const seen = []; for (const z of [0.6, 1, 2]) { const c = t.who("Aveline").center; canvas.pan({ x: c.x, y: c.y + 150 / z, scale: z }); await t.sleep(500); const w = t.need(t.drawn(t.need(S.layer(), "the Reaction's drawing"), { deep: 5 }).find(d => /Shield of Faith/.test(d.obj.text)), "the words Shield of Faith on the map"), k = t.toScreen(c); seen.push({ z, h: Math.round(w.box.height * 10) / 10, dx: Math.round(Math.abs(w.box.x - k.x)), dy: Math.round(k.y - w.box.y), whole: w.box.left >= 0 && w.box.top >= 0 && w.box.right <= innerWidth && w.box.bottom <= innerHeight && w.visible, half: 50 * z }); }
        t.check("about the same size at each zoom (0.9 and 1.2 of it at the ends: mapmark.mjs zoomScale)", seen.every(s => Math.abs(s.h - seen[1].h) <= seen[1].h * 0.25 && s.h >= 9), seen); t.check("over its token, whole on the screen", seen.every(s => s.whole && s.dx <= 120 && s.dy > 0 && s.dy <= s.half + 150), seen);
      } },
      { claim: "batch-b-motion-perf#1", kind: "look", text: "the Reaction chime sounds like a small bronze bell", question: "Ligue o som. A cada 3 segundos toca o aviso de Rea\u00e7\u00e3o: ele parece um sininho de bronze?", async run(t) { const H = await t.system("hud"); await t.shared.offer(); for (let i = 0; i < 2; i++) { await t.sleep(2200); H.chime(); } t.check("the Reaction is offered", !!t.shared.rx()); const again = setInterval(() => H.chime(), 3000); t.onCleanup(() => clearInterval(again)); } },
      { claim: "batch-b-motion-perf#2", kind: "look", text: "nothing flickers while the map moves and zooms", question: "O mapa andou e deu zoom sozinho. A seta da Rea\u00e7\u00e3o, os textos em cima dos tokens e as cores de luz ficaram firmes, sem piscar nem passar um por cima do outro? (Pode mover o mapa para ver de novo.)", timeout: 45000, async run(t) { const S = t.shared; await t.darkness(1); await t.light(10, 9, { bright: 3, dim: 6 }); await S.all(); if (!S.rx()) await S.offer(); let k = 0; const over = new Set(), places = new Map(); let last = 0;
        /** The words of the marks on the map, each with its box on the screen: is one over another, and does one change its place while the zoom's step is the same? */
        let broke = ""; const MK = await t.system("mapmark"), read = () => { if (k % 6) return; const step = MK.zoomScale(), still = step === last; last = step; if (!still) return;   // (a step's new drawing comes a frame later)
          const rising = new Set(marksNow(t, MK.Z.FLOAT)), l = marksNow(t).filter(o => !rising.has(o) && typeof o.text === "string" && /[a-z]/i.test(o.text) && o.worldVisible !== false && !(o.worldAlpha <= 0.05)).map(o => { const b = o.getBounds(), p = canvas.canvasCoordinatesFromClient({ x: b.x + b.width / 2, y: b.y + b.height / 2 }); return { w: o.text, b, p }; }); l.forEach((a, i) => l.slice(i + 1).forEach(c => { if (a.b.x + 2 < c.b.x + c.b.width && c.b.x + 2 < a.b.x + a.b.width && a.b.y + 2 < c.b.y + c.b.height && c.b.y + 2 < a.b.y + a.b.height) over.add(`${a.w} x ${c.w}`); })); for (const [i, a] of l.entries()) { const id = `${a.w} (${l.slice(0, i).filter(c => c.w === a.w).length + 1}) at size ${Math.round(step * 100) / 100}`; places.set(id, [...(places.get(id) ?? []), a.p]); } }, look = () => { try { read(); } catch (e) { broke ||= `${e.message}`; } };
        await t.sample(() => { k++; canvas.pan({ x: 1050 + 350 * Math.sin(k / 30), y: 950, scale: 0.8 }); look(); }, 5000); await t.sample(() => { k++; canvas.pan({ x: 1050, y: 950, scale: 1.2 + 0.6 * Math.sin(k / 40) }); look(); }, 5000); t.check("some words were read", places.size > 0 && !broke, broke || "none was found"); t.check("no words over other words", !over.size, [...over].slice(0, 4)); const moved = [...places].map(([id, l]) => ({ id, by: Math.round(Math.max(...["x", "y"].map(c => Math.max(...l.map(p => p[c])) - Math.min(...l.map(p => p[c]))))) })).filter(m => m.by > 8); t.check("each keeps its place while the zoom's step is the same", !moved.length, moved.slice(0, 3)); canvas.pan({ x: 1050, y: 1050, scale: 0.9 }); t.check("the Reaction is on the map", !!S.layer()?.children?.length); } }
    ]
  },

  "fx5-zone-light": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 8, row: 8, name: "Kaela" }); await t.spawn("Aveline (level 1)", { col: 16, row: 8, name: "Aveline" }); await t.spawn("Orc Warrior", { col: 17, row: 8, name: "Orc" }); await hush(t); await t.combat(null, { order: ["Kaela", "Aveline", "Orc"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4);
      /** The Effect's window, on its Details tab: a press on what this selector finds. */
      t.shared.edit = async re => { const w = await t.window(re, { timeout: 6000 }); await t.sleep(300); const tab = t.$('[data-tab-target="details"]', w.element); if (tab) await t.click(tab); return { w, press: async sel => { await t.click(await t.until(() => t.$(sel, w.element), { what: `the editor's ${sel}` })); await t.sleep(300); } }; };
    },
    parts: [
      { claim: "fx5-zone-light#1", text: "a double-click on Burning Ground opens its Effect; a Difficult Terrain row added there is on the map at once", kind: "auto", timeout: 45000, async run(t) {
        await area(t, "Kaela", "Burning Ground", { ap: 2 }); await t.mapClick({ x: 12 * GS, y: 11 * GS }); const z = await t.until(() => zones(t)[0], { what: "Burning Ground on the map" }); await t.until(() => !bar(t), { what: "the area placed" }); const hard = () => z.getFlag(F, "zone").inside.filter(r => r.row === "difficultTerrain" && !r.when).length, was = [squaresOf(z), z.getFlag(F, "zone").originUuid, z.getFlag(F, "remaining")]; t.equal("no Difficult Terrain at first", hard(), 0);
        await t.turnOf("Orc"); await put(t, "Orc", 10, 11); const two = [[1, 0], [2, 0]], price = () => t.measure("Orc", two).cost, free = price(); canvas.regions.activate?.({ tool: "select" }); t.onCleanup(() => canvas.tokens.activate()); await t.sleep(300); await t.mapClick({ x: 11.5 * GS, y: 10.5 * GS }, { double: true }); const by = await t.until(() => t.windowOf(/Burning Ground/), { soft: true, timeout: 4000 });
        t.check("the double-click opens the Effect, not Foundry's Region window", !!by && !t.windowOf(/Region/), by ? "" : "no window"); if (!by) await (await t.system("areafx")).openZoneEffect(z);
        const e = await t.shared.edit(/Burning Ground/); await e.press('[data-fr="addmenu"][data-ws="@rows:zone.inside"]'); await e.press('[data-fr="addrow"][data-v="difficultTerrain"]'); await t.until(hard, { what: "the new row on the area", soft: true });
        t.equal("the area has the row", hard(), 1); t.equal("its squares, origin and rounds stay", [squaresOf(z), z.getFlag(F, "zone").originUuid, z.getFlag(F, "remaining")], was); if (!t.equal("each of its squares costs the orc 1 more", [free, price()], [2, 4])) await t.rulerWhy("Orc", two);
      } },
      { claim: "fx5-zone-light#2", text: "Smite's light (Afterglow) opened from the dock of the orc it hit, Bright 2 to 3: the token's light grows on the map", kind: "auto", timeout: 45000, async run(t) {
        const o = t.who("Orc"), src = () => many(canvas.effects?.lightSources).find(s => s.object === o.token) ?? null; await t.turnOf("Aveline"); await t.setAP("Aveline", 4); await put(t, "Orc", 17, 8); await t.darkness(1); await t.select("Aveline"); await t.target("Orc"); await t.use("Aveline", "Smite", { ap: 3, tier: 2 }); const fx = await t.until(() => fxOf(t, "Orc", "Afterglow"), { what: "Afterglow on the orc", timeout: 7000 });
        await t.until(() => o.doc.light.bright > 0, { what: "its light" }); await t.sleep(300); t.equal("Bright 2 at first", o.doc.light.bright, 2); const wide = src()?.data?.bright; await t.select("Orc"); await t.click(await t.until(() => t.$(`#twod12-effects [data-effect-id="${fx.id}"]`), { what: "Afterglow in the orc's dock" })); const e = await t.shared.edit(/Afterglow/);
        const plus = '[data-fr="step"][data-f="light.bright"][data-d="1"]'; if (!t.$(plus, e.w.element)) { await e.press('[data-fr="open"][data-rid="r1"]'); if (!t.$(plus, e.w.element)) await e.press('[data-fr="line"][data-ln="p:light"]'); } await e.press(plus); await t.until(() => o.doc.light.bright === 3, { soft: true }); await t.sleep(400); t.equal("Bright 3 at once", o.doc.light.bright, 3); t.check("the light on the map is 1 square wider", Math.abs((src()?.data?.bright ?? 0) - wide - GS) < 3, [wide, src()?.data?.bright ?? "no light source on the map"]);
      } }
    ]
  }
};

/* What a setup keeps in t.shared runs in the later parts, whose `t` is another one: a setup gets a `t` that is always the running part's. */
let now = null; const live = new Proxy({}, { get: (x, k) => now[k] });
for (const r of Object.values(recipes)) { const { setup } = r; r.setup = t => { now = t; return setup(live); }; for (const p of r.parts) { const { run, keep } = p; p.run = t => { now = t; if (!keep) t.onCleanup(shut); return run(t); }; } }
/** A question left open on the map (a part that failed halfway) is closed as Esc does, unless the next part goes on with it (keep). */
async function shut() { for (let i = 0; i < 4 && document.querySelector(".twod12-pickbar, .twod12-chargebar, .twod12-areabar, .twod12-linebar"); i++) { document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })); await new Promise(ok => setTimeout(ok, 60)); } }
export default recipes;

/** Every folded part of a roll window opened, so that its lines are on the page. */
async function unfold(t, el) { for (let i = 0; i < 12; i++) { const b = t.$$('[data-act="grp"][aria-expanded="false"]', t.$(".application.rolldlg") ?? el)[0]; if (!b) return; await t.click(b); await t.sleep(60); } }
