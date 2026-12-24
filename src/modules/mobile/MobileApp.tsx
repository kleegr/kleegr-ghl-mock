/** Client Portal > Branded Mobile App: his customers get an app with his name on it. The phone beside it is the app itself, with a customer's real records in it. */
import { useState, type ReactNode } from 'react';
import { CalendarDays, Check, CreditCard, FileSignature, Home, Phone, Send, Wrench } from 'lucide-react';
import { create } from 'zustand';
import { Button } from '@/components/ui/primitives';
import { usePagePath } from '@/components/shell/useShell';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx, fullName } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';
import { Box, day, dayTime, Field, Head, INPUT, onColor, Pill, say, usd } from '../office/kit';

/** What he changed. Empty: it goes by the account. */
const useApp = perVisitor(create<{ name: string; hello: string; color: string; sentAt?: string }>(() => ({ name: '', hello: '', color: '' })));
const SWATCHES = ['#155eef', '#0e7090', '#146c43', '#b54708', '#c01048', '#5925dc', '#1d2939'];

export function MobileApp() {
  usePagePath('Branded Mobile App');
  const account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), portal = useStore((s) => s.portal), write = useStore((s) => s.write), app = useApp();
  const name = app.name || account.name, color = app.color || account.color, people = portal.map((p) => contacts.find((c) => c.id === p.contactId)).filter((c) => c !== undefined);
  const [who, setWho] = useState<ID>(''), invoices = useStore((s) => s.invoices), owes = (id: ID) => invoices.filter((v) => v.contactId === id && v.status !== 'draft' && v.status !== 'paid').length, person = people.find((c) => c.id === who) ?? [...people].sort((a, b) => owes(b.id) - owes(a.id))[0] ?? contacts[0];
  const steps = [{ name: 'Name and icon', done: true }, { name: 'Colors', done: true }, { name: 'Sent to the app stores', done: !!app.sentAt }];
  const tell = () => { people.forEach((c) => write(c.id, `Hi ${c.firstName}, ${account.name} has an app now. Your bills, papers and appointments are in it: ${account.website}/app`, { channel: 'sms' })); say(`${people.length} customers got the link`); };
  return (
    <div data-tour="mobile-app.page" className="min-h-full bg-surface px-4 py-5 sm:px-6">
      <Head title="Branded Mobile App" sub="Your customers get an app with your name on it: bills, papers, appointments and work in one place.">
        <Button variant="secondary" disabled={!people.length} onClick={tell}><Send size={15} />Text it to {people.length} customers</Button>
        <Button data-tour="mobile-app.publish" disabled={!!app.sentAt} onClick={() => { useApp.setState({ sentAt: new Date().toISOString() }); say('Sent to the app stores', 'Apple and Google look at it first, that takes a few days.'); }}>{app.sentAt ? 'In review' : 'Publish'}</Button>
      </Head>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Box title="Where it stands" right={<Pill tone={app.sentAt ? 'orange' : 'gray'}>{app.sentAt ? 'In review' : 'Not published'}</Pill>}>
            <ol className="grid gap-px bg-line sm:grid-cols-3">{steps.map((s, i) => <li key={s.name} className="flex items-center gap-3 bg-surface p-4 text-sm font-medium text-ink"><span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-13 font-semibold', s.done ? 'bg-good-soft text-good' : 'bg-surface-behind text-ink-muted')}>{s.done ? <Check size={15} /> : i + 1}</span><span>{s.name}{i === 2 && app.sentAt && <span className="block text-xs font-normal text-ink-gray">{dayTime(app.sentAt)}</span>}</span></li>)}</ol>
          </Box>
          <Box title="App details">
            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <Field label="App name" hint="30 letters at most, it stands under the icon"><input className={INPUT} maxLength={30} value={name} onChange={(e) => useApp.setState({ name: e.target.value })} /></Field>
              <Field label="First line in the app"><input className={INPUT} value={app.hello} placeholder="Good to see you" onChange={(e) => useApp.setState({ hello: e.target.value })} /></Field>
            </div>
            <div className="flex flex-wrap items-center gap-5 border-t border-line p-4">
              <div className="text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl text-xl font-bold shadow-card" style={{ background: color, color: onColor(color) }}>{account.logoText}</span><span className="mt-1.5 block max-w-[90px] truncate text-xs text-ink-muted">{name}</span></div>
              <div><p className="mb-2 text-13 font-medium text-ink-strong">Color of the app</p><div className="flex flex-wrap gap-2.5">{Array.from(new Set([account.color, ...SWATCHES])).map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={c === color} onClick={() => useApp.setState({ color: c })} className={cx('h-9 w-9 rounded-full border-2 border-white', c === color && 'ring-2 ring-brand')} style={{ background: c }} />)}</div></div>
            </div>
          </Box>
          <Box title="What customers can do in it">
            <ul className="grid gap-px bg-line sm:grid-cols-2">{([[CreditCard, 'Pay a bill', 'By card, right in the app'], [CalendarDays, 'See and cancel a time', 'The office knows at once'], [FileSignature, 'Sign a paper', 'With a finger'], [Wrench, 'Follow the work', 'When it has a time, when it is done']] as const).map(([I, a, b]) => <li key={a} className="flex items-center gap-3 bg-surface p-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-link"><I size={17} /></span><span><b className="block text-sm font-medium text-ink">{a}</b><span className="text-13 text-ink-gray">{b}</span></span></li>)}</ul>
          </Box>
        </div>
        <div>
          <label className="mb-3 flex items-center justify-between gap-3 text-13 font-medium text-ink-strong">What this customer sees<select aria-label="Customer" className="h-9 max-w-[180px] rounded-md border border-line-strong bg-surface px-2 text-sm" value={person?.id ?? ''} onChange={(e) => setWho(e.target.value)}>{(people.length ? people : contacts.slice(0, 10)).map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}</select></label>
          {person && <AppPhone key={person.id} id={person.id} name={name} color={color} hello={app.hello || 'Good to see you'} />}
        </div>
      </div>
    </div>
  );
}

/** The app on a phone. Pressing works: a paid bill is paid. */
function AppPhone({ id, name, color, hello }: { id: ID; name: string; color: string; hello: string }) {
  const s = useStore(), [tab, setTab] = useState<'home' | 'bills' | 'times' | 'papers'>('home'), on = onColor(color), c = s.contacts.find((x) => x.id === id);
  if (!c) return null;
  const bills = s.invoices.filter((v) => v.contactId === id && v.status !== 'draft').sort((a, b) => Number(a.status === 'paid') - Number(b.status === 'paid')), open = bills.filter((v) => v.status !== 'paid'), papers = s.papers.filter((p) => p.contactId === id && p.status !== 'draft');
  const times = s.appointments.filter((x) => x.contactId === id && x.status !== 'cancelled' && +new Date(x.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), button = 'h-9 shrink-0 rounded-lg px-3.5 text-13 font-semibold';
  const card = (key: string, title: string, small: string, right: ReactNode) => <div key={key} data-id={key} className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-card"><span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold text-ink">{title}</b><span className="block text-xs text-ink-gray first-letter:uppercase">{small}</span></span>{right}</div>;
  const bill = (v: (typeof bills)[number]) => card(v.id, v.name ?? v.number, `${usd(v.total)}, ${day(v.issuedAt)}`, v.status === 'paid' ? <Pill tone="green">Paid</Pill> : <button type="button" className={button} style={{ background: color, color: on }} onClick={() => { s.payInvoice(v.id, 'card'); say('Paid in the app', `${usd(v.total)} from ${fullName(c)}`); }}>Pay</button>);
  const time = (x: (typeof times)[number]) => card(x.id, x.title, spoken(x.startTime), <button type="button" className="text-13 font-semibold text-bad" onClick={() => { s.updateAppointment(x.id, { status: 'cancelled' }); say('Cancelled in the app', 'The office knows.'); }}>Cancel</button>);
  const none = (words: string) => <p className="rounded-xl border border-dashed border-line-strong bg-white/60 py-8 text-center text-13 text-ink-gray">{words}</p>;
  const NAV = [['home', Home, 'Home'], ['bills', CreditCard, 'Bills'], ['times', CalendarDays, 'Times'], ['papers', FileSignature, 'Papers']] as const;
  return (
    <div data-tour="mobile-app.phone" className="mx-auto flex h-[600px] w-[300px] flex-col overflow-hidden rounded-[42px] border-[9px] border-[#101828] bg-[#f2f4f7] shadow-pop">
      <header className="shrink-0 px-5 pb-5 pt-6" style={{ background: color, color: on }}><p className="flex items-center gap-2.5 text-sm font-semibold"><span className="grid h-7 w-7 place-items-center rounded-lg bg-white/20 text-[11px] font-bold">{s.account.logoText}</span><span className="truncate">{name}</span></p><p className="mt-4 text-13 opacity-80">{hello}</p><p className="text-xl font-semibold leading-7">{c.firstName || c.lastName}</p></header>
      <main className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {tab === 'home' && <>
          <button type="button" onClick={() => setTab('bills')} className="w-full rounded-xl bg-white p-3.5 text-left shadow-card"><span className="block text-xs text-ink-gray">To pay</span><b className="text-2xl font-semibold text-ink">{usd(open.reduce((n, v) => n + v.total, 0))}</b></button>
          {times[0] ? time(times[0]) : none('No appointment ahead')}
          {open[0] && bill(open[0])}
          <span className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold" style={{ background: `${color}1a`, color }}><Phone size={16} />{s.account.phone}</span>
        </>}
        {tab === 'bills' && (bills.length ? bills.map(bill) : none('No bills'))}
        {tab === 'times' && (times.length ? times.map(time) : none('No appointment ahead'))}
        {tab === 'papers' && (papers.length ? papers.map((p) => card(p.id, p.title, day(p.sentAt ?? p.createdAt), p.status === 'waiting' ? <button type="button" className={button} style={{ background: color, color: on }} onClick={() => { s.signPaper(p.id, { name: fullName(c) }); say('Signed in the app', fullName(c)); }}>Sign</button> : <Pill tone="green">Signed</Pill>)) : none('No papers'))}
      </main>
      <nav aria-label="In the app" className="grid shrink-0 grid-cols-4 border-t border-line bg-white pb-3 pt-1.5">{NAV.map(([k, I, label]) => <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)} className="flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium text-ink-gray" style={tab === k ? { color } : undefined}><I size={19} />{label}</button>)}</nav>
    </div>
  );
}
