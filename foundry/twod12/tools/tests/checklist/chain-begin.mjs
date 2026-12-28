// foundry/to-test.md, chain-begin (v0.0.783): "Begin: one window a creature, in order".
// Setup: Give the Orc Warrior an Effect "rolls against them, 1 Bane, only Tumble" (action:name:tumble). Tobin's card, with his player logged in.
// Do: As the player, pick Appeal; as the GM, click Begin.        Expect: One window at a time on the player's screen, "(link 1 of 3)" then "(link 2 of 3)", each against that creature's
//   Appeal DC. Begin can't be clicked twice, and the order can't change any more.
// Do: Open each window's Banes.   Expect: The Orc Warrior's has its 1 Bane, the others don't.
// Do: Roll each window.           Expect: Each roll posts its card, and the chain card moves under it with the row's Tier and "total vs DC".
// Three clients (_x-f.mjs): the GM, Tobin's player and Kaela's. The GM presses Begin (his alone: Lucas, v0.1.25); then again at a second table. The rolls' dice are given (no luck); their Tiers are the system's.
import { check, needsEyes, note, done } from "./_kit.mjs";
import { tumbleChain, rollThere, openWindows, cardOn, pause } from "./_x-f-chain.mjs";
const T = await tumbleChain({ bane: true }), NAMES = ["Orc Warrior", "Goblin Sneak", "Ogre Chieftain"];
const dcs = await T.gm((K, X, l) => l.map(n => 11 + X.actor(n).system.attributes.appeal), NAMES);
// Begin: Appeal clicked twice, as fast as it goes; the cards as they were before are kept, to press their old buttons later
const his = await T.tobin((K, X) => { X.old = X.chainEl(); return X.chain(); });
check("Tobin's player has no Begin: he sets the order and reads that the GM begins", !his.btns.includes("begin") && ["up", "down", "rm"].every(b => his.btns.includes(b)) && /^Roll with Appeal Instinct/.test(his.foot), his);
const wait = await T.gm(async (K, X) => { const b = X.chainEl().querySelector('[data-chn="begin"]'), off = b.hasAttribute("disabled"); b.removeAttribute("disabled"); b.click(); await X.pause(250); return { off, words: X.words(b), cur: K.messages.findLast(m => m.getFlag("twod12", "chainRun")).getFlag("twod12", "chainRun").cur }; });
check("until an Attribute is picked the GM's Begin is off, and begins nothing (Lucas, v0.1.25)", wait.off && wait.words === "Begin" && wait.cur === -1, wait);
await T.tobin((K, X) => X.press("pick", null, 1)); await pause(200); await T.tobin((K, X) => X.press("pick", null, 0));
const picked = {}; for (const id of ["gm", "tobin", "kaela"]) picked[id] = await T[id](async (K, X) => { const on = () => X.chainEl().querySelectorAll('[data-chn="pick"]').filter(b => b.getAttribute("aria-pressed") === "true").map(X.words).join(); await X.until(() => K.messages.findLast(m => m.getFlag("twod12", "chainRun")).getFlag("twod12", "chainRun").pick === 0); await X.pause(60); return { on: on(), begin: X.words(X.chainEl().querySelector('[data-chn="begin"]')), n: X.chainEl().querySelectorAll('[data-chn="pick"]').length }; });
check("the player picks, and may change it: marked on their card and the GM's, whose Begin names it; no choice for another player", picked.tobin.on === "Appeal" && picked.gm.on === "Appeal" && picked.gm.begin === "Begin: Appeal" && picked.kaela.n === 0, picked);
await T.tobin((K, X) => { X.old = X.chainEl(); });
await T.gm((K, X) => { const e = X.chainEl(); X.old = e; const b = e.querySelectorAll('[data-chn="begin"]')[0]; X.beginWords = X.words(b); b.click(); b.click(); });
await T.tobin(async (K, X) => { await X.win("rolldlg"); }); await pause(250);
check("the button is Begin: Appeal", (await T.gm((K, X) => X.beginWords)) === "Begin: Appeal");
const twice = await openWindows(T);
check("Begin clicked twice opens one window", (twice.tobin ?? []).length === 1 && Object.keys(twice).length === 1, twice);
const c1 = await cardOn(T, "tobin");
check("Begin is gone from the card once begun, and with it the handles, arrows and crosses", !c1.btns.some(b => ["begin", "up", "down", "rm", "retarget"].includes(b)) && c1.rows[0].roll, c1.btns);
await T.tobin(async (K, X) => { for (const w of ["down", "rm", "pick"]) X.old.querySelectorAll(`[data-chn="${w}"]`)[0].click(); await X.pause(250); });   // the old card's buttons
await T.gm(async (K, X) => { for (const w of ["down", "rm", "begin"]) X.old.querySelectorAll(`[data-chn="${w}"]`)[0].click(); await X.pause(250); });
const after = await T.gm((K, X) => { const c = K.messages.findLast(m => m.getFlag("twod12", "chainRun")).getFlag("twod12", "chainRun"); return { order: c.order.map(i => c.rows.find(r => r.i === i).name), cur: c.cur }; });
check("the order can't change any more: even the old card's arrows and cross do nothing", after.order.join() === NAMES.join() && after.cur === 0, after);

const faces = [[7, 8], [5, 6], [9, 10]], seen = [], posts = [];
for (const [k, name] of NAMES.entries()) {
  const w = await rollThere(T, "tobin", [], { look: true });
  seen.push({ ...w, open: await openWindows(T), dc: await T.tobin((K, X) => X.windows().find(a => a.element.classList.contains("rolldlg"))?.rst?.noTargetDc) });
  const n = await T.gm(K => K.messages.length);
  await rollThere(T, "tobin", faces[k]);
  const c = await cardOn(T, "gm", `c => /\\bT\\d\\b/.test(c.rows[${k}].words)`); await pause(80);
  posts.push(await T.gm(async (K, X, n) => { const chains = () => K.messages.filter(m => m.getFlag("twod12", "chainRun")).length; await X.until(() => X.chain()?.last && chains() === 1 && K.messages.length > n, 4000); return { list: K.messages.slice(n - 1).map(m => X.words(X.el(m)).slice(0, 60)), chainLast: X.chain().last, chains: chains() }; }, n)); posts[k].row = c.rows[k].words;
}
check("one window at a time, on the player's screen only", seen.every(s => Object.keys(s.open).join() === "tobin" && s.open.tobin.length === 1), seen.map(s => s.open));
check("the windows say (link 1 of 3), (link 2 of 3), (link 3 of 3), in the card's order", seen.every((s, k) => s.title?.includes(NAMES[k]) && s.title.endsWith(`(link ${k + 1} of 3)`)), seen.map(s => s.title));
check("each window is against that creature's own Appeal DC", seen.every((s, k) => s.dc === dcs[k] && new RegExp(`Against ${NAMES[k]}: Appeal DC`).test(s.words)), { dcs, got: seen.map(s => s.dc) });
const bane = s => /▼1 Off Balance/.test(s.words ?? "") && /Rolls against them with Tumble: 1 Bane/.test(s.words);
check("the Orc Warrior's window has its 1 Bane, the others don't", bane(seen[0]) && seen.slice(1).every(x => !/Off Balance/.test(x.words)), seen.map(s => s.words));
const flags = await T.gm(K => K.messages.findLast(m => m.getFlag("twod12", "chainRun")).getFlag("twod12", "chainRun").rows.map(r => ({ tier: r.tier, total: r.total, dc: r.dc })));
const appeal = await T.gm((K, X) => X.actor("Tobin").system.attributes.appeal);
check("the Bane counts: 1 less on the roll against the Orc Warrior only", flags.map(f => f.total).join() === [15 + appeal - 1, 11 + appeal, 19 + appeal].join(), { flags, appeal });
check("each roll posts its card, then the chain's card stands under it, the only one", posts.every((p, k) => p.list.some(t => t.startsWith(`Appeal roll vs ${NAMES[k]}`)) && p.chainLast && p.chains === 1), posts);
check("the row has the roll's Tier and \"total vs DC\"", posts.every((p, k) => p.row.includes(`T${flags[k].tier} `) && p.row.endsWith(`${flags[k].total} vs DC ${dcs[k]}`)), posts.map(p => p.row));
const end = await cardOn(T, "tobin");
if (/goes to the last target/.test(end.rule)) note(`The card says "${end.rule}": Tumble's stop (Tier 1) isn't on the creatures' Tumble. bugs-F.md, 2: _bug-tumble-stop.mjs.`);
await T.stop();

// a second table: the GM presses Begin, with Tobin's player connected (each roll is asked of the player's client), and the Effect is the one "Set it up" makes
const U = await tumbleChain({ bane: "recipe" });
await U.tobin(async (K, X) => { X.press("pick", null, 0); }); await pause(250); await U.gm((K, X) => X.press("begin"));
const g1 = await rollThere(U, "tobin", [], { look: true }); await pause(250); const o1 = await openWindows(U);
await rollThere(U, "tobin", [7, 8]); const gc = await cardOn(U, "gm", "c => /\\bT\\d\\b/.test(c.rows[0].words)");
const g2 = await rollThere(U, "tobin", [], { look: true }); await pause(250); const o2 = await openWindows(U), onlyHis = o => Object.keys(o).join() === "tobin" && o.tobin.length === 1;
check("the GM presses Begin: the window opens on the player's screen only, and so does the next one", onlyHis(o1) && onlyHis(o2) && g1?.title.endsWith("(link 1 of 3)") && g2?.title.endsWith("(link 2 of 3)"), { o1, o2 });
check("the player's roll is on the GM's card", /\bT\d .*\d+ vs DC \d+$/.test(gc.rows[0].words), gc.rows[0].words);
check("the Effect that \"Set it up\" makes gives the Orc Warrior's window its 1 Bane, and not the next one", /▼1 Tumble Bane/.test(g1?.words ?? "") && !/Tumble Bane/.test(g2?.words ?? "Tumble Bane"), g1?.words);
note("That check is red for bugs-F.md, 4: the recipe (checkstage.mjs addTumbleBane) writes a key no rule reads. Until then make the Effect by hand, as the Setup says.");
needsEyes("The windows one after another on the player's real screen.");
await U.stop(); done();
