// Run with: node tools/tests/run.mjs t795
// v0.1.30 (the live run's player window, no guitar): a page nobody sees draws no frame, so the roll's animation stopped halfway and its riff never came: such a page has the result's sound alone, at once.
const ROOTURL = new URL("../../", import.meta.url).href, A = class {}, on = {}, played = [], set = { rollAnim: true, combatSfx: true, heroSounds: "guitar", enemySounds: "guitar" };
globalThis.foundry = { applications: { api: { DialogV2: A, ApplicationV2: A }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), getRoute: p => `/${p}` } };
globalThis.Hooks = { on: (k, f) => { (on[k] ??= []).push(f); return 1; }, once: (k, f) => { (on[k] ??= []).push(f); }, callAll: (k, ...a) => { for (const f of on[k] ?? []) f(...a); } };
globalThis.CONFIG = { statusEffects: [], sounds: {} }; globalThis.CONST = { TOKEN_DISPOSITIONS: { FRIENDLY: 1 } }; globalThis.fromUuidSync = () => null;
const messages = new Map(); globalThis.game = { settings: { get: (s, k) => set[k], register() {} }, user: { id: "p", isGM: false }, messages, socket: { on() {} } };
globalThis.document = { hidden: true, querySelectorAll: () => [], querySelector: () => null }; globalThis.CSS = { escape: x => x };
globalThis.fetch = async url => ({ ok: true, arrayBuffer: async () => String(url).split("/riffs/")[1].replace(".ogg", "") });
globalThis.OfflineAudioContext = class { async decodeAudioData(name) { return { name, sampleRate: 100, getChannelData: () => new Float32Array(50).fill(1) }; } };
const node = () => ({ gain: { value: 0, setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} });
globalThis.AudioContext = class { state = "running"; currentTime = 0; destination = {}; createGain() { return node(); } createBufferSource() { const s = { connect() {}, start: () => played.push(s.buffer.name) }; return s; } };
const RF = await import(ROOTURL + "module/riffs.mjs"), RA = await import(ROOTURL + "module/rollanim.mjs"); RA.registerRollAnim(); await RF.loadRiffs();
const pause = ms => new Promise(r => setTimeout(r, ms)), anim = { dice: [{ faces: [7] }, { faces: [9] }], mods: [], total: 16, tier: 2, dc: 13 };
const post = async (id, extra = {}) => { const m = { id, visible: true, rolls: [{}], flags: { twod12: { rollAnim: anim } }, ...extra }; messages.set(id, m); Hooks.callAll("createChatMessage", m); await pause(30); return m; };
await post("a"); console.log("a hidden page:", played.join(", "));
// Dice So Nice keeps a hidden page's dice until it shows: the riff doesn't wait for them; what waits for the roll does, as long as the others' pages take to throw theirs
game.dice3d = { isEnabled: () => true, waitFor3DAnimationByMessageID: () => new Promise(() => {}) }; played.length = 0;
await post("b", { _dice3danimating: true }); console.log("with Dice So Nice:", played.join(", ")); const at = Date.now(); await RA.whenRevealed("b"); console.log("what waits for it goes on after about 4 s:", Date.now() - at > 3500 && Date.now() - at < 6000);
set.combatSfx = false; played.length = 0; await post("c"); console.log("its sounds off:", played.length);
process.exit(0);
