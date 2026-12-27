import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { hearWell } from './brain';
import { buildSlowly, rest, seeAll, usePlay } from './play';
import type { Plan } from './understand';

/** Makes the automation out of a sentence and puts the boxes in one after the other. Comes back when it stands. */
export async function build(plan: Plan, said: string, open: (id: ID) => void | Promise<void>, o: { name?: string; on?: boolean; pace?: number; signal?: AbortSignal } = {}): Promise<ID> {
  const s = useStore.getState(), w = s.addWorkflow({ name: o.name || plan.name, triggers: plan.trigger ? [plan.trigger] : [] }); if (plan.hours || plan.goesOn) s.updateWorkflow(w.id, { ...(plan.hours ? { hours: plan.hours } : {}), ...(plan.goesOn ? { stopOnReply: false } : {}) });
  usePlay.setState({ building: true, remarks: plan.remarks.length ? { id: w.id, list: plan.remarks, said } : null });
  await open(w.id); await rest(o.pace ?? 600); await buildSlowly(w.id, plan.steps, o.pace, o.signal); seeAll(w.id); if (o.on) useStore.getState().switchWorkflow(w.id, true); return w.id;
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
  const [words, setWords] = useState(''), [reads, setReads] = useState(false), ready = words.trim().length > 8 && !reads;
  const go = async () => { if (!ready) return; const said = words.trim(); setReads(true); const plan = await hearWell(said); onClose(); void build(plan, said, onOpen); };
  return (
    <Modal open onClose={onClose} title="Build using AI" size="md">
      <div data-real><div className="flex flex-col items-center pt-1 text-center"><span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-[#9333ea] to-[#7c32f5] text-white"><Stars size={26} /></span><p className="mt-3 text-lg font-semibold text-ink">What should happen by itself?</p><p className="mt-1 text-sm text-ink-gray">Say when it starts and what happens then. One sentence is enough.</p></div>
      <form className="mt-4 rounded-xl border border-line-strong p-3 shadow-card focus-within:border-[#9e77ed] focus-within:ring-2 focus-within:ring-[#9e77ed]/20" onSubmit={(e) => { e.preventDefault(); void go(); }}>
        <label className="sr-only" htmlFor="build-words">What should happen by itself?</label>
        <textarea id="build-words" autoFocus rows={4} value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void go(); } }} placeholder="When somebody calls and nobody picks up, text them ..." className="w-full resize-none border-0 bg-transparent text-[15px] leading-6 text-ink outline-none placeholder:text-ink-gray" />
        <div className="flex justify-end"><button type="submit" disabled={!ready} aria-label="Build it" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#7c32f5] px-4 text-sm font-semibold text-white hover:bg-[#6d28d9] disabled:bg-[#d6bbfb]"><ArrowUp size={16} />{reads ? 'One second...' : 'Build it'}</button></div>
      </form>
      <p className="mb-1.5 mt-5 text-[13px] font-medium text-ink-gray">Or take one of these</p>
      <ul className="space-y-1.5">{examples().map((x) => <li key={x}><button type="button" onClick={() => setWords(x)} className="w-full rounded-lg border border-line px-3 py-2 text-left text-[13px] leading-[18px] text-ink-muted hover:border-[#d6bbfb] hover:bg-[#faf5ff]">{x}</button></li>)}</ul></div>
    </Modal>
  );
}
