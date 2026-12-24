import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Check, Clock, FastForward, Play, RotateCcw, Search } from 'lucide-react';
import { Avatar, Button } from '@/components/ui/primitives';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { Contact, ID, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { answer, endTrial, jump, startTrial, usePlay } from '../play';
import { Panel } from '../shared';
import { wentOut } from '../words';
import { answerTo } from '../weekPlan';

/** Who fits best for a try: somebody with an open bill for the one about bills, somebody who's on the calendar for a reminder. */
function useFitting(w: Workflow): { c: Contact; why: string }[] {
  const contacts = useStore((s) => s.contacts), invoices = useStore((s) => s.invoices), appointments = useStore((s) => s.appointments), opportunities = useStore((s) => s.opportunities), kind = w.triggers?.[0]?.kind ?? '';
  return useMemo(() => contacts.filter((c) => !c.dnd).map((c) => {
    const bill = kind.startsWith('invoice') && invoices.find((v) => v.contactId === c.id && (v.status === 'overdue' || v.status === 'sent')), come = kind.startsWith('appointment') && appointments.find((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()), deal = kind.startsWith('deal') && opportunities.find((o) => o.contactId === c.id && o.status === 'open');
    return { c, why: bill ? `Owes $${bill.total.toLocaleString('en-US')}` : come ? `Comes ${spoken(come.startTime)}` : deal ? deal.name.split(', ').slice(1).join(', ') : '' };
  }).sort((a, b) => Number(!!b.why) - Number(!!a.why)), [contacts, invoices, appointments, opportunities, kind]);
}

export function TestPanel({ workflow, onClose }: { workflow: Workflow; onClose: () => void }) {
  const trial = usePlay((p) => (p.trial?.workflowId === workflow.id ? p.trial : null)), people = useFitting(workflow), [words, setWords] = useState(''), [who, setWho] = useState<ID | null>(null);
  const rows = people.filter((p) => `${fullName(p.c)} ${p.c.phone}`.toLowerCase().includes(words.trim().toLowerCase())).slice(0, 7), picked = who ?? rows[0]?.c.id;
  if (trial) return <Running workflow={workflow} onClose={onClose} />;
  return (
    <Panel title="Test workflow" onClose={onClose} tour="automations.testPanel" foot={<Button className="w-full" disabled={!picked || !workflow.steps?.length} onClick={() => picked && void startTrial(workflow.id, picked)}><Play size={15} />Start the test</Button>}>
      <div className="p-4">
        <p className="text-sm text-ink-muted">Pick a customer. The workflow runs once with this person, box by box, also when it's still a draft.</p>
        <label className="relative mt-3 block"><span className="sr-only">Search customers</span><Search size={16} className="pointer-events-none absolute left-3 top-2.5 text-ink-gray" /><input value={words} onChange={(e) => { setWords(e.target.value); setWho(null); }} placeholder="Search customers" className="field h-9 rounded-md pl-9" /></label>
        <div role="radiogroup" aria-label="Customer" className="mt-2 space-y-0.5">
          {rows.map(({ c, why }) => <button key={c.id} type="button" role="radio" aria-checked={c.id === picked} data-id={c.id} onClick={() => setWho(c.id)} className={cx('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left', c.id === picked ? 'bg-brand-soft' : 'hover:bg-surface-sunken')}><Avatar name={fullName(c)} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{fullName(c)}</span><span className="block truncate text-xs text-ink-gray">{why || c.phone}</span></span>{c.id === picked && <Check size={16} className="text-brand" />}</button>)}
          {!rows.length && <p className="py-6 text-center text-sm text-ink-gray">Nobody is called "{words}".</p>}
        </div>
        {!workflow.steps?.length && <p className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-[13px] text-warn">There's no step in it yet. Put one in with the + first.</p>}
      </div>
    </Panel>
  );
}

function Running({ workflow, onClose }: { workflow: Workflow; onClose: () => void }) {
  const trial = usePlay((p) => p.trial)!, run = useStore((s) => s.runs.find((r) => r.id === trial.runId)), c = useStore((s) => s.contacts.find((x) => x.id === trial.contactId)), business = useStore((s) => s.account.name), messages = useStore((s) => s.messages), conversations = useStore((s) => s.conversations), clock = useStore((s) => s.clock), [say, setSay] = useState(''), end = useRef<HTMLDivElement>(null);
  const phone = useMemo(() => { const mine = new Set(conversations.filter((v) => v.contactId === trial.contactId).map((v) => v.id)); return messages.filter((m) => mine.has(m.conversationId) && !trial.had.has(m.id) && !m.draft && !m.event && m.channel !== 'call' && (m.direction === 'inbound' || m.auto === workflow.name)); }, [messages, conversations, trial.contactId, trial.had, workflow.name]);
  const inside = (run?.log ?? []).filter((l) => !wentOut(l.step) && !/^Answer$/.test(l.step)), first = c?.firstName || c?.lastName || 'The customer', waits = trial.state === 'waits', over = trial.state === 'over', quiet = waits && run?.log[run.log.length - 1]?.step === 'Quiet time';
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [phone.length, inside.length, trial.state]);
  const send = (words: string) => { if (!words.trim()) return; setSay(''); void answer(words); };

  return (
    <Panel title={`Test with ${c ? fullName(c) : 'a customer'}`} onClose={onClose} tour="automations.testPanel"
      foot={over ? <div className="flex gap-2"><Button variant="secondary" onClick={() => c && void startTrial(workflow.id, c.id)}><RotateCcw size={14} />Once more</Button><Button variant="secondary" onClick={endTrial}>Another customer</Button><Button className="ml-auto" onClick={onClose}>Close</Button></div>
        : waits ? <Button className="w-full" data-tour="automations.jump" onClick={() => void jump()}><FastForward size={16} />Let the time go by</Button>
          : <p className="py-2 text-center text-sm text-ink-gray" aria-live="polite">Running...</p>}>
      <div className="p-4">
        <div className="mx-auto w-full max-w-[290px] overflow-hidden rounded-[30px] border-[6px] border-[#1d2939] bg-surface shadow-pop">
          <div className="flex items-center justify-center gap-2 border-b border-line bg-surface-sunken px-3 pb-2 pt-2.5"><Avatar name={business} size="xs" /><span className="truncate text-[13px] font-semibold text-ink">{business}</span></div>
          <div className="flex min-h-[190px] flex-col gap-2 px-3 py-3">
            {!phone.length && <p className="m-auto px-4 text-center text-[13px] text-ink-gray">{first}'s phone. {over ? 'Nothing went out.' : 'What goes out shows up here.'}</p>}
            {phone.map((m) => m.direction === 'inbound'
              ? <p key={m.id} className="animate-pop ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#12b76a] px-3 py-2 text-sm text-white">{m.body}</p>
              : <div key={m.id} className="animate-pop w-fit max-w-[90%]"><p className="mb-0.5 text-[11px] text-ink-gray">{spoken(m.createdAt).replace(/^./, (x) => x.toUpperCase())}{m.channel === 'email' ? ', email' : m.channel === 'whatsapp' ? ', WhatsApp' : ''}</p><p className={cx('whitespace-pre-line break-words px-3 py-2 text-sm text-ink', m.channel === 'email' ? 'rounded-lg border border-line bg-surface' : 'rounded-2xl rounded-bl-sm bg-[#f2f4f7]')}>{m.body}</p></div>)}
          </div>
          {!over && phone.length > 0 && (
            <form className="flex items-center gap-1.5 border-t border-line p-2" onSubmit={(e) => { e.preventDefault(); send(say); }}>
              <label className="sr-only" htmlFor="test-answer">Answer as {first}</label><input id="test-answer" value={say} onChange={(e) => setSay(e.target.value)} placeholder={`Answer as ${first}`} className="h-8 min-w-0 flex-1 rounded-full border border-line-strong px-3 text-[13px] outline-none focus:border-brand" />
              <button type="submit" aria-label="Send" disabled={!say.trim()} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white disabled:bg-brand-off"><ArrowUp size={15} /></button>
            </form>
          )}
        </div>
        {waits && phone.length > 0 && !quiet && <button type="button" onClick={() => send(answerTo(workflow.triggers?.[0]?.kind, 0))} className="mx-auto mt-2 block rounded-full border border-line px-3 py-1 text-[13px] text-ink-muted hover:bg-surface-sunken">{first} writes: "{answerTo(workflow.triggers?.[0]?.kind, 0)}"</button>}

        <div className="mt-4 space-y-2" aria-live="polite">
          {inside.map((l, i) => { const last = i === inside.length - 1 && waits, time = /wait|quiet/i.test(l.step); return <div key={`${l.at}${i}`} className={cx('animate-in flex items-start gap-2.5 rounded-lg px-3 py-2 text-[13px] leading-[18px]', last ? 'bg-[#f5f2ff] text-[#5925dc]' : 'bg-surface-sunken text-ink-muted')}><span className="mt-0.5 shrink-0">{time ? <Clock size={14} /> : <Check size={14} className="text-[#12b76a]" />}</span><span className="min-w-0"><span className="font-medium">{l.step}</span>{l.did ? <span className="block break-words">{l.did}</span> : null}</span></div>; })}
          {over && <p className="animate-in rounded-lg bg-good-soft px-3 py-2 text-[13px] text-good">{run?.ended === 'Customer answered' ? `${first} answered, so it stopped by itself.` : run?.ended === 'Reached the end' ? 'It stopped here, as it should.' : 'That was all of it.'} The run stands in the enrollment history.{clock ? ' When you close, the clock goes back to now.' : ''}</p>}
        </div>
        <div ref={end} />
      </div>
    </Panel>
  );
}
