/** Every text, mail and WhatsApp the trades send, and what comes back, in all five manners. To read, not to pass: TRADE=insurance node scripts/see-answers.mjs */
import { load } from './lib/load.mjs';
const m = await load(`export {useStore} from './src/store/useStore.ts'; export * as live from './src/people/live.ts'; export {people} from './src/people/think.ts'; export {openIndustry} from './src/store/industry.ts'; export {INDUSTRIES} from './src/data/industries/index.ts'; export * as doing from './src/modules/special/doing.ts';`);
const S = () => m.useStore.getState(), out = new Map(), fill = (t, c) => t.replace(/\{first\}/g, c?.firstName ?? 'Moshe').replace(/\{name\}/g, 'Moshe Katz').replace(/\{when\}/g, 'Tuesday at 10:00 AM').replace(/\{business\}/g, S().account.name).replace(/\{day\}/g, 'Tuesday').replace(/\{time\}/g, '10:00 AM').replace(/\{link\}/g, 'www.x.example.com/a').replace(/\{\w+\}/g, 'boiler');
m.people.pace = 0;
for (const x of m.INDUSTRIES.filter((y) => !process.env.TRADE || y.key.includes(process.env.TRADE))) {
  m.openIndustry(x.key); const l = [], c0 = S().contacts[4], add = (from, text, to) => { const c = S().contacts.find((y) => y.id === to) ?? c0; if (text) l.push([from, fill(text, c), c.id]); };
  const p = m.doing.pageNow(); if (p) for (const c of m.doing.cardsOf(p)) for (const y of m.doing.pressesOf(c.id, p)) for (const d of y.does ?? []) if (d.text) add(`press "${y.label}"`, d.text, d.to);
  for (const w of S().workflows ?? S().automations ?? []) for (const s of w.steps ?? []) { const t = s.text ?? s.words ?? s.body; if (t && /text|mail|whats|message|send/i.test(`${s.kind} ${s.channel}`)) add(`runs "${w.name}"`, t); }
  for (const y of S().lists) if (y.tell?.text) add(`list ${y.many}`, y.tell.text); for (const y of S().snippets ?? []) add(`ready "${y.name ?? y.title}"`, y.text ?? y.body ?? y.words);
  const seen = new Set(); console.log(`\n######## ${x.key}: ${l.length}`);
  for (const [from, text, to] of l) { const k = text.replace(/[\d,.$:]+/g, '#').replace(/\b[A-Z]\w+/g, 'X'); if (seen.has(k)) continue; seen.add(k); console.log(`\n${from}\nUS: ${text.replace(/\n+/g, ' / ')}`); const a = new Map(); for (const manner of ['warm', 'short', 'careful', 'busy', 'formal']) { const z = m.live.wouldSay(to, text, 'sms', { manner, said: ['Hello'] }); const w = `${z?.words ?? '(nothing)'}${z?.deed ? ` [${z.deed.do}]` : ''}`; a.set(w, [...(a.get(w) ?? []), manner]); } for (const [w] of a) console.log(`     ${w}`); }
}
process.exit(0);
