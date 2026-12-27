/** One breath (src/power/said.ts), in every trade: the voice note that lies ready comes apart into its pieces, and his assistant really does every one of them. FROM, TO, ONLY, SHOW=1. */
import { readdirSync } from 'node:fs';
import { ok, end } from './lib/load.mjs';
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs');
const m = await app({ INDUSTRIES: '@/data/industries', breath: '@/power/said', pieces: '@/power/said', menuOf: '@/power/said' });
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), show = !!process.env.SHOW, shelf = readdirSync(new URL('../src/data/industries/made/shelf', import.meta.url)).map((f) => `own-${f.replace('.ts', '')}`);
if (P) { P.start?.(); P.people.pace = 0.01; } console.warn = () => {};
const w = 'Put Klein in for Tuesday at 2, let Klein know, tell Weiss we\'re running fifteen minutes late, and remind Luis to call the supplier tomorrow at 10', l = m.pieces(w); ok('four pieces, with their place', l.length === 4 && l.every((p) => w.slice(p.from, p.to).toLowerCase() === p.put.toLowerCase()), l.map((p) => p.put).join(' | '));
ok('one order is one', m.pieces('Put Klein in for Tuesday at 2').length === 1); ok('hello first', m.pieces('Okay, so put Klein in for Tuesday at 2 and tell him')[0]?.put.startsWith('Put Klein'), JSON.stringify(m.pieces('Okay, so put Klein in for Tuesday at 2 and tell him')));
const all = [...m.INDUSTRIES.map((i) => i.key), ...shelf], list = process.env.ONLY?.split(';') ?? all.slice(Number(process.env.FROM ?? 0), Number(process.env.TO ?? all.length)); let four = 0;
for (const key of list) {
  m.openIndustry(key); m.follow?.(); const words = m.breath(), parts = m.pieces(words), n = S().waNotes.length, r = await m.run('whatsapp.ask', {}), a = S().waNotes.slice(n).filter((x) => !x.me); if (parts.length > 3) four++;
  if (show) console.log(`${key}\n   "${words}"\n   ${a.map((x) => `${x.deed?.kind ?? '-'} -> ${m.menuOf(x.go?.path) ?? 'nowhere'}: ${x.body.replace(/\s+/g, ' ').slice(0, 80)}`).join('\n   ')}`);
  ok(`${key}: it goes`, r.ok !== false, r.say); ok(`${key}: three things or more`, parts.length >= 3, words); ok(`${key}: not a novel`, words.length < 190, words.length); ok(`${key}: every one is done`, a.length === parts.length && a.every((x) => x.deed && x.state === 'done'), a.map((x) => `${x.deed?.kind} ${x.state} ${x.body.slice(0, 60)}`).join(' | ')); ok(`${key}: every one has its place in the menu`, a.every((x) => m.menuOf(x.go?.path)), a.map((x) => x.go?.path).join());
}
console.log(`${four} of ${list.length} say four things`); end('one breath');
