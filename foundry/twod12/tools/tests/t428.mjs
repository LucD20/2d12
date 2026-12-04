// Run with: node tools/tests/run.mjs (or node tools/tests/t428.mjs)
// v0.0.654 (Lucas, checklist on v0.0.653): a ledger line that can be switched is one click target, its text included (RD.lineTarget), with no
// "· off" word and its whole text struck when off; Shake Off (an Action whose one Version runs a roll of its own on use) opens that roll at once,
// and the roll's result is written on the Shake Off card (the noroll model's results), not posted as a second message.
globalThis.foundry ??= { utils: {} };
const ROOTURL = new URL("../../", import.meta.url).href;
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- the line");
const off = RD.lineHtml({ id: "fx:dau", state: "off", amount: "▼1", cls: "down", name: "Daunted", where: "on you", text: "Their Rolls: 1 Bane." });
const na = RD.lineHtml({ id: "fx:x", state: "na", amount: "▼1", cls: "down", name: "Frightened", text: "Doesn't apply." });
console.log("off line live:", /class="rd-line off live"/.test(off), "| says off:", /· off/.test(off), "| n/a line live:", /rd-line na live/.test(na));
// a fake DOM: closest over a chain of nodes
const node = (cls, parent = null, extra = {}) => ({ cls, parent, ...extra, classList: { contains: c => cls.split(" ").includes(c) },
  closest(sel) { for (let n = this; n; n = n.parent) if (sel.split(",").some(s => s.trim().split(/(?=\.)/).every(p => p === "button" ? n.tag === "button" : n.cls.split(" ").includes(p.replace(/^\./, ""))))) return n; return null; } });
const mk = live => { const line = node(`rd-line on${live ? " live" : ""}`); const btn = node("rd-ltog", line, { tag: "button" }); line.querySelector = () => btn;
  const l2 = node("rd-l2 cut", line, { dataset: { more: "fx:dau" } }), txt = node("rd-l2in", l2), more = node("rd-more", l2); return { line, btn, txt, more }; };
const L = mk(true), N = mk(false), say = r => (r?.btn ? "switch" : r?.more ? `more ${r.more}` : "nothing");
console.log("live, its text:", say(RD.lineTarget(L.txt)), "| its more:", say(RD.lineTarget(L.more)), "| its button:", say(RD.lineTarget(L.btn)), "| the line:", say(RD.lineTarget(L.line)));
console.log("not live, its text:", say(RD.lineTarget(N.txt)), "| outside a line:", say(RD.lineTarget(node("rd-body"))));
const css = src("styles/items-dialogs.css");
console.log("CSS: whole line hover:", /\.rd-line\.live:hover/.test(css), "| off strikes source and text:", /\.rd-line\.off \.rd-lsrc,\s*\n[^\n]*\.rd-line\.off \.rd-l2in/.test(css), "| less word when open:", /\.rd-l2\.open \.rd-more/.test(css));
for (const f of ["module/rollwindow.mjs", "module/checkwindow.mjs"]) console.log(f, "reads lineTarget:", /RD\.lineTarget\(ev\.target\)/.test(src(f)) && /lt\?\.btn \?\?/.test(src(f)));

console.log("--- Shake Off");
const CC = await import(ROOTURL + "module/chatcards.mjs");
const base = { v: 1, kind: "noroll", name: "Shake Off", cost: "1 AP", tline: { targets: "You", names: [] }, effectHtml: "x", steps: [] };
const h0 = CC.nonRollCardHtml(base), h1 = CC.nonRollCardHtml({ ...base, results: [{ tier: 2, lead: "Durgan: Body Save <b>14</b> vs. DC 13", text: "Lingering 2 takes half its damage at the end of the current turn, then it ends." }] });
console.log("no result block before:", !/cc-sres/.test(h0), "| after:", (h1.match(/<div class="cc-sres">.*?<\/span><\/div><\/div>/) ?? [""])[0]);
const A = src("module/actions.mjs"), I = src("module/inline.mjs");
console.log("one onuse Version is used at once:", /versions\.length === 1 && rollsOnUse\(versions\[0\]\)\) opts = \{ \.\.\.opts, quickAp: versions\[0\]\.ap \}/.test(A));
console.log("Shake Off's data has onuse:", /@ShakeOff\[save\|onuse\]/.test(src("module/basic-data.mjs")));
console.log("written on the card (model results, rolls added), the old card only when it can't:", /m\.results = \[\.\.\.\(m\.results \?\? \[\]\), row\]/.test(I) && /if \(!\(await writeOnCard\(ctx\.message, \{ tier: chk\.tier, \.\.\.parts, lead: parts\.lead\.replace/.test(I), "| no roll mode then:", /noRollMode: onCard/.test(I));
