/** The bell of Ask AI: a scheduled answer is ready, something waits for a yes, something is done. And what's new today, on the first page. */
import { useState } from 'react';
import { Bell, Check, Clock3, Hand } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { atHour, onDate, useOpen } from '../parts';
import { Drawer } from '../../office/kit';
import { freshNews, newsOf, newsSeen, runTalk, todayOf, type News } from './room';

const SIGN = { answer: Clock3, waits: Hand, done: Check } as const;
export function NewsBell({ onTalk }: { onTalk: (id: ID) => void }) {
  const s = useStore(), [on, setOn] = useState(false), [fresh, setFresh] = useState<ID[]>([]), n = freshNews(s).length, l = newsOf(s), open = useOpen();
  const show = () => { setFresh(freshNews(s).map((x) => x.id)); setOn(true); newsSeen(); }, go = (x: News) => { setOn(false); if (x.kind === 'answer') onTalk(runTalk(x)); else if (x.kind === 'waits') open({ path: `/ai/managed/${x.agent!.id}` }); else if (x.talk) onTalk(x.talk); };
  return <><button type="button" aria-label={n ? `Notifications, ${n} new` : 'Notifications'} title="Notifications" data-tour="ask.news" onClick={show} className="relative grid h-9 w-9 place-items-center rounded-full text-ink-strong hover:bg-surface-sunken"><Bell size={18} strokeWidth={1.8} />{n > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-10 font-semibold text-white">{n > 9 ? '9+' : n}</span>}</button>
    {on && <Drawer open width={420} tour="ask.newsList" onClose={() => setOn(false)} title="Notifications"><ul className="-mx-2 divide-y divide-line">{l.map((x) => { const I = SIGN[x.kind]; return <li key={x.id}><button type="button" data-id={x.id} onClick={() => go(x)} className="flex w-full items-start gap-3 rounded-md px-2 py-3 text-left hover:bg-surface-sunken"><span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full', x.kind === 'waits' ? 'bg-[#fef0c7] text-[#b54708]' : x.kind === 'done' ? 'bg-good-soft text-good' : 'bg-ai-soft text-[#6938ef]')}><I size={15} /></span><span className="min-w-0 flex-1"><b className={cx('block text-sm text-ink', fresh.includes(x.id) ? 'font-semibold' : 'font-medium')}>{x.title}</b><span className="line-clamp-2 text-13 text-ink-muted">{x.line}</span><span className="text-xs text-ink-gray">{onDate(x.at)}, {atHour(x.at)}</span></span>{fresh.includes(x.id) && <i className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" />}</button></li>; })}{!l.length && <li className="py-10 text-center text-sm text-ink-gray">Nothing new. Turn on something under Scheduled, and its answers land here.</li>}</ul></Drawer>}</>;
}
export function Today({ onAsk }: { onAsk: (q: string) => void }) {
  const s = useStore(), l = todayOf(s);
  return <section data-tour="ask.today" className="mt-8"><h3 className="text-sm font-semibold text-ink">New today</h3><ul className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">{l.map((x) => <li key={x.id}><button type="button" data-id={x.id} onClick={() => x.ask && onAsk(x.ask)} className="h-full w-full rounded-xl border border-line px-4 py-3 text-left hover:border-line-strong hover:shadow-card"><b className="block text-lg font-semibold tabular-nums text-ink">{x.n}</b><span className="text-13 leading-[18px] text-ink-muted">{x.line}</span></button></li>)}</ul></section>;
}
