/** Calendars > Rentals: a hall, a machine, a room by the hour or by the day. The listings, who has what, add-ons, fees that come by themselves, and how it all behaves. */
import { useState } from 'react';
import { CalendarClock, ExternalLink, Plus, Share2 } from 'lucide-react';
import type { Extra, Rental, RentalFee, Rented } from '@/data/more/book';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { extrasOf, howLong, leftOf, longOf, nextFree, priceWords, rentOut, setRented, spanOf, sumOf, whenRent, whyNot } from '@/store/rent';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { PhotoArt } from '../../sites/PhotoArt';
import { Flip, Parts, Pick } from '../../marketing/more/bits';
import { AREA, Box, copy, Dots, Drawer, Field, Find, Head, INPUT, Pill, say, Switch, Table, usd, type MenuItem } from '../../office/kit';
import { cx, fullName } from '@/utils';
import { field } from '../time';

const TABS = [['listings', 'Listings'], ['out', 'Bookings'], ['extras', 'Add-ons'], ['fees', 'Additional fees'], ['global', 'Global settings']] as const;
type Tab = (typeof TABS)[number][0];
export const STATE: Record<Rented['status'], [string, 'blue' | 'orange' | 'green' | 'gray']> = { booked: ['Booked', 'blue'], out: ['Out now', 'orange'], back: ['Back', 'green'], cancelled: ['Cancelled', 'gray'] };
const n = (w: string) => Math.max(0, Number(w.replace(/[^\d.]/g, '')) || 0);

export function Rentals() {
  const go = useGo(), a = useStore((s) => s.account), [at, setAt] = useState<Tab>('listings'), [edit, setEdit] = useState<ID | 'new' | null>(null), [book, setBook] = useState<ID | null>(null), all = useStore((s) => s.rentals), link = `${a.website}/rent`;
  return (
    <div data-tour="calendars.rentals" className="h-full overflow-y-auto px-4 py-5 sm:px-7">
      <Head title="Rentals" sub="What people can have by the hour or by the day. Never given out twice."><Button variant="secondary" onClick={() => go('/rent')}><ExternalLink size={15} />View booking page</Button><Button variant="secondary" onClick={() => copy(link, 'Booking link copied')}><Share2 size={15} />Share booking</Button><Button data-tour="rentals.new" onClick={() => setEdit('new')}><Plus size={16} />New listing</Button></Head>
      <Parts label="Parts of rentals" list={TABS} at={at} set={setAt} />
      {at === 'listings' && <Listings open={setEdit} book={setBook} />}
      {at === 'out' && <Bookings add={() => setBook(all.find((r) => r.on)?.id ?? null)} />}
      {at === 'extras' && <Extras />}
      {at === 'fees' && <Fees />}
      {at === 'global' && <Box><div className="divide-y divide-line"><Flip id="rent.self" title="Customers book by themselves" line="Off: they send a request, and somebody says yes." /><Pick id="rent.between" usual="30 minutes" title="Free time between two" line="To clean it and to look at it. Counts for what goes by the hour." of={['None', '30 minutes', '1 hour', '2 hours']} /><Flip id="rent.pay" title="Paid while booking" line="By card, on the same page." /><Pick id="rent.remind" usual="The evening before" title="A text before it starts" of={['Never', 'The evening before', 'Two hours before']} /><Pick id="rent.cancel" usual="Until 24 hours before" title="They can cancel" of={['Any time', 'Until 24 hours before', 'Until 3 days before', 'Only by phone']} /></div></Box>}
      {edit && <Edit key={edit} id={edit === 'new' ? undefined : edit} close={() => setEdit(null)} />}
      {book && <BookRental first={book} close={() => setBook(null)} done={() => { setBook(null); setAt('out'); }} />}
    </div>
  );
}

function Listings({ open, book }: { open: (id: ID) => void; book: (id: ID) => void }) {
  const s = useStore(), { changeIn, dropFrom, addTo } = useStore.getState(), [q, setQ] = useState(''), [cat, setCat] = useState(''), [order, setOrder] = useState('new'), [fresh, setFresh] = useState<string | null>(null), cats = [...new Set(s.rentals.map((r) => r.category).filter(Boolean))];
  const rows = s.rentals.filter((r) => (!cat || r.category === cat) && `${r.name} ${r.about}`.toLowerCase().includes(q.trim().toLowerCase())).sort((x, y) => (order === 'name' ? x.name.localeCompare(y.name) : order === 'price' ? y.price - x.price : y.at.localeCompare(x.at)));
  const menu = (r: Rental): MenuItem[] => [{ label: 'Edit', run: () => open(r.id) }, { label: 'Book it for somebody', run: () => book(r.id) }, { label: 'Clone', run: () => { addTo('rentals', { ...r, name: `${r.name}, copy`, at: nowIso() }); say('Copied'); } }, { label: r.on ? 'Switch off' : 'Switch on', run: () => { changeIn('rentals', r.id, { on: !r.on }); say(r.on ? 'Nobody can book it now' : 'It can be booked'); } }, { label: 'Delete', bad: true, run: () => { dropFrom('rentals', r.id); say('Deleted', r.name); } }];
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2"><Find value={q} onChange={setQ} label="Search" /><select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select><select aria-label="Sort by" value={order} onChange={(e) => setOrder(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="new">Sort by: Newest</option><option value="name">Sort by: Name</option><option value="price">Sort by: Price</option></select><Button variant="secondary" onClick={() => setFresh('')}><Plus size={15} />New category</Button></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rows.map((r) => { const free = nextFree(s, r, r.least, Date.now(), 1)[0], left = leftOf(s, r, Date.now(), Date.now() + 36e5); return (
        <article key={r.id} data-id={r.id} className="overflow-hidden rounded-xl border border-line bg-surface shadow-card"><button type="button" onClick={() => open(r.id)} className="block w-full text-left"><PhotoArt words={`${r.name} ${r.category}`} color={s.account.color} height={110} /><span className="block px-4 pt-3 text-15 font-semibold text-ink">{r.name}</span><span className="block px-4 text-13 text-ink-gray">{r.about}</span></button>
          <div className="flex items-center gap-2 px-4 py-3 text-sm"><b className="font-semibold text-ink">{priceWords(r)}</b><span className="flex-1" />{!r.on ? <Pill>Off</Pill> : left ? <Pill tone="green">{r.count > 1 ? `${left} of ${r.count} free now` : 'Free now'}</Pill> : <Pill tone="orange">Out now</Pill>}<Dots items={menu(r)} label={`More for ${r.name}`} /></div>
          <div className="flex items-center gap-2 border-t border-line px-4 py-2.5 text-13 text-ink-gray"><CalendarClock size={14} /><span className="min-w-0 flex-1 truncate">{free ? `Next free: ${whenRent(r, { start: new Date(free.start).toISOString(), end: new Date(free.end).toISOString() })}` : 'Not free in the next weeks'}</span><button type="button" disabled={!r.on} onClick={() => book(r.id)} className="font-semibold text-brand-link disabled:opacity-40">Book</button></div></article>); })}</div>
      {!rows.length && <p className="rounded-lg border border-line bg-surface py-14 text-center text-sm text-ink-gray">Nothing here yet.</p>}
      {fresh !== null && <Drawer open width={420} onClose={() => setFresh(null)} title="New category" foot={<Button disabled={!fresh.trim() || !rows.length} onClick={() => { changeIn('rentals', rows[0].id, { category: fresh.trim() }); setCat(fresh.trim()); setFresh(null); say(`${rows[0].name} stands in it`, 'Put more in by editing them.'); }}>Create</Button>}><Field label="Name" hint={rows[0] && `${rows[0].name} goes in first.`}><input autoFocus className={INPUT} value={fresh} onChange={(e) => setFresh(e.target.value)} /></Field></Drawer>}
    </>
  );
}

function Bookings({ add }: { add: () => void }) {
  const s = useStore(), go = useGo(), [which, setWhich] = useState<'live' | 'all'>('live'), rows = s.rented.filter((x) => which === 'all' || x.status === 'out' || x.status === 'booked').sort((a, b) => a.start.localeCompare(b.start));
  return (
    <>
      <div className="mb-3 flex items-center gap-2"><Parts label="Which ones" list={[['live', 'Coming and out'], ['all', 'All']]} at={which} set={setWhich} /><span className="flex-1" /><Button onClick={add}><Plus size={15} />New booking</Button></div>
      <Table<Rented> rows={rows} empty="Nobody has anything right now." cols={[{ head: 'What', wide: true, cell: (x) => <b className="font-semibold">{s.rentals.find((r) => r.id === x.rentalId)?.name ?? 'Gone'}</b> }, { head: 'Who', cell: (x) => { const c = s.contacts.find((q) => q.id === x.contactId); return c ? <button type="button" className="font-medium text-brand-link" onClick={() => go('/contacts', ['contact', c.id])}>{fullName(c)}</button> : 'Gone'; } }, { head: 'When', cell: (x) => whenRent(s.rentals.find((r) => r.id === x.rentalId), x), hide: 'sm' }, { head: 'Total', right: true, cell: (x) => usd(x.total), hide: 'md' }, { head: 'Status', cell: (x) => <Pill tone={STATE[x.status][1]}>{x.status === 'out' && +new Date(x.end) < Date.now() ? 'Late' : STATE[x.status][0]}</Pill> }]}
        menu={(x) => [...(x.status === 'booked' ? [{ label: 'It went out', run: () => { setRented(x.id, 'out'); say('Out now'); } }] : []), ...(x.status === 'out' ? [{ label: 'It came back', run: () => { setRented(x.id, 'back'); say('Back', 'What was held on the card is free again.'); } }] : []), ...(x.invoiceId ? [{ label: 'Open the bill', run: () => go('/payments', ['invoice', x.invoiceId!]) }] : []), ...(x.status === 'booked' ? [{ label: 'Cancel', bad: true, run: () => { setRented(x.id, 'cancelled'); say('Cancelled', 'It can be booked again.'); } }] : [])]} />
    </>
  );
}

function Extras() {
  const l = useStore((s) => s.extras), { addTo, changeIn, dropFrom } = useStore.getState(), [edit, setEdit] = useState<Omit<Extra, 'id'> & { id?: ID } | null>(null);
  const keep = () => { if (!edit) return; const { id, ...x } = edit; if (id) changeIn('extras', id, x); else { const e = addTo('extras', x); useStore.getState().rentals.forEach((r) => changeIn('rentals', r.id, { extras: [...r.extras, e.id] })); } setEdit(null); say(id ? 'Saved' : `"${x.name}" can be taken along`); };
  return (
    <>
      <div className="mb-3 flex justify-end"><Button onClick={() => setEdit({ name: '', price: 0, per: 'once', on: true })}><Plus size={15} />Add new</Button></div>
      <Table<Extra> rows={l} onRow={setEdit} empty="No add-ons yet." cols={[{ head: 'Name', wide: true, cell: (e) => <b className="font-semibold">{e.name}</b> }, { head: 'Price', right: true, cell: (e) => `${usd(e.price)}${e.per === 'hour' ? ' an hour' : ''}` }, { head: 'On', cell: (e) => <Switch label={`${e.name} on`} on={e.on} onChange={(on) => changeIn('extras', e.id, { on })} /> }]} menu={(e) => [{ label: 'Edit', run: () => setEdit(e) }, { label: 'Delete', bad: true, run: () => { dropFrom('extras', e.id); say('Deleted'); } }]} />
      {edit && <Drawer open width={420} onClose={() => setEdit(null)} title={edit.id ? edit.name : 'New add-on'} foot={<Button disabled={!edit.name.trim()} onClick={keep}>Save</Button>}><div className="space-y-4"><Field label="Name" must><input autoFocus className={INPUT} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field><Field label="Price"><input inputMode="decimal" className={INPUT} value={edit.price || ''} onChange={(e) => setEdit({ ...edit, price: n(e.target.value) })} /></Field><Field label="Counts"><select className={INPUT} value={edit.per} onChange={(e) => setEdit({ ...edit, per: e.target.value as Extra['per'] })}><option value="once">Once</option><option value="hour">Every hour</option></select></Field></div></Drawer>}
    </>
  );
}
function Fees() {
  const l = useStore((s) => s.rentalFees), { addTo, changeIn, dropFrom } = useStore.getState(), [edit, setEdit] = useState<Omit<RentalFee, 'id'> & { id?: ID } | null>(null);
  return (
    <>
      <div className="mb-3 flex items-center gap-3"><p className="flex-1 text-13 text-ink-gray">These go on every rental by themselves, each as a line of its own.</p><Button onClick={() => setEdit({ name: '', amount: 0, percent: false, on: true })}><Plus size={15} />Add new</Button></div>
      <Table<RentalFee> rows={l} onRow={setEdit} empty="No fees." cols={[{ head: 'Name', wide: true, cell: (f) => <b className="font-semibold">{f.name}</b> }, { head: 'How much', right: true, cell: (f) => (f.percent ? `${f.amount}%` : usd(f.amount)) }, { head: 'On', cell: (f) => <Switch label={`${f.name} on`} on={f.on} onChange={(on) => changeIn('rentalFees', f.id, { on })} /> }]} menu={(f) => [{ label: 'Edit', run: () => setEdit(f) }, { label: 'Delete', bad: true, run: () => { dropFrom('rentalFees', f.id); say('Deleted'); } }]} />
      {edit && <Drawer open width={420} onClose={() => setEdit(null)} title={edit.id ? edit.name : 'New fee'} foot={<Button disabled={!edit.name.trim() || !edit.amount} onClick={() => { const { id, ...x } = edit; if (id) changeIn('rentalFees', id, x); else addTo('rentalFees', x); setEdit(null); say('Saved'); }}>Save</Button>}><div className="space-y-4"><Field label="Name" must><input autoFocus className={INPUT} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="Cleaning" /></Field><Field label="How much"><input inputMode="decimal" className={INPUT} value={edit.amount || ''} onChange={(e) => setEdit({ ...edit, amount: n(e.target.value) })} /></Field><Field label="Counted"><select className={INPUT} value={edit.percent ? 'p' : 'd'} onChange={(e) => setEdit({ ...edit, percent: e.target.value === 'p' })}><option value="d">Dollars</option><option value="p">Percent of the price</option></select></Field></div></Drawer>}
    </>
  );
}

function Edit({ id, close }: { id?: ID; close: () => void }) {
  const s = useStore(), was = s.rentals.find((r) => r.id === id), { addTo, changeIn } = s, [x, setX] = useState<Omit<Rental, 'id'>>(was ?? { name: '', about: '', category: s.rentals[0]?.category ?? 'Rooms', per: 'hour', price: 0, least: 1, count: 1, hold: 0, extras: s.extras.map((e) => e.id), on: true, at: nowIso() });
  const set = (p: Partial<Rental>) => setX({ ...x, ...p }), num = (label: string, k: 'price' | 'least' | 'count' | 'hold', hint?: string) => <Field label={label} hint={hint}><input inputMode="decimal" className={INPUT} value={x[k] || ''} onChange={(e) => set({ [k]: n(e.target.value) })} /></Field>;
  const keep = () => { const v = { ...x, name: x.name.trim(), least: Math.max(1, x.least), count: Math.max(1, Math.round(x.count)) }; if (was) changeIn('rentals', was.id, v); else addTo('rentals', v); close(); say(was ? 'Saved' : `${v.name} can be booked`); };
  return (
    <Drawer open onClose={close} title={was ? was.name : 'New listing'} tour="rentals.edit" foot={<><Button variant="secondary" onClick={close}>Cancel</Button><Button disabled={!x.name.trim() || !x.price} onClick={keep}>Save</Button></>}>
      <div className="space-y-4"><Field label="Name" must><input autoFocus={!was} className={INPUT} value={x.name} onChange={(e) => set({ name: e.target.value })} /></Field><Field label="Description"><textarea rows={2} className={AREA} value={x.about} onChange={(e) => set({ about: e.target.value })} /></Field>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Category"><input className={INPUT} list="rent-cats" value={x.category} onChange={(e) => set({ category: e.target.value })} /><datalist id="rent-cats">{[...new Set(s.rentals.map((r) => r.category))].map((c) => <option key={c} value={c} />)}</datalist></Field><Field label="Goes by"><select className={INPUT} value={x.per} onChange={(e) => set({ per: e.target.value as Rental['per'] })}><option value="hour">The hour</option><option value="day">The day</option></select></Field>{num(`Price ${x.per === 'hour' ? 'an hour' : 'a day'}`, 'price')}{num(`At least, ${x.per}s`, 'least')}{num('How many are there', 'count', 'So many can be out at the same time.')}{num('Held on the card', 'hold', 'Goes back when it comes back whole.')}</div>
        {!!s.extras.length && <div><p className="mb-1.5 text-13 font-medium text-ink-strong">Add-ons one can take with it</p><div className="space-y-1.5">{s.extras.map((e) => <label key={e.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" checked={x.extras.includes(e.id)} onChange={() => set({ extras: x.extras.includes(e.id) ? x.extras.filter((q) => q !== e.id) : [...x.extras, e.id] })} />{e.name}<span className="text-ink-gray">{usd(e.price)}</span></label>)}</div></div>}
        <label className="flex items-center justify-between text-sm text-ink-strong">It can be booked<Switch label="It can be booked" on={x.on} onChange={(on) => set({ on })} /></label></div>
    </Drawer>
  );
}

/** Give it to somebody: the day, how long, what goes with it, and the sum that counts along. */
export function BookRental({ first, close, done }: { first: ID; close: () => void; done: () => void }) {
  const s = useStore(), [id, setId] = useState(first), r = s.rentals.find((q) => q.id === id) ?? s.rentals[0], [who, setWho] = useState(''), start = nextFree(s, r, r.least, Date.now(), 1)[0]?.start ?? Date.now() + 864e5, [day, setDay] = useState(() => field(new Date(start))), [hour, setHour] = useState(() => new Date(start).toTimeString().slice(0, 5)), [long, setLong] = useState(r.least), [extras, setExtras] = useState<ID[]>([]);
  const [h, m] = hour.split(':').map(Number), at = spanOf(r, +new Date(`${day}T00:00`), h * 60 + m, Math.max(long, 1)), no = whyNot(s, r, at.start, at.end), sum = sumOf(s, r, Math.max(long, 1), extras);
  return (
    <Drawer open onClose={close} title="New booking" foot={<><span className="mr-auto text-sm text-ink-strong">Together <b className="font-semibold">{usd(sum.total)}</b></span><Button disabled={!who || !!no} data-tour="rentals.book" onClick={() => { if (rentOut({ rentalId: r.id, contactId: who, start: at.start, end: at.end, extras })) { say('Booked', 'The bill is written, and a text went out.'); done(); } }}>Book it</Button></>}>
      <div className="space-y-4"><Field label="What"><select className={INPUT} value={id} onChange={(e) => { setId(e.target.value); const q = s.rentals.find((z) => z.id === e.target.value)!; setLong(q.least); setExtras([]); }}>{s.rentals.filter((q) => q.on || q.id === id).map((q) => <option key={q.id} value={q.id}>{q.name}, {priceWords(q)}</option>)}</select></Field>
        <Field label="Who"><select aria-label="Who" className={INPUT} value={who} onChange={(e) => setWho(e.target.value)}><option value="">Pick a customer</option>{s.contacts.map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}</select></Field>
        <div className="grid gap-3 sm:grid-cols-3"><Field label="Day"><input type="date" className={INPUT} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></Field>{r.per === 'hour' && <Field label="From"><input type="time" step={1800} className={INPUT} value={hour} onChange={(e) => e.target.value && setHour(e.target.value)} /></Field>}<Field label={r.per === 'hour' ? 'Hours' : 'Days'}><input inputMode="numeric" className={INPUT} value={long || ''} onChange={(e) => setLong(n(e.target.value))} /></Field></div>
        {no ? <p role="status" className="rounded-lg bg-warn-soft px-3.5 py-2.5 text-sm text-warn">{no}.</p> : <p role="status" className="rounded-lg bg-good-soft px-3.5 py-2.5 text-sm text-good">Free. {whenRent(r, { start: new Date(at.start).toISOString(), end: new Date(at.end).toISOString() })}.</p>}
        {!!extrasOf(s, r).length && <div className="space-y-1.5"><p className="text-13 font-medium text-ink-strong">Add-ons</p>{extrasOf(s, r).map((e) => <label key={e.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" checked={extras.includes(e.id)} onChange={() => setExtras(extras.includes(e.id) ? extras.filter((q) => q !== e.id) : [...extras, e.id])} />{e.name}<span className="text-ink-gray">{usd(e.price)}</span></label>)}</div>}
        <div className="divide-y divide-line rounded-lg border border-line text-sm">{sum.lines.map((l) => <p key={l.name} className="flex justify-between gap-3 px-3.5 py-2 text-ink"><span className="min-w-0 truncate">{l.name}</span>{usd(l.unitPrice)}</p>)}{r.hold > 0 && <p className="flex justify-between px-3.5 py-2 text-ink-gray"><span>Held on the card, goes back</span>{usd(r.hold)}</p>}</div></div>
    </Drawer>
  );
}
/** What stands on the calendar under Rentals. */
export const rentWords = (r: Rental | undefined, x: Rented) => `${r?.name ?? 'Rental'}${r ? `, ${howLong(r, longOf(r, x))}` : ''}`;
