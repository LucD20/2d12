# Foundry: armor materials, Puncture, Vicious, and the armor pass's last step (the plan, 2026-12-18; built in v0.0.850 to v0.0.854 on `pack-armor-materials-fx`)

The book is done (`book/rules-backlog.md`, "ARMOR MATERIALS, PUNCTURE AND THE GREATPICK"; Chapters 4, 14, 15). This plan covers the open items of `foundry/foundry-backlog.md` "ARMOR MATERIALS, PUNCTURE AND VICIOUS" and "The armor pass, what is left" (`armor-pass-plan.md` 2.3). Per the Effects gate, extensions M1 to M5 wait for Lucas's yes, each on its own.

## 1. The audit (what exists today)

- `ArmorData` (`module/data.mjs:594`): `category`, `bonus`, `ward`, `worn`, `dropped`, `rules[]`. No material.
- `wornArmorOf` (`module/passives.mjs:102`): the worn armor and its category. The category's drawbacks reach PCs only (`categorySources`). An armor's own `rules[]` (its passive) reach any wearer, NPCs included (`passiveSources`, line 80).
- An NPC's Defenses come from its Builder numbers, never from a worn armor (`data.mjs:183-187`). `NpcSheet` extends the PC sheet, so a dropped armor should already land in its Inventory (to check while building).
- Facts: `self:armor:<category>` (`facts.mjs:126`, self only). The creature families `bloodied`, `strained`, `condition` loop over self / target / user / origin (`facts.mjs:106`). `weapon:property:<trait>` (R1, R2, U1, U2) and `roll:critical` (R2) exist.
- Guard: Gap Thrust's `ignoresGuard: true` is a field on the Action (`ActionData`, `data.mjs:523`; source `book/cards/stage0/gear.json` `foundry`, also guessed from "ignores Guard" in a Special by `tools/cardgen.mjs:222-223`), read in `damage.mjs:85`, the preview `ccdamage.mjs:70-72`, `actions.mjs:1659`. It is all or nothing; `absorbGuard` (`guard.mjs:20`) has no "count as N lower".
- Extra damage: `rolls` `extraDamage[]` with `tiers`, read in `bonus.mjs:20-40` against the roll's facts with the target.
- Weapon properties are plain trait keys (`config.mjs:41`); a valued one has its own field (`shieldValue`, `data.mjs:577`). The Greatpick: `tools/content.mjs:381`, neither Puncture nor Vicious.
- Drop Prone and Grab: `fx.all` empty (`module/basic-data.mjs:33-34`; source `book/cards/basic-actions.json:324` and `:355`, "bronze"). Grabbed exists (`tools/content.mjs:149`). No willing chip in `rollinput.mjs` or `inline.mjs`.

## 2. The extensions (each needs Lucas's yes)

- **M1. A material on every armor (data, no rule).** `ArmorData.material`: cloth, leather, mail, scale, plate (the list `TWOD12.armorMaterials` in `config.mjs`). The 17 `armorDoc` lines get theirs from Chapter 15's table. The item sheet gets a select. Not on the inventory row (Lucas, 2026-12-18: his inventory pass comes later).
- **M2. A fact family `material`** for self, target, user and origin (in the loop at `facts.mjs:106`), read by `creatureView` like `armor` (`rulequery.mjs:483`): the worn armor's material, else a Natural Armor rule's (M3), else "none". Keys: `target:material:mail` ("against a target in Mail"), `self:material:plate` ("while they wear Plate"), `user:material:leather`, `origin:material:scale`, `self:material:none`; negated `{ "not": "target:material:mail" }`. Unlike `self:armor`, an NPC with nothing answers "none", not unknown.
- **M3. Natural Armor: a `stats` rule `stat: "material"`**: `{ "ruleType": "stats", "stat": "material", "material": "scale" }`, its sentence "They count as wearing Scale." An option on an existing type, no field on the Feature. A worn armor wins over it (the book: "a creature that wears no armor"). Content: five Features in the NPC Features compendium, "Natural Armor (Cloth)" to "(Plate)", with the book's Flavor line.
- **M4. Ignoring Guard becomes one `rolls` key, `ignoresGuard`, reusing Gap Thrust's name** (Lucas, 2026-12-18: "Maybe we can reuse it"): a number, or `"all"`. Gap Thrust's field leaves `ActionData` and becomes a rule about itself (allowed on an Action, t489): `{ "ruleType": "rolls", "whoseRolls": "theirs", "when": ["action:name:gap-thrust"], "ignoresGuard": "all" }`.
  - Read at point D for each target. `absorbGuard` takes the value: the Guard counts as `max(0, Guard − N)`, takes at most that, and keeps the rest. Two sources: the highest counts. The preview and the line show it ("Guard 5, 3 ignored"). `cardgen.mjs`'s guess from the Special goes.
- **M5. Rules that come from a weapon property** (as the drawbacks come from an armor category): `config.mjs weaponPropertyRules`, built in from each wielded weapon in `passives.mjs`, for PCs and NPCs alike, read only for Strikes made with that weapon (the rule's source weapon). On the weapon: `traits` gains `puncture` and `vicious`; `puncture: { "amount": 3, "material": "mail" }` holds the values, as `shieldValue` holds Shield X.
  - **Puncture's rule:** `{ "ruleType": "rolls", "whoseRolls": "theirs", "when": ["action:trait:strike", "action:trait:weapon", "target:material:mail"], "ignoresGuard": 3 }`.
  - **Vicious's rule:** the same `when` with `"roll:critical"` instead of the material, and `"extraDamage": [{ "dice": "1[D]" }]`. The Greatpick gets both.

## 3. No extension needed

- **NPC armor gives the material only:** `passiveSources` skips a worn armor's `rules[]` on an NPC (the category is already PC-only). That is a reader's filter, not a new rule.
- **Drop Prone:** its Version's `fx.all` gives Prone (as Raise Shield gives its Effect); Stand and Crawl are already offered by Prone. "bronze" becomes "gold".
- **Grab:** 1 AP Tier 3 and 2 AP Tiers 2 and 3 give Grabbed, origin the user, 1 round. The Requirement is already checked (`config.mjs:692`). To check: the holder's busy hand.
- **The willing rule:** a core roll rule, so chips, not an Effect. A roll against a creature: "Willing target (Favored)" per target, offered for one of the roller's side, off by default; on by itself against an Unconscious target (the book: an Unconscious creature counts as willing). A Save or a Check: "I want to fail (Doomed)", off. Chosen before the dice; no chat line. Foot Combat's "when you are willing" then reads the chip.

## 4. The order of work (branch `pack-armor-materials-fx`; the newest release is v0.0.849)

1. **v0.0.850, no extension:** Drop Prone, Grab, the NPC armor filter. Test t573.
2. **v0.0.851, M1 + M2 + M3:** the material, the fact, Natural Armor, the five Features. Test t574.
3. **v0.0.852, M4:** `ignoresGuard` as a rule; Gap Thrust moved onto it. Test t575.
4. **v0.0.853, M5:** Vicious, Puncture, the Greatpick. Test t576.
5. **v0.0.854, the willing rule:** the two chips, Foot Combat's line. Test t577.

Each step goes through the protocol's Step 3 layers in order, then the tests, the lint, `to-test.md` and `build-checklist.mjs`. Before each bump: the releases list and the other `pack-*` branches' versions. To update with care: t476 to t479 (armor), t507 (zero issues), t503 (fact words), t493 (editor lines), t264 (no new hover text), the roll window's chip lists, t501's frozen fields if a part joins `rolls`. At the end: the backlogs ticked, HANDOFF, MASTER-PLAN, README.

## 5. Open points and assumptions

- **Assumptions I made (revert any):** worn armor wins over Natural Armor; two Guard ignores don't add, the highest counts; an NPC with no armor or Natural Armor is "none"; an Unconscious target's willing chip starts on; Natural Armor ships as five Features, not one with a choice; while building: an armor's default material is Cloth; a damage row reads "Guard (N ignored)" and "all" shows no Guard line; two wielded weapons with the same Puncture share one source; the willing chip is offered for the roller and its allies (and any Unconscious target), so Foot Combat keeps "made by an enemy"; "I want to fail" is not offered on an Attribute Action roll.
- **To check while building, not a decision:** whether `bonus.mjs`'s roll facts carry the Critical (`roll:critical` is set for Chain links today), and whether `extraDamage` reads "1[D]" (the weapon's die); if not, each is a reader fix, no new key.
- **Still Lucas's, from the book:** which creatures wear which armor or have Natural Armor; Leather split or not; the Greatpick's material; a shield's material; a one-handed War Pick.
- **Not tried in Foundry by me:** everything above. A browser smoke test is no substitute for his checklist.
