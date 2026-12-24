/** The chat with his own assistant: he holds the button and speaks, and it happens in Kleegr. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Smartphone } from 'lucide-react';
import type { WaNote } from '@/types';
import { useLive } from '@/people/live';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { clockTime, cx } from '@/utils';
import { Box } from './Box';
import { ideas, no, tell, yes } from './brain';
import { canHear } from './hear';
import { AiFace, dayLabel, Dots, Ico, LogoFace, Round, Tail, Ticks, Words } from './pieces';
import { Shows } from './Shows';
import { openNote } from './after';
import { AI, OWN_PHONE, useWa } from './state';
import { Sure } from './ChatList';
import { VoiceNote } from './VoiceNote';

const YES: Record<string, string> = { remind: 'Yes, send them', message: 'Yes, send it', sendinvoice: 'Yes, send it', paid: 'Yes, it\'s paid', cancel: 'Yes, cancel it', limit: 'Yes, set it', lost: 'Yes, it\'s lost' };
/** How long somebody needs to say it. */
export const secondsFor = (w: string) => Math.max(2, Math.round(w.split(/\s+/).length / 2.7));

export function AiChat({ wide, phone }: { wide: boolean; /** On his own phone, drawn beside the page. */ phone?: boolean }) {
  const notes = useStore((s) => s.waNotes), kit = useStore((s) => s.plan.kit), rev = useStore((s) => s.demoRevision), typing = useWa((s) => s.typing[AI] !== undefined), draft = useWa((s) => s.drafts[AI] ?? ''), own = useLive((s) => s.own), go = useGo(), scroll = useRef<HTMLDivElement>(null), end = useRef(true), [deaf, setDeaf] = useState(false), [far, setFar] = useState(false);
  const list = useMemo(() => ideas(), [kit, rev, notes.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const said = new Set(notes.filter((n) => n.me).map((n) => n.body)), left = list.filter((x) => !said.has(x)), type = (v: string) => useWa.setState((s) => ({ drafts: { ...s.drafts, [AI]: v } }));
  const down = useCallback((smooth = true) => { const e = scroll.current; if (e) e.scrollTo({ top: e.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }, []);
  useLayoutEffect(() => { down(false); const t = setTimeout(() => down(false), 60); return () => clearTimeout(t); }, [down]);
  useLayoutEffect(() => { if (end.current || notes[notes.length - 1]?.me) { end.current = true; down(); } }, [notes.length, typing, down]);
  useEffect(() => { if (!deaf) return; const t = setTimeout(() => setDeaf(false), 7000); return () => clearTimeout(t); }, [deaf]);
  const speak = (w: string) => { end.current = true; void tell(w, { secs: secondsFor(w), wave: [] }); }, last = notes[notes.length - 1];
  return (
    <section data-tour="whatsapp.ai" aria-label="Ask AI on WhatsApp" className="wa-wall relative flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex h-[60px] shrink-0 items-center gap-3 bg-white pl-2 pr-3 shadow-[0_1px_2px_rgba(11,20,26,.08)] md:pl-4">{!wide && !phone && <Round label="Back" onClick={() => useWa.getState().go(null)}><Ico d="back" /></Round>}<AiFace size={40} /><span className="min-w-0 flex-1"><h3 className="flex items-center gap-1.5 text-[17px] font-medium leading-[21px] text-[#111b21]">Ask AI<Sure /></h3><span className={cx('block truncate text-[13px] leading-[17px]', typing ? 'text-[#1daa61]' : 'text-[#667781]')}>{typing ? 'typing...' : phone ? 'Your assistant in Kleegr' : 'Speak or write, here or from your own phone, and it does it.'}</span></span>{OWN_PHONE && !phone && <button type="button" data-tour="whatsapp.phone.open" onClick={() => useLive.setState((s) => ({ own: !s.own }))} aria-pressed={own} className={cx('flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-[14px] font-medium', own ? 'bg-[#d8fdd2] text-[#15603e]' : 'bg-[#f0f2f5] text-[#54656f] hover:bg-[#e6e9ec]')}><Smartphone size={18} />On my phone</button>}</header>
      <div className="relative min-h-0 flex-1">
        <div ref={scroll} onScroll={(e) => { const t = e.currentTarget, near = t.scrollHeight - t.scrollTop - t.clientHeight < 90; end.current = near; setFar(!near); }} className={cx('h-full overflow-y-auto overflow-x-hidden px-3 pb-3 pt-2 md:px-[6%]', phone && 'no-bar')}>
          {notes.map((n, i) => { const b = notes[i - 1], day = !b || dayLabel(b.at) !== dayLabel(n.at); return <div key={n.id}>{day && <div className="my-2.5 flex justify-center"><span className="rounded-[7.5px] bg-white px-3 py-[5px] text-[12.5px] text-[#54656f] shadow-[0_1px_0.5px_rgba(11,20,26,.13)]">{dayLabel(n.at)}</span></div>}<Note n={n} first={day || b?.me !== n.me} last={n === last} onOpen={() => n.go && openNote(n, go)} onPick={speak} /></div>; })}
          {typing && <div className="wa-new relative mt-[10px] flex"><div className="relative rounded-[7.5px] rounded-tl-none bg-white px-3 py-2 shadow-[0_1px_0.5px_rgba(11,20,26,.13)]"><Tail mine={false} /><Dots /></div></div>}
        </div>
        {far && <button type="button" aria-label="To the newest" onClick={() => { end.current = true; down(); }} className="absolute bottom-3 right-3 grid h-[42px] w-[42px] place-items-center rounded-full bg-white text-[#54656f] shadow-[0_1px_3px_rgba(11,20,26,.3)]"><Ico d="down" size={26} /></button>}
      </div>
      {deaf && <p role="status" className="wa-new mx-4 mb-1 rounded-xl bg-white px-4 py-2.5 text-center text-[14px] text-[#54656f] shadow-sm">The microphone is off here. Tap one of these voice notes, or type.</p>}
      {!typing && left.length > 0 && (
        <div data-tour="whatsapp.notes" className={cx('no-bar flex shrink-0 gap-2 px-3 pb-1 pt-1 md:px-4', phone ? 'overflow-x-auto' : 'overflow-x-auto md:flex-wrap')} aria-label="Voice notes that lie ready">
          {left.slice(0, phone ? 6 : 3).map((x) => <button type="button" key={x} onClick={() => speak(x)} className={cx('flex min-h-[44px] items-center gap-2.5 rounded-[22px] bg-white py-1.5 pl-1.5 pr-4 text-left text-[14px] leading-[18px] text-[#111b21] shadow-[0_1px_1px_rgba(11,20,26,.16)] hover:bg-[#f5f6f6]', phone ? 'w-[230px] shrink-0' : 'w-[264px] shrink-0 md:w-auto md:max-w-[360px] md:shrink')}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e7f8ee] text-[#1daa61]"><Ico d="mic" size={18} /></span><span className="line-clamp-2">{x}</span></button>)}
        </div>
      )}
      <Box big auto value={draft} onValue={type} tour="whatsapp.ai" placeholder={!canHear() ? 'Type a message' : phone ? 'Hold and speak' : 'Hold the button and speak'} onSend={() => { const w = draft.trim(); type(''); end.current = true; void tell(w); }} onVoice={(t) => void tell(t.words, t)} onDeaf={() => setDeaf(true)} />
    </section>
  );
}

function Note({ n, first, last, onOpen, onPick }: { n: WaNote; first: boolean; last: boolean; onOpen: () => void; onPick: (w: string) => void }) {
  const meta = <span className="flex items-center gap-1 whitespace-nowrap text-[11px] leading-[15px] text-[#667781]">{clockTime(n.at)}{n.me && <Ticks m={{ direction: 'outbound', status: n.read ? 'read' : 'delivered' }} />}</span>, row = 'flex h-11 w-full items-center justify-center gap-2 rounded-[7.5px] bg-white text-[15px] font-medium text-[#027eb5] shadow-[0_1px_0.5px_rgba(11,20,26,.13)] hover:bg-[#f5f6f6]';
  return (
    <div data-id={n.id} className={cx('wa-new flex', n.me ? 'justify-end' : 'justify-start', first ? 'mt-[10px]' : 'mt-[2px]')}>
      <div className="max-w-[88%] md:max-w-[72%]">
        <div className={cx('relative rounded-[7.5px] px-[7px] pb-[6px] pt-[5px] text-[15px] leading-[20px] text-[#111b21] shadow-[0_1px_0.5px_rgba(11,20,26,.13)]', n.me ? 'bg-[#d9fdd3]' : 'bg-white', first && (n.me ? 'rounded-tr-none' : 'rounded-tl-none'))}>
          {first && <Tail mine={n.me} />}
          {!n.me && n.shows && <Shows n={n} onOpen={onOpen} />}
          {n.voice ? <VoiceNote id={n.id} words={n.body} len={n.voice} wave={n.wave} mine={n.me} heard={n.read} face={<LogoFace size={38} />} meta={meta} />
            : <div className="relative px-0.5"><Words t={n.body} /><span aria-hidden className="inline-block h-1" style={{ width: n.me ? 74 : 54 }} /><span className="absolute -bottom-[3px] right-0">{meta}</span></div>}
        </div>
        {n.state === 'waiting' && (n.deed || n.post) && <div className="mt-[3px] space-y-[3px]"><button type="button" data-tour="whatsapp.yes" onClick={() => yes(n.id)} className={row}><Ico d="check" size={18} />{n.post ? 'Post it' : YES[n.deed!.kind] ?? 'Yes, do it'}</button><button type="button" data-tour="whatsapp.no" onClick={() => no(n.id)} className={cx(row, 'text-[#54656f]')}>No, leave it</button></div>}
        {n.state === 'dropped' && <p className="mt-1 px-1 text-[12.5px] text-[#54656f]">Left it. Nothing was changed.</p>}
        {last && !!n.picks?.length && <div className="mt-[3px] space-y-[3px]">{n.picks.map((p) => <button type="button" key={p} onClick={() => onPick(p)} className={cx(row, 'h-auto min-h-[44px] px-3 py-2 text-center')}>{p}</button>)}</div>}
      </div>
    </div>
  );
}
