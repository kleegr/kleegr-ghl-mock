/**
 * The picture of a post and the film of a Reel, made out of what it's about (CHANNELS, TONIGHT.md point 4). Never a person in it, only things, words and his colors, drawn by Creator Studio.
 * A film is kept as words ("film:Boiler service"), so it costs nothing, plays everywhere at once and needs no internet. art.ts only says what stands on it, film.tsx draws it.
 */
import { roll } from '@/data/rand';
import { calm, mainThing, type Design, type Size } from '@/modules/studio/make';
import { NOWHERE } from '@/data/general';
import type { StoreState } from '@/store/useStore';

export type Of = Pick<StoreState, 'account' | 'products' | 'reviews'>;
export const isFilm = (src?: string) => !!src && src.startsWith('film:');
export const filmOf = (words: string) => `film:${about(words) || 'our work'}`;
const Big = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w), bare = (w: string) => w.replace(/^film:/, '');
/** "a Reel about our boiler installs" is about boiler installs, and a file is about what it's called. */
export function about(words: string): string {
  return bare(words).replace(/\.(jpe?g|png|webp|gif|mp4|mov|webm)$/i, '').replace(/^(?:please )?(?:make|post|write|create|do)\s+/i, '').replace(/^(?:me |us )?(?:an?|the|some|one|our|my)\s+/i, '').replace(/^(?:short |quick |new |nice )*(?:instagram|facebook|tik ?tok|youtube)?\s*(?:reels?|posts?|stor(?:y|ies)|videos?|films?|clips?|pictures?|photos?)\s*(?:about|of|on|for|with|showing)?\s*/i, '').replace(/^(?:our|my|the|an?)\s+/i, '').replace(/\s+/g, ' ').trim();
}
const sentence = (t: string) => (t.split(/(?<=[.!?])\s|\n/)[0] ?? '').trim();
const cut = (t: string, most: number) => { if (t.length <= most) return t; const l: string[] = []; for (const w of t.split(' ')) { if ([...l, w].join(' ').length > most) break; l.push(w); } return (l.join(' ') || t.slice(0, most)).replace(/[,;:]$/, '').replace(/\s(?:and|or|the|a|an|of|to|for|in|on|with|is|are|we|you|your|our)$/i, ''); };
/** One line that makes somebody stop: his own first sentence when it's short, else what it's about. */
export function hook(words: string, text = ''): string { const a = about(words), s = sentence(text).replace(/[.]$/, ''); return s && s.length <= 38 ? s : a.length > 2 && a.length <= 38 ? Big(a) : a.length > 38 ? Big(cut(a, 38)) : Big(cut(s, 38)) || 'Look at this'; }
/** "10% off" and "$99" get the yellow circle. */
export const badge = (w: string) => { const pct = w.match(/(\d{1,2})\s?(?:%|percent)/i), usd = w.match(/\$\s?\d[\d,.]*\d|\$\s?\d/); return pct ? `SAVE ${pct[1]}%` : usd ? usd[0].replace(/\s/g, '') : ''; };
const plain = (h: string, b: string) => (b ? Big(h.replace(/\b(?:get |save )?\d{1,2}\s?(?:%|percent)(?:\s*off)?\b/gi, '').replace(/\$\s?\d[\d,.]*\d?/g, '').replace(/^\s*(?:on|off|for|the)\b\s*/i, '').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '')) || h : h);
/** What he sells that these words are about. */
const goods = (w: string, s: Of) => { const low = w.toLowerCase(); return s.products.find((p) => low.includes(p.name.toLowerCase())) ?? s.products.find((p) => p.name.toLowerCase().split(/\W+/).some((k) => k.length > 4 && !/^(first|today|visit|quick|every|small|large|whole|check|price|house|other|night|month|years?|hours?)$/.test(k) && low.includes(k.replace(/s$/, '')))); };
const id = (w: string) => { let n = 7; for (const c of w) n = (n * 31 + c.charCodeAt(0)) % 1679616; return n.toString(36); };
const said = (s: Of) => { const l = s.reviews.filter((r) => r.rating === 5).map((r) => r.text.split(/(?<=[.!])\s/)[0]).filter((w) => w.length > 12 && w.length < 60); return l.find((w) => /thank|love|nice|perfect|fast|quick|clean|honest|great|good|happy|best|recommend|wonder|amaz|easy|fair|same day|on time|minutes|fixed|works|never/i.test(w)); };

/** What of his a post is about, by its short name: "outlet or switch". Nothing when it's about something else. */
export function topic(p: { text: string; picture?: string }, s: Of): string | undefined { const x = goods(`${p.text} ${p.picture?.startsWith('design:') ? '' : bare(p.picture ?? '')}`, s)?.name.split(',')[0]; return x && !/\?|\b(?:hurts|talk|look|your|my|rent|somebody|me|month)\b|^(?:no|one|only)\b/i.test(x) ? (/^[A-Z][a-z]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x) : undefined; }
const at = (a: Of['account']) => (a.town && a.town !== NOWHERE ? `${a.name}, ${a.town}` : a.name);
/** One picture. The same words always give the same one. */
export function artFor(src: string, text: string, size: Size, s: Of): Design {
  const a = s.account, b = badge(`${src} ${text}`), h = /^logo\b/i.test(src) ? a.name : plain(hook(src, about(src).length > 2 ? '' : text), b), p = goods(`${src} ${text}`, s), look = [0, 4, 3, 1, 5][Math.floor(roll(`look${src}${text.slice(0, 20)}`) * 5)];
  return { id: `a${id(`${size}${src}${text.slice(0, 40)}`)}`, name: h, size, look, safe: size === 'story', head: h, sub: p && !h.toLowerCase().includes(p.name.toLowerCase().split(' ')[0]) ? p.name : at(a), button: `Call ${a.phone}`, badge: b, color: a.color, art: `${src} ${p?.name ?? ''} ${a.trade}`, mark: a.logoText, at: '' };
}
/** The film: it stops somebody, says what it is, lets a customer talk, and tells what to do. About ten seconds. */
export function scenes(src: string, text: string, s: Of): Design[] {
  const a = s.account, w = `${bare(src)} ${text}`, b = badge(w), p = goods(w, s), h = plain(hook(src, text), b), r = said(s), art = `${bare(src)} ${p?.name ?? ''} ${a.trade}`, k = id(w.slice(0, 90)), base = { size: 'story' as const, badge: '', button: '', color: a.color, art, mark: a.logoText, at: '', moves: true, safe: true }, main = Big(mainThing(s as StoreState)), same = (x: string) => x.toLowerCase() === h.toLowerCase(), what = p && !same(p.name.split(',')[0]) ? p.name.split(',')[0] : !same(main) ? main : p?.kind === 'product' ? 'In the store now' : 'One call, and it\'s done';
  return [
    { ...base, id: `f${k}0`, name: h, look: 3, head: h, sub: at(a), badge: b },
    { ...base, id: `f${k}1`, name: what, look: 0, head: Big(what), sub: p && p.price > 0 && !b ? `$${Math.round(p.price).toLocaleString('en-US')}${p.kind === 'product' ? '' : ', and you know it before we start'}` : calm(s as StoreState) ? 'Every question gets an answer' : a.town === NOWHERE ? a.name : `In ${a.town} and all around` },
    ...(r ? [{ ...base, id: `f${k}2`, name: 'What they say', look: 2, head: `"${r}"`, sub: 'A customer of ours' }] : []),
    { ...base, id: `f${k}3`, name: 'The end', look: 4, head: 'Call or write us', sub: 'We answer, also at night', button: a.phone },
  ];
}
