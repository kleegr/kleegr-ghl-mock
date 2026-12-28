/**
 * THE ENGINE: start, next, back, stop. Nothing goes on by itself. Between two beats he may ask for anything else, look at another page, press what he likes: "next" goes on where it was, on the right page, with everything that belongs to it.
 */
import { lit } from '@/acts/tour/her';
import { visitor, type Notes } from '../index';
import { small } from '../small';
import { opens, whoIs } from '../builder/opens';
import { tradeOf } from '@/assistant/ready';
import { sizedAs } from '@/store/sized';
import { forget, S, settle } from './glass';
import { beatsOf, comesNew, letGo, type Made } from './his';
import { builtOf } from './built';
import { taleOf } from './made';
import { sceneTale, type Scene } from './scene';
import { lineOf } from './knows';
import { askOnce, enough, MOST, nextOf } from './ride';
import type { Beat, Ctx, Guess, Part, Tale, Told } from './types';

export type Move = 'start' | 'next' | 'back' | 'stop';
type Row = 'ride' | 'his' | 'built';
interface On { row: Row; list: Beat[]; i: number; made?: Made; does: string; seen: Set<string>; about?: string; /** A case he told himself. */ scene?: Scene; /** What the ride asked him already. */ asked: Set<string>; found?: { i: number; q: { asks?: string; guess?: Guess } } }
const on: Partial<Record<Row, On>> = {}; /** What comes after the last one. */ const THEN: Record<Row, string> = { ride: 'enough is known of him: say in one sentence what his trouble costs him, then build his', built: 'his story, one customer of his from the first word to the money', his: 'ask him what that would change by him, then the free demo' };
/** What the running beat did already, before the light stands on it. */ let soonIs = ''; export const known = (): boolean => !!soonIs || !!on[now]?.list[on[now]!.i]?.will;
/** He talks while it builds: only the next move ends it. */ let cut = new AbortController(); let now: Row = 'ride', busy: Promise<unknown> = Promise.resolve();
const ALL = /\ball (?:of )?(?:kleegr|it|this|the system)\b|\beverything\b|what (?:is|are|does) (?:this|kleegr|it)\b(?! about)|\boverview\b|\btour\b/i;
/** He wants to see it from there on: "how do I get paid" begins with the bill. */
const FROM: [RegExp, string][] = [[/\bget(?:s|ting)? paid\b|\bbills?\b|invoice|payment/i, 'bill'], [/review|google/i, 'end'], [/\bwho (?:gets|has|does) (?:it|the job)|send (?:a|my) (?:man|guy|worker)|schedul/i, 'has'], [/\bboard\b|where (?:is it|does it go|it goes) (?:then|after)/i, 'card']];
const notes = (): Notes => visitor.get().notes, no = (why: string): Told => ({ ok: false, did: '', why, beat: { n: 0, of: 0 } }), gone = (m?: Made) => !!m && !S().contacts.some((c) => c.id === m.id);

/** His Kleegr stands there already, since he said what he does, or since it was built: nothing gets turned over once more. */
const isHis = (n: Notes): void => { if (S().plan.kit !== sizedAs({ does: tradeOf(n.does)?.key ?? n.does }).key) opens(n); };
/** Whose story it is: a case he told himself comes before the one his trade has. */
const its = (n: Notes, about: string, scene?: Scene): Tale => { const t = taleOf(n, about); return (scene && sceneTale(t, scene, about)) || t; };
function begins(row: Row, about: string, scene?: Scene): On | string {
  const n = notes(); forget();
  if (row === 'ride') { const was = on.ride; return (on.ride = was ? { ...was, does: n.does } : { row, list: [], i: -1, does: n.does, seen: new Set(), asked: new Set() }); }
  if (!whoIs(n) && !scene) return 'nobody knows yet what he does'; if (row === 'built') { const l = builtOf(n); return l ? (on.built = { row, list: l, i: -1, does: n.does, seen: new Set(), asked: new Set() }) : 'nobody knows yet what he does'; }
  if (on.his?.made) letGo(on.his.made); if (whoIs(n)) isHis(n); const made = comesNew(its(n, about, scene)), asked = new Set(on.ride?.asked ?? []), list = beatsOf(made, n, asked), id = !scene && about.split(/\s+/).length < 12 ? FROM.find(([r]) => r.test(about))?.[1] : undefined; return (on.his = { row, list, i: Math.max(0, list.findIndex((x) => x.id === id)) - 1, made, does: n.does, seen: new Set(), asked, about, scene });
}
/** His Kleegr became another one in the middle of it (he said what he does): the same step, with a customer of his real trade. */
function still(x: On): On { if (x.row !== 'his' || !gone(x.made)) return x; const n = notes(); if (whoIs(n)) isHis(n); const made = comesNew(its(n, x.about ?? '', x.scene)); return (on.his = { ...x, made, list: beatsOf(made, n, x.asked), does: n.does, seen: new Set(), asked: new Set() }); }
/** What's worth finding out at this step, made up once: whoever asks twice gets the same. First what only his trade knows, and in the ride the second time a guess. */
function finds(x: On, last: boolean): { asks?: string; guess?: Guess } {
  if (last) return {}; if (x.found?.i === x.i) return x.found.q; const n = notes(); let q: { asks?: string; guess?: Guess } = {};
  if (x.row !== 'built' && whoIs(n)) { const own = lineOf(n); if (x.row === 'ride' && x.i > 0 && !n.hurts.length && !x.asked.has('guess')) { x.asked.add('guess'); q = { guess: own.guess }; } else { const w = askOnce('ways', own.ask, n, x.asked); if (w) q = { asks: w }; } }
  if (!q.asks && !q.guess) { const w = x.list[x.i]?.asks?.(); if (w) q = { asks: w }; } x.found = { i: x.i, q }; return q;
}
const ofAll = (x: On) => (x.row === 'ride' ? MOST : x.list.length);

async function plays(x: On, c: Ctx, part: Part, back: boolean): Promise<Told> {
  const b = x.list[x.i], n = notes(), was = x.seen.has(b.id); lit({}); if (!b.keeps) await c.clear(); x.seen.add(b.id); if (x.row === 'his') small.add(b.page); const did = back || was ? await (b.again ?? ((y: Ctx) => b.do(y, part)))(c) : await b.do(c, part);
  const last = x.row === 'ride' ? enough(n, x.i + 1) : x.i === x.list.length - 1, then = x.row === 'ride' ? undefined : x.list[x.i + 1], at = { n: x.i + 1, of: ofAll(x) };
  if (!did) { x.seen.delete(b.id); return { ok: false, did: '', why: `${b.name}: it did not come up`, beat: { ...at, ...(then ? { next: then.name } : {}) } }; }
  const { asks, guess } = finds(x, last); return { ok: true, did: `beat ${at.n} of ${at.of}: ${did}`, say: b.say(), ...(guess ? { guess } : {}), beat: { ...at, ...(asks ? { asks } : {}), ...(b.can ? { can: b.can() } : {}), ...(last ? { over: true, next: THEN[x.row] } : then ? { next: then.name } : {}) } };
}
/** One move. {row}: which one it is when it starts; next, back and stop go on with the one that ran last. */
export async function story(move: Move, c: Ctx, o: { row?: Row; about?: string; scene?: Scene } & Part = {}): Promise<Told> {
  const about = o.about ?? '', row = o.row ?? (move === 'start' ? (o.scene ? 'his' : ALL.test(about) && !/\b(?:job|customer|order|call)\b/i.test(about) ? 'ride' : whoIs(notes()) ? 'his' : 'ride') : now);
  if (move === 'stop') { settle(); forget(); const x = on[now]; if (now === 'his' && x?.made) letGo(x.made); return { ok: true, did: 'it stopped, the page stays as it is', beat: { n: (x?.i ?? -1) + 1, of: x ? ofAll(x) : 0 } }; }
  settle(); let x = move === 'start' ? undefined : on[row]; if (move !== 'start' && !x) move = 'start'; if (!x) { const y = begins(row, about, o.scene); if (typeof y === 'string') return no(y); x = y; } now = row; x = still(x);
  if (move === 'back') x.i = Math.max(0, x.i - 1); else { if (row === 'ride' && x.i >= x.list.length - 1) { const b = nextOf(notes(), x.list.map((y) => y.id), x.asked); if (!b) return no('all of it went by already: build his now'); x.list.push(b); } if (x.i >= x.list.length - 1) return no(row === 'his' ? 'that was the last one, the story is over' : 'that was the last one, his Kleegr stands there'); x.i++; }
  cut.abort(); cut = new AbortController(); soonIs = ''; const mine: Ctx = { ...c, signal: cut.signal, tell: (w) => (soonIs = w) }, it = x, p = busy.catch(() => undefined).then(() => plays(it, mine, { words: o.words, who: o.who, amount: o.amount }, move === 'back')); busy = p; return p;
}
/** What runs right now, for whoever asks (the checks, the log). */ export const spot = (): { row: Row; n: number; of: number; id?: string } => { const x = on[now]; return { row: now, n: (x?.i ?? -1) + 1, of: x ? ofAll(x) : 0, id: x?.list[x.i]?.id }; };
/** It isn't through yet: what's coming up right now, and what it means for him. */ export const soon = (): Told => { const x = on[now], b = x?.list[x.i]; if (!x || !b) return no('nothing runs'); const last = x.row === 'ride' ? enough(notes(), x.i + 1) : x.i === x.list.length - 1, { asks, guess } = finds(x, last); return { ok: true, did: `beat ${x.i + 1} of ${ofAll(x)}: ${b.will?.() ?? (soonIs || b.name)}`, say: b.say(), ...(b.will ? { later: 'it fills up in front of him, a few seconds' } : {}), ...(guess ? { guess } : {}), beat: { n: x.i + 1, of: ofAll(x), ...(asks ? { asks } : {}), ...(b.can ? { can: b.can() } : {}), ...(last ? { over: true, next: THEN[x.row] } : x.list[x.i + 1] ? { next: x.list[x.i + 1].name } : {}) } }; };
/** What it's about, in one line: for whoever tells the mind that his own is ready. */ export const about = (n = notes()): string => { const t = taleOf(n); return `${t.in.way === 'call' ? 'a call' : 'a WhatsApp'}: "${t.in.says}", all the way to the paid bill`; };
/** Somebody new. */ export const leftAlone = (): void => { forget(); if (on.his?.made) letGo(on.his.made); delete on.ride; delete on.his; delete on.built; now = 'ride'; };
