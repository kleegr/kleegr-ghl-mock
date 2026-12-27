/** Where one writes: words, small faces, a file, or the button to hold and speak. The same one for customers and for the assistant. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '@/utils';
import { record, runs, type Recording, type Take } from './hear';
import { Float, Ico, length, Round, useSpot, type Item } from './pieces';

const FACES = '😀 😃 😄 😁 😅 😂 🙂 😉 😊 😇 🤔 😮 😢 😴 🤝 👍 👎 👌 👏 🙌 🙏 💪 👋 ✍️ ❤️ 💙 💚 💛 🔥 ⭐ ✨ 🎉 🎁 🌹 ☀️ 🌧️ ❄️ ☕ 🍎 🍕 🎂 🚗 🚚 🏠 🏢 🔧 🔨 🪜 🧰 📦 📷 📞 📅 📍 📌 📝 📄 💵 💳 ✅ ❌ ❗ ❓ ⏰'.split(' ');
export const Faces = ({ onPick, className }: { onPick: (f: string) => void; className?: string }) => <div className={cx('grid grid-cols-8 gap-0.5 sm:grid-cols-10', className)}>{FACES.map((f) => <button type="button" key={f} aria-label={f} onClick={() => onPick(f)} className="grid h-10 place-items-center rounded-lg text-[24px] hover:bg-black/5">{f}</button>)}</div>;

interface Props { value: string; onValue: (v: string) => void; onSend: () => void; onVoice: (t: Take) => void; /** The microphone doesn't work here. */ onDeaf?: () => void; attach?: Item[]; above?: React.ReactNode; placeholder?: string; /** Changing a message that's out already. */ editing?: boolean; big?: boolean; /** Only tapped, not held: it sends by itself when he stops talking. */ auto?: boolean; tour?: string; focus?: unknown }

/** The finger on the button: where it went down, and whether it let go before the microphone was there. */
interface Hold { r?: Recording; at: number; x: number; y: number; id: number; gone?: 'send' | 'drop'; locked?: boolean; words: string; /** When the last new word came. */ heard: number }

export function Box({ value, onValue, onSend, onVoice, onDeaf, attach, above, placeholder = 'Type a message', editing, big, auto, tour = 'whatsapp', focus }: Props) {
  const box = useRef<HTMLTextAreaElement>(null), rec = useRef<Hold | undefined>(undefined), [live, setLive] = useState<{ secs: number; levels: number[]; words: string; locked: boolean; dx: number; dy: number } | null>(null), [faces, setFaces] = useState(false), [menu, setMenu] = useState<{ x: number; y: number } | null>(null), spot = useSpot(), full = !!value.trim();
  useLayoutEffect(() => { const e = box.current; if (!e) return; e.style.height = '0'; e.style.height = `${Math.min(140, e.scrollHeight)}px`; }, [value, live]);
  useEffect(() => { if (focus !== undefined && focus !== null) box.current?.focus({ preventScroll: true }); }, [focus]);
  useEffect(() => () => { void rec.current?.r?.stop(false); }, []);
  const end = async (send: boolean) => { const c = rec.current; if (!c || c.gone) return; c.gone = send ? 'send' : 'drop'; setLive(null); const t = await c.r?.stop(send); if (rec.current === c) rec.current = undefined; if (send && t) { if (t.secs < 1 && !t.words) return; onVoice(t); } };
  const start = async (e: React.PointerEvent) => {
    e.preventDefault(); if (rec.current) return; setFaces(false); const c: Hold = { at: e.timeStamp, words: '', heard: 0, x: e.clientX, y: e.clientY, id: e.pointerId }; rec.current = c; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* the hand of the assistant has no finger */ }
    setLive({ secs: 0, levels: [], words: '', locked: false, dx: 0, dy: 0 });
    const beat: Parameters<typeof record>[0] = (x) => { if (rec.current !== c) return; const now = performance.now(); if (x.words !== c.words) { c.words = x.words; c.heard = now; } setLive((l) => l && { ...l, secs: x.secs, words: x.words, levels: [...l.levels.slice(-44), x.level] }); if (auto && c.locked && (c.words ? now - c.heard > 2400 : x.secs > 12)) void end(true); };
    try { const r = await record(beat).catch((x) => { if (auto) throw x; return runs(beat); }); c.r = r; if (c.gone) { const t = await r.stop(c.gone === 'send'); if (t && t.words) onVoice(t); rec.current = undefined; } } catch { rec.current = undefined; setLive(null); onDeaf?.(); }
  };
  const move = (e: React.PointerEvent) => { const c = rec.current; if (!c || live?.locked || e.pointerId !== c.id) return; const dx = Math.min(0, e.clientX - c.x), dy = Math.min(0, e.clientY - c.y); if (dx < -110) void end(false); else if (dy < -70) lock(); else setLive((l) => l && { ...l, dx, dy }); };
  const lock = () => { if (rec.current) rec.current.locked = true; setLive((l) => l && { ...l, locked: true, dx: 0, dy: 0 }); };
  /** Let go: it's sent. Only tapped, or let go before a word came: it goes on listening until he presses send. */
  const up = (e: React.PointerEvent) => { const c = rec.current; if (!c || c.locked) return; const held = e.timeStamp - c.at; if (held < 600 || (held < 1600 && !c.words)) lock(); else void end(true); };
  const put = (f: string) => { const e = box.current, a = e?.selectionStart ?? value.length, b = e?.selectionEnd ?? a; onValue(value.slice(0, a) + f + value.slice(b)); requestAnimationFrame(() => { e?.focus(); e?.setSelectionRange(a + f.length, a + f.length); }); };
  return (
    <div className="relative z-10 shrink-0 px-2 pb-2 pt-1 md:px-4 md:pb-3">
      {faces && <div className="wa-new mb-2 max-h-[240px] overflow-y-auto rounded-2xl bg-white p-2 shadow-[0_2px_12px_rgba(11,20,26,.16)]"><Faces onPick={put} /></div>}
      {above && <div className="relative ml-1 mr-[62px] -mb-[26px] rounded-t-[22px] bg-white pb-[28px] pt-1 shadow-[0_1px_0.5px_rgba(11,20,26,.13)]">{above}</div>}
      {live && !live.locked && <div className="pointer-events-none absolute bottom-[74px] right-3 flex h-[92px] w-12 flex-col items-center justify-between rounded-full bg-white py-3 text-[#54656f] shadow-[0_2px_10px_rgba(11,20,26,.2)] md:right-5" style={{ transform: `translateY(${live.dy * 0.4}px)` }}><Ico d="lock" size={20} /><Ico d="down" className="rotate-180 animate-pulse" /></div>}
      {live && (live.words || (auto && live.locked)) && <div className="pointer-events-none absolute inset-x-3 bottom-full mb-1 flex justify-center"><p className="max-w-[640px] rounded-2xl bg-[#111b21]/90 px-4 py-2 text-center text-[16px] leading-[22px] text-white">{live.words || 'I\'m listening. Say it, and I send it when you stop.'}</p></div>}
      <div className="relative flex items-end gap-1.5">
        {live ? (
          <div className="flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 overflow-hidden rounded-[24px] bg-white pl-3 pr-3 shadow-[0_1px_0.5px_rgba(11,20,26,.13)]">
            {live.locked ? <Round label="Throw it away" onClick={() => void end(false)}><Ico d="trash" /></Round> : <span className="animate-pulse text-[#ea0038]"><Ico d="mic" size={22} /></span>}
            <span className="w-11 text-[16px] tabular-nums text-[#54656f]">{length(live.secs)}</span>
            <span className="flex h-7 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden" aria-hidden>{live.levels.map((v, i) => <span key={i} className="w-[3px] shrink-0 rounded-full bg-[#8696a0]" style={{ height: 3 + v * 23 }} />)}</span>
            {!live.locked && <span className="flex shrink-0 items-center text-[14px] text-[#8696a0]" style={{ transform: `translateX(${live.dx * 0.6}px)`, opacity: 1 + live.dx / 130 }}><Ico d="left" size={18} />Slide to cancel</span>}
          </div>
        ) : (
          <div className="flex min-h-[48px] min-w-0 flex-1 items-end rounded-[24px] bg-white px-1 shadow-[0_1px_0.5px_rgba(11,20,26,.13)]">
            {!!attach?.length && !editing && <Round label="Attach" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(), p = spot(r.left, r.top); setMenu({ x: p.x, y: p.y - 12 - 42 * attach.length }); }} className="mb-1"><Ico d="clip" className="-rotate-45" /></Round>}
            <Round label="Faces" onClick={() => setFaces(!faces)} className={cx('mb-1', faces && 'text-[#1daa61]')}><Ico d="smile" /></Round>
            <textarea ref={box} data-tour={`${tour}.box`} rows={1} value={value} onChange={(e) => onValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (full) onSend(); } }} placeholder={placeholder} aria-label={placeholder} className="no-bar max-h-[140px] min-w-0 flex-1 resize-none bg-transparent px-1.5 py-[13px] text-[16px] leading-[22px] text-[#111b21] outline-none placeholder:text-[#8696a0]" />
          </div>
        )}
        {full && !live ? <button key="send" type="button" data-tour={`${tour}.send`} aria-label={editing ? 'Save' : 'Send'} onClick={onSend} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#1daa61] text-white hover:bg-[#188f52]"><Ico d={editing ? 'check' : 'send'} /></button>
          : live?.locked ? /* its own button: the click that ends the tap must not send it */ <button key="note" type="button" data-tour={`${tour}.send`} aria-label="Send the voice note" onClick={() => void end(true)} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#1daa61] text-white hover:bg-[#188f52]"><Ico d="send" /></button>
            : <button key="mic" type="button" data-tour={`${tour}.mic`} aria-label="Hold to speak" title="Hold to speak" onPointerDown={start} onPointerMove={move} onPointerUp={up} onPointerCancel={() => void end(false)} onContextMenu={(e) => e.preventDefault()} className={cx('grid shrink-0 touch-none select-none place-items-center rounded-full bg-[#1daa61] text-white transition-transform hover:bg-[#188f52]', big ? 'h-14 w-14' : 'h-12 w-12', live && 'scale-[1.45] shadow-[0_0_0_10px_rgba(29,170,97,.18)]')}><Ico d="mic" size={big ? 28 : 24} /></button>}
      </div>
      {menu && attach && <Float at={menu} label="Attach" onClose={() => setMenu(null)} items={attach} />}
    </div>
  );
}
