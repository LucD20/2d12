// Group A's recipes: sheets, cards, editors and typed messages. How one is written: README.md, "Writing a recipe". The headless tests of the same ids
// (twod12/tools/tests/checklist) prove the logic on a stand-in; here the same flows go through Lucas's own Foundry, and what they can't see is measured.
// What the bench can't show, what is assumed and which parts show a known bug: recipes-a.notes.md.
const AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", TOB = "Tobin (level 1)", KAE = "Kaela (level 1)", SYL = "Sylwen (level 1)", ORC = "Orc Warrior", GOB = "Goblin Sneak", PRI = "Ash Priest";
// what lies behind the HUD, whose panel is a little see-through: a map of middle gray (about what the tests' scene shows)
const MAP = { under: "#808080" };
/** f() with the map's color counted behind a window or the HUD: Foundry's page has a solid black ground under the map's canvas, and a measure that walks up the page stops at it. */
function overMap(el, f) {
  const up = []; for (let e = el.closest(".application, #twod12-hud")?.parentElement; e; e = e.parentElement) up.push([e, e.getAttribute("style")]);
  for (const [e] of up) for (const [k, v] of [["transition", "none"], ["background-image", "none"], ["background-color", "transparent"]]) e.style.setProperty(k, v, "important");
  try { return f(); } finally { for (const [e, was] of up) was === null ? e.removeAttribute("style") : e.setAttribute("style", was); }
}
// ms left to a change that goes to the server and comes back as a new drawing of the sheet (his world may be hosted far away)
const SERVER = 450;
const CHIP = "[data-twod12-inline]", COND = '[data-twod12-inline="Condition"]';

/* ================================================================ small helpers: t is always the first argument */
/** An element's words as they are written: textContent, so a style's upper case or a closed tab doesn't change them. */
const words = el => String(el?.textContent ?? "").replace(/\s+/g, " ").trim();
const named = (list, re) => [...list].find(e => (re instanceof RegExp ? re.test(words(e)) : words(e) === re)) ?? null;
/** What the element is painted with, named in a FAIL's detail. */
const tag = el => (el ? `<${el.localName} class="${el.className?.baseVal ?? el.className}">` : "nothing");
const packDoc = async (t, pack, name) => { const p = t.need(game.packs.get(`twod12.${pack}`), `the compendium ${pack}`), e = t.need([...(await p.getIndex())].find(x => x.name === name), `${name} in the compendium ${pack}`); return t.need(await p.getDocument(e._id ?? e.id), `${name} of the compendium ${pack}`); };
/** A world item, as the sidebar's Create Item or a compendium's Import makes it. */
const makeItem = async (t, type, name) => t.need(await Item.create({ name, type, img: "icons/svg/aura.svg" }), `the world item ${name}`);
const copyItem = async (t, pack, name) => { const d = (await packDoc(t, pack, name)).toObject(); delete d._id; delete d.folder; return t.need(await Item.create(d), `a world copy of ${name}`); };
/** A document dropped on an element, as a drag from the sidebar or a compendium ends. */
async function drop(t, el, doc) {
  t.need(el, `the place to drop ${doc.name} on`); const data = new DataTransfer(), r = el.getBoundingClientRect(); data.setData("text/plain", JSON.stringify({ type: doc.documentName, uuid: doc.uuid }));
  el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, composed: true, dataTransfer: data, clientX: r.left + r.width / 2, clientY: r.top + 8 })); await t.sleep(SERVER + 250);
}
/** An open sheet, looked at again at each step: it draws itself anew after every change, so an element of before is soon off the page. */
function face(t, doc) {
  const el = () => t.need(doc.sheet?.element?.isConnected && doc.sheet.element, `${doc.name}'s open sheet`), q = s => el().querySelector(s), all = s => [...el().querySelectorAll(s)];
  const press = async s => { await t.click(await t.until(() => (typeof s === "function" ? s() : q(s)), { what: `${typeof s === "function" ? "the button" : s} on ${doc.name}'s sheet` })); await t.sleep(SERVER); };
  const set = async (s, v) => { await t.type(await t.until(() => q(s), { what: `${s} on ${doc.name}'s sheet` }), v); await t.sleep(SERVER); };
  return { doc, el, q, all, press, set };
}
/** An item's sheet on its Details tab, where the rules are. */
async function rules(t, item) { await t.sheet(item, { tab: "details" }); const f = face(t, item); await t.until(() => f.q(".fr-tab"), { what: `the rules on ${item.name}'s Details tab` }); return { ...f, said: () => f.all(".fr-tab .fl-rule .fl-issue").map(words), press: s => f.press(`.fr-tab ${s}`), set: (s, v) => f.set(`.fr-tab ${s}`, v) }; }
/** An item's { } tab: its text, and the colored lines behind it. */
function codeOf(t, item) { const G = face(t, item), q = s => G.q(`[data-itemcode] ${s}`), src = () => t.need(q(".cv-src"), "the item's text"), lines = () => src().value.split("\n"); return { G, q, src, lines, row: re => G.all("[data-itemcode] .cv-l")[lines().findIndex(l => re.test(l))] }; }
/** The Inventory's Where button of an item: pressed, and a line of its menu chosen. Answers the menu's words. */
async function place(t, f, item, label) {
  const where = () => f.q(`.inv-row[data-item-id="${item.id}"] [data-action="whereMenu"]`);
  await t.click(await t.until(where, { what: `${item.name}'s Where button` })); const menu = await t.until(() => f.q(".inv-menu"), { what: "the Where menu" }), said = words(menu);
  await t.click(t.need(named(menu.querySelectorAll("button"), label), `"${label}" in the menu (${said})`)); await t.sleep(SERVER + 150); return said;
}
/** Scheme of the two parts of Foundry's setting ("" is Default). */
const schemes = async (t, iface, applications) => { const c = (await t.setting("core.uiConfig")) ?? {}; await t.setting("core.uiConfig", { ...c, colorScheme: { ...(c.colorScheme ?? {}), interface: iface, applications } }); await t.sleep(350); };
const both = async (t, f) => { for (const s of ["light", "dark"]) { await t.theme(s); await t.sleep(350); await f(s); } };
/** A color as Foundry computes it at this place of the page ("var(--ui-gold)"). */
const colorAt = (t, el, value) => { const p = document.createElement("i"); p.style.color = value; el.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
const lay = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
const wcag = (t, a, b) => { const x = t.luminance(a), y = t.luminance(b); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
/** A red, as the eye takes it: hue 340 to 20, and not a gray. */
const isRed = (t, c) => { const [r, g, b] = t.rgba(c), hi = Math.max(r, g, b), lo = Math.min(r, g, b); if (hi - lo < 40 || hi !== r) return false; const h = (60 * (g - b)) / (hi - lo); return h >= -20 && h <= 20; };
const shadowColor = s => /(rgba?\([^)]*\)|color\([^)]*\)|#[\da-f]{3,8})/i.exec(String(s ?? ""))?.[1] ?? "";
const rollWin = () => [...foundry.applications.instances.values()].filter(w => w.rendered !== false && w.element?.classList?.contains("rolldlg"));
const effectsOf = who => [...who.actor.effects].map(e => e.name);

/** A button inside a text, measured: what must be the same on every surface (look), how its name stands to the words around it (drop), what cuts it. */
function buttonFacts(t, a) {
  const icon = a.children[0], name = a.querySelector(".ti-name"), css = (e, k) => getComputedStyle(e)[k];
  const look = { border: `${css(a, "borderTopWidth")} ${css(a, "borderTopStyle")}`, cell: icon ? `${css(icon, "borderRightWidth")} ${css(icon, "borderRightStyle")}` : "no icon", name: name ? css(name, "paddingLeft") !== "0px" : false, display: css(a, "display") };
  // the line the letters stand on: an empty inline-block stands on it. The nearer of one before and one after, since the button may begin a new line
  const probe = put => { const p = document.createElement("span"); p.style.cssText = "display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline"; put(p); const y = p.getBoundingClientRect().bottom; p.remove(); return y; };
  let off = null;
  if (name && !/flex|grid/.test(css(a.parentElement, "display"))) { const own = probe(p => name.prepend(p)), out = [probe(p => a.before(p)), probe(p => a.after(p))]; off = Math.min(...out.map(y => Math.abs(y - own))); }
  const r = a.getBoundingClientRect(), cuts = [];
  if (a.scrollWidth > a.clientWidth + 1 && css(a, "overflowX") !== "visible") cuts.push("its own box");
  for (let e = a.parentElement; e && !e.matches(".application, .chat-message, .twod12-hudcard, body"); e = e.parentElement) {
    const b = e.getBoundingClientRect(), x = css(e, "overflowX"), y = css(e, "overflowY");
    if (x !== "visible" && b.width && (r.left < b.left - 1 || r.right > b.right + 1)) cuts.push(tag(e));
    else if (/hidden|clip/.test(y) && b.height && (r.top < b.top - 1 || r.bottom > b.bottom + 1)) cuts.push(tag(e));
  }
  const i = icon?.getBoundingClientRect(), n = name?.getBoundingClientRect();
  return { label: words(name), look, off, cuts, size: { width: r.width, height: r.height }, cell: !!icon && icon !== name && icon.matches("i, img, svg") && Math.abs(i.right - n.left) <= 1 && i.width > 0, iconBox: i ? { width: i.width, height: i.height } : null };
}

/* ---------------- the steps that several parts of one test share (a part has its own t, so they are functions, not kept in t.shared) */
const smiteRow = t => t.need(t.$$('.tab[data-tab="actions"] .ps2-oa', t.who("Aveline").actor.sheet.element).find(r => r.dataset.itemId === t.who("Aveline").item("Smite", "action").id), "Smite's row on the Actions tab");
const isDark = async (t, label, who) => { const el = await t.sheet(who); await t.sleep(200); const page = t.need(t.$(".twod12.sheet", el), "the sheet's page"), c = t.contrast(page); t.check(`${label}: ${who}'s window is marked dark`, el.classList.contains("theme-dark") && !el.classList.contains("theme-light"), el.className); t.check(`${label}: it is drawn dark`, t.luminance(t.rgba(c.background)) < 0.2, c.background); };
/** Basic Attack's window from the HUD (the sheet's button offers no Fists: bugs-A.md, 4), with the orc targeted. */
async function openAttack(t, who) { for (const w of rollWin()) await t.closeWindow(w); await t.select(who); await t.target("Orc"); return t.need((await t.use(who, "Basic Attack", { wait: 5000 })).window, "Basic Attack's roll window"); }
const ways = t => t.$$('[data-act="use"]', rollWin().at(-1)?.element ?? document.createElement("i")), wayOn = t => ways(t).filter(b => b.getAttribute("aria-pressed") === "true").map(words).join();
async function choose(t, n) { await t.click(t.need(named(ways(t), n), `the choice ${n} on the Weapon line`)); await t.until(() => wayOn(t) === n, { what: `${n} pressed`, fail: true }); await oneWindow(t); await t.sleep(150); }
/** A choice opens the roll window anew, and the one before it stays on the page while Foundry's closing animation runs: gone, before anything looks for "the" window (t.roll takes the first). */
const oneWindow = t => t.until(() => document.querySelectorAll(".application.rolldlg").length === 1, { what: "the roll window before this one gone from the page" });
/** n916's message, typed as the chat takes it. */
async function typeCard(t) {
  const text = "Collapsing ceiling\nEach creature takes @Damage[2d6 Bl|to:targets], then is @Condition[pressed|value:1|to:targets].", since = t.now();
  if (typeof ui.chat?.processMessage === "function") await ui.chat.processMessage(text); else await ChatMessage.create({ content: text.replace("\n", "<br>") }); let msg = await t.until(() => t.messages(since).at(-1), { what: "the typed message" });
  if (!/<br|<\/p>/i.test(msg.content)) { t.note("ChatLog#processMessage kept the new line as plain text: the message was made again as the chat's own box stores it, with <br>"); await msg.delete(); msg = await ChatMessage.create({ content: text.replace("\n", "<br>") }); } await t.until(() => t.cardEl(msg)?.querySelector(CHIP), { what: "the message in the chat, with its buttons" }); await t.openChat(); t.cardEl(msg).scrollIntoView?.({ block: "end" }); return msg;
}
/** Words written in Create Button and sent to the chat. */
async function sendButton(t, text) {
  const B = await t.system("builder"); B.openBuilder(); const w = await t.window("twod12-button-builder"), since = t.now(); await t.type(t.need(t.$("#bb-words", w.element), "the box to write in"), text); await t.sleep(200); await t.click(t.need(t.$('[data-bb="send"]', w.element), "Send to chat")); const msg = await t.until(() => t.messages(since).at(-1), { what: "the sent card" }); await t.closeWindow(w); await t.until(() => t.cardEl(msg)?.querySelector(CHIP), { what: "the card in the chat" }); return msg;
}
const SKIN = ["Provoked 1", "Provoked 2", "Provoked 2", "1 higher"], actionRow = (t, i) => t.need(t.$$(`.tab[data-tab="actions"] [data-item-id="${i.id}"]`, t.who("Tobin").actor.sheet.element)[0], `${i.name} on the Actions tab`);
/** Each surface that shows Get Under Its Skin's or Tumble's buttons, while it is on the screen: f(its name, where the buttons are, the words they must have). */
async function surfaces(t, f) {
  const tob = t.who("Tobin"), skin = tob.item("Get Under Its Skin", "action"), tumble = tob.item("Tumble", "action");
  for (const w of rollWin()) await t.closeWindow(w); await t.openChat(); await t.sheet("Tobin", { tab: "actions" }); if (!actionRow(t, skin).querySelector(`.ar-card ${CHIP}`)) await t.click(t.need(t.$(".ps-nm", actionRow(t, skin)), "the Action's name")); const open = await t.until(() => actionRow(t, skin).querySelector(`.ar-card ${CHIP}`) && actionRow(t, skin).querySelector(".ar-card"), { what: "the Action's card on the sheet" }); open.scrollIntoView?.({ block: "center" }); await t.frames(3); await f("the sheet", open, SKIN);
  await t.closeWindow(tob.actor.sheet); const card = async i => { await t.rightClick(await t.hudRow("Tobin", i.name)); const c = await t.until(() => t.$(`.twod12-hudcard ${CHIP}`) && t.$(".twod12-hudcard"), { what: `${i.name}'s card in the HUD` }); await t.sleep(150); return c; };
  await f("the HUD", await card(skin), SKIN); await t.click(t.need(t.$(".twod12-hudcard .hc-x"), "the card's Close button")); await t.target("Orc Warrior"); const w = t.need((await t.use("Tobin", "Get Under Its Skin", { wait: 5000 })).window, "its roll window"); await f("the roll window", w.element, SKIN); const msg = t.need(await t.roll({ tier: 3 }), "its chat card"); await t.until(() => t.cardEl(msg)?.querySelector(CHIP), { what: "the button on the chat card" }); await t.openChat(); t.cardEl(msg).scrollIntoView?.({ block: "end" }); await t.frames(3); await f("the chat card", t.cardEl(msg), ["Provoked 2"]); t.shared.msg = msg;
  await f("Tumble in the HUD", await card(tumble), ["Appeal roll", "Instinct roll", "Advance 2", "Evade 2"]); await t.click(t.need(t.$(".twod12-hudcard .hc-x"), "the card's Close button")); await t.sheet("Tobin", { tab: "actions" }); await t.click(t.need(t.$('[data-action="useAction"], [data-action="useWith"], [data-action="useStamp"]', actionRow(t, tumble)), "Tumble's button on the sheet")); const tw = await t.window("rolldlg", { timeout: 5000 }); await f("Tumble's window", tw.element, ["Appeal roll", "Instinct roll", "Advance 2"]); await t.closeWindow(tw);
}

export default {
  /* ============================================================ sheets */
  "n926-look-classic": {
    async setup(t) { await t.spawn(AVE, { name: "Aveline", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 11, row: 9 }); },
    parts: [
      { claim: "n926-look-classic#1", text: "in Classic each tab of both sheets shows its painted picture, 22 px, in Dark and in Light", timeout: 60000, async run(t) {
        await t.look("classic"); const seen = new Map();
        for (const scheme of ["dark", "light"]) {
          await t.theme(scheme);
          for (const [who, n] of [["Aveline", 10], ["Orc", 6]]) {
            const el = await t.sheet(who), tabs = t.$$(".ps-tabs .tabbtn", el), bad = [];
            for (const b of tabs) {
              const i = t.need(t.$("i", b), "the tab's picture"), key = b.dataset.tabTarget, url = /url\("?([^")]+)"?\)/.exec(t.css(i, "backgroundImage"))?.[1] ?? "", r = t.box(i), z = i.offsetWidth ? r.width / i.offsetWidth : 1, svg = t.$("svg", i);   // z: Foundry's Interface scale
              
              if (!new RegExp(`icons/classic/tab/${key}\\.svg`).test(url)) bad.push(`${key}: painted with ${url || "nothing"}`); else seen.set(key, url);
              if (Math.abs(r.width / z - 22) > 0.6 || Math.abs(r.height / z - 22) > 0.6) bad.push(`${key}: ${r.width} x ${r.height}`);
              if (svg?.firstElementChild && t.css(svg.firstElementChild, "visibility") !== "hidden") bad.push(`${key}: Modern's symbol shows too`);
            }
            t.check(`${who}'s ${n} tabs, in ${scheme}: each has its own painting, 22 x 22 px, alone`, tabs.length === n && !bad.length, bad.slice(0, 4).join("; ") || `${tabs.length} tabs`);
            await t.closeWindow(t.who(who).actor.sheet);
          }
        }
        const broken = [];
        for (const [key, url] of seen) { const im = new Image(); const ok = await new Promise(done => { im.onload = () => done(im.naturalWidth > 0); im.onerror = () => done(false); im.src = url; }); if (!ok) broken.push(key); }
        t.equal("the pictures that don't load", broken, []); t.equal("the two sheets have 12 different tabs", seen.size, 12);
      } },
      { claim: "n926-look-classic#flow", text: "a click opens each tab of both sheets, in Classic", timeout: 60000, async run(t) {
        await t.look("classic");
        for (const [who, n] of [["Aveline", 10], ["Orc", 6]]) {
          await t.sheet(who); const f = face(t, t.who(who).actor), keys = f.all(".ps-tabs .tabbtn").map(b => b.dataset.tabTarget), wrong = [];
          for (const k of keys) { await t.click(f.q(`.ps-tabs [data-tab-target="${k}"]`)); await t.frames(2); const on = f.all(".tab").filter(p => t.visible(p)).map(p => p.dataset.tab); if (on.join() !== k) wrong.push(`${k} shows ${on.join() || "nothing"}`); }
          t.check(`${who}: each of the ${n} tabs shows its own pane`, keys.length === n && !wrong.length, wrong.join("; ") || `${keys.length} tabs`);
        }
      } },
      { claim: "n926-look-classic#1", kind: "look", text: "each painted tab picture shows the same thing as Modern's symbol",
        question: "Na janela \"Abas: Modern e Classic\", no meio da tela: em cada par, a pintura de baixo mostra a mesma coisa que o s\u00edmbolo de cima?", async run(t) {
          const S = await t.system("statsyms"), tabs = ["favorites", "actions", "spells", "effects", "items", "build", "skills", "mastery", "upkeep", "notes", "builder", "loot"], w = document.createElement("div");
          w.style.cssText = "all:initial;position:fixed;left:50%;top:80px;transform:translateX(-40%);z-index:9000;padding:14px 18px;border-radius:8px;background:#f3ead6;color:#2a2018;font:600 14px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.6)";
          w.innerHTML = `<div style="font-size:16px;margin-bottom:10px">Abas: Modern e Classic</div><div style="display:grid;grid-template-columns:repeat(4,auto);gap:12px 22px">${tabs.map(k => `<div style="text-align:center"><span data-k="${k}" style="display:block;width:56px;height:56px;margin:0 auto 6px;color:#2a2018">${S.tabSym(k)}</span><img data-k="${k}" alt="" style="display:block;width:56px;height:56px;margin:0 auto" src="${foundry.utils.getRoute(`systems/twod12/icons/classic/tab/${k}.svg`)}"><div>${k}</div></div>`).join("")}</div>`;
          document.body.append(w); t.onCleanup(() => w.remove()); for (const s of w.querySelectorAll("svg")) s.style.cssText = "display:block;width:56px;height:56px;visibility:visible";
          await t.sleep(600); const gone = [...w.querySelectorAll("img")].filter(i => !(i.naturalWidth > 0)).map(i => i.dataset.k); t.check("the 12 pairs are drawn", w.querySelectorAll("svg").length === 12 && !gone.length, `not drawn: ${gone.join() || "a symbol"}`);
        } }
    ]
  },

  "n954-action-rows": {
    async setup(t) {
      await t.spawn(AVE, { name: "Aveline", col: 9, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 10, row: 9, hostile: true });
    },
    parts: [
      { claim: "n954-action-rows#1", text: "smaller names and AP chips, lower rows", async run(t) {
        await t.sheet("Aveline", { tab: "actions" }); const row = smiteRow(t), nm = t.need(t.$(".ps-nm", row), "Smite's name"), chips = t.$$("button.ps2-st", row), bar = t.need(t.$(".ps2-bar", row), "Smite's bar");
        t.equal("the row is written as before: the AP chips, the name, the distance and the Defense", [chips.map(words), words(nm), words(t.$(".ps2-dv", row))], [["2 AP", "3 AP"], "Smite", "Weapon (1 sq.) \u00b7 AD"]);
        const zoom = e => (e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1), high = e => t.box(e).height / zoom(e);
        t.equal("the name is 13.5 px, semibold", [t.css(nm, "fontSize"), String(t.css(nm, "fontWeight"))], ["13.5px", "600"]); t.equal("a chip's words are 11.5 px", t.css(chips[0], "fontSize"), "11.5px");
        t.near("a chip is 18 px high", high(chips[0]), 18, 1.5); t.near("a chip is about 36 px wide", t.box(chips[0]).width / zoom(chips[0]), 36, 5); t.check("a row of one line is 28 px high or less", high(bar) > 0 && high(bar) <= 28.5, `${high(bar)} px`);
      } },
      { claim: "n954-action-rows#1", text: "the distance is quieter than the name; the Defense is bright and bold", async run(t) {
        for (const s of ["dark", "light"]) {
          await t.theme(s); await t.sheet("Aveline", { tab: "actions" }); const row = smiteRow(t), dv = t.need(t.$(".ps2-dv", row), "Smite's distance"), ad = t.need(t.$("b", dv), "Smite's Defense"), [name, dist, def] = [t.$(".ps-nm", row), dv, ad].map(e => t.contrast(e).ratio);
          t.check(`in ${s}: the distance has less contrast than the name`, dist < name, `${dist}, the name ${name}`); t.check(`in ${s}: the Defense has more than the distance`, def > dist, `${def}, the distance ${dist}`); t.check(`in ${s}: the Defense is bold`, Number(t.css(ad, "fontWeight")) >= 700, t.css(ad, "fontWeight"));
        }
      } },
      { claim: "n954-action-rows#flow", text: "with both sheets open, Designer mode puts the diamonds after the names at once, and takes them off", async run(t) {
        await t.setting("designerMode", false); const A = t.who("Aveline").actor, O = t.who("Orc").actor, els = [await t.sheet("Aveline", { tab: "actions" }), await t.sheet("Orc", { tab: "actions" })];
        const rows = a => t.$$('.tab[data-tab="actions"] .ps2-oa', a.sheet.element), dia = a => rows(a).filter(r => r.querySelector(".ps2-bar .autodia")).length, rated = a => rows(a).filter(r => a.items.get(r.dataset.itemId)?.system.automation).length;
        t.equal("off: no diamond on either sheet", [dia(A), dia(O)], [0, 0]); t.check("there are Actions with a rating on both", rated(A) > 3 && rated(O) > 1, `${rated(A)} and ${rated(O)}`);
        await t.setting("designerMode", true); await t.until(() => dia(A) && dia(O), { what: "the diamonds on both open sheets", fail: true, timeout: 3000 });
        t.equal("a diamond on each rated Action, on both", [dia(A), dia(O)], [rated(A), rated(O)]); t.check("no sheet was closed for it", els.every((e, i) => e.isConnected && [A, O][i].sheet.element === e));
        await t.setting("designerMode", false);
      } },
      { claim: "n954-action-rows#3", text: "Smite's AP chip is easy to hit: its size, nothing over it, no chip over another", async run(t) {
        await t.closeWindow(t.who("Orc").actor.sheet); await t.sheet("Aveline", { tab: "actions" }); t.who("Aveline").actor.sheet.bringToFront?.(); const chips = t.$$("button.ps2-st", smiteRow(t));
        t.equal("Smite has two chips", chips.length, 2); chips[0].scrollIntoView({ block: "center" }); await t.frames(3);
        for (const c of chips) {
          const r = t.box(c), z = c.offsetWidth ? r.width / c.offsetWidth : 1; t.check(`${words(c)}: 34 x 17 px or more`, r.width / z >= 34 && r.height / z >= 17, `${r.width} x ${r.height}, scale ${z}`);
          const miss = [[r.x, r.y], [r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]].map(([x, y]) => t.at(x, y)).filter(e => !(e && (e === c || c.contains(e))));
          t.check(`${words(c)}: the mouse finds it at its middle and in its corners`, !miss.length, `there it finds ${miss.map(tag).join(", ")}`);
        }
        const [a, b] = chips.map(c => t.box(c)); t.check("the two chips don't touch", a.right <= b.left + 0.5 || a.bottom <= b.top + 0.5, [a, b]);
      } },
      { claim: "n954-action-rows#3", text: "a click on the 2 AP chip opens Smite's roll window, on the screen", async run(t) {
        await t.sheet("Aveline", { tab: "actions" }); await t.select("Aveline"); await t.target("Orc"); await t.click(t.$$("button.ps2-st", smiteRow(t))[0]);
        const w = await t.window("rolldlg", { timeout: 5000 }); t.check("the window is Smite's", /Smite/.test(words(w.element)), words(w.element).slice(0, 120)); t.check("all of it is on the screen", t.inView(w.element), t.box(w.element));
        t.equal("it opens at 2 AP", t.$$('[data-act="ver"][aria-pressed="true"]', w.element).map(b => b.dataset.ap), ["2"]); await t.closeWindow(w);
      } },
      { claim: "n954-action-rows#3", text: "a click on the 3 AP chip opens the window at 3 AP", async run(t) {
        await t.sheet("Aveline", { tab: "actions" }); await t.select("Aveline"); await t.target("Orc"); await t.click(t.$$("button.ps2-st", smiteRow(t))[1]); const w = await t.window("rolldlg", { timeout: 5000 });
        t.equal("the Version pressed", t.$$('[data-act="ver"][aria-pressed="true"]', w.element).map(b => b.dataset.ap), ["3"]); await t.closeWindow(w);
      } }
    ]
  },

  "n928-faint-labels": {
    async setup(t) {
      await t.spawn(AVE, { name: "Aveline", col: 9, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 10, row: 9, hostile: true }); await t.combat(["Aveline", "Orc"], { order: ["Aveline", "Orc"] });
      await t.look("modern"); await t.select("Aveline"); await t.sheet("Aveline");
    },
    parts: [
      { claim: "n928-faint-labels#1", text: "Surge and the words on the Vigor and Resolve bars are easy to read, in Light and in Dark", async run(t) {
        await both(t, async s => {
          await t.select("Aveline"); const hud = await t.until(t.hudEl, { what: "the HUD" }), k = t.need(t.$(".h3-surge .k", hud), "the word Surge on the HUD's badge");
          t.equal(`${s}: the badge says Surge`, words(k), "Surge"); overMap(hud, () => { t.readable(`${s}: Surge`, k, 4.5, MAP); t.readable(`${s}: Surge's number`, t.need(t.$(".h3-surge .v b", hud), "Surge's number"), 4.5, MAP); });
          const bars = t.$$(".hb-bar", hud).filter(b => /^(Vigor|Resolve)/.test(words(b))); t.equal(`${s}: the two bars are there`, bars.map(b => words(t.$(".hb-blbl", b))), ["Vigor", "Resolve"]);
          for (const b of bars) {
            // the words are painted by a background cut to their shape: a light ink over the fill, the page's ink past it (hud.css, .hb-bw)
            const name = words(t.$(".hb-blbl", b)), fill = t.need(t.$("i", b), "the bar's fill"), under = overMap(hud, () => t.contrast(b, MAP).background), over = t.rgba(t.css(fill, "backgroundColor")), a = over[3] * Number(t.css(fill, "opacity") || 1), full = lay([over[0], over[1], over[2], a], t.rgba(under));
            const on = wcag(t, t.rgba(colorAt(t, b, "var(--ui-btn-ink-light)")), full), past = wcag(t, t.rgba(colorAt(t, b, "var(--ui-ink)")), t.rgba(under));
            t.check(`${s}: ${name}'s words over its fill, 4.5 or more`, on >= 4.5, on); t.check(`${s}: ${name}'s words past its fill, 4.5 or more`, past >= 4.5, past); t.check(`${s}: ${name} is not cut`, words(b).match(/\d+\/\d+/) && !t.cutText(b).length, t.cutText(b));
          }
        });
      } },
      { claim: "n928-faint-labels#2", text: "on a hovered line the Distance and [V/R] are easy to read, in Light and in Dark", async run(t) {
        await both(t, async s => {
          const row = await t.hudRow("Aveline", "Smite"); await t.hover(row); await t.sleep(250); const dist = t.need(t.$(".h3-dist", row), "the Distance on Smite's line"), pool = t.need(t.$(".h3-pool", row), "[V/R] on Smite's line");
          t.check(`${s}: the line is drawn as hovered`, getComputedStyle(t.need(t.$(".hb-sts", row), "the line's AP buttons")).visibility === "visible"); t.equal(`${s}: its words`, [words(pool), words(dist)], ["[V/R]", "[V/R]1 sq."]); 
          const maps = [["a black map", { under: "#000" }], ["a gray map", MAP]]; for (const [m, o] of maps) overMap(row, () => { t.readable(`${s}, over ${m}: the Distance`, dist, 4.5, o); t.readable(`${s}, over ${m}: [V/R]`, pool, 4.5, o); }); await t.unhover(row);
          // with the orc beside her targeted, the Distance takes the ink of "in range"
          await t.target("Orc"); const aimed = () => t.$(`[data-item-id="${t.who("Aveline").item("Smite", "action").id}"] .h3-dist.d-in`, t.hudEl()), near = await t.until(aimed, { what: "the Distance in the ink of a target in range" }), line = near.closest(".hb-ln"); await t.hover(line); await t.sleep(250); for (const [m, o] of maps) overMap(line, () => t.readable(`${s}, over ${m}: the Distance to a target in range`, near, 4.5, o)); await t.unhover(line); await t.untarget();
        });
      } },
      { claim: "n928-faint-labels#3", text: "over a bright map the window's title and the sheet's Level line are easy to read", async run(t) {
        await both(t, async s => {
          const el = await t.sheet("Aveline"), title = t.need(t.$(".window-header .window-title", el), "the window's title"), level = t.need(t.$(".ps2-l1", el), "the sheet's Level line");
          t.check(`${s}: the Level line`, /^Level 1 \u00b7 Stage 0/.test(words(level)), words(level)); overMap(el, () => t.readable(`${s}: the Level line`, t.need(t.$("span", level), "Level 1"), 4.5, { under: "#fff" }));
          // pure white behind a see-through bar is the worst map there is: 3 to 1 is asked there (v0.0.928 took 3.9 for Light), and the number goes in the report
          overMap(el, () => { const c = t.contrast(title, { under: "#fff" }); t.note(`${s}: the title over pure white ${c.ratio} (${c.color} on ${c.background})`); t.readable(`${s}: the title over a pure white map`, title, 3, { under: "#fff" }); });
        });
      } },
      { claim: "n928-faint-labels#3", text: "the title bar is still see-through, in Light and in Dark", async run(t) {
        await both(t, async s => { const el = await t.sheet("Aveline"), a = t.rgba(t.css(t.need(t.$(".window-header", el), "the title bar"), "backgroundColor"))[3]; t.check(`${s}: its color lets the map through`, a > 0 && a < 1, `alpha ${a}`); });
      } },
      { claim: "n928-faint-labels#3", text: "nothing moves from Light to Dark: the title bar, the title, the Level line, the badge and the bars", async run(t) {
        const at = {}; await both(t, async s => { const el = await t.sheet("Aveline"); await t.select("Aveline"); await t.sleep(300); const hud = await t.until(t.hudEl, { what: "the HUD" }), all = [[".window-header", el], [".window-title", el], [".ps2-l1", el], [".h3-surge", hud], [".hb-bars", hud]]; at[s] = Object.fromEntries(all.map(([q, r]) => { const b = t.box(t.need(t.$(q, r), q)); return [q, [b.left, b.top, b.width, b.height].map(n => Math.round(n * 2) / 2)]; })); });
        t.check("they have a size", Object.values(at.dark).every(r => r[2] > 0 && r[3] > 0), at.dark); t.equal("their places in Light and in Dark", at.light, at.dark);
      } }
    ]
  },

  "n1016-sheet-theme": {
    async setup(t) { await t.spawn(DUR, { name: "Durgan", col: 9, row: 9 }); await t.spawn(AVE, { name: "Aveline", col: 11, row: 9 }); },
    parts: [
      { claim: "n1016-sheet-theme#1", text: "with Foundry on Dark, a character's sheet opens dark, Applications on Dark or on Default", async run(t) {
        await schemes(t, "dark", "dark"); await isDark(t, "both on Dark", "Durgan"); await t.closeWindow(t.who("Durgan").actor.sheet); await schemes(t, "dark", ""); await isDark(t, "Applications on Default", "Durgan");
        await t.closeWindow(t.who("Durgan").actor.sheet); await schemes(t, "light", ""); const el = await t.sheet("Durgan"); await t.sleep(200); t.check("the control: with the Interface on Light it is light", el.classList.contains("theme-light") && t.luminance(t.rgba(t.contrast(t.$(".twod12.sheet", el)).background)) > 0.4, el.className);
      } },
      { claim: "n1016-sheet-theme#2", text: "Foundry's own Configure Sheet saved with nothing changed: both sheets are still dark", async run(t) {
        // Save writes Foundry's own list of sheet classes: kept first, put back with the other settings
        if (game.settings.settings.has("core.sheetClasses") && !game.settings.settings.get("core.sheetClasses").requiresReload) await t.setting("core.sheetClasses", foundry.utils.deepClone(await t.setting("core.sheetClasses")));
        await schemes(t, "dark", "dark"); const el = await t.sheet("Durgan"), D = t.who("Durgan").actor, picks = JSON.stringify(await t.setting("typeThemePicks")), menu = t.$('[data-action="configureSheet"]', el);
        const C = t.need(foundry.applications.apps?.DocumentSheetConfig, "Foundry's DocumentSheetConfig"), isIt = () => [...foundry.applications.instances.values()].find(w => w instanceof C && w.rendered !== false);
        if (menu) await t.click(menu, { force: true }); let w = await t.until(isIt, { timeout: 1500, soft: true }); if (!w) { t.note("the sheet's own Configure Sheet button did nothing: opened by its class"); new C({ document: D }).render({ force: true }); w = await t.until(isIt, { what: "the Configure Sheet window" }); }
        await t.sleep(300); const form = t.need(w.element.matches("form") ? w.element : t.$("form", w.element), "Configure Sheet's form"), fields = t.$$("select", form).map(s => s.name); t.note(`its fields: ${fields.join(", ")}`);
        await t.click(t.need(t.$('button[type="submit"]', form), "its Save button")); await t.until(() => !isIt(), { timeout: 8000, what: "Configure Sheet closed by its Save button" }); await t.sleep(600);
        t.equal("no theme was written down as picked by hand", JSON.stringify(await t.setting("typeThemePicks")), picks); await isDark(t, "after Save", "Durgan"); await isDark(t, "after Save", "Aveline");
      } }
    ]
  },

  /* ============================================================ the roll window */
  "n986-weapon-look": {
    async setup(t) {
      await t.spawn(ORC, { name: "Orc", col: 10, row: 9, hostile: true }); await t.spawn(SYL, { name: "Sylwen", col: 9, row: 9 }); await t.spawn(DUR, { name: "Durgan", col: 11, row: 9 });
      const S = t.shared, syl = t.who("Sylwen"); S.dirk = syl.item("Dirk", "weapon").id; for (const w of syl.actor.itemTypes.weapon) await w.update({ "system.wielded": w.name === "Dirk", "system.hand": "", "system.dropped": false });
      S.off = (await t.weapon("Durgan", "Dirk", { hand: "off" })).id;
    },
    parts: [
      { claim: "n986-weapon-look#1", text: "each choice on the Weapon line: the window stays where it stands, the card follows, nothing is rolled", async run(t) {
        const S = t.shared, w = await openAttack(t, "Sylwen"), at = () => { const b = t.box(rollWin().at(-1).element); return [Math.round(b.left), Math.round(b.top)]; }; t.equal("the choices", ways(t).map(words), ["Dirk", "Dirk, thrown", "Fists"]);
        const card = () => /Distance: (.*?)Target:/.exec(words(rollWin().at(-1).element))?.[1]?.trim() ?? "", seen = [card()];
        for (const moved of [false, true]) {
          if (moved) { rollWin().at(-1).setPosition({ left: 420, top: 90 }); await t.frames(3); } const from = at();
          for (const n of ["Dirk, thrown", "Fists", "Dirk"]) { await choose(t, n); if (!moved) seen.push(card()); t.equal(`${n}${moved ? ", the window moved first" : ""}: it stands where it stood`, at(), from); t.equal(`${n}: one window is open`, rollWin().length, 1); }
        }
        t.equal("the card's Distance follows", seen, ["1", "Thrown 4 / 8 / 12", "1", "1"]); t.equal("no message came", t.messages().length, 0); t.check("the Dirk is still in her hand", t.who("Sylwen").actor.items.get(S.dirk).system.wielded); t.check("the window was there from the start", !!w);
      } },
      { claim: "n986-weapon-look#flow", text: "Dirk, thrown and rolled: it leaves her hand; the result opens, with its properties, Thrown first", async run(t) {
        const S = t.shared; await openAttack(t, "Sylwen"); await choose(t, "Dirk, thrown"); const msg = t.need(await t.roll({ tier: 2 }), "the attack's card"), dirk = t.who("Sylwen").actor.items.get(S.dirk);
        await t.until(() => !dirk.system.wielded, { what: "the Dirk out of her hand", fail: true }); t.check("it lies on the ground", dirk.system.dropped); t.check("the card is of a throw", msg.getFlag("twod12", "action")?.thrown === true);
        await t.openChat(); const li = await t.until(() => t.cardEl(msg)?.querySelector(".cc-res-hd[data-cc-toggle]") && t.cardEl(msg), { what: "the card in the chat" }); await t.click(t.$(".cc-res-hd[data-cc-toggle]", li)); const props = () => t.$$("[data-cc-book]", t.cardEl(msg)).filter(e => t.visible(e));
        t.check("a click on the result opens it", await t.until(() => props().length, { soft: true, timeout: 1500 }), "no property of the weapon shows"); t.equal("the Dirk's properties, Thrown first", props().map(words), ["Thrown", "Concealable", "Light", "Melee"]); S.msg = msg;
      } },
      { claim: "n986-weapon-look#3", after: "n986-weapon-look#flow", text: "a click on Thrown opens the book's page Thrown, or names the rule and its chapter when the world has no book", async run(t) {
        const link = t.need(named(t.$$("[data-cc-book]", t.cardEl(t.shared.msg)), "Thrown"), "the property Thrown on the card"), page = [...game.journal].flatMap(j => [...j.pages]).find(p => p.name.toLowerCase() === "thrown"); await t.click(link);
        if (page) {
          t.note(`this world has the book: the page Thrown is in the Journal "${page.parent.name}"`); const w = await t.until(() => [...foundry.applications.instances.values()].find(x => x.document === page.parent && x.rendered !== false), { what: "the Journal's window", fail: true }); await t.sleep(600);
          t.equal("the page shown", w.pageId, page.id); t.check("its words are on the page", t.$(`[data-page-id="${page.id}"]`, w.element), "no element of that page"); await t.closeWindow(w);
        } else { t.note("this world has no Journal with a page Thrown: the window with the chapter is checked"); const w = await t.window("pickwin", { fail: true, timeout: 3000 }); t.check("the window names Thrown and Chapter 15", /Thrown is a rule of the book \(Chapter 15\)/.test(words(w.element)), words(w.element).slice(0, 200)); t.check("it is on the screen", t.inView(w.element), t.box(w.element)); await t.closeWindow(w); }
      } },
      { claim: "n986-weapon-look#4", text: "Durgan's two weapons: Thrown changes the Dirk's column and its Roll button alone; in Classic too, with nothing cut", async run(t) {
        const S = t.shared, dirk = t.who("Sylwen").actor.items.get(S.dirk); if (dirk.system.wielded) await dirk.update({ "system.wielded": false });   // else she flanks the orc with Durgan, in his hand's columns and not in a throw's
        for (const look of ["modern", "classic"]) {
          await t.look(look); await openAttack(t, "Durgan"); const el = () => rollWin().at(-1).element, cols = () => { const rows = t.$$(".rdd-r", el()).filter(r => !r.matches(".rdd-h")).map(r => [...r.children].filter(c => c.localName === "span").map(words)); return [0, 1].map(i => rows.map(r => r[i] ?? "").join(" | ")); }, rolls = () => t.$$('.rd-go[data-act="roll"]', el()).map(words);
          const c0 = cols(), r0 = rolls(), thr = () => t.$$(`[data-act="thr"][data-id="${S.off}"]`, el()).find(b => b.dataset.t === "throw"), msgs = t.messages().length; t.check(`${look}: two columns, two Roll buttons`, r0.length === 2 && c0.every(Boolean), [r0, c0]);
          await t.click(t.need(thr(), "Thrown in the Dirk's column")); await t.until(() => thr()?.getAttribute("aria-pressed") === "true", { what: `${look}: Thrown pressed`, fail: true }); await oneWindow(t); await t.sleep(150); const c1 = cols(), r1 = rolls();
          t.check(`${look}: the Dirk's column changed`, c1[1] !== c0[1], c1[1]); t.equal(`${look}: the sword's column didn't`, c1[0], c0[0]); t.check(`${look}: the Dirk's button says (thrown), the other stays`, /Dirk \(thrown\)/.test(r1[1]) && !/thrown/.test(r0[1]) && r1[0] === r0[0], [r0, r1]); t.equal(`${look}: nothing was rolled`, t.messages().length, msgs);
          const shown = [...t.$$(".rdd-h > span", el()), thr(), ...t.$$('.rd-go[data-act="roll"]', el())]; t.check(`${look}: columns, choice and buttons are inside the window`, shown.length >= 5 && shown.every(e => t.visible(e) && t.inside(e, el(), 2)), shown.filter(e => !(t.visible(e) && t.inside(e, el(), 2))).map(tag).join()); const cut = shown.flatMap(e => t.cutText(e)); t.check(`${look}: no words cut`, !cut.length, cut.join("; "));
          const other = t.$$(`[data-act="thr"][data-id="${S.off}"]`, el()).find(b => b.dataset.t !== "throw"), paint = e => ["backgroundColor", "backgroundImage", "borderTopColor", "color", "boxShadow"].map(k => t.css(e, k)).join(" / "); t.check(`${look}: the pressed choice looks different from the other`, other && paint(thr()) !== paint(other), paint(thr())); await t.closeWindow(rollWin().at(-1));
        }
        await t.look("modern");
      } }
    ]
  },

  /* ============================================================ the editors */
  "fx10-editor": {
    async setup(t) { await t.spawn(KAE, { name: "Kaela", col: 9, row: 9 }); },
    parts: [
      { claim: "fx10-editor#flow", text: "Home Burn: @origin.powr can't be read, @origin.pow can; Try it on Kaela says the rule applies", timeout: 60000, async run(t) {
        const burn = await makeItem(t, "effect", "Home Burn"), E = await rules(t, burn), kae = t.who("Kaela").actor;
        await E.press('[data-fr="newrule"]'); await E.press('[data-fr="newtype"][data-v="rolls"]'); await E.press('[data-fr="addmenu"]:not([data-ws])'); await E.press('[data-fr="addpart"][data-part="extraDamage"]'); await E.set('[data-fr-in="extraDamage.0.subtype"]', "Fi"); await E.set('[data-fr-in="extraDamage.0.dice"]', "1d6 + @origin.powr");
        const r = burn.system.rules[0]; t.equal("the rule is on the Effect", [r?.ruleType, r?.whoseRolls, r?.extraDamage?.[0]?.dice, r?.extraDamage?.[0]?.subtype], ["rolls", "theirs", "1d6 + @origin.powr", "Fi"]);
        await t.until(() => E.said().length, { what: "a line under the rule", fail: true }); t.check("one line says it can't be read, and names powr", E.said().length === 1 && /can't be read \(unknown name powr\)/.test(E.said()[0]), E.said().join(" / ")); t.check("the line shows on the sheet", t.visible(E.q(".fr-tab .fl-issue")));
        await E.set('[data-fr-in="extraDamage.0.dice"]', "1d6 + @origin.pow"); t.equal("corrected: the line is gone", E.said(), []); t.check("the rule reads as a sentence", /an extra 1d6 \+ the origin's Power Modifier \[V\] Fire damage/.test(words(E.q(".fr-tab .fl-rs"))), words(E.q(".fr-tab .fl-rs")));
        await E.press('[data-fr="try"]'); const who = t.need(E.q('.fr-tab [data-fl-try="who"]'), "Try it's list of creatures"), mine = t.need([...who.querySelectorAll("option")].find(o => o.value === kae.uuid) ?? [...who.querySelectorAll("option")].find(o => /Kaela/.test(words(o))), "Kaela in Try it's list"); await E.set('[data-fl-try="who"]', mine.value);
        const verdict = () => words(E.q(".fr-tab .fl-verdict")); t.check("Try it: the rule applies", /^\W*Applies/.test(verdict()), verdict()); t.check("it asks for no Action: the rule says nothing about one (the test's text is older)", !E.q('.fr-tab [data-fl-try="use"]'));
        await E.press('[data-fr="addmenu"]:not([data-ws])'); await E.press('[data-fr="addfam"][data-fam="action:trait"]'); await E.press('[data-fr="pickv"][data-v="spell"]');
        const pick = async n => { const s = await t.until(() => E.q('.fr-tab [data-fl-try="use"]'), { what: "Try it's list of Actions" }); await E.set('[data-fl-try="use"]', t.need([...s.querySelectorAll("option")].find(o => words(o).startsWith(n)), `${n} in the list`).value); return verdict(); };
        const bolt = await pick("Fire Bolt"), basic = await pick("Basic Attack"); t.check("with \"only their Spells\", Fire Bolt applies and Basic Attack doesn't", /^\W*Applies/.test(bolt) && /^\W*Doesn't apply/.test(basic), `${bolt} / ${basic}`);
      } },
      { claim: "fx10-editor#3", text: "Guard on a Feature: the line under the rule says that Guard comes from an Effect, and what to do", timeout: 45000, async run(t) {
        const item = await makeItem(t, "feature", "Home Guard"), G = await rules(t, item); await G.press('[data-fr="newrule"]'); await G.press('[data-fr="newtype"][data-v="stats"]'); await G.press('[data-ln="p:stat"]'); await G.press('[data-f="stat"][data-v="guard"]'); await G.press('[data-ln="p:amount"]'); await G.set('[data-fr-in="amount"]', "3");
        const r = item.system.rules[0]; t.equal("the rule: Guard 3", [r?.stat, Number(r?.amount)], ["guard", 3]); await t.until(() => G.said().length, { what: "a line under the rule", fail: true }); const s = G.said().join(" / "); t.check("Guard comes from an Effect", /Guard comes from an Effect/.test(s), s); t.check("put the rule on an Effect the Feature gives", /put (this|the) rule on an Effect/i.test(s) && /Feature/.test(s), s);
      } }
    ]
  },

  "fx11-worn-clock": {
    async setup(t) { await t.spawn(TOB, { name: "Tobin", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 12, row: 9, hostile: true }); },
    parts: [
      { claim: "fx11-worn-clock#flow", text: "Home Boots: carried, worn, held and put away; the rule Speed +1 counts only while in use", timeout: 60000, async run(t) {
        const tob = t.who("Tobin").actor, item = await makeItem(t, "gear", "Home Boots"); await t.sheet("Tobin", { tab: "items" }); const S = face(t, tob); await drop(t, S.q('.tab[data-tab="items"]'), item);
        const boots = await t.until(() => tob.itemTypes.gear.find(i => i.name === "Home Boots"), { what: "the boots on Tobin after the drop" }), G = await rules(t, boots), speed = () => [Number(/Speed\s*(\d+)/.exec(words(S.q(".ps2-stats")))?.[1]), tob.system.moveSpeed], where = () => words(S.q(`.inv-row[data-item-id="${boots.id}"] [data-action="whereMenu"]`)), was = speed()[1];
        await face(t, boots).set('[name="system.use"]', "worn"); await G.press('[data-fr="newrule"]'); await G.press('[data-fr="newtype"][data-v="stats"]'); await G.press('[data-ln="p:stat"]'); await G.press('[data-f="stat"][data-v="speed"]');
        const r = boots.system.rules[0]; t.equal("the rule: Speed, 1, an increase", [boots.system.use, r?.stat, Number(r?.amount), r?.countsAs], ["worn", "speed", 1, "bonus"]); t.equal("the Gear line's button", where(), "Carried"); t.equal("carried: his Speed hasn't changed, on the sheet and in his numbers", speed(), [was, was]);
        await place(t, S, boots, "Wear it"); t.equal("worn: the button", where(), "Worn"); t.equal("worn: his Speed is 1 higher", speed(), [was + 1, was + 1]);
        await face(t, boots).set('[name="system.use"]', "held"); await t.sleep(300); if (where() !== "Held") await place(t, S, boots, "Hold it"); t.equal("held: the button", where(), "Held"); t.equal("held: the rule still counts", speed(), [was + 1, was + 1]);
        await t.select("Tobin"); const hud = await t.until(t.hudEl, { what: "the HUD" }), tiles = t.$$('[data-hud="hands"]', hud).map(b => b.getAttribute("aria-label") ?? ""); t.check("the HUD's two hand tiles don't show the boots (a known gap)", tiles.length === 2 && !tiles.some(x => /Boots/.test(x)), tiles.join(" / "));
        await place(t, S, boots, "Put it away"); t.equal("put away: as before", [where(), ...speed()], ["Carried", was, was]); await place(t, S, boots, "Hold it"); t.equal("held again by its menu", [where(), ...speed()], ["Held", was + 1, was + 1]);
      } },
      { claim: "fx11-worn-clock#4", text: "with no fight, Blinded for 2 rounds shows 1 round left after 10 seconds of the game's clock, and ends after 10 more", async run(t) {
        t.need(!game.combat?.started, "a world with no fight running"); const orc = t.who("Orc").actor, fx = await t.put("Orc", "Blinded", { rounds: 2 }); await t.sheet("Orc", { tab: "effects" }); const O = face(t, orc), line = () => words(O.q(`[data-effect-id="${fx.id}"]`)); t.check("Blinded, 2 rounds", /Blinded/.test(line()) && /2 rounds/.test(line()), line());
        await t.clock(10); await t.until(() => /\b1 round\b/.test(line()), { what: "1 round left after 10 seconds", fail: true }); await t.clock(10); await t.until(() => !orc.effects.get(fx.id), { what: "its end after 10 more", fail: true }); t.check("he sees again", !orc.statuses.has("blinded")); t.check("its line is gone from the sheet", !O.q(`[data-effect-id="${fx.id}"]`));
      } }
    ]
  },

  "fx12-while-it-holds": {
    async setup(t) { await t.spawn(TOB, { name: "Tobin", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 13, row: 9, hostile: true }); await t.combat(["Tobin", "Orc"], { order: ["Tobin", "Orc"] }); },
    parts: [
      { claim: "fx12-while-it-holds#flow", text: "Home Rage gives Cinder Stride while Tobin is Bloodied, and takes it back when he is healed", timeout: 60000, async run(t) {
        const tob = t.who("Tobin").actor, rage = await makeItem(t, "feature", "Home Rage"), R = await rules(t, rage), stride = await packDoc(t, "actions", "Cinder Stride"), has = () => tob.itemTypes.action.some(i => i.name === "Cinder Stride");
        await R.press('[data-fr="newrule"]'); await R.press('[data-fr="newtype"][data-v="grants"]'); await R.press('[data-ln="p:grant"]'); await drop(t, R.q('.fr-tab [data-fr-drop="effect"]') ?? R.q(".fr-tab .fl-rule"), stride); await R.press('[data-f="actionAs"][data-v="known"]'); await R.press('[data-fr="addmenu"]:not([data-ws])'); await R.press('[data-fr="addfam"][data-fam="self:bloodied"]');
        const says = () => words(R.q(".fr-tab .fl-rs p")); t.equal("what the rule says", says(), "They have the Action Cinder Stride, while they're Bloodied."); t.equal("nothing is wrong with it", R.said(), []);
        await t.sheet("Tobin", { tab: "actions" }); const S = face(t, tob); await drop(t, S.q('.tab[data-tab="actions"]'), rage); t.check("Tobin has Home Rage, and not the Action", tob.itemTypes.feature.some(i => i.name === "Home Rage") && !has(), effectsOf(t.who("Tobin")).join());
        const bar = () => S.q('.np-gauge[data-pool="body"]'), row = () => S.all('.tab[data-tab="actions"] .ar').find(x => /Cinder Stride/.test(words(x)) && /from Home Rage/.test(words(x)));
        for (let i = 0; i < 12 && !tob.system.bloodied; i++) { await t.rightClick(t.need(bar(), "the Vigor bar on his sheet"), { ctrl: true }); await t.sleep(200); } t.check("he is Bloodied", tob.system.bloodied); await t.until(has, { what: "Bloodied: he has Cinder Stride", fail: true });
        const line = await t.until(row, { what: "its line, from Home Rage, on his sheet", fail: true }); let box = line; while (box && !/^Granted/.test(words(box.parentElement))) box = box.parentElement; t.check("it is in the Granted area", box); t.check("the line shows", t.visible(line));
        for (let i = 0; i < 12 && tob.system.bloodied; i++) { await t.click(t.need(bar(), "the Vigor bar"), { ctrl: true }); await t.sleep(200); } await t.until(() => !tob.system.bloodied && !has(), { what: "healed: the Action is gone", fail: true }); await t.sleep(200); t.check("and its line", !row());
      } },
      { claim: "fx12-while-it-holds#4", text: "Home Lantern held: Tobin's token sheds light on the dark map", timeout: 60000, async run(t) {
        const T = t.who("Tobin"), tob = T.actor, lamp = await makeItem(t, "gear", "Home Lantern"), L = await rules(t, lamp); await face(t, lamp).set('[name="system.use"]', "held"); await L.press('[data-fr="newrule"]'); await L.press('[data-fr="newtype"][data-v="senses"]'); await L.press('[data-fr="addmenu"]:not([data-ws])'); await L.press('[data-fr="addpart"][data-part="light"]');
        await t.sheet("Tobin", { tab: "items" }); const S = face(t, tob); await drop(t, S.q('.tab[data-tab="items"]'), lamp); const mine = await t.until(() => tob.itemTypes.gear.find(i => i.name === "Home Lantern"), { what: "the lantern on Tobin" }); await t.darkness(1);
        const src = () => T.token.light, near = { x: T.center.x + 100, y: T.center.y, elevation: 0 }, lit = () => canvas.effects.testInsideLight(near, { condition: s => s === src() }); Object.assign(t.shared, { mine, src, lit, doc: () => [T.doc.light?.bright ?? 0, T.doc.light?.dim ?? 0] });
        t.equal("carried, his token has no light", t.shared.doc(), [0, 0]); await place(t, S, mine, "Hold it"); t.equal("held: Bright 1, Dim 3 in all", t.shared.doc(), [1, 3]);
        await t.until(() => src()?.active, { what: "his light is on, on the map", fail: true }); t.check("it has a size", (src().data?.radius ?? src().radius) > 0, src().data?.radius); t.check("a square beside him is in the light", lit());
      } },
      { claim: "fx12-while-it-holds#5", after: "fx12-while-it-holds#4", text: "the lantern put away: the map is dark again", async run(t) {
        const { mine, src, lit, doc } = t.shared, S = face(t, t.who("Tobin").actor); await place(t, S, mine, "Put it away"); t.equal("his token has no light", doc(), [0, 0]); await t.until(() => !src() || !src().active, { what: "his light is off, on the map", fail: true }); t.check("the square beside him is dark", !lit());
      } }
    ]
  },

  "fx13-item-text": {
    async setup(t) { t.shared.witch = await copyItem(t, "classes", "Witch"); t.shared.gap = await copyItem(t, "actions", "Gap Thrust"); },
    parts: [
      { claim: "fx13-item-text#flow", text: "the Witch's Magic part in Edit: 2 Paths, Veil always; Done shows them, and 1 to choose", async run(t) {
        const witch = t.shared.witch; await t.sheet(witch); const W = face(t, witch), row = () => { const r = t.need(W.all("table.is-st tr").find(x => words(x.querySelector("th")) === "Paths"), "the Paths' line in the Magic part"); return [...r.querySelectorAll("td")].map(words).join(" | "); }, veil = () => W.q('[data-action="magicClick"][data-act="always"][data-set="paths"][data-value="veil"]'), more = '[data-action="magicClick"][data-act="step"][data-set="paths"][data-d="1"]', n = () => words(W.q(more)?.parentElement.querySelector(".n"));
        t.equal("as it comes", row(), "1 at rank 1 | \u2014 | 1: any Path"); await W.press('[data-action="toggleEdit"]'); t.equal("in Edit: 1 Path, Veil not ticked", [n(), veil()?.checked], ["1", false]);
        await t.click(W.q(more)); await t.until(() => n() === "2", { what: "the number is 2 at once", timeout: 1000, fail: true }); await t.click(t.need(veil(), "Veil's Always has")); await t.until(() => veil()?.checked, { what: "Veil is ticked at once", timeout: 1000, fail: true }); await t.sleep(400);
        t.equal("still so after it is written", [n(), veil()?.checked, witch.system.magic.paths, [...witch.system.magic.startPaths]], ["2", true, 2, ["veil"]]); await W.press(() => named(W.all('[data-action="toggleEdit"]'), "Done")); t.equal("Done shows", row(), "2 at rank 1 | Veil | 1: any Path");
      } },
      { claim: "fx13-item-text#2", text: "Gap Thrust as text: rollLabel written from the list, its line marked beside the text's own line, Save on", async run(t) {
        const gap = t.shared.gap; await t.sheet(gap, { tab: "code" }); const { G, q, src, row } = codeOf(t, gap);
        await t.until(() => q(".cv-src"), { what: "the text" }); t.equal("it is the item, and Save is off", [JSON.parse(src().value).slug, q('[data-cv="save"]')?.disabled], ["gap-thrust", true]); await t.click(t.need(G.all('[data-itemcode] [data-cv="add"]').find(b => /rollLabel/.test(words(b))), "rollLabel in the list")); await t.sleep(150);
        src().setRangeText("Reach", src().selectionStart, src().selectionEnd, "end"); src().dispatchEvent(new Event("input", { bubbles: true })); await t.until(() => /"rollLabel": "Reach"/.test(src().value), { what: "the word between the quotes of rollLabel", fail: true }); await t.sleep(200);
        const own = row(/"rollLabel"/), other = row(/"slug"/); t.check("its line is marked, its neighbors aren't", own?.classList.contains("h") && t.css(own, "boxShadow") !== "none" && t.css(other, "boxShadow") === "none", `${t.css(own, "boxShadow")} / ${t.css(other, "boxShadow")}`); t.check("Save is on", !q('[data-cv="save"]').disabled);
        // the colored lines lie behind a see-through text field: the two must be set the same, or a mark stands beside the wrong words
        const back = t.need(q(".cv-back"), "the colored lines"), S = src(), type = e => ["fontSize", "lineHeight", "fontFamily", "paddingTop", "letterSpacing", "whiteSpace"].map(k => t.css(e, k)).join(" / "); t.equal("the same letters in both layers", type(back), type(S)); t.near("both begin at the same height", t.box(back).top, t.box(S).top, 1);
        t.check("a line is as wide in both, so both wrap alike", Math.abs((own.clientWidth - parseFloat(t.css(own, "paddingLeft")) - parseFloat(t.css(own, "paddingRight"))) - (S.clientWidth - parseFloat(t.css(S, "paddingLeft")) - parseFloat(t.css(S, "paddingRight")))) <= 1, `${own.clientWidth} and ${S.clientWidth}`); t.near("and both end at the same height", back.scrollHeight, S.scrollHeight, 2);
      } },
      { claim: "fx13-item-text#3", after: "fx13-item-text#2", text: "saved; then \"ap\": \"1\": its line is red, a message names it, Save is off; Revert puts it back", async run(t) {
        const gap = t.shared.gap, { G, q, src, lines, row } = codeOf(t, gap), ap = () => gap.system.versions[0].ap; await G.press('[data-itemcode] [data-cv="save"]'); await t.until(() => gap.system.rollLabel === "Reach", { what: "saved: the Action has the word", fail: true }); await t.until(() => /No changes/.test(words(q(".cv-foot"))), { what: "No changes under the text", fail: true });
        const was = ap(); src().value = src().value.replace(/"ap": 1\b/, '"ap": "1"'); src().dispatchEvent(new Event("input", { bubbles: true })); await t.until(() => q(".cv-l.err"), { what: "a line marked as the error", fail: true }); const bad = row(/"ap": "1"/), other = row(/"slug"/), n = lines().findIndex(l => /"ap": "1"/.test(l)) + 1;
        t.check("it is that line, and only that one", bad?.classList.contains("err") && G.all("[data-itemcode] .cv-l.err").length === 1, bad?.className); const red = [t.css(bad, "color"), shadowColor(t.css(bad, "boxShadow")), t.css(t.need(t.$("i", bad), "the line's number"), "color")].filter(c => isRed(t, c)), plain = [shadowColor(t.css(other, "boxShadow")), t.css(t.$("i", other), "color")].filter(c => isRed(t, c)); t.check("it is red, and its neighbors aren't", red.length && !plain.length, `${t.css(bad, "boxShadow")}, its number ${t.css(t.$("i", bad), "color")}`);
        t.check("a message names it and its line", new RegExp(`Line ${n}\\b`).test(words(q(".cv-msgs"))) && /\bap\b/.test(words(q(".cv-msgs"))), words(q(".cv-msgs"))); t.check("Save is off, and nothing was written", q('[data-cv="save"]').disabled && ap() === was); await G.press('[data-itemcode] [data-cv="revert"]'); t.check("Revert: the saved text is back", /"ap": 1\b/.test(src().value) && !/"ap": "1"/.test(src().value) && !q(".cv-l.err"));
      } },
      { claim: "fx13-item-text#4", text: "the compendium's Paladin: { } opens its text, which can be read and not changed", async run(t) {
        const pal = await packDoc(t, "classes", "Paladin"); await t.sheet(pal); const P = face(t, pal), code = t.need(P.q('[data-action="toggleCode"]'), "{ } on the Paladin's sheet"); await t.click(code); const ta = await t.until(() => P.q("[data-itemcode] .cv-src"), { what: "the Paladin's text", fail: true }); t.check("it can be read", t.visible(ta) && JSON.parse(ta.value).levels?.length > 0);
        if (pal.sheet.isEditable) { t.note("the compendium classes is unlocked in this world: \"can't be changed\" was not checked"); return; } t.check("it can't be changed", (ta.readOnly || ta.disabled) && !P.q('[data-itemcode] [data-cv="save"], [data-itemcode] [data-cv="revert"], [data-itemcode] [data-cv="add"]'));
      } }
    ]
  },

  /* ============================================================ typed messages, and the buttons in a text */
  "n916-typed-card": {
    async setup(t) {
      await t.spawn(AVE, { name: "Aveline", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc Warrior", col: 10, row: 9, hostile: true }); await t.spawn(GOB, { name: "Goblin Sneak", col: 12, row: 9, hostile: true }); await t.openChat();
    },
    parts: [
      { claim: "n916-typed-card#flow", text: "a typed message with buttons is a card: its title, its buttons in the sentence, its foot; one with no button is Foundry's own", async run(t) {
        const msg = await typeCard(t), li = () => t.cardEl(msg), card = () => li()?.querySelector(".typedmsg"), foot = () => t.$$(".tm-foot .tm-row", li()).map(r => [...r.children].map(words).join(": ")), chip = () => t.need(card()?.querySelector(COND), "the Pressed button");
        t.equal("its title", words(card()?.querySelector(".ahead b")), "Collapsing ceiling"); t.equal("its sentence, the buttons in it", words(card()?.querySelector(".tm-text")), "Each creature takes 2d6 Blunt, then is Pressed 1."); const top = card()?.querySelector(".tw-top"); t.check("name, time and trash bin in its top line", words(top?.querySelector(".tw-who")) && t.$(".message-timestamp", top) && t.visible(t.need(t.$('[data-action="deleteMessage"]', top), "the trash bin in the top line")), words(top));
        await t.release(); await t.untarget(); await t.click(t.$("i", chip())); await t.until(() => foot().length, { what: "a foot on the card", fail: true }); t.equal("nobody targeted", foot(), ["Pressed 1: no target"]);
        await t.target("Orc Warrior", "Goblin Sneak"); await t.click(t.$("i", chip())); await t.until(() => chip().querySelector(":scope > i.fa-check"), { what: "a tick on the button", fail: true }); t.equal("the foot after the two", foot(), ["Pressed 1: Orc Warrior, Goblin Sneak"]);
        await t.target("Aveline"); await t.click(t.$("i", chip())); await t.until(() => /Aveline/.test(foot().join()), { what: "Aveline in the foot", fail: true }); t.equal("the foot after the three", foot(), ["Pressed 1: Orc Warrior, Goblin Sneak, Aveline"]);
        for (const n of ["Orc Warrior", "Goblin Sneak", "Aveline"]) t.check(`${n} is Pressed`, effectsOf(t.who(n)).some(x => /^Pressed/.test(x)), effectsOf(t.who(n)).join());
        const plain = await ChatMessage.create({ content: "<p>Collapsing ceiling<br>Run!</p>" }), pl = await t.until(() => t.cardEl(plain)?.querySelector(".message-content") && t.cardEl(plain), { what: "the plain message" }); t.check("a message with no button keeps Foundry's frame", !pl.classList.contains("tw-framed") && !pl.querySelector(".twod12") && t.visible(pl.querySelector(".message-header")), pl.className);
      } },
      { claim: "n916-typed-card#1", text: "a gold left edge, and no Foundry box around it", async run(t) {
        const msg = await typeCard(t), li = t.cardEl(msg), card = t.need(li.querySelector(".typedmsg"), "the card in the message"), c = k => t.css(li, k); t.check("no box of Foundry's: no border, no background, no shadow", c("borderTopWidth") === "0px" && c("borderLeftWidth") === "0px" && t.rgba(c("backgroundColor"))[3] === 0 && c("backgroundImage") === "none" && c("boxShadow") === "none", ["borderTopWidth", "backgroundColor", "backgroundImage", "boxShadow"].map(c).join(" / "));
        t.check("its own header line is hidden", !t.visible(t.need(li.querySelector(":scope > .message-header"), "Foundry's header"))); const edge = [null, "::before"].map(p => { const g = getComputedStyle(card, p), w = p ? parseFloat(g.width) : parseFloat(g.borderLeftWidth); return { p, width: p && g.content === "none" ? 0 : w || 0, color: p ? g.backgroundColor : g.borderLeftColor }; }).find(e => e.width > 0 && e.width < 12 && t.rgba(e.color)[3] > 0) ?? null;
        const [r, g, b] = t.rgba(edge?.color ?? "transparent"); t.check("a left edge", edge && edge.width >= 2, edge); t.check("it is gold: yellow-brown, not gray", r > g && g > b && r - b > 40, `${edge?.color}`);
      } },
      { claim: "n916-typed-card#4", text: "in Light the card reads as well", async run(t) {
        const msg = await typeCard(t); await t.target("Orc Warrior"); await t.click(t.need(t.$(`${COND} i`, t.cardEl(msg)), "the Pressed button")); await t.until(() => t.$(".tm-foot .v", t.cardEl(msg)), { what: "the card's foot" });
        await both(t, async s => { await t.sleep(200); const li = t.cardEl(msg); for (const [what, q] of [["the title", ".ahead b"], ["the sentence", ".tm-text"], ["the damage's button", '[data-twod12-inline="Damage"] .ti-name'], ["the used button", `${COND} .ti-name`], ["the foot's button", ".tm-foot .k"], ["the foot's name", ".tm-foot .v b"], ["who wrote it", ".tw-who b"], ["the time", ".message-timestamp"]]) t.readable(`${s}: ${what}`, t.need(t.$(q, li), `${what} (${q})`)); });
      } },
      { claim: "n916-typed-card#5", text: "the trash bin deletes the card", async run(t) {
        const msg = await typeCard(t), bin = t.need(t.$('.tw-top [data-action="deleteMessage"]', t.cardEl(msg)), "the trash bin"); t.check("the mouse finds it", !t.covered(bin), tag(t.covered(bin))); await t.click(bin); const yes = await t.until(() => !game.messages.get(msg.id) || t.$('dialog.application button[data-action="yes"], .application.dialog button[data-action="yes"]'), { timeout: 2000, soft: true }); if (yes?.localName === "button") { t.note("Foundry asked first"); await t.click(yes); }
        await t.until(() => !game.messages.get(msg.id), { what: "the message is deleted", fail: true }); await t.until(() => !t.cardEl(msg), { what: "it left the chat", fail: true }); t.check("nothing of it is left on the page", !document.querySelector(`#chat [data-message-id="${msg.id}"]`));
      } },
      { claim: "n916-typed-card#3", kind: "player", text: "a player's click on the button is written too, and the foot is the same on both screens", async run(t) {
        await t.own("Aveline"); const msg = await typeCard(t); await t.target("Orc Warrior"); await t.click(t.need(t.$(`${COND} i`, t.cardEl(msg)), "the Pressed button")); await t.until(() => /Orc/.test(words(t.$(".tm-foot", t.cardEl(msg)))), { what: "the Orc in the foot" });
        await t.ask("Na janela do jogador, mire na Aveline e clique em \"Pressed 1\" no card do chat. O rodap\u00e9 do card mostra Orc Warrior e Aveline nas duas janelas?"); t.check("the player's click is on the message", /Aveline/.test(words(t.$(".tm-foot", t.cardEl(msg)))), words(t.$(".tm-foot", t.cardEl(msg))));
      } }
    ]
  },

  "n918-sent-button": {
    async setup(t) {
      await t.spawn(TOB, { name: "Tobin", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc Warrior", col: 10, row: 9, hostile: true }); await t.openChat();
    },
    parts: [
      { claim: "n918-sent-button#flow", text: "Body Check, DC 13 sent, closed without rolling, rolled; Pressed 1 sent and used on the orc", timeout: 45000, async run(t) {
        const one = await sendButton(t, "Body Check, DC 13"), li = m => t.cardEl(m), chip = m => t.need(li(m)?.querySelector(CHIP), "the button on the card"), foot = m => t.$$(".tm-foot .tm-row", li(m)).map(r => [...r.children].map(words)); t.equal("the button's words", words(chip(one)), "Body Check DC 13");
        await t.select("Tobin"); const said = m => [...t.need(li(m)?.querySelector(".typedmsg"), "the card").children].filter(e => !e.matches(".tw-top")).map(words), before = said(one), check = () => t.windowOf("ckwin") ?? [...foundry.applications.instances.values()].find(w => /CheckRollWindow/.test(w.constructor.name)); await t.click(t.$("i", chip(one))); let w = await t.until(check, { what: "the Check's window" }); t.check("the window is for Tobin, Body Check", /Body Check/.test(words(w.element)) && /Tobin/.test(words(w.element)), words(w.element).slice(0, 120));
        t.check("against DC 13", [...w.element.querySelectorAll("input")].some(i => Number(i.value) === 13) || /DC 13/.test(words(w.element)), words(w.element).slice(0, 200)); await t.closeWindow(w); await t.sleep(500); t.equal("closed without rolling: the card's words are as they were", said(one), before); t.check("no tick", !t.$(".fa-check", li(one)));
        await t.click(t.$("i", chip(one))); w = await t.until(check, { what: "the Check's window again" }); await t.click(t.need(t.$('[data-act="roll"]', w.element), "its Roll button")); await t.until(() => t.$(`${CHIP} > i.fa-check`, li(one)), { what: "a tick after the roll", fail: true, timeout: 6000 }); t.equal("the foot", foot(one), [["Body Check DC 13", "Tobin"]]);
        const two = await sendButton(t, "Pressed 1"); await t.release(); await t.target("Orc Warrior"); await t.click(t.$("i", chip(two)) ?? chip(two)); await t.until(() => foot(two).length, { what: "a foot on the second card", fail: true }); t.equal("its foot, no token selected", foot(two), [["Pressed 1", "Orc Warrior"]]); t.check("the orc is Pressed", effectsOf(t.who("Orc Warrior")).some(x => /^Pressed/.test(x)));
      } },
      { claim: "n918-sent-button#1", text: "the sent button has the typed card's look, its icon in its own small cell", async run(t) {
        const typed = await ChatMessage.create({ content: "<p>@Check[body|dc:13] and @Condition[pressed|value:1|to:targets]</p>" }); await t.until(() => t.cardEl(typed)?.querySelectorAll(CHIP).length === 2, { what: "the typed card" }); const sent = [await sendButton(t, "Body Check, DC 13"), await sendButton(t, "Pressed 1")]; await t.openChat(); await t.sleep(200);
        for (const [i, m] of sent.entries()) { const a = t.$(CHIP, t.cardEl(m)), b = t.$$(CHIP, t.cardEl(typed))[i], cell = x => { const k = t.need(x.children[0], "the button's icon"); return ["borderRightWidth", "borderRightStyle", "borderRightColor", "backgroundColor", "paddingLeft", "paddingRight"].map(p => t.css(k, p)).join(" / "); }, f = buttonFacts(t, a); t.equal(`${words(a)}: the icon's cell is the typed one's`, cell(a), cell(b)); t.check(`${words(a)}: a line parts it from the name`, parseFloat(t.css(a.children[0], "borderRightWidth")) > 0); t.check(`${words(a)}: it ends where the name begins`, f.cell, f); t.near(`${words(a)}: the cell is as wide as the typed one's`, f.iconBox.width, buttonFacts(t, b).iconBox.width, 1); }
      } }
    ]
  },

  "n920-buttons-everywhere": {
    async setup(t) {
      await t.spawn(TOB, { name: "Tobin", col: 9, row: 9 }); await t.spawn(ORC, { name: "Orc Warrior", col: 10, row: 9, hostile: true });
    },
    parts: [
      { claim: "n920-buttons-everywhere#1", text: "every button in a text looks the same on every surface: the icon in its cell, the name level with the words, nothing cut", timeout: 60000, async run(t) {
        const got = t.shared.dark = {}; await surfaces(t, async (name, el, want) => { const l = t.$$(CHIP, el).filter(a => t.visible(a)); t.equal(`${name}: its buttons`, l.map(words), want); got[name] = l.map(a => buttonFacts(t, a)); }); const like = got["the chat card"]?.[0]?.look;
        for (const [name, l] of Object.entries(got)) { const odd = l.filter(b => JSON.stringify(b.look) !== JSON.stringify(like)); t.check(`${name}: the chat card's look`, l.length && !odd.length, `${odd[0]?.label}: ${JSON.stringify(odd[0]?.look)}, the chat's ${JSON.stringify(like)}`); const loose = l.filter(b => !b.cell); t.check(`${name}: each icon in a cell of its own, up to the name`, !loose.length, loose[0]); const high = l.filter(b => b.off !== null && b.off > 1); t.check(`${name}: the names stand level with the words around them`, !high.length, high.map(b => `${b.label} ${Math.round(b.off * 10) / 10} px off`).join(", ")); const cut = l.filter(b => b.cuts.length); t.check(`${name}: nothing cut`, !cut.length, cut.map(b => `${b.label} by ${b.cuts.join()}`).join("; ")); }
      } },
      { claim: "n920-buttons-everywhere#flow", after: "n920-buttons-everywhere#1", text: "a button's icon uses it; an Effect's name opens it, a Condition's name uses it, a right-click opens its rule", timeout: 45000, async run(t) {
        const orc = t.who("Orc Warrior").actor, prov = () => t.need(t.$(COND, t.cardEl(t.shared.msg)), "Provoked on the chat card"), has = () => orc.effects.filter(e => /^Provoked/.test(e.name)).length, clear = async () => { const l = [...orc.effects].map(e => e.id); if (l.length) await orc.deleteEmbeddedDocuments("ActiveEffect", l); await t.sleep(150); }, opened = () => [...foundry.applications.instances.values()].filter(w => w.rendered !== false).map(w => w.document?.name).filter(Boolean);
        await t.closeWindow(t.who("Tobin").actor.sheet); await t.release(); await t.target("Orc Warrior"); await clear(); await t.click(t.need(t.$("i", prov()), "its icon")); await t.until(has, { what: "the icon Provokes the orc", fail: true }); await clear(); await t.click(t.$(".ti-name", prov())); await t.until(has, { what: "the name Provokes it too", fail: true });
        await t.rightClick(prov()); await t.until(() => opened().includes("Provoked"), { what: "a right-click opens Provoked", fail: true }); await clear(); const word = t.who("Tobin").item("Needling Word", "action"); await t.sheet("Tobin", { tab: "actions" }); await t.click(t.need(t.$(".ps-nm", actionRow(t, word)), "Needling Word's name")); const fx = () => t.$('.ar-card [data-twod12-inline="Effect"]', actionRow(t, word)); await t.until(fx, { what: "the Effect's button on Needling Word" });
        const name = (await fromUuid(JSON.parse(fx().dataset.cfg).uuid))?.name, tob = t.who("Tobin").actor, on = a => [...a.effects].some(e => e.name.startsWith(name)); await t.click(t.$(".ti-name", fx())); await t.until(() => name && opened().some(n => n.startsWith(name)), { what: `the name opens ${name}`, fail: true }); t.check("and gives nothing", !on(orc) && !on(tob)); await t.untarget(); await t.select("Tobin"); await t.click(t.$("i", fx())); await t.until(() => on(tob), { what: `the icon gives ${name} to the selected token`, fail: true });
      } },
      { claim: "n920-buttons-everywhere#3", after: "n920-buttons-everywhere#1", text: "in Light every button has the same look, and reads", timeout: 60000, async run(t) {
        await t.theme("light"); await surfaces(t, async (name, el) => {
          const l = t.$$(CHIP, el).filter(a => t.visible(a)), dark = t.shared.dark[name], now = l.map(a => buttonFacts(t, a)); t.equal(`${name}: the look and the size of Dark's`, now.map(b => [b.label, b.look, Math.round(b.size.width), Math.round(b.size.height)]), dark.map(b => [b.label, b.look, Math.round(b.size.width), Math.round(b.size.height)])); t.check(`${name}: level and not cut`, now.every(b => !(b.off > 1) && !b.cuts.length), now.find(b => b.off > 1 || b.cuts.length)); const low = l.flatMap(a => [a.querySelector(".ti-name"), a.children[0]].filter(e => e.matches("i, .ti-name")).map(e => [`${words(a)} ${e.localName === "i" ? "icon" : "name"}`, t.contrast(e)])).filter(([k, c]) => c.ratio < (/icon$/.test(k) ? 3 : 4.5)); t.check(`${name}: names 4.5 or more, icons 3 or more`, l.length && !low.length, low.slice(0, 3).map(([k, c]) => `${k} ${c.ratio} (${c.color} on ${c.background})`).join("; "));
        }); await t.theme("dark");
      } }
    ]
  },

  /* ============================================================ an NPC's hands, the Evade in Cuir Bouilli */
  "n979-npc-hands-magic": {
    async setup(t) {
      await t.spawn(ORC, { name: "Orc", col: 9, row: 9, hostile: true, linked: false }); await t.spawn(ORC, { of: "Orc", name: "Orc twin", col: 14, row: 7, hostile: true, linked: false }); await t.spawn(PRI, { name: "Ash Priest", col: 12, row: 9, hostile: true }); await t.spawn(KAE, { name: "Kaela", col: 9, row: 12 }); await t.combat(["Orc", "Ash Priest", "Kaela"], { order: ["Orc", "Ash Priest", "Kaela"] });
      t.shared.arms = a => a.itemTypes.weapon.filter(w => w.system.wielded).map(w => `${w.name}${w.system.hand ? ` ${w.system.hand}` : ""}`);
    },
    parts: [
      { claim: "n979-npc-hands-magic#1", text: "the hand tile's menu opens above the tile, all of it on the screen; the Spear is drawn for 1 AP", async run(t) {
        await t.turnOf("Orc"); await t.select("Orc"); const orc = t.who("Orc").actor, hud = await t.until(t.hudEl, { what: "the HUD" }), tile = t.need(t.$('[data-hud="hands"][data-hand="off"]', hud), "the off hand's tile"); await t.click(tile); const menu = await t.until(() => t.$(".hud-hmenu"), { what: "the hand's menu" }); await t.frames(3); const m = t.box(menu), r = t.box(t.$('[data-hud="hands"][data-hand="off"]', t.hudEl()));
        t.check("it stands right above the tile (0 to 8 px)", r.top - m.bottom >= -0.5 && r.top - m.bottom <= 8, `its foot at ${m.bottom}, the tile's top at ${r.top}`); t.check("all of it is on the screen", t.inView(menu), m); t.check("it begins inside the HUD", m.left >= t.box(t.hudEl()).left - 1, m.left);
        const line = t.need(t.$('button[data-k^="draw:"]', menu), "Draw the Spear in the menu"); t.check("its line: the Spear, 1 AP", /Draw the Spear/.test(words(line)) && /1 AP/.test(words(line)), words(line)); const ap = t.ap("Orc"); await t.click(line); await t.until(() => t.shared.arms(orc).includes("Spear off"), { what: "the Spear in the off hand", fail: true }); await t.sleep(SERVER); t.equal("both weapons are held", t.shared.arms(orc).sort(), ["Handaxe", "Spear off"]); t.equal("it cost 1 AP", ap - t.ap("Orc"), 1);
      } },
      { claim: "n979-npc-hands-magic#1", after: "n979-npc-hands-magic#1", text: "only this token changes: another Orc of the same actor keeps its hands", async run(t) {
        const a = t.who("Orc"), b = t.who("Orc twin"), held = x => !!x.itemTypes.weapon.find(w => w.name === "Spear")?.system.wielded; t.need(!a.doc.actorLink && !b.doc.actorLink && a.world === b.world, "two unlinked tokens of one Orc"); t.equal("the Spear in hand: this one, its twin, the Actor in the sidebar", [held(a.actor), held(b.actor), held(a.world)], [true, false, false]);
      } },
      { claim: "n979-npc-hands-magic#2", after: "n979-npc-hands-magic#1", text: "the Loot tab: each weapon says its hand, the Spear 2 Banes; the Where menu shows under its button, and works", async run(t) {
        const orc = t.who("Orc").actor; await t.sheet("Orc", { tab: "loot" }); const O = face(t, orc), line = n => O.all(`.tab[data-tab="loot"] [data-item-id="${orc.itemTypes.weapon.find(w => w.name === n)?.id}"]`).find(e => e.querySelector('[data-action="whereMenu"]')), where = n => line(n)?.querySelector('[data-action="whereMenu"]');
        t.equal("the hands", [words(where("Handaxe")), words(where("Spear"))], ["Main hand", "Off hand"]); t.check("2 Banes on the Spear's line alone", /2 Banes/.test(words(line("Spear"))) && !/Bane/.test(words(line("Handaxe"))), `${words(line("Spear")).slice(0, 120)} / ${words(line("Handaxe")).slice(0, 120)}`); where("Spear").scrollIntoView?.({ block: "center" }); await t.frames(3); await t.click(where("Spear")); const menu = await t.until(() => O.q(".inv-menu"), { what: "the Where menu" }); await t.frames(3); const m = t.box(menu), r = t.box(where("Spear")), first = t.need(t.$("button[data-k]", menu), "the menu's first line");
        t.check("it has a size, and is inside the window", m.width > 0 && m.height > 0 && t.inside(menu, orc.sheet.element, 2), [m, t.box(orc.sheet.element)]); t.check("it begins right under the button (0 to 6 px)", m.top - r.bottom >= -0.5 && m.top - r.bottom <= 6, `${m.top - r.bottom} px`); t.check("the mouse finds its first line", !t.covered(first), tag(t.covered(first)));
        const ap = t.ap("Orc"); await t.click(t.need(t.$('button[data-k^="stow:"]', menu), "Stow in the menu")); await t.until(() => !t.shared.arms(orc).includes("Spear off"), { what: "the Spear stowed", fail: true }); await t.sleep(SERVER); t.equal("for 1 AP, and its line says so", [ap - t.ap("Orc"), words(where("Spear")), !!O.q(".inv-menu")], [1, "On you", false]);
      } },
      { claim: "n979-npc-hands-magic#flow", text: "the Ash Priest's Builder adds a Path and + raises it, on the Spells tab too; Fire Bolt's card tells who knows the spell", timeout: 45000, async run(t) {
        const pri = t.who("Ash Priest").actor; await t.sheet("Ash Priest", { tab: "builder" }); const P = face(t, pri), chip = '.tab[data-tab="builder"] .mg-chip[data-fam="paths"][data-key="death"]', cell = n => { const c = P.all('.tab[data-tab="spells"] .sp-rcell').find(x => words(x.querySelector(".nm")) === n); return words(c?.querySelector(".val")); }, fire = cell("Fire"); t.equal("before: Death isn't known", cell("Death"), "\u2014");
        await P.set('.tab[data-tab="builder"] select.mg-add[data-fam="paths"]', "death"); await t.until(() => P.q(chip), { what: "Death on the Builder tab", fail: true }); t.equal("Death at rank 1", cell("Death"), "1"); await P.press(`${chip} [data-action="nbRankStep"][data-d="1"]`); await t.until(() => cell("Death") === "2", { what: "+ raises it: the Spells tab shows 2", fail: true }); t.equal("Fire keeps its rank", cell("Fire"), fire); await P.press('.tabbtn[data-tab-target="spells"]'); t.check("the Spells tab shows", t.visible(P.q('.tab[data-tab="spells"] .sp-rcell'))); await t.closeWindow(pri.sheet);
        await t.turnOf("Kaela"); await t.target("Orc"); await t.openChat(); const { msg } = await t.use("Kaela", "Fire Bolt", { tier: 2, wait: 6000 }); t.need(msg, "Fire Bolt's card"); const fold = await t.until(() => t.cardEl(msg)?.querySelector(".cc-knowf"), { what: "Who knows the spell, under the card", fail: true }); t.check("the fold comes closed", !fold.open && /^Who knows the spell/.test(words(t.$("summary", fold)))); await t.sleep(900); await t.click(t.$(".cc-knowf summary", t.cardEl(msg))); await t.sleep(150);   // the damage it deals draws the card again first
        const row = n => words(t.$$(".ck-row", t.cardEl(msg)).find(r => words(r).startsWith(n))); t.equal("the Ash Priest knows the Path, the Orc nothing", [row("Ash Priest"), row("Orc")], ["Ash PriestPath: Fire", "Orcnothing"]); t.check("opened by a click", t.cardEl(msg).querySelector(".cc-knowf").open && t.visible(t.$(".ck-row", t.cardEl(msg))));
      } }
    ]
  },

  "w949-sylwen-looks": {
    async setup(t) {
      await t.spawn(SYL, { name: "Sylwen", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 22, row: 16, hostile: true }); await t.armor("Sylwen", "Cuir Bouilli"); await t.region({ col: 9, row: 9, w: 2, h: 1 }, { name: "Rubble", difficult: true }); await t.combat(["Sylwen", "Orc"], { order: ["Sylwen", "Orc"] }); await t.turnOf("Sylwen");
    },
    parts: [
      { claim: "w949-sylwen-looks#1", text: "Sylwen's Evade in the Cuir Bouilli beside 2 squares of rubble: the drawn area, the ruler and the bar agree; too long a drag is refused", timeout: 60000, async run(t) {
        const syl = t.who("Sylwen"), Z = (await t.system("mapmark")).Z, bar = () => t.$$(".twod12-linebar").map(words).find(x => /^Evade/.test(x)) ?? "", left = () => Number(/(\d+) squares? left/.exec(bar())?.[1] ?? NaN);
        t.onCleanup(() => document.querySelector(".twod12-linebar .lb-end")?.click()); t.need((await t.use("Sylwen", "Evade", { wait: 5000 })).window, "Evade's window"); const el = () => t.windowOf("rolldlg").element; await t.click(t.need(t.$('[data-act="ver"][data-ap="2"]', el()), "Evade's 2 AP")); await t.click(t.need(t.$('.rd-go[data-act="roll"]', el()), "its Use button")); await t.until(() => left() > 0, { what: "the Evade's bar", timeout: 6000 }); await t.sleep(300);
        // the area is one Graphics on the floor's tier of the map; asked of its own shapes, square by square
        const has = (g, c, r) => g.geometry.containsPoint({ x: c * 100 + 50, y: r * 100 + 50 }), area = () => t.need([...canvas.interface.children].filter(g => g.twod12Tier === Z.FLOOR && g.visible !== false && typeof g.geometry?.containsPoint === "function" && !has(g, 28, 1) && has(g, syl.col - 1, syl.row)).at(-1), "the drawn movement area"), drawn = (c, r) => has(area(), c, r), cost = (c, r) => t.measure("Sylwen", { col: c, row: r }).cost;
        const odd = () => { const l = left(), out = []; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let n = 1; n <= 4; n++) { const c = syl.col + a * n, r = syl.row + b * n, price = cost(c, r); if (drawn(c, r) !== (price <= l)) out.push(`${a * n}, ${b * n}: ${drawn(c, r) ? "drawn" : "not drawn"}, the ruler says ${price} with ${l} left`); } return out; };
        t.equal("2 AP is half her Speed", left(), 3); if (!t.equal("the ruler: 1 and 2 squares into the rubble, 2 on open ground", [cost(9, 9), cost(10, 9), cost(6, 9)], [1, 3, 2])) await t.rulerWhy("Sylwen", { col: 10, row: 9 });
        const cols = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [1, 2, 3, 4].filter(n => drawn(syl.col + a * n, syl.row + b * n)).join("")); t.equal("the area by itself, square by square: 2 squares into the rubble, 3 on open ground (right, left, down, up)", cols, ["12", "123", "123", "123"]);
        const first = odd(); t.check("the area and the ruler agree, in the four directions", !first.length, first.join("; "));
        const one = await t.drag("Sylwen", [1, 0]); t.equal("dragged into the rubble: she is there, and the bar took 1", [one.col, left()], [9, 2]); await t.sleep(300); const second = odd(); t.check("the area drawn again agrees with the ruler and the bar", !second.length, second.join("; "));
        const two = await t.drag("Sylwen", [0, -1]); t.equal("one more on open ground", [two.col, two.row, left()], [9, 8, 1]); await t.sleep(300); t.equal("the ruler: back into the rubble costs 2", cost(10, 9), 2); const no = await t.drag("Sylwen", { col: 10, row: 9 }); t.check("with 1 left that drag is refused; she stays", !no.moved && no.col === 9 && no.row === 8 && left() === 1, `she is at ${no.col}, ${no.row}: ${bar()}`); t.check("and a notice says why", t.notices().some(x => /1 square left/.test(x)), t.notices().slice(-2).join(" / "));
      } },
      { claim: "w949-sylwen-looks#2", text: "with the Dirk and the Recurve Bow, the HUD's Basic Attack line keeps its name whole; what is cut is the Distance", async run(t) {
        const syl = t.who("Sylwen").actor; for (const w of syl.itemTypes.weapon) await w.update({ "system.wielded": ["Dirk", "Recurve Bow"].includes(w.name), "system.hand": w.name === "Recurve Bow" ? "off" : "" }); const H = await t.system("hud"), hud = document.getElementById("twod12-hud"); await t.select("Sylwen");
        const was = hud.style.cssText; t.onCleanup(() => { hud.style.cssText = was; H.renderHud(); });
        for (const width of [0, 900, 700]) {   // as it stands, then squeezed: a small screen with the sidebar open
          if (width) { hud.style.right = "auto"; hud.style.width = `${width}px`; H.renderHud(); await t.sleep(500); } const line = await t.hudRow("Sylwen", "Basic Attack"), name = t.need(t.$("b", line), "the line's name"), dist = t.need(t.$(".h3-dist", line), "its Distance"), at = width ? `the HUD ${width} px wide` : `the HUD as it stands (${Math.round(t.box(hud).width)} px)`;
          t.equal(`${at}: the words`, [words(name), words(dist)], ["Basic Attack", "[V]1 sq. \u00b7 thrown 4 / 8 / 12 \u00b7 6 / 12 / 18 sq."]); t.check(`${at}: the name is whole`, name.clientWidth > 0 && name.scrollWidth <= name.clientWidth + 1 && name.scrollHeight <= name.clientHeight + 2, `${name.scrollWidth} px in ${name.clientWidth}`); const cut = dist.scrollWidth > dist.clientWidth + 1;
          t.check(`${at}: the Distance ${cut ? "is cut, and says so with an ellipsis" : "fits"}`, dist.clientWidth > 0 && (!cut || (t.css(dist, "textOverflow") === "ellipsis" && t.css(dist, "overflowX") !== "visible")), `${dist.clientWidth} px for ${dist.scrollWidth}, on a line of ${line.clientWidth}`); t.check(`${at}: nothing runs out of the line`, t.box(dist).right <= t.box(line).right + 1 && line.scrollWidth <= line.clientWidth + 1, `${line.scrollWidth} px in ${line.clientWidth}`);
        }
      } }
    ]
  }
};
