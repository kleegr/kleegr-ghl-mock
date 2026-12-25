/**
 * The page's side of the keeper (sw.js): brings it in, says how much is kept, and takes a new version only when nobody is using the screen.
 * Nothing of this in the page build, on a visitor's own phone (/my), inside another page, or on Kleegr's own website: there it would take the whole site.
 */
import { create } from 'zustand';
import { nobody, useAlone } from '@/frame/alone';
import { useShow } from '@/show/player';
import { booth, mark, MARKS, mayKeep } from './flag';

export interface Kept { /** this browser can't, or shouldn't */ off: boolean; have: number; all: number; /** it stopped, and tries again */ stuck: boolean; /** a newer one lies ready */ newer: boolean }
export const useKept = create<Kept>(() => ({ off: true, have: 0, all: 0, stuck: false, newer: false }));

const HOW = '/sw.js', AGAIN = [5, 15, 30, 60, 120], EVERY = 10 * 60_000;

let reg: ServiceWorkerRegistration | null = null, tries = 0, timer: ReturnType<typeof setTimeout> | undefined, taking = false, due = false, looked = -1e9;

/** How many of the files are there. The newest box that's whole counts, else the one that's furthest. */
export async function count(): Promise<{ have: number; all: number }> {
  let best = { have: 0, all: 0 };
  try {
    for (const n of await caches.keys()) {
      if (n === MARKS || !n.startsWith('kleegr-v-')) continue; const box = await caches.open(n), list = await box.match('/kept.json'); if (!list) continue;
      const files = ((await list.json()) as { files: [string][] }).files.map((f) => f[0]).concat('/index.html'), there = new Set((await box.keys()).map((r) => new URL(r.url).pathname)), have = files.filter((f) => there.has(f)).length;
      if (have / files.length >= (best.all ? best.have / best.all : 0)) best = { have, all: files.length };
    }
  } catch { /* no box */ }
  useKept.setState(best); return best;
}
/** At the booth: only while the show plays by itself. Elsewhere the page came fresh from the internet anyway, so there's nothing to wait for. */
const calm = () => !booth() || useShow.getState().mode === 'plays' || nobody();
/** The page comes up fresh with the new one, only while the show plays: somebody can have touched the screen in the second it took. Then after him. */
const freshen = () => { if (due && calm()) { due = false; location.reload(); } };
/** The new version, now. At the booth the page comes up fresh with it. */
export function takeNew(): void { if (!reg?.waiting || taking) return; taking = true; reg.waiting.postMessage('take'); }
function maybe(): void { useKept.setState({ newer: !!reg?.waiting && !!navigator.serviceWorker.controller }); if (reg?.waiting && navigator.serviceWorker.controller && calm()) takeNew(); }

function watch(w: ServiceWorker | null): void {
  if (!w) return;
  w.addEventListener('statechange', () => {
    if (w.state === 'installed' || w.state === 'activated') { tries = 0; useKept.setState({ stuck: false }); void count(); maybe(); }
    if (w.state === 'redundant' && !taking && reg?.active !== w) { useKept.setState({ stuck: true }); again(); } // a file didn't come. What came in stays, the next try brings the rest
  });
}
function again(): void { clearTimeout(timer); timer = setTimeout(() => void bring(), AGAIN[Math.min(tries++, AGAIN.length - 1)] * 1000); }
async function bring(): Promise<void> {
  if (navigator.onLine === false) { again(); return; }
  try {
    const old = await navigator.serviceWorker.getRegistration('/'); reg = await navigator.serviceWorker.register(HOW, { updateViaCache: 'none' });
    if (!('kl' in reg)) { Object.assign(reg, { kl: 1 }); reg.addEventListener('updatefound', () => watch(reg!.installing)); } watch(reg.installing);
    if (old && !reg.installing) await reg.update(); maybe(); void count();
  } catch { if (!(await count()).all || useKept.getState().have < useKept.getState().all) useKept.setState({ stuck: true }); again(); } // our address didn't answer: no internet, or a sign-in page of the Wi-Fi
}
/** Is there something newer? At most every ten minutes, and only while nobody is there. */
function look(): void { if (!reg || !calm()) return; freshen(); maybe(); if (performance.now() - looked < EVERY || navigator.onLine === false) return; looked = performance.now(); void reg.update().catch(() => undefined); }

/** Once, from main.tsx. */
export function keepFiles(): void {
  if (!mayKeep()) return; useKept.setState({ off: false }); void mark(booth());
  navigator.serviceWorker.addEventListener('controllerchange', () => { const mine = taking; taking = false; useKept.setState({ newer: false }); if (mine && booth()) { due = true; freshen(); } });
  const go = () => { looked = performance.now(); void bring(); }; if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  addEventListener('online', () => { if (useKept.getState().stuck) { tries = 0; void bring(); } }); useShow.subscribe((s, was) => { if (s.mode !== was.mode || s.scene !== was.scene) look(); }); useAlone.subscribe((s, was) => { if (s.mode !== was.mode) look(); }); document.addEventListener('visibilitychange', look);
}
/** "Try again" on the /check page. What's there stays, only what's missing comes. */
export function fill(): void { tries = 0; useKept.setState({ stuck: false }); navigator.serviceWorker?.controller?.postMessage('fill'); void bring(); }
