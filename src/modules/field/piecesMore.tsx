/** Field services in pieces, what one asks for by name: the day lying down, the month, how much a worker gets and where he goes, the pictures on a request, one service with its color and sizes, and what a job's total is made of. */
import { useEffect, useState } from 'react';
import { DndContext, pointerWithin } from '@dnd-kit/core';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Clock, ImagePlus, Minus, Plus } from 'lucide-react';
import type { ID, Job, Product, User } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { canvas } from '@/canvas/state';
import { addDays, dayKey, minuteOf, startOfDay } from '@/data/hours';
import { MOST_PHOTOS } from '@/data/more/field';
import { taxNow } from '@/store/commerce';
import { breakdown, isCrew, isJob, live, load, money, visitsOn, zipAreaOf } from '@/store/fieldMath';
import { useStore } from '@/store/useStore';
import { look } from '@/assistant/people';
import { readDay } from '@/assistant/time';
import { some } from '@/assistant/which';
import { Avatar } from '@/components/ui/primitives';
import { FileLook } from '@/modules/media/Media';
import { cx } from '@/utils';
import { Face } from './bits';
import { Big, END, listEnd, NOBODY, S, str, t0, UP, useTurn, worker, type Store } from './cut';
import { requestKind, serviceKind } from './more.commands';
import { Shot } from './Photos';
import { DayBoard } from './schedule/DayBoard';
import type { Filters } from './schedule/lanes';
import { SWATCHES } from './schedule/Menu';
import { monthDays } from './schedule/MonthBoard';
import { Bar, Held, useMoves } from './schedule/moves';
import { WeekBoard } from './schedule/WeekBoard';
import { act, useField, useNow } from './useField';
import { VisitCard } from './VisitCard';
import { VisitPanel } from './VisitPanel';
import { cash, clock, first, longDay, many, nameOf, shortDay, span } from './words';
import { NEAR } from './Zips';

const show = (name: string, args: Args) => void canvas.show(name, args).catch(() => undefined), short = (n: number) => cash(n).replace(/\.00$/, '');
const HEAD = { '[data-head] b': 'font-size:24px;line-height:30px', '[data-head] span': 'font-size:16px;line-height:22px' };

/* ── the day lying down: his people down the side, the hours across, a finger pulls a visit to another hour or another worker ── */
const onDay = (s: Store, day: number, id: ID) => visitsOn(s, day, id).filter((v) => !v.anytime);
/** The first day from today on that has something for most of his people, or the one he said. */
function lineFor(a: Args, k: Kit): Args {
  const s = k.s, crew = s.users.filter(isCrew), he = worker(s, a.who), said = a.when ? readDay(str(a.when)) : undefined, today = startOfDay(Date.now()), ahead = (d: number, u: User) => onDay(s, d, u.id).filter((v) => +new Date(v.end) > Date.now()).length;
  const days = said ? [startOfDay(+said)] : Array.from({ length: 9 }, (_, i) => addDays(today, i)), best = days.map((d, i) => ({ d, n: Math.min(9, crew.reduce((t, u) => t + ahead(d, u), 0)) + crew.filter((u) => ahead(d, u)).length * 2 - i * 1.4 })).sort((x, y) => y.n - x.n)[0], l = [...crew].sort((x, y) => Number(y.id === he?.id) - Number(x.id === he?.id) || ahead(best.d, y) - ahead(best.d, x)).slice(0, 4);
  return { day: best.d, crew: crew.filter((u) => l.includes(u)).map((u) => u.id).join() };
}
const B = '[data-tour="field.dayBoard"]', LINE = {
  ...UP, [`${B} > div > .sticky`]: 'height:36px', [`${B} > div > .sticky > .sticky`]: 'font-size:0', [`${B} > div > .sticky > .relative > span`]: 'font-size:15px;top:7px', [`${B} .sticky.p-2\\.5`]: 'padding:4px;font-size:15px',
  [`${B} [data-block]`]: 'padding:5px 8px', [`${B} [data-block] > span`]: 'font-size:15px;line-height:19px', [`${B} [data-block] > span:first-child > span`]: 'font-size:17px;line-height:21px', [`${B} [data-block] svg`]: 'display:none', [`${B} [data-other]`]: 'font-size:15px;line-height:19px;height:58px;padding:5px 8px', [`${B} [data-other] svg`]: 'display:none',
  '[data-tour="field.visitCard"] .text-xs': 'font-size:15px', '[data-tour="field.visitCard"] :is(.text-13,.text-sm)': 'font-size:16px', '[data-tour="field.visitCard"] h3': 'font-size:20px', '[data-tour="field.visitCard"] .inline-grid': 'display:none',
};
const ALL: Filters = { status: 'all', area: 'all', hidden: [] };
function Lying({ day, crew, up }: { day: number; crew: string; /** the hours from top to bottom, two people beside each other */ up?: boolean }) {
  const d = useField(), now = useNow(), [picked, setPicked] = useState<ID>(), [panel, setPanel] = useState<{ id: ID; edit?: boolean } | null>(null), { drag, bar } = useMoves(d, () => setPicked(undefined)), people = crew.split(',').map((id) => d.user(id)).filter((u): u is User => !!u).slice(0, up ? 2 : 4);
  // as long as an hour has to be for the shortest visit to show its whole name; it stays that way while he pulls
  const [size] = useState(() => { const l = people.flatMap((u) => onDay(S(), day, u.id)), h = d.account.hours[new Date(day).getDay()] ?? [540, 1080], from = Math.min(h[0], ...l.map((v) => Math.floor(minuteOf(t0(v)) / 60) * 60)), to = Math.max(h[1], ...l.map((v) => minuteOf(t0(v)) + (+new Date(v.end) - t0(v)) / 6e4)), need = l.map((v) => ((d.customer(v.jobId)?.lastName.length ?? 6) * 9.4 + 20) / ((+new Date(v.end) - t0(v)) / 36e5)); if (up) return { side: 56, row: 62, from, to: Math.ceil(to / 60) * 60, hour: 41 }; return { side: 78, row: 62, from, to: Math.ceil(to / 60) * 60, hour: Math.round(Math.max(66, Math.min(132, ...(need.length ? [Math.max(...need)] : [80])))) }; });
  useTurn(day);
  if (!people.length) return NOBODY;
  return (
    <div className="grid bg-surface" data-tour="work.line"><div className="min-w-0 [grid-area:1/1]">
      <p className="flex h-[50px] items-center justify-between px-4 text-ink"><b className="text-[21px] font-semibold">{shortDay(day)}</b><span className="text-[16px] text-ink-muted">{many(people.reduce((t, u) => t + onDay(d as unknown as Store, day, u.id).length, 0), 'visit')}</span></p>
      <DndContext sensors={drag.sensors} collisionDetection={pointerWithin} onDragStart={(e) => { setPicked(undefined); drag.onDragStart(e); }} onDragMove={drag.onDragMove} onDragEnd={drag.onDragEnd} onDragCancel={drag.onDragCancel}>
        {up ? <WeekBoard d={d} days={[day]} now={now} crew={people} filters={ALL} picked={picked} what={drag.what} target={drag.target} onPick={setPicked} onDay={() => undefined} size={size} />
          : <DayBoard d={d} day={day} now={now} crew={people} filters={ALL} roads={false} picked={picked} what={drag.what} target={drag.target} onPick={setPicked} staffMenu={() => null} size={size} />}
        <Held d={d} drag={drag} big />
      </DndContext>
      <Bar {...bar} big /></div>
      {picked && d.visit(picked) && !panel && <div className="relative z-40 bg-ink/20 p-1.5 [grid-area:1/1]" onClick={() => setPicked(undefined)}><div onClick={(e) => e.stopPropagation()}><VisitCard id={picked} onClose={() => setPicked(undefined)} onOpen={(edit) => setPanel({ id: picked, edit })} /></div></div>}
      {panel && <VisitPanel id={panel.id} edit={panel.edit} onClose={() => { setPanel(null); setPicked(undefined); }} />}
    </div>
  );
}

/* ── the month, or only a week: a dot for every visit in its worker's color, and the day he presses below ── */
function Month({ day, week }: { day: number; week?: boolean }) {
  const d = useField(), [at, setAt] = useState(day), [open, setOpen] = useState(day), span7 = (t: number) => Array.from({ length: 7 }, (_, i) => addDays(startOfDay(t), i - new Date(t).getDay())), days = week ? span7(at) : monthDays(at), month = new Date(at).getMonth(), of = (t: number) => d.visits.filter((v) => live(v) && dayKey(v.start) === dayKey(t)).sort((a, b) => t0(a) - t0(b)), l = of(open), today = dayKey(Date.now()), most = week ? 6 : 3;
  const turn = (n: number) => { const x = new Date(at), t = week ? addDays(startOfDay(at), n * 7) : +new Date(x.getFullYear(), x.getMonth() + n, 1), full = week ? span7(t) : monthDays(t).filter((y) => new Date(y).getMonth() === new Date(t).getMonth()); setAt(t); setOpen(full.find((y) => dayKey(y) === today) ?? full.find((y) => of(y).length) ?? t); };
  useEffect(() => { const t = window.setTimeout(() => S().setFocus('day', `${week ? 'week' : 'month'}|${dayKey(open)}`), 350); return () => window.clearTimeout(t); }, [open]);
  return (
    <div className="bg-surface pb-3" data-tour="work.month">
      <div className="flex items-center justify-between px-3 pb-1 pt-3">{([[`The ${week ? 'week' : 'month'} before`, ChevronLeft, -1], [`The ${week ? 'week' : 'month'} after`, ChevronRight, 1]] as const).map(([label, I, n], i) => <button key={label} type="button" aria-label={label} onClick={() => turn(n)} className={cx('grid h-11 w-11 place-items-center rounded-full text-ink-strong active:bg-surface-sunken', i > 0 && 'order-3')}><I size={26} /></button>)}<b className="order-2 text-[21px] font-semibold text-ink">{week ? `${shortDay(days[0]).replace(/^\w+, /, '')} to ${shortDay(days[6]).replace(/^\w+, /, '')}` : new Date(at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b></div>
      <div className="grid grid-cols-7 px-2 text-center text-[15px] leading-6 text-ink-muted">{'SMTWTFS'.split('').map((w, i) => <span key={i}>{w}</span>)}</div>
      <div className="grid grid-cols-7 gap-y-0.5 px-2">{days.map((t) => { const n = of(t), on = dayKey(t) === dayKey(open), out = !week && new Date(t).getMonth() !== month, colors = n.map((v) => d.user(v.userIds[0])?.avatarColor ?? '#98a2b3'); return <button key={t} type="button" data-tour="work.month.day" data-day={dayKey(t)} disabled={out || !n.length} aria-pressed={on} onClick={() => setOpen(t)} className={cx('flex h-[50px] flex-col items-center justify-center rounded-xl', on ? 'bg-ink text-white' : 'text-ink', out && 'opacity-0', !n.length && !on && 'text-ink-subtle')}><span className={cx('text-[18px] leading-6', dayKey(t) === today && !on && 'font-bold text-brand-link')}>{new Date(t).getDate()}</span><span className="flex h-2.5 items-center gap-[3px]">{colors.slice(0, 4).map((c, i) => <i key={i} className={cx('h-2 w-2 rounded-full', on && 'ring-1 ring-white')} style={{ background: c }} />)}</span></button>; })}</div>
      <div className="mx-3 mt-2 border-t border-line pt-2.5">
        <button type="button" data-tour="work.month.open" disabled={!l.length} onClick={() => show('work.line', { when: dayKey(open) })} className="flex min-h-[44px] w-full items-center justify-between text-left"><b className="text-[19px] font-semibold text-ink">{shortDay(open)}</b><span className="flex items-center gap-1 text-[17px] font-medium text-brand-link">{l.length ? many(l.length, 'visit') : 'Nothing yet'}{l.length > 0 && <ChevronRight size={20} />}</span></button>
        {l.slice(0, most).map((v) => <p key={v.id} data-id={v.id} className="kl-in flex min-h-[46px] items-center gap-3 border-t border-line text-[17px] text-ink"><Face user={d.user(v.userIds[0])} size={32} /><span className="min-w-0 flex-1 truncate">{nameOf(d.customer(v.jobId))}</span><span className="shrink-0 text-ink-muted">{v.anytime ? 'Any time' : clock(v.start)}</span></p>)}
        {l.length > most && <p className="border-t border-line pt-2 text-[16px] text-ink-muted">And {l.length - most} more</p>}
      </div>
    </div>
  );
}

/* ── how much one worker gets, and where he goes ── */
const PER = ['day', 'week', 'month'] as const;
function Limits({ who }: { who: ID }) {
  const d = useField(), u = d.user(who); if (!u) return NOBODY; const l = u.limit, per = l?.per ?? 'day', own = zipAreaOf(d, who), zips = own?.zips ?? [], day0 = startOfDay(Date.now()), days = Array.from({ length: 12 }, (_, i) => addDays(day0, i)).filter((t) => d.account.hours[new Date(t).getDay()]).slice(0, 5), has = (t: number) => visitsOn(d, t, who).length, most = Math.max(4, l?.per === 'day' ? l.n : 0, ...days.map(has));
  const put = (n: number, p = per) => act().updateStaff(who, { limit: n > 0 ? { n: Math.min(99, n), per: p } : undefined }), normal = (p: (typeof PER)[number]) => (p === 'day' ? Math.max(3, ...days.map(has)) : Math.max(p === 'week' ? 15 : 60, (load(d, { ...u, limit: { n: 1, per: p } }, Date.now())?.has ?? 0) + 2)), now = l && load(d, u, Date.now());
  return (
    <div className="bg-surface pb-4" data-tour="work.limits">
      <p data-head className="flex items-center gap-3 px-4 pb-2 pt-4"><Face user={u} size={44} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{first(u)}</b><span className="block truncate text-ink-muted">Most visits</span></span></p>
      <div className="flex items-center gap-2.5 px-4"><button type="button" aria-label="One less" data-tour="work.limits.less" disabled={!l} onClick={() => put((l?.n ?? 1) - 1)} className="grid h-14 w-14 place-items-center rounded-xl border border-line-strong text-ink active:bg-surface-sunken disabled:opacity-30"><Minus size={26} /></button><b key={l?.n} className="kl-in min-w-0 flex-1 text-center text-[34px] font-semibold leading-10 text-ink">{l ? l.n : <span className="text-[21px] text-ink-muted">No limit</span>}</b><button type="button" aria-label="One more" data-tour="work.limits.more" onClick={() => put(l ? l.n + 1 : normal(per))} className="grid h-14 w-14 place-items-center rounded-xl bg-brand text-white active:opacity-90"><Plus size={26} /></button>
        <button type="button" data-tour="work.limits.per" disabled={!l} onClick={() => { const n = PER[(PER.indexOf(per) + 1) % 3]; put(normal(n), n); }} className="h-14 w-[104px] rounded-xl bg-surface-sunken text-[18px] font-semibold text-ink-strong disabled:opacity-40">a {per}</button></div>
      {per === 'day' ? <div className="grid grid-cols-5 gap-2 px-4 pt-3.5">{days.map((t) => { const n = has(t), full = !!l && n >= l.n; return <span key={t} data-day={dayKey(t)} className="text-center"><span className="flex h-[58px] items-end justify-center rounded-lg bg-surface-sunken"><i className="w-full rounded-lg transition-[height] duration-300" style={{ height: `${Math.max(6, (n / most) * 100)}%`, background: full ? '#f79009' : u.avatarColor }} /></span><span className="block pt-1 text-[15px] leading-5 text-ink">{shortDay(t).slice(0, 3)}</span><b className={cx('block text-[15px] font-semibold leading-5', full ? 'text-warn' : 'text-ink-muted')}>{full ? 'Full' : l ? `${n} of ${l.n}` : n}</b></span>; })}</div>
        : now && <p className={cx('mx-4 mt-3.5 rounded-xl px-4 py-3 text-[18px] leading-6', now.full ? 'bg-warn-soft text-warn' : 'bg-surface-sunken text-ink')}>{now.has} of {now.most} this {per}{now.full ? ', full' : ''}</p>}
      <p className="px-4 pb-2 pt-4 text-[17px] font-semibold text-ink">{zips.length ? 'Goes only to' : 'Goes everywhere'}</p>
      <div className="grid grid-cols-3 gap-2 px-4">{NEAR.map(([z, towns]) => { const on = zips.includes(z); return <button key={z} type="button" aria-pressed={on} data-zip={z} onClick={() => act().onlyZips(who, on ? zips.filter((x) => x !== z) : [...zips, z])} className={cx('h-[54px] min-w-0 rounded-xl border px-1.5 text-center', on ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink')}><b className="block text-[17px] font-semibold leading-5">{z}</b><span className="block truncate text-[14px] leading-[18px] text-ink-muted">{towns.split(',')[0]}</span></button>; })}</div>
    </div>
  );
}
/** The one he named, else the one with the most to do. */
function limitsFor(a: Args, k: Kit): Args { const s = k.s, he = worker(s, a.who), days = Array.from({ length: 6 }, (_, i) => addDays(startOfDay(Date.now()), i)); return { worker: (he ?? s.users.filter(isCrew).sort((x, y) => days.reduce((n, t) => n + visitsOn(s, t, y.id).length - visitsOn(s, t, x.id).length, 0))[0])?.id }; }

/* ── a request with its pictures: a press adds one, a press on one shows it big ── */
function Pictures({ id }: { id: ID }) {
  const d = useField(), r = d.requests.find((x) => x.id === id), [big, setBig] = useState<string | null>(null), c = d.contact(r?.contactId), l = r?.photos ?? []; if (!r || !c) return NOBODY; const full = l.length >= MOST_PHOTOS;
  return (
    <div className="bg-surface p-4" data-tour="work.photos">
      <p data-head className="flex items-center gap-3"><Avatar name={nameOf(c)} size="lg" /><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{nameOf(c)}</b><span className="block truncate text-ink-muted">{r.title}</span></span><span key={l.length} className="kl-in shrink-0 text-ink-muted">{l.length} of {MOST_PHOTOS}</span></p>
      {big ? <button type="button" data-tour="work.photos.back" onClick={() => setBig(null)} className="kl-in mt-3.5 block w-full overflow-hidden rounded-xl text-left"><Shot photo={big} about={r.title} height={214} bare /><span className="flex items-center gap-2 pt-2.5 text-[18px] font-medium text-ink"><ArrowLeft size={20} />{big.startsWith('data:') ? 'The picture' : big}</span></button>
        : l.length ? <div className="mt-3.5 grid grid-cols-3 gap-2">{l.slice(0, 9).map((p, i) => <button key={p + i} type="button" aria-label={p} data-tour="work.photos.one" onClick={() => setBig(p)} className="kl-in relative block overflow-hidden rounded-xl"><Shot photo={p} about={r.title} height={l.length > 6 ? 72 : 104} bare />{i === 8 && l.length > 9 && <span className="absolute inset-0 grid place-items-center bg-ink/60 text-[22px] font-semibold text-white">+{l.length - 8}</span>}</button>)}</div>
        : <p className="mt-3.5 rounded-xl bg-surface-sunken px-4 py-9 text-center text-[18px] leading-6 text-ink-muted">No pictures yet</p>}
      {!big && <div className="pt-4">{full ? <p className="kl-in flex h-[58px] items-center justify-center gap-2.5 rounded-xl bg-good-soft text-[20px] font-semibold text-good"><Check size={24} strokeWidth={3} />Ten, that&apos;s all that fit</p> : <Big tour="work.photos.add" onClick={() => act().addPhoto(r.id)}><span className="flex items-center justify-center gap-2.5"><ImagePlus size={24} />Add a photo</span></Big>}</div>}
      {!big && l.length > 0 && !r.jobId && <button type="button" data-tour="work.photos.job" onClick={() => show('work.request', { who: c.id, request: r.id })} className="mt-2 h-12 w-full text-[18px] font-semibold text-brand-link">Go on with the request</button>}
    </div>
  );
}
const photosFor = (a: Args, k: Kit): Args => { const s = k.s, w = str(a.which ?? a.who), said = s.requests.find((r) => r.id === a.request) ?? (() => { if (!w) return undefined; try { return some(requestKind(s), w)[0]; } catch { return undefined; } })() ?? (w ? s.requests.find((r) => r.contactId === look(w, s.contacts).hit?.id) : undefined), l = s.requests.filter((r) => r.status !== 'converted' && r.status !== 'archived'), r = said ?? [...l].sort((x, y) => Number((y.photos?.length ?? 0) > 0) - Number((x.photos?.length ?? 0) > 0) || +new Date(y.createdAt) - +new Date(x.createdAt))[0]; if (r) k.person(r.contactId); return { request: r?.id }; };

/* ── one service, as a customer sees it, with its color and its sizes ── */
function Service({ id }: { id: ID }) {
  const [had] = useState(() => new Set(S().products.map((p) => p.id))), all = useStore((s) => s.products), files = useStore((s) => s.files), color = useStore((s) => s.account.color), p: Product | undefined = all.find((x) => !had.has(x.id) && x.kind === 'service') ?? all.find((x) => x.id === id), [size, setSize] = useState<ID>(); if (!p) return NOBODY;
  const z = p.sizes?.find((x) => x.id === size) ?? p.sizes?.[0], pics = files.filter((f) => f.kind === 'picture' && !/^logo/i.test(f.name)), pic = pics.find((f) => f.id === p.photo), dye = p.color ?? color, next = () => act().updateProduct(p.id, { photo: pics[(pics.findIndex((f) => f.id === p.photo) + 1) % Math.max(1, pics.length)]?.id });
  return (
    <div className="bg-surface pb-4" data-tour="work.service">
      <button type="button" data-tour="work.service.photo" disabled={!pics.length} onClick={next} className="relative block w-full text-left">{pic ? <span key={pic.id} className="kl-in block"><FileLook f={pic} height={150} /></span> : <span className="block h-[110px] transition-colors duration-500" style={{ background: `${dye}33` }} />}{pics.length > 0 && <span className="absolute bottom-3 right-3 flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[16px] font-semibold text-ink shadow-card"><ImagePlus size={19} />{pic ? 'Another picture' : 'Add a picture'}</span>}</button>
      <div className="flex items-start gap-3 px-4 pt-4"><i className="mt-1 h-12 w-1.5 shrink-0 rounded-full transition-colors duration-500" style={{ background: dye }} /><span className="min-w-0 flex-1"><b className="block text-[23px] font-semibold leading-[29px] text-ink">{p.name}</b><span className="flex items-center gap-2 text-[17px] leading-6 text-ink-muted"><Clock size={17} />{span(z?.minutes ?? p.minutes ?? 60)}{p.category && !/^services?$/i.test(p.category) ? `, ${p.category}` : ''}</span></span><b key={z?.price ?? p.price} className="kl-in shrink-0 text-[26px] font-semibold leading-[30px] text-ink">{(z?.price ?? p.price) ? short(z?.price ?? p.price) : 'Free'}</b></div>
      {p.sizes?.length ? <div className="flex flex-wrap gap-2 px-4 pt-3.5">{p.sizes.slice(0, 4).map((x) => <button key={x.id} type="button" aria-pressed={x.id === z?.id} onClick={() => setSize(x.id)} className={cx('h-12 min-w-[84px] flex-1 truncate rounded-full px-3 text-[17px] font-semibold', x.id === z?.id ? 'bg-ink text-white' : 'bg-surface-sunken text-ink-strong')}>{x.name}</button>)}</div>
        : <button type="button" data-tour="work.service.sizes" onClick={() => act().updateProduct(p.id, { sizes: [['Small', 0.8], ['Medium', 1], ['Large', 1.4]].map(([name, by], i) => ({ id: `sz_${p.id}_${i}`, name: String(name), price: Math.round((p.price * Number(by)) / 5) * 5, minutes: Math.max(15, Math.round(((p.minutes ?? 60) * Number(by)) / 15) * 15) })) })} className="mx-4 mt-3.5 h-12 rounded-full bg-surface-sunken px-5 text-[17px] font-semibold text-ink-strong">Small, medium, large</button>}
      <div className="grid grid-cols-6 gap-3 px-4 pt-4">{SWATCHES.map(([c, name]) => <button key={c} type="button" aria-label={name} aria-pressed={c === dye} data-tour="work.service.color" onClick={() => act().updateProduct(p.id, { color: c })} className="grid h-11 place-items-center rounded-xl text-white" style={{ background: c }}>{c === dye && <Check size={24} strokeWidth={3} />}</button>)}</div>
    </div>
  );
}
const serviceFor = (a: Args, k: Kit): Args => { const s = k.s, w = str(a.which ?? a.name ?? a.what), l = s.products.filter((p) => p.kind === 'service'), did = (id: ID) => s.jobs.filter((j) => j.lines.some((x) => x.productId === id)).length /* the one they do most */; let hit: Product | undefined; try { hit = w ? some(serviceKind(s), w)[0] : undefined; } catch { /* he hears it from the command */ } return { service: (hit ?? l.filter((p) => p.price > 0 && (p.minutes ?? 60) <= 240 && !/\blook/i.test(p.name)).sort((x, y) => did(y.id) - did(x.id))[0] ?? l[0])?.id }; };

/* ── what a job's total is made of ── */
/** A part that isn't on this job yet, the cheaper ones first. */
const partFor = (l: Product[], j: Job) => l.filter((p) => p.kind !== 'service' && p.price >= 15 && !/month|year/i.test(p.name) && !j.lines.some((x) => x.productId === p.id || x.name === p.name)).sort((x, y) => x.price - y.price)[0];
function Total({ id }: { id: ID }) {
  const d = useField(), j = d.job(id), c = d.contact(j?.contactId), t = useStore((s) => s.commerce), tax = taxNow(t); if (!j || !c) return NOBODY; const b = breakdown(d, j, tax?.rate), m = money(d, j), bill = d.invoices.find((v) => j.invoiceIds.includes(v.id)), rest = j.lines.length - 5, part = bill ? undefined : partFor(d.products, j);
  return (
    <div className="bg-surface pb-4" data-tour="work.total">
      <p data-head className="px-4 pt-4"><b className="block truncate font-semibold text-ink">{nameOf(c)}</b><span className="block truncate text-ink-muted">{j.title}, {longDay(j.createdAt).replace(/, \d{4}$/, '')}</span></p>
      <div className="mx-4 mt-3 border-t border-line">{j.lines.slice(0, 5).map((l) => <p key={l.id} className="flex min-h-[48px] items-center justify-between gap-4 border-b border-line py-2 text-[18px] leading-6 text-ink"><span>{l.qty > 1 ? `${l.qty} × ` : ''}{l.name}</span><span className="shrink-0 font-medium">{l.rate ? short(l.qty * l.rate) : 'Free'}</span></p>)}{rest > 0 && <p className="border-b border-line py-2 text-[16px] text-ink-muted">And {rest} more</p>}
        {part && j.lines.length < 5 && <button type="button" data-tour="work.total.part" onClick={() => act().addJobLine(j.id, { productId: part.id, name: part.name, kind: 'product', rate: part.price })} className="flex min-h-[50px] w-full items-center gap-2.5 border-b border-line text-left text-[18px] font-medium leading-6 text-brand-link"><Plus size={22} className="shrink-0" /><span className="min-w-0 flex-1">{part.name}</span><span>{short(part.price)}</span></button>}
        {b.tax > 0 && <p className="flex min-h-[44px] items-center justify-between gap-4 border-b border-line text-[17px] text-ink-muted"><span>{tax!.name}, {tax!.rate}%</span><span>{cash(b.tax)}</span></p>}
        <p className="flex items-center justify-between pt-3"><span className="text-[17px] text-ink-muted">{bill ? (m.out ? 'Still open' : 'All paid') : 'Total'}</span><b className="text-[32px] font-semibold leading-10 text-ink">{short(bill ? (m.out || m.invoiced) : b.all)}</b></p></div>
      <div className="px-4 pt-4">{bill ? bill.status === 'draft' ? <Big tour="payments.send" onClick={() => act().sendInvoice(bill.id)}>Send {bill.number}</Big> : <p className="kl-in flex h-[58px] items-center justify-center gap-2.5 rounded-xl bg-good-soft text-[20px] font-semibold text-good"><Check size={24} strokeWidth={3} />{bill.status === 'paid' ? `${bill.number} is paid` : `${bill.number} went out`}</p> : b.total > 0 ? <Big tour="field.job.invoice" onClick={() => act().invoiceJob(j.id)}>Create invoice</Big> : null}</div>
    </div>
  );
}
/** The job he means, else one with several things on it, better one that isn't billed yet. */
const tells = (j: { lines: unknown[]; invoiceIds: ID[] }) => Math.min(4, j.lines.length) * 2 + (j.invoiceIds.length ? 0 : 3), totalFor = (a: Args, k: Kit): Args => { const s = k.s, w = str(a.who), n = w.match(/\d{2,6}/)?.[0], he = w && !n ? s.contacts.find((c) => c.id === w) ?? look(w, s.contacts).hit : undefined, l = s.jobs.filter((j) => isJob(j) && !j.cancelled && j.lines.some((x) => x.rate)), j = (n ? s.jobs.find((x) => Number(x.number.replace(/\D/g, '')) === Number(n)) : undefined) ?? (he ? [...l].reverse().find((x) => x.contactId === he.id) : undefined) ?? [...l].sort((x, y) => tells(y) - tells(x))[0]; if (j) k.person(j.contactId); if (j && !w && j.lines.length === 1 && !j.invoiceIds.length) { const p = partFor(s.products, j); if (p) s.addJobLine(j.id, { productId: p.id, name: p.name, kind: 'product', rate: p.price }); } /* one line alone says nothing about a total */ return { job: j?.id }; };

export const more: Piece[] = [
  { name: 'work.line', label: 'The day', shows: 'the day lying down: his people down the side, the hours across, every visit a bar in its color', needs: { 'when?': 'which day, his words', 'who?': 'a worker who should be on it', 'as?': 'week for the seven days, standing for the hours from top to bottom' }, at: '/field-services/schedule', wide: 390, end: END,
    ready: lineFor, draw: (a) => (/week|month/i.test(str(a.as)) ? <Month key={str(a.as)} day={Number(a.day)} week={/week/i.test(str(a.as))} /> : <Lying key={`${a.day}${a.crew}${a.as}`} day={Number(a.day)} crew={str(a.crew)} up={/stand|column|vertical|normal|upright|from top|up\b/i.test(str(a.as))} />), look: LINE,
    try: 'hold a visit and pull it to another hour, or down to somebody else', for: ['schedule.view', 'schedule.save', 'schedule.tips', 'crew.color'], next: ['work.month', 'work.route', 'work.limits'] },
  { name: 'work.month', label: 'The month', shows: 'the whole month, a dot for every visit in the color of who goes', needs: { 'when?': 'this month, next month' }, at: '/field-services/schedule', wide: 384, end: END,
    ready: (a) => { const w = str(a.when).toLowerCase(), d = w && !/month/.test(w) ? readDay(w) : undefined, now = new Date(), i = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].findIndex((m) => new RegExp(`\\b${m}[a-z]*\\b(?! \\d)`).test(w)); return { day: i >= 0 ? +new Date(now.getFullYear() + (i < now.getMonth() ? 1 : 0), i, 1) : /next/.test(w) && /month/.test(w) ? +new Date(now.getFullYear(), now.getMonth() + 1, 1) : d ? startOfDay(+d) : startOfDay(Date.now()) }; },
    draw: (a) => <Month key={str(a.day)} day={Number(a.day)} />, try: 'press a day, and its visits stand below', for: ['schedule.month'], next: ['work.line', 'work.day'] },
  { name: 'work.limits', label: 'How much they get', shows: 'how many visits one worker gets at most, how full the next days are, and which ZIP codes he goes to', needs: { 'who?': 'the worker' }, at: '/field-services/services?tab=staff', wide: 384, end: listEnd('field.staff', [2, 6], 'nav.no-bar'),
    ready: limitsFor, draw: (a) => (a.worker ? <Limits key={str(a.worker)} who={str(a.worker)} /> : NOBODY), look: HEAD,
    try: 'press minus until a day is full: nobody is offered a time there any more. Or press a ZIP code', for: ['crew.limit', 'crew.change'], next: ['work.line', 'work.area', 'work.free'] },
  { name: 'work.photos', label: 'Photos', shows: 'the pictures a customer sent with what he asks for', needs: { 'who?': 'the customer' }, at: '/field-services/requests', wide: 372, end: listEnd('field.requests', [2, 3]),
    ready: photosFor, draw: (a) => (a.request ? <Pictures key={str(a.request)} id={str(a.request)} /> : NOBODY), look: HEAD,
    try: 'press Add a photo, or press one to see it big', for: ['request.photo', 'request.change', 'request.copy', 'request.estimate'], next: ['work.request', 'work.free'] },
  { name: 'work.service', label: 'A service', shows: 'one service the way a customer sees it: picture, price, how long, sizes, and its color', needs: { 'what?': 'which service' }, at: '/field-services/services?tab=services', wide: 372, end: listEnd('field.catalog', [2, 5], 'nav.no-bar'),
    ready: serviceFor, draw: (a) => (a.service ? <Service key={str(a.service)} id={str(a.service)} /> : NOBODY),
    try: 'press a color, add a picture, or give it three sizes', for: ['service.change', 'service.make', 'service.copy', 'service.link'], next: ['work.line', 'book'] },
  { name: 'work.total', label: 'What it comes to', shows: "what a job's total is made of, and the bill that comes out of it", needs: { 'who?': 'the customer, or the number of the job' }, at: '/field-services/jobs', wide: 372, end: listEnd('field.jobs', [3, 6, 7]),
    ready: totalFor, draw: (a) => (a.job ? <Total key={str(a.job)} id={str(a.job)} /> : NOBODY), look: HEAD,
    try: 'press the part with the plus and the total goes up, then Create invoice, then Send', for: ['job.total'], next: ['work.done', 'invoice.pay'] },
];
