/** The phone system: his numbers, where they ring, what happens when nobody picks up. The same rules the calls in here go by. */
import { useState, type ReactNode } from 'react';
import { ArrowDown, BadgeCheck, EllipsisVertical, Plus, RotateCcw } from 'lucide-react';
import type { PhoneNumber } from '@/types';
import { Messaging, More, Voice } from '@/modules/phone/PhoneSystem';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Popover } from '@/modules/dashboard/Popover';
import { phoneWords } from '@/components/talk/channels';
import { cx } from '@/utils';
import { BOX, Card, Choose, Find, Grid, Line, Sheet, Sign, Tabs } from './ui';
import { usePref } from './usePref';

type Tab = 'numbers' | 'bundles' | 'messaging' | 'voice' | 'trust' | 'more';
const TABS: [Tab, string][] = [['numbers', 'Phone numbers'], ['bundles', 'Regulatory Bundles'], ['messaging', 'Messaging'], ['voice', 'Voice'], ['trust', 'Trust Center'], ['more', 'Additional Settings']];
const SECONDS = ['10', '15', '20', '25', '30', '45', '60'].map((x): [string, string] => [x, `${x} seconds`]);

export function Phones() {
  const [tab, setTab] = useState<Tab>('numbers'); usePagePath('Phone System', TABS.map(([id, label]) => ({ id, label })), tab, (t) => setTab(t as Tab));
  return (
    <Sheet>
      <h1 className="text-2xl font-semibold text-ink">Phone System</h1>
      <Tabs label="Phone System" tabs={TABS} on={tab} onPick={setTab} />
      <div className="mt-6">{tab === 'numbers' ? <Numbers /> : tab === 'trust' ? <Trust /> : ['messaging', 'voice', 'more'].includes(tab) ? <div className="max-w-[1100px] space-y-4">{tab === 'messaging' ? <Messaging /> : tab === 'voice' ? <Voice /> : <More />}</div> : <Quiet title="No bundle needed" line="Numbers in the United States work without one. For a number in another country, the papers go in here." />}</div>
    </Sheet>
  );
}
export const Quiet = ({ title, line, children }: { title: string; line: string; children?: ReactNode }) => <div className="grid place-items-center rounded-lg border border-line px-6 py-16 text-center"><p className="text-base font-semibold text-ink">{title}</p><p className="mt-1 max-w-md text-sm text-ink-gray">{line}</p>{children}</div>;

const KINDS = ['Phone Numbers', 'Number Pools', 'Verified Caller IDs', 'Port-In Numbers'] as const;
const NONE: Record<string, [string, string]> = { 'Number Pools': ['No pools yet', 'Several numbers that share the texts of one campaign.'], 'Verified Caller IDs': ['No other number is verified', 'Show the number customers already know when you call from here.'], 'Port-In Numbers': ['No number is on its way', 'Bring the number you have. It keeps working until the day it moves.'] };
function Numbers() {
  const s = useStore(), [kind, setKind] = useState<(typeof KINDS)[number]>('Phone Numbers'), [q, setQ] = useState(''), [open, setOpen] = useState<string | null>(null), [form, setForm] = useState<PhoneNumber | 'new' | null>(null), [first, setFirst] = usePref('phone.default', s.phoneNumbers[0]?.id ?? '');
  const rows = s.phoneNumbers.filter((n) => !q || `${n.number} ${n.label}`.toLowerCase().includes(q.toLowerCase())), n = s.phoneNumbers.length;
  const row = (x: PhoneNumber) => (
    <Popover open={open === x.id} setOpen={(v) => setOpen(v ? x.id : null)} width="w-52" trigger={<Sign label={`More about ${x.number}`} onPress={() => setOpen(open === x.id ? null : x.id)}><EllipsisVertical size={17} /></Sign>}>
      <div className="py-1 text-left">{([['Edit configuration', () => setForm(x)], ['Make it the default', () => setFirst(x.id)], [x.status === 'active' ? 'Switch it off' : 'Switch it on', () => s.updateNumber(x.id, { status: x.status === 'active' ? 'inactive' : 'active' })], ['Release this number', () => { if (n < 2) s.pushToast({ title: 'One number has to stay', variant: 'info' }); else { s.removeNumber(x.id); s.pushToast({ title: `${x.number} is out`, variant: 'success' }); } }]] as [string, () => void][]).map(([w, f]) => <button key={w} onClick={() => { setOpen(null); f(); }} className="flex h-9 w-full items-center px-3 text-sm text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div>
    </Popover>
  );
  return (
    <section data-tour="settings.configSection" aria-label="Manage Numbers" className="rounded-lg border border-line shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5"><div><h2 className="flex items-center gap-2 text-lg font-semibold text-ink">Manage Numbers<span className="rounded-full border border-brand-line bg-brand-soft px-2 text-13 font-medium leading-5 text-brand-link">{n} Phone {n === 1 ? 'Number' : 'Numbers'}</span></h2><p className="mt-1 text-sm text-ink-muted">Manage your Phone Numbers and their configuration here</p></div><Button size="lg" data-tour="settings.addConfig" onClick={() => setForm('new')}><Plus size={17} />Add Number</Button></header>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"><div role="group" aria-label="Kinds of numbers" className="flex overflow-hidden rounded-lg border border-line-strong">{KINDS.map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={cx('h-10 border-r border-line-strong px-4 text-sm font-semibold last:border-0', kind === k ? 'bg-surface-behind text-ink' : 'text-ink-strong hover:bg-surface-sunken')}>{k}</button>)}</div><span className="flex items-center gap-2"><Find value={q} onChange={setQ} placeholder="Search" /><Sign label="Refresh" onPress={() => { setQ(''); s.pushToast({ title: 'Up to date', variant: 'success' }); }}><RotateCcw size={16} /></Sign></span></div>
      <div className="px-6 pb-5">
        {kind !== 'Phone Numbers' ? <Quiet title={NONE[kind][0]} line={NONE[kind][1]} /> : <Grid rows={rows} high={68} empty="No number like that." cols={[{ name: 'Numbers', width: '30%' }, { name: 'Type' }, { name: 'Friendly Name' }, { name: 'Forwarding Number' }, { name: 'Call Timeout' }, { name: 'Actions', right: true, width: '90px' }]} draw={(x) => [
          <span key="n" className="font-medium text-ink">{phoneWords(x.number)}<span className="mt-1 flex gap-1.5">{first === x.id && <i className="rounded-full bg-brand-soft px-2 text-xs font-medium not-italic leading-5 text-brand-link">Default Number</i>}{x.status !== 'active' && <i className="rounded-full bg-surface-behind px-2 text-xs font-medium not-italic leading-5 text-ink-gray">Off</i>}</span></span>,
          <span key="t" className="rounded-full bg-surface-behind px-2.5 py-0.5 text-13">{x.type === 'local' ? 'Local' : 'Toll free'}</span>, <b key="l" className="font-medium text-ink">{x.label}</b>, x.forward ?? '', <span key="s" className="inline-flex items-center gap-1 rounded-full bg-surface-sunken px-2 py-0.5 text-13"><ArrowDown size={12} />{x.timeout ?? 20} s</span>, row(x),
        ]} />}
      </div>
      {form && <NumberForm key={form === 'new' ? 'new' : form.id} it={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </section>
  );
}
function NumberForm({ it, onClose }: { it?: PhoneNumber; onClose: () => void }) {
  const s = useStore(), [name, setName] = useState(it?.label ?? ''), [area, setArea] = useState('845'), [forward, setForward] = useState(it?.forward ?? ''), [timeout, setTimeout_] = useState(String(it?.timeout ?? 20));
  const save = () => { if (it) s.updateNumber(it.id, { label: name.trim() || it.label, forward: forward.trim(), timeout: Number(timeout) }); else { s.addNumber(name.trim(), area.replace(/\D/g, '').slice(0, 3) || undefined); const x = useStore.getState().phoneNumbers.slice(-1)[0]; s.updateNumber(x.id, { forward: forward.trim(), timeout: Number(timeout) }); s.pushToast({ title: `${phoneWords(x.number)} is yours`, variant: 'success' }); } onClose(); };
  return (
    <Modal open onClose={onClose} title={it ? `Edit ${phoneWords(it.number)}` : 'Add Number'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>{it ? 'Save' : 'Add Number'}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2"><Line label="Friendly Name" hint="What it's for" wide={!!it}><input autoFocus className={BOX} value={name} placeholder="Second office" onChange={(e) => setName(e.target.value)} /></Line>{!it && <Line label="Area code"><Choose label="Area code" value={area} onChange={setArea} options={['845', '914', '718', '347', '201', '732', '305', '410']} /></Line>}<Line label="Forward calls to" hint="Rings there too"><input className={BOX} value={forward} placeholder="Nobody else" onChange={(e) => setForward(e.target.value)} /></Line><Line label="Call Timeout"><Choose label="Call Timeout" value={timeout} onChange={setTimeout_} options={SECONDS} /></Line></div>
    </Modal>
  );
}

const DONE: [string, string][] = [['Business profile', 'Name, address and who stands for it'], ['Brand registration', 'The phone companies know who sends'], ['Texting registration', 'Texts to a list may go out'], ['Caller name', 'Your name shows when you call']];
const Trust = () => <Card title="Trust Center" right={<span className="inline-flex items-center gap-1.5 text-sm font-medium text-good"><BadgeCheck size={17} />All done</span>}>{DONE.map(([a, b]) => <div key={a} data-id={a} className="flex items-center gap-3 border-b border-line py-3.5 last:border-0"><span className="flex-1"><span className="block text-sm font-medium text-ink">{a}</span><span className="block text-13 text-ink-gray">{b}</span></span><span className="rounded-full bg-good-soft px-2.5 py-0.5 text-13 font-medium text-good">Approved</span></div>)}</Card>;
