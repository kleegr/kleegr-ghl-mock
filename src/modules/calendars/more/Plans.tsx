/** Calendars > My availability: more than one plan of hours. A calendar that stands in one goes by it, the rest by the hours of the business. */
import { useState } from 'react';
import { CopyPlus, Plus, Trash2 } from 'lucide-react';
import type { ID } from '@/types';
import type { Hours } from '@/types';
import { useStore } from '@/store/useStore';
import { addPlan, dropPlan, planFor, planHours } from '@/store/plans';
import { Button } from '@/components/ui/primitives';
import { Dots, Drawer, Field, INPUT, Pill, say } from '../../office/kit';
import { cx } from '@/utils';
import { Availability } from '../components/Rules';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, mins = (w: string) => { const [h, m] = w.split(':').map(Number); return h * 60 + m; };

export function Schedules() {
  const s = useStore(), [at, setAt] = useState<ID | null>(null), [name, setName] = useState<string | null>(null), p = s.plans.find((x) => x.id === at), usual = s.calendars.filter((c) => !s.plans.some((x) => x.calendarIds.includes(c.id))).length;
  const chip = (id: ID | null, label: string, n: number) => <button key={id ?? 'usual'} type="button" data-id={id ?? undefined} aria-pressed={at === id} onClick={() => setAt(id)} className={cx('flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium', at === id ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong bg-surface text-ink-strong')}>{label}<span className="text-13 font-normal text-ink-gray">{n === 1 ? '1 calendar' : `${n} calendars`}</span></button>;
  return (
    <div data-tour="calendars.plans">
      <div className="mt-5 flex flex-wrap items-center gap-2">{chip(null, 'Work Hours', usual)}{s.plans.map((x) => chip(x.id, x.name, x.calendarIds.length))}<Button variant="secondary" data-tour="plans.new" onClick={() => setName('')}><Plus size={15} />Create schedule</Button></div>
      {!p ? <Availability /> : (
        <section className="mt-5 rounded-lg border border-line p-4"><div className="flex flex-wrap items-center gap-3"><h2 className="flex-1 text-base font-semibold text-ink">{p.name}</h2><Pill tone={p.calendarIds.length ? 'green' : 'gray'}>{p.calendarIds.length ? 'In use' : 'Not in use'}</Pill><Button variant="secondary" size="sm" onClick={() => { const c = addPlan(`${p.name}, copy`, p.hours); setAt(c.id); say('Copied'); }}><CopyPlus size={14} />Duplicate schedule</Button><Dots label={`More for ${p.name}`} items={[{ label: 'Rename', run: () => setName(p.name) }, { label: 'Delete schedule', bad: true, run: () => { dropPlan(p.id); setAt(null); say('Deleted', p.calendarIds.length ? 'Its calendars go by the hours of the business again.' : undefined); } }]} /></div>
          <div className="mt-4 grid gap-6 lg:grid-cols-2"><div><p className="text-sm font-semibold text-ink-strong">Hours</p><div className="mt-2 divide-y divide-line">{DAYS.map((d, i) => { const h = p.hours[i], put = (v: [number, number] | null) => planHours(p.id, p.hours.map((x, k) => (k === i ? v : x)) as Hours), shut = i === 6; return <div key={d} className="flex min-h-[52px] items-center gap-3 py-1.5 text-sm"><label className="flex w-28 items-center gap-2 font-medium text-ink"><input type="checkbox" className="tick" disabled={shut} checked={!!h && !shut} onChange={() => put(h ? null : i === 5 ? [540, 720] : [540, 1020])} />{d}</label>{h && !shut ? <><input type="time" step={1800} aria-label={`${d}, from`} value={hhmm(h[0])} onChange={(e) => { const m = mins(e.target.value); if (m < h[1]) put([m, h[1]]); }} className={cx(INPUT, '!w-32')} /><span className="text-ink-gray">to</span><input type="time" step={1800} aria-label={`${d}, until`} value={hhmm(h[1])} onChange={(e) => { const m = Math.min(mins(e.target.value), i === 5 ? 780 : 1439); if (m > h[0]) put([h[0], m]); }} className={cx(INPUT, '!w-32')} /></> : <span className="text-ink-gray">Closed</span>}</div>; })}</div></div>
            <div><p className="text-sm font-semibold text-ink-strong">Active on</p><p className="mt-0.5 text-13 text-ink-gray">These calendars offer times out of this schedule only.</p><div className="mt-2 space-y-1">{s.calendars.map((c) => { const other = s.plans.find((x) => x.id !== p.id && x.calendarIds.includes(c.id)), on = p.calendarIds.includes(c.id); return <label key={c.id} className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" checked={on} onChange={() => planFor(p.id, on ? p.calendarIds.filter((x) => x !== c.id) : [...p.calendarIds, c.id])} /><i className="h-2.5 w-2.5 rounded-sm" style={{ background: c.color }} /><span className="flex-1">{c.name}</span>{other && <span className="text-13 text-ink-gray">now in {other.name}</span>}</label>; })}</div>
              {!!p.calendarIds.length && <Button variant="secondary" size="sm" className="mt-3" onClick={() => { planFor(p.id, []); say('Back to the usual hours'); }}><Trash2 size={14} />Off all calendars</Button>}</div></div>
        </section>)}
      {name !== null && <Drawer open width={420} onClose={() => setName(null)} title={p && name === p.name ? 'Rename' : 'Create schedule'} foot={<Button disabled={!name.trim()} onClick={() => { const n = name.trim(); if (p && at) { s.changeIn('plans', p.id, { name: n }); } else setAt(addPlan(n).id); setName(null); say('Saved'); }}>Save</Button>}><Field label="Name"><input autoFocus className={INPUT} value={name} onChange={(e) => setName(e.target.value)} placeholder="Winter hours" /></Field></Drawer>}
    </div>
  );
}
