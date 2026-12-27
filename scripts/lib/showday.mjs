/**
 * Puts a test on the show's day (Wed Dec 30, 2026, 10:20 AM in New York), whatever day it's run on: on a Friday evening half of what goes out by itself rightly waits.
 *   TZ=America/New_York NODE_OPTIONS="--import $PWD/scripts/lib/showday.mjs" node scripts/check-hands.mjs
 * A test that sets a day of its own still does.
 */
const R = Date, off = +new R(process.env.SHOWDAY ?? '2026-12-30T10:20:00-05:00') - R.now();
globalThis.Date = class Date extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
globalThis.kleegrNoTalk = true; // the pages alone: a check of the talk brings its own stand-in voice (klStand), and that comes first
