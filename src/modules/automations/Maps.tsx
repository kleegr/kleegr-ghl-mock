/** "Workflow Maps": every workflow on one page, in its folder, with what starts it at the left and what it changes at the right. A press on one shows its numbers and where it hangs. */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CalendarDays, FileText, Folder, Inbox, KanbanSquare, Maximize, Minus, Phone, Plus, Receipt, Search, Star, StickyNote, Tag, UserPlus, Workflow as FlowIcon, Wrench, X, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { allSteps } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { ID, Step, Trigger, Workflow } from '@/types';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { useKept } from './kept';
import { longDate, MiniFlow, running, StatusPill } from './shared';
import { triggerKind } from './words';

interface Thing { id: string; name: string; kind: string; icon: LucideIcon }
interface Tie { from: string; to: string; words: string }
const CARD = 232, HIGH = 62, THING = 196, GAP = 14, ROWS = 7;

const startOf = (t: Trigger): Thing => {
  const k = t.kind, own = t.only ? `: ${t.only}` : '', on = (kind: string, icon: LucideIcon, name: string): Thing => ({ id: `s:${kind}:${name.toLowerCase()}`, name, kind, icon });
  return /^appointment|^calendar/.test(k) ? on('Calendar', CalendarDays, 'Appointments') : /^(form|survey)/.test(k) ? on('Form', FileText, t.only || 'Any form') : /^tag/.test(k) ? on('Tag', Tag, t.only || 'Any tag') : /^deal/.test(k) ? on('Pipeline', KanbanSquare, `Opportunities${own}`)
    : /^(call|voicemail)/.test(k) ? on('Phone', Phone, 'Calls') : /^(message|chat)/.test(k) ? on('Conversations', Inbox, 'Messages') : /^(invoice|estimate|document|payment|order|subscription)/.test(k) ? on('Payments', Receipt, 'Invoices and documents') : /^review/.test(k) ? on('Reputation', Star, 'Reviews') : /^(visit|job|request|ticket)/.test(k) ? on('Jobs', Wrench, 'Jobs and tickets')
      : /^(clock|list|birthday)/.test(k) ? on('Date', CalendarDays, triggerKind(t)?.label ?? 'A date') : on('Contact', UserPlus, 'Contacts');
};
const changesOf = (x: Step): Thing | undefined => {
  const on = (kind: string, icon: LucideIcon, name: string): Thing => ({ id: `c:${kind}:${name.toLowerCase()}`, name, kind, icon });
  return (x.kind === 'tag' || x.kind === 'untag') && x.text ? on('Tag', Tag, x.text) : x.kind === 'deal.move' || x.kind === 'deal.add' ? on('Pipeline', KanbanSquare, x.kind === 'deal.move' && x.text ? x.text : 'New opportunity') : x.kind === 'book' || x.kind === 'appointment' ? on('Calendar', CalendarDays, 'Appointments') : x.kind === 'task' ? on('Tasks', FileText, 'Tasks') : x.kind === 'invoice' || x.kind === 'estimate' || x.kind === 'document' ? on('Payments', Receipt, 'Invoices and documents') : x.kind === 'review' ? on('Reputation', Star, 'Review requests') : undefined;
};

export function Maps({ onBack, onOpen }: { onBack: () => void; onOpen: (id: ID) => void }) {
  const workflows = useStore((s) => s.workflows), runs = useStore((s) => s.runs), kept = useKept(), [notes, setNotes] = usePref('automation.map', ''), [q, setQ] = useState(''), [state, setState] = useState(''), [z, setZ] = useState(1), [picked, setPicked] = useState<string | null>(null), [seen, setSeen] = useState<Workflow | null>(null), ground = useRef<HTMLDivElement>(null);
  const map = useMemo(() => {
    const words = q.trim().toLowerCase(), fits = workflows.filter((w) => (!state || w.status === state) && `${w.name} ${w.trigger}`.toLowerCase().includes(words)), at = new Map<string, { x: number; y: number; w: number; h: number }>(), ties: Tie[] = [], left = new Map<string, Thing>(), right = new Map<string, Thing>();
    for (const w of fits) {
      for (const t of w.triggers ?? []) { const a = startOf(t); left.set(a.id, a); if (!ties.some((x) => x.from === a.id && x.to === w.id)) ties.push({ from: a.id, to: w.id, words: t.label }); }
      for (const x of allSteps(w.steps)) { const a = changesOf(x), to = x.kind === 'flow.add' ? fits.find((y) => y.id !== w.id && y.name.toLowerCase() === (x.what ?? '').toLowerCase())?.id : undefined; if (a) right.set(a.id, a); const end = a?.id ?? to; if (end && !ties.some((y) => y.from === w.id && y.to === end)) ties.push({ from: w.id, to: end, words: x.label }); }
    }
    // the folders, one under the other, each as many columns as it needs
    const groups = [...kept.folders.map((f) => [f, fits.filter((w) => kept.of[w.id] === f)] as const), ['Home', fits.filter((w) => !kept.of[w.id])] as const].filter(([, l]) => l.length), frames: { name: string; x: number; y: number; w: number; h: number; n: number }[] = [];
    const wide = Math.max(1, ...groups.map(([, l]) => Math.min(3, Math.ceil(l.length / ROWS)))), x0 = THING + 130; let y = 24;
    for (const [name, l] of groups) { const cols = Math.min(3, Math.max(1, Math.ceil(l.length / ROWS))), rows = Math.ceil(l.length / cols); l.forEach((w, i) => at.set(w.id, { x: x0 + 18 + (i % cols) * (CARD + 28), y: y + 52 + Math.floor(i / cols) * (HIGH + GAP), w: CARD, h: HIGH })); const h = 52 + rows * (HIGH + GAP) + 6; frames.push({ name, x: x0, y, w: 36 + cols * CARD + (cols - 1) * 28, h, n: l.length }); y += h + 28; }
    const high = Math.max(y, 420), put = (m: Map<string, Thing>, x: number) => { const l = [...m.values()], step = Math.max(58, Math.min(110, (high - 40) / Math.max(1, l.length))), top = Math.max(24, (high - step * l.length) / 2); l.forEach((a, i) => at.set(a.id, { x, y: top + i * step, w: THING, h: 46 })); return top + step * l.length; };
    const x1 = x0 + 36 + wide * CARD + (wide - 1) * 28 + 130, low = Math.max(high, put(left, 24), put(right, x1));
    return { fits, at, ties, frames, things: [...left.values(), ...right.values()], w: x1 + THING + 24, h: low + 24 };
  }, [workflows, kept, q, state]);
  const fit = () => { const g = ground.current; if (!g?.clientWidth) return; setZ(Math.max(0.4, Math.min(1, (g.clientWidth - 8) / map.w))); };
  useLayoutEffect(fit, []); // eslint-disable-line react-hooks/exhaustive-deps
  const near = new Set(picked ? map.ties.filter((t) => t.from === picked || t.to === picked).flatMap((t) => [t.from, t.to]) : []), dim = (id: string) => !!picked && id !== picked && !near.has(id), one = workflows.find((w) => w.id === picked), thing = map.things.find((t) => t.id === picked), nameOf = (id: string) => workflows.find((w) => w.id === id)?.name ?? map.things.find((t) => t.id === id)?.name ?? '';
  const press = (id: string) => () => setPicked(picked === id ? null : id), sign = 'grid h-10 w-12 place-items-center text-ink-muted hover:bg-surface-sunken hover:text-ink', mine = (id: ID) => runs.filter((r) => r.workflowId === id), note = notes as string;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface" data-tour="automations.maps">
      <header className="flex min-h-[64px] shrink-0 flex-wrap items-center gap-3 border-b border-line px-5 py-3">
        <button type="button" onClick={onBack} aria-label="Back to the workflows" className="grid h-9 w-9 place-items-center rounded-lg text-ink hover:bg-surface-sunken"><ArrowLeft size={18} /></button>
        <h1 className="mr-auto flex items-center gap-2 text-xl font-medium text-ink">Workflow Maps<span className="rounded-full bg-[#eff4ff] px-2 text-xs font-medium leading-5 text-brand-link">Beta</span></h1>
        <label className="relative w-full max-w-[260px]"><span className="sr-only">Search the map</span><Search size={16} className="pointer-events-none absolute left-3 top-2.5 text-ink-gray" /><input value={q} onChange={(e) => { setQ(e.target.value); setPicked(null); }} placeholder="Search" className="field h-9 !rounded-lg !pl-9" /></label>
        <select aria-label="Filters" value={state} onChange={(e) => { setState(e.target.value); setPicked(null); }} className="field !h-9 !w-auto cursor-pointer !rounded-lg"><option value="">All workflows</option><option value="published">Published</option><option value="draft">Draft</option></select>
        <Button variant="secondary" className="!h-9 rounded-lg" aria-pressed={!!note} onClick={() => setNotes(note ? '' : ' ')}><StickyNote size={15} />Note</Button>
      </header>
      <div className="relative flex min-h-0 flex-1">
        <div ref={ground} className="min-w-0 flex-1 overflow-auto bg-[#f8f9fb]" style={{ backgroundImage: 'linear-gradient(#eef0f4 1px, transparent 1px), linear-gradient(90deg, #eef0f4 1px, transparent 1px)', backgroundSize: `${20 * z}px ${20 * z}px` }} onClick={() => setPicked(null)}>
          <div className="mx-auto" style={{ width: map.w * z, height: map.h * z }}><div className="relative" style={{ width: map.w, height: map.h, transform: `scale(${z})`, transformOrigin: '0 0' }}>
            {map.frames.map((f) => <div key={f.name} className="absolute rounded-xl border border-line-strong bg-surface/70" style={{ left: f.x, top: f.y, width: f.w, height: f.h }}><p className="flex h-11 items-center gap-2 px-4 text-sm font-medium text-ink"><Folder size={16} className="text-ink-gray" />{f.name}<span className="text-13 font-normal text-ink-gray">{f.n}</span></p></div>)}
            <svg className="pointer-events-none absolute inset-0 overflow-visible" width={map.w} height={map.h} aria-hidden>{map.ties.map((t) => { const a = map.at.get(t.from), b = map.at.get(t.to); if (!a || !b) return null; const x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2, on = picked && (t.from === picked || t.to === picked), m = Math.max(36, Math.abs(x2 - x1) / 2); return <path key={`${t.from}>${t.to}`} d={`M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`} fill="none" stroke={on ? '#155eef' : '#c3c9d4'} strokeWidth={on ? 2 : 1.25} opacity={picked && !on ? 0.25 : 1} />; })}</svg>
            {map.fits.map((w) => { const b = map.at.get(w.id)!, l = mine(w.id); return <button key={w.id} type="button" data-id={w.id} data-tour="automations.mapNode" aria-pressed={picked === w.id} onClick={(e) => { e.stopPropagation(); press(w.id)(); }} style={{ left: b.x, top: b.y, width: b.w, height: b.h }} className={cx('absolute flex items-center gap-2.5 rounded-lg border bg-surface px-3 text-left shadow-xs transition-opacity hover:border-brand', picked === w.id ? 'border-brand ring-2 ring-brand/20' : 'border-line', dim(w.id) && 'opacity-35')}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eff4ff] text-brand"><FlowIcon size={17} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium text-ink">{w.name}</span><span className="flex items-center gap-1.5 text-xs text-ink-gray"><i className={cx('h-1.5 w-1.5 rounded-full', w.status === 'published' ? 'bg-[#12b76a]' : 'bg-[#98a2b3]')} />{w.status === 'published' ? 'Published' : 'Draft'}, {l.filter(running).length} active</span></span></button>; })}
            {map.things.map((t) => { const b = map.at.get(t.id)!; return <button key={t.id} type="button" data-id={t.id} aria-pressed={picked === t.id} onClick={(e) => { e.stopPropagation(); press(t.id)(); }} style={{ left: b.x, top: b.y, width: b.w, height: b.h }} className={cx('absolute flex items-center gap-2.5 rounded-full border bg-surface pl-2 pr-3 text-left transition-opacity hover:border-brand', picked === t.id ? 'border-brand ring-2 ring-brand/20' : 'border-line-strong', dim(t.id) && 'opacity-35')}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f2f4f7] text-ink-muted"><t.icon size={15} /></span><span className="min-w-0"><span className="block truncate text-[13px] font-medium leading-4 text-ink">{t.name}</span><span className="block text-[11px] leading-[14px] text-ink-gray">{t.kind}</span></span></button>; })}
            {!!note && <label className="absolute rounded-md bg-[#fef7c3] p-2 shadow-card" style={{ left: 24, top: map.h - 130, width: THING }} onClick={(e) => e.stopPropagation()}><span className="sr-only">Note on the map</span><textarea rows={4} value={note.trimStart()} onChange={(e) => setNotes(e.target.value || ' ')} placeholder="A note for the team" className="w-full resize-none bg-transparent text-13 text-ink outline-none placeholder:text-ink-gray" /></label>}
          </div></div>
          {!map.fits.length && <p className="absolute inset-x-0 top-1/3 text-center text-sm text-ink-gray">{workflows.length ? 'No workflow has these words.' : 'No workflows yet. The first one you make stands here.'}</p>}
        </div>
        <div className="absolute bottom-3 left-3 space-y-2">
          <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-xs"><button type="button" aria-label="Bigger" title="Bigger" className={sign} onClick={() => setZ((v) => Math.min(1.6, v + 0.15))}><Plus size={16} /></button><span className="grid h-9 w-12 place-items-center border-y border-line text-xs font-medium tabular-nums text-ink-muted">{Math.round(z * 100)}%</span><button type="button" aria-label="Smaller" title="Smaller" className={sign} onClick={() => setZ((v) => Math.max(0.4, v - 0.15))}><Minus size={16} /></button></div>
          <button type="button" aria-label="Fit" title="Fit" onClick={fit} className={cx(sign, 'rounded-lg border border-line bg-surface shadow-xs')}><Maximize size={15} /></button>
        </div>
        {(one || thing) && <aside aria-label="Details" data-tour="automations.mapDetails" className="absolute inset-y-0 right-0 z-10 flex w-[320px] max-w-full flex-col border-l border-line bg-surface shadow-pop lg:static lg:shadow-none">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4"><h2 className="min-w-0 flex-1 truncate text-base font-semibold text-ink">{one?.name ?? thing!.name}</h2><button type="button" aria-label="Close" onClick={() => setPicked(null)} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><X size={18} /></button></header>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            {one ? <dl className="divide-y divide-line rounded-lg border border-line">{([['Status', <StatusPill key="s" on={one.status === 'published'} />], ['Last updated', longDate(one.lastUpdatedAt)], ['Total enrolled', String(Math.max(one.enrolled, mine(one.id).length))], ['Active enrolled', String(mine(one.id).filter(running).length)]] as const).map(([k, v]) => <div key={k} className="flex min-h-[42px] items-center justify-between gap-3 px-3"><dt className="text-ink-gray">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd></div>)}</dl> : <p className="text-ink-gray">{thing!.kind}</p>}
            {([['Started by', map.ties.filter((t) => t.to === picked)], [one ? 'It changes' : 'Starts', map.ties.filter((t) => t.from === picked)]] as const).map(([head, l]) => l.length > 0 && <section key={head}><h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-strong">{head}</h3><ul className="divide-y divide-line rounded-lg border border-line">{l.map((t) => { const id = t.to === picked ? t.from : t.to; return <li key={id}><button type="button" onClick={() => setPicked(id)} className="block w-full px-3 py-2 text-left hover:bg-surface-sunken"><span className="block truncate font-medium text-ink">{nameOf(id)}</span><span className="block truncate text-13 text-ink-gray">{t.words}</span></button></li>; })}</ul></section>)}
          </div>
          {one && <footer className="flex shrink-0 gap-2 border-t border-line p-3"><Button variant="secondary" className="flex-1" onClick={() => setSeen(one)}>Preview workflow</Button><Button className="flex-1" onClick={() => onOpen(one.id)}>Open in builder</Button></footer>}
        </aside>}
      </div>
      {seen && <Modal open onClose={() => setSeen(null)} title={seen.name} footer={<><Button variant="secondary" onClick={() => setSeen(null)}>Close</Button><Button onClick={() => onOpen(seen.id)}>Open in builder</Button></>}><MiniFlow workflow={seen} most={9} size={30} /><ol className="mt-4 space-y-1.5 text-sm">{(seen.triggers ?? []).map((t) => <li key={t.id} className="font-medium text-ink">{t.label}</li>)}{allSteps(seen.steps).map((x) => <li key={x.id} className="text-ink-strong">{x.name || x.label}</li>)}</ol></Modal>}
    </div>
  );
}
