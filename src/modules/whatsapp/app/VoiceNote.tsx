/** A voice note the way WhatsApp draws it: the picture with the small microphone, play, the waves one can tap, the length and the speed. */
import { useMemo } from 'react';
import { cx } from '@/utils';
import { Ico, length } from './pieces';
import { bars, faster, seek, toggle, usePlayer } from './player';

const Pause = () => <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>;

export function VoiceNote({ id, words, len, wave, mine, heard, face, meta, text = true }: { id: string; words: string; len: number; wave?: number[]; mine: boolean; heard?: boolean; face: React.ReactNode; meta: React.ReactNode; /** The words under it. */ text?: boolean }) {
  const p = usePlayer((s) => (s.id === id ? s : null)), on = !!p?.on, pos = p?.pos ?? 0, all = p?.len || len, done = all ? pos / all : 0, l = useMemo(() => (wave?.length ? wave : bars(id)), [wave, id]), note = { id, len, words };
  const played = mine ? '#4f9c7f' : '#30a9e0', rest = mine ? '#a9c7b5' : '#c5cfd3', said = words.split(/(\s+)/), upto = on || pos ? Math.ceil(said.length * Math.min(1, done * 1.06)) : -1;
  return (
    <div className="w-[268px] max-w-full">
      <div className="flex items-center gap-2 pb-0.5 pt-1">
        {on || pos > 0 ? <button type="button" onClick={faster} aria-label="Faster" className="grid h-[38px] w-[38px] shrink-0 place-items-center"><span className="rounded-full bg-[#8696a0]/90 px-2 py-0.5 text-[13px] font-semibold text-white">{p?.speed ?? 1}×</span></button>
          : <span className="relative shrink-0">{face}<span className={cx('absolute -bottom-0.5 -right-1', mine ? (heard ? 'text-[#53bdeb]' : 'text-[#8696a0]') : 'text-[#30a9e0]')}><Ico d="mic" size={16} /></span></span>}
        <button type="button" onClick={() => toggle(note)} aria-label={on ? 'Pause' : 'Play the voice note'} className="shrink-0 text-[#8696a0]">{on ? <Pause /> : <Ico d="play" size={30} />}</button>
        <div className="min-w-0 flex-1">
          <div className="relative flex h-7 cursor-pointer touch-none items-center gap-[2px]" onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(note, (e.clientX - r.left) / r.width); }}>
            {l.map((b, i) => <span key={i} className="min-w-0 flex-1 rounded-full" style={{ height: Math.round(b * 22) + 3, maxWidth: 3, background: i / l.length < done ? played : rest }} />)}
            <span className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full" style={{ left: `calc(${Math.min(1, done) * 100}% - 6px)`, background: played }} />
          </div>
          <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#667781]"><span className="tabular-nums">{length(on || pos ? pos : len)}</span>{meta}</div>
        </div>
      </div>
      {text && words && <p className="border-t border-black/[.06] px-0.5 pb-0.5 pt-1.5 text-[13.5px] leading-[18px] text-[#54656f]">{upto < 0 ? words : <><span className="text-[#111b21]">{said.slice(0, upto).join('')}</span>{said.slice(upto).join('')}</>}</p>}
    </div>
  );
}
