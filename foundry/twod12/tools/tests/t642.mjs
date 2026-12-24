// Run with: node tools/tests/run.mjs (or node tools/tests/t642.mjs)
// v0.0.956 (Lucas's notes): a token's picture at its size off the map (tokenpic.mjs), a right-click lowers or removes, the painted picture in a
// condition's sheet, an Overcast's "+N Surge" set in.
import fs from "node:fs";
import { kit } from "./checklist/_kit.mjs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const K = await kit(), T = await K.mod("tokenpic"), U = await K.mod("util"), FX = await K.mod("effects");
const doc = (scaleX, ring, extra = {}) => ({ texture: { src: "a/ragde.webp", scaleX, scaleY: scaleX }, ...(ring ? { ring: { enabled: true, subject: ring } } : {}), ...extra });
console.log("--- the picture and its scale");
console.log("no scale:", T.tokenPic(doc(1)), "| Scale 1.5:", T.tokenPic(doc(1.5)), "| mirrored:", T.tokenPic(doc(-1.5)), "| a Token on the map:", T.tokenPic({ document: doc(2) }), "| none:", JSON.stringify(T.tokenPic(null)));
console.log("a ring: the subject's scale and picture, not the token's Scale:", T.tokenPic(doc(3, { scale: 1.6, texture: "a/subject.webp" })), "| no subject picture:", T.tokenPic(doc(1, { scale: 2, texture: null })), "| no scale:", T.tokenPic(doc(1, { scale: 1, texture: "a/subject.webp" })), "| ring off:", T.tokenPic({ ...doc(1), ring: { enabled: false, subject: { scale: 2, texture: "x" } } }));
console.log("read back:", JSON.stringify([T.splitPic("a/ragde.webp#tk=1.5"), T.splitPic("a/ragde.webp"), T.splitPic("")]));
{ // a picture on the map: in the Standard fit mode the whole subject fills the square, in Grid the ring does
  globalThis.PIXI = { Sprite: { from: () => ({ position: { set() {} } }) } };
  const w = grid => { CONFIG.Token = { ring: { isGridFitMode: grid } }; return T.ghostSprite(doc(1, { scale: 1, texture: "a" }), { x: 0, y: 0, w: 100, h: 100 }).width; };
  globalThis.CONFIG ??= {};
  console.log("a ghost with a ring, Grid / Standard:", w(true), w(false));
}
console.log("held to 0.4 and 4:", T.picScale(doc(0.1)), T.picScale(doc(9)));
console.log("--- its HTML");
console.log("at 1, as before:", T.picHtml("a/r.webp", { cls: "av" }), T.picHtml("a/r.webp", { cls: "av", framed: true }));
console.log("framed:", T.picHtml("a/r.webp#tk=2", { framed: true }), "| smaller:", T.picHtml("a/r.webp#tk=0.8", { framed: true }));
console.log("its own frame:", T.picHtml("a/r.webp#tk=2", { cls: "av" }).replace(/data:[^"]+/, "BLANK"));
const css = src("styles/primitives.css");
console.log("the fade of the sheet is PIC_OUT:", css.includes(`calc(${T.PIC_OUT * 100}% / var(--tk, 1))`));
const left = fs.readdirSync(new URL("../../module/", import.meta.url)).filter(f => f !== "tokenpic.mjs" && /texture\??\.src/.test(src(`module/${f}`)));
console.log("modules that read a token's picture by themselves:", left.join(", ") || "none");
console.log("--- a right-click on an effect");
const mk = (id, name, flags = {}) => ({ id, name, flags: { twod12: flags }, getFlag: (s, k) => flags[k], statuses: new Set(), async update(u) { log.push(`${name} updated`); }, async delete() { log.push(`${name} deleted`); }, async setFlag(s, k, v) { flags[k] = v; } });
let log = [];
const list = [mk("p", "Prone"), mk("v", "Vulnerable 1", { value: 1 }), mk("w", "Vulnerable 2", { value: 2 })];
const actor = { uuid: "Actor.t642", type: "npc", isOwner: true, effects: { get: id => list.find(e => e.id === id), has: id => list.some(e => e.id === id) }, deleteEmbeddedDocuments: async (t, ids) => log.push(`deleted ${ids}`) };
for (const e of list) e.parent = actor;
for (const e of list) { log = []; await FX.lowerEffect(actor, e); console.log(`${e.name}:`, log.join(", ")); }
log = []; await FX.lowerEffect({ ...actor, isOwner: false }, list[0]); console.log("not the owner:", log.length ? log.join() : "nothing");
console.log("the same on the dock, the sheet and the HUD:", src("module/effects.mjs").includes("await lowerEffect(actor, actor?.effects.get"), src("module/actor-sheets.mjs").includes("lowerEffect(this.actor, this.actor.effects.get(row.dataset.effectId))"), src("module/hud.mjs").includes("m.lowerEffect(actor, fx)"));
class A { constructor() { this.effects = []; this.statuses = new Set(["prone"]); this.isOwner = true; } async toggleStatusEffect(id, o) { return `Foundry ${id} ${JSON.stringify(o)}`; } }
FX.wrapConditions(A.prototype, { find: async () => null });
console.log("the Token HUD's palette, on:", await new A().toggleStatusEffect("prone", { overlay: true, active: true }));
console.log("--- a condition's sheet");
console.log("painted:", U.condPic("systems/twod12/icons/conditions/token/hindered.svg"), "| the header:", src("templates/item-sheet.hbs").includes('<img src="{{headImg}}" data-edit="img"'), "| never saved over its own:", /_processFormData\(event, form, formData\) \{[\s\S]{0,300}delete data\.img/.test(src("module/item-sheet.mjs")));
console.log("--- the Overcast");
const AC = await K.mod("actioncard"), kaela = K.actor("Kaela (level 1)"), html = await AC.buildActionCard(K.own(kaela, "Blood Bloom", "action"), { actor: kaela });
console.log("each +N Surge set in, the School's stretches not:", [...html.matchAll(/<span class="(st-ov[^"]*)">(.{0,8})/g)].map(m => `${m[1]}: ${m[2].replace(/<[^>]*>?/g, "")}`).join(" | "), /\.st-ov\.more \{\s*display: block;\s*margin-left/.test(src("styles/items-dialogs.css")));
