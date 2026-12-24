// Run with: node tools/tests/run.mjs t655
// v0.0.977 (Lucas: "Build layout A"; foundry/mockups/assess/): Assess picks its groups in one window, the roll's own card tells what was learned, and
// a sixth group, Other, is a question the GM answers in the card.
import { check, done } from "./checklist/_kit.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim, actionOf } from "./checklist/_kit-chain.mjs";
const K = await winKit();
const A = await K.mod("assess"), CC = await K.mod("chatcards"), PW = await K.mod("pickwindow");
const text = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), tick = () => new Promise(r => setTimeout(r, 5));
const gm = m => CC.renderCard(m, CC.viewOf({ gm: true })), pl = (m, o = {}) => CC.renderCard(m, CC.viewOf(o));

console.log("--- the window");
const o = { name: "Orc Warrior", img: "o.png", tier: 3, n: 2, check: { label: "Survival Instinct Check", total: 21, dc: 13 }, known: { groups: ["hurts"], danger: ["Cleaving Arc"], said: { hurts: "Weak 2 Holy" } }, dangerLeft: true };
const m0 = A.assessModel({ picks: ["guard"], q: "" }, o), h0 = PW.pickWindowHtml(m0);
check("one of two picked: the pill, the foot, Learn off", /1 \/ 2/.test(h0) && /Pick 1 more\./.test(h0) && /data-confirm disabled/.test(h0), text(h0));
check("a known group is off and shows what it said", /data-k="hurts" aria-pressed="false" disabled/.test(h0) && /Weak 2 Holy/.test(h0) && /Known/.test(h0));
check("Danger told once: the next one", /the next after Cleaving Arc/.test(h0));
check("the header has the Tier, the Check and the DC", /Tier 3 Survival Instinct Check 21 vs DC 13/.test(text(h0)), text(h0));
check("no question field until Other is picked", !/as-q/.test(h0));
check("Other needs its question", A.assessModel({ picks: ["guard", "other"], q: " " }, o).message === "Write your question." && !A.assessModel({ picks: ["guard", "other"], q: "" }, o).complete);
check("with it, Learn is on", A.assessModel({ picks: ["guard", "other"], q: "Why?" }, o).complete);
check("the question is escaped", !/<b>x/.test(PW.pickWindowHtml(A.assessModel({ picks: ["other"], q: '"><b>x' }, o))));
check("no Danger left: off", A.assessRows({ picks: [] }, { danger: ["Cleaving Arc"] }, false).find(r => r.k === "danger").known);
check("a hidden DC stays hidden", !/vs DC/.test(PW.pickWindowHtml(A.assessModel({ picks: [], q: "" }, { ...o, check: { ...o.check, hide: true } }))));
check("picking: on, off, and a third takes the last one's place", A.togglePick(["guard"], "guard", 2).length === 0 && A.togglePick(["guard", "weak"], "danger", 2).join() === "guard,danger" && A.togglePick(["guard"], "weak", 1).join() === "weak");

const scene = async () => {
  const t = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior");
  K.stage([t, 0, 0], [orc, 1, 0]); const c = K.combat(t, orc); c.isOwner = true;
  c.setFlag = async (f, k, v) => { let at = (c.flags[f] ??= {}); const ks = k.split("."), last = ks.pop(); for (const x of ks) at = at[x] ??= {}; at[last] = v; };   // Foundry reads the dots as a path; the kit doesn't
  for (const x of c.combatants) await x.setFlag("twod12", "ap", 4);
  return { t, orc, c };
};
const press = tier => w => { w.st.forceTier = tier; K.press(w, K.rollButtons(w)[0]); };
let seen = [], play = () => null;
globalThis.__twod12Pick = w => { seen.push(PW.pickWindowHtml(w.model())); return play(w); };
const assess = async (t, orc, tier) => { seen = []; aim(t, orc); const r = await K.useWin(t, actionOf(t, "Assess"), press(tier)); await tick(); return r.msgs.filter(m => m.flags.twod12?.cc); };
const pickAll = (...ks) => w => { for (const k of ks) w.pick("group", k); return w.model().complete ? w.result() : null; };

console.log("--- the card");
{
  const { t, orc, c } = await scene();
  let [msg, ...more] = await assess(t, orc, 1), cc = msg.flags.twod12.cc;
  check("a Tier 1: one card, no window, No effect", !more.length && !seen.length && cc.kind === "assess" && /No effect\./.test(pl(cc)), text(pl(cc)));
  play = pickAll("guard", "danger");
  [msg, ...more] = await assess(t, orc, 3); cc = msg.flags.twod12.cc;
  check("a Tier 3: one card and one window", !more.length && seen.length === 1, [more.length, seen.length]);
  check("it tells both, in the groups' order", cc.assess.items.map(i => i.k).join() === "guard,danger" && /AD \d+, WD \d+/.test(pl(cc)) && /Cleaving Arc/.test(pl(cc)), text(pl(cc)));
  check("who and what", /Tobin \u2192 Orc Warrior/.test(text(pl(cc))), text(pl(cc)));
  check("the roll's sum opens from its line", /data-cc-toggle="r0"/.test(pl(cc)) && /data-cc-panel="r0"/.test(pl(cc)));
  check("the message's text follows its model", msg.content === CC.cardContent(cc, CC.viewOf({ author: true })));
  check("a DC the GM hides isn't on it", !/vs DC/.test(pl(cc, { hideDef: true })) && /vs DC/.test(pl(cc)));
  const known = A.knownOf(c, "Orc Warrior 2");
  check("the encounter keeps it for its kind", known.groups.join() === "guard" && known.danger.length === 1 && /^AD /.test(known.said.guard), known);
  play = () => null;
  [msg] = await assess(t, orc, 2);
  check("the next window shows Guard as known", /data-k="guard" aria-pressed="false" disabled/.test(seen[0]) && /AD \d+, WD \d+/.test(seen[0]));
  check("Skip: nothing learned", /Nothing learned\./.test(pl(msg.flags.twod12.cc)) && A.knownOf(c, "Orc Warrior").groups.length === 1);
}

console.log("--- Other");
{
  const { t, orc, c } = await scene(), ask = w => { w.pick("group", "other"); w.input("q", "Does it <i>flee</i>?"); return w.model().complete ? w.result() : null; };
  play = ask;
  let [msg] = await assess(t, orc, 2), cc = () => msg.flags.twod12.cc;
  check("the players wait, the GM has the field", /Waiting for the GM/.test(pl(cc())) && !/as-gm/.test(pl(cc())) && /as-gm/.test(gm(cc())) && !/Waiting/.test(gm(cc())));
  check("its text is escaped", !/<i>flee/.test(gm(cc())));
  check("the message's own text has no field in it", !/as-gm/.test(msg.content));
  check("Other is never known", !A.knownOf(c, "Orc Warrior").groups.length);
  check("an empty answer is refused", !(await A.answerAssess(msg, "  ")) && /Waiting/.test(pl(cc())));
  const isGM = game.user.isGM; game.user.isGM = false;
  check("a player can't answer", !(await A.answerAssess(msg, "No.")));
  game.user.isGM = isGM;
  await A.answerAssess(msg, "No, never.");
  check("answered: for everyone, and the field goes", /No, never\./.test(pl(cc())) && !/as-gm/.test(gm(cc())) && !/Waiting/.test(pl(cc())), text(pl(cc())));
  [msg] = await assess(t, orc, 2);
  check("it can be asked again on the next Assess", cc().assess.items[0]?.k === "other");
  await A.answerAssess(msg, "", true);
  check("said aloud", /Answered aloud\./.test(pl(cc())) && !/as-gm/.test(gm(cc())));
}
done();
