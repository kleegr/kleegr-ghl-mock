/** What the page of a chat agent has deeper down: the words that start it, what it does by itself, the order it goes in, and what it may never do. */
import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, CalendarDays, Check, CirclePause, ListChecks, MessageCircleQuestion, MessageSquareText, PencilLine, Plus, ShieldCheck, Tag, Trash2, Workflow as Flow_, X, Zap } from 'lucide-react';
import type { ActKind, AgentAct, Starter, StarterWhen } from '@/data/more/ai';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { newId } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { ChatAgent, FlowStep, ID } from '@/types';
import { cx } from '@/utils';
import { Drawer, Field, INPUT } from '../../office/kit';
import { nameOf } from '../askRead';
import { askPrice } from '../pick';
import { OnOff } from '../parts';
import { askOf, insteadOf, isNever, tryAgainst, usualFlow } from './mind';

/* ── it starts, or it writes first ── */
export const WHEN: Record<StarterWhen, string> = { words: 'Somebody writes these words', form: 'Somebody fills in a form', noshow: 'Somebody didn\'t show up', late: 'A bill is late', missed: 'Nobody picked up the phone', new: 'A new customer comes in' };
export const starterLine = (x: Pick<Starter, 'when' | 'words'>) => (x.when === 'words' ? `Somebody writes "${x.words || '...'}"` : WHEN[x.when]);
const Mini = ({ children, onClick, tour }: { children: ReactNode; onClick: () => void; tour?: string }) => <button type="button" data-tour={tour} onClick={onClick} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-13 font-semibold text-ink-strong hover:bg-surface-sunken"><Plus size={14} />{children}</button>;
function Row({ id, icon, title, sub, on, flip, open, label }: { id: ID; icon: ReactNode; title: string; sub?: string; on: boolean; flip: (on: boolean) => void; open: () => void; label: string }) {
  return <li data-id={id} className={cx('flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2', !on && 'opacity-60')}><span className="shrink-0 text-brand">{icon}</span><button type="button" onClick={open} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm text-ink">{title}</span>{sub && <span className="block truncate text-13 text-ink-gray">{sub}</span>}</button><OnOff label={label} on={on} onChange={flip} /></li>;
}
export function Starters({ agentId }: { agentId: ID }) {
  const all = useStore((s) => s.starters), { addTo, changeIn, dropFrom } = useStore.getState(), [edit, setEdit] = useState<ID | null>(null), l = all.filter((x) => x.agentId === agentId), x = l.find((y) => y.id === edit), put = (p: Partial<Starter>) => x && changeIn('starters', x.id, p);
  return (
    <div data-tour="ai.triggers">
      <ul className="mb-2 space-y-1.5">{l.map((y) => <Row key={y.id} id={y.id} icon={<Zap size={15} />} title={starterLine(y)} sub={`"${y.say}"`} on={y.on} flip={(on) => changeIn('starters', y.id, { on })} open={() => setEdit(y.id)} label={`Trigger: ${starterLine(y)}`} />)}</ul>
      <Mini tour="ai.trigger.add" onClick={() => setEdit(addTo('starters', { agentId, when: 'words', words: '', say: 'Hi {first}! What can we do for you?', on: true, used: 0 }).id)}>Add trigger</Mini>
      {x && <Drawer open width={440} tour="ai.trigger.edit" onClose={() => setEdit(null)} title="Trigger" foot={<><Button variant="secondary" className="mr-auto !text-bad" onClick={() => { dropFrom('starters', x.id); setEdit(null); }}><Trash2 size={14} />Delete</Button><Button onClick={() => setEdit(null)}>Done</Button></>}><div className="space-y-5">
        <Field label="Starts when"><SelectField label="Starts when" className="w-full" value={x.when} onChange={(v) => put({ when: v as StarterWhen })} options={(Object.keys(WHEN) as StarterWhen[]).map((k) => ({ value: k, label: WHEN[k] }))} /></Field>
        {x.when === 'words' && <Field label="Which words" hint="Several with a comma between them."><input value={x.words} onChange={(e) => put({ words: e.target.value })} data-tour="ai.trigger.words" className={INPUT} placeholder="price list, what do you charge" /></Field>}
        <Field label="It writes" hint="{first} turns into the first name."><textarea rows={3} value={x.say} onChange={(e) => put({ say: e.target.value })} data-tour="ai.trigger.say" className="field h-auto py-2 leading-5" /></Field>
        <p className="text-13 text-ink-gray">{x.used ? `Used ${x.used} times so far.` : 'Not used yet.'}</p></div></Drawer>}
    </div>
  );
}

/* ── what it does by itself ── */
export const ACTS: Record<ActKind, [label: string, icon: typeof Tag, what: string]> = { field: ['Update contact field', PencilLine, 'Which field'], automation: ['Trigger a workflow', Flow_, 'Which workflow'], stop: ['Stop bot', CirclePause, ''], tag: ['Add a tag', Tag, 'Which tag'], task: ['Make a to do', ListChecks, 'What has to be done'] };
export const FIELDS = ['Address', 'Email', 'Phone', 'Budget', 'How many people'];
export const actTitle = (s: Pick<StoreState, 'workflows'>, x: Pick<AgentAct, 'kind' | 'what'>) => (x.kind === 'field' ? `Fill in ${x.what}` : x.kind === 'automation' ? `Start "${s.workflows.find((w) => w.id === x.what)?.name ?? 'an automation'}"` : x.kind === 'tag' ? `Tag: ${x.what}` : x.kind === 'task' ? `To do: ${x.what}` : 'Stop answering');
export const actWhen = (x: Pick<AgentAct, 'kind' | 'when'>) => (x.kind === 'field' ? 'As soon as the customer says it' : `When: ${x.when.charAt(0).toLowerCase()}${x.when.slice(1)}`);
export function Acts({ agentId }: { agentId: ID }) {
  const s = useStore(), { addTo, changeIn, dropFrom } = s, [edit, setEdit] = useState<ID | null>(null), [pick, setPick] = useState(false), l = s.agentActs.filter((x) => x.agentId === agentId), x = l.find((y) => y.id === edit), put = (p: Partial<AgentAct>) => x && changeIn('agentActs', x.id, p), quiet = s.botStops.filter((b) => b.agentId === agentId);
  const add = (kind: ActKind) => { setPick(false); setEdit(addTo('agentActs', { agentId, kind, when: kind === 'field' ? '' : kind === 'stop' ? 'Somebody writes "stop"' : 'Somebody asks for a price', what: kind === 'field' ? FIELDS.find((f) => !l.some((y) => y.what === f)) ?? 'Budget' : kind === 'automation' ? s.workflows[0]?.id ?? '' : kind === 'tag' ? 'hot' : kind === 'task' ? 'Call back today' : '', on: true, used: 0 }).id); };
  return (
    <div data-tour="ai.actions">
      <ul className="space-y-1.5">{l.map((y) => { const I = ACTS[y.kind as ActKind][1]; return <Row key={y.id} id={y.id} icon={<I size={15} />} title={actTitle(s, y)} sub={`${actWhen(y)}${y.used ? `. ${y.used} times` : ''}`} on={y.on} flip={(on) => changeIn('agentActs', y.id, { on })} open={() => setEdit(y.id)} label={`Action: ${actTitle(s, y)}`} />; })}</ul>
      <div className="mt-2">{pick ? <div className="grid gap-1.5 sm:grid-cols-2">{(Object.keys(ACTS) as ActKind[]).map((k) => { const [label, I] = ACTS[k]; return <button key={k} type="button" data-tour={`ai.action.${k}`} onClick={() => add(k)} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-left text-13 font-medium text-ink hover:border-line-strong"><I size={15} className="text-brand" />{label}</button>; })}</div> : <Mini tour="ai.action.add" onClick={() => setPick(true)}>Add action</Mini>}</div>
      {quiet.length > 0 && <div className="mt-3 rounded-lg border border-line bg-surface p-3 text-13" data-tour="ai.quiet"><p className="font-medium text-ink">Quiet with these, a person answers them</p><ul className="mt-1.5 space-y-1">{quiet.map((b) => <li key={b.id} className="flex items-center justify-between gap-2 text-ink-muted"><span>{nameOf(s, b.contactId)}</span><button type="button" onClick={() => dropFrom('botStops', b.id)} className="font-medium text-brand-link hover:underline">Let it answer again</button></li>)}</ul></div>}
      {x && <Drawer open width={440} tour="ai.action.edit" onClose={() => setEdit(null)} title={ACTS[x.kind as ActKind][0]} foot={<><Button variant="secondary" className="mr-auto !text-bad" onClick={() => { dropFrom('agentActs', x.id); setEdit(null); }}><Trash2 size={14} />Delete</Button><Button onClick={() => setEdit(null)}>Done</Button></>}><div className="space-y-5">
        {x.kind !== 'field' && <Field label="When" hint="In your words: asks for a price, isn't happy, wants to cancel, a job over $5,000."><input value={x.when} onChange={(e) => put({ when: e.target.value })} data-tour="ai.action.when" className={INPUT} /></Field>}
        {x.kind === 'automation' ? <Field label="Which workflow"><SelectField label="Which workflow" className="w-full" value={x.what} onChange={(v) => put({ what: v })} options={s.workflows.map((w) => ({ value: w.id, label: w.name }))} /></Field> : x.kind !== 'stop' && <Field label={ACTS[x.kind as ActKind][2]} hint={x.kind === 'field' ? 'It asks for it when the flow says so, and writes down what the customer answers.' : undefined}><input value={x.what} onChange={(e) => put({ what: e.target.value })} list="kl-act-fields" data-tour="ai.action.what" className={INPUT} /></Field>}
        {x.kind === 'field' && <div className="!mt-2 flex flex-wrap gap-1.5">{FIELDS.map((f) => <button key={f} type="button" aria-pressed={x.what === f} onClick={() => put({ what: f })} className={cx('h-8 rounded-full border px-3 text-13', x.what === f ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-muted')}>{f}</button>)}</div>}
        {x.kind === 'stop' && <p className="text-13 leading-5 text-ink-gray">It says that a person takes over, and keeps quiet with that customer until you let it answer again.</p>}</div></Drawer>}
    </div>
  );
}

/* ── the order it goes in ── */
const KIND = { ask: ['It asks', MessageCircleQuestion], say: ['It says', MessageSquareText], offer: ['It offers two free times', CalendarDays] } as const;
export function FlowList({ agent }: { agent: ChatAgent }) {
  const cal = useStore((s) => s.calendars.find((c) => c.id === agent.calendarId)?.name), set = (flow: FlowStep[] | undefined) => useStore.getState().updateChatAgent(agent.id, { flow }), l = agent.flow ?? usualFlow(cal), [words, setWords] = useState(''), move = (i: number, by: number) => { const n = [...l], [x] = n.splice(i, 1); n.splice(i + by, 0, x); set(n); }, add = (kind: FlowStep['kind']) => { const w = words.trim(); if (!w && kind !== 'offer') return; const at = l.findIndex((x) => x.kind === 'offer'), step = { id: newId('fl'), kind, words: kind === 'offer' ? cal ?? '' : w }, n = [...l]; n.splice(kind === 'ask' && at >= 0 ? at : n.length, 0, step); set(n); setWords(''); };
  return (
    <div data-tour="ai.flow">
      <ol className="space-y-1.5">{l.map((x, i) => { const [label, I] = KIND[x.kind]; return <li key={x.id} data-id={x.id} className="flex items-start gap-2.5 rounded-lg border border-line bg-surface px-3 py-2"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-link">{i + 1}</span><span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-13 text-ink-gray"><I size={13} />{label}</span><span className="block text-sm text-ink">{x.kind === 'ask' ? askOf(x) : x.kind === 'offer' ? `On ${x.words || cal || 'the calendar'}` : x.words}</span></span><span className="flex shrink-0 text-ink-gray"><button type="button" aria-label={`Up: ${x.words}`} disabled={!i} onClick={() => move(i, -1)} className="grid h-7 w-7 place-items-center rounded hover:bg-surface-sunken disabled:opacity-30"><ArrowUp size={14} /></button><button type="button" aria-label={`Down: ${x.words}`} disabled={i === l.length - 1} onClick={() => move(i, 1)} className="grid h-7 w-7 place-items-center rounded hover:bg-surface-sunken disabled:opacity-30"><ArrowDown size={14} /></button><button type="button" aria-label={`Take out: ${x.words}`} onClick={() => set(l.filter((y) => y.id !== x.id))} className="grid h-7 w-7 place-items-center rounded hover:bg-surface-sunken"><X size={14} /></button></span></li>; })}</ol>
      <div className="mt-2 flex flex-wrap gap-2"><input value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add('ask'); } }} aria-label="A new step" data-tour="ai.flow.words" placeholder="Like: the address, or: How many rooms?" className="field h-9 min-w-[180px] flex-1" /><Button type="button" size="sm" variant="secondary" disabled={!words.trim()} data-tour="ai.flow.ask" onClick={() => add('ask')}>It asks this</Button><Button type="button" size="sm" variant="secondary" disabled={!words.trim()} onClick={() => add('say')}>It says this</Button>{!l.some((x) => x.kind === 'offer') && <Button type="button" size="sm" variant="secondary" onClick={() => add('offer')}>It offers times</Button>}</div>
      <p className="mt-2 text-13 text-ink-gray">{agent.flow ? <>What stands above the times is asked first. <button type="button" onClick={() => set(undefined)} className="font-medium text-brand-link hover:underline">Back to the usual way</button></> : 'The usual way. Put a question in, and it asks that before it offers a time.'}</p>
    </div>
  );
}

/* ── what it may never do ── */
export const bossOf = (s: Pick<StoreState, 'users' | 'account'>, id?: ID) => (s.users.find((u) => u.id === id)?.name ?? s.account.owner).split(' ')[0];
/** A new one in his words: "talk about other shops" is "Never talk about other shops". */
export const asNever = (w: string) => { const t = w.trim().replace(/[.!]+$/, ''); return isNever(t) ? t.charAt(0).toUpperCase() + t.slice(1) : `Never ${t.replace(/^(it )?(must not|mustn'?t|may not|can'?t|cannot|should not|shouldn'?t|is not allowed to|not) /i, '').replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())}`; };
export const READY = ['Never offer a discount', 'Never talk about other companies', 'Never promise a day', 'Never talk about other customers', 'Never give out a private number'];
export function Boundaries({ agent, onTry }: { agent: ChatAgent; onTry: (words: string) => void }) {
  const s = useStore(), set = (p: Partial<ChatAgent>) => s.updateChatAgent(agent.id, p), [words, setWords] = useState(''), [open, setOpen] = useState(''), l = agent.rules.filter(isNever), add = (w: string) => { const r = asNever(w); if (r.length > 7 && !agent.rules.some((x) => x.toLowerCase() === r.toLowerCase())) set({ rules: [...agent.rules, r] }); setWords(''); };
  return (
    <div data-tour="ai.boundaries">
      <ul className="space-y-1.5">{l.map((r) => { const his = agent.instead?.[r] ?? '', says = insteadOf(r, bossOf(s, agent.handoverTo), agent.instead).text, on = open === r; return <li key={r} className="rounded-lg border border-line bg-surface"><div className="flex items-start gap-2.5 px-3 py-2"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-good" /><button type="button" aria-expanded={on} onClick={() => setOpen(on ? '' : r)} className="min-w-0 flex-1 text-left"><span className="block text-sm text-ink">{r}</span><span className="block truncate text-13 text-ink-gray">Says: "{says}"</span></button><button type="button" aria-label={`Take out: ${r}`} onClick={() => set({ rules: agent.rules.filter((x) => x !== r) })} className="grid h-7 w-7 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={14} /></button></div>
        {on && <div className="space-y-2 border-t border-line px-3 py-2.5"><Field label="What it says instead"><input value={his} onChange={(e) => set({ instead: { ...(agent.instead ?? {}), [r]: e.target.value } })} placeholder={says} className={INPUT} data-tour="ai.boundary.instead" /></Field><button type="button" data-tour="ai.boundary.try" onClick={() => onTry(tryAgainst(r, askPrice(s)))} className="inline-flex items-center gap-1.5 text-13 font-semibold text-brand-link hover:underline"><Check size={13} />Try it: "{tryAgainst(r, askPrice(s))}"</button></div>}</li>; })}</ul>
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (words.trim()) add(words); }}><input value={words} onChange={(e) => setWords(e.target.value)} aria-label="A new boundary" data-tour="ai.boundary.new" placeholder="Never..." className="field h-9" /><Button type="submit" size="sm" variant="secondary" disabled={!words.trim()}><Plus size={14} />Add</Button></form>
      <div className="mt-2 flex flex-wrap gap-1.5">{READY.filter((r) => !agent.rules.includes(r)).slice(0, 4).map((r) => <button key={r} type="button" onClick={() => add(r)} className="h-7 rounded-full border border-line-strong bg-surface px-2.5 text-xs font-medium text-ink-muted hover:bg-surface-sunken">{r}</button>)}</div>
    </div>
  );
}
