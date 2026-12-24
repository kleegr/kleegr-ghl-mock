/**
 * Three ways to arrange the whole tall touchscreen, 1080 x 1920. Only to look at and choose (branch tall-1): the pages, the people,
 * the automations and the assistant are the real ones, nothing of them is changed. window.kleegrTall = 1, 2 or 3 before the page starts.
 *   1  He holds the customer's phone: his system on top, a phone as big as he can press at hand height, and what happened beside it.
 *   2  He talks to it: the assistant at eye level, the businesses to press under it, his system where the hands are.
 *   3  Everything at once: three real pages over each other that all move at the same time, and everything to press at one place below.
 */
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Calendar, Check, FileSignature, ListChecks, MessageCircle, MessagesSquare, Receipt, Send, Star, Table2, Target, Ticket, Users, type LucideIcon } from 'lucide-react';
import { templates } from '@/data/industries/templates';
import { pickBusiness } from '@/templates/Row';
import { icon } from '@/parts/icons';
import { useStore } from '@/store/useStore';
import { isMade } from '@/store/base';
import { things, type Tile } from '@/modules/watch/director';
import { closing } from '@/modules/close';
import { QrArt } from '@/modules/office/QrArt';
import { Phone } from '@/people/Phone';
import { useLive } from '@/people/live';
import { useShow } from '@/show/player';
import { cx } from '@/utils';
import './tall.css';

export const way = (): number => Number((window as { kleegrTall?: number }).kleegrTall) || 0;

/** One tap and the whole system is that business. Words and a sign, no pictures. */
export function Trades({ className }: { className?: string }) {
  const now = useStore((s) => s.plan.kit), list = templates();
  return <nav aria-label="Pick a business" data-tour="templates" className={cx('tl-trades', className)}>{list.map((t) => { const I = icon(t.icon), on = t.key === now || !!t.also?.some((a) => a.key === now); return <button key={t.key} type="button" data-trade={t.key} aria-pressed={on} onClick={() => { if (!on) pickBusiness(t.key); }}><I size={24} strokeWidth={1.9} /><span>{t.short}</span></button>; })}</nav>;
}

/** The free demo: always there, never in the way. The code opens the real page on his own phone, a press opens it here. */
export function FreeDemo({ size, className }: { size: number; className?: string }) {
  return <button type="button" data-tour="tall.demo" onClick={() => closing.open({ way: 'code' })} className={cx('tl-demo', className)}><span className="tl-code"><QrArt words="https://kleegr.com/show" size={size} /></span><span className="min-w-0"><b>Book your free demo</b><span>Get a $1,000 credit</span></span></button>;
}

const SIGN: Record<Tile, LucideIcon> = { contacts: Users, board: Target, calendar: Calendar, talk: MessageCircle, tasks: ListChecks, bell: Bell, invoices: Receipt, reviews: Star, papers: FileSignature, tickets: Ticket, list: Table2, crowd: MessagesSquare, mate: MessageCircle, draft: Send };
/** What his system did by itself since this customer last did something. Read out of the store, so it stands on the pages too. */
export function useHappened() {
  const id = useLive((s) => s.phone?.contactId), s = useStore();
  return useMemo(() => {
    const mine = new Set(s.conversations.filter((c) => c.contactId === id).map((c) => c.id)), first = s.messages.filter((m) => mine.has(m.conversationId) && m.direction === 'inbound' && isMade(m.id)).map((m) => +new Date(m.createdAt)).sort((a, b) => a - b)[0]; if (!id || !first) return [];
    const c = s.contacts.find((x) => x.id === id); return things(s, { contactId: id, since: first - 5, fresh: isMade(id), who: `${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim(), paidId: undefined });
  }, [id, s.runs, s.messages, s.papers, s.crowds, s.opportunities]); // eslint-disable-line react-hooks/exhaustive-deps
}

function Happened({ most }: { most: number }) {
  const l = useHappened(), show = l.slice(-most);
  return <ol className="tl-did">{show.map((x) => { const I = SIGN[x.tile]; return <li key={`${x.n}${x.did}`} className="watch-new"><i><I size={26} /></i><span>{x.did}</span><Check size={26} strokeWidth={3} className="shrink-0 text-good" /></li>; })}</ol>;
}

/** The big words that can be read from the aisle. They come from the scene that plays; when he plays himself, from what just happened. */
export function useLine(rest: string) {
  const { mode, line } = useShow(), said = (window as { kleegrLine?: string }).kleegrLine, n = useHappened().length, [, again] = useState(0);
  useEffect(() => { const f = () => again((x) => x + 1); addEventListener('kl-line', f); return () => removeEventListener('kl-line', f); }, []);
  return mode === 'plays' ? line || rest : said || (n ? `${n} ${n === 1 ? 'thing' : 'things'} happened. Nobody touched it.` : rest);
}

/** The customer's phone. When it's his: he writes, signs and pays with his own finger. */
function BigPhone({ zoom }: { zoom: number }) {
  const at = useLive((s) => s.phone), mine = useLive((s) => s.mine), who = useStore((s) => s.contacts.find((c) => c.id === at?.contactId)), any = useStore((s) => s.contacts[0]), c = who ?? any;
  if (!c) return null;
  return <div className="tl-phone" style={{ zoom }}><Phone contactId={c.id} />{mine === c.id && <span className="sr-only">That's you</span>}</div>;
}

function One() {
  const at = useLive((s) => s.phone), mine = useLive((s) => s.mine), c = useStore((s) => s.contacts.find((x) => x.id === at?.contactId)), line = useLine('Text the business. Look up.'), n = useHappened().length;
  return (
    <>
      <Trades className="tl1-trades" />
      <div className="tl1-low">
        <div className="tl1-left"><p className="tl1-who">{c ? (mine === c.id ? <>You are <b>{c.firstName}, the customer</b></> : <><b>{c.firstName} {c.lastName}</b>, a customer</>) : 'The customer'}</p><BigPhone zoom={1.3} /></div>
        <div className="tl1-right"><h1 key={line} className="tl-line">{line}</h1>{n > 0 && <Happened most={3} />}</div>
        <FreeDemo size={92} className="tl1-demo" />
      </div>
    </>
  );
}
function Two() { return <><Trades className="tl2-trades" /><div className="tl2-foot"><FreeDemo size={104} /></div></>; }
function Three() { const line = useLine('One customer writes. Everything moves.'); return <><header className="tl3-top"><h1 key={line} className="tl-line">{line}</h1></header><Trades className="tl3-trades" /><FreeDemo size={150} className="tl3-demo" /></>; }

export function Tall() {
  const [n] = useState(way);
  useLayoutEffect(() => { if (!n) return; const c = document.documentElement.classList; c.add('kl-t', `kl-t${n}`); dispatchEvent(new Event('resize')); return () => c.remove('kl-t', `kl-t${n}`); }, [n]);
  useEffect(() => { if (n !== 1) return; useLive.setState({ stage: true }); return useLive.subscribe((s) => { if (!s.stage) useLive.setState({ stage: true }); }); }, [n]);
  if (!n) return null;
  return createPortal(<div id="kl-tall" className="kl-tall-layer">{n === 1 ? <One /> : n === 2 ? <Two /> : <Three />}</div>, document.documentElement);
}
