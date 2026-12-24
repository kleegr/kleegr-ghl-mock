/** A keyboard on the screen, big enough for a finger. A real keyboard works beside it. */
import { ArrowBigUp, Delete } from 'lucide-react';
import { cx } from '@/utils';

const KEY = 'grid h-14 min-w-0 flex-1 select-none place-items-center rounded-xl bg-white text-xl font-medium text-[#1b1230] shadow-[0_1px_2px_rgba(27,18,48,.18)] active:bg-[#e9defe]';
export function Keys({ kind, value, now, onChange }: { kind: 'name' | 'phone' | 'email'; value: string; /** What stands there this very moment: two quick fingers lose no letter. */ now: () => string; onChange: (v: string) => void }) {
  const big = kind === 'name' && (!value || value.endsWith(' ')), add = (k: string) => onChange(now() + k), back = () => onChange(now().slice(0, -1));
  const key = (k: string, grow = 1, label = k) => <button key={k} type="button" tabIndex={-1} style={{ flexGrow: grow }} onPointerDown={(e) => e.preventDefault()} onClick={() => add(k)} className={KEY}>{label}</button>;
  const del = <button type="button" tabIndex={-1} aria-label="Delete the last one" onPointerDown={(e) => e.preventDefault()} onClick={back} className={cx(KEY, '!bg-[#ded3f5]')}><Delete size={24} /></button>;
  const row = (l: string) => l.split('').map((c) => key(big ? c.toUpperCase() : c));
  if (kind === 'phone') return <div data-tour="close.keys" className="mx-auto w-full max-w-[640px] space-y-2"><div className="flex gap-2">{'123456'.split('').map((c) => key(c))}</div><div className="flex gap-2">{'7890'.split('').map((c) => key(c))}{del}</div></div>;
  return (
    <div data-tour="close.keys" className="mx-auto w-full max-w-[860px] space-y-2">
      {kind === 'email' && <div className="flex gap-1.5">{'1234567890'.split('').map((c) => key(c))}</div>}
      <div className="flex gap-1.5">{row('qwertyuiop')}</div><div className="flex gap-1.5 px-[4%]">{row('asdfghjkl')}</div>
      <div className="flex gap-1.5">{kind === 'name' ? <span className={cx(KEY, 'pointer-events-none !bg-[#ded3f5]', !big && 'opacity-40')}><ArrowBigUp size={22} /></span> : key('_')}{row('zxcvbnm')}{del}</div>
      {kind === 'name' ? <div className="flex gap-1.5">{key('-', 1)}{key(' ', 7, 'space')}{key("'", 1)}</div> : <div className="flex gap-1.5">{key('@', 2)}{key('.', 1)}{key('-', 1)}{key('.com', 2)}{value.includes('@') ? key('gmail.com', 3) : key('@gmail.com', 3)}</div>}
    </div>
  );
}
