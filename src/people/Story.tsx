/** A WhatsApp Status the way a phone shows it: the bar on top, who posted it, the words on a color, a photo, a video or a voice note. */
import { Heart, Mic, Play, X } from 'lucide-react';
import type { WaStatus } from '@/types';
import { useStore } from '@/store/useStore';
import { cx, relativeTime } from '@/utils';

export function Story({ s, bar = 6, onClose, onLike, liked, children, compact }: { s: Pick<WaStatus, 'words' | 'color' | 'kind' | 'file' | 'photo' | 'secs'> & { at?: string }; /** Seconds the bar on top takes; 0 = stands still. */ bar?: number; onClose?: () => void; onLike?: () => void; liked?: boolean; children?: React.ReactNode; compact?: boolean }) {
  const account = useStore((x) => x.account), file = s.file ?? s.photo, words = s.words.trim(), long = words.length;
  return (
    <div data-tour="status.story" className="relative flex h-full w-full flex-col overflow-hidden text-white" style={{ background: file ? '#0b0f14' : s.color }}>
      {file && (s.kind === 'video' ? <video src={file} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-contain" /> : <img src={file} alt="" className="absolute inset-0 h-full w-full object-contain" />)}
      <div className={cx('relative shrink-0', compact ? 'px-2 pt-2' : 'px-3 pt-3', file && 'bg-gradient-to-b from-black/60 to-transparent pb-4')}>
        <div className="h-[3px] overflow-hidden rounded-full bg-white/35"><div className="h-full rounded-full bg-white" style={bar ? { animation: `kl-bar ${bar}s linear forwards` } : { width: '45%' }} /></div>
        <div className="mt-2 flex items-center gap-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold ring-1 ring-white/60" style={{ background: account.color }}>{account.logoText}</span><span className="min-w-0 flex-1 leading-4"><b className="block truncate text-[13px] font-semibold">{account.name}</b><span className="text-[12px] text-white/80">{s.at && +new Date(s.at) <= Date.now() ? relativeTime(s.at) : 'Just now'}</span></span>{onClose && <button type="button" aria-label="Close the Status" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15"><X size={18} /></button>}</div>
      </div>
      {s.kind === 'voice' ? <div className="relative flex flex-1 flex-col items-center justify-center gap-4 px-5"><span className="grid h-16 w-16 place-items-center rounded-full bg-white/20"><Mic size={30} /></span><span className="flex w-full items-center gap-2 rounded-full bg-white/20 px-3 py-2"><Play size={16} fill="currentColor" /><span className="flex h-6 flex-1 items-center gap-[2px]">{Array.from({ length: 26 }, (_, i) => <span key={i} className="flex-1 rounded-full bg-white/80" style={{ height: `${22 + Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.7)) * 78}%` }} />)}</span><span className="text-[12px]">0:{String(s.secs ?? 8).padStart(2, '0')}</span></span>{words && <p className="text-center text-[15px]">{words}</p>}</div>
        : file ? <div className="relative flex flex-1 items-end">{words && <p className="w-full bg-black/55 px-4 py-3 text-center text-[14px] leading-5">{words}</p>}</div>
          : <div className="relative flex flex-1 items-center justify-center overflow-hidden px-5"><p className={cx('w-full whitespace-pre-wrap break-words text-center font-semibold', compact ? (long > 90 ? 'text-[13px] leading-[18px]' : 'text-[16px] leading-[22px]') : long > 160 ? 'text-[16px] leading-[22px]' : long > 70 ? 'text-[20px] leading-[27px]' : 'text-[25px] leading-[32px]')}>{words || 'Your words'}</p></div>}
      {onLike && <button type="button" aria-label="Like it" onClick={onLike} className="absolute bottom-[68px] right-3 grid h-10 w-10 place-items-center rounded-full bg-black/25"><Heart size={20} className={liked ? 'fill-white' : ''} /></button>}
      {children && <div className="relative shrink-0">{children}</div>}
    </div>
  );
}
