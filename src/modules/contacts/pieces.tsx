/** The customers, cut into pieces: his old Excel comes in, and everything about one of them. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, Building2, CalendarDays, Check, CheckCircle2, ChevronRight, FileSpreadsheet, KanbanSquare, MessageSquareText, Phone, Receipt, Search, X } from 'lucide-react';
import type { Company, Contact, ID } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { canvas, useCanvas } from '@/canvas/state';
import { last } from '@/canvas/list';
import { withUs } from '@/data/answers';
import { dayKey } from '@/data/hours';
import { filter } from '@/assistant/hands/office';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { hisWords } from '@/store/parts';
import { cx, fullName } from '@/utils';
import { Say } from '../ai/pieces';
import { Go, Sheet } from '../office/Big';
import { SAMPLE_IMPORT } from './data';
import { COLUMNS, excel, useExcel } from './excel';
import { any, rule, useList } from './list';
import { mergeContacts } from './merge';

const S = () => useStore.getState(), usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
/** From one piece to the next, when he presses it. */
const to = (piece: string, args: Args) => { if (useCanvas.getState().on) void canvas.show(piece, args).catch(() => undefined); };

/* ── his old Excel ── */
/** The file: he pulls it down into the box with his finger, or just presses it. */
function File() {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null), from = useRef({ x: 0, y: 0 }), over = !!at && at.y > 60;
  const up = () => { if (!at) return; setAt(null); if (at.y > 60 || Math.hypot(at.x, at.y) < 8) void excel.drop(); };
  return (
    <div className="flex h-[300px] flex-col items-center gap-5">
      <button type="button" aria-label={`Bring in ${SAMPLE_IMPORT.fileName}`} data-tour="contacts.excelFile" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY }; setAt({ x: 0, y: 0 }); }} onPointerMove={(e) => at && setAt({ x: e.clientX - from.current.x, y: e.clientY - from.current.y })} onPointerUp={up} onPointerCancel={() => setAt(null)} onClick={(e) => { if (!e.isTrusted || !e.detail) void excel.drop(); }}
        style={{ transform: at ? `translate(${at.x}px,${at.y}px) rotate(${Math.min(4, Math.abs(at.x) / 20)}deg)` : undefined, transition: at ? 'none' : 'transform .25s', touchAction: 'none' }} className="relative z-10 flex h-[76px] w-full items-center gap-4 rounded-xl border border-line bg-surface px-5 text-left shadow-pop">
        <FileSpreadsheet size={40} strokeWidth={1.6} className="shrink-0 text-[#107c41]" /><span className="min-w-0"><b className="block truncate text-lg font-semibold leading-6 text-ink">{SAMPLE_IMPORT.fileName}</b><span className="block text-base text-ink-muted">Your old list</span></span></button>
      <div className={cx('flex w-full flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-lg font-medium transition-colors', over ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-muted')}><ArrowDown size={40} strokeWidth={1.8} className={cx(!at && 'animate-bounce')} />Pull it in here</div>
    </div>);
}
function Excel() {
  const { step, found, ids } = useExcel(), all = useStore((s) => s.contacts), parts = useStore((s) => s.parts), done = found >= COLUMNS.length, came = ids.map((id) => all.find((c) => c.id === id)).filter((c): c is Contact => !!c);
  if (step === 'file') return <Sheet><File /></Sheet>;
  if (step === 'map') return (
    <Sheet><div className="h-[300px]">
      <p className="mb-1 flex text-base text-ink-muted"><span className="w-[132px]">In your file</span><span>In Kleegr</span></p>
      {COLUMNS.map(([his, ours], i) => <p key={his} className="flex h-[52px] items-center border-b border-line text-lg last:border-0"><span className="w-[104px] font-medium text-ink">{his}</span><ArrowRight size={20} className={cx('mr-2 shrink-0 transition-colors', i < found ? 'text-good' : 'text-line-strong')} />{i < found && <span className="animate-in flex flex-1 items-center justify-between font-semibold text-ink">{ours}<CheckCircle2 size={26} className="text-good" /></span>}</p>)}
      <div className={cx('mt-3 transition-opacity', !done && 'pointer-events-none opacity-0')}><Go tour="contacts.excelBring" off={!done} run={() => excel.bring()}>Bring them in</Go></div>
    </div></Sheet>);
  return (
    <Sheet><div className="h-[300px]">
      <p className="mb-1 flex items-baseline justify-between"><b className="text-xl font-semibold text-ink">{hisWords({ parts }).Contacts ?? 'Customers'}</b><Count to={all.length} from={all.length - came.length} /></p>
      {came.slice(0, 5).map((c, i) => <button key={c.id} type="button" data-id={c.id} onClick={() => to('contact.card', { who: c.id })} className="flex h-[52px] w-full items-center gap-3 border-b border-line text-left last:border-0" style={{ animation: `fade-in .35s ${0.12 + i * 0.16}s both` }}><Avatar name={fullName(c)} /><span className="min-w-0 flex-1 truncate text-lg font-medium text-ink">{fullName(c)}</span><span className="text-base text-ink-muted">{phoneWords(c.phone)}</span></button>)}
    </div></Sheet>);
}
/** The number of all his customers counts up as they come. */
function Count({ from, to: end }: { from: number; to: number }) {
  const [n, setN] = useState(from); useEffect(() => { if (n >= end) return; /* fifty count up as fast as five */ const t = setTimeout(() => setN(Math.min(end, n + Math.max(1, Math.round((end - from) / 12)))), 170); return () => clearTimeout(t); }, [n, end, from]);
  return <b className="text-xl font-semibold tabular-nums text-good">{n}</b>;
}

/* ── everything about one ── */
const ago = (iso: string) => { const a = new Date(), d = new Date(iso); a.setHours(0, 0, 0, 0); const n = Math.ceil((+a - +d) / 864e5); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
/** What stands about somebody in the four corners of Kleegr: the last words, the open job, the money, the next visit. */
function known(id: ID) {
  const s = S(), talks = new Set(s.conversations.filter((c) => c.contactId === id).map((c) => c.id)), said = s.messages.filter((m) => talks.has(m.conversationId) && !m.event && !m.draft && !m.callId && m.body?.trim()).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const bills = s.invoices.filter((v) => v.contactId === id && v.status !== 'draft'), open = bills.filter((v) => ['sent', 'viewed', 'overdue', 'partial'].includes(v.status)), paid = bills.filter((v) => v.status === 'paid').reduce((n, v) => n + v.total, 0);
  return { words: said.find((m) => m.direction === 'inbound') ?? said[0], deal: s.opportunities.filter((o) => o.contactId === id).sort((a, b) => +(b.status === 'open') - +(a.status === 'open'))[0], bills, owes: open.reduce((n, v) => n + dueOf(v), 0), paid, next: s.appointments.filter((a) => a.contactId === id && a.status !== 'cancelled' && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0] };
}
/** Whom to show when nobody was named: the one with the most to tell. */
const best = (k: Kit): ID => { let top = k.s.contacts[0]?.id ?? '', most = -1; for (const c of k.s.contacts) { const x = known(c.id), n = +!!x.words * 2 + +(x.deal?.status === 'open') * 2 + +(x.owes > 0) + +(x.paid > 0) + +!!x.next; if (n > most) { most = n; top = c.id; } } return top; };
function Line({ icon, head, sub, tone, run, right }: { icon: ReactNode; head: ReactNode; sub: ReactNode; tone?: 'good' | 'bad'; run: () => void; right?: ReactNode }) {
  return <button type="button" onClick={run} className="flex min-h-[72px] w-full items-center gap-4 border-t border-line py-2.5 text-left"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink-strong">{icon}</span><span className="min-w-0 flex-1"><span className="line-clamp-2 text-lg font-medium leading-6 text-ink">{head}</span><span className={cx('block truncate text-base leading-5', tone === 'good' ? 'font-medium text-good' : tone === 'bad' ? 'font-medium text-bad' : 'text-ink-muted')}>{sub}</span></span>{right ?? <ChevronRight size={22} className="shrink-0 text-ink-gray" />}</button>;
}
function Everything({ id }: { id: ID }) {
  const s = useStore(), c = s.contacts.find((x) => x.id === id); if (!c) return null; const x = known(id), step = x.deal && s.pipelines.find((p) => p.id === x.deal!.pipelineId)?.stages.find((q) => q.id === x.deal!.stageId)?.name;
  const lines = [
    x.words && <Line key="w" icon={<MessageSquareText size={22} />} head={x.words.body} sub={`${x.words.direction === 'inbound' ? c.firstName || c.lastName : 'You'}, ${ago(x.words.createdAt)}`} run={() => to('talk', { who: id })} />,
    x.deal && <Line key="d" icon={<KanbanSquare size={22} />} head={x.deal.name.replace(new RegExp(`^${c.lastName},\\s*`), '').replace(/^./, (q) => q.toUpperCase())} sub={`${x.deal.monetaryValue ? `${usd(x.deal.monetaryValue)}, ` : ''}${step ?? ''}`} run={() => to('deal.card', { who: id })} />,
    x.bills.length > 0 && <Line key="b" icon={<Receipt size={22} />} head={x.owes ? `${usd(x.owes)} open` : `${usd(x.paid)} paid`} tone={x.owes ? undefined : 'good'} sub={x.owes ? (x.paid ? `${usd(x.paid)} paid` : 'Not paid yet') : 'Nothing open'} run={() => to('invoice.card', { who: id })} />,
    x.next && <Line key="n" icon={<CalendarDays size={22} />} head={x.next.title} sub={new Date(x.next.startTime).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' })} run={() => to('day', { when: dayKey(+new Date(x.next!.startTime)), who: id })} />,
  ].filter(Boolean).slice(0, 3);
  return (
    <Sheet className="!pb-2.5">
      <p className="flex items-center gap-4 pb-4"><Avatar name={fullName(c)} size="lg" /><span className="min-w-0 flex-1"><b className="block truncate text-2xl font-semibold leading-8 text-ink">{fullName(c)}</b><span className="block text-lg leading-6 text-ink-muted">{phoneWords(c.phone)}</span></span></p>
      {lines}{!lines.length && <p className="border-t border-line py-6 text-center text-lg text-ink-muted">New, nothing yet.</p>}
    </Sheet>);
}

/* ── find anybody ── */
/** Two letters, and the name stands there. `words`: the AI types them, one after the other. */
function Find({ words = '' }: { words?: string }) {
  const all = useStore((s) => s.contacts), [q, setQ] = useState(''), box = useRef<HTMLInputElement>(null), w = q.trim().toLowerCase(), digits = w.replace(/\D/g, '');
  useEffect(() => { if (!words) return; let i = 0; const t = setInterval(() => { i++; setQ(words.slice(0, i)); if (i >= words.length) clearInterval(t); }, 260); return () => clearInterval(t); }, [words]);
  const starts = (c: Contact) => c.firstName.toLowerCase().startsWith(w) || c.lastName.toLowerCase().startsWith(w), hits = w ? all.filter((c) => (digits.length > 1 ? c.phone.replace(/\D/g, '').includes(digits) : fullName(c).toLowerCase().includes(w))).sort((a, b) => +starts(b) - +starts(a)) : [];
  const lit = (name: string) => { const at = w && !digits ? (name.toLowerCase().startsWith(w) ? 0 : name.toLowerCase().includes(` ${w}`) ? name.toLowerCase().indexOf(` ${w}`) + 1 : name.toLowerCase().indexOf(w)) : -1; return at < 0 ? name : <>{name.slice(0, at)}<mark className="rounded bg-[#fedf89] text-ink">{name.slice(at, at + w.length)}</mark>{name.slice(at + w.length)}</>; };
  return (
    <div className="bg-surface p-5 text-ink">
      <label className="flex h-[72px] items-center gap-3 rounded-2xl border-[3px] border-brand px-4"><Search size={30} className="shrink-0 text-brand" /><input ref={box} value={q} onChange={(e) => setQ(e.target.value)} data-tour="contacts.find" aria-label="Find anybody" placeholder="Type two letters" autoComplete="off" className="min-w-0 flex-1 bg-transparent text-[26px] font-semibold outline-none placeholder:text-[24px] placeholder:font-normal placeholder:text-ink-gray" />{q && <button type="button" aria-label="Empty it" onClick={() => { setQ(''); box.current?.focus(); }} className="grid h-11 w-9 place-items-center text-ink-gray"><X size={26} /></button>}</label>
      {!w ? <button type="button" onClick={() => box.current?.focus()} className="flex w-full items-center pt-5"><span className="flex gap-1.5">{all.slice(0, 5).map((c) => <Avatar key={c.id} name={fullName(c)} size="lg" />)}</span><b className="ml-4 text-xl font-semibold text-ink-muted">{all.length}</b></button>
        : <div className="pt-2">{hits.slice(0, 3).map((c) => <button key={c.id} type="button" data-id={c.id} onClick={() => to('contact.card', { who: c.id })} className="animate-in flex min-h-[74px] w-full items-center gap-4 border-b border-line text-left last:border-0"><Avatar name={fullName(c)} size="lg" /><span className="min-w-0 flex-1"><span className="block truncate text-2xl font-semibold leading-8">{lit(fullName(c))}</span><span className="block text-lg leading-6 text-ink-muted">{phoneWords(c.phone)}</span></span></button>)}{!hits.length && <p className="py-8 text-center text-lg text-ink-muted">Nobody with these letters.</p>}</div>}
    </div>);
}

/* ── a note on somebody ── */
const outside = (k: Kit) => /^(construct|contractor|plumb|heat|cool|electric|home serv|handy|one man|property|roof|clean|paint|floor|lock|landscap|garage|pest|window|moving)/i.test(k.s.account.trade);
/** Somebody whose note may stand big in front of strangers. */
const HARD = /\b(lost (his|her|their)|father|mother|wife|husband|sick|died|passed|hospital|divorc|gentle|angry|nobody told|complain|owes?|late with)\b/i;
export const light = (k: Pick<Kit, 's'>) => k.s.contacts.find((c) => c.notes?.length && !withUs(c.tags) && !HARD.test(c.notes[0].body));
const NOTES = ['bg-[#fef7c3]', 'bg-[#fdead7]', 'bg-[#e0f2fe]'];
/** Papers stuck on her name. The new one falls onto the others. */
function Notes({ id, ready }: { id: ID; ready: string }) {
  const c = useStore((s) => s.contacts.find((x) => x.id === id)), [had] = useState(() => new Set((S().contacts.find((x) => x.id === id)?.notes ?? []).map((n) => n.id))); if (!c) return null; const l = c.notes ?? [], first = l[0], fresh = first && !had.has(first.id);
  return (
    <div className="bg-[#f2f4f7] p-5 text-ink">
      <p className="flex items-center gap-3.5"><Avatar name={fullName(c)} size="lg" /><b className="min-w-0 flex-1 truncate text-2xl font-semibold">{fullName(c)}</b></p>
      <div className="relative mb-6 mt-5 h-[150px]">
        {l.slice(0, 3).reverse().map((n) => { const i = l.indexOf(n), color = NOTES[(l.length - 1 - i) % 3]; return <div key={n.id} data-id={n.id} className={cx('absolute inset-x-1 top-0 h-[136px] rounded-md p-5 shadow-pop transition-all duration-500', color)} style={{ transform: `translate(${i * 6}px, ${i * 9}px) rotate(${[-1.2, 1.6, -2.4][i]}deg)`, ...(i === 0 && fresh ? { animation: 'note-falls .55s cubic-bezier(.2,.8,.25,1) both' } : {}) }}>{i === 0 && <><p className="line-clamp-3 text-xl font-medium leading-7">{n.body}</p><p className="absolute bottom-3.5 left-5 text-base text-ink-muted">{fresh ? 'You, just now' : ago(n.at).replace(/^./, (x) => x.toUpperCase())}</p></>}</div>; })}
        {!l.length && <div className="absolute inset-x-1 top-0 h-[136px] rounded-md border-2 border-dashed border-line-strong" />}
      </div>
      <Say label="Write a note" ready={fresh ? undefined : ready} onSend={(w) => S().addContactNote(id, w)} tour="contacts.note" />
    </div>);
}

/* ── a list that fills itself ── */
const topOf = (l: (string | undefined)[]) => { const m = new Map<string, number>(); l.forEach((x) => x && m.set(x, (m.get(x) ?? 0) + 1)); return [...m].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''; };
const COMES: [string, string][] = [['Hindy', 'Gluck'], ['Marcus', 'Webb'], ['Shia', 'Landau'], ['Teresa', 'Vega'], ['Mordche', 'Itzkowitz'], ['Joanne', 'Fisk']];
/** One word, and the names fall in. He keeps the list, and whoever fits comes into it by himself. */
function List({ words }: { words?: string }) {
  const all = useStore((s) => s.contacts), [source, town] = useState(() => [topOf(all.map((c) => c.source).filter((x) => /google|facebook|instagram|website/i.test(x))) || topOf(all.map((c) => c.source)), topOf(all.map((c) => c.town))])[0];
  const ways: [string, (c: Contact) => boolean, Partial<Contact> | null][] = [...(words ? [[words.replace(/^./, (x) => x.toUpperCase()), (c: Contact) => filter([c], { words }).length > 0, null] as [string, (c: Contact) => boolean, null]] : []), [/google|facebook|instagram|website|referr|friend/i.test(source) ? `From ${source}` : source, (c) => c.source === source, { source }], [`In ${town}`, (c) => c.town === town, { town }], ['Quiet for a month', (c) => Date.now() - +new Date(c.lastActivityAt) > 30 * 864e5, null]];
  const [on, setOn] = useState(words ? 0 : -1), [kept, setKept] = useState(false), [came, setCame] = useState(''), l = on < 0 ? [] : all.filter(ways[on][1]).sort((a, b) => +(b.id === came) - +(a.id === came)), want = on < 0 ? null : ways[on][2];
  useEffect(() => { if (!kept || !want || came) return; const t = setTimeout(() => { const names = new Set(S().contacts.map(fullName)), n = COMES.find(([a, b]) => !names.has(`${a} ${b}`)); if (n) setCame(S().addContact({ firstName: n[0], lastName: n[1], phone: `(845) 555-01${String(60 + (S().contacts.length % 39))}`, email: '', source: want.source ?? source, town: want.town, tags: ['new'], customFields: {} } as Parameters<ReturnType<typeof S>['addContact']>[0]).id); }, 2400); return () => clearTimeout(t); }, [kept, on]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="bg-[#053f36] p-5 text-white">
      <p className="flex h-[72px] items-center gap-4"><b key={`${on}${l.length}`} className="animate-in text-[72px] font-semibold leading-[72px] tabular-nums">{on < 0 ? all.length : l.length}</b>
        {on < 0 ? <span className="text-xl font-medium">{hisWords({ parts: S().parts }).Contacts ?? 'Customers'}</span> : <button type="button" aria-label="Pick another one" onClick={() => { setOn(-1); setKept(false); setCame(''); }} className="animate-in flex h-12 min-w-0 items-center gap-2 rounded-full bg-white/15 pl-5 pr-3 text-lg font-semibold"><span className="truncate">{ways[on][0]}</span><X size={22} className="shrink-0" /></button>}</p>
      {on < 0 ? <div className="space-y-3 pt-5">{ways.slice(0, 3).map(([w], i) => <button key={w} type="button" data-tour="contacts.listBy" onClick={() => setOn(i)} className="flex h-[58px] w-full items-center gap-3 rounded-2xl bg-white/15 px-5 text-left text-xl font-semibold"><span className="min-w-0 flex-1 truncate">{w}</span><ChevronRight size={26} className="shrink-0" /></button>)}</div>
        : <><div className="flex h-[150px] flex-wrap content-start gap-2 overflow-hidden pt-4">{l.slice(0, 12).map((c, i) => <button key={c.id} type="button" data-id={c.id} onClick={() => to('contact.card', { who: c.id })} className={cx('h-10 rounded-full px-4 text-base font-medium', c.id === came ? 'bg-[#fedf89] text-ink' : 'bg-white/90 text-ink')} style={{ animation: `falls .5s ${came ? 0 : i * 0.07}s cubic-bezier(.2,.8,.25,1) both` }}>{fullName(c)}</button>)}</div>
          <button type="button" data-tour="contacts.keepList" onClick={() => { setKept(true); const r = want?.source ? rule('source', 'is', want.source) : want?.town ? rule('town', 'is', want.town) : words && on === 0 ? null : rule('lastActivity', 'is', 'more', '30'); if (r) useList.getState().make(ways[on][0], false, any(r)); /* the same list stands on top of his contacts */ }} disabled={kept} className={cx('mt-4 flex h-14 w-full items-center justify-center gap-2.5 rounded-xl text-lg font-semibold', kept ? 'bg-white/15 text-white' : 'bg-white text-[#053f36]')}>{kept ? <><Check size={22} />{came ? 'Kept, and it fills itself' : 'Kept'}</> : 'Keep this list'}</button></>}
    </div>);
}

/* ── one person twice ── */
/** Two cards of the same name. He pushes one onto the other, and it's one, with both numbers. */
function Twins({ a, b }: { a: ID; b: ID }) {
  const s = useStore(), p = s.contacts.find((c) => c.id === a), q = s.contacts.find((c) => c.id === b), [seen] = useState(q), [y, setY] = useState(0), [held, setHeld] = useState(false), [goes, setGoes] = useState(false), from = useRef(0), k = useRef(1); if (!p) return null; const one = !q, H = 134, GAP = 24;
  const join = () => { if (goes || one) return; setGoes(true); setY(-(H + GAP)); setTimeout(() => mergeContacts(a, b), 420); }, x = known(a), phones = [p.phone, ...String(p.customFields.second_phone ?? '').split(', ')].filter(Boolean), n = [x.words && 'their talk', x.deal && 'the job', x.bills.length && 'the bills'].filter(Boolean) as string[];
  const Card = 'absolute inset-x-0 flex h-[134px] items-center gap-4 rounded-2xl bg-surface px-5 text-left';
  return (
    <div className="bg-[#d5dae3] p-5 text-ink"><div className="relative transition-[height] duration-500" style={{ height: one ? 218 : H * 2 + GAP }}>
      <div className={cx(Card, 'top-0 shadow-card transition-all duration-500', one && '!h-[218px]')}><Avatar name={fullName(p)} size="lg" /><span className="min-w-0 flex-1"><b className="block truncate text-2xl font-semibold leading-8">{fullName(p)}</b>{phones.slice(0, one ? 2 : 1).map((w) => <span key={w} className={cx('flex items-center gap-2 text-lg leading-8 text-ink-muted', one && 'animate-in')}><Phone size={18} />{phoneWords(w)}</span>)}{one && n.length > 0 && <span className="animate-in mt-1 flex items-center gap-2 text-lg font-medium leading-6 text-good"><Check size={22} className="shrink-0" />One card, with {n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0]}</span>}</span></div>
      {!one && q && seen && <button type="button" aria-label="Push it onto the other one" data-tour="contacts.twin" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = e.clientY; k.current = e.currentTarget.getBoundingClientRect().height / H || 1; setHeld(true); }} onPointerMove={(e) => held && setY(Math.max(-(H + GAP), Math.min(20, (e.clientY - from.current) / k.current)))} onPointerUp={() => { if (!held) return; setHeld(false); if (y < -40 || Math.abs(y) < 5) join(); else setY(0); }} onPointerCancel={() => { setHeld(false); setY(0); }} onClick={(e) => { if (!e.isTrusted || !e.detail) join(); }}
        className={cx(Card, 'shadow-pop')} style={{ top: H + GAP, transform: `translateY(${y}px) rotate(${goes ? 0 : -1}deg)`, transition: held ? 'none' : 'transform .42s cubic-bezier(.2,.8,.25,1)', touchAction: 'none' }}><Avatar name={fullName(q)} size="lg" /><span className="min-w-0 flex-1"><b className="block truncate text-2xl font-semibold leading-8">{fullName(q)}</b><span className="flex items-center gap-2 text-lg leading-8 text-ink-muted"><Phone size={18} />{phoneWords(q.phone)}</span></span><span className="absolute -top-9 right-6 grid h-14 w-14 place-items-center rounded-full bg-[#6d28d9] text-white shadow-pop"><ArrowDown size={30} strokeWidth={2.4} className={cx('rotate-180', !held && !goes && 'animate-pulse')} /></span></button>}
    </div></div>);
}
/** Two cards with one name. Nobody is there twice? Then somebody called from another number, and stands there a second time. */
function twice(k: Kit, who: unknown): { a: ID; b: ID } {
  const l = k.s.contacts, pair = (c: Contact) => l.find((x) => x.id !== c.id && fullName(x).toLowerCase() === fullName(c).toLowerCase()), named = who ? k.person(who) : undefined, had = named ? (pair(named) ? named : undefined) : l.find(pair); if (had) { const o = pair(had)!, old = +new Date(had.createdAt) <= +new Date(o.createdAt); return { a: old ? had.id : o.id, b: old ? o.id : had.id }; }
  const c = named ?? l.find((x) => x.id === best(k))!, now = new Date().toISOString(), b = `c_again_${Date.now()}`; useStore.setState({ contacts: [...S().contacts, { ...c, id: b, phone: `(347) 555-01${String(40 + (l.length % 50))}`, email: '', companyId: undefined, tags: [], notes: [], source: 'Phone call', createdAt: now, lastActivityAt: now, customFields: {} }] }); return { a: c.id, b };
}

/* ── a company ── */
function Firm({ id }: { id: ID }) {
  const s = useStore(), co = s.companies.find((c) => c.id === id), l = (co?.contactIds ?? []).map((x) => s.contacts.find((c) => c.id === x)).filter((c): c is Contact => !!c); if (!co) return null;
  return (
    <div className="bg-surface text-ink">
      <div className="bg-[#344054] px-5 pb-14 pt-6 text-white"><p className="flex items-center gap-4"><span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/15"><Building2 size={34} /></span><span className="min-w-0"><b className="line-clamp-2 text-2xl font-semibold leading-8">{co.name}</b>{co.industry && <span className="block truncate text-lg text-white/75">{co.industry}</span>}</span></p></div>
      <div className="-mt-9 grid grid-cols-3 gap-2 px-3 pb-5">{l.slice(0, 3).map((c, i) => { const x = known(c.id); return <button key={c.id} type="button" data-id={c.id} onClick={() => to('contact.card', { who: c.id })} className="flex min-w-0 flex-col items-center text-center" style={{ animation: `fade-in .4s ${0.25 + i * 0.16}s both` }}><span className="rounded-full ring-[6px] ring-surface"><Avatar name={fullName(c)} size="lg" className="!h-[76px] !w-[76px] !text-2xl" /></span><b className="mt-2 block w-full break-words text-base font-semibold leading-5">{c.firstName}<br />{c.lastName}</b><span className={cx('mt-1 block w-full text-base leading-5', x.owes ? 'font-medium text-[#b54708]' : 'text-ink-muted')}>{x.owes ? `${usd(x.owes)} open` : x.deal ? `${S().account.work.one} ${/^(car|box|apartment)$/i.test(S().account.work.one) ? 'with you' : 'open'}` : x.next ? 'On the calendar' : 'All quiet'}</span></button>; })}</div>
    </div>);
}
/** The company he named, else the one with the most people. It has three, so one sees what it is. */
function firm(k: Kit, who: unknown): Company | undefined {
  const w = String(who ?? '').trim().toLowerCase(), named = w ? k.s.companies.find((c) => c.name.toLowerCase().includes(w)) ?? k.s.companies.find((c) => c.contactIds.some((x) => { const p = k.s.contacts.find((y) => y.id === x); return p && fullName(p).toLowerCase().includes(w); })) : undefined, c = named ?? [...k.s.companies].sort((a, b) => b.contactIds.length - a.contactIds.length)[0]; if (!c) return undefined;
  if (!named) k.s.contacts.filter((x) => !x.companyId && !withUs(x.tags) && x.phone).slice(3).slice(0, Math.max(0, 3 - c.contactIds.length)).forEach((x) => S().updateContact(x.id, { companyId: c.id })); return S().companies.find((x) => x.id === c.id);
}

/* ── labels ── */
const COLORS = ['#175cd3', '#067647', '#b54708', '#6927da', '#c11574', '#0e7090'], colorOf = (t: string) => COLORS[[...t].reduce((n, x) => (n * 31 + x.charCodeAt(0)) >>> 0, 7) % COLORS.length];
const Tag = ({ t, off }: { t: string; off?: boolean }) => <span className={cx('relative inline-flex h-[52px] items-center rounded-r-xl pl-9 pr-5 text-xl font-semibold', off ? 'text-ink-muted' : 'text-white')} style={{ background: off ? '#e4e7ec' : colorOf(t), clipPath: 'polygon(18px 0, 100% 0, 100% 100%, 18px 100%, 0 50%)' }}><i className="absolute left-[17px] h-2.5 w-2.5 rounded-full bg-white" />{t}</span>;
/** Her labels, and the others he uses. A press hangs one on her, and it says who else has it. */
function Labels({ id }: { id: ID }) {
  const s = useStore(), c = s.contacts.find((x) => x.id === id), [now, setNow] = useState(''); if (!c) return null;
  const count = new Map<string, number>(); s.contacts.forEach((x) => x.tags.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
  const others = [...count].filter(([t]) => !c.tags.includes(t) && !withUs([t]) && t.length < 16).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t), put = (t: string) => { s.addTagToContacts([id], t); setNow(t); }, same = now ? s.contacts.filter((x) => x.tags.includes(now)) : [];
  return (
    <div className="bg-surface p-5 text-ink">
      <p className="flex items-center gap-4"><Avatar name={fullName(c)} size="lg" /><b className="min-w-0 flex-1 truncate text-2xl font-semibold">{fullName(c)}</b></p>
      <div className="flex min-h-[52px] flex-wrap gap-2.5 py-5">{c.tags.map((t) => <button key={t} type="button" aria-label={`Take off: ${t}`} onClick={() => { s.removeTagFromContacts([id], t); if (t === now) setNow(''); }} style={t === now ? { animation: 'falls .45s cubic-bezier(.2,.8,.25,1) both' } : undefined}><Tag t={t} /></button>)}</div>
      {now && c.tags.includes(now) ? <button type="button" data-tour="contacts.sameTag" onClick={() => to('contact.list', { words: now })} className="animate-in flex w-full items-center gap-4 border-t border-line pt-5 text-left"><b className="text-[52px] font-semibold leading-[56px] tabular-nums" style={{ color: colorOf(now) }}>{same.length}</b><span className="min-w-0 flex-1"><span className="flex gap-1">{same.slice(0, 5).map((x) => <Avatar key={x.id} name={fullName(x)} />)}</span><span className="mt-1.5 block text-lg leading-6 text-ink-muted">have that one</span></span><ChevronRight size={26} className="text-ink-gray" /></button>
        : <div className="flex flex-wrap gap-2.5 border-t border-line pt-5">{others.map((t) => <button key={t} type="button" data-tour="contacts.addTag" onClick={() => put(t)}><Tag t={t} off /></button>)}</div>}
    </div>);
}

/** In his own Kleegr at the end: the names and the phones, nothing else of that page. */
const TABLE = '[data-tour="contacts.table"]', LIST = { hide: `[data-tour="contacts.smartLists"],[data-tour="contacts.smartLists"] + div,${TABLE} :is(th,td):nth-child(n+3),${TABLE} :is(input,colgroup,td button,th svg)`, look: { [`${TABLE}`]: 'margin:0;border:0', [`${TABLE} table`]: 'width:100%;table-layout:auto', [`${TABLE} :is(td,th)`]: 'height:48px;font-size:16px;line-height:22px;border-right:0' } };
export const pieces: Piece[] = [
  { name: 'contact.card', shows: 'one customer: the last words, what is open, what is paid', needs: { 'who?': 'name' }, at: '/contacts', wide: 346, ready: (a, k) => { if (!a.who && !last.who) k.person(best(k)); }, draw: (a, k) => <Everything key={k.person(a.who).id} id={k.person(a.who).id} />, end: LIST,
    try: 'press a line, and that opens', for: ['contact.open', 'contact.add', 'contact.change', 'contact.*'], next: ['talk', 'deal.card', 'contact.note'] },
  { name: 'contact.excel', label: 'Import', shows: 'his old list goes in, every column finds its place, and his people stand there', at: '/contacts', wide: 346, ready: () => { if (useExcel.getState().step === 'in') excel.fresh(); }, draw: () => <Excel />, end: LIST,
    try: 'pull the file into the box, then press Bring them in', for: ['contact.bring'], next: ['contact.twins', 'contact.card'] },
  { name: 'contact.find', shows: 'one field: two letters, and the name stands there with the phone', needs: { 'words?': 'the letters, it types them' }, at: '/contacts', wide: 346, draw: (a) => <Find key={String(a.words ?? '')} words={a.words ? String(a.words) : ''} />, end: LIST,
    try: 'type two letters of a name, then press who stands there', for: ['contact.find'], next: ['contact.card', 'talk'] },
  { name: 'contact.note', shows: 'the notes on one customer, like papers stuck on the name', needs: { 'who?': 'name', 'words?': 'the note, ready to send' }, at: '/contacts', wide: 346, draw: (a, k) => { const c = a.who ? k.person(a.who) : (last.who && k.person(undefined)) || light(k) || k.person(undefined); return <Notes key={c.id} id={c.id} ready={a.words ? String(a.words) : outside(k) ? 'Side door. There\'s a dog.' : 'Only call after 10.'} />; }, end: LIST,
    try: 'press the arrow, or write a note of your own', for: ['contact.note'], next: ['contact.card', 'talk'] },
  { name: 'contact.list', shows: 'a list by one word, the number big, the names under it; kept, it fills itself', needs: { 'words?': 'which ones, in his words' }, at: '/contacts', wide: 346, draw: (a) => <List key={String(a.words ?? '')} words={a.words ? String(a.words) : undefined} />, end: LIST,
    try: 'press a word, then Keep this list, and watch who comes in', for: ['contact.list'], next: ['text.many', 'contact.card'] },
  { name: 'contact.twins', shows: 'the same person on two cards, and how they become one with both numbers', needs: { 'who?': 'name' }, at: '/contacts', wide: 346, ready: (a, k) => ({ ...a, ...twice(k, a.who) }), draw: (a) => <Twins key={String(a.b)} a={String(a.a)} b={String(a.b)} />, end: LIST,
    try: 'push the lower card onto the upper one', for: ['contact.merge'], next: ['contact.card', 'contact.labels'] },
  { name: 'contact.company', label: 'Companies', shows: 'one company and its people', needs: { 'which?': 'its name, or somebody from there' }, at: '/contacts?view=companies', wide: 346, ready: (a, k) => ({ ...a, id: firm(k, a.which || a.company || undefined)?.id }), draw: (a) => <Firm key={String(a.id)} id={String(a.id)} />,
    try: 'press a face, and everything about that one opens', for: ['company.show', 'company.put', 'company.*'], next: ['contact.card', 'invoice.card'] },
  { name: 'contact.labels', shows: 'one customer with labels, a new one goes on, and how many have it', needs: { 'who?': 'name' }, at: '/contacts', wide: 346, draw: (a, k) => { const c = k.person(a.who); return <Labels key={c.id} id={c.id} />; }, end: LIST,
    try: 'press a gray label, it hangs on that customer', for: ['contact.tag'], next: ['contact.list', 'contact.card'] },
];
