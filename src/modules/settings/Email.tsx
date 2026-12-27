/** Settings > Communications > Email, laid out as the real one: who sends them out, where the answers go, how many were opened, which addresses are bad. */
import { useMemo, useState, type ReactNode } from 'react';
import { BellOff, CircleCheck, Flag, Globe, Info, Mail, MailOpen, MessageSquareWarning, MousePointerClick, Plus, Send, ShieldAlert, SlidersHorizontal, TriangleAlert, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { siteOf } from '@/data/addresses';
import { fieldDay } from '@/modules/payments/lib/words';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { Dates, inside, type Span } from '../payments/components/parts';
import { Popover } from '@/modules/dashboard/Popover';
import { BOX, Choose, Line, Sheet, Switch, Tabs } from './ui';
import { usePref } from './usePref';

type Tab = 'service' | 'reply' | 'numbers' | 'risk' | 'bounces' | 'postmaster';
const TABS: [Tab, string][] = [['service', 'SMTP Service'], ['reply', 'Reply & Forward Settings'], ['numbers', 'Email Analytics'], ['risk', 'Risk Assessment'], ['bounces', 'Bounce Classification'], ['postmaster', 'Postmaster Tools']];
const DAY = 864e5, lastDays = (n: number): Span => ({ from: fieldDay(new Date(Date.now() - n * DAY).toISOString()), to: fieldDay(new Date().toISOString()) });
const CARD = 'rounded-lg border border-line bg-surface shadow-card';

export function Email() {
  const [tab, setTab] = useState<Tab>('service'); usePagePath('Email', TABS.map(([id, label]) => ({ id, label })), tab, (t) => setTab(t as Tab));
  const P = { service: Service, reply: Reply, numbers: Numbers, risk: Risk, bounces: Bounces, postmaster: Postmaster }[tab];
  return <Sheet><h1 className="text-[28px] font-medium leading-9 text-ink">Email Services</h1><Tabs label="Email Services" tabs={TABS} on={tab} onPick={setTab} /><div className="mt-4"><P toService={() => setTab('service')} /></div></Sheet>;
}
const useDomain = () => usePref('email.domain', '');

/** The yellow box that stands there as long as he has no domain of his own. */
const TROUBLE: [string, string][] = [['Deliverability problems', 'Spam filters may catch your emails, because an address that many share has no good name of its own.'], ['Your name', 'Customers see somebody else\'s address under your name.'], ['No control', 'When another sender on that address gets blocked, yours are slower too.']];
function Service() {
  const account = useStore((s) => s.account), say = useStore((s) => s.pushToast), [on, setOn] = usePref('email.service', 'kleegr'), [own, setOwn] = usePref('email.own', ''), [domain, setDomain] = useDomain(), [open, setOpen] = useState<'service' | 'domain' | 'look' | null>(null), [words, setWords] = useState(''), [kind, setKind] = useState('Gmail'), [more, setMore] = useState(false);
  const shared = `mail.${siteOf(account.name)}`, name = on === 'own' && own ? own.split(' · ')[0] : 'Kleegr Email System', from = on === 'own' && own ? own.split(' · ')[1] ?? '' : domain || shared;
  const tile = (id: string, title: string, line: string) => (
    <div key={id} data-id={id} className={cx('relative rounded-lg border', on === id ? 'border-brand bg-brand-soft' : 'border-line-strong hover:bg-surface-sunken')}>
      <button type="button" aria-pressed={on === id} onClick={() => setOn(id)} className="flex h-[76px] w-full items-center gap-4 px-7 pr-40 text-left"><Sign small /><span className="min-w-0"><b className={cx('block truncate text-[15px] font-medium leading-5', on === id ? 'text-brand-link' : 'text-ink')}>{title}</b><span className={cx('block truncate text-sm', on === id ? 'text-brand-link' : 'text-ink-muted')}>{line}</span></span></button>
      {on === id && <CircleCheck size={19} className="pointer-events-none absolute right-5 top-4 fill-brand text-white" />}
      <button type="button" onClick={() => { setOn(id); setOpen('look'); }} className="absolute bottom-0 right-0 h-7 rounded-br-lg rounded-tl-lg border border-line bg-surface px-2 text-13 font-medium text-ink-strong hover:text-brand-link">View Configuration</button>
    </div>
  );
  return (
    <div data-tour="settings.configSection">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-medium text-ink-strong">SMTP Service</h2><p className="mt-0.5 text-sm text-ink-muted">You can use your own SMTP services or use the default service</p></div><Button size="lg" data-tour="settings.addConfig" onClick={() => { setWords(account.email); setOpen('service'); }}><Plus size={17} />Add Service</Button></div>
      <section aria-label="Select Default Provider" className={cx(CARD, 'grid gap-x-14 gap-y-6 p-5 lg:grid-cols-2 lg:px-[30px]')}>
        <div><h3 className="mb-3.5 text-lg font-medium text-ink-strong">Select Default Provider</h3><div className="space-y-3">{tile('kleegr', 'Kleegr Email System', domain || shared)}{own && tile('own', own.split(' · ')[0], own.split(' · ')[1] ?? '')}</div></div>
        <div>
          <div className="flex justify-end"><Button variant="secondary" size="lg" onClick={() => { setWords(domain || shared); setOpen('domain'); }}><Globe size={16} />Dedicated Domain And IP</Button></div>
          <div className="mt-1 border-b border-line pb-5"><Sign /><p className="mt-3 text-xl text-ink">{name}</p></div>
          {on === 'kleegr' && !domain ? (
            <div role="note" className="mt-5 flex gap-3.5 rounded-lg border border-[#fde272] bg-[#fefbe8] px-6 py-5 text-[15px] leading-[22px] text-[#a15c07]"><TriangleAlert size={16} className="mt-1 shrink-0" /><div><p className="font-semibold">Without a sending domain of your own, some emails can have a harder way:</p><ul className="ml-4 mt-1.5 list-disc space-y-1">{TROUBLE.slice(0, more ? 3 : 1).map(([a, b]) => <li key={a}><b className="font-semibold">{a}:</b> {b}</li>)}</ul><button type="button" onClick={() => setMore(!more)} className="mt-2.5 font-semibold">{more ? 'Show Less' : 'Show More'}</button></div></div>
          ) : <p className="mt-5 flex items-center gap-2.5 rounded-lg border border-[#abefc6] bg-good-soft px-5 py-4 text-[15px] text-good"><CircleCheck size={18} />Your emails go out from {from}, in your own name.</p>}
        </div>
      </section>
      <Modal open={open === 'service'} onClose={() => setOpen(null)} size="sm" title="Add Service" footer={<><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={!/\S@\S/.test(words)} onClick={() => { setOwn(`${kind} · ${words.trim()}`); setOn('own'); setOpen(null); say({ title: `${kind} is added`, description: `Emails go out from ${words.trim()}`, variant: 'success' }); }}>Save</Button></>}><div className="space-y-4"><Line label="Service provider" need><Choose label="Service provider" value={kind} onChange={setKind} options={['Gmail', 'Outlook', 'Yahoo', 'SMTP server of our own']} /></Line><Line label="Email" need><input className={BOX} value={words} onChange={(e) => setWords(e.target.value)} /></Line></div></Modal>
      <Modal open={open === 'look'} onClose={() => setOpen(null)} size="sm" title={name} footer={<Button onClick={() => setOpen(null)}>Close</Button>}><dl className="divide-y divide-line text-sm">{([['Emails go out from', from], ['Safe on the way (TLS)', 'On'], ['Answers come to', 'Conversations'], ['State', 'Connected']] as const).map(([a, b]) => <div key={a} className="flex justify-between gap-4 py-3"><dt className="text-ink-muted">{a}</dt><dd className="font-medium text-ink">{b}</dd></div>)}</dl></Modal>
      <Modal open={open === 'domain'} onClose={() => setOpen(null)} size="sm" title="Dedicated Domain And IP" footer={<><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={!/\w\.\w/.test(words)} onClick={() => { setDomain(words.trim()); setOn('kleegr'); setOpen(null); say({ title: 'Your domain is set up', description: words.trim(), variant: 'success' }); }}>{domain ? 'Save' : 'Add & Verify'}</Button></>}><Line label="Sending domain" need hint="A name in front of your website's address"><input autoFocus className={BOX} value={words} onChange={(e) => setWords(e.target.value)} /></Line>{domain && <ul className="mt-4 space-y-2 text-sm">{['SPF', 'DKIM', 'DMARC', 'MX'].map((x) => <li key={x} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-ink-strong">{x}<span className="flex items-center gap-1.5 font-medium text-good"><CircleCheck size={15} />Verified</span></li>)}</ul>}</Modal>
    </div>
  );
}
/** The sign of the sender. */
const Sign = ({ small }: { small?: boolean }) => <span className={cx('grid shrink-0 place-items-center bg-brand text-white', small ? 'h-7 w-7 rounded-md' : 'h-[62px] w-[62px] rounded-2xl')}><Mail size={small ? 15 : 32} strokeWidth={small ? 2 : 1.7} /></span>;

/** One field, many addresses: Enter puts the address in. */
function Many({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const l = value.split(',').map((x) => x.trim()).filter(Boolean), [v, setV] = useState(''), add = () => { if (/\S@\S+\.\S/.test(v) && !l.includes(v.trim())) onChange([...l, v.trim()].join(', ')); setV(''); };
  return <span className="flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-2.5 py-1 focus-within:border-brand">{l.map((x) => <span key={x} className="flex h-7 items-center gap-1.5 rounded-full bg-surface-behind pl-2.5 pr-1.5 text-13 text-ink">{x}<button type="button" aria-label={`Take out ${x}`} onClick={() => onChange(l.filter((y) => y !== x).join(', '))} className="text-ink-gray hover:text-ink"><X size={13} /></button></span>)}<input aria-label={label} value={v} onChange={(e) => setV(e.target.value)} onBlur={add} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } }} placeholder={l.length ? '' : `${label} (Press 'Enter' after each address)`} className="h-7 min-w-[140px] flex-1 bg-transparent px-0.5 text-sm text-ink outline-none placeholder:text-ink-gray" /></span>;
}
function Reply() {
  const s = useStore(), [fwd, setFwd] = usePref('email.forward', ''), [bcc, setBcc] = usePref('email.bcc', ''), [owner, setOwner] = usePref('email.toOwner', true), [to, setTo] = usePref('email.reply', '');
  const save = <div className="mt-6 flex justify-end"><Button size="lg" onClick={() => s.pushToast({ title: 'Saved', variant: 'success' })}>Save</Button></div>, row = 'grid gap-4 lg:grid-cols-[350px_minmax(0,1fr)] lg:gap-[38px]';
  return (
    <div data-tour="settings.toggles" className="space-y-14 pt-3 text-sm leading-[21px] text-ink-strong">
      <div className={row}><div className="pt-1"><h2 className="font-semibold">Forwarding Address</h2><p className="mt-2.5">Answers from customers come to Conversations, and to your own mailbox too.</p><p className="mt-5">Note: put in an address on another domain than the one you send from, so an email doesn't go round and round.</p></div>
        <div className={cx(CARD, 'p-6')}><Line label="Forwarding Address"><Many label="Forwarding address" value={fwd} onChange={setFwd} /></Line><div className="mt-5"><Line label="BCC Emails"><Many label="BCC Emails" value={bcc} onChange={setBcc} /></Line></div><p className="mt-6 flex items-center gap-3"><Switch on={owner} onFlip={() => setOwner(!owner)} label="Forward to assigned user" />Forward to assigned user</p>{save}</div></div>
      <div className={row}><div className="pt-1"><h2 className="font-semibold">Reply Address</h2><p>This address stands under "reply to" in all your emails.</p><p className="mt-5"><b>Note:</b> what's answered there doesn't come to Conversations.</p></div>
        <div className={cx(CARD, 'p-6')}><Line label="Reply Address"><Many label="Reply address" value={to} onChange={setTo} /></Line>{save}</div></div>
    </div>
  );
}

/** What went out in those days: campaigns and single emails. */
function useSent(span: Span, only: string) {
  const messages = useStore((s) => s.messages), campaigns = useStore((s) => s.campaigns);
  return useMemo(() => {
    const l = only === 'single' ? [] : campaigns.filter((c) => c.type === 'email' && c.status === 'sent' && c.sentAt && inside(c.sentAt, span)), one = only === 'campaigns' ? 0 : messages.filter((m) => m.channel === 'email' && m.direction === 'outbound' && inside(m.createdAt, span)).length;
    const sum = (f: (m: (typeof l)[number]['metrics'], d: number) => number) => l.reduce((n, c) => n + f(c.metrics, c.metrics.delivered ?? c.audienceSize), 0), sent = l.reduce((n, c) => n + c.audienceSize, 0) + one, bounced = Math.round(l.reduce((n, c) => n + Math.max(0, c.audienceSize - (c.metrics.delivered ?? c.audienceSize)), 0));
    return { sent, bounced, delivered: sent - bounced, opened: Math.round(sum((m, d) => d * (m.openRate ?? 0)) + one * 0.7), clicked: Math.round(sum((m, d) => d * (m.clickRate ?? 0)) + one * 0.2), out: Math.round(sum((m, d) => d * (m.optOutRate ?? 0))) };
  }, [messages, campaigns, span, only]);
}
const pc = (n: number, of: number) => `${of ? Math.round((n / of) * 100) : 0}%`;
function Numbers() {
  const [span, setSpan] = useState(() => lastDays(30)), [only, setOnly] = useState(''), [open, setOpen] = useState(false), n = useSent(span, only);
  const G = 'bg-[#d3f8df] text-[#087443]', Y = 'bg-[#fef0c7] text-[#b54708]', R = 'bg-[#fee4e2] text-[#d92d20]', cards: [string, number, LucideIcon, string][] = [['Sent', n.sent, Send, G], ['Delivered', n.delivered, CircleCheck, G], ['Opened', n.opened, MailOpen, G], ['Clicked', n.clicked, MousePointerClick, G], ['Complained', 0, Flag, R], ['Bounced', n.bounced, MessageSquareWarning, Y], ['Unsubscribed', n.out, BellOff, Y], ['Failed', 0, ShieldAlert, R]];
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-medium text-ink-strong">Email Metrics</h2><div className="flex flex-wrap items-center gap-3.5"><Dates value={span} onChange={setSpan} />
        <Popover open={open} setOpen={setOpen} align="right" width="w-56" trigger={<Button variant="secondary" size="lg" aria-expanded={open} onClick={() => setOpen(!open)}><SlidersHorizontal size={15} />Filters{only && <span className="ml-0.5 h-2 w-2 rounded-full bg-brand" />}</Button>}><div className="p-1.5">{([['', 'All emails'], ['campaigns', 'Campaigns'], ['single', 'To one customer']] as const).map(([v, w]) => <button key={v} type="button" onClick={() => { setOnly(v); setOpen(false); }} className={cx('flex h-9 w-full items-center rounded-md px-2.5 text-left text-sm hover:bg-surface-sunken', only === v ? 'font-medium text-brand-link' : 'text-ink-strong')}>{w}</button>)}</div></Popover></div></div>
      <div className="grid gap-x-7 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, v, I, tone], i) => <div key={label} className={cx(CARD, 'px-[26px] pb-6 pt-5')}><span className={cx('grid h-12 w-12 place-items-center rounded-full ring-[5px] ring-inset ring-white/50', tone)}><I size={20} strokeWidth={1.9} /></span><p className="mt-6 pl-3 text-sm text-ink-strong">{label}</p><p className="mt-0.5 flex items-center justify-between pl-3 text-[28px] font-semibold leading-9 text-ink-strong">{v.toLocaleString('en-US')}<span className="rounded-full bg-good-soft px-3 py-0.5 text-13 font-semibold text-good">{i ? pc(v, i === 1 || i > 3 ? n.sent : n.delivered) : pc(n.sent, n.sent)}</span></p></div>)}</div>
    </>
  );
}

const TH = 'h-[38px] whitespace-nowrap px-5 text-left text-13 font-medium text-ink-gray', TD = 'px-5 py-4 text-sm text-ink-strong';
/** Which addresses are good, looked at when a list comes in. */
function Risk() {
  const contacts = useStore((s) => s.contacts), [span, setSpan] = useState(() => lastDays(120)), all = contacts.filter((c) => c.email).length;
  const rows = ([['Customers until now', 96, all, 97, 2], ['From the open house', 41, Math.max(6, Math.round(all / 6)), 94, 4]] as const).map(([name, ago, n, good, bad]) => ({ name, at: new Date(Date.now() - ago * DAY), n, good, bad })).filter((r) => inside(r.at.toISOString(), span));
  return (
    <section className={cx(CARD, 'overflow-hidden')}>
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"><div><h2 className="flex items-center gap-2 text-lg font-medium text-ink-strong">Risk Assessment<span className="rounded-full border border-brand-line bg-brand-soft px-2 text-13 leading-6 text-brand-link">{rows.length} records</span></h2><p className="text-sm text-ink-gray">Keep track of your email verification</p></div><Dates value={span} onChange={setSpan} /></header>
      <div className="overflow-x-auto"><table className="w-full border-collapse"><thead className="border-y border-line bg-surface-sunken"><tr>{['Import Name', 'Created at', 'No. of Emails', 'Deliverable (%)', 'Undeliverable (%)', 'Unknown (%)'].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r.name} className="border-b border-line last:border-0"><td className={cx(TD, 'font-medium text-ink')}>{r.name}</td><td className={TD}>{r.at.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td><td className={TD}>{r.n}</td><td className={cx(TD, 'text-good')}>{r.good}%</td><td className={cx(TD, 'text-bad')}>{r.bad}%</td><td className={TD}>{100 - r.good - r.bad}%</td></tr>)}</tbody></table></div>
      {!rows.length && <p className="py-14 text-center text-sm text-ink-gray">No Data</p>}
    </section>
  );
}
function Bounces() {
  const [span, setSpan] = useState(() => lastDays(30)), n = useSent(span, ''), [help, setHelp] = useState(false), hard = Math.ceil(n.bounced / 2), soft = n.bounced - hard;
  const rows = ([['Google', 'Bad mailbox', '550', '5.1.1', 'This mailbox isn\'t there any more', hard], ['Yahoo', 'Full mailbox', '552', '5.2.2', 'The mailbox is full, it goes again tomorrow', soft]] as const).filter((r) => r[5] > 0);
  const box = (label: string, v: ReactNode, why?: string) => <div key={label} className={cx(CARD, 'px-[22px] py-5')}><p className="flex items-center gap-1.5 text-sm text-ink-strong">{label}{why && <span title={why}><Info size={14} className="text-ink-gray" /></span>}</p><p className="mt-1 text-[32px] font-semibold leading-10 text-ink">{v}</p></div>;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-medium text-ink-strong">Email Bounces</h2><Dates value={span} onChange={setSpan} /></div>
      <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-5">{box('Permanent Bounce', hard, 'The address is wrong or closed')}{box('Permanent Bounce Rate', pc(hard, n.sent))}{box('ESP/ISP Block', 0, 'The mailbox company sent it back')}{box('Delivered', n.delivered.toLocaleString('en-US'), 'It came into the mailbox')}{box('Delivery Rate', pc(n.delivered, n.sent))}</div>
      <div className="mb-4 mt-6 flex items-center justify-between"><h2 className="text-lg font-medium text-ink-strong">Bounce Classification Overview</h2><button type="button" onClick={() => setHelp(!help)} className="text-sm text-brand-link">Troubleshoot Email Bounces</button></div>
      {help && <p className="mb-4 rounded-lg border border-brand-line bg-brand-soft px-5 py-4 text-sm leading-6 text-brand-link">Take out addresses that came back for good, send from a domain of your own, and write to people who know you. Kleegr stops by itself writing to an address that doesn't exist.</p>}
      <section className={cx(CARD, 'overflow-x-auto')}><table className="w-full border-collapse"><thead className="border-b border-line bg-surface-sunken"><tr>{['Email Service Provider', 'Category', 'Error Code', 'Status Code', 'Definition', 'Count (%)'].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-line last:border-0">{r.slice(0, 5).map((x, i) => <td key={i} className={TD}>{x}</td>)}<td className={TD}>{r[5]} ({pc(r[5], n.bounced)})</td></tr>)}</tbody></table>{!rows.length && <p className="py-12 text-center text-sm text-ink-gray">Nothing came back in these days</p>}</section>
    </>
  );
}
function Postmaster({ toService }: { toService: () => void }) {
  const say = useStore((s) => s.pushToast), [domain] = useDomain(), [on, setOn] = useState<'Google' | 'Microsoft SNDS'>('Google'), [google, setGoogle] = usePref('email.postmaster', false), [ms, setMs] = usePref('email.snds', false), yes = on === 'Google' ? google : ms, name = on === 'Google' ? 'Google Postmaster' : 'Microsoft SNDS';
  const flip = () => { (on === 'Google' ? setGoogle : setMs)(!yes); say({ title: yes ? `${name} is off` : `${name} is connected`, variant: 'success' }); };
  return (
    <><h2 className="mb-4 text-lg font-medium text-ink">Postmaster Tools</h2>
      <div className="grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)]">
        <nav aria-label="Postmaster Tools" className="space-y-1">{(['Google', 'Microsoft SNDS'] as const).map((x) => <button key={x} type="button" aria-current={on === x ? 'page' : undefined} onClick={() => setOn(x)} className={cx('flex h-10 w-full items-center rounded px-3 text-left text-sm font-medium', on === x ? 'bg-brand-soft text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}>{x}</button>)}</nav>
        <div>
          <h3 className="text-[25px] font-medium leading-8 text-ink">{on === 'Google' ? 'Google Postmaster Tool' : 'Microsoft SNDS'}</h3><p className="mt-1.5 border-b border-line pb-6 text-sm text-ink-gray">{on === 'Google' ? 'See how Gmail looks at your emails, and that they come into the inbox.' : 'See how Outlook and Hotmail look at your emails.'}</p>
          <p className="mb-3 mt-6 text-sm text-ink-strong">{yes ? 'Connected. The numbers come in once a day.' : `Connect the account that looks after your domain at ${on === 'Google' ? 'Google' : 'Microsoft'}.`}</p>
          <Button variant="secondary" size="lg" onClick={flip}>{on === 'Google' && <GoogleG />}{yes ? 'Disconnect' : `Connect to ${name}`}</Button>
          <h3 className="mt-10 text-[22px] font-medium leading-8 text-ink">Dedicated Sending Domains</h3>
          {!domain ? <p className="mt-2 text-sm text-ink-gray">None yet. <button type="button" onClick={toService} className="font-medium text-brand-link">Set one up</button></p> : <dl className={cx(CARD, 'mt-3 grid gap-x-6 gap-y-4 p-5 text-sm sm:grid-cols-4')}>{([['Domain', domain], ['Its name', yes ? 'High' : 'Not connected'], ['Marked as spam', yes ? '0.02%' : 'Not connected'], ['SPF, DKIM, DMARC', 'Verified']] as const).map(([a, b]) => <div key={a}><dt className="text-ink-gray">{a}</dt><dd className="mt-0.5 font-medium text-ink">{b}</dd></div>)}</dl>}
        </div>
      </div>
    </>
  );
}
const GoogleG = () => <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M47 24.5c0-1.6-.2-3.1-.4-4.5H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.5z" /><path fill="#FBBC05" d="M10.5 28.6a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z" /><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" /></svg>;
