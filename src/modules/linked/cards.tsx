/**
 * What's outside and belongs to him all the same, big and one thing at a time: his own mail and who may see it, Kleegr inside the
 * AI app he already has, his bills on their way to the accountant's program. The same store as the pages.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, BookOpenCheck, Check, EyeOff, Mail } from 'lucide-react';
import { useStore, type StoreState } from '@/store/useStore';
import { maySee, type Mailbox } from '@/store/settings';
import { Avatar } from '@/components/ui/primitives';
import { BOOKS } from '@/modules/payments/lib/billing';
import { cx, fullName } from '@/utils';
import { Knob, Sheet } from '@/parts/Big';
import { askedFor, questions, type Answer, type AskedIn, type Question } from './asked';

export const KIND = { gmail: { name: 'Gmail', color: '#d93025' }, outlook: { name: 'Outlook', color: '#0f6cbd' } } as const;
export const addressOf = (m: Mailbox, s: Pick<StoreState, 'account'>) => m.address || s.account.email;
export const boxFor = (s: StoreState, words?: unknown): Mailbox | undefined => { const w = String(words ?? '').toLowerCase(); return (w && (s.mailboxes.find((m) => m.id === words || addressOf(m, s).toLowerCase() === w) ?? s.mailboxes.find((m) => w.includes(m.kind)))) || s.mailboxes[0]; };
/** Who's asked about it: himself, then the ones in the office, then the ones outside. */
export const team = (s: StoreState) => [...s.users].sort((a, b) => Number(!!b.isCurrentUser) - Number(!!a.isCurrentUser) || Number(!!a.field) - Number(!!b.field));

export function MailCard({ which }: { which?: unknown }) {
  const s = useStore(), m = boxFor(s, which), l = team(s).slice(0, 4), put = (who: Mailbox['who']) => m && s.updateMailbox(m.id, { who });
  if (!m) return <Sheet high={372}><p className="p-10 text-center text-base text-ink-muted">No mail is connected.</p></Sheet>;
  const flip = (id: string) => { const now = m.who === 'all' ? s.users.filter((u) => !u.isCurrentUser).map((u) => u.id) : m.who; put(now.includes(id) ? now.filter((x) => x !== id) : [...now, id]); }, k = KIND[m.kind];
  return (
    <Sheet high={372}>
      <header key={m.id} className="flex h-[84px] items-center gap-3.5 px-5" style={{ animation: 'own-in .4s ease-out both' }}><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white" style={{ background: k.color }}><Mail size={25} strokeWidth={1.9} /></span><span className="min-w-0 flex-1"><h2 className="text-[22px] font-semibold leading-7 tracking-tight text-ink">{k.name}</h2><p className="truncate text-[15px] leading-5 text-ink-gray">{addressOf(m, s)}</p></span><span aria-label="Connected" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-good-soft text-good"><Check size={20} strokeWidth={3} /></span></header>
      <div role="radiogroup" aria-label="Who may see this mail" className="mx-4 grid h-[52px] grid-cols-2 rounded-xl bg-surface-behind p-1">{([['all', 'Everybody'], ['some', 'Only these']] as const).map(([id, label]) => { const on = (m.who === 'all') === (id === 'all'); return <button key={id} type="button" role="radio" aria-checked={on} onClick={() => { if (!on) put(id === 'all' ? 'all' : l.filter((u) => !u.isCurrentUser && !u.field).slice(0, 1).map((u) => u.id)); }} className={cx('rounded-lg text-[17px] font-semibold transition-colors duration-300', on ? 'bg-surface text-ink shadow-sm' : 'text-ink-gray')}>{label}</button>; })}</div>
      <ul className="mt-2.5 px-4">{l.map((u) => { const on = maySee(m, u); return <li key={u.id} data-id={u.id}><button type="button" role="checkbox" aria-checked={on} aria-label={`${u.name} sees it`} disabled={u.isCurrentUser} onClick={() => flip(u.id)} className="flex h-[54px] w-full items-center gap-3 rounded-lg px-1 text-left active:bg-surface-sunken"><span className={cx('transition-opacity duration-500', !on && 'opacity-35')}><Avatar name={u.name} /></span><span className={cx('min-w-0 flex-1 truncate text-[17px] font-semibold transition-colors duration-500', on ? 'text-ink' : 'text-ink-subtle')}>{u.name.split(' ')[0]}{u.isCurrentUser && <span className="font-normal text-ink-gray"> (you)</span>}</span><span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-300', on ? 'bg-brand text-white' : 'bg-surface-behind text-ink-subtle')}>{on ? <Check size={20} strokeWidth={3} /> : <EyeOff size={18} />}</span></button></li>; })}</ul>
    </Sheet>
  );
}

/** The window of the AI app he already has. His question, and the answer with his own customers in it. */
export function AskedCard({ app = 'Claude', words }: { app?: AskedIn; words?: string }) {
  const first = useMemo(() => questions(), []), start = askedFor(words ?? '', first) ?? first[0], [now, setNow] = useState<Question | undefined>(start), [answer, setAnswer] = useState<Answer>(), asked = useRef<string[]>(start ? [start.id] : []), [n, setN] = useState(0);
  useEffect(() => { if (!now) return; setAnswer(undefined); const t = setTimeout(() => setAnswer(now.answer()), 1100); return () => clearTimeout(t); }, [now, n]);
  const next = first.find((q) => !asked.current.includes(q.id)) ?? first.find((q) => q.id !== now?.id), go = () => { if (!next || !answer) return; if (asked.current.length >= first.length) asked.current = []; asked.current.push(next.id); setNow(next); setN(n + 1); };
  return (
    <Sheet high={380} foot={next && <div className="px-4 pb-4"><button type="button" onClick={go} className={cx('flex h-[60px] w-full items-center gap-2 rounded-2xl border-2 border-line-strong bg-surface pl-4 pr-2 text-left transition-opacity duration-500 active:bg-surface-sunken', !answer && 'opacity-40')}><span key={next.id} className="min-w-0 flex-1 text-[17px] font-medium leading-[21px] text-ink" style={{ animation: 'own-in .4s ease-out both' }}>{next.ask}</span><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-white"><ArrowUp size={22} strokeWidth={2.6} /></span></button></div>}>
      <header className="flex h-14 items-center gap-2 border-b border-line bg-surface-panel px-4"><span aria-hidden className="flex w-24 gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="h-2.5 w-2.5 rounded-full bg-line-strong" />)}</span><h2 className="flex-1 text-center text-[19px] font-semibold text-ink">{app}</h2><span className="flex w-24 items-center justify-end gap-1.5 text-sm font-semibold text-ink-strong"><i className="h-2 w-2 rounded-full bg-good" />Kleegr</span></header>
      <div className="px-4 pt-4" key={n}>
        <p className="ml-auto w-fit max-w-[290px] rounded-2xl rounded-br-md bg-surface-behind px-4 py-2.5 text-[17px] font-medium leading-[22px] text-ink" style={{ animation: 'own-in .3s ease-out both' }}>{now?.ask}</p>
        {!answer ? <p aria-label="It looks" className="mt-5 flex gap-1.5 pl-1">{[0, 1, 2].map((i) => <i key={i} className="h-2.5 w-2.5 animate-pulse rounded-full bg-ink-subtle" style={{ animationDelay: `${i * 160}ms` }} />)}</p>
          : <div className="mt-4"><p className="flex items-center gap-2 text-[17px] leading-6 text-ink" style={{ animation: 'own-in .35s ease-out both' }}>{answer.did && <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-good text-white"><Check size={15} strokeWidth={3.4} /></span>}{answer.says}</p>
            <ul className="mt-2">{answer.rows.map((r, i) => <li key={r.id} data-id={r.id} className="flex h-11 items-center gap-3 border-b border-line last:border-0" style={{ animation: `own-in .4s ease-out ${0.35 + i * 0.4}s both` }}><span className="min-w-0 flex-1 truncate text-[17px] font-semibold text-ink">{r.left}</span><span className="shrink-0 text-[17px] tabular-nums text-ink-gray">{r.right}</span></li>)}</ul></div>}
      </div>
    </Sheet>
  );
}

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
/** His last bills, and a switch: on, and one after the other gets its check mark over there. */
export function BooksCard({ to }: { to?: unknown }) {
  const s = useStore(), books = s.account.billing?.books, name = BOOKS.find((b) => b.toLowerCase() === (books?.to ?? String(to ?? '')).toLowerCase()) ?? BOOKS[0], on = !!books, sent = s.invoices.filter((v) => v.status !== 'draft'), start = useRef(on);
  const l = useMemo(() => [...s.invoices].filter((v) => v.status !== 'draft').sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)).filter((v, i, all) => all.findIndex((x) => x.contactId === v.contactId) === i).slice(0, 4), []); // eslint-disable-line react-hooks/exhaustive-deps
  const flip = () => s.setAccount({ billing: { ...s.account.billing, books: on ? undefined : { to: name, since: new Date().toISOString() } } });
  return (
    <Sheet high={370} foot={<button type="button" role="switch" aria-checked={on} aria-label={`Bills go to ${name}`} onClick={flip} className={cx('mx-4 mb-4 flex h-[68px] w-[calc(100%-32px)] items-center gap-3 rounded-xl px-4 text-left transition-colors duration-300', on ? 'bg-good-soft' : 'bg-surface-sunken')}><span className="min-w-0 flex-1 truncate text-lg font-semibold text-ink">Goes to {name}</span><Knob on={on} big /></button>}>
      <header className="flex h-[68px] items-center gap-3 px-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e3f5e1] text-[#2a8a1c]"><BookOpenCheck size={22} strokeWidth={1.9} /></span><h2 className="min-w-0 flex-1 truncate text-[22px] font-semibold leading-9 tracking-tight text-ink">{name}</h2><span key={String(on)} className="text-[17px] tabular-nums text-ink-gray" style={{ animation: 'own-in .5s ease-out both' }}>{on ? `${sent.length} there` : 'Nothing there'}</span></header>
      <ul className="border-t border-line">{l.map((v, i) => { const c = s.contacts.find((x) => x.id === v.contactId); return (
        <li key={v.id} data-id={v.id} className="flex h-[54px] items-center gap-3 border-b border-line px-5 last:border-0"><span className="min-w-0 flex-1 truncate text-[17px] font-medium text-ink">{c ? fullName(c) : v.name}</span><span className="shrink-0 text-[17px] font-semibold tabular-nums text-ink">{usd(v.total)}</span>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full">{!on || !start.current ? <i className={cx('col-start-1 row-start-1 h-7 w-7 rounded-full border-2', on ? 'border-good' : 'border-line-strong')} /> : null}{on && <span aria-label={`In ${name}`} className="col-start-1 row-start-1 grid h-7 w-7 place-items-center rounded-full bg-good text-white" style={start.current ? undefined : { animation: `book-in .5s cubic-bezier(.2,1.4,.4,1) ${0.3 + i * 0.45}s both` }}><Check size={17} strokeWidth={3.2} /></span>}</span></li>); })}</ul>
      <style>{'@keyframes book-in{from{opacity:0;transform:translateX(-60px) scale(.4)}to{opacity:1;transform:none}}'}</style>
    </Sheet>
  );
}
