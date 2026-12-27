/** The ones he means, one under the other: how many, and what stands beside each. What the AI does with them, one sees happen here: they change, get ticked off, or go. */
import { useState } from 'react';
import { Check } from 'lucide-react';
import { areaOf, meantBy, whole } from '@/assistant/areas';
import { tiny } from '@/assistant/rows';
import type { Piece } from '@/canvas/types';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Sheet } from '../office/Big';

const FIT = 5;
function These({ name, which, verb }: { name: string; which: string; verb?: unknown }) {
  const s = useStore(), a = areaOf(name), [first] = useState(() => { const st = useStore.getState(), k = areaOf(name)?.kind(st, whole(verb)), l = meantBy(name, which, st, verb); return { had: new Set(k?.pool.map((x) => x.id)), rows: (l.length ? l : which && !/\b(all|every\w*)\b/i.test(which) ? [] : k?.shown ?? []).map((x) => ({ id: x.id, name: k!.name(x), fact: areaOf(name)!.fact(x, st) })) }; }), [open, setOpen] = useState<ID | null>(null); if (!a) return null;
  const k = a.kind(s), at = new Map(k.pool.map((x) => [x.id, x])), fresh = k.pool.filter((x) => !first.had.has(x.id)).map((x) => ({ id: x.id, name: k.name(x), fact: '' })), rows = [...fresh, ...first.rows], here = rows.filter((x) => at.has(x.id)), ticked = a.done ? here.filter((x) => a.done!(at.get(x.id)!, s)).length : 0, gone = rows.length - here.length;
  // those that go stay a moment as an empty line, so that one sees which ones
  const l = rows.slice(0, FIT), more = rows.length - l.length;
  return (
    <Sheet><p className="flex items-baseline gap-2.5 text-lg text-ink-muted"><b className="text-[40px] font-semibold leading-[48px] tracking-tight text-ink tabular-nums">{here.length}</b>{here.length === 1 ? k.one : k.many}{ticked > 0 && ticked < here.length ? <span className="ml-auto text-good">{ticked} done</span> : ticked > 0 ? <span className="ml-auto flex items-center gap-1.5 font-semibold text-good"><Check size={20} strokeWidth={3} />{here.length === 1 ? 'Done' : 'All done'}</span> : gone > 0 && here.length > 0 ? <span className="ml-auto">{gone} gone</span> : null}</p>
      <div className="mt-1.5">{l.map((x) => { const now = at.get(x.id), over = !!now && !!a.done?.(now, s), fact = now ? a.fact(now, s) : x.fact, turned = !!now && !!x.fact && fact !== x.fact; return (
        <button key={x.id} type="button" data-id={x.id} aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)} className={cx('grid w-full border-b border-line text-left transition-[grid-template-rows,opacity] duration-500 last:border-0', now ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0', !x.fact && 'cv-line')}><span className="flex min-h-0 items-center gap-3 overflow-hidden"><span className="min-w-0 flex-1 py-2.5"><span className={cx('block text-lg leading-6', open !== x.id && (l.length < 5 ? 'line-clamp-2' : 'truncate'), over && !a.keep ? 'text-ink-gray line-through' : 'font-medium text-ink')}>{open === x.id ? (now ? k.name(now) : x.name) : tiny(now ? k.name(now) : x.name, l.length < 5 ? 90 : 60)}</span><span className={cx('block text-base leading-5 transition-colors duration-700', open !== x.id && (l.length < 5 ? 'line-clamp-2' : 'truncate'), turned ? 'font-medium text-[#6d28d9]' : 'text-ink-muted')}>{fact.charAt(0).toUpperCase() + fact.slice(1)}</span></span>{over && <Check size={22} strokeWidth={3} className="shrink-0 text-[#12b76a]" />}</span></button>
      ); })}</div>
      {more > 0 && <p className="pt-3 text-lg text-ink-muted">{here.length ? `and ${more} more` : ''}</p>}{!rows.length && <p className="py-8 text-center text-lg text-ink-muted">Nothing here yet.</p>}</Sheet>
  );
}
export const pieces: Piece[] = [
  { name: 'these', label: 'Your list', shows: 'the ones he means, one under the other, and what happens to them: tasks, tickets, reviews, posts, pages, forms, files', needs: { area: 'task, project, ticket, review, post, mailing, ad, blog, qr, form, page, course, group, event, report, file, calendar', 'which?': 'which ones, in his words' }, at: (a) => areaOf(String(a.area ?? 'task'))?.screen ?? '/productivity', wide: 385,
    draw: (a) => <These key={`${a.area}/${a.verb}/${a.which ?? a.what ?? a.who ?? ''}`} name={String(a.area ?? 'task')} which={String(a.which ?? a.what ?? a.who ?? '')} verb={a.verb} />, try: 'press one, and all of it stands there' },
];
