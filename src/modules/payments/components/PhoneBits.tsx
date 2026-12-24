/** Two small pieces of what the customer gets: something for the team, and the papers that came along. */
import { Paperclip } from 'lucide-react';
import { cx } from '@/utils';
import { cash } from '../lib/words';

export const TipField = ({ value, sum, onChange }: { value: number; sum: number; onChange: (n: number) => void }) => (
  <div className="mt-5" data-tour="payments.phoneTip">
    <p className="mb-2 text-sm font-medium text-ink">Add a tip</p>
    <div className="grid grid-cols-4 gap-2">{[0, 10, 15, 20].map((n) => <button key={n} type="button" aria-pressed={value === n} onClick={() => onChange(n)} className={cx('h-14 rounded-xl border text-sm font-semibold', value === n ? 'border-brand bg-[#f5f8ff] text-brand-link' : 'border-line-strong text-ink')}>{n ? `${n}%` : 'None'}{n > 0 && <span className="block text-xs font-normal text-ink-gray">{cash(Math.round(sum * n) / 100)}</span>}</button>)}</div>
  </div>
);
export const Files = ({ files }: { files?: string[] }) => (files?.length ? <div className="mt-5 space-y-2">{files.map((f) => <p key={f} className="flex items-center gap-2 rounded-lg bg-surface-sunken px-3 py-2.5 text-sm text-ink"><Paperclip size={15} className="shrink-0 text-ink-gray" /><span className="min-w-0 truncate">{f}</span></p>)}</div> : null);
