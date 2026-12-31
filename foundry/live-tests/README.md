# The live tests

A script Lucas runs once inside his own Foundry (V14, the 2d12 system, as GM). It sets up each scene, does each test's steps, reads the results by itself and gives one report to paste back. What only a person can judge is staged for him, with one short question. Nothing of the system changes.

| File | What it is |
|---|---|
| `runner.mjs` | the core: safety, the helper `t`, the report, the panel |
| `recipes-a.mjs` to `recipes-i.mjs` | the tests' recipes, one file for each group (g to i since v0.1.80: the switches of the first sign in, Health bars, Foundry's interface) |
| `recipes-demo.mjs` | three real tests as examples; in dist only while all the files are empty |
| `build.mjs` | joins all of it into `dist/2d12-live-tests.js` (`--check`: is dist behind? `--claims FILE`: which claims have no recipe) |
| `macro.js` | the macro he pastes |
| `smoke.mjs`, `_bench.mjs`, `_bench-page.mjs` | the proof without Foundry: the runner's own promises (`node smoke.mjs`, about 2 minutes), one group (`--only`), all of them and a table (`--all`; `RED=300` prints what isn't PASS) |

## How it is run

1. Open a world of the 2d12 system as GM, best a new and empty one, with nobody else connected and no fight begun. Keep the tab in view: a hidden tab stops the map's animation, so the clock of a part stops with it.
2. Make a Script macro with the text of `macro.js` and press it. The panel opens and says how long a run takes (a guess read from the recipes; once a part has run here, its own time). Where GitHub can't be reached, the macro asks for the file: he downloads it on any computer and picks it, or pastes its text. Half a file, or a web page saved by mistake, is refused.
3. **Rodar tudo** runs every part that needs nobody, then asks the looks one after another. **Só os visuais**, **Com jogador** (a player's window must be connected), **Só os que falharam** and **Rodar um teste** run less. The parts that passed in one of his reports (`passed.json`, by test) are left out, and the panel and the report say how many; **Repetir até as que passaram** and **Rodar um teste** run them too. After a report, add its PASS lines there; take a test out of it when its rule or its screen changes.
4. At the end press **Copiar relatório** and paste it in the chat.

**Parar** ends the step at once, cleans up and gives the report so far. After F5, a crash or Parar, press the macro again: it first puts back what was left, then offers to go on where it stopped. A part that froze the tab is reported BROKE and not run again. When the cut run is more than an hour old, it first says what it would delete and waits for his press.

Keep only this window of the world open, and don't work in it while the parts run by themselves: what is made in this window then is taken for the tests' and deleted.

## What it promises

- It doesn't start when: he isn't GM; the system isn't twod12; somebody else is connected (but for "Com jogador"); a fight is begun; the map is off; the browser can't keep the copy of his settings; the script would read a second copy of the system; the tests already run in another tab of this browser; another browser's run left its things in this world (it offers to clear them, and asks if that run is still going on). Another Foundry than 14, another system version, a world with things in it and manual dice are only warned about.
- It works in a scene of its own, which he views and players don't see (with a player, that scene is made the active one and his is made active again at the end).
- Everything made in this window while a test runs gets the flag `twod12.liveTest` as it is created, and is deleted after the test. The scene goes at the end. A document without that flag is never deleted, so what he makes in a second window of the same world stays; so does a setting or the clock when he changes it there (named in the report under "CHANGED BY LUCAS HIMSELF"). With a player, that player's chat messages go too.
- A write to a document that was there before is refused by Foundry's own "pre" hooks and named in the report ("HELD BACK"). The exceptions: while Lucas is asked something the world is his, so his own changes go through; and his user's flags, which are put back.
- His settings, his user's flags, the system's keys in localStorage, the world's clock, the sidebar, the scene he was on, its pan and zoom are copied to localStorage first and put back at the end, or at the next start after a crash. A setting of any other module that a test changes is copied just before it is written.
- After a crash only what the run itself wrote is put back. What has another value by then was changed by Lucas, and stays; the panel and the report name it. A setting that the server doesn't take back is tried again at the next start.
- The tests' scene carries a copy of the world's settings too, so that another browser can put them back.
- After each test the windows, questions on the map, selections and targets it left are closed, again once its fight is gone (the system then asks how the encounter ended). Windows that were open before the run, and those of his own documents, stay.
- One test never stops the others: a staging or a cleaning that breaks is BROKE and the next test runs. Only five in a row, Parar, or somebody who connects end the run.
- The page's own `alert`, `confirm` and `prompt` would hold the tab: they are answered with a no, and noted.
- After each test the settings go back to the *base*: the 2d12 settings at their defaults, no dice animation, the test list closed, Modern, dark. So a test reads the same in every world.
- The Test checklist's own answers are never written or put back.
- A part has 30 seconds (`timeout`). One that hangs is BROKE and the next one runs.

## The results

- **PASS**: every check held, and there was at least one.
- **FAIL**: the game did something else. The line has what came and what was expected. A console error during the part that isn't Foundry's own fails it too.
- **BROKE**: the script couldn't do the step (an element or a function not found, a time-out, no check made). The script's fault until shown otherwise.
- **SKIP**: with its reason. A part that `needs` one that failed, broke or was skipped is a SKIP that names it.

The report stays under 20,000 characters: a reason that three parts or more share is said once, as [C1], with the parts' ids; a part with a reason of its own keeps its line. If that is still too long, the details are cut shorter, the notes go, and at last the reds that don't fit are ids only.

## Writing a recipe

A recipe file has no imports. Everything comes from `t`.

```js
export default {
  "n1031-fall-place": {
    async setup(t) { await t.spawn("Durgan (level 1)", { col: 7, row: 11, name: "Durgan" }); },   // optional: staged once for the test
    parts: [
      { claim: "n1031-fall-place#1", text: "what is checked, one line in English", kind: "auto", async run(t) { t.check("he stands", true); } },
      { claim: "n1031-fall-place#1", text: "the window looks right", kind: "look", question: "A janela está fácil de ler?", async run(t) { await t.look("classic"); } }
    ]
  }
};
```

- `claim` begins with the test's id and `#`. Several parts may share a claim; the runner gives them the keys `id#1`, `id#1.2`, `id#1 look`.
- `kind`: `auto`; `look` (Lucas judges; `question` is asked after `run`, in short plain Portuguese); `player` (only in "Com jogador").
- `timeout`: ms, 30000 by default (a question's wait doesn't count). `skip: "why"`: never run, such as a known bug that freezes the tab.
- The auto parts of a test run in order in one staging. `fresh: true` stages it anew first. `needs: "<claim>"`: SKIP when that part failed, broke or was skipped. `after: "<claim>"`: it stands on what that part did, not on its answer, so it runs when that one failed, and is a SKIP only when it broke or was skipped. Both have it staged first when it isn't in the run.
- **The looks run later, in a staging of their own.** So a look can't stand on what an auto part did: it does its own steps after `setup`, or names the part in `needs` and that one is done again first.
- `t.shared` is an object kept from part to part (and from `setup`). A function kept there may use the `t` of the part that made it: its checks and its time are the running part's. After a part that ran out of time it is dead, so that what hung can't write into the next part. `t` still works inside `onCleanup`, for 20 seconds; a check there counts for nothing.
- A promise nobody waits for, a timer that throws, `throw null`: they end up in the part's result, never in the run's.
- A check compares; a step that can't be done throws. Use `t.need` and `t.until` for steps, `t.check`, `t.equal`, `t.near` for claims, so that BROKE and FAIL mean what they say.
- The map is 30 x 20 squares of 100 px, with no walls and global light; (0, 0) is the top left square. The HUD covers the bottom of the screen: rows 6 to 12 are a good place.
- Run it: `node smoke.mjs --only recipes-b.mjs n1031-fall-place` (no build needed). The bench runs the system's real code, its sheets and its style sheets (colors, sizes in px, what is hidden), but has no layout: give a box in `smoke-rects-b.json` where a step needs one. A FAIL about a size or a place can be the bench's.
- Don't commit `dist` from a group's branch: it is built once all are in.

### The helper `t`

An element is given as a selector, an element or a window. A creature (`who`) is the name it was spawned with (its beginning is enough), the handle `spawn` answered, an Actor or a Token. `*` = await it.

**Checks and waiting**

| | |
|---|---|
| `check(label, ok, detail)`, `equal(label, got, want)`, `near(label, got, want, slack = 1)` | a claim; each answers true or false |
| `need(value, what)` | the value, or BROKE "not found: what" |
| `until(fn, { timeout = 4000, what, fail, soft, every = 30 })` * | what fn answers once it is truthy; else BROKE, with `fail` a FAIL that ends the part, with `soft` null |
| `sleep(ms)` *, `frames(n = 2)` *, `now()` | `now` is `performance.now()` |
| `skip(why)`, `note(words)`, `allowErrors(regexp)`, `onCleanup(fn)` | end as SKIP; a line for the report; console errors that are meant; undone at the part's end |

**Creatures**

| | |
|---|---|
| `spawn(name, { col, row, name, linked, hostile, hidden, elevation, system, token, of })` * | a PC or NPC of the compendiums, its own actor and token. `of: who`: one more token of that actor. `system` and `token` are laid over the data. A name taken twice gets a number. |
| the handle | `name`, `actor` (the token's own), `world` (the sidebar's), `token` (on the map), `doc`, `combatant`, `col`, `row`, `center`, `item(name, type)` |
| `who(x)`, `creatures`, `itemOf(who, name, type)` | |
| `give(who, itemName, packs)` *, `weapon(who, name, { hand = "main", mastery })` *, `armor(who, name)` * | dropped on the sheet; wielded; worn. Each answers the item. |
| `put(who, "Hindered", { value, origin, until, rounds, over, extra })` * | a Condition or an Effect, by effects.mjs createEffect; answers the ActiveEffect |
| `health(who, { vigor, resolve, bloodied, strained, surge })` * | sets the Lethal damage taken, with no blow |
| `damage(who, { vigor, resolve, nonlethal, from, wait = 1500 })` * | a blow through Guard, Interrupts and Down. Answers `{ landed, over }`: a Reaction that holds it leaves `landed` false, and `over` is its promise |
| `hit(from, targets, n, { strike = true, title, tier = 2, pool = "B", sub, traits, wait })` * | an attack's damage card for n, by its own path; `{ landed, over, msg }`, once the chat has drawn the card |

**The fight and Actions**

| | |
|---|---|
| `combat(names, { begin = true, order, exact, init, squad = true })` * | names null: everyone. `order`: the turns wanted; the system sets the sides out by its own rule, `exact: true` writes the places by hand, with no empty place between them. `init: { name: n }`, or `{ name: null }`: that one hasn't rolled; `init: false`: nobody has. `begin: false` leaves the fight prepared. |
| `fight`, `turnOf(who)` *, `endTurn({ wait, squad })` *, `ap(who)`, `setAP(who, n)` * | `endTurn` answers the next combatant. A squad's question (which one goes) gets its first answer; `squad: false` leaves it to you. |
| `select(...who)` *, `release()` *, `target(...who)` *, `untarget()` * | |
| `use(who, action, { via = "hud", ap, tier, roll, shift, wait, opts })` * | presses the HUD's button, the sheet's (`via: "sheet"`) or calls useAction (`via: "code"`). `tier` or `roll` also answers the roll window. Answers `{ item, window, msg }` |
| `roll({ tier, ap, weapon, attr, press = true, wait })` * | the open roll window: its Version, its own "force this Tier" (4 a Critical), Roll. A card with no Critical line is rolled with 11 and 11; a Save gets the dice that give that Tier. An Action with no Tiers is just used, and a note says so. Where none of this can be done it is BROKE and says to use `dice()`. Answers the message of the roll's own card, not a line that comes before it ("Escalation rises"), once the chat has drawn it; null when none came |
| `hudEl()`, `hudRow(who, action, { soft })` *, `sheet(who or item, { tab })` * | |

**Windows and the page**

| | |
|---|---|
| `$(sel, root)`, `$$(sel, root)` | |
| `text(el)`, `shownText(el)` | the words as they are written, whatever a style does to them (capitals, hidden parts); the words as the screen shows them |
| `windowOf(q)`, `window(q, { timeout, soft })` *, `closeWindow(q)` * | q: an id, a class, a selector or a RegExp for the title. A window that Foundry is still folding away counts as gone, for `$` and `$$` too. The app (`.element`), or null; `window` waits for it |
| `box(el)`, `css(el, prop, pseudo)`, `visible(el)`, `inView(el, slack)`, `inside(el, box, slack)`, `cutText(el)` | a box is `{ left, top, right, bottom, width, height, x, y }`, x and y its middle; `cutText`: the texts wider than their element |
| `at(x, y)`, `covered(el, dx, dy)` | what the mouse would find there, the panel left out; null when nothing covers the element |
| `contrast(el, { under, pseudo, color })`, `readable(label, el, min = 4.5, o)` | `{ ratio, best, color, background, solid, gradient, picture }`; the check on it. A gradient counts with each of its colors and `ratio` is the worst; one that is only a thin line is left out. `picture`: an image lies in between, whose colors nobody can tell; `readable` then adds a note. `under: "#fff"`: what lies behind when nothing solid does |
| `click(el, { shift, ctrl, alt, x, y, detail, force })` *, `rightClick(el, o)` * | the mouse's events. A button that is off is BROKE. |
| `hover(el, { css = true })` *, `unhover(el)` * | also turns on the page's `:hover` rules, which an event can't |
| `key(key, { shift, ctrl, alt, el, code })` *, `type(el, words, { enter })` * | |

**The map**

| | |
|---|---|
| `mapClick(col, row, o)` *, `mapClick(who or { x, y }, o)` *, `mapMove(...)` * | pointer events on the canvas; `o`: button, double, shift, ctrl, alt. The map moves first if the place is covered |
| `drag(who, [cols, rows] or { col, row }, { drop = true, steps = 8, shift })` * | `{ moved, fallback, col, row }`. `drop: false` holds it: then `labels()`, `drop()` *, `cancel()` *. When Foundry takes no drag from the events it uses TokenDocument#move, says so in `fallback` and in the report |
| `move(who, place or [places], { method = "dragging", wait = true })` *, `measure(who, places)`, `rulerLabels()`, `rulerWhy(who, places)` * | TokenDocument#move; what Foundry's ruler counts (the Token's own measure: the document's gives the bare distance as the cost); the words on its labels; three notes that say why a number is wrong |
| `tokenDraw(who, { deep })`, `drawn(object, { deep })` | what is drawn on a token, or under any map object: `{ obj, kind, name, visible, alpha, box, text, src, loaded, tint, z, depth }`, the box in screen pixels |
| `tokenBox(who)`, `toScreen(point)`, `middle(col, row)`, `reveal(...points)` *, `pixels(object)` | |
| `wall([col, row, col, row], data)` *, `light(col, row, { bright, dim })` *, `darkness(0 to 1, { global })` *, `region(cells or { col, row, w, h }, { name, difficult, behaviors, flags, options })` *, `scene` | |

**Settings, dice, time, what happened**

| | |
|---|---|
| `setting(key, value)` * | a 2d12 setting, or `"core.uiConfig"`; with no value it reads. One that needs a reload is BROKE |
| `theme("light" or "dark")` *, `look("modern" or "classic")` * | |
| `dice([7, 6])` *, `dice(4)` *, `dice({ d12: [...], d6: [...], each: n })` *, `dice({ tier, need })` *, `dice(null)` * | the next d12; every die (or its highest: after two of those in a row one less, or an exploding die would never end); by die; the Tier when the roll needs `need` on its dice (DC less all that is added); luck again. Answers the log of dice |
| `clock(seconds)` * | |
| `messages(since)`, `lastCard(since)`, `cardEl(message)`, `openChat()` * | of this part; `{ msg, el, text }`; the chat opened so that cards have a size |
| `errors()`, `warnings()`, `notices()` | the console's since the last part; Foundry's notices |
| `record(object, method)`, `hooks(names, keep)`, `sample(fn, ms)` *, `appears(selector)` | the calls; the hooks as they come, with their time; fn at each frame; when a selector first matches |
| `ask(question, { prepare })` *, `player()`, `own(who)` * | asks Lucas; the connected player; gives that player the creature |
| `system(module)` * | a module of the system, the same copy that runs. Its exports can't be replaced, so `record` works on objects and classes, not on them |

There is no picture of the screen (`shot`): Foundry offers none that a text report could carry. `pixels` reads a map object's.

## Checked against the docs

Read in the public API, version 14 (foundryvtt.com/api), for each call: `Scene#view`, `#activate`, `#createEmbeddedDocuments`, Scene's data; `TokenDocument#move` with `method: "dragging"`; `Token#measureMovementPath`, `#createTerrainMovementPath`; `Token#control`, `#release`, `#movementAnimationPromise`, `#mouseInteractionManager`, `#setTarget` with `releaseOthers`; `TokenLayer#releaseAll`, `#activate`, `#_draggedToken`; `MouseInteractionManager#isDragging`, `#cancel`, 10 px before a drag, 250 ms for a double click; `Canvas#pan`, `#clientCoordinatesFromCanvas`, `#ready`, `#loading`; `DiceTerm#randomFace`; `Combat#startCombat`, `#nextTurn`, `#activate`; `CombatEncounters#viewed`; `Actor#getTokenDocument`; `ClientSettings#get`, `#set`, `#settings`; `GameTime#advance`, `#set`; `Document#updateSource`, `#setFlag`, `#unsetFlag`; the hooks `preCreate`, `preUpdate` and their false; `ApplicationV2#render`, `#close`, `#element`; `Sidebar#changeTab`, `#toggleExpanded`, `#expanded`; `ClipboardHelper#copyPlainText`; the fields of Region and AmbientLight.

Taken from the system's own code, which uses it in V14: `foundry.applications.instances`, a Region's rectangles and `modifyMovementCost`, a Wall's `c`, `core.uiConfig`'s `colorScheme`, `canvas.app.view`.

## Assumed

Not found in the docs, so the first run in Foundry has to show it. Each one ends as BROKE or a note in the report, never as a PASS:

- the system's entry has a `<script src>` on the page; else its address is worked out with `getRoute`. Whichever it is, the copy is compared with the one that runs before anything starts;
- PIXI takes a pointer event made by a script on `renderer.events.domElement` (it reads its place from `clientX` and `clientY`); Foundry doesn't ask for `isTrusted`;
- `randomFace` is what `DiceTerm#roll` asks when the dice aren't manual;
- the ruler's labels have the class `waypoint-label`;
- `setTarget`, `control` and the HUD answer within 350 ms;
- `updateSetting` and `updateWorldTime` are called before `ClientSettings#set` and `GameTime#set` answer in the window that asked (so a call at any other time is another window's);
- a "pre" hook's false for one document of a batch leaves the others alone;
- Foundry redraws its scheme when `core.uiConfig` is set, and puts `theme-light` or `theme-dark` on the page;
- `renderer.extract.canvas` (PIXI 7) answers at once.
