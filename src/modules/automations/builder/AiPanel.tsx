import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Circle, CircleAlert, Mic, Square, UserPlus } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { Button } from '@/components/ui/primitives';
import { allSteps } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { Workflow } from '@/types';
import { canListen, listen } from '@/modules/ai/listen';
import { answerAbout, questions } from '../about';
import { hearWell } from '../brain';
import { buildSlowly, lookAt, seeAll, usePlay } from '../play';
import { leftOf } from '../left';
import { Halves, Panel } from '../shared';
import { changeByWords, type Remark } from '../understand';
import { cx } from '@/utils';
import { linesOf, plain } from '../words';

/** Beside the ground: says what it understood and what not, changes the workflow by a sentence, and reads it out in plain words. */
export function AiPanel({ workflow, onClose, onPick }: { workflow: Workflow; onClose: () => void; onPick: (id: string, kind?: 'step' | 'trigger') => void }) {
  const s = useStore(), remarks = usePlay((p) => (p.remarks?.id === workflow.id ? p.remarks : null)), building = usePlay((p) => p.building), [words, setWords] = useState(''), [talk, setTalk] = useState<{ said: string; did: string; remarks: Remark[] }[]>([]);
  const [part, setPart] = useState<'build' | 'chat'>('build'), [asked, setAsked] = useState<{ q: string; a: string }[]>([]), stop = useRef<(() => void) | null>(null), [hears, setHears] = useState(false), chat = part === 'chat';
  useEffect(() => () => stop.current?.(), []);
  const ask = (q: string) => { if (!q.trim()) return; setWords(''); setAsked((l) => [...l.slice(-7), { q: q.trim(), a: answerAbout(useStore.getState().workflows.find((w) => w.id === workflow.id) ?? workflow, q) }]); };
  const mic = () => { if (hears) { stop.current?.(); return; } setHears(true); stop.current = listen(setWords, (why) => { setHears(false); stop.current = null; if (why) s.pushToast({ title: why, variant: 'info' }); }); };
  const who = s.users.find((u) => !u.isCurrentUser && !u.field)?.name.split(' ')[0] ?? 'the team', empty = !workflow.triggers?.length && !workflow.steps?.length, waits = allSteps(workflow.steps).some((x) => x.kind.startsWith('wait')), left = leftOf(workflow);
  const change = async (said: string) => {
    if (!said.trim() || building) return; setWords('');
    if (empty) { const p = await hearWell(said); s.updateWorkflow(workflow.id, { triggers: p.trigger ? [p.trigger] : [], ...(workflow.name.startsWith('New workflow') ? { name: p.name } : {}), ...(p.hours ? { hours: p.hours } : {}), ...(p.goesOn ? { stopOnReply: false } : {}) }); usePlay.setState({ remarks: { id: workflow.id, list: p.remarks, said } }); await buildSlowly(workflow.id, p.steps); seeAll(workflow.id); return; }
    const r = changeByWords(workflow.id, said); if (r.at) lookAt(r.at); setTalk((t) => [...t.slice(-5), { said, did: r.did, remarks: r.remarks }]);
  };
  const hire = (r: Remark) => {
    if (!r.hire) return; const u = s.addStaff({ name: r.hire, title: 'Office' }), all = allSteps(useStore.getState().workflows.find((w) => w.id === workflow.id)?.steps), step = all.find((x) => ['notify', 'task', 'assign'].includes(x.kind) && !x.userId); if (step) { s.updateStep(workflow.id, step.id, { userId: u.id, ...(step.kind === 'assign' ? { text: '' } : {}) }); lookAt(step.id); }
    const done = (l: Remark[]) => l.filter((x) => x !== r); if (remarks) usePlay.setState({ remarks: { ...remarks, list: done(remarks.list) } }); setTalk((t) => t.map((x) => ({ ...x, remarks: done(x.remarks) })));
  };
  const Said = ({ list }: { list: Remark[] }) => <>{list.map((r) => <div key={r.text} data-said className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-[13px] leading-[18px] text-warn"><span className="flex gap-2"><CircleAlert size={15} className="mt-0.5 shrink-0" />{r.text}</span>{r.hire && <Button variant="secondary" size="xs" className="ml-6 mt-2" onClick={() => hire(r)}><UserPlus size={13} />Put {r.hire} on the team</Button>}</div>)}</>;
  const ideas = empty ? [`When somebody calls and nobody picks up, text them "Sorry we missed you", wait an hour, and if they don't answer tell ${who}`] : ['Not when it\'s family', ...(waits ? ['Make it three days'] : ['Wait 2 days']), `Then tell ${who}`, 'Only in office hours'];

  return (
    <Panel side="left" width="w-[320px]" title="Workflow AI" icon={<Stars size={20} className="text-ai" />} onClose={onClose} tour="automations.aiPanel">
      <div className="p-4">
        <Halves label="Build or chat" className="mb-4" list={[['build', 'Build'], ['chat', 'Chat']]} at={part} set={setPart} />
        <p className="text-base font-semibold text-ink">{chat ? 'What would you like to know?' : empty ? 'What should happen by itself?' : 'What would you like to change?'}</p>
        <form className="mt-2.5 rounded-xl border border-line-strong p-2.5 focus-within:border-[#9e77ed] focus-within:ring-2 focus-within:ring-[#9e77ed]/20" onSubmit={(e) => { e.preventDefault(); if (chat) ask(words); else void change(words); }}>
          <label className="sr-only" htmlFor="ai-words">Say what to change</label>
          <textarea id="ai-words" aria-label="Say what to change" rows={3} value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (chat) ask(words); else void change(words); } }} placeholder={chat ? 'Ask about this workflow...' : empty ? 'When somebody ...' : 'Describe changes to your workflow...'} className="w-full resize-none border-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" />
          <div className="flex justify-end gap-1.5">{canListen() && <button type="button" aria-label={hears ? 'Stop listening' : 'Say it'} aria-pressed={hears} onClick={mic} className={cx('grid h-8 w-8 place-items-center rounded-full', hears ? 'bg-[#f4ebff] text-ai' : 'text-ink-gray hover:bg-surface-sunken')}>{hears ? <Square size={13} fill="currentColor" /> : <Mic size={16} />}</button>}<button type="button" onClick={() => (chat ? ask(words) : void change(words))} aria-label="Do it" disabled={!words.trim() || building} className="grid h-8 w-8 place-items-center rounded-full bg-[#7c32f5] text-white disabled:bg-[#d6bbfb]"><ArrowUp size={16} /></button></div>
        </form>
        <div className="mt-2.5 flex flex-wrap gap-1.5">{(chat ? questions(workflow) : ideas).map((x) => <button key={x} type="button" disabled={building} onClick={() => (chat ? ask(x) : void change(x))} className="rounded-full border border-[#e9d7fe] bg-[#faf5ff] px-2.5 py-1 text-left text-[13px] text-ai hover:bg-[#f4ebff]">{x}</button>)}</div>
        {chat && [...asked].reverse().map((x, i) => <div key={i} className="mt-4"><p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-[#f4ebff] px-3 py-1.5 text-sm text-ink">{x.q}</p><p data-tour="automations.aiAnswer" className="animate-in mt-2 text-sm leading-5 text-ink">{x.a}</p></div>)}
        {!chat && <>{remarks && <div className="mt-4"><p data-said className="text-[13px] text-ink-gray">You said: {remarks.said}</p><Said list={remarks.list} /></div>}
        {talk.map((t, i) => <div key={i} className="mt-4"><p data-said className="text-[13px] text-ink-gray">You said: {t.said}</p>{t.did && <p className="mt-1 flex gap-2 text-sm text-ink"><Check size={15} className="mt-0.5 shrink-0 text-good" />{t.did[0].toUpperCase() + t.did.slice(1)}</p>}<Said list={t.remarks} /></div>)}

        {!empty && !building && (left.length > 0 || workflow.status !== 'published') && <div data-tour="automations.todo" className="mt-5 rounded-lg border border-[#e9d7fe] bg-[#faf5ff] p-3"><h3 className="text-sm font-semibold text-ink">What's left to do</h3><ul className="mt-1.5 space-y-0.5">{left.map((x) => <li key={`${x.id}${x.text}`}><button type="button" disabled={!x.id} onClick={() => x.id && onPick(x.id, x.at)} className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-13 text-ink-muted hover:bg-[#f4ebff]"><Circle size={13} className="shrink-0 text-ai" />{x.text}</button></li>)}{!left.length && <li className="flex items-center gap-2 px-1.5 py-1 text-13 text-ink-muted"><Circle size={13} className="shrink-0 text-ai" />Test it, then press Publish. Until then nothing goes out.</li>}</ul></div>}
        <h3 className="mt-6 border-t border-line pt-4 text-sm font-semibold text-ink">What it does</h3>
        <p className="mt-2 text-sm text-ink-muted">{workflow.triggers?.length ? `It starts when: ${workflow.triggers.map((t) => t.label).join(', or: ')}.` : 'Nothing starts it yet.'}</p>
        <ol className="mt-1.5 space-y-0.5">{linesOf(workflow, s).map((l, i) => <li key={workflow.steps![i].id}><button type="button" onClick={() => { lookAt(workflow.steps![i].id); onPick(workflow.steps![i].id); }} className="flex w-full gap-2 rounded-md px-1.5 py-1 text-left text-sm text-ink-muted hover:bg-surface-sunken"><span className="w-4 shrink-0 text-right tabular-nums text-ink-gray">{i + 1}</span><span className="min-w-0 break-words">{plain(l)}</span></button></li>)}</ol>
        {workflow.stopOnReply && <p className="mt-1.5 text-sm text-ink-muted">When the customer answers, it stops.</p>}</>}
      </div>
    </Panel>
  );
}
