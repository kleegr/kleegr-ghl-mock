/**
 * The day that goes by under the desktop (Day.tsx draws it): at which hour the sun stands, and what's happening at it. He pushes the sun, and that hour happens in the Kleegr above. While nobody
 * touches it, one hour comes after the other by itself, and after midnight it's the next morning, on the empty screen in another trade. Nobody has to press anything, and nothing waits for him.
 */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { canvas, nav } from '@/canvas/state';
import { Alone, useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Leads } from '@/visit/leads';
import { hoursOf, type Hour } from './hours';
import { FROM, TO } from './sky';

interface Now { /** Where the sun is going, in minutes; `ms`: how long it takes. */ to: number; ms: number; say: string; did: string; /** He moved it himself, in the day that stands there. */ his: boolean; /** He knows how: "push the sun" stays away until somebody else comes, also when he takes another trade. */ knows: boolean; /** His finger is on it. */ held: boolean }
export const useDay = create<Now>()(() => ({ to: FROM, ms: 0, say: '', did: '', his: false, knows: false, held: false }));
const set = useDay.setState, get = useDay.getState, S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, leads = () => { const l = (window as unknown as { klLeads?: Leads }).klLeads; return l?.on ? l : undefined; };
/** The trades that go by on the empty screen, the ones that come most to the show first. */
const ROUND = ['electricians', 'mortgage', 'home-services', 'insurance', 'retail', 'construction', 'real-estate', 'property-management', 'accounting', 'restaurant'];
/** How long an hour stands there, once it has happened: long enough to read it and look up. */
const REST = 4600, HIS = 12000, GLIDE = 2200, /** He does something himself in the Kleegr above: so long the day stands still after his last press. */ LOOKS = 25000;

let /** Until then he's busy in the Kleegr above. */ calm = 0, hours: Hour[] = [], /** The ones he saw already: once more means somebody else. */ seen = new Set<number>(), on = -1, turn = 0, stop = new AbortController(), timer: ReturnType<typeof setTimeout> | undefined, alive = false, whose = '';
const free = () => !get().held && !useFrame.getState().signs && !document.querySelector('.lo-pop'), voice = () => { const v = talk()?.get(); return !!v && v.state !== 'rest'; };
const does = (signal: AbortSignal) => async (order: string, args: Record<string, unknown>) => { for (let i = 0; !talk() && i < 100; i++) await sleep(200); const t = talk(); if (!t || signal.aborted) return { ok: false, did: '' }; const r = await t.work.run(order, args, signal); return { ok: r.ok, did: r.did }; };
function next(ms: number) { clearTimeout(timer); if (!alive) return; timer = setTimeout(() => { if (!free() || voice() || document.hidden || performance.now() < calm) { next(1500); return; } on + 1 < hours.length ? void hour(on + 1) : void midnight(); }, ms); }
/** The sun goes to that hour, and it happens. */
async function hour(i: number, ms = GLIDE): Promise<void> {
  if (seen.has(i)) { hours = hoursOf(); seen.clear(); } const h = hours[i]; if (!h) return; seen.add(i); const my = ++turn; on = i; stop.abort(); stop = new AbortController(); clearTimeout(timer); set({ to: h.at, ms, say: h.say, did: '' });
  if (!i && !get().his) { await Promise.all([sleep(3200), canvas.system('/').catch(() => false)]); if (my !== turn) return; } // every day begins on his Dashboard (Chaim, Dec 25, 1:42 PM: "I want to see the regular clear dashboard")
  await Promise.all([sleep(Math.min(ms, 1500)), canvas.system(h.path).catch(() => false)]); if (my !== turn) return; await sleep(h.say ? 500 : 0); if (my !== turn) return;
  if (h.soon) void sleep(h.soon).then(() => { if (my === turn && !get().did) set({ did: h.did }); }); const r = await h.run(does(stop.signal)).catch(() => ''); if (my !== turn) return; if (r !== '') { if (get().did !== (r || h.did)) set({ did: r || h.did }); if (voice()) leads()?.tell(`${h.say} ${r || h.did}`.trim(), null); }
  next(get().his ? HIS : REST);
}
/** Behind the hill, and up again. */
async function midnight(): Promise<void> {
  const my = ++turn; set({ to: TO + 90, ms: 1500, say: '', did: '' }); await sleep(1500); if (my !== turn) return; if (!free() || voice()) { next(1500); return; }
  if (useAlone.getState().mode === 'empty' && !get().his) { const k = String(S().plan.kit ?? ''); day.trade(ROUND[(ROUND.indexOf(k) + 1) % ROUND.length]); return; } hours = hoursOf(); seen.clear(); set({ to: FROM - 60, ms: 0 }); await sleep(60); if (my === turn) void hour(0);
}
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], NAMED: [RegExp, number][] = [[/night|sleep|late/i, 1390], [/evening|home|supper|after (?:work|hours)/i, 1110], [/afternoon/i, 900], [/lunch|noon/i, 780], [/morning|early/i, 420]];
/** The hour he means: "at two o'clock", "10:20", "at night". Before seven and nothing said: the afternoon. */
export function hourIn(x: string): number | undefined {
  const m = /\b(\d{1,2})(?::(\d\d))?\s*(am|pm)?\b/i.exec(x.replace(/\ba\.?m\.?(?=\W|$)/gi, 'am').replace(/\bp\.?m\.?(?=\W|$)/gi, 'pm').replace(new RegExp(`(?<=\\b(?:at|to) )(?:${WORDS.join('|')})\\b|\\b(?:${WORDS.join('|')})(?= ?(?:am|pm|o'?clock)\\b)`, 'gi'), (w) => String(WORDS.indexOf(w.toLowerCase()) + 1)));
  if (!m) return NAMED.find(([r]) => r.test(x))?.[1]; const h = Number(m[1]), half = m[3]?.toLowerCase(); if (h > 23) return undefined; if (h > 12) return h * 60 + Number(m[2] ?? 0); if (h === 12) return half === 'am' ? 1440 : 720 + Number(m[2] ?? 0);
  return (h + (half === 'pm' || (!half && h < 7) ? 12 : 0)) * 60 + Number(m[2] ?? 0);
}
/** The page of the hour stands above, he hasn't gone to another one. */
const there = () => { const p = nav.path().split('?')[0], own = (hours[on]?.path ?? '-').split('?')[0]; return own === '/' ? p === '/' : p.startsWith(own); };
export const day = {
  /** It stands there, and goes by. */
  begins() { alive = true; whose = ''; day.fits(); },
  ends() { alive = false; turn++; stop.abort(); clearTimeout(timer); },
  /** Another business stands above, or another visitor stands in front of it: his day begins in the morning. */
  fits() { const w = `${S().visitor}|${String(S().plan.kit ?? '')}`; if (!alive || w === whose) return; whose = w; hours = hoursOf(); seen.clear(); on = -1; turn++; stop.abort(); set({ to: FROM - 60, ms: 0, say: '', did: '', his: false }); clearTimeout(timer); timer = setTimeout(() => void hour(0, 1600), 350); },
  /** He signs up: the day stands still under it, and goes on when he's back. An hour that was cut off in the middle comes once more, half a sentence says nothing. */
  waits(yes: boolean) { if (yes) { turn++; stop.abort(); clearTimeout(timer); } else if (alive && on >= 0) { if (get().say && !get().did && there()) void hour(on, 0); else next(HIS / 2); } },
  /** An order or a page of his own: the hour that was going on ends here, not a word more about it. */
  leaves() { if (!alive) return; turn++; stop.abort(); set({ say: '', did: '', his: true }); next(LOOKS); },
  /** His finger is in the Kleegr above: no other hour comes. What was going on may end, unless he went to another page. */
  touches() { if (!alive || on < 0) return; calm = performance.now() + LOOKS; const was = nav.path(); set({ his: true }); setTimeout(() => { if (nav.path() !== was && !there()) day.leaves(); }, 800); },
  trade(key: string) { openIndustry(key); day.fits(); },
  /** His finger has it. Which hour is under it says what's there. */
  holds() { turn++; stop.abort(); clearTimeout(timer); set({ held: true, his: true, knows: true }); },
  over(t: number) { const h = day.near(t); if (h && (h.say || h.did) !== get().say) set({ say: h.say || h.did, did: '' }); },
  near: (t: number): Hour | undefined => hours.reduce<Hour | undefined>((a, h) => (!a || Math.abs(h.at - t) < Math.abs(a.at - t) ? h : a), undefined),
  drops(t: number) { calm = 0; set({ held: false, his: true, knows: true }); const h = day.near(t); if (h) void hour(hours.indexOf(h), 420); },
  /** "What happens at night?" */
  at(x: string) { const t = hourIn(x); if (t !== undefined) day.drops(t); return t !== undefined; },
  /** "Show me more", "what else": the next hour. */
  more() { if (!hours.length) return; calm = 0; const i = on + 1 < hours.length ? on + 1 : 0; set({ held: false, his: true, knows: true }); void hour(i, 900); },
  /** His day still goes by: whoever only looks isn't gone (frame/alone.ts). */
  goes: () => alive && on >= 0 && on < hours.length - 1,
  hours: () => hours,
};
Alone.shows = () => day.goes();
useAlone.subscribe((s, was) => { if (s.mode === 'empty' && was.mode !== 'empty') set({ knows: false }); });
if (typeof window !== 'undefined') Object.assign(window, { klDay: day });
