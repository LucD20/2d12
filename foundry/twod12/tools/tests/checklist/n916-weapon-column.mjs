// foundry/to-test.md, n916-weapon-column (v0.0.916): "A Boon of one weapon, under it". (Do / Expect: see foundry/to-test.md.)
// The real roll window's HTML and its own click handler (_d-window.mjs); a column is read by its place in each row of the HTML.
import { check, needsEyes, note, done, src } from "./_kit.mjs";
import { winKit, buttonsOf } from "./_d-window.mjs";
import { aim, actionOf, arm } from "./_kit-chain.mjs";
const K = await winKit();
const RD = await K.mod("rolldlg");
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"), av = K.actor("Aveline (level 1)"), ba = actionOf(tob, "Basic Attack");
K.stage([tob, 0, 0], [orc, 1, 0], [av, 2, 0]); K.combat(tob, orc, av); aim(tob, orc);
for (const w of tob.itemTypes.weapon) await w.update({ "system.wielded": w.name === "Dirk", "system.hand": "" });
const { weapon: buck } = await arm(K, tob, "Buckler", "off");

/** A row of the columns' block as its cells (the spans right under it, the label left out). */
const cells = (html, cls) => {
  const row = new RegExp(`<div class="rdd-r ${cls}[^"]*"[^>]*><b>[\\s\\S]*?</b>([\\s\\S]*?)</div>`).exec(html)?.[1] ?? "", out = [];
  let depth = 0, at = 0;
  for (const m of row.matchAll(/<(\/?)span\b[^>]*>/g)) { if (!m[1]) { if (!depth++) at = m.index + m[0].length; } else if (!--depth) out.push(row.slice(at, m.index)); }
  return out;
};
const read = w => {
  const h = K.winHtml(w), roll = K.ledger(w).find(g => g.id === "roll"), dist = [...(/<div class="rdd-r"><b>Distance<\/b>([\s\S]*?)<\/div>/.exec(h)?.[1] ?? "").matchAll(/<span>([^<]*)<\/span>/g)].map(m => m[1]);
  return { heads: cells(h, "rdd-h").map(K.text), dist, under: cells(h, "rdd-notes").map(c => buttonsOf(c)), rolls: cells(h, "rdd-roll").map(K.text), roll: roll.lines.filter(l => ["on", "less"].includes(l.state)).map(l => l.name), all: roll.lines.map(l => l.name) };
};
const words = l => l.map(b => b.words);
let v, struck, byHand;
let opened;
const r = await K.useWin(tob, ba, (w, n) => {
  if (n === 1) { opened = read(w); return K.press(w, buttonsOf(K.winHtml(w)).find(b => b.dataset.act === "thr" && b.dataset.t === "throw")); }   // v0.0.986: the Dirk's column, "Thrown"
  v = read(w);
  RD.addManual(w.st, "shared", "boon"); byHand = read(w); RD.stepManual(w.st, "shared", "boon");
  K.press(w, v.under[1].find(b => /Flanking/.test(b.words))); struck = read(w);
  K.press(w, K.rollButtons(w)[1]);
});
check("two columns: the Dirk (thrown, by its toggle) and the Buckler", v.heads.length === 2 && /^Dirk/.test(v.heads[0]) && /^Buckler/.test(v.heads[1]) && opened.dist[0] === "1" && /^thrown/.test(v.dist[0]) && v.dist[1] === "1", [v.heads, opened.dist, v.dist]);
check('"Flanking" sits under the Buckler, and only there', words(v.under[1]).includes("▲1 Flanking") && !words(v.under[0]).some(x => /Flanking/.test(x)), v.under.map(words));
check('"Doomed: You are Engaged" under the Dirk thrown, and only there', words(v.under[0]).includes("Doomed: You are Engaged") && !words(v.under[1]).some(x => /Engaged/.test(x)), v.under.map(words));
const banes = words(v.under[0]).reduce((n, x) => n + (Number(/^▼(\d+)/.exec(x)?.[1]) || 0), 0);
check('each "Your roll" counts only its own: the Buckler ▲1 ▼1 on 2d12; thrown Doomed (3d12), no Boon, the Banes under it', v.rolls[1] === "2d12 + 2 ▲1 ▼1" && v.rolls[0] === `3d12, lowest 2 + 2 ▲0 ▼${banes}`, v.rolls);
check('"The roll" lists none of the columns\' own', !v.all.some(n => /Flanking|Engaged/.test(n)) && !v.roll.length, v.all);
check('what counts for both (a Boon added by hand in "The roll") is in both columns\' "Your roll"', byHand.rolls[1].includes("▲2 ▼1") && byHand.rolls[0].includes(`▲1 ▼${banes}`), byHand.rolls);
const f = struck.under[1].find(b => /Flanking/.test(b.words));
check('a click on "Flanking" strikes it (its button is off, still there)', /class="rdd-bane rdd-boon off"/.test(f?.tag) && /aria-pressed="false"/.test(f.tag), struck.under.map(words));
check("an off button is struck through (source text)", /\.rdd-bane\.off \{[^}]*text-decoration: line-through/.test(src("styles/items-dialogs.css")));
check("and lowers that column alone", struck.rolls[1] === "2d12 + 2 ▲0 ▼1" && struck.rolls[0] === v.rolls[0], struck.rolls);
const row = r.msgs.find(m => m.flags.twod12?.cc)?.flags.twod12.cc.rows[0];
check("rolled: the card counts no Flanking (and no Boon)", r.windows.length === 2 && row?.boons === 0 && !row.sources.some(s => /Flanking/.test(s.name)), row);

let two; await K.useWin(tob, ba, w => { two = read(w); });
check("in hand again (a new window): the columns are Dirk and Buckler", !!buck && two.heads.join(" | ") === "Dirk main hand In hand Thrown | Buckler off hand", two.heads);
check('"Off hand (Light)" is under the Buckler, nothing under the Dirk', words(two.under[1]).join() === "▼1 Off hand (Light)" && !two.under[0].length, two.under.map(words));
check('Flanking is back in "The roll", counted in both', two.roll.includes("Flanking") && two.rolls[0].endsWith("▲1 ▼0") && two.rolls[1].endsWith("▲1 ▼1"), [two.roll, two.rolls]);
note(`Under the Dirk thrown there is one more: "${words(v.under[0]).filter(x => !/You are Engaged/.test(x)).join('", "')}" (the orc is Engaged with Aveline).`);
needsEyes("That each button stands right under its own weapon's column on the screen, and the struck Flanking's look.");
done();
