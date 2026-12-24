/** Emails: through whom they go out, where the answers land, how many were opened. */
import { useState } from 'react';
import { Globe, Mail, Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { BOX, Card, Choose, Flip, Line, Note, Sheet, Tabs } from './ui';
import { usePref } from './usePref';

type Tab = 'service' | 'reply' | 'numbers';
const TABS: [Tab, string][] = [['service', 'Email Service'], ['reply', 'Reply & Forward Settings'], ['numbers', 'Email Analytics']];
export function Email() {
  const [tab, setTab] = useState<Tab>('service'); usePagePath('Email', TABS.map(([id, label]) => ({ id, label })), tab, (t) => setTab(t as Tab));
  return <Sheet><h1 className="text-2xl font-semibold text-ink">Email Services</h1><Tabs label="Email Services" tabs={TABS} on={tab} onPick={setTab} /><div className="mt-6">{tab === 'service' ? <Service /> : tab === 'reply' ? <Reply /> : <Numbers />}</div></Sheet>;
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'mybusiness';
function Service() {
  const account = useStore((s) => s.account), say = useStore((s) => s.pushToast), [on, setOn] = usePref('email.service', 'kleegr'), [own, setOwn] = usePref('email.own', ''), [domain, setDomain] = usePref('email.domain', ''), [open, setOpen] = useState<'service' | 'domain' | null>(null), [words, setWords] = useState('');
  const tile = (id: string, name: string, line: string) => <button key={id} data-id={id} aria-pressed={on === id} onClick={() => setOn(id)} className={cx('flex min-w-[280px] items-center gap-4 rounded-lg border px-6 py-5 text-left', on === id ? 'border-brand-line bg-brand-soft' : 'border-line-strong hover:bg-surface-sunken')}><Mail size={22} className={on === id ? 'text-brand' : 'text-ink-gray'} /><span><b className={cx('block text-base font-medium', on === id ? 'text-brand-link' : 'text-ink')}>{name}</b><span className="text-sm text-ink-muted">{line}</span></span></button>;
  return (
    <div data-tour="settings.configSection">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-ink">Email Service</h2><p className="mt-0.5 text-sm text-ink-muted">Send through Kleegr, or through a service of your own.</p></div><Button size="lg" data-tour="settings.addConfig" onClick={() => { setWords(own); setOpen('service'); }}><Plus size={17} />Add Service</Button></div>
      <Card title="Select Default Provider" right={<Button variant="secondary" size="lg" onClick={() => { setWords(domain || `mail.${slug(account.name)}.example.com`); setOpen('domain'); }}><Globe size={16} />Dedicated Domain</Button>}>
        <div className="flex flex-wrap gap-4">{tile('kleegr', 'Kleegr Email', domain || 'Ready, nothing to set up')}{own && tile('own', own, 'Your own service')}</div>
        <div className="mt-6">{domain ? <Note>Your emails go out from {domain}.</Note> : <Note>With a domain of your own, emails go out in your name and land in fewer spam folders.</Note>}</div>
      </Card>
      <Modal open={open === 'service'} onClose={() => setOpen(null)} size="sm" title="Add Service" footer={<><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={!words.trim()} onClick={() => { setOwn(words.trim()); setOpen(null); say({ title: `${words.trim()} is added`, variant: 'success' }); }}>Add</Button></>}><Line label="What it's called"><input autoFocus className={BOX} value={words} placeholder="Our mail server" onChange={(e) => setWords(e.target.value)} /></Line></Modal>
      <Modal open={open === 'domain'} onClose={() => setOpen(null)} size="sm" title="Dedicated Domain" footer={<><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={!/\w\.\w/.test(words)} onClick={() => { setDomain(words.trim()); setOpen(null); say({ title: 'Your domain is set up', variant: 'success' }); }}>Save</Button></>}><Line label="Emails go out from" hint="A name in front of your website's address"><input autoFocus className={BOX} value={words} onChange={(e) => setWords(e.target.value)} /></Line></Modal>
    </div>
  );
}
function Reply() {
  const s = useStore(), [to, setTo] = usePref('email.reply', s.account.email), [fwd, setFwd] = usePref('email.forward', ''), [owner, setOwner] = usePref('email.toOwner', true), [inbox, setInbox] = usePref('email.inbox', true), [from, setFrom] = usePref('email.from', 'business');
  return (
    <Card title="Reply & Forward Settings" tour="settings.toggles" className="max-w-3xl" foot={<Button size="lg" onClick={() => s.pushToast({ title: 'Saved', variant: 'success' })}>Save</Button>}>
      <div className="grid gap-5 sm:grid-cols-2"><Line label="Emails come from"><Choose label="Emails come from" value={from} onChange={setFrom} options={[['business', s.account.name], ['person', 'The person who writes']]} /></Line><Line label="Answers go to"><input className={BOX} value={to} onChange={(e) => setTo(e.target.value)} /></Line><Line label="Send a copy of answers to" hint="More than one with commas" wide><input className={BOX} value={fwd} placeholder="Nobody" onChange={(e) => setFwd(e.target.value)} /></Line></div>
      <div className="mt-3"><Flip on={inbox} onFlip={() => setInbox(!inbox)} label="Answers stand in Conversations" line="Beside the texts and the WhatsApps of that customer" /><Flip on={owner} onFlip={() => setOwner(!owner)} label="Tell the one who takes care of the customer" /></div>
    </Card>
  );
}
function Numbers() {
  const messages = useStore((s) => s.messages), campaigns = useStore((s) => s.campaigns), sent = campaigns.filter((c) => c.type === 'email' && c.status === 'sent'), avg = (k: 'delivered' | 'openRate' | 'clickRate') => { const l = sent.map((c) => c.metrics[k]).filter((x): x is number => typeof x === 'number'); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length * (Math.max(...l) <= 1 ? 100 : 1)) : 0; };
  const one = messages.filter((m) => m.channel === 'email' && m.direction === 'outbound').length, box = (label: string, v: string | number) => <div className="rounded-lg border border-line px-5 py-4 shadow-card"><p className="text-sm text-ink-gray">{label}</p><p className="mt-1 text-3xl font-semibold text-ink">{v}</p></div>;
  return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{box('Emails to one customer', one)}{box('Campaigns sent', sent.length)}{box('Opened', `${avg('openRate')}%`)}{box('Pressed a link', `${avg('clickRate')}%`)}</div><p className="mt-4 text-13 text-ink-gray">Counted from what went out of this account.</p></>;
}
