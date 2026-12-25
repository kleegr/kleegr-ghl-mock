/** What stands under each of the five drops once it's full: his own answer in two or three words ("Google", "4 guys", "bill is out"), so it stays clean. The plan itself (visit/walk.plan.ts) keeps the long ones, its page shows the rest. */
import type { Args } from '@/assistant/types';
import type { PartKey } from '@/visit/walk.plan';

const num = (x: string) => Number(/\d+/.exec(x)?.[0] ?? 0), rule = (a: Args, did: string) => { const x = String(a.name ?? '') || (/"([^"]+)"/.exec(did)?.[1] ?? ''); return x.length > 26 ? 'on, by itself' : x; }, cap = (x: string) => x && x[0].toUpperCase() + x.slice(1);
const SAYS: [order: RegExp, key: PartKey, say: (a: Args, did: string) => string][] = [
  [/^team\.(set|add)$/, 'team', (a, did) => (/^just (me|him|her)/i.test(String(a.people ?? '')) || /^just/i.test(did) ? 'just you' : (/There now: ([^,.]+)/.exec(did)?.[1] ?? '').slice(0, 24))],
  [/^lead\.from$/, 'come', (a) => cap(String(a.source ?? '').replace(/^my /i, ''))], [/^(call\.comes-in|phone\.answer)$/, 'come', () => 'calls'], [/^message\.(comes-in|send)$/, 'come', () => 'texts'], [/^form\.fill$/, 'come', () => 'your website'],
  [/^automation\.(try|make|new|week|switch)$/, 'runs', rule], [/^review\.(ask|answer)$/, 'runs', () => 'asks for reviews'],
  [/^(invoice\.send|job\.invoice)$/, 'paid', () => 'bill is out'], [/^invoice\.paid$/, 'paid', () => 'out, and paid'], [/^invoice\.remind$/, 'paid', (_, did) => (num(did) > 1 ? `${num(did)} asked to pay` : 'asked to pay')], [/^paper\.sign$/, 'paid', () => 'signed'],
];
export const short = (order: string, key: PartKey, a: Args, did: string): string => { for (const [re, k, say] of SAYS) if (k === key && re.test(order)) { const x = say(a, did).trim(); if (x) return x; } return ''; };
