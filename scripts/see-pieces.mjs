/** What gets built for somebody, in rows as he reads it: node scripts/see-pieces.mjs 'does|people|jobs|places|hurts ; hurts|name' */
import { app } from './lib/app.mjs';
const m = await app({ opens: '@/agents/builder/opens', decide: '@/agents/builder/decide', saysOf: '@/agents/builder/decide', readsOf: '@/agents/builder/decide', beats: '@/agents/lines', takes: '@/agents/lines', brief: '@/agents/lines', make: '@/agents/demo', openSized: '@/store/sized' });
for (const w of process.argv.slice(2)) {
  const [does, people, jobs, places, hurts, name] = w.split('|'), n = { does, trade: '', name: name ?? '', size: { ...(people ? { people: +people } : {}), ...(jobs ? { jobs: +jobs } : {}), ...(places ? { places: +places } : {}) }, people: [], today: [], hurts: hurts ? hurts.split(';').map((x) => x.trim()) : [], yes: [], no: [], said: [{ who: 'he', text: does }] };
  m.opens(n); const d = m.decide(n), r = m.readsOf(d.in, n); console.log(`\n== ${w}\nless ${JSON.stringify(m.beats(m.brief(d.less.say)))}`);
  d.in.forEach((c, i) => console.log(c.first ?? ' ', c.kind.padEnd(10), c.name.padEnd(28), `${(m.takes(r[i]) / 1000).toFixed(1)}s`, JSON.stringify(m.beats(r[i])))); console.log('ideas', d.ideas.map((c) => c.idea.name).join(', '));
  if (process.env.DEMO) for (const s of m.make(n).scenes) console.log('  ', s.id.padEnd(8), `${(m.takes(m.brief(s.say)) / 1000).toFixed(1)}s`, JSON.stringify(m.beats(m.brief(s.say))));
}
process.exit(0);
