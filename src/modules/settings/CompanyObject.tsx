/** Companies under Object Settings, laid out as in the real one: what they are called (the menu takes the new name too), and what happens with them by itself. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, CodeXml, ExternalLink } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { firmBy } from '@/data/where';
import { cx } from '@/utils';
import { usePref } from './usePref';
import { Associations } from '../objects/Associations';

const TABS = ['Details', 'Associations'] as const, FIELD = 'h-9 w-full rounded-md border border-line-strong bg-surface px-3 text-sm text-ink shadow-xs outline-none focus:border-brand';
function Tick({ id, usual, title, line, onTurn, children }: { id: string; usual: boolean; title: string; line: string; onTurn?: () => void; children?: React.ReactNode }) {
  const [on, set] = usePref(id, usual); return <div className="py-3"><label className="flex cursor-pointer items-start gap-2.5"><input type="checkbox" className="tick mt-0.5" checked={on} onChange={(e) => { set(e.target.checked); if (e.target.checked) onTurn?.(); }} /><span><span className="block text-sm text-ink-strong">{title}</span><span className="mt-1 block text-13 text-ink-gray">{line}</span></span></label>{children && <div className="pl-[26px] pt-1.5">{children}</div>}</div>;
}
/** Whoever is there already is put with his company too, by his email. */
function tieAll() {
  const s = useStore.getState; let n = 0;
  for (const c of s().contacts.filter((x) => !x.companyId)) { const f = firmBy(s(), c.email); if (!f) continue; s().updateContact(c.id, { companyId: f.id ?? s().addCompany({ name: f.name, domain: f.domain, createdBy: 'Kleegr, by the email' }).id }); n++; }
  if (n) s().pushToast({ title: `${n} ${n === 1 ? 'contact is' : 'contacts are'} with their company now`, variant: 'success' });
}
export function CompanyObject({ onBack }: { onBack: () => void }) {
  const go = useNavigate(), { pushToast: say, callIt } = useStore.getState(), [tab, setTab] = useState<(typeof TABS)[number]>('Details'), [one, setOne] = usePref('company.one', 'Company'), [many, setMany] = usePref('company.many', 'Companies'), [a, setA] = useState(one), [b, setB] = useState(many), [code, setCode] = useState(false), [but, setBut] = usePref('company.not', 'gmail.com, yahoo.com, outlook.com'), [open, setOpen] = useState(false), changed = a.trim() !== one || b.trim() !== many;
  const save = () => { setOne(a.trim()); setMany(b.trim()); if (b.trim() !== many) callIt('Companies', b.trim()); say({ title: 'Changes saved', variant: 'success' }); };
  return (
    <div data-tour="settings.company">
      <h1 className="flex items-center gap-2.5 text-2xl font-semibold text-ink"><button type="button" aria-label="Back to Objects" onClick={onBack} className="grid h-8 w-8 place-items-center rounded-md hover:bg-surface-hover"><ArrowLeft size={19} /></button>{many}</h1>
      <div role="tablist" className="mt-4 flex gap-6 border-b border-line">{TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx('-mb-px min-h-[40px] border-b-2 text-sm font-medium', tab === t ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{t}</button>)}</div>
      {tab === 'Details' ? <div className="mx-auto mt-10 max-w-[660px]">
        <div className="flex items-start gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line text-ink-strong"><Building2 size={18} /></span><p className="text-13 leading-5 text-ink-gray"><b className="block text-base font-semibold text-ink">Companies Info</b>When you rename a module, the module still works the same - only its name changes. The new name will reflect across the platform.</p></div>
        <div className="mt-8 flex items-start gap-3"><label className="flex-1 text-sm font-medium text-ink-strong">Object name (singular) <span className="text-bad">*</span><input className={cx(FIELD, 'mt-1.5')} value={a} onChange={(e) => setA(e.target.value)} /><span className="mt-1.5 block text-13 font-normal text-ink-gray">Example: Organization, Vendor, Family, etc</span></label><label className="flex-1 text-sm font-medium text-ink-strong">Object name (plural) <span className="text-bad">*</span><input className={cx(FIELD, 'mt-1.5')} value={b} onChange={(e) => setB(e.target.value)} /><span className="mt-1.5 block text-13 font-normal text-ink-gray">Example: Organizations, Vendors, Families, etc</span></label><button type="button" aria-label="Internal name" title="Internal name" aria-expanded={code} onClick={() => setCode(!code)} className="mt-[26px] grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line-strong text-ink-strong hover:bg-surface-sunken"><CodeXml size={16} /></button></div>
        {code && <p className="mt-3 text-13 text-ink-gray">Internal name: <code className="rounded bg-surface-sunken px-1.5 py-0.5 text-ink">business</code></p>}
        <h2 className="mt-9 text-sm font-semibold text-ink-strong">Automations</h2>
        <Tick id="company.auto" usual={false} title="Automatically create and associate companies from contact business names" line={'Creates or links a company from a contact\'s business name, including existing contacts with business names. For contacts you add from now on, use "Create companies from contact\'s email domain."'} />
        <Tick id="company.enrich" usual title="Enrich companies automatically" line="Automatically fill in company name and logo from the email domain when a company is created." />
        <Tick id="company.domain" usual={false} title="Create companies from contact's email domain" line="Automatically create and link companies using the contact's email domain. Existing contacts are included." onTurn={tieAll}><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-13 font-semibold text-brand-link">Exclude domains from automatic association</button>{open && <input aria-label="Domains to leave out" className={cx(FIELD, 'mt-2')} value={but} onChange={(e) => setBut(e.target.value)} />}</Tick>
        <Tick id="company.double" usual title="Automatically prevent duplicate companies" line="Merge or avoid creating duplicate companies that share the same domain" />
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4"><button type="button" onClick={() => go('/settings/fields?of=companies')} className="flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink-strong hover:text-brand-link">Add custom fields<ExternalLink size={14} /></button><Button disabled={!changed || !a.trim() || !b.trim()} onClick={save}>Save changes</Button></div>
      </div> : <Associations object="companies" />}
    </div>
  );
}
