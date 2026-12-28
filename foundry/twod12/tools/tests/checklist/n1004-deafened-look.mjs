// foundry/to-test.md, n1004-deafened-look (v0.1.4): "Deafened's ear, and its Bane in the roll window".
// Do: Give Kaela (level 1) Deafened from the condition window.
// Expect: A crossed-out ear on her token and her sheet, easy to tell from Blinded's eye.
// Do: Use Fire Bolt.
// Expect: Deafened's 1 Bane has its own line; a Basic Attack has none.
// On the whole system started (_x-d.mjs): the Token HUD's palette clicked, the sheet drawn from its template, the real roll windows opened. What the
// pictures look like is a file's drawing: the checks say which file is used, that it is there, and that it isn't Blinded's.
import fs from "node:fs";
import { bench, check, needsEyes, done, ROOT } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
await T.fight([kaela, 2, 2], [orc, 5, 2]); T.aim(kaela, orc);
const open = async name => { let got = null; await T.use(kaela, name, async w => { await T.unfold(w); got = { line: T.line(w, "Deafened"), sum: K.text(w.element.querySelector(".rd-sum")?.innerHTML), n: [...w.element.querySelectorAll(".rd-lname")].filter(x => /Deafened/.test(x.textContent)).length }; await w.close(); }); return got ?? {}; };
const file = p => { const f = `${ROOT}/${String(p).replace(/^systems\/twod12\//, "")}`; return fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f, "utf8") : ""; };
const was = await open("Fire Bolt");

const give = async id => { await T.press(`[data-status-row="${id}"]`, await T.palette(kaela), 200); const e = kaela.effects.find(x => x.statuses.has(id)), { el } = await T.sheet(kaela, "effects"); return { token: e?.img ?? "", sheet: el.querySelector(`.ps-erow[data-effect-id="${e?.id}"] .ps-eic img`)?.src ?? "" }; };
const ear = await give("deafened"), eye = await give("blinded");
await kaela.deleteEmbeddedDocuments("ActiveEffect", kaela.effects.filter(e => e.statuses.has("blinded")).map(e => e.id));
check("Deafened, given in the condition window, puts its own picture on her token (the Effect's picture, a file that is there)", /\/deafened\.svg$/.test(ear.token) && file(ear.token).includes("<svg"), ear);
check("and on her sheet", /\/deafened\.svg$/.test(ear.sheet) && file(ear.sheet).includes("<svg"), ear);
check("neither picture is Blinded's", /\/blinded\.svg$/.test(eye.token) && file(eye.token) !== file(ear.token) && file(eye.sheet) !== file(ear.sheet), { ear, eye });

const bolt = await open("Fire Bolt"), basic = await open("Basic Attack");
check("Fire Bolt's window: Deafened has one line of its own, 1 Bane, and it counts", bolt.n === 1 && bolt.line?.on && bolt.line.amount === "▼1" && bolt.sum.includes("Deafened") && !was.line, { was, bolt });
check("Basic Attack's window has none", !!basic.sum && !basic.line?.on && !basic.sum.includes("Deafened"), basic);
needsEyes("The crossed-out ear on the token and on the sheet, easy to tell from Blinded's eye.");
done(); process.exit();
