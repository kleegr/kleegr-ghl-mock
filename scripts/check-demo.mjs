/** His own demonstration (src/agents/demo): every case played to its end, with the visit's hand and with his own finger, and what each of his people sees. `SAY=1` prints the screens. */
import { app } from './lib/app.mjs';
const m = await app({ openSized: '@/store/sized', useStore: '@/store/useStore', make: '@/agents/demo', start: '@/agents/demo', visitor: '@/agents', named: '@/agents/demo/said', Screens: '@/agents/demo', useVisitor: '@/agents', useShow: '@/agents/demo/show', play: '@/agents/demo/show', show: '@/agents/demo/show', 'createElement as h': 'react', 'renderToString as draw_': 'react-dom/server' });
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
  ['a food wholesaler', { does: 'food wholesale', people: 45 }, { does: 'food wholesale', size: { people: 45 } }],
  ['a closet factory', { does: 'we manufacture closets', people: 60 }, { does: 'we manufacture closets', size: { people: 60 } }],
  ['a property manager', { does: 'property management', people: 25, jobs: 400 }, { does: 'property management', size: { people: 25, jobs: 400 }, people: [{ role: 'super', name: 'Pedro' }] }],
  ['a staffing company', { does: 'staffing', people: 30, jobs: 200 }, { does: 'staffing', size: { people: 30, jobs: 200 } }],
  ['a home care agency', { does: 'home care agency', people: 40, jobs: 150 }, { does: 'home care agency', size: { people: 40 }, hurts: ['aides call out in the morning'] }],
  ['mortgage, nine officers', { does: 'mortgage', people: 14 }, { does: 'mortgage', size: { people: 14 }, people: [{ role: 'loan officer', name: 'Yanky' }] }],
  ['a broker alone', { does: 'mortgage broker, just me', people: 1 }, { does: 'mortgage broker', size: { people: 1 } }],
  ['an insurance office', { does: 'insurance', people: 12 }, { does: 'insurance', size: { people: 12 } }],
  ['a law firm', { does: 'law firm', people: 9 }, { does: 'law firm', size: { people: 9 } }],
  ['medical centers', { does: 'medical centers', people: 130, places: 4 }, { does: 'medical centers', size: { people: 130, places: 4 } }],
  ['a salon', { does: 'hair salon', people: 4 }, { does: 'hair salon', size: { people: 4 } }],
  ['a plumber alone', { does: 'plumber', people: 1 }, { does: 'plumber', size: { people: 1 } }],
  ['plumbing, 12 people', { does: 'plumbing', people: 12 }, { does: 'plumbing', size: { people: 12 } }],
  ['somebody who is owed money', { does: 'electricians', people: 14 }, { does: 'electricians', size: { people: 14 }, hurts: ['everybody owes me money'] }],
  ['trucking', { does: 'trucking', people: 40 }, { does: 'trucking', size: { people: 40 } }],
  ['a caterer', { does: 'catering', people: 20 }, { does: 'catering', size: { people: 20 } }],
  ['boat repairs, listed nowhere', { does: 'boat repairs', people: 6 }, { does: 'boat repairs', size: { people: 6 } }],
  ['a printing shop', { does: 'printing shop', people: 14 }, { does: 'printing shop', size: { people: 14 } }],
  ['one clothing store', { does: 'clothing store', people: 6 }, { does: 'clothing store', size: { people: 6, places: 1 } }],
  ['a school', { does: 'school for boys', people: 60 }, { does: 'school for boys', size: { people: 60 } }],
].filter((v) => !process.env.ONLY || v[0].includes(process.env.ONLY));
for (const [name, told, n] of VISITORS) {
  m.openSized(told); const d = m.make(note(n)), c = d.its; console.log(`${name}: ${d.title} (${c.id})`); ok(`${name}: three or four people`, d.people.length >= ((n.size.people ?? 9) <= 5 ? 2 : 3) && d.people.length <= 4); ok(`${name}: five to seven scenes`, c.acts.length >= 5 && c.acts.length <= 7);
  if (n.people?.[0]) ok(`${name}: whom he named is there`, d.people.some((p) => p.name === n.people[0].name), JSON.stringify(d.people));
  m.play.begin(c); let k = 0; for (const s of d.scenes.filter((x) => x.id !== 'yours')) { ok(`${name} ${s.id}: a sentence of 26 words at most`, s.say.split(/\s+/).length <= 26, s.say); ok(`${name} ${s.id}: good words`, !BAD.test(s.say), s.say); if (process.env.SAY) console.log(`\n  "${s.say}"`);
    /* cut in the middle: it begins there again, and nothing is there twice */ if (k === 1) { let i = 0; await s.do(hands(() => ++i > 1)).catch(() => {}); ok(`${name}: held, nothing pressed`, !m.useShow.getState().done.includes(s.id)); }
    if (k++ === 2) m.play.press(s.id); const did = await s.do(hands()); ok(`${name} ${s.id}: something happened`, !!did && m.useShow.getState().done.includes(s.id), did); const n0 = m.useShow.getState().cards.length + m.useShow.getState().chat.length; m.play.press(s.id); ok(`${name} ${s.id}: a second press does nothing`, m.useShow.getState().cards.length + m.useShow.getState().chat.length === n0);
    for (const w of new Set([s.who, ...s.sees])) { const t = sees(d, w); ok(`${name} ${s.id}: ${w} good words`, !BAD.test(t), t.match(new RegExp(`.{0,60}(?:${BAD.source}).{0,60}`))?.[0]); if (process.env.SAY) console.log(`    [${w}] ${t.slice(t.indexOf(' sees') > 0 ? t.indexOf(' sees') - 12 : t.indexOf('You see'), 1700)}`); } }
  const site = d.people.find((p) => p.id === 'site' || p.id === 'van'); if (site) { const t = sees(d, site.id); ok(`${name}: who is out sees no prices`, !/\$\d/.test(t), t.match(/.{40}\$\d.{20}/)?.[0]); }
  /* the boss says no, and then yes after all */ if (c.id === 'extra') { m.play.again(); m.play.press('asks'); if (d.scenes.some((s) => s.id === 'office')) m.play.press('office'); m.play.press('boss', false); ok(`${name}: he said no`, m.useShow.getState().stopped && /can't do that one/.test(m.useShow.getState().chat.at(-1).text)); ok(`${name}: after a no nothing goes on`, (await d.scenes.find((s) => s.id === 'signs').do(hands())) === ''); m.play.press('boss'); ok(`${name}: yes after all`, m.useShow.getState().done.includes('boss') && !m.useShow.getState().stopped); }
  const wide = text(m.draw_(m.h(m.Screens, { demo: d, room: { w: 2002, h: 1100 } }))); ok(`${name}: lying wide too`, wide.length > 200);
}
// his own words in it: eight facts told, at least five of them in the demonstration, and none he didn't tell (HIS-ASKS 13)
const FACTS = [
  ['a builder with everything told', { does: 'construction', people: 40, jobs: 9 }, { does: 'construction', name: 'Ridgeline Builders', size: { people: 40, jobs: 9 }, people: [{ role: 'foreman', name: 'Dovid' }, { role: 'secretary', name: 'Malky' }], today: ['WhatsApp', 'Excel'], hurts: ['extras never get billed'] }, [/Ridgeline Builders/, /40 people/, /nine projects/, /Dovid/, /Malky/, /spreadsheet/, /"extras never get billed\."/, /WhatsApp/], 'nine projects'],
  ['a chain with everything told', { does: 'clothing stores', people: 60, places: 4 }, { does: 'clothing stores', name: 'Little Pleats', size: { people: 60, places: 4 }, people: [{ role: 'store manager', name: 'Bracha' }, { role: 'driver', name: 'Yanky' }], today: ['paper'], hurts: ['every store has its own list'] }, [/Little Pleats/, /60 people/, /four stores/, /Bracha/, /Yanky/, /paper/, /"every store has its own list\."/], ''],
  ['a mortgage office with everything told', { does: 'mortgage', people: 14 }, { does: 'mortgage', name: 'Harbor Lane', size: { people: 14 }, people: [{ role: 'loan officer', name: 'Yanky' }, { role: 'secretary', name: 'Suri' }], today: ['email'], hurts: ['clients don\'t send the papers'] }, [/Harbor Lane/, /14 people/, /Yanky/, /Suri/, /emails/, /"clients don't send the papers\."/], ''],
];
for (const [name, told, n, want, said] of FACTS) {
  m.openSized(told); const notes = note({ ...n, said: said ? [{ who: 'he', text: said }] : [] }); m.useVisitor.setState({ notes }); const d = m.make(notes), c = d.its; m.play.begin(c); let all = ''; for (const s of d.scenes.filter((x) => x.id !== 'yours')) { m.play.press(s.id); m.useShow.setState({ on: s.who }); all += ' ' + s.say + ' ' + text(m.draw_(m.h(m.Screens, { demo: d, room: { w: 1080, h: 1500 } }))); } all += ' ' + d.people.map((p) => `${p.name} ${p.role}`).join(' ');
  const got = want.filter((w) => w.test(all)); ok(`${name}: ${got.length} of ${want.length} facts are in it`, got.length >= Math.max(5, want.length - 1), want.filter((w) => !w.test(all)).map(String));
}
// his answers stand under the wrong question in the notes (seen in his Chrome, Dec 27, 10:21 AM): read again out of his own sentences
{ m.openSized({ does: 'construction', people: 40, jobs: 9 }); const he = (text) => ({ who: 'he', text }), notes = note({ does: 'I have a construction company with 40 workers and 9 projects', size: { people: 40, jobs: 9 }, hurts: ['My foreman is Dovid and my secretary is Malky'], today: ['The extras never get billed'], said: ['I have a construction company with 40 workers and 9 projects', 'My foreman is Dovid and my secretary is Malky', 'The extras never get billed', 'Everything is in Excel', 'Show me my calendar', 'I don\'t want the store', 'What does it cost?'].map(he) }), d = m.make(notes), all = d.scenes.map((s) => s.say).join(' ');
  ok('wrong notes: his foreman and his secretary', d.people.some((p) => p.name === 'Dovid' && /foreman/.test(p.role)) && d.people.some((p) => p.name === 'Malky' && /secretary/.test(p.role)), d.people); ok('wrong notes: his trouble and his Excel', /You told me: "The extras never get billed\."/.test(all) && /spreadsheet/.test(all), all); ok('wrong notes: nothing else is quoted', !/"(?:My foreman|I have|Show|I don't want|What)/.test(all), all); }
for (const [t, want] of [['Malky is my secretary', 'secretary Malky'], ['We have two drivers, Yossi, our driver, and Shaya', 'driver Yossi'], ['my bookkeeper Suri does the bills', 'bookkeeper Suri'], ['The manager is always late', ''], ['Our foreman never answers', ''], ['Show me the office', '']]) ok(`names in "${t}"`, m.named(t).map((p) => `${p.role} ${p.name}`).join(', ') === want, m.named(t));
{ m.openSized({ does: 'construction', people: 20 }); const notes = note({ does: 'construction', size: { people: 20 } }); m.useVisitor.setState({ notes }); const all = m.make(notes).scenes.map((s) => s.say).join(' '); ok('he told nothing about his week: nothing is told back', !/You told me|today\. Here/.test(all), all.match(/.{30}You told me.{40}/)?.[0]); }
// a name he drops while it's being built is in it too; while it plays nothing changes any more
{ m.useVisitor.getState(); m.visitor.fresh(); const off = m.start(); m.openSized({ does: 'construction', people: 40 }); m.visitor.note({ does: 'construction', size: { people: 40 } }); await new Promise((r) => setTimeout(r, 900)); const people = () => m.useVisitor.getState().demo?.people.map((p) => p.name).join(' ') ?? ''; ok('it stands a second after he said what he does', people().length > 5, people()); m.visitor.step('builds'); m.visitor.said('he', 'My foreman is Dovid'); await new Promise((r) => setTimeout(r, 700)); ok('a name said late is in it', /Dovid/.test(people()), people()); m.visitor.step('demo'); m.visitor.said('he', 'My secretary is Malky'); await new Promise((r) => setTimeout(r, 700)); ok('while it plays it stays the same', !/Malky/.test(people()), people()); off(); m.visitor.fresh(); }
console.log(`his own demonstration: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
