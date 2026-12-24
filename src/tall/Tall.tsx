/**
 * Three ways to arrange the whole tall touchscreen, 1080 x 1920. Only to look at and choose (branch tall-1): the pages, the people,
 * the automations and the assistant are the real ones, nothing of them is changed. window.kleegrTall = 1, 2 or 3 before the page starts.
 *   1  He holds the customer's phone: his system on top, a phone as big as he can press at hand height, and what happened beside it.
 *   2  Kleegr itself, a quarter bigger than on a computer, nearly the whole screen. One line to talk to below it, the rest only comes when it happens.
 *   4  Chaim's own: three parts (Three.tsx).
 *   3  Everything at once: three real pages over each other that all move at the same time, and everything to press at one place below.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import { templates } from '@/data/industries/templates';
import { pickBusiness } from '@/templates/Row';
import { useStore } from '@/store/useStore';
import { isMade } from '@/store/base';
import { things, type Thing, type Tile } from '@/modules/watch/director';
import { Line, PLACE } from '@/modules/watch/tiles';
import { hisWords } from '@/store/parts';
import { TEMPLATES } from '@/data/industries/templates';
import { closing } from '@/modules/close';
import { QrArt } from '@/modules/office/QrArt';
import { Phone } from '@/people/Phone';
import { useLive } from '@/people/live';
import { useShow } from '@/show/player';
import { cx } from '@/utils';
import logo from '@/assets/kleegr-logo.svg';
import { ThreeParts } from './Three';
import './tall.css';

export const way = (): number => Number((window as { kleegrTall?: number }).kleegrTall) || 0;

/** One tap and the whole system is that business. Plain words, no pictures. */
export function Trades({ className }: { className?: string }) {
  const now = useStore((s) => s.plan.kit), list = TEMPLATES, ready = templates(), box = useRef<HTMLElement>(null);
  useLayoutEffect(() => { const b = box.current; if (!b) return; const l = [...b.children].map((x) => (x as HTMLElement).offsetTop), rows = new Set(l).size; document.documentElement.style.setProperty('--tl-tr', `${rows * 58 + 18}px`); });
  return <nav ref={box} aria-label="Pick a business" data-tour="templates" className={cx('tl-trades', className)}>{list.map((t) => { const on = t.key === now || !!t.also?.some((a) => a.key === now); return <button key={t.key} type="button" data-trade={t.key} aria-pressed={on} onClick={() => { if (!on && ready.includes(t)) pickBusiness(t.key); }}>{t.short}</button>; })}</nav>;
}

/** The free demo: always there, never in the way. The code opens the real page on his own phone, a press opens it here. */
export function FreeDemo({ size, className }: { size: number; className?: string }) {
  return <button type="button" data-tour="tall.demo" onClick={() => closing.open({ way: 'code' })} className={cx('tl-demo', className)}><span className="tl-code"><QrArt words="https://kleegr.com/show" size={size} /></span><span className="min-w-0"><b>Book your free demo, get a $1,000 credit.</b><span>And you&apos;re in the raffle: a free interview with the influencer of your choice.</span></span></button>;
}

/** What his system did by itself since this customer last did something. Read out of the store, so it stands on the pages too. */
export function useHappened() {
  const id = useLive((s) => s.phone?.contactId), s = useStore();
  return useMemo(() => {
    const mine = new Set(s.conversations.filter((c) => c.contactId === id).map((c) => c.id)), first = [...s.messages.filter((m) => mine.has(m.conversationId) && isMade(m.id)), ...s.papers.filter((p) => p.contactId === id && isMade(p.id))].map((m) => +new Date(m.createdAt)).sort((a, b) => a - b)[0]; if (!id || !first) return [];
    const c = s.contacts.find((x) => x.id === id); return things(s, { contactId: id, since: first - 5, fresh: isMade(id), who: `${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim(), paidId: undefined });
  }, [id, s.runs, s.messages, s.papers, s.crowds, s.opportunities]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** What he can read from two steps away, with who it is: "Frank, the plumber, knows". The papers he signs himself aren't in it: that didn't happen by itself. */
export function useRows(): { tile: Tile; big: ReactNode; small: string }[] {
  const l = useHappened(), s = useStore(), id = useLive((x) => x.phone?.contactId), me = s.contacts.find((c) => c.id === id)?.firstName, words = hisWords(s) as Record<string, string>, by = new Map<Tile, Thing[]>();
  for (const x of l) if (x.tile !== 'papers') by.set(x.tile, [...(by.get(x.tile) ?? []), x]);
  return [...by].map(([tile, mine]) => {
    const x = mine[mine.length - 1], place = words[PLACE[tile].name] ?? PLACE[tile].name, plain = <Line tile={tile} mine={mine} />, after = (re: RegExp) => { const t = x.did.replace(re, ''); return t[0]?.toUpperCase() + t.slice(1); };
    if (tile === 'mate') { const c = s.contacts.find((y) => y.id === s.conversations.find((v) => v.messageIds.includes(x.ref?.id ?? ''))?.contactId), does = String(c?.customFields?.['What he does'] ?? '').toLowerCase(); return { tile, big: c ? `${c.firstName}${does ? `, the ${does},` : ''} knows` : plain, small: s.messages.find((m) => m.id === x.ref?.id)?.body ?? place }; }
    if (tile === 'bell') { const u = s.users.find((y) => y.name === s.account.owner); return { tile, big: u?.title === 'Owner' ? `${u.name.split(' ')[0]}, the owner, knows` : plain, small: after(/^[^:]{1,30} hears: /) }; }
    if (tile === 'talk') return { tile, big: me ? `${me} has an answer` : plain, small: x.did };
    if (tile === 'tasks') { const u = s.users.find((y) => y.id === s.tasks.find((t) => t.id === x.ref?.id)?.assigneeId)?.name.split(' ')[0]; return { tile, big: x.did, small: u ? `A task on ${u}'s list` : place }; }
    return { tile, big: plain, small: tile === 'list' ? after(/^New in [^:]+: /) : place };
  });
}
function Happened() {
  const l = useRows().slice(-5);
  return <ol className="tl-did">{l.map((x) => { const I = PLACE[x.tile].icon; return <li key={x.tile} className="watch-new"><i><I size={26} /></i><span>{x.big}<small>{x.small}</small></span><Check size={26} strokeWidth={3} className="shrink-0 text-good" /></li>; })}</ol>;
}

/** The big words that can be read from the aisle. They come from the scene that plays; when he plays himself, from what just happened. */
export function useLine(rest: string, own?: string) {
  const { mode, line } = useShow(), said = (window as { kleegrLine?: string }).kleegrLine, [, again] = useState(0);
  useEffect(() => { const f = () => again((x) => x + 1); addEventListener('kl-line', f); return () => removeEventListener('kl-line', f); }, []);
  return mode === 'plays' ? line || rest : said || own || rest;
}

/** The customer's phone. When it's his: he writes, signs and pays with his own finger. */
function BigPhone({ zoom }: { zoom: number }) {
  const at = useLive((s) => s.phone), mine = useLive((s) => s.mine), who = useStore((s) => s.contacts.find((c) => c.id === at?.contactId)), any = useStore((s) => s.contacts[0]), c = who ?? any;
  if (!c) return null;
  return <div className="tl-phone" style={{ zoom }}><Phone contactId={c.id} />{mine === c.id && <span className="sr-only">That's you</span>}</div>;
}

/** Only while it plays by itself. */
function Touch() { const plays = useShow((s) => s.mode === 'plays'); return plays ? <p className="tl-touch"><i />Touch it. It&apos;s yours.</p> : null; }

/** Whose screen this is. */
function Brand({ children }: { children?: ReactNode }) { return <header className="tl-brand"><img src={logo} alt="Kleegr" />{children}</header>; }

function One() {
  const at = useLive((s) => s.phone), mine = useLive((s) => s.mine), c = useStore((s) => s.contacts.find((x) => x.id === at?.contactId)), n = useRows().length, line = useLine('Text the business. Look up.', n ? `${n} ${n === 1 ? 'thing' : 'things'} happened by ${n === 1 ? 'itself' : 'themselves'}.` : undefined);
  return (
    <>
      <Brand />
      <Trades className="tl1-trades" />
      <div className="tl1-low">
        <div className="tl1-left"><p className="tl1-who">{c ? (mine === c.id ? <>You are <b>{c.firstName}, the customer</b></> : <><b>{c.firstName} {c.lastName}</b>, a customer</>) : 'The customer'}</p><BigPhone zoom={1.3} /></div>
        <div className="tl1-right"><div><h1 key={line} className="tl-line">{line}</h1><Touch /></div>{n > 0 && <Happened />}</div>
        <FreeDemo size={92} className="tl1-demo" />
      </div>
    </>
  );
}
function Two() { return <><Brand><Touch /></Brand><Trades className="tl2-trades" /><FreeDemo size={96} className="tl2-demo" /></>; }
function Three() { const l = useHappened(), at = useLive((s) => s.phone?.contactId), who = useStore((s) => { const c = s.contacts.find((x) => x.id === at); return c?.firstName || c?.lastName; }), all = ['talk', 'board', 'calendar'].every((t) => l.some((x) => x.tile === t)), line = useLine('One customer writes. Everything moves.', all && who ? `${who} is on all three pages.` : undefined); return <><Brand><Touch /></Brand><header className="tl3-top"><h1 key={line} className="tl-line">{line}</h1></header><Trades className="tl3-trades" /><FreeDemo size={112} className="tl3-demo" /></>; }

export function Tall() {
  const [n] = useState(way);
  useLayoutEffect(() => { if (!n) return; const c = document.documentElement.classList; c.add('kl-t', `kl-t${n}`); dispatchEvent(new Event('resize')); return () => c.remove('kl-t', `kl-t${n}`); }, [n]);
  useEffect(() => { if (n !== 1 && n !== 3) return; useLive.setState({ stage: true }); return useLive.subscribe((s) => { if (!s.stage) useLive.setState({ stage: true }); }); }, [n]);
  // what a small message would say stands on the pages here already
  const toasts = useStore((s) => s.toasts.length); useLayoutEffect(() => { if (n === 3 && toasts) useStore.setState({ toasts: [] }); }, [n, toasts]);
  if (!n) return null;
  return createPortal(<div id="kl-tall" className="kl-tall-layer">{n === 1 ? <One /> : n === 2 ? <Two /> : n === 3 ? <Three /> : <ThreeParts />}</div>, document.documentElement);
}
