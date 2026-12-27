import { useMemo, useState } from 'react';
import { Check, CirclePause, CirclePlay, Copy, Pencil, Plus, Send, Smartphone, Trash2, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { usd } from '@/store/base';
import { startWords } from '@/store/payplan';
import { useStore } from '@/store/useStore';
import type { ID, Product } from '@/types';
import { cx } from '@/utils';
import { canGo, dropBundle, linkOfMany, makeBundle, onBundle, setBundle, sumBundle, useBundles, type Bundle } from '../lib/bundles';
import { hasLink, linkOf } from '../lib/links';
import { cash, nameOf, when, PER } from '../lib/words';
import { CustomerField } from './CustomerField';
import { AREA, Bar, CELL, Dates, Dots, FIELD, Filters, Find, inside, Label, Nothing, PageTop, Pill, ROW, Table, TableCard, Th, Ticks, Toggle, usePages, type Sort, type Span } from './parts';

/** Pages where anybody can buy one thing: they stand on the price list, so the price is always the one from there. */
export function LinksPage({ narrow, onPhone, onProduct }: { /** The phone stands beside it. */ narrow: boolean; onPhone: (id: ID) => void; onProduct: (id: ID) => void }) {
  const products = useStore((s) => s.products), invoices = useStore((s) => s.invoices), account = useStore((s) => s.account), update = useStore((s) => s.updateProduct), toast = useStore((s) => s.pushToast), [making, setMaking] = useState(false), [sending, setSending] = useState<ID>(), [copied, setCopied] = useState<ID>();
  const [find, setFind] = useState(''), [span, setSpan] = useState<Span>({ from: '', to: '' }), [states, setStates] = useState<('on' | 'off')[]>([]), [sort, setSort] = useState<Sort>({ key: 'name', down: false });
  const all = useMemo(() => products.filter((p) => hasLink(p) || p.link === false), [products]), rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (p: Product) => (sort.key === 'price' ? p.price : sort.key === 'made' ? p.createdAt ?? '' : p.name.toLowerCase());
    return all.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!p.createdAt || inside(p.createdAt, span)) && (!states.length || states.includes(p.link === false ? 'off' : 'on'))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [all, find, span, states, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, wide = narrow ? 'hidden 2xl:table-cell' : 'hidden md:table-cell', sold = (p: Product) => invoices.filter((v) => v.link === p.id && v.status !== 'draft');
  const many = useBundles().filter((b) => (!find.trim() || b.name.toLowerCase().includes(find.trim().toLowerCase())) && inside(b.at, span) && (!states.length || states.includes(b.off ? 'off' : 'on'))), [change, setChange] = useState<Bundle>();
  const copy = (p: Pick<Product, 'id' | 'name'>, link = linkOf(account, p as Product)) => {
    const text = `https://${link}`, done = () => { setCopied(p.id); setTimeout(() => setCopied(undefined), 1600); }, byHand = () => { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } finally { t.remove(); } done(); };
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
            {!rows.length && !many.length && <Nothing cols={6} title={all.length ? 'No data found' : 'No payment links yet'} line={all.length ? 'Nothing fits this search.' : 'Make one for anything on your price list.'} />}
            {many.map((b) => { const l = invoices.filter((v) => v.link === b.id && v.status !== 'draft'), things = onBundle(b, products), url = linkOfMany(account, b); return (
              <tr key={b.id} data-id={b.id} data-tour="payments.linkManyRow" onClick={() => onPhone(b.id)} className={ROW}>
                <td className={CELL}><button type="button" className="text-left text-sm font-medium text-ink">{b.name}</button><span className="block text-xs text-ink-gray">{things.map((x) => (x.qty > 1 ? `${x.qty} × ${x.p.name}` : x.p.name)).join(', ')}</span></td>
                <td className={cx(CELL, wide)}><button type="button" aria-label={`Copy the link of ${b.name}`} onClick={(e) => { e.stopPropagation(); copy(b, url); }} className="inline-flex h-9 max-w-[280px] items-center gap-2 rounded-md border border-line bg-surface-sunken px-2.5 text-[13px] text-ink-muted hover:border-line-strong"><span className="truncate">{url}</span>{copied === b.id ? <Check size={14} className="shrink-0 text-good" /> : <Copy size={14} className="shrink-0" />}</button></td>
                <td className={CELL}><Pill state={!b.off ? { text: 'Active', tone: 'green' } : { text: 'Off', tone: 'gray' }} /></td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(sumBundle(b, products))}{l.length > 0 && <span className="block text-xs font-normal text-ink-gray">Paid here: {`${l.length}, ${cash(l.reduce((t, v) => t + v.total, 0))}`}</span>}</td>
                <td className={cx(CELL, 'whitespace-nowrap text-ink-muted', wide)}>{when(b.at)}</td>
                <td className="pr-2 align-middle"><Dots label={`More for ${b.name}`} items={[{ label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(b.id) }, !b.off && { label: 'Send to a customer', icon: Send, onPress: () => setSending(b.id) }, { label: 'Copy the link', icon: Copy, onPress: () => copy(b, url) }, { label: 'Change what\'s on it', icon: Pencil, onPress: () => setChange(b) }, b.off ? { label: 'Turn it on', icon: CirclePlay, onPress: () => setBundle(b.id, { off: undefined }) } : { label: 'Turn it off', icon: CirclePause, onPress: () => setBundle(b.id, { off: true }) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => { dropBundle(b.id); toast({ title: 'Deleted', description: b.name, variant: 'info' }); } }]} /></td>
              </tr>); })}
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
      {making && <MakeLink onClose={() => setMaking(false)} onDone={(p) => { update(p.id, { link: true }); setMaking(false); toast({ title: 'Payment link is on', description: linkOf(account, p), variant: 'success' }); onPhone(p.id); }} onMany={(b) => { setMaking(false); toast({ title: 'Payment link is on', description: linkOfMany(account, b), variant: 'success' }); onPhone(b.id); }} />}
      {change && <MakeLink key={change.id} old={change} onClose={() => setChange(undefined)} onDone={() => setChange(undefined)} onMany={() => { setChange(undefined); toast({ title: 'Saved', description: change.name, variant: 'success' }); }} />}
      {sending && <SendLink id={sending} onClose={() => setSending(undefined)} />}
    </div>
  );
}

/** One thing, or several of them on one page. With one it's the link of that product, with more a page of its own. */
function MakeLink({ old, onClose, onDone, onMany }: { /** The page he changes. */ old?: Bundle; onClose: () => void; onDone: (p: Product) => void; onMany: (b: Bundle) => void }) {
  const products = useStore((s) => s.products), free = products.filter((p) => !hasLink(p) && p.price > 0), good = products.filter(canGo), [rows, setRows] = useState<{ id: ID; qty: number }[]>(old ? onBundle(old, products).map((x) => ({ id: x.p.id, qty: x.qty })) : [{ id: free[0]?.id ?? '', qty: 1 }]), [name, setName] = useState(old?.name ?? ''), [fixed, setFixed] = useState(!!old?.fixed);
  const many = !!old || rows.length > 1, one = free.find((x) => x.id === rows[0]?.id), put = (i: number, x: Partial<{ id: ID; qty: number }>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...x } : r))), next = good.find((p) => !rows.some((r) => r.id === p.id)), l = rows.flatMap((r) => { const p = products.find((x) => x.id === r.id); return p ? [{ p, qty: r.qty }] : []; }), sum = l.reduce((t, x) => t + x.p.price * x.qty, 0), title = name.trim() || l.map((x) => x.p.name).slice(0, 2).join(' and ') + (l.length > 2 ? ` and ${l.length - 2} more` : '');
  const add = () => { const x = rows[0], p = products.find((y) => y.id === x?.id); setRows([...(p && canGo(p) ? rows : rows.slice(1)), ...(next ? [{ id: next.id, qty: 1 }] : [])]); }, save = () => { if (!many) { if (one) onDone(one); return; } const b = { name: title, items: l.map((x) => ({ productId: x.p.id, qty: x.qty })), fixed: fixed || undefined }; if (old) { setBundle(old.id, b); onMany({ ...old, ...b }); } else onMany(makeBundle(b)); };
  return (
    <Modal open onClose={onClose} title={old ? 'Change payment link' : 'Create payment link'} size={many ? 'md' : 'sm'} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={many ? !l.length : !one} data-tour="payments.makeLink" onClick={save}>{old ? 'Save' : 'Create'}</Button></>}>
      {!many ? <div className="space-y-4">{free.length ? <Label text="What can they buy?" hint="Name and price come from your price list."><select value={rows[0]?.id} onChange={(e) => put(0, { id: e.target.value })} className={FIELD}>{free.map((x) => <option key={x.id} value={x.id}>{x.name}, {cash(x.price)}</option>)}</select></Label> : <p className="text-sm text-ink-muted">Everything on your price list has a link already.</p>}{good.length > 1 && <Button variant="secondary" data-tour="payments.linkMore" onClick={() => { if (one || !good.length) add(); else setRows(good.slice(0, 2).map((p) => ({ id: p.id, qty: 1 }))); }}><Plus size={15} />Add another product</Button>}</div>
        : <div className="space-y-4" data-tour="payments.linkRows">
          <Label text="Name of the page"><input value={name} placeholder={title} onChange={(e) => setName(e.target.value)} className={FIELD} /></Label>
          <div><p className="mb-1.5 text-sm font-medium text-ink">What can they buy?</p><div className="space-y-2">{rows.map((r, i) => <div key={i} className="flex items-center gap-2"><select aria-label={`Product ${i + 1}`} value={r.id} onChange={(e) => put(i, { id: e.target.value })} className={cx(FIELD, 'min-w-0 flex-1')}>{good.filter((p) => p.id === r.id || !rows.some((x) => x.id === p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}, {cash(p.price)}</option>)}</select><input aria-label={`How many of product ${i + 1}`} type="number" min={fixed ? 1 : 0} max="99" value={r.qty} onChange={(e) => put(i, { qty: Math.max(fixed ? 1 : 0, Math.min(99, Math.round(Number(e.target.value) || 0))) })} className={cx(FIELD, '!w-20 text-right')} /><button type="button" aria-label={`Take product ${i + 1} off`} disabled={rows.length < 2} onClick={() => setRows(rows.filter((_, k) => k !== i))} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ink-gray hover:bg-surface-sunken disabled:opacity-40"><X size={16} /></button></div>)}</div></div>
          {next && <Button variant="secondary" data-tour="payments.linkMore" onClick={add}><Plus size={15} />Add another product</Button>}
          <Toggle label="The customer can change how many" on={!fixed} onChange={(x) => setFixed(!x)} />
          <p className="flex items-center justify-between border-t border-line pt-4 text-base font-semibold text-ink"><span>All together</span><span data-tour="payments.linkSum">{cash(sum)}</span></p>
        </div>}
    </Modal>
  );
}

function SendLink({ id, onClose }: { id: ID; onClose: () => void }) {
  const products = useStore((s) => s.products), b = useBundles().find((x) => x.id === id), one = products.find((x) => x.id === id), account = useStore((s) => s.account), p = b ? { name: b.name, price: sumBundle(b, products), at: linkOfMany(account, b) } : one && { name: one.name, price: one.price, at: linkOf(account, one) }, contacts = useStore((s) => s.contacts), write = useStore((s) => s.write), toast = useStore((s) => s.pushToast), [to, setTo] = useState(''), [words, setWords] = useState(p ? `Here's the link for ${p.name}, ${usd(p.price)}. You can pay right there: ${p.at}` : ''), c = contacts.find((x) => x.id === to);
  if (!p) return null;
  return (
    <Modal open onClose={onClose} title={`Send the link for ${p.name}`} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!c || c.dnd || !words.trim()} data-tour="payments.sendLinkNow" onClick={() => { write(to, words, { channel: 'sms', ref: { kind: 'product', id } }); toast({ title: 'Sent', description: `${p.name} to ${nameOf(contacts, to)}`, variant: 'success' }); onClose(); }}>Send by text</Button></>}>
      <div className="min-h-[340px] space-y-4"><CustomerField value={to} onChange={setTo} />{c?.dnd && <p className="rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn">{nameOf(contacts, to)} asked not to get messages.</p>}<Label text="Message"><textarea rows={4} value={words} onChange={(e) => setWords(e.target.value)} className={AREA} /></Label></div>
    </Modal>
  );
}
