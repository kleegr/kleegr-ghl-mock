/** Somebody wrote while he's on another page: the notice at the top says who, where and what, and a press opens the talk. The way the real one tells it. */
import { useEffect, useRef } from 'react';
import { Facebook, Instagram, X } from 'lucide-react';
import { Avatar } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import { fullName } from '@/utils';
import { useGo } from '@/components/shell/useGo';
import { useCall } from '@/people/call';
import { near } from '@/canvas/near';

export function Wrote({ id, who, on, words }: { id: number; who: string; on: 'instagram' | 'facebook'; words: string }) {
  const c = useStore((s) => s.contacts.find((x) => x.id === who)), talk = useStore((s) => s.conversations.find((x) => x.contactId === who)?.id), dismiss = useStore((s) => s.dismissToast), go = useGo(); if (!c) return null;
  return (
    <div className="animate-in pointer-events-auto relative rounded-lg border border-line bg-surface shadow-pop">
      <button type="button" data-tour="talk.notice" onClick={() => { dismiss(id); go('/conversations', ['conversation', talk ?? '']); }} className="flex w-full items-start gap-3 rounded-lg p-3.5 pr-9 text-left hover:bg-surface-sunken"><span className="relative shrink-0"><Avatar name={fullName(c)} size="md" /><span className="absolute -bottom-1 -right-1 rounded-full bg-surface p-[2px]"><span className="grid h-[18px] w-[18px] place-items-center rounded-[5px] text-white" style={{ background: on === 'instagram' ? '#d62976' : '#1877f2' }}>{on === 'instagram' ? <Instagram size={12} /> : <Facebook size={12} />}</span></span></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{fullName(c)} wrote on {on === 'instagram' ? 'Instagram' : 'Facebook'}</b><span className="mt-0.5 line-clamp-2 block text-[13px] leading-[18px] text-ink-muted">{words}</span><span className="mt-1 block text-13 font-semibold text-brand-link">Open the talk</span></span></button>
      <button type="button" onClick={() => dismiss(id)} aria-label="Dismiss" className="absolute right-3 top-3 text-ink-subtle hover:text-ink"><X size={14} /></button>
    </div>
  );
}

/** On the show's page only what was announced comes in at the top: he heard that somebody will write in a moment. At the foot, where nothing of the post is, the light goes there, and it waits as long as there's a call. */
export function Notice() {
  const t = useStore((s) => s.toasts.find((x) => x.wrote)), call = useCall((s) => !!s.call), box = useRef<HTMLDivElement>(null); useEffect(() => { if (!t || call) return; const k = setTimeout(() => { if (box.current) near.look(box.current, false, true); }, 420); return () => clearTimeout(k); }, [t?.id, call]);
  return t?.wrote && !call ? <div ref={box} className="pointer-events-none fixed bottom-4 right-4 z-50 w-[356px]" style={{ zoom: 1.2 }}><Wrote id={t.id} {...t.wrote} /></div> : null;
}
