import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as Press } from 'react';
import { ClipboardPaste, Hand, Keyboard, Maximize, Minus, Plus } from 'lucide-react';
import type { Where } from '@/store/automations';
import { newId } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID, Step, Workflow } from '@/types';
import { cx } from '@/utils';
import { chainOf } from '../branches';
import { layOut, TRIGGER_H, W } from '../layout';
import { FLOW, usePlay } from '../play';
import { framed } from '@/frame/parts';
import { KindIcon } from '../kinds';
import { boxWords } from '../words';
import { AddTrigger, StepBox, TriggerBox, type BoxDeeds, type Glow } from './Boxes';

interface View { x: number; y: number; z: number }
const keyOf = (w: Where) => `${w.after ?? ''}${w.inside ?? ''}${w.branch ?? ''}` || 'first';
const clamp = (z: number) => Math.min(1.6, Math.max(0.3, z));
/** In front of somebody at the show three boxes don't stand small in the middle of nothing. */ const CLOSE = 1.45;

export interface GroundProps { workflow: Workflow; picked: ID | null; adding: Where | 'trigger' | null; came: number; onPick: (id: ID, kind: 'step' | 'trigger') => void; onAdd: (where: Where) => void; onAddTrigger: () => void; onStats: () => void; /** Something is picked up: where a plus may take it. */ held?: (where: Where) => boolean; /** A box pulled by a finger: may it go there, and there it goes. */ mayDrop: (id: ID, where: Where) => boolean; onDrop: (id: ID, where: Where) => void; numbers?: Map<ID, { all: number; now: number }>; deeds: Omit<BoxDeeds, 'pick'> }

const KEYS = [['Take a step out', 'Delete'], ['Open a step', 'Enter'], ['Move a step', 'Pull it onto a +'], ['Bigger, smaller', 'Ctrl + wheel'], ['Put nothing down', 'Esc']];
/** The ground with the boxes on it: pull it, make it bigger and smaller, see all of it. */
export function Ground({ workflow, picked, adding, came, onPick, onAdd, onAddTrigger, onStats, held, mayDrop, onDrop, numbers, deeds }: GroundProps) {
  const users = useStore((s) => s.users), removeTrigger = (id: ID) => useStore.getState().updateWorkflow(workflow.id, { triggers: (workflow.triggers ?? []).filter((t) => t.id !== id) });
  const eye = usePlay((s) => s.eye), trial = usePlay((s) => (s.trial?.workflowId === workflow.id ? s.trial : null));
  const plan = useMemo(() => layOut(workflow), [workflow.triggers, workflow.steps]); // eslint-disable-line react-hooks/exhaustive-deps
  const [keys, setKeys] = useState(false), ground = useRef<HTMLDivElement>(null), size = useRef({ w: 1000, h: 800 }), [view, setView] = useState<View>({ x: 500, y: 80, z: 1 }), [smooth, setSmooth] = useState(false), [box, setBox] = useState({ w: 1000, h: 800 });
  const /** While it's being built in front of somebody it follows slowly. */ slow = useRef(false), glide = useCallback((v: (now: View) => View, calm = false) => { slow.current = calm; setSmooth(true); setView(v); }, []);

  // A panel opens beside it: what stood in the middle stays in the middle.
  useLayoutEffect(() => {
    const el = ground.current; if (!el || typeof ResizeObserver === 'undefined') return; let first = true;
    const look = () => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; const by = first ? w / 2 - 500 : (w - size.current.w) / 2; first = false; size.current = { w, h }; setBox({ w, h }); setView((v) => ({ ...v, x: v.x + by })); };
    look(); if (framed() && !usePlay.getState().building && !usePlay.getState().eye && workflow.steps?.length) { const { w, h } = size.current, z = Math.min(CLOSE, (w - 90) / (plan.right - plan.left), (h - 110) / plan.bottom); if (z > 1) setView({ z, x: w / 2 - (z * (plan.left + plan.right)) / 2, y: Math.max(60, (h - plan.bottom * z) / 2 - 10) }); }
     const watch = new ResizeObserver(look); watch.observe(el); return () => watch.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // The box that's new or at work comes into view.
  useEffect(() => {
    const b = eye && plan.boxes.find((x) => x.id === eye.id); if (!b) return; const { w, h } = size.current;
    if (eye.mid) { const z = Math.min(eye.mid, Math.max(0.8, h / 420)) /* a low glass: the box over it stays in sight */; glide(() => ({ z, x: w / 2 - (b.x + W / 2) * z, y: h * 0.42 - (b.y + b.h / 2) * z }), true); return; }
    glide((v) => { const l = v.x + b.x * v.z, t = v.y + b.y * v.z, inside = l > 30 && l + W * v.z < w - 30 && t > 40 && t + b.h * v.z < h - 110; return inside ? v : { ...v, x: w / 2 - (b.x + W / 2) * v.z, y: h * 0.45 - (b.y + b.h / 2) * v.z }; });
  }, [eye, plan, glide]);

  // It's built: all of it when that can still be read, otherwise from the top.
  const all0 = usePlay((s) => (s.whole?.id === workflow.id ? s.whole : null));
  useEffect(() => { if (!all0) return; const { w, h } = size.current, fit = Math.min(all0.least ? CLOSE : 1, (w - 60) / (plan.right - plan.left), (h - 90) / plan.bottom), least = all0.least ?? 0.55, z = Math.max(least, fit), t = plan.boxes.find((x) => x.kind === 'trigger'); glide(() => ({ z, x: fit >= least || !t ? w / 2 - (z * (plan.left + plan.right)) / 2 : w / 2 - (t.x + W / 2) * z, y: Math.max(80, (h - plan.bottom * z) / 2 - 10) }), !!all0.least); }, [all0]); // eslint-disable-line react-hooks/exhaustive-deps

  const flow = usePlay((s) => (s.flow?.id === workflow.id ? s.flow.n : 0));
  const zoom = useCallback((to: (z: number) => number, at?: { x: number; y: number }) => setView((v) => { const z = clamp(to(v.z)), px = at?.x ?? size.current.w / 2, py = at?.y ?? size.current.h / 2; return { z, x: px - ((px - v.x) / v.z) * z, y: py - ((py - v.y) / v.z) * z }; }), []);
  useEffect(() => {
    const el = ground.current; if (!el?.addEventListener) return;
    const wheel = (e: WheelEvent) => { if ((e.target as HTMLElement).closest('[role=menu]')) return; e.preventDefault(); setSmooth(false); const r = el.getBoundingClientRect(); if (e.ctrlKey || e.metaKey) zoom((z) => z * Math.exp(-e.deltaY / 300), { x: e.clientX - r.left, y: e.clientY - r.top }); else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY })); };
    el.addEventListener('wheel', wheel, { passive: false }); return () => el.removeEventListener('wheel', wheel);
  }, [zoom]);

  // One finger pulls, two fingers make it bigger. A press that didn't move is still a press on the box.
  // A box under a finger is pulled along; let go over a plus, it stands there.
  const [pull, setPull] = useState<{ id: ID; x: number; y: number; to?: Where; key?: string } | null>(null), grip = useRef<{ id: ID; pointer: number } | null>(null), onGround = (e: Press) => { const r = ground.current!.getBoundingClientRect(); return { x: (e.clientX - r.left - view.x) / view.z, y: (e.clientY - r.top - view.y) / view.z }; };
  const over = (id: ID, x: number, y: number) => { let best: (typeof plan.pluses)[number] | undefined, far = 110; for (const p of plan.pluses) { const d = Math.hypot(p.x - x, p.y - y); if (d < far && mayDrop(id, p.where)) { far = d; best = p; } } return best; };
  const fingers = useRef(new Map<number, { x: number; y: number }>()), pulled = useRef(false), from = useRef({ x: 0, y: 0 });
  const down = (e: Press) => { if (e.button > 0 || (e.target as HTMLElement).closest('[data-still]')) return; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.current.size === 1) { pulled.current = false; from.current = { x: e.clientX, y: e.clientY }; const box = trial || held ? null : (e.target as HTMLElement).closest('[data-tour="automations.actionNode"]'); grip.current = box ? { id: box.getAttribute('data-id')!, pointer: e.pointerId } : null; } else { grip.current = null; setPull(null); } };
  const move = (e: Press) => {
    const f = fingers.current, was = f.get(e.pointerId); if (!was) return; if (!pulled.current && Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) < 6) return;
    if (!pulled.current) { pulled.current = true; setSmooth(false); try { ground.current?.setPointerCapture(e.pointerId); } catch { /* a press made by a program has none */ } }
    if (grip.current?.pointer === e.pointerId) { const id = grip.current.id, at = onGround(e), to = over(id, at.x, at.y); f.set(e.pointerId, { x: e.clientX, y: e.clientY }); setPull({ id, ...at, to: to?.where, key: to?.key }); return; }
    const other = [...f].find(([id]) => id !== e.pointerId)?.[1]; f.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (other) { const r = ground.current!.getBoundingClientRect(), a = Math.hypot(was.x - other.x, was.y - other.y), b = Math.hypot(e.clientX - other.x, e.clientY - other.y); if (a > 0) zoom((z) => (z * b) / a, { x: (e.clientX + other.x) / 2 - r.left, y: (e.clientY + other.y) / 2 - r.top }); } else setView((v) => ({ ...v, x: v.x + e.clientX - was.x, y: v.y + e.clientY - was.y }));
  };
  const up = (e: Press) => { fingers.current.delete(e.pointerId); if (grip.current?.pointer !== e.pointerId) return; grip.current = null; if (pull) { if (pull.to && e.type === 'pointerup') onDrop(pull.id, pull.to); setPull(null); } }, pulling = pull && plan.boxes.find((b) => b.id === pull.id);

  const whole = () => glide(() => { const { w, h } = size.current, z = clamp(Math.min(1, (w - 100) / (plan.right - plan.left), (h - 90) / plan.bottom)); return { z, x: w / 2 - (z * (plan.left + plan.right)) / 2, y: Math.max(80, (h - plan.bottom * z) / 2 - 10) }; });
  const all = useMemo<BoxDeeds>(() => ({ ...deeds, pick: (id) => onPick(id, 'step') }), [deeds, onPick]);
  const glow = (id: ID, more?: Step): Glow => (!trial ? undefined : trial.now === id || (more?.kind === 'if' && chainOf(more).some((x) => x.id === trial.now)) ? (trial.state === 'waits' ? 'waits' : 'now') : id in trial.done ? 'done' : undefined);
  const way = (w?: string) => { const [id, branch] = w?.split(':') ?? [], went = trial && id && trial.done[id]; return !went ? '' : went.toLowerCase() === branch ? 'taken' : 'left'; };
  const small = { w: 151, h: 113 }, scale = Math.min(small.w / (plan.right - plan.left + 80), small.h / (plan.bottom + 60)), mx = (x: number) => small.w / 2 + (x - (plan.left + plan.right) / 2) * scale, my = (y: number) => (y + 30) * scale;
  const control = 'grid h-10 w-12 place-items-center text-ink-muted hover:bg-surface-sunken hover:text-ink';

  const way1 = slow.current ? '0.85s cubic-bezier(0.32,0.06,0.16,1)' : '0.36s cubic-bezier(0.3,0.7,0.3,1)';
  return (
    <div ref={ground} data-tour="automations.canvas" aria-label="Workflow" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={(e) => { if (pulled.current) { e.stopPropagation(); e.preventDefault(); pulled.current = false; } }}
      className="relative h-full w-full cursor-grab touch-none select-none overflow-clip rounded-xl border border-line bg-[#f8f9fb] active:cursor-grabbing"
      style={{ backgroundImage: 'linear-gradient(#eef0f4 1px, transparent 1px), linear-gradient(90deg, #eef0f4 1px, transparent 1px)', backgroundSize: `${20 * view.z}px ${20 * view.z}px`, backgroundPosition: `${view.x}px ${view.y}px`, transition: smooth && slow.current ? `background-position ${way1}, background-size ${way1}` : undefined }}>
      <div className="absolute left-0 top-0 h-0 w-0" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`, transformOrigin: '0 0', transition: smooth ? `transform ${way1}` : undefined }} onTransitionEnd={(e) => { if (e.target === e.currentTarget) setSmooth(false); }}>
        <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden>
          {plan.lines.map((l, i) => { const w = way(l.way); return <path key={i} d={l.d} data-from={l.from} data-to={l.to} fill="none" stroke={w === 'taken' ? '#155eef' : w === 'left' ? '#d0d5dd' : '#98a2b3'} strokeWidth={w === 'taken' ? 2 : 1.25} />; })}
          {flow > 0 && plan.lines.map((l, i) => <path key={`${flow}.${i}`} d={l.d} pathLength={1} className="kl-flow" style={{ animationDelay: `${Math.round(l.from * FLOW)}ms`, animationDuration: `${Math.round(Math.max(60, l.to - l.from) * FLOW * 1.35)}ms` }} />)}
        </svg>
        {plan.signs.map((s) => { const w = way(s.way); return <span key={`${s.way ?? 'end'}${s.text}`} data-sign style={{ left: s.x, top: s.y }} className={cx('absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 text-xs font-medium leading-[22px]', s.text === 'End' ? 'border-line bg-[#f2f4f7] text-ink-gray' : w === 'taken' ? 'border-brand bg-brand text-white' : !s.other ? 'border-[#abefc6] bg-good-soft text-good' : 'border-line bg-surface text-ink-muted', 'max-w-[220px] truncate')}>{s.text}</span>; })}
        {plan.pluses.map((p) => { const on = pull ? pull.key === p.key : (!!adding && adding !== 'trigger' && keyOf(adding) === p.key) || !!held?.(p.where); return <button key={p.key} type="button" aria-label={held ? 'Put it here' : 'Add a step here'} title={held ? 'Put it here' : 'Add a step here'} disabled={!!held && !held(p.where)} data-tour="automations.addNodeButton" onClick={() => onAdd(p.where)} style={{ left: p.x - 16, top: p.y - 16 }} className="group absolute grid h-8 w-8 place-items-center"><span className={cx('grid h-[22px] w-[22px] place-items-center rounded-full border transition-colors', on ? 'border-brand bg-brand text-white' : 'border-line-strong bg-[#f2f4f7] text-ink-muted group-hover:border-brand group-hover:bg-brand group-hover:text-white')}>{held && held(p.where) ? <ClipboardPaste size={12} strokeWidth={2.2} /> : <Plus size={13} strokeWidth={2.4} />}</span>{on && !held && <span className="animate-pop pointer-events-none absolute left-9 top-1 whitespace-nowrap rounded-md border border-dashed border-[#53b1fd] bg-[#eff8ff] px-2.5 text-xs font-medium leading-6 text-brand-link">Please select action</span>}</button>; })}
        {plan.boxes.map((b) => {
          if (b.kind === 'step') return <StepBox key={b.id} box={b} step={b.step!} users={users} on={picked === b.id} glow={glow(b.id, b.step)} deeds={all} away={pull?.id === b.id} count={numbers?.get(b.id)} />;
          if (b.kind === 'add-trigger') return <AddTrigger key={b.id} box={b} on={adding === 'trigger'} alone={!workflow.triggers?.length} onPick={onAddTrigger} />;
          const t = workflow.triggers!.find((x) => x.id === b.id)!; return <TriggerBox key={b.id} box={b} trigger={t} stats={!!numbers} on={picked === b.id} came={came} glow={trial && b.id === workflow.triggers?.[0]?.id ? 'done' : undefined} onPick={() => onPick(b.id, 'trigger')} onCopy={() => useStore.getState().updateWorkflow(workflow.id, { triggers: workflow.triggers!.flatMap((x) => (x.id === b.id ? [x, { ...x, id: newId('trg') }] : [x])) })} onRemove={() => removeTrigger(b.id)} onStats={onStats} />;
        })}
        {pull && pulling?.step && <div data-tour="automations.pulled" aria-hidden className="pointer-events-none absolute z-40 flex items-center gap-2.5 rounded-lg border border-brand bg-surface px-2.5 opacity-95 shadow-pop" style={{ left: pull.x - W / 2, top: pull.y - 26, width: W, height: 52 }}><KindIcon step={pulling.step.kind} size={30} /><span className="truncate text-[13px] font-medium text-ink">{pulling.step.name || boxWords(pulling.step, { users }).title}</span></div>}
      </div>

      <button type="button" data-still aria-label="Keyboard shortcuts" title="Keyboard shortcuts" aria-expanded={keys} onClick={() => setKeys(!keys)} className="absolute left-3 top-3 grid h-10 w-10 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink-strong shadow-xs hover:bg-surface-sunken"><Keyboard size={18} strokeWidth={1.7} /></button>
      {keys && <dl data-still className="animate-pop absolute left-3 top-[60px] z-10 w-[270px] cursor-default rounded-lg border border-line bg-surface px-4 py-2 text-sm shadow-pop">{KEYS.map(([what, key]) => <div key={what} className="flex items-center justify-between border-b border-line py-2 last:border-0"><dt className="text-ink-strong">{what}</dt><dd className="rounded border border-line-strong bg-surface-sunken px-1.5 text-xs leading-5 text-ink-strong">{key}</dd></div>)}</dl>}
      <div data-still className="absolute bottom-3 left-3 cursor-default space-y-2">
        <button type="button" aria-label="Pull the page" title="Pull the page" aria-pressed="true" className={cx(control, 'rounded-lg border border-line bg-surface shadow-xs')} onClick={() => useStore.getState().pushToast({ title: 'Hold the page and pull it', variant: 'info' })}><Hand size={17} strokeWidth={1.7} /></button>
        <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-xs">
          <button type="button" aria-label="Bigger" title="Bigger" className={control} onClick={() => { setSmooth(true); zoom((z) => z + 0.15); }}><Plus size={16} /></button>
          <button type="button" aria-label="Back to 100%" title="Back to 100%" className="h-10 w-12 border-y border-line text-xs font-medium tabular-nums text-ink-muted hover:bg-surface-sunken" onClick={() => { setSmooth(true); zoom(() => 1); }}>{Math.round(view.z * 100)}%</button>
          <button type="button" aria-label="Smaller" title="Smaller" className={control} onClick={() => { setSmooth(true); zoom((z) => z - 0.15); }}><Minus size={16} /></button>
        </div>
        <button type="button" aria-label="See all of it" title="See all of it" onClick={whole} className={cx(control, 'rounded-lg border border-line bg-surface shadow-xs')}><Maximize size={15} /></button>
      </div>
      {box.w > 560 && (
        <button type="button" data-still aria-label="Small map: press where you want to look" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left - small.w / 2) / scale + (plan.left + plan.right) / 2, y = (e.clientY - r.top) / scale - 30; glide((v) => ({ ...v, x: size.current.w / 2 - x * v.z, y: size.current.h / 2 - y * v.z })); }} className="absolute bottom-3 right-3 overflow-hidden rounded-lg border border-line bg-surface shadow-xs" style={{ width: small.w, height: small.h }}>
          {plan.boxes.map((b) => <span key={b.id} className={cx('absolute rounded-[1px]', b.kind === 'add-trigger' ? 'bg-[#d1e9ff]' : 'bg-line-strong')} style={{ left: mx(b.x), top: my(b.y), width: W * scale, height: (b.kind === 'trigger' ? TRIGGER_H : b.h) * scale }} />)}
          <span className="absolute border border-ink-subtle bg-ink/5" style={{ left: mx(-view.x / view.z), top: my(-view.y / view.z), width: (box.w / view.z) * scale, height: (box.h / view.z) * scale }} />
        </button>
      )}
    </div>
  );
}
