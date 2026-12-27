/**
 * AFTER HE'S GONE (Chaim, Dec 27, 3:29 PM: "After the show we should get an email ... His conversation should also get attached to the email to us ... after the show we can go through each individual and see how it went." 3:30 PM: "We will send it to him. It's nothing with you.").
 * One email for each visitor who really talked, to our own team and never to him: who he is, his talk, his pictures, and the link to his own demonstration.
 *   what he told and the talk itself comes from the LEARNER (agents/learn), his Kleegr as he left it from mine/look.ts, the pictures from the camera (src/see) over these three:
 *     After.picture(blob, 'talk' | 'smile' | 'badge')   JPEG, longest side 1000 at most. As often as there's a better one: the newest four of him stay, and the newest two of his badge
 *     After.badge({ name, company, words })             what stands on his badge, only what's really there
 *   ONE MIND (src/mind) leads the visit: this hangs on its two hooks by itself (`window.klMind`), nothing to call. `said(f)`: each whole sentence, so "don't save this" and a child count in that second. `over(f)`: he's gone, the whole visit.
 *     The card (`klMindNow().him`) is looked at each second. Whoever tells it another way: After.said, After.card, After.missed, After.over. The page finds out by itself too that he's gone (frame/alone.ts): twice is once
 * When the pictures are taken is the camera's side. All of it stays in this page's memory until he's gone. "Don't save", or a child: thrown away in the same second, and nothing goes out.
 * It goes to our own server (POST /api/after), and only when that one says it's on. Without internet it waits on this device, three days at most.
 */
import { useAlone } from '@/frame/alone';
import { useStore } from '@/store/useStore';
import { seal } from '../mine/keep';
import { holds, pack, type Held } from '../mine/look';
import { gone, type Visit } from '@/agents/learn';
import { ends, led, tells, tellsCard, tellsMiss, type Card } from '@/agents/learn/record';

export type Kind = 'talk' | 'smile' | 'badge';
export interface Badge { name?: string; company?: string; words?: string }
interface Pic { kind: Kind; at: number; data: string }
/** What goes to the server, once for each visitor. */
export interface Parcel { id: string; at: number; visit: Visit; /** His demonstration, scrambled (mine/keep.ts). `code` opens it: it stands only in the link in the email. */ demo?: { id: string; data: string; code: string }; pics: { kind: Kind; data: string }[]; badge?: Badge }

let pics: Pic[] = [], badge: Badge | undefined, held: Held | undefined;
const no = () => !!(globalThis as { klNoKeep?: boolean }).klNoKeep, text = (x: unknown, n: number) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : ''), MOST = 500_000, /** The server takes about four megabytes at once. */ ALL = 3_200_000;
const read = async (b: Blob): Promise<string> => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
/** Whose picture is it? One that comes too late, when he's gone already, belongs to nobody. */ let who = 0;
const safe = <T,>(f: () => T, or: T): T => { try { return f(); } catch (e) { console.warn('after', e); return or; } };
const known = new WeakMap<Blob, string>(); let hands = 0;
const drop = () => { who++; pics = []; badge = undefined; held = undefined; };

export const After = {
  async picture(b: Blob, kind: Kind): Promise<void> { const mine = who; if (no() || !b || b.size > MOST || !/^image\/jpeg$/.test(b.type)) return; const data = await read(b); if (mine !== who || no()) return; pics.push({ kind, at: Date.now(), data }); const badges = pics.filter((p) => p.kind === 'badge').slice(-2), him = pics.filter((p) => p.kind !== 'badge').slice(-4); pics = [...him, ...badges]; },
  /** The camera's side (src/see/snap-talk.ts) hands over the best there is right now, five of him at most and one of his badge, all of it each time: what isn't in it any more is gone. Nothing in it: all of his are gone. */
  async camera(l: { blob: Blob; kind: Kind }[], b?: Badge): Promise<void> { const mine = who, my = ++hands; if (no()) return; const got: Pic[] = []; for (const { blob, kind } of l) if (blob.size <= MOST && /^image\/jpeg$/.test(blob.type)) got.push({ kind, at: Date.now(), data: known.get(blob) ?? (await read(blob).then((d) => { known.set(blob, d); return d; })) }); if (mine !== who || my !== hands || no()) return; pics = got; badge = undefined; if (b) After.badge(b); },
  badge(b: Badge): void { if (no() || !b) return; const l = { name: text(b.name, 60), company: text(b.company, 80), words: text(b.words, 240) }; if (l.name || l.company || l.words) badge = l; },
  said(by: 'he' | 'you', words: string, at?: number): boolean { return safe(() => tells(by, text(words, 1200), at), true); },
  card(him: Card): void { safe(() => tellsCard(him), undefined); },
  missed(k: 'no' | 'team' = 'team'): void { safe(() => tellsMiss(k), undefined); },
  over(end: 'away' | 'fresh' = 'away'): void { const mine = who; safe(() => ends(end), undefined); if (mine === who) drop(); /* nobody who talked: his pictures go with him */ },
  /** What lies here right now, for a look. */ now: () => ({ pics: pics.map((p) => p.kind), badge, his: held?.s.account.name ?? '' }),
};

// ── the shelf: what couldn't go out yet waits on this device ──
const SHELF = 'kl-after', box = (): Promise<IDBDatabase | null> => new Promise((ok) => { try { const r = indexedDB.open(SHELF, 1); r.onupgradeneeded = () => r.result.createObjectStore('out', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
let db: Promise<IDBDatabase | null> | undefined; const near = new Map<string, Parcel>();
const shelf = async <T,>(f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> => { const d = await (db ??= box()); if (!d) return undefined; return new Promise((ok) => { try { const r = f(d.transaction('out', 'readwrite').objectStore('out')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined); } catch { ok(undefined); } }); };
const lay = async (p: Parcel) => { near.set(p.id, p); await shelf((s) => s.put(p)); }, off = async (id: string) => { near.delete(id); await shelf((s) => s.delete(id)); };
const waiting = async (): Promise<Parcel[]> => { const l = (await shelf<Parcel[]>((s) => s.getAll())) ?? []; for (const p of l) if (!near.has(p.id)) near.set(p.id, p); return [...near.values()].sort((a, b) => a.at - b.at); };

// ── one mind: its hooks ──
interface Told { who: 'he' | 'you'; text: string; /** Date.now() */ at?: number; miss?: 'no' | 'team' }
interface Mind { on?: boolean; said?: (f: (x: Told) => void) => unknown; over?: (f: (v: { him?: Card; talk?: Told[] }) => void) => unknown }
const mind = () => (globalThis as { klMind?: Mind }).klMind, him = () => (globalThis as { klMindNow?: () => { him?: Card } }).klMindNow?.().him;
const full = (c?: Card): c is Card => !!c && [c.does, c.company, c.name, c.size, ...(c.sells ?? []), ...(c.troubles ?? []), ...(c.uses ?? [])].some((x) => !!x?.trim());
let hung: Mind | undefined;
/** Hangs on as soon as the mind is there. Without `said` the whole talk comes in at the end, and is held against "don't save" and a child then. */
function hangs(): void {
  const m = mind(); if (!m || m === hung) return; hung = m; const live = typeof m.said === 'function', one = (x: Told) => { const ok = After.said(x.who, x.text, x.at && x.at > 1e12 ? x.at : undefined); if (ok && x.who === 'he' && x.miss) After.missed(x.miss); };
  if (live) m.said!(one); m.over?.((v) => { if (!live) (v.talk ?? []).forEach(one); else for (const x of v.talk ?? []) if (x.miss) safe(() => tellsMiss(x.miss!, x.text), undefined); if (led() && full(v.him)) After.card(v.him); if (led()) After.over(); });
}

type Answer = 'ok' | 'off' | 'net';
/** Our own tries, as on the closing page: the server marks them TRY. */ const tries = () => { try { return !!localStorage.getItem('kl.try'); } catch { return false; } };
let door = async (o: Record<string, unknown>): Promise<Answer> => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 45_000);
  try { const r = await fetch('/api/after', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tries() ? { ...o, try: 1 } : o), signal: stop.signal }); if (!(r.headers.get('content-type') ?? '').includes('json')) return r.status < 500 ? 'off' : 'net'; const j = (await r.json()) as { ok?: boolean; why?: string }; return j.ok ? 'ok' : j.why === 'off' ? 'off' : 'net'; } catch { return 'net'; } finally { clearTimeout(t); }
};
/** For trying it without a server. */ export const doorWith = (f: typeof door) => { door = f; };
let going: Promise<void> | null = null;
const sends = (): Promise<void> => (going ??= (async () => { for (const p of await waiting()) { if (Date.now() - p.at > 3 * 864e5) { await off(p.id); continue; } const a = await door({ do: 'gone', ...p }); if (a === 'net') break; await off(p.id); } })().finally(() => { going = null; }));

/** Did he really talk? A tap in passing, or "hello" and gone, is no email. */
export const talked = (v: Visit): boolean => { const he = v.talk.filter((x) => x.who === 'he'); return he.length > 2 || (he.length > 0 && !!(v.does || v.trade || v.name)) || /^(?:sent|booked|called|home)$/.test(v.gave.how); };
/** His own name, number and address, wherever he said, typed or wore them: they stay out of his demonstration. */
const his = (v: Visit, b?: Badge): string[] => [...new Set([v.gave.phone, v.gave.email, v.gave.name, v.card?.name, b?.name, ...v.talk.filter((x) => x.who === 'he').flatMap((x) => [...(x.text.match(/(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b/g) ?? []), ...(x.text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []), x.text.match(/\b(?:[Mm]y name(?:[\u2019']s| is)|I(?:[\u2019']| a)m|[Tt]his is) ([A-Z][a-z\u2019'-]+(?: [A-Z][a-z\u2019'-]+)+)/)?.[1]])].filter((x): x is string => !!x))];
async function left(v: Visit): Promise<void> {
  if (mind()?.on && !v.talk.length) return; /* the mind still hands over what was said */ const mine = { pics, badge, held }; drop(); if (!talked(v)) return; let demo: Parcel['demo'];
  try { const l = mine.held && pack(his(v, mine.badge), mine.held); if (l) demo = await seal(l); } catch (e) { console.warn('after', e); }
  let room = ALL; const l = [...mine.pics].reverse().filter((p) => (room -= p.data.length) > 0).reverse();
  await lay({ id: v.id, at: Date.now(), visit: v, ...(demo ? { demo } : {}), pics: l.map(({ kind, data }) => ({ kind, data })), ...(mine.badge ? { badge: mine.badge } : {}) }); await sends();
}
/** Runs as long as the page is there. */
export function start(): () => void {
  const there = () => { const m = useAlone.getState().mode; return led() || (m !== 'empty' && m !== 'plays'); }, f = (v: Visit) => { void left(v); }; gone.add(f);
  // his Kleegr is wiped in the same moment he counts as gone: so what stood there a second ago is held all the time. A business has to stand there, the one everybody finds isn't his
  const look = () => { hangs(); if (led()) { const c = him(); if (full(c)) After.card(c); } if (no()) { if (pics.length || badge || held) drop(); return; } const s = useStore.getState(); if (there() && s.plan.kit && s.account.name) held = holds(); }, t = setInterval(look, 1000), u = setInterval(() => void sends(), 120_000), on = () => void sends(); addEventListener('online', on);
  // nobody talked, but somebody was photographed: that goes with him too
  const x = useAlone.subscribe((s, o) => { const is = (m: string) => m !== 'empty' && m !== 'plays'; if (is(o.mode) && !is(s.mode)) { const mine = who; setTimeout(() => { if (mine === who) drop(); }, 40); } }); hangs(); void sends();
  return () => { gone.delete(f); clearInterval(t); clearInterval(u); removeEventListener('online', on); x(); };
}
if (typeof window !== 'undefined') Object.assign(window, { klAfter: After });
