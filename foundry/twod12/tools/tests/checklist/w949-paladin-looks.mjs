// foundry/to-test.md, w949-paladin-looks (v0.0.949): "What code can't see: Lay On Hands' line, the Guard ledger".
// Do: When Durgan (level 1) uses Lay On Hands on an ally 5 or more squares away, press "Advance 4".  Expect: The straight-line bar opens, and he stops after 4 squares.
// Do: When damage meets Guard, click the "=" beside Undo.  Expect: The Guard line is easy to find in the report.
// The Action is used through its real roll window; the bar is chargepick.mjs's, its button pressed. The damage card is ccdamage.mjs's, applied by its own button.
import { mapTable, pageOf, check, needsEyes, note, done, until, pause, aim } from "./_x-c.mjs";
const K = await mapTable();
const durgan = K.actor("Durgan (level 1)"), sylwen = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior");
const d = K.place(durgan, 5, 5), s = K.place(sylwen, 12, 5); K.place(orc, 20, 20);
await K.startFight([durgan, sylwen, orc]); await K.openHud(durgan); aim(durgan, sylwen);
const way = [K.at(d)]; Hooks.on("updateToken", (doc, ch) => { if (doc === d && "x" in ch) way.push(K.at(d)); });
let setup = "", over = false;
const used = K.play(durgan, K.own(durgan, "Lay On Hands", "action"), { tier: 0, ap: 1, look: w => { setup = K.text(K.winHtml(w)).replace(/\s+/g, " "); } }).finally(() => { over = true; });
const bar = () => K.page.querySelector(".twod12-chargebar"); await until(bar);
const text = K.text(bar()?.innerHTML).replace(/\s+/g, " "), go = bar()?.querySelector(".lb-w-go");
check("7 squares away, his Speed 4: the Setup says Advance 4", /Setup You Advance 4 squares in a straight line toward the target/.test(setup), setup.slice(0, 500));
check("the straight-line bar opens, with its Advance 4 button", /Lay On Hands/.test(text) && /up to 4 sq/.test(text) && /in a straight line toward the target/.test(text) && go?.textContent === "Advance 4 sq" && !go.disabled && K.at(d) === "5,5", text);
check("while the bar is open nothing is given: his token can't walk off the line for free", !Number(K.flag(durgan, "freeMove")) && K.flag(durgan, "ap") === 4, ["ap", "freeMove"].map(k => K.flag(durgan, k)));
await K.co(durgan).update({ "flags.twod12.freeMove": 2 });   // free squares another card gave him (hand-made): they are not the Setup's to spend (the Action's AP, paid after it, end them as any movement's)
const free = [], co = K.co(durgan), up = co.update; co.update = function (d, ...a) { const v = d?.["flags.twod12.freeMove"]; if (v !== undefined) free.push(v); return up.call(this, d, ...a); };
await go.click(); await until(() => over); await pause(60);
check("pressed, he goes straight toward her and stops after 4 squares", K.at(d) === "9,5" && way.every(p => p.endsWith(",5")) && !bar(), way);
await used;
check("the Setup's squares are free (Lucas, v0.1.25): the Action's own 1 AP is all he pays, and the move leaves the 2 free squares he had", K.flag(durgan, "ap") === 3 && free.slice(0, 2).join() === "6,2" && !Number(K.flag(durgan, "moveLeft")), ["ap", "moveLeft"].map(k => K.flag(durgan, k)).concat(free));

// ---- damage that meets his Guard
const E = await K.mod("effects"), CC = await K.mod("ccdamage");
for (const e of [...durgan.effects]) await e.delete();
await E.grantGuardEffect(durgan, 4, { name: "Lay On Hands", originUuid: durgan.uuid });
await CC.postCcDamage({ actor: orc, title: "Basic Attack", groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", kind: "D", formula: "10", total: 10, dice: [] }], fx: [], riders: [] }], targets: [{ uuid: d.uuid, name: durgan.name, tier: 2, g: 0 }], rolls: [], originUuid: orc.uuid });
const msg = K.damageCards().at(-1).msg, was = durgan.system.vigorLeft; await K.apply(msg);
const row = pageOf(msg.content).querySelector(".cc-trow"), eq = row?.querySelector("[data-cc-more]"), panel = row?.querySelector(".cc-adjrow");
const lines = (panel?.querySelectorAll(".cc-lgl") ?? []).map(x => K.text(x.innerHTML).replace(/\s+/g, " "));
check('applied, the card has a "=" right before Undo, and a report that starts closed', eq?.getAttribute("aria-label") === "Damage breakdown" && eq.nextElementSibling?.dataset.twod12 === "ccUndo" && !!panel && !panel.classList.contains("open"), row?.outerHTML.slice(0, 500));
check("the report has a Guard line of its own, between the damage and what he takes", lines.join(" | ") === "Slash 10 10 | Guard \u22124 | Takes 6" && was - durgan.system.vigorLeft === 6, [lines, was - durgan.system.vigorLeft]);
// v0.1.25 (Lucas: "pintar o numero de azul, pra mostrar que \u00e9 guard"): that number alone is in the Guard blue, readable on the card, light and dark
{
  const { readFileSync } = await import("node:fs"), css = f => readFileSync(new URL(`../../../styles/${f}`, import.meta.url), "utf8"), tk = css("tokens.css"), all = k => [...tk.matchAll(new RegExp(`${k}: (#[0-9a-f]{6});`, "g"))].map(m => m[1]);
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0), ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const blue = all("--ui-guard-ink"), base = all("--ui-panel"), r = blue.map((b, i) => Math.round(ratio(b, base[i]) * 10) / 10), marked = (panel?.querySelectorAll(".cc-lgl.gd") ?? []).map(x => K.text(x.innerHTML).replace(/\s+/g, " "));
  check("the Guard line's number, and no other, is in the Guard blue: 4.5 to 1 or more on the card, dark and light", marked.join() === "Guard \u22124" && /\.cc-ledger \.cc-lgl\.gd > b \{ color: var\(--ui-guard-ink\); \}/.test(css("cards-chat.css")) && r.length === 2 && r.every(x => x >= 4.5), [marked, r]);
}
needsEyes("In Foundry: is the Guard line easy to find once the report opens.");
done();
