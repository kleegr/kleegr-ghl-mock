/** One screen to write an invoice or an estimate, with the paper beside it. Also one price paid in parts, and what repeats. */
import { useMemo, useState, type ReactNode } from 'react';
import { AlignLeft, Copy, Ellipsis, Minus, Palette, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { chargeOf, taxNow } from '@/store/commerce';
import { cameIn, depositOn, nextEstimate, nextInvoice, taxOf } from '@/store/money';
import { hasProducts, linesOf, sumOf } from '../lib/pieces';
import { amountsOf, cardOnFile, partsOf, planTrouble, taxBase } from '@/store/payplan';
import { fieldsOf, fieldsOn } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import { DAY, weekday } from '@/data/hours';
import type { ID, Invoice, InvoiceLineItem, LateFee, PayPlan, Repeat } from '@/types';
import { cx } from '@/utils';
import { cash, EVERY, fieldDay, fromField } from '../lib/words';
import { CustomerField } from './CustomerField';
import { Customize } from './Customize';
import { BusinessWindow } from './BusinessWindow';
import { Files, LineAbout } from './Extras';
import { AREA, Dots, FIELD, Label } from './parts';
import { isOff, Sheet } from './Sheet';
import { Part, Writing } from './Writing';

export interface FormStart { kind: 'invoice' | 'estimate'; /** change this one */ id?: ID; contactId?: ID; /** the estimate it's made out of */ from?: ID; /** the signed paper it's for */ paper?: ID; /** what he kept to start from */ template?: ID; parts?: boolean; every?: Invoice['recurring'] }
interface LineIn { name: string; qty: string; price: string; productId?: ID; /** Not there = the box isn't open. */ about?: string; photos?: string[]; noTax?: boolean; sizeId?: ID }
interface PartIn { id: ID; label: string; share: number; day: string }
interface PlanIn { by: PayPlan['by']; parts: PartIn[] }
const EMPTY: LineIn = { name: '', qty: '1', price: '' };
const inDays = (n: number) => fieldDay(weekday(Date.now() + n * DAY));
const daysUntil = (day: string) => (+fromField(day) - Date.now()) / DAY;
const partId = () => `part_${Math.random().toString(36).slice(2, 8)}`;
const evenly = (n: number): PartIn[] => Array.from({ length: n }, (_, i) => ({ id: partId(), label: i ? '' : 'Deposit', share: 100 / n, day: inDays(i * 30) }));
const toPlan = (p: PlanIn): PayPlan => ({ by: p.by, parts: p.parts.map((x) => ({ id: x.id, name: x.label.trim() || undefined, share: x.share, dueAt: fromField(x.day).toISOString() })) });
const fromPlan = (p: PayPlan): PlanIn => ({ by: p.by, parts: p.parts.map((x) => ({ id: x.id, label: x.name ?? '', share: x.share, day: fieldDay(x.dueAt) })) });
const round = (n: number) => Math.round(n * 100) / 100;

/** "Discount, 10%": it was put in in percent. */
const OFF = /^Discount, ([\d.]+)%$/;
const rateOf = (x: { tax: number; subtotal: number }) => Math.round((x.tax / x.subtotal) * 1e5) / 1e3;
export function BillForm({ start, onClose, onSaved }: { start: FormStart; onClose: () => void; onSaved: (kind: 'invoice' | 'estimate', id: ID, send: boolean) => void }) {
  const { kind } = start, invoice = kind === 'invoice', s = useStore.getState(), old = start.id ? (invoice ? s.invoices : s.estimates).find((x) => x.id === start.id) : undefined, from = start.from ? s.estimates.find((x) => x.id === start.from) : undefined, paper = s.papers.find((x) => x.id === start.paper), kept = s.billTemplates.find((x) => x.id === start.template), about = paper?.title.replace(/^(Agreement|Extra), /, '') ?? '', title0 = about && about[0].toUpperCase() + about.slice(1);
  const base = old ?? from ?? (paper && { contactId: paper.contactId, name: title0, note: undefined, lineItems: (paper.pieces && hasProducts(paper.pieces) && sumOf(paper.pieces) === paper.value ? linesOf(paper.pieces) : [{ productId: '', name: title0, qty: 1, unitPrice: paper.value ?? 0 }]) as InvoiceLineItem[] }) ?? (kept && { contactId: '', name: kept.name, note: kept.note, lineItems: kept.items });
  const commerce = useStore((x) => x.commerce), account = useStore((x) => x.account), contacts = useStore((x) => x.contacts), products = useStore((x) => x.products), toast = useStore((x) => x.pushToast), bill = account.billing;
  const [contactId, setContact] = useState(base?.contactId ?? start.contactId ?? ''), [name, setName] = useState(base?.name ?? ''), [note, setNote] = useState(base?.note ?? (old ? '' : bill?.note ?? ''));
  const [lines, setLines] = useState<LineIn[]>(() => base?.lineItems.filter((l) => !isOff(l)).map((l) => ({ name: l.name, qty: String(l.qty), price: String(l.unitPrice), productId: l.productId || undefined, about: l.about ?? (l.photos?.length ? '' : undefined), photos: l.photos, noTax: l.noTax, sizeId: l.sizeId })) ?? [EMPTY]);
  const [until, setUntil] = useState(() => (old ? fieldDay('dueAt' in old ? old.dueAt : old.validUntil) : inDays(invoice ? bill?.dueDays ?? 14 : 30))), [every, setEvery] = useState<Invoice['recurring'] | ''>((old as Invoice | undefined)?.recurring ?? start.every ?? '');
  const first = old?.number ?? (invoice ? nextInvoice(s.invoices) : nextEstimate(s.estimates)), [no, setNo] = useState(() => first.replace(/\D/g, '')), [issued, setIssued] = useState(() => fieldDay(old?.issuedAt ?? Date.now())), [picking, setPicking] = useState(!contactId);
  const [offBy, setOffBy] = useState<'$' | '%'>(() => (base?.lineItems.some((l) => OFF.test(l.name)) ? '%' : '$')), [off, setOff] = useState<string | null>(() => { const l = base?.lineItems.filter(isOff) ?? [], share = l.length === 1 && l[0].name.match(OFF)?.[1]; return share || l.length ? share || String(round(l.reduce((t, x) => t - x.qty * x.unitPrice, 0))) : null; }), always = taxNow(commerce), [rate, setRate] = useState<string | null>(() => { const x = old ?? from; return x ? (x.taxed ? String(x.taxed.rate) : x.tax ? String(rateOf(x)) : null) : always ? String(always.rate) : null; });
  const [terms, setTerms] = useState(() => !!note), [repeat, setRepeat] = useState(() => !!every);
  const oldBill = invoice ? old as Invoice | undefined : undefined, oldPrice = invoice ? from : (old as typeof from), [late, setLate] = useState<LateFee | null>(() => (oldBill ? oldBill.late : bill?.late) ?? null), [tips, setTips] = useState(() => !!(oldBill ? oldBill.tips : bill?.tips)), [files, setFiles] = useState<string[] | null>(() => { const l = (old ?? from)?.files; return l?.length ? l : null; }), [thenBill, setThenBill] = useState(() => !!oldPrice?.thenBill), [making, setMaking] = useState<'look' | 'business' | null>(null);
  const billFields = useStore((x) => x.billFields), mine = fieldsOf(billFields, kind), [own, setOwn] = useState<Record<ID, string>>(() => (old ?? from)?.fields ?? {}), [plan, setPlan] = useState<PlanIn | null>(() => (base && 'plan' in base && base.plan ? fromPlan(base.plan) : start.parts ? { by: 'percent', parts: evenly(3) } : null)), [rule, setRule] = useState<Repeat>(() => (old as Invoice | undefined)?.repeat ?? {}), [startDay, setStartDay] = useState(() => fieldDay((old as Invoice | undefined)?.repeat?.from ?? Date.now())), later = repeat && !old?.sentAt && startDay > fieldDay(Date.now()), invoices = useStore((x) => x.invoices), onFile = cardOnFile({ invoices, contacts }, contactId);

  const goods = lines.filter((l) => l.name.trim() || l.price).map((l) => ({ name: l.name.trim() || 'Item', qty: Number(l.qty) || 0, unitPrice: Number(l.price) || 0, productId: l.productId, about: l.about, photos: l.photos, noTax: l.noTax, sizeId: l.sizeId })), before = goods.reduce((t, l) => t + l.qty * l.unitPrice, 0), less = offBy === '%' ? round((before * Math.min(100, Number(off) || 0)) / 100) : Number(off) || 0;
  const items: (Omit<InvoiceLineItem, 'productId'> & { productId?: ID })[] = [...goods, ...(less > 0 ? [{ name: offBy === '%' ? `Discount, ${Number(off)}%` : 'Discount', qty: 1, unitPrice: -less }] : [])], total = round(items.reduce((t, l) => t + l.qty * l.unitPrice, 0)), same = !!old?.tax && !old.taxed && Number(rate) === rateOf(old) && total === old.subtotal,
    taxed = Number(rate) > 0 ? { name: [old?.taxed, from?.taxed, always, ...commerce.taxes].find((t) => t?.rate === Number(rate))?.name ?? 'Tax', rate: Number(rate) } : null, tax = same ? old!.tax : taxOf(taxBase(items), taxed), keep = same ? undefined : taxed;
  const number = no ? `${invoice ? 'INV' : 'EST'}-${no}` : first, taken = number !== old?.number && (invoice ? s.invoices : s.estimates).some((x) => x.number === number);
  const title = name.trim() || items[0]?.name || (invoice ? 'Invoice' : 'Estimate'), all = round(total + tax), wrong = plan && all > 0 ? planTrouble(all, toPlan(plan)) : '', amounts = useMemo(() => (plan ? amountsOf(all, toPlan(plan)) : []), [all, plan]);
  const missing = !contactId ? 'Choose a customer' : !items.length || !items.every((l) => l.qty > 0) ? 'Put in what it\'s for' : total < 0 ? 'The discount is more than the price' : taken ? `${number} is taken already` : wrong ? wrong : plan && all <= 0 ? 'Put in a price' : repeat && every && rule.until && rule.until < fromField(startDay).toISOString() ? 'It ends before it starts' : old && invoice && total + tax < cameIn(old as Invoice) ? `${cash(cameIn(old as Invoice))} came in already` : '';
  const line = (i: number, p: Partial<LineIn>) => setLines((l) => l.map((x, k) => (k === i ? { ...x, ...p } : x)));
  /** What comes along with a product: Invoice Settings, Product Settings. */
  const aboutOf = (p: { about?: string; sku?: string }) => [commerce.bills.about && p.about, commerce.bills.sku && p.sku && `No. ${p.sku}`].filter(Boolean).join('\n') || undefined;
  /** A name that stands in the price list brings its price along. */
  const lineName = (i: number, v: string) => { const p = products.find((x) => x.name.toLowerCase() === v.trim().toLowerCase()), was = products.find((x) => x.id === lines[i].productId); if (p?.sizes?.length) { sizeOn(i, p.id, p.sizes[0].id); return; } line(i, p ? { name: p.name, productId: p.id, noTax: p.noTax || undefined, sizeId: undefined, ...(lines[i].about === undefined ? { about: aboutOf(p) } : {}), ...(!lines[i].price || Number(lines[i].price) === was?.price ? { price: String(p.price) } : {}) } : { name: v, productId: undefined, sizeId: undefined }); };
  /** One of its prices: "Work boots, size 11". */
  const priced = (id: ID, size?: ID): Partial<LineIn> => { const p = products.find((x) => x.id === id), z = p?.sizes?.find((x) => x.id === size); return p ? { name: z ? `${p.name}, ${z.name}` : p.name, price: String(z?.price ?? p.price), productId: p.id, sizeId: z?.id, noTax: p.noTax || undefined } : {}; };
  const sizeOn = (i: number, id: ID, size: ID) => line(i, { ...priced(id, size), ...(lines[i].about === undefined ? { about: aboutOf(products.find((x) => x.id === id)!) } : {}) });
  const fromList = (w: string) => { const [id, size] = w.split('|'), p = products.find((x) => x.id === id); if (p) setLines((l) => [...l.filter((x) => x.name || x.price), { ...EMPTY, ...priced(id, size), about: aboutOf(p) }]); };

  /** The rule as it's kept: a first day ahead of us waits for it. */
  const goesOn = (send: boolean): Repeat => ({ ...rule, every: (rule.every ?? 1) > 1 ? rule.every : undefined, from: later ? fromField(startDay).toISOString() : undefined, set: later && send ? true : undefined });
  const charge = (id: ID) => { const c = commerce.charges.find((x) => x.id === id); if (c) setLines((l) => [...l.filter((x) => x.name || x.price), { name: c.percent ? `${c.name}, ${c.amount}%` : c.name, qty: '1', price: String(chargeOf(c, total)) }]); };
  const save = (send: boolean) => {
    if (missing) return; let id = start.id ?? ''; const parts = plan ? toPlan(plan) : undefined;
    if (old && invoice) s.updateInvoice(id, { contactId, name: title, items, tax: keep, dueAt: fromField(until).toISOString(), plan: parts, recurring: every || undefined, repeat: every ? goesOn(send) : undefined, note: note.trim() || undefined, ...((old as Invoice).status === 'overdue' && +fromField(until) > Date.now() ? { status: 'sent' as const } : {}) });
    else if (old) s.updateEstimate(id, { contactId, name: title, items, tax: keep, plan: parts, validUntil: fromField(until).toISOString(), note: note.trim() || undefined });
    else if (!invoice) { id = s.addEstimate({ contactId, name: title, items, tax: taxed, plan: parts, note: note.trim() || undefined }).id; s.updateEstimate(id, { validUntil: fromField(until).toISOString() }); }
    else { const x = { contactId, name: title, items, tax: taxed, dueInDays: daysUntil(until), plan: parts, recurring: every || undefined, repeat: every ? goesOn(send) : undefined, note: note.trim() || undefined, jobId: from?.jobId }; id = (s.fromDeposit(depositOn(s.invoices, from?.id)?.id, x) ?? s.addInvoice(x)).id; }
    // a sum far above what this business writes is asked back once: then nothing was made yet, and the form stays
    if (!old && !(invoice ? useStore.getState().invoices : useStore.getState().estimates).some((x) => x.id === id)) return;
    // The number and the day it was written, when he changed them.
    { const more = { ...(number !== first ? { number } : {}), ...(issued !== fieldDay(old?.issuedAt ?? Date.now()) ? { issuedAt: fromField(issued).toISOString() } : {}) }; if (Object.keys(more).length) (invoice ? s.updateInvoice : s.updateEstimate)(id, more); }
    if (kept && !old) s.changeIn('billTemplates', kept.id, { used: kept.used + 1 });
    const said = Object.fromEntries(mine.filter((f) => (own[f.id] ?? f.usual) !== f.usual || own[f.id]).map((f) => [f.id, own[f.id].trim()])), goes = { files: files?.length ? files : undefined, fields: Object.keys(said).length ? said : undefined };
    if (!invoice) s.updateEstimate(id, { ...goes, thenBill: thenBill || undefined });
    else { const at = s.invoices.find((v) => v.id === id); s.updateInvoice(id, { ...goes, late: late ?? undefined, tips: tips || undefined, ...(!late && at?.lateFee ? { lateFee: undefined, items, tax: keep } : {}) }); }
    if (from) s.updateEstimate(from.id, { status: 'invoiced', invoiceId: id }); if (paper && invoice && !old) s.updatePaper(paper.id, { invoiceId: id });
    toast({ title: send && later ? 'It starts by itself' : old ? 'Saved' : invoice ? 'Invoice made' : 'Estimate made', description: send && later ? `${title}, the first one on ${fromField(startDay).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : `${title}, ${cash(all)}`, variant: 'success' }); onSaved(kind, id, send && !later);
  };

  const who = contacts.find((c) => c.id === contactId), word = invoice ? 'invoice' : 'estimate';
  return (
    <Writing
      data-tour="payments.invoiceModal" label={invoice ? 'Invoice name' : 'Estimate name'} name={name} empty={items[0]?.name ?? `New ${word}`} onName={setName} onBack={onClose}
      buttons={<>{missing && <span className="hidden text-13 text-ink-gray xl:inline">{missing}</span>}<Button variant="secondary" size="lg" disabled={!!missing} title={missing || undefined} data-tour="payments.save" onClick={() => save(false)}><Save size={16} />Save</Button><Button size="lg" disabled={!!missing} title={missing || undefined} data-tour="payments.invoiceSubmit" onClick={() => save(true)}>{later ? 'Schedule' : old && old.status !== 'draft' ? 'Send again' : 'Send'}</Button></>}
      left={<>
          <Part title="Business & Customer Information" line={`Add your business and the customer information to this ${word}`}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div><h3 className={SMALL}>Business Information</h3><div className="flex items-start gap-3"><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{account.name}</p><p className="mt-1 text-sm text-ink-muted">{account.phone}</p><p className="truncate text-sm text-ink-muted">{account.website}</p></div><button type="button" aria-label="Edit business details" title="Edit business details" data-tour="payments.editBusiness" onClick={() => setMaking('business')} className={SQUARE}><Pencil size={16} /></button></div></div>
              <div>
                <h3 className={SMALL}>Customer Information</h3>
                {who && !picking
                  ? <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{`${who.firstName} ${who.lastName}`.trim()}</p><p className="mt-1 text-sm text-ink-muted">{who.phone}</p><p className="truncate text-sm text-ink-muted">{who.email}</p></div><button type="button" aria-label="Choose somebody else" title="Choose somebody else" onClick={() => setPicking(true)} className={SQUARE}><Ellipsis size={18} /></button></div>
                  : <CustomerField value={contactId} onChange={setContact} onPicked={() => setPicking(false)} />}
              </div>
            </div>
          </Part>
          <Part title={invoice ? 'Invoice Settings' : 'Estimate Settings'} line={invoice ? 'Add invoice number and dates' : 'Add dates and estimates information'}>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              <Label text={invoice ? 'Invoice Number' : 'Estimate Number'} must className="col-span-2 xl:col-span-1"><span className="flex h-10 overflow-hidden rounded-lg border border-line-strong focus-within:border-brand"><span className="grid w-16 shrink-0 place-items-center border-r border-line-strong text-sm text-ink">{invoice ? 'INV-' : 'EST-'}</span><input inputMode="numeric" value={no} onChange={(e) => setNo(e.target.value.replace(/\D/g, ''))} className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none" />{([[-1, 'One less', Minus], [1, 'One more', Plus]] as const).map(([n, l, I]) => <button key={l} type="button" aria-label={l} disabled={n < 0 && Number(no) < 2} onClick={() => setNo(String(Math.max(1, Number(no) + n)))} className="grid w-8 place-items-center text-ink-strong hover:bg-surface-sunken disabled:opacity-40"><I size={15} /></button>)}</span></Label>
              <Label text="Issue Date" must><input type="date" value={issued} onChange={(e) => e.target.value && setIssued(e.target.value)} className={FIELD} /></Label>
              {!(plan && invoice) && <Label text={invoice ? 'Due Date' : 'Expiry Date'} must><input type="date" value={until} onChange={(e) => e.target.value && setUntil(e.target.value)} className={FIELD} /></Label>}
              {mine.map((f) => <Label key={f.id} text={f.name || 'Your field'}><input data-own={f.id} value={own[f.id] ?? f.usual} onChange={(e) => setOwn({ ...own, [f.id]: e.target.value })} className={FIELD} /></Label>)}
            </div>
          </Part>
          <Part title="Add Products" line={`Choose products from your catalogue or add new products to this ${word}`}>
            <div className="rounded-lg border border-line">
              <div className={cx(GRID, 'hidden rounded-t-lg bg-[#f2f4f7] px-3 py-2.5 text-sm text-ink-strong md:grid')}><span className="pl-2">Item</span><span>Price</span><span>Quantity</span><span className="text-right">Subtotal</span><span /></div>
              {lines.map((l, i) => (
                <div key={i} className={cx(GRID, 'border-b border-line px-3 py-3 last:border-0')}>
                  <input aria-label={`Item ${i + 1}`} list="payments-price-list" value={l.name} placeholder="Item name" onChange={(e) => lineName(i, e.target.value)} className={cx(FIELD, 'col-span-4 md:col-span-1')} />
                  <span className="relative"><span className="pointer-events-none absolute left-3 top-2.5 text-sm text-ink-muted">$</span><input aria-label={`Price ${i + 1}`} type="number" min="0" step="0.01" placeholder="0.00" value={l.price} onChange={(e) => line(i, { price: e.target.value })} className={cx(FIELD, NUMBER, 'pl-6 pr-2 text-right')} /></span>
                  <input aria-label={`Quantity ${i + 1}`} type="number" min="1" step="any" value={l.qty} onChange={(e) => line(i, { qty: e.target.value })} className={cx(FIELD, NUMBER, 'px-2 text-right')} />
                  <span className="text-right text-sm font-semibold text-ink">{cash((Number(l.qty) || 0) * (Number(l.price) || 0))}</span>
                  <span className="flex justify-end">
                    <Dots label={`More for item ${i + 1}`} items={[{ label: l.about === undefined ? 'Add description' : 'Hide description', icon: AlignLeft, onPress: () => line(i, l.about === undefined ? { about: '' } : { about: undefined, photos: undefined }) }, { label: 'Copy this line', icon: Copy, onPress: () => setLines((x) => [...x.slice(0, i + 1), { ...l }, ...x.slice(i + 1)]) }]} />
                    <button type="button" aria-label={`Take out item ${i + 1}`} disabled={lines.length === 1 && !l.name && !l.price} onClick={() => setLines((x) => (x.length > 1 ? x.filter((_, k) => k !== i) : [EMPTY]))} className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken hover:text-bad disabled:opacity-40"><Trash2 size={17} strokeWidth={1.7} /></button>
                    <button type="button" aria-label="Add a line below" onClick={() => setLines((x) => [...x.slice(0, i + 1), EMPTY, ...x.slice(i + 1)])} className="hidden h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken md:grid"><Plus size={18} strokeWidth={1.7} /></button>
                  </span>
                  <div className="col-span-full flex flex-wrap items-center gap-x-5 gap-y-1.5">{l.about === undefined && <button type="button" data-tour="payments.addAbout" onClick={() => line(i, { about: '' })} className="text-sm font-medium text-brand-link hover:underline">Add Description</button>}
                    {((p) => p?.sizes?.length ? <select aria-label={`Which price for item ${i + 1}`} data-tour="payments.lineSize" value={l.sizeId ?? p.sizes[0].id} onChange={(e) => sizeOn(i, p.id, e.target.value)} className="h-8 max-w-[220px] rounded-md border border-line-strong bg-surface px-2 text-sm text-ink-strong">{p.sizes.map((z) => <option key={z.id} value={z.id}>{z.name}, {cash(z.price)}</option>)}</select> : null)(products.find((x) => x.id === l.productId))}
                    {rate !== null && <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted"><input type="checkbox" className="tick" aria-label={`Tax on item ${i + 1}`} checked={!l.noTax} onChange={() => line(i, { noTax: l.noTax ? undefined : true })} />{taxed?.name ?? 'Tax'}{Number(rate) > 0 ? `, ${Number(rate)}%` : ''}</label>}</div>
                  {l.about !== undefined && <LineAbout about={l.about} photos={l.photos ?? []} onAbout={(about) => line(i, { about })} onPhotos={(photos) => line(i, { photos })} />}
                </div>
              ))}
            </div>
            <datalist id="payments-price-list">{products.map((p) => <option key={p.id} value={p.name}>{cash(p.price)}</option>)}</datalist>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Button variant="secondary" size="lg" data-tour="payments.addLine" onClick={() => setLines((l) => [...l, EMPTY])}><Plus size={16} />Add more items</Button>
              <label><span className="sr-only">Add from your services and products</span><select value="" onChange={(e) => fromList(e.target.value)} data-tour="payments.addFromList" className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs"><option value="">Choose from your products</option>{products.flatMap((p) => (p.sizes?.length ? p.sizes.map((z) => <option key={z.id} value={`${p.id}|${z.id}`}>{p.name}, {z.name}, {cash(z.price)}</option>) : [<option key={p.id} value={p.id}>{p.name}, {cash(p.price)}</option>]))}</select></label>
              {commerce.charges.length > 0 && <label className="sm:col-span-2"><span className="sr-only">Add a charge</span><select value="" onChange={(e) => charge(e.target.value)} data-tour="payments.addCharges" className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs"><option value="">Add a charge</option>{commerce.charges.map((c) => <option key={c.id} value={c.id}>{c.name}, {c.percent ? `${c.amount}%` : cash(c.amount)}</option>)}</select></label>}
            </div>
            <dl className="mt-5 text-sm md:pr-12">
              <Row name="Subtotal" strong>{cash(before)}</Row>
              {off === null ? <button type="button" onClick={() => setOff('')} className={LINK}>Add Discount</button> : <Row name="Discount" onOut={() => setOff(null)}><select aria-label="Discount in" data-tour="payments.offBy" value={offBy} onChange={(e) => setOffBy(e.target.value as '$')} className="h-9 rounded-lg border border-line-strong bg-surface px-1.5 text-sm text-ink"><option value="$">$</option><option value="%">%</option></select><Little label="Discount" sign={offBy} value={off} onChange={setOff} /><span className="w-24">- {cash(less)}</span></Row>}
              {rate === null ? <button type="button" onClick={() => setRate('')} className={LINK}>Add Tax</button> : <Row name={taxed?.name ?? 'Tax'} onOut={() => setRate(null)}>{commerce.taxes.length > 1 && <select aria-label="Which tax" value={commerce.taxes.find((t) => t.rate === Number(rate))?.id ?? ''} onChange={(e) => { const t = commerce.taxes.find((x) => x.id === e.target.value); if (t) setRate(String(t.rate)); }} className="h-9 max-w-[130px] rounded-lg border border-line-strong bg-surface px-1.5 text-sm text-ink"><option value="">Own rate</option>{commerce.taxes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}<Little label="Tax in percent" sign="%" value={rate} onChange={setRate} /><span className="w-24">{cash(tax)}</span></Row>}
              <div className="mt-2 border-t border-line pt-3"><Row name="Amount Due" strong>{cash(all)}</Row></div>
              {!plan && !every && <button type="button" data-tour="payments.schedule" onClick={() => setPlan({ by: 'percent', parts: evenly(2) })} className={LINK}>Add Payment Schedule</button>}
            </dl>
            {plan && <div className="mt-4 rounded-lg border border-line p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-ink">Payment Schedule</h3><button type="button" onClick={() => setPlan(null)} className="text-sm font-medium text-brand-link hover:underline">Take it out</button></div><p className="text-sm text-ink-muted">{invoice ? 'One invoice, paid in parts. The customer always sees which one is next.' : 'The first part is asked for when the customer says yes.'}</p><Parts plan={plan} amounts={amounts} total={all} wrong={wrong} onChange={setPlan} /></div>}
          </Part>
          <Part title="Additional Options" line={`Add terms and notes to your ${word}`}>
            <Option label="Terms and Conditions" on={terms} onFlip={() => { setTerms(!terms); if (terms) setNote(''); }} />
            {terms && <Label text="Terms and Conditions" className="mb-3 [&>span]:sr-only"><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Thank you. Questions? Call us." className={AREA} /></Label>}
            {invoice && <><Option label="Charge Late Fees" on={!!late} onFlip={() => setLate(late ? null : { amount: 5, percent: true, days: 7 })} />{late && <LateFields value={late} onChange={setLate} />}<Option label="Include Tipping" on={tips} onFlip={() => setTips(!tips)} /></>}
            <Option label="Add Attachment" on={!!files} onFlip={() => setFiles(files ? null : [])} />{files && <Files files={files} onChange={setFiles} />}
            {!invoice && <Option label="Send Invoice" line="The invoice goes out by itself when the customer says yes." on={thenBill} onFlip={() => setThenBill(!thenBill)} />}
            {invoice && !plan && <><Option label="Repeat this invoice" on={repeat} onFlip={() => { setRepeat(!repeat); setEvery(repeat ? '' : 'monthly'); }} />{repeat && every && <Every value={every} rule={rule} start={startDay} sent={!!old?.sentAt} card={onFile?.last} onStart={setStartDay} onRule={(x) => setRule({ ...rule, ...x })} onChange={(v) => { setEvery(v); if (!v) setRepeat(false); }} />}</>}
          </Part>
      </>}
      right={<><div className="mx-auto mb-4 flex max-w-[640px] items-end justify-between border-b border-line"><span className="-mb-px border-b-2 border-brand pb-2 text-sm font-semibold text-brand-link">Preview</span><button type="button" data-tour="payments.customize" onClick={() => setMaking('look')} className="mb-1 flex h-8 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-ink-strong hover:bg-line"><Palette size={15} />Customize Layout</button></div><Sheet className="mx-auto max-w-[640px]" account={account} bill={{ kind, number, name: title, contact: who, items: items.length ? items.map((l) => ({ ...l, productId: l.productId ?? '' })) : [{ productId: '', name: '', qty: 1, unitPrice: 0 }], subtotal: total, tax, taxed: !same && taxed ? taxed : undefined, total: all, issued: +fromField(issued), until: +fromField(plan && invoice ? plan.parts[0]?.day ?? until : until), note, files: files ?? undefined, fields: fieldsOn(billFields, kind, own), late: invoice ? late ?? undefined : undefined, lateFee: late ? oldBill?.lateFee : undefined, plan: plan && !wrong ? partsOf({ ...(oldBill ?? { payments: [], status: 'sent', dueAt: '' }), total: all, tip: undefined, lateFee: undefined, plan: toPlan(plan) } as unknown as Invoice) : undefined }} />{making === 'look' && <Customize kind={kind} onClose={() => setMaking(null)} />}{making === 'business' && <BusinessWindow onClose={() => setMaking(null)} />}</>}
    />
  );
}

const SMALL = 'mb-3 text-sm font-semibold text-ink', LINK = 'block py-1.5 text-sm font-medium text-brand-link hover:underline', SQUARE = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-ink-strong shadow-xs hover:bg-surface-sunken', GRID = 'grid grid-cols-[minmax(0,1fr)_56px_84px_72px] items-center gap-2 md:grid-cols-[minmax(0,1fr)_104px_72px_92px_108px]', NUMBER = '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none';
const Row = ({ name, strong, onOut, children }: { name: string; strong?: boolean; onOut?: () => void; children: ReactNode }) => <div className="flex min-h-9 items-center justify-between gap-3"><dt className={cx('flex items-center gap-2 text-ink', strong && 'font-semibold')}>{name}{onOut && <button type="button" aria-label={`Take out the ${name.toLowerCase()}`} onClick={onOut} className="grid h-6 w-6 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><X size={14} /></button>}</dt><dd className={cx('flex items-center gap-3 text-right text-ink', strong && 'font-semibold')}>{children}</dd></div>;
const Little = ({ label, sign, value, onChange }: { label: string; sign: string; value: string; onChange: (v: string) => void }) => <span className="relative w-24"><input aria-label={label} type="number" min="0" step="any" autoFocus value={value} onChange={(e) => onChange(e.target.value)} className={cx(FIELD, NUMBER, 'h-9 pl-3 pr-7 text-right')} /><span className="pointer-events-none absolute right-2.5 top-2 text-sm text-ink-gray">{sign}</span></span>;
const Option = ({ label, line, on, onFlip }: { label: string; line?: string; on: boolean; onFlip: () => void }) => <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" checked={on} onChange={onFlip} /><span>{label}{line && <span className="ml-2 text-13 text-ink-gray">{line}</span>}</span></label>;
/** 5% or $25, so many days after it was due. */
export const LateFields = ({ value, onChange }: { value: LateFee; onChange: (v: LateFee) => void }) => (
  <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-ink-muted" data-tour="payments.lateFee"><input aria-label="How much" type="number" min="0" step="any" value={value.amount || ''} onChange={(e) => onChange({ ...value, amount: Math.max(0, Number(e.target.value) || 0) })} className={cx(FIELD, NUMBER, '!w-20 text-right')} /><select aria-label="Percent or dollars" value={value.percent ? 'p' : 'd'} onChange={(e) => onChange({ ...value, percent: e.target.value === 'p' })} className={cx(FIELD, '!w-36')}><option value="p">Percentage</option><option value="d">Fixed amount</option></select><input aria-label="How many days after" type="number" min="0" value={value.days} onChange={(e) => onChange({ ...value, days: Math.max(0, Math.round(Number(e.target.value) || 0)) })} className={cx(FIELD, NUMBER, '!w-16 text-right')} />days after the due date</div>
);
/** How often, from when, until when, how many days before, and whether the card is charged by itself. */
const Every = ({ value, rule, start, sent, card, onChange, onRule, onStart }: { value: NonNullable<Invoice['recurring']>; rule: Repeat; start: string; sent: boolean; card?: string; onChange: (v: Invoice['recurring'] | '') => void; onRule: (r: Repeat) => void; onStart: (day: string) => void }) => {
  const n = rule.every ?? 1, end = rule.times !== undefined ? 'after' : rule.until ? 'on' : 'never';
  return (
    <div className="mt-1 space-y-4 rounded-lg border border-line p-4" data-tour="payments.every">
      <div className="grid gap-4 sm:grid-cols-2">
        <Label text="Repeats" hint="The next one is made and sent by itself."><span className="flex gap-2"><span className="grid h-10 shrink-0 place-items-center text-sm text-ink-muted">Every</span><input aria-label="Every how many" type="number" min="1" max="52" value={n} onChange={(e) => onRule({ every: Math.max(1, Math.min(52, Math.round(Number(e.target.value) || 1))) })} className={cx(FIELD, NUMBER, '!w-14 shrink-0 text-right')} /><select value={value} onChange={(e) => onChange(e.target.value as Invoice['recurring'] | '')} aria-label="Repeats" data-tour="payments.repeats" className={FIELD}><option value="">Doesn't repeat</option>{Object.entries(EVERY).map(([id, label]) => <option key={id} value={id}>{n > 1 ? `${label.replace('Every ', '')}s`.replace(/^./, (c) => c.toUpperCase()) : label}</option>)}</select></span></Label>
        {!sent && <Label text="Start Date"><input type="date" aria-label="Start Date" min={fieldDay(Date.now())} value={start} onChange={(e) => e.target.value && onStart(e.target.value)} className={FIELD} /></Label>}
        <Label text="Ends"><span className="flex gap-2"><select aria-label="Ends" data-tour="payments.ends" value={end} onChange={(e) => onRule({ times: e.target.value === 'after' ? 12 : undefined, until: e.target.value === 'on' ? new Date(Date.now() + 365 * DAY).toISOString() : undefined })} className={FIELD}><option value="never">Never</option><option value="on">On a date</option><option value="after">After so many</option></select>{end === 'after' ? <input aria-label="After how many invoices" type="number" min="1" value={rule.times || ''} onChange={(e) => onRule({ times: Math.max(1, Math.round(Number(e.target.value) || 1)) })} className={cx(FIELD, NUMBER, '!w-20 shrink-0 text-right')} /> : end === 'on' ? <input aria-label="The last day" type="date" value={fieldDay(rule.until!)} onChange={(e) => e.target.value && onRule({ until: fromField(e.target.value).toISOString() })} className={cx(FIELD, '!w-40 shrink-0')} /> : null}</span></Label>
        <Label text="Send in Advance"><select aria-label="Send in Advance" value={String(rule.ahead ?? '')} onChange={(e) => onRule({ ahead: e.target.value === '' ? undefined : Number(e.target.value) })} className={FIELD}><option value="">Like every other invoice</option>{[0, 3, 5, 7, 10, 14, 30].map((d) => <option key={d} value={d}>{d ? `${d} days before it's due` : 'On the day it\'s due'}</option>)}</select></Label>
      </div>
      <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" aria-label="Charge the card by itself" checked={!!rule.card} onChange={() => onRule({ card: rule.card ? undefined : true })} /><span>Charge the card by itself<span className="ml-2 text-13 text-ink-gray">{card ? `Card on file, ending in ${card}` : 'The card the customer pays the first one with'}</span></span></label>
    </div>
  );
};

/** So much now, the rest later: each part with its name, how much and its day. In percent, or in dollars. */
function Parts({ plan, amounts, total, wrong, onChange }: { plan: PlanIn; amounts: number[]; total: number; wrong: string; onChange: (p: PlanIn) => void }) {
  const { parts, by } = plan, set = (l: PartIn[]) => onChange({ ...plan, parts: l }), put = (i: number, p: Partial<PartIn>) => set(parts.map((x, k) => (k === i ? { ...x, ...p } : x))), sum = parts.reduce((t, x) => t + x.share, 0), days = (l: PartIn[]) => l.map((p, i) => ({ ...p, day: parts[i]?.day ?? p.day }));
  const turn = (to: PlanIn['by']) => { if (to !== by) onChange({ by: to, parts: parts.map((p, i) => ({ ...p, share: to === 'fixed' ? amounts[i] ?? 0 : total ? round((p.share / total) * 100) : round(100 / parts.length) })) }); };
  const start = (shares: number[]) => { const l = evenly(shares.length).map((p, i) => ({ ...p, share: shares[i] })); onChange({ by: 'percent', parts: days(l) }); };
  return (
    <div className="mt-4" data-tour="payments.parts">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-ink-gray"><span className="mr-2 flex rounded-lg border border-line-strong p-0.5">{([['percent', 'Percentage'], ['fixed', 'Fixed Amount']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => turn(k)} className={cx('h-8 rounded-md px-3 text-[13px] font-semibold', by === k ? 'bg-brand-soft text-brand-link' : 'text-ink-strong')}>{l}</button>)}</span>{([['Half and half', [50, 50]], ['Three thirds', [100 / 3, 100 / 3, 100 / 3]], ['50, 25, 25', [50, 25, 25]]] as [string, number[]][]).map(([label, l]) => <button key={label} type="button" onClick={() => start(l)} className="h-8 rounded-full border border-line-strong px-3 text-[13px] font-medium text-ink-strong hover:bg-surface-sunken">{label}</button>)}</div>
      <div className="space-y-2.5">
        {parts.map((p, i) => (
          <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_104px_36px] items-center gap-2 xl:grid-cols-[minmax(0,1fr)_104px_104px_140px_36px]">
            <input aria-label={`Name of part ${i + 1}`} value={p.label} placeholder={i ? `Payment ${i + 1}` : 'Deposit'} onChange={(e) => put(i, { label: e.target.value })} className={cx(FIELD, 'order-1')} />
            <span className="relative order-2">{by === 'fixed' && <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-ink-gray">$</span>}<input aria-label={by === 'percent' ? `Share of part ${i + 1} in percent` : `Amount of part ${i + 1}`} type="number" min="0" step="any" value={round(p.share)} onChange={(e) => put(i, { share: Number(e.target.value) || 0 })} className={cx(FIELD, NUMBER, by === 'fixed' ? 'pl-6 pr-2' : 'pl-2 pr-6')} />{by === 'percent' && <span className="pointer-events-none absolute right-2.5 top-2.5 text-sm text-ink-gray">%</span>}</span>
            <span className="order-4 text-sm font-medium text-ink xl:order-3 xl:text-right" data-tour="payments.partAmount">{cash(amounts[i] ?? 0)}</span>
            <input aria-label={`Due date of part ${i + 1}`} type="date" value={p.day} onChange={(e) => e.target.value && put(i, { day: e.target.value })} className={cx(FIELD, 'order-5 col-span-2 px-2 xl:order-4 xl:col-span-1')} />
            <button type="button" aria-label={`Take out part ${i + 1}`} disabled={parts.length < 3} onClick={() => set(parts.filter((_, k) => k !== i))} className="order-3 grid h-9 w-9 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad disabled:opacity-40 xl:order-5"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm"><Button variant="secondary" size="sm" disabled={parts.length > 11} data-tour="payments.addPart" onClick={() => set([...parts, { id: partId(), label: '', share: Math.max(0, round((by === 'percent' ? 100 : total) - sum)), day: inDays(parts.length * 30) }])}><Plus size={15} />Add a payment</Button>{wrong ? <><span className="font-medium text-bad">{wrong}</span><button type="button" onClick={() => put(parts.length - 1, { share: Math.max(0, round((by === 'percent' ? 100 : total) - sum + parts[parts.length - 1].share)) })} className="font-medium text-brand-link hover:underline">Put the rest on the last one</button></> : <span className="text-ink-muted">Together {cash(total)}</span>}</div>
    </div>
  );
}
