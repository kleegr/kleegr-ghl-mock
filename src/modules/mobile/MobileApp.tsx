/** Client Portal > Branded Mobile App: his customers get an app with his name on it. The phone beside it is the app itself, with a customer's real records in it. */
import { useState, type ReactNode } from 'react';
import { CalendarDays, Check, CreditCard, FileSignature, Home, Phone, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { create } from 'zustand';
import { Button } from '@/components/ui/primitives';
import { usePagePath } from '@/components/shell/useShell';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx, fullName } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';
import { Head, LogoArt, LogoLine } from '../media/Logo';
import { usePref } from '../settings/usePref';
import { AREA, Box, day, dayTime, Field, INPUT, onColor, Pill, say, usd } from '../office/kit';

/** What he changed. Empty: it goes by the account. */
const useApp = perVisitor(create<{ name: string; hello: string; color: string; about: string; kind: string; begun: boolean; sentAt?: string }>(() => ({ name: '', hello: '', color: '', about: '', kind: 'Business', begun: false })));
const SWATCHES = ['#155eef', '#0e7090', '#146c43', '#b54708', '#c01048', '#5925dc', '#1d2939'];
const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'branding', label: 'Branding' }, { id: 'setup', label: 'App setup' }];

export function MobileApp() {
  const nav = useNavigate(), [tab, setTab_] = useState('overview'), app = useApp(), setTab = (t: string) => setTab_(t === 'overview' || useApp.getState().begun ? t : 'overview'); usePagePath('Branded Mobile App', TABS, tab, setTab);
  const account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), portal = useStore((s) => s.portal), write = useStore((s) => s.write);
  const name = app.name || account.name, color = app.color || account.color, people = portal.map((p) => contacts.find((c) => c.id === p.contactId)).filter((c) => c !== undefined);
  const tell = () => { people.forEach((c) => write(c.id, `Hi ${c.firstName}, ${account.name} has an app now. Your bills, papers and appointments are in it: ${account.website}/app`, { channel: 'sms' })); say(`${people.length} customers got the link`); };
  const begin = () => { useApp.setState({ begun: true }); setTab_('branding'); }, submit = () => { useApp.setState({ sentAt: new Date().toISOString() }); setTab_('overview'); say('Submitted', 'We\'re building your app now.'); };
  const at = app.sentAt ? 2 : app.begun ? 1 : 0, link = (words: string, run: () => void, tour?: string) => <button type="button" data-tour={tour} onClick={run} className="mt-0.5 block font-medium text-brand-link">{words}</button>;
  const steps: [string, string, ReactNode?][] = [
    ['Get started', 'Start your branded app, then tell us about it. You\'ll subscribe when you submit.', at === 0 && link('Get started', begin, 'mobile-app.start')],
    ['Add your branding and details', 'Your logo, your colors and the words for the app stores. We build your app out of these.', at === 1 && <span className="flex gap-6">{link('Branding', () => setTab_('branding'))}{link('App setup', () => setTab_('setup'))}</span>],
    ['We\'re building your app', 'Our team builds it and sends it to the app stores. That usually takes about a week, and there\'s nothing for you to do.', at === 2 && <span className="mt-0.5 block text-ink-gray">Submitted {dayTime(app.sentAt!)}</span>],
    ['Store review', 'Apple and Google look at it, up to 2 weeks. We tell you when they need something from you. After that you share the link with your customers.', at === 2 && !!people.length && link(`Text the link to ${people.length} customers`, tell)],
  ];
  return (
    <div data-tour="mobile-app.page" className="min-h-full bg-surface px-6 pb-10 pt-9">
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><h1 className="text-2xl font-semibold leading-8 text-ink">Branded Mobile App Builder</h1><p className="text-[15px] leading-6 text-ink-muted">Customize your mobile app's icon, and onboarding experience for a fully branded user journey.</p></div><Button variant="secondary" data-tour="mobile-app.call" onClick={() => nav('/free-demo')}><CalendarDays size={16} />Book a call with our team</Button></div>
      <div role="tablist" aria-label="Branded Mobile App" className="mt-7 flex gap-8 border-b border-line">{TABS.map((t) => { const off = t.id !== 'overview' && !app.begun; return <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} disabled={off} title={off ? 'Press Get started first' : undefined} onClick={() => setTab(t.id)} className={cx('-mb-px h-10 border-b-2 text-sm font-semibold', tab === t.id ? 'border-brand text-brand-link' : off ? 'border-transparent text-ink-subtle' : 'border-transparent text-ink-muted hover:text-ink')}>{t.label}</button>; })}</div>
      {tab === 'overview' && (
        <div className="grid gap-10 pt-6 lg:grid-cols-[330px_minmax(0,1fr)]">
          <div><h2 className="text-2xl font-medium leading-[30px] text-ink-strong">{at === 2 ? 'Your branded mobile app is on its way' : 'Your branded mobile app is a few steps from launch'}</h2><p className="mt-3.5 text-lg leading-[26px] text-ink-muted">Here's what happens next, and what we need from you along the way.</p></div>
          <ol className="max-w-[860px]">{steps.map(([title, line, act], i) => { const on = i === at, done = i < at; return (
            <li key={title} aria-current={on ? 'step' : undefined} className="relative flex gap-2.5 pb-6 last:pb-0">
              {i < 3 && <span className="absolute bottom-0 left-[13px] top-8 w-px bg-line-strong" />}
              <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm', on ? 'bg-brand font-medium text-white' : done ? 'bg-good-soft text-good' : 'border border-line-strong text-ink-subtle')}>{done ? <Check size={15} /> : i + 1}</span>
              <div className="min-w-0 pt-0.5 text-base leading-[22px] text-ink-muted"><h3 className={cx('mb-1 text-[15px] font-semibold', on || done ? 'text-ink' : 'text-ink-subtle')}>{title}</h3>{line}{act}</div>
            </li>); })}</ol>
        </div>
      )}
      {tab === 'branding' && <Branding name={name} color={color} people={people.length ? people.map((c) => c.id) : contacts.slice(0, 10).map((c) => c.id)} next={() => setTab_('setup')} />}
      {tab === 'setup' && (
        <div className="max-w-[760px] space-y-5 pt-6">
          <Box title="Store listing"><div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="App name" hint="30 letters at most, it stands under the icon"><input className={INPUT} maxLength={30} value={name} onChange={(e) => useApp.setState({ name: e.target.value })} /></Field>
            <Field label="Category"><select className={INPUT} value={app.kind} onChange={(e) => useApp.setState({ kind: e.target.value })}>{['Business', 'House & Home', 'Shopping', 'Health', 'Lifestyle'].map((k) => <option key={k}>{k}</option>)}</select></Field>
            <div className="sm:col-span-2"><Field label="What it says in the app stores"><textarea rows={3} className={AREA} value={app.about || `The app of ${account.name}: pay a bill, see your appointments and sign your papers.`} onChange={(e) => useApp.setState({ about: e.target.value })} /></Field></div>
            <Field label="Website"><input className={INPUT} readOnly value={account.website} /></Field><Field label="Phone for questions"><input className={INPUT} readOnly value={account.phone} /></Field>
          </div></Box>
          <Box title="What customers can do in it"><ul className="grid gap-px bg-line sm:grid-cols-2">{([[CreditCard, 'Pay a bill', 'By card, right in the app'], [CalendarDays, 'See and cancel a time', 'The office knows at once'], [FileSignature, 'Sign a paper', 'With a finger'], [Wrench, 'Follow the work', 'When it has a time, when it is done']] as const).map(([I, a, b]) => <li key={a} className="flex items-center gap-3 bg-surface p-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-link"><I size={17} /></span><span><b className="block text-sm font-medium text-ink">{a}</b><span className="text-13 text-ink-gray">{b}</span></span></li>)}</ul></Box>
          <div className="flex justify-end"><Button size="lg" data-tour="mobile-app.publish" disabled={!!app.sentAt} onClick={submit}>{app.sentAt ? 'Submitted' : 'Submit'}</Button></div>
        </div>
      )}
    </div>
  );
}

/** The icon, the name and the colors, with the app itself beside them. */
function Branding({ name, color, people, next }: { name: string; color: string; people: ID[]; next: () => void }) {
  const account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), invoices = useStore((s) => s.invoices), app = useApp(), [icon] = usePref<string>('portal.icon', ''), [who, setWho] = useState<ID>('');
  const owes = (id: ID) => invoices.filter((v) => v.contactId === id && v.status !== 'draft' && v.status !== 'paid').length, id = people.includes(who) ? who : [...people].sort((a, b) => owes(b) - owes(a))[0], l = people.map((x) => contacts.find((c) => c.id === x)!);
  return (
    <div className="grid items-start gap-8 pt-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <Box title="App icon"><div className="border-b border-line p-5"><LogoLine id="portal.icon" title="Icon" line="The same one as in the client portal" /></div><div className="flex flex-wrap items-center gap-6 p-5">{icon ? <LogoArt v={icon} size={88} className="!rounded-[22px]" /> : <span className="grid h-[88px] w-[88px] place-items-center rounded-[22px] text-[28px] font-bold shadow-card" style={{ background: color, color: onColor(color) }}>{account.logoText}</span>}<div className="min-w-[240px] flex-1"><Field label="App name" hint="30 letters at most, it stands under the icon"><input className={INPUT} maxLength={30} value={name} onChange={(e) => useApp.setState({ name: e.target.value })} /></Field></div></div></Box>
        <Box title="Colors"><div className="flex flex-wrap gap-3 p-5">{Array.from(new Set([account.color, ...SWATCHES])).map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={c === color} onClick={() => useApp.setState({ color: c })} className={cx('h-10 w-10 rounded-full border-2 border-white', c === color && 'ring-2 ring-brand')} style={{ background: c }} />)}</div></Box>
        <Box title="First screen"><div className="p-5"><Field label="First line in the app"><input className={INPUT} value={app.hello} placeholder="Good to see you" onChange={(e) => useApp.setState({ hello: e.target.value })} /></Field></div></Box>
        <div className="flex justify-end"><Button size="lg" onClick={next}>Next</Button></div>
      </div>
      <div>
        <label className="mb-3 flex items-center justify-between gap-3 text-13 font-medium text-ink-strong">Preview<select aria-label="Customer" className="h-9 max-w-[180px] rounded-md border border-line-strong bg-surface px-2 text-sm" value={id ?? ''} onChange={(e) => setWho(e.target.value)}>{l.map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}</select></label>
        {id && <AppPhone key={id} id={id} name={name} color={color} hello={app.hello || 'Good to see you'} />}
      </div>
    </div>
  );
}

/** The app on a phone. Pressing works: a paid bill is paid. */
function AppPhone({ id, name, color, hello }: { id: ID; name: string; color: string; hello: string }) {
  const s = useStore(), [tab, setTab] = useState<'home' | 'bills' | 'times' | 'papers'>('home'), on = onColor(color), c = s.contacts.find((x) => x.id === id), [icon] = usePref<string>('portal.icon', '');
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
      <header className="shrink-0 px-5 pb-5 pt-6" style={{ background: color, color: on }}><p className="flex items-center gap-2.5 text-sm font-semibold"><Head v={icon} size={28} /><span className="truncate">{name}</span></p><p className="mt-4 text-13 opacity-80">{hello}</p><p className="text-xl font-semibold leading-7">{c.firstName || c.lastName}</p></header>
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
