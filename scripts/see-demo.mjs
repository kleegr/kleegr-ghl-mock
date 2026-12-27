import { app } from './lib/app.mjs';
const m = await app({ openSized: '@/store/sized', useStore: '@/store/useStore', make: '@/agents/demo', useShow: '@/agents/demo/show', play: '@/agents/demo/show' });
const note = (p) => ({ does: '', trade: '', name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], said: [], ...p });
for (const t of process.argv.slice(2)) {
  const [does, people, places, hurts, who, today, jobs, name] = t.split('|'), told = { does, people: people ? +people : undefined, places: places ? +places : undefined, jobs: jobs ? +jobs : undefined };
  m.openSized(told); const n = note({ does, name: name ?? '', today: today ? today.split(',') : [], size: { people: told.people, places: told.places, jobs: jobs ? +jobs : undefined }, hurts: hurts ? hurts.split(';') : [], people: who ? who.split(',').map((x) => ({ role: x.split(':')[0], name: x.split(':')[1] })) : [], said: [{ who: 'he', text: does + (jobs ? ' projects' : '') }] }), d = m.make(n), c = d.its;
  console.log('\n=== ' + t + ' > ' + c.id + ' | ' + d.title + ' | ' + d.people.map((p) => p.name + ' (' + p.role + ')').join(', ')); m.play.begin(c); let had = 0, lines = 0;
  const news = () => { const s = m.useShow.getState(), l = [...s.cards].reverse(); for (const x of l.slice(had)) console.log('   [' + x.who + '] ' + x.tag + ' / ' + x.title + (x.big ? ' / ' + x.big : '') + (x.rows ? ' / ' + x.rows.map((r) => r.join(': ')).join('; ') : '') + (x.line ? ' / ' + x.line : '') + (x.press ? ' / <' + x.press + '>' : '') + (x.no ? ' <' + x.no + '>' : '')); had = l.length; for (const x of s.chat.slice(lines)) console.log('   ' + (x.from === 'he' ? 'HE: ' : 'US: ') + x.text + (x.paper ? ' {' + x.paper.title + ' / ' + x.paper.line + ' / <' + x.paper.press + '>}' : '')); lines = s.chat.length; };
  if (process.env.LINES) { c.acts.forEach((a) => console.log('  (' + a.who + ') ' + a.say)); continue; }
  news(); for (const a of c.acts) { console.log('  (' + a.who + ') "' + a.say + '"'); m.play.press(a.id); news(); }
}
process.exit(0);
