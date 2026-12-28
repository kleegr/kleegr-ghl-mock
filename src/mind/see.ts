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


/** His company comes onto the page with a wipe of its colour (agents/home/Turn.tsx): it's gone in a moment, and nothing is read or lit behind it. */ const TURN = '.hm-turn', turns = () => typeof document !== 'undefined' && !!document.querySelector?.(TURN);
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), now = () => performance.now(), OURS = '#kl-ai,#kl-hand,#kl-tab,[data-mind-page]';
/** The next picture on the glass, also when the tab rests. */
export const frame = () => Promise.race([new Promise<void>((r) => (typeof requestAnimationFrame === 'undefined' ? setTimeout(r, 16) : requestAnimationFrame(() => r()))), wait(60)]);
const one = (e: Element | null | undefined) => ((e as HTMLElement | null)?.innerText ?? e?.textContent ?? '').replace(/\s+/g, ' ').trim();
const box = (e: Element) => { const r = real.rect(e); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
/** A card that's on its way to its new place (tools/travel.ts) stands there already, only its picture still flies. */ const flies = (e: Element) => (e as HTMLElement).style?.visibility === 'hidden' && !!document.querySelector('.kl-sky')?.childElementCount;
export const shows = (e: Element) => { const r = real.rect(e); return r.width > 2 && r.height > 2 && (getComputedStyle(e).visibility !== 'hidden' || flies(e)); };
export { reveal };
export const main = (): HTMLElement | null => { if (typeof document === 'undefined' || !document.querySelectorAll) return null; const l = [...document.querySelectorAll<HTMLElement>('main')].filter(shows); return l[l.length - 1] ?? null; };
/** The part of the glass the page stands in. */
const area = (m: Element) => { const r = box(m); return { l: Math.max(0, r.l), t: Math.max(0, r.t), r: Math.min(innerWidth, r.r), b: Math.min(innerHeight, r.b) }; };

/* ── what lies over it ─────────────────────────────────────────── */
const WINDOW = '[role=dialog],[role=alertdialog],[aria-modal=true],[role=menu],[role=listbox],.shadow-pop', SHELL = '[data-shell]';
/** It swims over the page: it, or what holds it, has a place of its own on the glass. A list or a "dialog" that stands in the page's own row belongs to the page. */
const floats = (e: Element, m: Element | null): boolean => { const menu = e.matches('[role=menu],[role=listbox],.shadow-pop'); for (let x: Element | null = e, i = 0; x && !(m && x.contains(m)) && x !== document.body; x = x.parentElement, i++) { const p = getComputedStyle(x).position; if (p === 'fixed' || (p === 'absolute' && (i < 3 || !m?.contains(x)))) return true; if (menu && i > 0) return false; } return false; };
export const windows = (): HTMLElement[] => { if (typeof document === 'undefined' || !document.querySelectorAll) return []; const m = main(); return [...document.querySelectorAll<HTMLElement>(WINDOW)].filter((e) => !e.closest(OURS) && shows(e) && floats(e, m) && !(m && e.contains(m)) && !e.parentElement?.closest(WINDOW)); };
/** The top one of whatever lies over a point of the page. The frame around his Kleegr (the face, the big button) isn't over it, it's beside it. */
const over = (m: Element, x: number, y: number): Element | null => {
  const e = real.at(x, y); if (!e || e.contains(m) || e.closest(OURS) || e.closest(TURN)) return null; let w = e.closest(WINDOW); for (let up = w?.parentElement?.closest(WINDOW); up && !up.contains(m); up = up.parentElement?.closest(WINDOW)) w = up; if (w && !w.contains(m) && floats(w, m)) return w; if (m.contains(e)) return null;
  const l = m.closest(SHELL); if (l && !l.contains(e) && !e.closest('[data-open-page]')) return null; let top: Element = e; while (top.parentElement && !top.parentElement.contains(m)) top = top.parentElement; return top;
};
interface Cover { e: Element; share: number }
/** Everything that hides a part of the page, the biggest first, with how much of it. */
export function covers(): Cover[] {
  const m = main(); if (!m || typeof real.at !== 'function') return []; const a = area(m), l = m.closest(SHELL), n = 6, hit = new Map<Element, number>(); if (l) { const r = box(l); a.t = Math.max(a.t, r.t); a.b = Math.min(a.b, r.b); a.l = Math.max(a.l, r.l); a.r = Math.min(a.r, r.r); } if (a.r - a.l < 20 || a.b - a.t < 20) return [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const e = over(m, a.l + ((i + 0.5) * (a.r - a.l)) / n, a.t + ((j + 0.5) * (a.b - a.t)) / n); if (e) hit.set(e, (hit.get(e) ?? 0) + 1); }
  return [...hit].map(([e, k]) => ({ e, share: k / (n * n) })).sort((x, y) => y.share - x.share);
}
/** What it's called: "the window of Naftuli Einhorn", "the call". */
export const nameOf = (e: Element): string => { const l = e.getAttribute('aria-label') ?? e.querySelector('[aria-label][role=dialog]')?.getAttribute('aria-label'), h = one(e.querySelector('h1,h2,h3')); return (l && !/^(?:close|details)$/i.test(l) ? l : h || one(e)).slice(0, 60); };

/** What else may be put away with a press: a call, a notice, the talk in the corner. Anything else beside the page belongs there. */
const SMALL = '[data-tour="phone.call"],[data-call-in],[data-tour="phone.bar"],[data-tour="people.corner"],[data-tour="talk.notice"]';
/** The way out of a window: its own button, the key, and the page behind it. */
async function shut(e: Element): Promise<boolean> {
  const gone = async (n = 6) => { for (let i = 0; i < n; i++) { if (!e.isConnected || !shows(e)) return true; await frame(); } return false; }, press = async (b: HTMLElement) => { b.click(); return gone(); };
  if (e.matches('[data-tour="phone.call"],[data-call-in],[data-tour="phone.bar"]') || e.querySelector('[data-tour="phone.call"],[data-tour="phone.bar"]')) { useCall.setState({ call: null, open: false }); return gone(); }
  const all = [...e.querySelectorAll<HTMLElement>('button,a,[role=button]')].filter(shows), named = (r: RegExp) => all.filter((b) => r.test(b.getAttribute('aria-label') ?? '') || r.test(one(b)));
  const b = named(/^(?:close|dismiss)\b/i).pop(); if (b && (await press(b))) return true;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); if (await gone()) return true; (document.activeElement && e.contains(document.activeElement) ? document.activeElement : e).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); if (await gone(3)) return true;
  if (e.matches(WINDOW)) { const c = named(/^(?:cancel|not now|discard|no,? thanks|done|back)\b/i)[0]; if (c && (await press(c))) return true; document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); if (await gone(3)) return true; }
  return false;
}
/** What each part of the last orders took, ms: for the look. */ export const took: string[] = []; export const tick = (what: string, since: number): number => { const t = now(); took.push(`${what} ${Math.round(t - since)}`); if (took.length > 60) took.shift(); return t; };
/** What the last order was about, also when it was too big for a light: `simple` leaves that. */ export const about: { e: HTMLElement | null; /** The page draws it anew: how it's found again. */ at?: At[] } = { e: null };
export const again = (): HTMLElement | null => { if (about.e?.isConnected) return about.e; for (const t of about.at ?? []) { const e = seek(t); if (e) return (about.e = e); } return null; };
/** `simple` left only one thing on the page (tools/simple.ts): the next order brings the rest back. */ export const one_ = { off: (): void => undefined };
/** What was put away lately, and how long that took: for the look. */ export const shutBy: [string, number, boolean][] = [];
/** Everything that lies over the page goes away. `keep` stands in front because of what was just done. Comes back with the names of what was closed. */
export async function clear(keep?: Element | null): Promise<string[]> {
  if (!keep) one_.off();
  const out: string[] = [], left = new Set<Element>();
  for (let i = 0; i < 5; i++) {
    const all = covers(), c = [...windows().filter((e) => !e.matches('.shadow-pop') || e.matches('[role]') || all.some((x) => x.e === e && x.share > 0.04)), ...all.filter((x) => x.share > 0.04).map((x) => x.e).filter((e) => e.matches(SMALL) || e.querySelector(SMALL))].find((e) => !left.has(e) && !(keep && (e.contains(keep) || keep.contains(e)))); if (!c) break;
    const name = nameOf(c), t = now(), ok = await shut(c); shutBy.push([`${name} <${c.tagName.toLowerCase()} ${c.getAttribute('data-tour') ?? c.className.toString().slice(0, 50)}>`, Math.round(now() - t), ok]); if (shutBy.length > 40) shutBy.shift(); if (ok) out.push(name); else left.add(c);
  }
  if (out.length) await frame(); return out;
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
  while (now() < end) { if (there() && !turns()) { for (const t of at) if ((e = seek(t))) break; if (e || (!at.length && one(main()).length > 12)) break; } await frame(); }
  if (!at.length) { await frame(); return main(); } if (!e) return null; reveal(e); let was = ''; for (let i = 0; i < 12 && now() < end + 200; i++) { const p = place(e); if (p === was) break; was = p; await frame(); }
  if (!visible(e)) { e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' as ScrollBehavior }); await frame(); } return e;
}

/* ── what one can read ─────────────────────────────────────────── */
const UNIT = 'tr,[role=row],[data-id],li,article,h1,h2,h3,h4,label,button,a,p,dt,dd,figure,[data-widget]', SKIP = 'svg,script,style,select,option,input,textarea,[aria-hidden=true]';
/** Words of the page itself that tell him nothing. */ const DULL = /^(?:filters?|advanced filters?|sort(?: by)?|search.*|previous|next|\d+ ?\/ ?page|import|export|customi[sz]e|manage .*|settings|new|add.*|create.*|refresh|more|all|list|view|views|options|actions|bulk actions?|select|edit|delete|clone|close|page \d+ of \d+|showing .*|times in .*|rows on a page.*|import as csv|configure notifications?|status|title|name|customer|date|value|total|\+.*|start date|end date|today|week|day|month|help|learn more|[a-z]{1,2}|\d{1,2}(?::\d\d)? ?[ap]m|(?:mon|tues?|wed(?:nes)?|thur?s?|fri|sat(?:ur)?|sun)(?:day)?|all [a-z ]{3,18}|(?:group by|assignee|status|due date|user role|sort by|view|day)\b:? [a-z :]{2,18}|rows per page|\d+ ?- ?\d+ of \d+|gmt.*|staff|calendar|accounts|dashboard|templates|media|upload|insights|build (?:with|using) ai|open as customer|send again|recent|starred|preview|counted .*|last \d+ days|dashboard summary|edit dashboard|(?:quick|advanced) filters?.*|sort \(\d+\)|open opportunities|statistics|campaigns|comments|copy|download|print|\W*)$/i;
/** Whether it lies on the glass and nothing hides it. */
const readable = (e: Element, a: ReturnType<typeof area>) => { const r = box(e); if (r.w < 8 || r.h < 6) return false; const L = Math.max(a.l, r.l), R = Math.min(a.r, r.r), T = Math.max(a.t, r.t), B = Math.min(a.b, r.b); if (R - L < r.w * 0.5 || B - T < Math.min(10, r.h * 0.5)) return false; const p = real.at((L + R) / 2, (T + B) / 2); return !p || e.contains(p) || p.contains(e); };
function units(m: Element, a: ReturnType<typeof area>, most: number): string[] {
  const out: string[] = [], had = new Set<string>(); let steps = 0;
  const add = (t: string) => { const w = t.length > 110 ? `${t.slice(0, 107).replace(/\s\S*$/, '')}…` : t, k = w.toLowerCase(); if (w.length < 2 || DULL.test(w) || had.has(k)) return; had.add(k); out.push(w); };
  const walk = (e: Element) => {
    if (out.length >= most || ++steps > 1400 || e.matches(SKIP) || e.closest(OURS) || e.localName === 'thead') return; const kids = [...e.children].filter((x) => !x.matches(SKIP)); const own = [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim());
    if (e !== m && (own || !kids.length || (e.matches(UNIT) && one(e).length <= 110))) { const t = one(e); if (t && readable(e, a)) add(t); return; }
    if (e !== m) { const r = box(e); if ((r.w > 2 && r.h > 2) && (r.b < a.t || r.t > a.b || r.l > a.r || r.r < a.l)) return; } kids.forEach(walk);
  };
  walk(m); return out;
}
/** The words of one thing: a card, a line, a field. */
export const wordsOf = (e: Element | null | undefined, most = 160): string => { const t = one(e); return t.length > most ? `${t.slice(0, most).replace(/\s\S*$/, '')}…` : t; };
/** The day a calendar shows, read off its top: "Thursday, December 31". */
export const DATE = /^(?:[A-Z][a-z]{2,8},? )?(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}(?:, \d{4}| \u2013 .{1,16})?$/, dateOn = (m = main()): string => { if (!m) return ''; const t = [...m.querySelectorAll<HTMLElement>('button,h1,h2,h3,span,p,strong,b')].map((e) => { const t = (e.textContent ?? '').trim(); return t.length < 34 && DATE.test(t) && shows(e) ? t : ''; }).find(Boolean) ?? ''; if (!t || /\u2013/.test(t)) return t; const d = new Date(/\d{4}/.test(t) ? t : `${t}, ${new Date().getFullYear()}`); return Number.isNaN(+d) ? t : d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); };
/** Read off the glass in this very moment. */
/** `about`: the thing this page was opened for, when the light doesn't stand on it because it's the whole page. */
export function see(light?: Element | null, most = 10, about?: Element | null): Seen {
  const page = nav.path(), m = main(), c = useCall.getState().call, person = c && useStore.getState().contacts.find((x) => x.id === c.contactId), call = c ? `${c.state === 'rings' ? 'it rings' : 'on the call'}${person ? ` with ${person.firstName} ${person.lastName}`.trimEnd() : ''}` : undefined; if (!m) return { page, title: '', sees: call ? [call] : [] };
  const all = covers(), whole = all.find((x) => x.share > 0.5 && !x.e.matches(WINDOW) && one(m).length < 20)?.e; // a page that stands on the glass by itself, like the builder of the rules
  const w = windows().filter((e) => all.some((x) => x.e === e && x.share > 0.2)).pop(), l = light ?? useNear.getState().e, inIt = !!w && !!l && w.contains(l), read = w ?? whole ?? m, a = area(read), top = all.find((x) => x.share > 0.12 && x.e !== w && x.e !== whole && !(l && x.e.contains(l)));
  const h = [...read.querySelectorAll('h1,h2')].find((e) => shows(e) && one(e)), at = l && l !== read && read.contains(l) && l.isConnected ? l : about && about !== read && about.isConnected && read.contains(about) ? about : null, first = at ? units(at, a, 7) : [], title = w ? nameOf(w) : one(h) || document.querySelector('[data-shell] [aria-current=page]')?.textContent?.trim() || page.split(/[/?]/)[1] || 'Dashboard';
  const day = read === m && /^\/(?:calendars|field-services\/schedule)/.test(page) ? dateOn(m) : '';
  return { page, title: title.slice(0, 70), ...(l && l.isConnected && visible(l) ? { light: wordsOf(l) } : {}), sees: [...new Set([...(day ? [day] : []), ...(call ? [call] : []), ...first, ...units(read, a, most + 1)])].filter((x) => x !== title).slice(0, most), ...(w && !inIt && l ? { over: nameOf(w) } : top ? { over: nameOf(top.e) } : {}) };
}
/** Waits until nothing moves any more, at most so long, and reads it. */
export async function stands(ms = 700): Promise<Seen> { const end = now() + ms; let was = '', same = 0; while (now() < end && (same < 3 || turns())) { const m = main(), p = `${nav.path()} ${(m?.innerText ?? '').length} ${m ? place(m) : ''} ${windows().map(place).join()}`; same = p === was ? same + 1 : 0; was = p; await frame(); } return see(); }
/** The light goes on exactly this thing, and stays. */
export const light = (e: Element | null | undefined): void => { if (e instanceof HTMLElement) near.mark(e); else near.rest(); };
