/** Settings > Phone System: the numbers, what happens when it rings, and what goes out when nobody picks up. Everything here counts right away for the calls in the demo. */
import { useState } from 'react';
import { BadgeCheck, ChevronDown, MoreVertical, Phone as Handset, Plus, Trash2 } from 'lucide-react';
import type { ID, PhoneRules } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { Badge, Button, EmptyState } from '@/components/ui/primitives';
import { cx } from '@/utils';

const TABS = [{ id: 'numbers', label: 'Phone Numbers' }, { id: 'rules', label: 'Regulatory Bundles' }, { id: 'messaging', label: 'Messaging' }, { id: 'voice', label: 'Voice' }, { id: 'trust', label: 'Trust Center' }, { id: 'more', label: 'Additional Settings' }, { id: 'rcs', label: 'RCS Messaging' }];
const input = 'h-10 w-full rounded border border-line-strong bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-subtle focus:border-brand', area = 'w-full resize-none rounded border border-line-strong bg-surface px-3 py-2 text-sm leading-5 text-ink outline-none focus:border-brand', box = 'rounded-lg border border-line bg-surface shadow-card';
const Label = ({ t, children, hint }: { t: string; children: React.ReactNode; hint?: string }) => <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-strong">{t}</span>{children}{hint && <span className="mt-1 block text-13 text-ink-gray">{hint}</span>}</label>;
function Switch({ on, label, about, set }: { on: boolean; label: string; about: string; set: (v: boolean) => void }) {
  return <div className="flex items-center gap-4 px-4 py-3.5"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{label}</span><span className="block text-13 text-ink-gray">{about}</span></span><button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left]', on ? 'left-[18px]' : 'left-0.5')} /></button></div>;
}
const Card = ({ title, about, children }: { title: string; about?: string; children: React.ReactNode }) => <section className={box}><div className="border-b border-line px-4 py-3"><h3 className="text-base font-semibold text-ink">{title}</h3>{about && <p className="text-13 text-ink-gray">{about}</p>}</div>{children}</section>;

export function PhoneSystem() {
  const [tab, setTab] = useState('numbers'); usePagePath('Phone System', TABS, tab, setTab);
  return (
    <div data-tour="settings.configSection" className="mx-auto max-w-[1100px]">
      <h1 className="text-xl font-semibold text-ink">Phone System</h1>
      <div role="tablist" className="mt-4 flex gap-1 overflow-x-auto border-b border-line">{TABS.map((t) => <button type="button" role="tab" key={t.id} aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cx('shrink-0 border-b-2 px-3 pb-2.5 pt-1 text-sm font-medium', tab === t.id ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{t.label}</button>)}</div>
      <div className="mt-5 space-y-4">{tab === 'numbers' ? <Numbers /> : tab === 'voice' ? <Voice /> : tab === 'messaging' ? <Messaging /> : tab === 'trust' ? <Trust /> : tab === 'more' ? <More /> : <div className={box}><EmptyState icon={<BadgeCheck />} title={tab === 'rcs' ? 'Texts with your logo' : 'Nothing to hand in'} body={tab === 'rcs' ? 'Your name and logo on top of every text. The phone companies approve it per business.' : 'Numbers in the USA and Canada don\'t need any papers here.'} /></div>}</div>
    </div>
  );
}

function Numbers() {
  const s = useStore(), l = s.phoneNumbers, [menu, setMenu] = useState<ID | null>(null), [add, setAdd] = useState(false), [edit, setEdit] = useState<ID | null>(null), one = l.find((n) => n.id === edit);
  const make = (label: string, area?: string) => { setAdd(false); s.addNumber(label, area); setEdit(useStore.getState().phoneNumbers.slice(-1)[0].id); };
  return (
    <>
      <div className="flex items-center gap-3"><h2 className="text-lg font-semibold text-ink">Manage Numbers</h2><span className="rounded-full bg-brand-soft px-3 py-1 text-13 font-medium text-brand-link">{l.length} Phone Number{l.length === 1 ? '' : 's'}</span>
        <div className="relative ml-auto"><Button data-tour="settings.addConfig" onClick={() => setAdd(!add)}><Plus size={16} />Add Number<ChevronDown size={15} /></Button>{add && <><div className="fixed inset-0 z-10" onClick={() => setAdd(false)} /><div className="animate-pop absolute right-0 top-11 z-20 w-60 rounded-lg border border-line bg-surface py-1 shadow-pop">{([['Add Phone Number', 'New number', '845'], ['Add Toll-Free Number', 'Toll-free', '800'], ['Bring my old number', 'My old number', '718']] as const).map(([t, label, area]) => <button type="button" key={t} onClick={() => make(label, area)} className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-surface-sunken">{t}</button>)}</div></>}</div></div>
      <div className={cx(box, 'overflow-visible')}><table data-tour="phone.numbers" className="w-full text-left text-sm"><thead className="bg-surface-sunken text-13 text-ink-gray"><tr>{['Numbers', 'Friendly Name', 'Forwarding Number', 'Call Timeout', ''].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead><tbody>{l.map((n, i) => (
        <tr key={n.id} data-id={n.id} className="border-t border-line"><td className="px-4 py-3"><button type="button" onClick={() => setEdit(n.id)} className="font-medium text-brand-link hover:underline">{n.number}</button>{i === 0 && <span className="ml-2"><Badge tone="brand">Default</Badge></span>}</td><td className="px-4 py-3 text-ink">{n.label}</td><td className="px-4 py-3 text-ink-muted">{n.forward || (s.phoneRules.ring === 'all' ? 'Everybody in the office' : 'One after the other')}</td><td className="px-4 py-3 text-ink-muted">{n.timeout ?? s.phoneRules.timeout} s</td>
          <td className="relative w-12 px-2 py-3"><button type="button" aria-label={`More for ${n.label}`} onClick={() => setMenu(menu === n.id ? null : n.id)} className="grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><MoreVertical size={16} /></button>{menu === n.id && <><div className="fixed inset-0 z-10" onClick={() => setMenu(null)} /><div className="animate-pop absolute right-3 top-11 z-20 w-44 rounded-lg border border-line bg-surface py-1 shadow-pop"><button type="button" onClick={() => { setMenu(null); setEdit(n.id); }} className="block w-full px-3 py-2 text-left hover:bg-surface-sunken">Edit</button><button type="button" disabled={l.length < 2} onClick={() => { setMenu(null); s.removeNumber(n.id); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-bad hover:bg-surface-sunken disabled:opacity-40"><Trash2 size={14} />Delete</button></div></>}</td></tr>))}</tbody></table></div>
      {one && <Edit key={one.id} id={one.id} onClose={() => setEdit(null)} />}
    </>
  );
}
function Edit({ id, onClose }: { id: ID; onClose: () => void }) {
  const s = useStore(), n = s.phoneNumbers.find((x) => x.id === id)!, [label, setLabel] = useState(n.label), [forward, setForward] = useState(n.forward ?? ''), [timeout, setTime] = useState(String(n.timeout ?? s.phoneRules.timeout));
  return <Modal open onClose={onClose} title={n.number} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { s.updateNumber(id, { label: label.trim() || n.label, forward: forward.trim() || undefined, timeout: Number(timeout) }); onClose(); }}>Save</Button></>}><div className="space-y-4"><Label t="Friendly Name"><input value={label} onChange={(e) => setLabel(e.target.value)} className={input} /></Label><Label t="Forwarding Number" hint="Empty: it rings at everybody in the office."><input value={forward} onChange={(e) => setForward(e.target.value)} placeholder="(845) 555-0123" className={input} /></Label><Label t="Call Timeout"><SelectField label="Call Timeout" tall className="w-full" value={timeout} onChange={setTime} options={['10', '15', '20', '25', '30', '45', '60'].map((x) => ({ value: x, label: `${x} seconds` }))} /></Label></div></Modal>;
}

function Voice() {
  const r = useStore((s) => s.phoneRules), set = useStore((s) => s.setPhoneRules), agent = useStore((s) => s.voiceAgents[0]), users = useStore((s) => s.users), go = useGo(), menu = (m: PhoneRules['menu']) => set({ menu: m }), to = [...users.map((u) => u.name), 'AI on the phone', 'Voicemail'].map((x) => ({ value: x, label: x }));
  return (
    <>
      <Card title="When it rings"><div className="grid gap-4 p-4 sm:grid-cols-3"><Label t="Rings at"><SelectField label="Rings at" tall className="w-full" value={r.ring} onChange={(ring) => set({ ring })} options={[{ value: 'all', label: 'Everybody at once' }, { value: 'turn', label: 'One after the other' }]} /></Label><Label t="For how long"><SelectField label="For how long" tall className="w-full" value={String(r.timeout)} onChange={(x) => set({ timeout: Number(x) })} options={[...new Set(['10', '15', '20', '25', '30', '45', String(r.timeout)])].sort((a, b) => Number(a) - Number(b)).map((x) => ({ value: x, label: `${x} seconds` }))} /></Label><Label t="After hours"><SelectField label="After hours" tall className="w-full" value={r.afterHours} onChange={(afterHours) => set({ afterHours })} options={[{ value: 'ai', label: `${agent?.voice ?? 'The AI'} picks up` }, { value: 'voicemail', label: 'Voicemail' }]} /></Label></div>
        <div className="border-t border-line"><Switch on={r.record} set={(record) => set({ record })} label="Record calls" about="Every call can be played again and read, word by word." /></div></Card>
      <Card title="Menu" about="What a caller can press before somebody picks up."><div className="space-y-2 p-4">{r.menu.map((m, i) => <div key={i} className="flex flex-wrap items-center gap-2"><span className="grid h-10 w-10 shrink-0 place-items-center rounded border border-line-strong text-sm font-semibold text-ink">{m.key}</span><input aria-label={`Words for ${m.key}`} value={m.words} onChange={(e) => menu(r.menu.map((x, j) => (j === i ? { ...x, words: e.target.value } : x)))} placeholder="for a new appointment" className={cx(input, 'min-w-[180px] flex-1')} /><SelectField label={`${m.key} goes to`} tall className="w-48" value={m.to} onChange={(x) => menu(r.menu.map((y, j) => (j === i ? { ...y, to: x } : y)))} options={to} /><button type="button" aria-label={`Take ${m.key} out`} onClick={() => menu(r.menu.filter((_, j) => j !== i).map((x, j) => ({ ...x, key: String(j + 1) })))} className="grid h-10 w-10 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={16} /></button></div>)}<Button variant="secondary" disabled={r.menu.length > 8} onClick={() => menu([...r.menu, { key: String(r.menu.length + 1), words: ['for a new appointment', 'about a bill', 'for everything else'][r.menu.length] ?? '', to: r.menu.length ? users[r.menu.length % users.length].name : 'AI on the phone' }])}><Plus size={16} />Add a key</Button></div></Card>
      <Card title="Voicemail"><Switch on={r.voicemail} set={(voicemail) => set({ voicemail })} label="Take a message when nobody picks up" about="It stands in Calls, in writing, a few seconds later." />{r.voicemail && <div className="border-t border-line p-4"><Label t="What it says"><textarea rows={3} value={r.voicemailWords} onChange={(e) => set({ voicemailWords: e.target.value })} className={area} /></Label></div>}</Card>
      {agent && <button type="button" onClick={() => go('/ai-agents?tab=agents')} className="text-sm font-medium text-brand-link hover:underline">What {agent.voice} says on the phone</button>}
    </>
  );
}

function Messaging() {
  const s = useStore(), r = s.phoneRules, w = s.workflows.find((x) => x.triggers?.some((t) => t.kind === 'call.missed')), step = w?.steps?.find((x) => x.kind === 'sms' || x.kind === 'whatsapp'), go = useGo();
  return (
    <>
      {w && <Card title="Missed call, text back"><Switch on={w.status === 'published'} set={(v) => s.updateWorkflow(w.id, { status: v ? 'published' : 'draft' })} label="Write to everybody who didn't get through" about="It goes out the second the call is missed." />{step && w.status === 'published' && <div className="border-t border-line p-4"><Label t="The text"><textarea rows={2} value={step.text ?? ''} onChange={(e) => s.updateStep(w.id, step.id, { text: e.target.value })} className={area} /></Label><button type="button" onClick={() => go(`/automations/workflow/${w.id}`)} className="mt-2 text-sm font-medium text-brand-link hover:underline">The whole automation</button></div>}</Card>}
      <Card title="Calls on WhatsApp" about="When somebody calls the business number inside WhatsApp."><Switch on={r.declineWhatsapp} set={(declineWhatsapp) => s.setPhoneRules({ declineWhatsapp })} label="Decline calls automatically" about="Nobody's phone rings, and the caller gets an answer in writing." />{r.declineWhatsapp && <div className="border-t border-line p-4"><Label t="Reply to callers"><textarea rows={2} value={r.whatsappReply} onChange={(e) => s.setPhoneRules({ whatsappReply: e.target.value })} className={area} /></Label></div>}</Card>
    </>
  );
}
function Trust() {
  const a = useStore((s) => s.account), row = (k: string, v: React.ReactNode) => <p key={k} className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 text-sm last:border-0"><span className="text-ink-muted">{k}</span><span className="font-medium text-ink">{v}</span></p>, yes = <Badge tone="good">Approved</Badge>;
  return <div className="grid gap-4 lg:grid-cols-2"><Card title="Business registration" about="The phone companies know who's texting.">{row('Business', a.name)}{row('Registration', yes)}{row('Kind of texts', 'Customer care')}{row('Texts to many at once', yes)}</Card><Card title="Name on the display" about="What people see when you call them.">{row('Shows', a.name.toUpperCase().slice(0, 15))}{row('Spam check', yes)}</Card></div>;
}
function More() {
  const s = useStore(), w = s.phoneNumbers;
  return <Card title="Additional Settings"><div className="grid gap-4 p-4 sm:grid-cols-2"><Label t="Number for new calls and texts" hint="The one people see when you write first."><SelectField label="Number for new calls and texts" tall className="w-full" value={w[0]?.id ?? ''} onChange={(id) => useStore.setState({ phoneNumbers: [...w.filter((x) => x.id === id), ...w.filter((x) => x.id !== id)] })} options={w.map((x) => ({ value: x.id, label: `${x.label}, ${x.number}` }))} /></Label><div className="flex items-end"><Button variant="secondary" onClick={() => s.openDialer()}><Handset size={16} />Open the phone</Button></div></div></Card>;
}
