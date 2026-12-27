/** Several of one kind under each other, in the order he wants: what "all of them" looks like. One sees every line change, and how many it is by now. */
import { useLayoutEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { Args, Ctx } from '@/assistant/types';
import { useCanvas, canvas } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { listed } from './commands';
import { kindOf } from './of';
import { thing } from './things';
import type { Row, Thing } from './types';
import { called } from './which';

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`, day = (v?: string) => (v ? new Date(v).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : ''), hour = (v: string) => new Date(v).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), SEEN = 8;
type Tone = 'good' | 'bad' | 'off' | '';
/** What stands on a line besides its name: a small word under it, and at the right what it's about. */
function says(t: Thing, r: Row, c: Ctx): { name?: string; sub: string; right: string; tone: Tone } {
  const s = c.store(), who = s.contacts.find((p) => p.id === t.who?.(r, c)), user = s.users.find((u) => u.id === t.worker?.(r, c))?.name.split(' ')[0] ?? '', name = who ? fullName(who) : '';
  if (t.key === 'person') { const o = t.owes?.(r, c) ?? 0, tag = r.tags[r.tags.length - 1]; return { sub: [r.town, r.source].filter(Boolean).join(', '), right: o ? `owes ${usd(o)}` : tag ?? '', tone: o ? 'bad' : '' }; }
  if (t.key === 'task') { const done = r.status === 'completed', late = !done && +new Date(r.dueDate) < Date.now() - 6e4; return { sub: `${user}${user ? ', ' : ''}${r.priority === 'urgent' ? 'urgent' : r.priority === 'high' ? 'important' : 'to do'}`, right: done ? 'Done' : day(r.dueDate), tone: done ? 'good' : late || r.priority === 'urgent' ? 'bad' : '' }; }
  if (t.key === 'bill') { const late = r.status !== 'paid' && r.status !== 'draft' && +new Date(r.dueAt) < Date.now(); return { name: name || r.number, sub: `${r.number}${r.name ? `, ${r.name}` : ''}`, right: `${usd(r.total)}, ${r.status === 'paid' ? 'paid' : r.status === 'draft' ? 'draft' : late ? 'late' : 'sent'}`, tone: r.status === 'paid' ? 'good' : late ? 'bad' : r.status === 'draft' ? 'off' : '' }; }
  if (t.key === 'estimate') return { name: name || r.number, sub: `${r.number}, ${r.name}`, right: `${usd(r.total)}, ${({ draft: 'draft', sent: 'waits', accepted: 'yes', declined: 'no', invoiced: 'yes' } as Record<string, string>)[r.status]}`, tone: r.status === 'accepted' || r.status === 'invoiced' ? 'good' : r.status === 'declined' ? 'bad' : r.status === 'draft' ? 'off' : '' };
  if (t.key === 'paper') return { name, sub: r.title, right: r.status === 'completed' ? 'Signed' : r.status === 'waiting' ? 'Waits' : r.status === 'archived' ? 'Put away' : 'Draft', tone: r.status === 'completed' ? 'good' : 'off' };
  if (t.key === 'meeting') { const off = r.status === 'cancelled'; return { name: name || r.title, sub: r.title, right: off ? 'Cancelled' : `${day(r.startTime)}, ${hour(r.startTime)}`, tone: off ? 'bad' : '' }; }
  if (t.key === 'visit') { const off = r.status === 'cancelled'; return { name: name || r.title, sub: `${r.title}${user ? `, ${user}` : ''}`, right: off ? 'Cancelled' : `${day(r.start)}, ${hour(r.start)}`, tone: off ? 'bad' : '' }; }
  if (t.key === 'ticket') { const done = r.stage === 'resolved' || r.stage === 'archived'; return { name: r.title, sub: [name, user].filter(Boolean).join(', '), right: done ? 'Solved' : r.priority === 'urgent' ? 'Urgent' : r.stage === 'hold' ? 'Waits' : 'Open', tone: done ? 'good' : r.priority === 'urgent' ? 'bad' : '' }; }
  if (t.key === 'price') return { sub: [r.category, r.minutes ? `${r.minutes} minutes` : ''].filter(Boolean).join(', '), right: usd(r.price), tone: '' };
  if (t.key === 'talk') return { sub: r.unread ? 'waits for an answer' : 'answered', right: r.archived ? 'Put away' : user, tone: '' };
  if (t.key === 'review') return { name: r.author, sub: r.text, right: `${r.rating} stars${r.replied ? ', answered' : ''}`, tone: r.rating < 4 ? 'bad' : r.replied ? 'good' : '' };
  if (t.key === 'card') return { sub: s.pipelines.flatMap((p) => p.stages).find((x) => x.id === r.stageId)?.name ?? '', right: r.monetaryValue ? usd(r.monetaryValue) : '', tone: r.status === 'won' ? 'good' : r.status === 'lost' ? 'off' : '' };
  const on = 'on' in r ? r.on : 'status' in r ? r.status === 'published' : undefined; return { sub: name, right: on === undefined ? (t.amount?.(r, c) ? usd(t.amount(r, c)) : '') : on ? 'On' : 'Off', tone: on ? 'good' : 'off' };
}
const OPENS: Record<string, [piece: string, by: string]> = { person: ['contact.card', 'who'], card: ['deal.card', 'who'], talk: ['talk', 'who'], ticket: ['ticket', 'which'], estimate: ['estimate.card', 'who'], paper: ['paper.sign', 'who'] };

export function These({ a }: { a: Args }) {
  const s = useStore(), c = { store: useStore.getState } as Ctx, box = useRef<HTMLDivElement>(null), was = useRef<Record<string, number>>({});
  const t = thing(String(a.kind ?? '') || kindOf(a.what) || '') ?? thing('person')!, every = [...t.rows(c), ...(t.more?.(c) ?? [])], ids = Array.isArray(a.many) ? (a.many as string[]) : undefined;
  let rows: Row[] = [], by: ReturnType<typeof listed>['by']; if (ids) rows = ids.map((id) => every.find((r) => r.id === id)).filter(Boolean); else try { const l = listed(a, c); rows = l.rows; by = l.by; } catch { rows = t.rows(c); }
  // how each line stood when it came: what's different since then is done
  const look = (r: Row) => { const x = says(t, r, c); return `${x.name ?? t.title(r, c)}|${x.sub}|${x.right}`; }, [first] = useState(() => Object.fromEntries(rows.map((r) => [r.id, look(r)]))), changed = ids ? rows.filter((r) => first[r.id] !== undefined && first[r.id] !== look(r)).length : 0, gone = ids ? ids.length - rows.length : 0, n = ids ? ids.length : rows.length;
  // the lines that work is done on right now stay in sight, at most as many as fit
  const from = ids && rows.length > SEEN ? Math.min(Math.max(0, rows.reduce((m, r, i) => (first[r.id] !== look(r) ? i : m), 0) - SEEN + 2), rows.length - SEEN) : 0, seen = rows.slice(from, from + SEEN);
  // another order: every line goes to its new place
  useLayoutEffect(() => { const e = box.current; if (!e) return; const now: Record<string, number> = {}; e.querySelectorAll<HTMLElement>('[data-id]').forEach((x) => { const y = x.offsetTop, id = x.dataset.id!, old = was.current[id]; now[id] = y; if (old !== undefined && old !== y && !ids) x.animate([{ transform: `translateY(${old - y}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.25,1)' }); }); was.current = now; }, [seen.map((r) => r.id).join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const title = called(t, 2, c), open = (r: Row) => { const o = OPENS[t.key]; if (o && useCanvas.getState().on) void canvas.show(o[0], { [o[1]]: o[1] === 'who' && t.key !== 'card' ? t.who?.(r, c) ?? r.id : r.id }).catch(() => undefined); };
  void s; return (
    <div className="bg-surface px-5 pb-4 pt-4 text-ink">
      <p className="flex items-baseline gap-3 border-b border-line pb-3"><b className="text-[40px] font-semibold leading-[44px] tabular-nums">{ids ? n - gone : n}</b><span className="min-w-0 flex-1 truncate text-xl font-medium">{title}</span>
        {changed + gone > 0 && <span className="flex shrink-0 items-center gap-1.5 text-lg font-semibold tabular-nums text-good"><Check size={22} strokeWidth={2.6} />{gone ? `${gone} gone` : changed}</span>}{!ids && by && <span className="shrink-0 text-base text-ink-muted">by {by.by}</span>}</p>
      <div ref={box} data-tour="tools.these" className="relative">{seen.map((r) => { const x = says(t, r, c), done = ids && first[r.id] !== undefined && first[r.id] !== look(r), right = by?.shows(r) || x.right; return (
        <button key={r.id} type="button" data-id={r.id} onClick={() => open(r)} className="flex min-h-[64px] w-full items-center gap-3 border-b border-line py-2 text-left last:border-0">
          <span className="min-w-0 flex-1"><b className={cx('block truncate text-lg font-semibold leading-6', done && x.tone === 'good' && t.key === 'task' && 'text-ink-gray line-through')}>{x.name ?? t.title(r, c)}</b>{x.sub && <span className="block truncate text-base leading-5 text-ink-muted">{x.sub}</span>}</span>
          {right && <span className={cx('max-w-[46%] shrink-0 truncate text-base font-medium tabular-nums', x.tone === 'good' ? 'text-good' : x.tone === 'bad' ? 'text-bad' : x.tone === 'off' ? 'text-ink-gray' : 'text-ink')}>{right}</span>}{done && <Check size={22} strokeWidth={2.6} className="shrink-0 text-good" />}
        </button>); })}</div>
      {rows.length > SEEN && <p className="pt-3 text-base text-ink-muted">and {rows.length - SEEN} more</p>}{!rows.length && <p className="py-8 text-center text-lg text-ink-muted">{ids ? 'All gone. "Take that back" brings them back.' : `No ${title} here.`}</p>}
    </div>
  );
}
