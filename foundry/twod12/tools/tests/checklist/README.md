# The checklist's automated tests

One file for each test of `foundry/tested-by-code.md` (since v0.0.949; Lucas never sees those) and for some of `foundry/to-test.md`, named by its id (`n886-strained.mjs`). Each runs the system's real modules on the real
compendium documents inside a small headless stand-in for a Foundry world (`_kit.mjs`), checks every sentence of the test's Expect that data
and logic can answer, and says in an `EYES` line what only a screen or a live table can show.

- Run: in `foundry/`, `node twod12/tools/build-packs.mjs` once (it writes `packs/_source` even without the Foundry CLI), then in
  `foundry/twod12`, `node tools/tests/checklist/run.mjs` (all), `... run.mjs <id> <id>` (some), `... run.mjs --report` (writes `report.md`).
- **`t637` runs every test of `tested-by-code.md` with the main suite, so before every release.** A red one stops the release, unless its bug is in
  t637's `KNOWN` list (an open bug, with its line in `foundry/foundry-backlog.md`); when the bug is fixed, t637 fails until the line leaves the list.
- The shared helpers: `_a-map.mjs` (walls, placing an area, the Area height window), `_b-table.mjs` (the HUD's HTML, turns), `_c-magic.mjs` (casting,
  Overcast, a sheet's tab), `_d-window.mjs` (a real roll window, its buttons pressed).
- A verdict: `auto-pass` / `auto-fail` (nothing left to look at), `partial-pass` / `partial-fail` (logic checked, EYES lines left),
  `manual` (nothing a test can check); `+stale`: a `STALE` line says a sentence of the Expect is older than the cards (a later version changed
  them on purpose; the checklist's text needs rewriting, not the code); `CRASH` (the test or the kit is wrong), `no-test` (no file yet).

## Writing one

```js
// foundry/to-test.md, <id> (vX): "<title>".
// Do: ...        (copied from to-test.md)
// Expect: ...
import { kit, check, needsEyes, note, done, src } from "./_kit.mjs";
const K = await kit();
const t = K.actor("Thaugrim (level 1)");            // a new world copy of a compendium PC or NPC, prepared by module/data.mjs
check("label that says what the Expect says", condition, evidenceShownOnFail);
needsEyes("what is still Lucas's, in a few words");
done();                                              // prints the VERDICT line
```

The kit (read the head of `_kit.mjs` and its `kit()` doc): `K.actor(name)`, `K.own(actor, itemName, type)`, `K.item(name, pack)` /
`K.rawItem`, `K.raw.<pack>`, `K.place(actor, col, row)` (a token on a 100 px square scene), `K.combat(...actors)`, `K.give(actor,
"Hindered", { value, rounds, until, origin })` (through `effects.mjs createEffect`), `K.messages` / `K.lastCard()` (what
`ChatMessage.create` got), `K.notes` (`ui.notifications`), `K.mod("rulequery")` (imports `module/rulequery.mjs`), `K.text(html)`,
`K.setting(key, value)`, `Hooks` (a real bus: a module's register function can be called and its hooks fire on the kit's document
updates), `src("module/x.mjs")` (a file's text).

## The rules of these tests

1. **Real code on real data.** Call the module's own functions with the compendium's own documents. A check that only searches the source
   text is the last resort and its label ends in "(source text)"; a hand-made fixture's label ends in "(hand-made data)".
2. **Every sentence of the Expect gets a `check` or a `needsEyes`.** `auto-pass` means nothing is left for Lucas; when unsure, it is EYES.
   Looks, colors, positions on the screen, animation, sound, timing, a window opening, two browsers, Dice So Nice, the canvas: EYES.
3. **A FAIL is the test's fault until shown otherwise.** Read the module first. Only when the code or the data really disagrees with the
   Expect does the FAIL stay, with its evidence. Never weaken a check to make it pass, and never change `module/`, the content, the book or
   `to-test.md` for a test.
4. No dice luck: a test never depends on a random roll (call the function under the roll with the Tier you need).
5. A test finishes in a few seconds and writes nothing outside this folder.
