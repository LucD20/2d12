// Compares every HUD element's box between today and Classic (run by build.mjs; prints what moved or changed size).
export async function sizes(pg) {
  return pg.evaluate(() => [...document.querySelectorAll(".twod12-hud, .twod12-hud *")].filter(e => !["I", "U", "EM", "B", "SMALL"].includes(e.tagName) || e.closest(".hm")).map((e, i) => { const r = e.getBoundingClientRect(); return { k: `${i}:${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join(".")}`, t: (e.textContent || "").trim().slice(0, 18), r: [r.x, r.y, r.width, r.height].map(n => Math.round(n * 10) / 10), cut: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" && e.children.length === 0 }; }));
}
export function diff(a, b) {
  const out = [];
  for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; if (!y || x.k !== y.k) { out.push(`structure differs at ${x.k}`); break; } if (x.r.some((n, j) => Math.abs(n - y.r[j]) > 0.6)) out.push(`${x.k} "${x.t}" ${x.r.join(",")} -> ${y.r.join(",")}`); }
  return { moved: out, cut: b.filter(e => e.cut).map(e => `${e.k} "${e.t}"`), cutToday: a.filter(e => e.cut).map(e => `${e.k} "${e.t}"`) };
}
