/** Automations > Global Workflow Settings, like the real page: who hears about a mistake, the days automations rest, and building with AI. */
import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Copy, Mail, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { REST, REST_DAYS, restsOf, type Rest } from '@/data/rests';
import { Popover } from '@/modules/dashboard/Popover';
import { usePref } from '@/modules/settings/usePref';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { newId } from '@/store/base';
import { cx } from '@/utils';
import { OnOff } from '@/modules/ai/parts';
import { QuietHours, SenderForAll } from './ForAll';

const card = 'rounded-lg border border-line bg-surface shadow-card';
const DAY = 864e5, wrong = (r: Rest, all: Rest[]) => {
  if (!r.from || !r.to) return 'Choose when it begins and when it ends.'; const a = +new Date(r.from), b = +new Date(r.to); if (b <= a) return 'It ends before it begins.'; if (b - a > REST_DAYS * DAY) return `At most ${REST_DAYS} days.`;
  return all.some((x) => x.id !== r.id && x.from && x.to && +new Date(x.from) < b && +new Date(x.to) > a && (!x.which.length || !r.which.length || x.which.some((id) => r.which.includes(id)))) ? 'One workflow rests twice at the same time here.' : '';
};

/** Several out of a list, or all. */
function Several({ value, options, all, onChange, label }: { value: ID[]; options: { id: ID; name: string }[]; all: string; onChange: (v: ID[]) => void; label: string }) {
  const [open, setOpen] = useState(false), chosen = options.filter((o) => value.includes(o.id));
  return <Popover open={open} setOpen={setOpen} align="left" width="w-80" trigger={<button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-line-strong bg-surface px-3 text-left text-sm text-ink"><span className="truncate">{chosen.length ? chosen.map((o) => o.name).join(', ') : all}</span><ChevronDown size={15} className="shrink-0 text-ink-gray" /></button>}>
    <div className="max-h-72 overflow-y-auto py-1.5">{[{ id: '', name: all }, ...options].map((o) => { const on = o.id ? value.includes(o.id) : !value.length; return <button key={o.id || 'all'} type="button" role="menuitemcheckbox" aria-checked={on} onClick={() => (o.id ? onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id]) : onChange([]))} className="flex h-9 w-full items-center justify-between gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken"><span className="truncate">{o.name}</span>{on && <Check size={15} className="shrink-0 text-brand" />}</button>; })}</div>
  </Popover>;
}

export function GlobalSettings() {
  const s = useStore(), kept = restsOf(s), [rows, setRows] = useState<Rest[]>(() => (kept.length ? kept : [{ id: newId('rest'), from: '', to: '', which: [] }]));
  const [tell, setTell] = usePref('automation.tell', true), [who, setWho] = usePref('automation.tellWho', ''), [ai, setAi] = usePref('automation.ai', true);
  const put = (id: ID, p: Partial<Rest>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r))), filled = rows.filter((r) => r.from || r.to || r.which.length), faults = filled.map((r) => wrong(r, filled)).filter(Boolean), same = JSON.stringify(filled) === JSON.stringify(kept);
  const save = () => { s.setPref(REST, filled.length ? JSON.stringify(filled) : ''); s.pushToast({ title: 'Saved', description: filled.length ? 'Nothing new starts in that time. Afterwards everything goes on by itself.' : 'Nothing is paused.', variant: 'success' }); };
  return (
    <div className="h-full overflow-y-auto bg-surface px-4 pb-12 pt-7 md:px-7" data-tour="automations.global">
      <h1 className="text-[28px] font-medium leading-9 text-ink">Global workflow settings</h1>
      <section className={cx(card, 'mt-6')}>
        <header className="flex items-center gap-3.5 border-b border-line px-5 py-4"><OnOff on={tell} onChange={setTell} label="Notifications" /><h2 className="text-lg font-medium text-ink">Notifications</h2></header>
        <div className={cx('flex flex-wrap items-center gap-x-6 gap-y-4 px-5 py-5', !tell && 'opacity-50')}><Mail size={44} strokeWidth={1.6} className="shrink-0 text-ink" /><div className="min-w-0 flex-1 basis-72"><h3 className="text-base font-medium text-ink">Email notification</h3><p className="text-sm text-ink-muted">When a workflow can't finish, like a customer without a phone number, the admins get an email. Choose others here.</p></div><div className="w-full max-w-[560px] flex-1 basis-72">{tell && <Several label="Who gets the email" all="All admins" options={s.users.map((u) => ({ id: u.id, name: u.name }))} value={who ? who.split(',') : []} onChange={(v) => setWho(v.join(','))} />}</div></div>
      </section>
      <QuietHours /><SenderForAll />
      <section className={cx(card, 'mt-7')} data-tour="automations.pause">
        <header className="border-b border-line px-5 py-4"><h2 className="text-lg font-medium text-ink">Pause workflow</h2><p className="text-sm text-ink-muted">Temporarily pause selected workflows, putting them in draft state during a specified time period.</p></header>
        <div className="p-5"><div className="rounded-lg border border-line">
          <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5"><div><p className="text-sm font-medium text-ink-strong">When to pause workflow?</p><p className="text-13 text-ink-gray">Dates and times are in America/New_York</p></div><p className="whitespace-nowrap text-13 text-ink-gray">Pause dates: {rows.length}/ <b className="font-medium text-ink-strong">15</b></p></div>
          <div className="divide-y divide-line">{rows.map((r) => { const fault = (r.from || r.to) && wrong(r, filled); return (
            <div key={r.id} data-id={r.id} className="px-4 py-3.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-10 min-w-0 flex-[1.1] basis-[430px] items-center gap-2 rounded-lg border border-line-strong px-3 text-sm focus-within:border-brand"><input type="datetime-local" aria-label="Start Date and Time" value={r.from} onChange={(e) => put(r.id, { from: e.target.value })} className="min-w-0 flex-1 bg-transparent text-ink outline-none" /><ArrowRight size={14} className="shrink-0 text-ink-subtle" /><input type="datetime-local" aria-label="End Date and Time" value={r.to} min={r.from} onChange={(e) => put(r.id, { to: e.target.value })} className="min-w-0 flex-1 bg-transparent text-ink outline-none" /></span>
                <span className="min-w-0 flex-1 basis-64"><Several label="Which workflows" all="All workflows" options={s.workflows.map((w) => ({ id: w.id, name: w.name }))} value={r.which} onChange={(which) => put(r.id, { which })} /></span>
                <span className="flex"><button type="button" aria-label="Copy these dates" title="Copy" disabled={rows.length >= 15} onClick={() => setRows([...rows, { ...r, id: newId('rest') }])} className="grid h-10 w-10 place-items-center rounded text-ink-muted hover:bg-surface-sunken"><Copy size={18} /></button><button type="button" aria-label="Take these dates out" title="Delete" onClick={() => setRows(rows.length > 1 ? rows.filter((x) => x.id !== r.id) : [{ id: newId('rest'), from: '', to: '', which: [] }])} className="grid h-10 w-10 place-items-center rounded text-ink-muted hover:bg-surface-sunken"><Trash2 size={18} /></button></span>
              </div>
              <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={!!r.yearly} onChange={() => put(r.id, { yearly: !r.yearly })} />Annually</label>{fault && <p role="status" className="mt-1 text-13 text-bad">{fault}</p>}
            </div>); })}</div>
          <div className="flex justify-end border-t border-line px-4 py-3"><Button variant="secondary" disabled={rows.length >= 15} onClick={() => setRows([...rows, { id: newId('rest'), from: '', to: '', which: [] }])}><Plus size={15} />Add date</Button></div>
        </div></div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 text-13 text-ink-gray"><p>* Maximum allowed difference between the start and end date is {REST_DAYS} days.<br />* A workflow should not be part of two or more date ranges that are overlapping.</p><Button size="lg" disabled={same || faults.length > 0} onClick={save} data-tour="automations.pauseSave">Save</Button></footer>
      </section>
      <section className={cx(card, 'mt-7')}>
        <header className="border-b border-line px-5 py-4"><h2 className="text-lg font-medium text-ink">Workflow AI</h2></header>
        <div className="flex items-center justify-between gap-4 px-5 py-5"><div><h3 className="text-sm font-semibold text-ink-strong">AI Builder</h3><p className="text-sm text-ink-muted">Build and edit workflows with AI - describe what you want to automate and AI generates the workflow for you.</p></div><OnOff on={ai} onChange={setAi} label="AI Builder" /></div>
      </section>
    </div>
  );
}
