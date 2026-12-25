// foundry/tested-by-code.md, n987-pick-windows (v0.0.987): "Choosing one: a creature in the HUD, anything else in one compact window".
import fs from "node:fs";
import { check, needsEyes, done, src, ROOT } from "./_kit.mjs";
import { winKit } from "./_d-window.mjs";
import { aim, actionOf } from "./_kit-chain.mjs";
const K = await winKit(), PW = await K.mod("pickwindow"), PB = await K.mod("pickbar"), MA = await K.mod("mastery");

// the windows: every call through the tests' door, its HTML as drawn
const seen = []; let answer = () => null;
globalThis.__twod12Pick = o => { seen.push({ title: o.title, tone: o.tone, width: o.width, html: PW.pickWindowHtml(o.model()) }); return answer(o); };
await PW.pickOne({ title: "Reload: Sylwen", text: "Which <weapon>?", options: [{ k: "0", l: "Hand Crossbow", sub: "Main hand" }, { k: "1", l: "Drop", tag: "0 AP" }] });
const one = seen.pop();
check("a list: no second header, the question escaped, a row a choice with its second line and its cost, Cancel alone", !/cw-head|<h1/.test(one.html) && !one.html.includes("Reload") && one.html.includes("Which &lt;weapon&gt;?") && (one.html.match(/class="pa-opt"/g) ?? []).length === 2 && /pa-s">Main hand/.test(one.html) && /pw-otag ap">0 AP/.test(one.html) && !one.html.includes("data-confirm") && /data-cancel>Cancel/.test(one.html), one.html);
await PW.pickConfirm({ title: "Smite: not enough AP", tone: "warn", text: "<b>Durgan</b> has 1 AP.", confirm: "Use it anyway" });
const two = seen.pop();
check("a confirmation: what goes ahead at the left, Cancel at the right end", two.html.indexOf("data-confirm") > 0 && two.html.indexOf("data-confirm") < two.html.indexOf("data-cancel") && !/cw-head/.test(two.html) && two.width === 320, two);
await PW.pickOne(MA.gainQuestion("Ragde", [["dirk", "Dirk"], ["path-fire", "Fire"], ["school-evocation", "Evocation"], ["path-earth", "Earth"], ["path-water", "Water"]].map(([key, name]) => ({ key, name }))));
const six = seen.pop();
check("Mastery: two columns, each thing with its kind", /pa-list c2/.test(six.html) && /Dirk<\/span><span class="pa-s">Weapon/.test(six.html) && /Fire<\/span><span class="pa-s">Path/.test(six.html) && /Evocation<\/span><span class="pa-s">School/.test(six.html), six.html);

// the real "not your turn"
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"), dur = K.actor("Durgan (level 1)"), ogre = K.actor("Ogre Chieftain");
const fight = K.combat(orc, tob, dur, ogre); K.stage([tob, 0, 0], [orc, 1, 0], [dur, 0, 1], [ogre, 1, 1]); aim(tob, orc);
const { useAction } = await K.mod("actions");
await useAction(tob, actionOf(tob, "Basic Attack"), {});
const turn = seen.find(x => /not your turn$/.test(x.title));
check("used out of turn: the bar names the Action, the button is red", turn?.title === "Basic Attack: not your turn" && turn.tone === "warn", seen.map(x => x.title));

// a creature: no window, the HUD's bar
seen.length = 0;
const held = [tob, dur].map(a => { const t = a.getActiveTokens()[0]; return { uuid: t.document.uuid, actorUuid: a.uuid, name: t.name, action: "Great Sweep", user: ogre.getActiveTokens()[0].document.uuid }; });
const rows = hidden => {   // the bar's HTML for the GM, or for a player who sees no names
  const was = game.user.isGM, ds = held.map(t => fromUuidSync(t.uuid)); game.user.isGM = !hidden;
  const at = u => { const d = fromUuidSync(u); return d && new Proxy(d, { get: (o, k) => (k === "displayName" ? 0 : k === "isOwner" ? false : Reflect.get(o, k)) }); };
  try { return PB.pickBarHtml(PB.withPictures({ text: "<b>Heckle</b>: which?", options: PB.targetRows(held, at) })); } finally { game.user.isGM = was; }
};
const shown = rows(false), masked = rows(true);
check("the rows: pictures with names; a name the player may not see stays out", /Durgan/.test(shown) && !/Durgan|Tobin/.test(masked) && (masked.match(/<img/g) ?? []).length === 2, masked);
const page = globalThis.document; globalThis.document = undefined;   // no page: the bar answers with its first row
const got = await PB.pickTarget(held, { name: "Heckle", text: "Great Sweep is Doomed against which target?" });
globalThis.document = page;
check("pickTarget gives back the creature, and opens no window", got?.actorUuid === tob.uuid && seen.length === 0, got);

// no caller asks for a creature in a window
const files = fs.readdirSync(`${ROOT}/module`).filter(f => f.endsWith(".mjs"));
check("no pickOne asks \"Against which\"", !files.some(f => /pickOne\([^\n]*[Aa]gainst which/.test(src(`module/${f}`))));
const call = f => src(`module/${f}`).includes("pickTarget(");
check("Heckle's question and an Effect aimed at one target ask in the HUD", call("inline.mjs") && call("automation.mjs"));
delete globalThis.__twod12Pick;
needsEyes("The numbers on the tokens and the click on a token.");
done();
