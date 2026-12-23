// The outline (Lucas, 2026-12-21; the mockup foundry/mockups/build-choices): one look for a list of cards under headings, used by the Build tab
// (pcsheet.mjs), the creation and Choices windows (createwin.mjs, choiceswin.mjs) and the class window (classwindow.mjs). A level's band, a
// section's band (Folk, Class, Gates, Skill Talent), a sub-section's (Earth, Fire), then the rows: a picture, the name, the Frequency. A row has
// no cost. A chosen option's gold diamond stands before the picture. The CSS is styles/primitives.css (".ol-*", ".lv-*").
// Pure: no Foundry calls (the tests and tools/preview-build.mjs load it). The Build tab's model (buildOutline) reads the class's level data
// (classlevels.mjs), never a card's or a class's name.
import { esc, wash } from "./util.mjs";
import { slotLabel, escSectionRank, ESC_APEX } from "./sheetmodel.mjs";
import { groupState, modeKey } from "./classlevels.mjs";

export const OL_CHEV = '<svg class="ol-chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.2 5 6.8l3.5-3.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
export const OL_ARW = '<svg class="ol-arw" viewBox="0 0 11 11" aria-hidden="true"><path d="M1.5 0.5v6h7.2M6 3.8l2.9 2.7L6 9.2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';

/**
 * A heading that folds what follows it (the next element). k: the quiet word before the name ("Folk", "Class"); n: the name; at: text beside the
 * name (the Attributes); as: HTML at the right; attrs: the click's attributes (the sheet: data-action; a window: data-cr); flat: a heading that
 * doesn't fold; hue: the Path it fades from (a Gate, whose group's id is its Path).
 */
export function olHead({ k = "", n = "", at = "", as = "", open = true, flat = false, attrs = "", hue = "" } = {}) {
  const inner = `${k ? `<span class="k">${esc(k)}</span>` : ""}<b class="n">${esc(n)}</b>${at ? `<span class="at">${esc(at)}</span>` : ""}${as ? `<span class="as">${as}</span>` : ""}`;
  return flat ? `<div class="ol-h flat${wash(hue)}">${inner}</div>` : `<button type="button" class="ol-h${wash(hue)}" ${attrs} aria-expanded="${!!open}">${OL_CHEV}${inner}</button>`;
}
/** What follows a heading. indent: under an arrow (a choice's cards, a sub-section). */
export const olGroup = (html, { indent = false, hidden = false, attrs = "" } = {}) => `<div class="ol-g${indent ? " in" : ""}"${attrs ? ` ${attrs}` : ""}${hidden ? " hidden" : ""}>${indent ? OL_ARW : ""}${html}</div>`;
/** What a folk or a class gives: one row of columns, the label over its value. st: [[label, value, "v" | "r" | ""]]. */
export const olStats = (st = [], n = 6) => `<dl class="ol-st" style="--n:${Math.max(n, st.length)}">${st.map(([k, v, c]) => `<div><dt>${esc(k)}</dt><dd${c ? ` class="${c}"` : ""}>${esc(v)}</dd></div>`).join("")}</dl>`;
/** A level's band: its fold, "N choices open", its buttons. */
export function olLevel({ title = "", note = "", buttons = "", open = true, attrs = "" } = {}) {
  return `<div class="lv-h"><button type="button" class="lv-t" ${attrs} aria-expanded="${!!open}">${OL_CHEV}${esc(title)}</button>${note ? `<span class="note">${esc(note)}</span>` : ""}${buttons ? `<span class="lv-b">${buttons}</span>` : ""}</div>`;
}
export const olSlot = text => `<div class="ol-slot">${esc(text)}</div>`;

/**
 * A row. r: { id, name, img, fqKey, fq, sub } (fq: the Frequency's word; sub: what stands there for a card with none, a Skill Talent's Skill).
 * o.tag "div": the sheet's row (the whole line is the click, its name the keyboard's stop, ctl its hover links); "button": a window's.
 * o.mark: "on" (the gold diamond), "off" (an empty one: it can be chosen), "pad" (its room, empty), "" (none). o.lead: HTML before the row (a
 * window's mark button). o.card: room for the card under the row (the sheet fills it).
 */
/** A card with no picture shows Foundry's own item picture, as the other sheets do; olPicGuard gives it to a picture whose file is missing. */
export const OL_NO_PIC = "icons/svg/item-bag.svg";
/** A window or sheet calls it once on its element: a row's picture that fails to load takes the default (an error does not bubble: it is caught on the way down). */
export function olPicGuard(root) {
  root?.addEventListener?.("error", ev => { const i = ev.target; if (i?.matches?.("img.ol-pic") && !i.dataset.nopic) { i.dataset.nopic = "1"; i.src = OL_NO_PIC; } }, true);
}
export function olRow(r, { tag = "button", attrs = "", wrap = "", cls = "", mark = "", lead = "", ctl = "", card = false, open = false, sel = false } = {}) {
  const dm = mark ? `<i class="ol-dm${mark === "on" ? " on" : mark === "off" ? " off" : ""}" aria-hidden="true"></i>` : "";
  const pic = `<img class="ol-pic" src="${esc(r.img || OL_NO_PIC)}" alt="" width="24" height="24" loading="lazy">`;
  const name = tag === "div" ? `<b class="ps-nm nm" role="button" tabindex="0" aria-expanded="${!!open}">${esc(r.name)}</b>` : `<span class="nm">${esc(r.name)}</span>`;
  const fq = r.fq ? `<span class="fq"><i aria-hidden="true"></i>${esc(r.fq)}</span>` : r.sub ? `<span class="fq sub">${esc(r.sub)}</span>` : "";
  return `<div class="ol-rw oq-${esc(r.fqKey || "none")}${open ? " open" : ""}${sel ? " sel" : ""}${cls ? ` ${cls}` : ""}"${wrap ? ` ${wrap}` : ""}><div class="ol-ln">${lead}<${tag}${tag === "button" ? ' type="button"' : ""} class="ol-r" ${attrs}>${dm}${pic}${name}${ctl}${fq}</${tag}></div>${card ? '<div class="ar-card"></div>' : ""}</div>`;
}
/** Pure (v0.0.942): a sorter by a saved order of ids; the ones it doesn't name keep their place after it. */
export const byOrder = order => {
  const at = new Map((order ?? []).map((id, k) => [id, k])), idx = x => at.get(x.id) ?? Infinity;
  return list => [...list].sort((x, y) => (idx(x) === idx(y) ? 0 : idx(x) - idx(y)));
};
/** Pure (v0.0.942): the ids after a row is dropped on another: dragged down it lands after that row, dragged up before it (it always moves). */
export function movedOnto(ids, moved, target) {
  const from = ids.indexOf(moved), to = ids.indexOf(target), out = ids.filter(id => id !== moved);
  out.splice(Math.max(0, out.indexOf(target) + (from >= 0 && from < to ? 1 : 0)), 0, moved);
  return out;
}

/** A window's mark button before a row of a list where several can be chosen: it chooses or drops, the row itself opens the card. */
export const olMark = (on, name, attrs = "") => `<button type="button" class="ol-mk" ${attrs} aria-pressed="${!!on}" aria-label="${on ? "Drop" : "Choose"} ${esc(name)}"><i aria-hidden="true"></i></button>`;

/* ------------------------------------------------------------------ the Build tab's model */
/**
 * Pure: the Build tab's outline, from the class's level data. o:
 *   level: the character's; levels: the class's ([{ sections }]); picks: the class copy's classPicks ({ level: { sectionId: [..] } });
 *   folk: { name, at, st } or null; cls: { name, at, st } or null (at: the Attributes beside the name; st: the six stat columns);
 *   items: [{ id, row, flags, type }] (row: olRow's data; flags: the item's twod12 flags); bad: the ids that fill no slot (sheetmodel.mjs slotless);
 *   emptySlots: the keys of the Talent slots still empty ("class:<level>:<section>:<n>"); fold: key -> true | false | undefined (the sheet's memory).
 * Returns { levels: [{ n, key, folded, open, parts }], esc: [{ label, rows }], placed: Set(ids) }.
 * A part is a node { key, k, n, at, as, st, rows, kids, folded }: rows stand flush under the heading, kids (rows, { slot: text } and nodes) under
 * its arrow. Levels below the character's start folded, the current one open; a heading starts open.
 */
export function buildOutline({ level = 1, levels = [], picks = {}, folk = null, cls = null, items = [], bad = new Set(), emptySlots = [], fold = () => undefined } = {}) {
  const lv = Math.max(1, Number(level) || 1), placed = new Set(), esc0 = [], out = [];
  const folded = (key, dflt = false) => { const v = fold(key); return v === undefined ? dflt : !!v; };
  const take = list => list.map(i => { placed.add(i.id); return i.row; });
  for (let L = 1; L <= lv; L++) {
    const key = `L${L}`, parts = [], secs = levels[L - 1]?.sections ?? [], lp = picks?.[L] ?? {};
    const mine = items.filter(i => Number(i.flags?.classLevel) === L && !bad.has(i.id) && i.type !== "class");
    const inSec = id => mine.filter(i => i.flags?.classSection === id);
    const node = (id, o) => ({ key: `${key}/${id}`, k: "", n: "", at: "", as: "", st: null, rows: [], kids: [], ...o, folded: folded(`${key}/${id}`) });
    let open = 0;
    const flush = [], heads = [];
    for (const s of secs) {
      if (s.kind === "attr") continue;
      const rank = escSectionRank(s.title), got = inSec(s.id);
      if (rank) { if (got.length) esc0.push({ rank, label: rank === ESC_APEX ? "Apex" : `Escalation ${rank}`, rows: take(got) }); continue; }
      if (s.kind === "items" && s.mode === "granted") {
        if (slotLabel(s.title) === "Feature") flush.push(...take(got));
        else if (got.length) heads.push(node(s.id, { n: s.title, kids: take(got) }));
        continue;
      }
      if (s.kind === "groups") {
        const st = groupState(s, lp), has = id => got.some(i => (i.flags?.classGroup ?? "") === id);
        const groups = (s.groups ?? []).filter(g => has(g.id) || st.open.includes(g));
        const kids = [...take(got.filter(i => !i.flags?.classGroup || !(s.groups ?? []).some(g => g.id === i.flags.classGroup))),
          ...groups.map(g => node(`${s.id}/${g.id}`, { n: g.name, hue: g.id, kids: take(got.filter(i => i.flags?.classGroup === g.id)) }))];
        const none = !got.length && !(lp[modeKey(s.id)] ?? []).length;
        if (none) { open += 1; kids.push({ slot: "Not chosen" }); }
        heads.push(node(s.id, { n: s.title, as: st.mode?.name ?? "", kids }));
        continue;
      }
      if (s.kind === "magic") {
        // the spells of the Magic step: fewer than the class knows can be written for the ranks chosen, so only none at all is an open choice
        if (!got.length) open += 1;
        heads.push(node(s.id, { n: s.title, kids: got.length ? take(got) : [{ slot: "Not chosen" }] }));
        continue;
      }
      // a choice: its chosen cards, and "Not chosen" for each one still to choose
      const pick = Math.max(1, Number(s.pick) || 1);
      let missing;
      if (s.kind === "talent") {
        const pre = `class:${L}:${s.id}:`, slotted = mine.filter(i => String(i.flags?.slot ?? "").startsWith(pre) && i.flags?.classSection !== s.id);
        got.push(...slotted);
        missing = emptySlots.filter(k => String(k).startsWith(pre)).length;
      } else missing = Math.max(0, (s.kind === "items" ? Math.min(pick, (s.items ?? []).length) : pick) - got.length);
      open += missing;
      heads.push(node(s.id, { n: slotLabel(s.title), kids: [...take(got), ...Array.from({ length: missing }, () => ({ slot: "Not chosen" }))] }));
    }
    // a card of this level whose section the class no longer has stays with the class's own
    flush.push(...take(mine.filter(i => !placed.has(i.id))));
    if (L === 1 && folk) parts.push(node("folk", { k: "Folk", n: folk.name, at: folk.at, st: folk.st, kids: take(items.filter(i => i.flags?.grantedBy === "folk" && !i.flags?.classLevel && !bad.has(i.id))) }));
    if (cls && (L === 1 || flush.length)) parts.push(node("class", { k: "Class", n: cls.name, at: L === 1 ? cls.at : "", st: L === 1 ? cls.st : null, rows: flush }));
    parts.push(...heads);
    if (parts.length) out.push({ n: L, key, folded: folded(key, L < lv), open, parts });
  }
  esc0.sort((a, b) => a.rank - b.rank);
  return { levels: out, esc: esc0.map(({ label, rows }) => ({ label, rows })), placed };
}

/** Pure: a node's HTML. row(r): a row's HTML; foldAttrs(key): a heading's click attributes; rows(html): a list of rows. */
const olRows = html => `<div class="ol-rows">${html}</div>`;
export function olNodeHtml(x, { row, foldAttrs, rows = olRows }) {
  const o = { row, foldAttrs, rows };
  const kid = y => (y.slot ? olSlot(y.slot) : y.key ? olNodeHtml(y, o) : row(y));
  const list = (ys, indent) => { const rs = ys.filter(y => !y.slot && !y.key), rest = ys.filter(y => y.slot || y.key); return olGroup(`${rs.length ? rows(rs.map(kid).join("")) : ""}${rest.map(kid).join("")}`, { indent }); };
  const body = `${x.st ? olStats(x.st) : ""}${x.rows?.length ? rows(x.rows.map(row).join("")) : ""}${x.kids?.length ? list(x.kids, true) : ""}`;
  return olHead({ k: x.k, n: x.n, at: x.at, as: x.as ? esc(x.as) : "", open: !x.folded, attrs: foldAttrs(x.key), hue: x.hue }) + olGroup(body, { hidden: x.folded });
}
/**
 * Pure: the Build tab's outline as HTML (the sheet's markup: a row is ".ar.ps-brw" with data-item-id, its line data-action "toggleCard", its
 * card's room ".ar-card", as the rows before it; a list of rows is an ".olist" saved in featureOrder; a heading is data-action "toggleFold"; a
 * level's button data-action "openChoices").
 * m: buildOutline's result, with other: [{ label, rows }], next: [{ level, text }] and fold: { esc, other, next }; open: the ids whose card is
 * open; edit: the hover links (Edit, Remove).
 */
export function buildTabHtml(m, { open = new Set(), edit = true } = {}) {
  const ctl = r => (edit ? `<span class="ps-bctl"><a data-action="openItem" aria-label="Edit ${esc(r.name)}"><i class="fa-solid fa-pen-to-square"></i></a><a data-action="confirmDelete" aria-label="Remove ${esc(r.name)}"><i class="fa-solid fa-xmark"></i></a></span>` : "");
  const row = r => olRow(r, { tag: "div", attrs: 'data-action="toggleCard"', wrap: `data-item-id="${esc(r.id)}"`, cls: `ar ps-brw${r.bad ? " bad" : ""}`, ctl: ctl(r), card: true, open: open.has(r.id) });
  const foldAttrs = key => `data-action="toggleFold" data-fold="${esc(key)}"`;
  const rows = html => `<div class="ol-rows flist olist" data-order-flag="featureOrder">${html}</div>`;
  const o = { row, foldAttrs, rows }, f = m.fold ?? {};
  const lv = l => olLevel({ title: `Level ${l.n}`, note: l.open ? `${l.open} ${l.open === 1 ? "choice" : "choices"} open` : "", open: !l.folded, attrs: foldAttrs(l.key),
    buttons: `<button type="button" class="bt-btn" data-action="openChoices" data-level="${l.n}">Choices</button>` }) + olGroup(l.parts.map(x => olNodeHtml(x, o)).join(""), { hidden: l.folded });
  const block = (key, title, groups) => (groups.length ? olLevel({ title, open: !f[key], attrs: foldAttrs(key) })
    + olGroup(groups.map(g => olHead({ n: g.label, flat: true }) + olGroup(rows(g.rows.map(row).join("")), { indent: true })).join(""), { hidden: !!f[key] }) : "");
  const nx = (m.next ?? []).filter(n => n.text && n.text !== "—");   // a level with nothing written is left out, and the block with it
  const next = nx.length ? olLevel({ title: "Next levels", open: !f.next, attrs: foldAttrs("next") }) + olGroup(`<div class="ps-next">${nx.map(n => `<span>Level ${esc(n.level)}</span><span>${esc(n.text)}</span>`).join("")}</div>`, { hidden: !!f.next }) : "";
  return `<div class="ol">${m.levels.map(lv).join("")}${block("esc", "Escalation", m.esc ?? [])}${block("other", "Other", m.other ?? [])}${next}</div>`;
}

/**
 * Pure: the body of a "groups" section in a window (classlevels.mjs groupState: x is levelModel's entry for it). Before the level is confirmed
 * (see false): the modes as buttons with each mode's sentence, the groups as buttons with the count and the section's note, what to choose, then
 * each open group with what it gives and its items (a mark chooses or drops, the row opens the card). After (see true): the mode's name and each
 * open group with what was chosen. o: seg(what, [{ v, on, l }]) -> the buttons' HTML ("mode" | "group"); grant(u) and item(u, on) -> a row's HTML
 * (null: no such card); head(key, name, id) -> a group's heading; folded(key).
 */
export function olGroupsHtml(x, { see = false, seg, grant, item, head, folded = () => false }) {
  const s = x.s, modes = s.modes ?? [];
  const ctl = see ? (x.mode ? `<p class="ol-t on"><b>${esc(x.mode.name)}</b></p>` : olSlot("Not chosen"))
    : `<div class="ol-c">${seg("mode", modes.map(m => ({ v: m.id, on: x.mode === m, l: m.name })))}</div>${modes.map(m => `<p class="ol-t${x.mode === m ? " on" : ""}"><b>${esc(m.name)}:</b> ${esc(m.text)}</p>`).join("")}`
      + (x.mode ? `<div class="ol-c">${seg("group", (s.groups ?? []).map(g => ({ v: g.id, on: x.open.includes(g), l: g.name })))}<span class="why">${x.open.length} / ${x.needGroups}${s.note ? ` &middot; ${esc(s.note)}` : ""}</span></div>` : "")
      + (x.full && x.needItems ? `<p class="ol-t">${esc([x.ask, x.short].filter(Boolean).join(" "))}</p>` : "");
  const group = g => { const key = `${s.id}/${g.id}`, rows = [...(g.grants ?? []).map(grant), ...(g.items ?? []).filter(u => !see || x.chosen.includes(u)).map(u => item(u, x.chosen.includes(u)))].filter(Boolean).join("");
    return head(key, g.name, g.id) + olGroup(rows, { indent: true, hidden: folded(key) }); };
  return ctl + x.open.map(group).join("");
}
