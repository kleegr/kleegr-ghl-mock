/**
 * HIS CLIPS come onto the page: one list (him.json, made by demo-system/character/him.py out of five/clips/clips.json) and the films beside it. They lie on the branch `him` of this repository, held at one
 * commit, so a new clip never changes a page that stands. Every film is fetched whole before he uses it and kept on the device, so nothing stops in the middle when the hall's Wi-Fi does.
 */
import { cast, type Clips, type Take } from './cast';

/** The commit on the branch `him`. The website brings the same files along itself, in /him/. */ export const HIM = '04c638d740b56b4b9ba54c839fc5baa3ee579d63';
const AT = (import.meta as { env?: Record<string, string> }).env?.VITE_HIM || `https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/${HIM}/him/`;
export interface Listed { src: string; matte: 'right'; man: Take['man']; ends?: Take['man']; long: number; high: number; kind: 'stands' | 'talks' | 'listens' | 'you' | 'up' | 'looks' | 'waves' | 'comes' | 'goes' | 'near' | 'move'; side?: number; rare?: boolean; own?: boolean; also?: Listed['kind']; when?: string; whole?: boolean; flash?: number; standin?: boolean; mouth?: { face: string; pics: string; k: number } }

/** Off the device when it's there, else off the net and onto the device. */
async function brings(name: string): Promise<Blob> {
  const at = AT + name; let box: Cache | undefined; try { box = typeof caches === 'undefined' ? undefined : await caches.open('his-clips'); const had = await box?.match(at); if (had) return await had.blob(); } catch { box = undefined; }
  for (let n = 0; ; n++) { try { const r = await fetch(at); if (!r.ok) throw new Error(String(r.status)); const c = r.clone(), b = await r.blob(); void box?.put(at, c).catch(() => undefined); return b; } catch (e) { if (n > 5) throw e; await new Promise((ok) => setTimeout(ok, 1500 * (n + 1))); } }
}
/** Older clips go off the device again. */
async function tidies(names: string[]): Promise<void> { try { const box = await caches.open('his-clips'), keep = new Set(names.map((n) => AT + n)); for (const k of await box.keys()) if (!keep.has(k.url)) await box.delete(k); } catch { /* then they stay */ } }

const ORDER = ['stands', 'waves', 'looks', 'talks', 'listens', 'up', 'you', 'move', 'comes', 'goes', 'near']; let began = false;
/** All of them, one after the other, the calm one first; each is his as soon as it's here. */
export async function his(): Promise<void> {
  if (began || typeof fetch === 'undefined' || typeof URL === 'undefined' || !/^[0-9a-f]{40}$|^\w+:|^\//.test((import.meta as { env?: Record<string, string> }).env?.VITE_HIM || HIM)) return; began = true;
  let list: Record<string, Listed>; try { list = JSON.parse(await (await brings('him.json')).text()) as Record<string, Listed>; } catch { began = false; setTimeout(() => void his(), 15000); return; }
  const c: Clips = {}, all = Object.entries(list).sort(([, a], [, b]) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)), pics = new Map<string, Promise<string>>(), url = async (n: string) => URL.createObjectURL(await brings(n));
  for (const [name, l] of all) {
    try {
      const m = l.mouth; let mouth: Take['mouth']; if (m) { if (!pics.has(m.pics)) pics.set(m.pics, url(m.pics)); mouth = { face: JSON.parse(await (await brings(m.face)).text()) as never, pics: await pics.get(m.pics)!, k: m.k }; }
      const b = await brings(l.src), t: Take = { src: URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type: 'video/mp4' })), matte: 'right', man: l.man, ends: l.ends, long: l.long, when: l.when, whole: l.whole, side: l.side, rare: l.rare, own: l.own, flash: l.flash, mouth };
      for (const k of [l.kind, l.also]) if (k === 'move') c.moves = { ...c.moves, [name]: t }; else if (k) c[k] = [...(c[k] ?? []), t]; cast.set({ ...c });
    } catch { /* this one is missing, the others go on */ }
  }
  void tidies(['him.json', ...all.flatMap(([, l]) => [l.src, ...(l.mouth ? [l.mouth.face, l.mouth.pics] : [])])]);
}
