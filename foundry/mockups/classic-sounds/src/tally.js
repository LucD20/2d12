/* The roll tally: the elements, classes and waits of module/rollanim.mjs (playRollAnim, playDamageAnim); the system's CSS is inline, with the Classic look's.
   Each place where Foundry calls playRollCue calls cue() here, with the same name. "result" is new: the moment the total takes its Tier. */
const TALLY = (() => {
  const chainSum = faces => faces.reduce((a, f, i) => a + (f === 12 && i < faces.length - 1 ? 11 : f), 0);
  const M = "\u2212";
  const body = { val: 3, label: "Body", kind: "mod" }, flank = { val: 1, label: "Flanking", kind: "boon" };
  const CASES = {
    t1: { label: "Tier 1", anim: { dc: 15, dice: [{ faces: [3] }, { faces: [5] }], mods: [body, flank], total: 12, tier: 1 } },
    t2: { label: "Tier 2", anim: { dc: 15, dice: [{ faces: [7] }, { faces: [6] }], mods: [body, flank], total: 17, tier: 2 } },
    t3: { label: "Tier 3", anim: { dc: 15, dice: [{ faces: [10] }, { faces: [9] }], mods: [body, flank], total: 23, tier: 3 } },
    crit: { label: "Critical", anim: { dc: 15, dice: [{ faces: [8] }, { faces: [8] }], mods: [body, flank], total: 20, tier: 3, crit: true } },
    boom: { label: "Exploding 12", anim: { dc: 15, dice: [{ faces: [12, 8] }, { faces: [6] }], mods: [body], total: 28, tier: 3 } },
    bane: { label: "Bane roll", anim: { dc: 15, dice: [{ faces: [6] }, { faces: [4] }], mods: [body, { val: -1, label: "Prone", kind: "bane" }, { val: -1, label: "Dazed", kind: "bane" }], total: 11, tier: 1 } },
    dmg: { label: "Damage", dmg: { title: "Damage", components: [
      { pool: "V", subName: "Slash", color: "#c3c9d1", dice: [{ faces: [5] }, { faces: [3] }], flat: 3, total: 11 },
      { pool: "V", subName: "Fire", color: "#ef6a3a", dice: [{ faces: [4] }], flat: 0, total: 4 }] } }
  };
  const el = (cls, text) => { const e = document.createElement(cls.startsWith("span:") ? "span" : "div"); e.className = cls.replace(/^span:/, ""); if (text != null) e.textContent = text; return e; };
  let current = null;

  function clear(vp) { vp.querySelector(".twod12-rollanim-layer")?.remove(); vp.querySelectorAll(".mk-die").forEach(d => d.remove()); }
  function cancel(vp) { if (current) current.cancelled = true; current = null; clear(vp); }
  function setup(vp) {
    cancel(vp);
    const layer = el("twod12-rollanim-layer"); vp.appendChild(layer);
    const run = { cancelled: false }; current = run;
    return { layer, run };
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  /** The dice at rest on the map (Dice So Nice's, in Foundry): where the numbers lift from. */
  function dice(vp, faces) {
    const n = faces.length, gap = Math.min(62, (vp.clientWidth - 60) / n);
    const pts = faces.map((f, i) => ({ x: vp.clientWidth / 2 + (i - (n - 1) / 2) * gap, y: 74 + (i % 2) * 14 }));
    pts.forEach((p, i) => { const d = el("mk-die", faces[i]); d.style.left = p.x + "px"; d.style.top = p.y + "px"; d.style.transform = `translate(-50%,-50%) rotate(${[-9, 7, -4, 11][i % 4]}deg)`; vp.appendChild(d); });
    return pts;
  }
  function glowRing(layer, pt, boom) { const r = el(`ra-glow-ring${boom ? " explode" : ""}`); r.style.left = pt.x + "px"; r.style.top = pt.y + "px"; layer.appendChild(r); setTimeout(() => r.remove(), 420); }
  function fly(vp, layer, from, toEl, text, run, toRight = false) {
    const v = vp.getBoundingClientRect(), r = toEl.getBoundingClientRect();
    const to = toRight ? { x: r.right - v.left + 18 + 15, y: r.top - v.top + r.height / 2 } : { x: r.left - v.left + r.width / 2, y: r.top - v.top + r.height / 2 };
    const n = el("ra-flying-num", text); n.style.left = from.x + "px"; n.style.top = from.y + "px"; n.style.transform = "translate(-50%, -50%)"; layer.appendChild(n);
    const dx = to.x - from.x, dy = to.y - from.y, dur = 240, start = performance.now();
    return new Promise(res => {
      const frame = now => {
        if (run.cancelled) { n.remove(); return res(); }
        const now01 = Math.min(1, (now - start) / dur), p = Math.floor(now01 * 4) / 4, arc = Math.sin(p * Math.PI) * -20;     // Classic: 4 held places
        n.style.transform = `translate(calc(-50% + ${Math.round(dx * p)}px), calc(-50% + ${Math.round(dy * p + arc)}px))`;
        if (now01 < 1) requestAnimationFrame(frame); else { n.remove(); res(); }
      };
      requestAnimationFrame(frame);
    });
  }

  async function playCheck(vp, anim, cue, hold = 1250) {
    const { layer, run } = setup(vp);
    const anchor = el("ra-anchor"); anchor.style.bottom = "26px";
    const boonFeed = el("ra-boon-feed"); anchor.appendChild(boonFeed);
    const shell = el("ra-shell"), exprRow = el("ra-expr"); shell.appendChild(exprRow);
    const dcPill = el("ra-dc"); dcPill.innerHTML = `<span>DC</span><b>${anim.dc}</b>`; shell.appendChild(dcPill);
    anchor.appendChild(shell); layer.appendChild(anchor);
    const pulse = crit => { shell.classList.remove("pop", "crit-pop"); void shell.offsetWidth; shell.classList.add(crit ? "crit-pop" : "pop"); };
    const plusEl = el("span:ra-plus", "+"); plusEl.style.display = "none";
    const slots = [el("span:ra-slot"), el("span:ra-slot")];
    exprRow.appendChild(slots[0]); exprRow.appendChild(plusEl); exprRow.appendChild(slots[1]);
    const pts = dice(vp, anim.dice.map(d => d.faces[0]));
    let landed = 0;
    await Promise.all(anim.dice.map((die, idx) => (async () => {
      const slotEl = slots[idx], faces = die.faces;
      await sleep(140 + idx * 170); if (run.cancelled) return;
      const boom = faces.length > 1;
      glowRing(layer, pts[idx], boom); cue("detach");
      await sleep(110); if (run.cancelled) return;
      await fly(vp, layer, pts[idx], slotEl, faces[0], run); if (run.cancelled) return;
      landed++; if (idx === 1 || landed >= 2) plusEl.style.display = "inline";
      const chip = el("span:ra-num", faces[0]); slotEl.appendChild(chip); pulse(false);
      if (boom) {
        await sleep(170); if (run.cancelled) return;
        chip.classList.add("chain", "flip-11"); chip.textContent = "11"; cue("explode");
        for (let k = 1; k < faces.length; k++) {
          await sleep(220); if (run.cancelled) return;
          const pt = { x: pts[idx].x + 8, y: pts[idx].y + 52 };
          const d = el("mk-die", faces[k]); d.style.left = pt.x + "px"; d.style.top = pt.y + "px"; d.style.transform = "translate(-50%,-50%) rotate(14deg)"; vp.appendChild(d);
          glowRing(layer, pt, false); cue(k < faces.length - 1 ? "explode" : "detach");
          await sleep(90); if (run.cancelled) return;
          await fly(vp, layer, pt, slotEl, faces[k], run, true); if (run.cancelled) return;
          slotEl.appendChild(el("span:ra-plus small", "+")); slotEl.appendChild(el("span:ra-num chain", faces[k])); pulse(false);
        }
      }
    })()));
    if (run.cancelled) return;
    plusEl.style.display = "inline";
    await sleep(190); if (run.cancelled) return;
    let running = anim.dice.reduce((a, d) => a + chainSum(d.faces), 0);
    exprRow.innerHTML = "";
    const total = el("span:ra-num total", running);
    const dc = () => dcPill.classList.toggle("beaten", running >= anim.dc);
    dc(); exprRow.appendChild(total); cue("merge"); pulse(false);
    let boonStep = 0;
    for (const m of anim.mods ?? []) {
      await sleep(230); if (run.cancelled) return;
      const toast = el(`ra-boon ${m.kind || "mod"}`, `${m.val >= 0 ? "+" : M}${Math.abs(m.val)}  ${m.label}`);
      boonFeed.appendChild(toast); setTimeout(() => toast.remove(), 1000);
      cue(m.val < 0 ? "bane" : "boon", { step: m.val >= 0 ? boonStep++ : 0 });
      running += m.val; total.textContent = running; dc(); pulse(false);
    }
    await sleep(160); if (run.cancelled) return;
    total.textContent = anim.total; total.classList.add(anim.crit ? "tier-crit" : `tier-${anim.tier}`);
    dcPill.classList.toggle("beaten", anim.total >= anim.dc);
    cue("result", { tier: anim.tier, crit: !!anim.crit }); pulse(!!anim.crit);
    await sleep(hold); if (run.cancelled) return;     // Foundry: 1250 ms. The page asks for longer on a Critical, so the bar stays until the sound ends.
    anchor.classList.add("fade-out");
    await sleep(260); if (run.cancelled) return;
    clear(vp);
  }

  async function playDamage(vp, dmg, cue) {
    const { layer, run } = setup(vp);
    const anchor = el("ra-anchor"); anchor.style.bottom = "26px";
    anchor.appendChild(el("ra-state-tag dmg", dmg.title));
    const modFeed = el("ra-mod-feed"); anchor.appendChild(modFeed);
    const row = el("ra-dmg-row");
    const tiles = dmg.components.map(c => {
      const tile = el("ra-dmg-tile"); tile.style.setProperty("--dc", c.color);
      const head = el("ra-dmg-head"); head.innerHTML = `<span>${c.subName}</span>`;
      const num = el("ra-dmg-num", "0");
      tile.appendChild(head); tile.appendChild(num); row.appendChild(tile);
      return { ...c, tile, num, running: 0 };
    });
    anchor.appendChild(row); layer.appendChild(anchor);
    const pts = dice(vp, tiles.flatMap(t => t.dice.map(d => d.faces[0])));
    const pulse = t => { t.tile.classList.remove("pop", "boom"); t.num.classList.remove("slam"); void t.tile.offsetWidth; t.tile.classList.add("pop"); t.num.classList.add("slam"); };
    let order = 0; const tasks = [];
    for (const t of tiles) for (const d of t.dice) {
      const my = order++;
      tasks.push((async () => {
        await sleep(110 + my * 95); if (run.cancelled) return;
        glowRing(layer, pts[my], false);
        await sleep(70); if (run.cancelled) return;
        await fly(vp, layer, pts[my], t.num, d.faces[0], run); if (run.cancelled) return;
        t.running += d.faces[0]; t.num.textContent = t.running; cue("dmgTick", { step: my, pool: "body" }); pulse(t);
      })());
    }
    await Promise.all(tasks); if (run.cancelled) return;
    for (const t of tiles) {
      if (!t.flat || !t.dice.length) continue;
      await sleep(140); if (run.cancelled) return;
      const toast = el("ra-mod-toast", `${t.flat > 0 ? "+" : M}${Math.abs(t.flat)} ${t.subName}`); modFeed.appendChild(toast); setTimeout(() => toast.remove(), 800);
      cue("dmgTick", { step: 0, pool: "body" });
      t.num.textContent = t.total; pulse(t);
    }
    for (const t of tiles) t.num.textContent = t.total;
    cue("dmgTotal");
    await sleep(1100); if (run.cancelled) return;
    anchor.classList.add("fade-out");
    await sleep(240); if (run.cancelled) return;
    clear(vp);
  }
  const play = (vp, key, cue, hold) => (CASES[key].dmg ? playDamage(vp, CASES[key].dmg, cue) : playCheck(vp, CASES[key].anim, cue, hold));
  return { CASES, play, cancel };
})();
