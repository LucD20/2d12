# Shields (Weapon Group): the record

**STARTED 2026-12-08 (Lucas: Shields as a Weapon Group with a default `Raise Shield` Basic Action via the `Shield X` property, low Blunt damage, and a 6-shield Basic / Advanced / Exotic ladder).** One decision at a time, each waiting for Lucas. **Nothing goes into `rules-src/` or Foundry until he says so.**

## The brief (Lucas, 2026-12-08)

- Research in `book/research/armor-and-shields.md` (Section 5: five shield models) and `book/research/shields.md` (2026-12-08: historical shields, treatises, grips, weights, naming traps).
- Follows the same Weapon Group pattern as Swords (`swords-redesign.md`) and Knives (`knives-redesign.md`): 6 shields planned (2 Basic, 2 Advanced, 2 Exotic), with the **2 Basic shields** and their **Mastery 10 Weapon Techniques** written into the book first.

---

## Decision 1: Core Shield Mechanic (DECIDED 2026-12-08)

**Lucas's answers (2026-12-08):** *"1. AD only. 2. likely 1, and exotic we can maybe go to 2. 3. Second damage idea is best."*

**DECIDED:**
- **Shields are a Weapon Group** (`Shields`) on the Melee table.
- **`Shield X` weapon property:** marks a shield and sets its Defense bonus (**`Shield 1`** for Basic/Advanced; Exotic may reach **`Shield 2`**).
- **`Raise Shield` Basic Action (`1 AP, Round`):** usable while wielding a `Shield` weapon (takes no off-hand Bane since it isn't a `[Strike]`). Increases your **Armor Defense (AD) only** by `X` for **1 round** (per `02-turns.md`, expires at the end of your next turn, so you spend `1 AP` each turn to keep it up for enemies' turns).
- **Shield damage:** **`[V] 0 / 1 + 1d4! / 2 + 1d4!`** (Blunt, Melee).
- **Mastery note:** update `Mastery` in `15-gear.md` so using `Raise Shield` (not just `[Strike]`) counts toward earning Mastery with a shield at encounter end.

---

## Decision 2: Grip / Equipping & Basic Shields (DECIDED 2026-12-08)

**Lucas's answer (2026-12-08):** *"option 1, lets move to Buckler and Round Shield."*

**DECIDED:**
- **Grip / Equipping (Option 1):** Shields are held like any other 1-handed weapon (`Interact` 1 AP to draw/stow, `Release` 0 AP to drop, dropped when Unconscious, occupies 1 hand). A **`Strapped`** property is saved for future forearm-strapped Advanced shields (e.g., Scottish Targe).
- **The 2 Basic Shields:** **Buckler** and **Round Shield**. *(Advanced/Exotic ladder held for later: Targe, Isihlangu, Pavise, Madu / Lantern Shield.)*

---

## Decision 3: `Shield X`, `Raise Shield`, Stats, and Mastery 10 Techniques (DECIDED 2026-12-08)

**Lucas's answers (2026-12-08):** *"Raise a shield should be turn, not round. I like Option B, but make sure to ruler it, because granting guard is a big deal."* → *"B1."*

**DECIDED:**
- **Shield X (weapon property):** While you wield a weapon with the **Shield** property, you can use the **Raise Shield** Basic Action (`Turn, 1 AP`). Using Raise Shield counts toward earning [[Mastery]] with that shield.
- **Raise Shield** *(Basic Action; Turn, 1 AP; `[Weapon]`)*: Your Armor Defense increases by your shield's **Shield** value for **1 round**. This bonus ends early if you stop wielding the shield.
- **The two Basic shields:**
  - **Buckler** (`Shields`, `Light, Melee, Shield 1`, `Blunt`, Range `1`, `[V] 0 / 1d4! / 1 + 1d4!`, Basic) + **Boss Punch** (`Round, 1 AP`; no off-hand Bane; Tier 1/2/3: next `[Strike]` against target this turn gains 1 / 1 / 2 Boons).
  - **Round Shield** (`Shields`, `Melee, Shield 1, Shove`, `Blunt`, Range `1`, `[V] 0 / 1 + 1d4! / 2 + 1d4!`, Basic) + **Shield Wall** (`Round, 1R` Reaction, Reach; Interrupt: a `[Strike]` targets an ally within Reach while your shield is raised → ally gains your shield's `Shield` bonus to AD against that Strike and reduces its Vigor damage to it by 2; no Guard).

---

## Applied to the book (2026-12-08)

- `book/cards/basic-actions.json` & `book/rules-src/06-basic-actions.md`: added **Raise Shield** (`Turn, 1 AP`).
- `book/cards/stage0/gear.json`: added **Boss Punch** (Buckler) and **Shield Wall** (Round Shield).
- `book/rules-src/15-gear.md`: added **Buckler** and **Round Shield** to the Melee table, added **Shields** as the 10th Weapon Group, added `Shield (property)`, updated `Mastery` to include `Raise Shield`, and updated TBD boxes.
- `book/rules-src/09-glossary.md`: updated `Properties`, added `Raise Shield` and `Shield`.
- Foundry follow-up logged in `foundry/foundry-backlog.md` ("THE SHIELDS PASS").


