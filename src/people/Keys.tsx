/** The keys during a call ("press 1 for..."): each one is heard, and what was pressed stands over them. */
import { useState } from 'react';
import { cx } from '@/utils';
import { keyTone } from './sound';

export function Keys({ className }: { className?: string }) {
  const [said, setSaid] = useState('');
  return <div className={cx('shrink-0 px-4 pt-3', className)} data-tour="call.keys"><p aria-live="polite" aria-label="Pressed" className="mb-1.5 h-6 truncate text-center text-base font-semibold tabular-nums tracking-[0.18em] text-ink">{said.slice(-12)}</p><div className="grid grid-cols-3 gap-1.5">{[...'123456789*0#'].map((k) => <button type="button" key={k} onClick={() => { keyTone(k); setSaid((x) => x + k); }} className="h-9 rounded border border-line text-sm font-medium hover:bg-surface-sunken active:bg-brand-soft">{k}</button>)}</div></div>;
}
