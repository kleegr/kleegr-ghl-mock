/**
 * Import, as the real one has it: the ways in and what came in before, then four steps
 * for a file: Start, Upload, Map, Verify. What comes in are made-up people, and they
 * really stand in the list afterwards.
 */
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { create } from 'zustand';
import { ArrowDown, ArrowUp, BarChart2, Building2, Check, CheckCircle2, ChevronDown, ChevronsUpDown, CloudUpload, Eye, FileText, Target, Users, X, type LucideIcon } from 'lucide-react';
import type { Company, Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { clock, dayYear, phoneWords } from '@/components/talk/channels';
import { icon as iconOf } from '@/parts/icons';
import { cx, fullName } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';
import { saveTable } from '@/utils/saveFile';
import { useContactsModule } from '../context';
import { SAMPLE_IMPORT } from '../data';
import { bringSheet, guess, need, readSheet, sampleOf, SKIP, targets, type How, type Sheet } from '../../objects/bring';
import { allObjects, manyOf, placeOf, records } from '../../objects/tie';
import { useGo } from '@/components/shell/useGo';
import { bringPeople } from '../excel';
import { ImportStats, TellUs } from '../more/Importing';

interface Came { id: number; source: string; object: string; what: string; count: number; at: string; ids: string[]; made: number; changed: number; wrong: number }
const useCame = perVisitor(create<{ list: Came[] }>(() => ({ list: [] })));
/** What came in before today: the first customers and the companies, out of files. */
function before(s: { contacts: Contact[]; companies: Company[] }): Came[] {
  const l = [...s.contacts].filter((c) => +new Date(c.createdAt) < Date.now() - 5 * 864e5).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)).slice(0, 12), firms = s.companies.filter((c) => +new Date(c.createdAt) < Date.now() - 5 * 864e5), line = (id: number, object: string, what: string, ids: string[], at: string): Came => ({ id, source: 'File', object, what, count: ids.length, at, ids, made: ids.length, changed: 0, wrong: 0 });
  return [...(l.length ? [line(1, 'contacts', 'Contacts', l.map((c) => c.id), l[l.length - 1].createdAt)] : []), ...(firms.length ? [line(2, 'companies', 'Companies', firms.map((c) => c.id), firms.map((c) => c.createdAt).sort().pop()!)] : [])];
}
const TIMES: Record<string, number> = { Today: 1, 'Last 7 days': 7, 'Last 30 days': 30, 'Last 90 days': 90 };
type By = 'source' | 'what' | 'count' | 'wrong' | 'at';
const STEPS = [['Start', 'Select objects to import'], ['Upload', 'Upload your file and configure settings'], ['Map', 'Map columns to fields'], ['Verify', 'Review and confirm import']];

/** What came in stands in the list from then on, and here. */
function keep(source: string, object: string, what: string, x: { ids: string[]; made: number; changed: number; wrong: number }) {
  useCame.setState((c) => ({ list: [{ id: Date.now(), source, object, what, count: x.ids.length, at: new Date().toISOString(), ids: x.ids, made: x.made, changed: x.changed, wrong: x.wrong }, ...c.list] })); return x.ids.length;
}

export function ImportsView() {
  const s = useStore(), { setView, openContact } = useContactsModule(), news = useCame((c) => c.list), [old] = useState(() => before(useStore.getState())), came = [...news, ...old], [q] = useSearchParams(), asked = q.get('object') ?? '', go = useGo(), pick = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<number | null>(asked ? 0 : null), [what, setWhat] = useState(allObjects(s).includes(asked) && asked !== 'tickets' ? asked : 'contacts'), [sheet, setSheet] = useState<Sheet | null>(null), [how, setHow] = useState<How>('both'), [map, setMap] = useState<string[]>([]), [bad, setBad] = useState('');
  const many = manyOf(s, what), ways = [...targets(s, what), { id: SKIP, label: 'Do not import' }], take = (x: Sheet | undefined, name = '') => { if (!x) { setSheet(null); setBad(`${name || 'That file'} has no columns and lines in it. A CSV out of Excel works.`); return; } setBad(''); setSheet(x); setMap(x.sample && what === 'contacts' ? SAMPLE_IMPORT.columns.map((c) => c.suggested) : guess(s, what, x.headers)); };
  const read = (f?: File) => { if (f) void f.text().then((t) => take(readSheet(f.name, t), f.name)); };
  const [linking, setLinking] = useState(false), [look, setLook] = useState<number | null>(null), [f, setF] = useState({ source: '', status: '', when: '' }), [sort, setSort] = useState<{ by: By; up: boolean }>({ by: 'at', up: false });
  const me = s.users.find((u) => u.isCurrentUser)?.name ?? '';
  const start = () => { setSheet(null); setBad(''); setStep(0); };

  if (step === null) {
    const since = TIMES[f.when], from = since ? new Date().setHours(0, 0, 0, 0) - (since - 1) * 864e5 : 0, rows = came.filter((c) => (!f.source || c.source === f.source) && +new Date(c.at) >= from).sort((a, b) => String(a[sort.by]).localeCompare(String(b[sort.by]), 'en', { numeric: true }) * (sort.up ? 1 : -1)), turn = (by?: By) => by && setSort({ by, up: sort.by === by ? !sort.up : false });
    return (
      <div className="h-full overflow-y-auto bg-surface px-7 pb-8">
        <div className="-mx-3.5 flex h-14 items-center justify-between"><h1 className="text-xl font-medium text-ink">Import data</h1><button onClick={() => setView('contacts')} aria-label="Close" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><X size={19} /></button></div>
        <h2 className="mb-3.5 mt-7 text-15 font-semibold text-ink">Choose an import method</h2>
        <div className="grid max-w-[850px] gap-4 sm:grid-cols-2">
          <Way icon={<span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-brand"><FileText size={20} /></span>} name="Import records from CSV" line="Upload a CSV file, map fields, review your data, and import records."><Button onClick={start}>Start CSV import</Button></Way>
          <Way icon={<span className="grid h-11 w-11 place-items-center rounded-full bg-[#fff1ec] text-[#ff5c35]"><Users size={20} /></span>} name={<>Import from HubSpot<i className="ml-3 rounded bg-[#eff8ff] px-2 py-1 text-xs font-medium not-italic text-[#175cd3]">New</i></>} line="Connect your HubSpot account to import data, including records, custom fields, and associations."><Button disabled={linking} onClick={() => { setLinking(true); setTimeout(() => { const ids = bringPeople(), n = keep('HubSpot', 'contacts', 'Contacts', { ids, made: ids.length, changed: 0, wrong: 0 }); setLinking(false); useStore.getState().pushToast({ title: `${n} contacts came in`, variant: 'success' }); }, 1600); }}>{linking ? 'Connecting...' : 'Connect HubSpot'}</Button></Way>
        </div>
        <TellUs onStart={start} />
        <h2 className="mt-10 border-t border-line pt-10 text-15 font-semibold text-ink">Import history</h2><p className="mb-4 mt-1.5 text-sm text-ink-gray">Track import progress, results, and errors.</p>
        <div className="rounded border border-line">
          <div className="flex gap-3 p-2"><Pick name="Source" value={f.source} options={['File', 'HubSpot']} onPick={(source) => setF({ ...f, source })} /><Pick name="Status" value={f.status} options={['Completed']} onPick={(status) => setF({ ...f, status })} /><Pick name="Date" value={f.when} options={Object.keys(TIMES)} onPick={(when) => setF({ ...f, when })} /></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-ink">{([['Source', 'source'], ['Imported by'], ['Status'], ['Objects', 'what'], ['Records', 'count'], ['Errors', 'wrong'], ['Started (EST)', 'at'], ['Completed (EST)', 'at'], ['Actions']] as [string, By?][]).map(([h, by]) => <th key={h} className="h-9 border-y border-r border-line px-3 font-semibold last:border-r-0">{by ? <button type="button" onClick={() => turn(by)} aria-label={`Sort by ${h}`} className="flex min-h-[34px] w-full items-center justify-between gap-1">{h}{sort.by === by ? sort.up ? <ArrowUp size={13} className="text-brand" /> : <ArrowDown size={13} className="text-brand" /> : <ChevronsUpDown size={13} className="text-ink-gray" />}</button> : h}</th>)}</tr></thead>
            <tbody>{rows.map((c) => <tr key={c.id} className="[&>td]:h-[37px] [&>td]:border-b [&>td]:border-r [&>td]:border-line [&>td]:px-3 [&>td:last-child]:border-r-0"><td className="font-semibold text-ink">{c.source}</td><td><span className="flex items-center gap-2"><Avatar quiet name={me} size="xs" />{me}</span></td><td><span className="rounded bg-[#ecfdf3] px-1.5 py-0.5 text-[#067647]">Completed</span></td><td>{c.what}</td><td>{c.count}</td><td>{c.wrong}</td><td>{dayYear(c.at)}, {clock(c.at)}</td><td>{dayYear(c.at)}, {clock(c.at)}</td><td><span className="flex justify-center gap-2"><button aria-label="How it went" title={`${c.count} of ${c.count + c.wrong} came in`} onClick={() => s.pushToast({ title: `${c.count} of ${c.count + c.wrong} came in${c.wrong ? '' : ', no errors'}`, description: `${c.made} new, ${c.changed} updated${c.wrong ? `, ${c.wrong} left out` : ''}`, variant: 'success' })} className="hover:text-brand"><BarChart2 size={15} /></button><button aria-label="Who came in" title="Who came in" onClick={() => setLook(look === c.id ? null : c.id)} className="hover:text-brand"><Eye size={15} /></button></span></td></tr>)}</tbody></table></div>
          {rows.length === 0 && <p className="py-10 text-center text-sm text-ink-gray">{f.when || f.source ? 'Nothing was imported in that time from there.' : 'Nothing was imported yet.'}</p>}
          {came.filter((c) => c.id === look).map((c) => { const there = records(s, c.object).filter((r) => c.ids.includes(r.id)); return <div key={c.id}><ImportStats count={c.count + c.wrong} made={c.made} changed={c.changed} there={there.length} /><div className="flex flex-wrap gap-2 border-t border-line p-3">{there.slice(0, 40).map((r) => <button key={r.id} onClick={() => { if (c.object === 'contacts') { setView('contacts'); openContact(r.id); } else go(...(placeOf(c.object, r.id) as Parameters<typeof go>)); }} className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-sm text-ink hover:border-brand"><Avatar quiet name={r.name} size="xs" />{r.name}</button>)}</div></div>; })}
        </div>
      </div>
    );
  }

  const objects: [string, string, string, LucideIcon][] = [['contacts', 'Contacts', 'Contains contact records and their associated details.', Users], ['deals', 'Opportunities', 'Includes deals, their stages, statuses, and pipeline progress.', Target], ['companies', 'Companies', 'Contains businesses, their details, and associated contact information.', Building2], ...s.lists.map((l): [string, string, string, LucideIcon] => [l.id, l.many, `${l.fields.slice(0, 4).map((x) => x.name).join(', ')} and more.`, iconOf(l.icon)])];
  const count = sheet?.rows.length ?? 0, ready = step === 1 ? !!sheet : step === 2 ? map.some((x) => x !== SKIP) : true;
  const next = () => { if (step < 3 || !sheet) return setStep(step + 1); const x = bringSheet(what, sheet, map, how); keep('File', what, many, x); s.pushToast({ title: `${x.ids.length} ${many.toLowerCase()} came in`, description: [x.changed ? `${x.changed} of them were here and are up to date now` : '', x.wrong ? `${x.wrong} left out: ${need(what)} is missing` : ''].filter(Boolean).join('. ') || undefined, variant: 'success' }); setStep(null); };
  const seen = map.flatMap((id, i) => (id === SKIP ? [] : [[ways.find((x) => x.id === id)?.label ?? '', i] as const])).slice(0, 6);
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="min-h-0 flex-1 overflow-auto px-[22px] pb-6">
        <h1 className="mt-6 text-[22px] font-medium text-ink">Imports</h1><p className="mt-1.5 text-sm text-ink-gray">Import contacts, opportunities and custom objects</p>
        <ol className="mt-5 flex max-w-[1200px] gap-3 px-2">{STEPS.map(([name, line], i) => <li key={name} aria-current={step === i ? 'step' : undefined} className={cx('min-w-0', i < 3 && 'flex-1')}><span className="flex items-center gap-2.5 text-15 font-medium"><i className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm not-italic', step === i ? 'border-brand bg-brand text-white' : i < step ? 'border-brand text-brand' : 'border-line-strong text-ink-subtle')}>{i < step ? <Check size={14} /> : i + 1}</i><span className={step === i ? 'text-ink' : 'text-ink-subtle'}>{name}</span>{i < 3 && <span className={cx('h-px min-w-4 flex-1', i < step ? 'bg-brand' : 'bg-line-strong')} />}</span><span className={cx('mt-1.5 hidden pl-[38px] text-13 sm:block', step === i ? 'text-ink-strong' : 'text-ink-subtle')}>{line}</span></li>)}</ol>

        {step === 0 && <section className="mt-6 rounded-lg border border-line shadow-card"><h2 className="border-b border-line px-6 py-5 text-15 font-medium text-ink">Select objects to import</h2><div className="grid gap-2 p-6 sm:grid-cols-2 lg:grid-cols-3">{objects.map(([id, name, line, Icon]) => <label key={id} className={cx('flex min-h-[92px] items-center gap-3 rounded-lg border p-4', id === what ? 'border-brand ring-4 ring-brand/15' : 'border-line', 'cursor-pointer')}><span className="grid h-7 w-8 shrink-0 place-items-center border-r border-line pr-2 text-brand"><Icon size={16} /></span><span className="min-w-0 flex-1"><span className="block text-15 font-medium text-ink">{name}</span><span className={cx('mt-0.5 block text-xs leading-4', id === what ? 'text-brand-link' : 'text-ink-gray')}>{line}</span></span><input type="checkbox" className="tick" checked={id === what} onChange={() => { setWhat(id); setSheet(null); }} /></label>)}</div></section>}

        {step === 1 && <section className="mx-auto mt-6 max-w-[786px] rounded-lg border border-line shadow-card"><div className="border-b border-line px-6 py-5 sm:px-24"><h2 className="text-15 font-medium text-ink">Upload your file</h2><p className="mt-1 text-xs text-ink-gray">Before uploading, make sure your file is ready to import. <button onClick={() => { const x = sampleOf(s, what); saveTable('sample', [x.headers, ...x.rows.slice(0, 1)]); }} className="font-medium text-brand-link hover:underline">Download a sample file</button></p></div>
          <div className="px-6 py-5 sm:px-24">
            <button data-tour="contacts.importFile" onClick={() => take(sampleOf(s, what))} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); read(e.dataTransfer.files[0]); }} className={cx('flex h-[143px] w-full flex-col items-center justify-center gap-3 rounded-lg border text-center text-13 text-ink-strong', sheet ? 'border-brand bg-brand-soft' : 'border-line-strong hover:border-brand')}>{sheet ? <><FileText size={24} className="text-brand" /><span><b className="block font-medium text-ink">{sheet.name}</b>{count} records, {sheet.headers.length} columns</span></> : <><span className="grid h-14 w-14 place-items-center rounded-full bg-surface-sunken"><CloudUpload size={21} /></span><span><b className="block font-medium">Click to upload or drag and drop</b>CSV (max size 30 MB)</span></>}</button>
            <p className="mt-2 text-xs text-ink-gray">It takes a made-up {many.toLowerCase()} file. <button type="button" onClick={() => pick.current?.click()} className="font-medium text-brand-link hover:underline">Try it with a CSV of your own</button>, it stays on this device.</p><input ref={pick} type="file" accept=".csv,text/csv" aria-label="Your own CSV" className="hidden" onChange={(e) => { read(e.target.files?.[0]); e.target.value = ''; }} />{bad && <p role="alert" className="mt-2 text-13 text-bad">{bad}</p>}
            <label className="mt-6 block text-13 font-medium text-ink-strong">Choose how to import {many.toLowerCase()}<SelectField tall label={`How to import ${many.toLowerCase()}`} className="mt-2 w-full font-normal" value={how} options={[{ value: 'both', label: `Create and update ${many.toLowerCase()}` }, { value: 'new', label: `Create new ${many.toLowerCase()} only` }, { value: 'old', label: `Update existing ${many.toLowerCase()} only` }]} onChange={(v) => setHow(v as How)} /></label>
          </div></section>}

        {step === 2 && <section className="mt-6 rounded-lg border border-line shadow-card"><h2 className="border-b border-line px-6 py-5 text-15 font-medium text-ink">Map columns to fields</h2><div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-13 text-ink">{['Mapped', 'Column header in file', 'Preview information', 'Kleegr field'].map((h) => <th key={h} className="h-10 border-b border-line px-6 font-semibold">{h}</th>)}</tr></thead><tbody>{sheet?.headers.map((h, i) => <tr key={i} data-id={h} className="[&>td]:h-14 [&>td]:border-b [&>td]:border-line [&>td]:px-6"><td>{map[i] !== SKIP ? <CheckCircle2 size={18} className="text-good" /> : <X size={18} className="text-ink-subtle" />}</td><td className="font-medium text-ink">{h}</td><td className="max-w-[280px] truncate text-ink-gray">{sheet.rows.find((r) => r[i])?.[i]}</td><td><SelectField label={`Field for ${h}`} className="w-60" value={map[i]} options={ways.map((x) => ({ value: x.id, label: x.label }))} onChange={(v) => setMap(map.map((x, k) => (k === i ? v : x === v && v !== SKIP ? SKIP : x)))} /></td></tr>)}</tbody></table></div></section>}

        {step === 3 && <section className="mt-6 rounded-lg border border-line shadow-card"><h2 className="border-b border-line px-6 py-5 text-15 font-medium text-ink">Review and confirm import</h2><p className="px-6 pt-5 text-sm text-ink-gray">{count} records, {map.filter((x) => x !== SKIP).length} columns from {sheet?.name}</p><div className="overflow-x-auto p-6"><table className="w-full min-w-[640px] border border-line text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-13 text-ink">{seen.map(([h]) => <th key={h} className="h-10 border-b border-line px-4 font-semibold">{h}</th>)}</tr></thead><tbody>{sheet?.rows.slice(0, 8).map((r, k) => <tr key={k} className="[&>td]:h-10 [&>td]:border-b [&>td]:border-line [&>td]:px-4">{seen.map(([h, i], n) => <td key={h} className={n ? undefined : 'font-medium text-ink'}>{r[i]}</td>)}</tr>)}</tbody></table></div></section>}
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
