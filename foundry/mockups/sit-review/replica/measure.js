(async () => {
  await document.fonts.ready; await new Promise(r => setTimeout(r, 300));
  const r1 = n => Math.round(n * 10) / 10, out = {};
  const KEEP = ["h3-rtabs","h3-rt","h3-sit","hb-ask","twod12-linebar","lb-head","lb-text","lb-stat","lb-opts","lb-acts","lb-keys","lb-ic","lb-ties","lb-lbl","lb-cands","h3-sit-urg","h3-sit-avail","h3-si","h","t","bs","tg","hb-gr","hb-grh","hb-ln","hb-st","h3-rxjump","rj-txt","h3-hd-fold","h3-hd-add","h3-hd-r","h3-hd-x","nm","lb-num","lb-opt","lb-go","lb-give","hb-btn","lb-res","lb-q","lb-tag","h3-mk-what","h3-hd-st"];
  for (const s of document.querySelectorAll("section.st")) {
    const side = s.querySelector(".h3-side"), o = side.getBoundingClientRect(), sit = s.querySelector(".h3-sit");
    const cs = getComputedStyle(side);
    const rec = { abs: [r1(o.left + scrollX), r1(o.top + scrollY), r1(o.width), r1(o.height)], side: [r1(o.width), r1(o.height)], sit: sit ? { client: sit.clientHeight, scroll: sit.scrollHeight, w: sit.clientWidth, overflow: sit.scrollHeight > sit.clientHeight + 1 } : null, els: [] };
    const hud = s.querySelector(".twod12-hud").getBoundingClientRect(); rec.hud = [r1(hud.width), r1(hud.height)];
    for (const el of side.querySelectorAll("*")) {
      const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue;
      const c = getComputedStyle(el); if (c.display === "none" || c.visibility === "hidden") continue;
      const cls = [...el.classList].filter(k => KEEP.includes(k));
      if (!cls.length && !["BUTTON","IMG","SMALL","KBD","B"].includes(el.tagName)) continue;
      const e = { tag: el.tagName.toLowerCase(), cls: [...el.classList].join("."), x: r1(r.left - o.left), y: r1(r.top - o.top), w: r1(r.width), h: r1(r.height),
        font: `${c.fontWeight} ${c.fontSize}/${c.lineHeight} ${c.fontFamily.split(",")[0]}`, color: c.color, bg: c.backgroundColor, pad: c.padding, bord: c.borderWidth !== "0px" ? `${c.borderTopWidth} ${c.borderRightWidth} ${c.borderBottomWidth} ${c.borderLeftWidth} ${c.borderStyle} ${c.borderTopColor} / L ${c.borderLeftColor}` : "", rad: c.borderRadius, op: c.opacity, gap: c.gap, disp: c.display, wrap: c.flexWrap,
        txt: (el.children.length ? "" : el.textContent).trim().slice(0, 50), clip: el.scrollWidth > el.clientWidth + 1 && c.overflow !== "visible" };
      if (e.y + e.h > o.height + 0.5) e.below = true;
      rec.els.push(e);
    }
    out[s.dataset.id] = rec;
  }
  document.getElementById("out").textContent = "@@JSON@@" + JSON.stringify(out) + "@@END@@";
})();
