/**
 * On the tall screen Kleegr stands in the middle as a whole computer screen, made smaller. Everything in the page measures itself in its own
 * points (a window that opens under its button, a card that follows the finger, a line that's drawn), so both have to be the same there: where
 * the finger is, and where things stand. Here both are told in the page's own points while the page is smaller. Whoever stands outside of the
 * page (the AI's hand, the light that runs over the screen) asks `real`. On any other screen nothing of this happens.
 */
const doc = typeof document === 'undefined' ? undefined : document, browser = !!doc && typeof MouseEvent !== 'undefined' && !!Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'clientX');
let small = false;
/** The page is smaller than it thinks (parts.ts says so). */
export const smaller = (on: boolean) => { small = on && browser; };

const rect0 = typeof Element === 'undefined' ? undefined : Element.prototype.getBoundingClientRect;
/** A piece on the empty canvas is a page of its own, with its own points (canvas/Win.tsx). While a finger is down it stays with the piece where it came down. */
let held: HTMLElement | null = null;
const cut = (n: unknown): HTMLElement | null => (n instanceof Element ? n : n instanceof Node ? n.parentElement : null)?.closest<HTMLElement>('[data-cut]') ?? null;
/** Where the page really stands, and how much smaller: the page this one belongs to. */
const page = (b: HTMLElement | null = null) => { const e = b ?? doc!.body, r = rect0!.call(e); return { x: r.left, y: r.top, z: r.width / (e.offsetWidth || r.width) || 1 }; };
const inPage = (n: unknown): boolean => { const b = doc!.body; return n instanceof Node && b.contains(n); };
export const real = {
  /** Where it stands on the glass. */
  rect: (e: Element): DOMRect => (rect0 ? rect0.call(e) : e.getBoundingClientRect()),
  /** What lies there on the glass. */
  at: (x: number, y: number): Element | null => (at0 ? at0.call(doc!, x, y) : null),
};
/** How big the page thinks its window is. */
export const pageSize = () => { const p = held?.isConnected ? held : doc?.body; return small && p ? { W: p.clientWidth, H: p.clientHeight } : { W: innerWidth, H: innerHeight }; };

const at0 = doc && typeof Document !== 'undefined' ? Document.prototype.elementFromPoint : undefined;
/** The press that's going on began in the page: until the finger is up it belongs to the page, also over the bottom part. */
let ours = false;
if (browser) {
  const turn = (r: DOMRect, p: ReturnType<typeof page>) => new DOMRect((r.x - p.x) / p.z, (r.y - p.y) / p.z, r.width / p.z, r.height / p.z);
  Element.prototype.getBoundingClientRect = function (this: Element) { const r = rect0!.call(this); return small && inPage(this) ? turn(r, page(this.matches('[data-cut]') ? this as HTMLElement : cut(this))) : r; };
  const rects0 = Element.prototype.getClientRects; Element.prototype.getClientRects = function (this: Element) { const l = rects0.call(this); if (!small || !inPage(this)) return l; const p = page(cut(this)), out = [...l].map((r) => turn(r, p)); return Object.assign(out, { item: (i: number) => out[i] ?? null }) as unknown as DOMRectList; };
  const range0 = Range.prototype.getBoundingClientRect; Range.prototype.getBoundingClientRect = function (this: Range) { const r = range0.call(this); return small && inPage(this.startContainer) ? turn(r, page(cut(this.startContainer))) : r; };
  Document.prototype.elementFromPoint = function (this: Document, x: number, y: number) { if (!small || this !== doc) return at0!.call(this, x, y); const p = page(held); return at0!.call(this, x * p.z + p.x, y * p.z + p.y); };
  const all0 = Document.prototype.elementsFromPoint; Document.prototype.elementsFromPoint = function (this: Document, x: number, y: number) { if (!small || this !== doc) return all0.call(this, x, y); const p = page(held); return all0.call(this, x * p.z + p.x, y * p.z + p.y); };

  addEventListener('pointerdown', (e) => { ours = inPage(e.target); held = cut(e.target); }, true);
  const mine = (e: MouseEvent) => small && (e.buttons || /up$|^click|cancel$/.test(e.type) ? ours || inPage(e.target) : !(e.target instanceof Element) || e.target === doc!.documentElement || inPage(e.target));
  const patch = (proto: object, key: string, way: 'x' | 'y', on: (o: never) => boolean, of: (o: never) => HTMLElement | null) => { const d = Object.getOwnPropertyDescriptor(proto, key); if (!d?.get) return; const get = d.get; Object.defineProperty(proto, key, { ...d, get(this: never) { const v = get.call(this) as number; if (!on(this)) return v; const p = page(of(this)); return (v - p[way]) / p.z; } }); };
  for (const [k, way] of [['clientX', 'x'], ['clientY', 'y'], ['x', 'x'], ['y', 'y'], ['pageX', 'x'], ['pageY', 'y']] as const) patch(MouseEvent.prototype, k, way, mine as (o: never) => boolean, ((e: MouseEvent) => ((e.buttons || /up$|^click|cancel$/.test(e.type)) && held?.isConnected ? held : cut(e.target))) as (o: never) => HTMLElement | null);
  if (typeof Touch !== 'undefined') for (const [k, way] of [['clientX', 'x'], ['clientY', 'y'], ['pageX', 'x'], ['pageY', 'y']] as const) patch(Touch.prototype, k, way, ((t: Touch) => small && inPage(t.target)) as (o: never) => boolean, ((t: Touch) => cut(t.target)) as (o: never) => HTMLElement | null);
}

/** Where a finger is on the glass itself, whatever page it touches. */
export function glassAt(t: Touch): [number, number] { const was = small; small = false; try { return [t.clientX, t.clientY]; } finally { small = was; } }

/* ── a finger is thicker than a mouse ── */
const PRESS = 'button,a[href],input,select,textarea,label,summary,[role=button],[role=tab],[role=menuitem],[role=option],[role=switch],[role=checkbox],[role=radio],[contenteditable=true],[data-press]';
/** What he meant, when his finger came down beside a small button: the nearest one, at most this far away on the glass (1/40 inch each). */
const FAR = [7, 13, 19], WAYS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
export function meant(x: number, y: number, k = 1): HTMLElement | null {
  for (const far of FAR) for (const w of WAYS) { const e = real.at(x + Math.cos(w) * far * k, y + Math.sin(w) * far * k)?.closest<HTMLElement>(PRESS); if (e && inPage(e) && !(e as HTMLButtonElement).disabled) return e; }
  return null;
}
if (browser) {
  let finger = false, x = 0, y = 0;
  const raw = (e: PointerEvent) => { const was = small; small = false; const p = [e.clientX, e.clientY]; small = was; return p; };
  addEventListener('pointerdown', (e) => { finger = e.isTrusted && e.pointerType !== 'mouse'; if (small && finger) [x, y] = raw(e); }, true);
  addEventListener('click', (e) => {
    if (!small || !finger || !e.isTrusted || !(e.target instanceof Element) || !inPage(e.target) || e.target.closest(PRESS) || getComputedStyle(e.target).cursor === 'pointer') return;
    const k = innerWidth / 1080, b = meant(x, y, k); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.matches('input,textarea,select,[contenteditable=true]')) b.focus(); b.click();
  }, true);
}
