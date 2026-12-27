/** What drops from the small signs under the box: smiles, ready answers, links, values. And the windows behind "Send Later" and the dollar. */
import { useState } from 'react';
import { ArrowLeft, ChevronRight, Eye, Paperclip, Plus, Search, Trash2 } from 'lucide-react';
import { num } from '@/assistant/num';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Choose, OldFoot, Win } from '@/components/ui/Pop';
import { cx, fullName, moneyCents } from '@/utils';
import { filled, valuesFor } from './values';

const SMILES = ['👍', '😊', '🎉', '✅', '👋', '🙌', '🙏', '⏰', '📍', '🔧', '⭐', '💙'];
const BOX = 'animate-pop absolute bottom-full left-0 z-30 mb-1 rounded border border-line bg-surface shadow-pop';
const Find = ({ hint, q, set }: { hint: string; q: string; set: (w: string) => void }) => <label className="m-2 flex h-7 shrink-0 items-center gap-1.5 rounded border border-line-strong px-2"><Search size={14} className="text-ink-strong" /><input value={q} onChange={(e) => set(e.target.value)} placeholder={hint} aria-label={hint} className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none" /></label>;

export type Tool = 'smile' | 'ready' | 'link' | 'value' | 'pen';
export function ToolBox({ tool, contact, put }: { tool: Tool; contact: Contact; put: (words: string, files?: string[]) => void }) {
  const s = useStore.getState(), [q, setQ] = useState(''), [group, setGroup] = useState(''), w = q.trim().toLowerCase(), site = `https://${(s.account.website || 'your-site.example').replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  if (tool === 'smile') return <div data-pop className={cx(BOX, 'grid w-[264px] grid-cols-6 p-1.5')}>{SMILES.map((x) => <button key={x} type="button" onClick={() => put(x)} className="grid h-10 place-items-center rounded text-lg hover:bg-surface-sunken">{x}</button>)}</div>;
  if (tool === 'link') return <div data-pop className={cx(BOX, 'w-[309px] p-1.5')}>{s.links.map((l) => <button key={l.id} type="button" onClick={() => put(l.to.startsWith('http') ? l.to : site + l.to)} className="block w-full rounded px-2 py-1.5 text-left hover:bg-surface-sunken"><span className="block text-[13.5px] font-medium text-ink">{l.name}</span><span className="block truncate text-xs text-ink-gray">{site.replace('https://', '')}{l.to}</span></button>)}{!s.links.length && <p className="px-2 py-3 text-13 text-ink-gray">No trigger links available</p>}</div>;
  if (tool === 'ready') {
    const l = s.snippets.filter((x) => !w || `${x.name} ${x.body}`.toLowerCase().includes(w));
    return <div data-pop style={{ width: 'min(622px, calc(100cqw - 40px))' }} className={cx(BOX, 'flex max-h-[440px] w-[300px] flex-col')}><Find hint="Search Snippet/Folder" q={q} set={setQ} /><div className="min-h-0 flex-1 overflow-y-auto pb-1">{l.map((x) => <button key={x.id} type="button" onClick={() => put(filled(x.body, contact, s), x.files)} className="block h-[56px] w-full border-b border-line px-3 text-left last:border-0 hover:bg-surface-sunken"><span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-ink"><span className="truncate">{x.name}</span>{!!x.files?.length && <Paperclip size={12} aria-label="With a file" className="shrink-0 text-ink-gray" />}</span><span className="block truncate text-[13.5px] text-ink-muted">{x.body}</span></button>)}{!l.length && <p className="px-3 py-4 text-13 text-ink-gray">Nothing with that name</p>}</div></div>;
  }
  const all = valuesFor(contact, s), shown = w ? all.flatMap(([, l]) => l).filter((x) => `${x.name} ${x.key}`.toLowerCase().includes(w)) : all.find(([g]) => g === group)?.[1];
  return (
    <div data-pop className={cx(BOX, 'flex max-h-[298px] w-[309px] flex-col')}>
      <Find hint="Search Custom Values" q={q} set={setQ} />
      {!w && group && <button type="button" onClick={() => setGroup('')} className="flex h-7 shrink-0 items-center gap-1.5 border-b border-line px-2 pb-1 text-left text-[13.5px] font-medium text-ink"><ArrowLeft size={14} className="text-brand" />{group}</button>}
      <div className="min-h-0 flex-1 overflow-y-auto pb-1">
        {shown ? shown.map((x) => <button key={x.key} type="button" title={x.is} onClick={() => put(x.key)} className="block h-[42px] w-full px-2 text-left hover:bg-surface-sunken"><span className="block truncate text-[13.5px] leading-5 text-ink">{x.name}</span><span className="block truncate text-[11px] leading-3 text-ink-gray">{x.key}</span></button>)
          : all.map(([g]) => <button key={g} type="button" onClick={() => setGroup(g)} className="flex h-7 w-full items-center justify-between px-2 text-left text-[13.5px] text-ink-strong hover:bg-surface-sunken">{g}<ChevronRight size={14} className="text-brand" /></button>)}
        {shown && !shown.length && <p className="px-2 py-3 text-13 text-ink-gray">Nothing with that name</p>}
      </div>
    </div>);
}

const two = (n: number) => String(n).padStart(2, '0'), local = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`; };
export function SendLater({ onClose, onSend }: { onClose: () => void; onSend: (at: number) => void }) {
  const morning = () => { const d = new Date(Date.now() + 86_400_000); if (d.getDay() === 6) d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.getTime(); }, [at, setAt] = useState(() => local(morning())), t = +new Date(at), quick: [string, number][] = [['In one hour', Date.now() + 3_600_000], [`${new Date(morning()).toLocaleDateString('en-US', { weekday: 'long' })} at 9:00 AM`, morning()]];
  return (
    <Win title="Send Later" line="It goes out by itself at the time you pick." width={440} onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={!(t > Date.now())} onClick={() => onSend(t)}>Schedule</OldFoot></>}>
      <div className="mb-4 flex flex-wrap gap-2">{quick.map(([w, x]) => <button key={w} type="button" onClick={() => setAt(local(x))} className={cx('h-9 rounded-lg border px-3 text-sm font-medium', local(x) === at ? 'border-[#84adff] bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{w}</button>)}</div>
      <label className="mb-2 block text-sm font-medium text-ink-strong">Date and time<input type="datetime-local" value={at} min={local(Date.now())} onChange={(e) => e.target.value && setAt(e.target.value)} className="field mt-1.5 h-10" /></label>
    </Win>);
}

interface Line { product: string; name: string; price: string }
/** "Request Payment": what for and how much, as an invoice that goes to the customer. */
export function RequestPayment({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const products = useStore((s) => s.products), account = useStore((s) => s.account), { addInvoice, sendInvoice, pushToast } = useStore.getState();
  const [lines, setLines] = useState<Line[]>([{ product: '', name: '', price: '' }]), [off, setOff] = useState<string | null>(null), [tax, setTax] = useState<string | null>(null), [due, setDue] = useState(() => local(Date.now() + 14 * 86_400_000).slice(0, 10)), [look, setLook] = useState(false);
  const put = (i: number, p: Partial<Line>) => setLines(lines.map((x, n) => (n === i ? { ...x, ...p } : x))), good = lines.filter((l) => (num(l.price) ?? 0) > 0), sub = good.reduce((n, l) => n + (num(l.price) ?? 0), 0), less = Math.min(sub, num(off ?? '') ?? 0), rate = num(tax ?? '') ?? 0, plus = Math.round((sub - less) * rate) / 100, total = sub - less + plus, days = Math.max(0, Math.round((+new Date(`${due}T12:00`) - Date.now()) / 86_400_000));
  const send = () => {
    const inv = addInvoice({ contactId: contact.id, name: good[0].name || 'Payment', dueInDays: days, items: [...good.map((l) => ({ name: l.name || 'Payment', unitPrice: num(l.price) ?? 0, ...(l.product ? { productId: l.product } : {}) })), ...(less ? [{ name: 'Discount', unitPrice: -less }] : [])], ...(tax !== null ? { tax: rate ? { name: 'Tax', rate } : null } : {}) });
    sendInvoice(inv.id); pushToast({ title: `Invoice sent to ${contact.firstName || contact.lastName}`, variant: 'success' }); onClose();
  };
  const cell = 'h-[30px] w-full min-w-0 rounded border border-line-strong bg-surface px-2 text-sm text-ink outline-none focus:border-[#528bff]', sum = (words: string, n: number, strong?: boolean) => <p className={cx('flex items-center justify-between py-1.5 text-sm text-ink', strong && 'font-medium')}><span>{words}</span><span className="w-[140px]">{moneyCents(n)}</span></p>;
  const add = (words: string, v: string | null, set: (x: string | null) => void, unit: string) => (v === null ? <button type="button" onClick={() => set('')} className="block py-0.5 text-[13.5px] text-brand-link hover:underline">{words}</button> : <p className="flex items-center gap-2 py-1 text-sm text-ink">{words.replace('Add ', '')}<input autoFocus inputMode="decimal" value={v} onChange={(e) => set(e.target.value)} aria-label={words.replace('Add ', '')} placeholder={unit} className={cx(cell, '!w-20')} /><button type="button" aria-label={`Take the ${words.replace('Add ', '').toLowerCase()} off`} onClick={() => set(null)} className="text-ink-gray"><Trash2 size={14} /></button></p>);
  return (
    <Win title="Request Payment" width={700} onClose={onClose} footer={<><button type="button" disabled={!good.length} onClick={() => setLook(!look)} className="mr-auto flex h-9 items-center gap-1.5 rounded bg-[#eff4ff] px-3.5 text-sm font-medium text-brand-link disabled:opacity-60"><Eye size={15} />{look ? 'Back' : 'Preview'}</button><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={!(total > 0)} onClick={send}>Send</OldFoot></>}>
      {look ? <div className="mx-auto max-w-[420px] rounded-lg border border-line p-5 shadow-xs"><p className="text-lg font-semibold text-ink">{account.name}</p><p className="mb-4 text-13 text-ink-gray">For {fullName(contact)}, due {new Date(`${due}T12:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>{good.map((l, i) => <p key={i} className="flex justify-between border-t border-line py-2 text-sm text-ink"><span>{l.name || 'Payment'}</span>{moneyCents(num(l.price) ?? 0)}</p>)}{less > 0 && <p className="flex justify-between border-t border-line py-2 text-sm text-ink"><span>Discount</span>-{moneyCents(less)}</p>}{plus > 0 && <p className="flex justify-between border-t border-line py-2 text-sm text-ink"><span>Tax</span>{moneyCents(plus)}</p>}<p className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink"><span>Amount Due</span>{moneyCents(total)}</p></div> : <>
        <p className="mb-4 text-13 leading-5 text-ink-muted">The details that you add below will be added to an invoice link that you can send to {fullName(contact)}. Invoices are created within our system and you can track the status of payments in Invoices.</p>
        <div className="rounded border border-line"><p className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_84px_56px] gap-2 bg-[#f9fafb] px-2 py-2 text-xs text-ink-muted"><span>Item</span><span>Price</span><span>Subtotal</span><span /></p>
          {lines.map((l, i) => <div key={i} className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_84px_56px] items-center gap-2 px-2 py-2.5"><Choose label="Select Product" hint="Select Product" className="[&>button]:h-[30px] [&>button]:min-h-0 [&>button]:rounded [&>button]:border-line-strong" value={l.product} options={products.map((p) => ({ value: p.id, label: p.name }))} onPick={([v]) => { const p = products.find((x) => x.id === v); put(i, { product: v, name: p?.name ?? '', price: String(p?.price ?? '') }); }} /><span className="flex min-w-0"><input inputMode="decimal" value={l.price} onChange={(e) => put(i, { price: e.target.value })} placeholder="0" aria-label="Price" className={cx(cell, 'rounded-r-none')} /><span className="hidden h-[30px] items-center rounded-r border border-l-0 border-line-strong px-2 text-13 text-ink sm:flex">USD</span></span><span className="text-sm text-ink">{moneyCents(num(l.price) ?? 0)}</span><span className="flex gap-1.5 text-ink-strong"><button type="button" aria-label="Take this item off" onClick={() => setLines(lines.length > 1 ? lines.filter((_, n) => n !== i) : [{ product: '', name: '', price: '' }])}><Trash2 size={15} /></button><button type="button" aria-label="One more item" onClick={() => setLines([...lines, { product: '', name: '', price: '' }])}><Plus size={17} /></button></span></div>)}</div>
        <div className="mt-3">{sum('Subtotal', sub)}{add('Add Discount', off, setOff, '$ 0')}{add('Add Tax', tax, setTax, '% 0')}<div className="mt-2 border-t border-line pt-1">{sum('Amount Due', total, true)}</div></div>
        <label className="mt-3 block w-[206px] text-sm text-ink-strong">Invoice Due Date <span className="text-bad">*</span><input type="date" value={due} onChange={(e) => e.target.value && setDue(e.target.value)} className={cx(cell, 'mt-1.5 h-9')} /></label>
      </>}
    </Win>);
}
