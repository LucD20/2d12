// The sheet-tabs mockup: draws each variation's bar on a cropped sheet, keeps the selected tab, measures the narrowest width that holds.
const IC = {
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
  swords: '<path d="M4 4l12 12M13.5 18.5l5-5M17.5 17.5L20 20M20 4L8 16M5.5 13.5l5 5M6.5 17.5L4 20"/>',
  wand: '<path d="M4 20L13.5 10.5M17.5 2.5l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2zM7 4.5v4M5 6.5h4M19 14.5v4M17 16.5h4"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7.5 3v3.5c0 2.5 4.5 4 4.5 5.5s-4.5 3-4.5 5.5V21M16.5 3v3.5c0 2.5-4.5 4-4.5 5.5s4.5 3 4.5 5.5V21"/>',
  pack: '<path d="M5 11a7 7 0 0 1 14 0v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 4.7V4.5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v.2M8.5 14.5h7V18h-7zM5 11.5h14"/>',
  layers: '<path d="M12 3l8.5 4.5L12 12 3.5 7.5zM3.5 12l8.5 4.5 8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
  list: '<path d="M4 6.5L5.5 8 8 5M11.5 6.5H20M4 12.5L5.5 14 8 11M11.5 12.5H20M4 18.5L5.5 20 8 17M11.5 18.5H20"/>',
  medal: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21.5l5-2.5 5 2.5-1.5-7.5M12 7v4"/>',
  fire: '<path d="M12 2.5c.5 3 4.5 4.5 4.5 8.5a4.5 4.5 0 0 1-9 0c0-1.8.9-3.1 1.8-4 .3 1.1 1 1.8 1.6 2C10.4 6.5 11 4 12 2.5zM4.5 21.5l15-4.5M4.5 17l15 4.5"/>',
  quill: '<path d="M20 4C13 4 8.5 8 8 15c6-.5 10.5-4.5 12-11zM13.5 10.5L4.5 20.5"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  gem: '<path d="M6.5 4h11l4 5L12 21 2.5 9zM2.5 9h19M9.5 4L8 9l4 12 4-12-1.5-5"/>'
};
const PC = [
  { k: "favorites", name: "Favorites", ic: "star" },
  { k: "actions", name: "Actions", ic: "swords" },
  { k: "spells", name: "Spells", ic: "wand", n: 3 },
  { k: "effects", name: "Effects", ic: "hourglass", n: 2 },
  { k: "items", name: "Inventory", short: "Gear", ic: "pack" },
  { k: "build", name: "Build", ic: "layers", n: 1, warn: "1 choice open" },
  { k: "skills", name: "Skills", ic: "list" },
  { k: "mastery", name: "Mastery", ic: "medal" },
  { k: "upkeep", name: "Upkeep", ic: "fire" },
  { k: "notes", name: "Notes", ic: "quill" }
];
const NPC = [PC[0], PC[1], PC[3],
  { k: "builder", name: "Builder", ic: "wrench" },
  { k: "loot", name: "Loot", ic: "gem" },
  { k: "notes", name: "GM notes", ic: "quill" }
];
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const count = t => t.n ? `<span class="n${t.warn ? " warn" : ""}">${t.n}</span>` : "";
const label = t => t.name + (t.warn ? `, ${t.warn}` : t.n ? `, ${t.n}` : "");

// one tab, in a variation's markup. st: sel, hover, focus (the last two are the forced states of the states strip)
const tab = (v, t, st = {}) => {
  const cls = [v === "c" && t.k === "favorites" ? "star" : "", st.hover ? "is-hover" : "", st.focus ? "is-focus" : ""].filter(Boolean).join(" ");
  const a = `role="tab" data-k="${t.k}" aria-selected="${!!st.sel}" tabindex="${st.sel ? 0 : -1}" aria-label="${label(t)}"${cls ? ` class="${cls}"` : ""}`;
  if (v === "0") return `<a ${a}>${t.k === "favorites" ? svg("star") : t.name}${t.n ? ` <span class="n">${t.n}</span>` : ""}</a>`;
  if (v === "c") return t.k === "favorites" ? `<a ${a} data-tip="Favorites">${svg("star")}</a>` : `<a ${a}><span class="lbl" data-w="${t.short ?? t.name}">${t.short ?? t.name}</span>${count(t)}</a>`;
  return `<a ${a} data-tip="${t.name}"><span class="ic">${svg(t.ic)}${count(t)}</span><span class="lbl">${t.name}</span></a>`;
};
const ROWS = `<div class="band"><i></i><b>Once per round</b></div>
<div class="row"><span class="ap">2 AP</span><b>Darting Blade</b><span>8 / 16 / 24 &middot; AD</span></div>
<div class="row"><span class="ap">2 AP | 3 AP</span><b>Quick Shots</b><span>Weapon (8 / 16 / 24 sq.) &middot; AD</span></div>`;
const sheet = (el, v, tabs, sel, o = {}) => {
  const t = tabs.find(x => x.k === sel);
  el.innerHTML = `<div class="sh"${o.w ? ` style="width:${o.w}px"` : ""} data-v="${v}">${o.bare ? "" : `<div class="sh-head"><b>${tabs === NPC ? "Orc Warrior" : "Ragde"}</b><span>${tabs === NPC ? "Standard, level 2" : "Human Kineticist, level 1"}</span></div>`}
<nav class="tb v-${v}" role="tablist" aria-label="Sheet tabs">${tabs.map(x => tab(v, x, { sel: x.k === sel })).join("")}</nav>
${v === "b" ? `<div class="tabname${o.bare ? " bare" : ""}">${t.name}</div>` : ""}${o.bare ? "" : `<div class="sh-body">${sel === "actions" ? ROWS : `<div class="empty">(${t.name})</div>`}</div>`}</div>`;
  el._draw = (k, focus) => { sheet(el, v, tabs, k, o); if (focus) el.querySelector('[aria-selected="true"]').focus(); };
};

// nothing cut and nothing past the bar's edge, with every tab selected in turn
const holds = (v, tabs, w, box) => tabs.every(t => {
  sheet(box, v, tabs, t.k, { w, bare: true });
  const nav = box.querySelector(".tb"), edge = nav.getBoundingClientRect().right - parseFloat(getComputedStyle(nav).paddingRight);
  return nav.scrollWidth <= nav.clientWidth && [...nav.children].every(a => a.getBoundingClientRect().right <= edge + 0.5 && (v === "0" ? a.scrollWidth <= a.clientWidth + 1 : a.getBoundingClientRect().width >= 31.5 && [...a.querySelectorAll(".n, .lbl, svg")].every(e => !e.getBoundingClientRect().width || e.getBoundingClientRect().right <= a.getBoundingClientRect().right + 0.5 && e.getBoundingClientRect().left >= a.getBoundingClientRect().left - 0.5)));
});
const narrowest = (v, tabs) => {
  const box = document.createElement("div"); box.style.cssText = "position:absolute;left:-9999px;top:0"; document.body.append(box);
  let lo = 150, hi = 900;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (holds(v, tabs, m, box)) hi = m; else lo = m; }
  box.remove(); return hi;
};

const STATES = [
  ["Not selected", 1, {}], ["Hover", 6, { hover: true }], ["Keyboard focus", 7, { focus: true }], ["Selected", 1, { sel: true }],
  ["Count: 3 Spells", 2, {}], ["Selected, with its count", 2, { sel: true }], ["Needs attention: 1 choice open", 5, {}], ["Selected, needing attention", 5, { sel: true }]
];
const H = document.documentElement, MIN = {};
const drawAll = () => {
  sheet(document.getElementById("s0"), "0", PC, "actions");
  for (const v of ["a", "b", "c"]) {
    sheet(document.getElementById("s" + v), v, PC, "actions");
    sheet(document.getElementById("n" + v), v, NPC, "actions", { bare: true });
    document.getElementById("st" + v).innerHTML = STATES.map(([cap, i, st]) => `<div${st.hover && v !== "c" ? ' class="tip"' : ""}><nav class="tb v-${v}">${tab(v, PC[i], st)}</nav><small>${cap}</small></div>`).join("");
    for (const a of document.querySelectorAll(`#st${v} a`)) a.tabIndex = -1;
    MIN[v] = { pc: narrowest(v, PC), npc: narrowest(v, NPC) };
    sheet(document.getElementById("w" + v), v, PC, "items", { w: MIN[v].pc });
    document.getElementById("m" + v).textContent = `${MIN[v].pc} px (the NPC's six: ${MIN[v].npc} px)`;
  }
  H.dataset.min = JSON.stringify(MIN);
};
const setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); document.getElementById("theme").textContent = l ? "Dark" : "Light"; };
document.addEventListener("click", e => {
  if (e.target.id === "theme") return setTheme(!H.classList.contains("theme-light"));
  const a = e.target.closest('.sh .tb a'); if (a) a.closest(".sh").parentElement._draw(a.dataset.k, true);
});
document.addEventListener("keydown", e => {
  const a = e.target.closest?.('.sh .tb a'); if (!a) return;
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); a.closest(".sh").parentElement._draw(a.dataset.k, true); }
  const to = e.key === "ArrowRight" ? a.nextElementSibling ?? a.parentElement.firstElementChild : e.key === "ArrowLeft" ? a.previousElementSibling ?? a.parentElement.lastElementChild : null;
  if (to) { e.preventDefault(); to.focus(); }
});
setTheme(new URLSearchParams(location.search).get("theme") === "light");
document.fonts.ready.then(() => { drawAll(); H.dataset.ready = "1"; });
