import { useState } from 'react';
import { FileUp } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Head, Panel, Seg, Tick } from './bits';
import { readList, type Found, type What } from './importRead';
import { act, useField } from './useField';
import { cash, many, span } from './words';

const SHOW: Record<What, string> = { service: 'Deep cleaning, $180, 2h', product: 'Extra filter, $28', staff: 'Dovid Klein, Technician, (845) 555-0147' };
const WORD: Record<What, [string, string]> = { service: ['service', 'services'], product: ['add-on', 'add-ons'], staff: ['person', 'people'] };

/** A list from a spreadsheet, pasted or as a .csv: first he sees what was read, then it goes in. */
export function Import({ onShow }: { onShow: (tab: string) => void }) {
  const d = useField(), [what, setWhat] = useState<What>('service'), [text, setText] = useState(''), [out, setOut] = useState<string[]>([]), [field, setField] = useState(true), [done, setDone] = useState<{ what: What; fresh: number; same: number } | null>(null);
  const found = readList(text, what), low = (s: string) => s.trim().toLowerCase(), there = (x: Found) => (what === 'staff' ? d.users.find((u) => u.status !== 'disabled' && low(u.name) === low(x.name)) : d.products.find((p) => (p.kind ?? 'product') === what && low(p.name) === low(x.name))), pick = found.filter((x) => !out.includes(low(x.name)));
  const put = () => {
    let fresh = 0, same = 0;
    for (const x of [...pick].reverse()) {
      const was = there(x); if (was) same++; else fresh++;
      if (what === 'staff') { const p = { ...(x.title ? { title: x.title } : {}), ...(x.phone ? { phone: x.phone } : {}), ...(x.email ? { email: x.email } : {}) }; if (was) act().updateStaff(was.id, p); else act().addStaff({ name: x.name, field, ...p }); continue; }
      const p = { ...(x.price !== undefined ? { price: x.price } : {}), ...(x.about ? { about: x.about } : {}), ...(x.category ? { category: x.category } : {}), ...(what === 'service' && x.minutes ? { minutes: x.minutes } : {}) }; if (was) act().updateProduct(was.id, p); else act().addProduct({ name: x.name, kind: what, category: what === 'service' ? 'Services' : 'Products', ...p });
    }
    setDone({ what, fresh, same }); setText(''); setOut([]);
  };
  const file = async (f?: File) => { if (f) { setText(await f.text()); setDone(null); setOut([]); } }, n = pick.length, words = WORD[what];
  const more = (x: Found) => (what === 'staff' ? [x.title, x.phone, x.email] : [x.price === undefined ? 'No price' : cash(x.price), what === 'service' && (x.minutes ? span(x.minutes) : '1h'), x.category, x.about]).filter(Boolean).join(' · ');
  return (
    <div className="max-w-[860px]" data-tour="field.import">
      <Head title="Import" sub="From a spreadsheet: copy the lines and paste them, or choose a .csv file" />
      <Panel>
        <Seg value={what} onChange={(v) => { setWhat(v); setOut([]); setDone(null); }} options={[{ value: 'service', label: 'Services' }, { value: 'product', label: 'Add-ons' }, { value: 'staff', label: 'Staff' }]} tour="field.import.what" />
        <label className="mt-4 block text-sm font-medium text-ink">One in a line<textarea data-tour="field.import.text" className="field mt-1.5 h-36 resize-none rounded-lg px-3 py-2 font-normal leading-[22px]" value={text} placeholder={SHOW[what]} onChange={(e) => { setText(e.target.value); setDone(null); }} /></label>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-13 text-ink-gray"><span>{what === 'staff' ? 'Name, what they do, phone, email' : what === 'service' ? 'Name, price, duration, description' : 'Name, price, description'}. A line with the heads on top may be there.</span><label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs hover:bg-surface-sunken"><FileUp size={16} />Choose a file<input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" className="sr-only" data-tour="field.import.file" onChange={(e) => { void file(e.target.files?.[0]); e.target.value = ''; }} /></label></div>
        {found.length > 0 && <div className="mt-5 border-t border-line pt-4"><h3 className="mb-2 text-sm font-semibold text-ink">{many(found.length, 'line')} read</h3>
          <ul className="max-h-[320px] divide-y divide-line overflow-y-auto rounded-lg border border-line" data-tour="field.import.found">{found.map((x, i) => { const was = there(x), k = low(x.name); return <li key={`${k}${i}`} className="flex items-center gap-3 px-3.5 py-2"><Tick on={!out.includes(k)} onChange={(on) => setOut((l) => (on ? l.filter((y) => y !== k) : [...l, k]))} className="min-w-0 flex-1"><b className="block truncate font-medium text-ink">{x.name}</b><span className="block truncate text-13 text-ink-gray">{more(x)}</span></Tick>{was && <span className="shrink-0 rounded-full bg-warn-soft px-2 text-xs font-medium leading-[22px] text-warn">Already there, gets changed</span>}</li>; })}</ul>
          <div className="mt-4 flex flex-wrap items-center gap-4">{what === 'staff' && <Tick on={field} onChange={setField}>They go out to customers</Tick>}<Button className="ml-auto" disabled={!n} data-tour="field.import.go" onClick={put}>Import {n} {n === 1 ? words[0] : words[1]}</Button></div></div>}
        {text.trim() && !found.length && <p className="mt-4 text-sm text-warn">No name found in these lines.</p>}
        {done && <p role="status" className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-good-soft px-3.5 py-2.5 text-sm text-good"><span className="flex-1">{[done.fresh && `${done.fresh} new`, done.same && `${done.same} changed`].filter(Boolean).join(', ')}.</span><button type="button" data-tour="field.import.show" className="font-semibold hover:underline" onClick={() => onShow(done.what === 'staff' ? 'staff' : done.what === 'service' ? 'services' : 'addons')}>Show them</button></p>}
      </Panel>
    </div>
  );
}
