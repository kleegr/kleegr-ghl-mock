/**
 * NOBODY THERE (src/acts/plays): two whole rounds of the demo on the real pages. Every moment's page comes up and what's meant stands there, no sentence is too long for its row, the second round begins with the same Kleegr as the
 * first, and whoever comes in the middle of it finds everything standing and nothing of the show left. How it looks only the glass says (demo-system/OPEN.md).
 */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/', { director: '@/director/director', useDirector: '@/director/director', useCall: '@/people/call', 'act as plays': '@/acts/plays' }), S = () => p.useStore.getState(), nap = (ms) => new Promise((r) => setTimeout(r, ms));
const LISTS = ['contacts', 'conversations', 'messages', 'appointments', 'opportunities', 'invoices', 'reviews', 'calls', 'workflows'], counts = () => LISTS.map((k) => `${k} ${S()[k]?.length}`).join(', '), brians = () => S().contacts.filter((c) => c.firstName === 'Brian' && c.lastName === 'Foster');
const before = counts(), log = [], lines = new Set(), seen = {}, bad = [], warn = console.warn; console.warn = (...a) => bad.push(a.map(String).join(' ').slice(0, 300));
const want = { phone: '/conversations', inbox: '/conversations', answer: '/whatsapp', week: '/calendars', board: '/opportunities', team: '/field-services', alone: '/automations/workflow', paid: '/payments', stars: '/reputation', post: '/marketing', numbers: '/' };
const t = { go: async (x) => { log.push([p.useDirector.getState().stop, x]); await p.go(x); }, point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }), say: async () => undefined, still() {}, voice: () => false, trade: () => '', store: S, view: async () => undefined, become: async () => undefined, speed() {} };
const d = new p.director.constructor(); d.use(t); d.add(p.plays); d.follows = false; const st = () => { const x = p.useDirector.getState(); return x.act ? x : d; };
void d.play('idle', { pace: 0.02 }); let rounds = 0, was = '', calls = 0, first = ''; const T = Date.now() + 50000;
while (Date.now() < T && rounds < 3) {
  const now = log.at(-1)?.[1] ?? ''; if (now !== was) { if (now === '/conversations' && was !== '/conversations') { rounds++; if (rounds === 2) first = String(brians().length); } was = now; }
  if (p.useCall.getState().call) calls++; const l = globalThis.document.querySelector('.id-line')?.textContent; if (l) lines.add(l); await nap(3);
}
const went = [...new Set(log.map((x) => x[1]))]; ok('two rounds, and it goes on', rounds >= 3, `${rounds} rounds, ${went.join(' ')}`);
for (const [k, x] of Object.entries(want)) ok(`${k}: its page comes up`, went.some((w) => (x === '/' ? w === '/' : w.startsWith(x))), went.join(' '));
ok('eleven sentences', lines.size === 11, [...lines].join(' | ')); ok('every sentence fits into one row', [...lines].every((l) => l.length <= 32), [...lines].filter((l) => l.length > 32).join(' | ')); ok('no dashes, no question', [...lines].every((l) => !/[\u2013\u2014?]|\s-\s/.test(l)));
ok('the call stands there', calls > 0); ok('the second round has one customer, not two', first === '1' && brians().length === 1, `${first} ${brians().length}`);
// somebody comes, right in the middle of it
for (let i = 0; i < 4000 && !(log.at(-1)?.[1] ?? '').startsWith('/payments'); i++) await nap(3); await nap(30); const bill = S().invoices.length, t0 = performance.now(); d.leave(); ok('somebody comes: over in the same moment', performance.now() - t0 < 60, `${Math.round(performance.now() - t0)} ms`);
await nap(900); const h = globalThis.document.documentElement; ok('nothing of the show is left', !globalThis.document.querySelector('.id') && !h.classList.contains('kl-idle') && !h.getAttribute('data-bw') && !p.useCall.getState().call, `${!!globalThis.document.querySelector('.id')} ${h.className} ${h.getAttribute('data-bw')}`); ok('what stands there stays his', S().invoices.length === bill && brians().length === 1);
const n = log.length; await nap(500); ok('and it stands still', log.length === n); await p.do(() => S().resetDemo()); ok('fresh again for the next one', counts() === before, `${counts()}\n${before}`); console.warn = warn; ok('no stop breaks', !bad.length, bad.slice(0, 3).join('\n'));
end('nobody there');
