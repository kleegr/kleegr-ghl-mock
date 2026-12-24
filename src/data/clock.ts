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
  globalThis.Date = new Proxy(Real, {
    construct: (t, args, nt) => Reflect.construct(t, args.length ? args : [now()], nt === globalThis.Date ? t : nt),
    apply: () => new Real(now()).toString(),
    get: (t, key) => (key === 'now' ? now : Reflect.get(t, key)),
  }) as DateConstructor;
}

/** Sets the demo's time. No argument: back to the real one. */
export function setClock(to?: number) {
  offset = to === undefined ? 0 : to - Real.now();
  if (offset) install();
}
