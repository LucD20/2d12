// foundry/to-test.md, n885-shield-log (v0.0.885): "Shield of Faith's half in the Encounter Report". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, src, done } from "./_rag.mjs";
const K = await rag();
const EL = await K.mod("enclog");
const du = K.actor("Durnik Hearthguard (level 1)"), sof = K.own(du, "Shield of Faith", "action");
check("Shield of Faith lowers the damage (v0.1.87: heldLess 2 + the Power Modifier, not the half) on a Judged enemy's direct [Strike] at an ally", sof.system.heldLess === "2 + @self.pow" && !sof.system.heldDamage && ["source:trait:strike", "user:mark:judge", "target:ally"].every(t => sof.system.trigger.when.includes(t)));
check("a half another creature's card made counts in \"Of it, class cards\" (enclog.mjs cardShare)", EL.cardShare([{ kind: "reduce", half: true, label: "Shield of Faith", v: 4, byUuid: du.uuid }]) === 4);
check("damage.mjs records the half with who made it (source text)", src("module/damage.mjs").includes("halfMod(off, r.halfBy, r.halfUuid)") && src("module/moment.mjs").includes("halfUuid = u.actorUuid"));
needsEyes("The Encounter Report's lines: the ally's reduction naming Shield of Faith, Durnik's Prevented, and \"Would reach a plain PC\" being the damage before the half.");
done();
