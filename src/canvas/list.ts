/** All the pieces, from every module's own pieces.tsx, and which of them belongs to a command or an address. */
import { realPath } from '@/data/real';
import { useStore } from '@/store/useStore';
import { areaOf, many } from '@/assistant/areas';
import { look } from '@/assistant/people';
import type { Contact, Opportunity } from '@/types';
import type { Args, Kit, Piece } from './types';

const files = import.meta.glob(['../modules/*/pieces.tsx', '../modules/*/more.pieces.tsx', '../people/pieces.tsx', '../parts/pieces.tsx'], { eager: true }) as Record<string, { pieces?: Piece[] }>;
let all: Map<string, Piece> | null = null;
export const pieces = (): Map<string, Piece> => (all ??= new Map(Object.values(files).flatMap((f) => f.pieces ?? []).map((p) => [p.name, p])));

/** Whom it was about last. */
export const last = { who: '' };
const norm = (x: unknown) => String(x ?? '').trim().toLowerCase();
export function kit(): Kit {
  const s = useStore.getState(), open = () => s.opportunities.filter((o) => o.status === 'open');
  const waits = (): Opportunity | undefined => { const l = open(), now = Date.now(), late = (o: Opportunity) => now - +new Date(o.updatedAt ?? o.createdAt); return l.sort((a, b) => Math.min(late(b), 30 * 864e5) * (b.monetaryValue || 1) - Math.min(late(a), 30 * 864e5) * (a.monetaryValue || 1))[0]; };
  const person = (who?: unknown): Contact => {
    const w = norm(who), hit = w ? s.contacts.find((c) => c.id === who) ?? look(w, s.contacts).hit : undefined;
    const c = hit ?? s.contacts.find((x) => x.id === last.who) ?? s.contacts.find((x) => x.id === waits()?.contactId) ?? s.contacts[0]; last.who = c.id; return c;
  };
  const deal = (who?: unknown): Opportunity => {
    const w = norm(who), by = w ? s.opportunities.find((o) => o.id === who) ?? s.opportunities.find((o) => norm(o.name).includes(w)) : undefined; if (by) { last.who = by.contactId; return by; }
    const c = w || last.who ? person(who) : undefined, l = c ? s.opportunities.filter((o) => o.contactId === c.id) : [], d = l.find((o) => o.status === 'open') ?? l[0] ?? waits() ?? s.opportunities[0]; last.who = d.contactId; return d;
  };
  return { s, person, deal };
}
export const told = <T,>(x: T | ((a: Args, k: Kit) => T) | undefined, a: Args, k = kit()): T | undefined => (typeof x === 'function' ? (x as (a: Args, k: Kit) => T)(a, k) : x);
/** The page a piece belongs to, as it's called in the real Kleegr. */
export const addr = (x: string | ((a: Args, k: Kit) => string) | undefined, a: Args, k = kit()): string | undefined => { const p = told(x, a, k); return p && realPath(p); };

/** The piece one sees a command's work in: the one that names it, else the one for all of that area. 'invoice.make every' = only when he said that too. */
export function pieceFor(command: string, args: Args = {}): Piece | undefined {
  const l = [...pieces().values()], area = `${command.split('.')[0]}.*`, told = Object.keys(args).filter((k) => args[k] && !/^no?$/i.test(String(args[k]))).map((k) => `${command} ${k}`);
  // something is done to many at once: one sees the lines change, all of them on one piece (tools/These.tsx)
  if (Array.isArray(args.many) && args.many.length > 1 && args.kind) return l.find((p) => p.for?.includes(`${command} many`)) ?? pieces().get(args.kind === 'card' ? 'deal.all' : 'several');
  if (many(command, args, useStore.getState())) return pieces().get('these');      // several of them, or a kind without a piece of its own
  return l.find((p) => p.for?.some((f) => told.includes(f))) ?? l.find((p) => p.for?.includes(command)) ?? l.find((p) => p.for?.includes(area)) ?? (areaOf(area.slice(0, -2)) ? pieces().get('these') : undefined);
}
/** His whole Kleegr stands there (system.ts): an address is the page itself then, never a piece out of it. */
export const alone = { page: false };
const bare = (p: string) => p.split('?')[0].replace(/\/$/, '') || '/';
/** The piece for an address: one that shows the whole page there goes first. A page nobody wrote a piece for is one all the same. */
export function pieceAt(path: string): Piece {
  if (alone.page) return { name: `page ${path}`, shows: 'that page of his Kleegr', at: path, try: 'press what you like' };
  const same = [...pieces().values()].filter((p) => typeof p.at === 'string' && bare(p.at) === bare(path)), hit = same.find((p) => p.at === path) ?? same.find((p) => !p.needs && !p.part) ?? same.find((p) => !p.needs);
  return hit ?? { name: `page ${path}`, shows: 'that page', at: path, try: 'press what you like' };
}
