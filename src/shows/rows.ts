import map from './map.json';
/** The first thing that stands in a list or on a board, and how it's opened: a press on its line, or on its title. And the dots at its end. scripts/make-map.mjs reads with it what stands behind, tour.ts goes in there. */
export type Way = 'row' | 'title' | 'dots' | 'edit';
const DOTS = /^(?:more|menu|actions?|options?)\b|\bmenu$|\bactions$|^(?:more|what (?:you can|to)) /i, SMALL = /^(?:choose|tick|pick|select|move|drag|call|text|write|email|delete|copy|share|edit|send|print)\b/i;
const said = (e: Element) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
/** `nth`: which of the words on its line, when the first one leads to the customer instead. */
export function first(way: Way, nth = 0): HTMLElement | undefined {
  const l = document.querySelectorAll('main'), main = l[l.length - 1]; if (!main) return undefined;
  for (const row of Array.from(main.querySelectorAll<HTMLElement>('[data-id],tbody tr')).slice(0, 12)) {
    if (!said(row) || row.getClientRects?.().length === 0) continue; if (way === 'row') return row; const b = Array.from(row.querySelectorAll<HTMLElement>('button,a')).filter((x) => said(x)), e = way === 'edit' ? b.find((x) => /^(?:edit|open|look|manage)\b/i.test(said(x))) : way === 'dots' ? b.find((x) => DOTS.test(said(x))) : b.filter((x) => !DOTS.test(said(x)) && !SMALL.test(said(x)))[nth]; if (e) return e;
  }
  return undefined;
}
interface Inside { b: string[]; f: string[]; /** by its title, and which one; 9: by Edit */ t?: number }
const MAP = map as unknown as Record<string, { o?: Record<string, Inside> }>, at = (path: string) => (MAP[path] ?? MAP[path.split('&')[0]] ?? MAP[path.split('?')[0]])?.o;
/** What stands in the first one of a page's list, and how to open it. */
export const inside = (path: string): (Inside & { press: () => HTMLElement | undefined }) | undefined => { const x = at(path)?.['@row']; return x && { ...x, press: () => (x.t === 9 ? first('edit') : x.t ? first('title', x.t - 1) : first('row')) }; };
export const dots = (path: string): (Inside & { press: () => HTMLElement | undefined }) | undefined => { const x = at(path)?.['@dots']; return x && { ...x, press: () => first('dots') }; };
