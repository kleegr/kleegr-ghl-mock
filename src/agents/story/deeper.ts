/**
 * A STORY FOR A TRADE NOBODY PREPARED, written by the deeper one while all of Kleegr goes by (Chaim, Dec 25, 1:09 AM: a business we have nothing for, "he should still be able to show him"). Ours out of his own list stands there from the first second
 * (made.ts, pattern) and stays when nobody is there, when it's too slow, or when what came back isn't good enough. It writes the customer, the words and the bill; the page, the board and the hour stay ours. Its words: server/nw/deep-demo.txt, job B.
 */
import { deep } from '@/assistant/server';
import { S } from './glass';
import { keyOf, pattern, preparedFor, wrote } from './made';
import type { Card } from './told';
import type { Notes } from '../index';
import type { Tale } from './types';

interface Answer { says?: unknown; about?: unknown; answer?: unknown; yes?: unknown; card?: unknown; title?: unknown; minutes?: unknown; later?: unknown; done?: unknown; bill?: unknown; stars?: unknown; say?: unknown }
/** For one visitor: once when he says what he does, and once more when he tells how it goes by him or what bothers him. A cent or two each. */ const MOST = 2;
let times = 0, last = '', stop = new AbortController();
const NEVER = /\b(?:CRM|API|pipeline|opportunit(?:y|ies)|trigger|solution|optimi[sz]e\w*|streamline\w*|seamless|powerful|module|automatic\w*|guarantee\w*|dashboard|leads?|clients?|AI|Shabbos|Saturday|Friday|Monday|Tuesday|Wednesday|Thursday|Sunday|died|sick|police|hospital|undefined|null)\b|[<>[\]]|https?:|\u2026/i;
const PERSON = /\b(?:he|she|him|her|his|hers)\b/i, HOLES = /\{(?!last\}|first\}|who\}|when\}|sum\})|\{\w*$/;
const str = (x: unknown): string => (typeof x === 'string' ? x.replace(/\s+/g, ' ').replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/'/g, '\u2019').trim() : '');
const good = (t: string, most: number, least = 3): boolean => t.length >= least && t.length <= most && !NEVER.test(t) && !PERSON.test(t) && !HOLES.test(t);
const bare = (t: string): string => t.replace(/[.\s]+$/, '');

function billOf(a: Answer): Tale['bill'] {
  const out: Tale['bill'] = [];
  for (const x of (Array.isArray(a.bill) ? a.bill : []).slice(0, 3)) {
    const [w, p, q] = Array.isArray(x) ? x : [], n = str(w), price = Math.round(Number(p) * 100) / 100, many = Math.round(Number(q ?? 1)) || 1;
    if (good(n, 40) && price > 0 && price < 100_000 && many > 0 && many < 2000) out.push(many > 1 ? [n, price, many] : [n, price]);
  }
  return out;
}
/** Its answer, held against what one can show. Something small that doesn't hold: ours stays there. No good message, answer or bill: all of ours stays. */
export function sound(a: Answer | undefined, base: Tale): Tale | undefined {
  if (!a || typeof a !== 'object') return undefined;
  const says = str(a.says), answer = str(a.answer), yes = str(a.yes), card = bare(str(a.card)), title = bare(str(a.title)), bill = billOf(a);
  if (!good(says, 150, 12) || !good(answer, 170, 12) || !good(yes, 80) || !good(card, 46) || !good(title, 52) || !bill.length) return undefined;
  /* it says one price and bills another */ const sum = bill.reduce((s, [, p, q = 1]) => s + p * q, 0), told = [...answer.matchAll(/\$(\d[\d,]*(?:\.\d+)?)/g)].map((x) => Number(x[1].replace(/,/g, ''))); if (told.length && !told.some((x) => Math.abs(x - sum) < 1 || bill.some(([, p]) => Math.abs(p - x) < 1))) return undefined;
  /* an hour of its own is another one than the one in the calendar */ if (!/\{when\}/.test(answer) && /\b(?:today|tomorrow|at \d|o\u2019clock|AM|PM)\b/i.test(answer)) return undefined;
  const facts = Object.entries(a.about && typeof a.about === 'object' ? (a.about as Record<string, unknown>) : {}).map(([k, v]) => [str(k), bare(str(v))]).filter(([k, v]) => good(k, 16, 2) && good(v, 34, 1)).slice(0, 2);
  const l = (Array.isArray(a.say) ? a.say : []).map((x) => bare(str(x))), seven = l.length === 7 ? l : [], minutes = Number(a.minutes), later = bare(str(a.later)).toLowerCase(), done = bare(str(a.done)), stars = str(a.stars);
  return {
    ...base, id: 'deep', in: { way: 'whatsapp', says, about: facts.length ? Object.fromEntries(facts) : { Wants: card.replace(/, ?\{last\}$/, '') } }, answer, yes, card: /\{last\}/.test(card) ? card : `${card}, {last}`, bill,
    has: { ...base.has, title, ...(minutes >= 15 && minutes <= 180 ? { minutes: Math.round(minutes / 15) * 15 } : {}) }, ...(good(later, 30) ? { later } : {}), ...(good(done, 90) ? { done } : {}),
    end: { stars: good(stars, 130, 8) ? stars : 'stars' in base.end ? base.end.stars : 'I asked, and I had an answer in one minute.' },
    say: base.say.map((x, i) => (seven[i] && good(seven[i], 130, 8) ? seven[i] : x)) as Tale['say'],
  };
}
/** He's gone, or somebody new. */
export const unwrote = (): void => { stop.abort(); wrote.clear(); times = 0; last = ''; };
/** Something new on his card: is it a trade nobody prepared, somebody writes his customer now. True: a better one lies there. */
export async function thinksUp(c: Card & { how?: string }, said: string[] = []): Promise<boolean> {
  const s = S(), key = keyOf(), n = { does: c.does, name: c.company, size: {}, people: [], today: c.uses, hurts: c.troubles, yes: [], no: [], said: [] } as unknown as Notes;
  if (!c.does || !c.trade || !key || preparedFor(n)) return false;
  const now = [key, c.how ?? '', c.troubles[0] ?? ''].join('|'); if (now === last || times >= MOST) return false;
  last = now; times++; stop.abort(); const my = (stop = new AbortController()), { tale, kind } = pattern(), b = s.pipelines.find((p) => p.name !== 'Companies') ?? s.pipelines[0];
  try {
    const notes = { does: c.does, how: c.how, sells: c.sells, size: c.size, hurts: c.troubles, today: c.uses, said: said.slice(-8) };
    const a = await deep<Answer>('demo', { make: 'story', notes, kind, board: [...(b?.stages ?? [])].sort((x, y) => x.order - y.order).map((x) => x.name), goods: s.products.filter((p) => p.price > 0).slice(0, 8).map((p) => `${p.name}: $${p.price}`) }, my.signal);
    const t = my.signal.aborted ? undefined : sound(a, tale); if (!t || keyOf() !== key) return false;
    wrote.set(key, t); return true;
  } catch { return false; }
}
