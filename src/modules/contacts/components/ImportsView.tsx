/**
 * Import, as the real one has it: the ways in and what came in before, then four steps
 * for a file: Start, Upload, Map, Verify. What comes in are made-up people, and they
 * really stand in the list afterwards.
 */
import { useState } from 'react';
import { create } from 'zustand';
import { BarChart2, Building2, Check, CheckCircle2, ChevronDown, ChevronsUpDown, CloudUpload, Eye, FileText, Target, Users, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { clock, dayYear, phoneWords } from '@/components/talk/channels';
import { icon as iconOf } from '@/parts/icons';
import { cx, fullName } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';
import { saveTable } from '@/utils/saveFile';
import { useContactsModule } from '../context';
import { IMPORT_TARGET_FIELDS, SAMPLE_IMPORT } from '../data';
import { bringPeople } from '../excel';
import { ImportStats, TellUs } from '../more/Importing';

interface Came { id: number; source: string; what: string; count: number; at: string; ids: string[] }
const useCame = perVisitor(create<{ list: Came[] }>(() => ({ list: [] })));
const STEPS = [['Start', 'Select objects to import'], ['Upload', 'Upload your file and configure settings'], ['Map', 'Map columns to fields'], ['Verify', 'Review and confirm import']];

/** The made-up people of the file go into the list. */
function bring(source: string) {
  const ids = bringPeople(); useCame.setState((c) => ({ list: [{ id: Date.now(), source, what: 'Contacts', count: ids.length, at: new Date().toISOString(), ids }, ...c.list] })); return ids.length;
}

export function ImportsView() {
  const s = useStore(), { setView, openContact } = useContactsModule(), came = useCame((c) => c.list);
  const [step, setStep] = useState<number | null>(null), [what, setWhat] = useState('contacts'), [file, setFile] = useState(false), [how, setHow] = useState('both');
  const [map, setMap] = useState<Record<string, string>>(() => Object.fromEntries(SAMPLE_IMPORT.columns.map((c) => [c.csvHeader, c.suggested])));
  const [linking, setLinking] = useState(false), [look, setLook] = useState<number | null>(null), [f, setF] = useState({ source: '', status: '' });
  const me = s.users.find((u) => u.isCurrentUser)?.name ?? '';
  const start = () => { setFile(false); setStep(0); };

  if (step === null) {
    const rows = came.filter((c) => !f.source || c.source === f.source);
    return (
      <div className="h-full overflow-y-auto bg-surface px-7 pb-8">
        <div className="-mx-3.5 flex h-14 items-center justify-between"><h1 className="text-xl font-medium text-ink">Import data</h1><button onClick={() => setView('contacts')} aria-label="Close" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><X size={19} /></button></div>
        <h2 className="mb-3.5 mt-7 text-15 font-semibold text-ink">Choose an import method</h2>
        <div className="grid max-w-[850px] gap-4 sm:grid-cols-2">
          <Way icon={<span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-brand"><FileText size={20} /></span>} name="Import records from CSV" line="Upload a CSV file, map fields, review your data, and import records."><Button onClick={start}>Start CSV import</Button></Way>
          <Way icon={<span className="grid h-11 w-11 place-items-center rounded-full bg-[#fff1ec] text-[#ff5c35]"><Users size={20} /></span>} name={<>Import from HubSpot<i className="ml-3 rounded bg-[#eff8ff] px-2 py-1 text-xs font-medium not-italic text-[#175cd3]">New</i></>} line="Connect your HubSpot account to import data, including records, custom fields, and associations."><Button disabled={linking} onClick={() => { setLinking(true); setTimeout(() => { const n = bring('HubSpot'); setLinking(false); useStore.getState().pushToast({ title: `${n} contacts came in`, variant: 'success' }); }, 1600); }}>{linking ? 'Connecting...' : 'Connect HubSpot'}</Button></Way>
        </div>
        <TellUs onStart={start} />
        <h2 className="mt-10 border-t border-line pt-10 text-15 font-semibold text-ink">Import history</h2><p className="mb-4 mt-1.5 text-sm text-ink-gray">Track import progress, results, and errors.</p>
        <div className="rounded border border-line">
          <div className="flex gap-3 p-2"><Pick name="Source" value={f.source} options={['File', 'HubSpot']} onPick={(source) => setF({ ...f, source })} /><Pick name="Status" value={f.status} options={['Completed']} onPick={(status) => setF({ ...f, status })} /></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-ink">{['Source', 'Imported by', 'Status', 'Objects', 'Records', 'Errors', 'Started (EST)', 'Completed (EST)', 'Actions'].map((h, i) => <th key={h} className="h-9 border-y border-r border-line px-3 font-semibold last:border-r-0"><span className="flex items-center justify-between">{h}{i < 8 && <ChevronsUpDown size={13} className="text-ink-gray" />}</span></th>)}</tr></thead>
            <tbody>{rows.map((c) => <tr key={c.id} className="[&>td]:h-[37px] [&>td]:border-b [&>td]:border-r [&>td]:border-line [&>td]:px-3 [&>td:last-child]:border-r-0"><td className="font-semibold text-ink">{c.source}</td><td><span className="flex items-center gap-2"><Avatar quiet name={me} size="xs" />{me}</span></td><td><span className="rounded bg-[#ecfdf3] px-1.5 py-0.5 text-[#067647]">Completed</span></td><td>{c.what}</td><td>{c.count}</td><td>0</td><td>{dayYear(c.at)}, {clock(c.at)}</td><td>{dayYear(c.at)}, {clock(c.at)}</td><td><span className="flex justify-center gap-2"><button aria-label="How it went" title={`${c.count} of ${c.count} came in`} onClick={() => s.pushToast({ title: `${c.count} of ${c.count} came in, no errors`, variant: 'success' })} className="hover:text-brand"><BarChart2 size={15} /></button><button aria-label="Who came in" title="Who came in" onClick={() => setLook(look === c.id ? null : c.id)} className="hover:text-brand"><Eye size={15} /></button></span></td></tr>)}</tbody></table></div>
          {rows.length === 0 && <p className="py-10 text-center text-sm text-ink-gray">Nothing was imported yet.</p>}
          {look && came.some((c) => c.id === look) && <ImportStats count={came.find((c) => c.id === look)!.count} there={came.find((c) => c.id === look)!.ids.filter((id) => s.contacts.some((x) => x.id === id)).length} />}
          {look && <div className="flex flex-wrap gap-2 border-t border-line p-3">{came.find((c) => c.id === look)?.ids.map((id) => s.contacts.find((x) => x.id === id)).map((c) => c && <button key={c.id} onClick={() => { setView('contacts'); openContact(c.id); }} className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-sm text-ink hover:border-brand"><Avatar quiet name={fullName(c)} size="xs" />{fullName(c)}</button>)}</div>}
        </div>
      </div>
    );
  }

  const objects: [string, string, string, LucideIcon][] = [['contacts', 'Contacts', 'Contains contact records and their associated details.', Users], ['deals', 'Opportunities', 'Includes deals, their stages, statuses, and pipeline progress.', Target], ['companies', 'Companies', 'Contains businesses, their details, and associated contact information.', Building2], ...s.lists.map((l): [string, string, string, LucideIcon] => [l.id, l.many, `${l.fields.slice(0, 4).map((x) => x.name).join(', ')} and more.`, iconOf(l.icon)])];
  const count = SAMPLE_IMPORT.preview.length, ready = step !== 1 || file;
  const next = () => { if (step < 3) return setStep(step + 1); bring('File'); s.pushToast({ title: `${count} contacts came in`, variant: 'success' }); setStep(null); };
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="min-h-0 flex-1 overflow-auto px-[22px] pb-6">
        <h1 className="mt-6 text-[22px] font-medium text-ink">Imports</h1><p className="mt-1.5 text-sm text-ink-gray">Import contacts, opportunities and custom objects</p>
        <ol className="mt-5 flex max-w-[1200px] gap-3 px-2">{STEPS.map(([name, line], i) => <li key={name} aria-current={step === i ? 'step' : undefined} className={cx('min-w-0', i < 3 && 'flex-1')}><span className="flex items-center gap-2.5 text-15 font-medium"><i className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm not-italic', step === i ? 'border-brand bg-brand text-white' : i < step ? 'border-brand text-brand' : 'border-line-strong text-ink-subtle')}>{i < step ? <Check size={14} /> : i + 1}</i><span className={step === i ? 'text-ink' : 'text-ink-subtle'}>{name}</span>{i < 3 && <span className={cx('h-px min-w-4 flex-1', i < step ? 'bg-brand' : 'bg-line-strong')} />}</span><span className={cx('mt-1.5 hidden pl-[38px] text-13 sm:block', step === i ? 'text-ink-strong' : 'text-ink-subtle')}>{line}</span></li>)}</ol>

        {step === 0 && <section className="mt-6 rounded-lg border border-line shadow-card"><h2 className="border-b border-line px-6 py-5 text-15 font-medium text-ink">Select objects to import</h2><div className="grid gap-2 p-6 sm:grid-cols-2 lg:grid-cols-3">{objects.map(([id, name, line, Icon]) => <label key={id} className={cx('flex min-h-[92px] items-center gap-3 rounded-lg border p-4', id === what ? 'border-brand ring-4 ring-brand/15' : 'border-line', id === 'contacts' ? 'cursor-pointer' : 'opacity-50')}><span className="grid h-7 w-8 shrink-0 place-items-center border-r border-line pr-2 text-brand"><Icon size={16} /></span><span className="min-w-0 flex-1"><span className="block text-15 font-medium text-ink">{name}</span><span className={cx('mt-0.5 block text-xs leading-4', id === what ? 'text-brand-link' : 'text-ink-gray')}>{line}</span></span><input type="checkbox" className="tick" disabled={id !== 'contacts'} checked={id === what} onChange={() => setWhat(id)} /></label>)}</div></section>}

        {step === 1 && <section className="mx-auto mt-6 max-w-[786px] rounded-lg border border-line shadow-card"><div className="border-b border-line px-6 py-5 sm:px-24"><h2 className="text-15 font-medium text-ink">Upload your file</h2><p className="mt-1 text-xs text-ink-gray">Before uploading, make sure your file is ready to import. <button onClick={() => saveTable('sample', [SAMPLE_IMPORT.columns.map((c) => c.csvHeader), SAMPLE_IMPORT.columns.map((c) => c.sample)])} className="font-medium text-brand-link hover:underline">Download a sample file</button></p></div>
          <div className="px-6 py-5 sm:px-24">
            <button onClick={() => setFile(true)} className={cx('flex h-[143px] w-full flex-col items-center justify-center gap-3 rounded-lg border text-center text-13 text-ink-strong', file ? 'border-brand bg-brand-soft' : 'border-line-strong hover:border-brand')}>{file ? <><FileText size={24} className="text-brand" /><span><b className="block font-medium text-ink">{SAMPLE_IMPORT.fileName}</b>{count} records, {SAMPLE_IMPORT.columns.length} columns</span></> : <><span className="grid h-14 w-14 place-items-center rounded-full bg-surface-sunken"><CloudUpload size={21} /></span><span><b className="block font-medium">Click to upload or drag and drop</b>CSV (max size 30 MB)</span></>}</button>
            <label className="mt-6 block text-13 font-medium text-ink-strong">Choose how to import contacts<SelectField tall label="How to import contacts" className="mt-2 w-full font-normal" value={how} options={[{ value: 'both', label: 'Create and update contacts' }, { value: 'new', label: 'Create new contacts only' }, { value: 'old', label: 'Update existing contacts only' }]} onChange={setHow} /></label>
          </div></section>}

        {step === 2 && <section className="mt-6 rounded-lg border border-line shadow-card"><h2 className="border-b border-line px-6 py-5 text-15 font-medium text-ink">Map columns to fields</h2><div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-13 text-ink">{['Mapped', 'Column header in file', 'Preview information', 'Kleegr field'].map((h) => <th key={h} className="h-10 border-b border-line px-6 font-semibold">{h}</th>)}</tr></thead><tbody>{SAMPLE_IMPORT.columns.map((c) => <tr key={c.csvHeader} className="[&>td]:h-14 [&>td]:border-b [&>td]:border-line [&>td]:px-6"><td>{map[c.csvHeader] !== '__skip' ? <CheckCircle2 size={18} className="text-good" /> : <X size={18} className="text-ink-subtle" />}</td><td className="font-medium text-ink">{c.csvHeader}</td><td className="text-ink-gray">{c.sample}</td><td><SelectField label={`Field for ${c.csvHeader}`} className="w-60" value={map[c.csvHeader]} options={IMPORT_TARGET_FIELDS.map((x) => ({ value: x.id, label: x.label }))} onChange={(v) => setMap({ ...map, [c.csvHeader]: v })} /></td></tr>)}</tbody></table></div></section>}

        {step === 3 && <section className="mt-6 rounded-lg border border-line shadow-card"><h2 className="border-b border-line px-6 py-5 text-15 font-medium text-ink">Review and confirm import</h2><p className="px-6 pt-5 text-sm text-ink-gray">{count} records, {Object.values(map).filter((x) => x !== '__skip').length} columns from {SAMPLE_IMPORT.fileName}</p><div className="overflow-x-auto p-6"><table className="w-full min-w-[640px] border border-line text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-13 text-ink">{['Name', 'Email', 'Phone', 'Contact source'].map((h) => <th key={h} className="h-10 border-b border-line px-4 font-semibold">{h}</th>)}</tr></thead><tbody>{SAMPLE_IMPORT.preview.map((r) => <tr key={r.email} className="[&>td]:h-10 [&>td]:border-b [&>td]:border-line [&>td]:px-4"><td className="font-medium text-ink">{r.firstName} {r.lastName}</td><td>{r.email}</td><td>{phoneWords(r.phone)}</td><td>{r.source}</td></tr>)}</tbody></table></div></section>}
      </div>
      <footer className="flex h-16 shrink-0 items-center justify-between px-[22px]"><Button variant="secondary" onClick={() => setStep(step ? step - 1 : null)}>Back</Button><span className="flex gap-2"><Button variant="ghost" onClick={() => setStep(null)}>Cancel</Button><Button disabled={!ready} title={ready ? undefined : 'Upload a file to continue'} onClick={next}>{step === 3 ? 'Start import' : 'Next'}</Button></span></footer>
    </div>
  );
}

function Way({ icon, name, line, children }: { icon: React.ReactNode; name: React.ReactNode; line: string; children: React.ReactNode }) {
  return <section className="rounded-lg border border-line p-3.5 shadow-card"><div className="flex items-center gap-3.5">{icon}<h3 className="text-15 font-medium text-ink">{name}</h3></div><p className="mt-3.5 min-h-[44px] text-sm leading-[22px] text-ink-gray">{line}</p><div className="mt-4 flex justify-end">{children}</div></section>;
}
function Pick({ name, value, options, onPick }: { name: string; value: string; options: string[]; onPick: (v: string) => void }) {
  return <label className="relative flex h-6 cursor-pointer items-center gap-2 rounded border border-line-strong px-2 text-13 text-ink-strong">{name}<span className="rounded bg-[#f2f4f7] px-1.5">{value || 'All'}</span><ChevronDown size={14} /><select aria-label={name} value={value} onChange={(e) => onPick(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0"><option value="">All</option>{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
}
