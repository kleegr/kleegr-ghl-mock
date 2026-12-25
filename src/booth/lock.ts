/**
 * While the booth is on: always full screen, always awake, and no way out of the demo for a visitor. Hung in once, before anything else on the page
 * listens (main.tsx), and it looks at the mark (flag.ts) every time: outside of the booth none of it does anything.
 * What a page can't stop: Windows' own keys (Alt+Tab, the Windows key) when the browser was opened without our shortcut, and a swipe in from the very edge of the glass.
 * On Android that swipe is stopped by "pin this app" (SHOW MORNING.md), nothing else does it.
 */
import { closing } from '@/modules/close';
import { Show } from '@/show/player';
import { useStore } from '@/store/useStore';
import { booth, useBooth } from './flag';
import { asApp } from './device';
import { deep, goFull, leaveFull, upright } from './full';

let awake: { release: () => Promise<void> } | null = null, asking = false;
/** The screen never goes dark. Windows may take it back, for example while the page is hidden, so it's asked for again. */
async function stayAwake(): Promise<void> {
  if (!booth() || awake || asking || document.visibilityState !== 'visible') return; asking = true;
  try { const w = await deep().wakeLock?.request('screen'); if (w) { awake = w; w.addEventListener('release', () => { awake = null; }); } } catch { /* not now, the next touch asks again */ } asking = false;
}

const HOLD = 5000;
/** These are really taken away, so the browser has to wait for our word. All the others only listen. */
const STOPS = new Set(['wheel', 'contextmenu', 'dragstart', 'dragover', 'drop', 'keydown', 'click']);
/** The logo on top. While the screen still lies on its side there's no such bar: then it's the corner at the top left. */
const onLogo = (e: PointerEvent) => (e.target instanceof Element && !!e.target.closest('[data-part="top"] img')) || (!document.documentElement.classList.contains('kl-frame') && e.clientX < 90 && e.clientY < 60);
/** Reload, print, save, find, the history, zoom. F11 stays: that's his people. */
export const badKey = (e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>) => { const k = e.key.toLowerCase(); return k === 'f5' || k === 'f1' || k === 'f3' || k === 'f7' || k === 'browserback' || k === 'browserforward' || k === 'browserrefresh' || k === 'browserhome' || k === 'browsersearch' || ((e.ctrlKey || e.metaKey) && /^[rpsfgouhjdn+\-=_0]$/.test(k)) || (e.altKey && (k === 'arrowleft' || k === 'arrowright' || k === 'home')); };
const away = (a: HTMLAnchorElement) => a.hasAttribute('download') || (!!a.target && a.target !== '_self') || (!!a.href && a.origin !== location.origin);

/** A picture the way one takes them on the job, drawn here: Windows' own window for files never opens on the screen. */
async function picture(): Promise<File | null> {
  const c = document.createElement('canvas'), g = c.getContext('2d'); if (!g) return null; c.width = 1200; c.height = 800; const q = g.createLinearGradient(0, 0, 1200, 800); q.addColorStop(0, '#dbeafe'); q.addColorStop(1, '#c4b5fd'); g.fillStyle = q; g.fillRect(0, 0, 1200, 800);
  g.fillStyle = '#ffffffcc'; g.beginPath(); g.moveTo(0, 800); g.lineTo(420, 330); g.lineTo(700, 640); g.lineTo(860, 470); g.lineTo(1200, 800); g.fill(); g.beginPath(); g.arc(930, 210, 80, 0, 7); g.fill(); const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png')); return b && new File([b], 'Photo.png', { type: 'image/png' });
}
async function pickFile(e: HTMLInputElement): Promise<void> {
  if (e.accept && !/image|\*\/\*/.test(e.accept)) { useStore.getState().pushToast({ title: 'On your own computer you pick your file here', variant: 'success' }); return; }
  const f = await picture(); if (!f) return; const d = new DataTransfer(); d.items.add(f); e.files = d.files; e.dispatchEvent(new Event('change', { bubbles: true }));
}

let held: ReturnType<typeof setTimeout> | undefined, from = { x: 0, y: 0 };
const letGo = () => clearTimeout(held);
export function openDoor(): void { useBooth.setState({ door: true }); }

/** Once, from main.tsx, before the page is drawn. */
export function lock(): void {
  // on the /check page our own people are at work: nothing is locked there
  const on = (n: string, f: (e: never) => void) => addEventListener(n, ((e: Event) => { if (booth() && !document.documentElement.classList.contains('kl-check')) f(e as never); }) as EventListener, { capture: true, passive: !STOPS.has(n) });
  // full screen wants a real press: a finger counts when it goes up, a mouse when it goes down
  const press = (e: Event) => { if (!e.isTrusted) return; void goFull(); void stayAwake(); }; for (const n of ['pointerup', 'touchend', 'mousedown', 'click', 'keydown']) on(n, press);
  on('pointerdown', (e: PointerEvent) => { letGo(); if (e.isTrusted && onLogo(e)) { from = { x: e.clientX, y: e.clientY }; held = setTimeout(openDoor, HOLD); } }); on('pointerup', letGo); on('pointercancel', letGo); on('pointermove', (e: PointerEvent) => { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 40) letGo(); });
  on('contextmenu', (e: Event) => e.preventDefault()); on('dragstart', (e: Event) => { if (!(e.target instanceof Element) || !e.target.closest('[draggable="true"]')) e.preventDefault(); });
  on('wheel', (e: WheelEvent) => { if (e.ctrlKey) e.preventDefault(); }); on('keydown', (e: KeyboardEvent) => { if (badKey(e)) e.preventDefault(); }); // two fingers: touch-action in booth.css
  on('dragover', (e: Event) => e.preventDefault()); on('drop', (e: DragEvent) => { if (e.dataTransfer?.files.length) { e.preventDefault(); e.stopImmediatePropagation(); } });
  on('click', (e: MouseEvent) => {
    const t = e.target instanceof Element ? e.target : null; if (t instanceof HTMLInputElement && t.type === 'file') { e.preventDefault(); void pickFile(t); return; }
    const a = t?.closest<HTMLAnchorElement>('a[href]'); if (a && away(a)) { e.preventDefault(); if (/(^|\.)kleegr\.com$/.test(a.hostname)) closing.open(); } // our own page about the free demo stands right here
  });
  document.addEventListener('visibilitychange', () => void stayAwake()); document.addEventListener('fullscreenchange', () => void stayAwake());
  // files that are saved, and windows that are opened, by a press in the page: said to be done, but nothing comes up over the demo
  const open = window.open.bind(window), click = HTMLAnchorElement.prototype.click; window.open = ((...a: Parameters<typeof open>) => (booth() ? null : open(...a))) as typeof window.open; HTMLAnchorElement.prototype.click = function () { if (booth() && away(this)) return; click.call(this); };
  // a swipe or a key that means "back" stays inside: below the first page lies a floor that brings him right up again
  if (booth()) floor(); useBooth.subscribe((s, was) => { document.documentElement.classList.toggle('kl-booth', s.on); glass(s.on); if (s.on && !was.on) { floor(); void stayAwake(); Show.atBooth(); } if (!s.on && was.on) { void awake?.release().catch(() => undefined); void leaveFull(); } });
  document.documentElement.classList.toggle('kl-booth', booth()); glass(booth()); if (booth()) { void stayAwake(); Show.atBooth(); }
}
/** One finger, one picture: two fingers don't make it bigger, and a keyboard of Android that comes anyway lies over the page and pushes nothing. */
function glass(on: boolean): void { const v = document.querySelector?.('meta[name=viewport]'); v?.setAttribute('content', `width=device-width, initial-scale=1.0${on ? ', maximum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=overlays-content' : ''}`); if (on && asApp()) upright(); }
let laid = false;
function floor(): void {
  if (history.state?.kl === 'floor') return; history.replaceState({ kl: 'floor' }, ''); history.pushState({ usr: null, key: 'first', idx: 0 }, ''); if (laid) return; laid = true;
  addEventListener('popstate', (e) => { if (booth() && (e.state as { kl?: string } | null)?.kl === 'floor') { e.stopImmediatePropagation(); history.forward(); } }, { capture: true });
}
