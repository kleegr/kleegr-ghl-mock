/** The rest of what one calendar can: whose turn it is, where it happens, its own hours, Look Busy, its questions, what goes out by itself, and what the customer may change. Parts of CalendarForm.tsx, every one of them does something on the booking page or in the calendar. */
import { useState } from 'react';
import { Bell, Mail, MessageCircle, MessageSquare, Plus, Trash2, X } from 'lucide-react';
import { dayKey, OPEN } from '@/data/hours';
import { beforeWords, newNote, NOTE_SPOTS, NOTES, notesOf, type NoteKind } from '@/store/calNotes';
import { kindOf } from '@/store/calendars';
import { useStore } from '@/store/useStore';
import { INPUT_CLS, Field } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Switch } from '@/components/contact/ContactDetails';
import type { Calendar, CalendarNote, Hours, ID, User } from '@/types';
import { cx } from '@/utils';

type Put = (p: Partial<Calendar>) => void;
const HEAD = 'text-sm font-semibold text-ink-strong', NOTE = 'mt-1.5 text-13 text-ink-gray', opt = (l: [string, string][]) => l.map(([value, label]) => ({ value, label }));

/** Single dates of a class: one more, at its own hour, or none that day. */
export function Dates({ v, put, starts }: { v: Calendar; put: (p: Partial<Calendar>) => void; starts: number }) {
  const l = [...(v.dates ?? [])].sort((a, b) => a.day.localeCompare(b.day)), [day, setDay] = useState(''), [time, setTime] = useState(String(starts)), [off, setOff] = useState(false), [open, setOpen] = useState(false), today = dayKey(Date.now());
  const say = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return (
    <div data-tour="calendars.form.dates">
      {l.map((x) => <p key={x.day} data-id={x.day} className="mt-2 flex h-10 items-center gap-2.5 rounded-lg border border-line px-3 text-sm text-ink"><span className="min-w-0 flex-1">{new Date(`${x.day}T12:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span><span className="text-ink-gray">{x.off ? 'No class' : say(x.at ?? starts)}</span><button type="button" aria-label={`Take out ${x.day}`} onClick={() => put({ dates: l.length > 1 ? l.filter((y) => y !== x) : undefined })} className="text-ink-gray hover:text-bad"><X size={15} /></button></p>)}
      {open ? <div className="mt-2 space-y-3 rounded-lg border border-line p-3"><div className="grid grid-cols-2 gap-3"><input type="date" aria-label="Date of the override" min={today} value={day} onChange={(e) => setDay(e.target.value)} className={INPUT_CLS} /><SelectField label="Time of the override" className="w-full" value={off ? 'off' : time} options={[{ value: 'off', label: 'No class that day' }, ...[...new Set([...Array.from({ length: 28 }, (_, i) => 480 + i * 30), starts])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: say(m) }))]} onChange={(x) => { setOff(x === 'off'); if (x !== 'off') setTime(x); }} /></div><div className="flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button size="sm" data-tour="calendars.form.dates.save" disabled={!day || day < today} onClick={() => { put({ dates: [...l.filter((x) => x.day !== day), off ? { day, off: true } : { day, at: Number(time) }] }); setOpen(false); setDay(''); }}>Add</Button></div></div>
        : <button type="button" data-tour="calendars.form.dates.add" onClick={() => setOpen(true)} className="mt-1 inline-flex h-8 items-center gap-1.5 text-sm font-semibold text-brand-link"><Plus size={15} />Add Date Override</button>}
    </div>
  );
}
/** Evenly, or the higher rank first. */
export function Turn({ v, put, team }: { v: Calendar; put: Put; team: User[] }) {
  return (
    <div className="mt-3 rounded-lg bg-surface-sunken p-3" data-tour="calendars.form.turn"><div className="flex flex-wrap items-center gap-2"><span className="text-13 font-medium text-ink-strong">Who gets the next one</span><SelectField label="Who gets the next one" className="ml-auto w-56" value={v.turn ?? 'even'} options={opt([['even', 'Equal distribution'], ['rank', 'By priority']])} onChange={(turn) => put({ turn: turn === 'rank' ? 'rank' : undefined })} /></div>
      {v.turn === 'rank' && <div className="mt-2 space-y-1.5">{team.map((u) => <div key={u.id} className="flex items-center gap-2 text-sm text-ink-strong"><span className="flex-1">{u.name}</span><SelectField label={`Priority of ${u.name}`} className="w-40" value={String(v.ranks?.[u.id] ?? 2)} options={opt([['3', 'High'], ['2', 'Medium'], ['1', 'Low']])} onChange={(n) => put({ ranks: { ...v.ranks, [u.id]: Number(n) as 1 } })} /></div>)}</div>}</div>
  );
}
export function Where({ v, put }: { v: Calendar; put: Put }) {
  const l = useStore((s) => s.meetPlaces).filter((x) => x.on);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Meeting location"><SelectField label="Meeting location" className="w-full" value={v.place ?? ''} options={opt([['', 'Not said'], ...l.map((x): [string, string] => [x.id, x.name]), ['ask', 'Ask the customer']])} onChange={(x) => put({ place: x || undefined })} /></Field>
      <Field label="Event title"><input aria-label="Event title" data-tour="calendars.form.title" className={INPUT_CLS} value={v.titled ?? ''} onChange={(e) => put({ titled: e.target.value || undefined })} placeholder="{service} with {name}" /></Field>
    </div>
  );
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, mins = (w: string) => { const [h, m] = w.split(':').map(Number); return h * 60 + (m || 0); };
/** The hours of the business, one of his schedules, or hours of its own. */
export function OwnHours({ v, put, plan, setPlan }: { v: Calendar; put: Put; plan: string; setPlan: (id: string) => void }) {
  const plans = useStore((s) => s.plans), usual = useStore((s) => s.account.hours), h = v.hours ?? usual, set = (i: number, x: [number, number] | null) => put({ hours: h.map((y, k) => (k === i ? x : y)) as Hours });
  return (
    <div data-tour="calendars.form.hours"><Field label="Schedule"><SelectField label="Schedule" className="w-full" value={plan} options={opt([['', 'Work Hours, the ones of the business'], ...plans.map((x): [string, string] => [x.id, x.name]), ['own', 'Hours of its own']])} onChange={(x) => { setPlan(x); put({ hours: x === 'own' ? v.hours ?? usual ?? OPEN : x ? plans.find((y) => y.id === x)?.hours : undefined }); }} /></Field>
      {plan === 'own' && <div className="mt-2 divide-y divide-line rounded-lg border border-line px-3">{DAYS.map((d, i) => { const x = h[i]; return <div key={d} className="flex min-h-[46px] items-center gap-2.5 text-sm"><label className="flex w-28 cursor-pointer items-center gap-2 text-ink-strong"><input type="checkbox" className="tick" aria-label={d} checked={!!x} onChange={() => set(i, x ? null : i === 5 ? [540, 720] : [540, 1020])} />{d}</label>{x ? <><input type="time" step={900} aria-label={`${d}, from`} className={cx(INPUT_CLS, '!w-[112px]')} value={hhmm(x[0])} onChange={(e) => { const m = mins(e.target.value); if (m < x[1]) set(i, [m, x[1]]); }} /><span className="text-ink-gray">to</span><input type="time" step={900} aria-label={`${d}, until`} className={cx(INPUT_CLS, '!w-[112px]')} value={hhmm(x[1])} onChange={(e) => { const m = Math.min(mins(e.target.value), i === 5 ? 780 : 1439); if (m > x[0]) set(i, [x[0], m]); }} /></> : <span className="text-ink-gray">Unavailable</span>}</div>; })}</div>}
    </div>
  );
}
/** How far ahead, how close together, how busy it looks, and again and again. */
export function When({ v, put, only }: { v: Calendar; put: Put; only: 'rules' | 'again' }) {
  const kind = kindOf(v), pick = (label: string, value: string, l: [string, string][], on: (x: string) => void) => <Field label={label}><SelectField label={label} className="w-full" value={value} options={opt(l)} onChange={on} /></Field>, num = (l: number[], own: number | undefined, words: (n: number) => string): [string, string][] => [...new Set([...l, own ?? 0])].sort((a, b) => a - b).map((n) => [String(n), words(n)]);
  return (
    <div className="space-y-4" data-tour="calendars.form.range">
      {only === 'rules' && <div className="grid grid-cols-2 gap-x-5 gap-y-5">
        {kind !== 'class' && pick('Slot interval', String(v.step ?? 0), num([0, 10, 15, 20, 30, 45, 60, 90, 120], v.step, (n) => (n ? `${n} min` : 'Like the settings')), (x) => put({ step: Number(x) || undefined }))}
        {kind !== 'class' && pick('Buffer before', String(v.gapBefore ?? 0), num([0, 10, 15, 30, 45, 60], v.gapBefore, (n) => (n ? `${n} min` : 'None')), (x) => put({ gapBefore: Number(x) || undefined }))}
        {pick('Date range', String(v.ahead ?? 0), num([0, 7, 14, 30, 60, 90, 180], v.ahead, (n) => (n ? `${n} days ahead` : 'Like the settings')), (x) => put({ ahead: Number(x) || undefined }))}
      </div>}
      {only === 'rules' && kind !== 'class' && <div><div className="flex items-center justify-between gap-4"><span><span className={cx(HEAD, 'block')}>Look Busy</span><span className="text-13 text-ink-gray">Some open hours aren't shown on the booking page.</span></span><Switch label="Look Busy" on={!!v.lookBusy} onFlip={() => put({ lookBusy: v.lookBusy ? undefined : 40 })} /></div>
        {!!v.lookBusy && <div className="mt-2 flex items-center gap-3"><input type="range" min={10} max={80} step={5} aria-label="Hide so many percent" value={v.lookBusy} onChange={(e) => put({ lookBusy: Number(e.target.value) })} className="h-9 flex-1 accent-[#155eef]" /><span className="w-24 text-right text-sm font-medium text-ink">Hide {v.lookBusy}%</span></div>}</div>}
      {only === 'again' && kind !== 'class' && kind !== 'service' && <div><div className="flex items-center justify-between gap-4"><span><span className={cx(HEAD, 'block')}>Recurring Meeting</span><span className="text-13 text-ink-gray">The customer can take the same hour again and again.</span></span><Switch label="Recurring Meeting" on={!!v.again} onFlip={() => put({ again: v.again ? undefined : { unit: 'week', most: 8 } })} /></div>
        {v.again && <div className="mt-2 grid grid-cols-2 gap-3">{pick('Repeats', v.again.unit, [['day', 'Daily'], ['week', 'Weekly'], ['month', 'Monthly']], (x) => put({ again: { ...v.again!, unit: x as 'day' } }))}{pick('At most', String(v.again.most), [2, 3, 4, 6, 8, 10, 12, 18, 24].map((n) => [String(n), `${n} times`]), (x) => put({ again: { ...v.again!, most: Number(x) } }))}</div>}</div>}
    </div>
  );
}
/** What the customer is asked before he books. */
export function Asks({ v, put }: { v: Calendar; put: Put }) {
  const forms = useStore((s) => s.forms), l = v.asks ?? [], set = (asks: Calendar['asks']) => put({ asks: asks?.length ? asks : undefined }), one = (id: ID, p: Partial<NonNullable<Calendar['asks']>[number]>) => set(l.map((x) => (x.id === id ? { ...x, ...p } : x))), add = (label: string, more?: object) => set([...l, { id: `ask_${Math.random().toString(36).slice(2, 8)}`, label, ...more }]);
  return (
    <div data-tour="calendars.form.asks"><Field label="Select form"><SelectField label="Select form" className="w-full" value={v.formId ?? ''} options={opt([['', 'Default (name, and what it\'s about)'], ...forms.map((x): [string, string] => [x.id, x.name])])} onChange={(id) => { const x = forms.find((y) => y.id === id); put({ formId: x?.id, asks: x ? x.fields.filter((q) => !/name|phone|cell/i.test(q.name) && !['head', 'words', 'picture', 'terms', 'hidden', 'file', 'phone', 'sell', 'pay'].includes(q.look ?? '') && q.type !== 'signature').map((q) => ({ id: `ask_${q.id}`, label: q.name, ...(q.must ? { must: true } : {}), ...(q.look === 'long' ? { long: true } : {}), ...(q.type === 'choice' ? { options: q.options } : q.type === 'yesno' ? { options: ['Yes', 'No'] } : {}) })) : undefined }); }} /></Field><p className={cx(HEAD, 'mt-5')}>Questions on the booking page</p><p className={NOTE}>His name and how you spoke about it are asked anyway. Every extra question costs you a few people who stop halfway.</p>
      <div className="mt-2 space-y-2">{l.map((x, i) => <div key={x.id} data-id={x.id} className="rounded-lg border border-line p-3"><div className="flex items-center gap-2"><input aria-label={`Question ${i + 1}`} className={INPUT_CLS} value={x.label} onChange={(e) => one(x.id, { label: e.target.value })} placeholder="What should we know?" /><button type="button" aria-label={`Take out question ${i + 1}`} onClick={() => set(l.filter((y) => y.id !== x.id))} className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={16} /></button></div>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-strong"><label className="flex items-center gap-2"><input type="checkbox" className="tick" aria-label={`Question ${i + 1} is a must`} checked={!!x.must} onChange={() => one(x.id, { must: x.must ? undefined : true })} />A must</label><SelectField label={`Answer to question ${i + 1}`} className="w-40" value={x.options ? 'pick' : x.long ? 'long' : 'line'} options={opt([['line', 'One line'], ['long', 'Longer text'], ['pick', 'Pick one']])} onChange={(k) => one(x.id, { long: k === 'long' ? true : undefined, options: k === 'pick' ? x.options ?? ['Yes', 'No'] : undefined })} />{x.options && <input aria-label={`What to pick from in question ${i + 1}`} className={cx(INPUT_CLS, 'min-w-[180px] flex-1')} value={x.options.join(', ')} onChange={(e) => one(x.id, { options: e.target.value.split(',').map((w) => w.trimStart()) })} />}</div></div>)}</div>
      <div className="mt-2 flex flex-wrap gap-2">{[['Add a question', '', {}], ...(l.some((x) => /how did you/i.test(x.label)) ? [] : [['How did you hear about us?', 'How did you hear about us?', { options: ['A friend', 'Google', 'An ad', 'Something else'] }]])].map(([name, label, more]) => <button key={name as string} type="button" onClick={() => add(label as string, more as object)} className="flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-13 font-semibold text-ink-strong hover:bg-surface-sunken"><Plus size={15} />{name as string}</button>)}</div></div>
  );
}

const BY = { sms: MessageSquare, email: Mail, whatsapp: MessageCircle } as const, BEFORE = [15, 30, 60, 120, 240, 1440, 2880, 4320, 10080];
/** Each word with its switch, how it goes, and what it says. */
export function Notes({ v, put }: { v: Calendar; put: Put }) {
  const l = notesOf(v), flows = useStore((s) => s.workflows), [open, setOpen] = useState<ID>(), one = (id: ID, p: Partial<CalendarNote>) => put({ notes: l.map((x) => (x.id === id ? { ...x, ...p } : x)) }), also = flows.filter((w) => w.status === 'published' && w.triggers?.some((t) => t.kind === 'appointment.booked' || t.kind === 'appointment.before'));
  return (
    <div data-tour="calendars.form.notes"><p className="text-13 text-ink-gray">Each one is off until you switch it on.{also.length ? ` Your automation${also.length > 1 ? 's' : ''} ${also.map((w) => `"${w.name}"`).slice(0, 2).join(' and ')} write${also.length > 1 ? '' : 's'} the customer too.` : ''}</p>
      <div className="mt-2 divide-y divide-line rounded-lg border border-line">{l.map((x) => { const k = NOTES[x.kind], I = BY[x.by], is = open === x.id, times = x.kind === 'reminder' || x.kind === 'after'; return (
        <div key={x.id} data-id={x.id}><div className="flex min-h-[56px] items-center gap-3 px-3.5 py-2"><I size={17} className="shrink-0 text-ink-gray" /><button type="button" aria-expanded={is} onClick={() => setOpen(is ? undefined : x.id)} className="min-w-0 flex-1 text-left"><span className="block text-sm font-medium text-ink">{k.name}{times && x.minutes ? `, ${beforeWords(x.minutes)} ${x.kind === 'after' ? 'after' : 'before'}` : ''}</span><span className="block truncate text-13 text-ink-gray">{is ? k.line : x.words}</span></button>{x.team && <Bell size={15} className="text-ink-gray" />}<Switch label={`${k.name}${times ? `, ${beforeWords(x.minutes)}` : ''}`} on={x.on} onFlip={() => { one(x.id, { on: !x.on }); if (!x.on) setOpen(x.id); }} /></div>
          {is && <div className="space-y-3 bg-surface-sunken px-3.5 py-3"><div className="flex flex-wrap gap-3"><SelectField label={`${k.name} goes by`} className="w-36" value={x.by} options={opt([['sms', 'Text'], ['email', 'Email'], ['whatsapp', 'WhatsApp']])} onChange={(by) => one(x.id, { by: by as 'sms' })} />{times && <SelectField label={`${k.name}: how long`} className="w-44" value={String(x.minutes)} options={[...new Set([...BEFORE, x.minutes ?? 60])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: `${beforeWords(m)} ${x.kind === 'after' ? 'after' : 'before'}` }))} onChange={(m) => one(x.id, { minutes: Number(m) })} />}<label className="flex cursor-pointer items-center gap-2 text-sm text-ink-strong"><input type="checkbox" className="tick" aria-label={`${k.name}: ring the bell for the team`} checked={!!x.team} onChange={() => one(x.id, { team: x.team ? undefined : true })} />Also ring our bell</label></div>
            <textarea rows={3} aria-label={`Words of ${k.name}`} className="field h-auto bg-surface py-2" value={x.words} onChange={(e) => one(x.id, { words: e.target.value })} /><div className="flex flex-wrap items-center gap-1.5">{NOTE_SPOTS.map(([w, name]) => <button key={w} type="button" onClick={() => one(x.id, { words: `${x.words.trimEnd()} ${w}` })} className="h-8 rounded-full border border-line-strong bg-surface px-3 text-13 text-ink-strong hover:bg-surface-sunken">{name}</button>)}{(l.filter((y) => y.kind === x.kind).length > 1) && <button type="button" aria-label="Take this one out" onClick={() => put({ notes: l.filter((y) => y.id !== x.id) })} className="ml-auto grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:text-bad"><Trash2 size={15} /></button>}</div></div>}</div>); })}</div>
      <button type="button" data-tour="calendars.form.reminder" onClick={() => { const n = { ...newNote('reminder' as NoteKind), minutes: 60 }; put({ notes: [...l, n] }); setOpen(n.id); }} className="mt-2 flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-13 font-semibold text-ink-strong hover:bg-surface-sunken"><Plus size={15} />Add another reminder</button></div>
  );
}
export function Policy({ v, put }: { v: Calendar; put: Put }) {
  const p = v.change ?? { move: false, cancel: false, until: 0 }, set = (x: Partial<typeof p>) => { const n = { ...p, ...x }; put({ change: n.move || n.cancel ? n : undefined }); }, flip = (label: string, line: string, on: boolean, f: () => void) => <div className="flex items-center justify-between gap-4"><span><span className={cx(HEAD, 'block')}>{label}</span><span className="text-13 text-ink-gray">{line}</span></span><Switch label={label} on={on} onFlip={f} /></div>;
  return (
    <div className="space-y-4" data-tour="calendars.form.policy">
      {flip('Auto confirm new appointments', v.sure === false ? 'What\'s booked online waits as unconfirmed until you say yes.' : 'What\'s booked online stands at once.', v.sure !== false, () => put({ sure: v.sure === false ? undefined : false }))}
      {flip('Allow rescheduling of meeting', 'The customer moves it himself, over the link.', p.move, () => set({ move: !p.move }))}
      {flip('Allow cancellation of meeting', 'The customer cancels it himself, and says why.', p.cancel, () => set({ cancel: !p.cancel }))}
      {(p.move || p.cancel) && <Field label="Until"><SelectField label="Until how long before" className="w-full" value={String(p.until)} options={opt([['0', 'The last minute'], ['60', '1 hour before'], ['240', '4 hours before'], ['1440', '1 day before'], ['2880', '2 days before']])} onChange={(x) => set({ until: Number(x) })} /></Field>}
    </div>
  );
}
