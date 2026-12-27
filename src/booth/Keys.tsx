/** The one keyboard on the glass, big enough for a finger: for signing up (modules/close), for every field in Kleegr and for the line to the AI (Typing.tsx). A real keyboard works beside it. */
import { useRef } from 'react';
import { ArrowBigUp, CornerDownLeft, Delete } from 'lucide-react';
import { cx } from '@/utils';

const KEY = 'grid h-14 min-w-0 flex-1 select-none place-items-center rounded-xl bg-white text-xl font-medium text-[#1b1230] shadow-[0_1px_2px_rgba(27,18,48,.18)] active:bg-[#e9defe]', SIDE = '!bg-[#ded3f5]';
/** The same height for every box, the rows stand at the foot: the next tap lands where the last one did. */
const BOX = 'mx-auto flex h-[312px] w-full flex-col justify-end gap-2', ROW = 'flex gap-1.5';
export type Kind = 'name' | 'phone' | 'email' | 'text' | 'number';
const LETTERS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], SIGNS = ['@#$%&*()+=', '-/:;"\'!?_'];

export function Pad({ tour, kind, words = '', big = false, signs = false, enter, onKey, onDel, onBig, onSigns, onEnter }: {
  tour: string; kind: Kind; /** What stands there, only to offer the right end of an email. */ words?: string; /** Big letters now. */ big?: boolean; /** The signs instead of the letters. */ signs?: boolean; /** What stands on the Enter key; none without it. */ enter?: string;
  onKey: (k: string) => void; onDel: () => void; onBig?: () => void; onSigns?: () => void; onEnter?: () => void;
}) {
  const down = useRef(-1e9), again = useRef<ReturnType<typeof setTimeout>>();
  /** It counts when the finger comes down, so two quick thumbs lose no letter. The click behind it is the same press; one without a finger (the AI's hand, a reader) counts by itself. */
  const press = (f: () => void, holds = false) => ({
    type: 'button' as const, tabIndex: -1,
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); down.current = performance.now(); f(); if (holds) { clearTimeout(again.current); const on = (ms: number) => { again.current = setTimeout(() => { f(); on(70); }, ms); }; on(480); } },
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(), onPointerUp: () => { clearTimeout(again.current); down.current = performance.now(); }, onPointerCancel: () => clearTimeout(again.current), onPointerLeave: () => clearTimeout(again.current),
    onClick: () => { if (performance.now() - down.current > 700) f(); down.current = -1e9; },
  });
  const key = (k: string, grow = 1, label = k) => <button key={k} {...press(() => onKey(k))} style={{ flexGrow: grow }} className={KEY}>{label}</button>, row = (l: string) => l.split('').map((c) => key(big ? c.toUpperCase() : c));
  const del = <button {...press(onDel, true)} aria-label="Delete the last one" className={cx(KEY, SIDE)}><Delete size={24} /></button>;
  const go = (grow: number) => onEnter && <button {...press(onEnter)} aria-label={enter} style={{ flexGrow: grow }} className={cx(KEY, '!bg-[#7a2ff0] !text-white active:!bg-[#6420cf]')}><span className="flex items-center gap-2 text-lg font-semibold">{enter === 'Enter' && <CornerDownLeft size={22} />}{enter}</span></button>;
  if (kind === 'phone' || kind === 'number') return <div data-tour={tour} className={cx(BOX, 'max-w-[460px]')}>{['123', '456', '789'].map((l) => <div key={l} className="flex gap-2">{l.split('').map((c) => key(c))}</div>)}<div className="flex gap-2">{kind === 'number' ? key('.') : onEnter ? key('+') : <span className="min-w-0 flex-1" />}{key('0')}{del}</div>{onEnter && <div className="flex gap-2">{key('-')}{go(2.1)}</div>}</div>;
  const full = kind === 'text', shift = onBig ? <button {...press(onBig)} aria-label="Big letter" aria-pressed={big} className={cx(KEY, SIDE, big && '!bg-[#c9b4f2]')}><ArrowBigUp size={22} /></button> : <span className={cx(KEY, 'pointer-events-none', SIDE, !big && 'opacity-40')}><ArrowBigUp size={22} /></span>;
  return (
    <div data-tour={tour} className={cx(BOX, 'max-w-[860px]')}>
      {kind !== 'name' && <div className={ROW}>{'1234567890'.split('').map((c) => key(c))}</div>}
      {full && signs ? <><div className={ROW}>{SIGNS[0].split('').map((c) => key(c))}</div><div className={cx(ROW, 'px-[4%]')}>{SIGNS[1].split('').map((c) => key(c))}</div></> : <><div className={ROW}>{row(LETTERS[0])}</div><div className={cx(ROW, 'px-[4%]')}>{row(LETTERS[1])}</div></>}
      <div className={ROW}>{kind === 'email' ? key('_') : shift}{row(LETTERS[2])}{del}</div>
      {kind === 'name' && <div className={ROW}>{key('-', 1)}{key(' ', 7, 'space')}{key("'", 1)}</div>}
      {kind === 'email' && <div className={ROW}>{key('@', 2)}{key('.', 1)}{key('-', 1)}{key('.com', 2)}{words.includes('@') ? key('gmail.com', 3) : key('@gmail.com', 3)}{go(2.4)}</div>}
      {full && <div className={ROW}><button {...press(() => onSigns?.())} aria-label={signs ? 'Letters' : 'Signs'} className={cx(KEY, SIDE)}><span className="text-lg">{signs ? 'abc' : '?!$'}</span></button>{key(',')}{key(' ', 5, 'space')}{key('.')}{go(2)}</div>}
    </div>
  );
}
