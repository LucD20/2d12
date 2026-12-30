# Site Turns and the Site Clock (set aside)

Out of Chapter 12 since 2026-12-30. Lucas: "Lets side line Site turns a bit then, but save it in text." The text below is the chapter's own, whole. Read it with `expedition-loop.md`, which uses the same four Alert names but moves Alert by events, not by a clock.

**Open when it comes back** (`book/level2-review/8-outside-combat.md`): with no noise at all the site still reaches Lockdown on Site Turn 12; whether one PC acts in a Site Turn or each; whether the site calms down once the party leaves; "Turn" is already a Frequency; its figure is `site-clock` in `diagrams/diagrams.py`.

## Site Turns

Outside a hostile site (in town, on a safe road, in a social scene), **do not count Turns**. Resolve scenes freely with the Postures above and Chapter 11 Checks.

**When the party enters a hostile or time-pressured site** (a dungeon, an enemy fort, a crypt, a heist), turn on **10-minute Site Turns**. Turn them back off as soon as the party leaves or clears the site.

Each **Site Turn** (10 minutes), the party either moves to a new room or area, or stops for one full task:

- **Search a room** thoroughly or take a **[[Routine]]** Check.
- **Pick a lock**, disarm a concealed trap, or force a heavy barrier.
- **Cast a 10-minute [[Out-of-Combat Spells|Out-of-Combat Spell]]** (one PC can cast while another searches the same room).
- **Catch your breath and patch up** (spend [[Rally Points]], tend wounds, or rearrange gear).
- **Resolve an [[Encounters|encounter]]** (the encounter itself and securing the room together take 1 Turn).

### Light and the Site Clock

While Site Turns are running, time is tracked with two counters on the table:

- **Light:** A torch burns for **6 Turns** (1 hour). A lantern burns for **24 Turns** (4 hours). Mark one box each Turn.
- **The Site Clock:** Set a visible **looping countdown** on the table: **6** in a Calm site, or **3** in a Wary, Alert, or Lockdown site.
  - Each Site Turn ticks the Clock down by **1**.
  - A **loud act** (kicking down a door, a shout, a thunderous spell) or a **Tier 1** exploration failure ticks an extra **1** (at most 1 extra tick per Turn).
  - When the Clock hits **0**, reset it, raise **Site Alert** by one step, and advance the site (bring a patrol into the party's path, or advance an enemy clock such as a ritual or reinforcements).

| Site Alert | Site Clock | What changes in the site |
|---|---|---|
| **Calm** | Loop 6 | Guards are at ease, doors are unbarred, patrols follow routine paths. |
| **Wary** | Loop 3 | Creatures listen harder and carry lights; patrols double back; taking a [[Routine]] Check ticks an extra 1 on the Clock. |
| **Alert** | Loop 3 | Enemies expect intruders, set ambushes, bar doors, and call nearby rooms when an encounter breaks out; [[Routine]] Checks cannot be taken. |
| **Lockdown** | Loop 3 | The whole site hunts the party, seals exits, or evacuates valuables; [[Routine]] Checks cannot be taken. |

(Figure: `site-clock`.)

> [!example]
> **Actual play (Five Site Turns in the Sunken Vault):** The crypt starts **Calm** (Site Clock at **6**). Krysta lights a fresh torch (**6 Turns**).
> - **Turn 1 (Clock 6 to 5, Torch 5 left):** The party moves from the entry stairs into the flooded hall using their Postures.
> - **Turn 2 (Clock 5 to 4, Torch 4 left):** They stop in the shrine. Lana makes a **Routine** Perception (Mind) Search to find a hidden wall niche, while Krysta spends the same 10 minutes casting *Waymark* on the junction.
> - **Turn 3 (Clock 4 to 2, Torch 3 left):** Mark tries to pry open a rusted iron grate with Athletics (Body) and rolls **Tier 1**. The grate shrieks and slams back down: the loud failure ticks an **extra 1** on the Clock (2 ticks total).
> - **Turn 4 (Clock 2 to 1, Torch 2 left):** Two ghouls drawn by the noise attack. Resolving the encounter and securing the room take 1 Turn.
> - **Turn 5 (Clock 1 to 0, Torch 1 left):** Mark and Dave spend Rally Points to patch up. The Clock hits **0**: the crypt rises from **Calm** to **Wary**, the Site Clock resets to a tighter **Loop 3**, and Krysta's torch has only **1 Turn** of flame left.
