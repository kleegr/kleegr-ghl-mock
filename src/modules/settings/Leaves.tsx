/** Big, for a finger: one of his people isn't there any more. Everything that one had, and who takes it: a press, and it walks over line by line. */
import { useRef } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { User } from '@/types';
import { Avatar } from '@/components/ui/primitives';
import { Sheet } from '@/parts/Big';
import { cx } from '@/utils';
import { couldTake, has, leaves, mostOf, useGone } from './gone';

const first = (u: User) => (u.isCurrentUser ? 'You' : u.name.split(' ')[0]);
export const byWord = (users: User[], who?: unknown): User | undefined => { const w = String(who ?? '').toLowerCase().trim(); return w ? users.find((u) => !u.isCurrentUser && (u.id === who || u.name.toLowerCase() === w || u.name.toLowerCase().split(' ').includes(w.split(' ')[0]))) : undefined; };
export function LeavesCard({ who }: { who?: unknown }) {
  const s = useStore(), last = useGone((g) => g.last), id = useRef<string>(), gone = last && !s.users.some((u) => u.id === last.user.id) && (!id.current || id.current === last.user.id) && (!who || byWord([last.user], who)) ? last : undefined;
  const u = gone?.user ?? s.users.find((x) => x.id === id.current) ?? byWord(s.users, who) ?? mostOf(s); if (u && !id.current) id.current = u.id; if (!u) return null;
  const l = (gone?.had ?? has(s, u.id)).slice(0, 4), take = couldTake(s, u).slice(0, 2);
  return (
    <Sheet high={384} foot={<div className="border-t border-line px-4 pb-4 pt-3">
      {gone ? <p className="flex h-[92px] items-center justify-center gap-3" style={{ animation: 'own-in .5s ease-out 1.5s both' }}><Avatar name={gone.to.name} size="lg" /><span className="text-[19px] font-semibold text-ink">{gone.to.isCurrentUser ? 'You have' : `${first(gone.to)} has`} it all</span><span className="grid h-8 w-8 place-items-center rounded-full bg-good text-white"><Check size={19} strokeWidth={3.2} /></span></p>
        : <><p className="pb-2 text-[17px] font-semibold text-ink">Who takes over?</p><div className="grid grid-cols-2 gap-2.5">{take.map((t) => <button key={t.id} type="button" aria-label={`${t.name} takes over`} onClick={() => leaves(u, t)} className="flex h-[60px] items-center gap-2.5 rounded-xl border-2 border-brand-line bg-brand-soft pl-3 text-left text-[19px] font-semibold text-brand-link active:scale-[.98]"><Avatar name={t.name} /><span className="truncate">{first(t)}</span></button>)}</div></>}
    </div>}>
      <header className="flex h-[72px] items-center gap-3.5 px-5"><span className={cx('transition-[opacity,filter] duration-700 [transition-delay:1.4s]', gone && 'opacity-40 grayscale')}><Avatar name={u.name} size="lg" /></span><span className="min-w-0"><h2 className={cx('truncate text-[22px] font-semibold leading-7 tracking-tight transition-colors duration-700 [transition-delay:1.4s]', gone ? 'text-ink-subtle' : 'text-ink')}>{first(u)}</h2><p key={String(!!gone)} className="truncate text-[15px] leading-5 text-ink-gray" style={gone ? { animation: 'own-in .5s ease-out 1.4s both' } : undefined}>{gone ? 'Not with you any more' : u.title}</p></span></header>
      <ul className="border-t border-line px-5">{l.map((h, i) => <li key={h.id} data-id={h.id} className="flex h-12 items-center gap-3 border-b border-line last:border-0"><span className="min-w-0 flex-1 truncate text-[17px] font-medium text-ink">{h.label}</span><span className="text-xl font-semibold tabular-nums text-ink">{h.n}</span><span key={gone ? gone.to.id : u.id} style={gone ? { animation: `walk-in .55s cubic-bezier(.2,1.2,.4,1) ${0.1 + i * 0.35}s both` } : undefined}><Avatar name={(gone ? gone.to : u).name} size="sm" /></span></li>)}</ul>
      <style>{'@keyframes walk-in{from{opacity:0;transform:translateY(46px) scale(.6)}to{opacity:1;transform:none}}'}</style>
    </Sheet>
  );
}
