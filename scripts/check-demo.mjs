/** His own demonstration (src/agents/demo): every case played to its end, with the visit's hand and with his own finger, and what each of his people sees. `SAY=1` prints the screens. */
import { app } from './lib/app.mjs';
const m = await app({ openSized: '@/store/sized', useStore: '@/store/useStore', make: '@/agents/demo', Screens: '@/agents/demo', useShow: '@/agents/demo/show', play: '@/agents/demo/show', show: '@/agents/demo/show', 'createElement as h': 'react', 'renderToString as draw_': 'react-dom/server' });
let right = 0, wrong = 0; const ok = (w, x, d = '') => { if (x) right++; else { wrong++; console.log('  FAIL', w, d); } };
const note = (p) => ({ does: '', trade: '', name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], said: [], ...p }), hands = (stop) => ({ signal: new AbortController().signal, again: false, notes: note({}), go: async () => {}, run: async () => ({ ok: true, did: '' }), point: async () => true, wait: async () => { if (stop?.()) throw new Error('held'); } });
const text = (x) => x.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' | ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/(?: *\| *)+/g, ' | ');
const sees = (d, who, room = { w: 1080, h: 1300 }) => { m.show.look(who); return text(m.draw_(m.h(m.Screens, { demo: d, room }))); };
const BAD = /undefined|NaN|\[object|null\b|\{\w+\}|  ,|\$0\b|—|–/;
const VISITORS = [
  ['a builder with 40 people', { does: 'construction', people: 40 }, { does: 'construction, we build stores and apartments', size: { people: 40 }, people: [{ role: 'secretary', name: 'Malky' }], hurts: ['extra work nobody bills'] }],
  ['a builder of houses', { does: 'construction', people: 40, jobs: 9 }, { does: 'we build houses', size: { people: 40, jobs: 9 } }],
  ['a kitchen remodeler, small', { does: 'kitchen remodeling', people: 4 }, { does: 'kitchens', size: { people: 4 } }],
  ['a man alone', { does: 'I fix up kitchens, just me', people: 1 }, { does: 'kitchens', size: { people: 1 } }],
  ['four stores', { does: 'four clothing stores', people: 60, places: 4 }, { does: 'clothing stores', size: { people: 60, places: 4 } }],
  ['six supermarkets', { does: 'supermarkets', people: 200, places: 6 }, { does: 'supermarkets', size: { people: 200, places: 6 } }],
  ['three furniture stores', { does: 'furniture stores', people: 40, places: 3 }, { does: 'furniture stores', size: { people: 40, places: 3 }, people: [{ role: 'driver', name: 'Mendel' }] }],
];
for (const [name, told, n] of VISITORS) {
  m.openSized(told); const d = m.make(note(n)), c = d.its; console.log(`${name}: ${d.title} (${c.id})`); ok(`${name}: three or four people`, d.people.length >= (n.size.people <= 2 ? 2 : 3) && d.people.length <= 4); ok(`${name}: five to seven scenes`, d.scenes.length >= 5 && d.scenes.length <= 7);
  if (n.people?.[0] && (c.id === 'extra' || n.people[0].role === 'driver')) ok(`${name}: whom he named is there`, d.people.some((p) => p.name === n.people[0].name), JSON.stringify(d.people));
  m.play.begin(c); let k = 0; for (const s of d.scenes) { ok(`${name} ${s.id}: a sentence of 26 words at most`, s.say.split(/\s+/).length <= 26, s.say); ok(`${name} ${s.id}: good words`, !BAD.test(s.say), s.say); if (process.env.SAY) console.log(`\n  "${s.say}"`);
    /* cut in the middle: it begins there again, and nothing is there twice */ if (k === 1) { let i = 0; await s.do(hands(() => ++i > 1)).catch(() => {}); ok(`${name}: held, nothing pressed`, !m.useShow.getState().done.includes(s.id)); }
    if (k++ === 2) m.play.press(s.id); const did = await s.do(hands()); ok(`${name} ${s.id}: something happened`, !!did && m.useShow.getState().done.includes(s.id), did); const n0 = m.useShow.getState().cards.length + m.useShow.getState().chat.length; m.play.press(s.id); ok(`${name} ${s.id}: a second press does nothing`, m.useShow.getState().cards.length + m.useShow.getState().chat.length === n0);
    for (const w of new Set([s.who, ...s.sees])) { const t = sees(d, w); ok(`${name} ${s.id}: ${w} good words`, !BAD.test(t), t.match(new RegExp(`.{0,60}(?:${BAD.source}).{0,60}`))?.[0]); if (process.env.SAY) console.log(`    [${w}] ${t.slice(t.indexOf(' sees') > 0 ? t.indexOf(' sees') - 12 : t.indexOf('You see'), 1700)}`); } }
  const site = d.people.find((p) => p.id === 'site' || p.id === 'van'); if (site) { const t = sees(d, site.id); ok(`${name}: who is out sees no prices`, !/\$\d/.test(t), t.match(/.{40}\$\d.{20}/)?.[0]); }
  /* the boss says no, and then yes after all */ if (c.id === 'extra') { m.play.again(); m.play.press('asks'); if (d.scenes.some((s) => s.id === 'office')) m.play.press('office'); m.play.press('boss', false); ok(`${name}: he said no`, m.useShow.getState().stopped && /can't do that one/.test(m.useShow.getState().chat.at(-1).text)); ok(`${name}: after a no nothing goes on`, (await d.scenes.find((s) => s.id === 'signs').do(hands())) === ''); m.play.press('boss'); ok(`${name}: yes after all`, m.useShow.getState().done.includes('boss') && !m.useShow.getState().stopped); }
  const wide = text(m.draw_(m.h(m.Screens, { demo: d, room: { w: 2002, h: 1100 } }))); ok(`${name}: lying wide too`, wide.length > 200);
}
console.log(`his own demonstration: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
