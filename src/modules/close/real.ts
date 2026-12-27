/**
 * The one way out of the made-up world: a free demo with Kleegr itself.
 * It talks to the small server beside the page, and only when that one says it's on. No key stands here.
 *   POST /api/show { do: 'look' }              -> { ok, workers[], trades[], systems[] }   the choices of the real form, word for word
 *                  { do: 'times' }             -> { ok, times: [ISO, ...] }                free times
 *                  { do: 'book', name, phone, email, workers, trade, system, at } -> { ok, at } or { ok: false, why: 'taken' | 'number' }
 *                  { do: 'link', to, by: 'text' | 'email' }                       -> { ok }
 *                  { do: 'call', id, said, name, phone, email?, workers?, trade?, system?, wish? } -> { ok }   he left his number, somebody calls him (later.ts)
 *                  { do: 'home', to, version }                                    -> { ok }   his own Kleegr by text
 *   A booking carries `version` too: when the answer says `home: true`, the link to his own Kleegr went out with it.
 */
import { useClose } from './state';

export interface Choices { workers: string[]; trades: string[]; systems: string[] }
export interface Booking { name: string; phone: string; email: string; workers: string; trade: string; system: string; at: string }
type Answer = { ok: boolean; why?: string } & Partial<Choices> & { times?: string[]; at?: string; home?: boolean };
export type Send = (o: Record<string, unknown>, wait?: number) => Promise<Answer>;

let send: Send = async (o, wait = 12_000) => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), wait);
  try { const r = await fetch('/api/show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), signal: stop.signal }); return (r.headers.get('content-type') ?? '').includes('json') ? ((await r.json()) as Answer) : { ok: false, why: 'off' }; } catch { return { ok: false, why: 'off' }; } finally { clearTimeout(t); }
};
/** The sign that opens his version again. Nothing about him goes into it, so it hears what he typed. Nothing there: his booking goes out without it. */
let keeper: ((forget: string[]) => unknown) | undefined;
const version = async (...forget: string[]) => { try { return await keeper?.(forget); } catch { return undefined; } };
export const real = {
  /** For trying the page out without the real side. */
  use: (s: Send) => { send = s; },
  look: () => send({ do: 'look' }),
  /** Six seconds: he's typing his name meanwhile, and hears it before he has typed everything. */
  times: () => send({ do: 'times' }, 6_000),
  call: (x: { id: string; said: string; name: string; phone: string } & Partial<Record<'email' | 'workers' | 'trade' | 'system' | 'wish', string>>) => send({ do: 'call', ...x, phone: `+1${x.phone}` }),
  /** Lane 9 hangs its keeper in here: gives back what opens his version again (name, trade, parts, nothing about him). */
  keep: { use: (f: (forget: string[]) => unknown) => { keeper = f; } },
  /** Without a kept version there's nothing to send. `about`: whatever else he typed about himself. */
  home: async (to: string, ...about: string[]): Promise<Answer> => { const v = await version(to, ...about); return v ? send({ do: 'home', to, version: v }) : { ok: false, why: 'off' }; },
  book: async (b: Booking) => send({ do: 'book', ...b, version: await version(b.name, b.phone, b.email) }),
  link: (to: string, by: 'text' | 'email') => send({ do: 'link', to, by }),
};
if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrClose: Object.assign(real, { state: useClose.getState }) });
