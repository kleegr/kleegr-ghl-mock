/** What the page of a phone agent has deeper down: whom a call goes to and when, spam kept away, other languages, and what happens when the call is over. */
import { useState } from 'react';
import { Languages, PhoneForwarded, Plus, ShieldBan, Trash2 } from 'lucide-react';
import type { Transfer } from '@/data/more/ai';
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
          <Field label="When" hint="In your words. A name works too: Somebody asks for Rivky."><input value={t.when} onChange={(e) => put({ when: e.target.value })} data-tour="voice.transfer.when" className={INPUT} /></Field><div className="!mt-2 flex flex-wrap gap-1.5">{CASES.map((c) => <button key={c} type="button" aria-pressed={t.when === c} onClick={() => put({ when: c })} className={cx('h-8 rounded-full border px-3 text-13', t.when === c ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-muted')}>{c}</button>)}</div>
          <Field label="Goes to"><SelectField label="Goes to" className="w-full" value={t.to || 'other'} onChange={(v) => put(v === 'other' ? { to: '' } : { to: v, number: '', say: t.say.replace(/through to [^.]+\./, `through to ${users.find((u) => u.id === v)?.name.split(' ')[0]}.`) })} options={[...users.map((u) => ({ value: u.id, label: `${u.name}${u.phone ? `, ${u.phone}` : ''}` })), { value: 'other', label: 'Another number' }]} /></Field>
          {!t.to && <Field label="Which number"><input value={t.number} onChange={(e) => put({ number: e.target.value })} placeholder="(845) 555-0140" data-tour="voice.transfer.number" className={INPUT} /></Field>}
          <Field label="What it says first" hint="Then the other phone rings."><textarea rows={3} value={t.say} onChange={(e) => put({ say: e.target.value })} data-tour="voice.transfer.say" className="field h-auto py-2 leading-5" /></Field>
          <p className="text-13 text-ink-gray">{t.used ? `${t.used} calls went this way so far.` : 'No call went this way yet.'}</p>
        </div>
      </Drawer>}
    </div>
  );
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
