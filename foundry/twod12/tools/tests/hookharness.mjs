// The tests' stand-in for Foundry's Hooks (v0.0.825, the movement reorganization's step 0). It keeps EVERY handler registered on a hook, in
// the order of registration, and calls them the way Foundry's Hooks.call does: in order, stopping at the first that returns false.
// handlers.<hook>(...args) runs the whole chain and returns false when one refused, otherwise what the last handler returned.
// Before, the tests kept one handler a hook (handlers[n] = f): the last registered, so they depended on the order of registration.
export function hookHarness() {
  const lists = {}, ids = new Map();
  let seq = 0;
  const Hooks = {
    on(name, fn) { (lists[name] ??= []).push(fn); ids.set(++seq, [name, fn]); return seq; },
    once(name, fn) { return Hooks.on(name, fn); },
    off(name, idOrFn) { const fn = typeof idOrFn === "function" ? idOrFn : ids.get(idOrFn)?.[1]; const l = lists[name] ?? [], at = l.indexOf(fn); if (at >= 0) l.splice(at, 1); },
    call(name, ...args) { return handlers[name]?.(...args) !== false; },
    callAll(name, ...args) { for (const fn of [...(lists[name] ?? [])]) fn(...args); return true; }
  };
  const run = name => (...args) => { let out; for (const fn of [...(lists[name] ?? [])]) { out = fn(...args); if (out === false) return false; } return out; };
  const handlers = new Proxy({}, { get: (_t, name) => (typeof name === "string" && lists[name]?.length ? run(name) : undefined), has: (_t, name) => !!lists[name]?.length });
  return { Hooks, handlers, count: name => (lists[name] ?? []).length };
}
