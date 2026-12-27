/** What the page of a phone agent has deeper down: whom a call goes to and when, spam kept away, other languages, and what happens when the call is over. */
import { useState } from 'react';
import { CalendarDays, Languages, MessageSquareText, PhoneForwarded, Plus, ShieldBan, Trash2 } from 'lucide-react';
import type { AgentAct, Transfer } from '@/data/more/ai';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { useStore, type StoreState } from '@/store/useStore';
import type { ID, VoiceAgent } from '@/types';
import { cx } from '@/utils';
import { Drawer, Field, INPUT } from '../../office/kit';
import { atHour, onDate, OnOff } from '../parts';
import { signOf, TONGUES } from './tongues';

type Put = (p: Partial<VoiceAgent>) => void;
export const CASES = ['It\'s urgent', 'Somebody asks for a person', 'Somebody isn\'t happy', 'It\'s about a bill', 'Somebody wants to cancel', 'A job over $5,000'];
/** "Rivky, (845) 555-0112", or the number alone. */
export const goesTo = (s: Pick<StoreState, 'users'>, t: Pick<Transfer, 'to' | 'number'>) => { const u = s.users.find((x) => x.id === t.to); return u ? `${u.name}${u.phone ? `, ${u.phone}` : ''}` : t.number || 'Nobody yet'; };
const box = 'rounded-lg border border-line p-2.5';

export function Transfers({ agentId }: { agentId: ID }) {
  const all = useStore((s) => s.transfers), users = useStore((s) => s.users), { addTo, changeIn, dropFrom } = useStore.getState(), [edit, setEdit] = useState<ID | null>(null), l = all.filter((t) => t.agentId === agentId), t = l.find((x) => x.id === edit), put = (p: Partial<Transfer>) => t && changeIn('transfers', t.id, p);
  const add = () => { const me = users.find((u) => u.isCurrentUser) ?? users[0], left = CASES.find((c) => !l.some((x) => x.when === c)) ?? ''; setEdit(addTo('transfers', { agentId, when: left, to: me.id, number: '', say: `I'm putting you through to ${me.name.split(' ')[0]}. One moment.`, on: true, used: 0 }).id); };
  return (
    <div className={box} data-tour="voice.transfer">
      <span className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 rounded bg-brand-soft px-1.5 py-0.5 text-13 font-medium text-brand-link"><PhoneForwarded size={13} />Call transfer</span><button type="button" onClick={add} data-tour="voice.transfer.add" className="inline-flex items-center gap-1 text-13 font-semibold text-brand-link hover:underline"><Plus size={13} />Add</button></span>
      <ul className="mt-2 space-y-1.5">{l.map((x) => <li key={x.id} data-id={x.id} className={cx('flex items-center gap-2 rounded-md bg-surface-sunken px-2.5 py-2', !x.on && 'opacity-60')}><button type="button" onClick={() => setEdit(x.id)} className="min-w-0 flex-1 text-left"><span className="block truncate text-13 font-medium text-ink">{x.when || 'When?'}</span><span className="block truncate text-xs text-ink-gray">To {goesTo({ users }, x)}</span></button><OnOff label={`Give the call away: ${x.when}`} on={x.on} onChange={(on) => changeIn('transfers', x.id, { on })} /></li>)}{!l.length && <li className="text-13 text-ink-gray">Every call stays with the AI, and it takes a message.</li>}</ul>
      {t && <Drawer open width={440} tour="voice.transfer.edit" onClose={() => setEdit(null)} title="Give the call to a person" foot={<><Button variant="secondary" className="mr-auto !text-bad" onClick={() => { dropFrom('transfers', t.id); setEdit(null); }}><Trash2 size={14} />Delete</Button><Button onClick={() => setEdit(null)}>Done</Button></>}>
        <div className="space-y-5">
          <Field label="When" hint="In your words. A name works too: Somebody asks for Rivky."><input value={t.when} onChange={(e) => { const w = e.target.value, u = users.find((x) => new RegExp(`\\b(for|to|of) ${x.name.split(' ')[0]}\\b`, 'i').test(w)); put({ when: w, ...(u && u.id !== t.to ? { to: u.id, number: '', say: t.say.replace(/through to [^.]+\./, `through to ${u.name.split(' ')[0]}.`) } : {}) }); }} data-tour="voice.transfer.when" className={INPUT} /></Field><div className="!mt-2 flex flex-wrap gap-1.5">{CASES.map((c) => <button key={c} type="button" aria-pressed={t.when === c} onClick={() => put({ when: c })} className={cx('h-8 rounded-full border px-3 text-13', t.when === c ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-muted')}>{c}</button>)}</div>
          <Field label="Goes to"><SelectField label="Goes to" className="w-full" value={t.to || 'other'} onChange={(v) => put(v === 'other' ? { to: '' } : { to: v, number: '', say: t.say.replace(/through to [^.]+\./, `through to ${users.find((u) => u.id === v)?.name.split(' ')[0]}.`) })} options={[...users.map((u) => ({ value: u.id, label: `${u.name}${u.phone ? `, ${u.phone}` : ''}` })), { value: 'other', label: 'Another number' }]} /></Field>
          {!t.to && <Field label="Which number"><input value={t.number} onChange={(e) => put({ number: e.target.value })} placeholder="(845) 555-0140" data-tour="voice.transfer.number" className={INPUT} /></Field>}
          <Field label="What it says first" hint="Then the other phone rings."><textarea rows={3} value={t.say} onChange={(e) => put({ say: e.target.value })} data-tour="voice.transfer.say" className="field h-auto py-2 leading-5" /></Field>
          <p className="text-13 text-ink-gray">{t.used ? `${t.used} calls went this way so far.` : 'No call went this way yet.'}</p>
        </div>
      </Drawer>}
    </div>
  );
}

/** A text that goes out while they still talk: the link to pay, the address, the form. */
export const textCases = (s: Pick<StoreState, 'account'>): [when: string, text: string][] => [['Somebody wants to pay', `Here you can pay right from your phone: ${s.account.website}/pay`], ['Somebody asks for the address', `${s.account.name}, ${s.account.street}, ${s.account.town}. ${s.account.phone}`], ['Somebody wants to send a picture', `Send your picture right here, and we look at it today. ${s.account.name}`], ['Somebody asks for the prices', `Our prices: ${s.account.website}/services`]];
export function Texts({ agentId }: { agentId: ID }) {
  const all = useStore((s) => s.agentActs), account = useStore((s) => s.account), { addTo, changeIn, dropFrom } = useStore.getState(), [edit, setEdit] = useState<ID | null>(null), l = all.filter((t) => t.agentId === agentId && t.kind === 'text'), t = l.find((x) => x.id === edit), cases = textCases({ account }), put = (p: Partial<AgentAct>) => t && changeIn('agentActs', t.id, p);
  const add = () => { const [when, what] = cases.find(([w]) => !l.some((x) => x.when === w)) ?? ['', '']; setEdit(addTo('agentActs', { agentId, kind: 'text', when, what, on: true, used: 0 }).id); };
  return (
    <div className={box} data-tour="voice.sms">
      <span className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 rounded bg-brand-soft px-1.5 py-0.5 text-13 font-medium text-brand-link"><MessageSquareText size={13} />Send SMS</span><button type="button" onClick={add} data-tour="voice.sms.add" className="inline-flex items-center gap-1 text-13 font-semibold text-brand-link hover:underline"><Plus size={13} />Add</button></span>
      <ul className="mt-2 space-y-1.5">{l.map((x) => <li key={x.id} data-id={x.id} className={cx('flex items-center gap-2 rounded-md bg-surface-sunken px-2.5 py-2', !x.on && 'opacity-60')}><button type="button" onClick={() => setEdit(x.id)} className="min-w-0 flex-1 text-left"><span className="block truncate text-13 font-medium text-ink">{x.when || 'When?'}</span><span className="block truncate text-xs text-ink-gray">{x.what || 'No text yet'}</span></button><OnOff label={`Send this text: ${x.when}`} on={x.on} onChange={(on) => changeIn('agentActs', x.id, { on })} /></li>)}{!l.length && <li className="text-13 text-ink-gray">Nothing goes out while they talk.</li>}</ul>
      {t && <Drawer open width={440} tour="voice.sms.edit" onClose={() => setEdit(null)} title="Send SMS" foot={<><Button variant="secondary" className="mr-auto !text-bad" onClick={() => { dropFrom('agentActs', t.id); setEdit(null); }}><Trash2 size={14} />Delete</Button><Button onClick={() => setEdit(null)} data-tour="voice.sms.done">Done</Button></>}>
        <div className="space-y-5">
          <Field label="When to send it" hint="In your words: Somebody asks how to pay."><input aria-label="When to send it" value={t.when} onChange={(e) => put({ when: e.target.value })} data-tour="voice.sms.when" className={INPUT} /></Field><div className="!mt-2 flex flex-wrap gap-1.5">{cases.map(([w, x]) => <button key={w} type="button" aria-pressed={t.when === w} onClick={() => put({ when: w, what: x })} className={cx('h-8 rounded-full border px-3 text-13', t.when === w ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-muted')}>{w}</button>)}</div>
          <Field label="The text" hint="It goes to the number that calls, while they still talk."><textarea aria-label="The text" rows={4} value={t.what} onChange={(e) => put({ what: e.target.value })} data-tour="voice.sms.what" className="field h-auto py-2 leading-5" /></Field>
          <p className="text-13 text-ink-gray">{t.used ? `It went out ${t.used} ${t.used === 1 ? 'time' : 'times'} so far.` : 'It didn\'t go out yet.'}</p>
        </div>
      </Drawer>}
    </div>
  );
}
/** "+ New Action": what else it can do while somebody is on the line. */
export function NewAction() {
  const [open, setOpen] = useState(false), go = (tour: string) => { setOpen(false); const e = document.querySelector<HTMLElement>(`[data-tour="${tour}"]`); e?.scrollIntoView?.({ block: 'center' }); if (/add$/.test(tour)) e?.click(); else e?.focus?.(); };
  return <div className="relative mt-2"><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} data-tour="voice.action.new" className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-line-strong text-13 font-semibold text-brand-link hover:bg-surface-sunken"><Plus size={14} />New Action</button>{open && <ul className="mt-1.5 overflow-hidden rounded-lg border border-line shadow-card">{([['voice.booking', CalendarDays, 'Appointment Booking', 'Offers two times and books one'], ['voice.transfer.add', PhoneForwarded, 'Call transfer', 'Gives the call to a person'], ['voice.sms.add', MessageSquareText, 'Send SMS', 'A text while they still talk'], ['voice.spam', ShieldBan, 'End call', 'Hangs up on recordings and sellers']] as const).map(([to, I, a, b]) => <li key={to}><button type="button" data-tour={`voice.action.${to.split('.')[1]}`} onClick={() => go(to)} className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-sunken"><I size={15} className="shrink-0 text-brand" /><span><span className="block text-sm text-ink">{a}</span><span className="block text-xs text-ink-gray">{b}</span></span></button></li>)}</ul>}</div>;
}

/** Recordings, sellers and silence: it hangs up by itself, and here they stand. */
export function Spam({ agent, set }: { agent: VoiceAgent; set: Put }) {
  const all = useStore((s) => s.spamCalls), change = useStore((s) => s.changeIn), [open, setOpen] = useState(false), on = agent.noSpam !== false, l = all.filter((x) => x.agentId === agent.id), month = l.filter((x) => Date.now() - +new Date(x.at) < 30 * 864e5 && !x.ok);
  return (
    <div className={box} data-tour="voice.spam">
      <span className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 rounded bg-brand-soft px-1.5 py-0.5 text-13 font-medium text-brand-link"><ShieldBan size={13} />Spam guard</span><OnOff label="Hang up on spam" on={on} onChange={(v) => set({ noSpam: v })} tour="voice.spam.on" /></span>
      <p className="mt-2 text-13 leading-[18px] text-ink-muted">{on ? 'Hangs up on recordings, sellers and silence.' : 'Off. It talks to everybody who calls.'}</p>{l.length > 0 && <button type="button" onClick={() => setOpen(true)} data-tour="voice.spam.list" className="mt-1 text-13 font-medium text-brand-link hover:underline">{month.length} kept away this month</button>}
      {open && <Drawer open width={480} onClose={() => setOpen(false)} title="Kept away"><ul className="divide-y divide-line rounded-lg border border-line">{l.map((x) => <li key={x.id} data-id={x.id} className="flex items-center gap-3 px-3.5 py-2.5"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{x.number}</span><span className="block truncate text-13 text-ink-gray">{x.why}, {onDate(x.at)}, {atHour(x.at)}</span></span><Button size="sm" variant="secondary" onClick={() => change('spamCalls', x.id, { ok: !x.ok })}>{x.ok ? 'Keep away' : 'Let it through'}</Button></li>)}</ul></Drawer>}
    </div>
  );
}

/** English always, and these as soon as the caller speaks them. */
export function Tongues({ agent, set }: { agent: VoiceAgent; set: Put }) {
  const on = agent.langs ?? [];
  return <div data-tour="voice.languages"><p className="flex items-center gap-2 text-13 text-ink-muted"><Languages size={15} className="text-brand" />English always. These too, as soon as the caller speaks them:</p><div className="mt-2.5 flex flex-wrap gap-1.5">{TONGUES.map((t) => { const yes = on.includes(t); return <button key={t} type="button" aria-pressed={yes} onClick={() => set({ langs: yes ? on.filter((x) => x !== t) : [...on, t] })} className={cx('h-8 rounded-full border px-3 text-13 font-medium', yes ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-muted')}>{t}</button>; })}</div>{on.length > 0 && <p className="mt-2 text-13 leading-[18px] text-ink-gray">{signOf(on[0] as (typeof TONGUES)[number])}. In the logs every line stands in English too.</p>}</div>;
}

const AFTER = [['note', 'Write it on the customer', 'The summary becomes a note.'], ['fields', 'Fill in the card', 'Address, what they want, the best time.'], ['task', 'Make the to dos', 'What comes next stands on somebody\'s list.'], ['tell', 'Tell me', 'The bell, after every call.']] as const;
/** What happens when the call is over. With nothing ticked it waits for "Save Updates" on the call. */
export function AfterCall({ agent, set }: { agent: VoiceAgent; set: Put }) {
  const a = agent.after ?? {}; return <div className="mb-3 space-y-2.5" data-tour="voice.after">{AFTER.map(([k, title, line]) => <div key={k} className="flex items-center justify-between gap-2"><span><span className="block text-sm text-ink">{title}</span><span className="block text-xs text-ink-gray">{line}</span></span><OnOff label={title} on={!!a[k]} onChange={(on) => set({ after: { ...a, [k]: on } })} /></div>)}<p className="text-xs text-ink-gray">What isn't on waits on the call, and you press Save Updates.</p></div>;
}
