/** What the AI wrote: how each kind is called, how it's written once more in another way, and where it goes when he uses it. */
import type { Written, WrittenFor } from '@/data/more/ai';
import { useStore, type StoreState } from '@/store/useStore';
import { nowIso } from '@/store/base';
import type { ID } from '@/types';
import { mail, post, type Tone } from '../../office/write';
import { makePage } from '../page';
import { pen } from './pen';

type S = StoreState;
export const FOR: Record<WrittenFor, string> = { post: 'Social Planner', blog: 'Blog', funnel: 'Funnel', website: 'Website', email: 'Email', talk: 'Conversation' };
export const forOf = (w: string): WrittenFor | undefined => { const q = w.toLowerCase(); return /post|social|facebook|instagram/.test(q) ? 'post' : /blog|article/.test(q) ? 'blog' : /funnel/.test(q) ? 'funnel' : /site|page|web/.test(q) ? 'website' : /mail/.test(q) ? 'email' : /talk|conversation|answer|text|message|chat/.test(q) ? 'talk' : undefined; };
export const countOf = (x: Pick<Written, 'type' | 'text'>) => (x.type === 'picture' ? 0 : x.text.split(/\s+/).filter(Boolean).length);
/** A long number for the books, always the same one for the same piece. */
export const numberOf = (x: Pick<Written, 'id' | 'at'>) => { let h = 7; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `CA-${(h % 1e8).toString().padStart(8, '0')}`; };
/** What it's about, without "a post about". */
export const aboutOf = (x: Pick<Written, 'ask' | 'text'>) => x.ask.replace(/^(an? )?(post|email|e-?mail|article|text|page|answer|picture)( that asks one question)?,? (about|for|to|on)\s+/i, '').trim() || x.text.split('\n')[0];

/** A short article: the question on top, and an honest answer in five parts. */
function article(s: S, about: string): string {
  const w = about.toLowerCase(), it = s.products.find((p) => p.kind === 'service' && (w.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(w))), what = (it?.name ?? about).replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()), title = /\?$/.test(about) || about.split(' ').length > 4 ? about : `What should you know about ${what}?`;
  return [title, `People call us and ask about ${what} almost every week. Here is what we tell them, in plain words.`, 'Start with what you need, not with what others have. Two people can ask for the same thing and need something different, so we ask a few questions first.', it?.price ? `What does it cost? It starts at $${it.price.toLocaleString('en-US')}. What makes it more is the size, how fast you need it, and what's there already. You get the price in writing before anything starts.` : 'What does it cost? That depends on the size, on how fast you need it, and on what\'s there already. You get the price in writing before anything starts.', 'When is the right time? Earlier than you think. Whoever calls before it gets busy picks the day.', `Still not sure? Ask us. ${s.account.name}, ${s.account.town}, ${s.account.phone}. It costs nothing to ask, and you hear from us the same day.`].join('\n\n');
}
/** The same thing in other words. */
export function otherWords(s: S, x: Pick<Written, 'for' | 'ask' | 'text' | 'ways'>): string {
  const about = aboutOf(x), n = x.ways; if (x.for === 'email') { for (let i = n; i < n + 6; i++) { const m = mail(about, s.account, s.products, i), t = `${m.subject}\n\n${m.body}`; if (t !== x.text) return t; } return `${about[0].toUpperCase()}${about.slice(1)}\n\nHi {first},\n\n${post(about, (['warm', 'offer', 'short'] as Tone[])[n % 3], s.account, s.products, n)}`; }
  if (x.for === 'blog') { if (!x.text) return article(s, about); const [title, ...body] = x.text.split('\n\n'); if (body.length > 2) return [title, `Short: ${post(about, 'short', s.account, s.products, n)}`, ...body.filter((p) => !/^Short: /.test(p))].join('\n\n'); }
  for (let i = n; i < n + 6; i++) { const t = post(about, (['warm', 'short', 'offer'] as Tone[])[i % 3], s.account, s.products, i); if (t !== x.text) return t; } return x.text;
}
export function again(id: ID): Written | undefined { const s = useStore.getState(), x = s.written.find((y) => y.id === id); if (!x) return; s.changeIn('written', id, { ways: x.ways + 1, at: nowIso(), ...(x.type === 'text' ? { text: otherWords(s, x), used: false } : {}) }); s.spendAi('Writing', x.type === 'picture' ? 0.06 : 0.02); return useStore.getState().written.find((y) => y.id === id); }
/** Something new, asked for right here. */
export function writeNew(kind: WrittenFor, about: string, words?: string): Written {
  const s = useStore.getState(), LABEL: Record<WrittenFor, string> = { post: 'A post about', email: 'An email about', blog: 'An article about', funnel: 'A page about', website: 'A page about', talk: 'An answer about' }, ask = `${LABEL[kind]} ${about}`, body = words?.trim() || otherWords(s, { for: kind, ask, text: '', ways: s.written.length % 5 }); s.spendAi('Writing', 0.02); return s.addTo('written', { type: 'text', for: kind, ask, text: body, at: nowIso(), ways: 1 });
}
export function draw(about: string, kind: WrittenFor = 'post'): Written { const s = useStore.getState(); s.spendAi('Writing', 0.06); return s.addTo('written', { type: 'picture', for: kind, ask: `A picture for ${about}`, text: about, at: nowIso(), ways: 1 }); }
/** Puts it where it belongs: a draft post, a draft email, an article, a page, a ready answer. Gives back the page it stands on now. */
export function takeOver(id: ID): { path: string; did: string } | undefined {
  const s = useStore.getState(), x = s.written.find((y) => y.id === id); if (!x) return; const [subject, ...rest] = x.text.split('\n\n'), body = rest.join('\n\n'), kind = x.type === 'picture' ? 'post' : x.for; let ref: ID | undefined, path = '/marketing/email?tab=snippets', did = 'It stands with your ready answers now';
  pen.still = true;
  try {
    if (kind === 'post') { ref = s.addTo('posts', { text: x.type === 'picture' ? '' : x.text, picture: x.type === 'picture' ? x.text : undefined, to: ['facebook', 'instagram'], status: 'draft', at: nowIso(), likes: 0, answers: 0 }).id; path = '/marketing/email?tab=social'; did = 'It stands with your posts now, as a draft'; }
    else if (kind === 'email') { ref = s.addCampaign({ name: x.ask, type: 'email', content: { subject, body: body || subject } }).id; path = '/marketing/email?tab=emails'; did = 'It stands with your emails now, as a draft'; }
    else if (kind === 'blog') { ref = s.addTo('blog', { title: subject, body, published: false, at: nowIso() }).id; path = '/sites?tab=blogs&part=articles'; did = 'It stands with your articles now, not online yet'; }
    else if (kind === 'talk') ref = s.addSnippet(x.ask, x.text).id;
    else { const r = makePage(`A page about ${aboutOf(x)}`); if (!r.id) return; ref = r.id; path = '/ai-studio'; did = 'There\'s a page out of it now, not published yet'; }
  } finally { pen.still = false; }
  s.changeIn('written', id, { used: true, ref }); return { path, did };
}
