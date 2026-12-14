// Run with: node tools/tests/run.mjs (or node tools/tests/t511.mjs)
// v0.0.754 (the Effect redesign, stage 6: the code view; foundry/mockups/fx-editor/ screen 2): a rule as its stored text, one listing line to a
// line in the listing's order; checked as typed (an unknown key refused, an unknown slug warned and saved, an unfinished text refused with its
// line); the completion lists only what the rule can read; Save writes the keys in the listing's order; the type changes here.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const X = await import(ROOTURL + "module/fxlines.mjs");
const C = await import(ROOTURL + "module/fxcode.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, ok, why ? `(${why})` : ""); if (!ok) bad.push(label); };

const fire = { id: "f2", ruleType: "atMoment", oncePer: "turn", does: "givesEffect", effect: { uuid: "Item.heat", name: "Heat" }, effectValue: { how: "raiseBy", amount: 1, max: 5 }, moment: "actionUse",
  when: ["action:trait:fire", "action:trait:spell", { atLeast: ["action:paid", 2] }, { not: "action:with-release" }, "user:is:self"] };   // v0.0.771: at actionUse a rule says whose (the bearer's own)
console.log("--- 1. the text");
const text = C.ruleToCode(fire);
console.log(text);
const lines = text.split("\n");
check("no id; ruleType first; one term a line", !text.includes('"id"') && lines[1].includes('"ruleType"') && lines.filter(l => /^ {4}/.test(l)).length === 5);
const listed = X.ruleListing(fire).lines.map(l => (l.id.startsWith("w:") ? `w${l.i}` : l.key)), keys = lines.map(l => /^ {2}"(\w+)"/.exec(l)?.[1] ?? (/^ {4}/.test(l) ? "t" : null)).filter(Boolean);
console.log("   the listing:", listed.join(" "), "| the text:", keys.join(" "));
check("the text's lines follow the listing's lines", keys.join(" ") === "ruleType moment when t t t t t does effect effectValue oncePer" && listed.join(" ") === "moment w0 w1 w2 w3 w4 does effectValue oncePer");
check("the keys are in the listing's order", JSON.stringify(Object.keys(C.ordered(fire))) === JSON.stringify(["id", "ruleType", "moment", "when", "does", "effect", "effectValue", "oncePer"]));

console.log("--- 2. checked as typed");
const ok = C.checkCode(text, { id: "f2", stored: text });
check("the stored text: no change, no message, the id kept", !ok.changed && !ok.errors.length && !ok.warnings.length && ok.rule.id === "f2");
const k = C.checkCode(text.replace('"oncePer"', '"bogus": 1,\n  "oncePer"'), { stored: text });
console.log("   an unknown key:", JSON.stringify(k.errors));
check("an unknown key is refused, with its line", !k.rule && k.errors[0].line === 14 && /"bogus" isn't a key of atMoment/.test(k.errors[0].text));
const known = { name: new Set(["fire-bolt"]), effect: new Set(["heat"]) };
const sl = C.checkCode(text.replace("action:with-release", "action:name:cinder-blast"), { stored: text, known });
console.log("   an unknown slug:", JSON.stringify(sl.warnings));
check("an unknown slug warns and saves", !!sl.rule && sl.warnings.length === 1 && sl.warnings[0].line === 8 && sl.changed);
const un = C.checkCode(text.replace('"action:trait:spell",', '"action:'), {});
check("an unfinished text is refused, with its line", !un.rule && un.errors[0].line === 6 && /Not a rule yet/.test(un.errors[0].text));
// v0.0.770: an Action's use names its targets now (U2); a damage term still can't be read there
const tgt = C.checkCode(text.replace('"action:trait:spell"', '"damage:pool:vigor"'), {});
console.log("   a term the rule can't read:", JSON.stringify(tgt.errors));
check("a term the rule can't read is refused", !tgt.rule && /split this rule/.test(tgt.errors[0]?.text ?? ""));
check("the editor keeps the id", !C.checkCode(text.replace('{\n', '{\n  "id": "x",\n'), {}).rule);
const ty = C.checkCode(C.ruleToCode({ ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" }).replace('"stats"', '"rolls"'), {});
console.log("   a type changed:", JSON.stringify(ty.errors));
check("the type changes here; the keys it doesn't have are errors until removed", !ty.rule && ty.errors.some(e => /"stat" isn't a key of rolls/.test(e.text)));

console.log("--- 3. the completion");
const t4 = text.replace('"action:trait:spell",', '"action:');
const c1 = C.completions(t4, t4.indexOf('"action:') + 8, { rule: fire });
console.log("   after action:", c1.list.slice(0, 6).map(x => `${x.label} (${x.words})`).join(" | "));
check("only what the rule can read, with its words", c1.list.length > 0 && c1.list.every(x => x.label.startsWith("action:")) && !c1.list.some(x => x.label.startsWith("action:paid")));
const rollRule = { ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus", when: [] }, t5 = C.ruleToCode(rollRule).replace('"countsAs"', '"when": ["a"],\n  "countsAs"');
const c2 = C.completions(t5, t5.indexOf('["a') + 3, { rule: rollRule });
check("a standing rule offers no Action", !!c2 && !c2.list.some(x => x.label.startsWith("action:")));
const t6 = text.replace("action:trait:spell", "action:trait:sp"), c3 = C.completions(t6, t6.indexOf("action:trait:sp") + 15, { rule: fire });
check("after a family, its values", c3.list.some(x => x.insert === "action:trait:spell"));
const t7 = text.replace('"atMoment"', '"st"'), c4 = C.completions(t7, t7.indexOf('"st"') + 3, { rule: fire });
check("after ruleType, the types", c4.list.map(x => x.insert).join() === "stats");
check("outside a string, nothing", C.completions(text, text.indexOf("{") + 1, { rule: fire }) === null);

console.log("--- 4. the view");
const h = V.fxTabHtml({ host: "feature", name: "Fireblood", rules: [fire], sel: "f2", code: "f2", names: { "Item.heat": "Heat" } });
check("the code view replaces the listing: its text, Listing, Revert and Save off", h.includes("data-fl-code") && !h.includes('data-fr="line"') && /data-fr="revert" disabled/.test(h) && /data-fr="codesave" disabled/.test(h));
const h2 = V.fxTabHtml({ host: "feature", name: "Fireblood", rules: [fire], sel: "f2", code: "f2", codeText: text.replace('"oncePer"', '"bogus": 1,\n  "oncePer"') });
check("typed with an error: Save and Listing off, the line named", /data-fr="codesave" disabled/.test(h2) && /data-fr="listing" disabled/.test(h2) && h2.includes("<b>Line 14</b>"));
check("the listing has the { } button", V.fxTabHtml({ host: "feature", rules: [fire], sel: "f2" }).includes('data-fr="code"'));
check("the stored text holds no tooltip", !/data-tooltip|title="/.test(h));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
