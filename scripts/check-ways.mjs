/** The two closed buttons under the desktop, by voice: he picks a feature before anybody knows his business, its page stands there and she goes on; then he says what he does, and it's his business and never an answer to something else. FEATURE=2 plays one. */
import { app } from './lib/app.mjs';
const quiet = console.error; console.error = () => {}; const m = await app({ FEATURES: '@/low/features', walk: '@/visit/walk', touch: '@/visit/touch', nowIndustry: '@/store/industry' }, { all: true }), S = m.useStore.getState;
let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', n, '|', String(why).slice(0, 220)); } };
ok('nobody has a business at the start', !m.nowIndustry(), m.nowIndustry()?.key);
for (const f of m.FEATURES) {
  S().resetDemo(); m.walk.end(); m.touch.feature(m.walk.can(f.place) ? f.place : f.or); const l = m.walk.at; ok(`"${f.name}": a guest is shown around`, l.on && l.guest, JSON.stringify(l).slice(0, 200)); ok(`"${f.name}": that place comes first`, l.at === (m.walk.can(f.place) ? f.place : f.or) || l.queue[0] === f.place, `${l.at} ${l.queue}`); m.walk.end();
}
console.error = quiet; console.log(`the two closed buttons: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
