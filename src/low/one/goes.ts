/**
 * The day that goes by under the desktop (Day.tsx draws it): at which hour the sun stands, and what's happening at it. He pushes the sun, and that hour happens in the Kleegr above. While nobody touches it, one hour
 * comes after the other by itself, about a minute from the first call to the night, and on the empty screen it's another trade's day then. Nobody has to press anything, and nothing waits for him.
 * Every hour happens once (hours.ts): whoever pushes the sun back sees the same again, and whoever jumps to supper finds everybody who wanted him before it in the inbox.
 */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { Hand } from '@/assistant/hand';
import { Work } from '@/assistant/work';
import type { Args, Ctx } from '@/assistant/types';
import { canvas, nav } from '@/canvas/state';
import { Alone, useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { people } from '@/people/think';
import { given } from '@/store/ai';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Leads } from '@/visit/leads';
import { hoursOf, type Hour, type Order } from './hours';
import { quietRing, rings, wasCalled } from './rings';
import { FROM, TO } from './sky';
import { WHOSE } from './tales';
import { onPhone, pause } from '../hold';

interface Now { /** Where the sun is going, in minutes; `ms`: how long it takes. */ to: number; ms: number; say: string; did: string; /** He moved it himself, in the day that stands there. */ his: boolean; /** He knows how: "push the sun" stays away until somebody else comes, also when he takes another trade. */ knows: boolean; /** His finger is on it. */ held: boolean; /** He said which business is his. */ own: boolean; /** The day is over, the next morning stands there. */ over: boolean }
export const useDay = create<Now>()(() => ({ to: FROM, ms: 0, say: '', did: '', his: false, knows: false, held: false, own: false, over: false }));
const set = useDay.setState, get = useDay.getState, S = useStore.getState, sleep = pause;
const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, leads = () => { const l = (window as unknown as { klLeads?: Leads }).klLeads; return l?.on ? l : undefined; };
/** The trades that go by on the empty screen, the ones that come most to the show first. */
const ROUND = ['electricians', 'mortgage', 'home-services', 'insurance', 'retail', 'construction', 'real-estate', 'property-management', 'accounting', 'restaurant'];
/** How long an hour stands there, once it has happened: long enough to read it and look up. */
const REST = 4200, HIS = 12000, GLIDE = 2200, /** What a customer writes stands there so long before the answer comes. */ READ = 2300, /** He does something himself in the Kleegr above: so long the day stands still after his last press. */ LOOKS = 25000;
/** Where the day begins to run: the first call. The early morning is there for whoever pushes the sun back. */
const FIRST = 1;

/** What of an hour has happened already: so many of its orders, what they answered, and the words that stand there since. */
interface Ran { n: number; out: string[]; words?: string }
let /** Since when this hour goes on. */ since = 0, /** Until then he's busy in the Kleegr above. */ calm = 0, hours: Hour[] = [], ran: Ran[] = [], on = -1, turn = 0, stop = new AbortController(), timer: ReturnType<typeof setTimeout> | undefined, alive = false, whose = '', /** The next trade of the empty screen, not one he picked. */ round = false;
const free = () => !get().held && !onPhone() && !useFrame.getState().signs && !document.querySelector('.lo-pop'), voice = () => { const v = talk()?.get(); return !!v && v.state !== 'rest'; };
/** Behind the page: the same orders, but no hand moves and no page opens. For what has to be true before the hour he jumped to. */
let still: Work | undefined;
function quiet(): Work | undefined {
  const t = talk(); if (still || !t) return still; let at = '/'; const none = Object.fromEntries((['point', 'click', 'fill', 'drag', 'ring'] as const).map((k) => [k, async () => true])), root = () => document.querySelector<HTMLElement>('[data-shell]') ?? document.body;
  return (still = new Work({ store: S, patch: (p) => useStore.setState(p), go: (p) => { at = p; }, path: () => at, root }, [...t.work.commands.values()].map((c) => ({ ...c, run: (a: Args, x: Ctx) => c.run(a, { ...x, hand: { ...x.hand, ...none } as Ctx['hand'] }) }))));
}
async function run(l: Order | Order[], signal: AbortSignal, behind: boolean): Promise<string | undefined> {
  for (let i = 0; !talk() && i < 100; i++) await sleep(200); const w = behind ? quiet() : talk()?.work; if (!w || signal.aborted) return undefined;
  for (const [name, args] of (typeof l[0] === 'string' ? [l] : l) as Order[]) { const r = await w.run(name, args, signal); if (r.ok) return r.did; if (signal.aborted) return undefined; } return '';
}
/** The light goes to the answer, not to whatever else has the customer's name. */
const looks = ([, a]: Order, my: number) => { for (const ms of [180, 900]) setTimeout(() => { if (my === turn) void Hand.ring({ text: String(a.lines).slice(0, 60) }); }, ms); };
/** Everything that order writes stands in the talk already. */
const stands = (c: string | undefined, [, a]: Order) => { const s = S(), v = new Set(s.conversations.filter((x) => x.contactId === c).map((x) => x.id)); return String(a.lines).split('|').every((l) => { const w = l.replace(/^\s*>?\s*/, '').trim(); return s.messages.some((m) => v.has(m.conversationId) && m.body === w && Date.now() - +new Date(m.createdAt) < 6e6); }); };
const total = (h: Hour) => (h.ring ? 1 : h.does.length), done = (i: number) => !!ran[i] && ran[i].n >= total(hours[i]);
/** The answer stands there big: when somebody calls it's the phone that was picked up, otherwise it was written. */
const answers = (h: Hour) => set({ say: h.ring ? 'Kleegr picks up:' : 'Kleegr answers for you:', did: h.talk!.smart });
/** They call: it rings, Kleegr picks up, and what's left of it stands in the inbox. false: something else began. */
async function phones(h: Hour, r: Ran, my: number, behind: boolean): Promise<boolean> {
  if (r.n) return true; const left = () => { if (r.n) return; r.n = 1; wasCalled(h.ring!); h.after?.(); }; if (behind) { left(); return true; }
  const well = await rings(h.ring!, () => my === turn, (l) => { if (l === 0) set({ say: h.talk!.asks, did: '' }); if (l === 1) answers(h); }); if (well || my !== turn) left(); else r.n = 1; // he took it over or hung up himself: then the phone writes it down
  if (my === turn && well && h.again) await run(h.again, stop.signal, false); return my === turn;
}
/** One hour's orders, from where it stopped. Whatever began is counted: nothing happens twice, and nobody who called is lost. */
async function happens(i: number, my: number, behind = false): Promise<boolean> {
  const h = hours[i], r = (ran[i] ??= { n: 0, out: [] }), c = h.talk?.who; if (!r.n) h.before?.();
  if (h.ring) { if (!(await phones(h, r, my, behind))) return false; r.words ??= h.did; return true; }
  if (h.talk) { for (let k = 0; !behind && talk()?.work.busy && k < 24; k++) await sleep(50); if (my !== turn) return false; const n = h.does.findIndex((o, k) => (typeof o[0] === 'string' && 'lines' in (o as Order)[1] ? !stands(c, o as Order) : k >= r.n)); r.n = n < 0 ? h.does.length : n; } // a word that was cut off counts only when it stands there
  const holds = c ? setInterval(() => given.add(c), 100) : undefined; // the talk is ours word for word: nobody else answers in between
  try {
    while (r.n < h.does.length) {
      const n = r.n++; if (h.talk && !behind && n) { if (n === 1) set({ say: h.talk.asks, did: '' }); await sleep(READ); if (my !== turn) { r.n = n; return false; } }
      if (h.talk && !behind && n === 1) void sleep(350).then(() => { if (my === turn) answers(h); });
      const d = await run(h.does[n], stop.signal, behind || (!!h.talk && n > 0) /* the talk stands there: no hand goes looking for it again */); if (d !== undefined) r.out[n] = d; if (my !== turn) return false; if (d === undefined) { r.n = n; return false; } if (h.talk && !behind && !n) set({ say: h.talk.asks });
      if (h.talk && !behind && n === 1) answers(h); if (h.talk && !behind && n) looks(h.does[1] as Order, my);
    }
  } finally { if (holds) { clearInterval(holds); setTimeout(() => given.delete(c!), 500); } }
  r.words ??= h.better?.(r.out) ?? h.did; return true;
}
function next(ms: number) { clearTimeout(timer); if (!alive) return; timer = setTimeout(() => { if (!free() || voice() || document.hidden || performance.now() < calm) { next(1500); return; } on + 1 < hours.length ? void hour(on + 1) : void morning(); }, ms); }
/** The page of the hour stands above, he hasn't gone to another one. */
const there = () => { const p = nav.path().split('?')[0], own = (hours[on]?.path ?? '-').split('?')[0]; return own === '/' ? p === '/' : p.startsWith(own); };
/** The sun goes to that hour, and it happens. */
async function hour(i: number, ms = GLIDE): Promise<void> {
  const h = hours[i]; if (!h) return; const my = ++turn; on = i; since = performance.now(); stop.abort(); stop = new AbortController(); quietRing(); clearTimeout(timer); set({ to: h.at, ms, say: h.say, did: '', over: false }); const was = done(i) && !!ran[i]?.words;
  const missing = hours.map((x, k) => k).filter((k) => k < i && hours[k].part && !done(k));
  if (missing.length) { const p = people.pace; people.pace = 0; try { for (const k of missing) { await happens(k, my, true); if (my !== turn) return; } } finally { people.pace = p; } set({ say: h.say }); }
  await Promise.all([sleep(Math.min(ms, 1500)), canvas.system(h.path).catch(() => false)]); if (my !== turn) return; await sleep(500); if (my !== turn) return;
  if (was) { if (h.again) await run(h.again, stop.signal, false); if (my !== turn) return; if (h.talk && !h.ring) looks(h.does[1] as Order, my); } else { if (!(await happens(i, my)) && my !== turn) return; if (h.talk && !h.ring) await sleep(600); if (my !== turn) return; }
  const words = ran[i]?.words ?? h.did; if (!h.talk) set({ say: h.say, did: words }); else if (h.talk.ends) set({ say: h.talk.smart, did: words }); else answers(h); if (voice()) leads()?.tell(`${h.say} ${h.talk ? `${h.talk.asks}. Kleegr answered: ${h.talk.smart}${h.talk.ends ? ` ${words}` : ''}` : words}`, null);
  next(get().his ? HIS : REST);
}
/** The sun comes up over his own Dashboard (Chaim, Dec 25, 1:42 PM: "I want to see the regular clear dashboard"), and a moment later the phone rings. */
async function begins(): Promise<void> {
  const my = ++turn; on = 0; stop.abort(); set({ to: FROM - 60, ms: 0, say: '', did: '', his: false, over: false }); await sleep(60); if (my !== turn) return;
  set({ to: hours[0].at, ms: 1600, say: hours[0].say, did: get().own ? 'This is your day.' : WHOSE[String(S().plan.kit ?? '') || 'home-services'] ?? 'This is your day.' }); await Promise.all([sleep(3000), canvas.system('/').catch(() => false)]); if (my === turn) next(0);
}
/** The night is over. His Dashboard with all of it in, and one line on how he gets it; on the empty screen somebody else's day begins. */
async function morning(): Promise<void> {
  const my = ++turn; quietRing(); set({ to: TO + 90, ms: 1500, say: '', did: '' }); await sleep(1500); if (my !== turn) return;
  on = 0; set({ to: FROM - 60, ms: 0 }); await sleep(60); if (my !== turn) return; set({ to: hours[0].at, ms: 1600, say: 'This can be your day.', did: 'Our team sets it up for you.', over: true }); await canvas.system('/').catch(() => false); if (my !== turn) return;
  clearTimeout(timer); const goes = () => { if (my !== turn || !alive) return; if (useAlone.getState().mode !== 'empty') return; if (!free() || voice()) { timer = setTimeout(goes, 1500); return; } const k = String(S().plan.kit ?? ''); round = true; day.trade(ROUND[(ROUND.indexOf(k) + 1) % ROUND.length]); }; timer = setTimeout(goes, 6500);
}
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], NAMED: [RegExp, number][] = [[/night|sleep|late/i, 1390], [/evening|home|supper|after (?:work|hours)/i, 1110], [/afternoon/i, 900], [/lunch|noon/i, 780], [/morning|early/i, 420]];
/** The hour he means: "at two o'clock", "10:20", "at night". Before seven and nothing said: the afternoon. */
export function hourIn(x: string): number | undefined {
  const m = /\b(\d{1,2})(?::(\d\d))?\s*(am|pm)?\b/i.exec(x.replace(/\ba\.?m\.?(?=\W|$)/gi, 'am').replace(/\bp\.?m\.?(?=\W|$)/gi, 'pm').replace(new RegExp(`(?<=\\b(?:at|to) )(?:${WORDS.join('|')})\\b|\\b(?:${WORDS.join('|')})(?= ?(?:am|pm|o'?clock)\\b)`, 'gi'), (w) => String(WORDS.indexOf(w.toLowerCase()) + 1)));
  if (!m) return NAMED.find(([r]) => r.test(x))?.[1]; const h = Number(m[1]), half = m[3]?.toLowerCase(); if (h > 23) return undefined; if (h > 12) return h * 60 + Number(m[2] ?? 0); if (h === 12) return half === 'am' ? 1440 : 720 + Number(m[2] ?? 0);
  return (h + (half === 'pm' || (!half && h < 7) ? 12 : 0)) * 60 + Number(m[2] ?? 0);
}
export const day = {
  /** It stands there, and goes by. */
  begins() { alive = true; whose = ''; day.fits(); },
  ends() { alive = false; turn++; stop.abort(); quietRing(); clearTimeout(timer); },
  /** Another business stands above, or another visitor stands in front of it: his day begins in the morning. */
  fits() { const w = `${S().visitor}|${String(S().plan.kit ?? '')}`; if (!alive || w === whose) return; const first = !whose; whose = w; quietRing(); hours = hoursOf(); ran = []; on = -1; turn++; stop.abort(); set({ to: FROM - 60, ms: 0, say: '', did: '', his: false, over: false, own: !round && !first && !!S().plan.kit }); round = false; clearTimeout(timer); timer = setTimeout(() => void begins(), 350); },
  /** He signs up: the day stands still under it, and what was going on ends its sentence when he's back. */
  waits(yes: boolean) { if (yes) { turn++; stop.abort(); quietRing(); clearTimeout(timer); } else if (alive && on > 0 && get().say) void hour(on, 400); else if (alive && on >= 0) next(HIS / 2); },
  /** An order or a page of his own: the hour that was going on ends here, not a word more about it. */
  leaves() { if (!alive) return; turn++; stop.abort(); quietRing(); set({ say: '', did: '', his: true, over: false }); next(LOOKS); },
  /** His finger is in the Kleegr above: no other hour comes. What was going on may end, unless he went to another page. */
  touches() { if (!alive || on < 0) return; calm = performance.now() + LOOKS; const was = nav.path(); set({ his: true }); setTimeout(() => { if (nav.path() !== was && !there()) day.leaves(); }, 800); },
  trade(key: string) { openIndustry(key); day.fits(); },
  /** His finger has it. Which hour is under it says what's there. */
  holds() { turn++; stop.abort(); quietRing(); clearTimeout(timer); set({ held: true, his: true, knows: true, over: false }); },
  over(t: number) { const h = day.near(t); if (h && h.say !== get().say) set({ say: h.say, did: '' }); },
  near: (t: number): Hour | undefined => hours.reduce<Hour | undefined>((a, h) => (!a || Math.abs(h.at - t) < Math.abs(a.at - t) ? h : a), undefined),
  drops(t: number) { calm = 0; set({ held: false, his: true, knows: true }); const h = day.near(t); if (h) void hour(hours.indexOf(h), 420); },
  /** He touched the sky beside the sun. Somebody who hasn't pushed it yet only wants it to begin: it doesn't jump into the middle of the day (EASY: "Yossi is done there." Who? Where?). */
  sky(t: number) { if (get().knows) day.drops(t); else day.more(); },
  /** "What happens at night?" */
  at(x: string) { const t = hourIn(x); if (t !== undefined) day.drops(t); return t !== undefined; },
  /** "Show me more", "what else", or a press on the sun: the next hour. */
  more() {
    if (!hours.length) return; const his = get().his; calm = 0; set({ held: false, his: true, knows: true }); if (!his && on >= FIRST && performance.now() - since < 3000) return; // it began by itself as he pressed: that's the one he asked for, and nothing is skipped (EASY)
    void hour(on + 1 < hours.length ? Math.max(FIRST, on + 1) : 0, 1200); },
  /** His day still goes by: whoever only looks isn't gone (frame/alone.ts). */
  goes: () => alive && !get().over && on >= 0 && on < hours.length,
  hours: () => hours,
};
Alone.shows = () => day.goes();
useAlone.subscribe((s, was) => { if (s.mode === 'empty' && was.mode !== 'empty') set({ knows: false, own: false }); });
if (typeof window !== 'undefined') Object.assign(window, { klDay: day });
