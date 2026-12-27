import { useMemo, useState } from 'react';
import { Check, CirclePause, CirclePlay, Copy, Pencil, Plus, Send, Smartphone } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { usd } from '@/store/base';
import { startWords } from '@/store/payplan';
import { useStore } from '@/store/useStore';
import type { ID, Product } from '@/types';
import { cx } from '@/utils';
import { hasLink, linkOf } from '../lib/links';
import { cash, nameOf, when, PER } from '../lib/words';
import { CustomerField } from './CustomerField';
import { AREA, Bar, CELL, Dates, Dots, FIELD, Filters, Find, inside, Label, Nothing, PageTop, Pill, ROW, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

/** Pages where anybody can buy one thing: they stand on the price list, so the price is always the one from there. */
export function LinksPage({ narrow, onPhone, onProduct }: { /** The phone stands beside it. */ narrow: boolean; onPhone: (id: ID) => void; onProduct: (id: ID) => void }) {
  const products = useStore((s) => s.products), invoices = useStore((s) => s.invoices), account = useStore((s) => s.account), update = useStore((s) => s.updateProduct), toast = useStore((s) => s.pushToast), [making, setMaking] = useState(false), [sending, setSending] = useState<ID>(), [copied, setCopied] = useState<ID>();
  const [find, setFind] = useState(''), [span, setSpan] = useState<Span>({ from: '', to: '' }), [states, setStates] = useState<('on' | 'off')[]>([]), [sort, setSort] = useState<Sort>({ key: 'name', down: false });
  const all = useMemo(() => products.filter((p) => hasLink(p) || p.link === false), [products]), rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (p: Product) => (sort.key === 'price' ? p.price : sort.key === 'made' ? p.createdAt ?? '' : p.name.toLowerCase());
    return all.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!p.createdAt || inside(p.createdAt, span)) && (!states.length || states.includes(p.link === false ? 'off' : 'on'))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [all, find, span, states, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, wide = narrow ? 'hidden 2xl:table-cell' : 'hidden md:table-cell', sold = (p: Product) => invoices.filter((v) => v.link === p.id && v.status !== 'draft');
  const copy = (p: Product) => {
    const text = `https://${linkOf(account, p)}`, done = () => { setCopied(p.id); setTimeout(() => setCopied(undefined), 1600); }, byHand = () => { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } finally { t.remove(); } done(); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, byHand); else byHand();
  };
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Payment Links" line="Create and manage your payment links"><Button size="lg" onClick={() => setMaking(true)} data-tour="payments.createLink"><Plus size={17} />Create New Payment Link</Button></PageTop>
      <TableCard data-tour="payments.linkList">
        <Bar><Dates value={span} onChange={(v) => { setSpan(v); pages.toFirst(); }} /><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search payment links" /><Filters count={states.length ? 1 : 0} onClear={() => setStates([])}><Ticks title="Status" options={[{ id: 'on', label: 'Active' }, { id: 'off', label: 'Off' }]} value={states} onChange={(v) => { setStates(v); pages.toFirst(); }} /></Filters></div></Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Name</Th><Th className={wide}>Link Url</Th><Th>Status</Th><Th by="price" {...th}>Price</Th><Th by="made" {...th} className={wide}>Created At</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title={all.length ? 'No data found' : 'No payment links yet'} line={all.length ? 'Nothing fits this search.' : 'Make one for anything on your price list.'} />}
            {pages.shown.map((p, i) => { const l = sold(p), on = p.link !== false; return (
              <tr key={p.id} data-id={p.id} data-tour="payments.linkRow" onClick={() => onPhone(p.id)} className={ROW}>
                <td className={CELL}><button type="button" className="text-left text-sm font-medium text-ink">{p.name}</button></td>
                <td className={cx(CELL, wide)}><button type="button" aria-label={`Copy the link of ${p.name}`} onClick={(e) => { e.stopPropagation(); copy(p); }} className="inline-flex h-9 max-w-[280px] items-center gap-2 rounded-md border border-line bg-surface-sunken px-2.5 text-[13px] text-ink-muted hover:border-line-strong"><span className="truncate">{linkOf(account, p)}</span>{copied === p.id ? <Check size={14} className="shrink-0 text-good" /> : <Copy size={14} className="shrink-0" />}</button></td>
                <td className={CELL}><Pill state={on ? { text: 'Active', tone: 'green' } : { text: 'Off', tone: 'gray' }} /></td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{p.sizes?.length ? <span className="font-normal text-ink-gray">from </span> : null}{cash(p.sizes?.length ? Math.min(...p.sizes.map((z) => z.price)) : p.price)}{p.type === 'recurring' && <span className="font-normal text-ink-gray"> a {PER[p.every ?? 'monthly']}</span>}{startWords(p).length > 0 && <span className="block text-xs font-normal text-ink-gray">{startWords(p).join(', ')}</span>}{l.length > 0 && <span className="block text-xs font-normal text-ink-gray">Paid here: {`${l.length}, ${cash(l.reduce((t, v) => t + v.total, 0))}`}</span>}</td>
                <td className={cx(CELL, 'whitespace-nowrap text-ink-muted', wide)}>{when(p.createdAt)}</td>
                <td className="pr-2 align-middle"><Dots label={`More for ${p.name}`} up={i > 5 && i > pages.shown.length - 5} items={[{ label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(p.id) }, on && { label: 'Send to a customer', icon: Send, onPress: () => setSending(p.id) }, { label: 'Copy the link', icon: Copy, onPress: () => copy(p) }, { label: 'Change name or price', icon: Pencil, onPress: () => onProduct(p.id) }, on ? { label: 'Turn it off', icon: CirclePause, onPress: () => update(p.id, { link: false }) } : { label: 'Turn it on', icon: CirclePlay, onPress: () => update(p.id, { link: true }) }]} /></td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {making && <MakeLink onClose={() => setMaking(false)} onDone={(p) => { update(p.id, { link: true }); setMaking(false); toast({ title: 'Payment link is on', description: linkOf(account, p), variant: 'success' }); onPhone(p.id); }} />}
      {sending && <SendLink id={sending} onClose={() => setSending(undefined)} />}
    </div>
  );
}

function MakeLink({ onClose, onDone }: { onClose: () => void; onDone: (p: Product) => void }) {
  const free = useStore((s) => s.products).filter((p) => !hasLink(p) && p.price > 0), [id, setId] = useState(free[0]?.id ?? ''), p = free.find((x) => x.id === id);
  return (
    <Modal open onClose={onClose} title="Create payment link" size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!p} data-tour="payments.makeLink" onClick={() => p && onDone(p)}>Create</Button></>}>
      {free.length ? <Label text="What can they buy?" hint="Name and price come from your price list."><select value={id} onChange={(e) => setId(e.target.value)} className={FIELD}>{free.map((x) => <option key={x.id} value={x.id}>{x.name}, {cash(x.price)}</option>)}</select></Label> : <p className="text-sm text-ink-muted">Everything on your price list has a link already.</p>}
    </Modal>
  );
}

function SendLink({ id, onClose }: { id: ID; onClose: () => void }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), write = useStore((s) => s.write), toast = useStore((s) => s.pushToast), [to, setTo] = useState(''), [words, setWords] = useState(p ? `Here's the link for ${p.name}, ${usd(p.price)}. You can pay right there: ${linkOf(account, p)}` : ''), c = contacts.find((x) => x.id === to);
  if (!p) return null;
  return (
    <Modal open onClose={onClose} title={`Send the link for ${p.name}`} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!c || c.dnd || !words.trim()} data-tour="payments.sendLinkNow" onClick={() => { write(to, words, { channel: 'sms', ref: { kind: 'product', id } }); toast({ title: 'Sent', description: `${p.name} to ${nameOf(contacts, to)}`, variant: 'success' }); onClose(); }}>Send by text</Button></>}>
      <div className="min-h-[340px] space-y-4"><CustomerField value={to} onChange={setTo} />{c?.dnd && <p className="rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn">{nameOf(contacts, to)} asked not to get messages.</p>}<Label text="Message"><textarea rows={4} value={words} onChange={(e) => setWords(e.target.value)} className={AREA} /></Label></div>
    </Modal>
  );
}
