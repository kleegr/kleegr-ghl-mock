/**
 * Where a visitor's version waits for him. It's scrambled here, before it goes anywhere, and
 * what opens it stands only in his link, behind the #, where no server ever sees it.
 *   POST /api/mine { do: 'save', id, data } -> { ok }
 *                  { do: 'open', id }       -> { ok, data } or { ok: false, why: 'old' | 'gone' | 'off' }
 * As long as nothing answers there, nothing is kept and nobody is offered a link.
 */
import { isVersion, type Version } from '@/store/version';

export const DAYS = 60;
export type Why = 'old' | 'gone' | 'off';
export interface Keep { save: (id: string, data: string) => Promise<boolean>; open: (id: string) => Promise<{ data?: string; why?: Why }> }

const ask = async (o: Record<string, unknown>): Promise<{ ok?: boolean; data?: string; why?: Why }> => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12_000);
  try { const r = await fetch('/api/mine', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), signal: stop.signal }); return (r.headers.get('content-type') ?? '').includes('json') ? await r.json() : { ok: false, why: 'off' }; } catch { return { ok: false, why: 'off' }; } finally { clearTimeout(t); }
};
let keep: Keep = { save: async (id, data) => !!(await ask({ do: 'save', id, data })).ok, open: async (id) => { const r = await ask({ do: 'open', id }); return r.ok && r.data ? { data: r.data } : { why: r.why ?? 'gone' }; } };
/** For trying it out on our own computer, without a server: this, or `kleegrKeep` on the window before the page starts. */
export const keepWith = (k: Keep) => { keep = k; };
const box = () => (import.meta.env.VITE_PAGE && (window as { kleegrKeep?: Keep }).kleegrKeep) || keep;

const b64 = (b: Uint8Array) => { let s = ''; b.forEach((x) => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const raw = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const sha = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const small = async (b: Uint8Array, back?: boolean) => new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(back ? new DecompressionStream('deflate') : new CompressionStream('deflate'))).arrayBuffer());

/** 22 letters nobody can guess. */
export const newCode = () => b64(crypto.getRandomValues(new Uint8Array(16)));
export const isCode = (c: string) => /^[\w-]{22}$/.test(c);
/** The name of the file. From it nobody gets back to the code. */
const nameOf = async (code: string) => b64(await sha(`kleegr-name|${code}`)).slice(0, 32);
const keyOf = async (code: string, use: 'encrypt' | 'decrypt') => crypto.subtle.importKey('raw', (await sha(`kleegr-key|${code}`)) as BufferSource, 'AES-GCM', false, [use]);

export async function lock(code: string, v: Version): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12)), text = await small(new TextEncoder().encode(JSON.stringify(v))), b = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyOf(code, 'encrypt'), text as BufferSource)), all = new Uint8Array(12 + b.length); all.set(iv); all.set(b, 12); return b64(all);
}
export async function unlock(code: string, data: string): Promise<Version | undefined> {
  try { const b = raw(data), t = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await keyOf(code, 'decrypt'), b.slice(12)), v: unknown = JSON.parse(new TextDecoder().decode(await small(new Uint8Array(t), true))); return isVersion(v) ? v : undefined; } catch { return undefined; }
}
export const save = async (v: Version): Promise<string | undefined> => { const code = newCode(); return (await box().save(await nameOf(code), await lock(code, v))) ? code : undefined; };
export const open = async (code: string): Promise<{ v?: Version; why?: Why }> => { if (!isCode(code)) return { why: 'gone' }; const r = await box().open(await nameOf(code)); if (!r.data) return { why: r.why ?? 'gone' }; const v = await unlock(code, r.data); return v ? { v } : { why: 'gone' }; };
