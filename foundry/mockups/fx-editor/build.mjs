// Builds index.html and screen-1.png … screen-7.png (and screen-1-light.png): stage 6 of the Effect redesign, the rule editor as "the listing"
// (fx-picker/decisions.md, answers 1 to 10; fx-redesign/final-spec.md 2.10 and decision 12). A mockup: nothing in foundry/twod12 is changed.
// Run: NODE_PATH=$(npm root -g) node build.mjs (needs Playwright). The rules drawn are the stored ones (packs/_source, read here).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.resolve(HERE, "../../twod12") + "/";
const sysJson = JSON.parse(fs.readFileSync(SYS + "system.json"));
const src = f => JSON.parse(fs.readFileSync(SYS + "packs/_source/" + f)).system;
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* the stored data the screens are drawn from (a change in the packs shows here as a failed check, not as a silent drift) */
const FB = src("features/fireblood.feature.json"), SD = src("features/steady-draw.feature.json"), TA = src("effects/take-aim.effect.json"),
  BG = src("effects/burning-ground.effect.json"), HD = src("effects/heckle-doomed.effect.json"), HK = src("actions/heckle.action.json");
const same = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error("the stored data changed: " + what); };
same(FB.rules[1].when, ["action:trait:fire", "action:trait:spell", { atLeast: ["action:paid", 2] }, { not: "action:with-release" }], "Fireblood r2");
same(TA.rules.map(r => r.when), [["action:trait:ranged", "action:trait:strike"], ["action:trait:ranged", "action:trait:strike"]], "Take Aim");
same(BG.zone.inside[1].when, [{ equals: ["cause:ap", 3] }], "Burning Ground");
same(HD.ends.theyRoll.when, ["action:targets:aim"], "Heckle (Doomed)");
same(SD.rules[0].when, ["action:name:basic-attack"], "Steady Draw");
const FBUUID = FB.rules[1].effect.uuid;

/* ---------- pieces ---------- */
const ICON = {
  ok: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4 4.8 9.2 10 3.2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  no: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  un: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6h7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  bin: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 3.5h8M4.5 3.5V2h3v1.5M3 3.5l.6 7h4.8l.6-7M5 5.5v3.5M7 5.5v3.5" fill="none" stroke="currentColor" stroke-width="1"/></svg>`
};
const MARKW = { ok: "holds", no: "fails", un: "unknown" };
/** One line of the listing. kw: its first word; words: the term in words (html); hint: the stored name (always shown); o: cls, mark, read, sub (an alternative under an `or`). */
const ln = (kw, words, hint, o = {}) => `<div class="ln ${o.cls ?? ""}${o.sub ? " sub" : ""}${kw === "unless" ? " neg" : ""}">${o.mark !== undefined ? `<span class="mk ${o.mark}">${o.mark ? ICON[o.mark] + `<i>${MARKW[o.mark]}</i>` : ""}</span>` : ""}<span class="kw">${kw}</span><span class="wd">${words}</span>${o.read !== undefined ? `<span class="rd">${o.read}</span>` : ""}<span class="hint">${hint ?? ""}</span></div>`;
const btn = (label, cls = "") => `<button type="button" class="b ${cls}">${label}</button>`;
const seg = (opts, on) => `<span class="seg">${opts.map(o => `<button type="button" class="${o === on ? "on" : ""}">${o}</button>`).join("")}</span>`;
const step = v => `<span class="step"><button type="button">−</button><span>${v}</span><button type="button">+</button></span>`;
/** The box a clicked line opens under itself. */
const opened = body => `<div class="open">${body}</div>`;
const foot = (o = {}) => `<div class="rfoot">${btn("+ Add", o.add ? "on" : "")}<span class="sp"></span>${btn("Try it", o.tryit ? "on" : "")}${btn("{ }", (o.code ? "on " : "") + "mono")}${btn(ICON.bin + " Delete", "quiet")}</div>`;
const rule = (sentence, o = {}) => `<div class="rule${o.open ? " is-open" : ""}"><div class="rs"><span class="car">${o.open ? "▾" : "▸"}</span><p>${sentence}</p></div>${o.open ? `<div class="rb"><div class="rh"><span>${o.type}</span><span class="hint">${o.typeHint}</span></div>${o.body}</div>` : ""}</div>`;
const win = (title, kind, body, o = {}) => `<div class="win" style="width:${o.w ?? 640}px"><header><b>${title}</b><span>${kind}</span><i>×</i></header><div class="wc">${o.tip ? `<p class="tip">${o.tip}</p>` : ""}${body}</div></div>`;
const sec = (h, body, note = "") => `<section class="sec"><h3>${h}${note ? `<small>${note}</small>` : ""}</h3>${body}</section>`;
const fig = (cap, body) => `<figure><figcaption>${cap}</figcaption>${body}</figure>`;
const screen = (n, title, what, body, notes = [], cls = "") => `<section class="screen ${cls}" data-shot="${n}"><h2><span>${n}</span>${title}</h2><p class="what">${what}</p><div class="figs">${body}</div>${notes.length ? `<ul class="notes">${notes.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}</section>`;
const v = s => `<b>${s}</b>`;

/* ---------- Fireblood (the Feature, two atMoment rules) ---------- */
const FB_TIP = "You start an encounter with 1 <b>Fireblood stack</b>. Once a turn, when you use a [Fire, Spell] Action that costs 2 AP or more, you gain 1 Fireblood stack after it resolves, unless Stoke released stacks into it. You hold at most 3.";
const FB_S1 = "At the start of each encounter: it gains Fireblood.";
const FB_S2 = "After they use a [Fire, Spell] Action that costs 2 AP or more, unless a release went into it: they gain Fireblood (raised by 1, at most 3), once a turn.";
const fbLines = (o = {}) => [
  ln("on", "after they use an Action", "moment: afterAction", { mark: o.m?.[0] }),
  ln("if", `the Action has the trait ${v("Fire")}`, "action:trait:fire", { mark: o.m?.[1], read: o.r?.[1] }),
  ln("if", `the Action has the trait ${v("Spell")}`, "action:trait:spell", { mark: o.m?.[2], read: o.r?.[2] }),
  ln("if", `the AP it cost is ${v("2 or more")}`, "atLeast: [action:paid, 2]", { mark: o.m?.[3], read: o.r?.[3], cls: o.sel === 3 ? "sel" : "" }) + (o.sel === 3 ? o.selBox : ""),
  ln("unless", "a release went into it", "not: action:with-release", { mark: o.m?.[4], read: o.r?.[4] }),
  ln("does", `gives ${v("Fireblood")}`, "does: givesEffect", { mark: o.m ? "" : undefined, read: o.r ? "" : undefined }),
  ln("value", `rises by ${v("1")}, ${v("3")} at most`, "effectValue: raiseBy 1, max 3", { mark: o.m ? "" : undefined, read: o.r?.[6] }),
  ln("limit", `once per ${v("turn")}`, "oncePer: turn", { mark: o.m?.[7], read: o.r?.[7] })
].join("");
const fbRule2 = (o = {}) => rule(FB_S2, { open: true, type: "Rule 2 · At a moment", typeHint: "ruleType: atMoment", body: `<div class="lst${o.m ? " tried" : ""}">${o.strip ?? ""}${fbLines(o)}</div>${o.verdict ?? ""}${o.footer ?? foot(o)}` });
const fbWin = (rules, o = {}) => win("Fireblood", "Feature · Sorcerer", sec("What it does", rules + (o.noNew ? "" : `<div class="newr">${btn("+ New rule")}</div>`)), { tip: o.tip === false ? "" : FB_TIP, w: o.w });

const s1closed = fbWin(rule(FB_S1) + rule(FB_S2));
const s1open = fbWin(rule(FB_S1) + fbRule2());
const s1click = fbWin(rule(FB_S1) + fbRule2({ sel: 3, selBox: opened(`<div class="orow"><span class="ol">The AP it cost is</span>${step(2)}${seg(["or more", "or less", "exactly"], "or more")}</div><div class="orow acts">${btn("or…")}${btn("make it “unless”")}${btn("remove")}<span class="hint">a click on the line opened this; Esc closes it</span></div>`) }), { tip: false });
const altLines = `<div class="lst alt">${[
  ln("On", "after they use an Action", "moment: afterAction"),
  ln("Which Action", `has the trait ${v("Fire")}`, "action:trait:fire"),
  ln("", `has the trait ${v("Spell")}`, "action:trait:spell"),
  ln("", `the AP it cost is ${v("2 or more")}`, "atLeast: [action:paid, 2]"),
  ln("", "unless a release went into it", "not: action:with-release", { cls: "neg" }),
  ln("Does", `gives ${v("Fireblood")}`, "does: givesEffect"),
  ln("Its value", `rises by ${v("1")}, ${v("3")} at most`, "effectValue: raiseBy 1, max 3"),
  ln("Once per", v("turn"), "oncePer: turn")].join("")}</div>`;
const s1alt = win("Fireblood", "Feature · Sorcerer", sec("What it does", rule(FB_S2, { open: true, type: "Rule 2 · At a moment", typeHint: "ruleType: atMoment", body: altLines + foot() })), {});

/* ---------- the code view ---------- */
const code = (lines, o = {}) => `<div class="code">${lines.map((l, i) => { const [t, c, extra] = Array.isArray(l) ? l : [l, "", ""]; return `<div class="cl ${c}"><i>${i + 1}</i><span>${t}</span>${extra ?? ""}</div>`; }).join("")}</div>`;
const q = s => `"${s}"`;
const fbCode = [
  "{",
  `  "ruleType": "atMoment",`,
  `  "moment": "afterAction",`,
  `  "when": [`,
  `    "action:trait:fire",`,
  `    "action:trait:spell",`,
  `    { "atLeast": ["action:paid", 2] },`,
  `    { "not": "action:with-release" }`,
  `  ],`,
  `  "does": "givesEffect",`,
  `  "effect": { "uuid": ${q(FBUUID)}, "name": "Fireblood" },`,
  `  "effectValue": { "how": "raiseBy", "amount": 1, "max": 3 },`,
  `  "oncePer": "turn"`,
  "}"
].map(esc);
const cfoot = (msg, save, cls = "") => `<div class="rfoot"><span class="cmsg ${cls}">${msg}</span><span class="sp"></span>${btn("Listing")}${btn("{ }", "on mono")}${btn("Revert", save === null ? "off" : "")}${btn("Save", save ? "prim" : "off")}</div>`;
const codeRule = (sentence, body, o = {}) => rule(sentence + (o.stored ? `<span class="stored"> · as stored</span>` : ""), { open: true, type: "Rule 2 · At a moment", typeHint: "the rule as it is stored", body });
const s2a = win("Fireblood", "Feature · Sorcerer", sec("What it does", rule(FB_S1) + codeRule(FB_S2, code(fbCode) + cfoot("No changes. The same lines as the listing, in its order.", null))), { w: 850 });
const pop = `<div class="pop"><div class="ph">after <code>action:</code> · what this rule can read · ↑ ↓ to move, Tab to take</div>${[
  ["action:trait:…", "the Action has a trait", "", 1], ["action:name:…", "the Action is a named Action", ""], ["action:ap", "its printed AP is…", "a number"],
  ["action:frequency:…", "the Action has a Frequency", ""], ["action:reaction", "the Action is a Reaction", ""]
].map(([f, w, n, on]) => `<div class="pr${on ? " on" : ""}${n.startsWith("set") ? " dim" : ""}"><code>${f}</code><span>${w}</span><em>${n}</em></div>`).join("")}</div>`;
const fbCode2 = [
  "{",
  `  "ruleType": "atMoment",`,
  `  "moment": "afterAction",`,
  `  "when": [`,
  `    "action:trait:fire",`,
  `    "action:trait:spell",`,
  `    { "atLeast": ["action:paid", 2] },`,
  [`    { "not": <u class="wv">"action:name:cinder-blast"</u> },`, "warn"],
  [`    "action:<b class="cur"></b>`, "typing", pop],
  `    { "not": "action:with-release" }`,
  `  ],`,
  `  "does": "givesEffect",`,
  `  "effect": { "uuid": ${q(FBUUID)}, "name": "Fireblood" },`,
  `  "effectValue": { "how": "raiseBy", "amount": 1, "max": 3 },`,
  `  "oncePer": "turn"`,
  "}"
].map(l => Array.isArray(l) ? l : l.replace(/&/g, "&amp;"));
const msgs = `<ul class="msgs"><li class="warn"><b>Warning · line 8</b><span><code>action:name:cinder-blast</code>: no Action in the compendiums, the world or an actor answers to “cinder-blast”. It saves as written and matches nothing until one does.</span></li><li class="err"><b>Line 9</b><span>not finished: a fact needs a property after <code>action:</code>. Save is off until the text reads as a rule.</span></li></ul>`;
const s2b = win("Fireblood", "Feature · Sorcerer", sec("What it does", codeRule(FB_S2, code(fbCode2) + msgs + cfoot("Changed, not saved. The rule keeps what it had.", false), { stored: true })), { w: 850, tip: "" });

/* ---------- Heckle: the Reaction's Trigger (stage 7's draft, final-spec 4.5) and the Effect it gives ---------- */
const HK_S = "An enemy within 5 squares that can hear them would use a Round or Encounter Action that isn't a Reaction.";
const hkLines = (o = {}) => [
  ln("on", "a creature would use an Action", "event: wouldUse", { mark: o.m?.[0], read: o.r?.[0] }),
  ln("if", `the creature is ${v("an enemy")}`, "user:enemy", { mark: o.m?.[1], read: o.r?.[1] }),
  ln("if", `the Action is ${v("a Round Action")}`, "or: action:frequency:round", { mark: o.m?.[2], read: o.r?.[2], cls: "grp" + (o.sel === 2 ? " sel" : "") }),
  ln("or", v("an Encounter Action"), "action:frequency:encounter", { mark: o.m?.[3], read: o.r?.[3], sub: true, cls: o.sel === 2 ? "sel" : "" }) + (o.sel === 2 ? o.selBox : ""),
  ln("unless", "the Action is a Reaction", "not: action:reaction", { mark: o.m?.[4], read: o.r?.[4] }),
  ln("if", "the creature can hear them", "user:hears:self", { mark: o.m?.[5], read: o.r?.[5], cls: o.hand?.[5] ? "hand" : "" }),
  ln("if", `the creature is within ${v("5")} squares`, "atMost: [user:distance, 5]", { mark: o.m?.[6], read: o.r?.[6], cls: o.hand?.[6] ? "hand" : "" })
].join("");
const hkWin = (o = {}) => win("Heckle", "Action · Scoundrel Hallmark Reaction", sec("Trigger", `<div class="rule is-open solo"><div class="rs"><p>${HK_S}</p></div><div class="rb"><div class="rh"><span>Interrupt · Reaction</span><span class="hint">trigger { event, when }</span></div><div class="lst${o.m ? " tried" : ""}">${o.strip ?? ""}${hkLines(o)}</div>${o.verdict ?? ""}${o.footer ?? foot(o)}</div></div>`, o.m ? "" : "stage 7's draft"), { w: o.w, tip: o.tip });
const s3a = hkWin({ sel: 2, selBox: opened(`<div class="orow"><span class="ol">A Round Action <i>or</i> an Encounter Action</span></div><div class="orow acts">${btn("or…")}${btn("make it “unless”")}${btn("remove the group")}<span class="hint">or: [ …:round, …:encounter ]</span></div>`), tip: `<b>Trigger</b> ${esc(HK.trigger)}` });
const HD_S = "Their Rolls against the creature it is aimed at are Doomed.";
const s3b = win("Heckle (Doomed)", "Effect · on a creature", sec("What it does", rule(HD_S, { open: true, type: "Rule 1 · On their Rolls", typeHint: "ruleType: rolls", body: `<div class="lst">${[
  ln("on", "the Rolls they make", "whoseRolls: theirs"),
  ln("if", "the target is the creature it is aimed at", "target:is:aim"),
  ln("does", v("Doomed"), "boonsAndBanes: doomed")].join("")}</div>${foot()}` })) + sec("Ends", `<div class="lst flat">${[
  ln("until", "the end of their turn", "duration: endOfTurn"),
  ln("until", "they roll", "theyRoll"),
  ln("if", "the Action's targets include the creature it is aimed at", "action:targets:aim", { sub: true })].join("")}</div><div class="rfoot">${btn("+ Add an ending")}<span class="sp"></span>${btn("Try it")}${btn("{ }", "mono")}</div><p class="say">Lasts until the end of their turn, or until they roll against the creature it is aimed at.</p>`), { tip: esc(HD.description.replace(/<[^>]+>/g, "")) });

/* ---------- Burning Ground: a Zone's rows ---------- */
const hz = BG.zone.inside[0];
const s4 = win("Burning Ground", "Effect · on the map", sec("The Zone", `<div class="lst flat">${[
  ln("area", `the Action's area`, "area: fromAction"),
  ln("drawn", `outline and fill <span class="sw" style="background:${BG.zone.outlineColor}"></span>`, `outlineColor, fillColor: ${BG.zone.outlineColor}`)].join("")}</div>`)
  + sec("Inside it", rule("[HT: Entering, Turn] Creatures inside, and its origin, take 2 + 1d6! [V] Fire damage.", { open: true, type: "Row 1 · Hazardous Terrain", typeHint: "row: hazardousTerrain", body: `<div class="lst">${[
    ln("for", `${v("everyone")}, its origin too`, "affects: everyone, alsoOrigin"),
    ln("on", `${v("Entering")}, ${v("Turn")}`, `patterns: ${hz.patterns.join(", ")}`),
    ln("deals", `${v(esc(hz.damage[0].dice))} [V] ${v("Fire")} damage`, `damage: ${hz.damage[0].dice}, pool ${hz.damage[0].pool}, subtype ${hz.damage[0].subtype}`)].join("")}</div><div class="rfoot">${btn("+ Add")}<span class="sp"></span>${btn("Try it")}${btn("{ }", "mono")}${btn(ICON.bin + " Delete", "quiet")}</div>` })
  + rule("Its squares are Difficult Terrain for every creature, from the 3 AP Version.", { open: true, type: "Row 2 · Difficult Terrain", typeHint: "row: difficultTerrain", body: `<div class="lst">${[
    ln("for", `${v("everyone")}, its origin too`, "affects: everyone, alsoOrigin"),
    ln("if", `it was placed by the ${v("3 AP")} Version`, "equals: [cause:ap, 3]")].join("")}</div><div class="rfoot">${btn("+ Add")}<span class="sp"></span>${btn("Try it")}${btn("{ }", "mono")}${btn(ICON.bin + " Delete", "quiet")}</div>` })
  + `<div class="newr">${btn("+ New row")}</div>`, "both rows opened for the picture; in the sheet one opens at a time")
  + sec("Ends", `<div class="lst flat">${[
    ln("until", `${v("2")} rounds have passed`, "duration: rounds, 2"),
    ln("until", "its origin places it again", "originPlacesAgain")].join("")}</div><div class="rfoot">${btn("+ Add an ending")}<span class="sp"></span>${btn("{ }", "mono")}</div>`),
  { tip: "Burning ground (2 rounds): Hazardous Terrain for every creature [HT: Entering, Turn]: [V] 2 + 1d6! Fi, once a turn-cycle. From the 3 AP Version, it is also Difficult Terrain for every creature while it burns. When its origin uses Burning Ground again, this one ends.", w: 700 });

/* ---------- Take Aim: a rolls rule and its whole "+ Add" list (answer 5) ---------- */
const al = (words, hint, how = "", cls = "") => `<div class="al ${cls}"><span>${words}</span><em>${how}</em><code>${hint}</code></div>`;
const ag = (name, who, rows) => `<div class="ag"><div class="agh"><b>${name}</b> ${who}</div>${rows.join("")}</div>`;
const addList = `<div class="add"><div class="srch"><span>Search: a trait, a skill, Bloodied, a Condition's name…</span></div>
${ag("Which Action", "the Action they roll for", [al("has a trait…", "action:trait:…", "Ranged, Strike · add ›", "set"), al("is a named Action…", "action:name:…", "search ›"), al("its printed AP is…", "action:ap", "number ›")])}
${ag("The roll", "what kind of roll it is", [al("is a Save", "roll:save"), al("is a Check", "roll:check"), al("is made with an Attribute…", "roll:attribute:…", "list ›"), al("is a Check with a skill…", "roll:skill:…", "list ›"), al("a Save against an Action with a trait…", "source:trait:…", "list ›")])}
${ag("The weapon", "the one the Action is used with", [al("has a property…", "weapon:property:…", "list ›")])}
${ag("Against whom", "the roll's target", [al("its origin", "target:is:origin"), al("the creature it is aimed at", "target:is:aim"), al("an Action whose targets include its origin", "action:targets:origin"), al("an Action whose targets include its aim", "action:targets:aim"), al("a Bloodied target", "target:bloodied"), al("a Strained target", "target:strained"), al("a target with a Condition…", "target:condition:…", "list ›"), al("a target with an Effect…", "target:effect:…", "list ›"), al("a target they marked…", "target:mark:…", "list ›"), al("a target with a Tag…", "target:tag:…", "list ›")])}
${ag("While they…", "the creature that has Take Aim", [al("are Bloodied", "self:bloodied"), al("are Strained", "self:strained"), al("have a Condition…", "self:condition:…", "list ›"), al("have an Effect…", "self:effect:…", "list ›"), al("their Escalation is…", "self:escalation", "number ›"), al("it is their own turn", "self:own-turn"), al("have moved since their last Strike this turn", "self:moved-since-strike"), al("have left their square this turn", "self:left-square")])}
${ag("Its origin", "the creature that gave them Take Aim", [al("is Bloodied", "origin:bloodied"), al("is Strained", "origin:strained"), al("has a Condition…", "origin:condition:…", "list ›"), al("has an Effect…", "origin:effect:…", "list ›")])}
${ag("What gave it", "the Action that applied Take Aim", [al("had a trait…", "cause:trait:…", "list ›"), al("its Version's AP was…", "cause:ap", "number ›"), al("the Tier it got on them was…", "cause:tier", "number ›")])}
<p class="nof"><b>Not offered on this rule.</b> The damage: a roll has none yet. The AP it cost, its Frequency, is a Reaction, a release went into it: known only once the Action is used, not while it is rolled. Made by…: only on Rolls made against them. Distance, ally or enemy: no reader on a roll yet.</p></div>`;
const TA_S1 = "Their [Ranged, Strike] Actions: 1 Boon.", TA_S2 = "Their [Ranged, Strike] Actions ignore one range Bane.";
const taLines = does => `<div class="lst">${[
  ln("on", "the Rolls they make", "whoseRolls: theirs"),
  ln("if", `the Action has the trait ${v("Ranged")}`, "action:trait:ranged"),
  ln("if", `the Action has the trait ${v("Strike")}`, "action:trait:strike"), does].join("")}</div>`;
const taEnds = sec("Ends", `<div class="lst flat">${[ln("until", "the end of their turn", "duration: endOfTurn"), ln("until", "they leave their square", "theyLeaveSquare")].join("")}</div><div class="rfoot">${btn("+ Add an ending")}<span class="sp"></span>${btn("{ }", "mono")}</div>`);
const TA_TIP = "Until the end of your turn (EoT), your [Ranged, Strike] Actions gain 1 Boon and take no Bane for the far range. It ends when you leave your square (Take Aim).";
const s5a = win("Take Aim", "Effect · on a creature", sec("What it does", rule(TA_S1) + rule(TA_S2, { open: true, type: "Rule 2 · On their Rolls", typeHint: "ruleType: rolls", body: taLines(ln("does", `ignores ${v("one")} range Bane`, "ignores: rangeBanes one")) + foot() }) + `<div class="newr">${btn("+ New rule")}</div>`) + taEnds, { tip: TA_TIP });
const s5b = win("Take Aim", "Effect · on a creature", sec("What it does", rule(TA_S1, { open: true, type: "Rule 1 · On their Rolls", typeHint: "ruleType: rolls", body: taLines(ln("does", `${v("1")} Boon`, "boonsAndBanes: boons 1")) + foot({ add: true }) + addList }) + rule(TA_S2)), { tip: "" });
/* Steady Draw: the most parts on one rule (the height test) */
const r = SD.rules[0];
const SD_S = "Their Basic Attack, on its Strained-before line: +1 die, or spend 1 AP for 2dE.";
const s5c = win("Steady Draw", "Feature · Archer", sec("What it does", rule(SD_S, { open: true, type: "Rule 1 · Changes an Action", typeHint: "ruleType: changesAction", body: `<div class="lst">${[
  ln("changes", "a Basic Action's card line", "what: basicActionLine"),
  ln("if", `the Action is ${v("Basic Attack")}`, "action:name:basic-attack"),
  ln("line", `the line for a target ${v("Strained before the roll")}`, `cardLine: ${r.cardLine}`),
  ln("text", `<span class="quo">${esc(r.line)}</span>`, "line"),
  ln("adds", `${v(r.extraDice)} [D] more on a Tier ${v(r.extraDiceTier)}`, `extraDice: ${r.extraDice}, extraDiceTier: ${r.extraDiceTier}`, { cls: "sel" }),
  opened(`<div class="orow"><span class="ol">Extra [D]</span>${step(r.extraDice)}<span class="ol2">on a Tier</span>${seg(["1", "2", "3"], String(r.extraDiceTier))}</div><div class="orow acts">${btn("remove")}<span class="hint">no “or” here: a part isn't a condition</span></div>`),
  ln("spend", `${v(r.spendAp + " AP")} for ${v(r.spendForDice)} more, on a Tier ${v(r.spendTiers.join(" or "))}`, `spendAp: ${r.spendAp}, spendForDice: ${r.spendForDice}, spendTiers: ${r.spendTiers.join(", ")}`)].join("")}</div>${foot()}` })),
  { tip: "Your Basic Attack gains, above its Attack line: <b>Strained:</b> On a Tier 3, this Action deals 1[D] more. <b>Special:</b> Once an encounter, when this Action gets a Tier 2 or 3, you can spend 1 AP to deal 2dE more to the target, as the weapon's damage (its pool and subtype).", w: 760 });

/* ---------- a new rule ---------- */
const TYPES = [["On matching Rolls", "Boons, Banes, extra damage, what a roll ignores", "rolls"], ["A number on the sheet", "Defense, Speed, Guard, Resistance, Weakness…", "stats"], ["Action Points", "more, fewer or lost AP", "actionPoints"], ["At a moment", "damage, an Effect or a message when something happens", "atMoment"], ["Grants", "an Effect or an Action while it lasts, or at a moment", "grants"], ["Changes an Action", "a card line, a cost, a weapon property", "changesAction"], ["Limits", "what they can't do, how they move", "limits"], ["Senses", "sight, light, how they are perceived", "senses"], ["An Aura", "an area around them, with rows", "aura"], ["A core behavior", "one of the five the engine owns", "coreBehavior"]];
const s6a = win("Rattled", "Effect · on a creature · new", sec("What it does", `<p class="none">No rule yet.</p><div class="newr">${btn("+ New rule", "on")}</div><div class="add types"><div class="agh"><b>What kind of rule?</b> the type decides the lines it can have</div>${TYPES.map(([n, w, k], i) => `<div class="al${i === 0 ? " on" : ""}"><span>${n}</span><em>${w}</em><code>ruleType: ${k}</code></div>`).join("")}</div>`), { tip: "" });
const hit = (pre, m, post) => `${pre}<u>${m}</u>${post}`;
const results = [
  [hit("", "Sh", "ove"), ["Basic Action · Actions compendium"], "action:name:shove", 1],
  [hit("", "Sh", "ake Off"), ["Basic Action · Actions compendium"], "action:name:shake-off"],
  [hit("", "Sh", "iv"), ["NPCs compendium, on Goblin Sneak", "this world, on the actor Goblin Sneak"], "action:name:shiv"],
  [hit("Raise ", "Sh", "ield"), ["Basic Action · Actions compendium"], "action:name:raise-shield"],
  [hit("Goblin ", "Sh", "riek"), ["NPCs compendium, on Goblin Sneak", "this world, on the actor Goblin Sneak"], "action:name:goblin-shriek"]];
const search = `<div class="add find"><div class="agh"><b>The Action is…</b> a named Action<i>×</i></div><div class="srch typed"><span>sh<b class="cur"></b></span></div>
<p class="adv"><b>A trait is usually better than a name.</b> It also covers the Actions written later, and no name has to be kept in step. <a>Pick a trait instead</a></p>
<div class="cnt"><span>5 that match “sh”</span><span>↑ ↓ to move · Enter to pick · Esc to close</span></div>
${results.map(([n, srcs, f, on]) => `<div class="res${on ? " on" : ""}"><span class="rn">${n}</span><span class="rsrc">${srcs.length > 1 ? `<b>${srcs.length} places</b>` : ""}${srcs.map(s => `<span>${s}</span>`).join("")}</span><code>${f}</code></div>`).join("")}
<p class="nof">Nothing is listed until 2 letters are typed. One Action found in several places is one result: it is matched by its name, wherever it is.</p></div>`;
const s6b = win("Rattled", "Effect · on a creature · new", sec("What it does", rule(`<span class="pend">Their Rolls with … : nothing yet.</span>`, { open: true, type: "Rule 1 · On their Rolls", typeHint: "ruleType: rolls", body: `<div class="lst">${[
  ln("on", `${seg(["the Rolls they make", "Rolls made against them"], "the Rolls they make")}`, "whoseRolls: theirs"),
  ln("if", `the Action is <span class="slot">sh</span>`, "action:name:…", { cls: "sel" }), search,
  ln("does", `<span class="need">choose what it does…</span>`, "", { cls: "empty" })].join("")}</div><p class="issue"><b>Not saved yet.</b> A Rolls rule needs one thing it does: the “does” line.</p>${foot()}` })), { tip: "", w: 700 });

/* ---------- Try it ---------- */
const strip = (parts, o = {}) => `<div class="try"><b>Try it</b>${parts.map(([l, val, how]) => `<span class="tp"><i>${l}</i><button type="button" class="pick">${val}<small>▾</small></button>${how ? `<em>${how}</em>` : ""}</span>`).join("")}<span class="sp"></span><button type="button" class="x">×</button></div>`;
const verdict = (cls, head, why) => `<p class="verdict ${cls}">${ICON[cls]}<b>${head}</b> ${why}</p>`;
const hand = (on, extra = "") => `<span class="hsw">${["holds", "fails", "unknown"].map(o => `<button type="button" class="${o === on ? "on" : ""}">${o}</button>`).join("")}</span>${extra}`;
const tfoot = `<div class="rfoot">${btn("+ Add")}<span class="sp"></span>${btn("Try it", "on")}${btn("{ }", "mono")}${btn(ICON.bin + " Delete", "quiet")}</div>`;
const s7a = fbWin(fbRule2({ strip: strip([["Who has it", "Kaela"], ["They use", "Fire Bolt · 1 AP", "search"]]), m: ["", "ok", "ok", "no", "ok", "", "", "ok"],
  r: ["", "Fire Bolt has [Fire]", "Fire Bolt has [Spell]", `it cost ${step(1)} <em>set by hand</em>`, "no release is readied", "", "", "not used this turn"],
  verdict: verdict("no", "Doesn't apply.", "Line 4 fails: the Action cost 1 AP."), footer: tfoot }), { w: 850, noNew: true, tip: false });
const s7b = fbWin(fbRule2({ strip: strip([["Who has it", "Kaela"], ["They use", "Cinder Stride · 2 AP", "search"]]), m: ["", "ok", "ok", "ok", "ok", "", "", "ok"],
  r: ["", "Cinder Stride has [Fire]", "Cinder Stride has [Spell]", `it cost ${step(2)} <em>set by hand</em>`, "no release is readied", "", "Fireblood 1 becomes 2", "not used this turn"],
  verdict: verdict("ok", "Applies.", "Every line holds: Kaela's Fireblood would rise from 1 to 2."), footer: tfoot }), { w: 850, noNew: true, tip: false });
const s7c = hkWin({ w: 850, strip: strip([["Who has it", "Tobin"], ["The creature", "Orc Warrior", "a token on the scene"], ["It would use", "Cleaving Arc · Round", "search"]]),
  m: ["", "ok", "ok", "no", "ok", "ok", "ok"], hand: { 5: 1 },
  r: ["", "Orc Warrior is hostile to Tobin", "it is a Round Action", "", "it isn't a Reaction", `${hand("holds")} <em>by hand</em>`, "3 squares from Tobin"],
  verdict: verdict("ok", "Applies.", "Every line holds (an “or” needs one of its lines): Heckle would be offered to Tobin."), footer: tfoot });
const s7d = hkWin({ w: 850, strip: strip([["Who has it", "Tobin"], ["The creature", "Goblin Sneak", "no token"], ["It would use", "Knife in the Back · Round", "search"]]),
  m: ["", "un", "ok", "no", "ok", "un", "un"], hand: { 5: 1, 6: 1 },
  r: ["", "no token: its side isn't known", "it is a Round Action", "", "it isn't a Reaction", `${hand("unknown")}`, `no token to measure from ${hand("unknown")}`],
  verdict: verdict("un", "Unknown: it doesn't apply.", "Three lines can't be read without a token. Set them by hand to finish the test, or pick a token on the scene."), footer: tfoot });

/* ---------- the page ---------- */
const css = fs.readFileSync(HERE + "/mockup.css", "utf8");
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>The Effect editor: the rule as a listing (stage 6)</title>
<link rel="stylesheet" href="../../twod12/styles/tokens.css">
<style>
${css}
</style></head>
<body class="theme-dark">
<h1>The Effect editor: the rule as a listing</h1>
<p class="lede">Stage 6 of the Effect redesign, a mockup on system v${sysJson.version}. Static: nothing in the system is changed. It draws what <code>fx-picker/decisions.md</code> chose (answers 1 to 10) on stored rules: every key, fact and number here is read from <code>packs/_source</code>; the sentences are the frozen words table's. Heckle's Trigger is stage 7's draft (<code>final-spec.md</code> 4.5).</p>
${screen(1, "Fireblood: the rules closed, then one opened", "Kaela's Feature. Closed, a rule is its sentence. A click opens it: the same sentence, then one line for each thing the rule holds, in the sentence's order. The first word says what the line is; the grey name at the right is what is stored (always shown).",
  fig("<b>Closed</b>: two rules, two sentences", s1closed) + fig("<b>Rule 2 opened</b>: the listing", s1open) + fig("<b>A line clicked</b>: what it can change opens under it (“or” and “unless” are here, not on the line)", s1click) + fig("<b>The other first word</b>: the slot's name once for a run of lines, in the place of on / if / unless. For comparison only", s1alt),
  ["One rule is open at a time. The footer holds the rule's actions: <b>+ Add</b> (one for the rule), <b>Try it</b>, <b>{ }</b> (the code), <b>Delete</b>.", "A line is text on a thin rule: no chip, no box, no “×” on each. A line is removed from the box its click opens.", "“unless” is the one colored word: it is a <code>not</code>, and it carries its word, so it isn't told by color alone.", "The lines stand in the stored order, which is the sentence's (2.3 rule 11). The editor orders them, the user doesn't."])}
${screen("1-light", "The same, light", "Screen 1's first two windows in Foundry's light scheme.", fig("<b>Closed</b>", s1closed) + fig("<b>Rule 2 opened</b>", s1open), [], "theme-light")}
${screen(2, "The same rule as code: { }", "“{ }” in the footer swaps the listing for the rule's stored text, editable, keys and all: <code>ruleType</code> too. It is written one listing line to a line, in the listing's order, so line 7 here is “the AP it cost is 2 or more” there. The sentence above follows the text as it is typed.",
  fig("<b>Just opened</b>: no change, Save and Revert off", s2a) + fig("<b>While typing</b>: completion under the cursor, one warning, Save off until line 9 is finished", s2b),
  ["Checked as typed. <b>Refused</b> (Save stays off): text that doesn't read as a rule, a key the type doesn't have, a fact or a value that isn't in the dictionary, a fact this rule can't read.", "<b>A warning saves</b>: a name's slug nothing answers to yet (the card may be written later). The listing then shows that line with the same warning.", "<b>Completion</b> lists only what this rule can read at that place, each with its words. A family that is set and can't be set twice (<code>action:paid</code>, <code>action:with-release</code>) is left out, like what the rule can't read (<code>action:tier</code>). After <code>action:trait:</code> it lists the traits; after <code>\"ruleType\": \"</code> the ten types.", "Changing <code>ruleType</code> makes the keys the new type doesn't have errors until they are removed: nothing is dropped silently.", "<b>Save</b> writes the rule; <b>Revert</b> puts the stored text back; <b>Listing</b> is off while an error stands, so nothing typed is lost by switching.", "No colors in the code but the marks: a warning in gold with the word “Warning”, an error in red with its line."])}
${screen(3, "Heckle: a Reaction's Trigger, and an ending with its own test", "Left, the Trigger on the Action (stage 7's draft): the event is the “on” line and its <code>when</code> the lines under it. An “or” is its lines joined by a bracket, each alternative on its own line, as in the code. Right, the Effect Heckle gives: its rule, and under Ends an ending that has a test of its own.",
  fig("<b>Heckle</b> · the Trigger, the “or” group clicked", s3a) + fig("<b>Heckle (Doomed)</b> · the rule and its two endings", s3b),
  ["Five terms, seven lines. As chips this was three wrapped rows.", "A click on either line of an “or” selects the group: “or…” adds an alternative, “make it “unless”” turns the group into a <code>not</code>, “remove the group” removes it.", "The sentence says “within 5 squares that can hear them” before the Action; the lines keep the stored order. Stage 7 decides which of the two follows the other.", "An ending's test is indented under its ending, with “if”: it is that ending's <code>when</code>, not the rule's."])}
${screen(4, "Burning Ground: a Zone's rows", "An Effect on the map. Each row inside the Zone is a listing of the same kind: who it is for, when it happens, what it does, and its own “if”. Row 2 works only from the 3 AP Version.",
  fig("<b>Burning Ground</b> · the Zone, its two rows, its endings", s4),
  ["A row's sentence is the words table's, with “its origin” where the applied Zone says the origin's name.", "“Try it” on row 2 asks one thing: which Version placed it (2 AP or 3 AP).", "Two rows of one kind are allowed only when their “for” or their “if” differ (2.2): the issue line would sit under the second row."])}
${screen(5, "Take Aim and Steady Draw", "Take Aim: two Rolls rules with the same test, and two endings. Its first rule with “+ Add” open draws the whole list a Rolls rule can have (answer 5). Steady Draw is the height test: the rule with the most parts.",
  `<div class="col">${fig("<b>Take Aim</b> · rule 2 opened, and its endings", s5a)}${fig("<b>Steady Draw</b> · every part a line; the “adds” line clicked", s5c)}</div>` + fig("<b>Take Aim</b> · rule 1, “+ Add” open: the whole list for a Rolls rule", s5b),
  ["The “+ Add” list is the approved one (picker states 2 and 5): groups by slot in the sentence's order, a line a family, its stored name in grey, the “Not offered on this rule” footer.", "“Ranged, Strike · add ›”: a family already on the rule says what it holds; “add ›” adds another line of it.", "Steady Draw's seven lines fit without a scroll. A long text is one line that wraps; its field opens on a click like any other."])}
${screen(6, "A new rule", "No wizard: “+ New rule” asks the type, then opens the listing with the type's first lines. A line that must be filled is marked; filling one moves to the next. Here the first “if” is being added from “+ Add › is a named Action…”: search first, never a full list.",
  fig("<b>Step 1</b>: the type", s6a) + fig("<b>Step 2</b>: the first term, the Action search typed “sh”", s6b),
  ["The ten types with their plain names; the stored name in grey. The type can be changed later only in the code view.", "A result is one Action by its name. Found in two places (Shiv: the NPCs compendium and the world's own Goblin Sneak), it is one result that lists both.", "Until the “does” line is set the rule isn't stored: the sheet says so on its own line, in words."])}
${screen(7, "Try it", "“Try it” in the footer puts a strip on top of the listing that asks only what this rule reads, and marks every line: holds, fails or unknown, with what was read. Under the lines, the rule's verdict. What only a real use knows gets a switch, marked “set by hand”.",
  fig("<b>Fireblood</b> · Kaela uses Fire Bolt: it fails on the AP", s7a) + fig("<b>Fireblood</b> · Kaela uses Cinder Stride: it applies", s7b) + fig("<b>Heckle</b> · the Orc Warrior, a token 3 squares away, would use Cleaving Arc", s7c) + fig("<b>Heckle</b> · a Goblin Sneak picked from the sidebar, no token: three lines unknown", s7d),
  ["Each mark has its word beside it (holds, fails, unknown), so it isn't told by color or shape alone.", "The fact names stay at the right: the middle column is what was read from the creature and the Action picked.", "“The AP it cost” is filled with the printed AP and can be changed by hand: only a real use knows every cost change.", "An “or” holds when one of its lines holds: the Encounter line fails and the group still holds.", "“once per turn” reads the applied copy: “not used this turn”. The value line shows the worked number.", "It tests the rule's lines, not whether anything reads the rule: that stays the issue line's job."])}
</body></html>`;
fs.writeFileSync(HERE + "/index.html", page);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1800, height: 1000 }, deviceScaleFactor: 2 });
await p.goto("file://" + HERE + "/index.html");
await p.evaluate(() => document.fonts.ready);
for (const el of await p.$$("[data-shot]")) { const n = await el.getAttribute("data-shot"); await el.screenshot({ path: `${HERE}/screen-${n}.png` }); }
await b.close();
console.log("built index.html and the screens");
