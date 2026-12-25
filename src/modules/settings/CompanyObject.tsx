/** Companies under Object Settings, as in the real one: how they are called, what happens with them by itself, and what they are tied to. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { Flip } from '@/modules/marketing/more/bits';
import { BOX, Line } from './ui';
import { usePref } from './usePref';

const TABS = ['Details', 'Associations'] as const;
export function CompanyObject({ onBack }: { onBack: () => void }) {
  const go = useNavigate(), companies = useStore((s) => s.companies), contacts = useStore((s) => s.contacts), say = useStore((s) => s.pushToast), [tab, setTab] = useState<(typeof TABS)[number]>('Details'), [one, setOne] = usePref('company.one', 'Company'), [many, setMany] = usePref('company.many', 'Companies'), [a, setA] = useState(one), [b, setB] = useState(many), changed = a.trim() !== one || b.trim() !== many;
  const tied = contacts.filter((c) => c.companyId && companies.some((x) => x.id === c.companyId)).length;
  return (
    <div data-tour="settings.company">
      <button type="button" onClick={onBack} className="mb-3 flex items-center gap-1.5 text-13 font-semibold text-brand-link"><ArrowLeft size={14} />Objects</button>
      <div className="flex flex-wrap items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#d1e0ff] text-brand ring-4 ring-[#eff4ff]"><Building2 size={17} /></span><h1 className="mr-auto text-xl font-semibold text-ink">{many}</h1><Button variant="secondary" onClick={() => go('/settings/fields')}><Plus size={16} />Add custom fields</Button><Button disabled={!changed || !a.trim() || !b.trim()} onClick={() => { setOne(a.trim()); setMany(b.trim()); say({ title: 'Changes saved', variant: 'success' }); }}>Save changes</Button></div>
      <div role="tablist" className="mt-4 flex gap-6 border-b border-line">{TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx('-mb-px min-h-[44px] border-b-2 text-sm font-medium', tab === t ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{t}</button>)}</div>
      {tab === 'Details' ? <div className="mt-5 max-w-[820px] space-y-6">
        <div className="grid gap-4 sm:grid-cols-2"><Line label="Object name (singular)" need><input className={BOX} value={a} onChange={(e) => setA(e.target.value)} /></Line><Line label="Object name (plural)" need><input className={BOX} value={b} onChange={(e) => setB(e.target.value)} /></Line><Line label="Internal name"><input className={cx(BOX, 'bg-surface-sunken text-ink-gray')} value="business" readOnly /></Line></div>
        <div className="divide-y divide-line rounded-lg border border-line">
          <Flip id="company.auto" title="Automatically create and associate companies" line="A new contact with a company name gets tied to that company. If it isn't there yet, it's made." />
          <Flip id="company.enrich" usual={false} title="Enrich companies automatically" line="Website, phone, address and what they do, filled in from what's public." />
          <Flip id="company.domain" usual={false} title="Create companies from contact's email domain" line="Somebody writes from an office address: the company behind it is made." />
          <Flip id="company.double" title="Automatically prevent duplicate companies" line="The same name or the same website never stands there twice." />
        </div>
      </div> : <div className="mt-5 max-w-[820px] divide-y divide-line rounded-lg border border-line">{([['Contacts', `${tied} contacts belong to a company`, 'One company, many contacts', '/contacts'], ['Opportunities', 'Through the contact of the deal', 'One company, many opportunities', '/opportunities']] as const).map(([n, line, how, path]) => <button key={n} type="button" onClick={() => go(path)} className="flex min-h-[64px] w-full items-center gap-4 px-4 text-left hover:bg-surface-hover"><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{many} and {n}</b><span className="text-13 text-ink-gray">{line}</span></span><span className="text-13 text-ink-muted">{how}</span></button>)}</div>}
    </div>
  );
}
