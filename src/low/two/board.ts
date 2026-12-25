/**
 * The board: which switches are on, and what they do. A switch that goes on does its thing in the Kleegr above right away. Are all four on, that customer's own page comes, and then the next one
 * runs through by himself: that's what the switches are for. Else no page ever comes without his finger. Nobody there: the four go on one after the other, all of them go dark, it begins anew.
 * Nothing in here waits for an answer, and nothing counts how far he is.
 */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { useAlone, Alone } from '@/frame/alone';
import { small } from '@/frame/pen';
import { useStore } from '@/store/useStore';
import { begins, counts, fails, forget, full, now } from './one';
import { boards, forgets, type Act, type Switch } from './switches';

export interface Board { /** The first four, or the other four. */ side: 0 | 1; on: Record<string, true>; /** What each one did last, in two or three words. */ did: Record<string, string>; /** The sentence on top. Nothing: "switch it on. sit back." */ line: string; /** Whose words these are, when somebody writes: the customer's or Kleegr's. */ by: '' | 'them' | 'us'; /** This one is at it right now. */ busy: string; /** Nobody stands there, it plays by itself. */ alone: boolean }
const EMPTY: Board = { side: 0, on: {}, did: {}, line: '', by: '', busy: '', alone: false };
export const useBoard = create<Board>()(() => EMPTY);
const get = useBoard.getState, put = useBoard.setState, S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), talk = () => (window as unknown as { klTalk?: Talk }).klTalk, all = () => boards().flat();
const say = (line: string, by: Board['by'] = '') => put({ line, by }), hears = () => (talk()?.get().state ?? 'rest') !== 'rest';

let turn = 0, ctl = new AbortController(), times: Record<string, number> = {}, soon: ReturnType<typeof setTimeout> | undefined, last = { key: '', at: 0 }, /** What's going on right now, and whether the customer has an answer already. */ doing: { x: Switch; a: Act; wrote: boolean } | undefined;
/** Switches that are on and wait for the one that's at it: he pressed them one after the other, so that's how they come. Nobody waits for a whole talk: once the customer has an answer it's the next one's turn. */
let owed: Switch[] = [];
/** The next customer runs through without a finger (goesOn). */
let alone = 0;
/** Whatever runs, it stops, and nothing comes behind it. */
const stops = () => { turn++; alone = 0; ctl.abort(); ctl = new AbortController(); clearTimeout(soon); doing = undefined; };
export const four = (): Switch[] => boards()[get().side];
/** The orders come with the voice, and that one is a second behind the page. */
async function work(my: number) { for (let i = 0; i < 60 && my === turn; i++) { const w = talk()?.work; if (w) return w; await sleep(100); } return undefined; }
/** The first sentence that says something, short enough to stand big on the glass. */
const shorts = (x: string) => x.replace(/^(hi|hello)( [A-Z]\w+)?, /i, '').replace(/'/g, '\u2019').split(/(?<=[.?!])\s+/).find((y) => { const n = y.split(/\s+/).length; return n >= 4 && n <= 12; }) ?? '';
/** While a customer and Kleegr write back and forth, the big line is what they write: his first words, and the answer. */
function follows(id: string, my: number): () => void {
  const said = { them: false, us: false }, talks = () => { const s = S(), v = new Set(s.conversations.filter((x) => x.contactId === id).map((x) => x.id)); return s.messages.filter((m) => v.has(m.conversationId)); }, was = new Set(talks().map((m) => m.id)); let n = S().messages;
  const off = useStore.subscribe((s) => { if (my !== turn) { off(); return; } if (s.messages === n) return; n = s.messages; for (const m of talks()) { if (was.has(m.id)) continue; was.add(m.id); const by = m.direction === 'inbound' ? 'them' : 'us', t = shorts(m.body); if (by === 'us' && doing && !doing.wrote) { const d = doing; d.wrote = true; if (owed.length) setTimeout(() => { if (doing === d) cuts(); }, 1100); } if (said[by] || !t) continue; said[by] = true; say(`\u201c${small(t).replace(/\.$/, '')}\u201d`, by); } });
  return off;
}
/** That talk goes on without us looking: it's done, and the next one begins. */
function cuts() { const d = doing, x = owed.find((y) => get().on[y.key]); if (!d?.wrote || !x) return; owed = owed.filter((y) => y !== x); counts(); put((s) => ({ did: { ...s.did, [d.x.key]: d.a.tile([]) } })); void does(x); }
async function plays(a: Act, my: number): Promise<string[] | undefined> {
  const w = await work(my), did: string[] = []; if (!w) return undefined; const off = a.talk ? follows(a.talk, my) : undefined;
  try { for (const x of a.run) { if (my !== turn) return undefined; if (typeof x === 'number') await sleep(x); else { const o = typeof x === 'function' ? x() : x; if (o === false) return undefined; if (!o) continue; const r = await w.run(o[0], o[1], ctl.signal, () => my === turn); if (my !== turn || !r.ok) return undefined; did.push(r.did); } } if (off) await sleep(1300); } finally { off?.(); }
  return my === turn ? did : undefined;
}
/** It does its thing once. Didn't work with this one: with the next one. */
async function does(x: Switch): Promise<boolean> {
  stops(); const my = turn; put({ busy: x.key }); let did: string[] | undefined, a: Act | undefined;
  for (let i = 0; i < 3 && !did && my === turn; i++) { begins(); a = x.act(times[x.key] ?? 0); times[x.key] = (times[x.key] ?? 0) + 1; if (!a) break; doing = { x, a, wrote: false }; if (a.first) say(a.first); did = await plays(a, my); if (!did && my === turn) fails(); }
  if (my !== turn) return false; doing = undefined; if (!did || !a) { put({ busy: '' }); say(''); owes(900); return false; }
  counts(); put((s) => ({ busy: '', line: a.says(did), by: '', did: { ...s.did, [x.key]: a.tile(did) } }));
  if (get().alone) return true; if (hears()) (window as unknown as { klLeads?: { tell?: (x: string, id: null) => void } }).klLeads?.tell?.(a.says(did), null); /* the voice is on: she says it too */ if (useAlone.getState().mode === 'his') Alone.here(); // it just did something for him: he's looking, not gone
  if (!owes(1300) && four().every((y) => get().on[y.key])) soon = setTimeout(() => { if (my === turn && !hears()) void goesOn(); }, 3600); return true;
}
/** The next one that waits, after he had time to look at this one. */
function owes(ms: number): boolean { owed = owed.filter((x) => get().on[x.key]); if (!owed.length || get().busy) return false; clearTimeout(soon); soon = setTimeout(() => { const x = owed.shift(); if (x && get().on[x.key] && !get().busy) void does(x); }, ms); return true; }
/** Everything about this customer, on his own page: what he wrote, his job, his bill. */
async function file(my: number): Promise<boolean> { const o = now(), w = o && o.did.length > 2 ? await work(my) : undefined; if (!o || !w || my !== turn) return false; const r = await w.run('contact.open', { who: full(o.c) }, ctl.signal, () => my === turn); if (my !== turn || !r.ok) return false; const s = S(), side = s.opportunities.some((x) => x.contactId === o.c.id && x.status === 'open') ? '' : s.invoices.some((x) => x.contactId === o.c.id) ? 'Payments' : 'Appointments'; if (side) { await sleep(120); document.querySelector<HTMLElement>(`nav[aria-label="About this contact"] button[aria-label="${side}"][aria-pressed=false]`)?.click(); } say(`everything about ${o.c.firstName}, in one place.`); return true; }
/** All four are on. His page, and then somebody new writes, and nobody presses anything: it runs. Once, then it's quiet. */
async function goesOn() {
  const my = (alone = turn), still = () => my === turn && !hears() && useAlone.getState().mode === 'his'; if (get().side === 0) { if (await file(my)) await sleep(5200); if (!still()) return;
    for (const x of four()) { if (!still()) return; begins(); const a = x.act(times[x.key] = (times[x.key] ?? 0) + 1); if (!a) continue; put({ busy: x.key }); doing = { x, a, wrote: false }; if (a.first) say(a.first); const did = await plays(a, my); if (my !== turn) return; doing = undefined; if (!did) { put({ busy: '' }); continue; } counts(); put((s) => ({ busy: '', line: a.says(did), by: '', did: { ...s.did, [x.key]: a.tile(did) } })); Alone.here(); if (owes(900)) return; await sleep(2600); } }
  if (still()) say(ALLON);
}
const OFF = 'off. that one\u2019s yours again.';
/** That it's off stands there for a moment, then the first words again. */
const off = (line = OFF) => { say(line); setTimeout(() => { if (get().line === line) say(''); }, 3000); };
/** The same thing pressed twice in one go (a finger that trembles) is one press. */
const twice = (key: string) => { const t = performance.now(), yes = last.key === key && t - last.at < 350; last = { key, at: t }; return yes; };
export const ALLON = 'it all runs. go home early.';
const rule = (x: Switch, on: boolean) => { if (!x.rule) return; for (const w of S().workflows.filter((y) => x.rule!.test(y.name))) if ((w.status === 'published') !== on) S().switchWorkflow(w.id, on); };
const lit = (x: Switch) => { rule(x, true); put((s) => ({ on: { ...s.on, [x.key]: true } })); };
/** Somebody wants something while it plays by itself: then it's his. */
const his = () => { if (useAlone.getState().mode !== 'empty') return; shown++; if (get().alone) board.dark(); };
export const board = {
  press(x: Switch) {
    his();
    if (twice(x.key)) return; const was = doing && doing.x.key !== x.key; owed = owed.filter((y) => y.key !== x.key);
    if (!get().on[x.key]) { lit(x); if (was || owed.length) { owed.push(x); if (was) cuts(); else owes(600); } else void does(x); return; }
    if (!was) stops(); rule(x, false); put((s) => { const on = { ...s.on }, did = { ...s.did }; delete on[x.key]; delete did[x.key]; return { on, did, busy: was ? s.busy : '' }; }); off(); owes(900);
  },
  /** By voice, "all of them": the four that stand there, one after the other, or everything off. */
  all(on: boolean) { his(); if (!on) { const l = Object.keys(get().on); stops(); owed = []; for (const x of all()) if (l.includes(x.key)) rule(x, false); put({ on: {}, did: {}, busy: '' }); off('all off. it\u2019s yours again.'); return; } const l = four().filter((x) => !get().on[x.key]); l.forEach(lit); owed.push(...l); if (!owes(100) && !l.length) say(ALLON); },
  /** The other four. What's on stays on. */
  turns() { if (twice('turns')) return; if (alone || !doing) { stops(); put({ busy: '' }); } put((s) => ({ side: s.side ? 0 : 1, line: '', by: '' })); },
  /** Everything dark, for somebody new or another business. */
  dark(line = '') { stops(); owed = []; times = {}; forget(); forgets(); put({ ...EMPTY, line }); },
  /** He told what bothers him, and here's a switch for that (visit/ideas.ts): the first of these that's there and still off goes on. */
  takes(l: string[]): boolean { const mine = all(), x = l.map((k) => mine.find((y) => y.key === k)).find((y) => y && !get().on[y.key]); if (!x) return false; const side = boards()[0].includes(x) ? 0 : 1; if (side !== get().side) put({ side }); board.press(x); return true; },
  /** By voice: "switch on the bills". The name of the one it flipped, or nothing. */
  say(words: string): string { const w = words.toLowerCase(), mine = all(), hit = mine.map((x) => ({ x, n: `${x.name} ${x.also ?? ''}`.toLowerCase().split(/[^a-z]+/).filter((y) => y.length > 3 && !/^(answer|send|give|with|back|missing|tell|them|where)$/.test(y) && w.includes(y.replace(/s$/, ''))).length })).sort((a, b) => b.n - a.n)[0]; if (!hit?.n) { if (!/\b(all|every\w*|both)\b/.test(w)) return ''; board.all(!/\boff\b|\bstop\b/.test(w)); return 'all of them'; } const no = /\boff\b|\bstop\b/.test(w); if (!!get().on[hit.x.key] === !no) return hit.x.name; const side = boards()[0].includes(hit.x) ? 0 : 1; if (side !== get().side) put({ side }); board.press(hit.x); return hit.x.name; },
};
/** Nobody there: one after the other goes on, that customer's page, and it's dark again. A finger ends it at once, and what it presses counts. */
async function shows() {
  const mine = ++shown, gone = () => mine !== shown || useAlone.getState().mode !== 'empty'; await sleep(4000); if (gone()) return; put({ alone: true });
  for (const x of four()) { if (gone()) return; lit(x); await does(x); if (gone()) return; await sleep(3600); }
  const my = turn; if (gone()) return; if (await file(my)) await sleep(5000); if (gone()) return; say(ALLON); await sleep(5000); if (gone()) return; board.dark(); Alone.next(); if (!gone()) void shows();
}
let shown = 0;
/** From when it stands there until it goes. */
export function wakes(): () => void {
  let who = S().visitor, mode = useAlone.getState().mode; if (mode === 'empty') void shows();
  const a = useAlone.subscribe((s) => { if (s.mode === mode) return; const was = mode; mode = s.mode; if (s.mode === 'empty') { board.dark(); void shows(); } else if (was === 'empty') { shown++; if (get().alone) board.dark(); } });
  const b = useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; const again = get().alone; board.dark(!again && s.plan.kit ? 'this is your Kleegr now. switch it on.' : ''); if (again) void shows(); });
  Object.assign(window, { klSwitch: board.say, klBoard: board }); return () => { a(); b(); shown++; stops(); };
}
