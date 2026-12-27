/** Settings > Phone System (the page: settings/Phones.tsx): what happens when it rings, and what goes out when nobody picks up. Everything here counts right away for the calls in the demo. */
import { Phone as Handset, Plus, Trash2 } from 'lucide-react';
import type { PhoneRules } from '@/types';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { SelectField } from '@/components/ui/SelectField';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';

const input = 'h-10 w-full rounded border border-line-strong bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-subtle focus:border-brand', area = 'w-full resize-none rounded border border-line-strong bg-surface px-3 py-2 text-sm leading-5 text-ink outline-none focus:border-brand', box = 'rounded-lg border border-line bg-surface shadow-card';
const Label = ({ t, children, hint }: { t: string; children: React.ReactNode; hint?: string }) => <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-strong">{t}</span>{children}{hint && <span className="mt-1 block text-13 text-ink-gray">{hint}</span>}</label>;
function Switch({ on, label, about, set }: { on: boolean; label: string; about: string; set: (v: boolean) => void }) {
  return <div className="flex items-center gap-4 px-4 py-3.5"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{label}</span><span className="block text-13 text-ink-gray">{about}</span></span><button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left]', on ? 'left-[18px]' : 'left-0.5')} /></button></div>;
}
const Card = ({ title, about, children }: { title: string; about?: string; children: React.ReactNode }) => <section className={box}><div className="border-b border-line px-4 py-3"><h3 className="text-base font-semibold text-ink">{title}</h3>{about && <p className="text-13 text-ink-gray">{about}</p>}</div>{children}</section>;

export function Voice() {
  const r = useStore((s) => s.phoneRules), set = useStore((s) => s.setPhoneRules), agent = useStore((s) => s.voiceAgents[0]), users = useStore((s) => s.users), go = useGo(), menu = (m: PhoneRules['menu']) => set({ menu: m }), to = [...users.map((u) => u.name), 'AI on the phone', 'Voicemail'].map((x) => ({ value: x, label: x }));
  return (
    <>
      <Card title="When it rings"><div className="grid gap-4 p-4 sm:grid-cols-3"><Label t="Rings at"><SelectField label="Rings at" tall className="w-full" value={r.ring} onChange={(ring) => set({ ring })} options={[{ value: 'all', label: 'Everybody at once' }, { value: 'turn', label: 'One after the other' }]} /></Label><Label t="For how long"><SelectField label="For how long" tall className="w-full" value={String(r.timeout)} onChange={(x) => set({ timeout: Number(x) })} options={[...new Set(['10', '15', '20', '25', '30', '45', String(r.timeout)])].sort((a, b) => Number(a) - Number(b)).map((x) => ({ value: x, label: `${x} seconds` }))} /></Label><Label t="After hours"><SelectField label="After hours" tall className="w-full" value={r.afterHours} onChange={(afterHours) => set({ afterHours })} options={[{ value: 'ai', label: `${agent?.voice ?? 'The AI'} picks up` }, { value: 'voicemail', label: 'Voicemail' }]} /></Label></div>
        <div className="border-t border-line"><Switch on={r.record} set={(record) => set({ record })} label="Record calls" about="Every call can be played again and read, word by word." /></div></Card>
      <Card title="Menu" about="What a caller can press before somebody picks up."><div className="space-y-2 p-4">{r.menu.map((m, i) => <div key={i} className="flex flex-wrap items-center gap-2"><span className="grid h-10 w-10 shrink-0 place-items-center rounded border border-line-strong text-sm font-semibold text-ink">{m.key}</span><input aria-label={`Words for ${m.key}`} value={m.words} onChange={(e) => menu(r.menu.map((x, j) => (j === i ? { ...x, words: e.target.value } : x)))} placeholder="for a new appointment" className={cx(input, 'min-w-[180px] flex-1')} /><SelectField label={`${m.key} goes to`} tall className="w-48" value={m.to} onChange={(x) => menu(r.menu.map((y, j) => (j === i ? { ...y, to: x } : y)))} options={to} /><button type="button" aria-label={`Take ${m.key} out`} onClick={() => menu(r.menu.filter((_, j) => j !== i).map((x, j) => ({ ...x, key: String(j + 1) })))} className="grid h-10 w-10 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={16} /></button></div>)}<Button variant="secondary" disabled={r.menu.length > 8} onClick={() => menu([...r.menu, { key: String(r.menu.length + 1), words: ['for a new appointment', 'about a bill', 'for everything else'][r.menu.length] ?? '', to: r.menu.length ? users[r.menu.length % users.length].name : 'AI on the phone' }])}><Plus size={16} />Add a key</Button></div></Card>
      <Card title="Voicemail"><Switch on={r.voicemail} set={(voicemail) => set({ voicemail })} label="Take a message when nobody picks up" about="It stands in Calls, in writing, a few seconds later." />{r.voicemail && <div className="border-t border-line p-4"><Label t="What it says"><textarea rows={3} value={r.voicemailWords} onChange={(e) => set({ voicemailWords: e.target.value })} className={area} /></Label></div>}</Card>
      {agent && <button type="button" onClick={() => go('/ai/voice?tab=agents')} className="text-sm font-medium text-brand-link hover:underline">What {agent.voice} says on the phone</button>}
    </>
  );
}

export function Messaging() {
  const s = useStore(), r = s.phoneRules, w = s.workflows.find((x) => x.triggers?.some((t) => t.kind === 'call.missed')), step = w?.steps?.find((x) => x.kind === 'sms' || x.kind === 'whatsapp'), go = useGo();
  return (
    <>
      {w && <Card title="Missed call, text back"><Switch on={w.status === 'published'} set={(v) => s.updateWorkflow(w.id, { status: v ? 'published' : 'draft' })} label="Write to everybody who didn't get through" about="It goes out the second the call is missed." />{step && w.status === 'published' && <div className="border-t border-line p-4"><Label t="The text"><textarea rows={2} value={step.text ?? ''} onChange={(e) => s.updateStep(w.id, step.id, { text: e.target.value })} className={area} /></Label><button type="button" onClick={() => go(`/automations/workflow/${w.id}`)} className="mt-2 text-sm font-medium text-brand-link hover:underline">The whole automation</button></div>}</Card>}
      <Card title="Calls on WhatsApp" about="When somebody calls the business number inside WhatsApp."><Switch on={r.declineWhatsapp} set={(declineWhatsapp) => s.setPhoneRules({ declineWhatsapp })} label="Decline calls automatically" about="Nobody's phone rings, and the caller gets an answer in writing." />{r.declineWhatsapp && <div className="border-t border-line p-4"><Label t="Reply to callers"><textarea rows={2} value={r.whatsappReply} onChange={(e) => s.setPhoneRules({ whatsappReply: e.target.value })} className={area} /></Label></div>}</Card>
    </>
  );
}
export function More() {
  const s = useStore(), w = s.phoneNumbers;
  return <Card title="Additional Settings"><div className="grid gap-4 p-4 sm:grid-cols-2"><Label t="Number for new calls and texts" hint="The one people see when you write first."><SelectField label="Number for new calls and texts" tall className="w-full" value={w[0]?.id ?? ''} onChange={(id) => useStore.setState({ phoneNumbers: [...w.filter((x) => x.id === id), ...w.filter((x) => x.id !== id)] })} options={w.map((x) => ({ value: x.id, label: `${x.label}, ${x.number}` }))} /></Label><div className="flex items-end"><Button variant="secondary" onClick={() => s.openDialer()}><Handset size={16} />Open the phone</Button></div></div></Card>;
}
