/**
 * `simple { }`: "too much", "too quick", "I'm confused". Everything away but ONE thing: the one it talked about last, big, and nothing else moves. It's the real thing out of the page, not a picture of it: he can press it.
 * It ends by itself with the next `show`, `do`, `story` or `build`, or with `full()`.
 */
import { near, useNear } from '@/canvas/near';
import { about, clear, frame, main, nameOf, one_, see, shows, wordsOf } from '../see';
import type { Result, Tool } from '../types';
import { newest } from './show';

const MARK = 'data-mind-one', ROOT = 'data-mind-simple'; let style: HTMLStyleElement | null = null, kept: HTMLElement | null = null;
/** What takes its place on the way up is hidden, not taken out: React's own page stays whole, and everything comes back as it was. */
const CSS = `[${ROOT}] [data-shell] :is(aside button,nav){visibility:hidden!important}[${ROOT}] [data-shell] main :not([${MARK}]):not([${MARK}] *):not(:has([${MARK}])){visibility:hidden!important}`
  + `[${ROOT}] [data-shell] main :has([${MARK}]){overflow:visible!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important}[${ROOT}] [${MARK}],[${ROOT}] [${MARK}] *{animation:none!important;transition:none!important}`
  + `[${ROOT}] [${MARK}]{visibility:visible!important;background:var(--color-surface,#fff)!important;position:relative;z-index:5;transform-origin:0 0}`;

/** One thing out of the page: what stands in the light, else what the last order was about, else what one's eye falls on first. Never a word, never the whole page: of a board one column, of a list its first lines. */
export function oneThing(m: HTMLElement): HTMLElement | null {
  const a = m.getBoundingClientRect(), k = a.width / (m.offsetWidth || 1) || 1, whole = a.width * Math.min(a.height, innerHeight - Math.max(0, a.top)), size = (e: Element) => { const r = e.getBoundingClientRect(); return r.width * r.height; }, on = (e?: HTMLElement | null) => (e && e.isConnected && m.contains(e) && e !== m && shows(e) ? e : null);
  let e = on(useNear.getState().e as HTMLElement | null) ?? on(about.e);
  // the light can stand on a word: the card or the line it's in is the thing
  if (e) { while (e && size(e) < whole * 0.012 && e.parentElement && e.parentElement !== m && size(e.parentElement) < whole * 0.5) e = e.parentElement; if (e && e.getBoundingClientRect().width < a.width * 0.6) return e; }
  const from: HTMLElement = e ?? m, t = from.matches('table') ? from : from.querySelector<HTMLElement>('table'); if (t && shows(t)) return t;
  // the first column, the first card, the first block. Not what only holds several of them
  const l = [...from.querySelectorAll<HTMLElement>('[data-tour],section,[data-widget],article,[data-id],li')].filter((x) => { const r = x.getBoundingClientRect(); return shows(x) && r.height > 90 * k && r.width > 150 * k && r.width < a.width * 0.72 && r.top < innerHeight * 0.6 && r.left >= a.left - 2 && r.right <= a.right + 2; });
  const top = l.filter((x) => !l.some((y) => y !== x && y.contains(x))), at = (x: Element) => { const r = x.getBoundingClientRect(); return Math.round((r.top - a.top) / (60 * k)) * 1e4 + r.left; }; return top.sort((x, y) => at(x) - at(y) || size(y) - size(x))[0] ?? (e && size(e) < whole * 0.92 ? e : null);
}
/** Everything is back. */
export function full(): void { document.documentElement.removeAttribute(ROOT); if (kept) { kept.removeAttribute(MARK); kept.style.removeProperty('translate'); kept.style.removeProperty('scale'); kept.style.removeProperty('max-height'); kept.style.removeProperty('overflow'); } kept = null; }
one_.off = full;
export const isSimple = (): boolean => !!kept;

export const simple: Tool = {
  name: 'simple',
  description: 'Everything away but one thing, big and still. Use it at once when he is confused, when it is too much or too quick, then say one short sentence about that one thing.',
  parameters: { type: 'object', properties: {} },
  async run(): Promise<Result> {
    newest(); await clear(); const m = main(); if (!m) return { ok: false, why: 'the page is still coming', now: see() }; const e = oneThing(m); if (!e) return { ok: false, why: 'only one thing stands there already', now: see() };
    if (!style) { style = document.createElement('style'); style.textContent = CSS; document.head.append(style); }
    kept = e; e.setAttribute(MARK, ''); document.documentElement.setAttribute(ROOT, ''); near.rest(); await frame();
    // big, and in the middle of what one sees of the page
    const k = m.getBoundingClientRect().width / (m.offsetWidth || 1) || 1, r = e.getBoundingClientRect(), a = m.getBoundingClientRect(), top = Math.max(a.top, 0), bottom = Math.min(a.bottom, innerHeight), w = a.width * 0.94, h = (bottom - top) * 0.8, by = Math.max(1, Math.min(2, w / r.width)), high = Math.min(r.height * by, h), x = (a.left + (a.width - r.width * by) / 2 - r.left) / k, y = (top + Math.max((bottom - top) * 0.06, ((bottom - top) - high) / 2) - r.top) / k; if (r.height * by > h) { e.style.setProperty('max-height', `${h / by / k}px`); e.style.setProperty('overflow', 'hidden'); }
    e.style.setProperty('translate', `${x}px ${y}px`); e.style.setProperty('scale', String(by)); await frame(); await frame();
    const name = nameOf(e), now = see(e); return { ok: true, did: `only ${name ? `“${name}”` : 'one thing'} is left, everything else is away`, now: { ...now, sees: now.sees.filter((t) => wordsOf(e, 9999).includes(t.replace(/…$/, ''))).slice(0, 5) } };
  },
};
