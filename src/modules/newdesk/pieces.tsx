/** The help desk, cut into pieces: one ticket and its answer, and what still waits. */
import { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import type { ID, Ticket } from '@/types';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { Go, Row, Sheet, useNew } from '../office/Big';
import { ago, isDone, isOver, lastOf, no, Round, statusOf, suggest, toStatus, useDesk } from './look';

const S = () => useStore.getState(), who = (t: Ticket) => { const c = S().contacts.find((x) => x.id === t.contactId); return c ? fullName(c) : 'The team'; };
const waits = (t: Ticket) => !isDone(t) && t.channel !== 'internal' && !!t.contactId && t.thread.length > 0;
/** The one he means by its number, a name or a word; else the oldest one a customer waits on. */
function which(words: string): ID | undefined { const w = words.trim().toLowerCase(), l = S().tickets, hit = w ? l.find((t) => `${t.number} ${no(t)} ${t.title} ${who(t)}`.toLowerCase().includes(w)) : undefined; return (hit ?? [...l].filter(waits).sort((a, b) => +(a.thread[a.thread.length - 1].from === 'us') - +(b.thread[b.thread.length - 1].from === 'us') || +isOver(b) - +isOver(a) || lastOf(a).localeCompare(lastOf(b)))[0] ?? l[0])?.id; }

/** An email without its greeting and the name under it. */
const plain = (w: string, first = '') => w.replace(/^(hi|hello|good day),\n+/i, '').replace(/\n+[^\n]+$/, (x) => (first && x.trim().startsWith(first) ? '' : x)).trim();
function One({ id, back }: { id: ID; back?: () => void }) {
  const t = useStore((s) => s.tickets.find((x) => x.id === id)), statuses = useDesk((s) => s.statuses), [had] = useState(() => t?.thread.length ?? 0), [w, setW] = useState(''), [soon, setSoon] = useState(false); if (!t) return null;
  const c = S().contacts.find((x) => x.id === t.contactId), s = statusOf(t, statuses), said = t.thread.slice(had).length ? t.thread.slice(-2) : t.thread.slice(-1), done = isDone(t), sent = t.thread.length > had && t.thread.slice(had).some((x) => x.from === 'us');
  const ai = () => { setSoon(true); setTimeout(() => { setSoon(false); setW(suggest(S().tickets.find((x) => x.id === id) ?? t, c)); }, 700); };
  return (
    <Sheet className="flex flex-col gap-3.5" ><div className="flex items-center gap-3"><Round name={who(t)} size={44} /><span className="min-w-0 flex-1"><b className="block truncate text-lg font-semibold leading-6">{who(t)}</b><span className={cx('block text-base leading-5', isOver(t) ? 'font-medium text-bad' : 'text-ink-muted')}>{isOver(t) ? 'Late' : ago(t.thread[0]?.at ?? t.createdAt)}</span></span><button type="button" onClick={back} disabled={!back} className="rounded-full px-3.5 py-1.5 text-base font-semibold text-[#101828]" style={{ background: s.color }}>{s.label === 'Waiting on Customer' ? 'Waiting' : s.label}</button></div>
      {said.length ? said.map((m) => <p key={m.id} className={cx('animate-in max-w-[92%] whitespace-pre-line rounded-2xl px-4 py-3 text-[17px] leading-6', m.from === 'us' ? 'self-end bg-brand-soft' : 'self-start bg-surface-sunken')}>{m.from === 'us' ? m.body : plain(m.body, c?.firstName)}</p>) : <p className="rounded-2xl bg-surface-sunken px-4 py-3 text-[17px] leading-6">{t.title}</p>}
      {done ? <Go run={() => undefined} done="Settled">x</Go> : sent ? <Go run={() => toStatus(t, statuses.find((x) => x.done)!)}>It&apos;s settled</Go> : w ? <><textarea aria-label="Your answer" value={w} rows={5} onChange={(e) => setW(e.target.value)} className="w-full resize-none rounded-xl border border-[#d9d6fe] bg-ai-soft px-4 py-3 text-[17px] leading-6 outline-none" /><Go tour="tickets.send" run={() => { S().replyTicket(id, w.trim()); setW(''); }}><Send size={20} />Send</Go></>
        : <button type="button" onClick={ai} className="flex h-14 items-center justify-center gap-2.5 rounded-xl bg-[#6938ef] text-lg font-semibold text-white"><Sparkles size={21} />{soon ? 'One moment' : 'Write the answer'}</button>}</Sheet>
  );
}
function Ticket1({ words }: { words: string }) { const [id] = useState(() => which(words)), made = useNew((s) => s.tickets), at = made?.id ?? id; return at ? <One key={at} id={at} /> : <p className="p-10 text-center text-lg text-ink-muted">No ticket yet.</p>; }
function Waiting() {
  const all = useStore((s) => s.tickets), [ids] = useState(() => [...all].filter(waits).sort((a, b) => +isOver(b) - +isOver(a) || lastOf(a).localeCompare(lastOf(b))).slice(0, 5).map((t) => t.id)), l = ids.map((id) => all.find((t) => t.id === id)!).filter(Boolean), [open, setOpen] = useState<ID | null>(null), n = all.filter(waits).length;
  if (open) return <One id={open} back={() => setOpen(null)} />;
  return <Sheet><p className="mb-1 text-[28px] font-semibold leading-9">{n ? `${n} still wait` : 'Nobody waits'}</p>{l.map((t) => <Row key={t.id} id={t.id} head={who(t)} sub={isOver(t) ? `Late: ${t.title}` : t.title} bad={isOver(t)} run={() => setOpen(t.id)} />)}</Sheet>;
}
export const pieces: Piece[] = [
  { name: 'ticket', shows: 'what one customer wrote, and the answer', needs: { 'which?': 'its number, the customer, or a word of it' }, at: '/tickets', wide: 385, draw: (a) => <Ticket1 key={String(a.which ?? '')} words={String(a.which ?? '')} />,
    try: 'press Write the answer, then Send', for: ['ticket.*'], next: ['tickets', 'tasks'] },
  { name: 'tickets', shows: 'who still waits for an answer, the late ones in red on top', at: '/tickets', wide: 380, draw: () => <Waiting />,
    try: 'press a name, his ticket opens', for: ['ticket.list'], next: ['ticket'] },
];
