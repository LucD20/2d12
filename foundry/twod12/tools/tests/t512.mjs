// Run with: node tools/tests/run.mjs (or node tools/tests/t512.mjs)
// v0.0.755 (the Effect redesign, stage 6: Try it; foundry/mockups/fx-editor/ screen 7): each `when` line answered holds, fails or unknown over
// the creature and the Action picked, with what was read; "the AP it cost" is the printed AP, changed by hand; a creature with no token leaves
// its side unknown; a line that can't be read is set by hand; the verdict: Applies, Doesn't apply (the first line that fails), Unknown.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const T = await import(ROOTURL + "module/fxtry.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, ok, why ? `(${why})` : ""); if (!ok) bad.push(label); };
const say = res => Object.entries(res.lines).map(([k, v]) => `${k} ${v.answer}${v.hand ? " (by hand)" : ""}: ${v.read}`).join(" | ");

const fire = { id: "f2", ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Item.heat", name: "Heat" }, oncePer: "turn",
  when: ["action:path:fire", "action:trait:spell", { atLeast: ["action:paid", 2] }, { not: "action:with-release" }] };
const kaela = { uuid: "Actor.kaela", bloodied: false, strained: false, condition: () => 0, effect: () => false };
const act = (display, ap) => ({ display, traits: new Set(["spell"]), paths: new Set(["fire"]), schools: new Set(["evocation"]), name: display.toLowerCase().replace(/ /g, "-"), ap, frequency: "round", reaction: false, withRelease: false });

console.log("--- 1. Fireblood: Kaela uses Fire Bolt (1 AP), then Cinder Stride (2 AP)");
const bolt = T.tryRule(fire, { subjects: { self: kaela, user: kaela, action: act("Fire Bolt", 1) } });
console.log("  ", say(bolt)); console.log("  ", bolt.verdict.head, bolt.verdict.words);
check("the AP it cost is the printed AP", bolt.lines["w:2"].paid === 1 && bolt.lines["w:2"].answer === "fails");
check("Doesn't apply names the first line that fails", bolt.verdict.answer === "fails" && /^Line 4 fails/.test(bolt.verdict.words));
const byHand = T.tryRule(fire, { subjects: { self: kaela, user: kaela, action: act("Fire Bolt", 1) }, paid: 2 });
check("the AP changed by hand: it applies", byHand.verdict.answer === "holds" && byHand.lines["w:2"].paid === 2);
const stride = T.tryRule(fire, { subjects: { self: kaela, user: kaela, action: act("Cinder Stride", 2) } });
check("Cinder Stride applies; every line holds", stride.verdict.head === "Applies." && Object.values(stride.lines).every(l => l.answer === "holds"));
check("what was read is said", bolt.lines["w:0"].read === "Fire Bolt has Path Fire" && bolt.lines["w:3"].read === "no release is readied");
const none = T.tryRule(fire, { subjects: { self: kaela, user: kaela } });
check("no Action picked: an Action's lines are unknown (v0.0.757), the verdict asks for one", none.lines["w:0"].answer === "unknown" && none.lines["w:0"].read === "no Action picked: pick the one they use" && /Pick the Action they use/.test(none.verdict.words));

console.log("--- 2. a roll against a creature: a token, no token, by hand");
const heck = { id: "h", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:enemy", { or: ["target:bloodied", "target:strained"] }, { atMost: ["target:distance", 5] }] };
const orc = { uuid: "Actor.orc", bloodied: false, strained: true, condition: () => 0, effect: () => false };
const tok = Object.create(orc, { ally: { value: false }, enemy: { value: true }, distance: { value: 3 } });
const withTok = T.tryRule(heck, { subjects: { self: kaela, user: kaela, target: tok }, other: "token" });
console.log("  ", say(withTok)); console.log("  ", withTok.verdict.head, withTok.verdict.words);
check("a token on the scene: its side and distance are read; an or holds on one line", withTok.verdict.answer === "holds" && withTok.lines["w:1.0"].answer === "fails" && withTok.lines["w:1.1"].answer === "holds");
const noTok = T.tryRule(heck, { subjects: { self: kaela, user: kaela, target: orc } });
console.log("  ", say(noTok)); console.log("  ", noTok.verdict.head, noTok.verdict.words);
check("no token: its side and distance are unknown, set by hand", noTok.verdict.answer === "unknown" && noTok.lines["w:0"].answer === "unknown" && noTok.lines["w:0"].canHand && /no token/.test(noTok.lines["w:0"].read));
check("the verdict asks for a token or the hand", /Two lines can't be read here.*pick a token/.test(noTok.verdict.words));
const hand = T.tryRule(heck, { subjects: { self: kaela, user: kaela, target: orc }, hand: { "w:0": "holds", "w:2": "holds" } });
check("set by hand: it applies", hand.verdict.answer === "holds" && hand.lines["w:0"].hand);
const handNo = T.tryRule(heck, { subjects: { self: kaela, user: kaela, target: orc }, hand: { "w:0": "fails" } });
check("a line set to fails: it doesn't apply", handNo.verdict.answer === "fails" && /^Line 2 fails/.test(handNo.verdict.words));
check("what the rule needs picked", JSON.stringify(T.tryNeeds(heck)) === '{"action":false,"other":true}' && JSON.stringify(T.tryNeeds(fire)) === '{"action":true,"other":false}');
check("a rule with no test always applies", T.tryRule({ ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" }, { subjects: { self: kaela } }).verdict.answer === "holds");

console.log("--- 3. the view");
const m = { host: "feature", name: "Fireblood", rules: [fire], sel: "f2", names: { "Item.heat": "Heat" }, try: { rid: "f2", who: "Actor.kaela", use: "Item.bolt", other: "", paid: null, hand: {} },
  tryOpts: { who: [["Actor.kaela", "Kaela"]], use: [["Item.bolt", "Fire Bolt · 1 AP"]], other: [] }, trySubjects: { self: kaela, user: kaela, action: act("Fire Bolt", 1) } };
const h = V.fxTabHtml(m);
check("the strip asks only what the rule reads", h.includes('data-fl-try="who"') && h.includes('data-fl-try="use"') && !h.includes('data-fl-try="other"'));
check("each line has its mark and its word", (h.match(/class="fl-mk ok"/g) ?? []).length === 3 && (h.match(/class="fl-mk no"/g) ?? []).length === 1 && h.includes("✓</i> holds"));
check("the AP stepper on the AP line", h.includes('data-fr="trypaid"'));
check("the verdict under the lines", /class="fl-verdict no".*Doesn&#39;t apply\./.test(h));
check("the footer's Try it", V.fxTabHtml({ ...m, try: null }).includes('data-fr="try"'));
const hh = V.fxTabHtml({ ...m, rules: [heck], sel: "h", try: { rid: "h", who: "Actor.kaela", other: "Actor.orc", hand: {} }, tryOpts: { who: [], other: [["Actor.orc", "Orc Warrior"]], otherIsToken: false }, trySubjects: { self: kaela, user: kaela, target: orc } });
check("no token: the hand switch shows, three words", (hh.match(/data-fr="tryhand"/g) ?? []).length === 6 && hh.includes("no token"));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
