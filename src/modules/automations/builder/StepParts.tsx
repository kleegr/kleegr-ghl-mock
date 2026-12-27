/** The parts around the fields of one step: its message with templates and the AI, what it did so far, and a try with one customer. */
import { useMemo, useState } from 'react';
import { Paperclip, Plus, X } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { mail } from '@/modules/office/write';
import { useStore } from '@/store/useStore';
import type { ID, Step, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { TALKS } from '../kinds';
import { longDate, running } from '../shared';
import { boxWords, plain, USUAL } from '../words';
import { WordsField } from './fields';

export const HEAD = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-strong';

/** "Write with AI": a few words are enough, or what stands there in another way. */
function written(kind: Step['kind'], about: string, was: string, again: number): string {
  const s = useStore.getState(), a = about.trim().replace(/[.!]+$/, '');
  if (kind === 'email') return mail(a || 'what we can do for you', s.account, s.products, again).body;
  if (!a) return was; const small = /^[A-Z][a-z]/.test(a) ? a[0].toLowerCase() + a.slice(1) : a, says = /^(that|to|we|you|your|our|the|it|i)\b/i.test(small) ? small.replace(/^that /, '') : `it's about ${small}`, line = says[0].toUpperCase() + says.slice(1);
  return [`Hi {first}, this is {business}. ${line}. Any questions? Just answer here.`, `Hi {first}! ${line}. Does that work for you? {business}`, `Hello {first}, a quick word from {business}: ${says}. Call or write any time, {phone}.`][again % 3];
}
const shorter = (t: string) => { const l = t.split(/(?<=[.!?])\s+/); return l.length > 1 ? l.slice(0, Math.max(1, Math.ceil(l.length / 2))).join(' ') : t; };
const warmer = (t: string) => (/thank you/i.test(t) ? t : `${t.trim()} Thank you, and have a wonderful day!`);

export function MessageField({ step, onChange, change }: { step: Step; onChange: (text: string) => void; /** For the subject and what goes along. */ change?: (patch: Partial<Step>) => void }) {
  const snippets = useStore((s) => s.snippets), kind = step.kind, text = step.text ?? '', fits = snippets.filter((x) => (x.kind === 'email') === (kind === 'email')), [ask, setAsk] = useState<string | null>(null), [n, setN] = useState(0), words = text.split(/\s+/).filter(Boolean).length;
  const write = () => { onChange(written(kind, ask ?? '', text, n)); setN(n + 1); useStore.getState().spendAi('Writing', 0.01); };
  return (
    <>
      {fits.length > 0 && ['sms', 'email', 'whatsapp'].includes(kind) && <div><span className={HEAD}>Templates</span><SelectField label="Templates" tall value={fits.find((x) => x.body === text)?.id ?? ''} options={[{ value: '', label: 'Select template' }, ...fits.map((x) => ({ value: x.id, label: x.name }))]} onChange={(id) => { const x = fits.find((y) => y.id === id); if (x) onChange(x.body); }} className="w-full" /></div>}
      {kind === 'email' && change && <div><label className={HEAD} htmlFor={`subject-${step.id}`}>Subject</label><input id={`subject-${step.id}`} aria-label="Subject" value={step.subject ?? ''} placeholder={useStore.getState().account.name} onChange={(e) => change({ subject: e.target.value || undefined })} className="field h-10" /></div>}
      <div className="relative">
        <button type="button" aria-expanded={ask !== null} onClick={() => setAsk(ask === null ? '' : null)} className="absolute -top-2.5 right-0 z-[1] flex h-7 items-center gap-1.5 rounded-md border border-[#d6bbfb] bg-surface px-2.5 text-13 font-semibold text-ai hover:bg-[#f4ebff]"><Stars size={15} />Write with AI</button>
        <WordsField tools label="Message" value={text} placeholder={USUAL[kind]} onChange={onChange} rows={kind === 'email' ? 9 : 5} foot={kind === 'email' ? undefined : `${text.length} characters | ${words} words | ${Math.max(text ? 1 : 0, Math.ceil(text.length / 153))} segs`}
          over={ask !== null && <div className="mb-2 rounded-lg border border-[#d6bbfb] bg-[#faf5ff] p-2.5"><div className="flex gap-2"><input autoFocus value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && ask.trim()) write(); }} aria-label="What should it say?" placeholder="What should it say?" className="field h-9 min-w-0 flex-1" /><Button size="sm" className="h-9" disabled={!ask.trim()} onClick={write}>{n ? 'Once more' : 'Write'}</Button></div>{text && <div className="mt-2 flex gap-1.5">{([['Shorter', shorter], ['Warmer', warmer]] as const).map(([l, f]) => <button key={l} type="button" onClick={() => onChange(f(text))} className="h-7 rounded-full border border-[#d6bbfb] bg-surface px-3 text-xs font-medium text-ai hover:bg-[#f4ebff]">{l}</button>)}</div>}</div>} />
      </div>
      {change && ['sms', 'email', 'whatsapp'].includes(kind) && <Along files={step.files ?? []} onChange={(files) => change({ files: files.length ? files : undefined })} />}
    </>);
}

/** "Attachments": out of the files that are there already. */
function Along({ files, onChange }: { files: string[]; onChange: (l: string[]) => void }) {
  const media = useStore((s) => s.files), [open, setOpen] = useState(false), free = media.map((m) => m.name).filter((n) => !files.includes(n)).slice(0, 8);
  return (
    <div><span className={HEAD}>Attachments</span>
      <div className="flex flex-wrap items-center gap-1.5">{files.map((f) => <span key={f} className="flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface-sunken pl-2.5 pr-1 text-13 text-ink"><Paperclip size={13} />{f}<button type="button" aria-label={`Take ${f} off`} onClick={() => onChange(files.filter((x) => x !== f))} className="grid h-6 w-6 place-items-center rounded text-ink-gray hover:text-bad"><X size={13} /></button></span>)}
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-8 items-center gap-1 rounded-md px-2 text-13 font-semibold text-brand-link hover:bg-brand-soft"><Plus size={14} />Add files</button></div>
      {open && <div className="mt-2 max-h-[180px] overflow-y-auto rounded-lg border border-line p-1">{free.map((f) => <button key={f} type="button" onClick={() => { onChange([...files, f]); setOpen(false); }} className="flex h-9 w-full items-center gap-2 rounded-md px-2 text-left text-13 text-ink hover:bg-surface-sunken"><Paperclip size={13} className="text-ink-gray" />{f}</button>)}{!free.length && <p className="px-2 py-3 text-13 text-ink-gray">All of your files go along already.</p>}</div>}
    </div>);
}

/** "Statistics": who came past here, and what it did for them. */
export function StepStats({ workflow, step }: { workflow: Workflow; step: Step }) {
  const all = useStore((s) => s.runs), contacts = useStore((s) => s.contacts), runs = useMemo(() => all.filter((r) => r.workflowId === workflow.id), [all, workflow.id]);
  const been = runs.flatMap((r) => r.log.filter((l) => l.id === step.id).map((l) => ({ ...l, who: contacts.find((c) => c.id === r.contactId) }))).sort((a, b) => (a.at < b.at ? 1 : -1)), wait = runs.filter((r) => running(r) && r.left[0]?.id === step.id).length, past = been.filter((x) => /^(Paused|He heard|Nothing|Skipped)|skipped/i.test(x.did)).length;
  return (
    <div className="space-y-5 p-4">
      <div className="grid grid-cols-3 gap-3">{([['Total', been.length + wait], ['Completed', been.length - past], ['Waiting here', wait]] as const).map(([l, n]) => <div key={l} className="rounded-lg border border-line p-3"><p className="text-13 text-ink-gray">{l}</p><p className="mt-1 text-xl font-semibold tabular-nums text-ink">{n}</p></div>)}</div>
      {been.length ? <ul className="divide-y divide-line rounded-lg border border-line">{been.slice(0, 12).map((x, i) => <li key={i} className="flex items-center gap-3 px-3 py-2.5 text-sm"><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{x.who ? fullName(x.who) : 'Somebody'}</span><span className="block truncate text-13 text-ink-gray">{x.did}</span></span><span className="shrink-0 text-13 text-ink-gray">{longDate(x.at)}</span></li>)}</ul> : <p className="py-10 text-center text-sm text-ink-gray">Nobody came to this step yet.</p>}
    </div>);
}

/** "Test": this one step, for one customer, right now. */
export function StepTest({ workflow, step, who, onWho }: { workflow: Workflow; step: Step; who?: ID; onWho: (id: ID) => void }) {
  const s = useStore(), c = s.contacts.find((x) => x.id === who) ?? s.contacts[0], talks = TALKS.includes(step.kind), text = step.text || USUAL[step.kind] || ''; if (!c) return <p className="p-6 text-center text-sm text-ink-gray">There's no customer yet.</p>;
  const run = () => { s.runSteps([step], { contactId: c.id, name: workflow.name }); s.pushToast({ title: `Tested with ${fullName(c)}`, variant: 'success' }); };
  return (
    <div className="space-y-5 p-4">
      <div><span className={HEAD}>Select contact</span><SelectField label="Select contact" tall value={c.id} options={s.contacts.slice(0, 40).map((x) => ({ value: x.id, label: fullName(x) }))} onChange={onWho} className="w-full" /></div>
      <div><span className={HEAD}>{talks ? `${fullName(c)} would get` : 'What happens'}</span><p className={cx('w-fit max-w-full whitespace-pre-line px-3 py-2 text-sm text-ink', talks ? 'rounded-2xl rounded-bl-sm bg-[#f2f4f7]' : 'rounded-lg border border-line')}>{talks ? s.wordsFor(c.id, text, workflow.id) : ['if', 'wait', 'wait.reply'].includes(step.kind) ? s.stepSays(step, c.id, workflow.id) : (() => { const b = boxWords(step, { users: s.users }); return [b.title, plain(b.line)].filter(Boolean).join(': '); })()}</p></div>
      {!['wait', 'wait.reply', 'if', 'stop', 'goto', 'loop', 'goal', 'drip'].includes(step.kind) && <Button onClick={run}>Run test</Button>}
    </div>);
}
