/**
 * The one way out of the made-up world: a free demo with Kleegr itself.
 * It talks to the small server beside the page, and only when that one says it's on. No key stands here, and nothing of him stays: not on this screen, not on that server.
 *   POST /api/show { do: 'ways' }                                             -> { ok }                          it's on for this screen
 *                  { do: 'times' }                                            -> { ok, times: [ISO, ...] }       the free times, the same as on kleegr.com/show
 *                  { do: 'send', way: 'text', phone } or { way: 'email', email } -> { ok }                       the link, by text or by email
 *                  { do: 'send', way: 'here', name, phone, at }               -> { ok, at, sure }                a time. sure: it stands in the calendar already
 *   Not ok: `why` is 'number', 'mail', 'taken', 'day' (enough for today), 'off' or 'net'. With all of it goes what he told Kleegr about his business, so whoever does his demo knows it (`about`).
 *                  { do: 'home', to, version }                                -> { ok }                          his own Kleegr by text. Later, isn't there yet
 */
import { useVisitor } from '@/agents';
import { phoneLook, digits, useClose } from './state';
import { ways } from './ways';

type Answer = { ok: boolean; why?: string; times?: string[]; at?: string; sure?: boolean };
export type Send = (o: Record<string, unknown>, wait?: number) => Promise<Answer>;
/** Our own tries: `localStorage['kl.try'] = 1` on a screen of ours. The server takes only made-up people then. */
const tries = () => { try { return !!localStorage.getItem('kl.try'); } catch { return false; } };
let send: Send = async (o, wait = 9_000) => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), wait);
  try { const r = await fetch('/api/show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tries() ? { ...o, try: 1 } : o), signal: stop.signal }); return (r.headers.get('content-type') ?? '').includes('json') ? ((await r.json()) as Answer) : { ok: false, why: 'off' }; } catch { return { ok: false, why: 'net' }; } finally { clearTimeout(t); }
};
/** What he said about his business himself, in one line. '' when he said nothing. */
export const about = (): { business: string; about: string } => {
  const n = useVisitor.getState().notes, s = n.size, many = [s.people && `${s.people} people`, s.jobs && `${s.jobs} jobs`, s.places && `${s.places} places`].filter(Boolean).join(', ');
  return { business: n.name, about: [n.does, many, n.today.length && `works with ${n.today.join(', ')}`, n.hurts.length && `bothers him: ${n.hurts.slice(0, 3).join('; ')}`].filter(Boolean).join('. ').slice(0, 380) };
};
/** Why it didn't go, in words he can do something with. */
export const NOT = 'That didn\u2019t go out. Scan the code, or take one of the tablets right here.';
const WHY: Record<string, string> = { number: 'That number doesn\u2019t work. Look at it once more.', mail: 'That email doesn\u2019t work. Look at it once more.', day: 'You have it already. Look at your messages, or scan the code.' };
export const why = (x?: string) => WHY[x ?? ''] ?? NOT;
const goes = (way: 'text' | 'email') => async (to: string): Promise<string> => {
  const r = await send({ do: 'send', way, ...(way === 'text' ? { phone: `+1${digits(to)}` } : { email: to.trim() }), ...about() }); if (!r.ok) throw new Error(why(r.why));
  return `It\u2019s on its way to ${way === 'text' ? phoneLook(to) : to.trim()}.`;
};
const text = goes('text'), email = goes('email');

/** The sign that opens his version again. Nothing about him goes into it, so it hears what he typed. */
let keeper: ((forget: string[]) => unknown) | undefined;
const version = async (...forget: string[]) => { try { return await keeper?.(forget); } catch { return undefined; } };
export const real = {
  /** For trying the page out without the real side. */
  tries: (s: Send) => { send = s; },
  /** Is it on? Then the ways are there. The net is gone: they stay as they were, and a press says so. */
  async looks(): Promise<void> { const r = await send({ do: 'ways' }, 5_000); if (r.ok) Object.assign(ways, { text, email, time: true }); else if (r.why !== 'net') for (const k of ['text', 'email', 'time'] as const) delete ways[k]; },
  times: () => send({ do: 'times' }, 6_000),
  /** It looks itself whether the time is gone from the list, that takes some seconds. */
  book: (b: { name: string; phone: string; at: string }) => send({ do: 'send', way: 'here', name: b.name.trim(), phone: `+1${digits(b.phone)}`, at: b.at, ...about() }, 20_000),
  /** What waits from an older version of the page (later.ts). */
  call: (x: Record<string, unknown>) => send({ do: 'call', ...x }),
  /** Lane 9 hangs its keeper in here: gives back what opens his version again (name, trade, parts, nothing about him). */
  keep: { use: (f: (forget: string[]) => unknown) => { keeper = f; } },
  /** Without a kept version there's nothing to send. `other`: whatever else he typed about himself. */
  home: async (to: string, ...other: string[]): Promise<Answer> => { const v = await version(to, ...other); return v ? send({ do: 'home', to, version: v }) : { ok: false, why: 'off' }; },
};
/** It's looked at when the page opens, every five minutes, and when the net is back. */
export function keepsLooking(): () => void { const go = () => void real.looks(), t = setInterval(go, 300_000); addEventListener('online', go); go(); return () => { clearInterval(t); removeEventListener('online', go); }; }
if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrClose: { ...real, /* the old cover's stand-in from before Dec 27: it said "booked" and nothing went out */ use: () => undefined, state: useClose.getState } });
