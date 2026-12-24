/** Way 3: three of the real pages stand over each other in the one frame, on the same store, so one thing moves all of them. */
import { createElement, type ComponentType } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, MessagesSquare, Star, Target, type LucideIcon } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Calendars } from '@/modules/calendars/Calendars';
import { Conversations } from '@/modules/conversations/Conversations';
import { Opportunities } from '@/modules/opportunities/Opportunities';
import { Special } from '@/modules/special/Special';
import { hisWords } from '@/store/parts';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';

const PAGES: { at: string; name: string; Icon: LucideIcon; page: ComponentType }[] = [
  { at: '/special', name: '', Icon: Star, page: Special }, { at: '/conversations', name: 'Conversations', Icon: MessagesSquare, page: Conversations }, { at: '/opportunities', name: 'Opportunities', Icon: Target, page: Opportunities }, { at: '/calendars', name: 'Calendars', Icon: Calendar, page: Calendars },
];
/** Which three, in which order and how high: window.kleegrThree = [['/conversations', 1], ...]. */
const three = (): [string, number][] => (window as { kleegrThree?: [string, number][] }).kleegrThree ?? [['/conversations', 1], ['/opportunities', 1], ['/calendars', 1]];
export function Pages() {
  const go = useGo(), words = useStore((s) => hisWords(s)), own = useIndustry()?.special?.name, { pathname } = useLocation(), l = three().map(([at, h]) => ({ ...PAGES.find((p) => p.at === at)!, h }));
  return <div className="tl3" data-at={pathname} style={{ gridTemplateRows: l.map((x) => `minmax(0,${x.h}fr)`).join(' ') }}>{l.map((x) => <section key={x.at} data-pane={x.at}><button type="button" onClick={() => go(x.at)}><x.Icon size={20} />{x.name ? (words as Record<string, string>)[x.name] ?? x.name : own ?? ''}</button><div>{createElement(x.page)}</div></section>)}</div>;
}
