import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { hearWell } from './brain';
import '@/acts/build/build.css';
import { bare, nth, veil } from '@/acts/build/raise';
import { framed } from '@/frame/parts';
import { buildSlowly, rest, stands, startCame, usePlay } from './play';
import { asksFor, type Ask } from './asks';
import type { Plan } from './understand';

/** Makes the automation out of a sentence and puts the boxes in one after the other. Comes back when it stands. */
export async function build(plan: Plan, said: string, open: (id: ID) => void | Promise<void>, o: { name?: string; on?: boolean; pace?: number; signal?: AbortSignal } = {}): Promise<ID> {
  const s = useStore.getState(), w = s.addWorkflow({ name: o.name || plan.name, triggers: plan.trigger ? [plan.trigger] : [] }); if (plan.hours || plan.goesOn) s.updateWorkflow(w.id, { ...(plan.hours ? { hours: plan.hours } : {}), ...(plan.goesOn ? { stopOnReply: false } : {}) });
  usePlay.setState({ building: true, remarks: plan.remarks.length ? { id: w.id, list: plan.remarks, said } : null });
  const close = framed(); if (close) veil('auto'); const its = nth(); try { await open(w.id); startCame(w.id); await rest(close ? 900 : o.pace ?? 600); await buildSlowly(w.id, plan.steps, o.pace, o.signal); } finally { if (close) bare(its); }
  await stands(w.id, !!o.on, o.signal); return w.id;
}

/** Sentences somebody could start from, with names out of the account. */
export function examples(): string[] {
  const s = useStore.getState(), who = s.users.find((u) => !u.isCurrentUser && !u.field)?.name.split(' ')[0] ?? 'the team';
  return [
    `When somebody calls and nobody picks up, text them "Sorry we missed you. What can we do for you?", wait an hour, and if they don't answer tell ${who}`,
    'The day before an appointment, text them "Hi {first}, see you {when}"',
    'When an invoice isn\'t paid for 5 days, text them "Hi {first}, {amount} is still open", wait 3 days, and if they still didn\'t pay, make a task to call them',
    `When a customer cancels, wait a day, send them the booking link, then tell ${who}`,
  ];
}

export function BuildWithAi({ onClose, onOpen }: { onClose: () => void; onOpen: (id: ID) => void }) {
  const [words, setWords] = useState(''), [reads, setReads] = useState(false), ready = words.trim().length > 8 && !reads, [talk, setTalk] = useState<{ plan: Plan; said: string; asks: Ask[]; at: number; told: string[] } | null>(null);
  const make = (plan: Plan, said: string) => { onClose(); void build(plan, said, onOpen); };
  const go = async () => { if (!ready) return; const said = words.trim(); setReads(true); const plan = await hearWell(said), asks = asksFor(plan, said); if (asks.length) { setReads(false); setTalk({ plan, said, asks, at: 0, told: [] }); } else make(plan, said); };
  const say = (label: string, plan: Plan) => { if (!talk) return; if (talk.at + 1 >= talk.asks.length) make(plan, talk.said); else setTalk({ ...talk, plan, at: talk.at + 1, told: [...talk.told, label] }); };
  if (talk) { const ask = talk.asks[talk.at]; return (
    <Modal open onClose={onClose} title="Build using AI" size="md">
      <div data-real data-tour="automations.asks" className="space-y-3">
        <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#f4ebff] px-3.5 py-2 text-sm text-ink">{talk.said}</p>
        {talk.asks.slice(0, talk.at).map((x, i) => <div key={x.id} className="space-y-2"><p className="text-sm text-ink-gray">{x.q}</p><p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-[#f4ebff] px-3.5 py-1.5 text-sm text-ink">{talk.told[i]}</p></div>)}
        <div key={ask.id} className="animate-in rounded-xl border border-[#d6bbfb] p-4"><p className="text-xs font-medium text-ink-gray">Question {talk.at + 1} of {talk.asks.length}</p><p className="mt-1 text-base font-semibold text-ink">{ask.q}</p>
          <div className="mt-3 flex flex-wrap gap-2">{ask.answers.map((a) => <button key={a.label} type="button" onClick={() => say(a.label, a.so(talk.plan))} className="min-h-10 rounded-full border border-[#d6bbfb] bg-surface px-4 text-sm font-medium text-ai hover:bg-[#f4ebff]">{a.label}</button>)}</div></div>
        <button type="button" onClick={() => make(talk.plan, talk.said)} className="text-sm font-medium text-ink-gray hover:text-ink">Skip, build it now</button>
      </div>
    </Modal>); }
  return (
    <Modal open onClose={onClose} title="Build using AI" size="md">
      <div data-real><div className="flex flex-col items-center pt-1 text-center"><span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-[#9333ea] to-[#7c32f5] text-white"><Stars size={26} /></span><p className="mt-3 text-lg font-semibold text-ink">What should happen by itself?</p><p className="mt-1 text-sm text-ink-gray">Say when it starts and what happens then. One sentence is enough.</p></div>
      <form className="mt-4 rounded-xl border border-line-strong p-3 shadow-card focus-within:border-[#9e77ed] focus-within:ring-2 focus-within:ring-[#9e77ed]/20" onSubmit={(e) => { e.preventDefault(); void go(); }}>
        <label className="sr-only" htmlFor="build-words">What should happen by itself?</label>
        <textarea id="build-words" aria-label="What should happen by itself?" autoFocus rows={4} value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void go(); } }} placeholder="When somebody calls and nobody picks up, text them ..." className="w-full resize-none border-0 bg-transparent text-[15px] leading-6 text-ink outline-none placeholder:text-ink-gray" />
        <div className="flex justify-end"><button type="button" onClick={() => void go()} disabled={!ready} aria-label="Build it" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#7c32f5] px-4 text-sm font-semibold text-white hover:bg-[#6d28d9] disabled:bg-[#d6bbfb]"><ArrowUp size={16} />{reads ? 'One second...' : 'Build it'}</button></div>
      </form>
      <p className="mb-1.5 mt-5 text-[13px] font-medium text-ink-gray">Or take one of these</p>
      <ul className="space-y-1.5">{examples().map((x) => <li key={x}><button type="button" onClick={() => setWords(x)} className="w-full rounded-lg border border-line px-3 py-2 text-left text-[13px] leading-[18px] text-ink-muted hover:border-[#d6bbfb] hover:bg-[#faf5ff]">{x}</button></li>)}</ul></div>
    </Modal>
  );
}
