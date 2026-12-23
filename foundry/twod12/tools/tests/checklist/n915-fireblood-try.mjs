// foundry/to-test.md, n915-fireblood-try (v0.0.915): "Fireblood's Try it". (Do / Expect: see foundry/to-test.md.)
// What the sheet does on "Try it" (item-sheet.mjs): fxsheet.mjs tryContext, then the Feature tab's own HTML (fxTabHtml), read as text.
import { check, done, src } from "./_kit.mjs";
import { chainKit, actionOf } from "./_kit-chain.mjs";
const K = await chainKit();
const X = await K.mod("fxsheet"), T = await K.mod("fxtry"), RQ = await K.mod("rulequery");
const ka = K.actor("Kaela (level 1)"), fb = ka.items.find(i => i.name === "Fireblood" && i.type === "feature");
const rules = RQ.itemRules(fb.system), second = rules[1];
check("(the second rule is the stack gained when a [Fire, Spell] Action of 2 AP or more is used)", second.moment === "actionUse" && second.when.includes("action:path:fire"), second);
/** The tab with Try it open; use: the Action picked under "They use" (none: as it opens). */
const tryIt = async use => {
  const t = { rid: second.id, who: "", use: use ? actionOf(ka, use).uuid : "", other: "", paid: null, hand: {} };   // as the button makes it (fxsheet.mjs, "try")
  const c = await X.tryContext(fb, t, second), html = X.fxTabHtml({ host: "feature", name: fb.name, rules, sel: second.id, try: t, trySubjects: c.subjects, tryOpts: c.opts });
  const picked = /<select class="fr-sel" data-fl-try="use"[^>]*>[\s\S]*?<option value="[^"]*" selected>([^<]*)<\/option>/.exec(html)?.[1] ?? "";
  return { picked, item: ka.items.find(i => i.uuid === t.use), html, text: K.text(html), verdict: K.text(/<p class="fl-verdict[\s\S]*?<\/p>/.exec(html)?.[0]), lines: T.tryRule(second, { subjects: c.subjects }).lines };
};
const answers = t => Object.values(t.lines).map(l => `${l.answer}: ${l.read}`);
const first = await tryIt(""), ground = await tryIt("Burning Ground"), bolt = await tryIt("Fire Bolt"), basic = await tryIt("Basic Attack");
check("Try it starts with a Fire spell of 2 AP picked", / · 2 AP$/.test(first.picked) && first.item?.system.traits.has("spell") && /\bFire \d/.test(first.item.system.ranks) && first.item.system.versions[0].ap === 2, [first.picked, first.item?.system.ranks]);
check('and says "Applies."', / Applies\. /.test(` ${first.verdict} `) && first.verdict.includes("Every line holds"), first.verdict);
check('Burning Ground: it applies too, "has Path Fire"', /^Burning Ground/.test(ground.picked) && / Applies\. /.test(` ${ground.verdict} `) && ground.text.includes("Burning Ground has Path Fire"), [ground.picked, ground.verdict, answers(ground)]);
const no = Object.values(bolt.lines).filter(l => l.answer !== "holds");
check("Fire Bolt: it fails only on its cost", /^Fire Bolt · 1 AP/.test(bolt.picked) && /Doesn't apply\./.test(bolt.verdict) && no.length === 1 && no[0].answer === "fails" && no[0].paid === 1, [bolt.verdict, answers(bolt)]);
check("Basic Attack: it doesn't apply", /^Basic Attack/.test(basic.picked) && /Doesn't apply\./.test(basic.verdict), [basic.verdict, answers(basic)]);
for (const [n, t] of [["as it opens", first], ["Burning Ground", ground], ["Fire Bolt", bolt], ["Basic Attack", basic]]) {
  const list = t.html.slice(t.html.indexOf('class="fl-lst'), t.html.indexOf('class="fl-verdict'));
  check(`${n}: no line says unknown`, list.length > 100 && Object.values(t.lines).length >= 4 && Object.values(t.lines).every(l => ["holds", "fails"].includes(l.answer)) && !/unknown|can't be known/i.test(K.text(list)), [answers(t), K.text(list)]);
}
check("the sheet draws Try it from these two (source text)", /tryContext\(it, this\._fr\.try, rules\.find\(r => r\.id === this\._fr\.try\.rid\)/.test(src("module/item-sheet.mjs")));
done();
