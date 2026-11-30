// What the review page shows: the cross-cutting problems, then one section per group G1 to G14 (inventory.md's order).
// "today" = a replica state unchanged. A variant = the same state with a class of variants.css and the edits written here.
export default function content(H) {
  const { st, rep, repAll, ask, urg, avail, col, mk, tab } = H;
  let nVar = 0, nMock = 0, nProb = 0;
  const m = (html, cls = "", note = "") => { nMock++; return mk(html, cls, note); };
  const T = (...mocks) => `<figure class="var"><div class="vl">Today</div>${mocks.join("")}<figcaption class="dim">The replica, unchanged.</figcaption></figure>`;
  const Tn = (cap, ...mocks) => `<figure class="var"><div class="vl">Today</div>${mocks.join("")}<figcaption class="dim">${cap}</figcaption></figure>`;
  const V = (label, cap, ...mocks) => { nVar++; return `<figure class="var"><div class="vl">${label}</div>${mocks.join("")}<figcaption>${cap}</figcaption></figure>`; };
  const P = (id, title, what, cols, after = "") => { nProb++; return `<article class="pb" id="${id}"><h3>${id} · ${title}</h3><p>${what}</p><div class="row">${cols.join("")}</div>${after}</article>`; };
  const lucas = t => `<p class="lu">Lucas: ${t}</p>`;
  const today = (ids, note = "") => `<h4>Today, 1 to 1</h4><div class="today2"><div><div class="lab">1x (298 x 172 px)</div>${ids.map(i => m(typeof i === "string" ? st(i) : i.html, "", typeof i === "string" ? `<code>${i}</code>` : i.note)).join("")}</div><div class="x2"><div class="lab">2x, for reading</div>${ids.map(i => m(typeof i === "string" ? st(i) : i.html)).join("")}</div></div>${note ? `<p class="dim">${note}</p>` : ""}`;
  const diffs = items => `<h4>The other members' differences</h4><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
  const refs = (items, own = true) => `<h4>${own ? "Problems drawn elsewhere that touch this group" : "No problem of its own was found: for review. Problems drawn elsewhere that touch it"}</h4><p class="refs">${items.map(([p, t]) => `<a href="#${p}">${p}</a> ${t}`).join(" · ")}</p>`;
  const ed = (id, ...pairs) => { let h = st(id); for (let i = 0; i < pairs.length; i += 2) h = rep(h, pairs[i], pairs[i + 1]); return h; };
  const SMALL = "<small>Forced Movement ignores Difficult Terrain and triggers no Reactions; a wall or a creature in the way stops it (a Collision).</small>";
  const TIES = '<span class="lb-side lb-ties"><span class="lb-lbl">Ties</span><button type="button" data-side="left" class="on">Left</button><button type="button" data-side="right" class="">Right</button><kbd>Tab</kbd></span>';
  const TIES_OFF = '<span class="lb-side lb-ties off"><span class="lb-lbl">Ties</span><button type="button" data-side="left" class="" disabled>Left</button><button type="button" data-side="right" class="" disabled>Right</button><kbd>Tab</kbd></span>';
  const seg = (lbl, a, b) => `<span class="lb-side lb-ties"><span class="lb-lbl">${lbl}</span><button type="button" class="on">${a}</button><button type="button">${b}</button></span>`;

  const K = {}; // edited columns kept for the last section
  const X = []; // the cross-cutting problems
  const G = {}; // each group's own problems

  // ================= CROSS-CUTTING =================
  // P2
  {
    const ids = ["judge", "squad", "forced-repo"];
    const b = [
      ed("judge", '">which creature? Click its token.', '"><b>Judge:</b> which creature? Click its token.'),
      ed("squad", '<span class="lb-q">Which one goes now?</span>', "<b>Goblin Sneak</b>, 4 of the squad left: which one goes now?"),
      ed("forced-repo", '">Within the area: click its new square.', '"><b>Goblin Sneak 2 is Repositioned up to 5 squares.</b> Within the area: click its new square.')
    ];
    const c = [tab(st("judge"), "Situational · Judge"), tab(st("squad"), "Situational · Goblin Sneak, 4 left"), tab(st("forced-repo"), "Situational · Goblin Sneak 2: Repositioned 5")];
    X.push(P("P2", "Every question's title is hidden", "The HUD hides the title line of every question (<code>.lb-head</code>). What stays often has no subject or starts in lower case: \"which creature? Click its token.\" (Judge), \"Which one goes now?\" (which squad?), \"Within the area: click its new square.\" (who, how far?). Touches every question, G1 to G7.", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>The title line is shown again</b> (one line, 12 px bold, cut with an ellipsis), as rule A had it. Costs 18 px in every question. CSS only.", ...ids.map(i => m(st(i), "t-show"))),
      V("B", "<b>The title is folded into the sentence</b> (\"Judge: which creature?\"). No new line when the sentence has room; a long one gains a line. A pure function changes.", ...b.map(h => m(h))),
      V("C", "<b>The title goes beside the tab's word</b> while a question is up. No height at all, but the bar is 279 px with Target beside it: long titles are cut, and the title is far from the buttons. Markup and code.", ...c.map(h => m(h)))
    ]));
  }
  // P3
  {
    const ids = ["evade-card", "rx2", "hiding"];
    const trimmed = ed("evade-card", "Evade up to 1 square: no reactions; not into or through Difficult Terrain; ending no farther from Orc Warrior (3 sq.). Drag your token.", "Evade up to 1 square: no reactions; not into or through Difficult Terrain; ending no farther from Orc Warrior (3 sq.).");
    X.push(P("P3", "The words are small", "Question text 10.5 px, every button 10 px bold, tags 9.5 px, the count 11 px, Hiding's rows 10.5 px. The Actions deck beside the tab uses 12 px." + "", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>One scale: 12 px text, 12 px semibold buttons, 11 px for second lines.</b> Every entry grows about 15%: the Evade with its note and two Reactions no longer fit without scrolling. CSS only.", ...ids.map(i => m(st(i), "s-a"))),
      V("B", "<b>12 px for what is read first</b> (the sentence, a name, the buttons); 10.5 px kept for second lines (a Reaction's sentence, the rule's small print, tags). Less growth; two sizes on purpose.", ...ids.map(i => m(st(i), "s-b"))),
      V("C", "<b>A's sizes, and the words trimmed to pay for them:</b> \"Drag your token.\" and \"Move your token, then Continue.\" go (the map and the button say it). Each text reviewed one by one; only the questions gain (this Evade still needs three lines).", m(trimmed, "s-a"), m(st("rx2"), "s-a"), m(st("hiding"), "s-a"))
    ], lucas("\"Minion selection in the situational tab is too small, words are too small there.\" The pictures are P1.")));
  }
  // P4
  {
    const ids = ["evade-basic", "forced-slide", "charge-0"];
    const c = [
      ed("evade-basic", "</i> Undo</button>", "</i> Undo: no move yet</button>"),
      ed("forced-slide", "</i> Take back a step</button>", "</i> Take back: no step yet</button>"),
      ed("charge-0", "disabled>Charge</button>", "disabled>Charge: pick an enemy</button>")
    ];
    X.push(P("P4", "An off button looks on", "A disabled button in a question keeps its full bronze fill: Undo before a move, Take back a step before a step, Charge with no target, the Ties with no tie. All three columns below show off buttons.", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>Off = an outline in faint ink, no fill.</b> The shape and place stay (rule A). Reads as \"not now\" in both themes. CSS only.", ...ids.map(i => m(st(i), "off-a"))),
      V("B", "<b>Off = 45% opacity</b>, what the list's buttons already do. One rule for both button systems; a faded bronze can still read as on in the dark theme.", ...ids.map(i => m(st(i), "off-b"))),
      V("C", "<b>A, and the label says why.</b> No hover text needed; labels get long (the Slide's row wraps to two) and change width when the button turns on (against P8).", ...c.map(h => m(h, "off-a")))
    ]));
  }
  // P8
  {
    const ids = ["area-burst-0", "area-burst-1", "area-burst-far", "forced-push"];
    X.push(P("P8", "Buttons move again (rule A was lost)", "An empty status line takes no height, so the area's Cancel drops 13 px when the mouse enters the map and rises again on \"Too far\"; the Forced Movement's buttons move when the result appears. Rows 1 to 3 are one placement (off the map, on it, too far); row 4 a Push with its result.", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>Reserved lines:</b> the status keeps its line when empty (two for a Forced Movement), the sentence keeps one, the scrollbar keeps its place. Within one question nothing moves; between questions the way out is still at different heights. CSS only; every question a line taller.", ...ids.map(i => m(st(i), "fx-a"))),
      V("B", "<b>The question takes the pane's whole height, its buttons on the bottom edge</b> (rule A as built in v0.0.529): the way out is the column's bottom right corner in every question. The list under it is reached by the wheel only.", ...ids.map(i => m(st(i), "fx-b"))),
      V("C", "<b>The buttons in a fixed column at the right</b> (rule B), the way out always its bottom slot. Nothing moves and no height is reserved, but the sentence gets 156 px and more lines (the Push now scrolls), and stacked buttons look like nothing else in the HUD.", ...ids.map(i => m(st(i), "fx-c")))
    ], lucas("\"When using the area, if I move it around, the 'Cancel' button on the hud also moves around [...] Lets make all buttons of the situational tab be fixed.\" He chose rule A on 2026-11-27; the overhaul removed its CSS.")));
  }
  // P9
  {
    const rxLine = '<div class="h3-sit-urg"><div class="rxline"><span class="rj-txt"><b>Snap Shot</b> · Orc Warrior moves</span><button type="button" class="hb-btn">Use · 1R</button><button type="button" class="hb-btn q">Pass</button></div></div>';
    K.nowB = col({ n: 5, inner: `<div class="scr"><div class="hb-ask">${ask("crowded")}</div><div class="h3-sit-avail">${avail("crowded")}</div></div>${rxLine}` });
    const a = col({ n: 5, inner: `<div class="h3-sit-urg">${urg("crowded")}</div><div class="scr"><div class="hb-ask">${ask("crowded")}</div><div class="h3-sit-avail">${avail("crowded")}</div></div>` });
    const b = col({ n: 5, inner: `<div class="scr"><div class="hb-ask">${ask("crowded")}</div><div class="h3-sit-avail">${avail("crowded")}</div></div>${rxLine}` });
    const c = col({ n: 5, inner: `<div class="scr"><div class="hb-ask">${ask("crowded")}</div><div class="h3-sit-urg">${urg("crowded")}</div><div class="h3-sit-avail">${avail("crowded")}</div></div><button type="button" class="more">1 Reaction waits below: Snap Shot<i></i></button>` });
    X.push(P("P9", "Urgent things fall below the fold", "A Reaction that arrives while a question is up is drawn under it: here its Use button is half below the pane's edge (an Evade asked, then Snap Shot offered; Granted, Hiding and Prone below). The tab shows only a count.", [
      T(m(st("crowded"))),
      V("A", "<b>Reactions fixed at the pane's top;</b> the question and the rest scroll under them. Use and Pass are always whole; the question is pushed down and partly hidden while a Reaction waits (a move, against P8).", m(a, "now")),
      V("B", "<b>While a question is up, a Reaction is one line fixed at the pane's bottom</b> (name, the moment, Use, Pass); it opens to the full entry when the question closes. Nothing above it moves; the moment's sentence is cut when long.", m(b, "now")),
      V("C", "<b>The order stays; a fixed line says what waits below</b> and a click scrolls to it. The smallest change; Use is still one click and a scroll away.", m(c, "now"))
    ]));
  }
  // P13
  {
    const ids = ["evade-card", "rx2", "granted"];
    X.push(P("P13", "Two button systems in one tab", "Questions use 21 px buttons (padding 0 6 px), list entries 18.5 px (padding 2 px 7 px), Granted a 14.5 px stamp. All 10 px bold.", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>One button: 22 px tall, 12 px semibold, padding 0 8 px</b> (it carries P3 for buttons). Everything grows a little; the Evade's three buttons still fit one row.", ...ids.map(i => m(st(i), "b-a"))),
      V("B", "<b>Two sizes on purpose:</b> 22 px / 12 px in a question (the thing to do now), 20 px / 11 px in the list. Keeps a hierarchy; still two systems to keep in step.", ...ids.map(i => m(st(i), "b-b"))),
      V("C", "<b>One height (20 px) and padding, the type left at 10 px bold.</b> The smallest change; P3 and P14 stay open.", ...ids.map(i => m(st(i), "b-c")))
    ]));
  }
  // P14
  {
    const hidB = st("hiding").replace(/<button type="button" class="h3-hd-x"[^>]*>✕<\/button>/g, '<button type="button" class="hb-btn q">Remove</button>');
    const grB = repAll(st("granted"), 'class="hb-st"', 'class="hb-btn"').replace(/>0 AP<\/button>/g, ">Use · 0 AP</button>");
    const hidC = rep(st("hiding"), '<div class="h3-hd-r"><svg', '<div class="h3-hd-r open"><svg').replace(/(aria-label="Remove Goblin Sneak 1">✕<\/button><\/div>)/, '$1<div class="rowmenu"><button type="button" class="hb-btn q">Switch to Hidden</button><button type="button" class="hb-btn q">Remove</button></div>');
    X.push(P("P14", "Small targets", "The remove mark is 15 x 14 px, the Granted stamp \"0 AP\" 29 x 14.5 px. (The pictures, 34 x 21 px, are P1.)", [
      T(m(st("hiding")), m(st("granted"))),
      V("A", "<b>A 22 x 22 px hit area</b> for the remove mark and a 44 x 22 px stamp; the glyphs stay small. The dashed line is this mockup's marker of the area, not drawn in the system. CSS only.", m(st("hiding"), "hit-a"), m(st("granted"), "hit-a")),
      V("B", "<b>Words in the place of marks:</b> a Remove button, and the stamp reads \"Use · 0 AP\". Clear; the creature's name loses about 35 px.", m(hidB), m(grB)),
      V("C", "<b>The name opens a small menu</b> (switch, remove), drawn open on the first row. Big targets, but a hidden action and a second click. Hiding and Marks only.", m(hidC, "hit-c"))
    ]));
  }
  // P15
  {
    const proneA = repAll(repAll(repAll(st("prone"), 'class="hb-btn">Crawl 1', 'class="hb-btn q">Crawl 1'), 'class="hb-btn">Crawl 3', 'class="hb-btn q">Crawl 3'), 'class="hb-btn">Break Free', 'class="hb-btn q">Break Free');
    const hidB = st("hiding").replace(/<button type="button" class="hb-btn q h3-hd-st"[^>]*>(Unsensed|Hidden)<\/button>/g, (x, s) => `<span class="seg"><button type="button" class="hb-btn q${s === "Unsensed" ? " cur" : ""}">Unsensed</button><button type="button" class="hb-btn q${s === "Hidden" ? " cur" : ""}">Hidden</button></span>`);
    K.proneA = proneA; K.hidB = hidB;
    X.push(P("P15", "What looks like a button isn't, and the reverse", "Marks' \"Judged\" / \"Taunted\" / \"Bound Ally\" have a button's outline and do nothing; Prone's four buttons are all filled (no main choice); Hiding's state is a button that flips on a click but reads as a label.", [
      T(m(st("marks")), m(st("prone")), m(st("hiding"))),
      V("A", "<b>Marks: the condition's word as plain text. Prone: Stand filled, the rest outlined.</b> Hiding unchanged.", m(st("marks"), "mk-plain"), m(proneA), m(st("hiding"))),
      V("B", "<b>Hiding's state as a two-way control</b> (both words, the current one filled): what a click does is visible. The name loses about 50 px. Marks and Prone unchanged.", m(st("marks")), m(st("prone")), m(hidB, "sw")),
      V("C", "<b>Both A and B.</b>", m(st("marks"), "mk-plain"), m(proneA), m(hidB, "sw"))
    ]));
  }
  // P19
  {
    X.push(P("P19", "The tab's label is not in the display font", "<code>hud.css</code> asks for Source Serif 4 on the tab, but a broader rule gives every HUD button Source Sans 3. Today: 12 px bold small caps, Sans.", [
      T(m(st("rx"))),
      V("A", "<b>Source Serif 4</b>, as the stylesheet meant. STYLE-3 keeps the Serif for a big title; a 12 px tab is not one.", m(st("rx"), "tb-a")),
      V("B", "<b>Source Sans 3, no small caps</b> (12 px bold, normal case): STYLE-3's rule, and one fewer \"interface kit\" trait.", m(st("rx"), "tb-b"))
    ]));
  }
  // P21
  {
    const c = [
      ed("evade-basic", "</i> Undo</button>", '</i> Undo <span class="k">Ctrl+Z</span></button>', ">End move</button>", '>End move <span class="k">Esc</span></button>'),
      ed("forced-repo", "</i> Take back a step</button>", '</i> Take back a step <span class="k">Backspace</span></button>', ">Don't move it</button>", '>Don\'t move it <span class="k">Esc</span></button>')
    ];
    X.push(P("P21", "The keyboard keys are hidden", "The keys' line is hidden in the HUD, so Esc, Enter, Backspace and Ctrl+Z are invisible; only the Ties' Tab shows (P12).", [
      T(m(st("evade-basic")), m(st("forced-repo"))),
      V("A", "<b>The keys as one faint line</b> above the buttons, plain words (no boxed keys). 16 px more in each question: the Reposition with its small print now overflows (see P10).", m(st("evade-basic"), "ky-a"), m(st("forced-repo"), "ky-a")),
      V("B", "<b>Nothing drawn</b> (today); the keys stay in the buttons' accessible labels and the changelog. No cost; a player must already know them.", m(st("evade-basic")), m(st("forced-repo"))),
      V("C", "<b>The key named inside its button.</b> Found where it is needed; rows of three buttons wrap to a second row (the Reposition).", ...c.map(h => m(h, "ky-c")))
    ]));
  }
  // P26
  {
    const ids = ["forced-repo", "rally-who", "squad"];
    X.push(P("P26", "Light theme gaps (hard-coded colors)", "Three old rules still reach the tab: the Forced Movement's result is <code>#f3d39c</code> in both themes (unreadable on light), \"You (Kaela)\" is green in the dark theme only, the squad's number badge is dark in both. <b>Switch the page to Light to see them.</b>", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>Every color from a token:</b> the result in the count's gold, \"you\" in the ok green of each theme, the badge on the panel's color.", ...ids.map(i => m(st(i), "tk-a"))),
      V("B", "<b>Tokens, and no color where there is no meaning:</b> the result and \"You (Kaela)\" in ink (the word \"You\" already says it), the badge as an outline button's colors. STYLE-3: a color only for a meaning.", ...ids.map(i => m(st(i), "tk-b")))
    ]));
  }
  // P27
  {
    const t = col({ ask: ask("setup-strafe") + ask("judge"), n: 2 });
    const a = col({ ask: ask("judge") + ask("setup-strafe"), n: 2 });
    const b = col({ ask: ask("setup-strafe") + '<span class="lb-next">Next: <b>Judge</b>: which creature?</span>', n: 2 });
    X.push(P("P27", "Two questions at once", "A Setup's movement and a pick can both wait: they stack in one box with nothing between them, and the first's buttons read as part of the second.", [
      Tn("Put together from two replica states (<code>setup-strafe</code>, <code>judge</code>) in one box, as <code>hudAskSlot</code> stacks them.", m(t)),
      V("A", "<b>A hairline and 6 px between them, the newest first.</b> CSS and the order; both are still on screen and the older one moves down when the new one arrives.", m(a, "q2-a")),
      V("B", "<b>One question at a time;</b> the second waits as one line, \"Next: ...\", and takes the first's place when it closes. Nothing moves; a module's behavior changes (and a double click on Cancel must not close both).", m(b, "q2-b"))
    ]));
  }
  // P28
  {
    const t = col({ urg: urg("crowded"), avail: avail("crowded"), n: 4 });
    X.push(P("P28", "Boxes inside boxes", "Every entry is a filled box with a colored bar, inside the pane's frame; Hiding has a ruled Add block inside its box, Granted a header inside its box. STYLE-3 names \"boxes inside boxes\" as a look to avoid.", [
      Tn("Put together from the <code>crowded</code> state's list, without its question.", m(t)),
      V("A", "<b>No fills at all:</b> entries are ruled sections (the sheet's printed look); only an urgent entry keeps its 3 px bar. The calmest; an urgent entry stands out by its bar and purple button alone.", m(t, "nb-a")),
      V("B", "<b>Boxes for urgent entries only</b> (a question, a Reaction); the rest ruled sections. Urgent things stay loud, the list goes quiet.", m(t, "nb-b"))
    ]));
  }
  // P29
  {
    const ev = ed("evade-basic", "Evade up to 3 squares", "Evade up to 2 squares", "<b>3</b> squares left", "<b>2</b> squares left");
    const evA = rep(ev, '<span class="lb-head"><b>Kaela</b></span>', '<span class="lb-head"><b>Volley</b> <span class="lb-tag">Evade 2</span></span>');
    const rxB = ed("rx", "Orc Warrior moves", "Orc Warrior 2 moves");
    X.push(P("P29", "Context the tab doesn't give", "After a card, the Evade's bar names no Action (Volley's Evade 2 reads like a Basic Evade); a Setup's bar shows the Setup sentence without the Action's name; a Reaction says \"Orc Warrior moves\" with two Orc Warriors on the map. A and B answer different entries: either, both or neither.", [
      Tn("Volley's Evade 2 (the <code>evade-basic</code> state with its number changed), Strafe's Setup, Rebuke.", m(ev), m(st("setup-strafe")), m(st("rx"))),
      V("A", "<b>The Action's name as the title of a movement or a Setup</b> (P2 A's line). Costs P2 A's 18 px.", m(evA, "t-show"), m(st("setup-strafe"), "t-show"), m(st("rx"))),
      V("B", "<b>A Reaction's sentence names the token as the map does</b> (\"Orc Warrior 2\"). No size cost; the moment's text is built in code.", m(ev), m(st("setup-strafe")), m(rxB))
    ]));
  }
  // P30
  {
    const t = col({ urg: urg("rx"), avail: avail("extras"), n: 3 });
    X.push(P("P30", "Spaced capital micro-labels", "The tags REACTION / STRIKE / MOVE / WEAPON at the right of a title: 9.5 px bold capitals, letter-spaced, gold. STYLE-3 names this an \"AI feel\" trait.", [
      Tn("Put together from <code>rx</code> and <code>extras</code>.", m(t)),
      V("A", "<b>The tag as a normal word after the name</b> (\"Rebuke · Reaction\", 11 px, muted). CSS only.", m(t, "tg-a")),
      V("B", "<b>No tag:</b> the bar's color already says Reaction (purple); Prone, Immobilized and Unloaded name themselves. Less text; \"Charge\" alone loses \"Strike\".", m(t, "tg-b")),
      V("C", "<b>The tag stays at the right, in normal case and muted</b> (10.5 px). The smallest change.", m(t, "tg-c"))
    ]));
  }

  // ================= GROUPS =================
  // G1
  {
    const crawl = ed("advance-basic", "Advance up to 6 squares. Drag your token.", "Crawl up to 1 square. Drag your token.", "<b>4</b> squares left", "<b>1</b> square left");
    const crawlA = rep(crawl, "Crawl up to 1 square. Drag", "Crawl up to 1 square, ignoring Difficult Terrain. Drag");
    const tumA = ed("advance-basic", "Advance up to 6 squares. Drag", "Tumble: Advance up to 6 squares, through enemies' spaces (1 square each; never end in one). Drag");
    const crawlB = rep(crawl, '</span><span class="lb-stat', '</span><span class="lb-note">Crawl ignores Difficult Terrain.</span><span class="lb-stat');
    const tumB = ed("advance-basic", '</span><span class="lb-stat', '</span><span class="lb-note">Tumble: through enemies\' spaces, 1 square each; never end in one.</span><span class="lb-stat');
    const p24 = P("P24", "Free-movement texts don't say the special rules", "Crawl, Tumble and Sneak reuse the Advance / Evade sentence: nothing says a Crawl ignores Difficult Terrain, a Tumble passes through enemies' spaces, a Sneak keeps Hide. Row 1 a Crawl, row 2 a Tumble (today it is the Advance's text; its name is in the hidden title).", [
      Tn("<code>advance-basic</code> with the Crawl's words; the Tumble is that state unchanged.", m(crawl), m(st("advance-basic"))),
      V("A", "<b>The rule inside the sentence.</b> One text to read; the sentence gets a line longer. The words come from each Basic Action's card.", m(crawlA), m(tumA)),
      V("B", "<b>A second, muted line with the Action's own note</b> (its card's Special). The sentence stays the same in every movement, so the eye learns it; one line more.", m(crawlB, "mv"), m(tumB, "mv"))
    ]);
    const a25 = ed("evade-basic", 'class="lb-go lb-adv"', 'class="lb-adv"', 'class="lb-go lb-undo"', 'class="lb-undo"', 'class="lb-give lb-end"', 'class="lb-give lb-end fill"');
    const b25 = ed("evade-basic", '<button type="button" class="lb-go lb-adv"><i class="fa-solid fa-person-running"></i> Advance</button>', "", "Drag your token.</span>", 'Drag your token. <a class="swap">Switch to Advance</a></span>', 'class="lb-go lb-undo"', 'class="lb-undo"', 'class="lb-give lb-end"', 'class="lb-give lb-end fill"');
    const c25 = ed("evade-basic", '<button type="button" class="lb-go lb-adv"><i class="fa-solid fa-person-running"></i> Advance</button>', '<span class="seg"><button type="button" class="cur">Evade</button><button type="button">Advance</button></span>', 'class="lb-go lb-undo"', 'class="lb-undo"', 'class="lb-give lb-end"', 'class="lb-give lb-end fill"');
    K.evC = ed("evade-card", '<button type="button" class="lb-go lb-adv"><i class="fa-solid fa-person-running"></i> Advance</button>', '<span class="seg"><button type="button" class="cur">Evade</button><button type="button">Advance</button></span>', 'class="lb-go lb-undo"', 'class="lb-undo"', 'class="lb-give lb-end"', 'class="lb-give lb-end fill"');
    const p25 = P("P25", "The Evade's buttons read as three equal choices", "Advance (it turns the Evade into an Advance) and Undo are filled like main actions, End move is the quiet one; the real act, dragging the token, is on the map. The swap's label changes width when clicked (Advance / Evade), and an Advance has no swap, so Undo sits 68 px further left there.", [
      T(m(st("evade-basic")), m(st("advance-basic"))),
      V("A", "<b>End move filled (the one button that ends the question); the swap and Undo outlined.</b> Classes only. Undo still starts at a different x in an Evade and an Advance.", m(a25, "off-a"), m(ed("advance-basic", 'class="lb-go lb-undo"', 'class="lb-undo"', 'class="lb-give lb-end"', 'class="lb-give lb-end fill"'))),
      V("B", "<b>The swap is a link at the end of the sentence;</b> the row is Undo and End move in both an Evade and an Advance (same places). A link is a new kind of control in the tab.", m(b25, "mv off-a"), m(ed("advance-basic", 'class="lb-go lb-undo"', 'class="lb-undo"', 'class="lb-give lb-end"', 'class="lb-give lb-end fill"'))),
      V("C", "<b>The swap is a two-way control (Evade | Advance, the current one filled), a fixed width.</b> It says what the movement is now and never changes size; in a plain Advance its slot is empty or Undo moves (drawn: Undo moves).", m(c25, "mv off-a"), m(ed("advance-basic", 'class="lb-go lb-undo"', 'class="lb-undo"', 'class="lb-give lb-end"', 'class="lb-give lb-end fill"')))
    ]);
    G.G1 = { nav: "G1 Free movement", title: "G1 · Free movement (\"End move\")",
      body: `<p>Advance, Evade, Crawl, Tumble, Sneak; a dragged Advance; card movements (Darting Blade, Volley, Footwork, Slip Away, Circling Shot Tier 3, Slipping Touch Tier 1, Blood for Blood). Drawn: <b>Circling Shot Tier 3</b>, the Evade with its "no farther" note (three lines, the count, three buttons; 92 px of the pane's 132).</p>`
        + today(["evade-card"])
        + diffs(["<b>Evade against Advance:</b> an Evade has a third button, Advance (the swap); an Advance has only Undo and End move, so Undo sits 68 px further left. After the swap the button reads Evade and the text \"Advance now (triggers reactions). Drag your token.\"", "A card's Advance says \"without spending AP\"; a Basic one doesn't.", "Crawl, Tumble and Sneak reuse the Advance / Evade wording (P24).", "Fleet changes only the number.", "Undo is off (but drawn filled, P4) until the token has moved."])
        + p24 + p25
        + refs([["P2", "the hidden title"], ["P3", "small words"], ["P4", "Undo off looks on"], ["P8", "the swap's width, the text's height"], ["P13", "button sizes"], ["P21", "hidden keys"], ["P29", "no Action name after a card"]]) };
  }
  // G2
  G.G2 = { nav: "G2 Setup's movement", title: "G2 · A Setup's movement (\"Continue\")",
    body: `<p>Strafe, Reckoning, Lay On Hands, Snap Shot, Circling Shot, Ricochet, Pass Through, Hallowed Stance. Drawn: <b>Ricochet</b>, the longest Setup sentence (three lines; 92 px).</p>`
      + today(["setup-ricochet"])
      + diffs(["<b>Lay On Hands has no roll:</b> its button reads Continue (67 px) in the place of Continue: the roll (104 px).", "Snap Shot's is a Reaction: Cancel the Action gives the Reaction up.", "Ricochet's \"must\": Continue with squares left warns.", "The text is the card's own Setup sentence, of any length, followed by \"Move your token, then Continue.\""])
      + refs([["P2", "the Action's name is in the hidden title"], ["P29", "the same, drawn on Strafe"], ["P3", "\"Move your token, then Continue.\" is what option C trims"], ["P8", "the buttons' height follows the sentence"], ["P21", "Enter and Esc are hidden"], ["P27", "a Setup and a pick at once"]], false) };
  // G3
  {
    const ids = ["forced-push", "forced-repo"];
    const c = ids.map(i => ed(i, "</i> Rules</button>", "</i> Rules: no Reactions; Collisions</button>"));
    const p10 = P("P10", "Forced Movement is the tallest question", "The rule's small print (three lines at 11 px, larger than the 10.5 px sentence) is shown, though rule A left it out; the result is in a hard-coded pale gold, unreadable on the light theme. A Push with a result is 120 px of the pane's 132.", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>No small print in the HUD</b> (the Rules button opens it); the result in the count's gold. 39 px shorter. CSS only.", ...ids.map(i => m(st(i), "fm-a"))),
      V("B", "<b>The small print kept as one cut line</b> at 10.5 px; the result in gold. 26 px shorter; a cut sentence tells little.", ...ids.map(i => m(st(i), "fm-b"))),
      V("C", "<b>The rule's gist in the Rules button's label.</b> Always readable; a wide button: with Take back a step the row wraps to two (row 2).", ...c.map(h => m(h, "fm-a")))
    ]);
    const l3a = ed("forced-push", '<span class="lb-keys">', `<span class="lb-tierow">${seg("Path (Tab)", "Straight", "Diagonal")}</span><span class="lb-keys">`);
    const l3b = ed("forced-push", "</i> Rules</button>", '</i> Rules</button><button type="button">Path: straight <span class="k">Tab</span></button>');
    const l3 = P("L3", "Lucas's note: the Push's path", "Not built: a Push straight back, then diagonally, chosen as the Line's Ties are. Drawn on P10 A (no small print), since today's bar has no room.", [
      T(m(st("forced-push"))),
      V("A", "<b>A two-way control in its own row</b> (Path: Straight | Diagonal, the key in its label), the same control as the Ties of P12 A. One row more (25 px).", m(l3a, "pa fm-a")),
      V("B", "<b>One button that flips</b> (\"Path: straight\"), in the buttons' row. No height; the other path is not named until clicked.", m(l3b, "ky-c fm-a"))
    ], lucas("\"Push: Tab to change the path\" (straight back, then diagonally), as the Line's Ties (playtest 12)."));
    G.G3 = { nav: "G3 Forced Movement", title: "G3 · Forced Movement (\"Don't move it\")",
      body: `<p>Shove, Haul, Relocate; Sworn Blade, Drawing Light, Bulwark of Faith, Hold the Line (Rescue), Trick Shots, Strafe Tier 3, Seizing Cut, Word of Radiance, Reckoning, Backhand. Drawn: <b>a Slide before a step</b> (Bulwark of Faith) and <b>a Reposition with a step taken</b> (Relocate): the sentence, the rule's small print, the result, three buttons (107 px).</p>`
        + today(["forced-slide", "forced-repo"])
        + diffs(["<b>Push and Pull have no \"Take back a step\"</b> (two buttons; Don't move it in the same place).", "Pull's sentence is the longest (\"Toward X: click the square where it ends (its own square: a Collision)\").", "The result line (\"Wall: 1 unused, 3 Vigor damage ...\") shows only while the mouse is on a square and can be two lines: a Push with it is 120 px (drawn under P10).", "Take back a step is off (drawn filled, P4) until a step was clicked."])
        + p10 + l3
        + refs([["P2", "\"X is Slid up to N squares\" is in the hidden title"], ["P4", "Take back a step off looks on"], ["P8", "the buttons move with the result"], ["P21", "Enter, Backspace, Esc hidden"], ["P26", "the result's color"]]) };
  }
  // G4
  {
    const lineA = ed("area-line", TIES, "", '<span class="lb-keys">', `<span class="lb-tierow">${seg("Ties (Tab)", "Left", "Right")}</span><span class="lb-keys">`);
    const chA = ed("charge-1", TIES, seg("Ties (Tab)", "Left", "Right"));
    const lineC = ed("area-line", TIES, '<button type="button">Tie: Left <span class="k">Tab</span></button>');
    const chC = ed("charge-1", TIES, '<button type="button">Tie: Left <span class="k">Tab</span></button>');
    K.lineA = lineA; K.chA = chA;
    const p12 = P("P12", "The Ties control is out of scale", "Its label is 12.5 px (the largest text in the tab); the Tab key is a gold boxed key in the buttons' row and reads as a fourth button; the chosen side is not drawn (P5). Row 1 the Line, row 2 the Charge.", [
      T(m(st("area-line")), m(st("charge-1"))),
      V("A", "<b>One two-way control at 11 px, the key in its label, the chosen side filled;</b> in the Line it gets its own row above Cancel. Clear and the same control everywhere; the Line is a row taller (25 px).", m(lineA, "ti-a"), m(chA, "ti-a")),
      V("B", "<b>No boxed key, the label at the sentence's size, the chosen side filled.</b> CSS only; the key is then nowhere (P21).", m(st("area-line"), "ti-b seg-on"), m(st("charge-1"), "ti-b seg-on")),
      V("C", "<b>One button that flips</b> (\"Tie: Left\"). Half the width; the other side is not named until clicked.", m(lineC, "ky-c"), m(chC, "ky-c"))
    ]);
    G.G4 = { nav: "G4 Area placement", title: "G4 · Area placement (\"Place ...\")",
      body: `<p>Volley and Covering Fire (a 3 Burst within the weapon's range), Crack the Ground (Line 3). Drawn: <b>Crack the Ground's Line with a tie</b>: the sentence, the count, the Ties and Cancel (65 px).</p>`
        + today(["area-line"])
        + diffs(["A Burst has no Ties (Cancel alone in its row) and shows the <b>Too far</b> warning in the count's place; a Line never has \"within\".", "The title (\"Place Line 3\", \"Place 3 Burst within 15 sq.\") is hidden (P2).", "Before the mouse is on the map the count is empty and Cancel is 13 px higher (drawn under P8).", "With no tie the Ties are drawn off."])
        + p12
        + refs([["P2", "the hidden title"], ["P5", "the chosen tie side is not drawn"], ["P8", "Cancel moves (Lucas's own note)"], ["P21", "Esc hidden"]]) };
  }
  // G5
  {
    const jh = ed("judge", 'class="lb-opt" data-id="1">Goblin Sneak 1', 'class="lb-opt hover" data-id="1">Goblin Sneak 1');
    const jn = ["Orc Warrior", "Goblin Sneak 1", "Goblin Sneak 2", "Ogre Chieftain"].reduce((h, n, i) => rep(h, `>${n}</button>`, `><span class="n">${i + 1}</span>${n}</button>`), st("judge"));
    const jnh = rep(jn, 'class="lb-opt" data-id="1"', 'class="lb-opt hover" data-id="1"');
    const p6 = P("P6", "The map hover doesn't light the matching word button", "With the mouse on Goblin Sneak 1's token, its button in the tab should light (the pictures do); a broader HUD rule wins and nothing shows. All columns are drawn with the mouse on that token.", [
      Tn("<code>judge</code> with the hover class the code sets: nothing changes.", m(jh)),
      V("A", "<b>The hovered option gets the pictures' outline.</b> CSS only.", m(jh, "hv-a")),
      V("B", "<b>Word options numbered, the map showing the same number on each token.</b> Works without the mouse; a number more in each button.", m(jn, "hv-n")),
      V("C", "<b>Both.</b>", m(jnh, "hv-a hv-n"))
    ]);
    const EMPTY = '<button type="button" class="lb-give" data-id="__cancel"></button>';
    const p7 = P("P7", "An empty way-out button", "Four callers pass \"no Cancel\" as an empty label and get a 14 x 21 px button with no word, at the right; clicking it cancels. Row 1 Darting Blade's stow (the only Interact question), row 2 Point Out.", [
      T(m(st("stow")), m(st("pointout"))),
      V("A", "<b>An empty label means no way out</b> (one line in <code>pickBarHtml</code>). The stow already has its \"no\" (Keep in hand); Point Out then cannot be left.", m(ed("stow", EMPTY, "")), m(ed("pointout", EMPTY, ""))),
      V("B", "<b>Each caller names its way out</b> (\"Skip\"). No silent buttons; the stow gets two ways to say no.", m(ed("stow", EMPTY, '<button type="button" class="lb-give" data-id="__cancel">Skip</button>')), m(ed("pointout", EMPTY, '<button type="button" class="lb-give" data-id="__cancel">Skip</button>'))),
      V("C", "<b>Both: never an empty button, and a named way out only where leaving is a real choice</b> (Point Out, Ricochet's \"No ricochet\"); none where an option already says no (the stow).", m(ed("stow", EMPTY, "")), m(ed("pointout", EMPTY, '<button type="button" class="lb-give" data-id="__cancel">Skip</button>')))
    ]);
    const OPTS = '<button type="button" class="lb-opt" data-id="others">Apply, not Orc Warrior</button><button type="button" class="lb-opt" data-id="me">Apply, Orc Warrior too</button>';
    const p20 = P("P20", "The area apply is ambiguous", "Three ways out (\"Apply, not Orc Warrior\", \"Apply, Orc Warrior too\", Cancel); the two Apply buttons swap order with the card's setting, so the same place means different things on different Actions. Neither is the main button.", [
      T(m(st("area-apply"))),
      V("A", "<b>One Apply (filled) and a check \"Also Orc Warrior\"</b>, set from the card's setting; Cancel at the right. One main button in one place; a check box is a new control in the tab, and two clicks to change and apply.", m(ed("area-apply", OPTS, '<button type="button" class="lb-opt fill" data-id="go">Apply</button><button type="button" class="lb-opt tog"><i class="box"></i>Also Orc Warrior</button>'), "ap")),
      V("B", "<b>A fixed order and words:</b> Apply, then \"Apply, Orc Warrior too\", always; the card's own choice is the filled one. One click; the buttons never swap. (The creature's name is kept, not \"you\": the GM applies for NPCs.)", m(ed("area-apply", OPTS, '<button type="button" class="lb-opt fill" data-id="others">Apply</button><button type="button" class="lb-opt" data-id="me">Apply, Orc Warrior too</button>')))
    ]);
    const j6 = ed("judge", '<button type="button" class="lb-opt" data-id="3">Ogre Chieftain</button>', '<button type="button" class="lb-opt" data-id="3">Ogre Chieftain</button><button type="button" class="lb-opt" data-id="4">Goblin Sneak 3</button><button type="button" class="lb-opt" data-id="5">Grave Wisp</button><button type="button" class="lb-opt" data-id="6">Orc Warrior 2</button>');
    const j6b = ed("judge", '<button type="button" class="lb-opt" data-id="3">Ogre Chieftain</button>', '<button type="button" class="lb-opt" data-id="3">Ogre Chieftain</button><button type="button" class="lb-opt" data-id="4">Goblin Sneak 3</button><button type="button" class="lb-opt" data-id="5">Grave Wisp</button><button type="button" class="lb-opt" data-id="6">Orc Warrior 2</button><button type="button" class="lb-give" data-id="__cancel">Later</button>', '<span class="lb-acts"><span class="lb-sp"></span><button type="button" class="lb-give" data-id="__cancel">Later</button></span>', "");
    const p22 = P("P22", "Row counts change with the data", "Judge with four enemies takes two rows of names, with seven, three; each row pushes the way out down 25 px (the squad with seven Minions and Prone with Break Free do the same). Row 1 four enemies, row 2 seven.", [
      Tn("<code>judge</code>; row 2 the same with three more enemies.", m(st("judge")), m(j6)),
      V("A", "<b>The options' area is two rows at most and scrolls inside;</b> the way out stays put from four enemies up. A scroll inside a scroll; some names are out of sight (they are on the map too).", m(st("judge"), "rc-a"), m(j6, "rc-a")),
      V("B", "<b>The way out is the last button of the options' own rows.</b> A row shorter in most cases; the way out is wherever the last row ends (against P8).", m(ed("judge", '<button type="button" class="lb-opt" data-id="3">Ogre Chieftain</button>', '<button type="button" class="lb-opt" data-id="3">Ogre Chieftain</button><button type="button" class="lb-give" data-id="__cancel">Later</button>', '<span class="lb-acts"><span class="lb-sp"></span><button type="button" class="lb-give" data-id="__cancel">Later</button></span>', ""), "rc-b"), m(j6b, "rc-b")),
      V("C", "<b>Creatures as a two-column list of ruled rows</b> (the same list as P1 C). Rows of one height, 19 px each, names aligned; still a row per two creatures.", m(st("judge"), "rc-c"), m(j6, "rc-c"))
    ]);
    G.G5 = { nav: "G5 Pick, words", title: "G5 · Pick bar, word options",
      body: `<p>Judge, the Charge's weapon, Seek, Point Out, Tend's Rally, a Critical's row, Drawing Light's "Slide instead?", Darting Blade's stow, Shake Off, Move back, Ricochet's bounce, Rime Strike's Ice Pillar, the area apply (War Howl, Word of Radiance, Reckoning, Consecrated Ground, Dying Flare), the damage card's choices. Drawn: <b>Move back</b> (two lines, three long options on two rows, Cancel; 111 px) and <b>Judge with four enemies</b> (98 px).</p>`
        + today(["moveback", "judge"])
        + diffs(["<b>The way out varies:</b> Cancel; Later (Judge); none (Empowered's kind); an empty button (P7); none because an option is the \"no\" (\"Don't apply\", \"Not now\").", "The Ice Pillar has no option button (its squares are clicked on the map): the sentence and Cancel only.", "The area apply's options carry the creature's name and swap order by the card's setting (P20).", "\"You (Kaela)\" is drawn green in the dark theme only (P26).", "<b>Darting Blade's stow is the only Interact question</b> (drawn under P7).", "The Charge's weapon question loses its question to the hidden title: only \"The Charge stops where...\" stays (P2)."])
        + p6 + p7 + p20 + p22
        + refs([["P2", "the hidden title (drawn on Judge)"], ["P3", "small words"], ["P8", "the way out's height"], ["P26", "\"You\" in green"], ["P27", "a pick under a Setup's movement"]]) };
  }
  // G6
  {
    const cap = h => h.replace(/(<button type="button" class="lb-opt sq"[^>]*aria-label="([^"]+)"[^>]*>)(<img[^>]*>)(?:<b class="lb-num">(\d+)<\/b>)?<\/button>/g, (x, open, name, img, num) => `${open}${img}${num ? `<b class="lb-num">${num}</b>` : ""}<span class="cap">${num ? `<b>${num}</b> ` : ""}${name.replace(/ \(.*\)$/, "")}</span></button>`);
    const ids = ["squad8", "squad", "push-several"];
    const p1 = P("P1", "The pictures are too small", "A picture button is 34 x 21 px with a 20 x 19 px image, and the squad's 14 x 14 px number badge covers two thirds of it (three old rules fight; the bar's button rule wins the height). Row 1 eight Minions, row 2 four, row 3 the Push of several (one already moved, drawn off). The Charge's enemies and Empowered use the same pictures. All three variants also set the question at 12 px (P3).", [
      T(...ids.map(i => m(st(i)))),
      V("A", "<b>Pictures 36 x 36 px, six a row, the number a corner tag on the frame.</b> Two rows hold twelve Minions inside the pane with Cancel in sight. The number is the only name (the hover gives the rest). CSS only.", ...ids.map(i => m(st(i), "pic pic-a"))),
      V("B", "<b>Pictures 32 x 32 px with the number and name under each</b>, five a row. No hover needed; names are cut to a few letters (a squad shares its name, so only the number tells), and eight Minions scroll.", ...ids.map(i => m(cap(st(i)), "pic pic-b"))),
      V("C", "<b>A two-column list: picture 20 px, number, name at 12 px;</b> the row is the button. Whole names; the picture is no bigger than today, and eight Minions scroll.", ...ids.map(i => m(cap(st(i)), "pic pic-c")))
    ], lucas("\"Minion selection in the situational tab is too small, words are too small there.\" Earlier (v0.0.459): \"Tokens cover all the Situational area, covering all of it, having to scroll\": the fix then made them this small."));
    const p16 = P("P16", "The squad's question lands in the wrong creature's tab", "It is asked of the GM and goes into whatever HUD is up, often the PC who just ended its turn; with its title hidden nothing says it is about the Minions. The three options differ in where the question appears, not in its look (drawn with P1 A and P2 A).", [
      T(m(st("squad"))),
      V("A", "<b>Always in the HUD's middle panel</b> (280 px wide), never in a creature's tab. It is not about the selected creature, and is where the party strip already puts questions. Drawn in the column's frame for size only.", m(st("squad"), "mid t-show pic pic-a")),
      V("B", "<b>Stays in the tab, with its title</b> (\"Goblin Sneak · 4 of the squad left\") and large pictures. No code; still under another creature's name.", m(st("squad"), "t-show pic pic-a")),
      V("C", "<b>The squad's first Minion is selected before asking</b>, so its own tab asks. Looks as B; the selection changes under the GM's hand.", m(st("squad"), "t-show pic pic-a"))
    ]);
    G.G6 = { nav: "G6 Pick, pictures", title: "G6 · Pick bar, pictures",
      body: `<p>The squad's pick (Goblin Sneak); the Push of several (Word of Radiance, Reckoning); Empowered's "which creature". Drawn: <b>the squad's pick with eight Minions</b> (two rows of pictures and Cancel; 98 px) and <b>the Push of several</b>.</p>`
        + today(["squad8", "push-several"])
        + diffs(["The squad: a number badge on each picture; Cancel.", "The Push of several: <b>Done: the rest stay</b> at the left and no Cancel; a creature already moved keeps its place, off; a small \"1 of 3 moved: ...\" line; a picture's name may carry its own distance (\"Goblin Sneak 2 (Pushed 2)\"), on hover only.", "Empowered: no button at all (a pick is required).", "Hover names are the one allowed hover text here (test t264)."])
        + p1 + p16
        + refs([["P2", "\"Goblin Sneak · 4 of the squad left\", \"Pushed 3\", \"Empowered\" are hidden titles (drawn on the squad)"], ["P22", "a second row from the seventh Minion"], ["P26", "the badge's hard-coded colors"]]) };
  }
  // G7
  {
    const p5b = ed("charge-1", '<b class="lb-num">1</b></button>', '<b class="lb-num">1</b></button><span class="pk">Orc Warrior</span>');
    const p5 = P("P5", "The chosen option is not drawn", "The Charge's picked enemy (Orc Warrior, the first picture) and the chosen tie side (Left) look like the others: the HUD's button rule beats the \"on\" look. The Line's Ties have the same gap (drawn under P12).", [
      T(m(st("charge-1"))),
      V("A", "<b>The picked enemy's picture gets a 2 px gold frame; the chosen tie side is filled.</b> CSS only.", m(st("charge-1"), "on-a")),
      V("B", "<b>The picked enemy's name is written beside its picture</b> (the tie side filled as in A). No doubt who; the row is full, so the Ties wrap under it unless P12 shrinks them.", m(p5b, "on-b seg-on")),
      V("C", "<b>A corner mark on the picked picture and a check before the chosen side.</b> Quieter than a fill; small marks at this size.", m(st("charge-1"), "on-c"))
    ]);
    const TAG = ' <span class="lb-tag">Goblin Sneak 3: too close (needs 3) · Ogre Chieftain: too far (11)</span>';
    const c0a = ed("charge-0", TAG, "", '<span class="lb-keys">', '<span class="lb-why">Goblin Sneak 3: too close (needs 3) · Ogre Chieftain: too far (11)</span><span class="lb-keys">');
    const pic = (n, k, off, why) => `<span class="cw"><button type="button" class="lb-opt sq"${off ? " disabled" : ""} aria-label="${n}"><img src="${H.img(n.slice(0, 2))}" alt="">${k ? `<b class="lb-num">${k}</b>` : ""}</button><em>${why}</em></span>`;
    const c0b = ed("charge-0", TAG, "").replace(/<span class="lb-cands">[\s\S]*?<\/span><span class="lb-sp">/, `<span class="lb-cands">${pic("Orc Warrior", 1, false, "5 sq.")}${pic("Goblin Sneak 1", 2, false, "4 sq.")}${pic("Goblin Sneak 3", 0, true, "too close")}${pic("Ogre Chieftain", 0, true, "too far")}</span><span class="lb-sp">`);
    const c0c = ed("charge-0", TAG, ' <span class="lb-why">2 enemies can\'t be Charged (see the map).</span>');
    const p11 = P("P11", "The Charge's text is clamped to two lines", "Before a target is picked, the list of enemies too close or too far is cut with \"…\" (the bar keeps two lines by an old rule). The sentence starts \"(on the map, or pick it here)\" because its lead, \"Target the enemy to Charge\", went to the hidden title (P2). Charge is off but drawn filled (P4).", [
      T(m(st("charge-0"))),
      V("A", "<b>No clamp; the list gets its own lines under the pictures</b>, never cut. Everything is readable; 26 px taller with two enemies listed, and the buttons move with the list's length.", m(c0a, "ch-a")),
      V("B", "<b>Every enemy has a picture; the ones that can't be Charged are drawn off with the reason under them.</b> The reason is where the eye is; with four enemies the Ties wrap under the pictures (37 px taller) unless P12 shrinks them.", m(c0b, "ch-b")),
      V("C", "<b>The reasons stay on the map</b> (they are there already, as plates); the tab says how many, in one short line that never grows.", m(c0c, "ch-c"))
    ]);
    const l2a = ed("charge-1", TIES, '<span class="lb-side lb-ties"><span class="lb-lbl">Ends at</span><button type="button" aria-label="The square before">&lsaquo;</button><span class="cnt">2 of 3</span><button type="button" aria-label="The next square">&rsaquo;</button></span>');
    const l2b = ed("charge-1", TIES, "", '<span class="lb-keys">', '<span class="lb-why">3 squares can end this Charge: click one on the map.</span><span class="lb-keys">');
    const l2 = P("L2", "Lucas's note (for later): where the Charge ends", "Today the path picks the end square by itself and the Ties choose between equal paths. Marked \"for later\" in the backlog (with the path search); two sketches of the tab's part only.", [
      T(m(st("charge-1"))),
      V("A", "<b>\"Ends at\" with a step back and forward</b> through the squares the Charge can end in (in the Ties' place; the map shows the one chosen). Works from the tab alone.", m(l2a, "pa")),
      V("B", "<b>The end squares are lit on the map and clicked there;</b> the tab only says how many. Nothing new in the tab; no Ties.", m(l2b, "ch-a"))
    ], lucas("\"For later: the Charge needs a better selector of where it ends ... the path picks the square by itself\" (playtest 13)."));
    G.G7 = { nav: "G7 Charge", title: "G7 · The Charge",
      body: `<p>Charge (Basic) and any card with a Charge movement. Unique. Drawn: <b>a target picked and blocked, with a tie</b>: the sentence (two lines kept), the enemies' pictures, the Ties, Charge anyway, Give up · 2 AP back (91 px).</p>`
        + today(["charge-1"])
        + diffs(["<b>Before a target:</b> Charge is off, Give up is the filled button, the sentence lists the enemies too close or too far, cut (P11).", "With a clear line: Charge filled, Give up outlined. \"Too close\": Charge off; the reason is in the hidden tag.", "First, when two Melee ways differ in Range, a word pick asks which weapon (G5).", "Here the number sits beside the picture (10 px), not as a badge."])
        + p5 + p11 + l2
        + refs([["P1", "the pictures' size"], ["P2", "\"Charge → Orc Warrior · blocked\" is the hidden title"], ["P4", "Charge off looks on"], ["P12", "the Ties"], ["P8", "Charge / Charge anyway change width"]]) };
  }
  // G8
  {
    const rxed = col({ urg: urg("chargeuse"), n: 1 });
    const p18 = P("P18", "The \"pulse\" no longer pulses", "The Charge's Basic Attack (1A) entry is marked to pulse; the rule that used the animation was removed, so it is a still gold-barred box with a purple button (it sits in the urgent list). The page animates A and C; the second picture in each is the pulse's other half, for a still screenshot.", [
      T(m(st("chargeuse"))),
      V("A", "<b>The pulse back:</b> a slow bronze frame and fill, 1.6 s. What Lucas asked for; a moving thing in the corner of the eye.", m(rxed, "pu-a"), m(rxed, "pu-half", "the pulse's other half")),
      V("B", "<b>No animation: drawn as an urgent entry</b> (purple bar and fill, as a Reaction), first in the list. Still; reads as \"answer this\", but a Charge's attack is not a Reaction.", m(rxed, "pu-rx")),
      V("C", "<b>Both: urgent colors and the pulse</b>, stopped when the system asks for reduced motion.", m(rxed, "pu-rx pu-a pu-rm"), m(rxed, "pu-rx pu-half", "the pulse's other half"))
    ], lucas("the Charge's Basic Attack \"needs to have the blinking as well and a cancel button\" (v0.0.514)."));
    G.G8 = { nav: "G8 Charge's attack", title: "G8 · The Charge's Basic Attack (1A)",
      body: `<p>Shown after a Charge reached its target. Unique: one title line, Basic Attack (1A) and Cancel (51 px).</p>`
        + today(["chargeuse"])
        + diffs(["No other member."])
        + p18
        + refs([["P30", "the STRIKE tag"], ["P13", "its button is purple (urgent list) inside a gold box"]]) };
  }
  // G9
  {
    const si = (n) => `<div class="rxl"><b>${n}</b><button type="button" class="hb-btn">Use · 1R</button><button type="button" class="hb-btn q">Pass</button></div>`;
    const jump = urg("rx2").match(/<div class="h3-rxjump">[\s\S]*$/)[0];
    const a = col({ n: 3, urg: `<div class="h3-si"><div class="t">Orc Warrior's Strike would damage Lana</div>${si("Shield of Faith")}${si("Bulwark of Faith")}</div>${jump}` });
    const LONG = "Orc Warrior makes a Strike against Lana, Durgan, Kaela, Tomas and Goblin Sneak 2 (Kaela's turn)";
    const long = repAll(st("rx2"), "Orc Warrior's Strike would damage Lana", LONG);
    K.rxA = a;
    const p23 = P("P23", "Repeated and unbounded sentences", "Two Reactions on one moment print the same sentence twice (153 px in a pane of 132: Bear the Blow's line is out of sight); a long sentence has no line limit.", [
      Tn("<code>rx2</code>; row 2 the same with a long moment.", m(st("rx2")), m(long)),
      V("A", "<b>One sentence for the moment, each Reaction a line under it</b> with Use and Pass. All three fit (95 px); the entry's shape changes with the count.", m(a, "rx-g"), m(rep(a, "Orc Warrior's Strike would damage Lana", LONG), "rx-g")),
      V("B", "<b>A Reaction's sentence is cut after two lines.</b> CSS only; the repeat stays, and the cut end is on the chat card.", m(st("rx2"), "rx-c"), m(long, "rx-c"))
    ]);
    G.G9 = { nav: "G9 Reaction waiting", title: "G9 · A Reaction waiting (Use / Pass)",
      body: `<p>Rebuke, Shield of Faith, Bulwark of Faith, Snap Shot, Slip Away, Bear the Blow, Goblin Shriek, Dying Flare, Blood for Blood, Backhand. Drawn: <b>two at once</b> (Shield of Faith and Bulwark of Faith on the same Strike) with another creature's Reaction under them: 153 px, so the pane scrolls.</p>`
        + today(["rx2"])
        + diffs(["The cost reads \"Use · 1R\" or \"Use · 0R\" (Dying Flare, Bear the Blow).", "The sentence is the moment's: \"X moves\", \"X ends its turn\", \"X's Strike would damage Y\", \"X takes N damage from Y\", \"X goes Down\", \"X would go Down (N damage)\", \"X's damage reaches its Health Pool\", \"X makes a Strike against Y, Z\", \"X stands up\": one or two lines, never cut.", "One Reaction alone is 61 px."])
        + p23
        + refs([["P9", "a Reaction under a question"], ["P29", "which Orc Warrior?"], ["P30", "the REACTION tag"], ["P13", "button sizes"], ["P3", "small words"]]) };
  }
  // G10
  G.G10 = { nav: "G10 Another's Reaction", title: "G10 · Another creature's Reaction (Select)",
    body: `<p>The same cards, for a creature this user answers that is not the one selected: one line, 25 px.</p>`
      + today(["rxjump"])
      + diffs(["\"Kaela · Snap Shot (1R)\" is cut with an ellipsis when long; <b>Select</b> jumps to that creature.", "Under the selected creature's own Reactions it is the last line of the urgent list (drawn in G9)."])
      + refs([["P9", "option B draws a waiting Reaction as this same line"], ["P13", "button sizes"], ["P3", "small words"]], false) };
  // G11
  {
    const useA = st("granted").replace(/<div class="hb-ln"[^>]*><b>(.*?)<\/b>.*?<\/div>/g, '<button type="button" class="hb-btn gr-use"><b>$1</b><span>0 AP</span></button>');
    const useB = st("granted").replace(/>0 AP<\/button>/g, ">Use</button>").replace(/<b>([^<]*)<\/b><span class="h3-ap">/g, '<b>$1</b><span class="free">0 AP</span><span class="h3-ap">');
    const one = (src, what) => `<div class="hb-gr one"><span class="src"><b>${src}:</b> ${what}</span><button type="button" class="hb-btn">Use</button><button type="button" class="hb-btn q">Skip</button></div>`;
    const useC = col({ n: 2, udot: false, avail: one("Slip Away", "Interact (0 AP)") + one("Quick Shots", "Basic Attack → Goblin Sneak 2 (0 AP)") });
    K.useA = useA;
    const p17 = P("P17", "Granted is hard to read as \"uses you have\"", "The stamp \"0 AP\" (29 x 14.5 px) is the only button; a waiting use has no look of its own; the bar is 2 px where the others are 3; each source repeats \"Granted by\". All three variants give it the others' 3 px bar.", [
      T(m(st("granted"))),
      V("A", "<b>The granted use is one full-width button</b> (name at the left, \"0 AP\" at the right); Cancel quiet in the header. A big target that reads as an Action of the deck; 2 px taller a source.", m(useA, "gr-a")),
      V("B", "<b>The line kept; the stamp is 22 px and reads \"Use\"</b>, the cost a muted word after the name. A small change.", m(useB, "gr-b")),
      V("C", "<b>One line a source:</b> \"Slip Away: Interact (0 AP)\", Use, Skip. 27 px a source in the place of 52; a long use is cut (row 2), and Cancel becomes Skip.", m(useC, "gr-c"))
    ]);
    G.G11 = { nav: "G11 Granted", title: "G11 · Granted",
      body: `<p>Slip Away's Interact; any effect that grants a use. Drawn: <b>two sources</b> (Slip Away's Interact, which "waits", and a Basic Attack named for its target), 52 px each.</p>`
        + today(["granted"])
        + diffs(["A use \"waits\" (Slip Away's: the tab doesn't switch to it) or not; the two look the same.", "One line per use left, named for its target (\"Basic Attack → Goblin Sneak 2\"); one Cancel per source."])
        + p17
        + refs([["P14", "the stamp's size"], ["P13", "three button sizes in one entry"], ["P28", "a header inside a box"]]) };
  }
  // G12
  G.G12 = { nav: "G12 Prone, Grabbed, Unloaded", title: "G12 · Prone / Grabbed / Immobilized / Unloaded",
    body: `<p>Trip, Commandment (Kneel), Volley's Critical; Binding Light; Crushing Grip, Seizing Cut; any unloaded weapon. Drawn: <b>Prone and Grabbed</b> (Stand, Crawl 1, Crawl 3, Break Free on two rows; 47 px), and under it the other members' own picture (Immobilized, Unloaded with a Version that can't be used).</p>`
      + today(["prone", "extras"])
      + diffs(["Grabbed / Immobilized alone: one button (Break Free).", "Unloaded: the weapons' names in the title (\"Unloaded · Hunting Bow, Recurve Bow\", it can wrap) and a button per Reload Version; a Version that can't be used is shown off (45% opacity: the list's off look, unlike the questions', P4).", "Prone without Grabbed has three buttons on one row; Break Free adds the second row (P22)."])
      + refs([["P15", "four filled buttons, no main one (drawn on Prone)"], ["P30", "the MOVE / WEAPON tags (drawn on Immobilized, Unloaded)"], ["P22", "the second row"], ["P28", "boxes"], ["P13", "button sizes"]], false) };
  // G13
  G.G13 = { nav: "G13 Hiding", title: "G13 · Hiding",
    body: `<p>Hide, Sneak, Point Out (its "Pointed out" rows), Seek's effect. Drawn: <b>the title, the Add line for a targeted creature, two rows</b> (113 px).</p>`
      + today(["hiding"])
      + diffs(["Folded: its title only.", "A \"Pointed out\" row has no state button to flip (a label in its place).", "With nothing listed: \"Not hiding from anyone. To add a creature, target it.\"", "The Add buttons are off while nothing new is targeted."])
      + refs([["P14", "the 15 x 14 px remove mark"], ["P15", "the state button reads as a label"], ["P28", "the Add block's rule inside the box"], ["P3", "10.5 px rows"]], false) };
  // G14
  G.G14 = { nav: "G14 Marks", title: "G14 · Marks / Marked by",
    body: `<p>Judge, Oath of Burden; Taunted (Jeer, Challenge), Daunted (Reckoning), Grabbed (Crushing Grip, Seizing Cut). Drawn: <b>both entries</b>, "Marks · by you" with a mark and a condition, "Marked by · others".</p>`
      + today(["marks"])
      + diffs(["\"Marks · by you · N\" on the marker, \"Marked by · others · N\" on the carrier; each folds to its title.", "A mark's row has a crosshairs icon, a condition's a link icon (squares here: no Font Awesome)."])
      + refs([["P15", "\"Judged\" / \"Taunted\" look like buttons"], ["P14", "the remove mark"], ["P28", "boxes"]], false) };


  // ================= THE RECOMMENDATIONS TOGETHER =================
  const Q = "t-show s-b b-a off-a fx-b fm-a on-a ti-a pic pic-a hv-a tk-b tb-b mv", L = "s-b b-a tg-a nb-b tb-b tk-b";
  const pair = (label, a, b) => `<figure class="var"><div class="vl">${label}</div>${a}${b}</figure>`;
  const together = `<p>The answers interact (a title line costs height, a bigger button too), so here are Claude's picks applied at once, each column under today's. <b>Not a new variant:</b> only the classes and edits already drawn above. Questions: P1 A, P2 A, P3 B, P4 A, P5 A, P8 B, P10 A, P12 A, P13 A, P19 B, P25 C, P26 B. The list: P3 B, P13 A, P15 C, P17 A, P23 A, P28 B, P30 A; a Reaction during a question: P9 B.</p>
<div class="row">${[
    pair("G1 Evade (Circling Shot)", m(st("evade-card")), m(K.evC, Q)),
    pair("G3 Push with a result", m(st("forced-push")), m(st("forced-push"), Q)),
    pair("G4 Line with a tie", m(st("area-line")), m(K.lineA, Q)),
    pair("G5 Judge", m(st("judge")), m(st("judge"), Q)),
    pair("G6 The squad, eight Minions", m(st("squad8")), m(st("squad8"), Q)),
    pair("G6 The squad, four", m(st("squad")), m(st("squad"), Q)),
    pair("G7 Charge, blocked", m(st("charge-1")), m(K.chA, Q)),
    pair("G9 Two Reactions", m(st("rx2")), m(K.rxA, `${L} rx-g`)),
    pair("G11 Granted", m(st("granted")), m(K.useA, `${L} gr-a`)),
    pair("G12 Prone", m(st("prone")), m(K.proneA, L)),
    pair("G13 Hiding", m(st("hiding")), m(K.hidB, `${L} sw hit-a`)),
    pair("G14 Marks", m(st("marks")), m(st("marks"), `${L} mk-plain hit-a`)),
    pair("A Reaction during a question", m(st("crowded")), m(K.nowB, `now ${Q} ${L}`.replace("fx-b ", "")))
  ].join("")}</div>
<p class="dim">What this shows: with the title line and 12 px buttons, the Push, the Evade with its note and the Charge still fit the pane; <b>the squad's eight Minions with a title do not</b> (the box needs about 150 px of 132): from seven Minions the question line would have to go, or the pictures drop to 32 px. The title of a free movement is the creature's name ("Kaela"), which is what the code passes today: P29 A would put the Action's name there. The Charge's sentence is still cut at two lines (P11 is not applied here). The dashed squares on Hiding and Marks are this page's marker of the hit area (P14 A).</p>`;

  const sections = [
    { id: "cross", nav: "Cross-cutting", title: "Cross-cutting problems (drawn once, on two or three groups)", body: `<p>These touch several groups. Each is drawn here on representative entries; the group sections refer to them.</p>${X.join("")}` },
    ...Object.entries(G).map(([id, g]) => ({ id, nav: g.nav, title: g.title, body: g.body })),
    { id: "together", nav: "Together", title: "Claude's picks, applied together (a check, not a variant)", body: together }
  ];
  const intro = `<p>Every column below is the HUD's right column at its real size, 298 x 172 px (the pane inside it: 279 x 132 px). <b>"Today"</b> is drawn by the system's own functions and stylesheets (the replica of <code>inventory.md</code>), unchanged. <b>A, B, C</b> are the same markup with only the change their caption names. Icons are pale squares and pictures are letters (no Font Awesome or art here). Nothing in the system was changed. The answers wanted are in <code>README.md</code>, one per problem ("P1: A, P2: B ...").</p>`;
  return { title: "The Situational tab: today, its problems, and two or three ways out of each", intro, sections, counts: `${nProb} problems and notes drawn · ${nVar} variants · ${nMock} columns · 14 groups` };
}
