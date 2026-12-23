/* 3. The trigger callout. The same elements, classes and timers as triggerfx.mjs showTriggerCallout / renderTokenPings. */
const TRIG = (() => {
  const MAX_CARDS = 3;
  const TETHER = { boon: "#9ebee8", bane: "#e0968f", rx: "#b48cd4", gold: "#d1ad62" };   // triggerfx.mjs TETHER_COLORS
  const CASES = {
    boon: { label: "Boon", cards: [{ kind: "boon", kicker: "Effect", title: "Shield of Faith", sub: "Gain 4 Guard at the start of each turn.", img: "shield-of-faith", ping: ["b"], tether: null }] },
    bane: { label: "Bane", cards: [{ kind: "bane", kicker: "Condition", title: "Prone", sub: "Attacks against it gain 1 Boon.", img: "cond:prone", ping: ["a"], tether: ["b", "a"] }] },
    rx: { label: "Reaction", cards: [{ kind: "rx", kicker: "Aveline \u00b7 Reaction", title: "Opportunity Attack", sub: "The Orc Warrior leaves her reach.", img: "opportunity-attack", ping: ["b", "a"], tether: ["b", "a"] }] },
    gold: { label: "Passive", cards: [{ kind: "gold", kicker: "Passive", title: "Kindled Wrath", sub: "Her next Strike deals 2 more Fire damage.", img: "kindled-wrath", ping: ["b"], tether: null }] },
    three: { label: "Three stacked", cards: null }
  };
  CASES.three.cards = [CASES.rx.cards[0], CASES.bane.cards[0], { kind: "gold", kicker: "Aveline \u00b7 Unfailing", title: "Smite", sub: "Tier 1: Smite is not spent.", img: "smite", ping: ["b"], tether: null }];
  const timers = new WeakMap();
  const later = (vp, fn, ms) => { const id = setTimeout(fn, ms / PAGE.speed); timers.get(vp).push(id); return id; };
  function setup(vp) {
    (timers.get(vp) ?? []).forEach(clearTimeout); timers.set(vp, []);
    vp.querySelectorAll(".tf-card, .tf-ping, .tf-tether").forEach(e => e.remove());
  }
  const pos = (vp, k) => { const t = vp.querySelector(`.mk-tok[data-k="${k}"]`); return { x: t.offsetLeft + t.offsetWidth / 2, y: t.offsetTop + t.offsetHeight / 2, size: t.offsetWidth }; };
  function pings(vp, c, still) {
    const fx = vp.querySelector(".twod12-trig-fx"), svg = fx.querySelector("svg");
    for (const k of c.ping ?? []) {
      const pt = pos(vp, k), ring = document.createElement("div"); ring.className = `tf-ping ${c.kind}`;
      const d = Math.round(Math.min(140, Math.max(46, pt.size * 1.1)));
      Object.assign(ring.style, { width: d + "px", height: d + "px", left: pt.x + "px", top: pt.y + "px" }); fx.appendChild(ring);
      if (!still) later(vp, () => ring.remove(), 960);
    }
    if (c.tether) {
      const a = pos(vp, c.tether[0]), b = pos(vp, c.tether[1]), line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", a.x); line.setAttribute("y1", a.y); line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
      line.setAttribute("stroke", TETHER[c.kind]); line.setAttribute("class", "tf-tether"); svg.appendChild(line);
      if (!still) later(vp, () => line.remove(), 1250);
    }
  }
  function show(vp, c, still) {
    pings(vp, c, still);
    const feed = vp.querySelector(".twod12-trig-feed");
    while (feed.children.length >= MAX_CARDS) feed.firstElementChild?.remove();
    const card = document.createElement("div"); card.className = `tf-card ${c.kind}`; const dur = 2300; card.style.setProperty("--dur", dur + "ms");
    const src = c.img.startsWith("cond:") ? ASSETS.cond[c.img.slice(5)] : ASSETS.card[c.img];
    card.innerHTML = `<div class="tf-icon"><img alt="" src="${src}"></div><div class="tf-body"><div class="tf-kicker"></div><div class="tf-title${c.title.length > 22 ? " compact" : ""}"></div><div class="tf-sub"></div></div><div class="tf-bar"></div>`;
    card.querySelector(".tf-kicker").textContent = c.kicker; card.querySelector(".tf-title").textContent = c.title; card.querySelector(".tf-sub").textContent = c.sub;
    feed.appendChild(card);
    if (still) return;
    later(vp, () => card.classList.add("leaving"), dur - 240); later(vp, () => card.remove(), dur);
  }
  function play(vp, key, { still = false } = {}) {
    setup(vp);
    CASES[key].cards.forEach((c, i) => (still || !i ? show(vp, c, still) : later(vp, () => show(vp, c, false), i * 420)));
    return new Promise(r => (still ? r() : later(vp, r, 2300 + (CASES[key].cards.length - 1) * 420 + 100)));
  }
  return { CASES, play };
})();
