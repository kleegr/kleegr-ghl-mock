import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID, Run, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { longDate, running } from '../shared';
import { outcome } from '../words';

const HEAD = 'h-10 bg-surface-sunken px-3 text-left text-[13px] font-medium text-ink-muted';
export const how = (r: Run): { text: string; tone: string } => (running(r) ? { text: r.at > Date.now() ? `${r.waitsForReply ? 'Waits for an answer until' : 'Goes on'} ${spoken(r.at)}` : 'Running', tone: 'bg-brand-soft text-brand-link' } : r.ended === 'Customer answered' ? { text: 'Stopped, customer answered', tone: 'bg-good-soft text-good' } : !r.ended || r.ended === 'Reached the end' ? { text: 'Finished', tone: 'bg-[#f2f4f7] text-ink-muted' } : { text: r.ended, tone: 'bg-[#f2f4f7] text-ink-muted' });
function useRuns(w: Workflow) { const runs = useStore((s) => s.runs), contacts = useStore((s) => s.contacts); return useMemo(() => { const by = new Map(contacts.map((c) => [c.id, c])); return runs.filter((r) => r.workflowId === w.id).map((run) => ({ run, name: by.has(run.contactId) ? fullName(by.get(run.contactId)!) : 'Deleted contact' })).sort((a, b) => +new Date(b.run.startedAt) - +new Date(a.run.startedAt)); }, [runs, contacts, w.id]); }
const Find = ({ words, setWords }: { words: string; setWords: (w: string) => void }) => <label className="relative ml-auto w-60"><span className="sr-only">Search customers</span><Search size={15} className="pointer-events-none absolute left-2.5 top-2 text-ink-gray" /><input value={words} onChange={(e) => setWords(e.target.value)} placeholder="Search customers" className="field pl-8" /></label>;
const None = ({ text }: { text: string }) => <p className="py-14 text-center text-sm text-ink-gray">{text}</p>;

/** Every customer who went through, and where they stand. A press shows each step. */
export function HistoryTab({ workflow, only }: { workflow: Workflow; only?: 'active' }) {
  const all = useRuns(workflow), [show, setShow] = useState<'all' | 'active' | 'done'>(only ?? 'all'), [words, setWords] = useState(''), [open, setOpen] = useState<ID | null>(null), stopRun = useStore((s) => s.stopRun), wordsFor = useStore((s) => s.wordsFor), setFocus = useStore((s) => s.setFocus), navigate = useNavigate();
  const rows = all.filter(({ run, name }) => (show === 'all' || running(run) === (show === 'active')) && name.toLowerCase().includes(words.trim().toLowerCase())), n = { all: all.length, active: all.filter((x) => running(x.run)).length }, tabs = [['all', 'Everybody', n.all], ['active', 'Active', n.active], ['done', 'Finished', n.all - n.active]] as const;
  return (
    <div className="mx-auto max-w-[1000px] px-4 py-6" data-tour="automations.history">
      <div className="flex flex-wrap items-center gap-1.5">{tabs.map(([id, label, x]) => <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)} className={cx('h-8 rounded-full border px-3 text-[13px] font-medium', show === id ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line bg-surface text-ink-muted hover:bg-surface-sunken')}>{label} {x}</button>)}<Find words={words} setWords={setWords} /></div>
      <div className="mt-3 overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full table-fixed text-sm"><thead><tr className="border-b border-line"><th className={cx(HEAD, 'pl-4')}>Customer</th><th className={cx(HEAD, 'w-[190px]')}>Started</th><th className={cx(HEAD, 'w-[300px]')}>Where it stands</th><th className={cx(HEAD, 'w-12')}><span className="sr-only">Open</span></th></tr></thead>
          <tbody>{rows.map(({ run: r, name }) => {
            const h = how(r), on = open === r.id;
            return (
              <Fragment key={r.id}>
                <tr data-id={r.id} onClick={() => setOpen(on ? null : r.id)} className="h-14 cursor-pointer border-b border-line hover:bg-surface-sunken">
                  <td className="pl-4 pr-3"><span className="flex items-center gap-2.5"><Avatar name={name} size="xs" /><span className="truncate font-medium text-ink">{name}</span>{r.rush && <span className="rounded bg-[#f4ebff] px-1.5 text-xs leading-5 text-ai">Test</span>}</span></td>
                  <td className="px-3 text-[13px] text-ink-gray">{longDate(r.startedAt)}</td><td className="px-3"><span className={cx('inline-block max-w-full truncate rounded-full px-2 text-xs font-medium leading-6', h.tone)}>{h.text}</span></td>
                  <td><button type="button" aria-label={on ? `Close ${name}` : `Show the steps of ${name}`} aria-expanded={on} className="grid h-8 w-8 place-items-center rounded text-ink-gray">{on ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button></td>
                </tr>
                {on && (
                  <tr className="border-b border-line bg-surface-sunken"><td colSpan={4} className="px-4 py-4">
                    <ol className="ml-1 border-l border-line-strong">{r.log.map((l, i) => <li key={i} className="relative pb-3 pl-5 last:pb-0"><span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-brand" /><span className="flex items-baseline gap-3"><span className="text-[13px] font-medium text-ink">{l.step}</span><span className="text-xs text-ink-gray">{longDate(l.at)}</span></span><span className="block break-words text-[13px] text-ink-muted">{outcome(workflow, r, i, wordsFor)}</span></li>)}{!r.log.length && <li className="pl-5 text-[13px] text-ink-gray">Just started, nothing done yet.</li>}</ol>
                    <div className="mt-3 flex gap-2"><Button variant="secondary" size="sm" onClick={() => { setFocus('contact', r.contactId); navigate('/contacts'); }}>Open the customer</Button>{running(r) && <Button variant="secondary" size="sm" onClick={() => stopRun(r.id)}>Stop it for {name.split(' ')[0]}</Button>}</div>
                  </td></tr>
                )}
              </Fragment>
            );
          })}</tbody></table>
        {!rows.length && <None text={!all.length ? 'Nobody went through it yet.' : show === 'active' ? 'Nobody is in it right now.' : 'Nobody fits that.'} />}
      </div>
    </div>
  );
}

const MOST = 60;
/** Every single step it did, the newest first. */
export function LogsTab({ workflow }: { workflow: Workflow }) {
  const all = useRuns(workflow), wordsFor = useStore((s) => s.wordsFor), [words, setWords] = useState(''), [step, setStep] = useState(''), [most, setMost] = useState(MOST);
  const lines = useMemo(() => all.flatMap(({ run, name }) => run.log.map((l, i) => ({ ...l, did: outcome(workflow, run, i, wordsFor), id: `${run.id}${i}`, name, test: run.rush }))).sort((a, b) => +new Date(b.at) - +new Date(a.at)), [all, workflow, wordsFor]), kinds = [...new Set(lines.map((l) => l.step))], rows = lines.filter((l) => (!step || l.step === step) && l.name.toLowerCase().includes(words.trim().toLowerCase()));
  return (
    <div className="mx-auto max-w-[1000px] px-4 py-6" data-tour="automations.logs">
      <div className="flex flex-wrap items-center gap-2"><SelectField label="Which step" value={step} options={[{ value: '', label: 'Every step' }, ...kinds.map((k) => ({ value: k, label: k }))]} onChange={setStep} className="w-56" /><Find words={words} setWords={setWords} /></div>
      <div className="mt-3 overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full table-fixed text-sm"><thead><tr className="border-b border-line"><th className={cx(HEAD, 'w-[190px] pl-4')}>When</th><th className={cx(HEAD, 'w-[190px]')}>Customer</th><th className={cx(HEAD, 'w-[190px]')}>Step</th><th className={HEAD}>What came out</th></tr></thead>
          <tbody>{rows.slice(0, most).map((l) => <tr key={l.id} className="border-b border-line align-top last:border-0"><td className="py-2.5 pl-4 pr-3 text-[13px] text-ink-gray">{longDate(l.at)}</td><td className="truncate px-3 py-2.5 text-ink">{l.name}{l.test && <span className="ml-1.5 rounded bg-[#f4ebff] px-1.5 text-xs text-ai">Test</span>}</td><td className="px-3 py-2.5 text-ink">{l.step}</td><td className="break-words px-3 py-2.5 text-ink-muted">{l.did}</td></tr>)}</tbody></table>
        {!rows.length && <None text={lines.length ? 'Nothing fits that.' : 'It didn\'t do anything yet.'} />}
        {rows.length > most && <div className="border-t border-line p-2 text-center"><Button variant="ghost" size="sm" onClick={() => setMost(most + MOST)}>Show more</Button></div>}
      </div>
    </div>
  );
}
