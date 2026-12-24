import { Used, type Think } from './brain';

/* The small server beside the page. It holds the key, opens a talk only for our own devices, and counts. */
export interface Count { ok: boolean; why?: string; left?: number; minutesToday?: number; today?: number; total?: number; talks?: number }
export interface Opened extends Count { id?: string; sdp?: string; max?: number; pass?: string }
let pass = '', wrote = { pass: '', till: 0 }; const done = new Set<string>();
/** One after the other: the count travels with the answer, so two at once would lose one of them. */
let row: Promise<unknown> = Promise.resolve();
function call<T extends Count>(o: Record<string, unknown>, now = false): Promise<T> { if (now) return send<T>(o, true); const r = row.then(() => send<T>(o)); row = r; return r; }
async function send<T extends Count>(o: Record<string, unknown>, keepalive = false): Promise<T> {
  try { const r = await fetch('/api/talk', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive }); return (r.headers.get('content-type') || '').includes('json') ? ((await r.json()) as T) : ({ ok: false, why: 'none' } as T); } catch { return { ok: false, why: 'net' } as T; }
}
/** Another voice than our own on the line: a customer who picks up, or the business's phone AI. */
export interface Role { role: string; voice: string; kind?: 'office' | 'person' }
/** What writing used since the server last counted it. */
const Wrote = { in: 0, cached: 0, out: 0 };
/** A pass for the brain without a voice line: Ask AI in writing. While a talk is open, its own pass does. */
async function mine(): Promise<{ pass: string; by: typeof Used }> {
  if (pass) return { pass, by: Used }; if (wrote.pass && Date.now() < wrote.till) return { pass: wrote.pass, by: Wrote };
  const t = { ...Wrote }, r = await call<Opened>({ do: 'write', think: t }); if (r.pass) { Server.count = r; Wrote.in -= t.in; Wrote.cached -= t.cached; Wrote.out -= t.out; wrote = { pass: r.pass, till: Date.now() + 4 * 60_000 }; } return { pass: r.pass || '', by: Wrote };
}
export const Server = {
  count: null as Count | null,
  /** May this device talk? Opened once with #booth, while the server lets devices in, it becomes one of ours. */
  async look(): Promise<boolean> {
    const mine = location.hash === '#booth'; if (mine) history.replaceState(null, '', location.pathname + location.search);
    this.count = await call<Count>({ do: mine ? 'device' : 'look' }); return this.count.ok;
  },
  async start(sdp: string, input: { role: string; content: string }[], as?: Role): Promise<Opened> { Object.assign(Used, { in: 0, cached: 0, out: 0 }); const r = await call<Opened>({ do: 'start', sdp, input, ...(as ? { as } : {}) }); if (r.ok) pass = r.pass || ''; return r; },
  /** Every line ends with its own pass, so the end of a call never closes the talk that came after it. */
  async end(p: string, seconds: number | undefined, closed: boolean, /** the page is going away */ leaving = false): Promise<void> { if (!p || done.has(p)) return; done.add(p); if (pass === p) pass = ''; const r = await call<Count>({ do: 'end', pass: p, seconds, closed, think: { ...Used } }, leaving); if (r.ok) this.count = r; },
};

/** The lines of the working brain, as they come. The last line is what it used. */
export const think: Think = async (now, o) => {
  const w = o.kind === 'ask' ? await mine() : { pass, by: Used }; if (!w.pass) throw { code: 'off' };
  const r = await fetch('/api/think', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: o.kind, list: o.list, now, pass: w.pass }), signal: o.signal }); if (!r.ok || !r.body) throw { code: r.status === 403 ? 'off' : 'error' };
  const rd = r.body.getReader(), dec = new TextDecoder(); let all = '';
  for (;;) { const { done, value } = await rd.read(); if (done) break; all += dec.decode(value, { stream: true }); const cut = all.indexOf('\u0000'); o.onText(cut < 0 ? all : all.slice(0, cut)); }
  const cut = all.indexOf('\u0000'); if (cut < 0) throw { code: 'error' }; const u = JSON.parse(all.slice(cut + 1)) as { error?: string; in?: number; cached?: number; out?: number }; if (u.error) throw { code: 'error' };
  w.by.in += u.in || 0; w.by.cached += u.cached || 0; w.by.out += u.out || 0; return all.slice(0, cut).trimEnd();
};
