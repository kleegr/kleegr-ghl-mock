/**
 * IT BUILDS HIS, PIECE AFTER PIECE, ON THE REAL PAGES (Chaim, Dec 27, 8:46 PM: "The main system should always be in the center, nothing else, just the main system. I want to see our own system"). Kleegr stays exactly as it is, with its own menu,
 * its own pages and its own colors: what comes in is his. His customers stand in Contacts, what comes in stands in Conversations, his jobs on the board in Opportunities, his week in Calendars, the rule against what goes wrong by him in Automation, his
 * bills in Payments, and last the Dashboard counts all of it. One piece each time it's asked for; it begins on its page at once and takes two to five seconds, so that there's time to say why he needs it. Which pieces: agents/builder.
 */
import { visitor, type Hands } from '../index';
import { decide, everyOf } from '../builder/decide';
import { opens, whoIs } from '../builder/opens';
import { piecesOf } from '../builder/pieces';
import { all, rise } from '@/acts/build/raise';
import { usualPage } from '../demo/faces';
import { numbers } from '../demo/overview';
import { notFor } from '../profile/read';
import { S } from './glass';
import type { Beat, Ctx, Notes } from './types';

/** The hands of a piece, out of the ones of the tool. */
export const handsOf = (c: Ctx, n: Notes, k = 0.8, /** The Dashboard is the last thing he sees, not the first: till then his customers stand there. */ home = '/'): Hands => ({ signal: c.signal, again: false, notes: n, go: (p) => c.go(p === '/' ? home : p), run: async () => ({ ok: false, did: '' }), point: (at) => c.light(typeof at === 'string' ? at : 'id' in at ? { id: at.id } : { text: at.text }),
  wait: (ms) => new Promise((ok, no) => { if (c.signal.aborted) { no(new Error('stopped')); return; } const t = setTimeout(ok, ms * k); c.signal.addEventListener('abort', () => { clearTimeout(t); no(new Error('stopped')); }, { once: true }); }) });
const KIND: Record<string, string> = { pipeline: 'the board', automation: 'the rule', calendar: 'the calendar', form: 'the form', agent: 'the AI that picks up his phone', bill: 'his bill', sees: 'who sees what', report: 'the page with his numbers', inbox: 'the inbox' };

/** His own lists and pages of numbers are no page of the real Kleegr: what's in them stands on the board, in the calendar and on the Dashboard. */
const REAL = new Set(['pipeline', 'automation', 'inbox', 'calendar', 'form', 'agent', 'bill', 'sees']);
export function builtOf(n: Notes): Beat[] | null {
  if (!whoIs(n)) return null; opens(n); const d = decide(n), its = d.in.filter((c) => REAL.has(c.kind) && (c.kind !== 'form' || !!c.because) && !/^\/(?:lists|own|special)\b/.test(c.page)), skips = notFor(n);
  /* four of them: what answers his own words first, then his week and his bills, which everybody has */ for (const kind of ['inbox', 'pipeline', 'bill', 'calendar', 'automation']) { if (its.length >= 4 || its.some((c) => c.kind === kind) || skips.includes(kind as never)) continue; const c = everyOf(n).find((x) => x.kind === kind && !n.no.length); if (c) its.push(c); }
  const l = piecesOf({ ...d, in: its }, n).slice(1); visitor.pieces(l);
  const pieces = l.map((p, i): Beat => { const c = its[i], words = (c.kind === 'automation' ? [...new Set(c.words.map((w) => w.split(/ ["\u201c]/)[0].trim().replace(/\b([Ii]f) (?:he|she)\b/g, '$1 they')))].slice(0, 4) : c.words.slice(0, 6)).filter((w) => !/[{}[\]]/.test(w)).join(', '), what = `${KIND[c.kind] ?? c.name} ${/^(?:agent|inbox|bill|sees)$/.test(c.kind) ? '' : `"${c.name}" `}`.trim();
    return { id: p.id, page: p.page, will: () => `${what} fills up with his things right now, piece after piece${words ? `: ${words}` : ''}`, name: `${KIND[c.kind] ?? ''} ${/^(?:pipeline|automation|form|calendar)$/.test(c.kind) ? `"${c.name}"` : ''}`.trim(), async do(h) {
      visitor.state(p.id, 'builds'); let did = ''; try { did = await p.do(handsOf(h, n, 0.8, '/contacts')); } catch { /* he went on: all of it stands there at once */ did = 'It stands there now.'; } visitor.state(p.id, did ? 'stands' : 'failed', did); return did ? `${what} stands in his Kleegr now${words ? `: ${words}` : ''}` : ''; },
      say: () => `${c.because ? `because he said: "${c.because}". ` : ''}${p.say}` }; });
  const names = () => { const s = S(), l_ = s.contacts.filter((c) => c.firstName && /^[A-Z]/.test(c.lastName ?? '')).slice(0, 3).map((c) => `${c.firstName} ${c.lastName}`); return `${l_.join(', ')} and ${Math.max(0, s.contacts.length - l_.length)} more`; }, called = () => { const w = S().account.name; return /^your /i.test(w) ? '' : `, "${w}" stands on top`; };
  const first: Beat = { id: 'his', page: '/contacts', name: 'his customers', will: () => `his customers come into his Kleegr right now: ${names()}`, async do(c) { await c.go('/contacts'); all('[data-shell] main tbody tr').slice(0, 16).forEach((e, i) => rise(e, i * 45, 18)); await c.light('[data-shell] main table'); return `it is his Kleegr now${called()}, and his customers stand in it: ${names()}`; }, say: () => 'everything that was ever said, promised or paid stands on the page of that one customer' };
  const own: Beat = { id: 'own', page: '/', name: 'all of it counted on the Dashboard', async do(c) { usualPage(); await c.go('/'); void numbers(handsOf(c, n)).catch(() => undefined); visitor.whole(); const s = S(), open = s.opportunities.filter((o) => o.status === 'open'), owed = s.invoices.filter((v) => v.status === 'sent' || v.status === 'overdue'), usd = (x: number) => `$${Math.round(x).toLocaleString('en-US')}`; return `his whole Kleegr stands there${called()}. The Dashboard counts it: ${open.length} open ones on the board, worth ${usd(open.reduce((t, o) => t + (o.monetaryValue || 0), 0))}, and ${usd(owed.reduce((t, v) => t + v.total, 0))} still to come in`; }, say: () => d.why || 'one look in the morning, and you know how the business stands' };
  return [first, ...pieces, own];
}
