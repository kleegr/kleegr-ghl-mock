/** One text to many: their phones side by side, each one answering like himself. He taps the one he wants. */
import { X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { appOf, takeOne, useLive } from './live';
import { Phone } from './Phone';

export function Crowd({ onTake, className, size }: { onTake?: (contactId: string) => void; className?: string; /** A tall screen: two rows of four, this much bigger. */ size?: number }) {
  const crowd = useLive((s) => s.crowd), close = useLive((s) => s.closeCrowd), contacts = useStore((s) => s.contacts); if (!crowd) return null;
  const n = (k: string) => Object.values(crowd.said).filter((x) => x === k).length, count = Object.keys(crowd.said).length, left = (crowd.places ?? 1) - (crowd.got?.length ?? 0);
  return (
    <section data-tour="people.crowd" aria-label="Asked at once" className={cx('animate-in rounded-xl border border-line bg-surface p-3 shadow-pop', className)}>
      <div className="mb-3 flex items-center gap-3 px-1"><b className="text-base font-semibold text-ink">{crowd.ids.length} asked</b><span className="text-sm text-ink-gray">{count} answered{n('yes') ? crowd.every ? `, ${n('yes')} ${n('yes') === 1 ? 'comes' : 'come'}` : `, ${n('yes')} can` : ''}</span>{!crowd.taken && !crowd.every && n('yes') > 0 && <span className="text-sm font-medium text-brand-link">{left > 1 ? `Tap the ${['', 'one', 'two', 'three', 'four', 'five'][left] ?? left} you want` : crowd.got?.length ? 'One more, tap it' : 'Tap the one you want'}</span>}<button type="button" aria-label="Close" onClick={close} className="ml-auto grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={18} /></button></div>
      <div className="mx-auto flex flex-wrap justify-center gap-3" style={size ? { zoom: size, maxWidth: 4 * 172 + 3 * 12 } : undefined}>
        {crowd.ids.map((id) => { const c = contacts.find((x) => x.id === id), k = crowd.said[id], won = crowd.taken === id || !!crowd.got?.includes(id); if (!c) return null; return (
          <button type="button" key={id} data-id={`ask_${id}`} disabled={!!crowd.taken || won || (crowd.every && k === 'yes')} onClick={() => { takeOne(id); onTake?.(id); }} className={cx('group rounded-[28px] text-left transition-all duration-300', crowd.taken && !won && 'opacity-40', won && 'scale-[1.03]')}>
            <span className={cx('block rounded-[28px] ring-offset-2 transition-shadow', won ? 'ring-4 ring-[#17a34a]' : k === 'yes' ? 'ring-2 ring-[#17a34a]/70' : k === 'maybe' ? 'ring-2 ring-[#f59e0b]/70' : '')}><Phone contactId={id} size="small" app={appOf(crowd.channel)} /></span>
            <span className={cx('mt-1.5 block text-center text-xs font-medium', won || k === 'yes' ? 'text-good' : k === 'no' ? 'text-ink-subtle' : k === 'maybe' ? 'text-warn' : 'text-ink-gray')}>{won ? 'Taken' : k === 'yes' ? crowd.every ? 'Comes' : 'Can' : k === 'no' ? crowd.every ? 'Not for them' : 'Can\'t' : k === 'maybe' ? crowd.every ? 'Comes, but' : 'Can, but' : k === 'asks' ? 'Asks back' : 'No answer yet'}</span>
          </button>); })}
      </div>
    </section>
  );
}
