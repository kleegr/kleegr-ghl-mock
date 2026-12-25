/** One text to many, seen from our side: one line for each of them. Sent, read, he's writing, his answer, and a button to take him. */
import { useMemo } from 'react';
import { Check, Users, X } from 'lucide-react';
import type { ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { Face } from '@/components/talk/channels';
import { cx } from '@/utils';
import { Dots, Tick, nameOf } from './Corner';
import { takeOne, useLive } from './live';

const COUNT = ['', 'one', 'two', 'three', 'four', 'five'];

export function Asked({ flat, onTake }: { /** Below the page: two beside each other, bigger. */ flat?: boolean; onTake?: (contactId: ID) => void }) {
  const crowd = useLive((s) => s.crowd), typing = useLive((s) => s.typing), close = useLive((s) => s.closeCrowd), contacts = useStore((s) => s.contacts), talks = useStore((s) => s.conversations), messages = useStore((s) => s.messages);
  /** Our question, and what was said since. */
  const said = useMemo(() => {
    const of = new Map<ID, ID>(), out = new Map<ID, Message[]>(); if (!crowd) return out; talks.forEach((c) => { if (!c.group && crowd.ids.includes(c.contactId)) of.set(c.id, c.contactId); });
    messages.forEach((m) => { const id = of.get(m.conversationId); if (!id || m.draft || m.event || m.channel === 'call') return; out.set(id, [...(out.get(id) ?? []), m]); });
    const head = crowd.words.slice(-24); out.forEach((l, id) => { let at = l.length - 1; while (at > 0 && !(l[at].direction === 'outbound' && l[at].body.endsWith(head))) at--; out.set(id, l.slice(at)); }); return out;
  }, [crowd, talks, messages]);
  if (!crowd) return null;
  const n = (k: string) => Object.values(crowd.said).filter((x) => x === k).length, count = Object.keys(crowd.said).length, got = crowd.got ?? [], left = (crowd.places ?? 1) - got.length, over = !!crowd.taken;
  return (
    <section data-tour="people.crowd" aria-label="Asked at once" className="animate-in pointer-events-auto flex max-h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
      <header className={cx('flex shrink-0 items-center gap-3 border-b border-line px-4', flat ? 'h-16' : 'h-14')}>
        <Users size={20} className="shrink-0 text-brand" /><b className={cx('font-semibold text-ink', flat ? 'text-xl' : 'text-base')}>{crowd.ids.length} asked</b><span className={cx('whitespace-nowrap text-ink-gray', flat ? 'text-base' : 'text-sm')}>{count} answered{n('yes') ? crowd.every ? `, ${n('yes')} ${n('yes') === 1 ? 'comes' : 'come'}` : `, ${n('yes')} can` : ''}</span>
        {flat && !over && !crowd.every && n('yes') > 0 && <span className="ml-auto text-base font-medium text-brand-link">{left > 1 ? `Take ${COUNT[left] ?? left} of them` : got.length ? 'Take one more' : 'Take the one you want'}</span>}
        <button type="button" aria-label="Close" onClick={close} className={cx('grid h-9 w-9 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken', !(flat && !over && !crowd.every && n('yes') > 0) && 'ml-auto')}><X size={18} /></button>
      </header>
      <p className={cx('shrink-0 border-b border-line bg-surface-panel px-4 py-2 text-ink-muted', flat ? 'line-clamp-1 text-[15px]' : 'line-clamp-2 text-13')}>{crowd.words.replace(/^(hi|hey|hello|good morning) \{\w+\}[,!]* */i, '').replace(/\{\w*first\w*\}/g, '').replace(/^./, (x) => x.toUpperCase())}</p>
      <div className={cx('min-h-0 overflow-y-auto', flat ? 'grid grid-cols-2' : 'flex flex-col')}>
        {crowd.ids.map((id, i) => {
          const c = contacts.find((x) => x.id === id), k = crowd.said[id], won = crowd.taken === id || got.includes(id), l = said.get(id) ?? [], mine = l[0], last = l.length > 1 ? l[l.length - 1] : undefined; if (!c) return null;
          const writes = typing[id] !== undefined, may = !over && !won && !crowd.every && (k === 'yes' || k === 'maybe'), take = () => { takeOne(id); onTake?.(id); }, name = nameOf(c);
          return (
            <div key={id} data-id={`ask_${id}`} onClick={may ? take : undefined} className={cx('relative flex min-w-0 items-center gap-3 border-b border-line px-4 transition-opacity', flat ? 'h-[76px]' : 'min-h-[66px] py-2', flat && i % 2 === 0 && 'border-r', may && 'cursor-pointer', over && !won && 'opacity-45', won && 'bg-good-soft')}>
              {k && <span key={k} aria-hidden className={cx('absolute inset-0', k === 'yes' ? 'kl-lit-yes' : 'kl-lit')} />}
              <span className="relative flex shrink-0"><Face name={name} channel={crowd.channel} /></span>
              <span className="relative min-w-0 flex-1"><b className={cx('block truncate font-semibold text-ink', flat ? 'text-base' : 'text-sm')}>{name}</b>
                {writes ? <span className="flex h-5 items-center gap-2 text-13 text-brand-link"><Dots />writing</span>
                  : last ? <span key={last.id} className={cx('kl-in block text-ink-strong', flat ? 'line-clamp-2 text-[15px] leading-[19px]' : 'line-clamp-2 text-13 leading-[17px]')}>{last.direction === 'outbound' && <span className="text-ink-gray">You: </span>}{last.body}</span>
                  : <span className="flex h-5 items-center gap-1 text-13 text-ink-gray">{mine ? <Tick m={mine} /> : null}</span>}</span>
              <span className="relative shrink-0">{won ? <span className="flex items-center gap-1 text-sm font-semibold text-good"><Check size={16} />{crowd.places && crowd.places > 1 ? 'In' : 'Taken'}</span>
                : may ? <button type="button" data-tour="people.take" aria-label={`Take ${name}`} className={cx('animate-in rounded font-semibold', flat ? 'h-11 px-5 text-base' : 'h-9 px-4 text-sm', k === 'yes' ? 'bg-brand text-white hover:bg-brand-link' : 'border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}>Take</button>
                : k ? <span className={cx('text-13 font-medium', k === 'yes' ? 'text-good' : k === 'maybe' ? 'text-warn' : 'text-ink-gray')}>{k === 'yes' ? crowd.every ? 'Comes' : 'Can' : k === 'no' ? crowd.every ? 'Not for them' : 'Can\'t' : k === 'maybe' ? crowd.every ? 'Comes, but' : 'Can, but' : 'Asks back'}</span> : null}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
