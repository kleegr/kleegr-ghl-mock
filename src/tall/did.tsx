/** What Kleegr did by itself, read out of the store: for the lowest strip of the tall screen, where one only reads. */
import { useMemo, useRef, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { things, type Thing, type Tile } from '@/modules/watch/director';
import { Line, PLACE } from '@/modules/watch/tiles';
import { useLive } from '@/people/live';
import { isMade, usd } from '@/store/base';
import { hisWords } from '@/store/parts';
import { useStore } from '@/store/useStore';
import { useClose } from '@/modules/close/state';

/** What his system did by itself since this customer last did something. Read out of the store, so it stands on the pages too. */
/** The customer it's about. The plumber who hears of it in between is not him. */
function useWhom() {
  const now = useLive((s) => s.phone?.contactId), last = useRef<string>(), helper = useStore((s) => { const c = s.contacts.find((x) => x.id === now); return !!c && (!!c.customFields?.['What he does'] || c.tags.includes('worker')); }), there = useStore((s) => s.contacts.some((x) => x.id === last.current));
  if (now && (!helper || !there)) last.current = now; if (!now) last.current = undefined; return last.current;
}
export function useHappened() {
  const id = useWhom(), s = useStore();
  return useMemo(() => {
    const mine = new Set(s.conversations.filter((c) => c.contactId === id).map((c) => c.id)), first = [...s.messages.filter((m) => mine.has(m.conversationId) && isMade(m.id)), ...s.papers.filter((p) => p.contactId === id && isMade(p.id))].map((m) => +new Date(m.createdAt)).sort((a, b) => a - b)[0]; if (!id || !first) return [];
    const c = s.contacts.find((x) => x.id === id); return things(s, { contactId: id, since: first - 5, fresh: isMade(id), who: `${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim(), paidId: undefined });
  }, [id, s.runs, s.messages, s.papers, s.crowds, s.opportunities]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** What he can read from two steps away, with who it is: "Frank, the plumber, knows". The papers he signs himself aren't in it: that didn't happen by itself. */
export function useRows(): { tile: Tile; big: ReactNode; small: string }[] {
  const l = useHappened(), s = useStore(), id = useWhom(), me = s.contacts.find((c) => c.id === id)?.firstName, words = hisWords(s) as Record<string, string>, by = new Map<Tile, Thing[]>();
  for (const x of l) if (x.tile !== 'papers') by.set(x.tile, [...(by.get(x.tile) ?? []), x]);
  const rows = [...by].map(([tile, mine]) => {
    const x = mine[mine.length - 1], place = words[PLACE[tile].name] ?? PLACE[tile].name, plain = <Line tile={tile} mine={mine} />, after = (re: RegExp) => { const t = x.did.replace(re, ''); return t[0]?.toUpperCase() + t.slice(1); };
    if (tile === 'mate') { const c = s.contacts.find((y) => y.id === s.conversations.find((v) => v.messageIds.includes(x.ref?.id ?? ''))?.contactId), does = String(c?.customFields?.['What he does'] ?? '').toLowerCase(); return { tile, big: c ? `${c.firstName}${does ? `, the ${does},` : ''} knows` : plain, small: s.messages.find((m) => m.id === x.ref?.id)?.body ?? place }; }
    if (tile === 'bell') { const u = s.users.find((y) => y.name === s.account.owner); return { tile, big: u?.title === 'Owner' ? `${u.name.split(' ')[0]}, the owner, knows` : plain, small: after(/^[^:]{1,30} hears: /) }; }
    if (tile === 'talk') return { tile, big: me ? `${me} has an answer` : plain, small: x.did };
    if (tile === 'tasks') { const u = s.users.find((y) => y.id === s.tasks.find((t) => t.id === x.ref?.id)?.assigneeId)?.name.split(' ')[0]; return { tile, big: x.did, small: u ? `A task on ${u}'s list` : place }; }
    return { tile, big: plain, small: tile === 'list' ? after(/^New in [^:]+: /) : place };
  });
  // what comes out of his own page and not out of an automation: the bill, and the one who does the next step
  const made = s.messages.filter((m) => m.direction === 'outbound' && !m.draft && isMade(m.id)), bill = s.invoices.filter((v) => v.contactId === id && isMade(v.id)).pop(), next = by.has('mate') ? undefined : made.map((m) => s.contacts.find((c) => c.id !== id && c.customFields?.['What he does'] && c.id === s.conversations.find((v) => v.id === m.conversationId)?.contactId)).filter(Boolean).pop();
  return [...(bill ? [{ tile: 'invoices' as Tile, big: `The bill, ${usd(Math.round(bill.total))}, ${bill.status === 'paid' ? 'is paid' : 'went out'}`, small: bill.name ?? '' }] : []), ...(next ? [{ tile: 'mate' as Tile, big: `${next.firstName} knows he can come`, small: '' }] : []), ...rows.filter((r) => r.tile !== 'invoices' && !(r.tile === 'contacts' && !isMade(id ?? '')))];
}
export function Did({ signs }: { signs?: boolean }) {
  const l = useRows().slice(-4), step = useClose((s) => s.step);
  if (signs || !l.length) return <p className="pt-[62px] text-center text-[46px] font-semibold leading-[56px] tracking-[-0.02em]">{!signs ? 'Say it, and it happens.' : step === 'booked' ? 'See you at your demo.' : step === 'sent' || step === 'home' ? 'Thank you.' : 'Or scan the code on top with your phone.'}</p>;
  return <><h3 className="text-[24px] font-semibold leading-[30px] text-brand-link">Kleegr did this by itself</h3><ul className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2.5">{l.map((x) => <li key={x.tile} className="tl-in flex min-w-0 items-center gap-3 text-[29px] font-semibold leading-[44px]"><Check size={28} strokeWidth={3} className="shrink-0 text-good" /><span className="truncate">{x.tile === 'tasks' && typeof x.big === 'string' ? x.big.split(',')[0] : x.big}</span></li>)}</ul></>;
}
