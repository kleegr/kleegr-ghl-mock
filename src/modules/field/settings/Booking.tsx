/** Online booking: what a customer picks, whether it's booked at once, how he pays, what he's asked. All of it counts on /book. */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { addDays, dayKey } from '@/data/hours';
import { windowWords, type Asked } from '@/store/fieldRules';
import { Switch, Tick } from '../bits';
import { cash, many, span } from '../words';
import { useField } from '../useField';
import { Flip, Part, Pick, PickAs, Rounds, Row, Sheet, type Draft } from './kit';

const LEAD = (m: number) => (m <= 20 ? 'Right away' : m < 1440 ? `${span(m)} ahead` : `${many(m / 1440, 'day')} ahead`), HOURS = Array.from({ length: 31 }, (_, i) => 360 + i * 30), say = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export function BookingRules({ r, set }: Draft) {
  const put = (i: number, k: 0 | 1, n: number) => set({ windows: r.windows.map((w, j) => (j === i ? (k ? [Math.min(w[0], n - 30), n] : [n, Math.max(w[1], n + 30)]) : w) as [number, number]) }), last = r.windows[r.windows.length - 1];
  return (
    <Sheet title="Settings" sub="How customers pick a time and what they can book in one go." tour="field.rules">
      <Part title="Booking preferences">
        <Rounds name="Booking preferences" tour="field.rules.pick" value={r.pick} onChange={(pick) => set({ pick })} options={[
          { value: 'time', label: 'Date and time', line: 'Customers pick a date and a start time from your available slots.' },
          { value: 'window', label: 'Date and time window', line: 'Customers pick a date and a time window instead of an exact time, like 8–11 AM. Set the windows below.', more: (
            <div className="space-y-2">{r.windows.map((w, i) => <div key={i} className="flex flex-wrap items-center gap-2 text-sm text-ink-muted"><PickAs label={`Window ${i + 1} from`} className="!w-32" value={w[0]} options={HOURS.slice(0, -1)} say={say} onChange={(n) => put(i, 0, n)} />to<PickAs label={`Window ${i + 1} until`} className="!w-32" value={w[1]} options={HOURS.slice(1)} say={say} onChange={(n) => put(i, 1, n)} /><span className="ml-1 text-13 text-ink-gray">{windowWords(w)}</span>{r.windows.length > 1 && <button type="button" aria-label={`Take out ${windowWords(w)}`} onClick={() => set({ windows: r.windows.filter((_, j) => j !== i) })} className="ml-auto grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-line hover:text-bad"><Trash2 size={15} /></button>}</div>)}
              {last[1] < 1260 && <button type="button" data-tour="field.rules.window.add" onClick={() => set({ windows: [...r.windows, [last[1], Math.min(1260, last[1] + 180)]] })} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add a window</button>}</div>) },
          { value: 'date', label: 'Date only', line: 'Customers pick a date only. The visit time is allotted later.' },
        ]} />
      </Part>
      <Part title="Book or request" sub="What happens when a customer submits the booking page.">
        <Rounds name="Book or request" tour="field.rules.how" value={r.how} onChange={(how) => set({ how })} options={[
          { value: 'request', label: 'Booking request', line: 'Customers send a request, and your team schedules the visit.' },
          { value: 'instant', label: 'Instant booking', line: 'The visit is booked as soon as the customer submits.', more: <label className="flex cursor-pointer items-start gap-2.5"><input type="checkbox" className="tick mt-0.5" data-tour="field.rules.full" checked={r.askWhenFull} onChange={(e) => set({ askWhenFull: e.target.checked })} /><span><span className="block text-sm font-medium text-ink">Accept requests when no times are open</span><span className="block text-13 text-ink-gray">Customers can send a request instead of seeing no times.</span></span></label> },
        ]} />
      </Part>
      <Part title="Booking availability" sub="Set how far apart slots are, how soon customers can book and how far ahead.">
        <Row label="Time between slots" line="Start times are offered this far apart."><Pick label="Time between slots" tour="field.rules.step" value={r.step} options={[15, 30, 60, 90, 120]} onChange={(step) => set({ step })} /></Row>
        <Row label="Soonest booking" line="How much notice your staff needs before a visit."><PickAs label="Soonest booking" tour="field.rules.lead" value={r.lead} options={[20, 60, 120, 240, 1440, 2880, 4320]} say={LEAD} onChange={(lead) => set({ lead })} /></Row>
        <div className="pt-4"><Rounds name="How far ahead" tour="field.rules.range" value={r.bookDates ? 'dates' : 'range'} onChange={(v) => set({ bookDates: v === 'dates' ? { from: dayKey(Date.now()), to: dayKey(addDays(Date.now(), r.bookAhead)) } : undefined })} options={[
          { value: 'range', label: 'Range based', line: 'So many days ahead, and it moves along with today.', more: <Row label="How far ahead" line="Customers can book until then."><PickAs label="How far ahead" tour="field.rules.ahead" value={r.bookAhead} options={[7, 14, 30, 60, 90]} say={(n) => many(n, 'day')} onChange={(bookAhead) => set({ bookAhead })} /></Row> },
          { value: 'dates', label: 'Date-based', line: 'Only between two dates: a season, or the weeks before a holiday.', more: r.bookDates && <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted"><input type="date" aria-label="First day" data-tour="field.rules.from" className="field h-9 !w-40 rounded-md px-2" value={r.bookDates.from} onChange={(e) => e.target.value && set({ bookDates: { from: e.target.value, to: e.target.value > r.bookDates!.to ? e.target.value : r.bookDates!.to } })} />to<input type="date" aria-label="Last day" data-tour="field.rules.until" className="field h-9 !w-40 rounded-md px-2" value={r.bookDates.to} min={r.bookDates.from} onChange={(e) => e.target.value && set({ bookDates: { from: r.bookDates!.from, to: e.target.value } })} /></div> },
        ]} /></div>
      </Part>
    </Sheet>
  );
}

export function Payments({ r, set }: Draft) {
  const d = useField(), pay = (p: Partial<typeof r.pay>) => set({ pay: { ...r.pay, ...p } }), one = d.services.find((s) => s.price > 0);
  return (
    <Sheet title="Payments" sub="How customers pay for what they book online." tour="field.pay">
      <Part title="Payment options">
        <Rounds name="Payment options" tour="field.pay.how" value={r.pay.how} onChange={(how) => pay({ how })} options={[
          { value: 'online', label: 'Pay online', line: 'Customers get an invoice with a button to pay, right after they book.', more: (
            <div className="space-y-3.5"><Rounds name="How much" tour="field.pay.part" value={r.pay.part} onChange={(part) => pay({ part })} options={[{ value: 'deposit', label: 'A deposit', line: 'The rest is on the invoice when the work is done.' }, { value: 'full', label: 'The full price', line: 'Everything is paid before the visit.' }]} />
              {r.pay.part === 'deposit' && <Row label="Deposit" line={one ? `${cash(Math.round(one.price * r.pay.percent) / 100)} for ${one.name}` : undefined}><PickAs label="Deposit" tour="field.pay.percent" className="!w-32" value={r.pay.percent} options={[10, 20, 25, 30, 50]} say={(n) => `${n}%`} onChange={(percent) => pay({ percent })} /></Row>}</div>) },
          { value: 'person', label: 'Pay in person', line: 'Nothing is asked online. Your staff collects it, or you send an invoice.' },
          { value: 'file', label: 'Card on file only', line: 'A card is kept with the booking. Nothing is charged until you say so.' },
        ]} />
      </Part>
    </Sheet>
  );
}

const KIND: { value: Asked['kind']; label: string }[] = [{ value: 'line', label: 'One line' }, { value: 'text', label: 'Several lines' }, { value: 'choice', label: 'Pick one' }];
export function RequestForm({ r, set }: Draft) {
  const [n, setN] = useState(0), put = (id: string, p: Partial<Asked>) => set({ form: r.form.map((f) => (f.id === id ? { ...f, ...p } : f)) }), own = (id: string) => !id.startsWith('q_address') && id !== 'q_about';
  const add = () => { set({ form: [...r.form, { id: `q_${Date.now()}_${n}`, label: '', kind: 'line', on: true }] }); setN(n + 1); };
  return (
    <Sheet title="Request form" sub="What customers fill in when they book or send a request." tour="field.form">
      <Part>
        <div className="flex items-center gap-3 border-b border-line pb-3"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">Name</span><span className="block text-13 text-ink-gray">Always asked</span></span></div>
        {r.form.map((f) => (
          <div key={f.id} data-id={f.id} className="border-b border-line py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><input aria-label="Question" className="field h-9 min-w-[200px] flex-1 rounded-md" value={f.label} placeholder="Your question" onChange={(e) => put(f.id, { label: e.target.value })} />
              <select aria-label={`Kind of answer: ${f.label}`} className="field h-9 !w-36 rounded-md" value={f.kind} onChange={(e) => put(f.id, { kind: e.target.value as Asked['kind'] })}>{KIND.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
              <Tick on={!!f.must} onChange={(must) => put(f.id, { must })}>Required</Tick><Switch on={f.on} label={`Ask: ${f.label}`} tour="field.form.on" onChange={(on) => put(f.id, { on })} />
              {own(f.id) ? <button type="button" aria-label={`Take out: ${f.label}`} onClick={() => set({ form: r.form.filter((x) => x.id !== f.id) })} className="grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={15} /></button> : <span className="w-8" />}</div>
            {f.kind === 'choice' && <input aria-label={`Answers to pick from: ${f.label}`} className="field mt-2 h-9 rounded-md" placeholder="Answers, with a comma between them" value={(f.options ?? []).join(', ')} onChange={(e) => put(f.id, { options: e.target.value.split(/,\s?/) })} />}
          </div>))}
        <Button variant="secondary" className="mt-4" data-tour="field.form.add" onClick={add}><Plus size={16} />Add question</Button>
      </Part>
    </Sheet>
  );
}

/** The other tab on top: how the page looks. */
export function BookingPage({ r, set }: Draft) {
  const d = useField(), page = (p: Partial<typeof r.page>) => set({ page: { ...r.page, ...p } });
  return (
    <Sheet title="Booking page" sub={`${d.account.website}/book`} tour="field.page">
      <Part title="Words on top">
        <label className="block text-sm font-medium text-ink">Title<input className="field mt-1.5 h-10 rounded-lg px-3 font-normal" data-tour="field.page.title" value={r.page.title} placeholder={d.account.name} onChange={(e) => page({ title: e.target.value })} /></label>
        <label className="mt-4 block text-sm font-medium text-ink">Line under it<input className="field mt-1.5 h-10 rounded-lg px-3 font-normal" value={r.page.line} placeholder={`${d.account.street}, ${d.account.town}`} onChange={(e) => page({ line: e.target.value })} /></label>
      </Part>
      <Part title="What customers see"><div className="divide-y divide-line"><Flip label="Prices" line="Beside each service." on={r.page.prices} tour="field.page.prices" onChange={(prices) => page({ prices })} /><Flip label="Duration" line="How long each service takes." on={r.page.minutes} onChange={(minutes) => page({ minutes })} /></div></Part>
      <Part title="Services on the page" sub="The first eight that are ticked can be booked online."><div className="grid gap-x-6 sm:grid-cols-2">{d.services.map((s) => <Tick key={s.id} on={!r.page.hide.includes(s.id)} onChange={(on) => page({ hide: on ? r.page.hide.filter((x) => x !== s.id) : [...r.page.hide, s.id] })}>{s.name}</Tick>)}</div></Part>
    </Sheet>
  );
}
