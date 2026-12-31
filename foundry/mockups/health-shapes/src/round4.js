/* ---- the page of round 4 ---- */
const V = { n1: ["N1. In the line", "Before Grit's numbers. The moon fills as the tally nears 16."], n2: ["N2. End plate", "A plate at the frame's end. It says 9/16."], n3: ["N3. On the rail", "A bead slides right. At the right end, 16 is reached."] };
//           name, note, Vigor, Grit, Resolve left, Nonlethal, the token's ribbon
const STATES = [["None", "Nothing is shown", 12, 16, 17, 0, ""], ["5 Nonlethal", "Grit is full", 12, 16, 17, 5, ""], ["9 Nonlethal", "Grit is full", 3, 16, 17, 9, ""], ["9 Nonlethal", "Vigor 0, Grit 11", 0, 11, 17, 9, "Bloodied"], ["Reached: 16", "Vigor 0, Grit 11", 0, 11, 17, 16, "Bloodied"], ["Reached, Down", "18 Nonlethal", 0, 0, 0, 18, "Unconscious"]];
const RIB = { Bloodied: ["#280c0b", "#d64e44", "#ffada6"], Unconscious: ["#1a1c20", "#8c94a3", "#e6e9f0"] };   // healthbar.mjs RIBBON_STYLE
const hOf = s => ({ v: s[2], vm: 17, g: s[3], gm: 16, r: s[4], rm: 17 });
const bar = (size, h, nl, v, more = "") => healthHtml(size, h).replace("<twod12-health ", `<twod12-health data-tally="${v}" data-nl="${nl}"${more} `);
const isClassic = () => document.documentElement.classList.contains("look-classic"), WHO = ["aveline", "durgan", "kaela", "sylwen"];
const ART4 = { classic: HEALTH_ART.classic, modern: { v: HEALTH_ART.modern.v.dark, r: HEALTH_ART.modern.r.dark, g: HEALTH_ART.modern.g.dark } };   // over the map: the dark ones
/** A token as healthbar.mjs places it (barPlace): the picture 104 wide on 100, its top at 86% of the token. */
function token(px, h, nl, v, who, rib) {
  const small = px < 75, W = Math.round(px * 1.04), d = mapSvg(small ? "t50" : "t100", W, h, { classic: isClassic(), art: ART4[isClassic() ? "classic" : "modern"], scale: 3, tally: v, nl }), c = RIB[rib];
  return `<span class="tk" style="--s:${px}px;--k:${px / 100}"><img class="art" src="${PICS[who]}" alt="">${rib ? `<span class="rib" style="--g:${c[0]};--b:${c[1]};--c:${c[2]}">${rib}</span>` : ""}<img class="hb" alt="" width="${d.w}" height="${d.h}" style="margin:-2px 0 0 -2px" src="data:image/svg+xml,${encodeURIComponent(d.svg)}"></span>`;
}
const theme = () => (document.body.classList.contains("theme-light") ? "light" : "dark");
const sheetPart = (S = STATES) => `<div class="g3" data-part="sheet"><span></span>${Object.values(V).map(v => `<div class="hd">${v[0]}<small>${v[1]}</small></div>`).join("")}${S.map(s => `<div class="st">${s[0]}<small>${s[1]}</small></div>${Object.keys(V).map(k => bar("sheet", hOf(s), s[5], k)).join("")}`).join("")}</div>`;
const tokenPart = (S = STATES) => `<div class="tks" data-part="tokens"><span></span>${S.map(s => `<div class="cap st">${s[0]}</div>`).join("")}${Object.keys(V).map(k => `<div class="st">${V[k][0]}</div>${S.map((s, i) => `<div class="map">${token(100, hOf(s), s[5], k, WHO[i % 4], s[6])}${token(50, hOf(s), s[5], k, WHO[(i + 1) % 4], s[6])}</div>`).join("")}`).join("")}</div>`;
const put = (html, ...bars) => { const t = document.createElement("template"); t.innerHTML = html; [...t.content.querySelectorAll("i[data-bar]")].forEach((e, i) => { e.outerHTML = bars[i]; }); return t; };
function placePart() {
  const one = k => {
    const a = put(SNIP.sheet, bar("sheet", { v: 0, vm: 17, g: 11, gm: 16, r: 17, rm: 17 }, 9, k)); a.content.querySelector(".ps2-port").src = PICS.aveline; a.content.querySelector("b.big").nextSibling.textContent = " / 50 "; a.content.querySelector("b.big").textContent = "28";
    const b = put(SNIP.hud, bar("hud", { v: 0, vm: 17, g: 11, gm: 16, r: 17, rm: 17 }, 16, k)); b.content.querySelector("img").src = PICS.aveline;
    const row = (who, name, h, nl, n) => { const r = put(SNIP.row, bar("row", h, nl, k)); r.content.querySelector("img").src = PICS[who]; r.content.querySelector(".it-name").textContent = name; r.content.querySelector(".tp-seal").textContent = n; const q = (c, x, m) => { r.content.querySelector(`.ct-res.${c} b`).textContent = `${x}/${m}`; }; q("v", h.v, h.vm); q("g", h.g, h.gm); q("r", h.r, h.rm); return r.innerHTML; };
    const rows = [["aveline", "Aveline", { v: 12, vm: 17, g: 16, gm: 16, r: 17, rm: 17 }, 0, 20], ["durgan", "Durgan", { v: 0, vm: 21, g: 12, gm: 17, r: 13, rm: 13 }, 9, 17], ["kaela", "Kaela", { v: 14, vm: 14, g: 9, gm: 14, r: 0, rm: 14 }, 14, 12]];
    return `<div><h3>${V[k][0]}</h3><div><p class="cap">Sheet: 9 of 16</p><div class="blk"><div class="application sheet twod12 twod12-actor themed theme-${theme()}"><div class="twod12 sheet pcs ps2">${a.innerHTML}</div></div></div></div>
      <div><p class="cap">HUD: 16 of 16</p><div class="twod12-hud floating is-bar hudw">${b.innerHTML}</div></div>
      <div><p class="cap">Turn order: none, 9 of 17, 14 of 14</p><div class="trk"><div class="twod12-ctw"><section class="twod12-ct h3-init dB gm"><div class="ct-body">${rows.map(r => row(...r)).join("")}</div></section></div></div></div></div>`;
  };
  return `<div class="pl" data-part="places">${Object.keys(V).map(one).join("")}</div>`;
}
const CR = [{ v: 6, vm: 17, g: 13, gm: 13, r: 0, rm: 11 }, { v: 0, vm: 11, g: 13, gm: 13, r: 0, rm: 17 }];
const crackPart = () => `<div class="fix" data-part="crack"><span></span><p class="cap">Sheet, a narrow window</p><p class="cap">HUD</p>${[["Before", ' data-old="1"'], ["After", ""]].map(([w, o]) => `<b>${w}</b>${["sheet", "hud"].map(z => `<div>${bar(z, CR[0], 0, "", o)}</div>`).join("")}`).join("")}</div>`;
function draw() {
  document.querySelector(".pg").innerHTML = `<header class="bar"><h1>Health, round 4: Nonlethal beside Grit</h1><span>${["Modern", "Classic"].map(x => `<button class="pb" data-look="${x.toLowerCase()}" aria-pressed="${(x === "Classic") === isClassic()}">${x}</button>`).join("")}</span><span>${["Dark", "Light"].map(x => `<button class="pb" data-theme="${x.toLowerCase()}" aria-pressed="${x.toLowerCase() === theme()}">${x}</button>`).join("")}</span></header>
    <p class="intro">Vigor 17, Resolve 17, Grit 16. The tally counts how much of the damage taken is Nonlethal. It is read against Grit's full value, 16, not against the Grit that is left.</p>
    <h2>Sheet size</h2>${sheetPart()}<h2>Tokens, 100 and 50 px</h2>${tokenPart()}<h2>In place</h2>${placePart()}<h2>The crack of an emptied box</h2><p class="intro" style="margin:0 0 10px">Vigor 17, Resolve 11, Grit 13. After: it breaks between the word and the numbers.</p>${crackPart()}`;
}
const set = (look, th) => { document.documentElement.classList.toggle("look-classic", look === "classic"); document.body.classList.toggle("theme-light", th === "light"); document.body.classList.toggle("theme-dark", th !== "light"); draw(); };
globalThis.R4 = { set, bar, V, rows: ks => { document.querySelector("[data-part=sheet]").outerHTML = sheetPart(ks.map(k => STATES[k])); } };
document.addEventListener("click", e => { const b = e.target.closest(".pb"); if (b) set(b.dataset.look ?? (isClassic() ? "classic" : "modern"), b.dataset.theme ?? theme()); });
draw(); document.fonts.ready.then(() => { document.body.dataset.ready = "1"; });
