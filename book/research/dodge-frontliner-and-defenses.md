# A light-armor front-liner who survives by dodging and debuffing; class-set and point-bought defenses; armor categories as passive modes

## 2026-12-04: for the new front-line class (a rogue / scoundrel, up to Medium armor)

**The question (Lucas):** "survives by applying debuffs or moving around, dodging. This is a big trade off with how we did the armor, a rogue cant be high AD naturally. I see no way to make it better, most I could do is we set a starting number of WD and AD for each class, players give points to them like skills and attributes, armor is mostly passive by category, light is speed and dodging, medium is rules bending, heavy is more defense. But isnt that making it all boring? Worth a search."

**How far to trust this file.** [read] = rules text opened: 13th Age SRD (Rogue, Fighter), Pelgrane's *13th Age 2e: Changes from 1e* PDF, Daggerheart SRD (Rogue, Guardian, the rules on Evasion, Armor Score and thresholds, one armor table), Draw Steel on Steel Compendium (Shadow class, Kits chapter), Pathfinder 2e on Archives of Nethys (Swashbuckler, Rogue), the 5e SRD (Uncanny Dodge, Patient Defense), Lancer's official data files (`massif-press/lancer-data`: every frame's HP, Armor, Evasion). [checked] = an opinion read on its page. [lead] = a search extract, a fan wiki or a forum not opened (Reddit, Giant in the Playground and Mutants & Masterminds' rules text were not reached). [memory] = unverified. [mine] = Claude's reading. **Not repeated here:** `armor-and-shields.md` (armor taxonomies, materials, shields, enchantments, the "pick once, forget forever" complaint, PF2e Armor Specialization) and `frontline-protection.md` (the seven families that replace aggro, "my best turn is the GM's turn", depth instead of height). Also related: `reactions.md` (what protection Reactions cost), `dc20.md` (Dodge / Full Dodge), `class-save-bonuses.md` (class bonuses to defenses).

**Other games' rules and opinions, never 2d12's. Nothing here is decided.**

### Takeaways

1. **No game found gives the light-armor melee class the heavy class's defense number. They pay it elsewhere, in seven currencies.** [read unless marked]

   | Currency | Examples | What it does |
   |---|---|---|
   | **Halve one hit (a reaction)** | 5e Uncanny Dodge: "use your reaction to halve the attack's damage"; 13th Age 1e Roll With It (interrupt, needs momentum: half damage from a melee hit vs AC); Draw Steel Shadow's Defensive Roll (half the damage, then shift 2; may Hide if it ends in cover) and In All This Confusion (1+ insight: half, then teleport 4) | Smooths the worst hit instead of avoiding it |
   | **Make it miss after it hit** | 13th Age Swift Dodge (interrupt, momentum: "The attacker must reroll the attack") | A second roll, not a cancel |
   | **Send the attack elsewhere** | 13th Age Deflection (a melee miss hits another engaged enemy for half); Draw Steel Harlequin Mask's Clever Trick (1 insight: the strike targets another enemy within its distance) | Defense that is also offense or control |
   | **Not be there** | 13th Age Tumble (+5 to disengage, one roll per interceptor) and Evasive Strike (hit: pop free); Shadow Walk (remove yourself from play until next turn, then double damage); 5e Swashbuckler Fancy Footwork (a creature you attack can't make opportunity attacks against you this turn) [memory, checked in a wiki]; Draw Steel Dancer (free Disengage when an enemy moves adjacent or damages you), Smoke Bomb (Hide while observed, shift Agility) | Survives by position; the enemy's turn finds no target |
   | **A temporary bonus that ends when hit** | Daggerheart Rogue's Dodge (3 Hope: +2 Evasion until an attack succeeds against you); 13th Age Evasive Strike Champion feat (after a natural even hit, +2 AC and PD vs the next attack); 5e Patient Defense (1 ki: Dodge as a bonus action) | A defense bought on your turn, spent by theirs |
   | **Depth instead of height** | Draw Steel has no AC at all: every strike lands, the power roll sets the tier. Its light kits give +3 Stamina an echelon (Cloak and Dagger, Swashbuckler: +2 or +3 speed, +1 disengage), the heavy ones +9 (Mountain) or +12 (Shining Armor) and stability. The Shadow has 18 Stamina and 8 Recoveries | The light melee hero is paid in speed and disengage, not defense |
   | **Defense from an attribute or a stance** | 13th Age AC = class base by armor + the middle of Con/Dex/Wis; 5e Monk Unarmored Defense (10 + Dex + Wis) [memory]; 4e Swordmage Warding: +1 AC with a blade, +3 with the other hand free [lead, fan wiki citing PH3 p. 152] | The one route 2d12 closed (no Attribute adds to AD) |

   - How big the gap is, by design: 13th Age's rogue in light armor has base AC 12, the fighter in heavy 15, the paladin 16 [read]: **three or four points lower**, filled by the interrupt powers above. Daggerheart **inverts it**: the Rogue starts at Evasion 12, the Guardian at 9 [read]; the Guardian's armor gives higher damage thresholds and Armor Slots, Heavy armor costs −1 Evasion and Very Heavy −2 and −1 Agility [read, in the SRD's "everyday hero" table: Tree Bark Armor, Baking Tray Breastplate]. Lancer's frames do the same: the melee Mourning Cloak has Evasion 12, Armor 0, HP 8; the Drake defender Evasion 6, Armor 3 [read, data files].
   - Pathfinder 2e's answer is offense and speed: the Swashbuckler is trained in light armor only; panache gives +10 ft Speed and up, and Opportune Riposte strikes back when an enemy critically fails against you [read]. Its Ruffian rogue racket is the closest thing to Lucas's brief: **a rogue trained in medium armor**, Strength as key attribute, sneak attack with any weapon and critical specialization on off-guard crits [read in the search extract of AoN's Ruffian page, the page itself not opened].

2. **A dodge that switches off when you are hit fails at the moment it is needed.** 13th Age 1e's rogue gained Momentum by hitting and lost it when hit; its defensive interrupts needed it [read]. A homebrew writer: "if your rogue never hits, you don't gain it", and there is "only so much they can do with low defenses to keep it" [lead]. **13th Age 2e removed it:** "the rogue's version of Momentum is gone, replaced by Bravado, a resource that accumulates when you hit with an attack and does not go away when you're hit, the way Momentum did" [read, Pelgrane's changes PDF]. Daggerheart's Rogue's Dodge ends on a hit too, but costs Hope and is not a gate for other features [read].

3. **Where the class sets the defense, the player moves it by small, rare steps.** [read unless marked]
   - Daggerheart: "A PC's base Evasion is determined by their class"; one advancement option is +1 Evasion, permanent; armor sets Armor Score and thresholds (plus level) [read].
   - 13th Age: class base by armor type, plus one middle modifier and level [read]. Multiclassing uses the higher base AC [lead].
   - 4e: a class adds +1 or +2 to a defense (Rogue +2 Reflex) [memory]; the armor and one of two abilities set AC.
   - Lancer: the frame sets Evasion and Armor; Agility adds a little [memory]; the hard cap on mech Armor is 4 [read, `rules.json`].
   - The pattern [mine]: the class or frame picks the profile (high avoidance and low soak, or the reverse); the player's choice is a +1 at most, never a free spread.

4. **Where players buy defense with points, games cap it as a pair, and the failure modes are the untouchable and the glass cannon.** [lead and memory]
   - Mutants & Masterminds 3e: Dodge + Toughness, Parry + Toughness, and Fortitude + Will may each total at most twice the power level [lead, a document titled "Power Level"; memory agrees]. The cap is on the **sum**, so a dodger and a brick cost the same and land on the same total. Known failure: a character shifted toward one defense is "utterly wreck[ed]" by attacks against the other (snares against a Toughness-shifted hero, area and perception attacks against a Dodge-shifted one) [lead, GitP forum].
   - GURPS: Dodge and Parry come from Basic Speed and the weapon skill; defense rises with skill until high-skill fights become rolls of misses, and Deceptive Attack (trade attack skill for the target's defense) is the official fix; posters: "The Active Defense mechanic breaks at higher combat skill levels" [lead].
   - Savage Worlds: Parry = 2 + half the Fighting die [lead, several SWADE summaries], so defense is not a separate purchase: it rises with the attack skill. Toughness = 2 + half Vigor + armor.
   - The lesson [mine]: point-bought defense needs (a) a cap on avoidance plus soak, (b) enemies that attack the other defenses, and (c) a GM who targets them, or the optimal build is all-in on one number. That is three new jobs for the Bestiary.

5. **Armor categories with a passive identity exist and work when the passive feeds an active piece.** [read unless marked]
   - Draw Steel's kits are the clearest case: armor category gives only passive numbers (light: speed and disengage; heavy: Stamina and stability), and the kit's signature ability uses them: Cloak and Dagger's Fade stabs then steps back up to 3; Swashbuckler's Fancy Footwork pushes 1-2 and shifts into the space; Mountain's Pain for Pain adds damage if the target hurt you [read]. The light kits are the speed kits.
   - Daggerheart's armor feature is one line (Flexible +1 Evasion, Heavy −1 Evasion, Very Heavy −2 and −1 Agility) [read]; a guide for an Evasion ranger says to skip heavier armor because its extra slots "don't add evasion" [lead]. Some fans call the armor system "more tactically engaging", and it is "a point of contention for some" [lead, EN World].
   - Pathfinder 2e equalizes the best AC across categories (the Dex cap falls as the item bonus rises) [memory], so the category is a choice of attribute and traits; its late armor specializations are called weak (in `armor-and-shields.md`).
   - The complaint about passive armor [mine, from `armor-and-shields.md` 1.1 and `frontline-protection.md` 3]: it is invisible and chosen once. A passive is dull **when it is the whole difference**; it is not dull when the class's Actions spend it.

6. **The dodge tank's known failure modes, and the fixes games used.** [lead unless marked]
   - **All or nothing.** An MMO poster's arithmetic: an avoidance tank takes a big hit as "10,000 damage in a survivable lump-sum... or, one time in five, 40,000 damage and they go splat"; his fix is to make avoidance partial, not binary. The published tabletop fixes are the same: **halve instead of negate** (Uncanny Dodge, Roll With It, Defensive Roll [read]) and **reroll instead of auto-miss** (Swift Dodge [read]).
   - **Durability without control is not a tank.** "durability alone is not enough"; a tank needs "incentives for enemies to attack them, or consequences for ignoring them" [checked, Wrong On Porpoise, "Tanking in TTRPGs", itch.io, 2025-11-26]. A dodger the enemy can ignore protects nobody; this is `frontline-protection.md`'s "played around" again.
   - **The attack that ignores the dodge.** Lancer's tech attacks roll against E-Defense and saves use Hull or Agility [lead, cheat sheet]; 5e's Evasion helps only Dex saves [memory]; M&M above. A dodge class needs an answer, or a known hole, for each other Defense.
   - **Many attackers beat one reaction.** Uncanny Dodge is once a round: posters note it "doesn't stop enough when multiple attackers hit every round", others that a mobile rogue is rarely surrounded [lead, EN World].
   - **The gate that turns off** (takeaway 2).

### How it applies to 2d12 (observations; Lucas decides)

**The facts that frame it.** AD is 11 + Armor value (Light 12, Medium 13, Heavy 14), no Attribute adds to it, and +1 AD is about 14% less Health lost. A Medium-trained scoundrel at AD 13 is **one step** below the Paladin, not three (13th Age's rogue to fighter gap). Halving is already in the rules' order of damage (Chapter 4, Guard), Evade already moves without triggering reactions, the Reaction is one a round, and the debuffs exist: Daunted (all Rolls 1 Bane, approaching is Difficult Terrain), Pressed (Banes on [Strike] Actions), Taunted, Staggered (no Reactions), Hindered. A Bane on the attacker is worth roughly +1 AD against that one attacker [mine].

**Options that fit the rules as written** (each a direction, not a card):
- **A. Keep AD as it is and pay the scoundrel in the currencies of takeaway 1.** The best fit for "moving around, dodging": one Reaction that **halves** a hit and then Evades a short way (Draw Steel's Defensive Roll shape, our halving rule and Evade). Halving, not negating, is the industry's answer to swinginess; once a round is its brake (and its known hole against many attackers).
- **B. Defense by debuffing the attacker.** The scoundrel's hit puts Pressed or Daunted on the target: its own next attack is weaker, which is avoidance that shows on the table and counts as control. Clever Trick's redirect (the attack goes to another enemy) is the strongest form, and the most "not worth hitting".
- **C. A bonus bought on your own turn that the enemy's hit spends** (Daggerheart's Rogue's Dodge; DC20's Dodge in `dc20.md`), or Guard gained when the scoundrel Evades (Guard is already our temporary buffer, ends at the encounter's end, keeps the higher value). Avoid making other features need it (13th Age's Momentum lesson).
- **D. Depth, not height.** More Health or Rally than its AD suggests (the Draw Steel Shadow's 8 Recoveries), so a bad roll costs a Rally Point instead of the fight.
- **E. A class bonus to AD** (4e, 13th Age, Daggerheart). The cheapest to write and the least visible; at 14% a step it is also the most expensive thing on the class.

**On Lucas's idea, in its three parts** [mine]:
1. **A base AD and WD set by the class.** Not boring (13th Age and Daggerheart do it and players accept it), but in 2d12 it mostly relabels Armor Training: the class already sets the armor it may wear. It only adds something if the base differs from the armor ladder, which is option E.
2. **Players spend points on AD and WD.** The risky part. Under tight math each point in AD is the most valuable point a player can buy, so the history says it goes all-in (M&M had to cap defense and toughness as a pair; GURPS needed Deceptive Attack). It would need a pair cap, enemies that target the other Defenses on purpose, and a Bestiary that prices a spread of AD; and it is the "pick once, forget forever" choice of `armor-and-shields.md`. It also puts a number on a Defense where Lucas's standing direction is growth by options. It does not make the scoundrel play differently: a scoundrel with 14 AD bought with points plays like a Paladin with fewer other things.
3. **Armor categories as passive modes (light = speed and dodge, medium = rules bending, heavy = defense).** Has a working precedent (Draw Steel's kits) and is not dull **if each is one line and the class's Actions key on it** (Light: Evade 1 more; the scoundrel's cards spend Evades). It is dull if it is the only difference. Two cautions: a passive "dodge" in Light is a number again (option E by another name), and "rules bending" for Medium is the slot most likely to become ambiguous; it needs a written rule, not a feel.

**Verdict** [mine]: the search supports Lucas's worry about part 2 and not about part 3. No game found makes a light-armor front-liner viable by letting it reach the heavy class's defense number; they all leave it lower and give it active ways to survive (halve and move, redirect, debuff, leave), or depth. In 2d12 the gap is already only one step, so the scoundrel's survival can live on its cards (A to C), with the armor category as a passive hook those cards use, and the defense numbers left as they are.

### Sources
- 13th Age SRD, Rogue (armor table, Momentum, Roll With It, Swift Dodge, Deflection, Tumble, Evasive Strike, Shadow Walk): https://www.13thagesrd.com/classes/rogue/
- 13th Age SRD, Fighter (armor table): https://www.13thagesrd.com/classes/fighter/
- Pelgrane Press, *13th Age 2e: Changes from 1e* (Bravado replaces Momentum): https://pelgranepress.com/files/13th_Age/13A_2e/13A_Changes_from_1e.pdf
- Pelgrane Press, Ash Law, "13th Age Character Builds: Acrobatic Rogue" (2018): https://pelgranepress.com/2018/05/02/13th-age-character-builds-acrobatic-rogue
- 13th Age homebrew on Momentum [lead]: https://binary-star-games.itch.io/36th-way-srd/devlog/306667/the-rogue-and-the-wizard
- Daggerheart SRD: Rogue https://daggerheartsrd.com/classes/rogue/ · Guardian https://daggerheartsrd.com/classes/guardian/ · rules (Evasion, Armor Score, thresholds, armor table) https://daggerheartsrd.com/rules/
- Daggerheart guides and forum [lead]: https://dungeonmister.com/daggerheart/building-the-ranger-youve-always-wanted-in-daggerheart/ · https://www.enworld.org/threads/the-daggerheart-inspirational-thread.714396/post-9708782 · https://forums.demiplane.com/t/bare-bones-demiplane-armour-bug/3087
- Draw Steel, Shadow: https://steelcompendium.io/v2/Browse/class/shadow/ · Kits: https://steelcompendium.io/v2/Read/heroes/kits/
- Pathfinder 2e: Swashbuckler https://2e.aonprd.com/Classes.aspx?ID=63 · Rogue https://2e.aonprd.com/Classes.aspx?ID=37 · Ruffian [lead, extract] https://2e.aonprd.com/Rackets.aspx?ID=7
- 5e SRD via dnd5eapi: Uncanny Dodge https://www.dnd5eapi.co/api/2014/features/uncanny-dodge · Patient Defense https://www.dnd5eapi.co/api/2014/features/patient-defense
- 5e Swashbuckler discussion [lead]: https://www.enworld.org/goto/post?id=6835994 · https://bg3.wiki/wiki/Fancy_Footwork
- 4e Swordmage Warding [lead]: https://dnd4.fandom.com/wiki/Swordmage
- Lancer official data (frames, rules): https://github.com/massif-press/lancer-data (`lib/frames.json`, `lib/rules.json`); cheat sheet [lead]: https://cheatography.com/warsmith55/cheat-sheets/lancer/pdf
- Mutants & Masterminds [lead]: https://www.scribd.com/document/606433442/Power-Level · https://forums.giantitp.com/archive/index.php/t-566524.html
- GURPS [lead]: https://gurps.fandom.com/wiki/Parrying · https://dungeonfantastic.blogspot.com/2020/12/gurps-combat-skilldefense-caps-part-ii.html · https://panoptesv.com/RPGs/HouseRules/ActiveDefense.html
- Savage Worlds Parry [lead]: https://rulespal.com/savage-worlds/rulebook
- Wrong On Porpoise, "Tanking in TTRPGs" (2025-11-26) [checked]: https://itch.io/blog/1125694/tanking-in-ttrpgs
- Avoidance tanking in MMOs [lead]: https://seforums.pantheonmmo.com/content/forums/topic/7271/damage-taken-scaling-like-damage-output-does · https://massivelyop.com/tag/avoidance-tank/

### Not covered yet
- Mutants & Masterminds 3e's own text on the caps (only a third-party document reached); Hero System's DCV and campaign caps; Pillars of Eternity's Deflection (see `pillars-of-eternity.md` for its armor).
- 4e's rogue and swordmage from the book (Lucas's private repository holds 4e, 13th Age 2e and DC20: Bravado's exact rules and 13th Age 2e's rogue defenses are there).
- Players' own words on Reddit about Daggerheart Evasion builds and Lancer evasion frames (Reddit refuses automated readers).
