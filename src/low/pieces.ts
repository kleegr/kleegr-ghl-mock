/**
 * His Kleegr is built while he talks, and one sees how far it is (Chaim, Dec 25, 2:26 PM: "make kind of a dashboard that we are going to build out... When we are developing the system we should
 * see some progress... I'm getting now the business information, the processes, operations, etc."). Five pieces, one after the other. A piece is full only when an order for it was really carried
 * out in his Kleegr (assistant/work.ts says so), with what came of it in two or three words; "take that back" empties it again. A press on it opens that page above.
 * Which pieces, in which order and what fills them stands only here. How they look: Build.tsx.
 */
import { create } from 'zustand';
import { HOME_PLAN } from '@/data/business';
import { door } from '@/data/industries/made/link';
import { TEMPLATES } from '@/data/industries/templates';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Args } from '@/assistant/types';
import type { Place } from '@/visit/walk.hears';

export type Key = 'business' | 'team' | 'in' | 'auto' | 'paid';
interface Piece { key: Key; name: string; /** The page it opens. */ path: string; /** Which places of the walk are about it (visit/walk.ts): the one she's at now. */ walk: Place[] }
export const PIECES: Piece[] = [
  { key: 'business', name: 'your business', path: '/', walk: [] },
  { key: 'team', name: 'your team', path: '/settings/staff', walk: ['home', 'team', 'day'] },
  { key: 'in', name: 'new leads', path: '/opportunities', walk: ['from', 'talk', 'work', 'site', 'people'] },
  { key: 'auto', name: 'runs by itself', path: '/automations?tab=workflows', walk: ['own', 'forgot', 'night', 'stars'] },
  { key: 'paid', name: 'getting paid', path: '/payments?tab=invoices', walk: ['bill', 'owe', 'price', 'paper'] },
];
export interface Full { say: string; path?: string }
interface Did { key: Key; say: string; path?: string; of: unknown }
const usePieces = create<{ did: Did[] }>()(() => ({ did: [] }));
const small = (x: string) => x.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()), num = (x: string) => Number(/\d+/.exec(x)?.[0] ?? 0), rule = (a: Args, did: string) => String(a.name ?? '') || (/"([^"]+)"/.exec(did)?.[1] ?? '');
/** What each order puts into which piece, in his words. */
const FILLS: [order: RegExp, key: Key, say: (a: Args, did: string) => string, path?: string][] = [
  [/^team\.(set|add)$/, 'team', (a, did) => (/^just (me|him|her)/i.test(String(a.people ?? '')) || /^just/i.test(did) ? 'just you' : small(/There now: ([^,.]+)/.exec(did)?.[1] ?? did.split(':')[0]))],
  [/^lead\.from$/, 'in', (a) => String(a.source ?? '').replace(/^my /i, '')], [/^(call\.comes-in|phone\.answer)$/, 'in', () => 'calls', '/conversations'], [/^message\.comes-in$/, 'in', () => 'texts', '/conversations'], [/^form\.fill$/, 'in', () => 'website', '/sites?tab=forms'],
  [/^automation\.(try|make|week)$/, 'auto', rule], [/^automation\.switch$/, 'auto', (a, did) => (/\boff\b/i.test(did) ? '' : rule(a, did))], [/^call\.comes-in$/, 'auto', (a) => (a.answered === 'nobody' ? 'missed call, text back' : ''), '/conversations'], [/^phone\.answer$/, 'auto', () => 'AI picks up', '/conversations'], [/^review\.(ask|answer)$/, 'auto', () => 'asks for reviews', '/reputation?tab=requests'],
  [/^(invoice\.send|job\.invoice)$/, 'paid', () => 'the bill is out'], [/^invoice\.paid$/, 'paid', () => 'out, and paid'], [/^invoice\.remind$/, 'paid', (_, did) => (num(did) > 1 ? `${num(did)} asked to pay` : 'asked to pay')], [/^estimate\.(send|yes)$/, 'paid', (_, did) => (/yes|sign/i.test(did) ? 'price is signed' : 'the price is out'), '/payments?tab=estimates'],
];
export const pieces = {
  /** An order went through (assistant/work.ts). `of`: what it changed, to know it again when it's taken back. */
  did(name: string, args: Args, did: string, of: unknown) { const more = FILLS.flatMap(([re, key, say, path]) => { const x = re.test(name) ? say(args, did).trim() : ''; return x ? [{ key, say: x, path, of }] : []; }); if (more.length) usePieces.setState((s) => ({ did: [...s.did, ...more].slice(-80) })); },
  back(of: unknown) { usePieces.setState((s) => (s.did.some((x) => x.of === of) ? { did: s.did.filter((x) => x.of !== of) } : s)); },
  clear() { usePieces.setState({ did: [] }); },
};
let who = useStore.getState().visitor; useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; pieces.clear(); });
/** What stands in each of them now. `calls`: how he calls himself ("Plumber"). */
export function useFull(calls = ''): Partial<Record<Key, Full>> {
  const did = usePieces((s) => s.did), plan = useStore((s) => s.plan), out: Partial<Record<Key, Full>> = {};
  if (plan !== HOME_PLAN) { const k = plan.kit ?? '', t = TEMPLATES.find((x) => x.key === k || x.also?.some((a) => a.key === k)); out.business = { say: door.name(k) || calls || t?.short || nowIndustry()?.label || String(plan.trade ?? '') }; }
  for (const { key } of PIECES) { const l = did.filter((x) => x.key === key); if (!l.length) continue; const last = l[l.length - 1]; out[key] = { say: key === 'in' ? [...new Set(l.map((x) => x.say))].slice(-2).join(', ') : last.say, path: last.path }; }
  return out;
}
/** The one it's about now: where the walk stands, else the first that's empty. */
export const nowAt = (full: Partial<Record<Key, Full>>, at?: Place): Key | undefined => (PIECES.find((p) => at && p.walk.includes(at) && !full[p.key]) ?? PIECES.find((p) => !full[p.key]))?.key;
