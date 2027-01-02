// Group H's recipes: the bars of Vigor, Resolve and Grit, the Breaking Point, healing. How one is written: README.md, "Writing a recipe". What stays open: recipes-h.notes.md.
const DUR = "Durgan (level 1)", ORC = "Orc Warrior", LOOKS = ["modern", "classic"], THEMES = ["dark", "light"];
/** Only on the bench (smoke.mjs), never in Foundry: what these recipes need there and _bench.mjs hasn't got (_bench-h.mjs, not in dist). */
const dress = async () => { if (/the bench|a stand-in/.test(game.version)) await (await import("./_bench-h.mjs")).dress(); };
const soon = async (t, label, fn, detail = () => "", timeout = 3000) => { const ok = await t.until(fn, { soft: true, timeout }); return t.check(label, ok, ok ? "" : detail()); };
const r1 = v => Math.round(v * 10) / 10, rnd = b => (b ? Object.fromEntries(["left", "top", "right", "bottom"].map(k => [k, r1(b[k])])) : null);
/** What is left: "Vigor/Grit/Resolve". */
const left = who => { const s = who.actor.system; return `${s.vigorLeft}/${s.gritLeft}/${s.resolveLeft}`; };
const closeSidebar = async t => { ui.sidebar.toggleExpanded(false); await t.sleep(300); };
const words = (t, e) => t.text(e).replace(/\s+/g, " ").trim();
const urlOf = v => /url\("?([^")]+)"?\)/.exec(v ?? "")?.[1] ?? "";
/** Does a picture's file load? win: the window that asks for it. */
const loads = async (src, win = globalThis) => { const i = new (win?.Image ?? Image)(), ok = new Promise(r => { i.onload = () => r(true); i.onerror = () => r(false); }); i.src = src; return (await ok) && i.naturalWidth > 0; };
const ratioOf = (t, a, b) => { const x = t.luminance(a), y = t.luminance(b); return r1((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)); };
const zoom = async (t, who, scale) => { const c = who.center; canvas.pan({ x: c.x, y: c.y, scale }); await t.sleep(450); };

/* ---------------------------------------------------------------- a token's bars, read from the pixels of their picture */
const barsOn = who => who.token.bars;
/** The picture of the bars (healthbar.mjs puts it on Foundry's own bar), or null while it is made. */
const picOf = (t, who) => t.drawn(t.need(barsOn(who), `${who.name}'s bars (Token#bars)`), { deep: 3 }).find(d => d.kind === "Sprite" && !d.obj.destroyed && d.obj.twod12Of?.tex) ?? null;
/** A color's name, by its channels alone, not by the system's list of colors. */
function hue([r, g, b, a = 255]) {
  if (a < 128) return "";
  if (Math.max(r, g, b) < 75) return "dark";
  if (Math.min(r, g, b) > 185 && r - b < 60) return "pale";
  if (r > 1.6 * g && r > 1.6 * b) return "red";
  if (r > g && b > 1.35 * g && b > r) return "violet";
  if (b > 1.25 * g && b > 1.4 * r) return "blue";
  if (g > 1.25 * r && g > 1.25 * b) return g > 170 ? "bright green" : "green";
  return r > g && g > b && r - b > 80 ? "bronze" : "";
}
/** The runs of one line of the picture, from left to right: [{ is, from, to }], 0 to 1 of the painted width. The rims, the seams and what is thinner than 0.8% are left out. */
function runs(p, y, x0, x1) {
  const all = [], out = [], w = x1 - x0 + 1, put = (l, r) => { const e = l.at(-1); if (e?.is === r.is) e.to = r.to; else l.push({ ...r }); };
  for (let x = x0; x <= x1; x++) { const is = hue(p.at(x, y)); if (is) put(all, { is, from: x, to: x + 1 }); }
  for (const r of all) if (r.to - r.from > w * (r.is === "dark" ? 0.025 : 0.008)) put(out, r);
  return out.map(r => ({ is: r.is, from: (r.from - x0) / w, to: (r.to - x0) / w }));
}
/** top: Vigor and Resolve's line, low: Grit's; box: the painted part on the screen; rgb(fx, fy): the color at a place of it. */
function readBars(t, who) {
  const d = t.need(picOf(t, who), `the picture of ${who.name}'s bars`), p = t.pixels(d.obj), W = p.width, H = p.height, on = (x, y) => p.at(x, y)[3] > 128;
  let x0 = 0, x1 = W - 1, y0 = 0, y1 = H - 1;
  while (x0 < W && !on(x0, H >> 1)) x0++;
  while (x1 > x0 && !on(x1, H >> 1)) x1--;
  while (y0 < H && !on(W >> 1, y0)) y0++;
  while (y1 > y0 && !on(W >> 1, y1)) y1--;
  t.need(x1 - x0 > 20 && y1 - y0 > 6, `something painted in ${who.name}'s bars (${W} x ${H})`);
  const h = y1 - y0 + 1, w = x1 - x0 + 1, sx = d.box.width / W, sy = d.box.height / H, line = f => runs(p, Math.round(y0 + h * f), x0, x1);
  return { top: line(0.285), low: line(0.75), rgb: (fx, fy) => p.at(Math.round(x0 + fx * (w - 1)), Math.round(y0 + fy * (h - 1))), high: h * sy, tex: d.obj.texture,
    box: { left: d.box.left + x0 * sx, right: d.box.left + (x1 + 1) * sx, top: d.box.top + y0 * sy, bottom: d.box.top + (y1 + 1) * sy } };
}
/** The colors in their order; the pale line at a fill's end left out. */
const names = l => l.filter(r => r.is !== "pale").map(r => r.is).filter((x, i, a) => x !== a[i - 1]).join(", ");
/** The bars once their picture is another one than `was`. */
async function newBars(t, who, was = null) { await t.until(() => { const d = picOf(t, who); return d && d.obj.texture !== was; }, { what: `a new picture of ${who.name}'s bars`, timeout: 4000 }); await t.frames(3); return readBars(t, who); }
/** What the screen shows of the picture: a screen pixel is the mean of the picture's pixels under it (3 across at zoom 1, 6 at 0.5). at(fx, fy): the color round a place of it;
 *  line(fy, from, to): each screen pixel's color between two places of a line. */
function onScreen(b) {
  const w = b.box.right - b.box.left, h = b.high, mean = (cx, cy) => { const l = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) l.push(b.rgb(Math.min(1, Math.max(0, (cx + (i + 0.5) / 6) / w)), Math.min(1, Math.max(0, (cy + (j + 0.5) / 6) / h)))); return [0, 1, 2].map(k => l.reduce((a, c) => a + c[k], 0) / l.length); };
  return { at: (fx, fy) => mean(fx * w - 0.5, fy * h - 0.5), line: (fy, from, to) => Array.from({ length: Math.max(1, Math.ceil((to - from) * w)) }, (_, i) => mean(Math.floor(from * w) + i, fy * h - 0.5)) };
}
/** The last hit's pale part on a token's bars: [{ x, w }] (the rectangles of the Graphics that healthbar.mjs keeps for it). */
function paleOn(who) {
  const g = barsOn(who)?.children?.map(b => b.twod12Ghost).find(o => o && !o.destroyed), data = g?.geometry?.graphicsData;
  if (!g) return [];
  return Array.isArray(data) ? data.filter(x => x.shape?.width > 0).map(x => ({ x: x.shape.x, w: x.shape.width })) : (g.ops ?? []).filter(o => o.op === "drawRect").map(o => ({ x: o.args[0], w: o.args[2] }));
}

/* ---------------------------------------------------------------- the bars in the HUD, on a sheet, in the Turn order */
const barAt = (t, root, who) => (root ? t.$$("twod12-health", root).find(e => e.dataset.key === who.actor.uuid) ?? null : null);
const barIn = (t, root, who) => { const e = barAt(t, root, who); return e && t.$("svg", e) ? e : null; };   // drawn
const hudBar = (t, who) => t.until(() => barIn(t, t.$("#twod12-hud"), who), { what: `${who.name}'s bars in the HUD` });
const sheetBar = (t, who) => t.until(() => barIn(t, who.actor.sheet.element, who), { what: `the bars on ${who.name}'s sheet` });
/** The part of a word's box that its digits fill: a font's box is taller than a line 18 px high, and what is past the digits is empty. */
const digits = (t, e) => { const b = t.box(e), half = 0.4 * (parseFloat(t.css(e, "fontSize")) || 0), y = (b.top + b.bottom) / 2; return half * 2 < b.bottom - b.top ? { ...b, left: b.left, right: b.right, width: b.width, top: y - half, bottom: y + half, height: half * 2 } : b; };
const numbers = (t, el) => t.$$("text.hs-t", el).map(t.text);   // Vigor, Resolve, Grit: the order they are drawn in
/** The pictures of the symbols that show: { vigor: [...], resolve, grit }. */
function symbols(t, el) {
  const out = { vigor: [], resolve: [], grit: [] };
  for (const i of t.$$("image", el)) { const k = /health\/(vigor|resolve|grit)-/.exec(i.getAttribute("href") ?? "")?.[1]; if (k && t.css(i, "display") !== "none") out[k].push(i); }
  return out;
}
/** A symbol in two halves: its picture twice, each cut by a path of its own. */
const halved = (t, el, k) => { const l = symbols(t, el)[k]; return l.length === 2 && l.every(i => i.closest("[clip-path]")); };
const fillOf = (t, el) => t.rgba(t.css(el, "fill"));
/** All that is measured of one drawing with numbers. want: Vigor's, Resolve's and Grit's. */
async function measure(t, el, where, want) {
  for (const [k, l] of Object.entries(symbols(t, el))) for (const i of l) { const src = i.getAttribute("href"); t.check(`${where}: the picture of ${k} loads`, await loads(src), src); }
  // from here on nothing is awaited: every box is of the same moment, and of the drawing that is there now
  const all = t.box(el), txt = t.$$("text.hs-t", el), tracks = t.$$(".hs-track", el).map(e => t.box(e)), s = symbols(t, el);
  t.equal(`${where}: the three numbers and no names`, words(t, el).replace(/ /g, ""), want.join(""));
  t.need(tracks.length === 3 && txt.length === 3 && ["vigor", "resolve", "grit"].every(k => s[k].length === 1), `${where}: three bars, three numbers, three symbols`);
  const [v, r, g] = tracks, [heart, brain, anvil] = ["vigor", "resolve", "grit"].map(k => t.box(s[k][0])), level = (a, b) => Math.abs(a.y - b.y) < 1.5;
  t.check(`${where}: Vigor left of Resolve, both over Grit`, v.right <= r.left && Math.abs(v.top - r.top) < 1.5 && Math.max(v.bottom, r.bottom) <= g.top && g.left <= v.left + 1.5 && g.right >= r.right - 1.5, [v, r, g].map(rnd));
  t.check(`${where}: the heart and the anvil at the left, the brain at the right, each level with its bar`, heart.right <= v.left + 1 && anvil.right <= g.left + 1 && brain.left >= r.right - 1 && level(heart, v) && level(anvil, g) && level(brain, r), [heart, anvil, brain].map(rnd));
  txt.forEach((e, i) => { const b = t.box(e), k = tracks[i]; t.check(`${where}: ${t.text(e)} is whole inside its bar`, b.width > 0 && b.left >= k.left - 0.5 && b.right <= k.right + 0.5 && b.y > k.top && b.y < k.bottom, { number: rnd(b), bar: rnd(k) }); });
  t.check(`${where}: nothing passes its own place`, all.width > 0 && [v, r, g, heart, brain, anvil].every(b => b.left >= all.left - 1 && b.right <= all.right + 1 && b.top >= all.top - 1.5 && b.bottom <= all.bottom + 1.5), rnd(all));
  const ink = fillOf(t, txt[0]), rim = t.rgba(t.css(txt[0], "stroke")), low = Math.min(...[...t.$$(".hs-fill", el), ...t.$$(".hs-track", el)].map(e => ratioOf(t, ink, fillOf(t, e))));
  t.check(`${where}: one ink for the three, 4.5 or more on each bar's color, on a dark rim`, low >= 4.5 && ratioOf(t, ink, rim) >= 7 && txt.every(e => t.css(e, "fill") === t.css(txt[0], "fill")), { lowest: low, rim: ratioOf(t, ink, rim) });
  return { fills: t.$$(".hs-fill", el).map(e => t.css(e, "fill")).join(), skin: t.$$(".hs-skin", el).length, pic: s.vigor[0].getAttribute("href") };
}
/** The part of a bar that a click changes, and a place on it beside the number. */
const barHit = (t, el, pool) => t.need(t.$$(`.hs-hit[data-pool="${pool}"]`, el).find(e => !e.dataset.action), `the bar of ${pool} to click`);
const beside = (t, hit) => { const b = t.box(hit); return { x: b.left + b.width * (hit.dataset.pool === "body" ? 0.3 : 0.16), y: b.y }; };
/** Foundry's Token HUD of a creature, with the system's boxes in it. */
async function tokenHud(t, who) {
  const hud = t.need(canvas.hud?.token, "Foundry's Token HUD (canvas.hud.token)");
  await hud.bind(who.token); t.onCleanup(() => hud.close({ animate: false }));
  return t.until(() => hud.rendered && hud.element?.querySelector(".twod12-hpbox.v") && hud.element, { what: "the Token HUD's red box" });
}

/* ---------------------------------------------------------------- the discs */
/** The place, in the map's interface group, of the layer that holds this object. */
const layerOf = obj => { for (let o = obj; o; o = o.parent) { const i = canvas.interface.children.indexOf(o); if (i >= 0) return i; } return -1; };
/** The condition discs that show: over the map's layers (top) and among the tokens' pictures (low; a disc's picture is 96 wide, tokenhalo.mjs BADGE). */
async function discs(t) {
  const M = await t.system("mapmark"), live = c => c.visible && !c.destroyed, pics = new Set(canvas.tokens.placeables.map(k => k.mesh));
  return { top: canvas.interface.children.filter(c => c.twod12Tier === M.Z.DISCS && live(c)), low: canvas.primary.children.filter(c => !pics.has(c) && live(c) && c.texture?.width === 96) };
}
/** Does a disc lie on this creature's square? */
const lies = (disc, who) => { const { x, y } = disc.position, r = disc.width / 2, d = who.doc, dx = x - Math.max(d.x, Math.min(x, d.x + 100)), dy = y - Math.max(d.y, Math.min(y, d.y + 100)); return dx * dx + dy * dy < r * r * 0.96; };
/** Puts a token on a square: no movement of his turn. */
const put = async (t, who, col, row) => { await who.doc.update({ x: col * 100, y: row * 100 }, { twod12Move: "undo", animate: false }); await t.sleep(300); };
/** A token under the mouse counts as in use, so its discs go over everything (tokenhalo.mjs `inUse`): the pointer goes to an empty square; a real mouse left on the token is BROKE. */
async function notHovered(t, who) {
  if (who.token.hover) await t.mapMove(who.col, 2);
  await t.until(() => !who.token.hover, { what: `the mouse away from ${who.name} (move the mouse off the map and off the Turn order, then run this part again)`, timeout: 2000 });
}
async function besideTheOrc(t, how) {
  const dur = t.who("Durgan"); await t.release(); await notHovered(t, dur); await t.sleep(400); await notHovered(t, dur);
  const orc = t.who("Orc"), { top, low } = await discs(t), all = canvas.primary.children, at = all.indexOf(orc.token.mesh), mine = low.filter(d => lies(d, orc)), over = top.filter(d => lies(d, orc));
  t.need(at >= 0, "the orc's picture among the map's");
  t.check(`${how}: some of his discs lie on the orc's square`, mine.length + over.length > 0, { over: top.map(d => [d.position.x, d.position.y].map(r1)), among: low.length, orc: [orc.doc.x, orc.doc.y] });
  t.check(`${how}: none of them is drawn over the orc's picture`, !over.length && mine.every(d => all.indexOf(d) < at), { discs: mine.map(d => `place ${all.indexOf(d)}, sort ${d.sort}`), orc: `place ${at}, sort ${orc.token.mesh.sort}`, overTheMap: over.length });
}

/* ---------------------------------------------------------------- breaking-point */
/** The orc's attack takes Durgan's Vigor to 0. */
async function strike(t) { const dur = t.who("Durgan"); await t.hit("Orc", dur, dur.actor.system.bdt + 3); await t.until(() => dur.actor.system.vigorLeft === 0, { what: "his Vigor at 0", timeout: 6000 }); await t.sleep(700); }
const breakLines = (t, since) => t.messages(since).filter(m => /Breaking Point/.test(m.content));

export default {
  "grit-bars": {
    async setup(t) {
      await dress(); await closeSidebar(t);
      const all = [[DUR, "Durgan", 9], ["Goblin Sneak", "Goblin", 12], [ORC, "Orc", 15], ["Ash Priest", "Priest", 18]];
      for (const [who, name, col] of all) await t.spawn(who, { col, row: 9, name });
      await t.combat(null, { order: ["Durgan", "Orc", "Goblin", "Priest"] });
    },
    parts: [
      { claim: "grit-bars#1", text: "on the token: red, bronze and blue over green, on its lower edge, no symbol and no number, in both looks and at three zooms", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc"), seen = {};
        await t.release();
        for (const look of LOOKS) {
          await t.look(look); await zoom(t, orc, 1);
          const b = seen[look] = await newBars(t, orc, seen.modern?.tex), box = t.tokenBox(orc);
          t.equal(`${look}: the upper line, from left to right`, names(b.top), "red, bronze, blue");
          t.equal(`${look}: the lower line`, names(b.low), "green");
          t.check(`${look}: the bars end on the token's lower edge and keep to its width`, Math.abs(b.box.bottom - box.bottom) <= 1.5 && b.box.left >= box.left - 3 && b.box.right <= box.right + 3, { bars: rnd(b.box), token: rnd(box) });
          t.check(`${look}: they take under a third of the picture`, b.high > 12 && b.high < box.height / 3, r1(b.high));
          t.equal(`${look}: no symbol and no number on them`, t.drawn(barsOn(orc), { deep: 4 }).filter(d => d.visible && (d.text || (d.kind === "Sprite" && !d.obj.twod12Of?.tex))).length, 0);
        }
        const apart = [0.2, 0.8].map(x => { const a = seen.modern.rgb(x, 0.285), b = seen.classic.rgb(x, 0.285); return Math.max(...[0, 1, 2].map(i => Math.abs(a[i] - b[i]))); });
        t.check("the bars change with the look", seen.modern.tex !== seen.classic.tex && Math.max(...apart) > 6, apart);
        for (const z of [0.5, 1, 2]) {
          await zoom(t, orc, z); const b = readBars(t, orc), off = b.box.bottom - t.tokenBox(orc).bottom;
          t.check(`zoom ${z}: still on the edge, Grit's bar at least 3.5 px high`, Math.abs(off) <= 1.5 * Math.max(1, z) && b.high * 0.36 >= 3.5, { high: r1(b.high), off: r1(off) });
        }
      } },
      { claim: "grit-bars#1", text: "in the HUD and on the sheet: numbers and no names, the heart and the anvil left, the brain right, whole and readable, in both looks and themes", kind: "auto", timeout: 60000, async run(t) {
        const dur = t.who("Durgan"), want = ["22/22", "12/12", "16/16"], got = {};
        await t.look("modern"); await t.theme("dark"); await t.select(dur); await t.sheet(dur);
        for (const look of LOOKS) for (const theme of THEMES) {
          await t.look(look); await t.theme(theme); await t.sleep(300);
          got[`${look} ${theme}`] = [await measure(t, await hudBar(t, dur), `HUD, ${look} ${theme}`, want), await measure(t, await sheetBar(t, dur), `sheet, ${look} ${theme}`, want)];
        }
        ["HUD", "sheet"].forEach((k, i) => { const m = got["modern dark"][i], c = got["classic dark"][i]; t.check(`${k}: the bars change with the look`, m.pic !== c.pic && m.fills !== c.fills && m.skin === 0 && c.skin === 3, [m, c]); });
      } },
      { claim: "grit-bars#1", text: "on the token, at zoom 0.5 and 1, in both looks: the pale line where a bar ends is 3 to 1 or more on the empty track; each color is lighter than the empty track", kind: "auto", timeout: 60000, async run(t) {
        const pri = t.who("Priest"), s = pri.actor.system, half = { vigor: Math.ceil(s.bdt / 2), resolve: Math.ceil(s.mdt / 2) }, said = {};
        await t.release(); t.onCleanup(() => t.health(pri, { vigor: 0, resolve: 0 }));
        for (const [state, hurt, want] of [["half of each gone", half, ["red", "blue", "green"]], ["Vigor and some Grit gone", { ...half, vigor: s.bdt + Math.ceil(s.grit / 3) }, ["blue", "bright green"]]]) {
          let was = picOf(t, pri)?.obj.texture; await t.health(pri, hurt);
          for (const look of LOOKS) {
            await t.look(look); was = (await newBars(t, pri, was)).tex;
            for (const z of [0.5, 1]) {
              await zoom(t, pri, z); const b = readBars(t, pri), seen = onScreen(b), rows = [["top", 0.285], ["low", 0.75]].flatMap(([k, y]) => b[k].map((x, i) => ({ ...x, y, next: b[k][i + 1] }))), empty = rows.filter(x => x.is === "dark"), w = `${state}, ${look}, zoom ${z}`;
              t.need(empty.length, `${w}: an empty track`); const track = seen.at((empty[0].from + empty[0].to) / 2, empty[0].y), fills = rows.filter(x => want.includes(x.is));
              t.equal(`${w}: the colors there`, fills.map(x => x.is), want);
              for (const f of fills) {
                const own = seen.at((f.from + f.to) / 2, f.y), on = ratioOf(t, own, track); (said[look] ??= {})[f.is] = Math.min(on, said[look]?.[f.is] ?? 99);
                t.check(`${w}: ${f.is} on the empty track, 2 or more`, on >= 2, { ratio: on, color: own.map(Math.round), track: track.map(Math.round) });
                if (f.next?.is !== "dark" && f.next?.is !== "pale") continue;   // full: it ends at the bar's own end
                const px = seen.line(f.y, f.to - 0.01, f.to + 0.03), line = px.reduce((a, c) => (t.luminance(c) > t.luminance(a) ? c : a));
                t.check(`${w}: the pale line where ${f.is} ends, 3 or more on the empty track`, ratioOf(t, line, track) >= 3, { onTrack: ratioOf(t, line, track), line: line.map(Math.round) });
              }
            }
          }
        }
        t.note(`the bars' colors on the empty track: ${LOOKS.map(k => `${k} ${Object.entries(said[k]).map(e => e.join(" ")).join(", ")}`).join("; ")}`);
      } },
      { claim: "grit-bars#2", text: "-10 in the red box of the Token HUD: the red part shrinks to the left with a pale trail; the Turn order and the HUD follow; nothing jumps", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc");
        await t.look("modern"); await t.theme("dark"); ui.sidebar.changeTab("combat", "primary"); ui.sidebar.toggleExpanded(true); await t.sleep(500); await t.select(orc); await zoom(t, orc, 1);
        const was = await newBars(t, orc), hud = () => barIn(t, t.$("#twod12-hud"), orc), row = () => barIn(t, t.$("#combat"), orc), line = () => row()?.closest(".ct-c");
        await hudBar(t, orc); await t.until(row, { what: "the orc's bars in the Combat tab" }); t.need(line(), "the orc's row in the Combat tab");
        const red = t.$(".twod12-hpbox.v", await tokenHud(t, orc)), c = t.rgba(t.css(red, "borderTopColor"));
        t.check("the box typed in is the red one, with its Vigor", c[0] > 1.4 * c[1] && c[0] > 1.4 * c[2] && red.value === "21", { color: c, value: red.value });
        const spot = q => barAt(t, t.$(q), orc), places = () => JSON.stringify([...[spot("#twod12-hud"), spot("#combat"), spot("#combat")?.closest(".ct-c")].map(e => (e ? rnd(t.box(e)) : null)), rnd(picOf(t, orc)?.box)]), pale = el => (el ? t.$$(".hs-ghost", el).map(g => ({ x: Number(g.getAttribute("x")), w: Number(g.getAttribute("width")) })) : []), before = places();
        const film = t.sample(() => ({ map: paleOn(orc), hud: pale(hud()), row: pale(row()), places: places() }), 3000);   // the server's answer to the write comes in it too
        await t.type(red, "-10", { enter: true });
        const frames = (await film).map(f => f.value).filter(Boolean), now = await newBars(t, orc, was.tex), r0 = was.top[0], r2 = now.top[0];
        t.equal("10 Vigor damage, Grit and Resolve whole", left(orc), "11/16/13");
        t.equal("on the token: the red part, its empty place, the bronze line, the blue", names(now.top), "red, dark, bronze, blue");
        t.check("the red part begins where it did and ends further left, at 11 of 21", Math.abs(r2.from - r0.from) < 0.02 && Math.abs((r2.to - r2.from) / (r0.to - r0.from) - 11 / 21) < 0.05, [r0, r2]);
        for (const [k, where] of [["map", "on the token"], ["hud", "in the HUD"], ["row", "in the Turn order"]]) {
          const l = frames.map(f => f[k][0]).filter(Boolean), w = l.map(g => g.w);
          if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) { t.check(`${where}: no trail, as the computer asks for less motion`, !l.length); continue; }
          t.check(`${where}: a pale trail on what was lost shrinks to the left and goes`, w.length >= 3 && w.every((x, i) => !i || x <= w[i - 1] + 0.05) && w.at(-1) < w[0] * 0.7 && l.every(g => Math.abs(g.x - l[0].x) < 0.05) && !frames.at(-1)[k].length, { frames: w.length, first: l[0], last: l.at(-1), left: frames.at(-1)[k].length });
        }
        await soon(t, "the HUD says 11 of 21", () => numbers(t, hud())[0] === "11/21", () => numbers(t, hud()));
        await soon(t, "the Turn order says 11 of 21, in its words and in its bars", () => /11\/21/.test(words(t, line())) && row().dataset.h.startsWith("11 21 16 16 13 13"), () => [words(t, line()), row()?.dataset.h]);
        const moved = [...new Set(frames.map(f => f.places))].filter(p => p !== before);
        t.check("nothing jumps: the HUD's bars, the row, its bars and the token's bars keep their place at each frame", !moved.length, { before, then: moved.slice(0, 2) });
        t.check("the token's bars, as painted, stand where they stood", ["left", "top", "right", "bottom"].every(k => Math.abs(was.box[k] - now.box[k]) < 1), { before: rnd(was.box), after: rnd(now.box) });
      } },
      { claim: "grit-bars#3", needs: "grit-bars#2", text: "15 more: the red side empty before a bronze line; in the HUD the bar cracks, the heart breaks, Grit turns brighter and goes down; the ribbon says Bloodied", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc");
        await t.look("modern"); await t.select(orc); await zoom(t, orc, 1);
        const was = readBars(t, orc), h0 = await hudBar(t, orc);
        t.check("before it: no crack in the HUD, the heart whole", !t.$(".hs-shard", h0) && !halved(t, h0, "vigor"));
        await t.type(t.$(".twod12-hpbox.v", await tokenHud(t, orc)), "-15", { enter: true }); await t.until(() => left(orc) === "0/12/13", { what: "Vigor 0, Grit 12", fail: true });
        const b = await newBars(t, orc, was.tex); await t.sleep(1000);
        t.equal("on the token: an empty place, the bronze line, the blue", names(b.top), "dark, bronze, blue");
        t.check("the red side is empty over all its length", b.top[0].is === "dark" && b.top[0].from < 0.03 && b.top.find(r => r.is === "bronze").from > 0.4, b.top);
        t.equal("on the token: Grit brighter, then what it lost", names(b.low), "bright green, dark");
        t.check("Grit's part is 12 of 16 long, its color at least twice as bright as before", Math.abs(b.low[0].to - 0.75) < 0.04 && t.luminance(b.rgb(0.3, 0.75)) > 2 * t.luminance(was.rgb(0.3, 0.75)), [b.low[0], was.rgb(0.3, 0.75), b.rgb(0.3, 0.75)]);
        const tag = t.tokenDraw(orc, { deep: 3 }).find(d => d.visible && d.text === "Bloodied")?.box, box = t.tokenBox(orc);
        t.check("the ribbon says Bloodied and stands over the bars, inside the token", tag && tag.bottom <= b.box.top + 2 && tag.top > box.top && tag.left >= box.left - 1 && tag.right <= box.right + 1, { ribbon: rnd(tag), bars: rnd(b.box) });
        const h = await hudBar(t, orc), cracks = t.$$(".hs-shard", h).map(e => t.box(e)), tracks = t.$$(".hs-track", h).map(e => t.box(e)), number = t.box(t.$$("text.hs-t", h)[0]);
        t.equal("the HUD's numbers", numbers(t, h), ["0/21", "13/13", "12/16"]);
        t.check("in the HUD the red bar alone is cracked, clear of its number", cracks.length === 1 && cracks[0].left >= tracks[0].left - 1 && cracks[0].right <= number.left + 1.5, { cracks: cracks.map(rnd), number: rnd(number) });
        t.check("the heart is in two halves; the brain and the anvil are whole", halved(t, h, "vigor") && !halved(t, h, "resolve") && !halved(t, h, "grit"));
        const up = t.$$(".hs-up", h), g = t.$(".hs-fill.f-g", h);
        t.check("in the HUD Grit has two bright edges, and is 12 of 16 long", up.length === 2 && t.luminance(fillOf(t, up[0])) > 2 * t.luminance(fillOf(t, g)) && Math.abs(t.box(g).width / tracks[2].width - 0.75) < 0.02, { edges: up.map(e => t.css(e, "fill")), grit: rnd(t.box(g)) });
      } },
      { claim: "grit-bars#4", needs: "grit-bars#3", text: "Shift + right-click on the red box of the orc's sheet: violet stripes grow over Grit's line from the right, on the token too; what is left still shows", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc"), dur = t.who("Durgan"), from = [];
        await t.look("modern"); await zoom(t, orc, 1); await t.sheet(orc);
        let b = readBars(t, orc); const s0 = await sheetBar(t, orc);
        t.check("before it: no stripes", !names(b.low).includes("violet") && !t.$(".hs-nl, .hs-nle, .hs-nlr", s0));
        for (let i = 1; i <= 3; i++) {
          const hit = barHit(t, await sheetBar(t, orc), "body");
          await t.rightClick(hit, { shift: true, ...beside(t, hit) }); await t.until(() => orc.actor.system.nonlethal === i, { what: `${i} Nonlethal damage`, fail: true });
          b = await newBars(t, orc, b.tex); const v = b.low.filter(r => r.is === "violet"); from.push(v.length ? [v[0].from, v.at(-1).to] : null);
        }
        t.check("on the token the violet begins at Grit's right end and reaches further left each time", from.every(f => f && f[1] > 0.93) && from[1][0] < from[0][0] - 0.03 && from[2][0] < from[1][0] - 0.03, from);
        t.check("what is left of Grit still stands at its left, 9 of 16", b.low[0].is === "bright green" && Math.abs(b.low[0].to - 9 / 16) < 0.04, b.low);
        await t.until(() => { const e = barIn(t, orc.actor.sheet.element, orc); return e && numbers(t, e)[2] === "9/16"; }, { soft: true, timeout: 5000 });   // the sheet is drawn after the token: three clicks in a row, three drawings
        const s = await sheetBar(t, orc), track = t.box(t.$$(".hs-track", s)[2]), lanes = t.$$("rect", s).filter(e => /^url/.test(e.getAttribute("fill") ?? "") && !e.classList.contains("hs-skin")).map(e => t.box(e));
        t.check("on the sheet the stripes lie on Grit's line, from its right end, 3 of 16 long", lanes.length && lanes.every(q => q.top >= track.top - 1 && q.bottom <= track.bottom + 1) && Math.abs(Math.max(...lanes.map(q => q.right)) - track.right) < 1 && Math.abs((track.right - Math.min(...lanes.map(q => q.left))) / track.width - 3 / 16) < 0.03, { stripes: lanes.map(rnd), grit: rnd(track) });
        t.equal("the sheet keeps Grit's number", numbers(t, s)[2], "9/16");
        // Nonlethal damage taken while he still had Vigor: the stripes (from 8 of 16) reach over the Grit he has left (10 of 16)
        const old = picOf(t, dur)?.obj.texture; await dur.actor.update({ "system.damage": { bodyLethal: 20, bodyNonlethal: 8, mindLethal: 0, mindNonlethal: 0 } });
        const d = await newBars(t, dur, old), kinds = d.low.filter(r => r.to > 0.52 && r.from < 0.61).map(r => r.is);
        t.check("where they lie over what is left of Grit, its green shows between them", kinds.includes("violet") && kinds.some(k => /green/.test(k)), d.low);
      } },
      { claim: "grit-bars#5", fresh: true, text: "three conditions on Durgan alone, selected: his discs are over the orange frame and the bars", kind: "auto", async run(t) {
        const dur = t.who("Durgan");
        await put(t, dur, 9, 6); for (const c of ["Hindered", "Vulnerable", "Slowed"]) await t.put(dur, c);
        await t.select(dur); await t.until(async () => (await discs(t)).top.length >= 3, { what: "his discs over the map's layers", fail: true });
        const { top, low } = await discs(t), all = canvas.interface.children, border = t.need(dur.token.border, "the selection's frame (Token#border)"), frame = layerOf(border), bars = layerOf(barsOn(dur));
        t.need(frame >= 0 && bars >= 0, "the layer of the frame and of the bars in canvas.interface");
        const f = border.getBounds(), sq = t.tokenBox(dur); t.check("he is selected and his frame is drawn round him", dur.token.controlled && border.visible === true && f.width >= sq.width * 0.9 && f.height >= sq.height * 0.9, { selected: dur.token.controlled, visible: border.visible, frame: [f.width, f.height].map(r1), token: rnd(sq) });
        t.check("each disc is drawn after the frame and the bars", top.every(d => all.indexOf(d) > Math.max(frame, bars)) && !low.length, { discs: top.map(d => all.indexOf(d)), frame, bars, amongThePictures: low.length });
      } },
      { claim: "grit-bars#5.beside", after: "grit-bars#5", text: "beside the orc, nothing selected, both with the same sort, as Foundry makes them: no disc covers the orc's picture", kind: "auto", async run(t) {
        const orc = t.who("Orc"), dur = t.who("Durgan"); for (const k of [dur, orc]) await k.doc.update({ sort: 0 });
        await put(t, dur, orc.col + 1, orc.row); t.need(dur.doc.sort === orc.doc.sort, "the two tokens with one sort"); await besideTheOrc(t, "the same sort");
      } },
      { claim: "grit-bars#5.last", after: "grit-bars#5.beside", text: "the same, with Durgan over the orc in Foundry's order, as when he is dropped after it", kind: "auto", async run(t) {
        await t.who("Durgan").doc.update({ sort: 9 }); await t.sleep(300); await besideTheOrc(t, "Durgan put last");
      } },
      { claim: "grit-bars#5.up", after: "grit-bars#5.last", text: "the same, with Durgan 5 squares up", kind: "auto", async run(t) {
        const dur = t.who("Durgan"); await dur.doc.update({ elevation: 5 }, { twod12Move: "undo", animate: false }); await t.until(() => dur.token.mesh?.elevation === 5, { what: "his picture 5 up (Token#mesh.elevation)" }); await besideTheOrc(t, "Durgan 5 up");
      } },
      { claim: "grit-bars#6", fresh: true, text: "Durgan's sheet in a window of its own: the same bars; a click heals 1, a right-click deals 1, a right-click on Grit does nothing", kind: "auto", async run(t) {
        const dur = t.who("Durgan"), app = dur.actor.sheet;
        await t.look("modern"); await dur.actor.update({ "system.damage.bodyLethal": 5 }); await t.sheet(dur); const said = numbers(t, await sheetBar(t, dur));
        t.need(typeof app.detachWindow === "function", "ApplicationV2#detachWindow");
        let win = null;   // the other window: it is closed whatever became of the sheet
        t.onCleanup(async () => { try { await app.attachWindow({}); } catch (e) { /* closed already */ } try { await app.close({ animate: false }); } finally { if (win && win !== window && !win.closed) win.close?.(); } });
        await app.detachWindow({}); const own = () => app.element?.ownerDocument && app.element.ownerDocument !== document;
        if (!await t.until(own, { what: "the sheet in a window of its own", timeout: 6000, soft: true })) t.skip("this Foundry opened no window of its own for a script"); const page = app.element.ownerDocument; win = page.defaultView; await t.sleep(500);
        const first = await sheetBar(t, dur), w = t.box(first), s = t.box(t.$("svg", first)), styles = first.ownerDocument.defaultView?.getComputedStyle?.bind(first.ownerDocument.defaultView) ?? getComputedStyle;
        t.equal("the same numbers", numbers(t, first), said);
        t.check("the bars are drawn over their whole width", w.width > 150 && Math.abs(s.width - w.width) < 2 && s.height > 40, { element: rnd(w), drawing: rnd(s) });
        const pics = Object.entries(symbols(t, first)).flatMap(([k, l]) => l.map(i => [k, i.getAttribute("href")])); t.equal("a symbol beside each bar", pics.map(p => p[0]), ["vigor", "resolve", "grit"]);
        for (const [k, src] of pics) t.check(`the picture of ${k} loads in that window`, await loads(src, win), src);
        t.equal("in their colors", t.$$(".hs-fill", first).map(e => hue(t.rgba(styles(e).fill).slice(0, 3))), ["red", "blue", "green"]);
        for (const [label, pool, press, want] of [["a click on the red bar heals 1", "body", t.click, "18/16/12"], ["a right-click on it deals 1", "body", t.rightClick, "17/16/12"], ["a right-click on Grit does nothing", "grit", t.rightClick, "17/16/12"]]) {
          const hit = barHit(t, await sheetBar(t, dur), pool); await press(hit, beside(t, hit)); await t.sleep(500); t.equal(label, left(dur), want);
        }
        await soon(t, "the bars in that window follow", () => numbers(t, barIn(t, app.element, dur))[0] === "17/22"); t.check("the sheet stayed in that window through the clicks", own() && app.element.ownerDocument === page);
      } },
      { claim: "grit-bars#1", text: "the bars read at a glance", kind: "look", question: "Olhe as barras de vida em três lugares: nos tokens, na HUD embaixo e na ficha do orc aberta. Dá para ler todas sem esforço?", async run(t) {
        const orc = t.who("Orc"), app = orc.actor.sheet;
        await t.look("modern"); await t.health("Durgan", { vigor: 9, resolve: 4 }); await t.health(orc, { vigor: 25 }); await t.health("Priest", { vigor: 3, resolve: 24 });
        await t.select(orc); await t.sheet(orc); app.setPosition?.({ left: Math.max(20, innerWidth - (app.position?.width || 560) - 60), top: 60 });
        const c = t.who("Goblin").center; canvas.pan({ x: c.x + 380, y: c.y + 60, scale: 1 }); await t.sleep(900);
        for (const n of ["Durgan", "Orc", "Priest"]) t.need(picOf(t, t.who(n)), `${n}'s bars`); await hudBar(t, orc); await sheetBar(t, orc);
      } }
    ]
  },

  "breaking-point": {
    async setup(t) { await dress(); await t.spawn(DUR, { col: 10, row: 9, name: "Durgan" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc" }); await t.combat(null, { order: ["Orc", "Durgan"] }); },
    parts: [
      { claim: "breaking-point#1", text: "an attack takes Durgan's Vigor to 0: one line offers Prone; clicked twice he is Prone, once; the heart on his sheet breaks", kind: "auto", timeout: 45000, async run(t) {
        const dur = t.who("Durgan"), since = t.now();
        await t.openChat(); await t.sheet(dur); t.check("before it: the heart is whole", !halved(t, await sheetBar(t, dur), "vigor")); await strike(t);
        await t.until(() => breakLines(t, since).length, { what: "the line about the Breaking Point", fail: true, timeout: 6000 }); await t.sleep(600);
        const l = breakLines(t, since), card = () => t.cardEl(l[0]), chips = () => t.$$('[data-twod12="byHand"]', card()), prone = () => [...dur.actor.effects].filter(e => e.statuses?.has("prone")).length;
        await t.until(card, { what: "that line in the chat" });
        t.equal("one line", l.length, 1); t.check("it says who, what, and that it is a Breaking Point", /Durgan is Bloodied for the first time: a Breaking Point/.test(words(t, card())), words(t, card()));
        t.equal("it offers Prone alone", chips().map(t.text), ["Prone"]); t.readable("the offer", chips()[0]);
        let given = 0; { const id = Hooks.on("createActiveEffect", e => { if (e.parent === dur.actor && e.statuses?.has?.("prone")) given++; }); t.onCleanup(() => Hooks.off("createActiveEffect", id)); }   // an update of it isn't a second giving
        const chip = chips()[0], two = [t.click(chip), t.click(chip, { force: true })]; await Promise.all(two);
        await t.until(prone, { what: "Prone", fail: true }); await t.sleep(900); t.equal("clicked twice: Prone, once, given a single time", [prone(), given], [1, 1]);
        await soon(t, "the line shows that it was given", () => !chips().length && t.$(".fa-check", card()), () => words(t, card()));
        await soon(t, "the heart on his sheet is in two halves, the brain whole", () => { const e = barIn(t, dur.actor.sheet.element, dur); return e && halved(t, e, "vigor") && !halved(t, e, "resolve"); });
      } },
      { claim: "breaking-point#2", needs: "breaking-point#1", text: "healed to full the heart stays broken; Vigor at 0 again gives no second line", kind: "auto", timeout: 45000, async run(t) {
        const dur = t.who("Durgan");
        await t.sheet(dur); await t.health(dur, { vigor: 0, resolve: 0 }); await t.sleep(600);
        const el = await sheetBar(t, dur); t.equal("his Vigor is full", numbers(t, el)[0], "22/22"); t.check("the heart is still in two halves, the bar has no crack", halved(t, el, "vigor") && !t.$(".hs-shard", el));
        const since = t.now(); await strike(t); await t.sleep(1500); t.check("he is Bloodied again", dur.actor.system.bloodied); t.equal("no second line", breakLines(t, since).length, 0);
      } },
      { claim: "breaking-point#3", needs: "breaking-point#2", text: "healed to full and the encounter over: the heart on the open sheet is whole again", kind: "auto", async run(t) {
        const dur = t.who("Durgan"), whole = () => { const e = barIn(t, dur.actor.sheet.element, dur); return e && symbols(t, e).vigor.length === 1 && !halved(t, e, "vigor"); };
        // nothing of his is left for the encounter's end to change (Prone, Surge and its log): else that change draws the sheet too, and this would never show that the end itself does
        for (const e of [...dur.actor.effects].filter(x => x.statuses?.size)) await e.delete(); await t.health(dur, { vigor: 0, resolve: 0, surge: 0 }); await dur.actor.unsetFlag("twod12", "surgeLog");
        await t.sheet(dur); await t.sleep(500); t.check("before it ends: still broken", halved(t, await sheetBar(t, dur), "vigor"));
        let wrote = 0; for (const h of ["updateActor", "deleteActiveEffect", "updateActiveEffect"]) { const id = Hooks.on(h, d => { if (d === dur.actor || d.parent === dur.actor) wrote++; }); t.onCleanup(() => Hooks.off(h, id)); }
        await t.fight.delete(); await soon(t, "the heart is whole again, with nobody touching the sheet", whole, () => "still in two halves", 4000);
        if (wrote) t.note("something of his was written as the encounter ended: that may have drawn the sheet, not the end itself (the headless test asks for that)");
      } }
    ]
  },

  "grit-heal": {
    async setup(t) { await dress(); await closeSidebar(t); await t.spawn("Aveline (level 1)", { col: 9, row: 9, name: "Aveline" }); await t.spawn(DUR, { col: 11, row: 9, name: "Durgan" }); },
    parts: [
      { claim: "grit-heal#1", text: "Aveline's Rally Points: a coin for each one left, an empty place for a spent one, all on one line, in both looks and themes", kind: "auto", timeout: 45000, async run(t) {
        const ave = t.who("Aveline"), seen = new Set(), pic = e => urlOf(t.css(e, "backgroundImage"));
        await ave.actor.update({ "system.rallyUsed": 2 }); await t.sheet(ave);
        for (const look of LOOKS) for (const theme of THEMES) {
          await t.look(look); await t.theme(theme);
          const w = `${look} ${theme}`, line = t.need(t.$(".ps2-l.rally", ave.actor.sheet.element), "the line of the Rally Points"), pips = t.$$(".ps2-rpips i", line), on = pips.filter(e => e.classList.contains("on")), max = ave.actor.system.rallyMax;
          t.equal(`${w}: a place for each point, the last two of them spent`, pips.map(e => (on.includes(e) ? 1 : 0)).join(""), "1".repeat(max - 2) + "00"); t.need(on.length && on.length < max, "coins left and spent ones");
          const coin = pic(on[0]), seat = pic(pips.at(-1)); seen.add(coin);
          t.check(`${w}: the coin's picture on each one left, the empty place's on a spent one`, on.every(e => /\/coin(-on|-2)?(-light)?\.svg/.test(pic(e))) && pips.slice(-2).every(e => /\/coin-(off|seat)(-light)?\.svg/.test(pic(e))), [coin, seat]);
          for (const src of [coin, seat]) t.check(`${w}: ${src.split("/").pop()} loads`, await loads(src), src);
          // the coins and the number stand in a span one line high that cuts what is past it (actor-sheets.css, `.ps2-l.rally > span:first-child`): what broke to a second line is hidden there
          const clip = t.need(line.firstElementChild, "the coins' part of the line"), other = t.need(clip.nextElementSibling, "the Wounds' part of the line"), cut = t.css(clip, "overflow"), boxes = pips.map(e => t.box(e)), num = t.need(t.$(".ps2-rpips", line).nextElementSibling, "the number after the coins"), n = digits(t, num), b = t.box(clip), o = t.box(other), whole = x => x.width > 0 && x.top >= b.top - 0.5 && x.bottom <= b.bottom + 0.5 && x.left >= b.left - 0.5 && x.right <= b.right + 0.5;
          t.check(`${w}: each coin and the number are whole in the part of the line that shows them`, cut === "hidden" && boxes.every(whole) && whole(n), { overflow: cut, part: rnd(b), first: rnd(boxes[0]), last: rnd(boxes.at(-1)), number: rnd(n) });
          t.check(`${w}: one line: the coins are level, the Wounds stand at their right`, boxes.every(x => Math.abs(x.top - boxes[0].top) < 1) && o.left >= b.right - 1 && o.top < b.bottom && o.bottom > b.top, { part: rnd(b), wounds: rnd(o) });
        }
        t.equal("another picture for each look and theme", seen.size, 4);
      } },
      { claim: "grit-heal#2", text: "a Rally Point with Durgan Bloodied, missing Grit and Resolve: Grit first, then Vigor and Resolve with Change the split; the coin about to be spent; the chat's shares", kind: "auto", timeout: 45000, async run(t) {
        const dur = t.who("Durgan");
        await t.openChat(); await t.look("modern"); await t.theme("dark"); await t.health(dur, { vigor: 26, resolve: 11 }); t.equal("Vigor, Grit, Resolve before", left(dur), "0/12/1");
        // as he does it: Steel Yourself's 1 AP button in the HUD, Use in its window, then the Rally button on its card (a click on a coin of the sheet only sets how many are left)
        const since = t.now(), dlg = t.need((await t.use(dur, "Steel Yourself", { ap: 1, wait: 6000 })).window, "Steel Yourself's window"); await t.click(await t.until(() => t.$("button.rd-go[data-act=roll]", dlg.element), { what: "its Use button" }));
        await t.click(await t.until(() => t.messages(since).map(m => t.$('[data-twod12-inline="Rally"]', t.cardEl(m))).find(Boolean), { what: "the Rally button on Steel Yourself's card", timeout: 6000 }));
        const w = (await t.window("twod12-healwin")).element, say = () => t.$$(".hw2-bar", w).map(e => words(t, e)), up = () => say().map(s => { const m = /(\d+) → (\d+)/.exec(s); return m ? m[2] - m[1] : NaN; }); await t.sleep(300);
        for (const look of LOOKS) {
          await t.look(look); const rows = t.$$(".hw2-bar", w).map(e => t.box(e)), pips = t.$$(".hw2-pips i", w), go = pips.filter(e => e.classList.contains("go")), src = go[0] ? urlOf(t.css(go[0], "backgroundImage")) : "", green = t.css(t.$(".hw2-bar.g .tr .l", w), "backgroundColor");
          t.check(`${look}: from top to bottom Grit, Vigor, Resolve`, say().map(s => /^[A-Z][a-z]+/.exec(s)?.[0]).join() === "Grit,Vigor,Resolve" && rows.every((b, i) => !i || b.top >= rows[i - 1].bottom - 1), [say(), rows.map(rnd)]);
          t.check(`${look}: Grit's bar is green`, /green/.test(hue(t.rgba(green).slice(0, 3))), green);
          t.check(`${look}: the last coin alone has the picture of one about to be spent (the bronze edge), and it loads`, go.length === 1 && pips.at(-1) === go[0] && /\/coin-go(-light)?\.svg/.test(src) && await loads(src), [pips.map(e => e.className), src]);
          for (const [q, what] of [[".hw2-bar.g .nm", "Grit"], [".hw2-bar.v .nm", "Vigor"], [".hw2-bar.r .nn", "Resolve's numbers"], [".hw2-lk", "Change the split"]]) t.readable(`${look}: ${what}`, t.need(t.$(q, w), q));
          t.equal(`${look}: no text cut`, t.cutText(w), []);
        }
        await t.look("modern"); const a = up();
        t.check("Grit is filled whole first, the rest goes to the other two", /12 → 16/.test(say()[0]) && a[0] === 4 && a[1] + a[2] === dur.actor.system.rallyHeal - 4, say());
        const link = t.need(t.$('button[data-hw="split"]', w), "the button of the split"); t.equal("the button under them", t.text(link), "Change the split"); await t.click(link); await t.click(await t.until(() => t.$('button[data-hw="step"][data-k="r"][data-d="-1"]', w), { what: "the split's steps" })); await t.sleep(200);
        const b = up(); t.equal("a step moves 1 from Resolve to Vigor", b, [4, a[1] + 1, a[2] - 1]);
        await t.click(t.$('button[data-hw="go"]', w)); await t.until(() => dur.actor.system.gritLeft === 16, { what: "the heal", fail: true }); await t.sleep(500); t.equal("he got what the window said", left(dur), `${b[1]}/16/${1 + b[2]}`);
        const m = t.need(t.messages(since).find(x => /healmsg/.test(x.content)), "the heal's line in the chat"), el = await t.until(() => t.cardEl(m), { what: "that line in the chat" });
        t.check("the chat says how much went to each", words(t, el).includes(`4 Grit, ${b[1]} Vigor, ${b[2]} Resolve`) && t.visible(el), words(t, el));
      } }
    ]
  }
};
