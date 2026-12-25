/** The big pieces of a bill: something more or less on it, one price in three parts, the same one every month, and all that comes in by itself. The store and its actions are the ones of the real pages. */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { DAY, weekday } from '@/data/hours';
import { Switch } from '@/modules/automations/shared';
import { Big, Round, WIDE } from '@/modules/automations/near/bits';
import '@/modules/automations/near/near.css';
import { usd } from '@/store/base';
import { cut, plainName } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Invoice, InvoiceLineItem } from '@/types';
import { cx } from '@/utils';
import { cents, comes, full, monthlies, moreFor, paperOf, partsFor, splitOf } from './cast';
import { Count, stepOf, Tick, useLater, Whose } from './bits';

const mine = (id: ID) => (s: ReturnType<typeof useStore.getState>) => full(s.contacts.find((c) => c.id === id));
/** "Howard, bathroom, last bill" stands under Kevin Howard already. */
const forWhat = (v: { name?: string; lineItems: InvoiceLineItem[] }, who: string) => { const w = v.name ?? v.lineItems[0]?.name ?? '', x = w.replace(new RegExp(`^${who.split(' ').pop()}, `, 'i'), ''); return x ? x[0].toUpperCase() + x.slice(1) : w; };
const short = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** Everything that's on it has its tick. One more tick, and the sum counts up; one less, and it counts down. */
export function More({ id }: { id: string }) {
  const paper = useStore((s) => paperOf(s, id)?.v), s = useStore.getState(), who = useStore(mine(paper?.contactId ?? '')), later = useLater();
  const [rows, setRows] = useState<{ l: InvoiceLineItem; on: boolean }[]>(() => { const l = paper?.lineItems ?? []; return [...l.map((x) => ({ l: x, on: true })), ...moreFor(l).slice(0, l.length > 3 ? 1 : 2).map((x) => ({ l: x, on: false }))]; }), [by, setBy] = useState<{ n: number; id: number }>(), [touched, setTouched] = useState(false);
  // the assistant put something on it: that stands there too
  useEffect(() => { const l = paper?.lineItems ?? []; setRows((was) => { const now = was.filter((x) => x.on).map((x) => x.l), same = l.length === now.length && l.every((x, i) => x.name === now[i].name && x.unitPrice === now[i].unitPrice); return same ? was : [...l.map((x) => ({ l: x, on: true })), ...was.filter((x) => !l.some((y) => y.name === x.l.name)).map((x) => ({ ...x, on: false })).slice(0, Math.max(0, 5 - l.length))]; }); }, [paper?.lineItems]);
  if (!paper) return null; const left = rows.filter((x) => x.on).length;
  const press = (i: number) => {
    const next = rows.map((x, k) => (k === i ? { ...x, on: !x.on } : x)), items = next.filter((x) => x.on).map((x) => x.l), was = paper.total; setTouched(true); setRows(next);
    if (paperOf(s, id)?.kind === 'invoice') s.updateInvoice(id, { items }); else s.updateEstimate(id, { items }); const now = paperOf(useStore.getState(), id)!.v.total, n = Date.now(); setBy({ n: cents(now - was), id: n }); later(() => setBy((x) => (x?.id === n ? undefined : x)), 1800);
  };
  return (
    <div data-real data-tour="payments.nearMore" className="bg-surface pb-1" style={{ width: WIDE }}>
      <Whose who={who} what={forWhat(paper, who) === paper.lineItems[0]?.name && rows.length < 4 ? (paperOf(s, id)?.kind === 'estimate' ? 'The price' : 'The bill') : forWhat(paper, who)} />
      <p className="flex items-baseline gap-3 px-4 pb-2.5 pt-1 text-[42px] font-semibold leading-[50px] tracking-[-0.02em] text-ink"><Count n={paper.total} />{by && by.n !== 0 && <span key={by.id} className={cx('near-turn text-[20px] tracking-normal', by.n > 0 ? 'text-good' : 'text-ink-gray')}>{by.n > 0 ? '+' : '-'} {usd(Math.abs(by.n))}</span>}</p>
      {rows.map((x, i) => <Tick key={x.l.name + i} on={x.on} name={`${x.l.qty > 1 && x.l.qty % 1 === 0 && !/\bhours\b/.test(x.l.name) ? `${x.l.qty} x ` : ''}${x.l.name}`} side={usd(cents(x.l.qty * x.l.unitPrice))} off={x.on && left < 2} calls={!touched && !x.on && rows.findIndex((y) => !y.on) === i} press={() => press(i)} />)}
    </div>
  );
}

const SPACE = 216, LOW = 46;
const TONE = ['bg-[#155eef] text-white', 'bg-[#3b7bff] text-white', 'bg-[#b2ccff] text-[#101828]'];
/** One price. It breaks in three, he pulls the two lines between them, and the sums follow. Then the first one goes out. */
export function Thirds({ id, who: whom }: { id?: string; who?: string }) {
  const paper = useStore((s) => paperOf(s, id)?.v), invoices = useStore((s) => s.invoices), later = useLater(), s = useStore.getState(), [of, setOf] = useState<string>(), [came] = useState(() => new Set(invoices.map((v) => v.id)));
  // the assistant made them while this stands here: these are the ones
  const fresh = invoices.find((v) => v.part?.no === 1 && !came.has(v.id)); useEffect(() => { if (fresh && fresh.part!.of !== of) { setApart(false); setOf(fresh.part!.of); later(() => setApart(true), 700); } }, [fresh?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const contactId = (of && invoices.find((v) => v.part?.of === of)?.contactId) || (paper?.contactId ?? whom ?? ''), who = useStore(mine(contactId)), parts = useMemo(() => { const l = of ? invoices.filter((v) => v.part?.of === of) : splitOf(useStore.getState(), contactId); return l.sort((x, y) => x.part!.no - y.part!.no); }, [invoices, of, contactId]);
  const there = parts.length > 1, all = there ? cents(parts.reduce((t, v) => t + v.total, 0)) : paper?.total ?? 0, unit = stepOf(all), n = there ? parts.length : 3, [cutUp] = useState(() => partsFor()), NAMES = cutUp.names, AFTER = cutUp.after;
  const [sums, setSums] = useState<number[]>(() => (there ? parts.map((v) => v.total) : thirds(all))), now = useRef(sums), [apart, setApart] = useState(false), [pulls, setPulls] = useState<number>(), [pulled, setPulled] = useState(false), box = useRef<HTMLDivElement>(null);
  const put = (l: number[]) => { now.current = l; setSums(l); };
  useEffect(() => { later(() => setApart(true), 900); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // made by the assistant, or paid meanwhile: the bills themselves say how much
  useEffect(() => { if (there && pulls === undefined) put(parts.map((v) => v.total)); }, [parts]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!all) return <div data-real data-tour="payments.nearThirds" className="bg-surface" style={{ width: WIDE, height: 330 }} />;
  const share = (i: number) => (sums[i] ?? 0) / all, free = SPACE - n * LOW, height = (i: number) => LOW + free * share(i), top = (i: number) => sums.slice(0, i).reduce((t, _, k) => t + height(k), 0), first = parts[0], sent = !!first && first.status !== 'draft', paid = first?.status === 'paid';
  const move = (i: number) => (e: PointerEvent) => {
    if (pulls !== i || !box.current) return; const r = box.current.getBoundingClientRect(), y = ((e.clientY - r.top) / r.height) * SPACE, before = now.current.slice(0, i).reduce((a, b) => a + b, 0), two = now.current[i] + now.current[i + 1], least = Math.max(unit, Math.ceil((all * 0.05) / unit) * unit);
    const at = Math.round((((y - LOW * (i + 1)) / free) * all) / unit) * unit, a = Math.max(least, Math.min(two - least, cents(at - before))); if (a !== now.current[i]) put(now.current.map((x, k) => (k === i ? a : k === i + 1 ? cents(two - a) : x)));
  };
  const up = () => { if (pulls === undefined) return; setPulls(undefined); if (there) parts.forEach((v, i) => { if (v.status === 'draft' && v.total !== now.current[i]) s.updateInvoice(v.id, { items: [{ ...v.lineItems[0], unitPrice: now.current[i] }] }); }); };
  const go = () => {
    let l: Invoice[] = parts; if (!there && paper) { l = s.splitInvoice({ contactId, name: paper.name ?? 'The work', total: all, parts: now.current.map((x, i) => ({ share: x / all, label: NAMES[i].toLowerCase(), inDays: AFTER[i] })), jobId: 'jobId' in paper ? paper.jobId : undefined }); if (paperOf(s, id)?.kind === 'estimate') s.updateEstimate(paper.id, { status: 'invoiced', invoiceId: l[0].id }); else s.removeInvoice(paper.id); }
    setOf(l[0].part!.of); s.sendInvoice(l[0].id); later(() => useStore.getState().payInvoice(l[0].id, 'card'), 3400);
  };
  const day = (i: number) => (parts[i] ? (i ? short(+new Date(parts[i].dueAt)) : 'today') : i ? short(weekday(Date.now() + AFTER[i] * DAY)) : 'today'), name = (i: number) => (parts[i]?.part?.label ? parts[i].part!.label!.replace(/^./, (x) => x.toUpperCase()) : NAMES[i] ?? `Part ${i + 1}`);
  return (
    <div data-real data-tour="payments.nearThirds" className="bg-surface px-3 pb-3" style={{ width: WIDE }}>
      <div className="-mx-3"><Whose who={who} what={paper ? forWhat(paper, who) : parts[0]?.part?.label ? (parts[0].name ?? '').replace(`, ${parts[0].part.label}`, '') : (parts[0]?.name ?? '').replace(/, part 1.*$/, '')}><p className="shrink-0 text-[23px] font-semibold leading-6 tracking-[-0.02em] text-ink" data-all={all}>{usd(all)}</p></Whose></div>
      <div ref={box} className="relative mt-3 select-none" style={{ height: SPACE }}>
        {sums.map((x, i) => { const is = parts[i]; return (
          <div key={i} data-part={i + 1} className={cx('absolute inset-x-0 overflow-hidden rounded-xl', is?.status === 'paid' ? 'bg-good-soft text-good' : TONE[Math.min(2, i)])} style={{ top: top(i) + (apart ? 2 : 0), height: height(i) - (apart ? 4 : 0), borderRadius: apart ? undefined : i === 0 ? '12px 12px 0 0' : i === n - 1 ? '0 0 12px 12px' : 0, background: apart ? undefined : '#155eef', color: apart ? undefined : '#fff', transition: pulls === undefined ? 'top .45s cubic-bezier(.2,.85,.25,1), height .45s cubic-bezier(.2,.85,.25,1), background-color .4s, border-radius .4s' : undefined }}>
            <div className={cx('flex h-full items-center justify-between gap-3 px-3.5 transition-opacity duration-300', !apart && 'opacity-0')}>
              <p className="min-w-0"><span className="block truncate text-[16px] font-semibold leading-5">{name(i)}</span><span className="block text-[14px] leading-[18px] opacity-90">{is?.status === 'paid' ? 'paid' : is && is.status !== 'draft' ? 'went out' : day(i)}</span></p>
              <p className="flex shrink-0 items-center gap-2 text-[23px] font-semibold tabular-nums tracking-[-0.01em]">{usd(x)}{is?.status === 'paid' && <Check size={24} strokeWidth={3} className="near-ok" />}</p>
            </div>
          </div>); })}
        {!apart && <p className="absolute inset-0 grid place-items-center text-[40px] font-semibold tracking-[-0.02em] text-white">{usd(all)}</p>}
        {apart && sums.slice(0, -1).map((_, i) => (sent && i === 0) || (parts[i] && parts[i].status !== 'draft') ? null : (
          <div key={i} role="slider" aria-label={`The line between part ${i + 1} and part ${i + 2}`} aria-valuenow={sums[i]} aria-valuemin={0} aria-valuemax={all} tabIndex={0} data-line={i + 1}
            onPointerDown={(e) => { if (e.button > 0) return; e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the assistant's hand */ } setPulls(i); setPulled(true); }} onPointerMove={move(i)} onPointerUp={up} onPointerCancel={up}
            onKeyDown={(e) => { const d = e.key === 'ArrowDown' ? unit : e.key === 'ArrowUp' ? -unit : 0; if (!d) return; e.preventDefault(); if (now.current[i] + d > 0 && now.current[i + 1] - d > 0) put(now.current.map((x, k) => (k === i ? cents(x + d) : k === i + 1 ? cents(x - d) : x))); }}
            className="near-in absolute inset-x-0 z-10 grid h-11 cursor-ns-resize touch-none place-items-center outline-none" style={{ top: top(i + 1) - 22, transition: pulls === undefined ? 'top .45s cubic-bezier(.2,.85,.25,1)' : undefined }}>
            <span className={cx('grid h-8 w-[74px] place-items-center rounded-full border-2 border-white bg-white text-brand shadow-pop transition-transform', pulls === i && 'scale-110 bg-brand !text-white', !pulled && i === 0 && 'near-calls')}><ChevronsUpDown size={22} strokeWidth={2.6} /></span>
          </div>))}
      </div>
      <div className="mt-3">{sent ? <p className="near-in flex h-12 items-center justify-center text-[17px] font-semibold text-ink">{paid ? `The next one: ${day(1)}` : `On ${who.split(' ')[0]}'s phone`}</p> : <Big on={go}>Send the first, {usd(sums[0])}</Big>}</div>
    </div>
  );
}
/** Whole dollars, as long as the price is one. */
function thirds(all: number): number[] { if (all % 1) return cut(all, [1, 1, 1]); const a = Math.round(all / 3); return [a, a, all - 2 * a]; }

const nth = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
/** One bill that goes out by itself. He moves the day, the next three months follow, and then they go by. */
export function Monthly({ id }: { id: string }) {
  const [came] = useState(() => new Set(useStore.getState().invoices.map((x) => x.id))), v = useStore((s) => s.invoices.find((x) => x.recurring && !came.has(x.id)) ?? s.invoices.find((x) => x.id === id)), who = useStore(mine(v?.contactId ?? '')), [went, setWent] = useState(0), [touched, setTouched] = useState(false), later = useLater();
  if (!v) return null; const day = new Date(v.issuedAt).getDate(), runs = went > 0;
  const next = comes(v, 3);
  const turn = (by: 1 | -1) => { if (runs) return; setTouched(true); const to = ((day - 1 + by + 28) % 28) + 1, d = new Date(); d.setHours(10, 0, 0, 0); if (d.getDate() >= to) d.setMonth(d.getMonth() + 1, to); else d.setDate(to); d.setMonth(d.getMonth() - 1); useStore.getState().updateInvoice(v.id, { issuedAt: d.toISOString(), stoppedAt: undefined }); };
  const go = () => { if (runs) return; setTouched(true); [1, 2, 3].forEach((n) => later(() => setWent(n), 250 + (n - 1) * 1100)); later(() => setWent(4), 3300); later(() => setWent(0), 8500); };
  return (
    <div data-real data-tour="payments.nearMonthly" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Whose who={who} what={plainName(v)}><p className="shrink-0 text-[23px] font-semibold leading-6 tracking-[-0.02em] text-ink">{usd(v.total)}</p></Whose>
      <div className="mt-3 flex items-center justify-between gap-2 px-4"><Round less label="A day earlier" off={runs} on={() => turn(-1)} /><p className="text-center text-[17px] leading-6 text-ink-muted">every month, on the<span key={day} className="near-turn block text-[34px] font-semibold leading-10 tracking-[-0.02em] text-ink">{nth(day)}</span></p><Round label="A day later" off={runs} calls={!touched} on={() => turn(1)} /></div>
      <ul className="mt-3 grid grid-cols-3 gap-2 px-3">{next.map((t, i) => { const d = new Date(t), on = went > i; return (
        <li key={i} data-month={i + 1} data-went={on || undefined} className={cx('overflow-hidden rounded-xl border text-center transition-colors duration-300', on ? 'border-good bg-good-soft' : 'border-line bg-surface')}>
          <p className={cx('py-1 text-[14px] font-semibold leading-5 text-white transition-colors duration-300', on ? 'bg-good' : 'bg-brand')}>{d.toLocaleDateString('en-US', { month: 'long' })}</p>
          <p key={t} className="near-turn pt-1 text-[30px] font-semibold leading-9 text-ink">{d.getDate()}</p><p className="text-[14px] leading-[18px] text-ink-muted">{d.toLocaleDateString('en-US', { weekday: 'long' })}</p>
          <p className={cx('flex h-8 items-center justify-center gap-1 text-[14px] font-semibold', on ? 'text-good' : 'text-transparent')}>{on && <><Check size={17} strokeWidth={3} className="near-ok" />went out</>}</p>
        </li>); })}</ul>
      <div className="mt-3 px-3">{went > 3 ? <p className="near-in flex h-12 items-center justify-center text-[19px] font-semibold text-ink">3 bills, and you wrote none</p> : <Big on={go}>Let 3 months go by</Big>}</div>
    </div>
  );
}

/** What comes in by itself every month. He switches one off, and the sum says it. */
export function Regulars({ first }: { first?: string }) {
  const invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), order = useMemo(() => monthlies().sort((x, y) => Number(y.contactId === first) - Number(x.contactId === first) || Number(!!x.stoppedAt) - Number(!!y.stoppedAt) || comes(x, 1)[0] - comes(y, 1)[0]).slice(0, 4).map((v) => v.id), [first]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = order.map((id) => invoices.find((v) => v.id === id)).filter((v): v is Invoice => !!v), sum = cents(rows.reduce((t, v) => t + (v.stoppedAt ? 0 : v.total), 0)), turn = (v: Invoice, on: boolean) => useStore.getState().updateInvoice(v.id, { stoppedAt: on ? undefined : new Date().toISOString() });
  return (
    <div data-real data-tour="payments.nearRegulars" className="bg-surface pb-1" style={{ width: WIDE }}>
      <p className="px-4 pt-3.5 text-[17px] leading-6 text-ink-muted">Every month, by itself</p>
      <p className="px-4 pb-2.5 text-[42px] font-semibold leading-[50px] tracking-[-0.02em] text-ink"><Count n={sum} /></p>
      <ul>{rows.map((v) => { const on = !v.stoppedAt, name = full(contacts.find((c) => c.id === v.contactId)); return (
        <li key={v.id} data-id={v.id} className="flex min-h-[58px] items-center gap-2 border-t border-line pl-4 pr-2">
          <p className={cx('min-w-0 flex-1 transition-opacity', !on && 'opacity-45')}><span className="block truncate text-[17px] font-semibold leading-[22px] text-ink">{name}</span><span className="block truncate text-[14px] leading-[18px] text-ink-muted">{on ? `next one ${short(comes(v, 1)[0])}` : 'stopped'}</span></p>
          <span className={cx('shrink-0 text-[17px] font-semibold tabular-nums text-ink transition-opacity', !on && 'opacity-45')}>{usd(v.total)}</span>
          <span className="near-switch"><Switch on={on} onChange={(x) => turn(v, x)} label={on ? `Stop it for ${name}` : `Start it again for ${name}`} /></span>
        </li>); })}</ul>
    </div>
  );
}
