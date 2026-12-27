import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Check, Clock, FastForward, MessageCircle, Play, RotateCcw, Search } from 'lucide-react';
import { Thread } from '@/components/talk/Thread';
import { Avatar, Button } from '@/components/ui/primitives';
import { allSteps } from '@/data/rules';
import { ANGRY, GLAD, URGENT } from '@/data/spoken';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { Cond, Contact, ID, Message, Run, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { answer, does, endTrial, jump, startTrial, usePlay } from '../play';
import { chainOf } from '../branches';
import { AREA, LABEL, Panel } from '../shared';
import { wentOut } from '../words';
import { answerTo } from '../weekPlan';

/** Who fits best for a try: somebody with an open bill for the one about bills, somebody who's on the calendar for a reminder. */
function useFitting(w: Workflow): { c: Contact; why: string }[] {
  const contacts = useStore((s) => s.contacts), invoices = useStore((s) => s.invoices), appointments = useStore((s) => s.appointments), opportunities = useStore((s) => s.opportunities), estimates = useStore((s) => s.estimates), jobs = useStore((s) => s.jobs), pipelines = useStore((s) => s.pipelines), lists = useStore((s) => s.lists), start = w.triggers?.[0], kind = start?.kind ?? '', only = start?.only ?? '';
  return useMemo(() => { /* a rule about one step of a board, or one date of a list, is tried with somebody who stands right there: a sub with his bill, not the customer of a kitchen */
    const steps = new Set(only && kind === 'deal.stage' ? pipelines.flatMap((p) => p.stages.filter((x) => x.name === only).map((x) => x.id)) : []), field = kind === 'list.date' && only ? lists.flatMap((l) => l.fields.filter((f) => f.type === 'date' && f.name === only).map(() => l))[0] : undefined, who = field?.fields.find((f) => f.type === 'customer')?.id, inList = new Set(who ? field!.rows.map((r) => String(r.values[who] ?? '')) : []), right = (c: Contact) => (steps.size > 0 && opportunities.some((o) => o.contactId === c.id && steps.has(o.stageId))) || inList.has(c.id);
    return contacts.filter((c) => !c.dnd).map((c) => {
    const bill = kind.startsWith('invoice') && invoices.find((v) => v.contactId === c.id && (v.status === 'overdue' || v.status === 'sent')), come = kind.startsWith('appointment') && appointments.find((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()), deal = kind.startsWith('deal') && (opportunities.find((o) => o.contactId === c.id && steps.has(o.stageId)) ?? opportunities.find((o) => o.contactId === c.id && o.status === 'open')), job = kind === 'job.status' && jobs.find((j) => j.contactId === c.id), price = kind.startsWith('estimate') && estimates.find((x) => x.contactId === c.id && x.total > 0);
    return { c, why: bill ? `Owes $${bill.total.toLocaleString('en-US')}` : come ? `Comes ${spoken(come.startTime)}` : deal ? deal.name.split(', ').slice(1).join(', ') : job ? job.title : price ? `Estimate over $${price.total.toLocaleString('en-US')}` : '' };
    }).sort((a, b) => Number(right(b.c)) - Number(right(a.c)) || Number(!!b.why) - Number(!!a.why)); }, [contacts, invoices, appointments, opportunities, estimates, jobs, kind, only, pipelines, lists]);
}

/** What this rule writes to people. */ const wentOutWords = (w: Workflow): string => allSteps(w.steps).map((x) => `${x.label ?? ''} ${x.text ?? ''}`).join(' ');
/** What he could write so that it starts, and when it goes two ways after that: one for each. */
function first(w: Workflow): string[] {
  const usual = useStore.getState().sampleFor(w), fork = allSteps(w.steps).find((x) => x.kind === 'if' && x.test?.of === 'says')?.test?.value ?? '';
  return fork === URGENT ? [usual, "There's water everywhere, it's an emergency!"] : fork && !/^(yes|no)$/.test(fork) && fork !== ANGRY && fork !== GLAD && w.triggers?.[0]?.kind === 'message.in' && w.steps?.[0]?.kind === 'if' ? [usual, `Hi, I have a question about ${fork.split(',')[0]}.`] : [usual];
}
const GOAL: Partial<Record<string, Cond['of']>> = { 'appointment.booked': 'booked', 'invoice.paid': 'paid', 'tag.added': 'tag', 'link.clicked': 'link', 'message.in': 'answered' };
/** How one of these comes true with this customer: what stands on the button, and what it does. */
function happen(t: Cond, c: Contact): [string, () => void] | undefined {
  const s = useStore.getState(), name = c.firstName || c.lastName, v = t.value ?? '';
  if (t.of === 'tag') { const tag = v || 'VIP'; return c.tags.some((x) => x.toLowerCase() === tag.toLowerCase()) ? undefined : [`${name} gets the tag "${tag}"`, () => s.addTagToContacts([c.id], tag)]; }
  if (t.of === 'booked') { const at = s.freeTimes(undefined, 1)[0], cal = s.calendars[0]; return at && cal ? [`${name} books ${spoken(at)}`, () => { s.addAppointment({ calendarId: cal.id, contactId: c.id, title: cal.name, startTime: new Date(at).toISOString(), endTime: new Date(at + 27e5).toISOString() }); }] : undefined; }
  if (t.of === 'paid') { const bill = s.invoices.find((x) => x.contactId === c.id && (x.status === 'sent' || x.status === 'overdue')); return bill && [`${name} pays $${bill.total.toLocaleString('en-US')}`, () => s.payInvoice(bill.id)]; }
  if (t.of === 'link') { const l = s.links.find((x) => !v || x.name === v); return l && [`${name} clicks "${l.name}"`, () => s.changeIn('links', l.id, { clicks: [{ contactId: c.id, at: new Date().toISOString() }, ...l.clicks] })]; }
  if (t.of === 'opened') { const v1 = new Set(s.conversations.filter((x) => x.contactId === c.id).map((x) => x.id)), m = [...s.messages].reverse().find((x) => v1.has(x.conversationId) && x.channel === 'email' && x.direction === 'outbound' && !x.draft && x.status !== 'read'); return m && [`${name} opens the email`, () => useStore.setState((x) => ({ messages: x.messages.map((y) => (y.id === m.id ? { ...y, status: 'read' as const } : y)) }))]; }
  if (t.of === 'stage') { const o = s.opportunities.find((x) => x.contactId === c.id && x.status === 'open'), to = s.pipelines.find((p) => p.id === o?.pipelineId)?.stages.find((x) => x.name === v); return o && to && [`The opportunity moves to ${v}`, () => s.moveOpportunity(o.id, to.id)]; }
  if (t.of === 'us') return [`Somebody of us writes back to ${name}`, () => { s.write(c.id, `Hi ${name}, I'm looking into it right now.`); }];
  return undefined;
}
/** What can happen now, one button each: it waits for his word, his stars, his money, or for one of us. */
function chances(w: Workflow, run: Run | undefined, c: Contact): { label: string; run: () => void }[] {
  const s = useStore.getState(), name = c.firstName || c.lastName, ahead = run?.left.slice(0, 2).find((x) => x.kind === 'if' || (x.kind === 'wait' && x.test)), next = ahead?.test, say = (t: string) => ({ label: `${name} writes: "${t}"`, run: () => void answer(t) }), stars = (n: number, text: string) => ({ label: `${name} gives ${n} stars`, run: () => void does(() => { s.addReview({ contactId: c.id, rating: n, text }); }) });
  if (next?.of === 'stars') return [stars(5, 'Quick, friendly, and they did what they said.'), stars(2, 'They came two hours late, and nobody called.')];
  if (next?.of === 'says') return next.value === ANGRY || next.value === GLAD ? [say('Everything is great, thank you!'), say("I'm not happy with it. Can you come again?")] : [say('Yes'), say("No, I can't")];
  if (next?.of === 'us') return [{ label: `Somebody of us writes back to ${name}`, run: () => void does(() => { s.write(c.id, `Hi ${name}, I'm looking into it right now.`); }) }];
  const bill = next?.of === 'paid' && (s.invoices.find((v) => v.id === run?.ref?.id && v.status !== 'paid') ?? s.invoices.find((v) => v.contactId === c.id && (v.status === 'sent' || v.status === 'overdue'))); if (bill) return [{ label: `${name} pays $${bill.total.toLocaleString('en-US')}`, run: () => void does(() => { s.payInvoice(bill.id); }) }];
  // what the wait or the next branches look at: one press makes it so
  const l = ahead ? chainOf(ahead).flatMap((x) => [x.test, ...(x.tests ?? [])]).filter((x): x is Cond => !!x && !x.not).flatMap((t) => { const f = happen(t, c); return f ? [{ label: f[0], run: () => void does(f[1]) }] : []; }) : [], goal = run?.left.find((x) => x.kind === 'goal'), g = goal && happen(GOAL[goal.what ?? ''] ? { of: GOAL[goal.what!]!, value: goal.only } : { of: 'half' }, c), all = [...l, ...(g ? [{ label: g[0], run: () => void does(g[1]) }] : [])];
  return [...(run?.waitsForReply || (next && ['answered', 'says'].includes(next.of)) ? [say(answerTo(w.triggers?.[0]?.kind, 0, wentOutWords(w)))] : []), ...all.filter((x, i) => all.findIndex((y) => y.label === x.label) === i)].slice(0, 4);
}

export function TestPanel({ workflow, onClose }: { workflow: Workflow; onClose: () => void }) {
  const trial = usePlay((p) => (p.trial?.workflowId === workflow.id ? p.trial : null)), people = useFitting(workflow), [words, setWords] = useState(''), [who, setWho] = useState<ID | null>(null), writes = workflow.triggers?.[0]?.kind === 'message.in', begins = useMemo(() => first(workflow), [workflow]), [said, setSaid] = useState(begins[0]);
  const rows = people.filter((p) => `${fullName(p.c)} ${p.c.phone}`.toLowerCase().includes(words.trim().toLowerCase())).slice(0, 7), picked = who ?? rows[0]?.c.id, why = picked ? useStore.getState().keptOut(workflow.id, picked) : undefined, out = why ? { who: people.find((x) => x.c.id === picked)?.c.firstName ?? 'this customer', why } : undefined;
  if (trial) return <Running workflow={workflow} onClose={onClose} />;
  return (
    <Panel title="Test workflow" onClose={onClose} tour="automations.testPanel" foot={<Button className="w-full" disabled={!picked || !workflow.steps?.length} onClick={() => picked && void startTrial(workflow.id, picked, undefined, writes ? said.trim() || begins[0] : undefined, true)}><Play size={15} />Start the test</Button>}>
      <div className="p-4">
        <p className="text-sm text-ink-muted">Pick a customer. The workflow runs once with this person, box by box, also when it's still a draft.</p>
        <label className="relative mt-3 block"><span className="sr-only">Search customers</span><Search size={16} className="pointer-events-none absolute left-3 top-2.5 text-ink-gray" /><input value={words} onChange={(e) => { setWords(e.target.value); setWho(null); }} placeholder="Search customers" className="field h-9 rounded-md pl-9" /></label>
        <div role="radiogroup" aria-label="Customer" className="mt-2 space-y-0.5">
          {rows.map(({ c, why }) => <button key={c.id} type="button" role="radio" aria-checked={c.id === picked} data-id={c.id} onClick={() => setWho(c.id)} className={cx('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left', c.id === picked ? 'bg-brand-soft' : 'hover:bg-surface-sunken')}><Avatar name={fullName(c)} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{fullName(c)}</span><span className="block truncate text-xs text-ink-gray">{why || c.phone}</span></span>{c.id === picked && <Check size={16} className="text-brand" />}</button>)}
          {!rows.length && <p className="py-6 text-center text-sm text-ink-gray">Nobody is called "{words}".</p>}
        </div>
        {writes && <div className="mt-4"><label htmlFor="test-said" className={LABEL}>What the customer writes</label><textarea id="test-said" rows={2} value={said} onChange={(e) => setSaid(e.target.value)} className={AREA} />{begins.length > 1 && <div className="mt-2 flex flex-wrap gap-1.5">{begins.map((x) => <button key={x} type="button" aria-pressed={x === said} onClick={() => setSaid(x)} className={cx('rounded-lg border px-2.5 py-1.5 text-left text-[13px]', x === said ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line text-ink-muted hover:bg-surface-sunken')}>{x}</button>)}</div>}</div>}
        {out && <p role="status" className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-[13px] text-warn">By itself it wouldn't start for {out.who}. {out.why}. The test runs all the same.</p>}
        {!workflow.steps?.length && <p className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-[13px] text-warn">There's no step in it yet. Put one in with the + first.</p>}
      </div>
    </Panel>
  );
}

function Running({ workflow, onClose }: { workflow: Workflow; onClose: () => void }) {
  const trial = usePlay((p) => p.trial)!, run = useStore((s) => s.runs.find((r) => r.id === trial.runId)), c = useStore((s) => s.contacts.find((x) => x.id === trial.contactId)), messages = useStore((s) => s.messages), conversations = useStore((s) => s.conversations), clock = useStore((s) => s.clock), [say, setSay] = useState(''), end = useRef<HTMLDivElement>(null);
  const talk = useMemo(() => { const mine = new Set(conversations.filter((v) => v.contactId === trial.contactId).map((v) => v.id)); return messages.filter((m) => mine.has(m.conversationId) && !trial.had.has(m.id) && !m.draft && !m.event && m.channel !== 'call' && (m.direction === 'inbound' || m.auto === workflow.name || !m.auto)); }, [messages, conversations, trial.contactId, trial.had, workflow.name]), said = workflow.triggers?.[0]?.kind === 'message.in' ? run?.vars?.said : undefined;
  const all = useMemo<Message[]>(() => [...(said && run ? [{ id: `said_${run.id}`, conversationId: '', direction: 'inbound' as const, channel: 'sms' as const, body: said, createdAt: run.startedAt }] : []), ...talk], [talk, said, run?.id, run?.startedAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const inside = (run?.log ?? []).filter((l) => (!wentOut(l.step) || /^(Sent |No |Doesn't want)/.test(l.did)) && !/^Answer$/.test(l.step)), first = c?.firstName || c?.lastName || 'The customer', waits = trial.state === 'waits', over = trial.state === 'over', quiet = waits && run?.log[run.log.length - 1]?.step === 'Quiet time';
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [all.length, inside.length, trial.state]);
  const send = (words: string) => { if (!words.trim()) return; setSay(''); void answer(words); };

  return (
    <Panel title={`Test with ${c ? fullName(c) : 'a customer'}`} onClose={onClose} tour="automations.testPanel"
      foot={over ? <div className="flex gap-2"><Button variant="secondary" onClick={() => c && void startTrial(workflow.id, c.id, undefined, said, true)}><RotateCcw size={14} />Once more</Button><Button variant="secondary" onClick={endTrial}>Another customer</Button><Button className="ml-auto" onClick={onClose}>Close</Button></div>
        : waits ? <Button className="w-full" data-tour="automations.jump" onClick={() => void jump()}><FastForward size={16} />Let the time go by</Button>
          : <p className="py-2 text-center text-sm text-ink-gray" aria-live="polite">Running...</p>}>
      <div className="p-4">
        {/* the talk with him, as it stands in Conversations */}
        <section aria-label="The talk" className="overflow-hidden rounded-xl border border-line bg-surface">
          <header className="flex items-center gap-2.5 border-b border-line px-3 py-2.5"><Avatar name={c && fullName(c)} size="sm" /><span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold text-ink">{c ? fullName(c) : 'The customer'}</b><span className="block text-xs text-ink-gray">{c?.phone}</span></span><span className="flex items-center gap-1 text-xs text-ink-gray"><MessageCircle size={13} />Conversations</span></header>
          {all.length && c ? <div className="flex max-h-[320px] min-h-[150px] flex-col"><Thread contact={{ ...c, notes: [] }} messages={all} /></div> : <p className="px-4 py-12 text-center text-[13px] text-ink-gray">{over ? 'Nothing went out.' : 'What goes out shows up here.'}</p>}
          {!over && all.length > 0 && (
            <form className="flex items-center gap-2 border-t border-line bg-surface-panel p-2.5" onSubmit={(e) => { e.preventDefault(); send(say); }}>
              <label className="sr-only" htmlFor="test-answer">Answer as {first}</label><input id="test-answer" value={say} onChange={(e) => setSay(e.target.value)} placeholder={`Answer as ${first}`} className="h-9 min-w-0 flex-1 rounded-lg border border-line-strong bg-white px-3 text-[13px] outline-none focus:border-brand" />
              <button type="submit" aria-label="Send" disabled={!say.trim()} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-white disabled:bg-brand-off"><ArrowUp size={16} /></button>
            </form>
          )}
        </section>
        {waits && !quiet && c && <div className="mt-2 flex flex-wrap gap-1.5">{chances(workflow, run, c).map((x) => <button key={x.label} type="button" onClick={x.run} className="min-h-9 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-left text-[13px] font-medium text-ink-strong hover:bg-surface-sunken">{x.label}</button>)}</div>}

        <div className="mt-4 space-y-2" aria-live="polite">
          {inside.map((l, i) => { const last = i === inside.length - 1 && waits, time = /wait|quiet/i.test(l.step); return <div key={`${l.at}${i}`} className={cx('animate-in flex items-start gap-2.5 rounded-lg px-3 py-2 text-[13px] leading-[18px]', last ? 'bg-[#f5f2ff] text-[#5925dc]' : 'bg-surface-sunken text-ink-muted')}><span className="mt-0.5 shrink-0">{time ? <Clock size={14} /> : <Check size={14} className="text-[#12b76a]" />}</span><span className="min-w-0"><span className="font-medium">{l.step}</span>{l.did ? <span className="block break-words">{l.did}</span> : null}</span></div>; })}
          {over && <p className="animate-in rounded-lg bg-good-soft px-3 py-2 text-[13px] text-good">{run?.ended === 'Customer answered' ? `${first} answered, so it stopped by itself.` : run?.ended === 'Reached the end' ? 'It stopped here, as it should.' : 'That was all of it.'} The run stands in the enrollment history.{clock ? ' When you close, the clock goes back to now.' : ''}</p>}
        </div>
        <div ref={end} />
      </div>
    </Panel>
  );
}
