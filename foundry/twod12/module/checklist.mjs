// v0.0.425 (Lucas, 2026-11-18: "I think I will go with 3"; foundry-backlog "The version checklists"): THE TEST CHECKLIST inside Foundry.
// The running list of what to try in Foundry (`foundry/to-test.md`, built into `checklist.json` by tools/build-checklist.mjs; t268 keeps them equal)
// ships with the system. For the GM only, behind a world setting: a small bar shows one test at a time (its steps, each Do with its Expect, Pass / Fail / Skip, the
// previous and next ones), its List is a pick window with every test by group, and "Copy report" puts a short text in the clipboard to paste to
// Claude. The answers are saved in the world (they survive updates); a test whose text changes gets a new `rev` and opens again. A Fail asks what
// happened and keeps the console's errors seen since the test was shown, and the version: the diagnostic Claude can't get without Foundry.
// Shift+K shows or hides the bar.
import { esc } from "./util.mjs";
import { debugSnapshot } from "./trace.mjs";
import { capabilitiesFor, autoPlan, countStaged, cleanupStaged, runAutoTest, stageTest, runAutoBatch } from "./checkauto.mjs";
const F = "twod12";
const ITEM = /^###\s+(\S+)\s+·\s+(v[\d.]+)\s+·\s+(.+?)\s*$/;

/** Pure: the running list's markdown -> { groups: [{ name, items: [{ id, v, title, setup, steps: [{ do, expect }], do, expect, rev }] }] }. "## Group",
 *  then per test "### id · v0.0.421 · Title", "Setup: ..." (optional: what to have ready), then its steps, each a "Do: ..." followed by its own
 *  "Expect: ..." (a field goes on over the next lines), "Rev: 2" when its text was rewritten.
 *  v0.0.947 (Lucas, 2026-12-23: "Do asks 3 things and Expect answers it in one paragraph, instead of in order like 'Do X, expect Y; Do Z, expect B'"):
 *  the steps. `do` (the setup and every Do) and `expect` (every Expect) stay as one text each, for Stage and the recipes. */
export function parseChecklist(md) {
  const groups = []; let g = null, it = null, put = null;
  const text = String(md ?? "").replace(/<!--[\s\S]*?-->/g, "");
  const join = (a, b) => `${a} ${b}`.trim();
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (/^##\s+/.test(line) && !/^###/.test(line)) { g = { name: line.replace(/^##\s+/, ""), items: [] }; groups.push(g); it = null; put = null; continue; }
    const m = line.match(ITEM);
    if (m && g) { it = { id: m[1], v: m[2], title: m[3], setup: "", steps: [], do: "", expect: "", rev: 1 }; g.items.push(it); put = null; continue; }
    if (!it) { const gs = g && line.match(/^Setup:\s*(.*)$/); if (gs) g.setup = join(g.setup ?? "", gs[1]); else if (g?.setup && line) g.setup = join(g.setup, line); continue; }   // v0.0.949: a run's own Setup, under its heading
    const f = line.match(/^(Setup|Do|Expect|Rev):\s*(.*)$/), test = it;
    if (f?.[1] === "Rev") { it.rev = Math.max(1, Math.trunc(Number(f[2])) || 1); put = null; continue; }
    if (f?.[1] === "Setup") put = t => { test.setup = join(test.setup, t); };
    else if (f) {
      const k = f[1].toLowerCase();
      if (k === "do" || !it.steps.length || it.steps.at(-1).expect) it.steps.push({ do: "", expect: "" });   // an Expect with no Do of its own stands alone: build-checklist refuses it
      const st = it.steps.at(-1);
      put = t => { st[k] = join(st[k], t); };
    }
    if (line && put) put(f ? f[2] : line);
  }
  const all = groups.filter(x => x.items.length);
  for (const x of all.flatMap(y => y.items)) {
    x.do = [x.setup, ...x.steps.map(s => s.do)].filter(Boolean).join(" ");
    x.expect = x.steps.map(s => s.expect).filter(Boolean).join(" ");
    if (!x.setup) delete x.setup;
  }
  return { groups: all };
}
/** Pure: what is wrong with a test's text (tools/build-checklist.mjs refuses the list): each Do has its own Expect, and a step stays one look. */
export const STEP_MAX = { doWords: 45, expectWords: 60, steps: 8 };
export function stepProblems(it) {
  const out = [], words = s => String(s ?? "").split(/\s+/).filter(Boolean).length;
  const steps = it?.steps ?? [];
  if (!steps.length) out.push("no Do");
  if (steps.length > STEP_MAX.steps) out.push(`${steps.length} steps: make two tests (at most ${STEP_MAX.steps})`);
  steps.forEach((s, i) => {
    if (!s.do) out.push(`step ${i + 1}: an Expect without its Do`);
    if (!s.expect) out.push(`step ${i + 1}: a Do without its Expect (what needs no result goes in Setup)`);
    if (words(s.do) > STEP_MAX.doWords) out.push(`step ${i + 1}: a Do of ${words(s.do)} words (at most ${STEP_MAX.doWords}): split it`);
    if (words(s.expect) > STEP_MAX.expectWords) out.push(`step ${i + 1}: an Expect of ${words(s.expect)} words (at most ${STEP_MAX.expectWords}): split it`);
  });
  return out;
}

/** Pure: every test in order, with its group's name. */
export const flatItems = list => (list?.groups ?? []).flatMap(g => g.items.map(it => ({ ...it, group: g.name })));
/** v0.0.949 (Lucas, 2026-12-23: "Short runs"): what a group is, by its name: "watch" (seen while playing, never asked), "players" (needs a second
 *  client), else "run" (the bar's own). A run is short: the bar shows and counts one run, never the total. */
export const groupKind = name => (/^Watch:\s/.test(name ?? "") ? "watch" : /^With players/.test(name ?? "") ? "players" : "run");
export const runsOf = list => (list?.groups ?? []).filter(g => groupKind(g.name) === "run");
const groupOf = (list, id) => (list?.groups ?? []).find(g => g.items.some(it => it.id === id)) ?? null;
const shortName = name => String(name ?? "").match(/^Run \d+/)?.[0] ?? String(name ?? "");
/** Pure: what is wrong with the list's groups (tools/build-checklist.mjs refuses it). */
export const RUN_MAX = { runs: 3, tests: 12 };
export function groupProblems(list) {
  const out = [], runs = runsOf(list);
  if (runs.length > RUN_MAX.runs) out.push(`${runs.length} runs: at most ${RUN_MAX.runs} wait at a time`);
  runs.forEach((g, i) => {
    if (!new RegExp(`^Run ${i + 1}: \\S`).test(g.name)) out.push(`"${g.name}": a group is "Run ${i + 1}: name", "Watch: who" or "With players"`);
    if (!g.setup) out.push(`${g.name}: no Setup of its own`);
    if (g.items.length > RUN_MAX.tests) out.push(`${g.name}: ${g.items.length} tests (at most ${RUN_MAX.tests}): test one by code, or watch it in play`);
  });
  return out;
}
/** Pure: a test's state: its saved answer if it was given to this revision of the test, else "open". */
/** v0.0.618 (Lucas's report on v0.0.617: three rewritten tests came back "answered on v0.0.616", never asked again: a test with no Rev line is
 *  Rev 1, so a first "Rev: 1" changed nothing): an answer given on an older version than the test's own (its heading's vX) no longer counts either. */
const verNum = v => String(v ?? "").replace(/^v/, "").split(".").reduce((n, x) => n * 1000 + (Math.trunc(Number(x)) || 0), 0);
export const olderThanTest = (it, r) => !!(r?.ver && it?.v && verNum(r.ver) < verNum(it.v));
export const stateOf = (it, res) => { const r = res?.[it?.id]; return r && (Number(r.rev) || 1) === (Number(it.rev) || 1) && !olderThanTest(it, r) && ["pass", "fail", "skip"].includes(r.r) ? r.r : "open"; };
/** Pure: the counts of the runs (what Lucas is asked), or of one group. */
export function counts(list, res, group = null) {
  const c = { pass: 0, fail: 0, skip: 0, open: 0, total: 0 };
  for (const g of group ? [group] : runsOf(list)) for (const it of g.items) { c[stateOf(it, res)]++; c.total++; }
  return c;
}
/** Pure: the id of the next open test of the same run after `fromId` (wrapping around); null when the run has none. With no `fromId`, the first open one of the runs. */
export function nextOpen(list, res, fromId = "") {
  const g = groupOf(list, fromId);
  if (!g) return runsOf(list).flatMap(x => x.items).find(x => stateOf(x, res) === "open")?.id ?? null;
  if (groupKind(g.name) === "watch") return null;
  const i = g.items.findIndex(x => x.id === fromId);
  for (let k = 1; k <= g.items.length; k++) { const x = g.items[(i + k) % g.items.length]; if (stateOf(x, res) === "open") return x.id; }
  return null;
}
/** Pure: the next run with an open test after this test's own, wrapping; null when every run is answered. */
export function nextRun(list, res, id) {
  const runs = runsOf(list), i = runs.findIndex(g => g.items.some(it => it.id === id));
  for (let k = 1; k <= runs.length; k++) { const g = runs[(Math.max(i, -1) + k + runs.length) % runs.length]; if (g.items.some(it => stateOf(it, res) === "open")) return g; }
  return null;
}
/** Pure: the test shown: the cursor's if it is in the list, else the first open one, else the first. */
export function currentItem(list, res, cursor) {
  const all = flatItems(list);
  return all.find(x => x.id === cursor) ?? all.find(x => x.id === nextOpen(list, res, "")) ?? all[0] ?? null;
}
/** Pure: the neighbour of a test in its own group (d = -1 or 1), wrapping. */
export function stepItem(list, id, d) {
  const all = groupOf(list, id)?.items ?? flatItems(list), i = all.findIndex(x => x.id === id);
  return all.length ? all[((i < 0 ? 0 : i) + d + all.length) % all.length].id : null;
}
/** Pure: a run's Setup as a test that Stage can read. */
export const runAsItem = g => (g?.setup ? { id: `stage-${shortName(g.name).toLowerCase().replace(/\W+/g, "-")}`, title: shortName(g.name), do: g.setup } : null);
const LINK_ICON = { Actor: "fa-user", Item: "fa-suitcase", Scene: "fa-map" };
/** Pure: builds a lookup Map (lowercase name -> { uuid, type, name }) from pack index entries in priority order. */
export function buildLinkIndex(entries = []) {
  const map = new Map();
  for (const e of entries) {
    if (!e?.name || !e?.uuid) continue;
    const rec = { uuid: String(e.uuid), type: String(e.type || "Item"), name: String(e.name) };
    const key = rec.name.toLowerCase();
    if (!map.has(key)) map.set(key, rec);
    // Short PC alias ("Aveline (level 1)" -> "aveline"), skipping variant pregens like Cheap Distraction
    if (rec.type === "Actor" && /\(level\s+\d+\)$/i.test(rec.name)) {
      const shortKey = rec.name.replace(/\s*\(level\s+\d+\)$/i, "").trim().toLowerCase();
      if (shortKey && !map.has(shortKey)) map.set(shortKey, rec);
    }
  }
  return map;
}
/** Pure: **bold** in a test's text, the rest escaped. When `links` (a Map from buildLinkIndex) is given, matching compendium names become draggable content-links. */
export function testText(s, links = null) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, (_, label) => {
    if (links instanceof Map && links.size) {
      const k = label.trim().toLowerCase();
      const hit = links.get(k) ?? links.get(k.replace(/s$/, ""));
      if (hit) {
        const ic = LINK_ICON[hit.type] ?? "fa-suitcase";
        return `<a class="content-link tc-clink" draggable="true" data-link="" data-uuid="${esc(hit.uuid)}" data-type="${esc(hit.type)}"><i class="fa-solid ${ic}"></i> ${label}</a>`;
      }
    }
    return `<b>${label}</b>`;
  });
}

/** Pure: a test's Setup and its steps, each Do with its own Expect right under it. A list built before the steps (only do / expect) reads as one step. */
export const stepsOf = it => (it?.steps?.length ? it.steps : [{ do: it?.do ?? "", expect: it?.expect ?? "" }]);
export function stepsHtml(it, links = null) {
  const steps = stepsOf(it);
  return (it?.setup ? `<p class="tc-sel tc-setup"><b>Setup:</b> ${testText(it.setup, links)}</p>` : "")
    + `<ol class="tc-steps${steps.length > 1 ? "" : " one"}">${steps.map(s => `<li><div class="tc-sel"><b>Do:</b> ${testText(s.do, links)}</div><div class="tc-sel tc-ex"><b>Expect:</b> ${testText(s.expect)}</div></li>`).join("")}</ol>`;
}
/** Pure: the text Copy Do puts in the clipboard: a one-step test's Do as written, else the Setup and the numbered Dos. */
export function doText(it) {
  const steps = stepsOf(it);
  if (steps.length === 1 && !it?.setup) return steps[0].do;
  return [it.setup ? `Setup: ${it.setup}` : "", ...steps.map((s, i) => `${i + 1}. ${s.do}`)].filter(Boolean).join("\n");
}

const WORD = { pass: "Passed", fail: "Failed", skip: "Skipped" };
/** v0.0.636 (Lucas, the checklist on v0.0.635: a long note pasted, "there is no scroll and I cant click on anything there anymore"): the bar shows a
 *  note's start only (the whole note stays in the report and the List). Pure. */
export const shortNote = (n, max = 220) => { const t = String(n ?? "").replace(/\s+/g, " ").trim(); return t.length > max ? `${t.slice(0, max)}… (${t.length - max} more characters, in the report)` : t; };
/** Pure: the bar's HTML. m: { list, res, cursor, folded, version, busy, staged, links } */
export function stripHtml(m) {
  const it = currentItem(m.list, m.res, m.cursor), g = groupOf(m.list, it?.id), kind = groupKind(g?.name), all = g?.items ?? [], c = counts(m.list, m.res, g);
  const n = it ? all.findIndex(x => x.id === it.id) + 1 : 0, st = it ? stateOf(it, m.res) : "open", r = it ? m.res?.[it.id] : null;
  const watch = kind === "watch", isRun = /^Run \d+:/.test(g?.name ?? "");
  const tally = watch ? "report only what looks wrong" : `${c.pass} pass${c.fail ? ` · <span class="tc-bad">${c.fail} fail</span>` : ""}${c.skip ? ` · ${c.skip} skipped` : ""} · ${c.open} open`;
  const head = `<div class="tc-head" data-tc-drag><span class="tc-ttl">${!it ? "Tests" : watch ? esc(g.name) : isRun ? `${esc(shortName(g.name))} · ${n} of ${all.length}` : `Test ${n} of ${all.length}`}</span><span class="tc-tally">${tally}</span>`
    + `<button type="button" class="tc-ic" data-tc="fold" aria-label="${m.folded ? "Unfold" : "Fold"}"><i class="fa-solid fa-chevron-${m.folded ? "down" : "up"}"></i></button></div>`;
  if (m.folded) return head;
  if (!it) return `${head}<div class="tc-body"><p>The list is empty.</p></div>`;
  const btn = (k, l) => `<button type="button" data-tc="${k}" class="tc-btn${st === k ? " on" : ""}${k === "fail" ? " neg" : ""}" aria-pressed="${st === k}">${l}</button>`;
  const nr = isRun ? nextRun(m.list, m.res, it.id) : null;
  const done = !watch && c.open === 0 ? `<p class="tc-done"><span>${isRun ? `${esc(shortName(g.name))} is done.` : "Every test is answered."}</span><span>${nr ? `<button type="button" class="tc-btn" data-tc="nextrun">${esc(shortName(nr.name))}</button> ` : ""}<button type="button" class="tc-btn" data-tc="copy">Copy report</button></span></p>` : "";
  const cap = capabilitiesFor(it), plan = autoPlan(m.list, m.res), busy = String(m.busy ?? ""), staged = Number(m.staged) || 0;
  const dis = busy ? " disabled" : "";
  const autoBtns = [
    cap.canAuto ? `<button type="button" class="tc-btn tc-auto" data-tc="run"${dis}>Run auto</button>` : "",
    isRun && runAsItem(g) ? `<button type="button" class="tc-btn" data-tc="stagerun"${dis}>Stage run</button>` : "",
    cap.canStage ? `<button type="button" class="tc-btn" data-tc="stage"${dis}>Stage</button>` : "",
    cap.canStage ? `<button type="button" class="tc-btn" data-tc="stageact"${dis}>Stage &amp; Use</button>` : "",
    plan.openAutoIds.length ? `<button type="button" class="tc-btn" data-tc="runall"${dis}>Run all (${plan.openAutoIds.length})</button>` : "",
    staged > 0 ? `<button type="button" class="tc-btn neg" data-tc="clean"${dis}>Clean</button>` : ""
  ].filter(Boolean).join("");
  const autoRow = autoBtns ? `<div class="tc-autorow">${autoBtns}</div>` : "";
  const busyLine = busy ? `<p class="tc-busy">${esc(busy)}</p>` : "";
  return `${head}<div class="tc-body"><div class="tc-grp">${esc(it.group)} · ${esc(it.v)}</div><div class="tc-name">${testText(it.title)}</div>`
    + (g?.setup && n === 1 ? `<p class="tc-sel tc-setup"><b>The run:</b> ${testText(g.setup, m.links)}</p>` : "")
    + stepsHtml(it, m.links)   // v0.0.748: selectable (Lucas couldn't copy probe-p's snippet); v0.0.947: each Do with its Expect
    + (st !== "open" ? `<p class="tc-was ${st}">${WORD[st]}${r?.note ? `: ${esc(shortNote(r.note))}` : ""}${r?.errors?.length ? ` (${r.errors.length} console error${r.errors.length > 1 ? "s" : ""} kept)` : ""}</p>` : "")
    + busyLine + done + autoRow
    + `<div class="tc-row">${watch ? btn("fail", "Fail") : btn("pass", "Pass") + btn("fail", "Fail") + btn("skip", "Skip")}<span class="tc-nav">`
    + `<button type="button" class="tc-ic" data-tc="prev" aria-label="Previous test"><i class="fa-solid fa-chevron-left"></i></button>`
    + `<button type="button" class="tc-ic" data-tc="next" aria-label="Next test"><i class="fa-solid fa-chevron-right"></i></button>`
    + `<button type="button" class="tc-btn" data-tc="copydo">Copy Do</button><button type="button" class="tc-btn" data-tc="list">List</button></span></div></div>`;
}

/** Pure: the List window's model (the pick window's format; each test a row with Pass / Fail / Skip and Show). */
export function listModel(list, res, version, cursor = "", opts = {}) {
  const c = counts(list, res), plan = autoPlan(list, res), busy = String(opts.busy ?? ""), staged = Number(opts.staged) || 0, links = opts.links ?? null;
  const dis = busy ? " disabled" : "";
  const watchRow = it => {
    const st = stateOf(it, res), r = res?.[it.id];
    return `<div class="cw-attr tc-lrow ${st}"><span class="tc-lt"><b>${testText(it.title)}</b> <small>${esc(it.v)}</small>${r?.note && st !== "open" ? `<span class="tc-ln">${esc(WORD[st])}: ${esc(shortNote(r.note, 400))}</span>` : ""}</span>`
      + `<div class="cw-seg"><button type="button" data-row="${esc(it.id)}" data-k="fail" aria-pressed="${st === "fail"}">${st === "fail" ? '<i class="fa-solid fa-check"></i> ' : ""}<span>Fail</span></button><button type="button" data-row="${esc(it.id)}" data-k="show"><span>Show</span></button></div></div>`;
  };
  const row = it => {
    const st = stateOf(it, res), r = res?.[it.id], cap = capabilitiesFor(it);
    const b = (k, l) => `<button type="button" data-row="${esc(it.id)}" data-k="${k}" aria-pressed="${st === k}">${st === k ? '<i class="fa-solid fa-check"></i> ' : ""}<span>${l}</span></button>`;
    const badge = cap.canAuto ? ' <span class="tc-badge auto">Auto</span>' : (cap.canStage ? ' <span class="tc-badge stage">Stage</span>' : "");
    const actBtn = (cap.canAuto ? `<button type="button" data-row="${esc(it.id)}" data-k="run"${dis}><span>Run</span></button>` : "")
      + (cap.canStage ? `<button type="button" data-row="${esc(it.id)}" data-k="stage"${dis}><span>Stage</span></button><button type="button" data-row="${esc(it.id)}" data-k="stageact"${dis}><span>Use</span></button>` : "");
    return `<div class="cw-attr tc-lrow ${st}"><span class="tc-lt"><b>${testText(it.title)}</b> <small>${esc(it.v)}</small>${badge}<div class="tc-ld">${stepsHtml(it, links)}</div>`
      + `${r?.note && st !== "open" ? `<span class="tc-ln">${esc(WORD[st])}: ${esc(shortNote(r.note, 400))}</span>` : ""}</span>`
      + `<div class="cw-seg">${b("pass", "Pass")}${b("fail", "Fail")}${b("skip", "Skip")}${actBtn}<button type="button" data-row="${esc(it.id)}" data-k="show"><span>Show</span></button></div></div>`;
  };
  const sections = (list?.groups ?? []).map(g => {
    if (groupKind(g.name) === "watch") return { title: g.name, pill: String(g.items.length), done: true, html: g.items.map(watchRow).join("") };
    const ans = g.items.filter(it => stateOf(it, res) !== "open").length;
    return { title: g.name, pill: `${ans} / ${g.items.length}`, done: ans === g.items.length, html: g.items.map(row).join("") };
  });
  if (plan.autoIds.length > 0 || staged > 0) {
    const openDis = !plan.openAutoIds.length || busy ? " disabled" : "";
    const cleanDis = !staged || busy ? " disabled" : "";
    const status = busy ? `<span class="tc-busy">${esc(busy)}</span>` : `<span>${plan.autoIds.length} automated · ${plan.stageIds.length} stageable${staged ? ` · ${staged} staged` : ""}</span>`;
    sections.unshift({
      title: "Auto-test",
      html: `<div class="cw-attr tc-autobar">${status}<div class="cw-seg">`
        + `<button type="button" data-row="__auto" data-k="runopen"${openDis}><span>Run open auto (${plan.openAutoIds.length})</span></button>`
        + `<button type="button" data-row="__auto" data-k="runall"${dis}><span>Re-run all (${plan.autoIds.length})</span></button>`
        + `<button type="button" data-row="__auto" data-k="clean"${cleanDis}><span>Clean staged${staged ? ` (${staged})` : ""}</span></button>`
        + `</div></div>`
    });
  }
  // v0.0.949: the runs first, then who to watch in play. v0.0.760 (Lucas: "organize it on the checklist by PC/NPC name, I can watch it when their turn comes around"): a row of the groups ("Now",
  // then "Playtest: <name>") on top; a click shows that group's first open test in the bar. The bar's Next then goes on in the list's order.
  const cur = currentItem(list, res, cursor), gs = list?.groups ?? [];
  if (gs.length > 1) {
    const gb = (g, i) => { const open = g.items.filter(it => stateOf(it, res) === "open").length, on = cur?.group === g.name;
      return `<button type="button" data-row="__grp" data-k="${i}" aria-pressed="${on}">${on ? '<i class="fa-solid fa-check"></i> ' : ""}<span>${esc(shortName(g.name))} (${groupKind(g.name) === "watch" ? g.items.length : open})</span></button>`; };
    sections.unshift({ title: "Show a group", html: `<div class="cw-attr tc-groups"><div class="cw-seg">${gs.map(gb).join("")}</div></div>` });
  }
  sections.push({ title: "", html: `<div class="cw-attr"><span>Start again: every answer is cleared.</span><div class="cw-seg"><button type="button" data-row="__all" data-k="clear"><span>Clear the answers</span></button></div></div>` });
  return { name: "Test checklist", sub: version ? `v${version}` : "", icon: "fa-list-check", stats: [["Pass", c.pass], ["Fail", c.fail], ["Skipped", c.skip], ["Open", c.open]],
    sections, message: `${c.total - c.open} of ${c.total} answered`, cancel: "Close", confirm: "Copy report" };
}

/** Pure: the report to paste to Claude. o: { version, date, loose } (loose: console errors not kept with a Fail). */
export function reportText(list, res, o = {}) {
  const all = flatItems(list), c = counts(list, res), out = [];
  out.push(`2d12 test results · system v${o.version ?? "?"} · ${o.date ?? ""} · ${c.total} tests: ${c.pass} pass, ${c.fail} fail, ${c.skip} skipped, ${c.open} open`);
  for (const k of ["fail", "skip"]) for (const it of all.filter(x => stateOf(x, res) === k)) {
    const r = res[it.id];
    out.push("", `${k.toUpperCase()} ${it.id} (${it.v}, ${it.group}) ${it.title}`);
    if (r.note) out.push(`  note: ${r.note}`);
    if (r.ver && r.ver !== o.version) out.push(`  answered on v${r.ver}`);
    for (const e of r.errors ?? []) out.push(`  console: ${e.t}`);
    if (r.snapshot) { out.push("  snapshot:"); for (const ln of String(r.snapshot).split("\n")) out.push(`    ${ln}`); }
  }
  const ids = k => all.filter(x => stateOf(x, res) === k).map(x => x.id);
  const asked = new Set(runsOf(list).flatMap(g => g.items.map(x => x.id)));   // v0.0.949: what is only watched or waits for players isn't open work
  if (c.open) out.push("", `OPEN: ${ids("open").filter(id => asked.has(id)).join(", ")}`);
  if (ids("pass").length) out.push("", `PASS: ${ids("pass").join(", ")}`);
  if (o.loose?.length) { out.push("", "Console errors not kept with a Fail (the last ones):"); for (const e of o.loose) out.push(`  ${e.t}`); }
  return out.join("\n");
}

// ---- Foundry -------------------------------------------------------------------------------------------------------------------------------
const errs = []; let errOn = false;
/** The console's errors (and the system's warnings), the last 60, for a Fail's diagnostic. Installed at init; it only listens. */
export function installErrorCapture() {
  if (errOn || typeof window === "undefined") return; errOn = true;
  const str = a => { try { if (a instanceof Error || (a && a.stack && a.message)) return `${a.name ?? "Error"}: ${a.message}${a.stack ? ` | ${String(a.stack).split("\n").slice(1, 3).map(s => s.trim()).join(" | ")}` : ""}`; return typeof a === "string" ? a : JSON.stringify(a); } catch (e) { return String(a); } };
  const keep = (kind, args) => { try { errs.push({ at: Date.now(), kind, t: `[${new Date().toLocaleTimeString()}] ${args.map(str).join(" ")}`.slice(0, 500) }); if (errs.length > 60) errs.shift(); } catch (e) { /* never break the console */ } };
  const ce = console.error.bind(console), cw = console.warn.bind(console);
  console.error = (...a) => { keep("error", a); ce(...a); };
  console.warn = (...a) => { if (a.some(x => String(x).includes("twod12"))) keep("warn", a); cw(...a); };
  window.addEventListener("error", ev => keep("error", [ev.error ?? ev.message]));
  window.addEventListener("unhandledrejection", ev => keep("error", [ev.reason]));
}

let LIST = null, LINKS = null, shownAt = Date.now(), shownId = null, dragging = null, busyMsg = "";
const LINK_PACKS = ["weapons", "features", "classes", "actions", "effects", "conditions", "pcs", "npcs", "scenes"];
async function loadCompendiumLinks() {
  const entries = [];
  for (const name of LINK_PACKS) {
    const pack = game.packs?.get?.(`${F}.${name}`);
    if (!pack) continue;
    try {
      const idx = await pack.getIndex();
      const docType = pack.documentName || pack.metadata?.type || "Item";
      for (const e of idx) {
        if (!e?.name || !e?._id) continue;
        entries.push({ name: e.name, uuid: e.uuid ?? `Compendium.${pack.collection}.${docType}.${e._id}`, type: docType });
      }
    } catch (e) { /* pack unavailable */ }
  }
  LINKS = buildLinkIndex(entries);
}
function bindCompendiumLinks(el) {
  if (!el || el.dataset.tcLinksBound) return;
  el.dataset.tcLinksBound = "1";
  el.addEventListener("click", async ev => {
    const a = ev.target.closest("a.tc-clink[data-uuid]");
    if (!a) return;
    ev.preventDefault();
    ev.stopPropagation();
    try {
      const doc = await fromUuid(a.dataset.uuid);
      doc?.sheet?.render?.({ force: true });
    } catch (e) { console.warn("twod12 | checklist link open failed", e); }
  });
  el.addEventListener("dragstart", ev => {
    const a = ev.target.closest("a.tc-clink[data-uuid]");
    if (!a || !ev.dataTransfer) return;
    ev.stopPropagation();   // v0.0.942: Foundry's own content-link drag read a compendium entry as a document ("toDragData is not a function")
    ev.dataTransfer.setData("text/plain", JSON.stringify({ type: a.dataset.type || "Item", uuid: a.dataset.uuid }));
  });
}
const enabled = () => { try { return !!game.user?.isGM && !!game.settings.get(F, "testChecklist"); } catch (e) { return false; } };
const results = () => { try { return game.settings.get(F, "testResults") ?? {}; } catch (e) { return {}; } };
const stripState = () => { try { return game.settings.get(F, "testStrip") ?? {}; } catch (e) { return {}; } };
const setStrip = patch => game.settings.set(F, "testStrip", { ...stripState(), ...patch });
const errorsSince = ts => errs.filter(e => e.at >= ts).slice(-8).map(e => ({ t: e.t }));

/** init: the settings and the shortcut. */
export function registerChecklist() {
  installErrorCapture();
  game.settings.register(F, "testChecklist", { name: "Test checklist (GM)", hint: "The Pass / Fail / Skip bar for this version's tests. Shift+K shows or hides it.", scope: "world", config: true, type: Boolean, default: true, onChange: v => (v ? startChecklist() : removeStrip()) });
  game.settings.register(F, "testResults", { scope: "world", config: false, type: Object, default: {} });
  game.settings.register(F, "testStrip", { scope: "client", config: false, type: Object, default: {} });
  game.keybindings.register(F, "testChecklist", { name: "Test checklist: show or hide", hint: "Shows or hides the test bar (the world setting Test checklist must be on; GM only).", editable: [{ key: "KeyK", modifiers: ["Shift"] }],
    onDown: () => { if (!enabled()) return false; setStrip({ hidden: !stripState().hidden }).then(drawStrip); return true; } });
}

/** ready (and when the setting is switched on): load the list and draw the bar. */
export async function startChecklist() {
  if (!enabled()) return;
  try {
    const path = `systems/${game.system.id}/checklist.json`;
    const url = `${foundry.utils.getRoute?.(path) ?? path}?v=${encodeURIComponent(game.system.version)}`;
    LIST = await (await fetch(url)).json();
  } catch (e) { console.warn("twod12 | the test checklist could not load checklist.json", e); LIST = { groups: [] }; }
  await loadCompendiumLinks();
  drawStrip();
}

function removeStrip() { document.getElementById("twod12-tests")?.remove(); }

export function drawStrip() {
  if (!enabled() || !LIST) return removeStrip();
  const s = stripState();
  if (s.hidden) return removeStrip();
  let el = document.getElementById("twod12-tests");
  if (!el) {
    el = document.createElement("div"); el.id = "twod12-tests"; el.className = "twod12-tests";
    (document.getElementById("interface") ?? document.body).append(el);
    el.addEventListener("click", ev => { const b = ev.target.closest("[data-tc]"); if (b) onStrip(b.dataset.tc); });
    el.addEventListener("pointerdown", startDrag);
    bindCompendiumLinks(el);
  }
  const cur = currentItem(LIST, results(), s.cursor)?.id ?? null;
  if (cur !== shownId) { shownId = cur; shownAt = Date.now(); }   // a Fail keeps the console errors seen since its test was shown
  el.classList.toggle("folded", !!s.folded);
  el.innerHTML = stripHtml({ list: LIST, res: results(), cursor: s.cursor, folded: !!s.folded, version: game.system.version, busy: busyMsg, staged: countStaged(), links: LINKS });
  if (Number.isFinite(s.left) && Number.isFinite(s.top)) { el.style.left = `${Math.max(0, Math.min(s.left, innerWidth - 120))}px`; el.style.top = `${Math.max(0, Math.min(s.top, innerHeight - 40))}px`; el.style.right = "auto"; }
}

function startDrag(ev) {
  const head = ev.target.closest("[data-tc-drag]"); if (!head || ev.target.closest("button")) return;
  const el = document.getElementById("twod12-tests"), r = el.getBoundingClientRect();
  dragging = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
  const move = e => { if (!dragging) return; el.style.left = `${e.clientX - dragging.dx}px`; el.style.top = `${e.clientY - dragging.dy}px`; el.style.right = "auto"; };
  const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); const q = el.getBoundingClientRect(); dragging = null; setStrip({ left: Math.round(q.left), top: Math.round(q.top) }); };
  addEventListener("pointermove", move); addEventListener("pointerup", up);
}

/** Save an answer (null clears it). A Fail keeps the console errors since the test was shown (or the last three). */
async function answer(id, r, note = "", extra = null) {
  const it = flatItems(LIST).find(x => x.id === id); if (!it) return;
  const res = { ...results() };
  if (!r) delete res[id];
  else {
    let errors = [], snapshot = "";
    if (r === "fail") {
      errors = Array.isArray(extra?.errors) ? extra.errors : errs.filter(e => e.at >= shownAt);
      if (!errors.length && !Array.isArray(extra?.errors)) errors = errs.slice(-3);
      errors = errors.slice(-8).map(e => ({ t: e.t }));
      snapshot = debugSnapshot({ limit: 35 });
    }
    res[id] = { r, rev: it.rev ?? 1, note: String(note ?? "").trim(), ver: game.system.version, at: Date.now(), ...(errors.length ? { errors } : {}), ...(snapshot ? { snapshot } : {}) };
  }
  await game.settings.set(F, "testResults", res);
}
async function askNote(it, prev = "") {
  const { pickInput } = await import("./pickwindow.mjs");
  const got = await pickInput({ title: "Test failed", name: it.title, sub: it.v, icon: "fa-xmark", text: "What happened? The console's errors seen since this test was shown are kept with it.", fields: [{ key: "note", label: "What happened", type: "text", value: prev }], confirm: "Save" });
  return got ? String(got.note ?? "") : null;
}

async function runOne(id) {
  if (!LIST || busyMsg) return null;
  const it = flatItems(LIST).find(x => x.id === id); if (!it) return null;
  busyMsg = `Running ${it.title}…`; drawStrip(); refreshList();
  try {
    const out = await runAutoTest(it, { errorsSince });
    await answer(it.id, out.ok ? "pass" : "fail", out.note, { errors: out.errors });
    if (out.ok) {
      await setStrip({ cursor: nextOpen(LIST, results(), it.id) ?? it.id });
      ui.notifications?.info?.(`PASS ${it.id}: ${out.note}`);
    } else {
      ui.notifications?.warn?.(`FAIL ${it.id}: ${out.note}`);
    }
    return out;
  } finally {
    busyMsg = ""; drawStrip(); refreshList();
  }
}

async function runMany({ openOnly = true } = {}) {
  if (!LIST || busyMsg) return null;
  const plan = autoPlan(LIST, results());
  const ids = openOnly ? plan.openAutoIds : plan.autoIds;
  const items = ids.map(id => flatItems(LIST).find(x => x.id === id)).filter(Boolean);
  if (!items.length) { ui.notifications?.info?.("No automated tests to run."); return { passed: 0, failed: 0, total: 0 }; }
  try {
    const sum = await runAutoBatch(items, {
      errorsSince,
      onProgress: p => { busyMsg = p ? `Running ${p.index}/${p.total}: ${p.item.title}…` : ""; drawStrip(); refreshList(); },
      onResult: async (it, out) => { await answer(it.id, out.ok ? "pass" : "fail", out.note, { errors: out.errors }); drawStrip(); refreshList(); }
    });
    const next = nextOpen(LIST, results(), stripState().cursor);
    if (next) await setStrip({ cursor: next });
    ui.notifications?.[sum.failed ? "warn" : "info"]?.(`Auto-checklist: ${sum.passed} passed, ${sum.failed} failed (${sum.total} run).`);
    return sum;
  } finally {
    busyMsg = ""; drawStrip(); refreshList();
  }
}

async function stageOne(id, { act = false } = {}) {
  if (!LIST || busyMsg) return null;
  const it = flatItems(LIST).find(x => x.id === id); if (!it) return null;
  busyMsg = `${act ? "Staging & using" : "Staging"} ${it.title}…`; drawStrip(); refreshList();
  try {
    const out = await stageTest(it, { act });
    await setStrip({ cursor: it.id, hidden: false, folded: false });
    ui.notifications?.[out.ok ? "info" : "warn"]?.(out.message);
    return out;
  } finally {
    busyMsg = ""; drawStrip(); refreshList();
  }
}

async function stageRun(g) {
  const it = runAsItem(g); if (!it || busyMsg) return null;
  busyMsg = `Staging ${it.title}…`; drawStrip(); refreshList();
  try { const out = await stageTest(it); ui.notifications?.[out.ok ? "info" : "warn"]?.(out.message); return out; }
  finally { busyMsg = ""; drawStrip(); refreshList(); }
}

async function cleanAll() {
  if (busyMsg) return 0;
  busyMsg = "Cleaning staged test items…"; drawStrip(); refreshList();
  try {
    const n = await cleanupStaged();
    ui.notifications?.info?.(n ? `Cleaned ${n} staged test item${n === 1 ? "" : "s"}.` : "Nothing staged to clean.");
    return n;
  } finally {
    busyMsg = ""; drawStrip(); refreshList();
  }
}

/** Public console/macro API exposed on game.twod12.autoChecklist. */
export function autoChecklistApi() {
  return {
    run: id => runOne(id),
    runOpen: () => runMany({ openOnly: true }),
    runAll: () => runMany({ openOnly: false }),
    stage: id => stageOne(id),
    stageAndUse: id => stageOne(id, { act: true }),
    clean: () => cleanAll(),
    plan: () => (LIST ? autoPlan(LIST, results()) : null)
  };
}

async function onStrip(k) {
  const res = results(), s = stripState(), it = currentItem(LIST, res, s.cursor);
  if (k === "fold") return setStrip({ folded: !s.folded }).then(drawStrip);
  if (k === "list") return openList();
  if (k === "copy") return copyReport();
  if (k === "runall") return runMany({ openOnly: true });
  if (k === "clean") return cleanAll();
  if (!it) return;
  if (k === "run") return runOne(it.id);
  if (k === "stage") return stageOne(it.id);
  if (k === "stageact") return stageOne(it.id, { act: true });
  if (k === "stagerun") return stageRun(groupOf(LIST, it.id));
  if (k === "nextrun") { const g = nextRun(LIST, res, it.id); return g ? setStrip({ cursor: g.items.find(x => stateOf(x, res) === "open").id }).then(drawStrip) : null; }
  // v0.0.748 (Lucas on v0.0.747, probe-p: he couldn't copy its snippet from the bar): the test's Do text to the clipboard
  if (k === "copydo") { try { await (game.clipboard?.copyPlainText?.(doText(it)) ?? navigator.clipboard.writeText(doText(it))); ui.notifications.info("The test's Do text is copied."); } catch (e) { ui.notifications.warn("The clipboard refused: select the text instead."); } return; }
  if (k === "prev" || k === "next") return setStrip({ cursor: stepItem(LIST, it.id, k === "prev" ? -1 : 1) }).then(drawStrip);
  if (!["pass", "fail", "skip"].includes(k)) return;
  if (stateOf(it, res) === k) { await answer(it.id, null); return drawStrip(); }   // the answer clicked again: open again
  if (k === "fail") { const note = await askNote(it, res[it.id]?.note ?? ""); if (note === null) return; await answer(it.id, "fail", note); }
  else await answer(it.id, k);
  await setStrip({ cursor: nextOpen(LIST, results(), it.id) ?? it.id });
  drawStrip(); refreshList();
}

let listApp = null;
const refreshList = () => { if (listApp?.rendered) listApp.render(); };
export async function openList() {
  if (!LIST) return;
  if (listApp?.rendered) return listApp.bringToFront?.();
  if (!LINKS) await loadCompendiumLinks();
  const { PickWindow } = await import("./pickwindow.mjs");
  listApp = new PickWindow({
    title: "Test checklist",
    model: () => listModel(LIST, results(), game.system.version, stripState().cursor, { busy: busyMsg, staged: countStaged(), links: LINKS }),
    pick: (id, k) => { void onList(id, k); },
    result: () => { void copyReport(); return true; },
    resolve: () => { listApp = null; }
  });
  await listApp.render({ force: true });
  bindCompendiumLinks(listApp.element);
  listApp.setPosition?.({ width: 760, height: Math.round(innerHeight * 0.8) });
}
async function onList(id, k) {
  if (id === "__all" && k === "clear") {
    const { pickConfirm } = await import("./pickwindow.mjs");
    if (await pickConfirm({ name: "Clear the answers", icon: "fa-rotate-left", text: "Every Pass, Fail and Skip of this world's test list is cleared.", confirm: "Clear" })) await game.settings.set(F, "testResults", {});
  } else if (id === "__auto") {
    if (k === "runopen") return runMany({ openOnly: true });
    if (k === "runall") return runMany({ openOnly: false });
    if (k === "clean") return cleanAll();
  } else if (id === "__grp") {
    const g = LIST.groups?.[Number(k)]; if (!g?.items.length) return;
    await setStrip({ cursor: (g.items.find(x => stateOf(x, results()) === "open") ?? g.items[0]).id, hidden: false, folded: false });
  } else {
    const it = flatItems(LIST).find(x => x.id === id); if (!it) return;
    if (k === "run") return runOne(id);
    if (k === "stage") return stageOne(id);
    if (k === "stageact") return stageOne(id, { act: true });
    if (k === "show") await setStrip({ cursor: id, hidden: false, folded: false });
    else if (stateOf(it, results()) === k) await answer(id, null);
    else if (k === "fail") { const note = await askNote(it, results()[id]?.note ?? ""); if (note !== null) await answer(id, "fail", note); }
    else await answer(id, k);
  }
  drawStrip(); refreshList();
}

export async function copyReport() {
  const tied = new Set(Object.values(results()).flatMap(r => (r?.errors ?? []).map(e => e.t)));
  const loose = errs.filter(e => !tied.has(e.t)).slice(-10);
  const text = reportText(LIST, results(), { version: game.system.version, date: new Date().toLocaleString(), loose });
  try { await (game.clipboard?.copyPlainText?.(text) ?? navigator.clipboard.writeText(text)); ui.notifications.info("Test report copied: paste it to Claude."); }
  catch (e) { console.log(text); ui.notifications.warn("Could not copy: the report is in the console (F12)."); }
}
