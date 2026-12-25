// The page's script (build.mjs puts it in index.html with its data). The picker's markup (pick, winHtml, setRow) is the proposal; the rest is the page.
(() => {
  const D = __DATA__, C = D.conds, IMG = D.img;
  const root = document.documentElement, ui = { look: "modern", theme: "dark" };
  try { const q = new URLSearchParams(location.search); ui.look = q.get("look") || ui.look; ui.theme = q.get("theme") || ui.theme; } catch (e) { /* no query */ }
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const plural = (n, w) => `${n} ${w}${Number(n) === 1 ? "" : "s"}`;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const typeL = k => (D.types.find(t => t[0] === k) ?? [k, k])[1];
  const cr = k => D.others.find(o => o.k === k);
  const hasV = st => C[st.cond].valued && !(C[st.cond].optional && !st.valued);
  const list = a => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  const fresh = (cond, o = {}) => ({ cond, value: 1, valued: !!(C[cond].valued && !C[cond].optional), x: "reactions", origin: "", dur: "own", rounds: 1, dmg: "1", sub: "", attrs: "bo/in", dc: 13, pool: "", more: {}, who: ["Sylwen"], ...o });
  const pool = st => st.pool || (st.attrs === "mi/ap" ? "M" : "B");
  const ready = st => (!C[st.cond].origin || !!st.origin) && (!C[st.cond].bleed || !!String(st.dmg).trim());

  /* ---------------------------------------------------------------- the words */
  /** The book's shorthand: "Hindered 2 (EoT)", "Provoked 2 by Goblin Sneak (1 round)", "Lingering [V] 1d6 Fi (Bo/In)". */
  function short(st) {
    const c = C[st.cond];
    if (c.bleed) return `Lingering [${pool(st) === "M" ? "R" : "V"}] ${st.dmg}${st.sub ? ` ${st.sub}` : ""} (${st.attrs === "mi/ap" ? "Mi/Ap" : "Bo/In"}${Number(st.dc) !== 13 ? `; DC ${st.dc}` : ""})`;
    const dur = { eot: " (EoT)", encounter: " (EoE)", fading: " (Fading)", rounds: ` (${plural(st.rounds, "round")})` }[st.dur] ?? "";
    return `${c.name}${hasV(st) ? ` ${st.value}` : ""}${c.chosen ? ` (${typeL(st.x)})` : ""}${c.origin && st.origin ? ` ${c.prep} ${cr(st.origin).name}` : ""}${dur}`;
  }
  /** What it does, in the words of Chapter 8: an array of sentences without their full stop. */
  function core(st) {
    const c = C[st.cond], multi = st.who.length > 1, W = multi ? "it" : st.who[0], P = multi ? "its" : `${W}'s`, v = st.value, sp = multi ? 0 : D.speed;
    const o = cr(st.origin)?.name ?? "its source";
    switch (st.cond) {
      case "hindered": return [!hasV(st) ? (sp ? `${P} Speed ${sp} becomes ${Math.floor(sp / 2)}` : `${P} Speed is halved, rounded down`) : (sp ? `${P} Speed ${sp} becomes ${Math.max(1, sp - v)}` : `${P} Speed is reduced by ${v}, to a minimum of 1`)];
      case "prone": return [`${P} [Melee] Actions take 1 Bane`, `[Melee] Actions against ${W} gain 1 Boon`];
      case "blinded": return [`${P} Rolls are Doomed, except Saves`];
      case "immobilized": return [`${W} can't use Move Actions or Evade`];
      case "slowed": return [`${W} regains ${v} AP fewer at the end of ${P} turn`];
      case "pressed": return [`${P} [Strike] Actions take ${plural(v, "Bane")} (Pressure)`];
      case "vulnerable": return [`Actions against ${W} gain ${plural(v, "Boon")}`];
      case "dazed": return [`${W} loses ${v} AP right away`];
      case "quickened": return [`${W} gains ${v} AP when ${P} turn starts`];
      case "riled": return [`${P} Mind and Appeal are lower by ${v}`];
      case "winded": return [`${P} Body and Instinct are lower by ${v}`];
      case "staggered": return [`${W} can't use ${st.x === "reactions" ? "Reactions" : `${typeL(st.x)} Actions`}`];
      case "daunted": return [`While ${W} sees ${o}, all ${P} Rolls take 1 Bane`];
      case "provoked": return [`${P} Actions against any creature other than ${o} take ${plural(v, "Bane")}`];
      case "grabbed": return [`${o} holds ${W}: Immobilized and Vulnerable 1`];
      case "lingering": return [`At the end of each of ${P} turns, ${W} takes ${st.dmg || "…"}${st.sub ? ` ${D.subs[st.sub]}` : ""} damage to ${pool(st) === "M" ? "Resolve" : "Vigor"}`, `A Shake Off ends it with a ${st.attrs === "mi/ap" ? "Mind / Appeal" : "Body / Instinct"} Save against DC ${st.dc}`];
      default: return c.hover ? [c.hover.replace(/\.$/, "")] : [];
    }
  }
  function durWords(st) {
    const c = C[st.cond], multi = st.who.length > 1, W = multi ? "it" : st.who[0], P = multi ? "its" : `${W}'s`;
    return { own: c.own.replace("until it ", `until ${W} `), eot: `until the end of ${P} turn`, encounter: "until the encounter ends", rounds: `for ${plural(st.rounds, "round")}`, fading: `for ${plural(st.value, "round")}, 1 lower each round` }[st.dur] ?? "";
  }
  /** The line under the choices; long: with how long it lasts. */
  function fx(st, long) {
    const s = core(st).map(cap), c = C[st.cond];
    if (c.origin && !st.origin) return st.cond === "grabbed" ? "Pick who holds it: a button here or its token." : "Pick its source: a button here or its token.";
    if (!s.length) return "";
    if (long && !c.bleed) { if (s.length === 1) s[0] += ` ${durWords(st)}`; else s.push(`Lasts ${durWords(st)}`); }
    return `${s.join(". ")}.`;
  }

  /* ---------------------------------------------------------------- THE PROPOSAL: the picker */
  const btn = (f, v, label, o = {}) => `<button type="button" class="ac-b${o.cls ? ` ${o.cls}` : ""}" data-f="${f}" data-v="${esc(v)}"${o.on === undefined ? "" : ` aria-pressed="${!!o.on}"`}${o.off ? " disabled" : ""}${o.aria ? ` aria-label="${esc(o.aria)}"` : ""}>${label}</button>`;
  const row = (key, label, inner, cls = "") => `<div class="ac-row${cls}" data-row="${key}"><span class="ac-l">${label}</span><div class="ac-opts">${inner}</div></div>`;
  /** kind: "a" (in the window: choices are marked, Apply is the window's), "b" (in the palette: a click in the last row applies), "c" (it is already on: a click changes it). */
  function pick(st, kind) {
    const c = C[st.cond], rows = [], go = kind === "b";
    if (kind === "c" && !st.applied) return `<p class="ac-head">${esc(c.name)}: ${c.prep === "of" ? "of" : "by"} whom?</p>${row("origin", cap(c.prep), origins(st), " need")}<p class="ac-fx">${esc(fx(st))}</p>`;
    const head = kind === "c" && !st.edit ? `<p class="ac-head">${esc(short(st))} is on ${esc(list(st.who))}${st.count ? `<span class="ac-count">closes in ${st.count} s</span>` : ""}</p>` : st.who.length > 1 ? `<p class="ac-head">On ${esc(list(st.who))}</p>` : "";
    if (c.valued) {
      const top = st.more.value || st.value > 5 ? 10 : 5;
      rows.push(row("value", "Value", (c.optional ? btn("value", 0, "None", { on: !st.valued }) : "") + Array.from({ length: top }, (x, i) => btn("value", i + 1, i + 1, { on: hasV(st) && st.value === i + 1, aria: `Value ${i + 1}` })).join("") + (top === 5 ? '<button type="button" class="ac-b" data-more="value" aria-label="Values 6 to 10">6+</button>' : "")));
    }
    if (c.chosen) {
      const shown = st.more.x ? D.types : D.types.filter(([k]) => D.typesFirst.includes(k) || k === st.x);
      rows.push(row("x", "Names", shown.map(([k, l]) => btn("x", k, esc(l), { on: st.x === k })).join("") + (st.more.x ? "" : '<button type="button" class="ac-b" data-more="x">Other trait</button>')));
    }
    if (c.origin) rows.push(row("origin", cap(c.prep), origins(st), st.origin ? "" : " need"));
    if (c.bleed) {
      const dice = ["1", "2", "3", "1d4", "1d6", "1d8", "1d10"], dcs = [13, 15, 17];
      rows.push(row("dmg", "Damage", dice.map(d => btn("dmg", d, d, { on: st.dmg === d })).join("") + `<input class="ac-in" type="text" data-in="dmg" value="${dice.includes(st.dmg) ? "" : esc(st.dmg)}" placeholder="other" aria-label="Other damage (a number or dice)">`));
      rows.push(row("sub", "Type", btn("sub", "", "None", { on: !st.sub }) + Object.entries(D.subs).map(([k, l]) => btn("sub", k, `<i class="dti dti-${k.toLowerCase()}" aria-hidden="true"></i>${esc(l)}`, { on: st.sub === k })).join("")));
      rows.push(row("attrs", "Save", btn("attrs", "bo/in", "Body / Instinct", { on: st.attrs === "bo/in" }) + btn("attrs", "mi/ap", "Mind / Appeal", { on: st.attrs === "mi/ap" })));
      rows.push(row("dc", "DC", dcs.map(d => btn("dc", d, d, { on: Number(st.dc) === d, aria: `DC ${d}` })).join("") + `<input class="ac-in" type="number" min="1" data-in="dc" value="${dcs.includes(Number(st.dc)) ? "" : esc(st.dc)}" placeholder="other" aria-label="Other DC">`));
      rows.push(row("pool", "Pool", btn("pool", "", "The Save's", { on: !st.pool }) + btn("pool", "B", "Vigor", { on: st.pool === "B" }) + btn("pool", "M", "Resolve", { on: st.pool === "M" })));
    } else {
      const off = go && !ready(st), d = (k, l, o = {}) => btn("dur", k, l, { ...(go ? { cls: `go${st.dur === k ? " def" : ""}` } : { on: st.dur === k }), off: off || o.off });
      rows.push(row("dur", go ? "Apply" : "Lasts", d("own", esc(c.own)) + d("eot", "EoT") + d("encounter", "EoE") + (c.valued ? d("fading", "Fading", { off: !hasV(st) }) : "")));
      const top = st.more.rounds || (st.dur === "rounds" && st.rounds > 5) ? 10 : 5;
      rows.push(row("rounds", "Rounds", Array.from({ length: top }, (x, i) => btn("rounds", i + 1, i + 1, { ...(go ? { cls: `go${st.dur === "rounds" && st.rounds === i + 1 ? " def" : ""}` } : { on: st.dur === "rounds" && st.rounds === i + 1 }), off, aria: plural(i + 1, "round") })).join("") + (top === 5 ? '<button type="button" class="ac-b" data-more="rounds" aria-label="6 to 10 rounds">6+</button>' : "")));
    }
    const foot = kind !== "c" ? "" : `<div class="ac-foot">${st.edit ? '<button type="button" class="ac-b" data-remove>Remove</button><button type="button" class="ac-b" data-cancel>Close</button>' : '<button type="button" class="ac-b" data-undo>Undo</button>'}</div>`;
    return head + rows.join("") + (kind === "a" ? "" : `<p class="ac-fx">${esc(fx(st, kind === "c"))}</p>`) + foot;
  }
  const origins = st => D.others.map((o, n) => btn("origin", o.k, `<img src="${IMG[o.img]}" alt=""><b class="n">${n + 1}</b> ${esc(o.name)}`, { on: st.origin === o.k })).join("");
  /** Option A's window: the compact frame (pickwindow.mjs askWindowHtml): the name in the bar, the sentence, the picker, Apply at the left, Cancel at the right end. */
  const winHtml = st => `<div class="application twod12 classwin pickwin pw-ask ac-window themed theme-${ui.theme}" style="width:340px" role="dialog" aria-label="${esc(C[st.cond].name)}"><header class="window-header"><h1 class="window-title">${esc(C[st.cond].name)}: ${esc(list(st.who))}</h1><span class="header-control mk-x" aria-hidden="true">&times;</span></header><section class="window-content"><div class="cw"><div class="pa-body"><div class="ac-q"></div><div class="twod12-ac ac-win" tabindex="-1"></div></div><footer class="pa-foot"><button type="button" class="cw-btn primary pa-go" data-apply>Apply</button><span class="pa-sp"></span><button type="button" class="cw-btn pa-give" data-cancel>Cancel</button></footer></div></section></div>`;
  /** A palette row that is on says its value and its end under its name. */
  function setRow(demo, id, st) {
    const r = $(`[data-status-row="${id}"]`, demo); if (!r) return;
    $("[data-status-id]", r).classList.toggle("active", !!st);
    r.classList.remove("open");
    const dur = st ? ({ eot: "EoT", encounter: "EoE", fading: "Fading", rounds: plural(st.rounds, "round") }[st.dur] ?? "") : "";
    const state = st && !C[id].bare ? [C[id].bleed ? `${st.dmg}${st.sub ? ` ${st.sub}` : ""}` : "", hasV(st) ? st.value : "", C[id].chosen ? typeL(st.x) : "", dur].filter(x => x !== "").join(" · ") : "";
    $(".twod12-stx, .twod12-sname", r).outerHTML = state ? `<span class="twod12-stx"><span class="twod12-sname">${esc(C[id].name)}</span><span class="twod12-sstate">${esc(state)}</span></span>` : `<span class="twod12-sname">${esc(C[id].name)}</span>`;
  }

  /* ---------------------------------------------------------------- the page: opening, applying, the result line */
  const say = (demo, text) => { demo.classList.add("said"); $(":scope > .demo-res span", demo).textContent = `${text}${demo._n ? ` (${plural(demo._n, "click")}${demo._keys ? `, ${plural(demo._keys, "key")}` : ""})` : ""}`; };
  const isScene = demo => demo.classList.contains("scene");
  function render(comp) {
    const st = comp._st, had = comp.contains(document.activeElement) && document.activeElement.tagName !== "INPUT";
    comp.innerHTML = pick(st, comp._kind);
    if (comp._kind === "a") { const w = comp.closest(".application"); $(".ac-q", w).innerHTML = fx(st, true).split(/(?<=\.) /).map(s => `<p class="pa-q">${esc(s)}</p>`).join(""); $("[data-apply]", w).disabled = !ready(st); }
    if (had) comp.focus({ preventScroll: true });
    comp._demo.classList.toggle("asking", !!C[st.cond].origin && !(comp._kind === "c" && st.applied));
    for (const t of $$(".mk-tok.cand", comp._demo)) t.classList.toggle("on", t.dataset.cr === st.origin);
  }
  function closePicker(demo) {
    const comp = demo._comp; if (!comp) return;
    clearInterval(comp._timer);
    if (comp.classList.contains("ac-strip")) comp.remove(); else if (comp._kind === "a") $(".slot-win", demo).innerHTML = ""; else { comp.innerHTML = ""; comp.hidden = true; }
    for (const r of $$(".twod12-sitem.open", demo)) r.classList.remove("open");
    demo._comp = null; demo.classList.remove("asking");
  }
  function open(demo, kind, st, o = {}) {
    closePicker(demo);
    let comp;
    if (kind === "a") {
      const slot = $(".slot-win", demo); slot.innerHTML = winHtml(st); comp = $(".twod12-ac", slot); slot.classList.remove("at-mid");
      if (isScene(demo)) place(demo, slot, st.cond);
    } else if (kind === "b" || st.edit) {
      const r = $(`[data-status-row="${st.cond}"]`, demo); r.classList.add("open");
      comp = document.createElement("div"); comp.className = "twod12-ac ac-strip"; comp.tabIndex = -1; r.after(comp);
    } else { comp = $(".slot-after", demo); comp.hidden = false; }
    Object.assign(comp, { _st: st, _kind: kind, _demo: demo }); demo._comp = comp;
    render(comp);
    if (o.focus) comp.focus({ preventScroll: true });
    if (kind === "c" && isScene(demo) && !st.edit && st.applied) countdown(comp);
    return comp;
  }
  /** Beside the palette, at the height of the row that was clicked. */
  function place(demo, slot, id) {
    const sc = $(".screen", demo).getBoundingClientRect(), pal = $(".twod12-statuspal", demo).getBoundingClientRect(), r = $(`[data-status-row="${id}"]`, demo).getBoundingClientRect();
    slot.style.left = `${pal.right - sc.left + 10}px`; slot.style.top = `${Math.max(8, Math.min(r.top - sc.top - 34, sc.height - slot.offsetHeight - 8))}px`;
  }
  function countdown(comp) {
    const st = comp._st; st.count = 8; clearInterval(comp._timer); render(comp);
    comp._timer = setInterval(() => { if (comp.matches(":hover") || comp.contains(document.activeElement)) return; st.count--; if (st.count <= 0) return closePicker(comp._demo); const c = $(".ac-count", comp); if (c) c.textContent = `closes in ${st.count} s`; }, 1000);
  }
  const verb = st => (st.who.length > 1 ? "are" : "is");
  function apply(comp) {
    const st = comp._st, demo = comp._demo;
    if (!ready(st)) return;
    demo._on[st.cond] = st; closePicker(demo); setRow(demo, st.cond, st);
    say(demo, `${list(st.who)} ${verb(st)} ${short(st)}. ${fx(st, true)}`);
    if (!isScene(demo)) demo.classList.add("done");
  }
  /** C, and a condition that is already on: each click changes the condition itself. */
  function changed(comp, first) {
    const st = comp._st, demo = comp._demo;
    demo._on[st.cond] = st; setRow(demo, st.cond, st); if (st.edit) $(`[data-status-row="${st.cond}"]`, demo).classList.add("open");
    say(demo, `${list(st.who)} ${verb(st)} ${short(st)}${first ? "" : ", changed after it was put on"}. ${fx(st, true)}`);
  }
  function off(demo, id, word) { const name = C[id].name; delete demo._on[id]; closePicker(demo); setRow(demo, id, null); say(demo, `${word}: Sylwen is not ${name}.`); }

  /* ---------------------------------------------------------------- today's window (the live markup): its fields, its footer */
  function todayState(w, id) {
    const g = f => $(`[data-field="${f}"]`, w)?.value, st = fresh(id), n = (v, d) => Math.max(1, Math.min(20, Math.trunc(Number(v)) || d));
    if (C[id].bleed) return Object.assign(st, { dmg: String(g("dmg") ?? "").trim(), sub: g("sub"), pool: g("pool"), attrs: g("attrs"), dc: n(g("dc"), 13) });
    return Object.assign(st, { valued: C[id].optional ? g("valued") === "yes" : st.valued, value: n(g("value"), 1), dur: g("dur"), rounds: n(g("rounds"), 1), x: g("x") ?? "reactions" });
  }
  function todayLive(w, id) {
    const st = todayState(w, id), v = $(".cw-val", w), r = $(".cw-rounds:not(.cw-val)", w), rw = $(".cw-rw", w), auto = $(".bw-auto", w), msg = $(".cw-msg", w), ok = $("[data-confirm]", w);
    if (v) v.hidden = !st.valued; if (r) r.hidden = st.dur !== "rounds"; if (rw) rw.textContent = `round${st.rounds === 1 ? "" : "s"}`;
    if (auto) auto.textContent = st.pool ? "" : ` (${pool(st) === "M" ? "[R] Resolve" : "[V] Vigor"})`;
    if (msg) msg.textContent = C[id].bleed && !st.dmg ? "Write the damage." : short(st); if (ok) ok.disabled = C[id].bleed && !st.dmg;
  }
  function openToday(demo, id) {
    closePicker(demo); const slot = $(".slot-win", demo);
    slot.innerHTML = D.today[id].replace("theme-dark", `theme-${ui.theme}`); slot.classList.add("at-mid"); slot.style.left = slot.style.top = ""; slot.dataset.cond = id;
  }
  function todayDone(demo, st) { $(".slot-win", demo).innerHTML = ""; const b = $(".slot-bar", demo); if (b) b.innerHTML = ""; demo.classList.remove("asking"); demo._pending = null; demo._on[st.cond] = st; setRow(demo, st.cond, st); say(demo, `${list(st.who)} ${verb(st)} ${short(st)}. ${fx(st, true)}`); if (!isScene(demo)) demo.classList.add("done"); }

  /* ---------------------------------------------------------------- a click in the palette */
  function rowClick(demo, r, ev, right) {
    const id = r.dataset.statusRow, c = C[id], mode = demo.dataset.mode ?? demo.dataset.kind, on = demo._on[id], comp = demo._comp;
    if (c.bare) { if (on) off(demo, id, "Off"); else { demo._n = 1; demo._on[id] = fresh(id); setRow(demo, id, demo._on[id]); say(demo, `Sylwen is ${c.name}: a bare status, switched at once as today.`); } return; }
    if (on && !(comp && comp._st.cond === id)) {   // already on: as today (a valued one +1 or -1, another off); Shift opens its choices
      demo._n = 1;
      if (ev.shiftKey && !right && mode !== "today") return void open(demo, "c", { ...on, edit: true, applied: true, count: 0 }, { focus: true });
      if (c.valued && hasV(on)) { on.value += right ? -1 : 1; if (on.value < 1) return off(demo, id, "Lowered to 0"); setRow(demo, id, on); return say(demo, `Sylwen is ${short(on)}: ${right ? "a right-click lowers it by 1" : "a click raises it by 1"}, as today.`); }
      return off(demo, id, "Off");
    }
    if (right) return;
    if (comp && comp._st.cond === id) { demo._n++; return comp._kind === "b" ? apply(comp) : closePicker(demo); }   // B: the row again applies what is marked
    demo._n = 1; demo._keys = 0;
    if (mode === "today") return openToday(demo, id);
    const st = fresh(id);
    if (mode === "a" || c.bleed) return void open(demo, "a", st, { focus: true });
    if (mode === "b") return void open(demo, "b", st, { focus: true });
    st.applied = !c.origin; const cp = open(demo, "c", st, { focus: true }); if (st.applied) changed(cp, true);
  }

  /* ---------------------------------------------------------------- set a demo up (again) */
  function setup(demo) {
    closePicker(demo); demo.classList.remove("done", "said", "asking"); demo._n = 0; demo._keys = 0; demo._pending = null;
    for (const id of Object.keys(demo._on ?? {})) setRow(demo, id, null);
    demo._on = {};
    const sw = $(".slot-win", demo), sb = $(".slot-bar", demo); if (sb) sb.innerHTML = "";
    const kind = demo.dataset.kind, id = demo.dataset.cond, pre = JSON.parse(demo.dataset.preset || "{}");
    if (isScene(demo)) { if (sw) sw.innerHTML = ""; return; }
    for (const [k, v] of Object.entries(pre.on ?? {})) { demo._on[k] = fresh(k, v); setRow(demo, k, demo._on[k]); }
    demo._n = 1;   // a figure starts after the click on the palette
    if (kind === "today") { sw.innerHTML = D.today[id].replace("theme-dark", `theme-${ui.theme}`); sw.dataset.cond = id; return; }
    const st = fresh(id, pre.st);
    if (kind === "c") { st.applied = pre.st?.edit || !C[id].origin; if (st.edit) Object.assign(st, demo._on[id], { edit: true, applied: true }); open(demo, "c", st); return; }
    open(demo, kind, st);
  }

  /* ---------------------------------------------------------------- events */
  const paint = () => {
    for (const el of [root, document.body, ...$$(".application")]) { el.classList.toggle("theme-dark", ui.theme === "dark"); el.classList.toggle("theme-light", ui.theme === "light"); }
    root.classList.toggle("look-classic", ui.look === "classic");
    for (const b of $$("[data-set]")) b.setAttribute("aria-pressed", String(ui[b.dataset.set] === b.dataset.v));
    for (const b of $$(".modes [data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === $(".scene").dataset.mode));
  };
  function chip(comp, f, v) {
    const st = comp._st, kind = comp._kind;
    if (f === "value") { if (Number(v) === 0) { st.valued = false; if (st.dur === "fading") st.dur = "own"; } else { st.valued = true; st.value = Number(v); } }
    else if (f === "rounds") { st.dur = "rounds"; st.rounds = Number(v); }
    else if (f === "dc") st.dc = Number(v); else st[f] = v;
    if (kind === "b" && (f === "dur" || f === "rounds")) return apply(comp);
    if (kind === "c") { if (!st.applied) { st.applied = true; render(comp); changed(comp, true); if (isScene(comp._demo)) countdown(comp); return; } render(comp); return changed(comp); }
    render(comp);
  }
  document.addEventListener("click", ev => {
    const t = ev.target;
    const s = t.closest("[data-set]"); if (s) { ui[s.dataset.set] = s.dataset.v; return paint(); }
    const m = t.closest(".modes [data-mode]"); if (m) { const sc = $(".scene"); sc.dataset.mode = m.dataset.mode; setup(sc); return paint(); }
    const demo = t.closest(".demo"); if (!demo) return;
    if (t.closest("[data-again]")) return setup(demo);
    if (demo.classList.contains("done")) return;
    const r = t.closest("[data-status-row]"); if (r) return rowClick(demo, r, ev, false);
    const comp = demo._comp, w = t.closest(".slot-win");
    const tok = t.closest(".mk-tok.cand, .slot-bar [data-id]");
    if (tok && demo.classList.contains("asking")) {
      demo._n++; const k = tok.dataset.cr ?? tok.dataset.id;
      if (demo._pending) { if (k === "__cancel") { $(".slot-bar", demo).innerHTML = ""; demo.classList.remove("asking"); demo._pending = null; return say(demo, "Cancelled: nothing changes."); } return todayDone(demo, { ...demo._pending, origin: k }); }
      if (comp) return chip(comp, "origin", k);
    }
    if (w?.dataset.cond && t.closest("[data-confirm], [data-cancel]")) {   // today's window
      demo._n++; const st = todayState(w, w.dataset.cond);
      if (t.closest("[data-cancel]")) { w.innerHTML = ""; say(demo, "Cancelled: nothing changes."); if (!isScene(demo)) demo.classList.add("done"); return; }
      if (C[st.cond].origin) { w.innerHTML = ""; demo._pending = st; demo.classList.add("asking"); const b = $(".slot-bar", demo); if (b) b.innerHTML = D.pickbar.replace("__WHAT__", esc(short(st))); else todayDone(demo, { ...st, origin: D.others[2].k }); return; }
      return todayDone(demo, st);
    }
    if (!comp) return;
    const b = t.closest("[data-f]"); if (b && comp.contains(b)) { demo._n++; return chip(comp, b.dataset.f, b.dataset.v); }
    const more = t.closest("[data-more]"); if (more && comp.contains(more)) { demo._n++; comp._st.more[more.dataset.more] = true; render(comp); return comp.focus({ preventScroll: true }); }
    if (t.closest("[data-apply]")) { demo._n++; return apply(comp); }
    if (t.closest("[data-undo]")) { demo._n++; off(demo, comp._st.cond, "Undone"); if (!isScene(demo)) demo.classList.add("done"); return; }
    if (t.closest("[data-remove]")) { demo._n++; off(demo, comp._st.cond, "Removed"); if (!isScene(demo)) demo.classList.add("done"); return; }
    if (t.closest("[data-cancel]")) { demo._n++; const live = comp._kind === "c"; closePicker(demo); if (!live) say(demo, "Cancelled: nothing changes."); if (!isScene(demo)) demo.classList.add("done"); return; }
    if (t.closest(".mk-map") && comp._kind === "b") { closePicker(demo); say(demo, "Closed: nothing changes."); }
  });
  document.addEventListener("contextmenu", ev => { const r = ev.target.closest("[data-status-row]"), demo = r?.closest(".demo"); if (!r || !demo || demo.classList.contains("done")) return; ev.preventDefault(); rowClick(demo, r, ev, true); });
  document.addEventListener("change", ev => { const w = ev.target.closest(".slot-win[data-cond]"), demo = w?.closest(".demo"); if (w && $("[data-confirm]", w)) { demo._n += ev.target.tagName === "SELECT" ? 2 : 1; todayLive(w, w.dataset.cond); } });
  document.addEventListener("input", ev => {
    const i = ev.target.closest(".twod12-ac [data-in]"), comp = i?.closest(".twod12-ac"); if (!comp) { const w = ev.target.closest(".slot-win[data-cond]"); if (w && $("[data-confirm]", w)) todayLive(w, w.dataset.cond); return; }
    const st = comp._st, v = i.value.trim(); if (i.dataset.in === "dmg") st.dmg = v; else st.dc = Math.max(1, Math.trunc(Number(v)) || 13);
    for (const b of $$(`[data-f="${i.dataset.in}"]`, comp)) b.setAttribute("aria-pressed", String(String(st[i.dataset.in]) === b.dataset.v));
    const w = comp.closest(".application"), q = w ? $(".ac-q", w) : null; if (q) q.innerHTML = fx(st, true).split(/(?<=\.) /).map(s => `<p class="pa-q">${esc(s)}</p>`).join("");
    const f = $(".ac-fx", comp), sh = $(".ac-short", comp); if (f) f.textContent = fx(st, comp._kind === "c"); if (sh) sh.textContent = short(st);
    for (const a of $$("[data-apply]", w ?? comp)) a.disabled = !ready(st);
  });
  // the keys: digits set the value (0: none), the arrows move the marked end, Enter applies, Escape leaves
  document.addEventListener("keydown", ev => {
    const el = document.activeElement, host = el?.closest?.(".twod12-ac, .ac-window"), comp = host?.classList.contains("twod12-ac") ? host : host ? $(".twod12-ac", host) : null;
    if (!comp || !comp._st || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const st = comp._st, c = C[st.cond], demo = comp._demo, typing = el.tagName === "INPUT";
    const hit = () => { ev.preventDefault(); demo._keys = (demo._keys ?? 0) + 1; };
    if (ev.key === "Escape") { hit(); const live = comp._kind === "c"; closePicker(demo); if (!live) say(demo, "Cancelled: nothing changes."); if (!isScene(demo)) demo.classList.add("done"); return; }
    if (ev.key === "Enter" && comp._kind !== "c" && !el.matches("[data-cancel]")) { hit(); return apply(comp); }
    if (typing) return;
    if (/^\d$/.test(ev.key) && c.valued && (Number(ev.key) > 0 || c.optional)) { hit(); return chip(comp, "value", Number(ev.key)); }
    if ((ev.key === "ArrowRight" || ev.key === "ArrowLeft") && !c.bleed && comp._kind !== "c") {
      hit(); const order = ["own", "eot", "encounter", ...(hasV(st) ? ["fading"] : []), "r1", "r2", "r3", "r4", "r5"], now = st.dur === "rounds" ? `r${Math.min(5, st.rounds)}` : st.dur;
      const nx = order[(order.indexOf(now) + (ev.key === "ArrowRight" ? 1 : order.length - 1)) % order.length];
      if (nx[0] === "r" && nx.length === 2) { st.dur = "rounds"; st.rounds = Number(nx[1]); } else st.dur = nx;
      render(comp); comp.focus({ preventScroll: true });
    }
  });
  for (const i of $$("img[data-img]")) i.src = IMG[i.dataset.img];
  for (const d of $$(".demo")) setup(d);
  const scr = $(".scene .scroll"); if (scr) scr.scrollLeft = 0;
  paint();
})();
