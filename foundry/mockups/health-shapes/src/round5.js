/* ---- the page of round 5 ---- */
const V = { f1: ["F1. Hatching", "Stripes over the whole line, from the right."], f2: ["F2. A strip", "A groove along the foot of the line, from the left."], f3: ["F3. The frame", "The metal round the line turns violet, from the right."] };
//           name, note, Vigor, Grit, Resolve left, Nonlethal, the token's ribbon
const STATES = [["None", "Grit full", 12, 16, 17, 0, ""], ["5 Nonlethal", "Grit full", 12, 16, 17, 5, ""], ["9 Nonlethal", "Grit full", 3, 16, 17, 9, ""], ["9 Nonlethal", "Vigor 0, Grit 11", 0, 11, 17, 9, "Bloodied"], ["15 Nonlethal", "Vigor 0, Grit 11", 0, 11, 17, 15, "Bloodied"], ["16, reached", "Vigor 0, Grit 11", 0, 11, 17, 16, "Bloodied"], ["18, Down", "All at 0", 0, 0, 0, 18, "Unconscious"]];
const RIB = { Bloodied: ["#280c0b", "#d64e44", "#ffada6"], Unconscious: ["#1a1c20", "#8c94a3", "#e6e9f0"] };   // healthbar.mjs RIBBON_STYLE
const hOf = s => ({ v: s[2], vm: 17, g: s[3], gm: 16, r: s[4], rm: 17 });
const bar = (size, h, nl, v, more = "") => healthHtml(size, h).replace("<twod12-health ", `<twod12-health data-tally="${v}" data-nl="${nl}"${more} `);
const isClassic = () => document.documentElement.classList.contains("look-classic"), WHO = ["aveline", "durgan", "kaela", "sylwen"];
const ART4 = { classic: HEALTH_ART.classic, modern: { v: HEALTH_ART.modern.v.dark, r: HEALTH_ART.modern.r.dark, g: HEALTH_ART.modern.g.dark } };   // over the map: the dark ones
/** A token as healthbar.mjs places it (barPlace): the picture 104 wide on 100, its top at 86% of the token. */
function token(px, h, nl, v, who, rib, { look = isClassic() ? "classic" : "modern", gi = "", brk = false } = {}) {
  const small = px < 75, W = Math.round(px * 1.04), art = gi ? { ...ART4[look], g: look === "classic" ? GI[gi].classic : GI[gi].dark } : ART4[look];
  const d = mapSvg(small ? "t50" : "t100", W, h, { classic: look === "classic", art, scale: 3, tally: v, nl, gout: gi ? GI[gi].all : null, breakG: brk }), c = RIB[rib];
  return `<span class="tk" style="--s:${px}px;--k:${px / 100}"><img class="art" src="${PICS[who]}" alt="">${rib ? `<span class="rib" style="--g:${c[0]};--b:${c[1]};--c:${c[2]}">${rib}</span>` : ""}<img class="hb" alt="" width="${d.w}" height="${d.h}" style="margin:-2px 0 0 -2px" src="data:image/svg+xml,${encodeURIComponent(d.svg)}"></span>`;
}
const theme = () => (document.body.classList.contains("theme-light") ? "light" : "dark");
const sheetPart = (S = STATES, size = "sheet") => `<div class="g3" data-part="${size}"><span></span>${Object.values(V).map(v => `<div class="hd">${v[0]}<small>${v[1]}</small></div>`).join("")}${S.map(s => `<div class="st">${s[0]}<small>${s[1]}</small></div>${Object.keys(V).map(k => bar(size, hOf(s), s[5], k)).join("")}`).join("")}</div>`;
const tokenPart = (S = STATES) => `<div class="tks" data-part="tokens"><span></span>${S.map(s => `<div class="cap st">${s[0]}<small>${s[1]}</small></div>`).join("")}${Object.keys(V).map(k => `<div class="st">${V[k][0]}</div>${S.map((s, i) => `<div class="map">${token(100, hOf(s), s[5], k, WHO[i % 4], s[6])}${token(50, hOf(s), s[5], k, WHO[(i + 1) % 4], s[6])}</div>`).join("")}`).join("")}</div>`;
const put = (html, ...bars) => { const t = document.createElement("template"); t.innerHTML = html; [...t.content.querySelectorAll("i[data-bar]")].forEach((e, i) => { e.outerHTML = bars[i]; }); return t; };
function placePart() {
  const one = k => {
    const a = put(SNIP.sheet, bar("sheet", { v: 0, vm: 17, g: 11, gm: 16, r: 17, rm: 17 }, 9, k)); a.content.querySelector(".ps2-port").src = PICS.aveline; a.content.querySelector("b.big").nextSibling.textContent = " / 50 "; a.content.querySelector("b.big").textContent = "28";
    const b = put(SNIP.hud, bar("hud", { v: 0, vm: 17, g: 11, gm: 16, r: 17, rm: 17 }, 16, k)); b.content.querySelector("img").src = PICS.aveline;
    const row = (who, name, h, nl, n) => { const r = put(SNIP.row, bar("row", h, nl, k)); r.content.querySelector("img").src = PICS[who]; r.content.querySelector(".it-name").textContent = name; r.content.querySelector(".tp-seal").textContent = n; const q = (c, x, m) => { r.content.querySelector(`.ct-res.${c} b`).textContent = `${x}/${m}`; }; q("v", h.v, h.vm); q("g", h.g, h.gm); q("r", h.r, h.rm); if (nl) r.content.querySelector(".ct-res.r").insertAdjacentHTML("afterend", ` <span class="ct-res nl">NL <b>${nl}</b></span>`); return r.innerHTML; };
    const rows = [["aveline", "Aveline", { v: 12, vm: 17, g: 16, gm: 16, r: 17, rm: 17 }, 0, 20], ["durgan", "Durgan", { v: 0, vm: 21, g: 12, gm: 17, r: 13, rm: 13 }, 9, 17], ["kaela", "Kaela", { v: 14, vm: 14, g: 9, gm: 14, r: 0, rm: 14 }, 14, 12]];
    return `<div><h3>${V[k][0]}</h3><div><p class="cap">Sheet: 9 Nonlethal</p><div class="blk"><div class="application sheet twod12 twod12-actor themed theme-${theme()}"><div class="twod12 sheet pcs ps2">${a.innerHTML}</div></div></div></div>
      <div><p class="cap">HUD: 16, reached</p><div class="twod12-hud floating is-bar hudw">${b.innerHTML}</div></div>
      <div><p class="cap">Turn order: none, 9 of 17, 14 reached</p><div class="trk"><div class="twod12-ctw"><section class="twod12-ct h3-init dB gm"><div class="ct-body">${rows.map(r => row(...r)).join("")}</div></section></div></div></div></div>`;
  };
  return `<div class="pl" data-part="places">${Object.keys(V).map(one).join("")}</div>`;
}
// Grit's symbol, best first
const ICON = [["anvil", "Anvil", "Struck again and again, and it holds. A clear outline at 50 px. A tool, beside two organs."], ["spine", "Backbone", "Joins brain and body, and keeps you standing. At 50 px its outline is a ladder."], ["teeth", "Gritted teeth", "The word itself. At 50 px the teeth merge into a grid."], ["peak", "Mountain", "The best outline at 50 px. Says land or height, less so a person."], ["arm", "Flexed arm", "Known at once, but it says strength: that is Vigor and Body."], ["knot", "Knot", "Holds under strain. At 50 px it is a ring, near Immunity's."]];
const WHOLE = { v: 12, vm: 17, g: 16, gm: 16, r: 17, rm: 17 }, GONE = { v: 0, vm: 17, g: 0, gm: 16, r: 0, rm: 17 };
const iconPart = () => {
  const b = (h, look, gi) => bar("sheet", h, 0, "", ` data-gi="${gi}" data-look="${look}" data-brk="1"`), pic = gi => `<img src="${GI[gi].classic}" alt=""><img src="${GI[gi][theme()]}" alt="">`;
  const tks = (gi, look) => `<div class="map">${token(100, WHOLE, 0, "", "aveline", "", { gi, look })}${token(50, WHOLE, 0, "", "durgan", "", { gi, look })}${token(50, GONE, 0, "", "kaela", "", { gi, look, brk: true })}</div>`;
  return `<div class="ics" data-part="icons">${["", "Classic, Modern", "Sheet, whole", "Sheet, all at 0", "Tokens, Classic", "Tokens, Modern"].map(t => `<div class="cap">${t}</div>`).join("")}${ICON.map(([k, n, why], i) => `<div class="st">${i + 1}. ${n}<small>${why}</small></div><div class="big2">${pic(k)}</div><div class="two">${b(WHOLE, "classic", k)}${b(WHOLE, "modern", k)}</div><div class="two">${b(GONE, "classic", k)}${b(GONE, "modern", k)}</div>${tks(k, "classic")}${tks(k, "modern")}`).join("")}</div>`;
};
function draw() {
  document.querySelector(".pg").innerHTML = `<header class="bar"><h1>Health, round 5: Nonlethal fills Grit's line</h1><span>${["Modern", "Classic"].map(x => `<button class="pb" data-look="${x.toLowerCase()}" aria-pressed="${(x === "Classic") === isClassic()}">${x}</button>`).join("")}</span><span>${["Dark", "Light"].map(x => `<button class="pb" data-theme="${x.toLowerCase()}" aria-pressed="${x.toLowerCase() === theme()}">${x}</button>`).join("")}</span></header>
    <p class="intro">Vigor 17, Resolve 17, Grit 16. Violet is the Nonlethal damage taken. The line's full width is full Grit, 16: when violet fills it, a creature that is Down makes Checks to stay conscious.</p>
    <h2>Sheet size</h2>${sheetPart()}<h2>Tokens, 100 and 50 px</h2>${tokenPart()}<h2>HUD size</h2>${sheetPart(STATES, "hud")}<h2>Turn order size</h2>${sheetPart(STATES, "row")}<h2>In place</h2>${placePart()}
    <h2>Grit's symbol, best first</h2><p class="intro" style="margin:0 0 10px">New here: at 0 it breaks in two, as the heart and the brain do. Left out, because the game uses them: a fist (the Fists, the switch to Nonlethal) and a boot (Speed, Hindered, Immobilized).</p>${iconPart()}`;
}
const set = (look, th) => { document.documentElement.classList.toggle("look-classic", look === "classic"); document.body.classList.toggle("theme-light", th === "light"); document.body.classList.toggle("theme-dark", th !== "light"); draw(); };
globalThis.R5 = { set };
document.addEventListener("click", e => { const b = e.target.closest(".pb"); if (b) set(b.dataset.look ?? (isClassic() ? "classic" : "modern"), b.dataset.theme ?? theme()); });
draw(); document.fonts.ready.then(() => { document.body.dataset.ready = "1"; });
