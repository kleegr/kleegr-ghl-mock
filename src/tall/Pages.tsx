/** Way 3: three of the real pages stand over each other in the one frame, on the same store, so one thing moves all of them. A press on a name gives that page all the room, one more brings the three back. */
import { createElement, useEffect, useState, type ComponentType } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, Check, MessagesSquare, Star, Target, type LucideIcon } from 'lucide-react';
import { Calendars } from '@/modules/calendars/Calendars';
import { Conversations } from '@/modules/conversations/Conversations';
import { Opportunities } from '@/modules/opportunities/Opportunities';
import { Special } from '@/modules/special/Special';
import { hisWords } from '@/store/parts';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { useLive } from '@/people/live';
import { Line } from '@/modules/watch/tiles';
import type { Tile } from '@/modules/watch/director';
import { useHappened } from './Tall';

const PAGES: { at: string; name: string; Icon: LucideIcon; page: ComponentType }[] = [
  { at: '/special', name: '', Icon: Star, page: Special }, { at: '/conversations', name: 'Conversations', Icon: MessagesSquare, page: Conversations }, { at: '/opportunities', name: 'Opportunities', Icon: Target, page: Opportunities }, { at: '/calendars', name: 'Calendars', Icon: Calendar, page: Calendars },
];
/** What can happen on which page. */
const HERE: Record<string, Tile[]> = { '/conversations': ['talk'], '/opportunities': ['board'], '/calendars': ['calendar'], '/special': ['list'] };
/** Into sight, inside its own page only. */
function bring(e: HTMLElement) { for (let p = e.parentElement; p && !p.dataset.pane; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 4) { const k = p.getBoundingClientRect().height / p.offsetHeight || 1, a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); p.scrollTop += (a.top - b.top) / k - Math.max(8, (p.clientHeight - a.height / k) / 2 + 24); return; } }
/** The one it's about stands in all three pages at the same time, with a blue line around what's new. */
function useSame() {
  const who = useLive((s) => s.phone?.contactId), l = useHappened(), talk = useStore((s) => s.conversations.find((c) => c.contactId === who && !c.group)?.id), day = useStore((s) => s.appointments.find((a) => a.id === l.filter((x) => x.tile === 'calendar').pop()?.ref?.id)?.startTime);
  useEffect(() => { if (talk) useStore.getState().setFocus('conversation', talk); }, [talk, l.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (day) useStore.getState().setFocus('day', day); }, [day]);
  // the pages draw themselves anew now and then, so it looks again
  useEffect(() => {
    const seen = new Set<string>(), look = () => { const now = new Set<Element>(); for (const x of l) { const e = x.ref && document.querySelector<HTMLElement>(`.tl3 [data-pane="${Object.keys(HERE).find((k) => HERE[k].includes(x.tile))}"] [data-id="${x.ref.id}"]`); if (e) { now.add(e); if (!e.hasAttribute('data-lit')) e.setAttribute('data-lit', ''); if (!seen.has(x.ref!.id)) { seen.add(x.ref!.id); bring(e); } } } document.querySelectorAll('.tl3 [data-lit]').forEach((e) => { if (!now.has(e)) e.removeAttribute('data-lit'); }); }, t = setInterval(look, 400); return () => clearInterval(t);
  }, [l, day]);
  return l;
}
/** Which three, in which order and how high: window.kleegrThree = [['/conversations', 1], ...]. */
const three = (): [string, number][] => (window as { kleegrThree?: [string, number][] }).kleegrThree ?? [['/conversations', 1], ['/opportunities', 1], ['/calendars', 1]];
export function Pages() {
  const l2 = useSame(), [big, setBig] = useState<string>(), words = useStore((s) => hisWords(s)), own = useIndustry()?.special?.name, { pathname } = useLocation(), l = three().map(([at, h]) => ({ ...PAGES.find((p) => p.at === at)!, h }));
  return <div className="tl3" data-at={pathname} style={{ gridTemplateRows: l.map((x) => (!big ? `minmax(0,${x.h}fr)` : big === x.at ? 'minmax(0,1fr)' : '56px')).join(' ') }}>{l.map((x) => <section key={x.at} data-pane={x.at}><button type="button" aria-expanded={big === x.at} onClick={() => setBig((b) => (b === x.at ? undefined : x.at))}><x.Icon size={20} />{x.name ? (words as Record<string, string>)[x.name] ?? x.name : own ?? ''}<Did l={l2.filter((y) => HERE[x.at].includes(y.tile))} /></button><div>{createElement(x.page)}</div></section>)}</div>;
}
const Did = ({ l }: { l: ReturnType<typeof useHappened> }) => (l.length ? <em key={l.length} className="watch-new"><Check size={24} strokeWidth={3} /><span><Line tile={l[0].tile} mine={l} /></span></em> : null);
