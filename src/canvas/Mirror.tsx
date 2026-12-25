/**
 * The close-up under the desktop (Chaim, Dec 25, 1:52 PM: "I want the screen to always be moving according to the conversations"; LANES.md, LAYOUT, 4): the part of the
 * real page that's changing right now, big enough to read from a few steps away. A magnifying glass, not a second page and nothing drawn again: a live mirror of the
 * page on the desktop above. Every change up there is made here in the same moment, one by one, so both are always the same. It lives in a shadow root:
 * nobody who looks for something on the page ever finds the mirror by mistake. A finger in it presses the same thing on the real page.
 * It fills the box it's put in. Which part: near.ts. Nobody said which: what just changed.
 */
import { useEffect, useRef } from 'react';
import { real } from '@/frame/eyes';
import { pace } from '@/frame/pace';
import { SYS } from '@/frame/parts';
import { useStore } from '@/store/useStore';
import { HOME_PLAN } from '@/data/business';
import { near, reveal, useNear } from './near';
import { canvas, useCanvas } from './state';
import './near.css';

const shell = () => document.querySelector<HTMLElement>('[data-shell]');
/** How many units a point of the page gets: a letter of 14 is as high as in a big headline on the wall, and can be read on a phone. */
const MOST = 2.9, LEAST = 1.55, HOLD = 2600, /** A long list: so long its beginning, then it goes down to its end, and back. */ GLIDE = 1300;
let sheet: CSSStyleSheet | null = null;
/** The page's own looks, once. What hangs on the html itself (where the desktop stands) doesn't reach in here, and isn't needed. */
function looks(): CSSStyleSheet | null {
  if (sheet || typeof CSSStyleSheet === 'undefined' || !('replaceSync' in CSSStyleSheet.prototype)) return sheet; let css = '';
  for (const s of Array.from(document.styleSheets)) { try { css += Array.from(s.cssRules).filter((r) => !/^@(font-face|import)/.test(r.cssText)).map((r) => r.cssText).join('\n'); } catch { /* not ours */ } }
  if (!css) return null; sheet = new CSSStyleSheet(); sheet.replaceSync(`${css}\n[data-shell]{position:absolute!important;left:0;top:0;width:var(--sy-w)!important;height:var(--sy-h)!important;border-radius:0!important;box-shadow:none!important;transform:none!important;container-type:inline-size;overflow:hidden}*{scrollbar-width:none}*::-webkit-scrollbar{display:none}`); return sheet;
}

/** The mirror of the page: every node up there has its twin down here. */
class Mirror {
  private twin = new Map<Node, Node>(); private back = new WeakMap<Node, Node>(); private eye: MutationObserver | null = null; private flown = new WeakSet<Animation>(); private quiet = false; root: HTMLElement | null = null;
  constructor(private from: HTMLElement, private into: HTMLElement, private saw: (e: Element[]) => void) {
    this.root = this.copy(from) as HTMLElement; into.append(this.root); this.lists(from); this.eye = new MutationObserver((l) => this.sees(l)); this.eye.observe(from, { subtree: true, childList: true, attributes: true, characterData: true }); from.addEventListener('scroll', this.scrolls, true); from.addEventListener('input', this.writes, true); into.addEventListener('scroll', this.pushes, true); this.flies();
  }
  end() { this.eye?.disconnect(); clearTimeout(this.due); this.from.removeEventListener('scroll', this.scrolls, true); this.from.removeEventListener('input', this.writes, true); this.into.removeEventListener('scroll', this.pushes, true); this.root?.remove(); this.twin.clear(); }
  /** The real one behind this one. */
  of(n: Node | null): Node | null { for (let x = n; x; x = x.parentNode) { const r = this.back.get(x); if (r) return r; } return null; }
  /** The menu at the left stays empty down here: nobody ever sees it close, and half as many nodes is half the work on a slow glass. */
  private copy(n: Node): Node { const t = n.cloneNode(true); if (n instanceof Element && !n.closest('main')) for (const a of n.matches('aside') ? [t as Element] : Array.from((t as Element).querySelectorAll('aside'))) if (!a.closest('main')) a.replaceChildren(); this.pair(n, t); return t; }
  private pair(a: Node, b: Node) { this.twin.set(a, b); this.back.set(b, a); if (a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement || a instanceof HTMLSelectElement) (b as HTMLInputElement).value = a.value; if (a instanceof HTMLCanvasElement && a.width) try { (b as HTMLCanvasElement).getContext('2d')?.drawImage(a, 0, 0); } catch { /* it stays empty */ } for (let x = a.firstChild, y = b.firstChild; x && y; x = x.nextSibling, y = y.nextSibling) this.pair(x, y); }
  private drop(n: Node) { this.twin.delete(n); for (let x = n.firstChild; x; x = x.nextSibling) this.drop(x); }
  /** How far every list is pushed. */
  private lists(e: Element) { for (const x of [e, ...Array.from(e.querySelectorAll('*'))]) if (x.scrollTop || x.scrollLeft) this.push(x); }
  private push(x: Element) { const t = this.twin.get(x) as Element | undefined; if (!t || (Math.abs(t.scrollTop - x.scrollTop) < 1 && Math.abs(t.scrollLeft - x.scrollLeft) < 1)) return; t.scrollTop = x.scrollTop; t.scrollLeft = x.scrollLeft; }
  private scrolls = (e: Event) => { if (e.target instanceof Element) this.push(e.target); };
  /** His finger pushes a list in the close-up: the real one goes along. */
  private pushes = (e: Event) => { const t = e.target as Element, r = this.back.get(t) as Element | undefined; if (r && (Math.abs(t.scrollTop - r.scrollTop) > 1 || Math.abs(t.scrollLeft - r.scrollLeft) > 1)) { r.scrollTop = t.scrollTop; r.scrollLeft = t.scrollLeft; } };
  private writes = (e: Event) => { const x = e.target as HTMLInputElement, t = this.twin.get(x) as HTMLInputElement | undefined; if (t && 'value' in x) t.value = x.value; };
  private late: MutationRecord[] = []; private due: ReturnType<typeof setTimeout> | undefined;
  /** A small change stands here in the same moment. A whole new page comes on the desktop first, and a blink later down here: both at once would be one long stop. */
  private sees(l: MutationRecord[]) { this.late.push(...l); if (this.due) return; let n = 0; for (const m of l) m.addedNodes.forEach((x) => { if (n < 200 && x instanceof Element) n += 1 + x.getElementsByTagName('*').length; }); if (n < 200) this.follows(); else this.due = setTimeout(() => this.follows(), 70); }
  private follows() {
    const l = this.late, fresh = new Set<Element>(); this.late = []; this.due = undefined;
    for (const m of l) {
      const t = this.twin.get(m.target); if (!t) continue;
      if (m.type === 'characterData') { t.nodeValue = m.target.nodeValue; if (m.target.parentElement) fresh.add(m.target.parentElement); }
      else if (m.type === 'attributes') { const a = m.attributeName!, v = (m.target as Element).getAttribute(a); if (v === null) (t as Element).removeAttribute(a); else (t as Element).setAttribute(a, v); if (a === 'value') (t as HTMLInputElement).value = (m.target as HTMLInputElement).value; }
      else {
        m.removedNodes.forEach((n) => { const x = this.twin.get(n); if (x && !this.from.contains(n)) { (x as ChildNode).remove(); this.drop(n); } });
        // in the order they stand in now: something moved up counts as taken out and put in
        m.addedNodes.forEach((n) => { if (!m.target.contains(n) || n.parentNode !== m.target) return; const x = this.twin.get(n) ?? this.copy(n); let next = n.nextSibling; while (next && !(this.twin.get(next)?.parentNode === t)) next = next.nextSibling; t.insertBefore(x, next ? this.twin.get(next)! : null); if (n instanceof Element) { this.lists(n); fresh.add(n); } else if (n.parentElement) fresh.add(n.parentElement); });
      }
    }
    this.flies(); if (fresh.size && !this.quiet) this.saw([...fresh]);
  }
  /** What moves up there by hand (a card that flies to another column) moves here too. */
  private flies() {
    if (!this.from.getAnimations) return; for (const a of this.from.getAnimations({ subtree: true })) { if (this.flown.has(a) || a.constructor.name !== 'Animation' || a.playState === 'finished') continue; this.flown.add(a); const f = a.effect as KeyframeEffect | null, t = f?.target && (this.twin.get(f.target) as HTMLElement | undefined); if (!f || !t?.animate) continue; try { const b = t.animate(f.getKeyframes(), f.getTiming() as KeyframeAnimationOptions); b.currentTime = a.currentTime; } catch { /* then it only stands there */ } }
  }
}

/** What's worth coming close to, around the thing itself: its card, its row, its field. */
const WHOLE = '[data-id],[data-part],tr,li,article,[role=row],[role=dialog],[data-tour]';
export function around(e: Element): Element {
  const main = e.closest('main'), big = (x: Element) => { const r = x.getBoundingClientRect(); return r.width >= 120 && r.height >= 26; }; let x: Element | null = e.closest(WHOLE); while (x && x !== main && !big(x)) x = x.parentElement?.closest(WHOLE) ?? null;
  if (x && x !== main) return x; x = e; while (x.parentElement && x.parentElement !== main && !big(x)) x = x.parentElement; return x;
}
interface Part { left: number; top: number; width: number; height: number }
/** Where the page has to stand so that this part fills the box: how big, and which point of it at the corner. In the page's own points. Is it wider than the box (a row of a list), its beginning, where the name is; higher (a whole list), then its beginning first, then its `end`; and with a `spot` in it, that. */
export function shot(r: Part, W: number, H: number, spot?: Part, end = false, from = 0): { z: number; x: number; y: number; tall: boolean } {
  const z = Math.max(LEAST, Math.min(MOST, (W * 0.92) / r.width, Math.max((H * 0.88) / r.height, (W * 0.5) / r.width))), w = W / z, h = H / z, tall = r.height > h * 0.92, wide = r.width > w * 0.96, mid = (at: number, long: number, room: number) => at + long / 2 - room / 2;
  const x = !wide ? mid(r.left, r.width, w) : spot ? Math.max(r.left - 10, Math.min(r.left + r.width + 10 - w, mid(spot.left, spot.width, w))) : r.left - 10, y = !tall ? mid(r.top, r.height, h) : spot ? Math.max(r.top - 10, Math.min(r.top + r.height + 10 - h, mid(spot.top, spot.height, h))) : end ? Math.min(r.top + r.height, SYS.H) + 10 - h : Math.max(r.top - 10, 0);
  return { z, x: Math.max(from, Math.min(SYS.W - w, x)), y: Math.max(0, Math.min(SYS.H - h, y)), tall: tall && !spot };
}

export function Near() {
  const box = useRef<HTMLDivElement>(null), on = useNear((s) => !!s.e), his = useStore((s) => s.plan !== HOME_PLAN), wide = useCanvas((s) => !s.on), runs = (on || his) && !wide;
  useEffect(() => {
    if (!runs) return; const host = box.current, from = shell(); if (!host || !from || !host.attachShadow || typeof MutationObserver === 'undefined') return;
    const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' }), page = document.createElement('div'), css = looks(); if (css && 'adoptedStyleSheets' in root) root.adoptedStyleSheets = [css]; root.replaceChildren(page);
    const as = getComputedStyle(from); Object.assign(page.style, { position: 'absolute', left: '0', top: '0', width: `${SYS.W}px`, height: `${SYS.H}px`, transformOrigin: '0 0', font: as.font, color: as.color, letterSpacing: as.letterSpacing, contain: 'layout style' });
    let last = '', first = true, n = -1, since = 0;
    /** What changed by itself is close when nobody asked for something else a moment ago. A whole new page isn't a change. Many at once: the list they came into. */
    const saw = (l: Element[]) => {
      const s = useNear.getState(), now = performance.now(), busy = now - s.at < (s.hand ? 2 : 1) * HOLD; if (busy) { const at = s.hand ? null : s.e, x = at && l.filter((y) => y !== at && at.contains(y)).map((y) => ({ y, r: y.getBoundingClientRect() })).filter(({ r }) => r.width > 4 && r.height > 4).at(-1)?.y; if (at && x) near.look(at, false, '', x); return; } /* what changed on the very card it's about */
      const fits = l.map((x) => ({ x, r: x.getBoundingClientRect() })).filter(({ x, r }) => x.isConnected && r.width > 8 && r.height > 8 && r.width * r.height < SYS.W * SYS.H * 0.3 && !x.closest('.kl-fly,[data-toasts]') && (x.closest('main') || x.closest('[role=dialog]'))).sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height); if (!fits.length) return;
      const into = new Map<Element, number>(); fits.forEach(({ x }) => { const p = x.parentElement?.closest(WHOLE); if (p && p.tagName !== 'MAIN') into.set(p, (into.get(p) ?? 0) + 1); }); const [list, n] = [...into].sort((a, b) => b[1] - a[1])[0] ?? []; const e = list && n! > 2 && list.getBoundingClientRect().height < SYS.H * 0.95 ? list : fits[0].x; reveal(e); near.look(e, false, '', e === list ? null : e);
    };
    const m = new Mirror(from, page, saw);
    const go = () => {
      const s = useNear.getState(), e = s.e?.isConnected ? around(s.e) : null; if (!e) { if (s.e && !s.e.isConnected) near.look(); return; } const W = host.offsetWidth, H = host.offsetHeight; if (!W || !H) return;
      if (s.n !== n) { n = s.n; since = performance.now(); } const ms = performance.now() - since, spot = s.spot?.isConnected && e.contains(s.spot) && s.spot !== e ? s.spot.getBoundingClientRect() : undefined, a = e.matches('main') ? { z: Math.max(LEAST, W / 700), x: SYS.menu, y: SYS.top, tall: false } : shot(e.getBoundingClientRect(), W, H, spot, ms > GLIDE && ms < 3 * GLIDE, e.closest('main')?.getBoundingClientRect().left /* never half a word of the menu at the edge */), glides = a.tall && ms > GLIDE, t = `translate(${-a.x * a.z}px,${-a.y * a.z}px) scale(${a.z})`; if (t === last) return;
      page.style.transition = first ? 'none' : `transform ${pace.ms(glides ? 1500 : 700)}ms cubic-bezier(.4,0,.1,1)`; page.style.transform = last = t; first = false; lens({ x: a.x, y: a.y, w: W / a.z, h: H / a.z });
    };
    const un = useNear.subscribe(go), every = setInterval(go, 140); go();
    // his finger in it: the same thing on the real page
    const press = (ev: Event) => {
      const inner = ev.composedPath()[0] as Node, r = m.of(inner), e = r instanceof Element ? r : r?.parentElement; if (!e) return; ev.preventDefault(); near.look(e, true); canvas.finger(useCanvas.getState().stands.find((x) => x.where === 'big')?.name ?? 'whole', (e.closest<HTMLElement>('button,a,[role=button],[data-id]')?.innerText ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)); const field = e.closest<HTMLElement>('input,textarea,select,[contenteditable=true]'); if (field) { field.focus(); if (field.matches('input[type=checkbox],input[type=radio]')) field.click(); return; }
      const q = real.rect(e), at = { bubbles: true, cancelable: true, composed: true, clientX: q.left + q.width / 2, clientY: q.top + q.height / 2, pointerId: 1, isPrimary: true, button: 0 }; e.dispatchEvent(new PointerEvent('pointerdown', { ...at, buttons: 1 })); e.dispatchEvent(new MouseEvent('mousedown', { ...at, buttons: 1 })); e.dispatchEvent(new PointerEvent('pointerup', at)); e.dispatchEvent(new MouseEvent('mouseup', at)); e.dispatchEvent(new MouseEvent('click', at));
    };
    const down = (ev: Event) => { if ((ev.composedPath()[0] as Element).closest?.('input,textarea,select,[contenteditable=true]')) ev.preventDefault(); }; /* the real field gets the keys, not its twin */
    page.addEventListener('click', press); page.addEventListener('mousedown', down); return () => { un(); clearInterval(every); page.removeEventListener('click', press); page.removeEventListener('mousedown', down); m.end(); lens(null); };
  }, [runs]);
  return <div ref={box} className="nr-glass" data-on={on || undefined} aria-hidden />;
}
/** Which part of the desktop is close: a fine line around it says so (AppShell.tsx). */
function lens(r: { x: number; y: number; w: number; h: number } | null) { const e = document.querySelector<HTMLElement>('.nr-lens'); if (!e) return; e.toggleAttribute('data-on', !!r); if (r) Object.assign(e.style, { left: `${r.x * SYS.z}px`, top: `${r.y * SYS.z}px`, width: `${r.w * SYS.z}px`, height: `${r.h * SYS.z}px` }); }
