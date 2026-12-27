/** The phone system: his numbers, where they ring, what happens when nobody picks up. The same rules the calls in here go by. */
import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDown, BadgeCheck, ChevronDown, EllipsisVertical, Plus, RotateCcw } from 'lucide-react';
import type { Account, PhoneNumber } from '@/types';
import { Messaging, More, Voice } from '@/modules/phone/PhoneSystem';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Popover } from '@/modules/dashboard/Popover';
import { phoneWords } from '@/components/talk/channels';
import { cx } from '@/utils';
import { Flag } from '@/components/shell/icons';
import { BOX, Card, Choose, Find, Line, Sign } from './ui';
import { NumberSettings } from './NumberSettings';
import { usePref } from './usePref';

type Tab = 'numbers' | 'bundles' | 'messaging' | 'voice' | 'trust' | 'more' | 'rich';
const TABS: [Tab, string][] = [['numbers', 'Phone numbers'], ['bundles', 'Regulatory Bundles'], ['messaging', 'Messaging'], ['voice', 'Voice'], ['trust', 'Trust Center'], ['more', 'Additional Settings'], ['rich', 'RCS Messaging']];
const SECONDS = ['10', '15', '20', '25', '30', '45', '60'].map((x): [string, string] => [x, `${x} seconds`]);

export function Phones() {
  const [q] = useSearchParams(), want = q.get('tab') as Tab | null, [tab, setTab] = useState<Tab>(TABS.some(([k]) => k === want) ? want! : 'numbers'); useEffect(() => { if (want && TABS.some(([k]) => k === want)) setTab(want); }, [want]); usePagePath('Phone System', TABS.map(([id, label]) => ({ id, label })), tab, (t) => setTab(t as Tab));
  return (
    <div className="min-h-full min-w-0 bg-surface px-[18px] pb-10">
      <div className="no-bar flex items-center gap-5 overflow-x-auto overflow-y-hidden border-b border-line pl-1">
        <h1 className="shrink-0 text-lg font-medium text-ink">Phone System</h1>
        <div role="tablist" aria-label="Phone System" className="flex shrink-0 gap-3.5 xl:gap-[30px]">{TABS.map(([id, name]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cx('h-[58px] shrink-0 border-b-[3px] pt-1 text-13 font-medium xl:text-sm', tab === id ? 'border-brand text-brand-link' : 'border-transparent text-ink-gray hover:text-ink')}>{name}</button>)}</div>
      </div>
      <div className="mt-[18px]">{tab === 'numbers' ? <Numbers /> : tab === 'trust' ? <Trust /> : ['messaging', 'voice', 'more'].includes(tab) ? <div className="max-w-[1100px] space-y-4">{tab === 'messaging' ? <Messaging /> : tab === 'voice' ? <Voice /> : <More />}</div> : tab === 'rich' ? <Quiet title="Not registered yet" line="Texts that come with your name and logo on top, and buttons to press. The phone companies look at the business first." /> : <Quiet title="No bundle needed" line="Numbers in the United States work without one. For a number in another country, the papers go in here." />}</div>
    </div>
  );
}
export const Quiet = ({ title, line, children }: { title: string; line: string; children?: ReactNode }) => <div className="grid place-items-center rounded-lg border border-line px-6 py-16 text-center"><p className="text-base font-semibold text-ink">{title}</p><p className="mt-1 max-w-md text-sm text-ink-gray">{line}</p>{children}</div>;

const STEP = 'h-[34px] rounded-lg border border-line px-3 text-sm font-medium text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';
const KINDS = ['Phone Numbers', 'Number Pools', 'Verified Caller IDs', 'Port-In Numbers', 'Hosted Numbers'] as const;
const NONE: Record<string, [string, string]> = { 'Number Pools': ['No pools yet', 'Several numbers that share the texts of one campaign.'], 'Verified Caller IDs': ['No other number is verified', 'Show the number customers already know when you call from here.'], 'Port-In Numbers': ['No number is on its way', 'Bring the number you have. It keeps working until the day it moves.'], 'Hosted Numbers': ['No hosted number', 'The number stays with the phone company you have, and its texts come in here.'] };
function Numbers() {
  const s = useStore(), [kind, setKind] = useState<(typeof KINDS)[number]>('Phone Numbers'), [q, setQ] = useState(''), [open, setOpen] = useState<string | null>(null), [form, setForm] = useState<PhoneNumber | 'new' | null>(null), [page, setPage] = useState(1), [first, setFirst] = usePref('phone.default', s.phoneNumbers[0]?.id ?? '');
  const rows = s.phoneNumbers.filter((n) => !q || `${n.number} ${n.label}`.toLowerCase().includes(q.toLowerCase())), n = s.phoneNumbers.length, pages = Math.max(1, Math.ceil(rows.length / 10)), at = Math.min(page, pages);
  const row = (x: PhoneNumber) => (
    <Popover open={open === x.id} setOpen={(v) => setOpen(v ? x.id : null)} width="w-52" trigger={<Sign label={`More about ${x.number}`} onPress={() => setOpen(open === x.id ? null : x.id)}><EllipsisVertical size={17} /></Sign>}>
      <div className="py-1 text-left">{([['Edit configuration', () => setForm(x)], ['Make it the default', () => setFirst(x.id)], [x.status === 'active' ? 'Switch it off' : 'Switch it on', () => s.updateNumber(x.id, { status: x.status === 'active' ? 'inactive' : 'active' })], ['Release this number', () => { if (n < 2) s.pushToast({ title: 'One number has to stay', variant: 'info' }); else { s.removeNumber(x.id); s.pushToast({ title: `${x.number} is out`, variant: 'success' }); } }]] as [string, () => void][]).map(([w, f]) => <button key={w} onClick={() => { setOpen(null); f(); }} className="flex h-9 w-full items-center px-3 text-sm text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div>
    </Popover>
  );
  return (
    <section data-tour="settings.configSection" aria-label="Manage Numbers" className="rounded-lg border border-line shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-[22px] py-[17px]"><div><h2 className="flex items-center gap-2 text-lg font-semibold text-ink">Manage Numbers<span className="-ml-0.5 rounded-full border border-brand-line bg-brand-soft px-2 text-13 font-medium leading-5 text-brand-link">{n} Phone {n === 1 ? 'Number' : 'Numbers'}</span></h2><p className="mt-1 text-sm text-ink-muted">Manage your Phone Numbers and their configuration here</p></div><Button size="lg" data-tour="settings.addConfig" onClick={() => setForm('new')}><Plus size={17} />Add Number</Button></header>
      <div className="flex flex-wrap items-center justify-between gap-3 py-[11px] pl-[22px] pr-[15px]"><div role="group" aria-label="Kinds of numbers" className="flex overflow-hidden rounded-lg border border-line-strong">{KINDS.map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={cx('h-10 border-r border-line-strong px-4 text-sm font-semibold last:border-0', kind === k ? 'bg-surface-behind text-ink' : 'text-ink-strong hover:bg-surface-sunken')}>{k}</button>)}</div><span className="flex items-center gap-2"><Find value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search" className="!h-10 rounded-lg" /><Sign label="Refresh" onPress={() => { setQ(''); s.pushToast({ title: 'Up to date', variant: 'success' }); }}><RotateCcw size={16} /></Sign></span></div>
      {kind !== 'Phone Numbers' ? <div className="border-t border-line p-[22px]"><Quiet title={NONE[kind][0]} line={NONE[kind][1]} /></div> : <>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm text-ink-strong">
          <thead><tr className="h-[39px] border-y border-line bg-surface-sunken text-13 text-ink-muted">{[['', '66px'], ['Numbers', '23%'], ['', '11%'], ['Friendly Name', '19%'], ['Forwarding Number', '19%'], ['Call Timeout', ''], ['', '90px']].map(([h, width], i) => <th key={i} scope="col" style={{ width }} className="pr-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.slice((at - 1) * 10, at * 10).map((x) => (
            <tr key={x.id} data-id={x.id} className="h-[73px] border-b border-line hover:bg-surface-sunken">
              <td className="pl-[22px]"><span className="grid h-[22px] w-[26px] place-items-center overflow-hidden rounded-[10px] [&>svg]:h-[22px] [&>svg]:w-[30px]"><Flag /></span></td>
              <td className="pr-3 font-medium tabular-nums text-ink">{phoneWords(x.number)}{(first === x.id || x.status !== 'active') && <span className="mt-1 flex gap-1.5">{first === x.id && <i className="rounded-full bg-brand-soft px-2 text-xs font-medium not-italic leading-5 text-brand-link">Default Number</i>}{x.status !== 'active' && <i className="rounded-full bg-surface-behind px-2 text-xs font-medium not-italic leading-5 text-ink-gray">Off</i>}</span>}</td>
              <td><span className="rounded-full bg-surface-sunken px-2 py-0.5 text-13 font-medium">{x.type === 'local' ? 'Local' : 'Toll free'}</span></td>
              <td className="pr-3 font-semibold text-ink">{x.label}</td>
              <td className="pr-3">{x.forward ?? ''}</td>
              <td><span className="inline-flex items-center gap-1 rounded-full bg-surface-sunken px-2 py-0.5 text-13 font-medium"><ArrowDown size={12} />{x.timeout ?? 20} s</span></td>
              <td className="pr-[22px] text-right">{row(x)}</td>
            </tr>))}</tbody>
        </table></div>
        {rows.length === 0 && <p className="border-b border-line py-14 text-center text-sm text-ink-gray">No number like that.</p>}
        <footer className="flex items-center gap-3 px-[22px] py-2.5 text-sm text-ink-strong"><span className="mr-auto">Page {at} of {pages}</span><button className={STEP} disabled={at <= 1} onClick={() => setPage(at - 1)}>Previous</button><span className="grid h-7 min-w-7 place-items-center rounded border border-brand px-1 font-medium text-brand-link">{at}</span><button className={STEP} disabled={at >= pages} onClick={() => setPage(at + 1)}>Next</button></footer>
      </>}
      {form && (form === 'new' ? <NumberForm onClose={() => setForm(null)} /> : <NumberSettings key={form.id} it={form} onClose={() => setForm(null)} />)}
    </section>
  );
}
function NumberForm({ onClose }: { onClose: () => void }) {
  const s = useStore(), [name, setName] = useState(''), [area, setArea] = useState('845'), [forward, setForward] = useState(''), [timeout, setTimeout_] = useState('20');
  const save = () => { s.addNumber(name.trim(), area.replace(/\D/g, '').slice(0, 3) || undefined); const x = useStore.getState().phoneNumbers.slice(-1)[0]; s.updateNumber(x.id, { forward: forward.trim(), timeout: Number(timeout) }); s.pushToast({ title: `${phoneWords(x.number)} is yours`, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title="Add Number" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Add Number</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2"><Line label="Friendly Name" hint="What it's for"><input autoFocus className={BOX} value={name} placeholder="Second office" onChange={(e) => setName(e.target.value)} /></Line><Line label="Area code"><Choose label="Area code" value={area} onChange={setArea} options={['845', '914', '718', '347', '201', '732', '305', '410']} /></Line><Line label="Forward calls to" hint="Rings there too"><input className={BOX} value={forward} placeholder="Nobody else" onChange={(e) => setForward(e.target.value)} /></Line><Line label="Call Timeout"><Choose label="Call Timeout" value={timeout} onChange={setTimeout_} options={SECONDS} /></Line></div>
    </Modal>
  );
}

/** What the phone companies have on him, one under the other. Open, it says what was handed in. */
const DONE: [string, string, (a: Account) => [string, string][]][] = [
  ['Business profile', 'Name, address and who stands for it', (a) => [['Legal name', a.name], ['Address', [a.street, a.town, a.state].filter(Boolean).join(', ') || 'On file'], ['Website', a.website || 'On file'], ['Phone', a.phone]]],
  ['A2P Messaging', 'Your texts are registered, so the phone companies let them through', (a) => [['Brand', a.name], ['What for', 'Appointments, answers and offers to your own customers'], ['Sample text', `Hi Esty, this is ${a.name}. We'll be there tomorrow at 9. Reply STOP to opt out.`], ['Where people agree', `The tick under every form on ${a.website || 'your website'}`]]],
  ['Caller name', 'Your name shows when you call', (a) => [['Shows as', a.name.toUpperCase().slice(0, 15)]]],
  ['Voice Integrity', 'Your number is known to the companies that mark calls as spam', () => [['Handed in to', 'All three that mark calls'], ['Marked as spam', 'No']]],
];
function Trust() {
  const a = useStore((s) => s.account), [open, setOpen] = useState('');
  return <Card title="Trust Center" right={<span className="inline-flex items-center gap-1.5 text-sm font-medium text-good"><BadgeCheck size={17} />All done</span>}>{DONE.map(([name, line, more]) => <div key={name} data-id={name} className="border-b border-line last:border-0"><button type="button" aria-expanded={open === name} onClick={() => setOpen(open === name ? '' : name)} className="flex min-h-[64px] w-full items-center gap-3 py-3 text-left"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{name}</span><span className="block text-13 text-ink-gray">{line}</span></span><span className="shrink-0 rounded-full bg-good-soft px-2.5 py-0.5 text-13 font-medium text-good">Approved</span><ChevronDown size={18} className={cx('shrink-0 text-ink-gray', open === name && 'rotate-180')} /></button>{open === name && <dl className="mb-4 space-y-2.5 rounded-lg bg-surface-sunken px-4 py-3 text-sm">{more(a).map(([k, v]) => <div key={k} className="flex flex-wrap gap-x-4"><dt className="w-[150px] shrink-0 text-ink-gray">{k}</dt><dd className="min-w-[180px] flex-1 text-ink">{v}</dd></div>)}</dl>}</div>)}</Card>;
}
