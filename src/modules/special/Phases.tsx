/** Construction: every house as one line of steps on their days, its money under it, and what's in the way beside it. */
import { num } from '@/assistant/num';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Mine } from '@/parts/Own';
import { useFrame } from '@/frame/parts';
import { usePage } from '@/people/People';
import { ArrowRight, Check, CircleAlert, Hammer, PenLine, Stamp, Truck, X } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import type { Clash } from '@/data/industries';
import { rowsOf, type Part, type Row } from '@/data/industries/kit';
import { useStore } from '@/store/useStore';
import { cx, money as currency } from '@/utils';
import { dayWord, useTold, moveStep, newChange, passed, priceIt, stepDone, whoHasToKnow, wouldMove } from './acts';
import { press, pressMain, useSay } from './bits';
import { Columns } from './Columns';
import { keepOpen, keptOpen } from './kept';
import { useShown } from './shown';
import { Talk } from './Talk';

type D = ReturnType<typeof rowsOf>;
const FROM = -14, DAYS = 49, at = (day: number) => `${Math.min(100, Math.max(0, ((day - FROM) / DAYS) * 100))}%`;
const LOOK: Record<string, string> = { Done: 'bg-good-soft text-good border-transparent', Working: 'bg-brand text-brand-fg border-brand', Set: 'bg-brand-soft text-brand-link border-brand-line', Waiting: 'bg-warn-soft text-warn border-warn border-dashed', 'Not set yet': 'bg-surface text-ink-gray border-line-strong border-dashed' };

export function Phases({ uses, clashes, below }: { uses: Record<string, string>; clashes: Clash[]; below?: Part[] }) {
  const lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), focus = useStore((s) => s.focus);
  const d = useMemo(() => rowsOf(useStore.getState()), [lists, contacts]); // eslint-disable-line react-hooks/exhaustive-deps
  const sites = d.rows(uses.sites), steps = d.rows(uses.steps), pays = d.rows(uses.payments), badRow = (id: string) => clashes.some((c) => c.records.some((r) => r.id === id));
  const outside = focus?.kind === 'row' ? sites.find((s) => s.id === focus.id)?.Job ?? steps.find((s) => s.id === focus.id)?.Job : undefined, [picked, setPicked] = useState<string>(), [kept] = useState(keptOpen);
  const job = String(picked ?? outside ?? sites.find((s) => s.Job === kept)?.Job ?? steps.find((s) => badRow(s.id))?.Job ?? sites[0]?.Job ?? ''), open = sites.find((s) => s.Job === job); keepOpen(job);
  const lit = useShown((q) => q.n); useEffect(() => { const f = sites.find((s) => s.id === useShown.getState().ids[0]); if (f) setPicked(String(f.Job)); }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps
  const weeks = Array.from({ length: Math.ceil(DAYS / 7) }, (_, i) => { const t = new Date(); t.setDate(t.getDate() + FROM + i * 7); return { at: FROM + i * 7, words: t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }; });
  // the tall screen with a narrow middle has no room beside the houses: what's open stands right under its own line then
  const { W } = usePage(), booth = useFrame((s) => s.on) && W < 1280, side = open && <Beside key={job} s={open} d={d} uses={uses} steps={steps.filter((x) => x.Job === job)} pays={pays.filter((p) => p.Job === job)} bad={badRow} close={() => setPicked(undefined)} />;
  return (
    <Columns wide below={below} side={!booth && side}>
      <div className="overflow-x-auto">
        <div className="min-w-[640px] space-y-3">
          <div data-lines className="relative ml-4 mr-4 h-5 text-11 text-ink-subtle">{weeks.map((w) => <span key={w.at} className="absolute" style={{ left: at(w.at) }}>{w.words}</span>)}</div>
          {sites.map((s) => {
            const mine = steps.filter((x) => x.Job === s.Job).sort((a, b) => d.day(a.From) - d.day(b.From)), parts = pays.filter((p) => p.Job === s.Job), all = Number(s.Price) + Number(s.Changes), seen = mine.filter((x) => d.day(x.To) >= FROM && d.day(x.From) < FROM + DAYS), lanes = lanesOf(seen, d), now = mine.find((x) => x['Stands at'] === 'Working') ?? mine.find((x) => x['Stands at'] !== 'Done');
            return (
              <Fragment key={s.id}><article data-id={s.id} onClick={() => setPicked(String(s.Job))} className={cx('cursor-pointer rounded-xl border bg-surface px-4 pb-3 pt-3 shadow-xs', job === s.Job ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-line-strong')}>
                <header className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5"><h2 className="text-sm font-semibold text-ink">{String(s.Job)}</h2><span className="text-13 text-ink-gray">{now ? `${now['Stands at'] === 'Working' ? 'Now' : 'Next'}: ${String(now.Step).toLowerCase()}, ${dayWord(now.From)}` : 'All steps are done'}</span><span className="ml-auto text-sm font-semibold tabular-nums text-ink">{currency(all)}</span></header>
                <div data-lines className="relative" style={{ height: Math.max(1, lanes.count) * 30 }}>
                  {weeks.slice(1).map((w) => <span key={w.at} className="absolute inset-y-0 w-px bg-line" style={{ left: at(w.at) }} />)}
                  <span className="absolute -bottom-1 -top-1 z-0 w-0.5 bg-brand/70" style={{ left: at(0.5) }} aria-label="Today" />
                  {seen.map((x) => { const a = Math.max(FROM, d.day(x.From)), b = Math.min(FROM + DAYS, d.day(x.To) + 1), bad = badRow(x.id), out = !bad && wide(x) > b - a, look = LOOK[String(x['Stands at'])] ?? LOOK.Set; return (
                    <span key={x.id} data-id={x.id} title={`${x.Step}${x.Who ? `, ${d.name(x.Who)}` : ''}`} style={{ left: at(a), width: `max(${((b - a) / DAYS) * 100}%, ${bad ? 124 : 12}px)`, top: (lanes.of.get(x.id) ?? 0) * 30 }} className={cx('absolute flex h-[26px] items-center gap-1 rounded-md border text-11 font-medium', !out && 'overflow-hidden px-1.5', bad ? 'z-20 border-bad bg-bad-soft text-bad' : look)}>{bad && <CircleAlert className="h-3.5 w-3.5 shrink-0" />}<span className={out ? cx('absolute top-1/2 z-10 -translate-y-1/2 whitespace-nowrap rounded bg-surface px-1 text-ink-muted', left(x, a, b) ? 'right-full mr-0.5' : 'left-full ml-0.5') : 'truncate'}>{String(x.Step)}</span></span>); })}
                  {!seen.length && <p className="pt-1 text-13 text-ink-subtle">{mine.some((x) => d.day(x.From) > 0) ? `Starts ${dayWord(mine.find((x) => d.day(x.From) > 0)!.From)}` : 'Handed over'}</p>}
                </div>
                <div data-lines className="mt-2 flex h-2 overflow-hidden rounded-full bg-surface-panel">{parts.map((p) => <span key={p.id} title={`${p.Part}, ${currency(Number(p.Amount))}, ${String(p['Stands at']).toLowerCase()}`} style={{ width: `${(Number(p.Amount) / all) * 100}%` }} className={cx('border-r-2 border-white last:border-0', p['Stands at'] === 'Paid' ? 'bg-good' : p['Stands at'] === 'Late' ? 'bg-bad' : p['Stands at'] === 'Sent' ? 'bg-warn' : 'bg-line-strong')} />)}</div>
                <p data-lines className="mt-1.5 text-xs text-ink-gray">{currency(Number(s.Paid))} paid{parts.filter((p) => p['Stands at'] === 'Sent' || p['Stands at'] === 'Late').map((p) => `, ${currency(Number(p.Amount))} ${p['Stands at'] === 'Late' ? 'late' : 'sent'}`).join('')}{Number(s.Changes) ? `, ${currency(Number(s.Changes))} in signed changes` : ''}</p>
              </article>{booth && job === s.Job && side}</Fragment>
            );
          })}
        </div>
      </div>
    </Columns>
  );
}
/** How many days wide its name is, about (a day is some 17 points here). */
const wide = (x: Row) => (String(x.Step).length * 6 + 12) / 17.8;
/** Steps that touch each other stand under each other, with room for the name of a short one beside it. */
const left = (x: Row, a: number, b: number) => b - a < wide(x) && b + wide(x) > FROM + DAYS;
function lanesOf(l: Row[], d: D) { const end: number[] = [], of = new Map<string, number>(); for (const x of l) { const a = Math.max(FROM, d.day(x.From)), b = Math.min(FROM + DAYS, d.day(x.To) + 1); let i = end.findIndex((e) => e <= (left(x, a, b) ? a - wide(x) : a)); if (i < 0) i = end.push(0) - 1; end[i] = b - a >= wide(x) ? b + 0.4 : b + wide(x); of.set(x.id, i); } return { of, count: end.length }; }

function Beside({ s, d, uses, steps, pays, bad, close }: { s: Row; d: D; uses: Record<string, string>; steps: Row[]; pays: Row[]; bad: (id: string) => boolean; close: () => void }) {
  const go = useGo(), toast = useSay(), job = String(s.Job), [change, setChange] = useState<string>(), [pricing, setPricing] = useState<string>(), changes = d.rows(uses.changes).filter((c) => c.Job === job), permits = d.rows(uses.permits).filter((p) => p.Job === job && p['Stands at'] !== 'Passed'), coming = d.rows(uses.deliveries).filter((c) => c.Job === job && c['Stands at'] !== 'Here');
  const Head = ({ children }: { children: string }) => <h4 className="px-4 pb-1 pt-3 text-13 font-semibold text-ink-gray">{children}</h4>;
  return (
    <aside data-tour="special.beside" data-talk={s.id} className="w-full rounded-xl border border-line bg-surface pb-3 shadow-xs">
      <header className="flex items-start gap-2 border-b border-line px-4 py-3"><div className="min-w-0 flex-1"><h3 className="truncate text-base font-semibold text-ink">{job}</h3><button type="button" className="text-13 text-brand-link" onClick={() => go('/contacts', ['contact', String(s.Customer)])}>{d.name(s.Customer)}</button><span className="text-13 text-ink-gray">, {String(s['Who runs it'])} runs it, we said {d.say(s['We said']).split(', ')[1]}</span></div><button type="button" aria-label="Close" onClick={close} className="rounded-md p-1 text-ink-gray hover:bg-surface-sunken xl:hidden"><X className="h-4 w-4" /></button></header>
      <dl className="grid grid-cols-3 gap-2 border-b border-line px-4 py-3 text-13">{[['Price', Number(s.Price)], ['Changes', Number(s.Changes)], ['All together', Number(s.Price) + Number(s.Changes)]].map(([k, v]) => <div key={String(k)}><dt className="text-ink-gray">{k}</dt><dd className="text-sm font-semibold tabular-nums text-ink">{currency(Number(v))}</dd></div>)}</dl>
      <div className="border-b border-line px-4 py-3">{change ? <><p className="mb-2 text-sm font-medium text-ink">{String(changes.find((c) => c.id === change)?.What ?? 'Something else than in the first price')}</p><Change job={job} row={change === 'new' ? undefined : change} is={change === 'new' ? '' : String(changes.find((c) => c.id === change)?.What ?? '')} done={(w) => { setChange(undefined); if (w) toast(w); }} /></> : <div className="flex flex-wrap gap-2">{changes.filter((c) => c['Stands at'] === 'No price yet').slice(0, 1).map((c) => <button key={c.id} type="button" data-tour="special.price" className={cx(pressMain, 'h-auto min-h-9 whitespace-normal py-1.5 text-left')} onClick={() => setChange(c.id)}>Write the price: {low(c.What)}</button>)}<button type="button" data-tour="special.change" className={changes.some((c) => c['Stands at'] === 'No price yet') ? press : pressMain} onClick={() => setChange('new')}><PenLine className="h-4 w-4" />Write a change</button></div>}<Talk place={s.id} open className="mt-3 empty:hidden" /></div>
      <div className="md:grid md:grid-cols-2 md:gap-x-4 xl:block"><div>
      <Head>Steps</Head>
      <ul className="px-2">
        {steps.map((x) => <StepLine key={x.id} x={x} s={s} d={d} wrong={bad(x.id)} />)}
      </ul>
      </div><div>
      {(permits.length > 0 || coming.length > 0) && <><Head>In the way</Head><ul className="px-4 text-sm">{permits.map((p) => <li key={p.id} data-id={p.id} className="flex items-center gap-2.5 py-1.5"><Stamp className={cx('h-4 w-4 shrink-0', bad(p.id) ? 'text-bad' : 'text-warn')} /><span className="min-w-0 flex-1"><span className="block truncate text-ink">{String(p.What)}</span><span className="block truncate text-xs text-ink-gray">{p['They come'] ? `They come ${dayWord(p['They come'])}` : 'Asked for, no day yet'}, before {low(p['Has to be there before'])}</span></span><button type="button" className={cx(press, 'h-8 px-2.5 text-xs')} onClick={() => { passed(job, String(p.What)); toast('Passed'); }}>Passed</button></li>)}{coming.map((c) => <li key={c.id} className="flex items-center gap-2.5 py-1.5"><Truck className="h-4 w-4 shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate text-ink">{String(c.What)}</span><span className="text-xs text-ink-gray">{dayWord(c.Comes)}</span></li>)}</ul></>}
      {changes.length > 0 && <><Head>Changes</Head><ul className="px-4 text-sm">{changes.map((c) => <li key={c.id} data-id={c.id} className="flex flex-wrap items-center gap-2 py-1.5"><span className="min-w-0 flex-1 text-ink">{String(c.What)}</span><span className="tabular-nums text-ink-muted">{Number(c.Price) ? currency(Number(c.Price)) : ''}</span><span className={cx('rounded-full px-2 py-0.5 text-11 font-semibold', c['Stands at'] === 'Signed' ? 'bg-good-soft text-good' : c['Stands at'] === 'He said no' ? 'bg-surface-panel text-ink-gray' : 'bg-warn-soft text-warn')}>{String(c['Stands at'])}</span>{c['Stands at'] === 'No price yet' && (pricing === c.id ? <Change job={job} row={c.id} is={String(c.What)} done={(w) => { setPricing(undefined); if (w) toast(w); }} /> : <button type="button" className={cx(press, 'h-8 px-2.5 text-xs')} onClick={() => setPricing(c.id)}>Write the price</button>)}</li>)}</ul></>}
      <Head>Payments</Head>
      <ul className="px-4 text-sm">{pays.map((p) => <li key={p.id} data-id={p.id} className="flex items-center gap-2 py-1.5"><span className="min-w-0 flex-1"><span className="block truncate text-ink">{String(p.Part)}</span><span className="block text-xs text-ink-gray">{p['Stands at'] === 'Later' ? `Goes out after: ${low(p['Goes out after'])}` : ''}</span></span><span className="tabular-nums text-ink">{currency(Number(p.Amount))}</span><span className={cx('w-12 text-right text-xs font-semibold', p['Stands at'] === 'Paid' ? 'text-good' : p['Stands at'] === 'Late' ? 'text-bad' : p['Stands at'] === 'Sent' ? 'text-warn' : 'text-ink-subtle')}>{String(p['Stands at'])}</span></li>)}</ul>
      <Mine id={s.id} className="px-4 pt-4" />
      </div></div>
    </aside>
  );
}
/** One step of a house: done or not, who, which day, and to another day. `big`: alone on the empty screen (pieces.tsx), then the day is what one reads. */
/** Which day it is, so that one sees at once what comes first: "Thu, Jan 7". */
const dated = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
function StepLine({ x, s, d, wrong, big }: { x: Row; s: Row; d: D; wrong?: boolean; big?: boolean }) {
  const toast = useSay(), job = String(s.Job), knows = useTold((t) => (big && t.job === job ? t.l.indexOf(String(x.Who)) : -1)), st = String(x['Stands at']), done = st === 'Done', [moving, setMoving] = useState(false), from = String(x.From), [was, setWas] = useState(from), moved = big && was !== from;
  useEffect(() => { if (!big || was === from) return; const t = setTimeout(() => setWas(from), 2600); return () => clearTimeout(t); }, [big, was, from]);
  return (
    <li data-id={x.id} className={cx('rounded-lg px-2 transition-colors duration-500', big ? 'py-3' : 'py-1.5', wrong && 'bg-bad-soft', moved && 'bg-brand-soft')}>
      <div className={cx('flex items-center', big ? 'gap-3' : 'gap-2.5')}>
        <button type="button" aria-label={done ? `${x.Step} is done` : `Mark ${x.Step} as done`} disabled={done} onClick={() => { const r = stepDone(job, String(x.Step)); toast([`${x.Step}: done`, r.bill && `bill ${r.bill} went out`, r.next && `${r.next} knows`].filter(Boolean).join(', ')); }} className={cx('flex shrink-0 items-center justify-center rounded-full border', big ? 'h-7 w-7' : 'h-6 w-6', done ? 'border-good bg-good text-white' : 'border-line-strong text-transparent hover:border-good hover:text-good')}><Check className="h-3.5 w-3.5" /></button>
        <span className="min-w-0 flex-1"><span className={cx('block truncate', big ? 'text-lg' : 'text-sm', done ? 'text-ink-gray' : 'font-medium text-ink')}>{big ? short1(x.Step) : String(x.Step)}</span><span className={cx('block truncate', big ? 'text-base' : 'text-xs', wrong ? 'text-bad' : 'text-ink-gray')}>{big ? <>{x.Who && x.Who !== s.Customer ? d.first(x.Who) : ''}{knows >= 0 && <b className="ml-2 inline-block animate-pop font-semibold text-good" style={{ animationDelay: `${knows * 0.5}s`, animationFillMode: 'backwards' }}>knows</b>}</> : [x.Who && x.Who !== s.Customer ? d.name(x.Who) : '', done ? '' : dayWord(x.From), x['Waits for'] ? `waits for ${low(x['Waits for'])}` : ''].filter(Boolean).join(', ')}</span></span>
        {big ? !done && <button type="button" aria-label={`Move ${x.Step}`} onClick={() => setMoving(!moving)} className="flex shrink-0 flex-col items-end rounded-lg border border-line-strong bg-surface px-3 py-1.5">{moved && <s className="animate-pop text-13 text-ink-gray">{dated(was)}</s>}<b key={from} className={cx('text-lg font-semibold', moved ? 'animate-pop text-brand-link' : 'text-ink')}>{dated(from)}</b></button>
          : !done && <button type="button" className="rounded-md px-2 py-1 text-xs font-semibold text-ink-gray hover:bg-surface-sunken hover:text-ink" onClick={() => setMoving(!moving)}>Move</button>}
      </div>
      {moving && <Move job={job} step={String(x.Step)} done={(w) => { setMoving(false); if (w) toast(w); }} />}
    </li>
  );
}
const short1 = (x: unknown) => String(x).split(' and ')[0];
/** One house alone: what it is, and the steps that are still to come. */
export function NextSteps({ job, most = 3, uses }: { job: string; most?: number; uses: Record<string, string> }) {
  const lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), d = useMemo(() => rowsOf(useStore.getState()), [lists, contacts]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = d.rows(uses.sites).find((x) => String(x.Job) === job) ?? d.rows(uses.sites)[0]; if (!s) return null; const all = d.rows(uses.steps).filter((x) => x.Job === s.Job), l = all.filter((x) => x['Stands at'] !== 'Done' && d.day(x.From) > 0).slice(0, most);
  return <article data-id={s.id} className="bg-surface px-3 pb-3 pt-4"><h3 className="px-2 pb-2 text-xl font-semibold text-ink">{String(s.Job)}</h3><ul className="divide-y divide-line">{(l.length ? l : all.slice(-most)).map((x) => <StepLine key={x.id} x={x} s={s} d={d} big />)}</ul></article>;
}
function Change({ job, row, is = '', done }: { job: string; /** It stands on the list already. */ row?: string; is?: string; done: (words?: string) => void }) {
  const [what, setWhat] = useState(is), [price, setPrice] = useState(''), box = 'h-9 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none';
  return (
    <form className="w-full space-y-2" onSubmit={(e) => { e.preventDefault(); const n = num(price); if (!what.trim() || !n) return; if (row) priceIt(row, n); else newChange(job, what.trim(), n); done('The paper is on the customer\'s phone'); }}>
      {!row && <input autoFocus aria-label="What should be different?" value={what} onChange={(e) => setWhat(e.target.value)} placeholder="What should be different?" className={box} />}
      <div className="flex gap-2"><input autoFocus={!!row} aria-label="Price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" className={box} /><button type="submit" className={pressMain}><Hammer className="h-4 w-4" />Send to sign</button><button type="button" className={press} onClick={() => done()}>Close</button></div>
    </form>
  );
}
function Move({ job, step, done }: { job: string; step: string; done: (words?: string) => void }) {
  const [days, setDays] = useState(2), l = wouldMove(job, step, days), who = whoHasToKnow(l), d = rowsOf(useStore.getState());
  return (
    <div className="mt-2 rounded-lg border border-line bg-surface-sunken p-3 text-13">
      <div className="mb-2 flex flex-wrap gap-1.5">{[-1, 1, 2, 3, 5].map((n) => <button type="button" key={n} onClick={() => setDays(n)} className={cx('h-8 rounded-md border px-2.5 text-xs font-semibold', n === days ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong')}>{n < 0 ? 'A day sooner' : n === 1 ? 'A day' : `${n} days`}</button>)}</div>
      <ul className="space-y-1">{l.slice(0, 5).map((m) => <li key={m.step.id} className="flex items-center gap-1.5 text-ink"><span className="min-w-0 flex-1 truncate">{String(m.step.Step)}</span><span className="text-ink-gray">{short(m.step.From)}</span><ArrowRight className="h-3 w-3 text-ink-subtle" /><span className="font-semibold">{short(m.from)}</span></li>)}</ul>
      <p className="mt-2 text-ink-gray">Has to know: {who.map((w) => d.first(w.id)).join(', ')}</p>
      <button type="button" className={cx(pressMain, 'mt-2 h-8 text-xs')} onClick={() => { moveStep(job, step, days); done(`Moved, and ${who.length} texts went out`); }}>Move it and tell them</button>
    </div>
  );
}
const low = (s: unknown) => { const x = String(s); return x ? x[0].toLowerCase() + x.slice(1) : ''; }, short = (iso: unknown) => new Date(String(iso)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
