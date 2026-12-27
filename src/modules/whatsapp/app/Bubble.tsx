/** One message, the way WhatsApp draws it. */
import { memo } from 'react';
import { ChevronDown, Smile } from 'lucide-react';
import { Photo } from '@/channels/Photo';
import { isPhoto } from '@/channels/isPhoto';
import { PaperPicture } from '@/people/Paper';
import type { Call, Message } from '@/types';
import { clockTime, cx } from '@/utils';
import { Face, Ico, nameColor, onlyFaces, TagChip, Tail, Ticks, Words } from './pieces';
import { lineOf } from './talks';
import { VoiceNote } from './VoiceNote';

export interface BubbleProps {
  m: Message; first: boolean; /** Over our own bubble: who of the team, or what sent it by itself. */ by?: string; group?: string[]; who?: { id: string }; quote?: { m: Message; name: string; mine: boolean }; call?: Call; callBy?: string; mark?: string; lit?: boolean; picking?: boolean; picked?: boolean; heard?: boolean;
  onMenu?: (e: { clientX: number; clientY: number }, m: Message) => void; onReact?: (e: { clientX: number; clientY: number }, m: Message) => void; onWho?: (m: Message) => void; onQuote?: (m: Message) => void; onPick?: (m: Message) => void; onCall?: () => void; onOpen?: (m: Message) => void; hold?: React.HTMLAttributes<HTMLDivElement>;
}
export const Meta = ({ m, className }: { m: Message; className?: string }) => <span className={cx('flex items-center gap-1 whitespace-nowrap text-[11px] leading-[15px] text-[#667781]', className)}>{m.pinned && <Ico d="pin" size={11} />}{m.starred && <Ico d="star" size={12} />}{m.edited && <span>Edited</span>}{clockTime(m.createdAt)}{!m.deleted && <Ticks m={m} />}</span>;

export const Bubble = memo(function Bubble({ m, first, by, group, who, quote, call, callBy, mark, lit, picking, picked, heard, onMenu, onReact, onWho, onQuote, onPick, onCall, onOpen, hold }: BubbleProps) {
  const mine = m.direction === 'outbound', big = !m.voice && !m.attachments?.length && !quote && !m.deleted && m.channel !== 'call' ? onlyFaces(m.body) : 0, faces = m.reactions ?? [], kinds = Array.from(new Set(faces.map((f) => f.emoji)));
  return (
    <div data-mid={m.id} data-id={m.id} onClick={picking ? () => onPick?.(m) : undefined} className={cx('relative -mx-3 flex px-3 transition-colors duration-500 md:-mx-[6%] md:px-[6%]', mine ? 'justify-end' : 'justify-start', first ? 'mt-[10px]' : 'mt-[2px]', faces.length > 0 && 'mb-[20px]', picked ? 'bg-[#1daa61]/15' : lit && 'bg-[#1daa61]/25', picking && 'cursor-pointer')}>
      {picking && <span className={cx('absolute left-1 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full border-2 md:left-2', picked ? 'border-[#1daa61] bg-[#1daa61] text-white' : 'border-[#8696a0] bg-white')}>{picked && <Ico d="check" size={13} />}</span>}
      {group && !mine && <span className="mr-2 w-7 shrink-0">{first && <Face who={who} name={m.from ?? ''} size={28} />}</span>}
      <div {...(picking ? {} : hold)} onContextMenu={(e) => { e.preventDefault(); if (!picking) onMenu?.(e, m); }} onDoubleClick={() => !picking && onQuote && onMenu && document.dispatchEvent(new CustomEvent('wa-reply', { detail: m.id }))}
        className={cx('group/msg relative max-w-[86%] select-none text-[15px] leading-[20px] text-[#111b21] md:max-w-[70%] lg:max-w-[62%]', picking && 'pointer-events-none', big ? 'px-0.5' : cx('rounded-[7.5px] px-[7px] pb-[6px] pt-[5px] shadow-[0_1px_0.5px_rgba(11,20,26,.13)]', mine ? 'bg-[#d9fdd3]' : 'bg-white', first && (mine ? 'rounded-tr-none' : 'rounded-tl-none')))}>
        {first && !big && <Tail mine={mine} />}
        {onMenu && !picking && <button type="button" aria-label="Menu of this message" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onMenu({ clientX: mine ? r.right - 218 : r.left, clientY: r.bottom + 4 }, m); }} className={cx('wa-hover absolute right-0 top-0 z-10 hidden h-7 w-9 items-center justify-end rounded-tr-[7.5px] pr-1.5 text-[#8696a0] group-hover/msg:flex', mine ? 'bg-[radial-gradient(at_top_right,#d9fdd3_60%,transparent_80%)]' : 'bg-[radial-gradient(at_top_right,#fff_60%,transparent_80%)]')}><ChevronDown size={20} /></button>}
        {onReact && !picking && !m.deleted && <button type="button" aria-label="Put a face on it" onClick={(e) => onReact(e, m)} className={cx('wa-hover absolute top-1/2 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#8696a0] shadow-sm group-hover/msg:grid', mine ? '-left-9' : '-right-9')}><Smile size={18} /></button>}
        {group && !mine && first && m.from && <p className="px-0.5 pb-0.5 text-[13px] font-medium leading-[18px]" style={{ color: nameColor(m.from, group) }}>{m.from}</p>}
        {by && !big && <p className="px-0.5 pb-0.5 text-[12.5px] font-medium leading-[17px] text-[#0f7a52]">{by}</p>}
        {m.forwarded && <p className="flex items-center gap-1 px-0.5 pb-0.5 text-[12.5px] italic text-[#8696a0]"><Ico d="forward" size={14} />Forwarded</p>}
        {quote && <button type="button" onClick={() => onQuote?.(quote.m)} className={cx('mb-1 flex w-full min-w-[150px] overflow-hidden rounded-[6px] text-left', mine ? 'bg-[#d1f4cc]' : 'bg-[#f5f6f6]')}><span className="w-1 shrink-0" style={{ background: quote.mine ? '#06cf9c' : '#53bdeb' }} /><span className="min-w-0 px-2.5 py-1.5"><span className="block truncate text-[13px] font-medium leading-[17px]" style={{ color: quote.mine ? '#0f8f6b' : '#1f8fc4' }}>{quote.name}</span><span className="line-clamp-2 flex items-center gap-1 text-[13px] leading-[18px] text-[#667781]">{quote.m.voice && <Ico d="mic" size={14} />}{lineOf(quote.m).replace(/[*_]/g, '')}</span></span></button>}
        {m.paper && <span className="mb-1 block overflow-hidden rounded-[6px]"><PaperPicture p={m.paper} width={262} /></span>}
        {!m.paper && m.attachments?.filter(isPhoto).map((a) => <Photo key={a} name={a} className="mb-1" />)}
        {!m.paper && m.attachments?.filter((a) => !isPhoto(a)).map((a) => <button type="button" key={a} onClick={() => onOpen?.(m)} className={cx('mb-1 flex w-[262px] max-w-full items-center gap-3 rounded-[6px] px-3 py-2.5 text-left', mine ? 'bg-[#d1f4cc]' : 'bg-[#f5f6f6]')}><span className="grid h-10 w-[34px] shrink-0 place-items-center rounded bg-[#e5484d] text-[9px] font-bold text-white">PDF</span><span className="min-w-0 flex-1"><span className="block truncate text-[14px] text-[#111b21]">{a}</span><span className="text-[12px] text-[#667781]">1 page · PDF</span></span></button>)}
        {m.voice && !m.deleted ? <VoiceNote id={m.id} words={m.body} len={m.voice} mine={mine} heard={heard ?? m.status === 'read'} face={<Face who={mine ? undefined : who} name={m.from ?? by} size={38} />} meta={<Meta m={m} />} />
          : m.channel === 'call' ? <CallLine call={call} by={callBy} m={m} onCall={onCall} />
            : big ? <span className={cx('flex flex-col', mine ? 'items-end' : 'items-start')}><span className={big === 1 ? 'text-[48px] leading-[1.15]' : 'text-[34px] leading-[1.2]'}>{m.body.trim()}</span><Meta m={m} className="mt-0.5 rounded-full bg-white/85 px-1.5 py-[2px] shadow-[0_1px_0.5px_rgba(11,20,26,.13)]" /></span>
              : <div className="relative px-0.5">
                {m.deleted ? <span className="italic text-[#667781]">🚫 {mine ? 'You deleted this message' : 'This message was deleted'}</span> : <Words t={m.body} mark={mark} />}
                <span aria-hidden className="inline-block h-1" style={{ width: (mine && !m.deleted ? 74 : 54) + (m.edited ? 38 : 0) + (m.starred ? 16 : 0) + (m.pinned ? 15 : 0) }} /><Meta m={m} className="absolute -bottom-[3px] right-0" />
              </div>}
        {!!m.tags?.length && <span className="mt-1 flex flex-wrap gap-1 px-0.5">{m.tags.map((t) => <TagChip key={t} t={t} />)}</span>}
        {faces.length > 0 && <button type="button" aria-label={`${faces.length} ${faces.length === 1 ? 'reaction' : 'reactions'}`} onClick={() => onWho?.(m)} className={cx('wa-pop absolute -bottom-[19px] flex h-6 items-center gap-0.5 rounded-full border border-white bg-white px-1.5 text-[14px] leading-none shadow-[0_1px_2px_rgba(11,20,26,.25)]', mine ? 'right-2' : 'left-2')}>{kinds.map((k) => <span key={k}>{k}</span>)}{faces.length > 1 && <span className="ml-0.5 text-[12px] text-[#667781]">{faces.length}</span>}</button>}
      </div>
    </div>
  );
});

function CallLine({ call, by, m, onCall }: { call?: Call; by?: string; m: Message; onCall?: () => void }) {
  const missed = call?.direction === 'missed', out = call?.direction === 'outbound', min = Math.floor((call?.durationSec ?? 0) / 60), sec = (call?.durationSec ?? 0) % 60;
  return (
    <button type="button" onClick={onCall} className="flex w-[236px] max-w-full items-center gap-3 rounded-[6px] py-1 pr-1 text-left">
      <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full', missed ? 'bg-[#fde8ec] text-[#ea0038]' : 'bg-[#e7f8ee] text-[#1daa61]')}><Ico d="call" size={20} className={missed ? 'rotate-[135deg]' : ''} /></span>
      <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{missed ? 'Missed voice call' : 'Voice call'}</span><span className="flex items-end justify-between gap-2 text-[13px] text-[#667781]"><span className="truncate">{missed ? 'Tap to call back' : `${by ? `${out ? 'Made by' : 'Answered by'} ${by} · ` : ''}${min}:${String(sec).padStart(2, '0')}`}</span><span className="shrink-0 text-[11px]">{clockTime(m.createdAt)}</span></span></span>
    </button>
  );
}
