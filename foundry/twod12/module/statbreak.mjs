// v0.0.724 (Lucas approved Option A of foundry/mockups/stat-breakdown/index.html):
// Single source of truth for modified stat colors (muted green above base, muted red below base)
// and click-to-see Editorial Ledger breakdown popovers on both the Character Sheet and Token HUD.
import { defenseBonus, steadinessOf } from "./defense.mjs";
import { speedModParts, applySpeedMods } from "./speedmods.mjs";
import { esc } from "./util.mjs";

const NONE = new Set();
const cmp = (now, ref) => (now > ref ? "up" : now < ref ? "dn" : "");
const fmtVal = (v, isBase, set) => {
  if (set !== undefined) return `= ${set}`;
  if (isBase) return String(v);
  return v >= 0 ? `+${v}` : `\u2212${Math.abs(v)}`;
};

/** Pure: compute { ad, wd, speed, steady } breakdowns for `actor`. */
export function statBreakdowns(actor) {
  const s = actor?.system ?? {};

  // Armor Defense
  const adBase = Number(s.armorDC ?? 11) || 0;
  const adB = defenseBonus(actor, "armor", NONE);
  const adNow = adBase + adB.total;
  const adRef = adBase + defenseBonus(actor, "armor", NONE, { baseOnly: true }).total;
  const adRows = [{ label: "Base", val: adBase, kind: "base" }];
  for (const p of adB.parts) adRows.push({ label: p.name, val: p.bonus, kind: p.bonus >= 0 ? "up" : "dn" });

  // Ward Defense
  const wdBase = Number(s.wardDC ?? 11) || 0;
  const wdB = defenseBonus(actor, "ward", NONE);
  const wdNow = wdBase + wdB.total;
  const wdRef = wdBase + defenseBonus(actor, "ward", NONE, { baseOnly: true }).total;
  const wdRows = [{ label: "Base", val: wdBase, kind: "base" }];
  for (const p of wdB.parts) wdRows.push({ label: p.name, val: p.bonus, kind: p.bonus >= 0 ? "up" : "dn" });

  // Speed
  const spBase = Number(s.speed ?? 0) || 0;
  const spNow = Number(s.moveSpeed ?? s.speed ?? 0) || 0;
  const spRef = applySpeedMods(actor, spBase, { baseOnly: true });   // v0.0.948: with its items and always-on Features (Bulky), as the Defenses' reference
  const spRows = [{ label: "Base", val: spBase, kind: "base" }];
  for (const p of speedModParts(actor, spBase, { minus: Number(s.exhaustedNow ?? s.exhausted) || 0 })) {
    if (p.set !== undefined) spRows.push({ label: p.name, val: p.set, set: p.set, kind: p.set >= spBase ? "up" : "dn" });
    else spRows.push({ label: p.name, val: p.delta, kind: p.delta >= 0 ? "up" : "dn" });
  }
  if (s.strained && !spRows.some(r => /strained/i.test(r.label))) spRows.push({ label: "Strained", val: -1, kind: "dn" });

  // Steadiness
  const st = steadinessOf(actor);
  const stRef = steadinessOf(actor, { baseOnly: true }).total;
  const stRows = [{ label: "Base", val: st.base, kind: "base" }];
  for (const p of st.parts) stRows.push({ label: p.name, val: p.bonus, kind: p.bonus >= 0 ? "up" : "dn" });

  return {
    ad: { key: "ad", label: "Armor Defense", short: "AD", total: adNow, baseRef: adRef, cls: cmp(adNow, adRef), rows: adRows },
    wd: { key: "wd", label: "Ward Defense", short: "WD", total: wdNow, baseRef: wdRef, cls: cmp(wdNow, wdRef), rows: wdRows },
    speed: { key: "speed", label: "Speed", short: "Spd", total: spNow, baseRef: spBase, cls: cmp(spNow, spRef), rows: spRows },
    steady: { key: "steady", label: "Steadiness", short: "Stdy", total: st.total, baseRef: stRef, cls: cmp(st.total, stRef), rows: stRows }
  };
}

/** Render the Option A Editorial Ledger breakdown popover HTML for one stat breakdown object. */
export function statBreakdownPopHtml(bd, extraCls = "") {
  if (!bd) return "";
  const rows = (bd.rows ?? []).map(r => `<div class="sb-row ${esc(r.kind || "")}"><span>${esc(r.label)}</span><span class="sb-v">${esc(fmtVal(r.val, r.kind === "base", r.set))}</span></div>`).join("");
  return `<div class="twod12-sbpop ${esc(extraCls)}" role="dialog" aria-label="${esc(bd.label)} breakdown">
    <div class="sb-hd"><b>${esc(bd.label)}</b><small>Breakdown</small></div>
    ${rows}
    <div class="sb-tot ${esc(bd.cls || "")}"><span>Total</span><span class="sb-v">${esc(bd.total)}</span></div>
  </div>`;
}
