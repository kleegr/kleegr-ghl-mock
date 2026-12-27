/** Affiliate Manager: people who bring customers. Everybody gets a link; what he earned counts itself when the bill is paid. */
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Copy, Download, Mail, MessageCircle, Plus, Search } from 'lucide-react';
import { usePagePath, useTab } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import type { Partner, PartnerCampaign, PartnerMedia, Payout } from '@/data/office-more';
import { nowIso } from '@/store/base';
import { PARTNER } from '@/store/moreActs';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx, fullName } from '@/utils';
import { saveTable } from '@/utils/saveFile';
import { AREA, Box, copy, day, Drawer, Field, INPUT, Number as Stat, Page, Pill, say, Switch, Table, usd } from '../../office/kit';
import { PostShot } from '@/channels/film';
import { usePref } from '../../settings/usePref';
import { addPartner, linkOf, payOut, putIn } from './do';
import { partWords, salesOf, sumsOf } from './math';

PARTNER.do = (what, c) => { const s = useStore.getState(), p = s.partners.find((x) => x.contactId === c.id); if (what === 'add' || what === 'in') addPartner({ contact: c }); else if (what === 'out' && p) p.in.forEach((k) => putIn(p.id, k, false)); };

const TABS = [{ id: 'dashboard', label: 'Affiliate Dashboard' }, { id: 'campaigns', label: 'Campaign' }, { id: 'affiliates', label: 'Affiliate' }, { id: 'payouts', label: 'Payout' }, { id: 'media', label: 'Media' }, { id: 'settings', label: 'Affiliate Settings' }];
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export function Affiliates() {
  const [tab, setTab] = useTab(TABS, 'dashboard'), [open, setOpen] = useState<ID | null>(null); usePagePath('Affiliate Manager', TABS, tab, setTab);
  const see = (id: ID) => { setTab('affiliates'); setOpen(id); };
  return (
    <Page title={TABS.find((t) => t.id === tab)!.label} gray tour="marketing.affiliates">
      {tab === 'dashboard' && <Board onOpen={see} onAll={() => setTab('affiliates')} onPay={() => setTab('payouts')} />}{tab === 'campaigns' && <Campaigns />}{tab === 'affiliates' && <Partners open={open} setOpen={setOpen} />}{tab === 'payouts' && <Payouts onOpen={see} />}{tab === 'media' && <Media />}{tab === 'settings' && <Settings />}
    </Page>
  );
}
const useAll = () => ({ partners: useStore((s) => s.partners), partnerCampaigns: useStore((s) => s.partnerCampaigns), payouts: useStore((s) => s.payouts), invoices: useStore((s) => s.invoices), contacts: useStore((s) => s.contacts) });
const Title = ({ title, sub, children }: { title: string; sub: string; children?: React.ReactNode }) => <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="text-xl font-semibold leading-7 text-ink">{title}</h2><p className="mt-0.5 text-sm text-ink-muted">{sub}</p></div>{children && <div className="flex flex-wrap items-center gap-2">{children}</div>}</div>;

function Board({ onOpen, onAll, onPay }: { onOpen: (id: ID) => void; onAll: () => void; onPay: () => void }) {
  const s = useAll(), n = sumsOf(s), l = salesOf(s), top = [...s.partners].map((p) => ({ ...p, n: sumsOf(s, p.id) })).sort((a, b) => b.n.sold - a.n.sold).slice(0, 5), clicks = s.partners.reduce((t, p) => t + p.clicks, 0), who = (id: ID) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : 'Somebody'; };
  return (
    <div data-tour="partners.board" className="space-y-5">
      <Title title="Affiliate Dashboard" sub="Who brings you customers, and what they paid you." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Came in through partners" value={usd(n.sold)} small={`from ${plural(n.customers, 'customer')}`} /><Stat label="New people" value={n.leads} small={`${clicks} opened a link`} /><Stat label="Partners" value={s.partners.filter((p) => !p.off).length} small={`${s.partners.filter((p) => p.brought.length).length} brought somebody`} /><Stat label="To pay out" value={usd(n.ready)} small={n.waits ? `${usd(n.waits)} more waits for its days` : `${usd(n.paidOut)} paid so far`} /></div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Box title="Top affiliates" right={<button type="button" onClick={onAll} className="text-13 font-semibold text-brand-link">See all</button>}><ul>{top.map((p) => <li key={p.id}><button type="button" data-id={p.id} onClick={() => onOpen(p.id)} className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-0 hover:bg-surface-sunken"><span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold text-ink">{p.name}</b><span className="text-13 text-ink-gray">{plural(p.n.leads, 'new person', 'new people')}, {p.n.customers} paid</span></span><span className="text-right"><b className="block text-sm font-semibold text-ink">{usd(p.n.sold)}</b><span className="text-13 text-ink-gray">gets {usd(p.n.earned)}</span></span></button></li>)}</ul></Box>
        <Box title="Newest sales" right={n.ready > 0 && <button type="button" onClick={onPay} className="text-13 font-semibold text-brand-link">Pay out</button>}><ul>{l.slice(0, 5).map((x) => <li key={x.id} data-id={x.invoiceId} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0"><span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold text-ink">{who(x.contactId)}</b><span className="text-13 text-ink-gray">over {x.partner.name}, {day(x.at)}</span></span><span className="text-right"><b className="block text-sm font-semibold text-ink">{usd(x.paid)}</b><span className="text-13 text-good">+{usd(x.part)}</span></span></li>)}{!l.length && <li className="px-4 py-10 text-center text-sm text-ink-gray">When somebody they sent pays, it stands here.</li>}</ul></Box>
      </div>
    </div>
  );
}

function Campaigns() {
  const s = useAll(), { addTo, changeIn, dropFrom } = useStore.getState(), l = salesOf(s), [edit, setEdit] = useState<Partial<PartnerCampaign> | null>(null), put = (p: Partial<PartnerCampaign>) => setEdit((x) => ({ ...x, ...p }));
  const save = () => { if (!edit?.name?.trim() || !edit.amount) return; const x = { name: edit.name.trim(), kind: edit.kind ?? 'percent', amount: edit.amount, every: !!edit.every, days: edit.days ?? 14, page: edit.page ?? '/', about: edit.about ?? '' } as const; if (edit.id) changeIn('partnerCampaigns', edit.id, x); else addTo('partnerCampaigns', { ...x, on: true, at: nowIso() }); setEdit(null); say(edit.id ? 'Saved' : 'The campaign is open', `${x.name}: ${partWords(x)}`); };
  return (
    <div data-tour="partners.campaigns">
      <Title title="Campaigns" sub="What somebody gets for a customer, and where the link leads."><Button data-tour="partners.newCampaign" onClick={() => setEdit({ kind: 'percent', amount: 10, days: 14, page: '/' })}><Plus size={16} />Create campaign</Button></Title>
      <Table rows={s.partnerCampaigns} onRow={(x) => setEdit(x)} empty="No campaign yet." cols={[{ head: 'Name', wide: true, cell: (x) => <span><b className="block font-semibold">{x.name}</b><span className="text-13 text-ink-gray">{x.about}</span></span> }, { head: 'Commission', cell: (x) => <span className="whitespace-nowrap">{partWords(x)}</span> }, { head: 'Affiliates', right: true, cell: (x) => s.partners.filter((p) => p.in.includes(x.id)).length }, { head: 'Customers', right: true, cell: (x) => l.filter((y) => y.campaign.id === x.id).length, hide: 'sm' }, { head: 'Revenue', right: true, cell: (x) => <b className="font-semibold">{usd(l.filter((y) => y.campaign.id === x.id).reduce((t, y) => t + y.paid, 0))}</b> }, { head: 'Status', cell: (x) => <Switch label={`${x.name} on`} on={x.on} onChange={(on) => { changeIn('partnerCampaigns', x.id, { on }); say(on ? 'It runs' : 'It stops', x.name); }} /> }]} menu={(x) => [{ label: 'Edit', run: () => setEdit(x) }, { label: 'Clone', run: () => { addTo('partnerCampaigns', { ...x, name: `${x.name}, copy`, at: nowIso() }); say('There is a second one'); } }, { label: 'Delete', bad: true, run: () => dropFrom('partnerCampaigns', x.id) }]} />
      {edit && <Drawer open onClose={() => setEdit(null)} title={edit.id ? 'Edit campaign' : 'Create campaign'} foot={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button data-tour="partners.saveCampaign" disabled={!edit.name?.trim() || !edit.amount} onClick={save}>{edit.id ? 'Save' : 'Create'}</Button></>}>
        <div className="space-y-4">
          <Field label="Campaign name" must><input aria-label="Campaign name" className={INPUT} value={edit.name ?? ''} onChange={(e) => put({ name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Commission type"><select aria-label="Commission type" className={INPUT} value={edit.kind} onChange={(e) => put({ kind: e.target.value as PartnerCampaign['kind'] })}><option value="percent">Percentage</option><option value="flat">Fixed amount</option></select></Field><Field label="Commission" must><span className="relative block"><input aria-label="Commission" type="number" min="0" step="any" className={cx(INPUT, 'pr-8')} value={edit.amount ?? ''} onChange={(e) => put({ amount: +e.target.value })} /><span className="absolute right-3 top-2 text-sm text-ink-gray">{edit.kind === 'flat' ? '$' : '%'}</span></span></Field></div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={!!edit.every} onChange={(e) => put({ every: e.target.checked })} />Also for the next bills of the same customer</label>
          <Field label="Payout after" hint="So many days after the customer paid."><select aria-label="Payout after" className={INPUT} value={edit.days} onChange={(e) => put({ days: +e.target.value })}>{[0, 7, 14, 30, 45, 60].map((d) => <option key={d} value={d}>{d ? `${d} days` : 'Right away'}</option>)}</select></Field>
          <Pages value={edit.page ?? '/'} onChange={(page) => put({ page })} />
          <Field label="Description"><textarea aria-label="Description" rows={2} className={AREA} value={edit.about ?? ''} onChange={(e) => put({ about: e.target.value })} /></Field>
        </div>
      </Drawer>}
    </div>
  );
}
function Pages({ value, onChange }: { value: string; onChange: (v: string) => void }) { const web = useStore((s) => s.account.website); return <Field label="The link leads to"><select aria-label="The link leads to" className={INPUT} value={value} onChange={(e) => onChange(e.target.value)}><option value="/">{web}</option><option value="/book">{web}/book</option><option value="/shop">{web}/shop</option></select></Field>; }

function Partners({ open, setOpen }: { open: ID | null; setOpen: (id: ID | null) => void }) {
  const nav = useNavigate(), s = useAll(), { changeIn, dropFrom } = useStore.getState(), [q, setQ] = useState(''), [form, setForm] = useState<{ name: string; email: string; phone: string; campaign: ID; contact?: ID } | null>(null), l = s.partners.filter((p) => `${p.name} ${p.email} ${p.code}`.toLowerCase().includes(q.toLowerCase())), x = s.partners.find((p) => p.id === open), hits = form && form.name.trim().length > 1 && !form.contact ? s.contacts.filter((c) => fullName(c).toLowerCase().includes(form.name.trim().toLowerCase())).slice(0, 4) : [];
  const save = () => { if (!form?.name.trim()) return; const c = s.contacts.find((y) => y.id === form.contact), p = addPartner({ ...(c ? { contact: c } : {}), name: form.name, email: form.email, phone: form.phone, campaign: form.campaign || undefined }); setForm(null); setOpen(p.id); say(`${p.name} has a link now`, linkOf(p)); };
  const start = () => setForm({ name: '', email: '', phone: '', campaign: s.partnerCampaigns.find((c) => c.on)?.id ?? '' });
  return (
    <div data-tour="partners.list">
      <Title title="Affiliates" sub="Customers and friends who send you somebody. Each one has a link of their own."><Button data-tour="partners.add" onClick={start}><Plus size={16} />Add affiliate</Button></Title>
      <div className="mb-3 flex flex-wrap items-center gap-2"><span className="relative"><Search size={15} className="absolute left-3 top-[11px] text-ink-gray" /><input aria-label="Search affiliates" placeholder="Search affiliates" value={q} onChange={(e) => setQ(e.target.value)} className={cx(INPUT, '!w-[260px] pl-9')} /></span><button type="button" aria-label="Download the affiliates" title="Download" onClick={() => { saveTable('affiliates', [['Name', 'Email', 'Phone', 'Link', 'New people', 'Customers', 'Revenue', 'Commission'], ...l.map((p) => { const n = sumsOf(s, p.id); return [p.name, p.email, p.phone, linkOf(p), `${n.leads}`, `${n.customers}`, `${n.sold}`, `${n.earned}`]; })]); say('Saved as affiliates.csv', plural(l.length, 'affiliate')); }} className="grid h-9 w-9 place-items-center rounded-md border border-line-strong bg-surface text-ink-strong"><Download size={16} /></button></div>
      <Table rows={l} onRow={(p) => setOpen(p.id)} empty="Nobody by that name." cols={[{ head: 'Name', wide: true, cell: (p) => <span><b className="block font-semibold">{p.name}</b><span className="text-13 text-ink-gray">{linkOf(p)}</span></span> }, { head: 'Clicks', right: true, cell: (p) => p.clicks, hide: 'md' }, { head: 'Leads', right: true, cell: (p) => p.brought.length }, { head: 'Customers', right: true, cell: (p) => sumsOf(s, p.id).customers }, { head: 'Revenue', right: true, cell: (p) => <b className="font-semibold">{usd(sumsOf(s, p.id).sold)}</b> }, { head: 'Commission', right: true, cell: (p) => usd(sumsOf(s, p.id).earned) }, { head: 'Status', cell: (p) => <Pill tone={p.off ? 'gray' : 'green'}>{p.off ? 'Inactive' : 'Active'}</Pill> }]} menu={(p) => [{ label: 'Copy the link', run: () => copy(linkOf(p)) }, { label: 'Open the link', run: () => nav(`/sites/home?from=${p.code}`) }, { label: p.off ? 'Activate' : 'Deactivate', run: () => changeIn('partners', p.id, { off: !p.off }) }, { label: 'Delete', bad: true, run: () => { dropFrom('partners', p.id); if (open === p.id) setOpen(null); } }]} />
      {form && <Drawer open onClose={() => setForm(null)} title="Add affiliate" foot={<><Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button><Button data-tour="partners.save" disabled={!form.name.trim()} onClick={save}>Add</Button></>}>
        <div className="space-y-4">
          <Field label="Name" must hint="Somebody you have already, or a new name."><input aria-label="Affiliate name" autoFocus className={INPUT} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, contact: undefined })} /></Field>
          {hits.length > 0 && <ul className="!mt-1.5 rounded-md border border-line">{hits.map((c) => <li key={c.id}><button type="button" onClick={() => setForm({ ...form, name: fullName(c), email: c.email, phone: c.phone, contact: c.id })} className="flex w-full justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-surface-sunken"><b className="font-medium text-ink">{fullName(c)}</b><span className="text-ink-gray">{c.phone}</span></button></li>)}</ul>}
          <Field label="Email"><input aria-label="Affiliate email" className={INPUT} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field><Field label="Phone"><input aria-label="Affiliate phone" className={INPUT} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label="Campaign"><select aria-label="Affiliate campaign" className={INPUT} value={form.campaign} onChange={(e) => setForm({ ...form, campaign: e.target.value })}>{s.partnerCampaigns.map((c) => <option key={c.id} value={c.id}>{c.name}, {partWords(c)}</option>)}</select></Field>
        </div>
      </Drawer>}
      {x && <One key={x.id} x={x} onClose={() => setOpen(null)} />}
    </div>
  );
}
/** Everything about one of them: the link, who came over it, what each of them brought. */
function One({ x, onClose }: { x: Partner; onClose: () => void }) {
  const s = useAll(), go = useGo(), n = sumsOf(s, x.id), l = salesOf(s, x.id), outs = s.payouts.filter((p) => p.partnerId === x.id), pay = () => { const [y] = payOut([x.id]); if (y) say(`${usd(y.amount)} to ${x.name}`, 'It goes out as a check, and the message is sent.'); };
  return (
    <Drawer open onClose={onClose} width={560} title={x.name} foot={<><Button variant="secondary" onClick={() => copy(linkOf(x), 'The link is copied')}><Copy size={15} />Copy the link</Button><Button data-tour="partners.payOne" disabled={!n.ready} onClick={pay}>{n.ready ? `Pay out ${usd(n.ready)}` : 'Nothing to pay out'}</Button></>}>
      <div className="space-y-5" data-id={x.id}>
        <p className="rounded-md border border-line bg-surface-sunken px-3 py-2.5 text-sm font-medium text-ink">{linkOf(x)}</p>
        <div className="grid grid-cols-3 gap-3">{([['New people', n.leads], ['Came in', usd(n.sold)], ['Commission', usd(n.earned)]] as const).map(([k, v]) => <div key={k} className="rounded-lg border border-line p-3"><p className="text-13 text-ink-gray">{k}</p><p className="mt-1 text-lg font-semibold text-ink">{v}</p></div>)}</div>
        <section><h3 className="text-sm font-semibold text-ink">Campaigns</h3><div className="mt-2 space-y-2">{s.partnerCampaigns.map((c) => <label key={c.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={x.in.includes(c.id)} onChange={(e) => putIn(x.id, c.id, e.target.checked)} />{c.name}<span className="ml-auto text-ink-gray">{partWords(c)}</span></label>)}</div></section>
        <section><h3 className="text-sm font-semibold text-ink">Who came</h3><ul className="mt-2 rounded-lg border border-line">{x.brought.map((b) => { const c = s.contacts.find((y) => y.id === b.contactId), v = l.filter((y) => y.contactId === b.contactId); return <li key={b.contactId} className="border-b border-line last:border-0"><button type="button" onClick={() => go(`/contacts/${b.contactId}`)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-surface-sunken"><span className="min-w-0 flex-1"><b className="block truncate font-medium text-ink">{c ? fullName(c) : 'Somebody'}</b><span className="text-13 text-ink-gray">{day(b.at)}</span></span>{v.length ? <span className="text-right"><b className="block font-semibold text-ink">{usd(v.reduce((t, y) => t + y.paid, 0))}</b><span className="text-13 text-good">+{usd(v.reduce((t, y) => t + y.part, 0))}</span></span> : <span className="text-13 text-ink-gray">Didn't buy yet</span>}</button></li>; })}{!x.brought.length && <li className="px-3 py-6 text-center text-sm text-ink-gray">Nobody yet. Send the link on WhatsApp.</li>}</ul></section>
        {outs.length > 0 && <section><h3 className="text-sm font-semibold text-ink">Paid out</h3><ul className="mt-2 rounded-lg border border-line">{outs.map((p) => <li key={p.id} className="flex justify-between border-b border-line px-3 py-2.5 text-sm last:border-0"><span className="text-ink-muted">{day(p.at)}, {p.how}</span><b className="font-semibold text-ink">{usd(p.amount)}</b></li>)}</ul></section>}
      </div>
    </Drawer>
  );
}

function Payouts({ onOpen }: { onOpen: (id: ID) => void }) {
  const s = useAll(), [part, setPart] = useState<'due' | 'paid'>('due'), [how, setHow] = useState<Payout['how']>('Check'), due = s.partners.map((p) => ({ ...p, n: sumsOf(s, p.id) })).filter((p) => p.n.ready > 0 || p.n.waits > 0), ready = due.filter((p) => p.n.ready > 0), sum = ready.reduce((t, p) => t + p.n.ready, 0), nameOf = (id: ID) => s.partners.find((p) => p.id === id)?.name ?? 'Somebody';
  const pay = (ids: ID[]) => { const l = payOut(ids, how); if (l.length) say(`${usd(l.reduce((t, x) => t + x.amount, 0))} paid out`, `${plural(l.length, 'partner')}, by ${how.toLowerCase()}. Everybody got a message.`); };
  return (
    <div data-tour="partners.payouts">
      <Title title="Payouts" sub="What your partners have coming. It counts itself out of the paid bills."><select aria-label="Paid by" value={how} onChange={(e) => setHow(e.target.value as Payout['how'])} className={cx(INPUT, '!w-32')}>{['Check', 'Zelle', 'Bank', 'Credit'].map((x) => <option key={x}>{x}</option>)}</select><Button data-tour="partners.payAll" disabled={!ready.length} onClick={() => pay(ready.map((p) => p.id))}>{ready.length ? `Pay all, ${usd(sum)}` : 'Nothing to pay'}</Button></Title>
      <div role="tablist" className="mb-4 flex gap-6 border-b border-line">{([['due', 'Due'], ['paid', 'Paid']] as const).map(([k, w]) => <button key={k} type="button" role="tab" aria-selected={part === k} onClick={() => setPart(k)} className={cx('-mb-px h-10 border-b-2 text-sm font-medium', part === k ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted')}>{w}</button>)}</div>
      {part === 'due' ? <Table rows={due} onRow={(p) => onOpen(p.id)} empty="Everybody is paid." cols={[{ head: 'Affiliate', wide: true, cell: (p) => <b className="font-semibold">{p.name}</b> }, { head: 'Customers', right: true, cell: (p) => p.n.customers }, { head: 'Commission', right: true, cell: (p) => usd(p.n.earned) }, { head: 'Waits for its days', right: true, cell: (p) => (p.n.waits ? usd(p.n.waits) : '-'), hide: 'sm' }, { head: 'Ready', right: true, cell: (p) => <b className="font-semibold">{usd(p.n.ready)}</b> }, { head: '', cell: (p) => <Button variant="secondary" size="sm" disabled={!p.n.ready} onClick={(e) => { e.stopPropagation(); pay([p.id]); }}>Pay</Button> }]} />
        : <Table rows={s.payouts} onRow={(p) => onOpen(p.partnerId)} empty="Nothing went out yet." cols={[{ head: 'Affiliate', wide: true, cell: (p) => <b className="font-semibold">{nameOf(p.partnerId)}</b> }, { head: 'Paid on', cell: (p) => day(p.at) }, { head: 'By', cell: (p) => p.how }, { head: 'Amount', right: true, cell: (p) => <b className="font-semibold">{usd(p.amount)}</b> }]} />}
    </div>
  );
}

function Media() {
  const l = useStore((s) => s.partnerMedia), a = useStore((s) => s.account), first = useStore((s) => s.partners[0]), { addTo, changeIn, dropFrom } = useStore.getState(), [edit, setEdit] = useState<Partial<PartnerMedia> | null>(null), link = first ? linkOf(first) : a.website, fill = (w: string) => w.replace(/\{link\}/g, link);
  const save = () => { if (!edit?.name?.trim()) return; const x = { name: edit.name.trim(), kind: edit.kind ?? 'words', words: edit.words ?? '' } as const; if (edit.id) changeIn('partnerMedia', edit.id, x); else addTo('partnerMedia', { ...x, at: nowIso() }); setEdit(null); say('Saved', x.name); };
  return (
    <div data-tour="partners.media">
      <Title title="Media" sub="Words and pictures your partners can send around. Everybody's own link goes in by itself."><Button onClick={() => setEdit({ kind: 'words' })}><Plus size={16} />Add media</Button></Title>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{l.map((m) => <Box key={m.id} data-id={m.id} title={<span className="flex items-center gap-2">{m.kind === 'email' ? <Mail size={16} /> : <MessageCircle size={16} />}{m.name}</span>}>
        <div className="p-4">{m.kind === 'picture' ? <div className="aspect-[1200/628] w-full overflow-hidden rounded-xl"><PostShot src={m.words} text={m.words} shape="wide" still /></div> : <p className="min-h-[132px] whitespace-pre-line text-sm leading-5 text-ink-muted">{fill(m.words)}</p>}<div className="mt-3 flex gap-3 border-t border-line pt-3 text-13 font-semibold"><button type="button" onClick={() => copy(fill(m.words))} className="text-brand-link">Copy</button><button type="button" onClick={() => setEdit(m)} className="text-ink-strong">Edit</button><button type="button" onClick={() => dropFrom('partnerMedia', m.id)} className="ml-auto text-bad">Delete</button></div></div></Box>)}</div>
      {!l.length && <p className="py-14 text-center text-sm text-ink-gray">Nothing here yet.</p>}
      {edit && <Drawer open onClose={() => setEdit(null)} title={edit.id ? 'Edit media' : 'Add media'} foot={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button disabled={!edit.name?.trim()} onClick={save}>Save</Button></>}><div className="space-y-4"><Field label="Name" must><input aria-label="Media name" className={INPUT} value={edit.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field><Field label="Type"><select aria-label="Media type" className={INPUT} value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value as PartnerMedia['kind'] })}><option value="words">Text</option><option value="picture">Picture</option><option value="email">Email</option></select></Field><Field label="Words" hint="{link} is everybody's own link."><textarea aria-label="Media words" rows={6} className={AREA} value={edit.words ?? ''} onChange={(e) => setEdit({ ...edit, words: e.target.value })} /></Field></div></Drawer>}
    </div>
  );
}

function Settings() {
  const nav = useNavigate(), [days, setDays] = usePref('partner.days', '90'), [own, setOwn] = usePref('partner.self', false), [tell, setTell] = usePref('partner.tell', false), [apply, setApply] = usePref('partner.apply', true), web = useStore((s) => s.account.website), [terms, setTerms] = usePref('partner.terms', 'You get your part when the customer you sent has paid. Please send only people who asked you.');
  const line = (label: string, hint: string, on: boolean, set: (x: boolean) => void) => <div key={label} className="flex items-start gap-4 border-b border-line py-4 last:border-0"><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">{label}</b><span className="mt-0.5 block text-13 text-ink-gray">{hint}</span></span><Switch label={label} on={on} onChange={set} /></div>;
  return (
    <div data-tour="partners.settings">
      <Title title="Affiliate Settings" sub="What holds for all of them." />
      <Box className="max-w-[760px]"><div className="px-5">
        {line('New partners can sign up by themselves', `Anybody can ask for a link at ${web}/partners.`, apply, setApply)}{apply && <p className="border-b border-line py-3"><Button size="sm" variant="secondary" onClick={() => nav('/sites/partners')} data-tour="partners.page">Open the page</Button></p>}{line('Tell a partner about every sale', 'They get a message when somebody they sent has paid.', tell, setTell)}{line('A partner can buy over their own link', 'Off: their own bills bring them nothing.', own, setOwn)}
        <div className="space-y-4 py-4"><Field label="A click counts for" hint="Whoever comes back within these days still counts for the same partner."><select aria-label="A click counts for" className={cx(INPUT, '!w-44')} value={days} onChange={(e) => setDays(e.target.value)}>{['30', '60', '90', '180', '365'].map((d) => <option key={d} value={d}>{d} days</option>)}</select></Field><Field label="Terms"><textarea aria-label="Terms" rows={3} className={AREA} value={terms} onChange={(e) => setTerms(e.target.value)} /></Field></div>
      </div></Box>
    </div>
  );
}
