/** The customers, cut into pieces: his old Excel comes in, and everything about one of them. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, CalendarDays, CheckCircle2, ChevronRight, FileSpreadsheet, KanbanSquare, MessageSquareText, Receipt } from 'lucide-react';
import type { Contact, ID } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { canvas, useCanvas } from '@/canvas/state';
import { last } from '@/canvas/list';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { hisWords } from '@/store/parts';
import { cx, fullName } from '@/utils';
import { Go, Sheet } from '../office/Big';
import { SAMPLE_IMPORT } from './data';
import { COLUMNS, excel, useExcel } from './excel';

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
      {came.map((c, i) => <button key={c.id} type="button" data-id={c.id} onClick={() => to('contact.card', { who: c.id })} className="flex h-[52px] w-full items-center gap-3 border-b border-line text-left last:border-0" style={{ animation: `fade-in .35s ${0.12 + i * 0.16}s both` }}><Avatar name={fullName(c)} /><span className="min-w-0 flex-1 truncate text-lg font-medium text-ink">{fullName(c)}</span><span className="text-base text-ink-muted">{phoneWords(c.phone)}</span></button>)}
    </div></Sheet>);
}
/** The number of all his customers counts up as they come. */
function Count({ from, to: end }: { from: number; to: number }) {
  const [n, setN] = useState(from); useEffect(() => { if (n >= end) return; const t = setTimeout(() => setN(n + 1), 170); return () => clearTimeout(t); }, [n, end]);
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
    x.next && <Line key="n" icon={<CalendarDays size={22} />} head={x.next.title} sub={new Date(x.next.startTime).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' })} run={() => to('day', { when: x.next!.startTime })} />,
  ].filter(Boolean).slice(0, 3);
  return (
    <Sheet className="!pb-2.5">
      <p className="flex items-center gap-4 pb-4"><Avatar name={fullName(c)} size="lg" /><span className="min-w-0 flex-1"><b className="block truncate text-2xl font-semibold leading-8 text-ink">{fullName(c)}</b><span className="block text-lg leading-6 text-ink-muted">{phoneWords(c.phone)}</span></span></p>
      {lines}{!lines.length && <p className="border-t border-line py-6 text-center text-lg text-ink-muted">New, nothing yet.</p>}
    </Sheet>);
}

/** In his own Kleegr at the end: the names and the phones, nothing else of that page. */
const TABLE = '[data-tour="contacts.table"]', LIST = { hide: `[data-tour="contacts.smartLists"],[data-tour="contacts.smartLists"] + div,${TABLE} :is(th,td):nth-child(n+3),${TABLE} :is(input,colgroup,td button,th svg)`, look: { [`${TABLE}`]: 'margin:0;border:0', [`${TABLE} table`]: 'width:100%;table-layout:auto', [`${TABLE} :is(td,th)`]: 'height:48px;font-size:16px;line-height:22px;border-right:0' } };
export const pieces: Piece[] = [
  { name: 'contact.card', shows: 'one customer: the last words, what is open, what is paid', needs: { 'who?': 'name' }, at: '/contacts', wide: 380, ready: (a, k) => { if (!a.who && !last.who) k.person(best(k)); }, draw: (a, k) => <Everything key={k.person(a.who).id} id={k.person(a.who).id} />, end: LIST,
    try: 'press a line, and that opens', for: ['contact.open', 'contact.add', 'contact.change', 'contact.*'], next: ['talk', 'deal.card', 'contact.note'] },
  { name: 'contact.excel', label: 'Import', shows: 'his old list goes in, every column finds its place, and his people stand there', at: '/contacts', wide: 380, ready: () => { if (useExcel.getState().step === 'in') excel.fresh(); }, draw: () => <Excel />, end: LIST,
    try: 'pull the file into the box, then press Bring them in', for: ['contact.bring'], next: ['contact.twins', 'contact.card'] },
];
