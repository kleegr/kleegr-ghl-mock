import type { Invoice, Review } from '@/types';
import { meant } from '../one';
import { fullName } from '../people';
import { Problem, type Args, type Command, type Ctx } from '../types';

/* Reviews, and what goes away, over the records the screens already read. When a module brings its own command with the same name, that one wins. */
const str = (v: unknown) => String(v ?? '').trim();
function theirs(c: Ctx, a: Args, open = true): Invoice { const it = meant(c.store().invoices); if (it) return it; const n = str(a.number || a.which).match(/\d{4}/)?.[0], p = a.who ? c.find(str(a.who)) : null, l = c.store().invoices.filter((x) => (n ? x.number.endsWith(n) : p ? x.contactId === p.id : false) && (!open || x.status !== 'paid')); if (!l.length) throw new Problem(p ? `${fullName(p)} has no open invoice. Should I make one?` : 'Which invoice?'); return l[0]; }

export const commands: Command[] = [
  { name: 'review.ask', does: 'asks a customer for a review, by text', needs: { who: 'name', 'words?': '' }, screen: '/reputation', run(a, c) { const p = c.find(str(a.who)); c.store().requestReview(p.id, { words: str(a.words) || undefined }); return { did: `${fullName(p)} was asked for a review` }; } },
  { name: 'review.answer', does: 'puts an answer under a review', needs: { 'who?': 'who wrote it, none means the worst one without an answer', words: 'the answer, short and calm' }, screen: '/reputation',
    run(a, c) { const it = meant(c.store().reviews), w = str(a.who).toLowerCase(), l = it ? [it] : c.store().reviews.filter((r) => (w ? r.author.toLowerCase().includes(w) : !r.replied)).sort((x: Review, y: Review) => x.rating - y.rating), r = l[0]; if (!r) throw new Problem('No review is waiting.'); c.patch({ reviews: c.store().reviews.map((x) => (x.id === r.id ? { ...x, replied: true, replyText: str(a.words) } : x)) }); return { did: `answer to ${r.author}, ${r.rating} stars: "${str(a.words)}"`, point: { text: r.author } }; } },

];
