/** Field Services Settings: the list at the left, one part at the right. What's changed waits for "Save changes", then it counts everywhere. */
import { useState } from 'react';
import { ChevronDown, Copy, ExternalLink, LayoutPanelTop, Search, Settings, Smartphone } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { labelsOf, type FieldRules, type Label } from '@/store/fieldRules';
import { cx } from '@/utils';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { Confirm, Items, Pop } from '../bits';
import { act, useField } from '../useField';
import { BookingPage, BookingRules, Payments, RequestForm } from './Booking';
import { Checklists } from './Checklists';
import { Google } from './Google';
import { GROUPS, TABS, WAITS, type Place } from './nav';
import { ToCustomers, ToOffice } from './Notifications';
import { Receptionist } from './Receptionist';
import { Statuses } from './Statuses';
import { General, Preferences } from './Work';

export function FieldSettings() {
  const { rules, account, demoRevision } = useField(), go = useGo(), [tab, setTab] = useTab('Field Services Settings', TABS), [draft, setDraft] = useState<Partial<FieldRules>>({}), [names, setNames] = useState<Label[] | null>(null), [seen, setSeen] = useState(demoRevision), [leave, setLeave] = useState<string | null>(null);
  if (seen !== demoRevision) { setSeen(demoRevision); setDraft({}); setNames(null); }
  useFocus('setting', (id) => { if (id && TABS.some((t) => t.id === id)) { setTab(id); setDraft({}); setNames(null); } });
  const r = { ...rules, ...draft }, labels = names ?? labelsOf(rules), dirty = Object.entries(draft).some(([k, v]) => JSON.stringify(v) !== JSON.stringify(rules[k as keyof FieldRules])) || (!!names && JSON.stringify(names) !== JSON.stringify(labelsOf(rules)));
  const set = (patch: Partial<FieldRules>) => setDraft((d) => ({ ...d, ...patch }));
  const save = () => { const form = draft.form?.filter((f) => f.label.trim()).map((f) => ({ ...f, options: f.options?.map((o) => o.trim()).filter(Boolean) })); act().setFieldRules({ ...draft, ...(form ? { form } : {}) }); if (names) act().setLabels(names); setDraft({}); setNames(null); };
  const view = (path: string) => (dirty ? setLeave(path) : go(path)), link = `${account.website}/book`;
  const at = { r, set };
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface-sunken" data-tour="field.settings">
      <header className="flex min-h-[52px] shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-surface px-5">
        <div role="tablist" className="flex gap-6 self-stretch">{([['rules', 'Global settings', Settings], ['page', 'Booking page', LayoutPanelTop]] as const).map(([id, label, Icon]) => { const on = (tab === 'page') === (id === 'page'); return <button key={id} type="button" role="tab" aria-selected={on} data-tour={`field.settings.${id}`} onClick={() => setTab(id)} className={cx('-mb-px flex h-[52px] items-center gap-2 border-b-2 text-sm font-medium', on ? 'border-brand text-brand' : 'border-transparent text-ink-muted hover:text-ink')}><Icon size={16} />{label}</button>; })}</div>
        <span className="ml-auto flex items-center gap-2.5 py-2">
          <span className="flex"><Button variant="secondary" className="!rounded-r-none !border-brand !text-brand-link" data-tour="field.settings.view" onClick={() => view('/book?from=field')}><ExternalLink size={16} />View booking page</Button><Pop label="More for the booking page" align="right" width={210} button={(toggle) => <button type="button" aria-label="More for the booking page" onClick={toggle} className="-ml-px grid h-9 w-9 place-items-center rounded-r-md border border-brand bg-surface text-brand-link hover:bg-brand-soft"><ChevronDown size={16} /></button>}>{(close) => <Items close={close} items={[{ label: 'Share booking link', icon: Copy, onPick: () => { void navigator.clipboard?.writeText(`https://${link}`).then(() => undefined, () => undefined); act().pushToast({ title: 'Link copied', description: link, variant: 'success' }); } }, { label: 'As on a phone', icon: Smartphone, onPick: () => view('/book?from=field&on=phone') }]} />}</Pop></span>
          {WAITS.includes(tab) && <Button disabled={!dirty} data-tour="field.settings.save" onClick={save}>Save changes</Button>}
        </span>
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {tab !== 'page' && <Left tab={tab} onPick={setTab} />}
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4" data-part-of={tab}>
          {tab === 'rules' ? <BookingRules {...at} /> : tab === 'payments' ? <Payments {...at} /> : tab === 'form' ? <RequestForm {...at} /> : tab === 'general' ? <General {...at} /> : tab === 'statuses' ? <Statuses labels={labels} onChange={setNames} /> : tab === 'checklists' ? <Checklists /> : tab === 'messages' ? <ToCustomers /> : tab === 'office' ? <ToOffice /> : tab === 'preferences' ? <Preferences {...at} /> : tab === 'receptionist' ? <Receptionist key={demoRevision} /> : tab === 'google' ? <Google {...at} /> : <div className="mx-auto max-w-[860px]"><BookingPage {...at} /></div>}
        </div>
      </div>
      {leave && <Confirm title="Save your changes first?" yes="Save and open" onClose={() => setLeave(null)} onYes={() => { save(); go(leave); }}>The booking page shows what's saved. You changed something that isn't saved yet.</Confirm>}
    </div>
  );
}

function Left({ tab, onPick }: { tab: string; onPick: (id: string) => void }) {
  const [q, setQ] = useState(''), [flip, setFlip] = useState<Record<string, boolean>>({}), w = q.trim().toLowerCase(), fits = (x: Place) => !w || `${x.label} ${x.words}`.toLowerCase().includes(w), within = (x: Place) => x.inside?.some((y) => y.id === tab);
  const row = 'flex h-9 w-full items-center gap-2.5 rounded-md px-1 text-left text-sm font-medium', groups = GROUPS.map((g) => ({ ...g, items: g.items.filter((x) => fits(x) || x.inside?.some(fits)) })).filter((g) => g.items.length);
  return (
    <nav aria-label="Settings" className="max-h-[220px] shrink-0 overflow-y-auto border-b border-line bg-surface px-3.5 py-4 md:max-h-none md:w-[264px] md:border-b-0 md:border-r">
      <span className="relative block"><Search size={15} className="absolute left-2.5 top-[11px] text-ink-gray" /><input aria-label="Search settings" placeholder="Search settings" data-tour="field.settings.search" value={q} onChange={(e) => setQ(e.target.value)} className="field h-9 rounded-md pl-8" /></span>
      {groups.map((g, i) => (
        <div key={g.name} className={cx('pt-4', i > 0 && 'mt-3 border-t border-line')}><p className="px-1 pb-1.5 text-xs font-semibold uppercase text-ink-strong">{g.name}</p>
          {g.items.map((x) => { const shown = !!x.inside && (!!w || (flip[x.id] ?? !!within(x))); return (
            <div key={x.id}>
              <button type="button" data-tour={`field.side.${x.id}`} aria-expanded={x.inside ? shown : undefined} aria-current={x.id === tab ? 'page' : undefined} onClick={() => { if (!x.inside) { onPick(x.id); return; } setFlip((f) => ({ ...f, [x.id]: !shown })); }} className={cx(row, x.id === tab || within(x) ? 'text-brand' : 'text-ink-strong hover:bg-surface-sunken')}>{x.icon && <x.icon size={16} className="shrink-0" />}<span className="min-w-0 flex-1 truncate">{x.label}</span>{x.inside && <ChevronDown size={15} className={cx('shrink-0 text-ink-gray transition-transform', shown && 'rotate-180')} />}</button>
              {shown && x.inside!.filter((y) => !w || fits(y) || fits(x)).map((y) => <button key={y.id} type="button" data-tour={`field.side.${y.id}`} aria-current={y.id === tab ? 'page' : undefined} onClick={() => onPick(y.id)} className={cx(row, 'pl-[30px]', y.id === tab ? 'text-brand' : 'text-ink-muted hover:bg-surface-sunken')}>{y.label}</button>)}
            </div>); })}
        </div>))}
      {!groups.length && <p className="px-1 pt-5 text-13 text-ink-gray">No setting with these words.</p>}
    </nav>
  );
}
