import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, LogOut, Search, SkipForward, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID, Run, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { Dots, longDate, running } from '../shared';
import { boxWords, outcome, stateOf, type StateOf } from '../words';

const HEAD = 'h-10 bg-surface-sunken px-3 text-left text-[13px] font-medium text-ink-muted', FAR = 1000 * 864e5;
export const how = (r: Run): { text: string; tone: string } => (running(r) ? { text: r.at > Date.now() ? (r.at > Date.now() + FAR ? 'Waits until it happens' : `${r.waitsForReply ? 'Waits for an answer until' : 'Goes on'} ${spoken(r.at)}`) : 'Running', tone: 'bg-brand-soft text-brand-link' } : r.ended === 'Customer answered' ? { text: 'Stopped, customer answered', tone: 'bg-good-soft text-good' } : !r.ended || r.ended === 'Reached the end' ? { text: 'Finished', tone: 'bg-[#f2f4f7] text-ink-muted' } : { text: r.ended, tone: 'bg-[#f2f4f7] text-ink-muted' });
const TONE: Record<StateOf, string> = { Executed: 'bg-good-soft text-good', Waiting: 'bg-brand-soft text-brand-link', Skipped: 'bg-[#f2f4f7] text-ink-muted', Failed: 'bg-[#fef3f2] text-[#b42318]', Finished: 'bg-[#f2f4f7] text-ink-muted' };
const State = ({ x }: { x: StateOf }) => <span className={cx('inline-block rounded-full px-2 text-xs font-medium leading-6', TONE[x])}>{x}</span>;
function useRuns(w: Workflow) { const runs = useStore((s) => s.runs), contacts = useStore((s) => s.contacts); return useMemo(() => { const by = new Map(contacts.map((c) => [c.id, c])); return runs.filter((r) => r.workflowId === w.id).map((run) => ({ run, name: by.has(run.contactId) ? fullName(by.get(run.contactId)!) : 'Deleted contact' })).sort((a, b) => +new Date(b.run.startedAt) - +new Date(a.run.startedAt)); }, [runs, contacts, w.id]); }
const Find = ({ words, setWords }: { words: string; setWords: (w: string) => void }) => <label className="relative ml-auto w-60"><span className="sr-only">Search customers</span><Search size={15} className="pointer-events-none absolute left-2.5 top-2 text-ink-gray" /><input value={words} onChange={(e) => setWords(e.target.value)} placeholder="Search customers" className="field pl-8" /></label>;
const None = ({ text }: { text: string }) => <p className="py-14 text-center text-sm text-ink-gray">{text}</p>;
type Since = '' | '1' | '7' | '30';
const DATES: { value: Since; label: string }[] = [{ value: '', label: 'Any date' }, { value: '1', label: 'Today' }, { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }], within = (iso: string, d: Since) => !d || +new Date(iso) >= (d === '1' ? new Date().setHours(0, 0, 0, 0) : Date.now() - Number(d) * 864e5);
/** What brought him in. Older ones only know the workflow's own start. */
const reason = (r: Run, w: Workflow) => r.from ?? (r.rush ? 'Test' : w.triggers?.[0]?.name || w.triggers?.[0]?.label || 'Added by hand');

/** Every customer who went through, and where they stand. A press shows each step. */
export function HistoryTab({ workflow, only }: { workflow: Workflow; only?: 'active' }) {
  const all = useRuns(workflow), users = useStore((s) => s.users), [show, setShow] = useState<'all' | 'active' | 'done'>(only ?? 'all'), [words, setWords] = useState(''), [since, setSince] = useState<Since>(''), [most, setMost] = useState(MOST), [open, setOpen] = useState<ID | null>(null), stopRun = useStore((s) => s.stopRun), hurryRun = useStore((s) => s.hurryRun), wordsFor = useStore((s) => s.wordsFor), setFocus = useStore((s) => s.setFocus), navigate = useNavigate();
  const rows = all.filter(({ run, name }) => (show === 'all' || running(run) === (show === 'active')) && within(run.startedAt, since) && name.toLowerCase().includes(words.trim().toLowerCase())), n = { all: all.length, active: all.filter((x) => running(x.run)).length }, tabs = [['all', 'Everybody', n.all], ['active', 'Active', n.active], ['done', 'Finished', n.all - n.active]] as const;
  const now = (r: Run) => { const x = running(r) ? r.left[0] : undefined, last = r.log[r.log.length - 1]; if (x && !(x.kind === 'wait' && !r.waitsAt) && (r.waitsForReply || r.waitsAt || !last || r.at <= Date.now())) return x.name || boxWords(x, { users }).title; return last?.step ?? 'Just started'; };
  const see = (r: Run) => { setFocus('contact', r.contactId); navigate('/contacts'); };
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6" data-tour="automations.history">
      <div className="flex flex-wrap items-center gap-1.5">{tabs.map(([id, label, x]) => <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)} className={cx('h-8 rounded-full border px-3 text-[13px] font-medium', show === id ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line bg-surface text-ink-muted hover:bg-surface-sunken')}>{label} {x}</button>)}<SelectField label="Date enrolled" value={since} options={DATES} onChange={setSince} className="ml-2 w-36" /><Find words={words} setWords={setWords} /></div>
      <div className="mt-3 rounded-lg border border-line bg-surface max-[900px]:overflow-x-auto">
        <table className="w-full table-fixed text-sm max-[900px]:min-w-[860px]"><thead><tr className="border-b border-line"><th className={cx(HEAD, 'rounded-tl-lg pl-4')}>Contact</th><th className={HEAD}>Enrollment reason</th><th className={cx(HEAD, 'w-[180px]')}>Date enrolled</th><th className={HEAD}>Current action</th><th className={cx(HEAD, 'w-[230px]')}>Current status</th><th className={cx(HEAD, 'w-[92px] rounded-tr-lg')}><span className="sr-only">Open</span></th></tr></thead>
          <tbody>{rows.slice(0, most).map(({ run: r, name }) => {
            const h = how(r), on = open === r.id;
            return (
              <Fragment key={r.id}>
                <tr data-id={r.id} onClick={() => setOpen(on ? null : r.id)} className="h-14 cursor-pointer border-b border-line hover:bg-surface-sunken">
                  <td className="pl-4 pr-3"><span className="flex items-center gap-2.5"><Avatar name={name} size="xs" /><span className="truncate font-medium text-ink">{name}</span>{r.rush && <span className="rounded bg-[#f4ebff] px-1.5 text-xs leading-5 text-ai">Test</span>}</span></td>
                  <td className="truncate px-3 text-[13px] text-ink-muted" title={reason(r, workflow)}>{reason(r, workflow)}</td><td className="px-3 text-[13px] text-ink-gray">{longDate(r.startedAt)}</td><td className="truncate px-3 text-[13px] text-ink-muted" title={now(r)}>{now(r)}</td><td className="px-3"><span className={cx('inline-block max-w-full truncate rounded-full px-2 text-xs font-medium leading-6', h.tone)}>{h.text}</span></td>
                  <td className="whitespace-nowrap"><button type="button" aria-label={on ? `Close ${name}` : `Show the steps of ${name}`} aria-expanded={on} className="inline-grid h-8 w-8 place-items-center rounded align-middle text-ink-gray">{on ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>
                    <Dots className="align-middle" label={`More for ${name}`} items={[{ label: 'Move to next step', icon: SkipForward, off: !running(r) || r.at <= Date.now(), run: () => hurryRun(r.id) }, { label: 'Remove from workflow', icon: LogOut, off: !running(r), run: () => stopRun(r.id, 'Removed by hand') }, { label: 'Open the contact', icon: UserRound, run: () => see(r) }]} /></td>
                </tr>
                {on && (
                  <tr className="border-b border-line bg-surface-sunken"><td colSpan={6} className="px-4 py-4">
                    <ol className="ml-1 border-l border-line-strong">{r.log.map((l, i) => <li key={i} className="relative pb-3 pl-5 last:pb-0"><span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-brand" /><span className="flex items-baseline gap-3"><span className="text-[13px] font-medium text-ink">{l.step}</span><span className="text-xs text-ink-gray">{longDate(l.at)}</span></span><span className="block break-words text-[13px] text-ink-muted">{outcome(workflow, r, i, wordsFor)}{l.why ? <span className="text-ink-gray"> · {l.why}</span> : null}</span></li>)}{!r.log.length && <li className="pl-5 text-[13px] text-ink-gray">Just started, nothing done yet.</li>}{r.endedAt && <li className="relative pl-5 pt-3 text-[13px] text-ink-gray"><span className="absolute -left-[5px] top-[18px] h-2.5 w-2.5 rounded-full border-2 border-surface bg-line-strong" />{how(r).text}, {longDate(r.endedAt)}</li>}</ol>
                    <div className="mt-3 flex gap-2"><Button variant="secondary" size="sm" onClick={() => see(r)}>Open the customer</Button>{running(r) && r.at > Date.now() && <Button variant="secondary" size="sm" onClick={() => hurryRun(r.id)}>Move to next step</Button>}{running(r) && <Button variant="secondary" size="sm" onClick={() => stopRun(r.id)}>Stop it for {name.split(' ')[0]}</Button>}</div>
                  </td></tr>
                )}
              </Fragment>
            );
          })}</tbody></table>
        {!rows.length && <None text={!all.length ? 'Nobody went through it yet.' : show === 'active' ? 'Nobody is in it right now.' : 'Nobody fits that.'} />}
        {rows.length > most && <div className="border-t border-line p-2 text-center"><Button variant="ghost" size="sm" onClick={() => setMost(most + MOST)}>Show more</Button></div>}
      </div>
    </div>
  );
}

const MOST = 60;
/** Every single step it did, the newest first. */
export function LogsTab({ workflow }: { workflow: Workflow }) {
  const all = useRuns(workflow), wordsFor = useStore((s) => s.wordsFor), [words, setWords] = useState(''), [step, setStep] = useState(''), [state, setState] = useState<StateOf | ''>(''), [since, setSince] = useState<Since>(''), [most, setMost] = useState(MOST);
  const lines = useMemo(() => all.flatMap(({ run, name }) => [...run.log.map((l, i) => ({ ...l, did: outcome(workflow, run, i, wordsFor), state: stateOf(run, i), id: `${run.id}${i}`, name, test: run.rush })), ...(run.endedAt ? [{ at: run.endedAt, step: run.ended === 'Switched off' ? 'Workflow switched off' : /by hand/.test(run.ended ?? '') ? 'Removed from workflow' : 'End', did: how(run).text, why: undefined, state: 'Finished' as StateOf, id: `${run.id}end`, name, test: run.rush }] : [])]).map((x, i) => ({ x, i })).sort((a, b) => +new Date(b.x.at) - +new Date(a.x.at) || b.i - a.i).map(({ x }) => x), [all, workflow, wordsFor]), kinds = [...new Set(lines.map((l) => l.step))], rows = lines.filter((l) => (!step || l.step === step) && (!state || l.state === state) && within(l.at, since) && l.name.toLowerCase().includes(words.trim().toLowerCase()));
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6" data-tour="automations.logs">
      <div className="flex flex-wrap items-center gap-2"><SelectField label="Which step" value={step} options={[{ value: '', label: 'Every step' }, ...kinds.map((k) => ({ value: k, label: k }))]} onChange={setStep} className="w-56" /><SelectField label="Which status" value={state} options={[{ value: '', label: 'Any status' }, ...(Object.keys(TONE) as StateOf[]).map((k) => ({ value: k, label: k }))]} onChange={setState} className="w-36" /><SelectField label="Executed on" value={since} options={DATES} onChange={setSince} className="w-36" /><Find words={words} setWords={setWords} /></div>
      <div className="mt-3 rounded-lg border border-line bg-surface max-[900px]:overflow-x-auto">
        <table className="w-full table-fixed text-sm max-[900px]:min-w-[860px]"><thead><tr className="border-b border-line"><th className={cx(HEAD, 'w-[190px] rounded-tl-lg pl-4')}>Contact</th><th className={cx(HEAD, 'w-[210px]')}>Action</th><th className={cx(HEAD, 'w-[110px]')}>Status</th><th className={HEAD}>What came out</th><th className={cx(HEAD, 'w-[190px] rounded-tr-lg')}>Executed on</th></tr></thead>
          <tbody>{rows.slice(0, most).map((l) => <tr key={l.id} className="border-b border-line align-top last:border-0"><td className="truncate py-2.5 pl-4 pr-3 text-ink">{l.name}{l.test && <span className="ml-1.5 rounded bg-[#f4ebff] px-1.5 text-xs text-ai">Test</span>}</td><td className="px-3 py-2.5 text-ink">{l.step}</td><td className="px-3 py-2"><State x={l.state} /></td><td className="break-words px-3 py-2.5 text-ink-muted">{l.did}{l.why && <span className="block text-13 text-ink-gray">{l.why}</span>}</td><td className="px-3 py-2.5 text-[13px] text-ink-gray">{longDate(l.at)}</td></tr>)}</tbody></table>
        {!rows.length && <None text={lines.length ? 'Nothing fits that.' : 'It didn\'t do anything yet.'} />}
        {rows.length > most && <div className="border-t border-line p-2 text-center"><Button variant="ghost" size="sm" onClick={() => setMost(most + MOST)}>Show more</Button></div>}
      </div>
    </div>
  );
}
