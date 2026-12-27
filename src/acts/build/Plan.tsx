/**
 * What it understood, and what comes out of it: his own words on top, under them the parts of his Kleegr, one after the other as they're named, on one line, because they hang together. While a page builds
 * itself above, the same parts stand small under the light: done, now, next. Nothing else is drawn, the building is on the real pages (up.ts).
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { Bot, Building2, CalendarDays, Check, ClipboardList, Columns3, HardHat, LayoutList, ReceiptText, Store, Truck, Users, Workflow, type LucideIcon, Eye, BarChart3 } from 'lucide-react';
import { create } from 'zustand';
import { calledOf } from '@/assistant/along';
import type { Part } from '@/assistant/plan';
import type { Act } from '@/director/types';

/** `shown`: so many of them were named. `said`: his own words. */
export const usePlanView = create<{ parts: Part[]; shown: number; said: string[]; name: string }>()(() => ({ parts: [], shown: 0, said: [], name: '' }));
const ICON: Record<Part['kind'], LucideIcon> = { pipeline: Columns3, object: LayoutList, automation: Workflow, calendar: CalendarDays, form: ClipboardList, agent: Bot, bill: ReceiptText, sees: Eye, report: BarChart3 };
/** His own page gets the picture of what's in it: a hard hat only for what gets built. */
const iconOf = (p: Part): LucideIcon => (p.kind !== 'object' ? ICON[p.kind] : /project|sites?\b|jobs?\b|permit/i.test(p.name) ? HardHat : /between|deliver|routes?|trucks?|trips?/i.test(p.name) ? Truck : /stores?\b|branch/i.test(p.name) ? Store : /building|office|homes|apartment|room|halls?\b|warehouse|properties/i.test(p.name) ? Building2 : /account|client|customer|people|sub|patient|student|famil|worker|staff|seller|driver|aide|agent|carrier/i.test(p.name) ? Users : LayoutList);
const WHAT: Record<Part['kind'], string> = { pipeline: 'where each one stands', object: 'a page only you have', automation: 'runs by itself', calendar: 'who goes where, and when', form: 'on the phone, no paper', agent: 'when nobody picks up', bill: 'nobody has to chase', sees: 'everybody his own work', report: 'one page for the boss' };
const unit = () => parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1, number = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0;
/** Where it stands, in units: by the layout, so also right while it's on its way or the whole glass is shown smaller. */
const topOf = (e: HTMLElement | null): number => { let y = 0; for (; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop; return y; };
/** On a phone only the one it's at has its name, in one line: how far it moves away from its circle, so it doesn't stand over the edge. */
const offOf = (w: string, x: number) => { const half = w.length * 8.6 + 28; return Math.round(Math.max(half, Math.min(1080 - half, x)) - x); };
/** Where there's room, in units: under the light on the big glass. On a tablet or a phone it stands right under the page, always at the same height, so it doesn't jump with every sentence. */
function placeOf(): { y: number; bare: boolean } {
  const k = unit(), foot = number('--fr-below-y'), H = innerHeight / k, low = document.getElementById('kl-light'), room = 150; if (!low) return { y: H - 90, bare: false };
  const tops = [...low.querySelectorAll<HTMLElement>('.l6-ball,.l6-line,.l6-ask,.l6-answers')].map(topOf), ends = [...low.querySelectorAll<HTMLElement>('.l6-ball,.l6-sign')].map((e) => topOf(e) + e.offsetHeight), first = Math.min(...tops), last = Math.max(...ends);
  if (H - last >= room) return { y: last + (H - last) / 2 - 40, bare: false }; const y = foot + 42, free = first > foot ? first - y : 999; return { y: free < 28 ? 0 : y, bare: free < 80 }; // a long sentence: its words come first, the names stay away
}

export const Own: NonNullable<Act['Own']> = ({ stop, done, view }) => {
  const { parts, shown, said, name } = usePlanView(), [{ y, bare }, set] = useState({ y: 0, bare: false }), box = useRef<HTMLDivElement>(null), big = view === 'own', n = parts.length;
  useLayoutEffect(() => { const f = () => { const n = placeOf(); set((o) => (Math.abs(n.y - o.y) > 6 || n.bare !== o.bare ? n : o)); }; f(); const a = requestAnimationFrame(() => requestAnimationFrame(f)), t = setInterval(f, 400); /* the light takes a moment to get to its place, and its questions change */ addEventListener('resize', f); return () => { cancelAnimationFrame(a); clearInterval(t); removeEventListener('resize', f); }; }, [stop, view]);
  if (!n) return null; const top = number('--fr-page-y'), high = number('--fr-page-h'), row = Math.min(168, (high - 330) / n), step = n > 1 ? (1080 - 2 * 150) / (n - 1) : 0, over = stop === 'whole';
  return <div ref={box} className="pn" aria-hidden>
    {big && <div className="pn-big" style={{ top, height: high }}>
      <p className="pn-name">{name || 'Your business'}</p>
      {said.length > 0 && <p className="pn-said">{said.map((w) => <span key={w}>{'\u201c'}{w}{'\u201d'}</span>)}</p>}
      <div className="pn-list" style={{ '--row': `${row}px` } as React.CSSProperties}><i className="pn-line" style={{ transform: `scaleY(${n > 1 ? Math.max(0, Math.min(shown, n) - 1) / (n - 1) : 0})`, height: row * (n - 1) }} />
        {parts.map((p, i) => { const Icon = iconOf(p); return <div key={p.id} className="pn-row" style={{ '--i': i } as React.CSSProperties} data-on={i < shown || undefined} data-his={p.because ? '' : undefined}><b><Icon /></b><span><strong>{calledOf(p)}</strong><em>{WHAT[p.kind]}</em></span></div>; })}</div>
    </div>}
    {!big && y > 0 && <div className="pn-small" data-many={n > 5 || innerHeight / unit() < 1880 || undefined} data-bare={bare || undefined} style={{ top: y, '--step': `${Math.min(190, step - 8)}px` } as React.CSSProperties}><i className="pn-way"><u style={{ transform: `scaleX(${over ? 1 : Math.max(0, parts.findIndex((p) => p.id === stop)) / Math.max(1, n - 1)})` }} /></i>
      {parts.map((p, i) => { const Icon = iconOf(p), is = p.id === stop ? 'now' : over || done.includes(p.id) ? 'done' : 'next'; return <span key={p.id} className="pn-part" data-is={is} style={{ left: 150 + i * step }}>{is === 'done' ? <Check /> : <Icon />}<em style={{ '--off': `${offOf(calledOf(p), 150 + i * step)}px` } as React.CSSProperties}>{calledOf(p)}</em></span>; })}</div>}
  </div>;
};
