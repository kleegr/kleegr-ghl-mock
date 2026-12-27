/** Starts the finder: in a worker when the browser lets us, else in the page itself, then more seldom. */
import type { Face, Model } from './engine/net';
export interface Look { p: ArrayBuffer; w: number; h: number; gain: number }
export interface Finder { kind: string; inPage: boolean; find(looks: Look[]): Promise<{ faces: Face[][]; ms: number }>; close(): void }
export async function finder(): Promise<Finder> {
  const M = await import('./engine/model'), { bytes, open } = await import('./engine/net'), model: Model = { steps: M.steps, small: bytes(M.small), scale: bytes(M.scale) };
  try {
    const { corner } = await import('./engine/corner'), at = URL.createObjectURL(new Blob([corner], { type: 'text/javascript' })), w = new Worker(at), waits = new Map<number, (x: { faces: Face[][]; ms: number; bad?: string }) => void>(); let id = 0;
    const kind = await new Promise<string>((ok, no) => { const t = setTimeout(() => no(new Error('slow')), 15000); w.onerror = (e) => { clearTimeout(t); no(e); }; w.onmessage = (e) => { clearTimeout(t); if (e.data.kind) ok(e.data.kind); else no(new Error(e.data.bad)); }; w.postMessage({ model }); });
    URL.revokeObjectURL(at); w.onmessage = (e) => { waits.get(e.data.id)?.(e.data); waits.delete(e.data.id); };
    return { kind, inPage: false, close: () => w.terminate(), find: (looks) => new Promise((ok, no) => { const me = ++id, t = setTimeout(() => { waits.delete(me); no(new Error('no answer')); }, 9000); waits.set(me, (x) => { clearTimeout(t); if (x.bad) no(new Error(x.bad)); else ok(x); }); w.postMessage({ id: me, looks }, looks.map((l) => l.p)); }) };
  } catch { const net = await open(model); return { kind: net.kind, inPage: true, close: () => undefined, find: async (looks) => { const t = performance.now(), faces = looks.map((l) => net.find(new Uint8Array(l.p), l.w, l.h, l.gain, 0.4)); return { faces, ms: performance.now() - t }; } }; }
}
