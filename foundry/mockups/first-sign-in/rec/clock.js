// The recording's clock: from __clock.start() on, time only moves when the recorder says so (__clock.step(ms)), so every frame is exact however long
// a screenshot takes. Timers, requestAnimationFrame, performance.now, Date.now and the CSS animations all follow it.
(() => {
  const R = { st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), si: window.setInterval.bind(window), ci: window.clearInterval.bind(window), raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window), pn: performance.now.bind(performance), dn: Date.now.bind(Date) };
  let on = false, now = 0, p0 = 0, d0 = 0, id = 1e6, timers = new Map(), rafs = new Map(), seen = new WeakMap();
  // the same "random" numbers in every take
  let seed = 7; const rnd = Math.random; Math.random = () => { if (!on) return rnd(); seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  performance.now = () => (on ? p0 + now : R.pn()); Date.now = () => (on ? d0 + now : R.dn());
  window.setTimeout = (f, ms = 0, ...a) => { if (!on) return R.st(f, ms, ...a); const k = ++id; timers.set(k, { at: now + Math.max(0, ms || 0), f: () => f(...a) }); return k; };
  window.setInterval = (f, ms = 0, ...a) => { if (!on) return R.si(f, ms, ...a); const k = ++id; timers.set(k, { at: now + Math.max(4, ms), f: () => f(...a), every: Math.max(4, ms) }); return k; };
  window.clearTimeout = window.clearInterval = k => { if (timers.delete(k)) return; R.ct(k); R.ci(k); };
  window.requestAnimationFrame = f => { if (!on) return R.raf(f); const k = ++id; rafs.set(k, f); return k; };
  window.cancelAnimationFrame = k => { if (!rafs.delete(k)) R.caf(k); };
  const breathe = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  const settle = async () => { for (let i = 0; i < 3; i++) await breathe(); };
  function css(final = false) {
    for (const a of document.getAnimations()) {
      let s = seen.get(a);
      if (s === undefined) { seen.set(a, s = now); try { a.pause(); } catch (e) { continue; } }
      const end = a.effect?.getComputedTiming?.().endTime ?? Infinity, t = now - s;
      try { if (t >= end) a.finish(); else a.currentTime = t; } catch (e) { /* infinite */ }
    }
  }
  window.__clock = {
    real: R, get now() { return now; }, get on() { return on; },
    start() { p0 = R.pn(); d0 = R.dn(); now = 0; on = true; },
    async step(ms) {
      const to = now + ms;
      for (let guard = 0; guard < 500; guard++) {
        let k = null, best = null;
        for (const [i, t] of timers) if (t.at <= to && (!best || t.at < best.at)) { best = t; k = i; }
        if (!best) break;
        now = Math.max(now, best.at);
        if (best.every) best.at += best.every; else timers.delete(k);
        try { best.f(); } catch (e) { console.error(e); }
        await settle();
      }
      now = to;
      const list = [...rafs.values()]; rafs = new Map();
      for (const f of list) try { f(performance.now()); } catch (e) { console.error(e); }
      await settle(); css();
    }
  };
})();
