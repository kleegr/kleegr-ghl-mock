/**
 * The middle of the tall screen while Kleegr is being built: empty ground, and on it one real piece after the other. Every piece is Kleegr's own
 * (the card of the board, the talk, a paper to sign, the board itself), only cut out and big. They lie like cards in a hand: the newest in front, of the
 * ones before only the upper edge with the name. So there's always one thing to look at, and one sees what it grew out of.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { factsOf } from '@/store/cardRules';
import { Board, DealCard } from '@/modules/opportunities/components/Board';
import { Thread } from '@/components/talk/Thread';
import { useLive } from '@/people/live';
import { Avatar } from '@/components/ui/primitives';
import { PaperSheet } from '@/modules/payments/components/PaperSheet';
import { SignPad } from '@/modules/payments/components/SignPad';
import { closing } from '@/modules/close';
import { cx, fullName } from '@/utils';
import { Build, FREE, WAITS, WANTS, WHO, useBuild, type Name } from './build';
import { Place } from './Place';

const none = () => undefined;
function Deal() {
  const s = useStore(), o = s.opportunities.find((x) => x.contactId === WHO), pipeline = s.pipelines.find((p) => p.id === o?.pipelineId); if (!o || !pipeline) return null;
  return <DealCard pipeline={pipeline} deals={[o]} look={{ ...s.cardLook[0], fields: ['value'], signs: ['call', 'chat'] }} facts={factsOf(s)} chosen={[]} onChoose={none} onOpen={none} onContact={none} onMove={none} deal={o} />;
}
/** The last words of the talk, without the tools around it. */
function Talk() {
  const contact = useStore((s) => s.contacts.find((c) => c.id === WHO)), talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), typing = useLive((x) => x.typing[WHO] !== undefined), from = useRef(Date.now() - 864e5);
  const messages = useMemo(() => { const ids = new Set(talks.filter((c) => c.contactId === WHO).map((c) => c.id)); return all.filter((m) => ids.has(m.conversationId) && !m.event && !m.draft && +new Date(m.createdAt) > from.current); }, [talks, all]);
  return contact ? <div className="flex h-full flex-col"><div className="flex h-12 shrink-0 items-center gap-2.5 px-4"><Avatar name={fullName(contact)} size="sm" /><b className="text-base font-medium text-ink">{fullName(contact)}</b></div>{messages.length || typing ? <Thread contact={{ ...contact, notes: [] }} messages={messages} typing={typing} /> : null}</div> : null;
}
/** The price on paper. He signs it with his own finger. */
function ToSign() {
  const id = useBuild((s) => s.paper), paper = useStore((s) => s.papers.find((x) => x.id === id)), account = useStore((s) => s.account), contact = useStore((s) => s.contacts.find((c) => c.id === WHO)), [path, setPath] = useState(''); if (!paper || !contact) return null; const name = fullName(contact);
  const sign = () => { useStore.getState().signPaper(paper.id, { signature: path, name }); setTimeout(() => void Build.next(), 1400); };
  return <div className="px-4 pt-3"><PaperSheet small account={account} paper={paper} customer={name} sign={<><SignPad onChange={setPath} /><button type="button" disabled={!path} onClick={sign} className="mt-2 h-10 w-full rounded-xl bg-brand text-base font-semibold text-white disabled:opacity-35">Sign</button></>} /></div>;
}
/** Only the two steps that matter to him, with their first cards: his card walks from one to the other, and one looks after it. */
function Two() {
  const s = useStore(), box = useRef<HTMLDivElement>(null), o = s.opportunities.find((x) => x.contactId === WHO), p = s.pipelines.find((x) => x.id === o?.pipelineId), over = p?.stages.find((x) => x.id === o?.stageId)?.name === WAITS[1];
  useEffect(() => { const x = box.current?.querySelector<HTMLElement>('[data-tour="opportunities.board"]'); if (over && x) x.scrollTo({ left: 384, behavior: 'smooth' }); }, [over]); if (!o || !p) return null;
  const stages = p.stages.filter((x) => WAITS.includes(x.name)), deals = stages.flatMap((st) => s.opportunities.filter((x) => x.stageId === st.id).sort((a, b) => +(b.id === o.id) - +(a.id === o.id)).slice(0, 2));
  return <div ref={box} className="h-full pt-4"><Board pipeline={{ ...p, stages }} deals={deals} look={{ ...s.cardLook[0], fields: ['value'], shape: 'plain', signs: [] }} facts={factsOf(s)} chosen={[]} onChoose={none} onOpen={none} onContact={none} onMove={(id, to) => s.moveOpportunity(id, to)} /></div>;
}

/** Its own width in Kleegr, how many times bigger (no letter under 34 high), how high in front, and how much of its upper edge stays to be seen when the next one lies on it. */
const SIZE: Record<Name, { w: number; z: number; h: number; edge: number }> = { deal: { w: 320, z: 3, h: 0, edge: 98 }, talk: { w: 384, z: 2.5, h: 660, edge: 108 }, paper: { w: 384, z: 2.5, h: 905, edge: 138 }, board: { w: 384, z: 2.5, h: 845, edge: 0 } };
function Piece({ name, all, children }: { name: Name; all: Name[]; children: ReactNode }) {
  const [here, setHere] = useState(false); useEffect(() => { const x = setTimeout(() => setHere(true), 60); return () => clearTimeout(x); }, []);
  // never more than two edges behind the one in front
  const { w, z, h } = SIZE[name], i = all.indexOf(name), back = all.length - 1 - i, shown = all.slice(Math.max(0, all.length - 3)), y = (all.length === 1 ? 110 : 0) + shown.slice(0, Math.max(0, shown.indexOf(name))).reduce((sum, x) => sum + SIZE[x].edge, 0), k = z * (1 - back * 0.035);
  return <div data-piece={name} className={cx('fr-piece', here && back < 3 && 'here', !!back && 'behind')} style={{ width: w, height: h ? h / z : undefined, zIndex: i, transform: `translate(-50%, ${here ? y : y + 120}px) scale(${here ? k : k * 0.95})` }}>{children}</div>;
}

export function Stage() {
  const { at, pieces, invites, picks, knows } = useBuild(), go = useNavigate(), n = pieces.length, who = useStore((s) => s.visitor);
  useEffect(() => { Build.clear(); }, [who]);
  useEffect(() => { const c = document.documentElement.classList; c.toggle('fr-empty', at === 'empty'); c.toggle('fr-builds', at === 'builds'); return () => c.remove('fr-empty', 'fr-builds'); }, [at]);
  useEffect(() => { if (at === 'whole') go('/opportunities'); }, [at, go]);
  useEffect(() => { if (at !== 'whole') return; document.body.addEventListener('pointerdown', Build.touched); return () => document.body.removeEventListener('pointerdown', Build.touched); }, [at]);
  const pick = (x: string) => { if (x === FREE) closing.open({ way: 'type' }); else if (x === WANTS[0] || x === 'Let her sign' || x === 'Put it together') void Build.next(); else (window as unknown as { klTalk?: { type: (t: string) => unknown } }).klTalk?.type(x); };
  return (
    <Place part="stage" className="fr-stage">
      {at === 'empty' ? <div className="fr-ask">{!knows && <p>Tap and talk</p>}<h1>Tell me what you want.</h1>{picks.map((x, i) => <button key={x} type="button" className="fr-pick" style={{ animationDelay: `${0.25 + i * 0.09}s` }} onClick={() => pick(x)}>{x}</button>)}</div>
        : <div className="fr-picks" data-n={picks.length}>{picks.map((x) => <button key={x} type="button" className={cx('fr-pick', x === FREE && 'free')} onClick={() => pick(x)}>{x}</button>)}</div>}
      {at === 'builds' && <div className="fr-pieces" onClick={() => { if (n === 1) void Build.next(); }}>{pieces.map((p) => <Piece key={p} name={p} all={pieces}>{p === 'deal' ? <Deal /> : p === 'talk' ? <Talk /> : p === 'paper' ? <ToSign /> : <Two />}</Piece>)}</div>}
      {invites && <p className={cx('fr-touch', at)}>{at === 'whole' ? 'It\'s all real. Play.' : 'It\'s real. Touch it.'}</p>}
    </Place>);
}
