/**
 * Cards that go from one column to another, one or a hundred, whoever moved them: a command, a button, an automation. "Move all of them" has to
 * be seen: they rise, one after the other, fly over and pile up, and the number at the new place counts along. More than a dozen or so at once
 * nobody can follow and a weak screen can't draw, so the rest is simply there when the last one lands. His own finger already carried the card:
 * then nothing flies (`mine`).
 */
import { Component, createRef, type MutableRefObject, type ReactNode } from 'react';
import { pace } from './pace';

interface Spot { x: number; y: number; w: number; h: number }
interface Was { cards: Map<string, Spot>; columns: Map<string, Spot>; counts: Map<string, number>; /** The money over each column, as far as it was written there. */ sums: Map<string, number>; moved: string[] }
/** What comes together at one place: so many landed, so many come, so many stood there, so many of them fly. */
interface Pile { n: number; of: number; first: number; fly: number; /** The money over it: from, to. */ from?: number; to?: number }
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`, dollars = (t: ChildNode) => Number((t.nodeValue ?? '').replace(/[^0-9]/g, ''));
interface Props { className?: string; tour?: string; /** card and the column it stands in */ at: { id: string; in: string }[]; card: string; column: string; mine?: MutableRefObject<boolean>; /** The board turns to the column they go to: on the tall screen only one or two of them stand in sight. */ follow?: boolean; children: ReactNode }

const EASE = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export class Travel extends Component<Props> {
  private box = createRef<HTMLDivElement>(); private air = createRef<HTMLDivElement>();
  /** In the box's own points, whatever size the page is shown at. */
  private spots(sel: string): Map<string, Spot> {
    const b = this.box.current!, o = b.getBoundingClientRect(), k = o.width / b.offsetWidth || 1, m = new Map<string, Spot>();
    b.querySelectorAll<HTMLElement>(sel).forEach((e) => { const id = e.dataset.id; if (!id || e.closest('.kl-fly')) return; const r = e.getBoundingClientRect(); if (r.width > 1) m.set(id, { x: (r.left - o.left) / k + b.scrollLeft, y: (r.top - o.top) / k + b.scrollTop, w: r.width / k, h: r.height / k }); }); return m;
  }
  getSnapshotBeforeUpdate(was: Props): Was | null {
    if (was.at === this.props.at || !this.box.current?.animate) return null; const old = new Map(was.at.map((x) => [x.id, x.in])), moved = this.props.at.filter((x) => old.has(x.id) && old.get(x.id) !== x.in).map((x) => x.id);
    if (this.props.mine?.current) { this.props.mine.current = false; return null; } if (!moved.length) return null;
    const counts = new Map<string, number>(), sums = new Map<string, number>(); was.at.forEach((x) => counts.set(x.in, (counts.get(x.in) ?? 0) + 1)); try { counts.forEach((_, c) => { const t = this.sum(c); if (t) sums.set(c, dollars(t)); }); return { cards: this.spots(this.props.card), columns: this.spots(this.props.column), counts, sums, moved }; } catch { return null; } // a show, never a reason for the board to break
  }
  componentDidUpdate(was: Props, _: unknown, s?: Was | null): void { if (s) try { this.fly(s, new Map(was.at.map((x) => [x.id, x.in]))); } catch { this.air.current?.replaceChildren(); } }
  private toward = -1; private since = 0;
  private turn(b: HTMLElement, pile: Map<string, Pile>, columns: Map<string, Spot>): void {
    const goal = [...pile].sort((x, y) => y[1].of - x[1].of)[0]?.[0], c = goal ? columns.get(goal) : undefined, most = b.scrollWidth - b.clientWidth; if (!this.props.follow || !c || most < 5 || (c.x >= b.scrollLeft - 4 && c.x + c.w <= b.scrollLeft + b.clientWidth + 4)) return;
    const left = Math.max(0, Math.min(most, Math.round(c.x + c.w / 2 - b.clientWidth / 2))), t = performance.now(); if (left === this.toward && t - this.since < 900) return; this.toward = left; this.since = t; b.scrollTo({ left, behavior: 'smooth' });
  }
  private fly(was: Was, old: Map<string, string>): void {
    const b = this.box.current, air = this.air.current; if (!b || !air) return; const cards = this.spots(this.props.card), columns = this.spots(this.props.column), to = new Map(this.props.at.map((x) => [x.id, x.in])), el = (id: string) => [...b.querySelectorAll<HTMLElement>(this.props.card)].find((e) => e.dataset.id === id && !e.closest('.kl-fly'));
    const go = [...was.moved].sort((x, y) => Number(was.cards.has(y)) - Number(was.cards.has(x))).slice(0, pace.most), gap = Math.min(60, 700 / go.length), pile = new Map<string, Pile>(); let last = 0;
    // what lies in the pile under a column is only an edge: it flies as a whole card, and lands on the pile
    const whole = [...cards.values(), ...was.cards.values()].find((x) => x.h > 20), foot = new Map<string, number>(); cards.forEach((x, id) => { const c = to.get(id); if (c) foot.set(c, Math.max(foot.get(c) ?? 0, x.y + x.h)); });
    was.moved.forEach((id) => { const c = to.get(id)!, p = pile.get(c) ?? { n: 0, of: 0, first: was.counts.get(c) ?? 0, fly: 0 }; p.of++; pile.set(c, p); }); this.turn(b, pile, columns);
    go.forEach((id, i) => {
      if (air.childElementCount >= pace.most) return; // enough in the air already: this one is simply there
      const e = el(id); if (!e) return; const c = columns.get(to.get(id)!), from0 = was.columns.get(old.get(id)!), stands = cards.get(id), card = stands && stands.h > 20 ? stands : undefined, old1 = was.cards.get(id), size = card ?? (old1 && old1.h > 20 ? old1 : (stands ?? old1) && whole ? { ...(stands ?? old1)!, w: whole.w, h: whole.h } : undefined); if (!c || !size) return;
      // where it lands: its own place, or, further down than one can see, the lower edge of its column
      const end: Spot = card && card.y < b.scrollTop + b.clientHeight - 20 ? card : { ...size, x: c.x + (c.w - size.w) / 2, y: foot.has(to.get(id)!) ? Math.min(foot.get(to.get(id)!)!, b.scrollTop + b.clientHeight) - size.h : Math.min(c.y + c.h, b.scrollTop + b.clientHeight) - size.h * 0.7 }, gone = end !== card;
      const start = was.cards.get(id) ?? (from0 ? { ...size, x: from0.x + (from0.w - size.w) / 2, y: from0.y + 30 } : end), dx = start.x - end.x, dy = start.y - end.y, far = Math.hypot(dx, dy); if (far < 3) return;
      const f = e.cloneNode(true) as HTMLElement; f.removeAttribute('data-id'); f.setAttribute('aria-hidden', 'true'); f.className = `${e.className} bg-surface`; Object.assign(f.style, { left: `${end.x}px`, top: `${end.y}px`, width: `${end.w}px`, height: `${end.h}px`, display: 'block', overflow: 'hidden' }); air.append(f);
      pile.get(to.get(id)!)!.fly++; const ms = pace.ms(was.moved.length === 1 && !air.childElementCount ? 1100 /* one alone: slowly, so one can go along */ : Math.min(900, 480 + far * 0.45)), wait = i * gap, up = Math.min(70, far * 0.16) * (dx === 0 ? 0 : 1), frames = Array.from({ length: 13 }, (_, n) => { const t = n / 12, p = 1 - EASE(t), h = Math.sin(Math.PI * t); return { transform: `translate(${dx * p}px,${dy * p - up * h}px) rotate(${(dx > 0 ? -1.6 : 1.6) * h}deg) scale(${1 + 0.05 * h})`, opacity: gone && t > 0.85 ? 0 : 1 }; });
      if (card) e.animate([{ opacity: 0 }, { opacity: 0 }], { duration: wait + ms }); const a = f.animate(frames, { duration: ms, delay: wait, fill: 'both' }), land = () => { f.remove(); this.count(to.get(id)!, pile); }; a.finished.then(land, land); last = Math.max(last, wait + ms);
    });
    // the ones that don't fly are there with the last one
    was.moved.filter((id) => !go.includes(id) && cards.has(id)).forEach((id) => el(id)?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: last }));
    // the ones that stay close up behind them
    let n = 0; cards.forEach((c, id) => { const o = was.cards.get(id); if (was.moved.includes(id) || !o || n > 24 || Math.hypot(o.x - c.x, o.y - c.y) < 3) return; n++; el(id)?.animate([{ transform: `translate(${o.x - c.x}px,${o.y - c.y}px)` }, { transform: 'none' }], { duration: pace.ms(460), delay: Math.min(260, last / 3), easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'backwards' }); });
    pile.forEach((p, c) => { if (p.of < 2) return; const t = this.number(c), m = this.sum(c); if (t) t.nodeValue = String(p.first); if (m) { p.to = dollars(m); p.from = was.sums.get(c) ?? 0; m.nodeValue = money(p.from); } }); setTimeout(() => pile.forEach((p, c) => { if (p.of > 1) this.ends(c, p); }), last + 400);
  }
  /** The number over a column: the first thing written in its second line. */
  private number(c: string): ChildNode | null { const h = [...(this.box.current?.querySelectorAll<HTMLElement>(this.props.column) ?? [])].find((e) => e.dataset.id === c)?.querySelector('header p + p, header b')?.firstChild; return h && h.nodeType === 3 && /^\d+$/.test(h.nodeValue ?? '') ? h : null; }
  /** The money over a column, when it's a whole sum in dollars. */
  private sum(c: string): ChildNode | null { const h = [...(this.box.current?.querySelectorAll<HTMLElement>(this.props.column) ?? [])].find((e) => e.dataset.id === c)?.querySelector('header [data-sum]')?.firstChild; return h && h.nodeType === 3 && /^\$[0-9,]+$/.test(h.nodeValue ?? '') ? h : null; }
  /** What really stands there. */
  private ends(c: string, p: Pile): void { const t = this.number(c), m = this.sum(c); if (t) t.nodeValue = String(this.props.at.filter((x) => x.in === c).length); if (m && p.to !== undefined) m.nodeValue = money(p.to); }
  /** Some of them don't fly, so every one that lands counts for its share, and the last one brings what really stands there: she says that number too. */
  private count(c: string, pile: Map<string, Pile>): void { const p = pile.get(c), t = this.number(c); if (!p || !t || p.of < 2) return; p.n++; if (p.n >= p.fly) { this.ends(c, p); return; } t.nodeValue = String(Math.round(p.first + (p.of * p.n) / p.fly)); const m = this.sum(c); if (m && p.to !== undefined && p.from !== undefined) m.nodeValue = money(p.from + ((p.to - p.from) * p.n) / p.fly); }
  render(): ReactNode { return <div ref={this.box} data-tour={this.props.tour} className={`relative ${this.props.className ?? ''}`}>{this.props.children}<div ref={this.air} className="kl-fly" aria-hidden /></div>; }
}
