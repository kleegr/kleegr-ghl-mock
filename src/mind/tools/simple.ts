/**
 * `simple { }`: "too much", "too quick", "I'm confused". Everything away but ONE whole thing: the one it talked about last, as big as it goes, in the middle, and nothing else moves. It's the real thing out of the page, not a picture of it: he can press it.
 * It ends by itself with the next `show`, `do`, `story` or `build`, or with `full()`.
 */
import { near, useNear } from '@/canvas/near';
import { pageSize } from '@/frame/eyes';
import { about, again, clear, frame, main, nameOf, one_, see, shows, wordsOf } from '../see';
import type { Result, Tool } from '../types';
import { newest } from './show';

const MARK = 'data-mind-one', ROOT = 'data-mind-simple', CUT = 'data-mind-cut'; let style: HTMLStyleElement | null = null, kept: HTMLElement | null = null, stays: ReturnType<typeof setInterval> | undefined, was: [Element, number, number][] = [];
/** What takes its place on the way up is hidden, not taken out: React's own page stays whole, and everything comes back as it was. */
const CSS = `[${ROOT}] [data-shell] *{transition:none!important}[${ROOT}] [data-shell] :is(aside button,nav){visibility:hidden!important}[${ROOT}] [data-shell] :is(aside,header){background:transparent!important;border-color:transparent!important;box-shadow:none!important}[${ROOT}] [data-shell] main :not([${MARK}]):not([${MARK}] *):not(:has([${MARK}])){visibility:hidden!important}`
  + `[${ROOT}] [data-shell] :has([${MARK}]){overflow:visible!important;contain:none!important;clip-path:none!important;mask:none!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important}[${ROOT}] [${MARK}],[${ROOT}] [${MARK}] *{animation:none!important}[${ROOT}] [${CUT}]{display:none!important}`
  + `[${ROOT}] [${MARK}]{visibility:visible!important;background-color:var(--color-surface,#fff);position:relative;z-index:5;transform-origin:0 0;margin:0!important;border-radius:10px!important;box-shadow:0 0 0 12px var(--color-surface,#fff),0 0 0 13px rgba(15,23,42,.06),0 26px 60px -8px rgba(15,23,42,.3)!important}[${ROOT}] [${MARK}=flat]{max-width:360px!important;height:auto!important}[${ROOT}] .hm-who,[${ROOT}] .hm-who :not(.hm-mark):not(.hm-mark *){color:#0f172a!important}[${ROOT}] table[${MARK}]{width:max-content!important;min-width:0!important}`;

interface Room { l: number; t: number; w: number; h: number; /** Whole of the page one sees. */ W: number; H: number }
/** Where it may stand: all of the page one sees, under his name. */
function room(m: HTMLElement): Room {
  const s = m.closest<HTMLElement>('[data-shell]') ?? m, r = s.getBoundingClientRect(), c = s.closest<HTMLElement>('[data-cut]'), g = c ? { W: c.offsetWidth, H: c.offsetHeight } : pageSize(); /* in the page's own points, also where it stands smaller on the glass (frame/eyes.ts) */ let l = Math.max(0, r.left), t = Math.max(0, r.top), R = Math.min(g.W, r.right), b = Math.min(g.H, r.bottom);
  for (let p = s.parentElement; p && p !== document.body && p !== c; p = p.parentElement) if (getComputedStyle(p).overflow !== 'visible') { const x = p.getBoundingClientRect(); if (x.width < 9 || x.height < 9) continue; l = Math.max(l, x.left); t = Math.max(t, x.top); R = Math.min(R, x.right); b = Math.min(b, x.bottom); }
  const n = s.querySelector('.hm-who')?.getBoundingClientRect(), top = n && n.height && n.bottom < t + (b - t) * 0.25 ? n.bottom : t, W = R - l, H = b - top; return { l, t: top, w: W * 0.88, h: H * 0.86, W, H };
}
const rect = (e: Element) => e.getBoundingClientRect(), fits = (e: Element, a: Room) => { const r = rect(e); return Math.min(a.w / (r.width || 1), a.h / (r.height || 1)); };
/** A line that goes from edge to edge isn't the thing, what's written in it is: the bubble of a message. */
const inner = (e: HTMLElement): HTMLElement => (e.matches('[data-mid]') ? [...e.children].filter((x): x is HTMLElement => shows(x) && !!(x as HTMLElement).innerText?.trim()).sort((x, y) => rect(y).height - rect(x).height)[0] ?? e : e);

/** It's the place for several things (a board, a day, an inbox), not one of them. */
const holds = (e: Element): boolean => { const l = [...e.querySelectorAll('[data-id],tbody tr')].filter(shows); return l.filter((x) => !l.some((y) => y !== x && y.contains(x))).length > 2; };
/** A map, a chart: nothing to read in it. */ const draws = (e: Element): boolean => e.querySelectorAll('svg *').length > 90 || !!e.querySelector('canvas');
/** One whole thing out of the page: what stands in the light, else what the last order was about, else what one's eye falls on first. Never a word, never the whole page, never a piece of something: of a board one card, of a list its first lines. */
export function oneThing(m: HTMLElement, a = room(m)): HTMLElement | null {
  const k = rect(m).width / (m.offsetWidth || 1) || 1, whole = a.W * a.H, size = (e: Element) => { const r = rect(e); return r.width * r.height; }, on = (e?: HTMLElement | null) => (e && e.isConnected && m.contains(e) && e !== m && shows(e) ? e : null);
  let e = on(useNear.getState().e as HTMLElement | null) ?? on(again());
  // the light can stand on a word: the card or the line it's in is the thing
  if (e) { e = inner(e); while (size(e) < whole * 0.012 && e.parentElement && e.parentElement !== m && size(e.parentElement) < whole * 0.5) e = e.parentElement; if (e.localName !== 'table' && !holds(e) && rect(e).width < a.W * 0.97 && fits(e, a) >= 0.5) return e.matches('tr,[role=row]') ? e.closest('table') ?? e : e; }
  const from: HTMLElement = e ?? m, t = from.matches('table') ? from : from.querySelector<HTMLElement>('table'); if (t && shows(t) && t.querySelector('tbody tr')) return t;
  const talk = [...from.querySelectorAll<HTMLElement>('[data-mid]')].filter(shows).pop(); if (talk) return inner(talk);
  // the first card, the first block that can stand there whole and bigger than it was; not what only holds several of them
  const l = [...from.querySelectorAll<HTMLElement>('[data-id],article,[data-widget],section,[data-tour],li')].filter((x) => { const r = rect(x); return shows(x) && r.height > 30 * k && r.width > 110 * k && r.width < a.W * 0.8 && r.top < a.t + a.H * 0.75 && fits(x, a) >= 1.15 && (x.innerText ?? '').trim().length > 12 && !holds(x) && !draws(x); });
  const own = l.some((x) => x.matches('[data-id]')); const top = l.filter((x) => !own || x.matches('[data-id]')).filter((x) => !l.some((y) => y !== x && y.contains(x))), at = (x: Element) => { const r = rect(x); return Math.round(r.top / (60 * k)) * 1e4 + r.left; }; return top.sort((x, y) => at(x) - at(y) || size(y) - size(x))[0] ?? (e && fits(e, a) >= 0.45 && size(e) < whole * 4 ? e : null);
}
/** Of a list as many columns and lines as can be read big, each one whole. */
function cut(t: HTMLElement, a: Room): void {
  const rows = [...t.querySelectorAll<HTMLTableRowElement>('tr')].filter(shows), body = rows.filter((r) => r.closest('tbody')), first = body[0]; if (!first) return; let w = 0, n = 0;
  [...first.cells].forEach((c, i) => { const r = rect(c), has = (c.innerText ?? '').trim().length > 1 || !!c.querySelector('img'), ok = has && (n < 2 || (w + r.width <= a.w * 0.9 && n < 4)); if (ok) { w += r.width; n++; } else rows.forEach((x) => x.cells[i]?.setAttribute(CUT, '')); });
  const by = Math.min(2, a.w / (w || 1)); let h = rows.filter((r) => !body.includes(r)).reduce((s, r) => s + rect(r).height, 0); body.forEach((r, i) => { const y = rect(r).height; if (i > 4 || (i > 1 && (h + y) * by > a.h)) r.setAttribute(CUT, ''); else h += y; });
}
/** As big as it goes, in the middle. Measured on the glass and put right till it's there. */
function place(m: HTMLElement, e: HTMLElement): boolean {
  const a = room(m), now = Number(e.style.scale || 1) || 1, r = rect(e), k = rect(m).width / (m.offsetWidth || 1) || 1, by = Math.max(0.4, Math.min(a.w / (r.width / now), a.h / (r.height / now), r.width / now < a.W * 0.4 ? 2.6 : 2.1)); if (Math.abs(by - now) > 0.02) e.style.setProperty('scale', by.toFixed(3));
  const x = rect(e), dx = a.l + a.W / 2 - (x.left + x.width / 2), dy = a.t + a.H / 2 - (x.top + x.height / 2); if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return Math.abs(by - now) <= 0.02; const [tx = 0, ty = 0] = (e.style.translate || '0 0').split(' ').map((v) => parseFloat(v) || 0); e.style.setProperty('translate', `${(tx + dx / k).toFixed(1)}px ${(ty + dy / k).toFixed(1)}px`); return false;
}
/** A long flat line is read easier in three short ones, and bigger. */
const flat = (e: HTMLElement): boolean => { const r = rect(e); return e.localName !== 'table' && r.width / (r.height || 1) > 4.5 && (e.innerText ?? '').trim().length > 40 && !e.querySelector('table,img'); };
function keep(e: HTMLElement): void { kept = e; if (flat(e)) e.setAttribute(MARK, 'flat'); else e.setAttribute(MARK, ''); }
function drop(): void { if (kept) { kept.removeAttribute(MARK); for (const p of ['translate', 'scale']) kept.style.removeProperty(p); } document.querySelectorAll(`[${CUT}]`).forEach((x) => x.removeAttribute(CUT)); kept = null; }
/** Everything is back, and where it was. */
export function full(): void { if (!kept && !stays) return; clearInterval(stays); stays = undefined; drop(); document.documentElement.removeAttribute(ROOT); for (const [e, l, t] of was) { e.scrollLeft = l; e.scrollTop = t; } was = []; }
one_.off = full;
export const isSimple = (): boolean => !!kept;

export const simple: Tool = {
  name: 'simple',
  description: 'Everything away but one thing, big and still. Use it at once when he is confused, when it is too much or too quick, then say one short sentence about that one thing.',
  parameters: { type: 'object', properties: {} },
  async run(): Promise<Result> {
    newest(); await clear(); await frame(); const m = main(); if (!m) return { ok: false, why: 'the page is still coming', now: see() }; const a = room(m), e = oneThing(m, a); if (!e) return { ok: false, why: 'only one thing stands there already', now: see() };
    if (!style) { style = document.createElement('style'); style.textContent = CSS; document.head.append(style); }
    was = []; for (let p = e.parentElement; p; p = p.parentElement) if (p.scrollTop || p.scrollLeft) was.push([p, p.scrollLeft, p.scrollTop]); about.e = e; near.rest(); if (e.localName === 'table') cut(e, a); keep(e); document.documentElement.setAttribute(ROOT, ''); await frame(); for (let i = 0; i < 12 && !place(m, e); i++) await frame();
    // it stays there: the page under it may still move, or draw it anew
    clearInterval(stays); stays = setInterval(() => { const n = main(); if (!n || !kept) return full(); if (!kept.isConnected || !n.contains(kept)) { drop(); const x = oneThing(n); if (!x) return full(); if (x.localName === 'table') cut(x, room(n)); keep(x); } place(n, kept!); }, 120);
    const name = nameOf(e), now = see(e); return { ok: true, did: `only ${name ? `“${name}”` : 'one thing'} is left, everything else is away`, now: { ...now, sees: now.sees.filter((t) => wordsOf(e, 9999).includes(t.replace(/…$/, ''))).slice(0, 5) } };
  },
};
