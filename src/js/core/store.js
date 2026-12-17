/** Minimal global store: tier, motion, lang, gate state, lenis… with change listeners. */
const state = {};
const listeners = {};

export const store = {
  get: (key) => state[key],
  set(key, value) {
    if (state[key] === value) return;
    const prev = state[key];
    state[key] = value;
    (listeners[key] || []).slice().forEach((fn) => fn(value, prev));
  },
  on(key, fn) {
    (listeners[key] ||= []).push(fn);
    return () => { listeners[key] = listeners[key].filter((f) => f !== fn); };
  },
};
