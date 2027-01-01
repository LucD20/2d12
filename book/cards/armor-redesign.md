# Armor (Architecture A + C): the record

**STARTED 2026-12-08 (Lucas: Armor Architecture A + C — Class sets Base Defenses, Armor gives crisp traits + active encounter defense).** One decision at a time, each waiting for Lucas. **Nothing goes into `rules-src/` or Foundry until he says so.**

## The brief (Lucas, 2026-12-07 to 12-08)

- Research in `book/research/armor-and-shields.md` (2026-11-24 + 2026-12-08 addendum) and `book/research/dodge-frontliner-and-defenses.md` (2026-12-04).
- **Direction chosen:** **Architecture A + C** — Class sets base Defense numbers cleanly (no "Armor Training + Dex cap" shell game), and **Armor** differentiates itself through crisp tactical traits and active encounter defense (zero extra AP bloat on your turn, zero new Armor Points currency).
- **Scope decision (2026-12-08):** Keep the 4 playtested classes intact (no class teardown); Armor adds **at most 1 crisp passive + 1 active/situational hook** per suit; growth comes from Talents, Special Materials, and 1 Bind Enchantment (no parallel "Armor Mastery" track).

## What armor inherits (already in the book / decided)

- **Tight math:** `+1 AD` cuts party Health loss by ~14%; Bestiary assumes current PC ADs (**Paladin 14, Scoundrel 13, Archer 12, Sorcerer 12**).
- **Ward Defense:** `11 + Power Modifier + Ward value + bonuses − penalties`.
- **Multi-subtype weapons (Knives pass, 2026-12-07):** Arming Sword & Longsword (`Slash / Pierce`), Dirk (`Pierce / Slash`), Kukri (`Slash`), Bows (`Pierce`). Narrow subtype interactions on armor make choosing Slash vs. Pierce matter immediately.
- **Unused mechanical gaps available for armor:** Tiers & Criticals (canceling Critical rows, downgrading Tier 3 → Tier 2, blocking Tier 1 chip damage), **Steadiness** (currently 0 on every PC), narrow **Damage Subtype** Resistance, and **Vigor vs. Resolve** protection.
- **Magic Surge rules (`magic-design.md`):** Medium armor costs `-1` starting Surge; Heavy armor costs `-1` starting Surge and `+1` Surge on your first spell each turn.
- **Economy (`items-economy.md`):** Mundane armor sits in one price band (10 / 25 / 40 SC); 1 Bind Enchantment per suit (Unarmored clothing/robes can hold one too).

---

## Decision 1: Base Defenses (AD / WD) & Armor Training (DECIDED 2026-12-08)

**Lucas's answer (2026-12-08):** *"If we keep the gate, it makes almost no difference than how it currently is right?"* → *"Yes, lets proceed with that. Lets focus on making for the currently classes. Paladin heavy, Archer and Rogue medium or light, Sorc light. So three to four armors."*

**DECIDED:**
- **Class sets Base Armor Defense (AD):** Paladin **14**, Scoundrel **13**, Archer **12**, Sorcerer **12**.
- **Ward Defense (WD):** unchanged (`11 + Power Modifier + Ward value`).
- **No `Armor Training` gate:** any class can wear any armor; armors are balanced horizontally by **features vs. drawbacks** (`Bulky`, `Noisy`, `Surge`).
- **Base AD always applies** (even Unarmored / in cloth; being caught unprepared simply means you have no armor feature).

---

## Decision 2: the four armors & item format (DECIDED 2026-12-08)

**Lucas's answers (2026-12-08):**
- **Gambeson** name locked; **Drop & Absorb** (Interrupt: fall Prone to halve a Vigor Strike) locked.
- **Drop one-off positive properties** (`Cushioned`, `Supple`, `Layered`, `Fluted`): write each armor's passive directly on the armor item entry; keep only shared category/drawback tags (`Light / Medium / Heavy`, `Bulky`, `Noisy`).
- **No pricing yet** (item economy not fleshed out yet).
- **Ruler check passed:** every suit sits around / slightly above a Folk feature (`0R`/`0 AP`, Encounter) and clearly below Class Hallmark Reactions (`1R`, Turn/Round) and Talents.

| Armor | Category | Drawbacks | Passive | Reaction (`0R, Encounter`) |
|---|---|---|---|---|
| **Gambeson** | Light | — | Resistance Blunt 2 | **Drop & Absorb** *(Interrupt: Vigor `[Strike]` while not Prone → fall Prone, take half Vigor damage rounded up)* |
| **Buff Coat** | Light | — | Resistance Slash 1; +1 Boon on `Break Free` and `Tumble` | **Slip Aside** *(Trigger: `[Strike]` gets Tier 1 or 2 → after Strike resolves, Evade 1)* |
| **Brigandine** | Medium | — *(−1 starting Surge)* | Resistance Pierce 2 | **Catch the Blade** *(Trigger: Melee `[Strike]` hits you → after Strike resolves, attacker Pressed 1, 1 round)* |
| **Gothic Harness** | Heavy | Bulky (−1 Speed), Noisy (1 Bane Stealth), Heavy Surge | Steadiness +1; Resistance Slash 1 | **Steel Rebound** *(Trigger: Melee `[Strike]` hits you → after Strike resolves, attacker Pushed 1 and Winded 1, 1 round)* |

---

## Decision 3: default starting armor per class (DECIDED 2026-12-08)

**Lucas's answer (2026-12-08):** *"Buff coat to archer and brigandine to scoundrel."*

- **Paladin:** Gothic Harness (Base AD 14)
- **Scoundrel:** Brigandine (Base AD 13)
- **Archer:** Buff Coat (Base AD 12)
- **Sorcerer:** Gambeson (Base AD 12)

---

## Applied to the book (2026-12-08)

- `book/rules-src/15-gear.md`: replaced `## Armor` & `### Armor Training` with Architecture A + C rules, Categories & Drawbacks (`Light`, `Medium`, `Heavy`, `Bulky`, `Noisy`), and the 4 self-contained Armor items.
- `book/cards/stage0/gear.json`: added the 4 `Armor Reaction` cards (`Drop & Absorb`, `Slip Aside`, `Catch the Blade`, `Steel Rebound`).
- `book/rules-src/02-turns.md`, `05-characters.md`, `09-glossary.md`, `10-magic.md`, `12-paladin.md`, `13-archer.md`, `16-scoundrel.md`, `17-sorcerer.md`: updated Armor Defense to class Base AD, removed `Armor Training`, added `Bulky`/`Noisy`, and added Base AD + Starting Armor to all 4 classes.
- Foundry follow-up logged in `foundry/foundry-backlog.md` ("THE ARMOR PASS").





---

## Pass 2: armor as passives only (STARTED 2026-12-14; discussion, nothing applied)

**Why:** the level 1 load (`rules-backlog.md`, "LEVEL 1 LOAD AND THE HURT STATES"; `research/level1-load*.md`, `triggers-not-buttons.md`). Lucas: "I think we have to go against the grain. Make just passives. [...] Level 1, you pick one armor and choose a passive among different passives, armors are just light, medium and heavy, and each have their own passives and drawbacks. Drawbacks are static, with some picks maybe changing it." His example: "Heavy armor, -1 Speed, -2 on Stealth Rolls, -1 to swim -> Stage 0 options: Resistance 1 Slash; Resistance 1 Blunt etc; If you are prone, Strikes vs you are doomed, but yours are as well." This reverses Decision 2's "1 crisp passive + 1 active hook" and the four 0R armor Reactions.

**A1 (Lucas, 2026-12-14: "lets begin A1"):** one armor at level 1; three categories (Light, Medium, Heavy), each with fixed drawbacks and a list of passives; the player picks one passive. **The four Reactions are not adapted** (Lucas: "I think it will be hard to adapt the reactions as passives"): the passives are written fresh.

**The conditions Claude raised (to confirm as decisions):** a passive is always on or a condition Foundry checks and applies, never a button (the Escalation Passives left for being forgotten); the lists avoid bare numbers where a rule can do the job (the trap of Talent rule T1), Lucas's Prone line being the model.

**A2 (later, its own decision):** does armor grow by Stage (Lucas's "or just do it a choice per stage"), against Decision 2's scope "no parallel Armor Mastery track; growth from Talents, Special Materials and 1 Bind Enchantment"? A1 works either way.

**A1's steps, one at a time:** (1) what a category stands for (power and drawbacks); (2) each category's fixed drawbacks; (3) how many passives a list holds; (4) the rule for a passive; (5) the passives, a few at a time.

**A1 step 1, DECIDED 2026-12-14 (Lucas: "C"):** a heavier category has bigger passives and bigger drawbacks, and the worth after drawbacks is even; each category's passives keep to one kind of play (Claude's example themes, to confirm with the lists: Light moving and slipping away; Medium answering specific threats, such as Resistances or Criticals; Heavy holding ground, such as Steadiness, Prone, being hard to move). Open from step 1: wearing no armor against Light with no drawback (settled with step 2).

**A1 step 2, DECIDED 2026-12-14 (Lucas: "I like them"):** Light: no drawback. Medium: Surge −1 to start (as decided; **replaced by Lucas, 2027-01-01: the first Surge spent on a spell costs 1 more**) and 1 Bane on Stealth. Heavy: Surge as decided (−1 to start, +1 on the first spell each turn), Speed −1, 1 Bane on Stealth, 1 Bane on Athletics to climb and swim. A passive pick may change a drawback (step 5). Donning times and sleeping in armor stay in the book's waiting box (out of a fight, loose). **Open: wearing no armor** (Lucas: "Should we instead do a unarmored penalty? Like you take -2 on AD if you are unarmored?").

**A1, no armor, DECIDED 2026-12-14 (Lucas: "Yes"):** while you wear no armor, your Armor Defense is lowered by 2 (Ward Defense unchanged). "You wear no armor when you wear no suit of Light, Medium or Heavy armor; clothes and robes are no armor" (the Bind Enchantment on robes stays). **Amends Decision 1** ("Base AD always applies, even Unarmored"). A PC rule: creatures' cards write their Armor Defense. Why: being caught without armor has stakes, and a future unarmored fighter gets a limit a Talent can lift (T1's "lifts a limit").

**A1 step 3, DECIDED 2026-12-14 (Lucas: "D"):** 3 passives per category for now (9 in all, a Folk's shape), the lists open to grow (Special Materials, or A2).

**A1 step 4, DECIDED 2026-12-14 (Lucas: "All four"):** the rule for an armor passive: (1) no button: no AP cost, no Frequency, no "you can"; (2) three shapes only: always on; while you are in a state the rules define; when a defined moment happens, an effect that always happens (each one Foundry can check and apply); (3) at most one bare number per list (a Resistance, Steadiness, Speed), the others change a rule; (4) its state or moment is a word the rules already define.

**A1 step 5, Heavy, Lucas's answers on the candidates (2026-12-14):**
- Steadiness +1: "Good". Resistance 1 (Slash, Pierce or Blunt): "Good".
- His Prone line ("While you're Prone, Strikes against you are Doomed, and so are yours"): "Good". **Going Prone by choice:** "Yes, write drop prone as a 0AP (no Move trait)": a new Basic Action (draft below; to the book with the pass).
- "Enemies can't move through your space, even when you're Bloodied, and can't Tumble past you": "Cant tumble is too strong, add doomed instead" → a Tumble roll whose path crosses your space is Doomed.
- Adjacent squares Difficult Terrain for enemies: "too strong". No Collision damage: "No". Steadiness not lowered while Bloodied: "No". Winded 1 lower: "No". A Tier 3 against you becomes Tier 2: "Too strong".
- "A smaller creature can't Grab you": "Can just be you count was 1 SR higher for grab" → for Grab, you count as 1 Size Rank higher.
- "Your Bulky doesn't apply when you Charge": "I think it is alright".

**Draft: Drop Prone** (Basic Action, At-will, 0 AP, no [Move] trait; Target: You). *Flavor:* "You throw yourself flat behind the steel." *Effect:* You fall [[Prone]]. Claude's note: at 0 AP every PC can end a turn Prone against archers (Ranged Actions against you take 1 Field Bane, Melee ones gain 1 Field Boon) and pay 1 AP to Stand next turn: a new general tactic, by design of the cost.

**Drop Prone, edited (Lucas, 2026-12-14):** "Remove 'It leaves no square, so it isn't moving, the same as Stand.'": the card's Effect is only "You fall [[Prone]]."

**Heavy's list, DECIDED 2026-12-14 (Lucas: "keep E and F, it wont hurt. We can only playtest one at a time anyway"):** five passives: Steadiness +1; while you're Prone, Strikes against you are Doomed, and so are yours; enemies can't move through your space, even when you're Bloodied, and a Tumble roll whose path crosses your space is Doomed; for Grab, you count as 1 Size Rank higher; your Bulky doesn't apply when you Charge. **Amends step 3** (Heavy holds 5, not 3). **Claude's reading, to revert if wrong:** Resistance 1 moves to Medium's list (theme: answering specific threats; Lucas raised no objection); the Size Rank line counts as a rule on Grab, not a bare number, so step 4's one-number limit holds with Steadiness as Heavy's number.

**Resistance, DECIDED 2026-12-14 (Lucas: "I think Heavy should have slashing resistance, and remove from medium, keeping blunt and pierce for medium. I feel people will not like seeing heavy not being resistant about something"):** Heavy gives Resistance Slash 1; Medium's Resistance pick is Blunt or Pierce. **Claude's reading, to revert if wrong:** Heavy's Resistance Slash 1 comes with every Heavy armor, beside its drawbacks (not a pick), so Steadiness +1 stays Heavy's one picked number.

**Medium, Lucas's answers on the candidates (2026-12-14):** Resistance 1 (Blunt or Pierce): yes, as above. Flanking gives no Field Boon against you: "too strong, reducing Field bonus from flanking by 1 is enough, meaning you can still get flanked by 4 creatures. Maybe still a bit much, as it is a situational +1 defense" (kept, to watch). A Critical against you loses its Critical row: "No, we cant simply remove features." Ranged Strikes take 1 Field Bane: "No". Break Free gains 1 Boon: "Yes". Shake Off gains 1 Boon: "No, leave for light". Vulnerable 1 lower, Pressed 1 lower, Doubles don't raise Tier 2 to 3: "No". Resistance doubled while Bloodied: "Interesting concept, but cant think of how to make it work." **So far Medium has:** Resistance 1 (Blunt or Pierce), Flanking's Field Boon against you is 1 lower, Break Free gains 1 Boon. **Light, to start with:** Shake Off gains 1 Boon. **Next (Lucas):** ideas from the armor research, or new research on real armor pieces (pauldron, chest piece, elbow...), each piece's job taken per category.

**Grab (2026-12-14):** the Heavy line "for Grab, you count as 1 Size Rank higher" leans on the Basic Grab, decided 2026-11-20 and never written (`rules-backlog.md`, "THE BASIC GRAB"). Lucas: apply it with this pass ("2"), rolling **Body or Appeal** instead of Body or Instinct ("Should we add appeal to that as well? Like seducing to grab someone? And remove Instinct"). **Heavy, Size Rank lines (Lucas: "Do one for grab, one for trip"):** two passives: "For Grab, you count as 1 Size Rank higher" and "For Trip, you count as 1 Size Rank higher" (each a rule on a Requirement, not a bare number). Heavy's list is now six.

**The armor-pieces candidates, Lucas's answers (2026-12-14; `research/armor-pieces.md`):**
- Prone line against archers (Claude: Drop Prone at 0 AP makes every ranged Strike Doomed for 1 AP of Stand): "Thats alright I think, since you will essentially be Slowed 1. Or we make it so it takes an action to drop prone. Maybe 1 AP to drop prone and 1 AP to get up is a good trade off for doomed." (Claude proposes Drop Prone at 1 AP; to confirm.)
- Light: "Your Evade can enter Difficult Terrain": "might be too strong [...] if we limit to the Evade action itself, it might be alright" → **the Evade Action** (not other cards' Evade) can enter Difficult Terrain. "When you Stand, you Evade 1": "Ok". "When you Break Free with a Tier 2 or 3, you Evade 1": "maybe Tier 3 only?" → **Tier 3 only**. "While you aren't Engaged, your Speed is 1 higher": "Ok" (Light's number).
- Medium: "While you're Grabbed, you aren't Vulnerable from it": "I like it but it seems a bit too much to remove the whole grab thing" (open: a smaller form). "A Feint against you takes 1 Bane": "Ok". "Your armor's Stealth Bane doesn't apply to Hide": asked whether Medium has a Stealth penalty (yes: step 2, 1 Bane on Stealth).
- Heavy: "Your Fists need no free hand": "Ok". "For Haul and Relocate, you count as 1 Size Rank higher": "Ok, but thats a debuff too because what if your ally wants to relocate you?" (Claude: a willing creature chooses not to count it, as Steadiness already does.)
- **Willing (Lucas, an aside):** "have we written rules about willing failing/allowing success? I feel autom apply shouldnt work but maybe being favored if you want to be hit or want to attempt failing at something." Chapter 2's Willing and Unwilling defines willing but not what a roll against a willing creature does (open; Claude's proposal in the chat of 2026-12-14).

**DECIDED 2026-12-14:** (1) **Drop Prone costs 1 AP** (Lucas: "Yes"; replaces the 0 AP draft; Basic Action, At-will, no [Move] trait, Effect: You fall [[Prone]]). (2) **Medium, the gorget** (Lucas: "Hmm... Alright, we can test it"): "While you're Grabbed, Actions against you from creatures other than the holder gain no Boon from your Vulnerable." (3) **Willing targets** (Lucas: "Yes"; logged in `rules-backlog.md`, applied with this pass in Chapter 2, Willing and Unwilling). The Size Rank lines add: "a willing creature can choose not to count it", as Steadiness does.

**The lists so far (2026-12-14):**
- **Every Heavy armor:** Resistance Slash 1, beside its drawbacks.
- **Light (5):** the Evade Action can enter Difficult Terrain; when you Stand, you Evade 1; when you Break Free with a Tier 3, you Evade 1; while you aren't Engaged, your Speed is 1 higher (the number); your Shake Off gains 1 Boon.
- **Medium (5):** Resistance 1, Blunt or Pierce (the number); Flanking's Field Boon against you is 1 lower; your Break Free gains 1 Boon; a Feint against you takes 1 Bane; the gorget line. **Medium, sixth (Lucas, 2026-12-14: "Hide: yes"):** your armor's Stealth Bane doesn't apply to Hide.
- **Heavy (8):** Steadiness +1 (the number); while you're Prone, Strikes against you are Doomed, and so are yours; enemies can't move through your space, even when you're Bloodied, and a Tumble roll whose path crosses it is Doomed; for Grab, 1 Size Rank higher; for Trip, 1 Size Rank higher; for Haul and Relocate, 1 Size Rank higher; your Bulky doesn't apply when you Charge; your Fists need no free hand.

**The pricing's fixes, DECIDED 2026-12-14 (Lucas: "all your ideas seem good"; `armor-pricing.md`, "Outliers"):** the Prone line covers Melee Strikes only; the three Size Rank lines are one pick; Heavy's built-in Resistance is Slash 2; Light's Break Free line folds into the Stand line; Shake Off gains 2 Boons; Medium's Feint line adds Tumble; Medium's Break Free Boon and the gorget are one pick; Heavy's Fists also threaten.

**The lists after the fixes:**
- **Light (4):** the Evade Action can enter Difficult Terrain; when you Stand or Break Free, you Evade 1; while you aren't Engaged, your Speed is 1 higher; your Shake Off gains 2 Boons.
- **Medium (5):** Resistance 1, Blunt or Pierce; Flanking's Field Boon against you is 1 lower; a Feint or a Tumble against you takes 1 Bane; your armor's Stealth Bane doesn't apply to Hide; against holds: your Break Free gains 1 Boon, and while you're Grabbed, Actions against you from creatures other than the holder gain no Boon from your Vulnerable.
- **Heavy (6), every Heavy armor with Resistance Slash 2:** Steadiness +1; while you're Prone, Melee Strikes against you are Doomed, and so are yours; enemies can't move through your space, even when you're Bloodied, and a Tumble roll whose path crosses it is Doomed; for Grab, Trip, Haul and Relocate, you count as 1 Size Rank higher (a willing creature can choose not to count it); your Bulky doesn't apply when you Charge; your Fists need no free hand and threaten.

**Named items (Lucas, 2026-12-14: "Players really dislike broad categories, they want named items. At least we dont have to throw all of that away, we just give each a name."):** each pick becomes a named armor of its category (Claude's reading; names proposed in the chat, from `research/historical-armor.md` and `armor-pieces.md`).

**Named armors, the shape DECIDED 2026-12-14 (Lucas: "I like those"):** each pick is a named armor; Light / Medium / Heavy is a tag that sets the drawbacks; Medium's Resistance becomes two armors (Medium 6). The names proposed: Light: Buff Coat (Speed), Arming Doublet (Stand or Break Free, Evade 1), Hunting Leathers (Evade into Difficult Terrain), Gambeson (Shake Off). Medium: Brigandine (Pierce), Lamellar (Blunt), Almain Rivet (Flanking), Coat of Plates (Feint or Tumble), Reiver's Jack (Hide), Hauberk (holds). Heavy: Field Harness (Steadiness), Gothic Harness (Prone), White Harness (no passing), Foot Combat Harness (Size Rank), Lancer's Harness (Charge), Maximilian Harness (Fists). A quick historical check on the names is running ("with an open margin for artistic view"): `research/armor-names.md`.

**Names, DECIDED 2026-12-14 (Lucas: "Yes"; `research/armor-names.md`):** Hunting Leathers → **Cuir Bouilli**; White Harness → **Milanese Harness**; Lancer's Harness kept (clear at a glance). The wrong brackets are fixed in the Flavor lines (Gambeson: no fire; Hauberk: a mail coif, not a gorget; Almain Rivet: no pauldrons; Foot Combat Harness: the pollaxe and the barrier).

**Step 2, the entries (DRAFT 2026-12-14, Claude; Flavor lines Claude's):**

*Light (no drawback)*
- **Buff Coat.** *Thick oil-tanned hide, worn by scouts and riders who need to be gone before the fight finds them.* Passive: while you aren't [[Engaged]], your [[Speed]] is 1 higher.
- **Arming Doublet.** *A padded doublet cut for movement, made to be fought in, not just worn under steel.* Passive: when you [[Stand]] or [[Break Free]], you [[Evade]] 1.
- **Cuir Bouilli.** *Hardened leather greaves and a molded breast, stiff enough to turn a thorn and a stone.* Passive: your [[Evade]] Action can enter [[Difficult Terrain]].
- **Gambeson.** *Many layers of quilted linen that bind tight over a wound and cushion what a blow leaves behind.* Passive: your [[Shake Off]] gains 2 Boons.

*Medium (Surge −1 to start; 1 Bane on Stealth)*
- **Brigandine.** *Small steel plates riveted inside heavy cloth, each one ready to catch a point.* Passive: [[Resistance, Weakness and Immunity|Resistance]] Pierce 1.
- **Lamellar.** *Hundreds of small plates laced into a rigid shell that spreads a blow across the body.* Passive: Resistance Blunt 1.
- **Almain Rivet.** *Breastplate, backplate and tassets on sliding rivets: the half-armor of pikemen who fought shoulder to shoulder.* Passive: [[Flanking]] gives creatures 1 Field Boon less against you.
- **Coat of Plates.** *Large plates under a cloth cover: a torso that doesn't twist after a feint.* Passive: a [[Feint]] or a [[Tumble]] against you takes 1 Bane.
- **Reiver's Jack.** *Small plates sewn between layers of felt and canvas: a raider's coat that doesn't ring.* Passive: your armor's Stealth Bane doesn't apply to [[Hide]].
- **Hauberk.** *A long mail shirt with its coif laced across the throat, made to keep a hand from closing on your neck.* Passive: your [[Break Free]] gains 1 Boon, and while you're [[Grabbed]], Actions against you from creatures other than the holder gain no Boon from your [[Vulnerable]].

*Heavy (Surge −1 to start, +1 on your first spell each turn; Speed −1; 1 Bane on Stealth; 1 Bane on Athletics to climb and swim; every Heavy armor: Resistance Slash 2)*
- **Field Harness.** *Full plate for the field, built for a man who means to be standing where he started.* Passive: [[Steadiness]] +1.
- **Gothic Harness.** *Fluted steel shaped for the armored fight, where the last of it happens on the ground.* Passive: while you're [[Prone]], [Melee, Strike] Actions against you are Doomed, and so are your own [Melee, Strike] Actions.
- **Milanese Harness.** *Smooth, rounded Italian plate: a wall of polished steel at the front of the line.* Passive: enemies can't move through your space, even while you're [[Bloodied]], and a [[Tumble]] roll whose path crosses your space is Doomed.
- **Foot Combat Harness.** *Tournament plate for the pollaxe at the barrier, closed and braced against being thrown down.* Passive: for [[Grab]], [[Trip]], [[Haul]] and [[Relocate]], you count as 1 Size Rank higher (a willing creature can choose not to count it).
- **Lancer's Harness.** *Plate with a lance rest and the weight forward, made for the moment of impact.* Passive: your Bulky doesn't apply when you [[Charge]].
- **Maximilian Harness.** *Fluted plate down to heavy gauntlets that can close on a blade or a face.* Passive: your [[Fists]] need no free hand, and you [[Flanking|threaten]] every enemy within 1 square as if your Fists were a Melee weapon.

**APPLIED TO THE BOOK 2026-12-14 (Lucas: "Yes"; branch `pack-armor-passives`):** Chapter 15's Armor section rewritten (the categories table, the drawbacks Bulky, Noisy and the new Stiff, the 16 armors with their passives and Flavor lines, the −2 for no armor); Chapter 6 Drop Prone and Grab; Chapter 2 the willing rule and the Defenses line; the glossary; the Paladin's starting armor. Wording settled while writing (Claude's, to revert if wrong): the Athletics drawback is named **Stiff**; **Noisy** covers every Stealth Check; Reiver's Jack reads "Noisy doesn't apply to your Hide"; Cuir Bouilli adds "Other Evades (one a card gives you) can't"; Foot Combat Harness reads "for the Requirements of Grab, Trip, Haul and Relocate against you"; Grab has no [Strike] (as Trip) and its 2 AP Tier 3 is [V] 1d8! Bl. **Foundry:** its own pass (`rules-backlog.md`, "THE ARMOR PASS: APPLIED TO THE BOOK").

## Pass 3: the balance (2026-12-14)

Lucas asked for one armor against Shove ("not only against it otherwise its too weak, but see which armor is missing"), and for a Fable balance pass before applying ("relatively strong is what I mean, all of these are small things"). The pass: `armor-balance.md`. Lucas: "yes to all" to its four knobs, to Shove in the Foot Combat Harness, to the new Medium armor, the **Corslet** (named by a Fable pass; Claude picked it over Splint Harness and Plated Mail; a Shove or a Trip against you takes 1 Bane; the Bane form, not +1 Body DC), to the Tumble line and to "a named Action means that Action" (the slug in Foundry).
