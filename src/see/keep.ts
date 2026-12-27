/**
 * A picture they said yes to, on its way to Kleegr. Kept on this device first, sent after, gone from here the moment Kleegr has it: the hall's internet may drop at any time. Nothing is sent before their
 * time to change their mind is over (`from`). It goes to our own small server and nowhere else (POST /api/keep, demo-system/server/next/api/keep.js); no key stands here, and a device that wasn't let in
 * gets a no there. Nobody's picture lands here without the whole yes: picture.ts.
 */
import type { Given } from './picture';

export interface Kept extends Omit<Given, 'blob'> { id: string; /** When they said yes. */ at: string; from: number; blob: Blob; /** The server can't take this one, somebody of us has to look: why. */ odd?: string }
export interface Box { put(x: Kept): Promise<void>; all(): Promise<Kept[]>; del(id: string): Promise<void> }
type Answer = { ok: boolean; why?: string };
export type Post = (o: Record<string, unknown>) => Promise<Answer | null>;

/** The browser's own store on this device. */
export function box(): Box {
  let db: Promise<IDBDatabase> | null = null; const open = () => (db ??= new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('kl-keep', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kept', { keyPath: 'id' }); }; r.onsuccess = () => { r.result.onclose = () => { db = null; }; ok(r.result); }; r.onerror = () => { db = null; no(r.error); }; }));
  const run = async <T,>(how: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => { const d = await open(); return new Promise<T>((ok, no) => { const t = d.transaction('kept', how), r = f(t.objectStore('kept')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
  return { put: async (x) => { await run('readwrite', (s) => s.put(x)); }, all: () => run('readonly', (s) => s.getAll() as IDBRequest<Kept[]>), del: async (id) => { await run('readwrite', (s) => s.delete(id)); } };
}
/** null: nobody answered, the internet is away. */
export const post: Post = async (o) => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 30_000);
  try { const r = await fetch('/api/keep', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), signal: stop.signal }); return (r.headers.get('content-type') ?? '').includes('json') ? ((await r.json()) as Answer) : r.status >= 500 ? null : { ok: false, why: 'off' }; } catch { return null; } finally { clearTimeout(t); }
};
const letters = async (b: Blob): Promise<string> => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
const KEY = 'kl.keep', read = () => { try { return localStorage.getItem(KEY); } catch { return null; } }, write = (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* asked again next time */ } };

export class Keep {
  /** This device was let in and our server takes pictures. What it said last counts while the internet is away. */ may = read() === '1'; waiting = 0; /** When the server took the last one, and what it said last. */ last = ''; said = '';
  private busy = false; private t: ReturnType<typeof setTimeout> | undefined; private off: (() => void) | null = null;
  constructor(private b: Box, private send: Post = post, private now: () => number = Date.now) {}
  /** Only our own screens ask at all (index.ts): then it looks every minute, and right away when the internet is back. */
  starts(): void { if (this.off) return; const go = () => { void this.goes(); }, t = setInterval(go, 60_000); addEventListener('online', go); this.off = () => { clearInterval(t); removeEventListener('online', go); }; void navigator.storage?.persist?.().catch(() => false); go(); }
  ends(): void { this.off?.(); this.off = null; clearTimeout(this.t); }
  async put(g: Given, wait: number): Promise<string> { const id = crypto.randomUUID(), at = this.now(); await this.b.put({ ...g, id, at: new Date(at).toISOString(), from: at + wait }); this.waiting++; clearTimeout(this.t); this.t = setTimeout(() => { void this.goes(); }, wait + 200); return id; }
  async forget(id: string): Promise<void> { await this.b.del(id); this.waiting = (await this.b.all()).length; }
  /** Asks whether we're let in, then sends whatever waits, one after the other. */
  async goes(): Promise<void> {
    if (this.busy) return; this.busy = true;
    try {
      const r = await this.send({ do: 'look' }); if (!r) { this.said = 'no internet'; return; } this.may = r.ok; this.said = r.ok ? 'ok' : r.why ?? 'no'; write(r.ok ? '1' : '0'); if (!r.ok) return;
      for (const x of (await this.b.all()).sort((a, b) => a.from - b.from)) {
        if (x.odd || x.from > this.now()) continue; const { blob, from: _, odd: __, ...it } = x, a = await this.send({ do: 'keep', ...it, picture: await letters(blob) }); if (!a) { this.said = 'no internet'; return; }
        if (a.ok) { await this.b.del(x.id); this.last = new Date(this.now()).toISOString(); } else if (a.why === 'form') await this.b.put({ ...x, odd: a.why }); else { this.said = a.why ?? 'no'; return; }
      }
    } catch (e) { this.said = String(e).slice(0, 80); } finally { this.waiting = await this.b.all().then((l) => l.length, () => this.waiting); this.busy = false; }
  }
}
