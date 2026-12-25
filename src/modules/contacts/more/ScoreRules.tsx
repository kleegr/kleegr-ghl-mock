/** "Engagement score": what gives points and what takes them. A press on a rule changes it, the switch on top turns the whole thing off. */
import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { ScoreEvent, ScoreRule } from '@/data/more/people';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { useGo } from '@/components/shell/useGo';
import { cx, fullName } from '@/utils';
import { Box, Drawer, Field, Find, INPUT, say, Switch, Table } from '../../office/kit';
import { Points } from './OnCard';
import { EVENTS, ruleWords, scores, signed } from './score';
import { setColumns, columnsOf, SORTING } from './columns';

export function ScoreRules() {
  const s = useStore(), go = useGo(), [on, setOn] = usePref('score.on', true), [q, setQ] = useState(''), [open, setOpen] = useState<Partial<ScoreRule> & { less?: boolean; by?: string } | null>(null), map = scores(s), top = [...s.contacts].sort((a, b) => (map.get(b.id)?.total ?? 0) - (map.get(a.id)?.total ?? 0)), rows = s.scoreRules.filter((r) => ruleWords(r).toLowerCase().includes(q.trim().toLowerCase()));
  const keep = () => { const n = Math.abs(Number(open?.by)); if (!open?.when || !n) return; const x = { when: open.when, points: open.less ? -n : n, on: open.on ?? true, what: open.when === 'quiet' ? String(Number(open.what) || 30) : open.when === 'tag' ? open.what?.trim() || 'vip' : undefined }; if (open.id) s.changeIn('scoreRules', open.id, x); else s.addTo('scoreRules', x); setOpen(null); say(open.id ? 'Saved, everybody is counted again' : 'One more rule, everybody is counted again'); };
  const show = () => { const l = columnsOf(s); if (!l.includes('score')) setColumns(['score', ...l]); s.setPref(SORTING, 'score'); go('/contacts?tab=contacts'); };
  return (
    <div data-tour="contacts.scoreRules" className="h-full overflow-y-auto bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3"><div className="mr-auto"><h1 className="text-lg font-semibold text-ink">Engagement score</h1><p className="text-13 text-ink-gray">What a customer does in 90 days gives points or takes them. The highest are the ones to call first.</p></div><label className="flex items-center gap-2 text-sm text-ink-strong">{on ? 'On' : 'Off'}<Switch label="Engagement score" on={on} onChange={setOn} /></label><Find value={q} onChange={setQ} /><Button onClick={() => setOpen({ when: 'opened', by: '5' })}><Plus size={16} />Add new rule</Button></div>
      <div className={cx('grid items-start gap-5 lg:grid-cols-[1fr_300px]', !on && 'opacity-60')}>
        <Table rows={rows} onRow={(r) => setOpen({ ...r, by: String(Math.abs(r.points)), less: r.points < 0 })} empty="No rule yet." cols={[{ head: 'Action', wide: true, cell: (r) => <span className="font-medium text-ink">{ruleWords(r)}</span> }, { head: 'Calculation', cell: (r) => <b className={cx('font-semibold', r.points < 0 ? 'text-bad' : 'text-good')}>{r.points < 0 ? 'Subtract' : 'Add'} {Math.abs(r.points)}</b> }, { head: 'On', cell: (r) => <span onClick={(e) => e.stopPropagation()}><Switch label={ruleWords(r)} on={r.on} onChange={(v) => s.changeIn('scoreRules', r.id, { on: v })} /></span> }]}
          menu={(r) => [{ label: 'Edit', run: () => setOpen({ ...r, by: String(Math.abs(r.points)), less: r.points < 0 }) }, { label: 'Copy', run: () => { const { id: _, ...x } = r; void _; s.addTo('scoreRules', x); } }, { label: 'Delete', bad: true, run: () => { s.dropFrom('scoreRules', r.id); say('The rule is gone'); } }]} />
        <Box title="The highest now" right={<button type="button" onClick={show} className="text-13 font-medium text-brand-link">Show the list</button>}>{top.slice(0, 6).map((c) => <button key={c.id} data-id={c.id} type="button" onClick={() => go('/contacts', ['contact', c.id])} className="flex w-full items-center gap-2.5 border-b border-line px-4 py-2.5 text-left text-sm last:border-0 hover:bg-surface-sunken"><Avatar name={fullName(c)} size="xs" /><span className="min-w-0 flex-1 truncate text-ink">{fullName(c)}</span><Points contact={c} /></button>)}</Box>
      </div>
      {open && <Drawer open width={440} onClose={() => setOpen(null)} title={open.id ? 'Edit rule' : 'Add new rule'} foot={<><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={!Number(open.by)} onClick={keep}>Save</Button></>}><div className="space-y-4">
        <Field label="What happened"><select aria-label="What happened" value={open.when} onChange={(e) => setOpen({ ...open, when: e.target.value as ScoreEvent, what: undefined })} className={INPUT}>{Object.entries(EVENTS).map(([k, [w]]) => <option key={k} value={k}>{w}</option>)}</select></Field>
        {open.when === 'quiet' && <Field label="In how many days"><input inputMode="numeric" value={open.what ?? '30'} onChange={(e) => setOpen({ ...open, what: e.target.value.replace(/\D/g, '') })} className={INPUT} /></Field>}
        {open.when === 'tag' && <Field label="Which tag"><input list="score-tags" value={open.what ?? ''} onChange={(e) => setOpen({ ...open, what: e.target.value })} className={INPUT} /><datalist id="score-tags">{[...new Set(s.contacts.flatMap((c) => c.tags))].map((t) => <option key={t} value={t} />)}</datalist></Field>}
        <div className="flex gap-2">{([[false, 'Add'], [true, 'Subtract']] as const).map(([v, w]) => <button key={w} type="button" aria-pressed={!!open.less === v} onClick={() => setOpen({ ...open, less: v })} className={cx('h-10 flex-1 rounded-md border text-sm font-medium', !!open.less === v ? 'border-brand bg-brand-soft/50 text-brand-link' : 'border-line-strong text-ink-strong')}>{w}</button>)}</div>
        <Field label="How many points"><input inputMode="numeric" value={open.by ?? ''} onChange={(e) => setOpen({ ...open, by: e.target.value.replace(/\D/g, '').slice(0, 3) })} onKeyDown={(e) => e.key === 'Enter' && keep()} className={INPUT} /></Field>
        <p className="text-sm text-ink-gray">{open.when && Number(open.by) ? `${signed(open.less ? -Number(open.by) : Number(open.by))} each time.` : ''}</p></div></Drawer>}
    </div>
  );
}
