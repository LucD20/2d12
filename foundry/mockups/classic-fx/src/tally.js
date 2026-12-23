/* 2. The roll tally. The same elements, classes and waits as rollanim.mjs playRollAnim / playDamageAnim; the real CSS is inline.
   What the look changes in the script: one line (a flying number moves in 4 held places in Classic). The rest is paint and keyframes. */
const TALLY = (() => {
  const chainSum = faces => faces.reduce((a, f, i) => a + (f === 12 && i < faces.length - 1 ? 11 : f), 0);
  const M = "\u2212";
  const mods = [{ val: 3, label: "Body", kind: "mod" }, { val: 1, label: "Flanking", kind: "boon" }, { val: -1, label: "Prone", kind: "bane" }];
  const CASES = {
    t1: { label: "Tier 1", anim: { dc: 15, state: "", dice: [{ faces: [3] }, { faces: [5] }], mods, total: 11, tier: 1 } },
    t2: { label: "Tier 2", anim: { dc: 15, state: "", dice: [{ faces: [7] }, { faces: [6] }], mods, total: 16, tier: 2 } },
    t3: { label: "Tier 3", anim: { dc: 15, state: "", dice: [{ faces: [10] }, { faces: [9] }], mods, total: 22, tier: 3 } },
    boom: { label: "Exploding 12", anim: { dc: 15, state: "", dice: [{ faces: [12, 8] }, { faces: [6] }], mods: [mods[0]], total: 28, tier: 3 } },
    crit: { label: "Critical", anim: { dc: 15, state: "", dice: [{ faces: [8] }, { faces: [8] }], mods: [mods[0]], total: 19, tier: 3, crit: true } },
    fav: { label: "Favored", anim: { dc: 15, state: "favored", dice: [{ faces: [9] }, { faces: [2], kept: false }, { faces: [7] }], mods: [mods[0]], total: 19, tier: 2 } },
    doom: { label: "Doomed", anim: { dc: 15, state: "doomed", dice: [{ faces: [4] }, { faces: [11], kept: false }, { faces: [6] }], mods: [mods[0]], total: 13, tier: 1 } },
    dmg: { label: "Damage", dmg: { title: "Damage", components: [
      { pool: "V", sub: "Sl", subName: "Slash", color: "#c3c9d1", dice: [{ faces: [5] }, { faces: [3] }], flat: 3, total: 11 },
      { pool: "V", sub: "Fi", subName: "Fire", color: "#ef6a3a", dice: [{ faces: [4] }], flat: 0, total: 4 }] } }
  };
  const el = (cls, text) => { const e = document.createElement(cls.startsWith("span:") ? "span" : "div"); e.className = cls.replace(/^span:/, ""); if (text != null) e.textContent = text; return e; };
  const tierClass = a => (a.crit ? "tier-crit" : a.tier ? `tier-${a.tier}` : "");
  const runs = new WeakMap();

  function setup(vp) {
    runs.get(vp)?.cancel?.();
    vp.querySelector(".twod12-rollanim-layer")?.remove(); vp.querySelectorAll(".mk-die").forEach(d => d.remove());
    const layer = el("twod12-rollanim-layer"); vp.appendChild(layer);
    const run = { cancelled: false, cancel() { run.cancelled = true; } }; runs.set(vp, run);
    return { layer, run };
  }
  const sleep = (ms, run) => new Promise(r => setTimeout(r, run.still ? 0 : ms / PAGE.speed));
  /** The dice at rest on the map (Dice So Nice's, in Foundry): where the numbers lift from. */
  function dice(vp, faces) {
    const n = faces.length, pts = faces.map((f, i) => ({ x: vp.clientWidth / 2 + (i - (n - 1) / 2) * 62, y: 74 + (i % 2) * 14 }));
    pts.forEach((p, i) => { const d = el("mk-die", faces[i]); d.style.left = p.x + "px"; d.style.top = p.y + "px"; d.style.transform = `translate(-50%,-50%) rotate(${[-9, 7, -4, 11][i % 4]}deg)`; vp.appendChild(d); });
    return pts;
  }
  function glowRing(layer, pt, boom) { const r = el(`ra-glow-ring${boom ? " explode" : ""}`); r.style.left = pt.x + "px"; r.style.top = pt.y + "px"; layer.appendChild(r); setTimeout(() => r.remove(), 420 / PAGE.speed); }
  function fly(vp, layer, from, toEl, text, run, classic, toRight = false) {
    if (run.still) return Promise.resolve();
    const v = vp.getBoundingClientRect(), r = toEl.getBoundingClientRect();
    const to = toRight ? { x: r.right - v.left + 18 + 15, y: r.top - v.top + r.height / 2 } : { x: r.left - v.left + r.width / 2, y: r.top - v.top + r.height / 2 };
    const n = el("ra-flying-num", text); n.style.left = from.x + "px"; n.style.top = from.y + "px"; n.style.transform = "translate(-50%, -50%) scale(1.15)"; layer.appendChild(n);
    const dx = to.x - from.x, dy = to.y - from.y, dur = 240 / PAGE.speed, start = performance.now();
    return new Promise(res => {
      const frame = now => {
        if (run.cancelled) { n.remove(); return res(); }
        const p0 = Math.min(1, (now - start) / dur), p = classic ? Math.floor(p0 * 4) / 4 : p0;   // Classic: 4 held places, 60 ms each
        const ease = classic ? p : 1 - Math.pow(1 - p, 3), arc = Math.sin(p * Math.PI) * -20;
        n.style.transform = `translate(calc(-50% + ${Math.round(dx * ease)}px), calc(-50% + ${Math.round(dy * ease + arc)}px)) scale(${classic ? 1 : 1.15 - 0.15 * p})`;
        if (p0 < 1) requestAnimationFrame(frame); else { n.remove(); res(); }
      };
      requestAnimationFrame(frame);
    });
  }

  async function playCheck(vp, anim, { classic = false, still = false } = {}) {
    const { layer, run } = setup(vp); run.still = still;
    const anchor = el("ra-anchor"); anchor.style.bottom = "26px";
    if (anim.state) anchor.appendChild(el(`ra-state-tag ${anim.state}`, anim.state === "favored" ? "Favored: keep the 2 highest" : "Doomed: keep the 2 lowest"));
    const boonFeed = el("ra-boon-feed"); anchor.appendChild(boonFeed);
    const shell = el("ra-shell"), exprRow = el("ra-expr"); shell.appendChild(exprRow);
    let dcPill = null;
    if (anim.dc != null) { dcPill = el("ra-dc"); dcPill.innerHTML = `<span>DC</span><b>${anim.dc}</b>`; shell.appendChild(dcPill); }
    anchor.appendChild(shell); layer.appendChild(anchor);
    const pulse = crit => { shell.classList.remove("pop", "crit-pop"); void shell.offsetWidth; shell.classList.add(crit ? "crit-pop" : "pop"); };
    const isThree = anim.dice.length >= 3, names = isThree ? ["left", "mid", "right"] : ["left", "right"];
    const plusEl = el("span:ra-plus", "+"); plusEl.style.display = "none";
    const slots = { left: el("span:ra-slot"), mid: el("span:ra-slot"), right: el("span:ra-slot") };
    exprRow.appendChild(slots.left); if (isThree) exprRow.appendChild(slots.mid); exprRow.appendChild(plusEl); exprRow.appendChild(slots.right);
    const pts = dice(vp, anim.dice.map(d => d.faces[0]));
    const chipOf = new Map(); let landed = 0;
    await Promise.all(anim.dice.map((die, idx) => (async () => {
      const key = names[idx] ?? "right", slotEl = slots[key], faces = die.faces;
      await sleep(140 + idx * 170, run); if (run.cancelled) return;
      const boom = faces.length > 1;
      if (!still) glowRing(layer, pts[idx], boom);
      await sleep(110, run); if (run.cancelled) return;
      await fly(vp, layer, pts[idx], slotEl, faces[0], run, classic); if (run.cancelled) return;
      landed++; if (!isThree && (key === "right" || landed >= 2)) plusEl.style.display = "inline";
      const chip = el("span:ra-num", faces[0]); slotEl.appendChild(chip); chipOf.set(idx, chip); pulse(false);
      if (boom) {
        await sleep(170, run); if (run.cancelled) return;
        chip.classList.add("chain", "flip-11"); chip.textContent = "11";
        for (let k = 1; k < faces.length; k++) {
          await sleep(220, run); if (run.cancelled) return;
          const pt = { x: pts[idx].x + 8, y: pts[idx].y + 52 };
          if (!still) { const d = el("mk-die", faces[k]); d.style.left = pt.x + "px"; d.style.top = pt.y + "px"; d.style.transform = "translate(-50%,-50%) rotate(14deg)"; vp.appendChild(d); glowRing(layer, pt, false); }
          await sleep(90, run); if (run.cancelled) return;
          await fly(vp, layer, pt, slotEl, faces[k], run, classic, true); if (run.cancelled) return;
          slotEl.appendChild(el("span:ra-plus small", "+")); slotEl.appendChild(el("span:ra-num chain", faces[k])); pulse(false);
        }
      }
    })()));
    if (run.cancelled) return;
    if (opts_stopAt(vp) === "dice") return;
    const dropped = anim.dice.findIndex(d => d.kept === false);
    if (dropped >= 0) {
      const sweep = el(`ra-scan ${anim.state}`); shell.appendChild(sweep);
      await sleep(200, run); if (run.cancelled) return; sweep.remove();
      anim.dice.forEach((d, idx) => { const chip = chipOf.get(idx); if (!chip) return; if (d.kept === false) chip.classList.add("rejected"); else chip.classList.add("locked-keep", anim.state); });
      pulse(false);
      if (opts_stopAt(vp) === "lock") return;
      await sleep(420, run); if (run.cancelled) return;
      slots.mid.remove(); plusEl.style.display = "inline";
      await sleep(140, run); if (run.cancelled) return;
    } else plusEl.style.display = "inline";
    await sleep(190, run); if (run.cancelled) return;
    let running = anim.dice.filter(d => d.kept !== false).reduce((a, d) => a + chainSum(d.faces), 0);
    exprRow.innerHTML = "";
    const total = el("span:ra-num total", running);
    const dc = () => { if (dcPill) dcPill.classList.toggle("beaten", running >= anim.dc); };
    dc(); exprRow.appendChild(total); pulse(false);
    for (const m of anim.mods ?? []) {
      await sleep(230, run); if (run.cancelled) return;
      const toast = el(`ra-boon ${m.kind || "mod"}`, `${m.val >= 0 ? "+" : M}${Math.abs(m.val)}  ${m.label}`);
      boonFeed.appendChild(toast); if (!still) setTimeout(() => toast.remove(), 1000 / PAGE.speed);
      running += m.val; total.textContent = running; dc(); pulse(false);
    }
    await sleep(160, run); if (run.cancelled) return;
    total.textContent = anim.total; const tc = tierClass(anim); if (tc) total.classList.add(tc);
    if (dcPill) dcPill.classList.toggle("beaten", anim.total >= anim.dc);
    pulse(!!anim.crit);
    if (still) return;
    await sleep(1250, run); if (run.cancelled) return;
    anchor.classList.add("fade-out");
    await sleep(260, run); if (run.cancelled) return;
    layer.innerHTML = ""; vp.querySelectorAll(".mk-die").forEach(d => d.remove());
  }
  const opts_stopAt = vp => vp.dataset.stopAt || "";

  async function playDamage(vp, dmg, { classic = false, still = false } = {}) {
    const { layer, run } = setup(vp); run.still = still;
    const anchor = el("ra-anchor"); anchor.style.bottom = "26px";
    anchor.appendChild(el("ra-state-tag dmg", dmg.title));
    const modFeed = el("ra-mod-feed"); anchor.appendChild(modFeed);
    const row = el("ra-dmg-row");
    const tiles = dmg.components.map(c => {
      const tile = el("ra-dmg-tile"); tile.style.setProperty("--dc", c.color);
      const head = el("ra-dmg-head"); head.innerHTML = `<i class="dti dti-${c.pool === "R" ? "r" : "v"}" aria-hidden="true"></i><span>${c.subName}</span>`;
      const num = el("ra-dmg-num", c.dice.length ? "0" : c.total);
      tile.appendChild(head); tile.appendChild(num); row.appendChild(tile);
      return { ...c, tile, num, running: 0 };
    });
    anchor.appendChild(row); layer.appendChild(anchor);
    const all = tiles.flatMap(t => t.dice.map(d => d.faces[0])), pts = dice(vp, all);
    const pulse = (t, boom) => { t.tile.classList.remove("pop", "boom"); t.num.classList.remove("slam"); void t.tile.offsetWidth; t.tile.classList.add(boom ? "boom" : "pop"); t.num.classList.add("slam"); };
    let order = 0; const tasks = [];
    for (const t of tiles) for (const d of t.dice) {
      const my = order++;
      tasks.push((async () => {
        await sleep(110 + my * 95, run); if (run.cancelled) return;
        if (!still) glowRing(layer, pts[my], false);
        await sleep(70, run); if (run.cancelled) return;
        await fly(vp, layer, pts[my], t.num, d.faces[0], run, classic); if (run.cancelled) return;
        t.running += d.faces[0]; t.num.textContent = t.running; pulse(t, false);
      })());
    }
    await Promise.all(tasks); if (run.cancelled) return;
    for (const t of tiles) {
      if (!t.flat || !t.dice.length) continue;
      await sleep(140, run); if (run.cancelled) return;
      const toast = el("ra-mod-toast", `${t.flat > 0 ? "+" : M}${Math.abs(t.flat)} ${t.subName}`); modFeed.appendChild(toast); if (!still) setTimeout(() => toast.remove(), 800 / PAGE.speed);
      t.num.textContent = t.total; pulse(t, false);
    }
    for (const t of tiles) t.num.textContent = t.total;
    if (still) return;
    await sleep(1100, run); if (run.cancelled) return;
    anchor.classList.add("fade-out");
    await sleep(240, run); if (run.cancelled) return;
    layer.innerHTML = ""; vp.querySelectorAll(".mk-die").forEach(d => d.remove());
  }
  const play = (vp, key, o) => (CASES[key].dmg ? playDamage(vp, CASES[key].dmg, o) : playCheck(vp, CASES[key].anim, o));
  return { CASES, play };
})();
