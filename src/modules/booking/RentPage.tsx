/** The page where a customer rents something himself: what there is, one of them, the day, how long, and paid. */
import { useState } from 'react';
import { ArrowLeft, ChevronLeft } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { leftOf, priceWords } from '@/store/rent';
import { useGo } from '@/components/shell/useGo';
import { usePagePath } from '@/components/shell/useShell';
import { useLive } from '@/people';
import { onColor } from '../office/kit';
import { PhotoArt } from '../sites/PhotoArt';
import { RentBig } from '../calendars/more/Big';

export function RentPage() {
  const s = useStore(), go = useGo(), a = s.account, mine = useLive((x) => x.mine), [at, setAt] = useState<ID | null>(null), [n, setN] = useState(0), who = s.contacts.find((c) => c.id === mine)?.id ?? s.contacts[0]?.id, l = s.rentals.filter((r) => r.on), on = onColor(a.color), self = s.prefs.find((p) => p.id === 'rent.self')?.value !== false;
  usePagePath('Rental page');
  return (
    <div className="flex h-full flex-col bg-surface-behind" data-tour="rent.page">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line bg-surface px-3"><button type="button" onClick={() => go('/calendars?tab=rentals')} aria-label="Back to the rentals" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><ArrowLeft size={17} /></button><span className="truncate text-13 text-ink-gray">{a.website}/rent</span></div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8"><div className="mx-auto max-w-[430px] overflow-hidden rounded-2xl bg-white text-ink shadow-pop">
        <p className="flex h-16 items-center gap-3 px-4 text-lg font-semibold" style={{ background: a.color, color: on }}>{at ? <button type="button" aria-label="Back" onClick={() => setAt(null)} className="-ml-1 grid h-10 w-9 place-items-center"><ChevronLeft size={26} /></button> : <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/20 text-sm font-bold">{a.logoText}</span>}{at ? 'Rent it' : a.name}</p>
        {!self ? <p className="p-8 text-center text-base text-ink-muted">Call us, and we keep it for you: {a.phone}</p> : at ? <RentBig key={`${at}${n}`} id={at} who={who} online onDone={() => undefined} />
          : <div className="space-y-3 p-4">{l.map((r) => { const free = leftOf(s, r, Date.now(), Date.now() + 36e5); return <button key={r.id} type="button" data-id={r.id} onClick={() => { setAt(r.id); setN(n + 1); }} className="block w-full overflow-hidden rounded-xl border border-line-strong text-left"><PhotoArt words={`${r.name} ${r.category}`} color={a.color} height={90} /><span className="flex items-start gap-3 px-4 py-3"><span className="min-w-0 flex-1"><b className="block text-base font-semibold">{r.name}</b><span className="block text-sm text-ink-muted">{r.about}</span></span><span className="text-right text-sm font-semibold">{priceWords(r)}<span className="block text-13 font-normal text-ink-gray">{free ? 'Free now' : 'Out now'}</span></span></span></button>; })}{!l.length && <p className="py-10 text-center text-base text-ink-muted">Nothing to rent right now. Call us: {a.phone}</p>}</div>}
      </div></div>
    </div>
  );
}
