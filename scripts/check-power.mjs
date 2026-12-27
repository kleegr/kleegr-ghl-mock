/**
 * What a customer's words hold (src/power/reads.ts): every line the customers write in the examples of all trades, and some nobody prepared. SHOW=1 prints all of it.
 */
import { readFileSync } from 'node:fs';
import { load, ok, end } from './lib/load.mjs';
const { reads } = await load(`export { reads } from '@/power/reads';`);
const show = !!process.env.SHOW, say = (t, x) => reads(t, x).map((b) => `${b.kind}: ${b.put}`).join(' | ');
/** [what he writes, what has to come out, first?, what we asked] */
const MUST = [
  ['Hi, half my kitchen has no power', 'what: Half my kitchen has no power', 1],
  ['14 Maple Lane, any time before 5', 'place: 14 Maple Lane | when: Any time before 5'],
  ['Hi, my water heater is leaking all over the basement', 'what: Water heater is leaking', 1],
  ['Hi, I need four people for Sunday at 7', 'what: Four people | when: Sunday at 7', 1],
  ['Here it is, just took a picture', "paper: Pay stub, it's in", 0, 'Hi Dina, the bank needs one more thing: your last pay stub. A picture is enough.'],
  ['Yes, thanks', ''], ['Yes, please', ''], ['ok', ''], ['Good, do that', ''], ['Love it. Go ahead!', ''], ['Yes, that\'s me. Now is good', ''], ['how much is it', ''],
  ['It broke last night', '', 0], ['We moved here in 1998 and never had a problem', '', 0], ['I have one bookkeeper', '', 0],
  ['My boiler died. 212 Forshay Road, Monsey. I\'m home until 3', 'what: Boiler died | place: 212 Forshay Road, Monsey | when: Until 3', 1],
];
for (const [t, want, first, asked] of MUST) { const got = say(t, { first: !!first, asked, known: ['Water heater, new', 'Outlet or switch', 'Boiler service'] }); ok(`"${t}"`, got === want, `\n     ${got || 'nothing'}\n     should be: ${want || 'nothing'}`); }
const ex = readFileSync('src/data/industries/example.ts', 'utf8'), as = readFileSync('src/data/industries/asked.ts', 'utf8');
const talks = [...ex.matchAll(/\[((?:'(?:[^'\\]|\\.)*',? ?)+)\]/g)].map((m) => [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1].replace(/\\'/g, "'"))).filter((l) => l.some((x) => x.startsWith('> '))), more = as.split('\n').filter((l) => / \| [ocis] /.test(l)).map((l) => { const [, thing, ...r] = l.split(' | '); return { thing: thing.slice(2), l: r.map((x, i) => (i % 2 ? x : `> ${x}`)) }; });
let lines = 0, none = 0;
for (const { l, thing } of [...talks.map((l) => ({ l, thing: '' })), ...more]) {
  let n = 0; for (const [i, x] of l.entries()) { if (!x.startsWith('> ')) continue; const t = x.slice(2), got = reads(t, { first: !n && i < 1, asked: l[i - 1], known: thing ? [thing] : [] }); n += got.length; lines++; if (show) console.log(`${t}\n      ${got.map((b) => `${b.kind}: ${b.put}`).join(' | ') || '-'}`);
    for (const b of got) { ok(`the very words: ${t}`, b.ours || t.slice(b.from, b.to).toLowerCase().includes(b.put.toLowerCase().slice(0, 8)), b.put); ok(`not a novel: ${t}`, b.put.length < 52, b.put); }
    ok(`three at most: ${t}`, got.length < 4); }
  if (!n) { none++; if (show) console.log('   ^^^ NOTHING IN THE WHOLE TALK'); }
}
ok('nearly every talk has something in it', none <= 4, `${none} of ${talks.length + more.length} have nothing`); console.log(`${lines} lines, ${none} talks with nothing`);
end('the words that count');
