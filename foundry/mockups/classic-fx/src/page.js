/* The page: the controls, the stages, and the three still sheets (?sheet=frames | tally | callouts) that shoot.mjs photographs. */
const PAGE = { speed: 1, theme: "dark", size: 100 };
(async () => {
  const $ = (s, r = document) => r.querySelector(s), mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const q = new URLSearchParams(location.search), reduced = matchMedia("(prefers-reduced-motion: reduce)").matches || q.has("still");
  await Promise.all([HIT.ready, document.fonts.load('700 20px "Source Serif 4"'), document.fonts.load('900 20px "Source Serif 4"'), document.fonts.load('700 20px "Source Sans 3"')]);

  /* ------------------------------------------------ 1. the hit */
  const MODES = [
    ["modern", "Modern (today)", "A thin line that grows and fades, a ring that fades, a smooth jolt; the number shrinks in, rises and fades."],
    ["A", "A. Dominions", "4 coarse pictures of a burst, 55 ms each. The attacker holds one lunge pose for 110 ms."],
    ["B", "B. Painted strike", "7 pictures, 60 ms each: a glint, a tapered steel cut, sparks, the wound, chips."],
    ["C", "C. By damage type", "5 pictures, 60 ms each. The shape, the colors and the painted icon follow the damage type."]
  ];
  const DPR = 2, hitStages = [];
  let hitCase = "vigor", cType = "";
  function hitStage(mode) {
    const cv = mk("canvas"); cv.width = HIT.W * DPR; cv.height = HIT.H * DPR;
    const ctx = cv.getContext("2d"); ctx.scale(DPR, DPR);
    const st = { mode, cv, ctx, raf: 0, draw: t => HIT.renderHit(ctx, mode, hitCase, t, PAGE.size, { typeOverride: mode === "C" ? cType : "" }) };
    st.rest = () => { cancelAnimationFrame(st.raf); st.draw(reduced ? HIT.stillMs(mode) : -1); };
    st.play = () => new Promise(res => {
      cancelAnimationFrame(st.raf);
      if (reduced) { st.rest(); return res(); }
      const t0 = performance.now(), end = HIT.totalMs(hitCase) + 60;
      const step = now => { const t = (now - t0) * PAGE.speed; st.draw(t); if (t < end) st.raf = requestAnimationFrame(step); else { st.draw(-1); res(); } };
      st.raf = requestAnimationFrame(step);
    });
    return st;
  }
  const cutLine = mode => { const c = HIT.CASES[hitCase].texts.some(t => t.crit), dmg = HIT.CASES[hitCase].texts.some(t => t.kind === "damage"), plain = HIT.CASES[hitCase].texts.every(t => t.kind === "guard" || t.kind === "fx");
    return (dmg ? `Cut ${HIT.cutMs(mode, c)} ms. ` : "") + `Number ${plain ? HIT.PLAIN_MS : c ? 1250 : 980} ms.`; };
  function buildHit(row, cases) {
    for (const [key, cs] of Object.entries(HIT.CASES)) { const b = mk("button", key === hitCase ? "on" : "", cs.label); b.type = "button"; b.dataset.k = key; cases.append(b); }
    cases.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; hitCase = b.dataset.k; cases.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); refreshHit(); hitStages.forEach(s => s.play()); });
    for (const [mode, name, sub] of MODES) {
      const cell = mk("div", "cell"), st = hitStage(mode); hitStages.push(st);
      cell.append(mk("h3", "", name), mk("p", "sub", sub), st.cv);
      const foot = mk("div", "foot"), play = mk("button", "", "Play"); play.type = "button"; play.addEventListener("click", () => st.play());
      st.ms = mk("span", "ms"); foot.append(play, st.ms);
      if (mode === "C") { const g = mk("span", "grp"); g.id = "ctype"; g.innerHTML = `<button type="button" data-v="" class="on">Auto</button>` + Object.entries(HIT.TYPE_NAME).map(([k, n]) => `<button type="button" data-v="${k}" title="${n}" style="padding:7px 7px">${{ sl: "Slash", pi: "Pierce", bl: "Blunt", fi: "Fire", ps: "Psychic" }[k]}</button>`).join(""); foot.append(g);
        g.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; cType = b.dataset.v; g.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); st.play(); }); }
      cell.append(foot); row.append(cell);
    }
    refreshHit();
  }
  function refreshHit() {
    hitStages.forEach(s => { s.ms.textContent = cutLine(s.mode); s.rest(); });
    $("#hit-note").textContent = "Whole hit: 980 ms in every option (a Critical 1250 ms; a Guard or effect text 2000 ms, Foundry's own). The cut inside it: Modern 220 ms, A 220 ms, B 420 ms, C 300 ms. B and C run longer than Modern's cut because a held picture under 50 ms can't be seen; the number ends at the same moment.";
  }

  /* ------------------------------------------------ 2 and 3. the DOM stages */
  const vps = [];
  function vp(kind, classic, theme = PAGE.theme) {
    const stage = mk("div", "stage" + (classic ? " look-classic" : "")), v = mk("div", `vp theme-${theme}`);
    v.style.backgroundImage = `url("${ASSETS.mapStone}")`;
    if (kind === "trig") {
      v.innerHTML = `<img class="mk-tok" data-k="a" alt="" src="${ASSETS.tok.orc}" style="left:60px;top:44px"><img class="mk-tok" data-k="b" alt="" src="${ASSETS.tok.aveline}" style="left:150px;top:150px">
        <div class="twod12-trig-fx"><svg class="tf-tether-svg"></svg></div><div class="twod12-trig-feed"></div><div class="mk-hud">The HUD</div>`;
    }
    stage.append(v); const o = { kind, classic, v, stage }; vps.push(o); return o;
  }
  let speedLoop = 0;
  const keepSpeed = () => { cancelAnimationFrame(speedLoop); const tick = () => { for (const a of document.getAnimations()) if (a.playbackRate !== PAGE.speed) a.playbackRate = PAGE.speed; speedLoop = requestAnimationFrame(tick); }; tick(); };
  function buildPair(rowSel, casesSel, kind, MOD, first) {
    const row = $(rowSel), cases = $(casesSel), pair = []; let cur = first;
    const play = o => MOD.play(o.v, cur, { classic: o.classic, still: reduced });
    for (const [key, cs] of Object.entries(MOD.CASES)) { const b = mk("button", key === cur ? "on" : "", cs.label); b.type = "button"; b.dataset.k = key; cases.append(b); }
    cases.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; cur = b.dataset.k; cases.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); pair.forEach(play); });
    for (const classic of [false, true]) {
      const cell = mk("div", "cell"), o = vp(kind, classic); pair.push(o);
      const foot = mk("div", "foot"), b = mk("button", "", "Play"); b.type = "button"; b.addEventListener("click", () => play(o)); foot.append(b);
      cell.append(mk("h3", "", classic ? "Classic" : "Modern (today)"), o.stage, foot); row.append(cell);
    }
    if (reduced) pair.forEach(play);
    return () => Promise.all(pair.map(play));
  }

  /* ------------------------------------------------ the still sheets */
  const sheet = q.get("sheet");
  if (sheet) {
    document.body.classList.add("sheet", "still"); const root = $("#sheet");
    if (sheet === "frames") {
      root.append(mk("h1", "sh-title", "The hit, picture by picture (Vigor \u22127 on a 100 px token; the time under each is from the hit)"));
      const tile = (mode, key, t, label, opts) => { const d = mk("div", "sh-tile"), f = mk("canvas"), c = mk("canvas"); f.width = HIT.W * 2; f.height = HIT.H * 2; c.width = 520; c.height = 360; const x = f.getContext("2d"); x.scale(2, 2); HIT.renderHit(x, mode, key, t, 100, opts); c.getContext("2d").drawImage(f, 40, 70, 520, 360, 0, 0, 520, 360); d.append(c, document.createTextNode(label)); return d; };
      const rowOf = (name, sub, tiles) => { const r = mk("div", "sh-row"); r.append(mk("div", "sh-lab", `${name}<small>${sub}</small>`), ...tiles); root.append(r); };
      const held = (mode, key, opts, tail = [500, 760, 860, 930]) => { const o = HIT.OPTS[mode]; return [...Array.from({ length: o.n }, (_, i) => tile(mode, key, i * o.hold + o.hold / 2, `${i + 1}: ${i * o.hold} to ${(i + 1) * o.hold} ms`, opts)), ...tail.map(t => tile(mode, key, t, `${t} ms`, opts))]; };
      rowOf("Modern (today)", "It never holds: 6 moments of its 220 ms cut, then the number.", [10, 45, 90, 135, 180, 212, 500, 760, 860, 930].map(t => tile("modern", "vigor", t, `${t} ms`)));
      rowOf("A. Dominions", "4 pictures, 55 ms each (220 ms). The attacker's lunge is held for pictures 1 and 2.", held("A", "vigor"));
      rowOf("B. Painted strike", "7 pictures, 60 ms each (420 ms).", held("B", "vigor", {}, [760, 860, 930]));
      rowOf("C. Slash", "5 pictures, 60 ms each (300 ms).", held("C", "vigor", { typeOverride: "sl" }));
      for (const [k, n] of Object.entries(HIT.TYPE_NAME).slice(1)) rowOf("C. " + n, k === "ps" ? "Resolve damage." : "", held("C", k === "ps" ? "resolve" : "vigor", { typeOverride: k }, []));
      rowOf("Critical, A", "70 ms a picture (280 ms), gold, larger; the number 1250 ms.", [35, 105, 175, 245, 600, 1000, 1180].map((t, i) => tile("A", "crit", t, i < 4 ? `${i + 1}: ${i * 70} to ${(i + 1) * 70} ms` : `${t} ms`)));
      rowOf("Critical, B", "70 ms a picture (490 ms).", [35, 105, 175, 245, 315, 385, 455, 1000].map((t, i) => tile("B", "crit", t, i < 7 ? `${i + 1}: ${i * 70} to ${(i + 1) * 70} ms` : `${t} ms`)));
      rowOf("Both pools, B", "The second number and cut start 90 ms later, 26 px higher.", [30, 100, 160, 220, 300, 400, 480, 700, 900, 1010].map(t => tile("B", "both", t, `${t} ms`)));
      rowOf("The other numbers", "Classic, at rest: heal, Guard, a Minion's tick, an effect.", [["heal", 300], ["guardUp", 300], ["guardDn", 300], ["tick", 300], ["prone", 300], ["prone", 1100], ["prone", 1600], ["prone", 1850]].map(([k, t]) => tile("B", k, t, `${HIT.CASES[k].label}, ${t} ms`)));
      rowOf("The same, Modern", "Guard and effects are Foundry's scrolling text.", [["heal", 300], ["guardUp", 600], ["guardDn", 600], ["tick", 300], ["prone", 600], ["prone", 1100], ["prone", 1600], ["prone", 1850]].map(([k, t]) => tile("modern", k, t, `${HIT.CASES[k].label}, ${t} ms`)));
    } else {
      const MOD = sheet === "tally" ? TALLY : TRIG, kind = sheet === "tally" ? "tally" : "trig";
      root.append(mk("h1", "sh-title", sheet === "tally" ? "The roll tally: Modern beside Classic, dark and light" : "The trigger callout: Modern beside Classic, dark and light"));
      const grid = mk("div", "sh-grid"); root.append(grid);
      const rows = sheet === "tally"
        ? [["t2", "Tier 2: the dice landed", "dice"], ["t1", "Tier 1: the total", ""], ["t2", "Tier 2: the total", ""], ["t3", "Tier 3: the total", ""], ["crit", "Critical", ""], ["boom", "Exploding 12: 12 reads 11, the next die is added", "dice"], ["fav", "Favored: the lowest die is cut", "lock"], ["doom", "Doomed: the highest die is cut", "lock"], ["dmg", "Damage: two types", ""]]
        : [["boon", "Boon", ""], ["bane", "Bane", ""], ["rx", "Reaction", ""], ["gold", "Passive (gold)", ""], ["three", "Three stacked above the HUD", ""]];
      const jobs = [];
      for (const [key, cap, stop] of rows) for (const [theme, classic] of [["dark", false], ["dark", true], ["light", false], ["light", true]]) {
        const cell = mk("div"), o = vp(kind, classic, theme); if (stop) o.v.dataset.stopAt = stop;
        cell.append(mk("p", "cap", `${cap} \u00b7 ${classic ? "Classic" : "Modern"}, ${theme}`), o.stage); grid.append(cell);
        jobs.push(MOD.play(o.v, key, { classic, still: true }));
      }
      await Promise.all(jobs);
    }
    await new Promise(r => setTimeout(r, 150)); document.body.dataset.ready = "1"; return;
  }

  /* ------------------------------------------------ the live page */
  buildHit($("#hit-row"), $("#hit-cases"));
  const playTally = buildPair("#tally-row", "#tally-cases", "tally", TALLY, "t2");
  const playTrig = buildPair("#trig-row", "#trig-cases", "trig", TRIG, "rx");
  keepSpeed();
  const group = (id, fn) => $(id).addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; $(id).querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); fn(b.dataset.v); });
  group("#speed", v => { PAGE.speed = Number(v); });
  group("#theme", v => { PAGE.theme = v; vps.forEach(o => { o.v.classList.toggle("theme-dark", v === "dark"); o.v.classList.toggle("theme-light", v === "light"); }); });
  group("#size", v => { PAGE.size = Number(v); hitStages.forEach(s => s.rest()); });
  $("#play-all").addEventListener("click", () => { hitStages.forEach(s => s.play()); playTally(); playTrig(); });
  window.MOCK = { hitStages, playTally, playTrig };
  document.body.dataset.ready = "1";
})();
