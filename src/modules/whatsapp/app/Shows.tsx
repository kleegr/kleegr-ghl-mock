/** Under the assistant's words hangs a small picture of what changed in Kleegr. It's drawn from the account as it stands now, and a tap opens the real place. */
import { CalendarDays, Check, CircleDashed, ChevronRight, CreditCard, FileText, List, MessageCircle, UserRound } from 'lucide-react';
import type { WaNote } from '@/types';
import { STATUS_COLORS } from '@/store/phone';
import { useStore } from '@/store/useStore';
import { spoken, usd } from '@/store/base';
import { dayKey } from '@/data/hours';
import { clockTime, cx, fullName } from '@/utils';
import { TagChip } from './pieces';

const NAMES: Record<string, string> = { '/calendars': 'Calendar', '/payments': 'Invoices', '/conversations': 'Conversations', '/whatsapp': 'The chat', '/contacts': 'Contacts', '/productivity': 'Tasks', '/opportunities': 'Opportunities', '/reputation': 'Reviews', '/reporting': 'Reports', '/ai/usage': 'AI Usage' };
const Shell = ({ icon, title, children, onOpen }: { icon: React.ReactNode; title: string; children?: React.ReactNode; onOpen: () => void }) => (
  <button type="button" data-tour="whatsapp.shows" onClick={onOpen} className="mb-1.5 block w-[300px] max-w-full overflow-hidden rounded-[6px] bg-[#f5f6f6] text-left">
    {children && <span className="block border-b border-black/[.06] bg-white p-2.5">{children}</span>}
    <span className="flex items-center gap-2 px-2.5 py-2 text-[13px] text-[#54656f]">{icon}<span className="min-w-0 flex-1 truncate">{title}</span><ChevronRight size={16} /></span>
  </button>
);

export function Shows({ n, onOpen }: { n: WaNote; onOpen: () => void }) {
  const s = useStore(), { kind, ids } = n.shows!, id = ids[0], base = n.go?.path.split('?')[0] ?? '', place = base === '/whatsapp' ? 'Open the chat' : `Open: ${NAMES[base] ?? s.lists.find((l) => base === `/lists/${l.id}`)?.many ?? 'the page'}`, app = { size: 16, className: 'shrink-0 text-[#1f6feb]' };
  if (kind === 'book' || kind === 'move' || kind === 'cancel' || kind === 'block') {
    const a = s.appointments.find((x) => x.id === id); if (!a) return null; const day = s.appointments.filter((x) => (x.status !== 'cancelled' || x.id === id) && dayKey(x.startTime) === dayKey(a.startTime)).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime)), at = Math.max(0, day.findIndex((x) => x.id === id) - 1), l = day.slice(at, at + 3), d = new Date(a.startTime);
    return <Shell icon={<CalendarDays {...app} />} title={place} onOpen={onOpen}><span className="flex gap-2.5"><span className="flex w-11 shrink-0 flex-col items-center overflow-hidden rounded-lg border border-black/10"><span className="w-full bg-[#ea4335] text-center text-[10px] font-semibold uppercase leading-[15px] text-white">{d.toLocaleDateString('en-US', { weekday: 'short' })}</span><span className="text-[19px] font-semibold leading-[28px] text-[#111b21]">{d.getDate()}</span></span>
      <span className="min-w-0 flex-1 space-y-1">{l.map((x) => { const p = s.contacts.find((c) => c.id === x.contactId), me = x.id === id; return <span key={x.id} className={cx('flex items-center gap-2 rounded px-2 py-1 text-[12.5px] leading-4', me ? (x.status === 'cancelled' ? 'bg-[#fde8ec] text-[#b80531] line-through' : 'wa-pop bg-[#1f6feb] font-medium text-white') : 'bg-[#eef3fb] text-[#54656f]')}><span className="shrink-0 tabular-nums">{clockTime(x.startTime)}</span><span className="truncate">{x.blocked ? 'Closed' : p ? fullName(p) : x.title}</span></span>; })}</span></span></Shell>;
  }
  if (kind === 'status') {
    const x = s.statuses.find((y) => y.id === id), words = x?.words ?? n.post ?? ''; const card = <span className="flex min-h-[132px] items-center justify-center rounded-[6px] px-5 py-4 text-center text-[17px] font-medium leading-[23px] text-white" style={{ background: x?.color ?? STATUS_COLORS[(s.statuses.length - (n.state === 'done' ? 1 : 0)) % 8] }}>{words}</span>;
    return x ? <Shell icon={<CircleDashed {...app} />} title={x.viewers.length ? `Seen by ${x.viewers.length} people` : 'Open: WhatsApp Status'} onOpen={onOpen}>{card}</Shell> : <span className="mb-1.5 block w-[300px] max-w-full">{card}</span>;
  }
  if (kind === 'message' || kind === 'review' || kind === 'group') {
    const p = s.contacts.find((c) => c.id === id); return <Shell icon={<MessageCircle {...app} />} title={place} onOpen={onOpen}>{kind === 'review' ? <span className="text-[13px] text-[#54656f]">To {p && fullName(p)}: how did we do? ⭐⭐⭐⭐⭐</span> : undefined}</Shell>;
  }
  if (kind === 'invoice' || kind === 'sendinvoice' || kind === 'paid') {
    const v = s.invoices.find((x) => x.id === id), p = s.contacts.find((c) => c.id === v?.contactId); if (!v) return null; const state = { draft: ['Draft', '#667781'], sent: ['Sent', '#1f6feb'], paid: ['Paid', '#0f7a52'], overdue: ['Late', '#b80531'] }[v.status];
    return <Shell icon={<FileText {...app} />} title={place} onOpen={onOpen}><span className="flex items-start justify-between gap-3"><span className="min-w-0"><span className="block text-[12px] text-[#667781]">{v.number}</span><span className="block truncate text-[14px] font-medium text-[#111b21]">{p && fullName(p)}</span><span className="block truncate text-[13px] text-[#54656f]">{v.name}</span></span><span className="shrink-0 text-right"><span className="block text-[19px] font-semibold leading-6 text-[#111b21]">{usd(v.total)}</span><span className="text-[12px] font-medium" style={{ color: state[1] }}>{state[0]}</span></span></span></Shell>;
  }
  if (kind === 'task') { const t = s.tasks.find((x) => x.id === id); return t ? <Shell icon={<Check {...app} />} title={place} onOpen={onOpen}><span className="flex items-start gap-2.5"><span className="mt-0.5 h-[18px] w-[18px] shrink-0 rounded border-2 border-[#8696a0]" /><span className="min-w-0"><span className="block text-[14px] leading-[18px] text-[#111b21]">{t.title}</span><span className="text-[12px] text-[#667781]">{s.users.find((u) => u.id === t.assigneeId)?.name}, {spoken(t.dueDate)}</span></span></span></Shell> : null; }
  if (kind === 'contact' || kind === 'tag' || kind === 'note') { const p = s.contacts.find((c) => c.id === id); return p ? <Shell icon={<UserRound {...app} />} title={place} onOpen={onOpen}><span className="block text-[14px] font-medium text-[#111b21]">{fullName(p).trim()}</span><span className="mt-1 flex flex-wrap gap-1">{p.tags.slice(0, 4).map((t) => <TagChip key={t} t={t} />)}</span></Shell> : null; }
  if (kind === 'step' || kind === 'won' || kind === 'lost') {
    const o = s.opportunities.find((x) => x.id === id), l = s.pipelines.find((p) => p.id === o?.pipelineId)?.stages ?? [], i = l.findIndex((x) => x.id === o?.stageId); if (!o) return null;
    return <Shell icon={<CreditCard {...app} />} title={place} onOpen={onOpen}><span className="mb-1.5 block truncate text-[14px] font-medium text-[#111b21]">{o.name}{o.monetaryValue ? `, ${usd(o.monetaryValue)}` : ''}</span><span className="flex gap-1">{l.map((x, k) => <span key={x.id} className="min-w-0 flex-1"><span className={cx('block h-1.5 rounded-full', k <= i ? 'bg-[#1daa61]' : 'bg-[#dfe5e7]')} />{k === i && <span className="mt-1 block truncate text-[11px] font-medium text-[#15603e]">{x.name}</span>}</span>)}</span></Shell>;
  }
  const I = base === '/calendars' ? CalendarDays : base === '/payments' ? FileText : base === '/conversations' ? MessageCircle : base === '/productivity' ? Check : List; return <Shell icon={<I {...app} />} title={place} onOpen={onOpen} />;
}
