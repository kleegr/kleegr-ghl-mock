/**
 * One automation, big, on the empty canvas: when this happens, wait so long, do that. Three boxes at most. He changes the days with his finger, and
 * a second later he sees it work with a real customer of his: the days go by one after the other, the text goes out, she answers, and it stops.
 * The boxes, the panels and the run are the ones of the builder (../builder, ../play.ts). Nothing of the try stays: afterwards it's today again.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, Zap } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { cx } from '@/utils';
import { byPress } from '@/frame/steady';
import type { Where } from '@/store/automations';
import { last } from '@/canvas/list';
import { newStep } from '../builder/Builder';
import { PickStep, PickTrigger } from '../builder/PickPanel';
import { StepPanel } from '../builder/StepPanel';
import { TriggerPanel } from '../builder/TriggerPanel';
import { somebody } from '../cast';
import { KindIcon, TALKS } from '../kinds';
import { endTrial, playThrough, usePlay } from '../play';
import { plain, USUAL } from '../words';
import { Big, brief, GROUND, long, minutesOf, other, partsOf, partWords, Round, setTime, sign, startWords, useBehind, WIDE, type Part } from './bits';
import { Days } from './When';
import './near.css';

/** What came out so far. It stays to be looked at when the try is over and the clock is back. */
interface Seen { key: string; done: Record<ID, string>; now?: ID; answer?: string; stopped: boolean }
type Side = { on: ID } | { add: Where } | { start: true } | null;

export function Rule({ who }: { who?: string }) {
  const near = usePlay((s) => s.near), w = useStore((s) => s.workflows.find((x) => x.id === near)), building = usePlay((s) => s.building), eye = usePlay((s) => s.eye), days = usePlay((s) => s.days), trial = usePlay((s) => (s.trial?.workflowId === near ? s.trial : null)), messages = useStore((s) => s.messages), run = useStore((s) => (trial ? s.runs.find((r) => r.id === trial.runId) : undefined));
  const parts = useMemo(() => partsOf(w), [w]), key = sign(w), [side, setSide] = useState<Side>(null), [all, setAll] = useState(false), [seen, setSeen] = useState<Seen | null>(null), [touched, setTouched] = useState(false), [from, setFrom] = useState(0);
  const person = useMemo(() => (w ? somebody(w, who ?? last.who) : undefined), [w?.id, who]); // eslint-disable-line react-hooks/exhaustive-deps
  const play = () => { if (w && person) { setSeen(null); setAll(false); void playThrough(w.id, person.id, { pace: 560 }); } };

  // he changed something: a moment later he sees what it does now
  const was = useRef({ id: '', key: '', fresh: false });
  useEffect(() => {
    const k = was.current; if (k.id !== w?.id || building) { was.current = { id: w?.id ?? '', key, fresh: false }; setSeen(null); return; }
    if (k.key !== key) { k.key = key; k.fresh = true; setSeen(null); if (usePlay.getState().trial) endTrial(); } if (!k.fresh || side || all) return; const t = setTimeout(() => { k.fresh = false; if (!usePlay.getState().trial) play(); /* she tries it with somebody already */ }, 1150); return () => clearTimeout(t);
  }, [key, w?.id, building, side, all]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSide(null); setAll(false); setFrom(0); }, [w?.id]);
  useEffect(() => () => { const p = usePlay.getState(); if (p.trial && p.trial.workflowId === p.near) endTrial(); }, []);
  useBehind('rule', () => { was.current.fresh = false; const p = usePlay.getState(); if (p.trial && p.trial.workflowId === p.near) endTrial(); });
  // what stands there to be seen, also when the try is closed
  useEffect(() => {
    if (!trial) return; const talks = new Set(useStore.getState().conversations.filter((c) => c.contactId === trial.contactId).map((c) => c.id)), said = messages.filter((m) => talks.has(m.conversationId) && m.direction === 'inbound' && !m.event && !trial.had.has(m.id)).pop()?.body;
    setSeen({ key, done: trial.done, now: trial.now ?? undefined, answer: said, stopped: run?.ended === 'Customer answered' });
  }, [trial, messages, run?.ended]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (trial?.state !== 'over') return; const t = setTimeout(endTrial, 4500); return () => clearTimeout(t); }, [trial?.state]);

  // three boxes: the first ones, and while it runs or is being made the ones where something happens
  const show = seen?.key === key ? seen : null, moves = days?.box ?? (trial?.state === 'going' ? show?.now : undefined), at = parts.findIndex((p) => p.id === (building ? eye?.id : trial ? moves : undefined) && (building || !!days || !p.step?.kind.startsWith('wait')));
  useEffect(() => { if (building) setFrom(Math.max(0, parts.length - 3)); else if (!trial) return; else if (at >= from + 3) setFrom(at - 1); else if (at >= 0 && at < from) setFrom(Math.max(0, at - 1)); }, [at, building, parts.length, !!trial]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!building) setFrom(0); }, [building, key]);

  const deeds = { copy: (id: ID) => { useStore.getState().copyStep(w!.id, id); }, move: (id: ID, by: 1 | -1) => useStore.getState().moveStep(w!.id, id, by), remove: (id: ID) => { useStore.getState().removeStep(w!.id, id); setSide(null); } };
  const open = side && 'on' in side ? parts.find((p) => p.id === side.on) : undefined;
  if (w && (open || (side && !('on' in side)))) return <div role="group" aria-label="One box" className="near-panel" style={{ width: WIDE, height: 349 }}>{
    open?.step ? <StepPanel workflow={w} step={open.step} first={false} last={false} deeds={deeds} onClose={() => setSide(null)} />
      : open?.trigger ? <TriggerPanel workflow={w} trigger={open.trigger} onClose={() => setSide(null)} onOther={() => setSide({ start: true })} />
        : side && 'add' in side ? <PickStep onPick={(k, fill) => { const x = useStore.getState().addStep(w.id, newStep(k, fill), side.add); setSide({ on: x.id }); }} onClose={() => setSide(null)} />
          : <PickTrigger onPick={(k, only) => { const t = w.triggers?.[0]; useStore.getState().updateWorkflow(w.id, { triggers: [{ id: t?.id ?? `trg_${Date.now()}`, kind: k, label: '', ...(only ? { only } : {}), ...(k === 'clock' ? { minutes: 540 } : {}), ...(k === 'appointment.before' ? { minutes: 1440 } : k === 'deal.still' ? { minutes: 10080 } : k === 'list.date' ? { minutes: 43200 } : {}) }] }); setSide(null); }} onClose={() => setSide(null)} />}</div>;

  if (all && w) return <All w={w} parts={parts} onOpen={(id) => setSide({ on: id })} onAdd={(add) => setSide({ add })} onClose={() => setAll(false)} />;
  const draft = !!w && w.status !== 'published' && !building && !trial && !!w.steps?.length, few = parts.slice(from, from + 3), more = parts.length - 3, calls = few.find((p) => minutesOf(p) !== undefined)?.id;
  return (
    <div data-real data-tour="automations.near" data-workflow={w?.id} style={{ width: WIDE, ...GROUND }}><div key={building ? 'b' : from} className={cx('p-3', from > 0 && !building && 'near-up')}>
      {!parts.length && <div className="near-in flex h-[76px] items-center gap-3 rounded-xl border-2 border-dashed border-[#53b1fd] bg-[#eff8ff] px-3 text-[17px] font-semibold text-brand-link"><Zap size={24} />When this happens</div>}
      {few.map((p, i) => (
        <div key={p.id} className={building ? 'near-in' : undefined}>
          {i > 0 && <Way went={!!show && (p.id in show.done || show.now === p.id)} way={p.way} />}
          <Box p={p} w={w!} who={person?.id} calls={!touched && p.id === calls && !trial && !building} here={show?.now === p.id && !!trial} did={show?.done[p.id]} done={!!show && (p.trigger ? true : p.id in show.done)} days={days?.box === p.id ? days : null}
            onOpen={() => { endTrial(); setSide({ on: p.id }); }} onTime={(m) => { setTouched(true); setTime(w!, p, m); }} answer={show?.stopped && last3(show, parts) === p.id ? show.answer : undefined} name={person?.firstName || person?.lastName} />
        </div>))}
      {w && !building && <div className="pt-3 empty:hidden"><Days w={w} /></div>}
      {more > 0 && !trial && !building && !show && <button type="button" {...byPress(() => setAll(true))} className="mx-auto mt-2 flex h-9 touch-manipulation items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 text-[15px] font-medium text-ink-muted">{more} more<ChevronDown size={17} /></button>}
      {draft && <div className={more > 0 && !show ? 'pt-2' : 'pt-3'}><Big on={() => { useStore.getState().switchWorkflow(w!.id, true); play(); }}><Zap size={20} />Switch it on</Big></div>}
    </div></div>
  );
}
/** The box after which she answered: the last one that wrote to her. */
const last3 = (s: Seen, parts: Part[]) => parts.filter((p) => p.step && TALKS.includes(p.step.kind) && p.id in s.done).pop()?.id;

function Way({ went, way }: { went: boolean; way?: Part['way'] }) {
  return <div className="relative h-5"><span aria-hidden data-went={went || undefined} className="near-way absolute left-[31px] top-0 h-full w-[3px] bg-[#c4cad4]" />{way && <span className="absolute left-[44px] top-0 text-[14px] font-medium leading-5 text-ink-gray">{way}</span>}</div>;
}

function Box({ p, w, who, calls, here, done, did, days, answer, name, onOpen, onTime }: { p: Part; w: Workflow; who?: ID; calls: boolean; here: boolean; done: boolean; did?: string; days: { n: number; of: number; one: string } | null; answer?: string; name?: string; onOpen: () => void; onTime: (m: number) => void }) {
  const { title, line } = partWords(p), m = minutesOf(p), t = m === undefined ? undefined : long(m), talks = !!p.step && TALKS.includes(p.step.kind), dir = useRef(m), up = (m ?? 0) >= (dir.current ?? 0); useEffect(() => { dir.current = m; }, [m]);
  const words = useStore((s) => (p.step && line && who ? s.wordsFor(who, talks ? p.step.text || USUAL[p.step.kind] || '' : line, w.id) : line)), sent = talks && done;
  return (
    <div className={cx('relative rounded-xl border bg-surface shadow-[0_1px_3px_0_rgb(16_24_40/0.1)] transition-[border-color,box-shadow] duration-300', here ? 'border-brand ring-4 ring-brand/15' : done ? 'border-[#75e0a7]' : 'border-line')}>
      <button type="button" data-id={p.id} aria-label={`${title}. Open it`} onClick={onOpen} className="absolute inset-0 rounded-xl" />
      <div className="pointer-events-none relative flex items-center gap-3 px-3 py-2.5">
        <KindIcon trigger={p.trigger?.kind} step={p.step?.kind} size={40} className="self-start" />
        <div className="min-w-0 flex-1">
          {(p.trigger || t || line || words) && <p className={cx('truncate text-[14.5px] font-medium leading-[18px]', p.trigger ? 'text-brand-link' : 'text-ink-gray')}>{p.trigger ? (t ? title : 'When') : title}</p>}
          {t ? <div className="pointer-events-auto mt-1 flex h-11 items-center justify-between">
            {days ? <div className="min-w-0 flex-1" role="status"><p key={days.n} className="near-turn text-[25px] font-semibold leading-8 text-ink" style={{ ['--from' as string]: '9px' }}>{days.one} {days.n}</p><span className="mt-1 flex gap-1">{Array.from({ length: Math.min(12, days.of) }, (_, i) => <i key={i} className={cx('h-1.5 flex-1 rounded-full transition-colors duration-200', (i + 1) / Math.min(12, days.of) <= days.n / days.of + 1e-6 ? 'bg-brand' : 'bg-line-strong')} />)}</span></div>
              : <><Round less label={`Less than ${t.n} ${t.unit}`} off={other(m!, -1) === m} on={() => onTime(other(m!, -1))} calls={calls} /><p className="text-center text-ink" aria-live="polite"><b key={t.n} className="near-turn text-[30px] font-semibold leading-9 tabular-nums" style={{ ['--from' as string]: up ? '14px' : '-14px' }}>{t.n}</b><span className="ml-1.5 text-[19px] font-medium">{t.unit}</span></p><Round label={`More than ${t.n} ${t.unit}`} off={other(m!, 1) === m} on={() => onTime(other(m!, 1))} /></>}
          </div>
            : words ? <p className={cx('text-ink', talks ? cx('mt-1 w-fit max-w-full rounded-xl rounded-bl-sm px-2.5 py-1.5 text-[16px] leading-[21px] transition-colors duration-500', sent ? 'bg-brand text-white' : 'bg-[#f2f4f7]') : 'text-[18px] font-semibold leading-6')}><span className="line-clamp-3">{brief(sent && did && !/^(Waits|Stopped|Here|He heard|Doesn)/.test(did) ? did : words)}</span></p>
              : <p className="text-[18px] font-semibold leading-6 text-ink">{p.trigger ? startWords(p.trigger) : title}</p>}
        </div>
        {done && !t && <span className="near-ok absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-[#12b76a] text-white"><Check size={18} strokeWidth={3} /></span>}
      </div>
      {answer && <div className="near-in px-3 pb-3 pl-[64px]"><p className="w-fit max-w-full rounded-xl rounded-tl-sm bg-[#f2f4f7] px-2.5 py-1.5 text-[16px] leading-[21px] text-ink"><span className="line-clamp-2">{answer}</span></p><p className="mt-1.5 flex items-center gap-1.5 text-[15px] font-semibold leading-5 text-good"><Check size={17} strokeWidth={3} />{name} answered. It stops.</p></div>}
    </div>
  );
}

/** All of its boxes, with a + between them: put one in, take one out, move it. */
function All({ w, parts, onOpen, onAdd, onClose }: { w: Workflow; parts: Part[]; onOpen: (id: ID) => void; onAdd: (where: Where) => void; onClose: () => void }) {
  return (
    <div data-real data-tour="automations.nearAll" className="flex flex-col" style={{ width: WIDE, height: 350, ...GROUND }}>
      <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-3 pt-3">
        {parts.map((p) => { const { title, line } = partWords(p), m = minutesOf(p), t = m === undefined ? '' : long(m); return (
          <div key={p.id}>
            <button type="button" data-id={p.id} onClick={() => onOpen(p.id)} className="flex min-h-[54px] w-full items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 text-left shadow-card"><KindIcon trigger={p.trigger?.kind} step={p.step?.kind} size={34} /><span className="min-w-0 flex-1"><span className="block truncate text-[16px] font-semibold leading-5 text-ink">{p.trigger ? startWords(p.trigger) : title}{t ? `, ${t.n} ${t.unit}` : ''}</span>{line && <span className="block truncate text-[14px] leading-[18px] text-ink-gray">{plain(line)}</span>}</span></button>
            <button type="button" aria-label={`Add a step after ${title}`} onClick={() => onAdd(p.step ? { after: p.id } : { first: true })} className="mx-auto grid h-9 w-14 place-items-center"><span className="grid h-7 w-7 place-items-center rounded-full border border-line-strong bg-surface text-ink-muted"><Plus size={17} strokeWidth={2.4} /></span></button>
          </div>); })}
      </div>
      <div className="shrink-0 border-t border-line bg-surface p-2.5"><Big soft on={onClose}>Done</Big></div>
      <span className="sr-only">{w.name}</span>
    </div>
  );
}
