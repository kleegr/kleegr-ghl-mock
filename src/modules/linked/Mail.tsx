/** Kleegr Mail: his Gmail or Outlook, connected. What a customer writes there stands on that customer here too, and who in the office may see it is his to say. */
import { useState } from 'react';
import { History, Mail, Trash2, Users } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { Mailbox } from '@/store/settings';
import { usePagePath } from '@/components/shell/useShell';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { BOX, Line } from '@/modules/settings/ui';
import { cx } from '@/utils';
import { KIND, addressOf, team } from './cards';

export function KleegrMail() {
  usePagePath('Kleegr Mail'); const s = useStore(), [add, setAdd] = useState<Mailbox['kind'] | null>(null), [address, setAddress] = useState(''), [who, setWho] = useState<string | null>(null), [out, setOut] = useState<Mailbox | null>(null), open = s.mailboxes.find((m) => m.id === who);
  const start = (kind: Mailbox['kind']) => { setAddress(s.mailboxes.length ? '' : s.account.email); setAdd(kind); }, words = (m: Mailbox) => { if (m.who === 'all') return 'Everyone on the team has access'; const l = s.users.filter((u) => u.isCurrentUser || m.who.includes(u.id)).map((u) => (u.isCurrentUser ? 'You' : u.name.split(' ')[0])); return l.length < 2 ? 'Only you have access' : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]} have access`; };
  const connect = (kind: Mailbox['kind'], label: string) => <button type="button" onClick={() => start(kind)} className="flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white hover:brightness-95" style={{ background: kind === 'gmail' ? '#2563eb' : '#1e3a8a' }}><Mail size={16} />{label}</button>;
  return (
    <div data-tour="mail.page" className="min-h-full bg-surface-panel px-6 py-7">
      <div className="mx-auto max-w-[960px]">
        <header className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-semibold text-ink">Email Integration</h1><p className="mt-1 text-sm text-ink-muted">Manage your connected Email accounts</p></div><div className="flex flex-wrap gap-2.5">{connect('gmail', 'Connect Gmail')}{connect('outlook', 'Connect Outlook')}</div></header>
        <ul className="mt-6 space-y-3">{s.mailboxes.map((m) => (
          <li key={m.id} data-id={m.id} className="rounded-xl border border-line bg-surface px-5 py-4 shadow-card">
            <div className="flex flex-wrap items-center gap-3.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: KIND[m.kind].color }}><Mail size={20} strokeWidth={1.9} /></span><span className="min-w-0 flex-1 basis-48"><b className="block truncate text-[15px] font-semibold text-ink">{addressOf(m, s)}</b><span className="mt-0.5 flex items-center gap-1.5 text-13 font-medium text-good"><i className="h-1.5 w-1.5 rounded-full bg-good" />Connected</span></span>
              <Button variant="secondary" onClick={() => s.pushToast({ title: 'The older mails come in', description: 'Each one goes to the customer who wrote it.', variant: 'success' })}><History size={15} />Fetch History</Button><button type="button" aria-label={`Disconnect ${addressOf(m, s)}`} onClick={() => setOut(m)} className="grid h-9 w-9 place-items-center rounded-lg border border-line-strong text-bad hover:bg-bad-soft"><Trash2 size={16} /></button></div>
            <p className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-sm text-ink-strong"><Users size={16} className="text-ink-gray" />{words(m)}<span className="text-ink-subtle">·</span><button type="button" onClick={() => setWho(m.id)} className="font-semibold text-brand-link">Change</button></p>
          </li>))}</ul>
        {!s.mailboxes.length && <p className="mt-6 rounded-xl border border-dashed border-line-strong bg-surface py-14 text-center text-sm text-ink-gray">No mail is connected yet.</p>}
      </div>
      <Modal open={!!add} onClose={() => setAdd(null)} size="sm" title={`Connect ${add ? KIND[add].name : ''}`} footer={<><Button variant="secondary" onClick={() => setAdd(null)}>Cancel</Button><Button disabled={!/\S@\S+\.\S/.test(address)} onClick={() => { const m = s.addMailbox({ kind: add!, address: address.trim() }); setAdd(null); setWho(m.id); s.pushToast({ title: `${KIND[m.kind].name} is connected`, description: address.trim(), variant: 'success' }); }}>Connect</Button></>}><Line label="Your address" need hint="What customers write there stands on the customer here too."><input autoFocus type="email" className={BOX} value={address} onChange={(e) => setAddress(e.target.value)} /></Line></Modal>
      <Modal open={!!open} onClose={() => setWho(null)} size="sm" title="Who has access" footer={<Button onClick={() => setWho(null)}>Done</Button>}>{open && <Who m={open} />}</Modal>
      <Modal open={!!out} onClose={() => setOut(null)} size="sm" title={`Disconnect ${out ? addressOf(out, s) : ''}?`} footer={<><Button variant="secondary" onClick={() => setOut(null)}>Cancel</Button><Button variant="danger" onClick={() => { s.removeMailbox(out!.id); setOut(null); s.pushToast({ title: 'Disconnected', variant: 'info' }); }}>Disconnect</Button></>}><p className="text-sm text-ink-muted">New mails don't come in any more. What's here already stays on the customers.</p></Modal>
    </div>
  );
}
function Who({ m }: { m: Mailbox }) {
  const s = useStore(), some = m.who === 'all' ? undefined : m.who, pick = (on: boolean) => 'flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left ' + (on ? 'border-brand bg-brand-soft' : 'border-line-strong hover:bg-surface-sunken'), dot = (on: boolean) => <span className={cx('mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border', on ? 'border-brand' : 'border-line-strong')}>{on && <i className="h-2.5 w-2.5 rounded-full bg-brand" />}</span>;
  return (
    <div className="space-y-2.5">
      <button type="button" role="radio" aria-checked={!some} onClick={() => s.updateMailbox(m.id, { who: 'all' })} className={pick(!some)}>{dot(!some)}<span><b className="block text-sm font-semibold text-ink">Everybody</b><span className="text-13 text-ink-muted">The whole team sees these mails on the customer</span></span></button>
      <button type="button" role="radio" aria-checked={!!some} onClick={() => { if (!some) s.updateMailbox(m.id, { who: [] }); }} className={pick(!!some)}>{dot(!!some)}<span><b className="block text-sm font-semibold text-ink">Only picked people</b><span className="text-13 text-ink-muted">Nobody else finds them, not in the search either</span></span></button>
      {some && <ul className="max-h-64 overflow-y-auto rounded-lg border border-line px-4 py-1">{team(s).map((u) => { const on = !!u.isCurrentUser || some.includes(u.id); return <li key={u.id}><label className="flex h-11 cursor-pointer items-center gap-3 text-sm text-ink"><input type="checkbox" className="tick" checked={on} disabled={u.isCurrentUser} onChange={() => s.updateMailbox(m.id, { who: on ? some.filter((x) => x !== u.id) : [...some, u.id] })} /><Avatar name={u.name} size="sm" /><span className="min-w-0 flex-1 truncate">{u.name}{u.isCurrentUser && ' (you)'}</span></label></li>; })}</ul>}
    </div>
  );
}
