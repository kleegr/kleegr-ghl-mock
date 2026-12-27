/**
 * HIS BUSINESS ON ONE LINE (version 3): the places of his Kleegr in the order the work goes through them, from the call to the review, each with one living number out of his own data. Five of them fit, three on a
 * phone. What he asks for or what gets built for him comes onto the line by itself, and what nobody asked for makes room. It never says how far anybody is: he can press any of them at any time.
 */
import { useEffect, useMemo, useRef } from 'react';
import { usePlanView } from '@/acts/build/Plan';
import type { Part } from '@/assistant/plan';
import { useStore } from '@/store/useStore';

type S = ReturnType<typeof useStore.getState>;
export interface Place { id: string; /** On the line. */ word: string; /** The number under it, '' when there's none. */ n: string; path: string; /** What a press on it says to the talk. */ says: string; /** What the line draws for it (pen.ts). */ pic: string }
const n = (x: number) => x.toLocaleString('en-US'), usd = (x: number) => (x >= 1_000_000 ? `$${+(x / 1e6).toFixed(1)}M` : x >= 100_000 ? `$${n(Math.round(x / 1000))}k` : `$${n(Math.round(x))}`), day = (t: string | number) => new Date(t).toDateString(), clip = (w: string) => (w.length <= 22 ? w : w.split(' ').slice(0, 2).join(' '));
interface Kind { id: string; at: RegExp; path: string; word: (s: S) => string; count: (s: S) => string; says: string; pic: string }
/** In the order the work goes. */
const KINDS: Kind[] = [
  { id: 'site', at: /^\/(?:sites|ai-studio|urls)\b/, path: '/sites', word: () => 'Website', count: () => '', says: 'Show me my website', pic: 'site' },
  { id: 'ads', at: /^\/(?:marketing|creator-studio|whatsapp-status)\b/, path: '/marketing/social', word: () => 'Marketing', count: () => '', says: 'Show me my marketing', pic: 'star' },
  { id: 'voice', at: /^\/(?:ai|ask-ai)\b/, path: '/ai/voice', word: () => 'AI answers', count: () => '24/7', says: 'What happens when nobody picks up the phone?', pic: 'ai' },
  { id: 'inbox', at: /^\/(?:conversations|whatsapp|mail|phone)\b/, path: '/conversations', word: () => 'Inbox', count: (s) => { const x = s.conversations.filter((c) => c.unread).length; return x ? `${n(x)} new` : `${n(s.conversations.length)}`; }, says: 'Show me my inbox', pic: 'text' },
  { id: 'people', at: /^\/(?:contacts|companies)\b/, path: '/contacts', word: () => 'Customers', count: (s) => n(s.contacts.length), says: 'Show me all my customers', pic: 'person' },
  { id: 'day', at: /^\/(?:calendars|book|field-services\/(?:schedule|visits))\b/, path: '/calendars', word: () => 'Calendar', count: (s) => { const t = day(Date.now()), x = s.appointments.filter((a) => a.status !== 'cancelled' && day(a.startTime) === t).length; return x ? `${n(x)} today` : ''; }, says: 'Show me my calendar for today', pic: 'calendar' },
  { id: 'board', at: /^\/(?:opportunities|field-services)\b/, path: '/opportunities', word: (s) => clip(s.pipelines[0]?.name ?? 'Jobs'), count: (s) => `${n(s.opportunities.filter((o) => o.status === 'open').length)} open`, says: 'Show me the board with all my jobs', pic: 'board' },
  { id: 'rules', at: /^\/automations\b/, path: '/automations?tab=workflows', word: () => 'By itself', count: (s) => `${n(s.workflows.filter((w) => w.status === 'published').length)} running`, says: 'What runs by itself?', pic: 'gear' },
  { id: 'tasks', at: /^\/(?:productivity|tasks|tickets)\b/, path: '/productivity', word: () => 'Tasks', count: (s) => { const x = s.tasks.filter((t) => t.status === 'open').length; return x ? `${n(x)} open` : ''; }, says: 'Show me who does what', pic: 'check' },
  { id: 'bills', at: /^\/(?:payments|documents)\b/, path: '/payments?tab=invoices', word: () => 'Bills', count: (s) => { const x = s.invoices.filter((i) => i.status === 'sent' || i.status === 'overdue').reduce((a, i) => a + (i.total ?? 0), 0); return x ? `${usd(x)} open` : 'all paid'; }, says: 'Who owes me money?', pic: 'money' },
  { id: 'stars', at: /^\/reputation\b/, path: '/reputation', word: () => 'Reviews', count: (s) => (s.reviews.length ? `${(s.reviews.reduce((a, r) => a + r.rating, 0) / s.reviews.length).toFixed(1)} stars` : ''), says: 'Show me my reviews', pic: 'star' },
  { id: 'sums', at: /^\/reporting\b/, path: '/reporting', word: () => 'Reports', count: () => '', says: 'How much came in this week?', pic: 'paper' },
  { id: 'programs', at: /^\/(?:integrations|settings\/integrations)\b/, path: '/settings/integrations', word: () => 'Programs', count: () => '', says: 'Does it work with my other programs?', pic: 'gear' },
];
/** What the line draws for something only he has. */
export const picOf = (many: string): string => (/house|home|apartment|unit|building|propert|room|hall|project|site|store|location/i.test(many) ? 'house' : /car|truck|vehicle|deliver|van|route/i.test(many) ? 'truck' : /people|staff|worker|crew|sub|driver|agent|team|vendor|supplier|member|student|patient|guest|partner/i.test(many) ? 'people' : 'paper');
/** Stand there from the first second. */
const FIRST = ['inbox', 'day', 'board', 'bills', 'stars'];
const OF: Partial<Record<Part['kind'], string>> = { pipeline: 'board', automation: 'rules', calendar: 'day', form: 'site', agent: 'voice', bill: 'bills' };
/** His own list ("Projects", "Subcontractors") has its place before the board. */
const order = (id: string) => (id.startsWith('list:') ? 6.5 : KINDS.findIndex((k) => k.id === id) + 1);
const bare = (p: string) => p.split(/[?#]/)[0].replace(/\/$/, '') || '/';
/** Which place an address belongs to. '' = the first page, or one that has no place. */
export const placeOf = (path: string): string => { const p = bare(path), l = /^\/lists\/([\w-]+)/.exec(p); return l ? `list:${l[1]}` : KINDS.find((k) => k.at.test(p))?.id ?? ''; };
export function placed(id: string, s: S = useStore.getState()): Place | undefined {
  if (id.startsWith('list:')) { const l = s.lists.find((x) => x.id === id.slice(5)); return l && { id, word: clip(l.many), n: n(l.rows.length), path: `/lists/${l.id}`, says: `Show me my ${l.many.toLowerCase()}`, pic: picOf(l.many) }; }
  const k = KINDS.find((x) => x.id === id); return k && { id, word: k.word(s), n: k.count(s), path: k.path, says: k.says, pic: k.pic };
}
export const placeOfPart = (p: Pick<Part, 'kind' | 'from'>): string => (p.kind === 'object' && p.from ? `list:${p.from}` : OF[p.kind] ?? '');
/** `seen`: the places somebody asked for or that were built, the newest last. `most` fit on this glass. */
export function choose(seen: string[], most: number): string[] { const l = [...new Set([...[...seen].reverse(), ...FIRST])].filter(Boolean).slice(0, most); return l.sort((a, b) => order(a) - order(b)); }

/** The line as it stands now. `path`: the page that stands there. */
export function usePlaces(path: string, most: number): { places: Place[]; at: number; /** Built for him just now: they stay lit. */ made: string[] } {
  const who = useStore((s) => `${s.visitor} ${s.plan.kit ?? ''}`), seen = useRef<string[]>([]), was = useRef(who), s = useStore(), parts = usePlanView((x) => x.parts), shown = usePlanView((x) => x.shown), here = placeOf(path);
  if (was.current !== who) { was.current = who; seen.current = []; }
  const see = (id: string) => { if (id && placed(id, s)) seen.current = [...seen.current.filter((x) => x !== id), id]; }; parts.slice(0, shown).forEach((p) => { const id = placeOfPart(p); if (!seen.current.includes(id)) see(id); }); if (here && seen.current.at(-1) !== here) see(here);
  const ids = choose(seen.current, most), key = ids.join(), places = useMemo(() => ids.map((id) => placed(id, s)).filter((x): x is Place => !!x).map((x, _, l) => (x.id === 'board' && l.some((y) => y !== x && y.word === x.word) ? { ...x, word: 'Board' } : x)), [key, s]), made = parts.slice(0, shown).map(placeOfPart); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { seen.current = []; }, []); return { places, at: places.findIndex((x) => x.id === here), made };
}
