import { useMemo, useState } from 'react';
import { Check, CirclePause, CirclePlay, Copy, History, Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { copyText } from '../lib/copy';
import { couponState, usesOf, type CouponState } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import type { Coupon, ID } from '@/types';
import { cx } from '@/utils';
import { cash, couponPill, fieldDay, nameOf, offOf, when } from '../lib/words';
import { CouponHistory } from '../more/Open';
import { Bar, CELL, Choice, Dots, FIELD, Find, Joined, Label, LOW, Nothing, PageTop, Pill, Sure, Table, TableCard, Th, Toggle, usePages, type Sort } from './parts';

type Tab = 'all' | Exclude<CouponState, 'off'>;
const TABS: { id: Tab; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'active', label: 'Active' }, { id: 'scheduled', label: 'Scheduled' }, { id: 'expired', label: 'Expired' }];

export function CouponsPage({ open, onOpen, onInvoice }: { onInvoice?: (id: ID) => void; /** The one whose window is open, 'new' for a new one. */ open?: ID | 'new'; onOpen: (id?: ID | 'new') => void }) {
  const coupons = useStore((s) => s.coupons), invoices = useStore((s) => s.invoices), update = useStore((s) => s.updateCoupon), remove = useStore((s) => s.removeCoupon), toast = useStore((s) => s.pushToast), [tab, setTab] = useState<Tab>('all'), [find, setFind] = useState(''), [sort, setSort] = useState<Sort>({ key: '', down: false }), [gone, setGone] = useState<ID>(), [copied, setCopied] = useState<ID>(), [story, setStory] = useState<ID>();
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), l = coupons.filter((c) => (tab === 'all' || couponState(c, invoices) === tab) && (!q || `${c.name} ${c.code}`.toLowerCase().includes(q))); if (!sort.key) return l;
    const by = (c: Coupon) => (sort.key === 'start' ? c.starts : sort.key === 'uses' ? usesOf(c, invoices).length : sort.key === 'off' ? c.off : c.name.toLowerCase()); return l.sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [coupons, invoices, tab, find, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, del = coupons.find((c) => c.id === gone), copy = (c: Coupon) => copyText(c.code, () => { setCopied(c.id); setTimeout(() => setCopied(undefined), 1600); });
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Coupons" line="Manage coupon discounts to increase conversion"><Button size="lg" onClick={() => onOpen('new')} data-tour="payments.createCoupon"><Plus size={17} />Create Coupon</Button></PageTop>
      <TableCard data-tour="payments.couponList">
        <Bar><Joined label="Which coupons" options={TABS} value={tab} onChange={(v) => { setTab(v); pages.toFirst(); }} /><div className="ml-auto w-full sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search coupons" /></div></Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Coupon name</Th><Th>Coupon code</Th><Th by="off" {...th}>Discount</Th><Th by="start" {...th} className="hidden md:table-cell">Start Date</Th><Th>Status</Th><Th by="uses" {...th} className="hidden sm:table-cell">Redemption Count</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title={coupons.length ? 'No data found' : 'No coupons yet'} line={coupons.length ? 'Nothing fits here.' : 'Make one for new customers, or for those who come back.'} />}
            {pages.shown.map((c, i) => { const n = usesOf(c, invoices).length; return (
              <tr key={c.id} data-id={c.id} data-tour="payments.couponRow" onClick={() => onOpen(c.id)} className={LOW}>
                <td className={CELL}><button type="button" className="text-left text-sm font-medium text-ink">{c.name}</button></td>
                <td className={CELL}><button type="button" aria-label={`Copy the code ${c.code}`} onClick={(e) => { e.stopPropagation(); copy(c); }} className="inline-flex h-9 items-center gap-2 text-sm text-ink-muted hover:text-ink">{c.code}{copied === c.id ? <Check size={14} className="text-good" /> : <Copy size={14} className="text-ink-subtle" />}</button></td>
                <td className={cx(CELL, 'text-ink-muted')}>{offOf(c)}</td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{when(c.starts)}</td>
                <td className={CELL}><Pill state={couponPill(c, invoices)} /></td>
                <td className={cx(CELL, 'hidden text-ink sm:table-cell')}>{n ? `${n}${c.limit ? ` of ${c.limit}` : ''}` : '-'}</td>
                <td className="pr-2 align-middle"><Dots label={`More for ${c.name}`} up={i > 5 && i > pages.shown.length - 4} items={[{ label: 'View History', icon: History, onPress: () => setStory(c.id) }, { label: 'Edit', icon: Pencil, onPress: () => onOpen(c.id) }, { label: 'Copy the code', icon: Copy, onPress: () => copy(c) }, c.on ? { label: 'Turn it off', icon: CirclePause, onPress: () => update(c.id, { on: false }) } : { label: 'Turn it on', icon: CirclePlay, onPress: () => update(c.id, { on: true }) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(c.id) }]} /></td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {open && (open === 'new' || coupons.some((c) => c.id === open)) && <CouponWindow key={open} id={open === 'new' ? undefined : open} onClose={() => onOpen(undefined)} />}
      {story && coupons.some((c) => c.id === story) && <CouponHistory coupon={coupons.find((c) => c.id === story)!} onClose={() => setStory(undefined)} onOpen={onInvoice} />}
      {del && <Sure title={`Delete ${del.name}?`} onNo={() => setGone(undefined)} onYes={() => { remove(del.id); toast({ title: 'Deleted', description: del.code, variant: 'info' }); setGone(undefined); }}>Nobody can use {del.code} any more. Whoever used it already keeps what it took off.</Sure>}
    </div>
  );
}

const start = (day: string) => new Date(`${day}T09:00:00`), end = (day: string) => new Date(`${day}T17:00:00`);
function CouponWindow({ id, onClose }: { id?: ID; onClose: () => void }) {
  const c = useStore((s) => s.coupons.find((x) => x.id === id)), all = useStore((s) => s.coupons), products = useStore((s) => s.products), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), add = useStore((s) => s.addCoupon), update = useStore((s) => s.updateCoupon), toast = useStore((s) => s.pushToast);
  const [name, setName] = useState(c?.name ?? ''), [code, setCode] = useState(c?.code ?? ''), [kind, setKind] = useState<Coupon['kind']>(c?.kind ?? 'percent'), [off, setOff] = useState(c ? String(c.off) : ''), [from, setFrom] = useState(c ? fieldDay(c.starts) : ''), [until, setUntil] = useState(c?.ends ? fieldDay(c.ends) : ''), [only, setOnly] = useState<ID[]>(c?.productIds ?? []), [some, setSome] = useState(!!c?.productIds?.length), [limit, setLimit] = useState(c?.limit ? String(c.limit) : ''), [once, setOnce] = useState(!!c?.once);
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, ''), twice = all.some((x) => x.id !== id && x.code === clean), n = Number(off), used = c ? invoices.filter((v) => v.coupon === c.id) : [];
  const missing = !name.trim() ? 'Give it a name' : !clean ? 'It needs a code' : twice ? 'Another coupon has this code' : !(n > 0) ? 'How much comes off?' : kind === 'percent' && n > 100 ? 'Not more than 100%' : until && from && until < from ? 'It ends before it starts' : some && !only.length ? 'Pick what it\'s for' : '';
  const save = () => {
    if (missing) return; const x = { name: name.trim(), code: clean, kind, off: Math.round(n * 100) / 100, ends: until ? end(until).toISOString() : undefined, productIds: some ? only : undefined, limit: Number(limit) > 0 ? Math.round(Number(limit)) : undefined, once: once || undefined };
    const starts = !from ? undefined : c && fieldDay(c.starts) === from ? c.starts : from === fieldDay(Date.now()) ? new Date().toISOString() : start(from).toISOString();
    if (c) update(c.id, { ...x, ...(starts ? { starts } : {}) }); else add({ ...x, ...(starts ? { starts } : {}) }); toast({ title: c ? 'Saved' : 'Coupon made', description: `${clean}, ${offOf(x)} off`, variant: 'success' }); onClose();
  };
  return (
    <Modal open onClose={onClose} title={c ? 'Edit coupon' : 'Create coupon'} footer={<>{missing && <span className="mr-auto self-center text-sm text-ink-gray">{missing}</span>}<Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!!missing} data-tour="payments.saveCoupon" onClick={save}>{c ? 'Save' : 'Create'}</Button></>}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2"><Label text="Coupon name" must><input value={name} onChange={(e) => setName(e.target.value)} placeholder="New customers" className={FIELD} /></Label><Label text="Coupon code" must hint="Letters and numbers. This is what they type in."><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="WELCOME10" className={cx(FIELD, 'uppercase')} /></Label></div>
        <div className="grid gap-4 sm:grid-cols-2"><div><p className="mb-1.5 text-sm font-medium text-ink">Discount type</p><Choice label="Discount type" options={[{ id: 'percent', label: 'Percentage' }, { id: 'amount', label: 'Fixed amount' }]} value={kind} onChange={setKind} /></div><Label text={kind === 'percent' ? 'Percent off' : 'Amount off'} must><input type="number" min="0" step="any" value={off} onChange={(e) => setOff(e.target.value)} placeholder={kind === 'percent' ? '10' : '20.00'} className={FIELD} /></Label></div>
        <div className="grid gap-4 sm:grid-cols-2"><Label text="Start date" hint="Empty: right now"><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={FIELD} /></Label><Label text="End date" hint="Empty: it doesn't end"><input type="date" value={until} min={from || undefined} onChange={(e) => setUntil(e.target.value)} className={FIELD} /></Label></div>
        <Label text="How often it can be used" hint="All customers together. Empty: as often as they like"><input type="number" min="1" step="1" value={limit} onChange={(e) => setLimit(e.target.value)} className={cx(FIELD, 'sm:max-w-[255px]')} /></Label>
        <Toggle label="One time for each customer" on={once} onChange={setOnce} />
        <Toggle label="Only for some products" on={some} onChange={setSome} />
        {some && <div className="max-h-52 space-y-2.5 overflow-y-auto rounded-lg border border-line p-3">{products.filter((p) => p.price > 0).map((p) => <label key={p.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={only.includes(p.id)} onChange={() => setOnly(only.includes(p.id) ? only.filter((x) => x !== p.id) : [...only, p.id])} /><span className="min-w-0 flex-1 truncate">{p.name}</span><span className="text-ink-gray">{cash(p.price)}</span></label>)}</div>}
        {used.length > 0 && <div className="border-t border-line pt-4" data-tour="payments.couponUses"><p className="mb-2 text-sm font-medium text-ink">Used {used.length} time{used.length === 1 ? '' : 's'}, {cash(used.reduce((t, v) => t + v.lineItems.filter((l) => l.unitPrice < 0).reduce((a, l) => a - l.unitPrice, 0), 0))} off</p><ul className="divide-y divide-line text-sm">{used.slice(0, 5).map((v) => <li key={v.id} className="flex justify-between gap-3 py-2"><span className="truncate text-ink-muted">{nameOf(contacts, v.contactId)}, {v.name}</span><span className="shrink-0 text-ink">{cash(v.total)}</span></li>)}</ul></div>}
      </div>
    </Modal>
  );
}
