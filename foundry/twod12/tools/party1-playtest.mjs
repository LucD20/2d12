// Playtest Party 1 (2026-12-15; book/playtests/playtest-drafts/party-1.md):
// Draft classes (Weaponmaster, Witch, Kineticist), their features/spells/talents in Structure v2,
// and the 4 converted Level-1 PCs (Durnik Hearthguard, Thaugrim, Tirza, Ragde) — armor since v0.0.893 (Lucas, 2026-12-21: "assign the best for each").
import { readFileSync } from "node:fs";
import { uuidOf } from "./ids.mjs";
import { slugOf } from "../module/facts.mjs";
/** The Actions Follow-Through follows (their slugs): four Basic Actions and every Weapon Technique of the book's gear cards. */
const TECHNIQUES = JSON.parse(readFileSync(new URL("../../../book/cards/stage0/gear.json", import.meta.url), "utf8")).cards.filter(c => c.category === "Weapon Technique").map(c => c.name);
const ROLLED = ["Feint", "Grab", "Shove", "Trip", ...TECHNIQUES.filter(n => !["Shield Wall", "Hammer Then Beak"].includes(n))].map(slugOf);   // Shield Wall and Hammer Then Beak don't roll
export const PARTY1_CARDS = [
  // v0.1.31: level 2 (the class hooks; the Escalation a class's own Action raises waits for an extension) and two Fundamentals
  {
    name: "Cutting Feint", category: "Weaponmaster Feature", level: 1, structure: 2, cost: "Passive",
    flavor: "A twitch of the blade draws their eyes and spoils their swing.",
    body: [{ label: "Passive", text: "You can use [[Feint]] at your Melee weapon's melee Range if greater, and you can roll your **Signature Modifier** instead of Mind; on a Tier 2 or 3, the target also takes 1 Bane (Pressure) on their next [Strike] Action against you (1 round)." }],
    foundry: { img: "icons/svg/daze.svg", folder: "Weaponmaster (Playtest)", automation: "silver", automationNote: "the roll window adds a Signature button to Feint; on a Tier 2 or 3, the target takes 1 Bane (Pressure) on their next [Strike] Action against you (1 round). By hand: using Feint at your weapon's Range.", rules: [
      { ruleType: "changesAction", what: "rollChoice", modifier: "signature", when: ["action:name:feint"] },
      { ruleType: "atMoment", moment: "actionRoll", does: "givesEffect", effect: { uuid: "{{fx:Cutting Feint (Bane)}}", name: "Cutting Feint (Bane)" }, givesTo: "target", when: ["action:name:feint", { atLeast: ["action:tier", 2] }, "user:is:self"] }
    ] }
  },
  {
    name: "Iron Nerve", category: "Weaponmaster Feature", level: 1, structure: 2, cost: "Passive",
    flavor: "You grit your teeth, shrug off the burn, and keep your guard up.",
    body: [{ label: "Passive", text: "When you use [[Shake Off]], [[Break Free]] or [[Stand]], your next [Strike] Action this turn gains 1 Boon. Shake Off's Save also gains 1 Boon." }],
    foundry: { img: "icons/svg/regen.svg", folder: "Weaponmaster (Playtest)", automation: "silver", automationNote: "after Shake Off, Break Free or Stand, the Iron Nerve Effect on you: 1 Boon on your next [Strike] Action this turn. By hand: the 1 Boon on Shake Off's Save.", rules: [
      { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "{{fx:Iron Nerve (Boon)}}", name: "Iron Nerve (Boon)" }, when: [{ or: ["action:name:shake-off", "action:name:break-free", "action:name:stand"] }, "user:is:self"] }
    ] }
  },
  {
    name: "Battle Rhythm", category: "Weaponmaster Feature", level: 2, structure: 2, cost: "Passive",
    flavor: "One clean opening pulls you straight into the rhythm of the fight.",
    body: [{ label: "Passive", text: "Once an encounter, when your [Weapon, Strike] Action boosted by [[Follow-Through]] gets a Tier 2 or 3, your Escalation increases by 1." }],
    foundry: { img: "icons/svg/upgrade.svg", folder: "Weaponmaster (Playtest)", rules: [
      { ruleType: "atMoment", moment: "actionRoll", does: "givesEffect", effect: { uuid: "{{fx:Battle Rhythm (Ready)}}", name: "Battle Rhythm (Ready)" }, against: "target", oncePer: "turn", when: [{ or: ROLLED.map(n => `action:name:${n}`) }, { atLeast: ["action:tier", 2] }, "user:is:self"] }
    ], automation: "gold", automationNote: "what gives you Follow-Through also gives you the Battle Rhythm Effect, against the same target: your next [Weapon, Strike] Action this turn that gets a Tier 2 or 3 against it raises your Escalation by 1, once an encounter." }
  },
  {
    name: "Coven's Due", category: "Witch Feature", level: 2, structure: 2, cost: "Passive",
    flavor: "Every stumble under your curse sharpens your grip on the fight.",
    body: [{ label: "Passive", text: "Once an encounter, when an enemy gets a Tier 1 on a Save against one of your [Witch] Actions, your Escalation increases by 1." }],
    foundry: { img: "icons/svg/upgrade.svg", folder: "Witch (Playtest)", rules: [
      { ruleType: "atMoment", moment: "actionRoll", does: "raisesEscalation", when: ["action:trait:witch", "action:trait:save", { equals: ["action:tier", 1] }, "target:enemy", "user:is:self"] }
    ], automation: "gold", automationNote: "an enemy's Tier 1 on the Save of one of your [Witch] Actions (Lay a Hex counts) raises your Escalation by 1, once an encounter." }
  },
  {
    name: "Gates Thrown Wide", category: "Kineticist Feature", level: 2, structure: 2, cost: "Passive",
    flavor: "The elements answer harder when you push the Gate wide.",
    body: [{ label: "Passive", text: "Once an encounter, after one of your [Kineticist] Actions or a spell of your active Gate's Path damages, moves or gives a condition to 2 or more enemies, or after you use [[Channel Elements]] to switch to a different active Gate, your Escalation increases by 1." }],
    foundry: { img: "icons/svg/upgrade.svg", folder: "Kineticist (Playtest)", rules: [
      { ruleType: "atMoment", moment: "actionUse", does: "raisesEscalation", when: ["action:trait:kineticist", { atLeast: ["action:affected", 2] }, "user:is:self"] },
      ...[["living-stone-earth-gate", "earth"], ["fire-gate", "fire"]].map(([gate, path]) => ({ ruleType: "atMoment", moment: "actionUse", does: "raisesEscalation", when: [`action:path:${path}`, "action:trait:spell", { atLeast: ["action:affected", 2] }, "user:is:self", `self:effect:${gate}`] })),
      { ruleType: "atMoment", moment: "actionUse", does: "raisesEscalation", when: ["action:name:channel-elements", { atLeast: ["action:paid", 1] }, "user:is:self"] }
    ], automation: "gold", automationNote: "your Escalation goes up by 1, once an encounter, when one of your [Kineticist] Actions or a spell of your active Gate's Path has damaged, moved or given a Condition to 2 enemies, or when you pay AP for Channel Elements. If you skipped the free opening at the start of the encounter, your first paid one counts as a switch too: lower it by hand." }
  },
  /* ------------------------------------------------------------------ Weaponmaster (Thaugrim) */
  {
    name: "Combat Hallmark",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    flavor: "You drill one move until your hands find it without thought.",
    body: [
      { label: "Passive", text: "When you finish a Rest, choose one of your Combat Talents as your **Combat Hallmark**. You use your **Signature Modifier** for its rolls and DCs." },
      { label: "Daily", text: "When you use your Combat Hallmark, before rolling, choose one: the Action gains the [Unfailing] trait; or if it costs more than 1 AP, reduce its cost by 1 AP (a Reaction is reduced to 0R)." }
    ],
    foundry: { img: "icons/svg/sword.svg", folder: "Weaponmaster (Playtest)", automation: "gold", choosesOnRest: "combat",
      automationNote: "v0.0.874: a Rest asks which Combat Talent is the Hallmark (a pick window); its Actions roll the Signature Modifier, and their DCs use it. Once a day, before its roll, a pick window offers Unfailing or 1 AP less (renewed by a Rest).",
      rules: [
        { ruleType: "changesAction", what: "rollChoice", modifier: "signature", always: true, when: ["action:chosen:host"] },
        { ruleType: "changesAction", what: "useOption", options: ["unfailing", "apLess"], oncePer: "rest", when: ["action:chosen:host"] }
      ] }
  },
  // v0.0.936 (the class pages' sync; book, Chapter 19): Weapon Training's two choices and the class's line on the Basic Attack are text on the class's
  // page in the book, with no card there; a Feature each here (the Archer's Steady Draw's way)
  {
    name: "Master of One",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    flavor: "One weapon, ten thousand mornings.",
    body: [
      { label: "Passive", text: "Start with **Mastery 10** in one weapon or shield of your choice (Unarmed doesn't count)." }
    ],
    foundry: { img: "icons/svg/sword.svg", folder: "Weaponmaster (Playtest)", bookless: true, rules: [{ ruleType: "changesAction", what: "startingMastery", masteryProperty: "any", masteryValue: 10 }],
      automation: "gold", automationNote: "the sheet's Mastery tab asks for the weapon or shield and sets its Mastery to 10." }
  },
  {
    name: "Jack of Trades",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    flavor: "Whatever the fight asks for, you brought it.",
    body: [
      { label: "Passive", text: "Start with **Mastery 5** in two weapons or shields of your choice (Unarmed doesn't count)." }
    ],
    foundry: { img: "icons/svg/combat.svg", folder: "Weaponmaster (Playtest)", bookless: true, rules: [{ ruleType: "changesAction", what: "startingMastery", masteryProperty: "any", masteryCount: 2, masteryValue: 5 }],
      automation: "gold", automationNote: "the sheet's Mastery tab asks for the two weapons or shields and sets the Mastery of each to 5." }
  },
  {
    name: "Follow-Through",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    cost: "Passive",
    flavor: "You step into the opening your maneuver just made and drive the blade home.",
    body: [
      { label: "Passive", text: "Once per turn, after you get a Tier 2 or 3 on **Feint**, **Grab**, **Shove**, **Trip**, or a **Weapon Technique**, your next [Weapon, Strike] Action this turn against that same target gains **1 Boon** and deals **1 + [E]** more damage on Tier 2 or 3 (same pool and subtype as the weapon; on a multi-target Action, only to that target). If your next [Weapon, Strike] Action doesn't target that creature, Follow-Through is lost. Basic Attacks that a Weapon Technique gives you don't trigger Follow-Through." }
    ],
    // v0.0.971 (Lucas: "yes"): the roll gives the Effect by itself, on the user and against the target; the line on each card says so. Hammer
    // Then Beak and Shield Wall don't roll, and Hammer Then Beak's two Basic Attacks don't count (Lucas: "No, never")
    foundry: { img: "icons/svg/sword.svg", folder: "Weaponmaster (Playtest)", rules: [
      { ruleType: "changesAction", what: "actionLine", line: "Follow-Through: on Tier 2 or 3, 1 Boon and 1 + [E] more damage on your next [Weapon, Strike] Action this turn against this target (once per turn).", when: [{ or: ROLLED.map(n => `action:name:${n}`) }] },
      { ruleType: "atMoment", moment: "actionRoll", does: "givesEffect", effect: { uuid: "{{fx:Follow-Through (Boon)}}", name: "Follow-Through (Boon)" }, against: "target", oncePer: "turn", when: [{ or: ROLLED.map(n => `action:name:${n}`) }, { atLeast: ["action:tier", 2] }, "user:is:self"] }
    ], automation: "gold", automationNote: "a Tier 2 or 3 on Feint, Grab, Shove, Trip or a Weapon Technique that rolls gives you the Follow-Through Effect against that target, once a turn in an encounter: 1 Boon and 1 + your Escalation more damage on a Tier 2 or 3 of your next [Weapon, Strike] Action this turn, which ends it whoever it targets." }
  },
  {
    name: "Weaponmaster's Basic Attack",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    flavor: "A wounded foe watches the blade and forgets its feet.",
    body: [
      { label: "Passive", text: "Your Basic Attack gains, above its Attack line: **Bloodied:** You may roll against the target's **Instinct DC** instead of their Armor Defense." }
    ],
    foundry: { img: "icons/svg/sword.svg", folder: "Weaponmaster (Playtest)", bookless: true, rules: [
      { ruleType: "changesAction", what: "actionLine", cardLine: "bloodiedBefore", line: "You may roll against the target's Instinct DC instead of their Armor Defense.", when: ["action:name:basic-attack"] },
      // v0.0.939 (Lucas, 2026-12-23, "Build the extensions"): the choice itself, a Roll button more while every target is Bloodied
      { ruleType: "changesAction", what: "rollChoice", defense: "instinct", when: ["action:name:basic-attack", "target:bloodied"] }
    ], automation: "gold", automationNote: "the Bloodied line on your Basic Attack; while your target is Bloodied, the roll dialog has a second Roll button, \"vs. Instinct DC\" (one for each weapon that fits), and the roll, its Tier and a new target follow the Defense you chose (a new target that isn't Bloodied is rolled against their Armor Defense)." }
  },
  {
    name: "Through the Press",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    flavor: "You lower your shoulder and plow straight through the press.",
    body: [
      { label: "Passive", text: "Your Charge requires only **2 squares** and **Speed 2** (instead of 3 for both) and can pass through Difficult Terrain (including allies' and Bloodied enemies' spaces; you still can't enter the space of an enemy that isn't Bloodied, or end in another creature's space). On Tier 2 or 3 of its Basic Attack, the target is **Pushed 1** (and **Prone** on Tier 3 if they are Bloodied)." }
    ],
    // v0.0.877 (E11; Lucas, 2026-12-19: "Build it"; Difficult Terrain at its usual cost, the 2 squares moved): chargeLine on the Charge; the Basic
    // Attack used from the Charge's card (action:via) gets its Tier line and its Bloodied line
    foundry: { img: "icons/svg/charge.svg", folder: "Weaponmaster (Playtest)", rules: [
      { ruleType: "changesAction", what: "chargeLine", minSquares: 2, throughDifficult: true, when: ["action:name:charge"] },
      { ruleType: "changesAction", what: "actionLine", line: "On Tier 2 or 3, the target is @Move[pushed|distance:1]{Pushed 1}.", when: ["action:name:basic-attack", "action:via:charge"] },
      { ruleType: "changesAction", what: "actionLine", cardLine: "bloodied", line: "On Tier 3, the target is @Condition[prone]{Prone}.", when: ["action:name:basic-attack", "action:via:charge"] }
    ], automation: "silver", automationNote: "the Charge picker takes 2 squares moved and crosses Difficult Terrain at its usual cost (allies' and Bloodied creatures' spaces, never an enemy's); the Basic Attack from the Charge's card shows a Push 1 button (Tier 2 or 3) and, on a Bloodied target, a Prone button (Tier 3). By hand: press them on the right Tier." }
  },
  {
    name: "Brutish Grip",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    flavor: "You don't need a free hand when the haft of your weapon hits just as hard.",
    body: [
      { label: "Passive", text: "You can use Shove and Trip without a free hand (using your Melee weapon's melee Range if greater), and you may roll your **Signature Modifier** instead of Body or Instinct, against the Defense of your choice among those the Action lists." }
    ],
    foundry: { img: "icons/svg/sword.svg", folder: "Weaponmaster (Playtest)", automation: "gold",
      automationNote: "v0.0.873: your weapons gain the Shove and Trip properties (no free hand); the roll dialog adds Roll buttons \"Signature vs. Body\" (and \"vs. Instinct\" for Trip). Shove and Trip's Range isn't checked by Foundry.",
      rules: [
        { ruleType: "changesAction", what: "weaponProperty", weapons: "all", gainsOrLoses: "gains", property: "shove" },
        { ruleType: "changesAction", what: "weaponProperty", weapons: "all", gainsOrLoses: "gains", property: "trip" },
        { ruleType: "changesAction", what: "rollChoice", modifier: "signature", when: [{ or: ["action:name:shove", "action:name:trip"] }] }
      ] }
  },
  {
    name: "Press the Advantage",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    cost: "Passive",
    flavor: "Every step it gives up, you take.",
    body: [
      { label: "Passive", text: "Your [[Basic Attack]] gains, after its Tiers: **Tier 2:** you can Push the target 1. **Tier 3:** you can Push them 2. When you Push a creature this way, you can Advance up to the number of squares the creature was Pushed (after Steadiness), in a straight line toward the last square of the Push." }
    ],
    foundry: { img: "icons/svg/wingfoot.svg", folder: "Weaponmaster (Playtest)", rules: [
      { ruleType: "changesAction", what: "actionLine", line: "On Tier 2, you can @Move[pushed|distance:1|follow:yes]{Push the target 1}. On Tier 3, you can @Move[pushed|distance:2|follow:yes]{Push them 2}. Then you can Advance as many squares as the creature was Pushed, in a straight line toward the last square of the Push.", when: ["action:name:basic-attack"] }
    ], automation: "silver", automationNote: "the Push 1 and Push 2 buttons on your Basic Attack, and the follow button after the Push, as Shove has. By hand: press the one of your Tier." }
  },
  {
    name: "Second Wind",
    category: "Weaponmaster Feature",
    level: 1,
    structure: 2,
    cost: "Passive",
    flavor: "You've been hit before. You know how to breathe through it.",
    body: [
      { label: "Passive", text: "When you use [[Steel Yourself]], you also gain 3 Guard (4 Guard on its 2 AP Version)." }
    ],
    foundry: { img: "icons/svg/regen.svg", folder: "Weaponmaster (Playtest)", rules: [
      { ruleType: "changesAction", what: "actionLine", line: "Second Wind: you also gain @Guard[3|self:yes]{3 Guard}, or @Guard[4|self:yes]{4 Guard} on the 2 AP Version.", when: ["action:name:steel-yourself"] }
    ], automation: "silver", automationNote: "two Guard buttons on Steel Yourself's card. By hand: press the one of the Version you used." }
  },
  {
    name: "Opportunity Attack",
    category: "Talent",
    level: 1,
    structure: 2,
    talent: true,
    flavor: "You were waiting for them to look away.",
    frequency: "Round",
    cost: "1R",
    traits: ["arms", "melee", "strike", "weapon"],
    distance: "Weapon",
    target: "The triggering enemy",
    body: [
      { label: "Interrupt", text: "An enemy you threaten would leave a square during a [Move] Action." },
      { label: "Effect", text: "Make a [Melee] Basic Attack against the target (without adding [Mod] to its damage)." }
    ],
    foundry: { img: "icons/svg/sword.svg", folder: "Weaponmaster (Playtest)", trigger: { moment: "movement", when: ["user:enemy"] }, reactsTo: "user", version: { sub: [["Make a [Melee] Basic Attack", "Make a [Melee] @Use[Basic Attack|ap:0|mod:no|label:Basic Attack]"]] }, automation: "gold", automationNote: "v0.0.868 (E14): offered by itself in the Reactions message when an enemy you threaten would leave a square with their own Move Action; Use: the Basic Attack against them (no AP, without adding [Mod] to its damage)." }
  },
  {
    name: "Vicious Swing",
    category: "Talent",
    level: 1,
    structure: 2,
    talent: true,
    flavor: "You plant your boots and pour your whole weight into one crushing blow.",
    frequency: "Round",
    cost: "2 AP",
    traits: ["arms", "melee", "strike", "weapon"],
    distance: "Weapon",
    target: "One creature",
    body: [
      { label: "Attack", text: "Arms vs. Armor Defense" },
      { label: "Tier 1", text: "[V] [Mod]." },
      { label: "Tier 2", text: "[V] 1[W] + 1[D] + [Mod]." },
      { label: "Tier 3", text: "[V] 1[W] + 3[D] + [Mod]." }
    ],
    foundry: { img: "icons/svg/axe.svg", folder: "Weaponmaster (Playtest)", automation: "gold", automationNote: "the Attack and each Tier's damage." }
  },

  /* ------------------------------------------------------------------ Witch (Tirza) */
  {
    name: "Hexing Stare",
    category: "Witch Feature",
    level: 1,
    structure: 2,
    ranks: "Astral 1 • Thaumaturgy 1",
    flavor: "Your gaze settles on them, and their thoughts turn sour and clumsy.",
    frequency: "Round",
    cost: "1 AP",
    traits: ["power", "save", "focus", "innate", "spell", "witch"],
    distance: "6 sq.",
    target: "One enemy",
    body: [
      { label: "Save", text: "Mind" },
      { label: "Tier 1", text: "Riled 2 (1 round)." },
      { label: "Tier 2", text: "Riled 1 (1 round)." },
      { label: "Tier 3", text: "No effect." }
    ],
    overcast: { school: ["carry"], stretches: [{ surge: 1, text: "While the target is Riled by this spell, Obscured doesn't apply to your Actions against them." }] },
    foundry: { img: "icons/svg/eye.svg", folder: "Witch (Playtest)", automation: "gold", automationNote: "the Mind Save, then Riled 2 (Tier 1) or Riled 1 (Tier 2) for 1 round. Its Overcast (not usable at Affinity 1); by hand: its own stretch." }
  },
  {
    name: "Lay a Hex",
    category: "Witch Feature",
    level: 1,
    structure: 2,
    flavor: "You knot a little spite into the words before you speak them.",
    frequency: "Round",
    cost: "1 AP",
    traits: ["witch", "focus", "magical"],
    target: "You",
    body: [
      { label: "Effect", text: "Your next [Spell] Action this turn gains the [Witch] trait." }
    ],
    // v0.0.883 (Lucas, 2026-12-19: the Witch's hex mechanic; "Crooked Step [...] is just a spell so it shouldnt have it"): the Lay a Hex Effect on the
    // user; its changesAction traits rule gives the next [Spell] Action [Witch] (Weapon Infusion's shape), so what that spell gives carries the trait
    // in its cause and Hold the Hex can extend it; it ends once the spell is rolled (Reach Spell's NEXT)
    foundry: { img: "icons/svg/eye.svg", folder: "Witch (Playtest)", version: { fx: { all: ["{{fx:Lay a Hex}}"] } }, automation: "gold", automationNote: "the Lay a Hex Effect on you until your next [Spell] Action this turn is rolled: that spell has the [Witch] trait (its card shows it and says Lay a Hex gave it), so a condition or effect it gives can be extended with Hold the Hex (v0.0.883)." }
  },
  {
    name: "Hold the Hex",
    category: "Witch Feature",
    level: 1,
    structure: 2,
    flavor: "You keep your eye fixed on the crack in their nerve.",
    frequency: "Round",
    cost: "1 AP",
    traits: ["witch", "focus", "magical"],
    distance: "6 sq.",
    target: "One enemy suffering from a condition or ongoing effect from one of your [Witch] Actions",
    body: [
      { label: "Effect", text: "Extend every effect that [Witch] Action gave the target for a number of rounds by **1 round**. Each application can be extended only once. If you lose Line of Effect to the target, **the extension ends** (its original duration still runs as normal)." }
    ],
    // v0.0.867 (E8): the button extends a condition or effect one of the Witch's [Witch] Actions gave the target (extend.mjs); the extension ends when she loses Line of Effect
    foundry: { img: "icons/svg/daze.svg", folder: "Witch (Playtest)", automation: "gold", automationNote: "on use it extends by 1 round every condition and effect that one of your [Witch] Actions gave the target and that lasts a number of rounds (it asks which Action when there are several); if you lose Line of Effect to them, the extra round comes off again; what it has extended once it doesn't extend again (v0.0.940). The card keeps the button to press again.",
      version: { sub: [["Extend every effect that", "@Extend[witch|rounds:1|loe:yes|once:yes|onuse]{Extend} every effect that"]] } }
  },
  {
    name: "Feed on Misery",
    category: "Witch Feature",
    level: 1,
    structure: 2,
    flavor: "Every bruise and tremor makes the next curse bite deeper.",
    traits: ["witch"],
    body: [
      { label: "Passive", text: "Once a round, when your [Spell] Action deals damage to a creature that already has an ongoing [[Negative Effects|negative effect]] from one of your [Witch] Actions, it deals **1d8!** more damage to one such target of your choice (same pool and subtype as the spell)." }
    ],
    foundry: { img: "icons/svg/blood.svg", folder: "Witch (Playtest)", automation: "gold", automationNote: "once a round, the damage window offers 1d8! of the spell's pool and subtype against a target with a negative effect that one of your [Witch] Actions gave (Hexing Stare, or a spell that Lay a Hex made [Witch]); with several such targets you pick which one takes it, there or, for a spell with a Save, when you press Damage.",
      rules: [{ ruleType: "rolls", whoseRolls: "theirs", oncePer: "round", oneTarget: true, when: ["action:trait:spell", "target:negative-effect:witch"], extraDamage: [{ dice: "1d8!", asAction: true }] }] }
  },
  {
    name: "Mind Needle",
    category: "Spell",
    level: 1,
    structure: 2,
    ranks: "Astral 1 • Evocation 1",
    flavor: "A splinter of psychic pressure threads straight past shields and low cover.",
    frequency: "At-will",
    cost: "1 AP",
    traits: ["power", "ranged", "strike", "focus", "spell"],
    distance: "8 sq.",
    target: "One creature",
    body: [
      { label: "Special", text: "Ignores Low Cover." },
      { label: "Attack", text: "Power vs. Ward Defense" },
      { label: "Tier 1", text: "[R] 1d4! Ps." },
      { label: "Tier 2", text: "[R] 1 + 1d4! Ps." },
      { label: "Tier 3", text: "[R] 5 + 1d4! Ps." },
      { label: "Critical", text: "Riled 1 (EoT)." },
      { label: "Strained", text: "On Tier 3, the target's Low, Medium or High Cover against your Actions and your allies' Actions is reduced by 1 level (EoT)." }
    ],
    overcast: { school: ["carry"], stretches: [{ surge: 1, text: "Also ignores Medium Cover." }] },
    foundry: { img: "icons/svg/lightning.svg", folder: "Spells", rules: [{ ruleType: "rolls", whoseRolls: "theirs", ignores: { lowCover: true }, when: ["action:name:mind-needle"] }, { ruleType: "rolls", whoseRolls: "theirs", ignores: { mediumCover: true }, when: ["action:name:mind-needle", "action:stretch:1"] }], automation: "gold", automationNote: "the attack (Low Cover ignored), the damage by Tier, its Critical's Riled 1 (EoT); Strained, on Tier 3, Mind Needle (Exposed) on the target: their Cover 1 level lower against you and your allies' Actions (EoT; v0.0.863). Its Overcast: with its own stretch, Medium Cover is ignored too.",
      stateLines: { strained: "On Tier 3, the target's Low, Medium or High Cover against your Actions and your allies' Actions is @Effect[{{fx:Mind Needle (Exposed)}}|who:targets|on:3]{reduced by 1 level} (EoT)." } }

  },
  {
    name: "Crooked Step",
    category: "Spell",
    level: 1,
    structure: 2,
    ranks: "Astral 1 • Thaumaturgy 1",
    flavor: "Every stride feels a half-inch too short, and the floor tilts under their heel.",
    frequency: "Round",
    cost: "2 AP",
    traits: ["power", "save", "focus", "spell"],
    distance: "6 sq.",
    target: "One enemy",
    body: [
      { label: "Save", text: "Instinct" },
      { label: "Tier 1", text: "For 2 rounds, the first time on each of the target's turns they move with an Action, they choose one: they take [R] 1d10! Ps, or they fall Prone after their first square and the Action ends." },
      { label: "Tier 2", text: "As Tier 1, for 1 round." },
      { label: "Tier 3", text: "The target's next movement with an Action costs 1 extra square to start (EoT)." }
    ],
    overcast: { school: ["carry", "echo"], stretches: [{ surge: 1, text: "Before the target falls Prone from this spell, you can Slide them 1." }] },
    // v0.0.876 (E9); v0.1.36: the toll is the card's own damage, and an Evade sets it off
    foundry: { img: "icons/svg/falling.svg", folder: "Spells", version: { sub: [["For 2 rounds, the first time", "For @Effect[{{fx:Crooked Step}}|who:targets|rounds:2]{2 rounds}, the first time"], ["As Tier 1, for 1 round.", "As Tier 1, for @Effect[{{fx:Crooked Step}}|who:targets|rounds:1]{1 round}."], ["costs 1 extra square to start", "costs @Effect[{{fx:Crooked Step (Stumble)}}|who:targets]{1 extra square} to start"]] }, automation: "silver", automationNote: "the Instinct Save; the curse on the target by Tier; the first time each of their turns they move with an Action (an Evade too), a bar asks them: the damage, or 1 square and then Prone; Tier 3: their next movement with an Action this turn goes 1 square less. By hand: the Overcast Slide." }
  },
  {
    name: "Borrowed Pace",
    category: "Spell",
    level: 1,
    structure: 2,
    ranks: "Astral 1 • Enchantment 1",
    flavor: "You tie their stride to yours, dragging them down to your step.",
    frequency: "Round",
    cost: "1 AP",
    traits: ["power", "save", "focus", "spell", "woven"],
    distance: "6 sq.",
    target: "One enemy",
    body: [
      { label: "Save", text: "Appeal" },
      { label: "Tier 1", text: "For 2 rounds, while woven, the target's Speed can't exceed yours (without this spell's bonus). Whenever an enemy's Action makes you Prone, the target falls Prone; whenever one makes you Hindered, the target gains the same Hindered (until yours ends or the spell ends)." },
      { label: "Tier 2", text: "For 2 rounds, while woven, the target's Speed can't exceed yours (without this spell's bonus)." },
      { label: "Tier 3", text: "No effect (the spell isn't held [Woven])." },
      { label: "Special", text: "While woven, if the target's Speed (before this spell limits it) is higher than yours (without this bonus), you have +1 Speed (Support)." }
    ],
    overcast: { school: ["carry", "echo"], stretches: [{ surge: 1, text: "While woven, once a round after the target finishes moving with an Action, you can Evade 1." }] },
    foundry: { img: "icons/svg/wing.svg", folder: "Spells", version: { sub: [["@Condition[hindered]", "Hindered"], ["@Condition[prone]", "Prone"], ["For 2 rounds, while woven", "For @Effect[{{fx:Borrowed Pace}}|who:targets]{2 rounds}, while woven"], ["(without this spell's bonus)", "(without @Effect[{{fx:Borrowed Pace (Pace)}}|who:targets]{this spell's bonus})"]] }, automation: "silver", automationNote: "the Appeal Save; the target's Speed can't exceed yours (without this bonus), and on Tier 1 they gain Prone or Hindered when an enemy's Action gives you one; you have +1 Speed (Support) while they are faster than you; 2 rounds, ending when you go Down or become Bloodied or Strained. Casting another [Woven] spell ends it (v0.0.937), and so does End it in the HUD's Situational tab (v0.0.974). By hand: the Overcast's Evade." }
  },
  {
    name: "Frays of Sleep",
    category: "Spell",
    level: 1,
    structure: 2,
    ranks: "Astral 1 • Thaumaturgy 1",
    flavor: "You unspool their wakefulness; their thoughts drag through fog and their arms feel stuffed with wet wool.",
    frequency: "Round",
    cost: "2 AP · 1 Surge",
    traits: ["power", "save", "focus", "spell"],
    distance: "6 sq.",
    target: "One enemy",
    body: [
      { label: "Save", text: "Mind" },
      { label: "Tier 1", text: "[R] 2 + 2d4! Ps; for 2 rounds, the target's [Strike] Actions deal 3 less damage to each target (minimum 0), and the target is Hindered 1 and takes 1 Bane on all Rolls." },
      { label: "Tier 2", text: "[R] 2 + 1d4! Ps; for 1 round, the target's [Strike] Actions deal 3 less damage to each target (minimum 0)." },
      { label: "Tier 3", text: "[R] 1d4! Ps." }
    ],
    overcast: { school: ["carry", "echo"], stretches: [{ surge: 1, text: "The target can't use Evade while this spell lasts (EoT on Tier 3).", tiers: [1, 2, 3], gives: "@Effect[{{fx:Frays of Sleep (No Evade)}}|who:targets|rounds:2|on:1]{no Evade} @Effect[{{fx:Frays of Sleep (No Evade)}}|who:targets|rounds:1|on:2]{no Evade} @Effect[{{fx:Frays of Sleep (No Evade)}}|who:targets|eot|on:3]{no Evade (EoT)}" }] },
    foundry: { img: "icons/svg/sleep.svg", folder: "Spells", version: { sub: [["@Condition[hindered|value:1]", "@Condition[hindered|value:1|rounds:2]"], ["for 2 rounds, the target's [Strike]", "for @Effect[{{fx:Frays of Sleep}}|who:targets|rounds:2]{2 rounds}, the target's [Strike]"], ["for 1 round, the target's [Strike]", "for @Effect[{{fx:Frays of Sleep}}|who:targets|rounds:1]{1 round}, the target's [Strike]"]] }, automation: "gold", automationNote: "its 1 Surge, paid on use (refused without it); the Mind Save, the Resolve Psychic damage by Tier; v0.0.864: the target's [Strike] Actions deal 3 less damage, not below 0 (Frays of Sleep, 2 rounds on a Tier 1, 1 round on a Tier 2); Tier 1 also gives Hindered 1 and 1 Bane on all Rolls for 2 rounds. Its Overcast (not usable at Affinity 1): no Evade, for as long as its Tier says." }
  },
  {
    name: "Reach Spell",
    category: "Talent",
    level: 1,
    structure: 2,
    talent: true,
    flavor: "You stretch your casting across the field.",
    frequency: "Round",
    cost: "1 AP",
    traits: ["focus", "spellweave"],
    target: "You",
    body: [
      { label: "Effect", text: "Your next [Spell] Action this turn has **double** the Distance its card writes (with range bands, only the first band doubles); [[Overcast|Carry]] adds to that." }
    ],
    // v0.0.875 (E7, Lucas: "Build with the warning"): the Reach Spell Effect on the user; changesAction distance lengthens the next Spell's Distance
    foundry: { img: "icons/svg/target.svg", folder: "Witch (Playtest)", version: { fx: { all: ["{{fx:Reach Spell}}"] } }, automation: "gold", automationNote: "the Reach Spell Effect on you until your next [Spell] Action this turn is rolled (v0.0.881: it ends then): its Distance in squares doubles (with range bands, the first band), an Area placed within N squares too, the HUD shows the doubled Distance, and the spell's card says Reach Spell changed it; a target beyond the Distance is warned, never blocked." }
  },

  /* ------------------------------------------------------------------ Kineticist (Ragde) */
  {
    name: "Channel Elements",
    category: "Kineticist Feature",
    level: 1,
    structure: 2,
    flavor: "You open yourself to the raw element, and it answers.",
    frequency: "At-will",
    cost: "1 AP",
    traits: ["kineticist", "focus", "magical"],
    target: "You",
    body: [
      { label: "Effect", text: "One of your Gates becomes your active Gate (EoE)." },
      { label: "Special", text: "At the start of an encounter (or in a stressful situation outside combat), you can use this Action for 0 AP. Only one Gate is active at a time: when one becomes active, any other stops being active. Your active Gate decides which Gate Feature works, which Elemental Blast you can use, and which Gate's spells you can cast." }
    ],
    // v0.0.862 (automating Party 1): the draft's 0 AP / 1 AP blocks as one Action with a Mode for each open Gate (Lantern of Faith's shape); its 0 AP
    // use at the start of an encounter is the start stack's question (Judge's grant)
    // v0.0.883 (Lucas, 2026-12-19: "it should just say 'you activate one of your gates', since there will be more"): the card's one Effect line is
    // every Gate's; a Mode per Gate stays, with no text of its own, as the pick of which Gate (a new Gate adds a Mode here, not a line on the card)
    blocks: [
      { heading: "Earth Gate", body: [], foundry: { fx: { all: ["{{fx:Living Stone (Earth Gate)}}"] } } },
      { heading: "Fire Gate", body: [], foundry: { fx: { all: ["{{fx:Fire Gate}}"] } } }
    ],
    foundry: { img: "icons/svg/sun.svg", folder: "Kineticist (Playtest)", rules: [{ ruleType: "atMoment", moment: "encounterStart", does: "offersAction", action: { name: "Channel Elements" }, apCost: 0 }], automation: "gold", automationNote: "the Mode's pick (Earth Gate or Fire Gate), the Gate's Effect on you until the end of the encounter, one at a time (the other ends); the 0 AP use at the start of an encounter (a row of the start stack, its question in the Situational tab). By hand: the Single Gate choice (one open Gate)." }
  },
  // v0.0.936 (book, Chapter 20, Gates and Channeling: "While a Gate is active, you can [...] cast spells of that Gate's Path"): the class's text as a
  // Feature, so its rules block the spells of a Gate that isn't active
  {
    name: "Gate Spells",
    category: "Kineticist Feature",
    level: 1,
    structure: 2,
    flavor: "Behind each door, an element leans its weight and waits.",
    body: [
      { label: "Passive", text: "Each open Gate gives you Affinity 1 in its elemental Path and lets you cast spells of that Path without meeting their School requirements. You can cast the spells of a Gate's Path only while that Gate is active; spells you already cast keep running if you switch Gates." }
    ],
    foundry: { img: "icons/svg/aura.svg", folder: "Kineticist (Playtest)", bookless: true, rules: [
      { ruleType: "limits", blocksActions: true, when: ["action:trait:spell", "action:path:earth", { not: "self:effect:living-stone-earth-gate" }] },
      { ruleType: "limits", blocksActions: true, when: ["action:trait:spell", "action:path:fire", { not: "self:effect:fire-gate" }] }
    ], automation: "gold", automationNote: "an Earth spell is blocked unless your Earth Gate is active, a Fire spell unless your Fire Gate is." }
  },
  // v0.0.937 (book, Chapter 20, Gates): what Single Gate gives besides its Gate, granted by that way of opening it (kin1gates)
  // v0.0.939: one Feature for each Gate (its Path and its Encounter Action are its own)
  ...[["Earth", "Living Stone", "One door, thrown so wide the bedrock groans."], ["Fire", "Heat Haze", "One door, thrown so wide the frame catches."]].map(([gate, act, flavor]) => ({
    name: `Single Gate (${gate})`,
    category: "Kineticist Feature",
    level: 1,
    structure: 2,
    flavor,
    body: [
      { label: "Passive", text: `You gain +1 starting Surge, your Affinity in the ${gate} Path counts as 1 higher for Overcast once it is 2 or higher, and gain 2 uses per encounter of ${act}.` }
    ],
    foundry: { img: "icons/svg/fire.svg", folder: "Kineticist (Playtest)", bookless: true, rules: [
      { ruleType: "stats", stat: "surgeStart", amount: 1 },
      { ruleType: "stats", stat: "overcastRank", amount: 1, when: [`action:path:${gate.toLowerCase()}`, { atLeast: [`self:affinity:${gate.toLowerCase()}`, 2] }] },
      { ruleType: "stats", stat: "frequencyUses", frequency: "encounter", when: [`action:name:${act.toLowerCase().replace(/ /g, "-")}`] }
    ], automation: "gold", automationNote: `the starting Surge, 1 Affinity more in the ${gate} Path when an Overcast's stretches are counted (once it is 2 or higher), and ${act}'s second use in an encounter.` }
  })),
  {
    name: "Elemental Blast (Earth)",
    category: "Kineticist Feature",
    level: 1,
    structure: 2,
    flavor: "You tear a shard of stone from the floor and hurl it at a foe.",
    frequency: "At-will",
    cost: "1 AP",
    traits: ["power", "ranged", "strike", "kineticist"],
    distance: "3 sq.",
    target: "One creature",
    body: [
      { label: "Requirement", text: "Your Earth Gate is active." },
      { label: "Attack", text: "Power vs. Armor Defense" },
      { label: "Tier 1", text: "[V] 2 Bl." },
      { label: "Tier 2", text: "[V] 3 + 1d4! Bl." },
      { label: "Tier 3", text: "[V] 5 + 1d6! Bl." },
      { label: "Critical", text: "[V] 1d8! Bl; Pushed 2." },
      { label: "Bloodied", text: "On Tier 3, Pushed 1." }
    ],
    foundry: { img: "icons/svg/mountain.svg", folder: "Kineticist (Playtest)",
      rules: [{ ruleType: "limits", blocksActions: true, when: ["action:name:elemental-blast-earth", { not: "self:effect:living-stone-earth-gate" }] }],
      automation: "gold", automationNote: "blocked unless your Earth Gate is active; the attack, damage by Tier, Critical damage, and Pushes (Critical, and Tier 3 on a Bloodied target)." }
  },
  {
    name: "Elemental Blast (Fire)",
    category: "Kineticist Feature",
    level: 1,
    structure: 2,
    flavor: "You whip lashes of flame from your open hand, one after another.",
    frequency: "At-will",
    cost: "1 AP",
    traits: ["kineticist", "power", "strike", "ranged"],
    distance: "4 / 8 / 12 sq.",
    target: "One creature",
    body: [
      { label: "Requirement", text: "Your Fire Gate is active." },
      { label: "Attack", text: "Power vs. Armor Defense" },
      { label: "Tier 1", text: "[R] 1 Fi." },
      { label: "Tier 2", text: "[R] 2d4! Fi." },
      { label: "Tier 3", text: "[R] 2d6! Fi." },
      { label: "Critical", text: "[R] 2d4! Fi; one square the target occupies becomes [HT: Turn]: [V] 2 Fi (1 round)." },
      { label: "Bloodied", text: "On Tier 3, one square the target occupies becomes [HT: Turn]: [V] 2 Fi (1 round)." }
    ],
    foundry: { img: "icons/svg/fire.svg", folder: "Kineticist (Playtest)",
      rules: [{ ruleType: "limits", blocksActions: true, when: ["action:name:elemental-blast-fire", { not: "self:effect:fire-gate" }] }],
      stateLines: { bloodied: "On Tier 3, one square the target occupies becomes @Template[emanation|distance:0|at:target|one:yes|ht:turn|htdamage:[V] 2 Fi|rounds:1|quick:yes]{[HT: Turn]: [V] 2 Fi} (1 round)." },
      version: { sub: [["one square the target occupies becomes [HT: Turn]: [V] 2 Fi (1 round)", "one square the target occupies becomes @Template[emanation|distance:0|at:target|one:yes|ht:turn|htdamage:[V] 2 Fi|rounds:1|quick:yes]{[HT: Turn]: [V] 2 Fi} (1 round)"]] },
      automation: "gold", automationNote: "blocked unless your Fire Gate is active; [Ranged] 4 / 8 / 12, attack and damage by Tier, Critical damage, and the burning square button on Critical and Bloodied Tier 3 ([HT: Turn] 2 Fi, 1 round, on the target's square nearest to you)." }
  },
  {
    name: "Living Stone",
    category: "Kineticist Feature",
    level: 1,
    structure: 2,
    flavor: "Stone rises up your shins and locks you to the earth.",
    frequency: "Encounter",
    cost: "1R",
    traits: ["kineticist", "magical"],
    target: "You",
    body: [
      { label: "Passive", text: "While your **Earth Gate** is active, you are on solid ground, and you wear no Heavy armor: **+1 Armor Defense** and **+1 Steadiness**." },
      { label: "Interrupt", text: "A [Strike] Action would damage you (while your Earth Gate is active)." },
      { label: "Effect", text: "Gain **4 Guard**, and your square becomes Difficult Terrain (EoE)." }
    ],
    foundry: { img: "icons/svg/mountain.svg", folder: "Kineticist (Playtest)", rules: [{ ruleType: "limits", blocksActions: true, when: ["action:name:living-stone", { not: "self:effect:living-stone-earth-gate" }] }], trigger: { moment: "damage", when: ["source:trait:strike", "source:direct", "target:is:self", "self:effect:living-stone-earth-gate"] }, reactsTo: "self", version: { after: "@Guard[4|self:yes]", sub: [["your square becomes Difficult Terrain (EoE)", "your square becomes @Template[emanation|distance:0|at:self|one:yes|difficult:yes|expire:eoe|quick:yes]{Difficult Terrain} (EoE)"]] }, automation: "gold", automationNote: "the passive is the Effect Living Stone (Earth Gate), from Channel Elements: its +1 AD and +1 Steadiness turn on and off by themselves with solid ground (flying, swimming, climbing, a Zone that isn't solid ground) and Heavy armor; standing on a creature by hand. The Interrupt is offered by itself in the Reactions message when a [Strike] would damage you while your Earth Gate is active (the damage waits); Use: 4 Guard before it lands; v0.0.864: the button on its Effect makes your square Difficult Terrain until the end of the encounter." }
  },
  {
    name: "Heat Haze",
    category: "Kineticist Feature",
    level: 1,
    structure: 2,
    flavor: "Shimmering smoke pours from your shoulders, then detonates in a ring of flame.",
    frequency: "Encounter",
    cost: "0 or 1 AP",
    traits: ["kineticist", "power", "area", "save", "magical"],
    area: "2 Emanation",
    target: "All creatures in the Area (allies included)",
    body: [{ label: "Requirement", text: "Your Fire Gate is active." }],
    blocks: [
      { heading: "0 AP", body: [{ label: "Effect", text: "Toggle while your **Fire Gate** is active, with no Area and no Save: smoke and shimmering heat rise off you, so you give **Medium Cover** (instead of Low Cover) to creatures behind you. It doesn't spend the Encounter use." }], foundry: { noArea: true, noFrequency: true, fx: { all: ["{{fx:Heat Haze (Smoke)}}"] } } },
      {
        heading: "1 AP",
        body: [
          { label: "Save", text: "Instinct" },
          { label: "Tier 1", text: "[V] 1d12! + 1d4! Fi." },
          { label: "Tier 2", text: "[V] 1d8! + 1d4! Fi." },
          { label: "Tier 3", text: "[V] 1d6! Fi." },
          { label: "Effect", text: "The Area becomes [HT: Turn]: [V] 1d4! Fi (1 round)." }
        ],
        foundry: { fx: { all: ["{{fx:Heat Haze}}"] } }
      }
    ],
    foundry: { img: "icons/svg/explosion.svg", folder: "Kineticist (Playtest)", areaCfg: { targets: "all", keep: true, rounds: 1 },
      // v0.0.885 (Lucas, Ash Cult playtest: "Actions of the gates arent active should be blocked"; book, Kineticist: a Gate's Feature works while that Gate is active)
      rules: [{ ruleType: "limits", blocksActions: true, when: ["action:name:heat-haze", { not: "self:effect:fire-gate" }] }],
      automation: "gold", automationNote: "Blocked unless the Fire Gate is active (v0.0.885). 1 AP 2 Emanation Instinct Save, damage, and 1-round [HT: Turn] Zone run automatically; the Zone reaches you only if you chose You too (as the Save does). 0 AP (v0.0.869-871): puts Heat Haze (Smoke) on you, with no Area (noArea): Medium cover while the Fire Gate is active; used again, it switches it off at no cost (a Toggle). v0.0.872: the toggle doesn't spend the Encounter use (noFrequency)." }
  },
  {
    name: "Fault Line",
    category: "Spell",
    level: 1,
    structure: 2,
    ranks: "Earth 1 • Alteration 1",
    flavor: "The ground splits along a jagged seam and heaves upward.",
    frequency: "Round",
    cost: "2 or 3 AP",
    traits: ["power", "save", "area", "spell"],
    distance: "4 sq.",
    target: "All creatures in the Area",
    body: [{ label: "Save", text: "Body" }],
    blocks: [
      {
        heading: "2 AP",
        area: "Line 4",
        body: [
          { label: "Tier 1", text: "[V] 1d8! Bl; Prone." },
          { label: "Tier 2", text: "[V] 1d6! Bl." },
          { label: "Tier 3", text: "[V] 1d4! Bl." },
          { label: "Effect", text: "The Line becomes Difficult Terrain (2 rounds)." }
        ],
        foundry: { fx: { all: ["{{fx:Fault Line}}"] } }
      },
      {
        heading: "3 AP",
        area: "Line 6",
        body: [
          { label: "Tier 1", text: "[V] 1d8! Bl; Prone." },
          { label: "Tier 2", text: "[V] 1d6! Bl." },
          { label: "Tier 3", text: "[V] 1d4! Bl." },
          { label: "Effect", text: "For 2 rounds, the Line becomes Difficult Terrain, and you raise a **Stone Slab** [Wall: Full 1, 5 or 2 AP] in one empty square of the Line (it ends with the Line)." }
        ],
        // v0.0.878 (E5): the Stone Slab button (in:area: a square of this Line; it goes with the Line; its Defense is the Power DC)
        foundry: { fx: { all: ["{{fx:Fault Line}}"] }, sub: [["Stone Slab", "@Place[{{npc:Stone Slab}}|in:area|defense:action]{Stone Slab}"]] }
      }
    ],
    overcast: { school: ["echo", "safe"], stretches: [{ surge: 1, text: "Raise a @Place[{{npc:Stone Slab}}|in:area|defense:action]{Stone Slab} in an empty square of the Line (a second one on the 3 AP Version, and both stay; it ends with the Line)." }] },
    foundry: { img: "icons/svg/ruins.svg", folder: "Spells", areaCfg: { targets: "all", keep: true, rounds: 2 }, automation: "gold", automationNote: "Body Save, damage, Prone and the 2-round Difficult Terrain Line run automatically; the Line starts on a square within 4; the Stone Slab buttons place each slab in the Line (the Overcast's Surge is paid by hand)." }
  },
  {
    name: "Stonebind",
    category: "Spell",
    level: 1,
    structure: 2,
    ranks: "Earth 1 • Alteration 1",
    flavor: "Coarse sand crusts around their ankles and drags at their stance.",
    frequency: "Round",
    cost: "1 AP",
    traits: ["power", "save", "focus", "spell"],
    distance: "4 sq.",
    target: "One creature",
    body: [
      { label: "Save", text: "Body" },
      { label: "Tier 1", text: "Hindered and Steadiness −2 (2 rounds)." },
      { label: "Tier 2", text: "Hindered and Steadiness −1 (1 round)." },
      { label: "Tier 3", text: "No effect." },
      { label: "Effect", text: "One square the target occupies, chosen by you, on solid ground becomes Difficult Terrain (2 rounds)." }
    ],
    overcast: { school: ["carry", "echo"], stretches: [{ surge: 1, text: "Target a second creature adjacent to the first and within Distance." }] },
    foundry: { img: "icons/svg/net.svg", folder: "Spells", version: { sub: [["Hindered and Steadiness −2 (2 rounds)", "@Condition[hindered|rounds:2]{Hindered} and @Effect[{{fx:Stonebind}}|who:targets|value:2|rounds:2]{Steadiness −2} (2 rounds)"], ["Hindered and Steadiness −1 (1 round)", "@Condition[hindered|rounds:1]{Hindered} and @Effect[{{fx:Stonebind}}|who:targets|value:1|rounds:1]{Steadiness −1} (1 round)"], ["One square the target occupies, chosen by you, on solid ground becomes Difficult Terrain (2 rounds).", "One square the target occupies, chosen by you, on solid ground becomes @Template[emanation|distance:0|at:target|one:yes|difficult:yes|rounds:2|quick:yes]{Difficult Terrain} (2 rounds)."]] }, automation: "gold", automationNote: "the Body Save, then Hindered and Steadiness −2 (2 rounds) on a Tier 1, Hindered and Steadiness −1 (1 round) on a Tier 2; v0.0.864: the button on its Effect makes the target's square Difficult Terrain (2 rounds). Its Overcast (not usable at Affinity 1); by hand: its own stretch." }
  },
  {
    name: "Heat Shimmer",
    category: "Spell",
    level: 1,
    structure: 2,
    ranks: "Fire 1 • Alteration 1",
    flavor: "The air warps like a desert road at noon; anyone who stops moving starts to blister.",
    frequency: "Round",
    cost: "2 AP",
    traits: ["power", "area", "focus", "spell"],
    distance: "6 sq.",
    area: "2 Burst",
    body: [
      { label: "Effect", text: "For 1 round, the Area is [OT: Obscured], and whenever a creature inside it spends AP on an Action on their turn during which they don't leave their square, they take [V] 2 Fi after the Action resolves." }
    ],
    overcast: { school: ["carry", "echo", "safe"] },
    foundry: { img: "icons/svg/aura.svg", folder: "Spells", areaCfg: { targets: "all", keep: true, rounds: 1 }, version: { fx: { all: ["{{fx:Heat Shimmer}}"] } }, automation: "gold", automationNote: "the 2 Burst Zone (1 round): [OT: Obscured] for everyone; a creature inside it has Shimmering Heat, and after they spend AP on an Action on their turn during which they don't leave their square, a [V] 2 Fi damage card targets them. By hand: its Overcast (not at Affinity 1)." }
  },
  {
    name: "Weapon Infusion",
    category: "Talent",
    level: 1,
    structure: 2,
    talent: true,
    flavor: "You shape raw power into a blade, spear, or hurled javelin.",
    frequency: "Round",
    cost: "0 AP",
    traits: ["focus"],
    target: "You",
    // v0.0.875 (E7): the draft's "choose one" as one Version per form (Channel Elements' shape); each puts its Effect on the user until its next
    // [Power, Strike] Action ends. Draft text: "Your next [Power, Strike] Action this turn takes a weapon form—choose one: Reach (...); or Thrown (...)."
    blocks: [
      { heading: "Reach", body: [{ label: "Effect", text: "Your next [Power, Strike] Action this turn has a Distance of 2 sq., loses [Ranged] and gains [Melee]." }], foundry: { fx: { all: ["{{fx:Weapon Infusion (Reach)}}"] } } },
      { heading: "Thrown", body: [{ label: "Effect", text: "On your next [Power, Strike] Action this turn, you can use a Distance of 4 / 8 / 12 sq. instead of its own; if you do, it loses [Melee] and gains [Ranged]. On a Tier 3, the target is Pushed 1." }], foundry: { fx: { all: ["{{fx:Weapon Infusion (Thrown)}}"] }, sub: [["@Move[pushed|distance:1]", "Pushed 1"]] /* no button here: the Push is on the next Action's card */ } }
    ],
    foundry: { img: "icons/svg/sword.svg", folder: "Kineticist (Playtest)", automation: "silver", automationNote: "the form's pick (a Version); its Effect on you until your next [Power, Strike] Action this turn ends: Reach sets the Distance to 2 sq. and swaps [Ranged] for [Melee]; Thrown asks whether the Action is thrown (a Distance of 4 / 8 / 12 sq., [Ranged] instead of [Melee]) or stays as it is, and adds a Push 1 button to the card. By hand: press the Push only on Tier 3." }
  }
];

export function registerParty1Classes({ add, sec, OOC, U }) {
  add("classes", "class", "Weaponmaster", "icons/svg/sword.svg", {
    description: "<p>A Weaponmaster wins through steel, footwork, and hard-drilled technique. You force openings with practiced maneuvers and punish every slip in a foe's guard. (Levels 1 and 2 are written.)</p>",
    category: "Class",
    flavor: "Master the fundamentals and every blow tells.",
    choiceA: ["body", "instinct"], choiceB: ["body", "instinct"],
    healthHigh: 28, healthLow: 14, stepHigh1: 0, stepLow1: 0, stepHigh2: 0, stepLow2: 0, stepHigh3: 0, stepLow3: 0, bodyMult: 0, mindMult: 0, rallyMod: 6,
    modHigh: 2, modLow: 1, modOrder: "weapon", defensePoints: 2, speedMod: 0, features: [],
    repertoire: [], escPassives: [], escActives: [],
    levels: [
      {
        sections: [
          sec("wm1attr", "Attribute increases", "attr", { pairs: [["body", ""], ["instinct", ""]] }),
          sec("wm1core", "Features", "items", { mode: "granted", items: U(["Follow-Through", "Weaponmaster's Basic Attack"]) }),
          sec("wm1train", "Weapon Training", "items", { items: U(["Master of One", "Jack of Trades"]), quick: U(["Master of One"]) }),
          sec("wm1fund", "Fundamentals", "items", { pick: 2, items: U(["Through the Press", "Brutish Grip", "Press the Advantage", "Second Wind", "Cutting Feint", "Iron Nerve"]), quick: U(["Through the Press", "Brutish Grip"]) }),
          sec("wm1skill", "Skill Talent", "talent", { category: "skill" })
        ]
      },
      { sections: [sec("wm2core", "Features", "items", { mode: "granted", items: U(["Battle Rhythm"]) }), sec("wm2talent", "Combat Talent", "talent", { category: "combat" }), sec("wm2fund", "Fundamental", "items", { items: U(["Through the Press", "Brutish Grip", "Press the Advantage", "Second Wind", "Cutting Feint", "Iron Nerve"]) })] }, { sections: [] }, { sections: [] }
    ]
  });

  add("classes", "class", "Witch", "icons/svg/eye.svg", {
    description: "<p>A hexer and debuff caster who opens one Path and two Schools at Affinity 1, sustaining curses with Hold the Hex and punishing afflicted foes with Feed on Misery. (Playtest draft: levels 1 and 2.)</p>",
    category: "Class",
    flavor: "One crooked look is enough to unravel them.",
    choiceA: ["mind", "appeal"], choiceB: ["body", "instinct"],
    healthHigh: 24, healthLow: 12, stepHigh1: 0, stepLow1: 0, stepHigh2: 0, stepLow2: 0, stepHigh3: 0, stepLow3: 0, bodyMult: 0, mindMult: 0, rallyMod: 5,
    modHigh: 2, modLow: 1, modOrder: "power", defensePoints: 1, speedMod: 0, features: [],
    magic: { paths: 1, schools: 2 },   // book: one Path and two Schools at Affinity 1
    repertoire: [], escPassives: [], escActives: [],
    levels: [
      {
        sections: [
          sec("wit1attr", "Attribute increases", "attr", { pairs: [["mind", ""], ["body", "instinct"]] }),
          sec("wit1core", "Features", "items", { mode: "granted", items: U(["Hexing Stare", "Lay a Hex", "Hold the Hex", "Feed on Misery"]) }),
          sec("wit1spells", "Spells", "magic", { pick: 3, quick: U(["Crooked Step", "Borrowed Pace", "Frays of Sleep"]) }),
          sec("wit1skill", "Skill Talent", "talent", { category: "skill" })
        ]
      },
      { sections: [sec("wit2core", "Features", "items", { mode: "granted", items: U(["Coven's Due"]) }), sec("wit2talent", "Combat Talent", "talent", { category: "combat" }), sec("wit2ooc", "Out-of-Combat Spell", "items", { items: OOC })] }, { sections: [] }, { sections: [] }
    ]
  });

  add("classes", "class", "Kineticist", "icons/svg/fire.svg", {
    description: "<p><strong>Complexity:</strong> ★★★★☆ (High)</p><p>The Kineticist fights in stances. At the start of an encounter you open one of your Gates with Channel Elements, which turns on its Gate Feature, its Elemental Blast, and the spells of that element. Dual Gate Kineticists switch Gates mid-fight to change posture, while Single Gate Kineticists commit to one element for extra Surge, stronger Overcast, and a second use of their Gate's Encounter ability.</p><h3>Gates</h3><p>A Kineticist opens Gates to the elements. Each Gate gives you Affinity 1 in its elemental Path (Earth, Fire, Air, or Water) and lets you cast spells of that Path without meeting their School requirements. Choose one:</p><ul><li><strong>Dual Gate:</strong> Open two Gates.</li><li><strong>Single Gate:</strong> Open one Gate. You gain +1 starting Surge, count as 1 Affinity higher in that Path for Overcast once it is 2 or higher, and gain 2 uses per encounter of that Gate's Encounter Action.</li></ul><p>You know one spell for each Gate you open.</p><h3>Channeling</h3><p>Channel Elements activates one of your open Gates until the end of the encounter. While a Gate is active, you can use its Gate Feature, its Elemental Blast, and spells of that Gate's Path.</p>",
    category: "Class",
    flavor: "You open inner Gates to pull earth, fire, air, or water straight into the fight.",
    choiceA: ["body", "instinct"], choiceB: ["mind", "appeal"],
    healthHigh: 30, healthLow: 15, stepHigh1: 0, stepLow1: 0, stepHigh2: 0, stepLow2: 0, stepHigh3: 0, stepLow3: 0, bodyMult: 0, mindMult: 0, rallyMod: 7,
    modHigh: 2, modLow: 1, modOrder: "either", defensePoints: 2, speedMod: 0, features: [],
    magic: { pathOnly: true },   // book: its Gates open its Paths (the "groups" section); no Schools
    repertoire: [], escPassives: [], escActives: [],
    levels: [
      {
        sections: [
          sec("kin1attr", "Attribute increases", "attr", { pairs: [["body", ""], ["mind", "appeal"]] }),
          sec("kin1core", "Features", "items", { mode: "granted", items: U(["Channel Elements", "Gate Spells"]) }),
          // The Gates as one section of groups (classlevels.mjs, kind "groups"; book, Kineticist): Dual Gate opens two, Single Gate one; an open
          // Gate gives its Elemental Blast and Gate Feature and offers its spells: two are chosen with Dual Gate, one with Single Gate (v0.0.937: one for each rank)
          sec("kin1gates", "Gates", "groups", { pick: 2, pickTitle: "Spells", note: "Air and Water are not written yet",
            modes: [{ id: "dual", name: "Dual Gate", groups: 2, text: "two Gates." },
              { id: "single", name: "Single Gate", groups: 1, pick: 1, text: "one Gate, and with it 1 more starting Surge, 1 Affinity higher in that Path for Overcast once it is 2 or higher, and 2 uses an encounter of its Encounter Action." }],
            groups: [{ id: "earth", name: "Earth", grants: U(["Elemental Blast (Earth)", "Living Stone"]), byMode: { single: U(["Single Gate (Earth)"]) }, items: U(["Fault Line", "Stonebind"]) }, { id: "fire", name: "Fire", grants: U(["Elemental Blast (Fire)", "Heat Haze"]), byMode: { single: U(["Single Gate (Fire)"]) }, items: U(["Heat Shimmer"]) }],
            quick: U(["Fault Line", "Heat Shimmer"]) }),
          sec("kin1skill", "Skill Talent", "talent", { category: "skill" })
        ]
      },
      { sections: [sec("kin2core", "Features", "items", { mode: "granted", items: U(["Gates Thrown Wide"]) }), sec("kin2talent", "Combat Talent", "talent", { category: "combat" }), sec("kin2ooc", "Out-of-Combat Spell", "items", { items: OOC })] }, { sections: [] }, { sections: [] }
    ]
  });
}

export function registerParty1Pcs({ pc }) {
  // v0.0.837 (Lucas, 2026-12-18): their pictures (art/pcs). Durnik, Tirza and Ragde are Dynamic Token Ring subjects (ring: true); Thaugrim's has its frame drawn in.
  // v0.0.909 (Lucas, 2026-12-22): legal by the book, no Combat Talent (a level 1 PC has none; the Talents stay in the compendium), Mastery 10 only for
  // Thaugrim here, Sylwen and Tobin (content.mjs). Tirza has no Skill Talent: none is written for Arcana or Insight.
  // 1. Durnik Hearthguard (Dwarf Paladin, Round Shield + Fists, Milanese Harness (v0.0.893))
  pc({
    name: "Durnik Hearthguard (level 1)", token: "Durnik",
    img: "systems/twod12/art/pcs/durnik.webp", ring: true, folk: "Dwarf", folkFeature: "Rooted Line",
    skills: { medicine: 2, religion: 1 }, knowledge: ["Oaths and wards", "Dwarven clans"],
    skillTalent: "Sworn Before the Gods", cls: "Paladin", attrs: ["body", "mind"], lead: "power", health: "vigor",
    level2: { pal2talent: "Interpose", pal2skill: "Strong Back" },
    picks: { 1: { pal1hall: "Lay On Hands", pal1react: "Shield of Faith" } },
    weapon: "Round Shield", armor: "Milanese Harness"
  });

  // 2. Thaugrim (Dwarf Weaponmaster, Mattock "Matilda" (v0.0.857: was the placeholder Greatpick; Mastery 10 unlocks Raven's Beak), Field Harness (v0.0.893))
  pc({
    name: "Thaugrim (level 1)", token: "Thaugrim",
    img: "systems/twod12/art/pcs/thaugrim.webp", folk: "Dwarf", folkFeature: "Stone Blood",
    skills: { athletics: 2, craft: 1 }, knowledge: ["Mining and stonework", "Weaponcraft"],
    skillTalent: "Strong Back", cls: "Weaponmaster", attrs: ["body", "instinct"], lead: "weapon", health: "vigor",
    level2: { wm2talent: "Cleave Through", wm2fund: "Iron Nerve" },
    picks: { 1: { wm1train: "Master of One", wm1fund: ["Through the Press", "Brutish Grip"] } },
    weapon: "Mattock", weaponMastery: 10, start: "Master of One", weaponName: 'Mattock "Matilda"', armor: "Field Harness"
  });

  // 3. Tirza (Human [Orc flavor] Witch, Crooked Step / Borrowed Pace / Frays of Sleep, Buff Coat (v0.0.893), NO weapon)
  pc({
    name: "Tirza (level 1)", token: "Tirza",
    img: "systems/twod12/art/pcs/tirza.webp", ring: true, folk: "Human", folkFeature: "Quick Study",
    skills: { arcana: 2, insight: 1 }, knowledge: ["Curses and hexes", "Old folklore"],
    chosen: ["mind", "appeal"], cls: "Witch", attrs: ["mind", "instinct"], lead: "power", health: "resolve", defense: ["wd"],
    level2: { wit2talent: "Veiled Cast", wit2ooc: "Waymark" },
    picks: { 1: { wit1spells: ["Crooked Step", "Borrowed Pace", "Frays of Sleep"] } },
    weapon: "", armor: "Buff Coat",
    magic: { paths: { astral: 1 }, schools: { thaumaturgy: 1, enchantment: 1 } }
  });

  // 4. Ragde (Human Earth + Fire Kineticist, Fault Line / Heat Shimmer, Gambeson (v0.0.893), NO weapon)
  pc({
    name: "Ragde (level 1)", token: "Ragde",
    img: "systems/twod12/art/pcs/ragde.webp", ring: true, folk: "Human", folkFeature: "Push Through",
    skills: { athletics: 2, survival: 1 }, knowledge: ["Elemental planes", "Volcanic stone"],
    skillTalent: "Strong Back", chosen: ["body", "instinct"], cls: "Kineticist", attrs: ["body", "mind"], lead: "power", health: "vigor",
    level2: { kin2talent: "Weapon Infusion", kin2ooc: "Lodestone Anchor" },
    picks: { 1: { kin1gates: { mode: "dual", groups: ["earth", "fire"], items: ["Fault Line", "Heat Shimmer"] } } },
    weapon: "", armor: "Gambeson",
    magic: { paths: { earth: 1, fire: 1 }, schools: {} }
  });
}

export function registerParty1Effects({ add, fxSys, track = () => {} }) {
  // v0.0.936 (book, Chapter 19): Follow-Through, on the user, aimed at the creature the maneuver hit; the next [Weapon, Strike] Action ends it, whoever it targets
  const WS = ["action:trait:weapon", "action:trait:strike"];
  add("effects", "effect", "Follow-Through (Boon)", "icons/svg/sword.svg", fxSys(
    "<p>Your next [Weapon, Strike] Action this turn against the target gains 1 Boon and deals 1 + [E] more damage on Tier 2 or 3. If that Action doesn't target it, this is lost.</p>",
    [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [...WS, "target:is:aim"] },
     { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1 + @self.escalation", asAction: true, tiers: [2, 3] }], when: [...WS, "target:is:aim"] }],
    { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: WS, lastsThroughIt: true } }, appliedToUser: true }), "Weaponmaster (Playtest)");
  track();

  // v0.1.35 (Battle Rhythm): given with Follow-Through's Effect, aimed at the same creature and ended by the same Action
  add("effects", "effect", "Battle Rhythm (Ready)", "icons/svg/upgrade.svg", fxSys(
    "<p>If your next [Weapon, Strike] Action this turn gets a Tier 2 or 3 against the target, your Escalation increases by 1, once an encounter.</p>",
    [{ ruleType: "atMoment", moment: "actionRoll", does: "raisesEscalation", when: [...WS, { atLeast: ["action:tier", 2] }, "target:is:aim", "user:is:self"] }],
    { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: WS, lastsThroughIt: true } }, appliedToUser: true }), "Weaponmaster (Playtest)");
  track();

  // v0.0.863 (Lucas, 2026-12-18, "Build E1 to E3"; E3): Mind Needle's Strained line, on the target: its Cover is 1 level lower against the
  // Actions of the creatures it is an enemy of, its origin's excepted (automation.mjs coverLoweredOn)
  add("effects", "effect", "Mind Needle (Exposed)", "icons/svg/lightning.svg", fxSys(
    "<p>Your Cover against the Actions of its origin and their allies is reduced by 1 level (EoT).</p>",
    [{ ruleType: "rolls", whoseRolls: "againstThem", ignores: { oneCoverLevel: true }, when: ["user:enemy"] }],
    { negative: true, ends: { duration: { until: "endOfTurn" } } }), "Spells");
  track();

  // v0.0.875 (E7, Lucas: "Build with the warning"): Reach Spell and Weapon Infusion, on the user until its next matching Action this turn ends
  // v0.0.881 (Lucas, 2026-12-19: "Reach Spell didnt automatically remove after using the next actions. Same with weapon infusion"; "When the Action
  // resolves"): they end once the changed Action is rolled (its Distance and traits are read before); Weapon Infusion (Thrown) still lasts through it,
  // its Tier 3 Push is read when the damage is rolled
  const NEXT = (when, through = false) => ({ ends: { duration: { until: "endOfTurn" }, theyUseAction: { when, ...(through ? { lastsThroughIt: true } : {}) } }, appliedToUser: true });
  const PS = ["action:trait:power", "action:trait:strike"];
  add("effects", "effect", "Reach Spell", "icons/svg/target.svg", fxSys(
    "<p>Your next [Spell] Action this turn has double its Distance (with range bands, only the first band doubles).</p>",
    [{ ruleType: "changesAction", what: "distance", times: 2, when: ["action:trait:spell"] },
     { ruleType: "changesAction", what: "actionLine", line: "Reach Spell: its Distance is doubled.", when: ["action:trait:spell"] }],
    NEXT(["action:trait:spell"])), "Witch (Playtest)");
  track();
  // v0.0.883: Lay a Hex, the Witch's: the next [Spell] Action this turn gains [Witch] (a hex Hold the Hex can extend), then it ends
  add("effects", "effect", "Lay a Hex", "icons/svg/eye.svg", fxSys(
    "<p>Your next [Spell] Action this turn gains the [Witch] trait.</p>",
    [{ ruleType: "changesAction", what: "traits", gains: ["witch"], when: ["action:trait:spell"] },
     { ruleType: "changesAction", what: "actionLine", line: "Lay a Hex: it has the [Witch] trait.", when: ["action:trait:spell"] }],
    NEXT(["action:trait:spell"])), "Witch (Playtest)");
  track();
  add("effects", "effect", "Weapon Infusion (Reach)", "icons/svg/sword.svg", fxSys(
    "<p>Your next [Power, Strike] Action this turn has a Distance of 2 sq., loses [Ranged] and gains [Melee].</p>",
    [{ ruleType: "changesAction", what: "distance", setTo: "2", when: PS },
     { ruleType: "changesAction", what: "traits", gains: ["melee"], loses: ["ranged"], when: PS },
     { ruleType: "changesAction", what: "actionLine", line: "Weapon Infusion (Reach): Distance 2 sq., [Melee] instead of [Ranged].", when: PS }],
    NEXT(PS)), "Kineticist (Playtest)");
  track();
  add("effects", "effect", "Weapon Infusion (Thrown)", "icons/svg/sword.svg", fxSys(
    "<p>Your next [Power, Strike] Action this turn can have a Distance of 4 / 8 / 12 sq. instead of its own; if it does, it loses [Melee] and gains [Ranged]. On Tier 3 the target is Pushed 1.</p>",
    [{ ruleType: "changesAction", what: "distance", setTo: "4/8/12", optional: true, when: PS },
     { ruleType: "changesAction", what: "traits", gains: ["ranged"], loses: ["melee"], optional: true, when: PS },
     { ruleType: "changesAction", what: "actionLine", line: "Weapon Infusion (Thrown): it can have a Distance of 4 / 8 / 12 sq., [Ranged] instead of [Melee]; on Tier 3, the target is @Move[pushed|distance:1]{Pushed 1}.", when: PS }],
    NEXT(PS, true)), "Kineticist (Playtest)");
  track();

  add("effects", "effect", "Heat Shimmer", "icons/svg/aura.svg", {
    description: "<p>Shimmering heat (1 round): the Area is [OT: Obscured] (In, Out and Through). Whenever a creature inside it spends AP on an Action on their turn during which they don't leave their square, they take [V] 2 Fi after the Action resolves.</p>",
    where: "onMap",
    zone: { area: "fromAction", shape: "burst", size: 2, inside: [
      { row: "obscuringTerrain", affects: "everyone", alsoOrigin: true, level: "obscured", directions: ["in", "out", "through"] },
      { row: "givesEffect", affects: "everyone", alsoOrigin: true, effect: { uuid: uuidOf("effects", "Shimmering Heat"), name: "Shimmering Heat" } }   // v0.0.788
    ], outlineColor: "#d9822b", fillColor: "#d9822b" },
    ends: { duration: { until: "rounds", rounds: 1 }, originPlacesAgain: true }
  }, "Spells");
  track();

  // v0.0.788 (Lucas, "Approve all"): what Heat Shimmer's Zone gives a creature inside it: the actionUse moment's damage after a non-moving Action
  add("effects", "effect", "Shimmering Heat", "icons/svg/fire.svg", fxSys(
    "<p>While you are inside Heat Shimmer: whenever you spend AP on an Action on your turn during which you don't leave your square, you take [V] 2 Fi after it resolves.</p>",
    [{ ruleType: "atMoment", moment: "actionUse", does: "damage", dice: "2", pool: "B", subtype: "Fi", when: [{ not: "action:moved-user" }, { atLeast: ["action:paid", 1] }, "user:is:self", "self:own-turn"] }], { negative: true }
  ), "Spells");
  track();

  add("effects", "effect", "Heat Haze", "icons/svg/explosion.svg", {
    description: "<p>Blazing haze (1 round): Hazardous Terrain [HT: Turn]: [V] 1d4! Fi for every creature inside, and for you only if you chose to be affected (Chapter 3, Emanation: your choice holds for the area as long as it lasts).</p>",
    where: "onMap",
    zone: { area: "fromAction", shape: "emanation", size: 2, inside: [{ row: "hazardousTerrain", affects: "everyone", patterns: ["turn"], damage: [{ dice: "1d4!", pool: "B", subtype: "Fi" }] }], outlineColor: "#e8582a", fillColor: "#e8582a" },
    ends: { duration: { until: "rounds", rounds: 1 } }
  }, "Kineticist (Playtest)");
  track();

  add("effects", "effect", "Fault Line", "icons/svg/ruins.svg", {
    description: "<p>Ruptured earth (2 rounds): Difficult Terrain for every creature.</p>",
    where: "onMap",
    zone: { area: "fromAction", shape: "line", size: 4, inside: [{ row: "difficultTerrain", affects: "everyone", alsoOrigin: true }], outlineColor: "#8b6d4b", fillColor: "#8b6d4b" },
    ends: { duration: { until: "rounds", rounds: 2 }, originPlacesAgain: true }
  }, "Spells");
  track();

  // v0.0.862 (automating Party 1): the Kineticist's active Gate, one at a time (Channel Elements' Mode gives it; the exclusiveGroup ends the other,
  // which replaces v0.0.787's "ends when you use Channel Elements"). The Earth Gate is v0.0.788's Living Stone (Earth Gate), its name kept; Living
  // Stone's Interrupt asks for it
  const GATE = { exclusiveGroup: "kineticist-gate", exclusiveGroupMax: 1 };
  add("effects", "effect", "Living Stone (Earth Gate)", "icons/svg/mountain.svg", fxSys(
    "<p>Your Earth Gate is active (Channel Elements). Living Stone: while you are on solid ground and wear no Heavy armor, +1 Armor Defense and +1 Steadiness, and you can use its Interrupt. Standing on a creature isn't solid ground: switch it off by hand. It ends at the end of the encounter or when you switch Gates.</p>",
    [
      { ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", when: ["self:solid-ground", { not: "self:armor:heavy" }] },   // v0.0.788
      { ruleType: "stats", stat: "defense", defense: "steadiness", amount: 1, countsAs: "bonus", when: ["self:solid-ground", { not: "self:armor:heavy" }] }
    ],
    { ends: { duration: { until: "endOfEncounter" } }, ifAppliedAgain: GATE, appliedToUser: true }
  ), "Kineticist (Playtest)");
  track();
  add("effects", "effect", "Fire Gate", "icons/svg/fire.svg", fxSys(
    "<p>Your Fire Gate is active (Channel Elements): you can use Heat Haze. It ends at the end of the encounter or when you switch Gates.</p>",
    [],
    { ends: { duration: { until: "endOfEncounter" } }, ifAppliedAgain: GATE, appliedToUser: true }
  ), "Kineticist (Playtest)");
  track();
  // v0.0.869 (E15): Heat Haze's 0 AP toggle: Medium cover given while the Fire Gate is active (its rule reads the Gate: off without it); v0.0.871: a Toggle (used again: switched off)
  add("effects", "effect", "Heat Haze (Smoke)", "icons/svg/fire.svg", fxSys(
    "<p>Smoke and shimmering heat rise off you: while your Fire Gate is active, you give Medium cover (instead of Low cover) to creatures behind you. A Toggle: use Heat Haze's 0 AP again to switch it off, at no cost and at any time.</p>",
    [{ ruleType: "stats", stat: "coverGiven", coverLevel: "medium", when: ["self:effect:fire-gate"] }],
    { ends: { duration: { until: "endOfEncounter" } }, ifAppliedAgain: { toggles: true }, appliedToUser: true }
  ), "Kineticist (Playtest)");
  track();

  // v0.0.862: Stonebind's Steadiness penalty, its value and its length on each Tier's chip (v0.1.10: one Effect for both)
  add("effects", "effect", "Stonebind", "icons/svg/net.svg", fxSys(
    "<p>Your Steadiness is reduced by this Effect's value.</p>",
    [{ ruleType: "stats", stat: "defense", defense: "steadiness", amount: -1, timesValue: true, countsAs: "bonus" }],
    { negative: true, ends: { duration: { until: "rounds", rounds: 1 } }, hasValue: true, maxValue: 2 }
  ), "Spells");
  track();
  // v0.0.876 (E9), v0.1.36 (its price is damage): Crooked Step's curse (its length is on the chip: Tier 1, 2 rounds; Tier 2, 1 round; one Effect since v0.1.35) and its Tier 3 ("costs 1 extra square to start": 1 less Speed for it)
  const TOLL = { ruleType: "changesAction", what: "toll", dice: "1d10!", pool: "M", subtype: "Ps", orSquares: 1, orEffect: { uuid: uuidOf("conditions", "Prone"), name: "Prone" }, oncePer: "turn", when: ["self:own-turn"] };
  add("effects", "effect", "Crooked Step", "icons/svg/falling.svg", fxSys(
    "<p>The first time on each of your turns you move with an Action, choose one: take [R] 1d10! Ps, or fall Prone after your first square and the Action ends.</p>",
    [TOLL], { negative: true, ends: { duration: { until: "rounds", rounds: 2 } } }), "Spells");
  track();
  add("effects", "effect", "Crooked Step (Stumble)", "icons/svg/falling.svg", fxSys(
    "<p>Your next movement with an Action costs 1 extra square to start (EoT): it goes 1 square less.</p>",
    [{ ruleType: "stats", stat: "speed", amount: -1, countsAs: "bonus", when: ["action:trait:move"] },
     { ruleType: "changesAction", what: "evadeSquares", squares: -1 }],   // v0.1.36: an Evade too
    { negative: true, ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: [{ or: ["action:trait:move", "action:name:evade"] }], lastsThroughIt: true } } }), "Spells");
  track();
  // v0.0.879 (E10; Lucas, 2026-12-19: "Build both", the copy "Same as hers", the Special "Checked live", the Woven endings "Yes, that way"):
  // Borrowed Pace. On the target: its Speed can't exceed the caster's (Tier 1 also copies the caster's Prone or Hindered, with its duration); on the
  // caster: +1 Speed (Support) while the target is faster. 2 rounds, ending early when the caster goes Down or becomes Bloodied or Strained ([Woven])
  const WOVEN = { duration: { until: "rounds", rounds: 2 }, originBecomes: ["down", "strained"] }, HELD = { exclusiveGroup: "woven" };   // v0.0.937 (book, Held Magic): one [Woven] spell at a time
  const CAP = { ruleType: "stats", stat: "speed", amount: "@origin.speed", countsAs: "atMost" };
  const COPY = { ruleType: "atMoment", moment: "effectGain", does: "copiesApplied", when: ["target:is:origin", { equals: ["cause:tier", 1] }, { or: ["applied:condition:prone", "applied:condition:hindered"] }] };
  add("effects", "effect", "Borrowed Pace", "icons/svg/wing.svg", fxSys(
    "<p>Your Speed can't exceed the caster's (2 rounds, while the caster holds the spell). If it came from a Tier 1, when the caster becomes Prone or Hindered, you gain the same, for as long.</p>",
    [CAP, COPY], { negative: true, ends: WOVEN, ifAppliedAgain: HELD }), "Spells");
  track();
  add("effects", "effect", "Borrowed Pace (Pace)", "icons/svg/wing.svg", fxSys(
    "<p>+1 Speed (Support) while the creature you hold with Borrowed Pace is faster than you (2 rounds, while you hold the spell).</p>",
    [{ ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus", named: "support", when: ["self:outpaced:aim"] }],
    { ends: WOVEN, ifAppliedAgain: HELD, appliedToUser: true }), "Spells");
  track();
  // v0.0.864 (Lucas, 2026-12-19, "Build E4 and E6"; E6): Frays of Sleep's "the target's [Strike] Actions deal 3 less damage (min 0)" (v0.0.982, Lucas: "-3 damage is better"; it was 1d6), 2 rounds
  // on a Tier 1 (with its Hindered 1 and its Bane), 1 round on a Tier 2. v0.1.35: one Effect: its length is on the Tier's chip, the Bane asks for the Tier (put on by hand, it has no Tier: no Bane)
  add("effects", "effect", "Frays of Sleep", "icons/svg/sleep.svg", fxSys(
    "<p>Your [Strike] Actions deal 3 less damage, not below 0. If it came from a Tier 1, you also take 1 Bane on all Rolls.</p>",
    [{ ruleType: "rolls", whoseRolls: "theirs", when: ["action:trait:strike"], lessDamage: { dice: "3" } }, { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: [{ equals: ["cause:tier", 1] }] }],
    { negative: true, ends: { duration: { until: "rounds", rounds: 2 } } }), "Spells");
  // v0.1.49: its Overcast: its own Effect, since a Tier 3 gives it alone; its length is on each Tier's chip
  add("effects", "effect", "Frays of Sleep (No Evade)", "icons/svg/sleep.svg", fxSys("<p>You can't use Evade.</p>",
    [{ ruleType: "limits", blocksActions: true, when: ["action:name:evade"] }],
    { negative: true, ends: { duration: { until: "rounds", rounds: 2 } } }), "Spells");
  track();
}
