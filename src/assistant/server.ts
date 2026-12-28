import { realNow } from '@/data/clock';
import { Used, WRITES, type Think } from './brain';

/* The small server beside the page. It holds the key, opens a talk only for our own devices, and counts. */
/** The newest one stands beside the page he uses, at /next/, with doors of its own, so that trying it changes nothing of his. */
const NEXT = typeof location !== 'undefined' && /^\/next\//.test(location.pathname), HIM = NEXT ? '/api/n-him' : '/api/him', TALK = NEXT ? '/api/n-him' : '/api/talk', THINK = NEXT ? '/api/n-brain' : '/api/think';
export interface Count { ok: boolean; why?: string; left?: number; minutesToday?: number; today?: number; total?: number; talks?: number }
export interface Opened extends Count { id?: string; sdp?: string; max?: number; pass?: string; led?: boolean; /** it stands by until somebody speaks */ sleeps?: boolean }
let pass = '', wrote = { pass: '', till: 0 }; const done = new Set<string>();
/** One after the other: the count travels with the answer, so two at once would lose one of them. */
let row: Promise<unknown> = Promise.resolve();
/** This device was let in once: then the card stands there even when nobody answers right now. */
const OURS = 'kl.ours', mark = (yes: boolean) => { try { if (yes) localStorage.setItem(OURS, '1'); else localStorage.removeItem(OURS); } catch { /* only for now */ } };
/** On a bad line nothing hangs: looking gives up after 5 seconds, opening after 6 and then once more: it takes half a second when nothing hangs. */
const PATIENCE: Record<string, number> = { look: 5000, start: 6000, end: 10_000 };
function call<T extends Count>(o: Record<string, unknown>, now = false): Promise<T> { if (now) return send<T>(o, true); const r = row.then(() => send<T>(o)); row = r; return r; }
async function send<T extends Count>(o: Record<string, unknown>, keepalive = false): Promise<T> {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), PATIENCE[String(o.do)] ?? 5000);
  try {
    const r = await fetch(o.him ? HIM : o.led ? '/api/lead' : TALK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive, signal: stop.signal });
    if ((r.headers.get('content-type') || '').includes('json')) { const j = (await r.json()) as T; Server.there = true; return j; } // anything else isn't us: no such door here, or the sign-in page of a Wi-Fi
    Server.there = r.status === 404 || r.status === 405; return { ok: false, why: Server.there ? 'none' : 'net' } as T;
  } catch { Server.there = false; return { ok: false, why: 'net' } as T; } finally { clearTimeout(t); }
}
/** Another voice than our own on the line: a customer who picks up, or the business's phone AI. */
export interface Role { role: string; voice: string; kind?: 'office' | 'person' }
/**
 * Which of the texts lying side by side on the server it talks by: ?p=a to d in the address, only for trying them against each other, '-' is the usual one. Behind it one of ten small turns (server/nw/angles.txt), another one than the last visitor
 * had, so no two talks sound the same (Chaim, Dec 27, 3:03 PM).
 */
const letter = (): string => { try { return /[?&]p=([a-d])(?:&|$)/.exec(window.parent.location.search || location.search)?.[1] ?? '-'; } catch { return '-'; } };
let turn_ = Math.floor(Math.random() * 10); export const newTurn = (): void => { turn_ = (turn_ + 1 + Math.floor(Math.random() * 9)) % 10; }; const set = () => `${letter()}${turn_}`;
/** What writing used since the server last counted it. */
const Wrote = { in: 0, cached: 0, out: 0 };
/** A pass for the brain without a voice line: Ask AI in writing. While a talk is open, its own pass does. */
let asks_: Promise<Opened> | null = null; /* three of them want a pass in the same moment: it's fetched once */
async function mine(): Promise<{ pass: string; by: typeof Used }> {
  if (pass) return { pass, by: Used }; if (wrote.pass && realNow() < wrote.till) return { pass: wrote.pass, by: Wrote };
  const r = await (asks_ ??= (async () => { const t = { ...Wrote }, x = await call<Opened>({ do: 'write', think: t }); if (x.pass) { Server.count = x; Wrote.in -= t.in; Wrote.cached -= t.cached; Wrote.out -= t.out; wrote = { pass: x.pass, till: realNow() + 4 * 60_000 }; } return x; })().finally(() => { asks_ = null; })); return { pass: r.pass || '', by: Wrote };
}
/** The one mind (src/mind) has a line and a door of its own: with its pass the deep ones think along, and count into the same talk. */
export const keepPass = (p: string): void => { pass = p; };
export const Server = {
  /** He touches the field or the page: the pass is fetched now, so his first question doesn't wait for it (0.9 s, Dec 27). */ ready(): void { if (!pass && !(wrote.pass && realNow() < wrote.till - 45_000)) void mine().catch(() => undefined); },
  count: null as Count | null,
  /** Did our own server answer the last time? */ there: true,
  /** One of our own screens, even while nobody answers. */ get ours() { try { return localStorage.getItem(OURS) === '1'; } catch { return false; } },
  /** May this device talk? Opened once with #booth, while the server lets devices in, it becomes one of ours. */
  async look(): Promise<boolean> {
    const mine = location.hash === '#booth'; if (mine) history.replaceState(null, '', location.pathname + location.search);
    this.count = await call<Count>({ do: mine ? 'device' : 'look' }); if (this.count.ok) mark(true); else if (this.count.why === 'device') mark(false); return this.count.ok;
  },
  /** What it says on a visit (src/visit). It isn't in this page: only our own devices get it. */
  async lines(): Promise<Record<string, string | string[]> | undefined> { try { const r = await fetch('/api/lines', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(6000) }); if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return undefined; const j = (await r.json()) as { lines?: Record<string, string | string[]> }; return j.lines; } catch { return undefined; } },
  async start(sdp: string, input: { role: string; content: string }[], as?: Role, led = false, how: { him?: boolean; sleeps?: boolean } = {}): Promise<Opened> { Object.assign(Used, { in: 0, cached: 0, out: 0 }); const once = () => call<Opened>({ do: 'start', sdp, input, ...(as ? { as } : led ? { led } : how.him ? { him: true, set: set(), ...(how.sleeps ? { sleeps: true } : {}), .../* only for hearing his voices one after the other; the server listens to it only then */ ((globalThis as { klVoice?: string }).klVoice ? { voice: (globalThis as { klVoice?: string }).klVoice } : {}) } : {}) }); let r = await once(); if (!r.ok && r.why === 'net' && navigator.onLine !== false) r = await once(); if (led && !r.ok && /^(none|voice|off|error)$/.test(r.why ?? '')) { led = false; input = []; r = await once(); } /* that door is closed: then the usual one, so he never stands there without a voice */ if (how.him && !r.ok && /^(none|off|error)$/.test(r.why ?? '')) { how = {}; r = await once(); } /* his own door isn't up yet: the talking salesman of before */ if (r.ok) { r.led = led; r.sleeps = !!(how.him && how.sleeps); } if (r.ok) pass = r.pass || ''; return r; },
  /** Every line ends with its own pass, so the end of a call never closes the talk that came after it. */
  async end(p: string, seconds: number | undefined, closed: boolean, /** the page is going away */ leaving = false): Promise<void> { if (!p || done.has(p)) return; done.add(p); if (pass === p) pass = ''; const r = await call<Count>({ do: 'end', pass: p, seconds, closed, think: { ...Used } }, leaving); if (r.ok) this.count = r; },
};

/**
 * The lines of the working brain, as they come. In writing the deeper one gets up to 6 seconds now and then, and nobody waits that long in front of a still page: not a word after `SMALL` ms, or it broke off, and the small one thinks beside it. Whoever says
 * the first word has it, the other one is stopped.
 */
const SMALL = 4000;
export const think: Think = (now, o) => (o.kind === 'him' && now.includes(WRITES) ? both(now, o) : one_(now, o));
const both: Think = (now, o) => new Promise<string>((ok, no) => {
  const ctl = [new AbortController(), new AbortController()], over = [false, false]; let has = -1, small = false;
  const run = (i: 0 | 1, text: string) => { void one_(text, { ...o, signal: AbortSignal.any([o.signal, ctl[i].signal]), onText: (t) => { if (has < 0 && t.trim()) { has = i; clearTimeout(late); ctl[1 - i].abort(); } if (has === i) o.onText(t); } }).then((t) => { if (has < 0) has = i; if (has === i) { clearTimeout(late); ok(t); } }, (e) => { over[i] = true; if (has === i || o.signal.aborted || (e as { code?: string })?.code === 'off') { clearTimeout(late); no(e); } else if (has < 0) { if (!small) second(); else if (over[0] && over[1]) no(e); } }); };
  const second = () => { if (small || has >= 0 || o.signal.aborted) return; small = true; clearTimeout(late); run(1, now.replace(/\[(?:hard|wish)\][^\n]*/g, '')); }, late = setTimeout(second, SMALL); run(0, now);
});
/** One of them, from the first word to the last line, which is what it used. */
const one_: Think = async (now, o) => {
  const post = (p: string) => fetch(THINK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: o.kind, list: o.list, now, pass: p, ...(o.kind === 'him' ? { set: set() } : {}) }), signal: o.signal });
  let w = o.kind === 'ask' || !pass ? await mine() : { pass, by: Used }; if (!w.pass) throw { code: 'off' };
  let r = await post(w.pass); if (r.status === 403 && (o.kind === 'ask' || o.kind === 'him')) { if (pass === w.pass) pass = ''; wrote = { pass: '', till: 0 }; w = await mine(); if (!w.pass) throw { code: 'off' }; r = await post(w.pass); } // that pass was over: a new one, once
  if (!r.ok || !r.body) throw { code: r.status === 403 ? 'off' : 'error' };
  const rd = r.body.getReader(), dec = new TextDecoder(); let all = '';
  for (;;) { const { done, value } = await rd.read(); if (done) break; all += dec.decode(value, { stream: true }); const cut = all.indexOf('\u0000'); o.onText(cut < 0 ? all : all.slice(0, cut)); }
  const cut = all.indexOf('\u0000'); if (cut < 0) throw { code: 'error' }; const u = JSON.parse(all.slice(cut + 1)) as { error?: string; in?: number; cached?: number; out?: number }; if (u.error) throw { code: 'error' };
  const dear = /\[(?:wish|hard)\]/.test(now) ? [10, 5, 10] : [1, 1, 1]; /* the deeper model's price, in the small one's, which our server counts in */ w.by.in += (u.in || 0) * dear[0]; w.by.cached += (u.cached || 0) * dear[1]; w.by.out += (u.out || 0) * dear[2]; return all.slice(0, cut).trimEnd();
};
/** What the deep ones don't know is nobody's business: "I don't have the price or QuickBooks connection details here" stood big beside a visitor's Kleegr (Dec 27, 2:35 PM), and the talk had answered both. */
const honest_ = (v: string): string => (/\b(?:I|we) (?:don['\u2019]?t|do not|can['\u2019]?t|cannot) (?:have|see|know|find|give|tell)\b/i.test(v) ? v.split(/(?<=[.!?])\s+/).filter((x) => !/\b(?:I|we) (?:don['\u2019]?t|do not|can['\u2019]?t|cannot) (?:have|see|know|find|give|tell)\b/i.test(x) || /["\u201c]/.test(x)).join(' ') : v);
/**
 * The deep thinking behind a visit (demo-system/ONE.md: three agents). `who` names whose head answers: its words lie on the server (words/deep-<who>.txt), and so does which model thinks for it. `input` is what it gets, as JSON; what comes
 * back is JSON too, or undefined when it's no JSON. It may take 20 seconds: the talk goes on meanwhile. Throws when nobody is there, or it was stopped: whoever asks keeps what he has.
 */
export async function deep<T = unknown>(who: 'builder' | 'demo' | 'notes' | 'profile' | 'heads', input: unknown, signal?: AbortSignal): Promise<T | undefined> {
  const o = { kind: 'deep', who, now: JSON.stringify(input) }, post = (p: string) => fetch(THINK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...o, pass: p }), signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(55_000)]) : AbortSignal.timeout(55_000) });
  let w = pass ? { pass, by: Used } : await mine(); if (!w.pass) throw { code: 'off' }; let r = await post(w.pass); if (r.status === 403) { if (pass === w.pass) pass = ''; wrote = { pass: '', till: 0 }; w = await mine(); if (!w.pass) throw { code: 'off' }; r = await post(w.pass); }
  if (!r.ok) throw { code: 'error' }; const all = await r.text(), cut = all.indexOf('\u0000'); if (cut < 0) throw { code: 'error' }; const u = JSON.parse(all.slice(cut + 1)) as { error?: string; in?: number; cached?: number; out?: number }; if (u.error) throw { code: 'error' };
  const dear = who === 'notes' || who === 'heads' ? 1 : 10; w.by.in += (u.in || 0) * dear; w.by.cached += (u.cached || 0) * dear; w.by.out += (u.out || 0) * dear; // our server counts in the price of the small one
  const s = all.slice(0, cut), a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b < a) return undefined; try { return JSON.parse(s.slice(a, b + 1), (_, v: unknown) => (typeof v === 'string' ? honest_(v) : v)) as T; } catch { return undefined; }
}
