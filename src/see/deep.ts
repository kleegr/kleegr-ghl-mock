/**
 * Two bigger tools for the pictures, each in a corner of its own (public/eyes, put together by scripts/see/eyes.mjs): the finer look at a face (does he smile?) and the reader of badges. Free, on this device, and from in there nothing can go out.
 * Nobody downloads them before a camera is on; after that they lie on the device. One of them is missing or too much for this screen: the pictures go on without it.
 */
import type { Fine } from './best';

type Bag = Record<string, unknown>;
/** Another place for the files, for a look at a page that has no folder of its own. */
const home = () => (globalThis as { klEyes?: string }).klEyes ?? new URL(`${import.meta.env.BASE_URL}eyes/`, document.baseURI).href;
const SHELF = 'kl-eyes-1', wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
/** `least`: so big it is at least. A server without it answers with a page instead. */
async function file(name: string, least: number): Promise<ArrayBuffer> {
  const at = home() + name, shelf = await caches.open(SHELF).catch(() => null), had = await shelf?.match(at).catch(() => undefined); if (had) { const b = await had.arrayBuffer(); if (b.byteLength >= least) return b; }
  const r = await fetch(at); if (!r.ok || /html/.test(r.headers.get('content-type') ?? '')) throw new Error(`${name} isn't there`); const b = await r.arrayBuffer(); if (b.byteLength < least) throw new Error(`${name} is cut off`); void shelf?.put(at, new Response(b.slice(0))).catch(() => undefined); return b;
}
class Corner {
  /** '' not yet · 'comes' · 'there' · 'off': not on this device. */ is: '' | 'comes' | 'there' | 'off' = ''; why = ''; ms = 0;
  private w: Worker | null = null; private n = 0; private waits = new Map<number, (x: Bag) => void>(); private fails = 0; private next = 0;
  constructor(private name: string, private least: [number, number, number], private words: (b: ArrayBuffer) => Promise<ArrayBuffer>) {}
  /** Comes by itself, quietly, while nobody waits for it. */
  async wakes(): Promise<void> {
    if (this.is === 'comes' || this.is === 'there' || this.fails > 4 || performance.now() < this.next) return; this.is = 'comes';
    try {
      const [js, wasm, words] = await Promise.all((['js', 'wasm', 'dat'] as const).map((x, i) => file(`${this.name}.${x}`, this.least[i]))), at = URL.createObjectURL(new Blob([js], { type: 'text/javascript' })), w = new Worker(at), dat = await this.words(words);
      await new Promise<void>((ok, no) => { const t = setTimeout(() => no(new Error('slow')), 60_000); w.onerror = (e) => { clearTimeout(t); no(new Error(e.message)); }; w.onmessage = (e: MessageEvent<Bag>) => { clearTimeout(t); if (e.data.ready) ok(); else no(new Error(String(e.data.bad))); }; w.postMessage({ wasm, words: dat }, [wasm, dat]); }).catch((x) => { w.terminate(); throw x; });
      URL.revokeObjectURL(at); w.onmessage = (e: MessageEvent<Bag>) => { const f = this.waits.get(e.data.id as number); this.waits.delete(e.data.id as number); f?.(e.data); }; w.onerror = () => this.falls('it fell over'); this.w = w; this.is = 'there'; this.why = '';
    } catch (x) { this.why = String((x as Error)?.message ?? x); this.fails++; this.is = this.fails > 4 ? 'off' : ''; this.next = performance.now() + 20_000 * this.fails; }
  }
  private falls(why: string) { this.why = why; this.w?.terminate(); this.w = null; this.is = ''; this.fails++; for (const f of this.waits.values()) f({ bad: why }); this.waits.clear(); }
  /** null: it isn't there, or it couldn't. One at a time: whoever comes while it works gets null. */
  async ask(p: Uint8ClampedArray, w: number, h: number, most: number): Promise<Bag | null> {
    if (this.is !== 'there') { void this.wakes(); return null; } if (this.waits.size) return null; const id = ++this.n, b = p.buffer as ArrayBuffer;
    const r = await new Promise<Bag>((ok) => { this.waits.set(id, ok); this.w!.postMessage({ id, p: b, w, h }, [b]); void wait(most).then(() => { if (this.waits.has(id)) this.falls('too slow'); }); }); if (typeof r.ms === 'number') this.ms = this.ms ? this.ms * 0.8 + r.ms * 0.2 : r.ms; if (r.bad) { this.why = String(r.bad); return null; } return r;
  }
}
const open = async (b: ArrayBuffer): Promise<ArrayBuffer> => (new Uint8Array(b, 0, 2)[0] !== 0x1f ? b : new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const face = new Corner('face', [400_000, 13e6, 3.5e6], async (b) => b), badge = new Corner('read', [80_000, 2.5e6, 2.5e6], open);
export interface Read { name: string; company: string; /** Everything on it. */ words: string; sure: number; /** 0 = nothing written there. */ n: number; /** Where it stands in what was handed in, in points. */ at: { x: number; y: number; w: number; h: number } }
export const Deep = {
  /** Both begin to come: the camera is on. One after the other, the page itself needs the line too. */ async wakes(): Promise<void> { await face.wakes(); await badge.wakes(); },
  /** One face, square, 256 points or so. */ fine: async (p: Uint8ClampedArray, w: number, h: number): Promise<Fine | null> => ((await face.ask(p, w, h, 6000))?.fine as Fine | undefined) ?? null,
  /** His chest and what he holds up. */ read: async (p: Uint8ClampedArray, w: number, h: number): Promise<Read | null> => (await badge.ask(p, w, h, 15_000)) as Read | null,
  get now() { return { face: face.is, badge: badge.is, faceMs: Math.round(face.ms), badgeMs: Math.round(badge.ms), why: [face.why, badge.why].filter(Boolean).join('; ') }; },
};
