/**
 * The demo's own clock. "Go away for a week" and "let's do last Tuesday again" move it, and the
 * whole system goes along: every screen that asks what time it is gets this time.
 * Nothing is changed as long as the clock stands on the real time.
 */
const Real = globalThis.Date;
let offset = 0;
let installed = false;

export const realNow = () => Real.now();
export const clockOffset = () => offset;

function install() {
  if (installed) return;
  installed = true;
  const now = () => Real.now() + offset;
  // a plain function and not a proxy: a business that opens makes thousands of dates, and through a proxy each one takes many times as long
  const Demo = function (...a: unknown[]) { return !new.target ? new Real(now()).toString() : a.length ? new (Real as unknown as new (...x: unknown[]) => Date)(...a) : new Real(now()); } as unknown as DateConstructor;
  Object.defineProperty(Demo, 'prototype', { value: Real.prototype }); Object.assign(Demo, { now, parse: Real.parse, UTC: Real.UTC }); globalThis.Date = Demo;
}

/** Sets the demo's time. No argument: back to the real one. */
export function setClock(to?: number) {
  offset = to === undefined ? 0 : to - Real.now();
  if (offset) install();
}
