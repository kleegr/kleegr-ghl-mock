/**
 * The middle of the tall screen, "one line": empty first, then one piece of Kleegr after the other. Everything comes out of the line: a new piece rises out of
 * the pearl and stands there alone and big, the ones before it hang small above it on the same fine thread, so one sees that they belong together. At the end the
 * whole Kleegr stands there. Each piece is the real part, only bigger: what he does with it really happens. What stands there: stage.ts.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Press, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { MessageBox } from '@/components/talk/MessageBox';
import { Thread } from '@/components/talk/Thread';
import { Avatar } from '@/components/ui/primitives';
import { factsOf } from '@/store/cardRules';
import { Board, DealCard } from '@/modules/opportunities/components/Board';
import { CallDock } from '@/people/CallDock';
import { useLive } from '@/people/live';
import { Page } from '@/people/Phone';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { Safe } from '@/utils/Safe';
import { useFrame } from './parts';
import { Stage, useStage, visit, type Piece, type Pick } from './stage';

/** How big a piece is in Kleegr itself, before it's made big. A card is as high as what stands on it. Never wider than about 350: then no letter gets smaller than 34 on the glass, and he can still read it on his phone. */
const SIZE: Record<Piece['kind'], [w: number, h: number]> = { card: [305, 0], talk: [340, 340], paper: [340, 342], board: [348, 342], call: [348, 342] };
/** The room for the pieces: x 40 to 1040, from below the head down to the line. Small ones stand in a row on top. */
const TOP = 290, SMALL = 150, W = 1000;

function Card({ of }: { of: string }) {
  const s = useStore(), o = s.opportunities.find((x) => x.id === of); if (!o) return null;
  return <DealCard deal={o} look={{ ...s.cardLook[0], fields: s.cardLook[0].fields.slice(0, 2) }} facts={factsOf(s)} />;
}
function Talk({ of, big }: { of: string; big: boolean }) {
  const contact = useStore((s) => s.contacts.find((c) => c.id === of)), talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), typing = useLive((x) => x.typing[of] !== undefined), does = useLive((x) => x.sheet[of]);
  if (!contact) return null; const ids = new Set(talks.filter((c) => c.contactId === of).map((c) => c.id)), list = all.filter((m) => ids.has(m.conversationId) && m.channel !== 'email' && !m.event && !m.draft);
  return (
    <div className="flex h-full flex-col bg-surface-panel">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-3.5"><Avatar name={fullName(contact)} size="sm" /><b className="min-w-0 flex-1 truncate text-base font-medium text-ink">{fullName(contact)}</b></div>
      <Thread contact={{ ...contact, notes: [] }} messages={list} typing={typing} does={does} />
      {big && <MessageBox contact={contact} channel="sms" onSent={() => undefined} onNote={() => undefined} />}
    </div>);
}
/** What the customer gets to sign. Here he signs it himself, as her. */
function Paper({ of }: { of: string }) {
  const d = useStore((s) => s.papers.find((x) => x.contactId === of)), id = d?.id, sheet = useLive((x) => x.sheet[of]);
  return id ? <div className="flex h-full flex-col">{<Page contactId={of} sheet={sheet ?? { kind: 'sign', id, step: d.signedAt ? 2 : 0 }} mine />}</div> : null;
}
function Steps({ of, steps }: { of: string; steps?: string[] }) {
  const s = useStore(), o = s.opportunities.find((x) => x.id === of), p = s.pipelines.find((x) => x.id === o?.pipelineId); if (!o || !p) return null;
  const stages = p.stages.filter((x) => !steps || steps.includes(x.id)), here = s.opportunities.filter((x) => x.pipelineId === p.id && x.status !== 'lost'), deals = [o, ...here.filter((x) => x.id !== o.id)];
  return <div className="h-full bg-surface pt-3"><Board pipeline={{ ...p, stages }} deals={deals} look={{ ...s.cardLook[0], fields: s.cardLook[0].fields.slice(0, 1), signs: [] }} facts={factsOf(s)} chosen={[]} onChoose={() => undefined} onOpen={() => undefined} onContact={() => undefined} onMove={(id, to) => s.moveOpportunity(id, to)} /></div>;
}
const inside = (p: Piece, big: boolean): ReactNode => (p.kind === 'card' ? <Card of={p.of} /> : p.kind === 'talk' ? <Talk of={p.of} big={big} /> : p.kind === 'paper' ? <Paper of={p.of} /> : p.kind === 'board' ? <Steps of={p.of} steps={p.steps} /> : <CallDock />);

/** One piece. It comes out of the pearl, goes where it belongs, and follows his finger a little: it's real. */
function One({ p, big, place, from }: { p: Piece; big: boolean; place: (w: number, h: number) => { x: number; y: number; k: number }; from: number }) {
  const box = useRef<HTMLDivElement>(null), [w, h0] = SIZE[p.kind], [h, setH] = useState(h0 || 150), [here, setHere] = useState(false), pull = useRef<{ x: number; y: number } | null>(null), [by, setBy] = useState({ x: 0, y: 0 });
  useLayoutEffect(() => { const e = box.current; if (h0 || !e) return; const o = new ResizeObserver(() => { if (e.offsetHeight) setH(e.offsetHeight); }); o.observe(e); return () => o.disconnect(); }, [h0]);
  useEffect(() => { const t = setTimeout(() => setHere(true), 60); return () => clearTimeout(t); }, []);
  const at = place(w, h), k = here ? at.k : 0.12, x = here ? at.x + by.x : 540 - (w * k) / 2, y = here ? at.y + by.y : from - (h * k) / 2, unit = () => innerWidth / 1080 || 1;
  const down = (e: Press) => { Stage.touched(); if (!big) { Stage.focus(p.id); return; } if (p.kind === 'card') pull.current = { x: e.clientX, y: e.clientY }; }, up = () => { if (pull.current) { pull.current = null; setBy({ x: 0, y: 0 }); } };
  return (
    <div className="st-piece" data-kind={p.kind} data-big={big || undefined} data-pulls={by.x || by.y ? true : undefined} style={{ width: w, height: h0 || undefined, transform: `translate(${x}px,${y}px) scale(${k})`, opacity: here ? 1 : 0, borderRadius: 24 / Math.max(k, 1) } as CSSProperties}
      onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onPointerMove={(e) => { const s = pull.current; if (s) setBy({ x: (e.clientX - s.x) / unit(), y: (e.clientY - s.y) / unit() }); }}>
      <div ref={box} className={cx(!big && 'pointer-events-none', h0 ? 'h-full' : '')}><Safe small name={p.kind}>{inside(p, big)}</Safe></div>
    </div>);
}

const Picks = ({ list, y, row }: { list: Pick[]; y: number; /** With a piece there: beside each other above the line, so they never take room from it. */ row: boolean }) => <div className="st-picks" data-row={row || undefined} style={{ top: y }}>{list.map((p, i) => <button key={p.words} type="button" style={{ animationDelay: `${0.25 + i * 0.12}s` }} onClick={() => (p.go ?? (() => dispatchEvent(new CustomEvent('kl-pick', { detail: p.words }))))()}>{p.words}</button>)}</div>;

/** `line` is where the pearl stands. */
export function Middle({ line, high }: { line: number; high: number }) {
  const { pieces, now, whole, picks, touched } = useStage(), { on, signs } = useFrame(), empty = !pieces.length && !whole, first = pieces.length === 1 && !touched;
  useEffect(() => { const c = document.documentElement.classList; c.toggle('st-on', on && !whole && !signs); return () => c.remove('st-on'); }, [on, whole, signs]);
  useEffect(() => { const f = () => { Stage.clear(); }, g = (e: Event) => { const t = (window as unknown as { klTalk?: { get(): { state: string }; type(w: string): Promise<unknown> } }).klTalk; if (t && t.get().state !== 'rest') void t.type((e as CustomEvent<string>).detail); else visit(1); }; addEventListener('kl-empty', f); addEventListener('kl-pick', g); return () => { removeEventListener('kl-empty', f); removeEventListener('kl-pick', g); }; }, []);
  if (!on || signs) return null;
  const small = pieces.filter((p) => whole || p.id !== now), /** Room for the invitation, and it stays free after it: nothing moves under his finger. */ end = line - (pieces.length === 1 ? 420 : 220), start = TOP + (small.length ? SMALL + 30 : 0), room = end - start, each = small.length ? Math.min(300, (W - (small.length - 1) * 30) / small.length) : 0;
  const bigAt = (w: number, h: number) => { const k = Math.min(W / w, room / h); return { x: 540 - (w * k) / 2, y: start + (room - h * k) / 2, k }; }, smallAt = (i: number) => (w: number, h: number) => { const k = Math.min(each / w, SMALL / h), all = small.length * each + (small.length - 1) * 30; return { x: 540 - all / 2 + i * (each + 30) + (each - w * k) / 2, y: TOP + (SMALL - h * k) / 2, k }; };
  return createPortal(
    <section className="fr-place st" data-part="stage" style={{ top: 0, height: high }}>
      <p className="st-want" data-on={empty || undefined} style={{ top: line - 320 }}>Tell me what you want.</p>
      {/* the thread: from the ones before down to the big one, and on to the pearl where no words are in between */}
      {small.length > 0 && <i className="st-thread" key={`a${whole}`} style={{ top: TOP + SMALL / 2, height: (whole ? 670 : start + 80) - TOP - SMALL / 2 }} />}
      {pieces.length > 0 && !whole && small.length > 0 && !picks.length && <i className="st-thread" key="b" style={{ top: end - 80, height: line - 70 - end + 80 }} />}
      {small.length > 1 && <i className="st-across" style={{ top: TOP + SMALL / 2, left: 540 - ((small.length - 1) * (each + 30)) / 2, width: (small.length - 1) * (each + 30) }} />}
      {pieces.map((p) => <One key={p.id} p={p} big={!whole && p.id === now} from={line} place={!whole && p.id === now ? bigAt : smallAt(small.indexOf(p))} />)}
      <p className="st-real" data-on={(!whole && first) || undefined} style={{ top: line - 370 }}>It’s real. Touch it.</p>
      {picks.length > 0 && <Picks key={picks.map((p) => p.words).join()} list={picks} row={!empty} y={empty ? line + 200 : line - 200} />}
    </section>, document.documentElement);
}
