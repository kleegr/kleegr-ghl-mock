// Creator Studio, the thinking part: from his words to a picture, and from "make it blue" to the next one.
import { nowIso } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { ID } from '@/types';

export type Size = 'post' | 'story' | 'flyer' | 'wide' | 'slide';
export interface Design { id: ID; name: string; size: Size; look: number; head: string; sub: string; button: string; badge: string; color: string; art: string; /** His own width and height. */ own?: { w: number; h: number }; /** His own picture, small. */ photo?: string; /** The letters of his business, like a logo, in the place of a drawing: a post shows a real photo or none (main chat, Dec 27, 2:39 PM). */ mark?: string; moves?: boolean; /** On a phone's own page (a Reel, a Story, a Status): nothing important where the name on top, the buttons at the right and the words at the foot stand. */ safe?: boolean; star?: boolean; at: string; talk?: { who: 'you' | 'it'; text: string }[] }
export const SIZES: Record<Size, { name: string; w: number; h: number }> = { post: { name: 'Post', w: 1080, h: 1080 }, story: { name: 'Story', w: 1080, h: 1920 }, flyer: { name: 'Flyer', w: 1080, h: 1400 }, wide: { name: 'Banner', w: 1200, h: 628 }, slide: { name: 'Slide', w: 1280, h: 720 } };
/** How big it is: one of the sizes, or his own. */
export const dims = (d: Pick<Design, 'size' | 'own'>): { w: number; h: number } => d.own ?? SIZES[d.size];
export const COLORS: Record<string, string> = { blue: '#155eef', navy: '#1e3a8a', green: '#067647', teal: '#0e7490', purple: '#6938ef', red: '#c01048', orange: '#e04f16', gold: '#b54708', yellow: '#ca8504', pink: '#dd2590', black: '#101828', gray: '#475467', brown: '#7a2e0e' };
export const LOOKS = 6;

const Big = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w), small = (w: string) => w.replace(/[.!?]+$/, '').trim();
const S = () => useStore.getState(), KEY = 'studio.list', newId = () => `d${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
/** What he'd put on a picture: the things he sells, in his own order, not the first talk or the fee for coming. */
const goods = (s: StoreState) => { const l = s.products.filter((p) => p.name.length < 34), good = l.filter((p) => !/estimate|\btalk|letter|\bcall|today|\bfee\b|visit|check|consult|first|deposit|hour|apprais|\bcomes?\b/i.test(p.name)); return (good.length > 2 ? good : l).slice(0, 6).map((p) => ({ ...p, name: p.name.split(',')[0] })); };
/** A lawyer, a doctor or a lender doesn't shout "15% off". */
export const calm = (s: StoreState) => /mortgage|loan|lend|\blaw\b|lawyer|attorney|legal|insur|doctor|dent|medical|clinic|therap|account|tax|non-?profit|charit|school|tutor/i.test(s.account.trade);
export const mainThing = (s: StoreState) => goods(s)[0]?.name.toLowerCase() ?? 'our work';
/** What stands there before he makes any: three, about what he sells. */
function first(s: StoreState): Design[] {
  const g = goods(s), a = s.account, day = (n: number) => new Date(Date.now() - n * 864e5).toISOString(), l: Partial<Design>[] = [{ head: g[1]?.name ?? a.trade, sub: `Now at ${a.name}`, button: 'Book a time', look: 0, size: 'post' }, { head: "We're hiring", sub: `Come work with ${a.name}`, button: `Call ${a.phone}`, look: 3, size: 'story', color: COLORS.navy, star: true }, { head: `Thank you, ${a.town}`, sub: 'For every call and every kind word', button: a.name, look: 2, size: 'post' }];
  return l.map((x, i) => ({ id: `first${i}`, name: x.head!, size: 'post', look: 0, head: '', sub: '', button: '', badge: '', color: a.color, art: `${g[i]?.name ?? ''} ${a.trade}`, at: day(i * 3 + 1), ...x }) as Design);
}
export function listOf(s: StoreState): Design[] { const v = s.prefs.find((p) => p.id === KEY)?.value; if (typeof v === 'string') try { return JSON.parse(v) as Design[]; } catch { /* the first ones */ } return first(s); }
export const setList = (l: Design[]) => S().setPref(KEY, JSON.stringify(l));
export const put = (d: Design) => { const l = listOf(S()); setList(l.some((x) => x.id === d.id) ? l.map((x) => (x.id === d.id ? d : x)) : [d, ...l]); return d; };
export const change = (id: ID, x: Partial<Design>) => setList(listOf(S()).map((d) => (d.id === id ? { ...d, ...x, at: nowIso() } : d)));
export const drop = (id: ID) => setList(listOf(S()).filter((d) => d.id !== id));

/** The ready ones, in the words of his trade. */
export function templates(s: StoreState): Design[] {
  const g = goods(s), a = s.account, n = (i: number) => g[i % Math.max(1, g.length)]?.name ?? a.work.many, call = `Call ${a.phone}`, said = s.reviews.filter((r) => r.rating === 5).map((r) => r.text.split(/(?<=[.!])\s/)[0]).filter((w) => w.length > 12 && w.length < 60)[0] ?? 'They did what they said.', l: [string, string, string, string, string, number, string, Size][] = [
    calm(s) ? ['A free first talk', 'Ask us first', `A free first talk at ${a.name}`, call, 'FREE', 0, a.color, 'post'] : ["This week's special", "This week's special", `Save on your next ${a.work.one.toLowerCase()}`, 'Book now', 'SAVE 15%', 0, a.color, 'post'], ['Now booking', 'Now booking', `${n(0)}, this month`, call, '', 3, COLORS.navy, 'story'], ["We're hiring", "We're hiring", 'Good pay, good people, close to home', 'Come talk to us', '', 4, COLORS.orange, 'flyer'], [`New: ${n(2)}`, `New: ${n(2)}`, `Ask us about it. ${a.name}`, 'See it', 'NEW', 5, COLORS.teal, 'post'],
    ['Five stars', `"${said}"`, 'A customer of ours', a.name, '', 2, COLORS.gold, 'post'], ['Send a friend', 'Send a friend', 'You both get something off the next one', 'Ask us how', '$50', 1, COLORS.purple, 'post'], ['Open till 9', 'Open till 9 this week', `${a.street}, ${a.town}`, call, '', 0, COLORS.green, 'story'], ['Banner for the site', n(3), `Done right, by ${a.name}`, 'Get a price', '', 1, a.color, 'wide']];
  return l.map(([name, head, sub, button, badge, look, color, size], i) => ({ id: `ready${i}`, name, head, sub, button, badge, look, color, size, art: `${head} ${n(i)} ${a.trade}`, at: nowIso() }));
}

const sizeIn = (w: string): Size | undefined => (/\bstor(y|ies)\b|\bstatus\b|\breel\b/.test(w) ? 'story' : /\bflyers?\b|\bposter\b|\bprint/.test(w) ? 'flyer' : /\bbanner\b|\bwide\b|\bcover\b|\bheader\b/.test(w) ? 'wide' : /\bslides?\b|\bpresentation\b/.test(w) ? 'slide' : /\bpost\b|\bsquare\b|\bpicture\b|\bad\b/.test(w) ? 'post' : undefined);
const priceIn = (w: string) => { const pct = w.match(/(\d{1,2})\s?(%|percent)/i), usd = w.match(/\$\s?\d[\d,.]*\d|\$\s?\d/); return pct ? `SAVE ${pct[1]}%` : usd ? (/\boff\b/i.test(w) ? `${usd[0]} OFF` : usd[0]) : ''; };
const colorIn = (w: string) => Object.keys(COLORS).find((c) => new RegExp(`\\b${c}\\b`).test(w));
/** The words of the picture out of what he asked for. */
export function wordsOf(ask: string, s: StoreState): Pick<Design, 'head' | 'sub' | 'button' | 'badge' | 'art'> {
  const w = ask.toLowerCase(), a = s.account, call = `Call ${a.phone}`, p = s.products.find((x) => w.includes(x.name.toLowerCase())) ?? s.products.find((x) => x.name.toLowerCase().split(/\W+/).some((k) => k.length > 4 && w.includes(k))), said = ask.match(/["“](.+?)["”]/)?.[1] ?? ask.match(/\b(?:says?|saying|with the words)[: ]+(.+)$/i)?.[1], badge = priceIn(ask), art = `${ask} ${p?.name ?? ''} ${a.trade}`;
  if (said) return { head: Big(small(said)), sub: a.name, button: call, badge, art };
  if (/\bhir(e|ing)\b|\bworkers?\b|\bjoin (us|our)\b|looking for (people|help)/.test(w)) return { head: "We're hiring", sub: `Come work with ${a.name}`, button: call, badge, art };
  if (/\bthank/.test(w)) return { head: `Thank you, ${a.town}`, sub: `From all of us at ${a.name}`, button: a.phone, badge, art };
  if (/\bnew (store|office|location|place)\b|\bopening\b|we('re| are) open/.test(w)) return { head: "We're open", sub: `${a.street}, ${a.town}`, button: 'Come in', badge, art };
  if (/\breview|\bstars?\b/.test(w)) return { head: 'How did we do?', sub: 'It takes one minute, and it helps us a lot', button: 'Write a review', badge, art };
  if (/\bfriend|\brefer/.test(w)) return { head: 'Send a friend', sub: 'You both get something off the next one', button: 'Ask us how', badge, art };
  const plain = small(ask.replace(/^(please\s+)?(can you\s+)?(make|create|design|draw|build|i (need|want)|give)( me| us)?\s*/i, '').replace(/^(an?|the|some)\s+/i, '').replace(/\b(picture|post|flyer|poster|story|banner|slide|ad|video( clip)?|design|image)\b\s*(for|about|of|on|with)?\s*/gi, '').replace(/\b(in|with)\s+(dark |light )?(blue|navy|green|teal|purple|red|orange|gold|yellow|pink|black|gray|brown)\b/gi, '').replace(/\$?\d[\d,.]*\s?(%|percent)?\s*off\b/gi, '').replace(/\d{1,2}\s?(%|percent)/gi, '').replace(/^(our|the|my|an?)\s+/i, '').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '').replace(/(,\s*)+/g, ', ')), off = /\b(sale|special|deal|discount|offer|off)\b/.test(w);
  const bare = off && (!plain || /^(\w+ )?(sale|special|deal|discount|offer)s?$/i.test(plain));
  return { head: Big(p ? (off ? `${p.name} special` : p.name) : bare ? "This week's special" : plain.split(' ').slice(0, 7).join(' ') || a.trade), sub: bare ? `Only at ${a.name}` : off ? `This week only at ${a.name}` : `Done right, by ${a.name}`, button: off ? 'Book now' : call, badge, art };
}
/** Three ways to say it, the first one stands in the middle. */
export function fromWords(ask: string, kind?: { moves?: boolean; size?: Size }): Design[] {
  const s = S(), w = wordsOf(ask, s), low = ask.toLowerCase(), c = colorIn(low), size = kind?.size ?? sizeIn(low) ?? (kind?.moves ? 'story' : 'post'), base = [...ask].reduce((n, x) => n + x.charCodeAt(0), 0) % LOOKS, others = [COLORS.navy, COLORS.purple, COLORS.teal, COLORS.orange].filter((x) => x !== s.account.color);
  return [0, 1, 2].map((i) => ({ id: newId() + i, name: w.head, size, look: (base + i * 2) % LOOKS, ...w, color: c ? COLORS[c] : i < 2 ? s.account.color : others[base % others.length], moves: kind?.moves || /\bvideo|\bmov(es|ing)\b/.test(low) || undefined, at: nowIso(), talk: [{ who: 'you' as const, text: ask }, { who: 'it' as const, text: 'Here are three. Pick one below, or tell me what to change.' }] }));
}
/** "make it green", "bigger price", "the headline should say…": what changes, and what it answers. */
export function tell(d: Design, words: string): { change: Partial<Design>; answer: string } {
  const s = S(), w = words.toLowerCase(), c = colorIn(w), size = sizeIn(w), badge = priceIn(words), x: Partial<Design> = {}, did: string[] = [], said = words.match(/["“](.+?)["”]/)?.[1] ?? words.match(/\b(?:to|say|says|read|reads|with|:)\s+(.+)$/i)?.[1];
  if (c) { x.color = COLORS[c]; did.push(`it's ${c} now`); }
  if (size && size !== d.size && !/headline|button/.test(w)) { x.size = size; x.own = undefined; did.push(`it's a ${SIZES[size].name.toLowerCase()} now`); }
  if (/\b(no|without|remove|take (off|out)|drop)\b.*\b(price|badge|bubble|percent|circle)\b/.test(w)) { x.badge = ''; did.push('the price is off'); } else if (badge) { x.badge = badge; did.push(`it says ${badge}`); }
  if (/\bbutton\b/.test(w) && said) { x.button = Big(small(said)); did.push(`the button says "${x.button}"`); }
  else if (/\b(under|below|second line|small (words|line))\b/.test(w) && said) { x.sub = Big(small(said)); did.push('the line under it is new'); }
  else if (said && (/["“]/.test(words) || (!c && /\b(headline|title|big words|heading|it should say|change the words|write)\b/.test(w)))) { x.head = Big(small(said)); x.name = x.head; did.push(`the headline says "${x.head}"`); }
  if (/\bshorter|less (words|text)\b/.test(w)) { x.head = d.head.split(' ').slice(0, Math.max(2, Math.ceil(d.head.split(' ').length / 2))).join(' '); x.sub = d.sub.split(/[.,]/)[0]; did.push('it has fewer words'); }
  if (/\b(another|other|different|new) (look|one|way|layout|style|design)\b|don'?t like|something else/.test(w)) { x.look = (d.look + 1) % LOOKS; did.push('here is another look'); }
  if (/\b(move|moves|moving|video|animate)\b/.test(w)) { x.moves = !/\b(stop|don'?t|no)\b/.test(w); did.push(x.moves ? 'it moves now' : 'it stands still now'); }
  if (/\b(phone|number|call)\b/.test(w) && !x.button && /\b(put|add|show)\b/.test(w)) { x.button = `Call ${s.account.phone}`; did.push('your number is on it'); }
  if (!did.length) { const n = wordsOf(words, s); if (n.head.toLowerCase() !== d.head.toLowerCase()) { Object.assign(x, { head: n.head, sub: n.sub, button: n.button, art: n.art, name: n.head }); did.push('new words, the same look'); } }
  return { change: x, answer: did.length ? `${Big(did.join(', and '))}.` : 'Tell me a color, a size, a price, or what it should say.' };
}
/** Into a post that waits, with this picture on it. */
export function intoPost(d: Design) { const s = S(), at = new Date(Date.now() + 864e5); at.setHours(10, 0, 0, 0); put(d); return s.addTo('posts', { text: `${d.head}. ${d.sub}. ${/^call/i.test(d.button) ? d.button : `${d.button}: ${s.account.phone}`}`, to: ['facebook', 'instagram'], picture: `design:${d.id}`, status: 'draft', at: at.toISOString(), likes: 0 } as never) as { id: ID }; }
export function intoMedia(d: Design) { put(d); return S().addTo('files', { name: `${d.name}.png`, folder: 'Designs', kind: 'picture', kb: 240, at: nowIso(), look: `design:${d.id}` }); }
