import { Globe, MapPin, Phone, Star } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { useStore } from '@/store/useStore';
import { useField } from '../useField';
import { Flip, Part, Sheet, type Draft } from './kit';

/** "Book online" on his Google listing, and how the listing looks with it. */
export function Google({ r, set }: Draft) {
  const { account } = useField(), go = useGo(), reviews = useStore((s) => s.reviews), stars = reviews.length ? reviews.reduce((t, x) => t + x.rating, 0) / reviews.length : 0;
  return (
    <Sheet title="Google organic booking" sub="Customers who find you on Google book right there. No ads, no fee for a booking." tour="field.google">
      <Part><Flip label="Show “Book online” on your Google listing" line={`The button opens ${account.website}/book.`} on={r.google} tour="field.google.on" onChange={(google) => set({ google })} /></Part>
      <Part title="How it looks">
        <div className="max-w-[420px] rounded-xl border border-line p-4 text-sm text-ink"><b className="block text-lg font-semibold">{account.name}</b>
          {stars > 0 && <p className="mt-0.5 flex items-center gap-1.5 text-13 text-ink-muted">{stars.toFixed(1)}<span className="flex text-[#fdb022]">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill={n <= Math.round(stars) ? 'currentColor' : 'none'} />)}</span>({reviews.length})</p>}
          <p className="mt-0.5 text-13 text-ink-muted">{account.trade}</p>{r.google && <button type="button" data-tour="field.google.book" onClick={() => go('/book?from=field')} className="mt-3 h-10 w-full rounded-full bg-brand text-sm font-semibold text-white">Book online</button>}
          <ul className="mt-3 space-y-2 border-t border-line pt-3 text-13">{([[MapPin, `${account.street}, ${account.town}, ${account.state}`], [Phone, account.phone], [Globe, account.website]] as const).map(([I, t]) => <li key={t} className="flex items-center gap-2.5"><I size={15} className="text-brand" />{t}</li>)}</ul></div>
      </Part>
    </Sheet>
  );
}
