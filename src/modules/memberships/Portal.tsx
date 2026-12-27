/** The place where HIS customers sign in: their bills, papers, appointments, files, courses. And the way it looks to one of them. */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, ExternalLink, Link2, LogOut, Mail, UserPlus } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { fullName } from '@/utils';
import { PortalSettings } from './more/PortalSettings';
import { PortalView } from './more/PortalView';
import { Box, copy, day, dayTime, Drawer, Field, INPUT, Pill, say, Table } from '../office/kit';

export function Portal(p: { open: ID | null; setOpen: (id: ID | null) => void }) {
  const [sp] = useSearchParams(); if (p.open) return <PortalHome {...p} />;
  const part = sp.get('part'); return part === 'settings' || part === 'domain' ? <PortalSettings key={part} first={part === 'domain' ? 'address' : ''} /> : <PortalHome {...p} />;
}
function PortalHome({ open, setOpen }: { open: ID | null; setOpen: (id: ID | null) => void }) {
  const go_ = useGo(), l = useStore((s) => s.portal), contacts = useStore((s) => s.contacts), a = useStore((s) => s.account), { invite, dropFrom, write } = useStore.getState(), [ask, setAsk] = useState<'invite' | 'magic' | 'login' | null>(null), [who, setWho] = useState(''), url = `${a.website}/portal`, c = contacts.find((x) => x.id === who);
  if (open) return <AsCustomer id={open} back={() => setOpen(null)} />;
  const go = () => { if (!c) return; if (ask === 'invite') { invite(c.id); say(`${fullName(c)} is invited`); } else if (ask === 'magic') copy(`${url}?key=${c.id.replace(/\W/g, '').slice(-5)}${Date.now().toString(36).slice(-4)}`, 'Link copied'); else { write(c.id, `Hi ${c.firstName}, here is your way in: ${url}`, { channel: c.email ? 'email' : 'sms', subject: `Sign in to ${a.name}` }); say('Sent'); } setAsk(null); setWho(''); };
  return (
    <div className="space-y-5" data-tour="portal.page"><div className="flex items-start justify-between gap-3"><div><h2 className="text-2xl font-semibold text-ink">Dashboard</h2><p className="mt-1 text-sm text-ink-muted">Manage your client portal activities</p></div><Button variant="secondary" size="sm" onClick={() => go_('/sites/portal')}><ExternalLink size={14} />Open the portal</Button></div>
      <Box><div className="p-5"><p className="mb-4 text-base font-semibold text-ink">Creating a protected online gateway for client interactions</p><div className="grid gap-4 md:grid-cols-[1fr_260px]"><div className="rounded-lg bg-surface-sunken p-5"><p className="text-[15px] font-semibold text-ink">What is a client portal?</p><p className="mt-1.5 text-sm leading-6 text-ink-muted">Your customers sign in any time, pay a bill, sign a paper, move an appointment and find their files.</p><p className="mt-4 text-[15px] font-semibold text-ink">Client portal URL</p><p className="mt-1 flex items-center gap-2 text-sm text-brand-link">{url}<button type="button" aria-label="Copy the address" onClick={() => copy(url, 'Link copied')} className="text-ink-gray"><Copy size={15} /></button></p></div><div className="space-y-4">{[['Invited', l.length], ['Users', l.filter((x) => x.lastAt).length]].map(([k, v]) => <div key={k} className="rounded-lg border border-line p-4"><p className="text-13 text-ink-gray">{k}</p><p className="text-2xl font-semibold text-ink">{v}</p></div>)}</div></div></div></Box>
      <div className="grid items-start gap-5 lg:grid-cols-[380px_1fr]">
        <Box title="Actions"><div className="divide-y divide-line">{([['magic', Link2, 'Generate magic link', 'Generate'], ['invite', UserPlus, 'Invite to client portal', 'Invite'], ['login', Mail, 'Send login email', 'Send']] as const).map(([k, I, label, b]) => <div key={k} className="flex items-center gap-3 px-4 py-3.5"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-brand-link"><I size={17} /></span><span className="flex-1 text-sm font-medium text-ink">{label}</span><Button size="sm" variant="secondary" data-tour={`portal.${k}`} onClick={() => setAsk(k)}>{b}</Button></div>)}</div></Box>
        <Table rows={l} onRow={(x) => setOpen(x.contactId)} empty="Nobody is invited yet." cols={[{ head: 'Customer', wide: true, cell: (x) => { const p = contacts.find((q) => q.id === x.contactId); return <b className="font-semibold">{p ? fullName(p) : 'Gone'}</b>; } }, { head: 'Invited', cell: (x) => <span className="text-ink-muted">{day(x.invitedAt)}</span>, hide: 'sm' }, { head: 'Last there', cell: (x) => (x.lastAt ? <span className="text-ink-muted">{dayTime(x.lastAt)}</span> : <Pill>Not yet</Pill>) }, { head: ' ', right: true, cell: (x) => <Button size="sm" variant="secondary" data-tour="portal.see" onClick={(e) => { e.stopPropagation(); setOpen(x.contactId); }}>See their side</Button> }]} menu={(x) => [{ label: 'Take out', bad: true, run: () => dropFrom('portal', x.id) }]} />
      </div>
      {ask && <Drawer open onClose={() => setAsk(null)} title={{ invite: 'Invite to client portal', magic: 'Generate magic link', login: 'Send login email' }[ask]} foot={<Button disabled={!who} onClick={go}>{{ invite: 'Invite', magic: 'Make the link', login: 'Send' }[ask]}</Button>}><Field label="Customer"><select className={INPUT} value={who} onChange={(e) => setWho(e.target.value)}><option value="">Pick a customer</option>{contacts.map((x) => <option key={x.id} value={x.id}>{fullName(x)}</option>)}</select></Field><p className="mt-3 text-13 leading-5 text-ink-gray">{{ invite: 'An email goes out with a link of their own.', magic: 'Whoever has this link is signed in as that customer. It works once.', login: 'An email with the way in, nothing to remember.' }[ask]}</p></Drawer>}
    </div>
  );
}

/** What one customer has after signing in, looked at from the office. */
function AsCustomer({ id, back }: { id: ID; back: () => void }) {
  const c = useStore((s) => s.contacts.find((x) => x.id === id)); if (!c) return null;
  return <div data-tour="portal.customer"><div className="mb-4 flex items-center gap-3"><Button variant="secondary" size="sm" onClick={back}><LogOut size={14} />Back to the office</Button><span className="text-13 text-ink-gray">What {fullName(c)} sees after signing in</span></div><div className="overflow-hidden rounded-2xl shadow-pop"><PortalView id={id} /></div></div>;
}
