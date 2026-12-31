// Run with: node tools/tests/run.mjs (or node tools/tests/t588.mjs; build the packs first)
// v0.0.870 (Lucas, 2026-12-19: "Add it"): a Version that places no Area and acts on its user (`noArea`; Heat Haze's 0 AP toggle): split.mjs
// noAreaView (that Version alone, no Area, Target You), entered by useAction once the Version is chosen; the roll dialog shows no Area for it.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const SP = await import(ROOTURL + "module/split.mjs");
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const CF = await import(ROOTURL + "module/config.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- 1. The view");
const hh = JSON.parse(src("packs/_source/actions/heat-haze.action.json"));
check("Heat Haze: its 0 AP places no Area, its 1 AP does", hh.system.versions.find(v => v.ap === 0)?.noArea === true && !hh.system.versions.find(v => v.ap === 1)?.noArea);
const item = { name: hh.name, id: "hh", system: hh.system, getFlag: () => undefined };
const nv = SP.noAreaView(item, 0);
check("as its 0 AP: that Version alone, no Area, Target You, Distance Self", nv && nv.system.versions.length === 1 && nv.system.versions[0].ap === 0 && nv.system.area === "" && nv.system.areaCfg.size === 0 && nv.system.targets === "You" && nv.system.distance === "self" && nv.noAreaAp === 0);
check("acts on its user (config.mjs actsOnUser)", CF.actsOnUser(nv.system) && !CF.actsOnUser(item.system));
check("the same item otherwise (its name, its id)", nv.name === "Heat Haze" && nv.id === "hh");
check("the 1 AP Version: no view (it places the Area)", SP.noAreaView(item, 1) === null && SP.noAreaView(item, 5) === null);
const fx = JSON.parse(src("packs/_source/effects/heat-haze-smoke.effect.json"));
check("its 0 AP puts Heat Haze (Smoke) on its user", hh.system.versions[0].fx.all.some(u => u.uuid.endsWith(fx._id)) && fx.system.appliedToUser === true);

console.log("--- 2. Used");
const act = src("module/actions.mjs");
check("useAction enters the view once the Version is chosen (the dialog's, the HUD's)", /if \(item\.noAreaAp === undefined && \(opts\.rdState\?\.ap \?\? opts\.quickAp\) != null\) \{ const nv = noAreaView\(item, opts\.rdState\?\.ap \?\? opts\.quickAp\); if \(nv\) return useAction\(actor, nv, opts\); \}/.test(act));
check("the dialog's choice runs it again as that Version, at once", /if \(areaSet && item\.noAreaAp === undefined && noAreaView\(item, rdData\.ap \?\? rdData\.state\?\.ap\)\) \{ await takeAreaBack\(\); return useAction\([\s\S]{0,300}rollAfterPlace: true/.test(act));
check("cardgen writes it from a block's foundry", /if \(v\.foundry\?\.noArea\) out\.noArea = true;/.test(src("tools/cardgen.mjs")) && /noArea: bool\(\)/.test(src("module/data.mjs")));

console.log("--- 3. The roll dialog");
const inp = { area: { label: "2 Emanation", placed: false, off: [0] }, versions: [{ ap: 0 }, { ap: 1 }] };
check("no Area for the 0 AP, the Area for the 1 AP", RD.areaOf(inp, { ap: 0 }) === null && RD.areaOf(inp, { ap: 1 }) === inp.area && RD.areaOf({ area: null }, { ap: 1 }) === null);
check("the input lists the Versions without one", /area: c\.areaSet \? \{ off: versions\.filter\(v => v\.noArea\)\.map\(v => Number\(v\.ap\)\)/.test(src("module/rollinput.mjs")));
const dlg = src("module/rolldlg.mjs");
check("its readers ask areaOf (Roll's block, the place button, the result, the card line)", (dlg.match(/areaOf\(inp, v\)/g) ?? []).length === 4 && !/if \(inp\.area && !inp\.area\.placed/.test(dlg) && /RD\.areaOf\(this\.inp, RD\.versionOf\(this\.inp, this\.st\)\)/.test(src("module/rollwindow.mjs")));
check("Roll isn't blocked by an unplaced Area on the 0 AP", RD.blockedReason({ ...inp, creatures: [] }, { ap: 0 }) !== "Place the area first");

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
