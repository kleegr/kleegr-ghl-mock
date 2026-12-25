/** Kleegr's own parts, alone: a card, a talk, a paper, two steps of the board. The same components as on their pages, with only what one has to see. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '@/store/useStore';
import { factsOf } from '@/store/cardRules';
import { Avatar } from '@/components/ui/primitives';
import { Thread } from '@/components/talk/Thread';
import { Board, DealCard } from '@/modules/opportunities/components/Board';
import { PaperSheet } from '@/modules/payments/components/PaperSheet';
import { SignPad } from '@/modules/payments/components/SignPad';
import { useLive } from '@/people/live';
import type { ID, Opportunity, Pipeline, Stage } from '@/types';
import { cx, fullName } from '@/utils';

const none = () => undefined;
/** The two steps that matter for a job: where it stood when it came here, and where it goes. */
const began = new Map<ID, ID>();
export function twoSteps(o: Opportunity, p: Pipeline): Stage[] {
  const l = [...p.stages].sort((a, b) => a.order - b.order); if (!began.has(o.id)) began.set(o.id, o.stageId); const from = l.findIndex((x) => x.id === began.get(o.id)), now = l.findIndex((x) => x.id === o.stageId);
  const yes = l.findIndex((x, i) => i > from && /sign|yes|approved|booked|won|hired/i.test(x.name)), to = now !== from ? now : yes > 0 ? yes : Math.min(from + 1, l.length - 1); return [l[Math.min(from, to)], l[Math.max(from, to)]].filter((x, i, a) => x && a.indexOf(x) === i);
}
const plain = { shape: 'plain' as const, fields: ['value'], signs: [], face: false };

/** One job: who, how much, how long it waits. A touch opens it by one line: what was written down about it last. */
export function OneCard({ id }: { id: ID }) {
  const s = useStore(), [open, setOpen] = useState(false), o = s.opportunities.find((x) => x.id === id), pipeline = s.pipelines.find((p) => p.id === o?.pipelineId); if (!o || !pipeline) return null; twoSteps(o, pipeline);
  const c = s.contacts.find((x) => x.id === o.contactId), note = c?.notes?.[c.notes.length - 1]?.body;
  return <div className="cv-card" data-open={open || undefined}><DealCard pipeline={pipeline} deals={[o]} look={{ ...s.cardLook[0], ...plain }} facts={factsOf(s)} chosen={[]} onChoose={none} onOpen={() => setOpen(!open)} onContact={() => setOpen(!open)} onMove={none} deal={o} /><div className="cv-more"><p>{note || c?.phone}</p></div></div>;
}
/** Today's words with one customer. */
export function OneTalk({ id }: { id: ID }) {
  const contact = useStore((s) => s.contacts.find((c) => c.id === id)), talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), typing = useLive((x) => x.typing[id] !== undefined);
  const messages = useMemo(() => { const ids = new Set(talks.filter((c) => c.contactId === id).map((c) => c.id)), l = all.filter((m) => ids.has(m.conversationId) && !m.event && !m.draft).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)), day = new Date().toDateString(), now = l.filter((m) => new Date(m.createdAt).toDateString() === day); return now.slice(-3); }, [talks, all, id]);
  return contact ? <div className="flex flex-col pb-2"><div className="flex h-12 shrink-0 items-center gap-2.5 px-4"><Avatar name={fullName(contact)} size="sm" /><b className="text-base font-medium text-ink">{fullName(contact)}</b></div>{messages.length || typing ? <Thread contact={{ ...contact, notes: [] }} messages={messages} typing={typing} /> : <div className="h-24" />}</div> : null;
}
/** A paper, and the place for his own finger. */
export function OnePaper({ id }: { id: ID }) {
  const paper = useStore((s) => s.papers.find((x) => x.id === id)), account = useStore((s) => s.account), contact = useStore((s) => s.contacts.find((c) => c.id === paper?.contactId)), [path, setPath] = useState(''); if (!paper || !contact) return null; const name = fullName(contact);
  return <div className="px-4 pb-4 pt-4"><PaperSheet small account={account} paper={paper} customer={name} sign={<><SignPad onChange={setPath} /><button type="button" data-tour="payments.phoneSign" disabled={!path} onClick={() => useStore.getState().signPaper(paper.id, { signature: path, name })} className="mt-2.5 h-11 w-full rounded-xl bg-brand text-base font-semibold text-white disabled:opacity-35">Sign</button></>} /></div>;
}
/** Two steps side by side from the start. When the job moves, its card walks over, slowly, and everything else stands still. */
export function TwoSteps({ id }: { id: ID }) {
  const s = useStore(), box = useRef<HTMLDivElement>(null), was = useRef<DOMRect | null>(null), o = s.opportunities.find((x) => x.id === id), p = s.pipelines.find((x) => x.id === o?.pipelineId), at = o?.stageId;
  useLayoutEffect(() => {
    const e = box.current?.querySelector<HTMLElement>(`[data-tour="opportunities.card"][data-id="${id}"]`); if (!e) return; const now = e.getBoundingClientRect(), old = was.current; was.current = now;
    if (old && (Math.abs(old.x - now.x) > 4 || Math.abs(old.y - now.y) > 4)) { e.style.zIndex = '5'; const a = e.animate([{ transform: `translate(${old.x - now.x}px,${old.y - now.y}px)` }, { transform: `translate(${(old.x - now.x) * 0.5}px,${(old.y - now.y) * 0.5 - 14}px) rotate(2deg)`, offset: 0.5 }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.5,.05,.2,1)' }); void a.finished.then(() => { e.style.zIndex = ''; }).catch(() => undefined); }
  }, [at, id]);
  if (!o || !p) return null; const stages = twoSteps(o, p), deals = stages.flatMap((st) => s.opportunities.filter((x) => x.stageId === st.id).sort((a, b) => +(b.id === o.id) - +(a.id === o.id)).slice(0, 2));
  return <div ref={box} className={cx('cv-two', at !== began.get(o.id) && 'moved')} data-his={o.id}><style>{`.cv-two.moved [data-id="${o.id}"]{border-color:#7c3aed;box-shadow:0 0 0 1px #7c3aed}`}</style><Board pipeline={{ ...p, stages }} deals={deals} look={{ ...s.cardLook[0], ...plain }} facts={factsOf(s)} chosen={[]} onChoose={none} onOpen={none} onContact={none} onMove={(x, to) => s.moveOpportunity(x, to)} /></div>;
}
/** Another visitor: nothing remembered. */
export function useForget() { const who = useStore((s) => s.visitor); useEffect(() => { began.clear(); }, [who]); }
