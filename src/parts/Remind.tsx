/** Big, for a finger: one date out of a list of his own, and the text that comes out of it by itself, so many days before. */
import { useStore, type StoreState } from '@/store/useStore';
import type { ListField, OwnList } from '@/types';
import { hasSomebody, tellWords, whose } from '@/store/whose';
import { DAY, overRest, startOfDay } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { listFor, Sheet } from './Big';
import { reminds } from './fit';
import { icon } from './icons';
import { dayField } from './make';
import { alike } from './near';
import { source, titleOf } from './source';

const DAYS: [number, string][] = [[1, '1 day'], [3, '3 days'], [7, '1 week'], [30, '30 days']];
const COMING = /due|expire|run|end|back|renew|until|next|test|return|close|pay|deadline|good/i;
/** The list and its date: the one he names, else one that speaks up already, else the first that has a date that's still ahead. */
export function dateFor(s: StoreState, list?: unknown, field?: unknown): { list: OwnList; f: ListField } | undefined {
  const f = (l: OwnList) => l.fields.find((x) => x.type === 'date' && (field ? alike(x.name, String(field)) > 0.5 : x.id === l.tell?.fieldId)) ?? (dayField(l) as ListField | undefined), good = (l?: OwnList) => { const x = l && f(l); return x && x.type === 'date' ? { list: l!, f: x } : undefined; }, ahead = (l: OwnList) => { const x = f(l); return !!x && l.rows.some((r) => +new Date(String(r.values[x.id])) > Date.now()); };
  const named = list ? good(listFor(s, list)) : undefined; if (named) return named;
  const all = s.lists.filter((l) => good(l) && ahead(l)); return good(all.find((l) => l.tell) ?? all.find((l) => hasSomebody(s, l) && COMING.test(f(l)!.name)) ?? all.find((l) => hasSomebody(s, l)) ?? all[0] ?? s.lists.find((l) => good(l)));
}
/** "The inspector comes tomorrow" three days before it is "in 3 days". */
const when = (n: number) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === 7 ? 'in a week' : n === 14 ? 'in two weeks' : `in ${n} days`), WHEN = /\b(today|tomorrow|in (?:an?|one|two|three|four|\d+) (?:days?|weeks?|months?)|soon)\b/i;
const long = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export function DateCard({ list, field }: { list?: unknown; field?: unknown }) {
  const s = useStore(), hit = dateFor(s, list, field), src = hit && source(s, hit.list.id); if (!hit || !src) return <Sheet high={366}><p className="p-10 text-center text-base text-ink-muted">No list of yours has a date yet.</p></Sheet>;
  const { list: l, f } = hit, tell = l.tell?.fieldId === f.id ? l.tell : undefined, at = (r: OwnList['rows'][number]) => +new Date(String(r.values[f.id])), days = tell?.days ?? 0, now = Date.now(), soon = [...l.rows].filter((r) => at(r) > now).sort((a, b) => at(a) - at(b)), row = soon.find((r) => at(r) - Math.max(days, 30) * DAY > now && whose(s, l, r) && (!l.tell || tellWords(s, l, r))) ?? soon.find((r) => at(r) - days * DAY > now) ?? soon[0] ?? l.rows[0], rec = src.rows.find((r) => r.id === row?.id); if (!row || !rec) return null;
  const who = s.contacts.find((c) => c.id === whose(s, l, row)), to = tell?.to ?? (who ? 'customer' : 'office'), title = titleOf(s, src, rec), goes = overRest(startOfDay(at(row)) - days * DAY + 10 * 36e5), words = tellWords(s, l, row);
  // words of his own stay; ours go along with the days
  const pick = (n: number) => s.updateList(l.id, { tell: { fieldId: f.id, days: n, to, text: tell && tell.text !== reminds(l.one, f.name, tell.days, tell.to) ? tell.text.replace(WHEN, when(n)) : reminds(l.one, f.name, n, to) } }), Sign = icon(l.icon);
  const all = tell && !DAYS.some(([n]) => n === tell.days) ? [...DAYS.slice(0, 3), [tell.days, `${tell.days} days`] as [number, string]] : DAYS;
  return (
    <Sheet high={366}>
      <header className="flex h-[70px] items-center gap-3 border-b border-line px-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Sign size={21} strokeWidth={1.8} /></span><span className="min-w-0"><h2 className="truncate text-[20px] font-semibold leading-6 tracking-tight text-ink">{title}</h2>{who && fullName(who) !== title && <p className="truncate text-[15px] leading-5 text-ink-gray">{fullName(who)}</p>}</span></header>
      <div className="px-5 pt-3.5"><p className="truncate text-[15px] leading-5 text-ink-gray">{f.name}</p><p className="text-[25px] font-semibold leading-9 tracking-tight text-ink">{new Date(at(row)).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p></div>
      <div role="radiogroup" aria-label="How long before" className="mx-4 mt-3 grid h-[52px] grid-cols-4 rounded-xl bg-surface-behind p-1">{all.map(([n, label]) => <button key={n} type="button" role="radio" aria-checked={tell?.days === n} aria-label={`${label} before`} disabled={tell?.days !== n && at(row) - n * DAY < now} onClick={() => pick(n)} className={cx('rounded-lg text-base font-semibold transition-colors duration-300 disabled:opacity-30', tell?.days === n ? 'bg-brand text-white shadow-sm' : 'text-ink-strong')}>{label}</button>)}</div>
      <div className="px-4 pt-4">{tell ? <div key={`${tell.days}${tell.text}`} style={{ animation: 'own-in .5s ease-out both' }}><p className="pl-1 text-[15px] font-semibold leading-5 text-brand-link">{goes > now ? long(goes) : 'From the next one on'}</p><p className="mt-1.5 line-clamp-4 rounded-2xl rounded-tl-md bg-[#dcf0ff] px-4 py-3 text-[17px] leading-[23px] text-ink">{words}</p></div> : <p className="grid h-[104px] place-items-center rounded-2xl border-2 border-dashed border-line-strong text-[17px] font-medium text-ink-subtle">Nothing goes out yet</p>}</div>
    </Sheet>
  );
}
