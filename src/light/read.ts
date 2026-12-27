/** Where the words, pictures and buttons of a page lie, so that the light can fly exactly there. Parts of the page's own box, 0 to 1. */
export interface Bit { x: number; y: number; w: number; h: number; line: boolean; rgb: [number, number, number] }
const BRAND: [number, number, number][] = [[.545, .24, .94], [.36, .36, .95], [.25, .55, .92], [.2, .7, .93]];
export type Rect = { left: number; top: number; width: number; height: number };
const plain = (e: Element | Range): Rect => e.getBoundingClientRect();
export function read(el: Element, most = 260, rect: (e: Element | Range) => Rect = plain, W = innerWidth, H = innerHeight): Bit[] {
  const all = rect(el), R = all.left + all.width, B = all.top + all.height, out: Bit[] = []; if (all.width < 2 || all.height < 2) return out;
  const add = (r: Rect, line: boolean, rgb: [number, number, number]) => { const x = Math.max(r.left, all.left, 0), y = Math.max(r.top, all.top, 0), X = Math.min(r.left + r.width, R, W), Y = Math.min(r.top + r.height, B, H); if (X - x < 3 || Y - y < 2) return; out.push({ x: (x - all.left) / all.width, y: (y - all.top) / all.height, w: (X - x) / all.width, h: (Y - y) / all.height, line, rgb }); };
  try {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), texts: Text[] = [], boxes: Element[] = []; let n: Node | null, seen = 0;
    while ((n = walk.nextNode()) && seen++ < 6000) { if (n.nodeType === 3) { if (n.nodeValue!.trim()) texts.push(n as Text); } else if (/^(?:IMG|SVG|BUTTON|INPUT|CANVAS|VIDEO|TR|LI)$/i.test((n as Element).tagName) || (n as Element).hasAttribute('data-light')) boxes.push(n as Element); }
    const some = <T,>(l: T[], k: number) => (l.length <= k ? l : Array.from({ length: k }, (_, i) => l[Math.floor(i * l.length / k)])), range = document.createRange();
    some(texts, Math.round(most * .7)).forEach((t, i) => { range.selectNodeContents(t); add(rect(range), true, BRAND[i % 4]); }); some(boxes, Math.round(most * .3)).forEach((b, i) => add(rect(b), false, BRAND[(i + 1) % 4]));
  } catch { /* a page from somewhere else can't be read: rows of lines will do */ }
  if (out.length < 5) for (let i = 0; i < 9; i++) out.push({ x: .06, y: .08 + i * .1, w: [.5, .82, .7, .88, .6, .78, .84, .45, .7][i], h: .03, line: true, rgb: BRAND[i % 4] });
  return out;
}
