/**
 * What one message sets off, on the empty canvas: he presses Send, and from then on one thing after the other comes, big and alone. What was before
 * stands below as a small sign with a tick, a press brings it back. The same engine as the view side by side (director.ts), everything really happens in the store.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Clock, PhoneCall, RotateCcw, Send } from 'lucide-react';
import { useLive } from '@/people/live';
import { useStore } from '@/store/useStore';
import { usd } from '@/store/base';
import { crowdAnswers } from '@/store/watch';
import { Avatar } from '@/components/ui/primitives';
import { usePress } from '@/frame/steady';
import { cx } from '@/utils';
import { brief, Big, useBehind } from '@/modules/automations/near/bits';
import { nowWords, startOf, things, useWatch, watch, type Thing, type Tile } from './director';
import { isYes, PLACE, TileCard } from './tiles';
import './watch.css';
import '@/modules/automations/near/near.css';

const WIDE = 350, STAYS = 2400;
/** What's worth standing there big. The rest only gets its tick. */
const SMALL: Tile[] = ['contacts', 'bell'];
const GO: Record<string, string> = { messages: 'Send it', form: 'Sign up', call: 'Let it ring', estimate: 'Say yes', pay: 'Pay it' };

export function Chain() {
  const w = useWatch(), workflows = useStore((s) => s.workflows), runs = useStore((s) => s.runs), crowds = useStore((s) => s.crowds), messages = useStore((s) => s.messages), papers = useStore((s) => s.papers), toasts = useStore((s) => s.toasts.length);
  const wf = workflows.find((x) => x.id === w.workflowId), done = useMemo(() => things({ ...useStore.getState(), runs, workflows, crowds, messages, papers }, w), [runs, workflows, crowds, messages, papers, w.contactId, w.since, w.fresh, w.who, w.paidId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { useLive.setState({ stage: true }); return () => { useLive.setState({ stage: false, phone: null }); watch.leave(); }; }, []); useBehind('rule.sets', () => { useLive.setState({ stage: false, phone: null }); if (useWatch.getState().phase !== 'ready') watch.leave(); });
  useEffect(() => { if (toasts) useStore.setState({ toasts: [] }); }, [toasts]); // what a toast would say comes big anyway
  const { big, came, show, over } = useOneByOne(done, wf?.show?.price ? 'papers' : 'crowd'), first = w.who.split(' ')[0]; if (!wf) return <div style={{ width: WIDE, height: 200 }} />;
  const begins = !w.since, text = startOf(wf)?.kind === 'message.in' || (!!w.words && w.scene === 'messages');
  if (begins) return (
    <div data-tour="watch.chain" className="flex flex-col gap-3 bg-surface p-4" style={{ width: WIDE }}>
      <p className="flex items-center gap-3"><Avatar name={w.who} size="lg" /><span className="min-w-0"><b className="block truncate text-[20px] font-semibold leading-6 text-ink">{w.who}</b><span className="block text-[15px] leading-5 text-ink-gray">{text ? 'writes' : w.scene === 'call' ? 'is calling you' : nowWords(wf)}</span></span></p>
      {text ? <p className="w-fit max-w-full rounded-2xl rounded-tl-sm bg-[#f2f4f7] px-3.5 py-2.5 text-[18px] leading-6 text-ink">{brief(w.words, 16)}</p> : w.scene === 'call' ? <span className="near-ring mx-auto my-3 grid h-20 w-20 place-items-center rounded-full bg-good-soft text-good"><PhoneCall size={38} /></span> : w.paper ? <p className="rounded-xl border border-line px-4 py-3"><span className="block text-[15px] text-ink-gray">{w.paper.name}</span><b className="text-[34px] font-semibold leading-10 text-ink">{usd(w.paper.total)}</b></p> : w.words ? <p className="rounded-xl border border-line px-4 py-3 text-[18px] font-medium text-ink">{w.words}</p> : null}
      {w.phase === 'time' && w.shown > 0 ? <p role="status" className="near-in flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#f5f2ff] text-[19px] font-semibold tabular-nums text-[#5925dc]"><Clock size={22} />{new Date(w.shown).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' }).replace(/,? at /, ', ')}</p> : <Big on={() => { if (w.phase === 'ready' || w.phase === 'hands') void watch.start({ workflowId: wf.id, who: w.who, words: w.words, hands: true, alone: false }); }}>{text && <Send size={19} />}{GO[w.scene] ?? 'Start'}</Big>}
    </div>);
  return (
    <div data-tour="watch.chain" className="near-chain flex flex-col bg-[#f8f9fb] p-3" style={{ width: WIDE, height: 338 }}>
      {over ? <p className="near-in flex h-[42px] shrink-0 items-baseline gap-2 px-1 text-[19px] font-semibold leading-8 text-ink"><b className="text-[30px] font-semibold tabular-nums text-brand-link">{done.length > 3 && done.length}</b>{done.length < 4 ? 'All by itself' : done[done.length - 1]?.tile === 'draft' ? 'things. This one waits for you' : 'things, all by themselves'}</p>
        : <p className="flex h-[42px] shrink-0 items-center gap-2.5 px-1 pb-2.5"><Avatar name={w.who} size="sm" /><span className="min-w-0 flex-1 truncate text-[15px] leading-5 text-ink-muted"><b className="font-semibold text-ink">{first}</b> {text ? w.words : nowWords(wf)}</span></p>}
      <div className="relative min-h-0 flex-1">{big && <div key={`${big.tile}${big.n}`} className="near-in absolute inset-0">{big.n === -1 && big.tile === 'papers' ? <Prices list={wf.show?.price ?? []} /> : <Thing1 tile={big.tile} mine={done.filter((x) => x.tile === big.tile)} />}</div>}</div>
      <div className={cx('flex shrink-0 items-center gap-2 pt-3', big?.n === -1 && big.tile === 'papers' && 'hidden')}>
        {came.slice(-5).map((t) => { const I = PLACE[t].icon; return <button key={t} type="button" data-tile={t} aria-label={PLACE[t].name} aria-pressed={t === big?.tile} {...usePress(() => show(t))} className={cx('near-in relative grid h-11 w-11 shrink-0 touch-manipulation place-items-center rounded-xl border', t === big?.tile ? 'border-brand bg-brand-soft text-brand-link' : 'border-line bg-surface text-ink-muted')}><I size={21} /><span className="near-ok absolute -right-1.5 -top-1.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-[#12b76a] text-white"><Check size={12} strokeWidth={3.5} /></span></button>; })}
        {over && <button type="button" aria-label="Again" {...usePress(() => void watch.again())} className="near-in ml-auto grid h-11 w-11 shrink-0 touch-manipulation place-items-center rounded-full bg-brand text-white"><RotateCcw size={21} /></button>}
      </div>
    </div>);
}

/** Each thing stands for a moment before the next one comes, also when they happen faster than one can read. */
function useOneByOne(done: Thing[], waits: Tile) {
  const { since, phase } = useWatch(), [at, setAt] = useState(0), [picked, setPicked] = useState<Tile>(), t0 = useRef(0);
  const list = useMemo(() => done.filter((x) => !SMALL.includes(x.tile)).filter((x, i, a) => x.tile !== a[i - 1]?.tile), [done]), end = at >= list.length - 1, seen = list.slice(0, at + 1);
  useEffect(() => { setAt(0); setPicked(undefined); t0.current = performance.now(); }, [since]);
  useEffect(() => { if (end) return; const t = setTimeout(() => { t0.current = performance.now(); setPicked(undefined); setAt((x) => x + 1); }, Math.max(80, STAYS - (performance.now() - t0.current))); return () => clearTimeout(t); }, [at, end]);
  const pick = phase === 'pick' && end, now = pick ? { tile: waits, n: -1 } : seen[seen.length - 1], over = end && list.length > 0 && !pick && (phase === 'waits' || phase === 'done'), all = [...new Set([...(over ? done.filter((x) => SMALL.includes(x.tile)).map((x) => x.tile) : []), ...seen.map((x) => x.tile)])];
  return { big: picked ? { tile: picked, n: 0 } : now, came: all, show: setPicked, over };
}

function Thing1({ tile, mine }: { tile: Tile; mine: Thing[] }) {
  if (tile === 'talk') return <Said mine={mine} />; if (tile === 'crowd') return <Who mine={mine} />; return <TileCard tile={tile} mine={mine} next={false} high />;
}
const Card = ({ tile, title, children }: { tile: Tile; title: string; children: React.ReactNode }) => { const P = PLACE[tile].icon; return <section data-tile={tile} className="flex h-full flex-col overflow-hidden rounded-xl border border-brand-line bg-surface px-3.5 pb-3 pt-3 shadow-pop"><p className="flex items-center gap-2 text-[14px] font-medium leading-5 text-ink-gray"><P size={17} />{PLACE[tile].name}</p><p className="truncate text-[20px] font-semibold leading-7 text-ink">{title}</p><div className="min-h-0 flex-1 pt-2">{children}</div></section>; };
/** The one thing nobody can do for him: he says what it costs. One press, and everything after that goes by itself again. */
const Prices = ({ list }: { list: number[] }) => <div className="flex h-full flex-col gap-2.5 pt-1"><b className="px-1 text-[20px] font-semibold leading-7 text-ink">What does it cost?</b>{list.slice(0, 3).map((n) => <button key={n} type="button" data-tour={`watch.price.${n}`} {...usePress(() => watch.price(n))} className="min-h-0 flex-1 touch-manipulation rounded-xl border border-brand-line bg-surface text-[25px] font-semibold tabular-nums text-brand-link shadow-card active:bg-brand active:text-white">{usd(n)}</button>)}</div>;
/** The text that went out, alone and big. He answers, and it goes on below it: his words, and ours after that. */
function Said({ mine }: { mine: Thing[] }) {
  const w = useWatch(), id = mine[mine.length - 1]?.ref?.id, all = useStore((s) => s.messages), typing = useLive((s) => (w.contactId ? s.typing[w.contactId] !== undefined : false)), m = all.find((x) => x.id === id), talk = m ? all.filter((x) => x.conversationId === m.conversationId && !x.event && !x.draft && x.channel !== 'call') : [], after = m ? talk.slice(talk.indexOf(m) + 1) : [], his = after.find((x) => x.direction === 'inbound'), ours = his && after.slice(after.indexOf(his) + 1).find((x) => x.direction === 'outbound');
  const out = 'ml-auto rounded-br-sm bg-brand text-white', small = !!his;
  const bubble = (key: string, words: string, look: string, most: number) => <p key={key} data-said className={cx('near-in w-fit max-w-[94%] rounded-2xl px-3 py-2', small ? 'text-[15.5px] leading-[20px]' : 'text-[17px] leading-[23px]', look)}><span className="line-clamp-3">{brief(words, most)}</span></p>;
  return <Card tile="talk" title={ours ? `The AI answers ${w.who.split(' ')[0]}` : his ? `${w.who.split(' ')[0]} answered` : 'A text went out'}><div className="space-y-1.5">{!ours && bubble('m', m?.body ?? mine[mine.length - 1]?.did ?? '', out, his ? 13 : 20)}{his && bubble('h', his.body, 'rounded-bl-sm bg-[#f2f4f7] text-ink', 12)}{ours && bubble('o', ours.body, out, 9)}{typing && !his && <p aria-label={`${w.who.split(' ')[0]} is writing`} className="near-in flex h-9 w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm bg-[#f2f4f7] px-3.5">{[0, 1, 2].map((n) => <i key={n} className="near-dot h-2 w-2 rounded-full bg-ink-gray" style={{ animationDelay: `${n * 160}ms` }} />)}</p>}</div></Card>;
}
/** So many were asked at once. Only who can is worth reading: he takes one. */
function Who({ mine }: { mine: Thing[] }) {
  const s = useStore(), id = mine[mine.length - 1]?.ref?.id, c = s.crowds.find((x) => x.id === id); if (!c) return <Card tile="crowd" title="Asking around">{null}</Card>;
  const yes = crowdAnswers(c, s).filter((x) => isYes(x.answer)).slice(0, 3), of = (x: string) => s.contacts.find((y) => y.id === x), took = c.taken && of(c.taken);
  return <Card tile="crowd" title={took ? `${took.firstName} is in` : `${c.asked.length} asked${yes.length ? `, ${yes.length} can` : ''}`}><ul className="space-y-1.5">{(took ? yes.filter((x) => x.id === c.taken) : yes).map((x) => { const p = of(x.id); return <li key={x.id} data-id={x.id} className="near-in flex min-h-[46px] items-center gap-2.5 rounded-xl border border-line px-2.5"><Avatar name={`${p?.firstName} ${p?.lastName}`} size="sm" /><span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-semibold leading-5 text-ink">{p?.firstName} {p?.lastName}</b><span className="block truncate text-[14px] leading-[17px] text-ink-gray">{x.answer}</span></span>{took ? <Check size={22} strokeWidth={3} className="text-good" /> : <button type="button" onClick={() => watch.take(c.id, x.id)} className="h-9 shrink-0 touch-manipulation rounded-lg bg-good px-4 text-[16px] font-semibold text-white">Take</button>}</li>; })}</ul></Card>;
}
