import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, CalendarPlus, Check, Clock, FileSignature, FormInput, GitBranch, ListChecks, Mail, MessageCircle, MessagesSquare, Minus, MoveRight, Pause, PhoneMissed, Play as PlayIcon, Receipt, RotateCcw, Send, SkipForward, Star, StickyNote, Table2, Tag, Target, Ticket, UserCheck, Workflow as Flow, Zap, type LucideIcon } from 'lucide-react';
import type { ID, Step, StepKind, TriggerKind, Workflow } from '@/types';
import { useStore } from '@/store/useStore';
import { allSteps, spell, STEP_LABEL } from '@/data/rules';
import { anyOf } from '@/store/automations';
import { nowIndustry, openIndustry } from '@/store/industry';
import { useFocus } from '@/utils/useFocus';
import { usePagePath, useShell } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { nowWords, runsOf, startOf, things, TILE, tilesFor, useWatch, watch, watchable, type Thing, type Tile } from './director';
import { useLive } from '@/people/live';
import { HisPhone } from './HisPhone';
import { TileCard } from './tiles';
import './watch.css';
import { useTall } from '@/tall/state';
import { useShow } from '@/show/player';

export const STEP_ICON: Record<StepKind, [LucideIcon, string, string]> = {
  sms: [MessageCircle, '#ebfbf1', '#067647'], whatsapp: [MessageCircle, '#ebfbf1', '#067647'], email: [Mail, '#ebfbf1', '#067647'], notify: [Bell, '#fff6ed', '#c4320a'], review: [Star, '#fffaeb', '#b54708'], wait: [Clock, '#f5f2ff', '#5925dc'], 'wait.reply': [Clock, '#f5f2ff', '#5925dc'], if: [GitBranch, '#eff4ff', '#155eef'],
  tag: [Tag, '#eff4ff', '#155eef'], untag: [Tag, '#eff4ff', '#155eef'], note: [StickyNote, '#fffaeb', '#b54708'], task: [ListChecks, '#eff4ff', '#155eef'], assign: [UserCheck, '#eff4ff', '#155eef'], 'deal.add': [Target, '#ecfdff', '#0e7090'], 'deal.move': [MoveRight, '#ecfdff', '#0e7090'], book: [CalendarPlus, '#fdf2fa', '#c11574'], appointment: [CalendarPlus, '#fdf2fa', '#c11574'],
  invoice: [Receipt, '#ecfdf3', '#067647'], estimate: [Receipt, '#ecfdf3', '#067647'], document: [FileSignature, '#ecfdf3', '#067647'], ai: [Zap, '#f4ebff', '#7e22ce'], ticket: [Ticket, '#fff6ed', '#c4320a'], stop: [Check, '#f2f4f7', '#475467'], crowd: [MessagesSquare, '#ebfbf1', '#067647'], list: [Table2, '#eff4ff', '#155eef'], draft: [Send, '#ebfbf1', '#067647'],
};
export const TRIGGER_ICON: Partial<Record<TriggerKind, LucideIcon>> = { 'message.in': MessageCircle, 'form.submitted': FormInput, 'call.missed': PhoneMissed, 'invoice.paid': Receipt, 'estimate.accepted': Receipt, 'document.signed': FileSignature };
const stepName = (s: Step) => (s.kind === 'wait' ? `Wait ${spell(s.minutes ?? 1440)}` : s.kind === 'wait.reply' ? `Wait for an answer` : s.kind === 'list' ? `Update ${s.list}` : s.kind === 'draft' ? 'Write, you send it' : s.kind === 'if' ? s.label : STEP_LABEL[s.kind]);

export function Watch() {
  const w = useWatch(), [params] = useSearchParams(), asked = params.get('run');
  const workflows = useStore((s) => s.workflows), runs = useStore((s) => s.runs), crowds = useStore((s) => s.crowds), messages = useStore((s) => s.messages), papers = useStore((s) => s.papers), toasts = useStore((s) => s.toasts.length), revision = useStore((s) => s.demoRevision), business = useStore((s) => s.account.name);
  const wf = workflows.find((x) => x.id === w.workflowId), choices = useMemo(() => { const l = watchable({ workflows }), own = workflows.find((x) => x.id === w.workflowId); return !own || l.includes(own) ? l : [own, ...l].slice(0, 5); }, [workflows, w.workflowId]);
  const done = useMemo(() => things({ ...useStore.getState(), runs, workflows, crowds, messages, papers }, w), [runs, workflows, crowds, messages, papers, w.contactId, w.since, w.fresh, w.who, w.paidId]); // eslint-disable-line react-hooks/exhaustive-deps
  const mine = runsOf({ runs }, w), run = mine.find((r) => r.workflowId === wf?.id), next = run && !run.endedAt ? run.left[0] : undefined, tiles = tilesFor(wf, done, w.fresh || (w.phase === 'ready' && !w.contactId && wf?.triggers?.[0]?.kind !== 'invoice.paid'), workflows);
  usePagePath('Automations');
  const trade = params.get('trade'); useEffect(() => { if (trade && nowIndustry()?.key !== trade) openIndustry(trade); }, [trade]); // /watch?trade=staffing opens it for a staffing agency
  useEffect(() => { if (!workflows.some((x) => x.id === useWatch.getState().workflowId)) watch.pick(asked ?? undefined); }, [business, revision]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (asked && useWatch.getState().phase === 'ready') watch.pick(asked); }, [asked]);
  useEffect(() => { useLive.setState({ stage: true }); return () => { useLive.setState({ stage: false, phone: null }); watch.leave(); }; }, []);
  useFocus('workflow', (id) => { watch.pick(id); });
  useLayoutEffect(() => { if (toasts) useStore.setState({ toasts: [] }); }, [toasts]); // what a toast would say stands on the screens here

  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState({ w: 1360, h: 820 });
  useLayoutEffect(() => { const el = box.current?.parentElement; if (!el || typeof ResizeObserver === 'undefined') return; const see = () => setSize({ w: el.clientWidth || 1360, h: el.clientHeight || 820 }), o = new ResizeObserver(see); o.observe(el); see(); return () => o.disconnect(); }, []);
  const tall = size.h > size.w * 0.95, zoom = useTall.getState().design === 4 ? WALL : Math.max(0.62, Math.min(1.3, tall ? size.w / 1000 : Math.min(size.w / 1330, size.h / 760)));
  useSpark(box, next, wf, w.phase === 'running' && !w.stopped, w.slow, zoom);

  const wall = useTall((s) => s.design === 4);
  if (!wf) return <div ref={box} />;
  if (wall) return <Wall box={box} size={size} wf={wf} next={next} tiles={tiles} done={done} />;
  return (
    <div ref={box} className={cx('relative flex flex-col overflow-hidden bg-surface-sunken', tall && 'watch-tall')} style={{ zoom, width: size.w / zoom, height: size.h / zoom }} data-tour="watch.page">
      <Head wf={wf} done={done} choices={choices} tall={tall} />
      <div className={cx('grid min-h-0 flex-1 gap-4 px-5 pb-5', tall ? 'grid-cols-[306px_1fr]' : 'grid-cols-[306px_232px_1fr]')}>
        <div className={cx('grid min-h-0 gap-4', tall ? 'grid-rows-[minmax(0,1.22fr)_minmax(0,1fr)]' : 'contents')}>
          <div className="flex min-h-0 items-start justify-center"><HisPhone /></div>
          <Steps wf={wf} next={next} />
        </div>
        <div className={cx('grid min-h-0 grid-flow-dense auto-rows-fr gap-3.5', tall || tiles.length < 5 ? 'grid-cols-2' : 'grid-cols-3')}>
          {tiles.map((t) => <TileCard key={t} tile={t} high={tiles.length % (tall || tiles.length < 5 ? 2 : 3) !== 0 && t === (tiles.includes('talk') ? 'talk' : tiles[0])} mine={done.filter((x) => x.tile === t)} next={(!!next && TILE[next.kind] === t) || (w.phase === 'pick' && t === (wf.show?.price ? 'papers' : 'crowd'))} />)}
        </div>
      </div>
      <TimeGoesBy />
    </div>
  );
}

function Head({ wf, done, choices, tall }: { wf: Workflow; done: Thing[]; choices: Workflow[]; tall: boolean }) {
  const w = useWatch(), n = done.length, over = w.took > 0, name = w.who.split(' ')[0], secs = Math.max(1, Math.round(w.took / 1000)), moved = useStore((s) => s.clock) > 3e6;
  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3 px-5 pb-4 pt-4">
      <div className="min-w-0 flex-1 basis-[420px]" aria-live="polite">
        <h1 className={cx('font-semibold text-ink', tall ? 'min-h-[76px] text-[31px] leading-[38px]' : 'truncate text-[28px] leading-9')} data-tour="watch.title">{w.since ? <>{startOf(wf) || wf.show?.now ? `${name} ${nowWords(wf)}.` : `${wf.name.replace(/[.?!]$/, '')}, for ${name}.`} <span className={cx('text-brand', tall && 'block')}><b key={n} className="watch-count font-semibold tabular-nums">{n}</b> {n === 1 ? 'thing' : 'things'} happened.</span></> : <>{wf.show ? wf.show.label ?? wf.name : startOf(wf)?.label ?? wf.name}. <span className={cx(tall && 'block')}>Watch what happens.</span></>}</h1>
        <p className="mt-0.5 text-[15px] text-ink-muted">{w.phase === 'pick' ? (wf.show?.price ? 'Nobody touched it. Now only you know the price: press it.' : 'Nobody touched it. The answers come in: press Take on the one you want.') : over ? w.pressed ? 'You pressed once. Everything else went by itself.' : `Nobody touched it. ${w.burst} of them in ${secs} second${secs === 1 ? '' : 's'}.${moved ? ` Now it's ${new Date().toLocaleDateString('en-US', { weekday: 'long' })}, ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.` : ''}` : w.since ? 'By itself, all at the same time.' : wf.triggers?.[0]?.label}</p>
      </div>
      <div className="flex items-center gap-2">
        {w.since > 0 && w.phase === 'waits' && w.next && <button type="button" data-tour="watch.next" onClick={() => watch.onward()} className="flex h-11 items-center gap-2 rounded-lg bg-brand px-4 text-[15px] font-semibold text-white hover:bg-brand-link"><SkipForward size={18} />{day(w.next)}</button>}
        {w.since > 0 ? <button type="button" data-tour="watch.again" onClick={() => void watch.again()} className="flex h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink-strong hover:bg-surface-sunken"><RotateCcw size={17} />Again</button>
          : <button type="button" data-tour="watch.start" disabled={w.phase === 'acting'} onClick={() => void watch.start({ workflowId: wf.id, who: w.who, words: w.words })} className="flex h-11 items-center gap-2 rounded-lg bg-brand px-5 text-[15px] font-semibold text-white hover:bg-brand-link disabled:bg-brand-off"><PlayIcon size={17} className="fill-white" />Start</button>}
        <button type="button" data-tour="watch.stop" aria-label={w.stopped ? 'Go on' : 'Stop here'} title={w.stopped ? 'Go on' : 'Stop here'} disabled={!['running', 'time', 'acting'].includes(w.phase)} onClick={() => watch.stop(!w.stopped)} className="grid h-11 w-11 place-items-center rounded-lg border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle">{w.stopped ? <PlayIcon size={18} /> : <Pause size={18} />}</button>
        <button type="button" data-tour="watch.slow" aria-pressed={w.slow} onClick={() => watch.slow(!w.slow)} className={cx('h-11 rounded-lg border px-4 text-[15px] font-semibold', w.slow ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}>Slower</button>
      </div>
      <div role="tablist" aria-label="What starts it" className="no-bar -mb-1 flex w-full gap-1.5 overflow-x-auto" data-tour="watch.starts">{choices.map((c) => <button key={c.id} type="button" role="tab" aria-selected={c.id === wf.id} onClick={() => watch.pick(c.id)} className={cx('h-9 shrink-0 rounded-full border px-4 text-sm font-medium', c.id === wf.id ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-transparent text-ink-muted hover:bg-surface')}>{c.show ? c.show.label ?? c.name : startOf(c)?.label ?? c.name}</button>)}</div>
    </header>
  );
}
const day = (t: number) => { const d = Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5), clock = new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); return `On to ${d === 0 ? clock : d === 1 ? 'tomorrow' : new Date(t).toLocaleDateString('en-US', { weekday: 'long' })}`; };

/** The automation itself, as in the builder: its boxes light up while it runs. Others that join in later stand below it. */
/** The steps he goes through. Where it can go two ways, the one it takes: the one it took, or the one his words lead to. */
const way = (l: Step[], log: Map<ID, { did: string }>, words: string): Step[] => l.flatMap((s) => (s.kind === 'if' && s.yes?.length && s.no?.length ? [s, ...way((log.has(s.id) ? log.get(s.id)!.did === 'Yes' : s.test?.of === 'says' && anyOf(s.test.value ?? '', words)) ? s.yes : s.no, log, words)] : [s]));
function Steps({ wf, next }: { wf: Workflow; next?: Step }) {
  const w = useWatch(), go = useGo(), runs = useStore((s) => s.runs), all = useStore((s) => s.workflows), mine = runsOf({ runs }, w), run = mine.find((r) => r.workflowId === wf.id), log = new Map((run?.log ?? []).filter((l) => l.id).map((l) => [l.id!, l])), steps = way(wf.steps ?? [], log, w.words).filter((s) => s.kind !== 'stop'), holds = run && !run.endedAt && run.at > Date.now() + 1500 && /^wait/.test(steps.find((x) => x.id === run.log[run.log.length - 1]?.id)?.kind ?? '') ? run.log[run.log.length - 1].id : undefined, T = TRIGGER_ICON[wf.triggers?.[0]?.kind ?? 'contact.created'] ?? Flow, joined = mine.filter((r) => r.workflowId !== wf.id);
  /** done, waiting now, or not needed: he answered, so "if he didn't answer" stays out. */
  const at = (s: Step): 'done' | 'here' | 'out' | '' => (holds === s.id || next?.id === s.id ? 'here' : log.has(s.id) ? (s.kind === 'if' && log.get(s.id)!.did === 'No' && !s.no?.length ? 'out' : 'done') : run?.endedAt ? 'out' : '');
  return (
    <section aria-label={wf.name} data-tour="watch.steps" className="relative flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-[#f8f9fb] p-3" style={{ backgroundImage: 'linear-gradient(#eef0f3 1px, transparent 1px), linear-gradient(90deg, #eef0f3 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      <button type="button" onClick={() => go(`/automations/workflow/${wf.id}`)} title="Open the automation" className={cx('relative z-[1] flex shrink-0 items-center gap-2.5 rounded-lg border bg-surface p-2 text-left shadow-card', w.since ? 'watch-lit border-brand' : 'border-line')} data-step="start"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand"><T size={18} /></span><span className="min-w-0"><span className="block text-xs font-medium text-brand-link">Starts when</span><span className="line-clamp-2 text-13 font-semibold leading-4 text-ink">{wf.triggers?.[0]?.label}</span></span></button>
      <ol className="flex min-h-0 flex-1 flex-col">{steps.map((s) => { const [Icon, bg, color] = STEP_ICON[s.kind], now = at(s), ok = now === 'done', here = now === 'here'; return (
        <li key={s.id} className="flex min-h-0 max-h-[70px] flex-1 flex-col"><span aria-hidden className={cx('mx-auto min-h-[4px] w-0.5 flex-1', ok || here ? 'bg-brand' : 'bg-line-strong')} />
          <div data-step={s.id} className={cx('relative z-[1] flex shrink-0 items-center gap-2.5 rounded-lg border bg-surface px-2 shadow-card transition-colors', steps.length > 8 ? 'py-1' : 'py-1.5', here ? 'watch-lit border-brand' : ok ? 'border-brand-line' : 'border-line')}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-md" style={{ background: bg, color }}><Icon size={15} /></span><span className={cx('min-w-0 flex-1 truncate text-13', ok || here ? 'font-semibold text-ink' : now === 'out' ? 'text-ink-subtle' : 'text-ink-muted')}>{stepName(s)}</span>{ok ? <Check size={16} strokeWidth={3} className="watch-check shrink-0 text-good" /> : now === 'out' ? <Minus size={16} className="shrink-0 text-ink-subtle" aria-label="Not needed" /> : null}</div></li>); })}</ol>
      {joined.length > 0 && <ul className="mt-2 shrink-0 space-y-1.5 border-t border-line pt-2">{joined.slice(-3).map((r) => <li key={r.id} className="watch-new flex items-center gap-2 rounded-lg border border-brand-line bg-surface px-2 py-1.5 text-13 font-medium text-ink"><Flow size={14} className="shrink-0 text-brand" /><span className="min-w-0 flex-1 truncate">{all.find((x) => x.id === r.workflowId)?.name}</span>{r.endedAt && <Check size={14} strokeWidth={3} className="text-good" />}</li>)}</ul>}
    </section>
  );
}

function TimeGoesBy() {
  const { phase, shown } = useWatch(); if (phase !== 'time' || !shown) return null; const d = new Date(shown);
  return <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-white/55" role="status"><div className="watch-new rounded-2xl border border-line bg-surface px-10 py-6 text-center shadow-pop"><p className="text-lg font-medium text-ink-muted">Time goes by</p><p className="mt-1 min-w-[340px] text-[34px] font-semibold leading-10 tabular-nums text-ink">{d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p><p className="text-[26px] font-medium leading-9 tabular-nums text-brand">{d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p></div></div>;
}

/** A small light runs from the step to the screen it changes, and gets there the moment it changes. */
function useSpark(box: React.RefObject<HTMLDivElement>, next: Step | undefined, wf: Workflow | undefined, on: boolean, slow: boolean, zoom: number) {
  const id = on && next && allSteps(wf?.steps).some((s) => s.id === next.id) ? next.id : undefined, tile: Tile | undefined = next && TILE[next.kind];
  useEffect(() => {
    const el = box.current; if (!id || !tile || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fly = 430, t = setTimeout(() => {
      const a = el.querySelector(`[data-step="${id}"]`)?.getBoundingClientRect(), b = el.querySelector(`[data-tile="${tile}"]`)?.getBoundingClientRect(), o = el.getBoundingClientRect(); if (!a || !b) return;
      const x = (v: number) => (v - o.left) / zoom, y = (v: number) => (v - o.top) / zoom, dot = document.createElement('i'), over = b.left > a.right - 20; dot.className = 'watch-spark'; el.append(dot); const from = [x(over ? a.right : a.left), y(a.top + a.height / 2)], to = [x(over ? b.left + 18 : b.right - 18), y(b.top + 24)], mid = [(from[0] + to[0]) / 2, from[1]];
      dot.style.offsetPath = `path("M ${from.join(' ')} C ${mid.join(' ')}, ${(from[0] + to[0]) / 2} ${to[1]}, ${to.join(' ')}")`; dot.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], { duration: fly, easing: 'cubic-bezier(.5,.1,.4,1)' }).onfinish = () => dot.remove();
    }, Math.max(0, (slow ? 1900 : 560) - fly - 20)); return () => clearTimeout(t);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Lane 2 of the tall screen, design 4: no phone and no head, the six pages take the whole width. The automation runs across the top. */
const WALL = 1.24;
function Wall({ box, size, wf, next, tiles, done }: { box: React.RefObject<HTMLDivElement>; size: { w: number; h: number }; wf: Workflow; next?: Step; tiles: Tile[]; done: Thing[] }) {
  const w = useWatch(), runs = useStore((s) => s.runs), run = runsOf({ runs }, w).find((r) => r.workflowId === wf.id), log = new Map((run?.log ?? []).filter((l) => l.id).map((l) => [l.id!, l])), steps = way(wf.steps ?? [], log, w.words).filter((s) => s.kind !== 'stop').slice(0, 5), setFull = useShell((s) => s.setFull), all = useStore((s) => s.workflows), plays = useShow((s) => s.mode === 'plays');
  useLayoutEffect(() => { setFull(true); return () => setFull(false); }, [setFull]);
  return (
    <div ref={box} className="tl-wall watch-tall relative flex flex-col overflow-hidden bg-surface-sunken" style={{ zoom: WALL, width: size.w / WALL, height: size.h / WALL }} data-tour="watch.page">
      {!w.since && !plays ? <div className="flex h-[76px] shrink-0 items-center gap-2 px-4 pb-3 pt-1">{watchable({ workflows: all }).slice(0, 3).map((x) => <button key={x.id} type="button" onClick={() => void watch.start({ workflowId: x.id })} className="flex h-[62px] min-w-0 flex-1 items-center gap-2.5 rounded-xl bg-brand px-4 text-left text-[16px] font-semibold leading-5 text-white active:bg-brand-link"><PlayIcon size={18} className="shrink-0 fill-white" />{x.show?.label ?? startOf(x)?.label ?? x.name}</button>)}</div>
      : <div className="flex shrink-0 items-center gap-2 px-4 pb-3 pt-1">
        <button type="button" onClick={() => watch.pick(wf.id)} data-step="start" className={cx('relative min-w-0 flex-[1.9] rounded-2xl text-left rounded-bl-md border px-3.5 py-2', w.since ? 'border-brand-line bg-brand-soft' : 'border-line bg-surface')}><p className="text-xs font-medium text-ink-gray">{w.who.split(' ')[0]}</p><p className="line-clamp-2 text-[15px] font-medium leading-[19px] text-ink">{w.words || wf.triggers?.[0]?.label}</p></button>
        {steps.map((s) => { const [Icon, bg, color] = STEP_ICON[s.kind], ok = log.has(s.id), here = next?.id === s.id; return <div key={s.id} data-step={s.id} className={cx('relative flex h-[62px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border bg-surface px-1 shadow-card', here ? 'watch-lit border-brand' : ok ? 'border-brand-line' : 'border-line')}><span className="relative grid h-7 w-7 place-items-center rounded-md" style={{ background: bg, color }}><Icon size={16} />{ok && <span className="watch-check absolute -right-2 -top-1.5 grid h-[17px] w-[17px] place-items-center rounded-full bg-good text-white"><Check size={11} strokeWidth={4} /></span>}</span><span className={cx('w-full truncate text-center text-xs', ok || here ? 'font-semibold text-ink' : 'text-ink-muted')}>{stepName(s)}</span></div>; })}
      </div>}
      <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-2 gap-3 px-4 pb-3">{tiles.map((t) => <TileCard key={t} tile={t} mine={done.filter((x) => x.tile === t)} next={(!!next && TILE[next.kind] === t) || (w.phase === 'pick' && t === (wf.show?.price ? 'papers' : 'crowd'))} />)}</div>
      <TimeGoesBy />
    </div>
  );
}
