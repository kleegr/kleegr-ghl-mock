/** The strip of signs at the left of the builder, and the small panels it opens. */
import { useState } from 'react';
import { CalendarRange, CheckCircle2, Copy, ExternalLink, Link2, MessageSquare, MonitorPlay, PieChart, Search, type LucideIcon } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { useGo } from '@/components/shell/useGo';
import { allSteps } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { cx } from '@/utils';
import { KindIcon } from '../kinds';
import { lookAt } from '../play';
import { leftOf } from '../left';
import { AREA, Panel, StatusPill } from '../shared';
import { boxWords, plain } from '../words';

export type Open = 'notes' | 'check' | 'find' | 'all' | null;
export function Rail({ workflow: w, open, ai, off, onOpen, onAi, stats, onNumbers, onWeek, onWatch }: { stats?: boolean; workflow: Workflow; open: Open; ai: boolean; off: boolean; onOpen: (o: Open) => void; onAi: () => void; onNumbers: () => void; onWeek: () => void; onWatch: () => void }) {
  const go = useGo(), s = useStore.getState();
  const link = () => { void navigator.clipboard?.writeText(`${s.account.website}/workflows/${w.id}`).catch(() => {}); s.pushToast({ title: 'Link copied', variant: 'success' }); };
  const items: [string, LucideIcon, () => void, boolean?][] = [
    ['Notes', MessageSquare, () => onOpen(open === 'notes' ? null : 'notes'), open === 'notes'], ['Check it', CheckCircle2, () => onOpen(open === 'check' ? null : 'check'), open === 'check'], ['Stats', PieChart, onNumbers, stats],
    ['Copy this workflow', Copy, () => { const c = s.copyWorkflow(w.id); if (c) { s.pushToast({ title: `${c.name} is ready`, variant: 'success' }); go(`/automations?tab=workflows`, ['workflow', c.id]); } }], ['See it happen', ExternalLink, () => go('/watch')],
    ['Find a step', Search, () => onOpen(open === 'find' ? null : 'find'), open === 'find'], ['Watch it run', MonitorPlay, onWatch], ['See a week go by', CalendarRange, onWeek], ['Copy link', Link2, link],
  ];
  const sign = (on?: boolean) => cx('grid h-9 w-9 place-items-center rounded-lg text-ink-strong hover:bg-line disabled:text-ink-subtle', on && 'bg-brand-soft text-brand');
  return (
    <nav aria-label="Tools" className="flex w-[52px] shrink-0 flex-col items-center gap-3 overflow-y-auto pt-2">
      {items.map(([label, Icon, run, on]) => <button key={label} type="button" aria-label={label} title={label} aria-pressed={!!on} disabled={off && (label === 'See a week go by' || label === 'Watch it run')} data-tour={label === 'See a week go by' ? 'automations.week' : label === 'Watch it run' ? 'automations.watch' : undefined} onClick={run} className={sign(on)}><Icon size={18} strokeWidth={1.8} /></button>)}
      <button type="button" aria-label="Workflow AI" title="Workflow AI" aria-pressed={ai} data-tour="automations.ai" onClick={onAi} className={cx('grid h-9 w-9 place-items-center rounded-lg text-ai hover:bg-[#f4ebff]', ai && 'bg-[#f4ebff]')}><Stars size={19} /></button>
    </nav>
  );
}

export function RailPanel({ workflow: w, open, onClose, onPick }: { workflow: Workflow; open: Exclude<Open, null>; onClose: () => void; onPick: (id: ID, kind?: 'step' | 'trigger') => void }) {
  const users = useStore((s) => s.users), all = useStore((s) => s.workflows), go = useGo(), [q, setQ] = useState(''), steps = allSteps(w.steps);
  const words = (x: (typeof steps)[number]) => { const b = boxWords(x, { users }); return { title: b.title, line: plain(b.line) }; };
  const line = (id: string, icon: React.ReactNode, title: string, under: string, run: () => void) => <button key={id} type="button" onClick={run} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-surface-sunken">{icon}<span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{title}</span><span className="block truncate text-xs text-ink-gray">{under}</span></span></button>;
  if (open === 'notes') return <Panel side="left" width="w-[320px]" title="Notes" onClose={onClose}><div className="p-4"><textarea autoFocus rows={8} className={AREA} value={w.explanation ?? ''} onChange={(e) => useStore.getState().updateWorkflow(w.id, { explanation: e.target.value })} placeholder="What your team should know about this one" aria-label="Notes" /></div></Panel>;
  if (open === 'all') return <Panel side="left" width="w-[320px]" title="Workflows" onClose={onClose}><div className="p-2">{all.map((x) => <button key={x.id} type="button" aria-current={x.id === w.id ? 'true' : undefined} onClick={() => go('/automations?tab=workflows', ['workflow', x.id])} className={cx('flex h-11 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm text-ink hover:bg-surface-sunken', x.id === w.id && 'bg-brand-soft font-medium text-brand-link')}><span className="min-w-0 flex-1 truncate">{x.name}</span><StatusPill on={x.status === 'published'} /></button>)}</div></Panel>;
  if (open === 'find') { const l = steps.filter((x) => { const v = words(x); return `${v.title} ${v.line}`.toLowerCase().includes(q.trim().toLowerCase()); }); return <Panel side="left" width="w-[320px]" title="Find a step" onClose={onClose}><div className="p-3"><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search steps" className="field mb-2" />{l.map((x) => { const v = words(x); return line(x.id, <KindIcon step={x.kind} />, v.title, v.line, () => { lookAt(x.id); onPick(x.id); }); })}{!l.length && <p className="py-8 text-center text-sm text-ink-gray">No step has these words.</p>}</div></Panel>; }
  const left = leftOf(w), bare = left.filter((x) => x.id), wrong = [...left.filter((x) => !x.id).map((x) => `${x.text}.`), ...(w.status !== 'published' ? ["It's a draft, so nothing goes out."] : []), ...(w.lastError ? [w.lastError] : [])];
  return <Panel side="left" width="w-[320px]" title="Check it" onClose={onClose}><div className="space-y-2 p-4 text-sm text-ink">{wrong.map((x) => <p key={x} className="rounded-lg bg-warn-soft px-3 py-2.5 text-warn">{x}</p>)}{bare.map((b) => { const x = steps.find((y) => y.id === b.id); return line(`${b.id}${b.text}`, <KindIcon step={x?.kind} trigger={x ? undefined : w.triggers?.[0]?.kind} />, x ? x.name || words(x).title : 'Trigger', b.text, () => { lookAt(b.id!); onPick(b.id!, b.at); }); })}{!bare.length && !!steps.length && !!w.triggers?.length && <p className="flex items-center gap-2 rounded-lg bg-good-soft px-3 py-2.5 text-good"><CheckCircle2 size={16} />{steps.length === 1 ? 'Its step is' : `All ${steps.length} steps are`} filled in.</p>}</div></Panel>;
}
