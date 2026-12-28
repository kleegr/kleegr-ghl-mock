/**
 * IT BUILDS HIS, PIECE AFTER PIECE (Chaim, Dec 27, 9:02 AM: "One is going to build the actual system"). First what he doesn't need goes out of the menu, then one piece after the other comes into his Kleegr, each out of something he said, and the last
 * one is his own first page. One piece each time it's asked for; it begins on its page at once and takes two to five seconds, so that there's time to say why he needs it. Which pieces: agents/builder.
 */
import { visitor, type Hands } from '../index';
import { decide } from '../builder/decide';
import { opens, whoIs } from '../builder/opens';
import { piecesOf } from '../builder/pieces';
import { homeOf, usualPage } from '../demo/faces';
import { numbers } from '../demo/overview';
import { small } from '../small';
import { S } from './glass';
import type { Beat, Ctx, Notes } from './types';

/** The hands of a piece, out of the ones of the tool. */
export const handsOf = (c: Ctx, n: Notes, k = 0.8, /** His own first page is the last thing he sees, not the first: till then his customers stand there. */ home = '/'): Hands => ({ signal: c.signal, again: false, notes: n, go: (p) => c.go(p === '/' ? home : p), run: async () => ({ ok: false, did: '' }), point: (at) => c.light(typeof at === 'string' ? at : 'id' in at ? { id: at.id } : { text: at.text }),
  wait: (ms) => new Promise((ok, no) => { if (c.signal.aborted) { no(new Error('stopped')); return; } const t = setTimeout(ok, ms * k); c.signal.addEventListener('abort', () => { clearTimeout(t); no(new Error('stopped')); }, { once: true }); }) });
const KIND: Record<string, string> = { pipeline: 'the board', object: 'the list', automation: 'the rule', calendar: 'the calendar', form: 'the form', agent: 'the AI that picks up his phone', bill: 'his bill', sees: 'who sees what', report: 'the page with his numbers', inbox: 'the inbox' };

export function builtOf(n: Notes): Beat[] | null {
  if (!whoIs(n)) return null; opens(n); const d = decide(n), l = piecesOf(d, n); visitor.pieces(l);
  const out = d.less.names.slice(0, 4), pieces = l.map((p, i): Beat => { const c = d.in[i - 1], words = (c?.kind === 'automation' ? [...new Set(c.words.map((w) => w.split(/ ["\u201c]/)[0].trim().replace(/\b([Ii]f) (?:he|she)\b/g, '$1 they')))].slice(0, 4) : c?.words.slice(0, 6) ?? []).filter((w) => !/[{}[\]]/.test(w)).join(', '); const what = i ? `${KIND[c.kind] ?? c.name} ${/^(?:agent|inbox|bill|sees|report)$/.test(c.kind) ? '' : `"${c.name}" `}`.trim() : ''; return { id: p.id, page: i ? p.page : '/contacts', will: () => (i ? `${what} comes into his Kleegr right now, piece after piece${words ? `: ${words}` : ''}` : `everything he does not need leaves his menu right now${out.length ? `: ${out.join(', ')}` : ''}. It is not lost, it waits under "All of Kleegr"`), name: i ? `${KIND[c.kind] ?? ''} ${/^(?:pipeline|object|automation|form|calendar)$/.test(c.kind) ? `"${c.name}"` : ''}`.trim() : 'what he does not need goes away', async do(h) {
    visitor.state(p.id, 'builds'); if (p.way === 'in') (p.menu ?? [p.page]).forEach(small.add); let did = ''; try { did = await p.do(handsOf(h, n, 0.8, i ? '/' : '/contacts')); } catch { /* he went on: all of it stands there at once */ did = 'It stands there now.'; } visitor.state(p.id, did ? 'stands' : 'failed', did); if (!did) return '';
    return i ? `${what} stands in his Kleegr now${words ? `: ${words}` : ''}` : `his menu is small now. Out went${out.length ? `: ${out.join(', ')}` : ' everything he does not need'}. It is not lost, it waits under "All of Kleegr"`; },
    say: () => (i ? `${c.because ? `because he said: "${c.because}". ` : ''}${p.say}` : `he said nothing that needs them, and fewer buttons is what he will like`) }; });
  const own: Beat = { id: 'own', page: '/', name: 'his own first page', async do(c) { usualPage(); small.mine(); await c.go('/'); void numbers(handsOf(c, n)).catch(() => undefined); visitor.whole(); const { w, nums } = homeOf(n), s = S(); return `his whole Kleegr stands there${/^your /i.test(s.account.name) ? '' : `, under the name ${s.account.name}`}: his first page shows ${w.name === 'Today' ? 'today, hour by hour' : w.name.toLowerCase()}${nums.length ? `, ${nums.slice(0, 3).map((x) => `${x.name.toLowerCase()}: ${x.value}`).join(', ')}` : ''}`; }, say: () => d.why || 'every morning he sees his own business here, and nothing else' };
  return [...pieces, own];
}
