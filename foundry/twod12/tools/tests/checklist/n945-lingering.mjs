// foundry/to-test.md, n945-lingering (v0.0.945): "Bleed is Lingering". (Do / Expect: see foundry/to-test.md.)
// A card's button goes to the token selected (inline.mjs handTargetTokens), so Kaela is selected before it.
// On the whole system started (_x-d.mjs): the Token HUD's palette clicked, the Lingering window's Apply, the sheet drawn, End Turn, a card's own button.
import fs from "node:fs";
import { bench, check, stale, needsEyes, done, ROOT } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
await T.fight([orc, 5, 2], [kaela, 2, 2]); T.aim(orc);
const isPic = p => { const f = `${ROOT}/${String(p ?? "").replace(/^systems\/twod12\//, "")}`; return /\/lingering\.svg$/.test(p ?? "") && fs.existsSync(f) && fs.readFileSync(f, "utf8").includes("<svg"); };
/** The Lingering on this creature, as its token and its sheet have it: the name, the token's picture, the sheet's name and picture. */
const shown = async a => { const e = a.effects.find(x => x.statuses.has("lingering")), s = await T.sheet(a, "effects"), row = s.el.querySelector(`.ps-erow[data-effect-id="${e?.id}"]`), got = { name: e?.name ?? "", token: e?.img ?? "", sheet: row?.querySelector("b a")?.textContent ?? "", pic: row?.querySelector(".ps-eic img")?.src ?? "" }; await a.sheet.close(); return got; };

const pal = await T.palette(orc), row = pal.querySelector('[data-status-row="lingering"]');
check('the palette has Lingering, with its picture, and nothing called Bleed', row?.querySelector(".twod12-sname")?.textContent === "Lingering" && isPic(row.querySelector("img")?.src) && !/bleed/i.test(pal.innerHTML), row?.outerHTML);
await T.press(row, undefined, 200); await T.press(T.button("Apply", T.windows().find(w => /^Lingering/.test(w.title))?.element), undefined, 250);
const a = await shown(orc);
check("the orc's token has Lingering, with the drop's picture", /^Lingering\b/.test(a.name) && isPic(a.token) && !/bleed/i.test(a.name + a.token), a);
check("its sheet has the same name and the picture", /^Lingering\b/.test(a.sheet) && isPic(a.pic), a);

const n0 = K.messages.length; await T.end(); const cards = []; for (const m of K.messages.slice(n0)) cards.push(await T.card(m));
const dealt = orc.system.damage.bodyLethal;
check("the orc's turn ends: Lingering deals its damage, on its card", dealt === 1 && cards.some(c => /^Lingering \[V\] 1 .*Orc Warrior/.test(c)), { dealt, cards });
stale("Its Save doesn't come at the end of the turn: since v0.0.414 it is the Shake Off Action's (the card says so).");
await T.end(); T.aim(orc, orc); let save = ""; T.dice(11, 10); await T.use(orc, "Shake Off", async w => { save = K.text(w.element.innerHTML); await T.roll(w); }); T.dice(1); await T.pause(200);
check("its Save is Shake Off's, by the better of the two Attributes, and a Tier 3 ends it", /Shake Off: Body Save/.test(save) && /Tier 3 Lingering ends immediately/.test(save) && !orc.statuses.has("lingering"), { save: save.slice(0, 200), left: T.names(orc) });

T.aim(orc, kaela); const r = await T.use(orc, "Barbed Javelin", w => T.roll(w, 3), {}, async q => T.press("[data-confirm], .pa-opt", q.element)), msg = r.msgs.find(m => /data-twod12-inline="Condition"[^>]*lingering/.test(m.content)) ?? null;
const chip = [...((msg ? await T.post(msg) : null)?.querySelectorAll('[data-twod12-inline="Condition"]') ?? [])].find(x => /lingering/.test(x.dataset.cfg)) ?? null;
T.aim(kaela); await T.press(chip, undefined, 300); const b = await shown(kaela);
check("a card's button (the Barbed Javelin's) says Lingering, and gives the same name and picture", K.text(chip?.innerHTML).startsWith("Lingering") && /^Lingering\b/.test(b.name) && b.token === a.token && /^Lingering\b/.test(b.sheet) && b.pic === a.pic, { chip: chip?.outerHTML?.slice(0, 200), a, b });
needsEyes("The three pictures drawn on the screen.");
done(); process.exit();
