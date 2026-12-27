/**
 * What he sees right now, for the one mind that talks (show-demo/ONE-MIND.md, Dec 27, 7 PM). In Chaim's own try a window covered the board for 25 seconds while the voice said that the board is up.
 * So nothing here is remembered or guessed: it's read off the glass in this moment. `see()` reads it, `clear()` takes away what lies over the page, `lands()` waits until the thing really stands there.
 */
import { nav } from '@/canvas/state';
import { near, reveal, useNear } from '@/canvas/near';
import { real } from '@/frame/eyes';
import { find } from '@/assistant/hand';
import type { Target } from '@/assistant/types';
import { useCall } from '@/people/call';
import { useStore } from '@/store/useStore';
import type { Seen } from './types';


const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), now = () => performance.now(), OURS = '#kl-ai,#kl-hand,#kl-tab,[data-mind-page]';
/** The next picture on the glass, also when the tab rests. */
export const frame = () => Promise.race([new Promise<void>((r) => (typeof requestAnimationFrame === 'undefined' ? setTimeout(r, 16) : requestAnimationFrame(() => r()))), wait(60)]);
const one = (e: Element | null | undefined) => ((e as HTMLElement | null)?.innerText ?? e?.textContent ?? '').replace(/\s+/g, ' ').trim();
const box = (e: Element) => { const r = real.rect(e); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
const shows = (e: Element) => { const r = real.rect(e); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
const main = (): HTMLElement | null => { const l = [...document.querySelectorAll<HTMLElement>('main')].filter(shows); return l[l.length - 1] ?? null; };
/** The part of the glass the page stands in. */
const area = (m: Element) => { const r = box(m); return { l: Math.max(0, r.l), t: Math.max(0, r.t), r: Math.min(innerWidth, r.r), b: Math.min(innerHeight, r.b) }; };

/* ── what lies over it ─────────────────────────────────────────── */
const WINDOW = '[role=dialog],[role=alertdialog],[aria-modal=true],[data-pop],[role=menu],[role=listbox]';
export const windows = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(WINDOW)].filter((e) => !e.closest(OURS) && shows(e) && !e.parentElement?.closest(WINDOW));
/** The top one of whatever lies over a point of the page. */
const over = (m: Element, x: number, y: number): Element | null => { const e = real.at(x, y); if (!e || m.contains(e) || e.contains(m) || e.closest(OURS)) { const w = e?.closest(WINDOW); return w && m.contains(w) && !w.contains(m) ? w : null; } let top: Element = e; while (top.parentElement && !top.parentElement.contains(m)) top = top.parentElement; return e.closest(WINDOW) ?? top; };
interface Cover { e: Element; share: number }
/** Everything that hides a part of the page, the biggest first, with how much of it. */
export function covers(): Cover[] {
  const m = main(); if (!m || typeof real.at !== 'function') return []; const a = area(m), n = 6, hit = new Map<Element, number>(); if (a.r - a.l < 20 || a.b - a.t < 20) return [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const e = over(m, a.l + ((i + 0.5) * (a.r - a.l)) / n, a.t + ((j + 0.5) * (a.b - a.t)) / n); if (e) hit.set(e, (hit.get(e) ?? 0) + 1); }
  return [...hit].map(([e, k]) => ({ e, share: k / (n * n) })).sort((x, y) => y.share - x.share);
}
/** What it's called: "the window of Naftuli Einhorn", "the call". */
export const nameOf = (e: Element): string => { const l = e.getAttribute('aria-label') ?? e.querySelector('[aria-label][role=dialog]')?.getAttribute('aria-label'), h = one(e.querySelector('h1,h2,h3')); return (l && !/^(?:close|details)$/i.test(l) ? l : h || one(e)).slice(0, 60); };

const CLOSE = /^(?:close|dismiss|cancel|not now|back|skip|done|hide|close window|no,? thanks)\b/i;
/** The way out of a window: its own button, the key, and the page behind it. */
async function shut(e: Element): Promise<boolean> {
  const gone = async () => { for (let i = 0; i < 9; i++) { if (!e.isConnected || !shows(e)) return true; await wait(28); } return false; }, press = async (b: HTMLElement) => { b.click(); return gone(); };
  if (e.closest('[data-tour="phone.call"],[data-call-in]') ?? e.querySelector('[data-tour="phone.call"]')) { useCall.setState({ call: null, open: false }); return gone(); }
  const all = [...e.querySelectorAll<HTMLElement>('button,a,[role=button]')].filter(shows), named = (r: RegExp) => all.filter((b) => r.test(b.getAttribute('aria-label') ?? '') || r.test(one(b)));
  for (const b of [...named(/^close\b/i), ...named(CLOSE)].slice(0, 3)) if (b.isConnected && (await press(b))) return true;
  for (const t of [document.activeElement && e.contains(document.activeElement) ? document.activeElement : e, window]) { t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); if (await gone()) return true; }
  return false;
}
/** Everything that lies over the page goes away. `keep` stands in front because of what was just done. Comes back with the names of what was closed. */
export async function clear(keep?: Element | null, share = 0): Promise<string[]> {
  const out: string[] = [], left = new Set<Element>();
  for (let i = 0; i < 5; i++) {
    const c = [...windows().map((e) => ({ e: e as Element, share: 1 })), ...covers()].find((x) => !left.has(x.e) && x.share > share && !(keep && (x.e.contains(keep) || keep.contains(x.e)))); if (!c) break;
    const name = nameOf(c.e); if (await shut(c.e)) out.push(name); else left.add(c.e);
  }
  if (out.length && useStore.getState().focus) await frame(); return out;
}

/* ── it stands there ───────────────────────────────────────────── */
/** One really sees it: on the glass, on top, and more than a corner of it. */
export function visible(e: Element): boolean {
  if (!e.isConnected || !shows(e)) return false; const r = box(e), L = Math.max(0, r.l), R = Math.min(innerWidth, r.r), T = Math.max(0, r.t), B = Math.min(innerHeight, r.b); if (R - L < Math.min(24, r.w * 0.5) || B - T < Math.min(12, r.h * 0.5)) return false;
  const pts = [[0.5, 0.5], [0.2, 0.3], [0.8, 0.3], [0.5, 0.15], [0.3, 0.8]].map(([x, y]) => real.at(L + (R - L) * x, T + (B - T) * y)); return pts.some((p) => !!p && (e.contains(p) || (p.contains(e) && !p.matches(WINDOW))));
}
const place = (e: Element) => { const r = real.rect(e); return `${Math.round(r.left)} ${Math.round(r.top)} ${Math.round(r.width)}`; };
export type At = Target | ((m: HTMLElement) => Element | null | undefined);
const seek = (at: At): HTMLElement | null => { if (typeof at === 'function') { const m = main(); return ((m && at(m)) as HTMLElement | null) ?? null; } if (typeof at === 'string' && /[[\]#>]/.test(at)) return [...document.querySelectorAll<HTMLElement>(at)].filter((e) => shows(e) && !e.closest(OURS))[0] ?? null; return find(at); };
/** Waits until the page and the thing on it really stand there and rest, and brings it into sight. null: it didn't come in time. */
export async function lands(path: string | undefined, at: At[], ms = 1000): Promise<HTMLElement | null> {
  const end = now() + ms, there = () => !path || nav.path().split(/[?#]/)[0].replace(/\/$/, '') === path.split(/[?#]/)[0].replace(/\/$/, ''); let e: HTMLElement | null = null;
  while (now() < end) { if (there()) { for (const t of at) if ((e = seek(t))) break; if (e || (!at.length && one(main()).length > 12)) break; } await frame(); }
  if (!at.length) { await frame(); return main(); } if (!e) return null; reveal(e); let was = ''; for (let i = 0; i < 12 && now() < end + 200; i++) { const p = place(e); if (p === was) break; was = p; await frame(); }
  if (!visible(e)) { e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' as ScrollBehavior }); await frame(); } return e;
}

/* ── what one can read ─────────────────────────────────────────── */
const UNIT = 'tr,[role=row],[data-id],li,article,h1,h2,h3,h4,label,button,a,p,dt,dd,figure,[data-widget]', SKIP = 'svg,script,style,select,option,input,textarea,[aria-hidden=true]';
/** Words of the page itself that tell him nothing. */ const DULL = /^(?:filters?|advanced filters?|sort(?: by)?|search.*|previous|next|\d+ ?\/ ?page|import|export|customi[sz]e|manage .*|settings|new|add.*|create.*|refresh|more|all|list|view|views|options|actions|bulk actions?|select|edit|delete|clone|close|page \d+ of \d+|showing .*|status|title|name|customer|date|value|total|\+.*|start date|end date|today|week|day|month|help|learn more|\W*)$/i;
/** Whether it lies on the glass and nothing hides it. */
const readable = (e: Element, a: ReturnType<typeof area>) => { const r = box(e); if (r.w < 8 || r.h < 6) return false; const L = Math.max(a.l, r.l), R = Math.min(a.r, r.r), T = Math.max(a.t, r.t), B = Math.min(a.b, r.b); if (R - L < r.w * 0.5 || B - T < Math.min(10, r.h * 0.5)) return false; const p = real.at((L + R) / 2, (T + B) / 2); return !p || e.contains(p) || p.contains(e); };
function units(m: Element, a: ReturnType<typeof area>, most: number): string[] {
  const out: string[] = [], had = new Set<string>(); let steps = 0;
  const add = (t: string) => { const w = t.length > 110 ? `${t.slice(0, 107).replace(/\s\S*$/, '')}…` : t, k = w.toLowerCase(); if (w.length < 2 || DULL.test(w) || had.has(k)) return; had.add(k); out.push(w); };
  const walk = (e: Element) => {
    if (out.length >= most || ++steps > 1400 || e.matches(SKIP) || e.closest(OURS)) return; const kids = [...e.children].filter((x) => !x.matches(SKIP)); const own = [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim());
    if (e !== m && (own || !kids.length || (e.matches(UNIT) && one(e).length <= 110))) { const t = one(e); if (t && readable(e, a)) add(t); return; }
    if (e !== m) { const r = box(e); if ((r.w > 2 && r.h > 2) && (r.b < a.t || r.t > a.b || r.l > a.r || r.r < a.l)) return; } kids.forEach(walk);
  };
  walk(m); return out;
}
/** The words of one thing: a card, a line, a field. */
export const wordsOf = (e: Element | null | undefined, most = 160): string => { const t = one(e); return t.length > most ? `${t.slice(0, most).replace(/\s\S*$/, '')}…` : t; };
/** Read off the glass in this very moment. */
export function see(light?: Element | null, most = 10): Seen {
  const page = nav.path(), m = main(), c = useCall.getState().call, person = c && useStore.getState().contacts.find((x) => x.id === c.contactId), call = c ? `${c.state === 'rings' ? 'it rings' : 'on the call'}${person ? ` with ${person.firstName} ${person.lastName}`.trimEnd() : ''}` : undefined; if (!m) return { page, title: '', sees: call ? [call] : [] };
  const w = windows().filter((e) => covers().some((x) => x.e === e && x.share > 0.2)).pop(), l = light ?? useNear.getState().e, inIt = !!w && !!l && w.contains(l), read = w ?? m, a = area(read), top = covers().find((x) => x.share > 0.12 && x.e !== w && !(l && x.e.contains(l)));
  const h = [...read.querySelectorAll('h1,h2')].find((e) => shows(e) && one(e)), title = w ? nameOf(w) : one(h) || document.querySelector('[data-shell] [aria-current=page]')?.textContent?.trim() || page.split(/[/?]/)[1] || 'Dashboard';
  return { page, title: title.slice(0, 70), ...(l && l.isConnected && visible(l) ? { light: wordsOf(l) } : {}), sees: [...(call ? [call] : []), ...units(read, a, most + 1).filter((x) => x !== title)].slice(0, most), ...(w && !inIt && l ? { over: nameOf(w) } : top ? { over: nameOf(top.e) } : {}) };
}
/** Waits until nothing moves any more, at most so long, and reads it. */
export async function stands(ms = 700): Promise<Seen> { const end = now() + ms; let was = '', same = 0; while (now() < end && same < 3) { const m = main(), p = `${nav.path()} ${(m?.innerText ?? '').length} ${m ? place(m) : ''} ${windows().map(place).join()}`; same = p === was ? same + 1 : 0; was = p; await frame(); } return see(); }
/** The light goes on exactly this thing, and stays. */
export const light = (e: Element | null | undefined): void => { if (e instanceof HTMLElement) near.mark(e); else near.rest(); };
